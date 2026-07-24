// app/components/TiltMazeMinigame.tsx
'use client';

import React, { useRef, useEffect, useState } from 'react';

interface TiltMazeProps {
  onWin: () => void;
}

export default function TiltMazeMinigame({ onWin }: TiltMazeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [showFellNotice, setShowFellNotice] = useState(false);

  // Store the raw tilt force used by the physics engine
  const tiltRef = useRef({ x: 0, y: 0 });

  // Store the baseline orientation captured when game starts
  const baselineRef = useRef<{ beta: number; gamma: number } | null>(null);

  const maze = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 2, 1],
    [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 3, 0, 0, 0, 3, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 3, 1],
    [1, 0, 0, 0, 3, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 3, 0, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 0, 3, 1, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ];

  const requestTiltPermission = async () => {
    // Reset baseline so the next orientation event captures the origin point
    baselineRef.current = null;

    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      // @ts-expect-error - requestPermission is an iOS Safari-specific API
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      try {
        // @ts-expect-error - requestPermission is an iOS Safari-specific API
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission === 'granted') {
          setPermissionGranted(true);
          setGameStarted(true);
        } else {
          alert('Permission is required to play using tilt controls!');
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setPermissionGranted(true);
      setGameStarted(true);
    }
  };

  // Recalibrate on demand if user changes posture
  const calibrateOrigin = () => {
    baselineRef.current = null;
  };

  useEffect(() => {
    if (!permissionGranted) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      const currentBeta = e.beta || 0;
      const currentGamma = e.gamma || 0;

      // Capture origin on the very first frame after starting/recalibrating
      if (!baselineRef.current) {
        baselineRef.current = { beta: currentBeta, gamma: currentGamma };
      }

      // Calculate relative delta offset from initial baseline
      const deltaX = currentGamma - baselineRef.current.gamma;
      const deltaY = currentBeta - baselineRef.current.beta;

      // Clamp forces for smooth control feel
      tiltRef.current = {
        x: Math.max(-25, Math.min(25, deltaX)) / 10,
        y: Math.max(-25, Math.min(25, deltaY)) / 10,
      };
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [permissionGranted]);

  useEffect(() => {
    if (!gameStarted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const tileSize = 32;

    let ballX = 48;
    let ballY = 48;
    let vx = 0;
    let vy = 0;
    const radius = 8;
    const friction = 0.93;

    const resetBall = () => {
      ballX = 48;
      ballY = 48;
      vx = 0;
      vy = 0;
      setShowFellNotice(true);
      setTimeout(() => setShowFellNotice(false), 1200);
    };

    const render = () => {
      vx += tiltRef.current.x * 0.15;
      vy += tiltRef.current.y * 0.15;
      vx *= friction;
      vy *= friction;

      const nextX = ballX + vx;
      const nextY = ballY + vy;

      const checkCollision = (px: number, py: number) => {
        const gridX = Math.floor(px / tileSize);
        const gridY = Math.floor(py / tileSize);
        if (gridY < 0 || gridY >= maze.length || gridX < 0 || gridX >= maze[0].length) {
          return true;
        }
        return maze[gridY][gridX] === 1;
      };

      if (!checkCollision(nextX + Math.sign(vx) * radius, ballY)) {
        ballX = nextX;
      } else {
        vx = 0;
      }

      if (!checkCollision(ballX, nextY + Math.sign(vy) * radius)) {
        ballY = nextY;
      } else {
        vy = 0;
      }

      const currentCellX = Math.floor(ballX / tileSize);
      const currentCellY = Math.floor(ballY / tileSize);
      const tileType = maze[currentCellY]?.[currentCellX];

      if (tileType === 2) {
        onWin();
        return;
      } else if (tileType === 3) {
        resetBall();
      }

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let r = 0; r < maze.length; r++) {
        for (let c = 0; c < maze[r].length; c++) {
          const x = c * tileSize;
          const y = r * tileSize;

          if (maze[r][c] === 1) {
            ctx.fillStyle = '#334155';
            ctx.fillRect(x, y, tileSize, tileSize);
          } else if (maze[r][c] === 2) {
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(x + tileSize / 2, y + tileSize / 2, 11, 0, Math.PI * 2);
            ctx.fill();
          } else if (maze[r][c] === 3) {
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(x + tileSize / 2, y + tileSize / 2, 11, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#0284c7';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(ballX, ballY, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [gameStarted, onWin]);

  return (
    <div className="flex flex-col items-center justify-center p-2">
      {!gameStarted ? (
        <div className="text-center p-4">
          <p className="text-sm text-slate-600 mb-4">
            Hold your phone comfortably and tap start. Controls will automatically calibrate to how you are holding your phone!
          </p>
          <button
            onClick={requestTiltPermission}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-2xl text-sm shadow-md active:scale-95 transition-all"
          >
            🎮 Calibrate & Start
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="relative rounded-2xl overflow-hidden border-4 border-slate-800 shadow-xl touch-none">
            <canvas ref={canvasRef} width={352} height={352} className="block" />

            {showFellNotice && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-red-400 font-black text-sm tracking-wider uppercase animate-pulse pointer-events-none">
                ⚠️ Fell in Hole! Resetting...
              </div>
            )}
          </div>

          <button
            onClick={calibrateOrigin}
            className="text-xs font-bold text-slate-500 bg-slate-200 px-3 py-1.5 rounded-lg active:scale-95 transition-all"
          >
            🎯 Recalibrate Holding Position
          </button>
        </div>
      )}
    </div>
  );
}