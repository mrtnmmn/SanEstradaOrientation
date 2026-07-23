'use client';

import React, { useEffect, useRef, useState } from 'react';

// --- Game Constants ---
const HIVE_RADIUS = 30;
const SHIELD_RADIUS = 50;
const SHIELD_ARC = Math.PI / 2.5; // 72 degrees
const SHIELD_SPEED_RAD = Math.PI * 1.5;

// --- Types ---
type GameStatus = 'menu' | 'playing' | 'gameover' | 'win';

type Bee = {
  x: number;
  y: number;
  angle: number;
  speed: number;
};

type PlannedArrival = {
  time: number;
  angle: number;
};

interface HiveDefenderMinigameProps {
  targetTime?: number; // Target survival time in seconds (default: 30s)
  onWin: () => void;
}

export default function HiveDefenderMinigame({ targetTime = 30, onWin }: HiveDefenderMinigameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeDisplayRef = useRef<HTMLSpanElement>(null);
  const levelDisplayRef = useRef<HTMLSpanElement>(null);

  // React state for menu overlays
  const [uiStatus, setUiStatus] = useState<GameStatus>('menu');
  const [finalTime, setFinalTime] = useState(0);

  // Mutable game state to avoid React re-renders during the animation loop
  const engineState = useRef({
    status: 'menu' as GameStatus,
    time: 0,
    lastFrameTime: 0,
    shieldAngle: Math.PI / 2,
    turnDirection: 0,
    bees: [] as Bee[],
    plannedArrivals: [] as PlannedArrival[],
    baseSpawnRate: 1.5,
    baseBeeSpeed: 100,
    spawnTimer: 0,
    spawnDistance: 500,
  });

  // Explicit initial value for React 19+ strict typing
  const animationFrameId = useRef<number | null>(null);

  // Helper function to calculate angle difference
  const getShortestAngleDiff = (a1: number, a2: number) => {
    const diff = Math.abs(a1 - a2) % (Math.PI * 2);
    return diff > Math.PI ? Math.PI * 2 - diff : diff;
  };

  const startGame = () => {
    engineState.current = {
      ...engineState.current,
      status: 'playing',
      time: 0,
      shieldAngle: Math.PI / 2,
      turnDirection: 0,
      bees: [],
      plannedArrivals: [],
      spawnTimer: 0,
      lastFrameTime: performance.now(),
    };
    setUiStatus('playing');
  };

  const handleTurn = (direction: number) => {
    engineState.current.turnDirection = direction;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // Canvas Resize Handler
    const resize = () => {
      if (containerRef.current) {
        canvas.width = containerRef.current.clientWidth;
        canvas.height = containerRef.current.clientHeight;
        engineState.current.spawnDistance = Math.max(canvas.width, canvas.height) * 0.8;
      }
    };
    window.addEventListener('resize', resize);
    resize();

    // Keyboard Controls
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handleTurn(-1);
      if (e.key === 'ArrowRight') handleTurn(1);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && engineState.current.turnDirection === -1) handleTurn(0);
      if (e.key === 'ArrowRight' && engineState.current.turnDirection === 1) handleTurn(0);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const spawnBee = (state: typeof engineState.current, cvs: HTMLCanvasElement) => {
      const difficultyLevel = Math.floor(state.time / 10);

      if (levelDisplayRef.current) {
        levelDisplayRef.current.innerText = `Lvl ${difficultyLevel + 1}`;
      }

      const currentBeeSpeed = state.baseBeeSpeed + difficultyLevel * 25;
      const angle = Math.random() * Math.PI * 2;

      const distanceToTravel = state.spawnDistance - SHIELD_RADIUS;
      const timeToReach = distanceToTravel / currentBeeSpeed;
      const arrivalTime = state.time + timeToReach;

      let isValid = true;
      for (const arrival of state.plannedArrivals) {
        const timeDiff = Math.abs(arrivalTime - arrival.time);
        const angleDiff = getShortestAngleDiff(angle, arrival.angle);

        const requiredRotation = Math.max(0, angleDiff - SHIELD_ARC * 0.4);
        const requiredTime = requiredRotation / SHIELD_SPEED_RAD + 0.15;

        if (timeDiff < requiredTime) {
          isValid = false;
          break;
        }
      }

      if (isValid) {
        const x = cvs.width / 2 + Math.cos(angle) * state.spawnDistance;
        const y = cvs.height / 2 + Math.sin(angle) * state.spawnDistance;

        state.bees.push({ x, y, angle, speed: currentBeeSpeed });
        state.plannedArrivals.push({ time: arrivalTime, angle });

        state.plannedArrivals = state.plannedArrivals.filter((a) => a.time > state.time);
        const currentSpawnRate = Math.max(0.4, state.baseSpawnRate - difficultyLevel * 0.15);
        state.spawnTimer = currentSpawnRate;
      } else {
        state.spawnTimer = 0.1;
      }
    };

    const update = (dt: number, state: typeof engineState.current, cvs: HTMLCanvasElement) => {
      if (state.status !== 'playing') return;

      state.time += dt;

      if (timeDisplayRef.current) {
        timeDisplayRef.current.innerText = `${state.time.toFixed(1)}s / ${targetTime}s`;
      }

      // Check Win Condition
      if (state.time >= targetTime) {
        state.status = 'win';
        setFinalTime(state.time);
        setUiStatus('win');
        onWin(); // Trigger quest completion callback!
        return;
      }

      // Shield Movement
      state.shieldAngle += state.turnDirection * SHIELD_SPEED_RAD * dt;
      state.shieldAngle = (state.shieldAngle + Math.PI * 2) % (Math.PI * 2);

      // Spawning
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnBee(state, cvs);
      }

      // Bee Collisions
      const cx = cvs.width / 2;
      const cy = cvs.height / 2;

      for (let i = state.bees.length - 1; i >= 0; i--) {
        const bee = state.bees[i];
        bee.x -= Math.cos(bee.angle) * bee.speed * dt;
        bee.y -= Math.sin(bee.angle) * bee.speed * dt;

        const dx = bee.x - cx;
        const dy = bee.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= SHIELD_RADIUS) {
          const angleDiff = getShortestAngleDiff(bee.angle, state.shieldAngle);

          if (angleDiff <= SHIELD_ARC / 2) {
            state.bees.splice(i, 1);
          } else if (dist <= HIVE_RADIUS) {
            state.status = 'gameover';
            setFinalTime(state.time);
            setUiStatus('gameover');
            return;
          }
        }
      }
    };

    const draw = (state: typeof engineState.current, cvs: HTMLCanvasElement, context: CanvasRenderingContext2D) => {
      context.fillStyle = '#2a3b2a';
      context.fillRect(0, 0, cvs.width, cvs.height);

      const cx = cvs.width / 2;
      const cy = cvs.height / 2;

      // Draw Hive
      context.beginPath();
      context.arc(cx, cy, HIVE_RADIUS, 0, Math.PI * 2);
      context.fillStyle = '#f39c12';
      context.fill();
      context.lineWidth = 3;
      context.strokeStyle = '#d35400';
      context.stroke();

      context.strokeStyle = 'rgba(0,0,0,0.2)';
      context.beginPath();
      for (let i = 0; i < 6; i++) {
        context.moveTo(cx, cy);
        context.lineTo(
          cx + Math.cos((i * Math.PI) / 3) * HIVE_RADIUS,
          cy + Math.sin((i * Math.PI) / 3) * HIVE_RADIUS
        );
      }
      context.stroke();

      // Draw Shield
      context.beginPath();
      context.arc(cx, cy, SHIELD_RADIUS, state.shieldAngle - SHIELD_ARC / 2, state.shieldAngle + SHIELD_ARC / 2);
      context.lineWidth = 8;
      context.strokeStyle = '#3498db';
      context.lineCap = 'round';
      context.stroke();

      context.shadowBlur = 15;
      context.shadowColor = '#3498db';
      context.stroke();
      context.shadowBlur = 0;

      // Draw Bees
      for (const bee of state.bees) {
        context.save();
        context.translate(bee.x, bee.y);
        context.rotate(bee.angle + Math.PI);

        context.fillStyle = '#e67e22';
        context.beginPath();
        context.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = 'black';
        context.fillRect(-3, -5, 2, 10);
        context.fillRect(2, -5, 2, 10);

        context.fillStyle = 'rgba(255,255,255,0.7)';
        context.beginPath();
        context.ellipse(2, -7, 4, 8, Math.PI / 4, 0, Math.PI * 2);
        context.ellipse(-2, -7, 4, 8, -Math.PI / 4, 0, Math.PI * 2);
        context.fill();

        context.restore();
      }
    };

    const loop = (timestamp: number) => {
      let dt = (timestamp - engineState.current.lastFrameTime) / 1000;
      engineState.current.lastFrameTime = timestamp;

      if (dt > 0.1) dt = 0.1;

      update(dt, engineState.current, canvas);
      draw(engineState.current, canvas, ctx);

      animationFrameId.current = requestAnimationFrame(loop);
    };

    animationFrameId.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [onWin, targetTime]);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[360px] aspect-[3/4] bg-[#2a3b2a] rounded-2xl shadow-xl overflow-hidden mx-auto touch-none select-none font-sans border-4 border-slate-800"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between">
        <div className="p-3 flex justify-between text-white text-sm font-bold drop-shadow-md bg-black/20">
          <span ref={timeDisplayRef}>0.0s / {targetTime}s</span>
          <span ref={levelDisplayRef}>Lvl 1</span>
        </div>

        {/* Touch Turn Controls */}
        <div className="flex w-full h-[80px] pointer-events-auto p-1 bg-black/20">
          <button
            onPointerDown={() => handleTurn(-1)}
            onPointerUp={() => handleTurn(0)}
            onPointerLeave={() => handleTurn(0)}
            className="flex-1 bg-white/10 border-2 border-white/30 m-1 rounded-xl text-white text-2xl flex justify-center items-center active:bg-white/30 transition-colors"
          >
            ❮ ROTATE LEFT
          </button>
          <button
            onPointerDown={() => handleTurn(1)}
            onPointerUp={() => handleTurn(0)}
            onPointerLeave={() => handleTurn(0)}
            className="flex-1 bg-white/10 border-2 border-white/30 m-1 rounded-xl text-white text-2xl flex justify-center items-center active:bg-white/30 transition-colors"
          >
            ROTATE RIGHT ❯
          </button>
        </div>
      </div>

      {/* Menu / Gameover Overlay */}
      {uiStatus !== 'playing' && (
        <div className="absolute inset-0 bg-black/80 flex flex-col justify-center items-center pointer-events-auto text-white text-center z-10 p-4">
          <h1
            className={`text-2xl font-bold mb-2 ${
              uiStatus === 'win' ? 'text-green-400' : uiStatus === 'gameover' ? 'text-red-400' : 'text-white'
            }`}
          >
            {uiStatus === 'win' ? 'HIVE DEFENDED!' : uiStatus === 'gameover' ? 'HIVE DESTROYED!' : 'Hive Defender'}
          </h1>

          <p className="text-gray-300 text-xs mb-6 max-w-[220px]">
            {uiStatus === 'win' ? (
              'You successfully protected the hive!'
            ) : uiStatus === 'gameover' ? (
              `You survived for ${finalTime.toFixed(1)}s.`
            ) : (
              `Defend the hive for ${targetTime} seconds using the rotate buttons!`
            )}
          </p>

          <button
            onClick={startGame}
            className="px-6 py-2.5 text-sm bg-amber-400 text-slate-900 font-extrabold rounded-full hover:bg-amber-300 transition-all shadow-md active:scale-95"
          >
            {uiStatus === 'menu' ? 'START DEFENSE' : 'RETRY'}
          </button>
        </div>
      )}
    </div>
  );
}