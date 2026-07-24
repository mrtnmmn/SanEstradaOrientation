// app/components/TilesMinigame.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Tile {
  id: number;
  lane: number;
  y: number;
  hit: boolean;
  missed: boolean;
}

interface TilesMinigameProps {
  targetScore?: number;
  onWin: () => void;
}

export default function TilesMinigame({ targetScore = 20, onWin }: TilesMinigameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | undefined>(undefined);

  // Audio Reference
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'GAMEOVER' | 'WIN'>('START');

  const maxMisses = 5;
  const TILE_HEIGHT_RATIO = 0.2;

  const gameEngine = useRef({
    status: 'START' as 'START' | 'PLAYING' | 'GAMEOVER' | 'WIN',
    score: 0,
    misses: 0,
    tiles: [] as Tile[],
    nextTileId: 1,
    lastFrameTime: 0,
    spawnTimer: 0,
    fallSpeed: 0.5,
  });

  // Preload Audio on Component Mount
  useEffect(() => {
    const audio = new Audio('/audio/background-beat.mp3');
    audio.loop = true; // Loop the music while playing
    audio.volume = 0.5; // Set volume to 50%
    audioRef.current = audio;

    return () => {
      // Pause and cleanup audio when leaving the component
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  const startGame = () => {
    // 🔊 UNLOCK & PLAY AUDIO (Triggered by user interaction button click)
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((err) => console.log('Audio autoplay blocked:', err));
    }

    gameEngine.current = {
      status: 'PLAYING',
      score: 0,
      misses: 0,
      tiles: [],
      nextTileId: 1,
      lastFrameTime: performance.now(),
      spawnTimer: 0,
      fallSpeed: 0.5,
    };

    setScore(0);
    setMisses(0);
    setGameState('PLAYING');
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const spawnTile = () => {
    const lane = Math.floor(Math.random() * 4);
    gameEngine.current.tiles.push({
      id: gameEngine.current.nextTileId++,
      lane,
      y: -TILE_HEIGHT_RATIO,
      hit: false,
      missed: false,
    });
  };

  const handleTapCoordinates = (clientX: number, clientY: number) => {
    const engine = gameEngine.current;
    if (engine.status !== 'PLAYING') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const canvasX = (clientX - rect.left) * scaleX;
    const canvasY = (clientY - rect.top) * scaleY;

    const laneWidth = canvas.width / 4;
    const tappedLane = Math.floor(canvasX / laneWidth);

    if (tappedLane < 0 || tappedLane > 3) return;

    const normalizedTapY = canvasY / canvas.height;
    const hitZoneMin = 0.6;
    const hitZoneMax = 1.05;

    let tileHit = false;

    for (const tile of engine.tiles) {
      if (tile.lane === tappedLane && !tile.hit && !tile.missed) {
        if (tile.y >= hitZoneMin && tile.y <= hitZoneMax) {
          tile.hit = true;
          tileHit = true;

          engine.score += 1;
          setScore(engine.score);

          if (engine.score >= targetScore) {
            engine.status = 'WIN';
            setGameState('WIN');
            stopAudio(); // Stop music on win
            onWin();
          }
          break;
        }
      }
    }

    if (!tileHit && normalizedTapY >= hitZoneMin) {
      engine.misses += 1;
      setMisses(engine.misses);

      if (engine.misses >= maxMisses) {
        engine.status = 'GAMEOVER';
        setGameState('GAMEOVER');
        stopAudio(); // Stop music on game over
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const update = (dt: number) => {
      const engine = gameEngine.current;
      if (engine.status !== 'PLAYING') return;

      const spawnInterval = TILE_HEIGHT_RATIO / engine.fallSpeed;

      engine.spawnTimer += dt;
      if (engine.spawnTimer >= spawnInterval) {
        spawnTile();
        engine.spawnTimer = 0;
      }

      for (const tile of engine.tiles) {
        if (!tile.hit) {
          tile.y += engine.fallSpeed * dt;
        }

        if (tile.y > 1.05 && !tile.hit && !tile.missed) {
          tile.missed = true;
          engine.misses += 1;
          setMisses(engine.misses);

          if (engine.misses >= maxMisses) {
            engine.status = 'GAMEOVER';
            setGameState('GAMEOVER');
            stopAudio();
            return;
          }
        }
      }

      engine.tiles = engine.tiles.filter((t) => t.y <= 1.2 && !t.hit);
    };

    const draw = () => {
      const engine = gameEngine.current;
      const w = canvas.width;
      const h = canvas.height;
      const laneW = w / 4;

      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#27272a';
      ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(i * laneW, 0);
        ctx.lineTo(i * laneW, h);
        ctx.stroke();
      }

      const targetY = h * 0.75;
      const targetH = h * 0.2;
      ctx.fillStyle = 'rgba(39, 39, 42, 0.5)';
      ctx.fillRect(0, targetY, w, targetH);

      ctx.strokeStyle = '#a1a1aa';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, targetY, w, targetH);

      const tileH = h * TILE_HEIGHT_RATIO;
      for (const tile of engine.tiles) {
        if (tile.hit) continue;

        const tileX = tile.lane * laneW;
        const tileYPx = tile.y * h;

        ctx.fillStyle = tile.missed ? '#ef4444' : '#f4f4f5';
        ctx.fillRect(tileX + 2, tileYPx, laneW - 4, tileH);

        ctx.strokeStyle = tile.missed ? '#991b1b' : '#d4d4d8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tileX + 2, tileYPx, laneW - 4, tileH);
      }
    };

    const loop = (timestamp: number) => {
      const engine = gameEngine.current;
      let dt = (timestamp - engine.lastFrameTime) / 1000;
      engine.lastFrameTime = timestamp;

      if (dt > 0.1) dt = 0.1;

      update(dt);
      draw();

      requestRef.current = requestAnimationFrame(loop);
    };

    if (containerRef.current) {
      canvas.width = containerRef.current.clientWidth;
      canvas.height = containerRef.current.clientHeight;
    }

    requestRef.current = requestAnimationFrame(loop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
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
      <div className="absolute top-3 left-3 right-3 flex justify-between text-xs font-bold pointer-events-none drop-shadow z-10">
        <span className="text-zinc-100 bg-zinc-900/90 px-3 py-1.5 rounded-full border border-zinc-800">
          Tiles: {score} / {targetScore}
        </span>
        <span className="text-red-400 bg-zinc-900/90 px-3 py-1.5 rounded-full border border-zinc-800">
          Misses: {misses} / {maxMisses}
        </span>
      </div>

      {/* Overlay Screens */}
      {gameState === 'START' && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center text-white z-20">
          <h2 className="text-2xl font-black mb-1">BEAT DROP</h2>
          <p className="text-xs text-zinc-400 mb-6 max-w-[200px]">
            Tap the falling tiles when they reach the target line at the bottom! Hit {targetScore} tiles to win.
          </p>
          <button
            onClick={startGame}
            className="px-6 py-2.5 bg-zinc-100 text-zinc-900 font-extrabold rounded-full text-xs uppercase shadow-md active:scale-95 transition-all"
          >
            Start Game 🎵
          </button>
        </div>
      )}

      {gameState === 'GAMEOVER' && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center text-white z-20">
          <h2 className="text-2xl font-black text-red-500 mb-1">FAILED</h2>
          <p className="text-xs text-zinc-400 mb-6">Too many tiles missed!</p>
          <button
            onClick={startGame}
            className="px-6 py-2.5 bg-zinc-100 text-zinc-900 font-extrabold rounded-full text-xs uppercase shadow-md active:scale-95 transition-all"
          >
            Retry
          </button>
        </div>
      )}

      {gameState === 'WIN' && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center text-white z-20">
          <h2 className="text-2xl font-black text-emerald-400 mb-1">QUEST CLEARED!</h2>
          <p className="text-xs text-zinc-300">You successfully tapped all target tiles!</p>
        </div>
      )}
    </div>
  );
}