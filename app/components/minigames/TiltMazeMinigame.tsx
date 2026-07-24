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

  const tiltRef = useRef({ x: 0, y: 0 });

  // Complex 11x11 Maze Grid Layout
  // 0 = Path, 1 = Wall, 2 = Goal (Green), 3 = Hole (Black hazard)
  const maze = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 3, 2, 1],
    [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 3, 0, 0, 0, 3, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1],
    [1, 0, 0, 0, 3, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 3, 0, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 1, 3, 1],
    [1, 0, 0, 3, 1, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ];

  const requestTiltPermission = async () => {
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

  useEffect(() => {
    if (!permissionGranted) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      const x = e.gamma || 0;
      const y = (e.beta || 0) - 40; // Normalize for ~40 deg holding angle

      tiltRef.current = {
        x: Math.max(-30, Math.min(30, x)) / 10,
        y: Math.max(-30, Math.min(30, y)) / 10,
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

    // Ball initial start position at grid cell (1, 1)
    let ballX = 48; // tileSize * 1.5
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
      // Apply Forces & Friction
      vx += tiltRef.current.x * 0.15;
      vy += tiltRef.current.y * 0.15;
      vx *= friction;
      vy *= friction;

      const nextX = ballX + vx;
      const nextY = ballY + vy;

      // Check Wall Collisions
      const checkCollision = (px: number, py: number) => {
        const gridX = Math.floor(px / tileSize);
        const gridY = Math.floor(py / tileSize);
        if (gridY < 0 || gridY >= maze.length || gridX < 0 || gridX >= maze[0].length) {
          return true;
        }
        return maze[gridY][gridX] === 1;
      };

      // X-Axis Collision
      if (!checkCollision(nextX + Math.sign(vx) * radius, ballY)) {
        ballX = nextX;
      } else {
        vx = 0;
      }

      // Y-Axis Collision
      if (!checkCollision(ballX, nextY + Math.sign(vy) * radius)) {
        ballY = nextY;
      } else {
        vy = 0;
      }

      // Check Special Tiles (Goal or Hole)
      const currentCellX = Math.floor(ballX / tileSize);
      const currentCellY = Math.floor(ballY / tileSize);
      const tileType = maze[currentCellY]?.[currentCellX];

      if (tileType === 2) {
        onWin();
        return;
      } else if (tileType === 3) {
        // Player fell into a hole!
        resetBall();
      }

      // Clear Canvas
      ctx.fillStyle = '#0f172a'; // Deep slate background
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Grid
      for (let r = 0; r < maze.length; r++) {
        for (let c = 0; c < maze[r].length; c++) {
          const x = c * tileSize;
          const y = r * tileSize;

          if (maze[r][c] === 1) {
            // Wall
            ctx.fillStyle = '#334155';
            ctx.fillRect(x, y, tileSize, tileSize);
          } else if (maze[r][c] === 2) {
            // Goal Portal
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(x + tileSize / 2, y + tileSize / 2, 11, 0, Math.PI * 2);
            ctx.fill();
          } else if (maze[r][c] === 3) {
            // Hole Hazard
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(x + tileSize / 2, y + tileSize / 2, 11, 0, Math.PI * 2);
            ctx.fill();

            // Hole Rim
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
      }

      // Draw Rolling Ball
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
            Tilt your phone to navigate the ball to the green portal. Watch out for red pitfall holes!
          </p>
          <button
            onClick={requestTiltPermission}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-2xl text-sm shadow-md active:scale-95 transition-all"
          >
            🎮 Enable Motion Controls & Start
          </button>
        </div>
      ) : (
        <div className="relative rounded-2xl overflow-hidden border-4 border-slate-800 shadow-xl touch-none">
          <canvas ref={canvasRef} width={352} height={352} className="block" />

          {/* Fell in Hole Toast Notification */}
          {showFellNotice && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-red-400 font-black text-sm tracking-wider uppercase animate-pulse pointer-events-none">
              ⚠️ Fell in Hole! Resetting...
            </div>
          )}
        </div>
      )}
    </div>
  );
}