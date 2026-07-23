// app/components/AsteroidShooterMinigame.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Ship {
  x: number;
  y: number;
  radius: number;
  speed: number;
  isMovingLeft: boolean;
  isMovingRight: boolean;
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

  // Explicit initial value for React 19+ strict typings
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
      y: 560,
      radius: 15,
      speed: 3.5,
      isMovingLeft: false,
      isMovingRight: false,
      lastShotTime: 0,
      shootInterval: 400,
    } as Ship,
    bullets: [] as Bullet[],
    asteroids: [] as Asteroid[],
  });

  const resetGame = () => {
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
        x: 200,
        y: 560,
        radius: 15,
        speed: 3.5,
        isMovingLeft: false,
        isMovingRight: false,
        lastShotTime: 0,
        shootInterval: 400,
      },
      bullets: [],
      asteroids: [],
    };
    setScore(0);
    setTime(0);
    setGameStateStatus('PLAYING');
  };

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
      const distance = Math.sqrt(dx * dx + dy * dy);
      return distance < obj1.radius + obj2.radius;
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

      if (state.ship.isMovingLeft) state.ship.x -= state.ship.speed;
      if (state.ship.isMovingRight) state.ship.x += state.ship.speed;
      state.ship.x = Math.max(state.ship.radius, Math.min(canvas.width - state.ship.radius, state.ship.x));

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

      if (timestamp - state.lastSpawnTime > state.spawnInterval) {
        state.asteroids.push({
          x: canvas.width / 2,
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
                  onWin(); // Trigger quest completion callback!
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

      for (const a of state.asteroids) {
        if (checkCollision(state.ship, a)) {
          state.isGameOver = true;
          setGameStateStatus('GAMEOVER');
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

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

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') state.ship.isMovingLeft = true;
      if (e.key === 'ArrowRight') state.ship.isMovingRight = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') state.ship.isMovingLeft = false;
      if (e.key === 'ArrowRight') state.ship.isMovingRight = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameStateStatus, onWin, targetScore]);

  const handleLeftDown = (e: React.SyntheticEvent) => {
    e.preventDefault();
    gameState.current.ship.isMovingLeft = true;
  };
  const handleLeftUp = (e: React.SyntheticEvent) => {
    e.preventDefault();
    gameState.current.ship.isMovingLeft = false;
  };
  const handleRightDown = (e: React.SyntheticEvent) => {
    e.preventDefault();
    gameState.current.ship.isMovingRight = true;
  };
  const handleRightUp = (e: React.SyntheticEvent) => {
    e.preventDefault();
    gameState.current.ship.isMovingRight = false;
  };

  return (
    <div className="w-full flex flex-col items-center justify-center touch-none select-none">
      <div className="relative w-full max-w-[320px] flex flex-col items-center">
        {/* Canvas Screen */}
        <div className="relative w-full rounded-2xl overflow-hidden border-4 border-slate-800 shadow-lg bg-[#050510]">
          <canvas ref={canvasRef} width={400} height={600} className="w-full aspect-[2/3] block" />

          {/* HUD Overlay */}
          <div className="absolute top-2 left-2 right-2 flex justify-between text-xs font-bold text-cyan-400 bg-slate-900/80 px-3 py-1.5 rounded-full border border-cyan-500/30">
            <span>Score: {score} / {targetScore}</span>
            <span>Time: {time}s</span>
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

        {/* Touch Controls */}
        <div className="grid grid-cols-2 gap-3 w-full mt-3">
          <button
            onMouseDown={handleLeftDown}
            onMouseUp={handleLeftUp}
            onMouseLeave={handleLeftUp}
            onTouchStart={handleLeftDown}
            onTouchEnd={handleLeftUp}
            className="py-3 bg-slate-800 active:bg-slate-700 text-cyan-400 font-black rounded-xl text-xs border-2 border-slate-700 shadow-md transition-all active:scale-95"
          >
            ◀ LEFT
          </button>
          <button
            onMouseDown={handleRightDown}
            onMouseUp={handleRightUp}
            onMouseLeave={handleRightUp}
            onTouchStart={handleRightDown}
            onTouchEnd={handleRightUp}
            className="py-3 bg-slate-800 active:bg-slate-700 text-cyan-400 font-black rounded-xl text-xs border-2 border-slate-700 shadow-md transition-all active:scale-95"
          >
            RIGHT ▶
          </button>
        </div>
      </div>
    </div>
  );
}