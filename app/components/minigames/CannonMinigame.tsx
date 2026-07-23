'use client';

import React, { useEffect, useRef, useState } from 'react';

const MAX_CHARGE_TIME = 2000;
const MIN_CHARGE_TIME = 300;
const GRAVITY = 600;
const MAX_FORCE = 900;
const TILT_SPEED = 60;
const CANNON_X = 80;
const CANNON_Y = 320;
const TARGET_MIN_Y = 50;
const TARGET_MAX_Y = 300;

type GameState = {
  cannonAngle: number;
  isTiltingUp: boolean;
  isTiltingDown: boolean;
  isCharging: boolean;
  chargeTime: number;
  ball: { active: boolean; x: number; y: number; vx: number; vy: number; size: number };
  target: { x: number; y: number; w: number; h: number; isMoving: boolean; vy: number; dir: number };
  lastTime: number;
};

interface CannonMinigameProps {
  targetScore?: number;
  onWin: () => void;
}

export default function CannonMinigame({ targetScore = 3, onWin }: CannonMinigameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const powerBarRef = useRef<HTMLDivElement>(null);
const requestRef = useRef<number | undefined>(undefined);

  const [score, setScore] = useState(0);

  const gameState = useRef<GameState>({
    cannonAngle: -45,
    isTiltingUp: false,
    isTiltingDown: false,
    isCharging: false,
    chargeTime: 0,
    ball: { active: false, x: 0, y: 0, vx: 0, vy: 0, size: 8 },
    target: { x: 600, y: 200, w: 30, h: 40, isMoving: false, vy: 0, dir: 1 },
    lastTime: 0,
  });

  const spawnTarget = () => {
    const state = gameState.current;
    const minX = 800 / 2 + 50;
    const maxX = 800 - state.target.w - 20;

    state.target.x = minX + Math.random() * (maxX - minX);
    state.target.y = TARGET_MIN_Y + Math.random() * (TARGET_MAX_Y - TARGET_MIN_Y);

    state.target.isMoving = Math.random() > 0.5;
    state.target.vy = 30 + Math.random() * 40;
    state.target.dir = Math.random() > 0.5 ? 1 : -1;
  };

  const fireCannon = () => {
    const state = gameState.current;
    if (state.ball.active) return;

    const actualCharge = Math.max(state.chargeTime, MIN_CHARGE_TIME);
    const forceRatio = Math.min(actualCharge / MAX_CHARGE_TIME, 1);
    const velocity = forceRatio * MAX_FORCE;

    const rad = (state.cannonAngle * Math.PI) / 180;

    state.ball.x = CANNON_X + Math.cos(rad) * 45;
    state.ball.y = CANNON_Y - 10 + Math.sin(rad) * 45;
    state.ball.vx = Math.cos(rad) * velocity;
    state.ball.vy = Math.sin(rad) * velocity;
    state.ball.active = true;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.imageSmoothingEnabled = false;
    spawnTarget();

    const drawPixelRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
    };

    const update = (dt: number) => {
      const state = gameState.current;

      if (state.isTiltingUp) state.cannonAngle -= TILT_SPEED * dt;
      if (state.isTiltingDown) state.cannonAngle += TILT_SPEED * dt;
      if (state.cannonAngle < -90) state.cannonAngle = -90;
      if (state.cannonAngle > 0) state.cannonAngle = 0;

      if (state.isCharging && !state.ball.active) {
        state.chargeTime += dt * 1000;
        let percent = (state.chargeTime / MAX_CHARGE_TIME) * 100;
        if (percent > 100) percent = 100;
        if (powerBarRef.current) powerBarRef.current.style.width = `${percent}%`;
      }

      if (state.target.isMoving) {
        state.target.y += state.target.vy * state.target.dir * dt;
        if (state.target.y <= TARGET_MIN_Y) {
          state.target.y = TARGET_MIN_Y;
          state.target.dir = 1;
        } else if (state.target.y >= TARGET_MAX_Y) {
          state.target.y = TARGET_MAX_Y;
          state.target.dir = -1;
        }
      }

      if (state.ball.active) {
        state.ball.vy += GRAVITY * dt;
        state.ball.x += state.ball.vx * dt;
        state.ball.y += state.ball.vy * dt;

        if (
          state.ball.x + state.ball.size > state.target.x &&
          state.ball.x < state.target.x + state.target.w &&
          state.ball.y + state.ball.size > state.target.y &&
          state.ball.y < state.target.y + state.target.h
        ) {
          setScore((prevScore) => {
            const newScore = prevScore + 1;
            if (newScore >= targetScore) {
              onWin();
            }
            return newScore;
          });
          state.ball.active = false;
          spawnTarget();
        }

        if (state.ball.y > 360 || state.ball.x > canvas.width || state.ball.x < 0) {
          state.ball.active = false;
        }
      }
    };

    const draw = () => {
      const state = gameState.current;

      ctx.fillStyle = '#87CEEB';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#48BB78';
      ctx.fillRect(0, 350, canvas.width, 15);
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(0, 365, canvas.width, 35);

      const targetColor = state.target.isMoving ? '#dd6b20' : '#e53e3e';
      drawPixelRect(state.target.x, state.target.y, state.target.w, state.target.h, targetColor);
      drawPixelRect(state.target.x + 10, state.target.y + 10, state.target.w - 20, state.target.h - 20, '#ffffff');
      drawPixelRect(state.target.x + 12, state.target.y + 15, state.target.w - 24, state.target.h - 30, targetColor);

      ctx.save();
      ctx.translate(CANNON_X, CANNON_Y - 10);
      ctx.rotate((state.cannonAngle * Math.PI) / 180);
      drawPixelRect(0, -10, 45, 20, '#4a5568');
      drawPixelRect(35, -12, 15, 24, '#2d3748');
      ctx.restore();

      drawPixelRect(CANNON_X - 25, CANNON_Y - 15, 40, 25, '#718096');
      drawPixelRect(CANNON_X - 30, CANNON_Y, 20, 20, '#1a202c');
      drawPixelRect(CANNON_X + 5, CANNON_Y, 20, 20, '#1a202c');

      if (state.ball.active) {
        drawPixelRect(state.ball.x, state.ball.y, state.ball.size, state.ball.size, '#000000');
      }
    };

    const gameLoop = (timestamp: number) => {
      const state = gameState.current;
      if (state.lastTime === 0) state.lastTime = timestamp;

      let dt = (timestamp - state.lastTime) / 1000;
      if (dt > 0.1) dt = 0.1;
      state.lastTime = timestamp;

      update(dt);
      draw();

      requestRef.current = requestAnimationFrame(gameLoop);
    };

    requestRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [onWin, targetScore]);

  const handlePointerDown = (action: 'up' | 'down' | 'fire') => (e: React.PointerEvent) => {
    e.preventDefault();
    const state = gameState.current;
    if (action === 'up') state.isTiltingUp = true;
    if (action === 'down') state.isTiltingDown = true;
    if (action === 'fire') {
      state.isCharging = true;
      state.chargeTime = 0;
    }
  };

  const handlePointerUp = (action: 'up' | 'down' | 'fire') => (e: React.PointerEvent) => {
    e.preventDefault();
    const state = gameState.current;
    if (action === 'up') state.isTiltingUp = false;
    if (action === 'down') state.isTiltingDown = false;
    if (action === 'fire') {
      if (state.isCharging) fireCannon();
      state.isCharging = false;
      state.chargeTime = 0;
      if (powerBarRef.current) powerBarRef.current.style.width = '0%';
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center touch-none select-none">
      <div className="w-full max-w-sm flex flex-col gap-3">
        {/* Canvas Screen */}
        <div className="relative w-full rounded-2xl overflow-hidden border-4 border-slate-800 shadow-lg bg-sky-300">
          <canvas ref={canvasRef} width={800} height={400} className="w-full aspect-[2/1] block" />
          <div className="absolute top-2 left-3 text-sm font-black text-slate-900 bg-white/80 px-2.5 py-1 rounded-full shadow-sm">
            Hits: {score} / {targetScore}
          </div>
        </div>

        {/* UI Control Panel */}
        <div className="bg-slate-800 p-3 rounded-2xl border-2 border-slate-700 flex flex-col gap-3">
          {/* Charge Bar */}
          <div className="w-full h-5 bg-slate-900 rounded-lg overflow-hidden border border-slate-600">
            <div
              ref={powerBarRef}
              className="h-full w-0 bg-gradient-to-r from-yellow-400 to-red-500 transition-[width] duration-75"
            />
          </div>

          {/* Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onPointerDown={handlePointerDown('up')}
              onPointerUp={handlePointerUp('up')}
              onPointerOut={handlePointerUp('up')}
              onPointerCancel={handlePointerUp('up')}
              className="py-3 bg-slate-700 active:bg-slate-600 text-white font-black rounded-xl text-xs border-b-4 border-slate-900 active:border-b-0 active:translate-y-1 transition-all"
            >
              ⬆️ UP
            </button>
            <button
              onPointerDown={handlePointerDown('down')}
              onPointerUp={handlePointerUp('down')}
              onPointerOut={handlePointerUp('down')}
              onPointerCancel={handlePointerUp('down')}
              className="py-3 bg-slate-700 active:bg-slate-600 text-white font-black rounded-xl text-xs border-b-4 border-slate-900 active:border-b-0 active:translate-y-1 transition-all"
            >
              ⬇️ DOWN
            </button>
            <button
              onPointerDown={handlePointerDown('fire')}
              onPointerUp={handlePointerUp('fire')}
              onPointerOut={handlePointerUp('fire')}
              onPointerCancel={handlePointerUp('fire')}
              className="py-3 bg-red-600 active:bg-red-500 text-white font-black rounded-xl text-xs border-b-4 border-red-900 active:border-b-0 active:translate-y-1 transition-all"
            >
              🔥 FIRE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}