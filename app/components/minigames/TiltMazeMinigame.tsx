'use client';

import React, { useRef, useEffect, useState } from 'react';

interface TiltMazeProps {
  onWin: () => void;
}

export default function TiltMazeMinigame({ onWin }: TiltMazeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  // Sensor state refs to avoid state lock in physics loop
  const tiltRef = useRef({ x: 0, y: 0 });

  // Simple Maze Layout (1 = Wall, 0 = Path, 2 = Goal)
  const maze = [
    [1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 2, 1],
    [1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1],
  ];

  const requestTiltPermission = async () => {
    // iOS 13+ requires explicit user permission trigger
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
      // Non-iOS or older browsers allow it directly
      setPermissionGranted(true);
      setGameStarted(true);
    }
  };

  // Listen to Orientation Sensor
  useEffect(() => {
    if (!permissionGranted) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      // gamma: left-to-right tilt [-90 to 90]
      // beta: front-to-back tilt [-180 to 180] (Assuming holding phone at roughly 45 degree angle)
      const x = e.gamma || 0;
      const y = (e.beta || 0) - 40; // Normalize for comfortable holding angle

      // Clamp values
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

  // Main Physics & Canvas Loop
  useEffect(() => {
    if (!gameStarted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const tileSize = 40;

    // Ball physics variables
    let ballX = 60; // Initial start in cell (1,1)
    let ballY = 60;
    let vx = 0;
    let vy = 0;
    const radius = 10;
    const friction = 0.94;

    const render = () => {
      // Apply Tilt Forces
      vx += tiltRef.current.x * 0.15;
      vy += tiltRef.current.y * 0.15;

      // Apply Friction
      vx *= friction;
      vy *= friction;

      // Calculate Next Position
      const nextX = ballX + vx;
      const nextY = ballY + vy;

      // Grid Wall Collisions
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

      // Check Goal Collision (Cell with value 2)
      const currentCellX = Math.floor(ballX / tileSize);
      const currentCellY = Math.floor(ballY / tileSize);

      if (maze[currentCellY]?.[currentCellX] === 2) {
        onWin();
        return;
      }

      // Render Clear Canvas
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Render Maze
      for (let r = 0; r < maze.length; r++) {
        for (let c = 0; c < maze[r].length; c++) {
          if (maze[r][c] === 1) {
            // Wall
            ctx.fillStyle = '#475569';
            ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
          } else if (maze[r][c] === 2) {
            // Goal Hole
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(c * tileSize + tileSize / 2, r * tileSize + tileSize / 2, 14, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Render Rolling Ball
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#0284c7';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(ballX, ballY, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0; // Reset shadow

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
            Tilt your phone physical left, right, forward, and backward to roll the ball to the green goal!
          </p>
          <button
            onClick={requestTiltPermission}
            className="bg-blue-600 text-white font-bold px-6 py-3 rounded-2xl text-sm shadow-md active:scale-95 transition-all"
          >
            🎮 Enable Motion Controls & Start
          </button>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden border-4 border-slate-700 shadow-xl touch-none">
          <canvas ref={canvasRef} width={280} height={280} className="block" />
        </div>
      )}
    </div>
  );
}