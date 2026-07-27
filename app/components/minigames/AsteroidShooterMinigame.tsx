// app/components/AsteroidShooterMinigame.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Ship {
  x: number;
  y: number;
  radius: number;
  lastShotTime: number;
  shootInterval: number;
}

interface Bullet {
  x: number;
  y: number;
  radius: number;
  speed: number;
}

interface Asteroid {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  hp: number;
  isFragment: boolean;
}

interface AsteroidShooterProps {
  targetScore?: number;
  onWin: () => void;
}

export default function AsteroidShooterMinigame({ targetScore = 10, onWin }: AsteroidShooterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | undefined>(undefined);

  const [score, setScore] = useState(0);
  const [time, setTime] = useState(0);
  const [gameStateStatus, setGameStateStatus] = useState<'PLAYING' | 'GAMEOVER' | 'WIN'>('PLAYING');

  const gameState = useRef({
    isGameOver: false,
    isGameWon: false,
    score: 0,
    time: 0,
    startTime: null as number | null,
    lastDifficultyIncrease: 0,
    spawnInterval: 1800,
    asteroidBaseSpeed: 0.5,
    lastSpawnTime: 0,
    ship: {
      x: 200,
      y: 520,
      radius: 18,
      lastShotTime: 0,
      shootInterval: 350,
    } as Ship,
    bullets: [] as Bullet[],
    asteroids: [] as Asteroid[],
  });

  const resetGame = () => {
    const canvas = canvasRef.current;
    const initialX = canvas ? canvas.width / 2 : 200;

    gameState.current = {
      isGameOver: false,
      isGameWon: false,
      score: 0,
      time: 0,
      startTime: null,
      lastDifficultyIncrease: 0,
      spawnInterval: 1800,
      asteroidBaseSpeed: 0.5,
      lastSpawnTime: 0,
      ship: {
        x: initialX,
        y: 520,
        radius: 18,
        lastShotTime: 0,
        shootInterval: 350,
      },
      bullets: [],
      asteroids: [],
    };
    setScore(0);
    setTime(0);
    setGameStateStatus('PLAYING');
  };

  // Helper function to update ship position based on drag coordinates
  const handleDrag = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas || gameState.current.isGameOver || gameState.current.isGameWon) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const canvasX = (clientX - rect.left) * scaleX;

    // Clamp ship position within canvas boundaries
    const { ship } = gameState.current;
    ship.x = Math.max(ship.radius, Math.min(canvas.width - ship.radius, canvasX));
  };

  // Attach native drag/touch listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault(); // Stop mobile browser scrolling while dragging
      if (e.touches.length > 0) {
        handleDrag(e.touches[0].clientX);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      if (e.touches.length > 0) {
        handleDrag(e.touches[0].clientX);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (e.buttons === 1) { // Left-click drag
        handleDrag(e.clientX);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      handleDrag(e.clientX);
    };

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Main Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = gameState.current;

    const checkCollision = (
      obj1: { x: number; y: number; radius: number },
      obj2: { x: number; y: number; radius: number }
    ) => {
      const dx = obj1.x - obj2.x;
      const dy = obj1.y - obj2.y;
      return Math.sqrt(dx * dx + dy * dy) < obj1.radius + obj2.radius;
    };

    const resolveAsteroidCollisions = () => {
      const { asteroids } = state;
      for (let i = 0; i < asteroids.length; i++) {
        for (let j = i + 1; j < asteroids.length; j++) {
          const a1 = asteroids[i];
          const a2 = asteroids[j];

          let dx = a2.x - a1.x;
          let dy = a2.y - a1.y;
          let dist = Math.sqrt(dx * dx + dy * dy);
          if (dist === 0) {
            dx = 0.1;
            dist = 0.1;
          }

          const minDist = a1.radius + a2.radius;

          if (dist < minDist) {
            const overlap = minDist - dist;
            const nx = dx / dist;
            const ny = dy / dist;

            const m1 = a1.radius;
            const m2 = a2.radius;
            const totalM = m1 + m2;

            a1.x -= nx * (overlap * (m2 / totalM));
            a1.y -= ny * (overlap * (m2 / totalM));
            a2.x += nx * (overlap * (m1 / totalM));
            a2.y += ny * (overlap * (m1 / totalM));

            const kx = a1.vx - a2.vx;
            const ky = a1.vy - a2.vy;
            const p = (2 * (nx * kx + ny * ky)) / (m1 + m2);

            a1.vx -= p * m2 * nx;
            a1.vy -= p * m2 * ny;
            a2.vx += p * m1 * nx;
            a2.vy += p * m1 * ny;
          }
        }
      }
    };

    const update = (timestamp: number, elapsedTime: number) => {
      const currentSeconds = Math.floor(elapsedTime / 1000);
      if (state.time !== currentSeconds) {
        state.time = currentSeconds;
        setTime(currentSeconds);
      }

      if (elapsedTime - state.lastDifficultyIncrease > 10000) {
        state.spawnInterval = Math.max(500, state.spawnInterval * 0.85);
        state.asteroidBaseSpeed += 0.2;
        state.lastDifficultyIncrease = elapsedTime;
      }

      // Auto-Shooting Bullets
      if (timestamp - state.ship.lastShotTime > state.ship.shootInterval) {
        state.bullets.push({
          x: state.ship.x,
          y: state.ship.y - state.ship.radius,
          radius: 2,
          speed: 8,
        });
        state.ship.lastShotTime = timestamp;
      }

      state.bullets.forEach((b) => (b.y -= b.speed));
      state.bullets = state.bullets.filter((b) => b.y > -20);

      // Spawning Asteroids
      if (timestamp - state.lastSpawnTime > state.spawnInterval) {
        state.asteroids.push({
          x: Math.random() * (canvas.width - 60) + 30,
          y: -30,
          radius: 20,
          vx: (Math.random() - 0.5) * 2,
          vy: state.asteroidBaseSpeed + Math.random() * 0.5,
          hp: 5,
          isFragment: false,
        });
        state.lastSpawnTime = timestamp;
      }

      resolveAsteroidCollisions();

      state.asteroids.forEach((a) => {
        a.x += a.vx;
        a.y += a.vy;
      });

      state.asteroids = state.asteroids.filter(
        (a) => a.y - a.radius < canvas.height + 50 && a.x + a.radius > -50 && a.x - a.radius < canvas.width + 50
      );

      // Bullet & Asteroid Collision
      for (let i = state.bullets.length - 1; i >= 0; i--) {
        for (let j = state.asteroids.length - 1; j >= 0; j--) {
          const b = state.bullets[i];
          const a = state.asteroids[j];

          if (b && a && checkCollision(b, a)) {
            state.bullets.splice(i, 1);
            a.hp -= 1;

            if (a.hp <= 0) {
              const deadAsteroid = state.asteroids.splice(j, 1)[0];

              if (!deadAsteroid.isFragment) {
                state.score++;
                setScore(state.score);

                const numFragments = Math.random() < 0.5 ? 3 : 4;
                const spawnRadius = 10;

                for (let f = 0; f < numFragments; f++) {
                  const angle = (f / numFragments) * Math.PI * 2;
                  state.asteroids.push({
                    x: deadAsteroid.x + Math.cos(angle) * spawnRadius,
                    y: deadAsteroid.y + Math.sin(angle) * spawnRadius,
                    radius: 12,
                    vx: deadAsteroid.vx / 0.8 - (Math.random() - 0.5) * 6,
                    vy: deadAsteroid.vy / 0.8 - (Math.random() - 0.5) * 6,
                    hp: 1,
                    isFragment: true,
                  });
                }

                if (state.score >= targetScore) {
                  state.isGameWon = true;
                  setGameStateStatus('WIN');
                  onWin();
                }
              }
            } else {
              a.vx *= 0.7;
              a.vy *= 0.7;
            }
            break;
          }
        }
      }

      // Ship & Asteroid Collision Check
      for (const a of state.asteroids) {
        if (checkCollision(state.ship, a)) {
          state.isGameOver = true;
          setGameStateStatus('GAMEOVER');
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Drag Instruction Bar at Bottom
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(0, canvas.height - 40, canvas.width, 40);

      // Draw Ship
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.moveTo(state.ship.x, state.ship.y - state.ship.radius);
      ctx.lineTo(state.ship.x - state.ship.radius, state.ship.y + state.ship.radius);
      ctx.lineTo(state.ship.x + state.ship.radius, state.ship.y + state.ship.radius);
      ctx.fill();
      ctx.closePath();

      // Draw Bullets
      ctx.fillStyle = '#00ff88';
      state.bullets.forEach((b) => {
        ctx.fillRect(b.x - 1.5, b.y, 3, 15);
      });

      // Draw Asteroids
      state.asteroids.forEach((a) => {
        ctx.fillStyle = a.isFragment ? '#ffaa00' : '#8899aa';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.closePath();

        if (!a.isFragment) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '14px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(a.hp.toString(), a.x, a.y);
        }
      });
    };

    const gameLoop = (timestamp: number) => {
      if (!state.startTime) state.startTime = timestamp;
      const elapsedTime = timestamp - state.startTime;

      if (!state.isGameOver && !state.isGameWon) {
        update(timestamp, elapsedTime);
        draw();
        requestRef.current = requestAnimationFrame(gameLoop);
      } else {
        draw();
      }
    };

    requestRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameStateStatus, onWin, targetScore]);

  return (
    <div className="w-full flex flex-col items-center justify-center touch-none select-none">
      <div className="relative w-full max-w-[320px] flex flex-col items-center">
        {/* Canvas Screen */}
        <div className="relative w-full rounded-2xl overflow-hidden border-4 border-slate-800 shadow-lg bg-[#050510]">
          <canvas
            ref={canvasRef}
            width={400}
            height={600}
            className="w-full aspect-[2/3] block cursor-pointer"
          />

          {/* HUD Overlay */}
          <div className="absolute top-2 left-2 right-2 flex justify-between text-xs font-bold text-cyan-400 bg-slate-900/80 px-3 py-1.5 rounded-full border border-cyan-500/30">
            <span>Score: {score} / {targetScore}</span>
            <span>Time: {time}s</span>
          </div>

          {/* Bottom Hint */}
          <div className="absolute bottom-2 left-0 right-0 text-center pointer-events-none">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-900/60 px-3 py-1 rounded-full">
              👆 Drag finger to move ship
            </span>
          </div>

          {/* Center Overlay Screen */}
          {gameStateStatus !== 'PLAYING' && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-4 text-center">
              <h2 className={`text-2xl font-black mb-2 ${gameStateStatus === 'WIN' ? 'text-emerald-400' : 'text-red-500'}`}>
                {gameStateStatus === 'WIN' ? 'SECTOR CLEARED!' : 'SHIP DESTROYED!'}
              </h2>
              <p className="text-xs text-slate-300 mb-6">
                {gameStateStatus === 'WIN' ? 'Quest objective completed!' : 'Try again to clear the asteroid field.'}
              </p>
              {gameStateStatus === 'GAMEOVER' && (
                <button
                  onClick={resetGame}
                  className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black rounded-full text-xs uppercase transition-all shadow-md active:scale-95"
                >
                  RETRY
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}