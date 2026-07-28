// app/components/BouncingCansMinigame.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Can {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  rotation: number;
  vRot: number;
}

interface BouncingCansProps {
  targetTime?: number; // Total game duration (default: 30s)
  onWin: () => void;
}

export default function BouncingCansMinigame({ targetTime = 30, onWin }: BouncingCansProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | undefined>(undefined);

  const [timeLeft, setTimeLeft] = useState(targetTime);
  const [gameStateStatus, setGameStateStatus] = useState<'START' | 'PLAYING' | 'GAMEOVER' | 'WIN'>('START');

  const gameState = useRef({
    status: 'START' as 'START' | 'PLAYING' | 'GAMEOVER' | 'WIN',
    timeRemaining: targetTime,
    lastFrameTime: 0,
    cans: [] as Can[],
    nextCanId: 1,
    lastSpawnInterval: 0, // Tracks 10s intervals
  });

  const spawnCan = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const newCan: Can = {
      id: gameState.current.nextCanId++,
      x: Math.random() * (canvas.width - 60) + 30,
      y: 100,
      vx: (Math.random() - 0.5) * 3,
      vy: -3, // Reduced initial pop to match lower gravity
      width: 32,
      height: 48,
      rotation: 0,
      vRot: (Math.random() - 0.5) * 0.1,
    };

    gameState.current.cans.push(newCan);
  };

  const startGame = () => {
    gameState.current = {
      status: 'PLAYING',
      timeRemaining: targetTime,
      lastFrameTime: performance.now(),
      cans: [],
      nextCanId: 1,
      lastSpawnInterval: 0,
    };

    spawnCan(); // Spawn 1st can immediately
    setTimeLeft(targetTime);
    setGameStateStatus('PLAYING');
  };

  const handleTap = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (gameState.current.status !== 'PLAYING') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const tapX = (clientX - rect.left) * scaleX;
    const tapY = (clientY - rect.top) * scaleY;

    const tapPadding = 20;

    for (const can of gameState.current.cans) {
      if (
        tapX >= can.x - can.width / 2 - tapPadding &&
        tapX <= can.x + can.width / 2 + tapPadding &&
        tapY >= can.y - can.height / 2 - tapPadding &&
        tapY <= can.y + can.height / 2 + tapPadding
      ) {
        can.vy = -8; // Reduced upward launch speed (from -12) to match lower gravity
        can.vx += (can.x - tapX) * 0.12;
        can.vRot = (Math.random() - 0.5) * 0.2;
        break;
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gravity = 0.18; // Reduced gravity for slower descent (from 0.35)

    const update = (dt: number) => {
      const state = gameState.current;
      if (state.status !== 'PLAYING') return;

      // Update Timer
      state.timeRemaining -= dt;
      setTimeLeft(Math.max(0, Math.ceil(state.timeRemaining)));

      // Spawn a new can every 10 seconds (at t=20s left, t=10s left)
      const currentInterval = Math.floor((targetTime - state.timeRemaining) / 10);
      if (currentInterval > state.lastSpawnInterval && state.timeRemaining > 1) {
        state.lastSpawnInterval = currentInterval;
        spawnCan();
      }

      // Check Win Condition
      if (state.timeRemaining <= 0) {
        state.status = 'WIN';
        setGameStateStatus('WIN');
        onWin();
        return;
      }

      // Update Can Physics
      for (const can of state.cans) {
        can.vy += gravity;
        can.x += can.vx;
        can.y += can.vy;
        can.rotation += can.vRot;

        // Bounce off side walls
        if (can.x - can.width / 2 <= 0 || can.x + can.width / 2 >= canvas.width) {
          can.vx *= -0.8;
          can.x = Math.max(can.width / 2, Math.min(canvas.width - can.width / 2, can.x));
        }

        // Check if Can fell off bottom (Game Over)
        if (can.y - can.height / 2 > canvas.height) {
          state.status = 'GAMEOVER';
          setGameStateStatus('GAMEOVER');
          return;
        }
      }
    };

    const draw = () => {
      // Background
      ctx.fillStyle = '#0f172a'; // Dark slate background
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Danger Zone line at bottom
      ctx.strokeStyle = '#ef4444';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height - 10);
      ctx.lineTo(canvas.width, canvas.height - 10);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Cans
      for (const can of gameState.current.cans) {
        ctx.save();
        ctx.translate(can.x, can.y);
        ctx.rotate(can.rotation);

        // Can Body
        ctx.fillStyle = '#e11d48'; // Red soda can
        ctx.fillRect(-can.width / 2, -can.height / 2, can.width, can.height);

        // Silver Rim (Top & Bottom)
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-can.width / 2, -can.height / 2, can.width, 5);
        ctx.fillRect(-can.width / 2, can.height / 2 - 5, can.width, 5);

        // Can Stripe Detail
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-can.width / 2, -4, can.width, 8);

        ctx.restore();
      }
    };

    const loop = (timestamp: number) => {
      const state = gameState.current;
      let dt = (timestamp - state.lastFrameTime) / 1000;
      state.lastFrameTime = timestamp;

      if (dt > 0.1) dt = 0.1;

      update(dt);
      draw();

      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [onWin, targetTime]);

  return (
    <div className="w-full flex flex-col items-center justify-center touch-none select-none">
      <div className="relative w-full max-w-[320px] flex flex-col items-center">
        {/* Game Canvas */}
        <div
          onTouchStart={handleTap}
          onMouseDown={handleTap}
          className="relative w-full rounded-2xl overflow-hidden border-4 border-slate-800 shadow-xl bg-slate-900 cursor-pointer"
        >
          <canvas ref={canvasRef} width={320} height={460} className="w-full aspect-[32/46] block" />

          {/* HUD Header */}
          <div className="absolute top-3 left-3 right-3 flex justify-between items-center pointer-events-none">
            <span className="text-xs font-black text-white bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700">
              ⏱️ {timeLeft}s
            </span>
            <span className="text-xs font-black text-rose-400 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700">
              🥫 {gameState.current.cans.length} Active
            </span>
          </div>

          {/* Overlays */}
          {gameStateStatus !== 'PLAYING' && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-4 text-center pointer-events-auto">
              {gameStateStatus === 'START' && (
                <>
                  <h2 className="text-2xl font-black text-white mb-2">CAN BOUNCE</h2>
                  <p className="text-xs text-slate-300 mb-6 max-w-[220px]">
                    Tap the cans to keep them in the air for {targetTime} seconds! A new can spawns every 10 seconds.
                  </p>
                  <button
                    onClick={startGame}
                    className="px-6 py-2.5 bg-rose-500 hover:bg-rose-400 text-white font-black rounded-full text-xs uppercase transition-all shadow-md active:scale-95"
                  >
                    START GAME
                  </button>
                </>
              )}

              {gameStateStatus === 'GAMEOVER' && (
                <>
                  <h2 className="text-2xl font-black text-red-500 mb-2">CAN DROPPED!</h2>
                  <p className="text-xs text-slate-300 mb-6">Don't let any can touch the bottom floor.</p>
                  <button
                    onClick={startGame}
                    className="px-6 py-2.5 bg-rose-500 hover:bg-rose-400 text-white font-black rounded-full text-xs uppercase transition-all shadow-md active:scale-95"
                  >
                    RETRY
                  </button>
                </>
              )}

              {gameStateStatus === 'WIN' && (
                <>
                  <h2 className="text-2xl font-black text-emerald-400 mb-2">STATION CLEARED!</h2>
                  <p className="text-xs text-slate-300">You kept all cans airborne for {targetTime} seconds!</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}