// app/components/BarrelBasketballMinigame.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';

interface BarrelBasketballProps {
  targetScore?: number;
  maxShots?: number;
  onWin: () => void;
}

export default function BarrelBasketballMinigame({
  targetScore = 3,
  maxShots = 10,
  onWin,
}: BarrelBasketballProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number | undefined>(undefined);

  const [score, setScore] = useState<number>(0);
  const [shots, setShots] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('Tap the barrel to kick it!');
  const [gameStateStatus, setGameStateStatus] = useState<'IDLE' | 'MOVING' | 'WIN' | 'LOST'>('IDLE');

  const gameState = useRef<'idle' | 'moving' | 'won' | 'lost'>('idle');

  const gameData = useRef({
    score: 0,
    shots: 0,
    GRAVITY: 0.35,
    FRICTION_AIR: 0.99,
    KICK_POWER_X_MULT: 15,
  });

  const hoop = useRef({
    x: 0,
    baseY: 0,
    y: 0,
    width: 35,
    height: 12,
    speed: 2,
    direction: 1,
    t: 0,
    init(w: number, h: number) {
      this.baseY = h * 0.25;
      this.x = w / 2;
      this.y = this.baseY;
    },
    update(w: number) {
      this.t += 0.05;
      this.x += this.speed * this.direction;
      if (this.x > w - this.width - 10 || this.x < this.width + 10) {
        this.direction *= -1;
      }
      this.y = this.baseY + Math.sin(this.t * 0.5) * 10;
    },
  });

  const barrel = useRef({
    x: 0,
    y: 0,
    radius: 20,
    vx: 0,
    vy: 0,
    rotation: 0,
    bounceCooldown: 0,
    scored: false,
    init(w: number, h: number) {
      this.radius = Math.min(w, h) * 0.08;
      this.x = w / 2;
      this.y = h - this.radius * 2.5;
      this.vx = 0;
      this.vy = 0;
      this.rotation = 0;
      this.bounceCooldown = 0;
      this.scored = false;
    },
  });

  const checkEndGame = (w: number, h: number) => {
    if (gameData.current.shots >= maxShots) {
      if (gameData.current.score >= targetScore) {
        gameState.current = 'won';
        setGameStateStatus('WIN');
        setStatusMessage(`VICTORY! ${gameData.current.score} baskets scored!`);
        onWin(); // Quest cleared callback!
      } else {
        gameState.current = 'lost';
        setGameStateStatus('LOST');
        setStatusMessage(`Game Over! Only ${gameData.current.score} baskets.`);
      }
    } else {
      barrel.current.init(w, h);
      gameState.current = 'idle';
      setGameStateStatus('IDLE');
      if (!barrel.current.scored) {
        setStatusMessage('Get ready for your next shot!');
      }
    }
  };

  const restartGame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    gameData.current.score = 0;
    gameData.current.shots = 0;
    setScore(0);
    setShots(0);
    barrel.current.init(canvas.width, canvas.height);
    gameState.current = 'idle';
    setGameStateStatus('IDLE');
    setStatusMessage('Tap the barrel to kick it!');
  };

  const handleTapCoordinates = (clientX: number, clientY: number) => {
    if (gameState.current === 'won' || gameState.current === 'lost') {
      restartGame();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const touchX = (clientX - rect.left) * scaleX;
    const touchY = (clientY - rect.top) * scaleY;

    const b = barrel.current;

    if (gameState.current === 'idle') {
      const dx = touchX - b.x;
      const dy = touchY - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < b.radius + 20) {
        gameData.current.shots++;
        setShots(gameData.current.shots);
        gameState.current = 'moving';
        setGameStateStatus('MOVING');
        setStatusMessage(`Shot #${gameData.current.shots}!`);

        const extraHeight = 120;
        const distanceToHoopY = Math.abs(b.y - hoop.current.y);
        b.vy = -Math.sqrt(2 * gameData.current.GRAVITY * (distanceToHoopY + extraHeight));
        b.vx = (-dx / b.radius) * gameData.current.KICK_POWER_X_MULT + (Math.random() - 0.5);
      }
    }
  };

  // --- NATIVE TOUCH & MOUSE LISTENERS ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      if (e.changedTouches.length > 0) {
        const touch = e.changedTouches[0];
        handleTapCoordinates(touch.clientX, touch.clientY);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      handleTapCoordinates(e.clientX, e.clientY);
    };

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('mousedown', handleMouseDown);

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  // --- GAME LOOP ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !containerRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = containerRef.current.clientWidth;
    canvas.height = containerRef.current.clientHeight;

    const w = canvas.width;
    const h = canvas.height;

    hoop.current.init(w, h);
    barrel.current.init(w, h);

    const loop = () => {
      ctx.clearRect(0, 0, w, h);

      // Floor Background
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, h - 60, w, 60);

      // Update Hoop
      hoop.current.update(w);

      // Draw Hoop (Back)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(hoop.current.x, hoop.current.y, hoop.current.width, hoop.current.height, 0, Math.PI, 0);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(hoop.current.x - hoop.current.width, hoop.current.y, 4, 0, Math.PI * 2);
      ctx.arc(hoop.current.x + hoop.current.width, hoop.current.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Barrel Physics
      const b = barrel.current;
      if (gameState.current === 'moving') {
        if (b.bounceCooldown > 0) b.bounceCooldown--;

        b.vy += gameData.current.GRAVITY;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= gameData.current.FRICTION_AIR;
        b.rotation += b.vx * 0.01;

        // Wall Bounces
        if (b.x < b.radius) {
          b.x = b.radius;
          b.vx *= -0.6;
        } else if (b.x > w - b.radius) {
          b.x = w - b.radius;
          b.vx *= -0.6;
        }

        // Rim Collisions
        if (b.bounceCooldown === 0 && Math.abs(b.y - hoop.current.y) < b.radius) {
          const leftRimX = hoop.current.x - hoop.current.width;
          const rightRimX = hoop.current.x + hoop.current.width;

          if (Math.hypot(b.x - leftRimX, b.y - hoop.current.y) < b.radius * 0.9) {
            b.vy *= -0.6;
            b.vx = b.x > leftRimX ? 3 : -4;
            b.bounceCooldown = 20;
          } else if (Math.hypot(b.x - rightRimX, b.y - hoop.current.y) < b.radius * 0.9) {
            b.vy *= -0.6;
            b.vx = b.x < rightRimX ? -3 : 4;
            b.bounceCooldown = 20;
          }
        }

        // Basket Score Check
        const prevY = b.y - b.vy;
        if (b.vy > 0 && !b.scored && prevY < hoop.current.y && b.y >= hoop.current.y) {
          if (Math.abs(b.x - hoop.current.x) <= hoop.current.width) {
            b.scored = true;
            gameData.current.score++;
            setScore(gameData.current.score);
            setStatusMessage('BASKET SCORED!');
            b.vx *= 0.6;
            b.vy *= 0.6;
          }
        }

        if (b.y > h + b.radius * 3) {
          checkEndGame(w, h);
        }
      }

      // Draw Barrel Ball
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rotation);

      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ea580c';
      ctx.fill();
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Barrel Stripes
      ctx.strokeStyle = '#27272a';
      ctx.lineWidth = b.radius * 0.1;
      ctx.beginPath();
      ctx.moveTo(0, -b.radius);
      ctx.lineTo(0, b.radius);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-b.radius, 0);
      ctx.lineTo(b.radius, 0);
      ctx.stroke();
      ctx.restore();

      // Draw Hoop (Front Rim)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(hoop.current.x, hoop.current.y, hoop.current.width, hoop.current.height, 0, 0, Math.PI);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[320px] aspect-[3/4] rounded-2xl overflow-hidden border-4 border-zinc-800 shadow-xl mx-auto select-none font-sans bg-zinc-950"
      style={{ touchAction: 'none' }}
    >
      <canvas ref={canvasRef} className="block w-full h-full cursor-pointer" />

      {/* HUD Bar */}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-center text-xs font-bold pointer-events-none drop-shadow z-10">
        <span className="text-amber-400 bg-zinc-900/90 px-3 py-1.5 rounded-full border border-zinc-800">
          Baskets: {score} / {targetScore}
        </span>
        <span className="text-zinc-300 bg-zinc-900/90 px-3 py-1.5 rounded-full border border-zinc-800">
          Shots: {shots} / {maxShots}
        </span>
      </div>

      {/* Dynamic Status Text */}
      <div className="absolute bottom-16 left-0 right-0 text-center pointer-events-none z-10">
        <span className="text-xs font-extrabold uppercase bg-zinc-900/90 text-zinc-100 px-4 py-1.5 rounded-full border border-zinc-800">
          {statusMessage}
        </span>
      </div>

      {/* GAME OVER / RESTART OVERLAY */}
      {gameStateStatus === 'LOST' && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center text-white z-20">
          <h2 className="text-2xl font-black text-red-500 mb-1">TRY AGAIN!</h2>
          <p className="text-xs text-zinc-400 mb-6">
            Scored {score} of {targetScore} needed baskets.
          </p>
          <button
            onClick={restartGame}
            className="px-6 py-2.5 bg-zinc-100 text-zinc-900 font-extrabold rounded-full text-xs uppercase shadow-md active:scale-95 transition-all"
          >
            Retry
          </button>
        </div>
      )}

      {gameStateStatus === 'WIN' && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center text-white z-20">
          <h2 className="text-2xl font-black text-emerald-400 mb-1">QUEST CLEARED!</h2>
          <p className="text-xs text-zinc-300">Great shooting!</p>
        </div>
      )}
    </div>
  );
}