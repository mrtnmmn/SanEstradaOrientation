'use client';

import React, { useRef, useEffect, useState } from 'react';

interface FlappyMinigameProps {
  targetScore?: number;
  onWin: () => void;
}

export default function FlappyMinigame({ targetScore = 3, onWin }: FlappyMinigameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'GAMEOVER'>('START');
  const [score, setScore] = useState(0);

  // Use refs to track current values inside animation frame and event handlers without stale closure issues
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const velocityRef = useRef(0);
  const jumpTriggeredRef = useRef(false);

  const resetGameSignal = useRef(false);

  // Handle Input for both Mobile Touch and Desktop Click
  const handleInput = (e?: React.SyntheticEvent) => {
    if (e && e.cancelable) {
      e.preventDefault(); // Prevents mobile double-tap zoom and scrolling
    }

    const current = gameStateRef.current;

    if (current === 'START' || current === 'GAMEOVER') {
      resetGameSignal.current = true;
      setGameState('PLAYING');
    } else if (current === 'PLAYING') {
      jumpTriggeredRef.current = true;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Game Physics & Loop variables
    let animationFrameId: number;
    let birdY = 150;
    const gravity = 0.25;
    const jump = -5.0;
    let currentScore = 0;

    let pipes: { x: number; top: number; bottom: number; passed?: boolean }[] = [];
    const pipeWidth = 40;
    const pipeGap = 110;
    let frameCount = 0;

    const render = () => {
      // Background Sky
      ctx.fillStyle = '#70c5ce';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Handle Game Reset Signal from user tap
      if (resetGameSignal.current) {
        resetGameSignal.current = false;
        birdY = 150;
        velocityRef.current = 0;
        pipes = [];
        currentScore = 0;
        frameCount = 0;
        setScore(0);
      }

      if (gameStateRef.current === 'PLAYING') {
        // Handle Jump
        if (jumpTriggeredRef.current) {
          velocityRef.current = jump;
          jumpTriggeredRef.current = false;
        }

        // Apply Gravity
        velocityRef.current += gravity;
        birdY += velocityRef.current;

        // Draw Yellow Bird
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(60, birdY, 12, 0, Math.PI * 2);
        ctx.fill();

        // Spawn Pipes
        frameCount++;
        if (frameCount % 90 === 0) {
          const topHeight = Math.floor(Math.random() * (canvas.height - pipeGap - 80)) + 30;
          pipes.push({
            x: canvas.width,
            top: topHeight,
            bottom: canvas.height - topHeight - pipeGap,
          });
        }

        // Move & Draw Pipes
        ctx.fillStyle = '#22c55e';
        for (let i = 0; i < pipes.length; i++) {
          const pipe = pipes[i];
          pipe.x -= 2;

          ctx.fillRect(pipe.x, 0, pipeWidth, pipe.top);
          ctx.fillRect(pipe.x, canvas.height - pipe.bottom, pipeWidth, pipe.bottom);

          // Check Score
          if (!pipe.passed && pipe.x < 60) {
            pipe.passed = true;
            currentScore++;
            setScore(currentScore);

            if (currentScore >= targetScore) {
              onWin();
            }
          }

          // Collision Detection
          const hitTop = birdY - 12 < pipe.top;
          const hitBottom = birdY + 12 > canvas.height - pipe.bottom;
          const withinPipeX = 60 + 12 > pipe.x && 60 - 12 < pipe.x + pipeWidth;

          if (withinPipeX && (hitTop || hitBottom)) {
            setGameState('GAMEOVER');
          }
        }

        // Floor / Ceiling Collision
        if (birdY + 12 >= canvas.height || birdY - 12 <= 0) {
          setGameState('GAMEOVER');
        }

        // Clean offscreen pipes
        pipes = pipes.filter((p) => p.x + pipeWidth > 0);
      } else {
        // Draw Idle Bird
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(60, 150, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [onWin, targetScore]);

  return (
    <div className="flex flex-col items-center justify-center select-none">
      {/* Interactive Game Container */}
      <div
        onTouchStart={handleInput}
        onClick={handleInput}
        className="relative rounded-2xl overflow-hidden border-4 border-slate-800 shadow-xl touch-none cursor-pointer"
      >
        <canvas
          ref={canvasRef}
          width={300}
          height={400}
          className="block touch-none"
        />

        {/* Start Overlay */}
        {gameState === 'START' && (
          <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white p-4 text-center pointer-events-none">
            <h3 className="text-2xl font-black mb-1">FLAPPY QUEST</h3>
            <p className="text-sm">Pass {targetScore} pipes to unlock the next clue!</p>
            <span className="mt-4 text-xs bg-white text-black px-3 py-1.5 rounded-full font-bold animate-pulse">
              Tap Screen to Start
            </span>
          </div>
        )}

        {/* Gameover Overlay */}
        {gameState === 'GAMEOVER' && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white p-4 text-center pointer-events-none">
            <h3 className="text-2xl font-black text-red-400 mb-1">GAME OVER</h3>
            <p className="text-sm">Score: {score}</p>
            <span className="mt-4 text-xs bg-white text-black px-3 py-1.5 rounded-full font-bold">
              Tap to Retry
            </span>
          </div>
        )}
      </div>

      <div className="mt-3 text-slate-700 font-bold text-sm">
        Score: {score} / {targetScore}
      </div>
    </div>
  );
}