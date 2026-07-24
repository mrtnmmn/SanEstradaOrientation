// app/components/TilesMinigame.tsx
'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';

interface Tile {
  fila: number;
  col: number;
  pulsado: boolean;
  fallado: boolean;
}

const NUM_COLS = 4;
const ROWS_ON_SCREEN = 5;
const MAX_FILAS_MATRIZ = 60;
const MAX_FALLOS = 5;

interface TilesMinigameProps {
  targetScore?: number;
  onWin: () => void;
}

export default function TilesMinigame({ targetScore = 20, onWin }: TilesMinigameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | undefined>(undefined);

  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);

  const gameData = useRef({
    globalY: 0,
    velocidad: 0,
    tilesActivos: [] as Tile[],
    juegoActivo: false,
    puntuacion: 0,
    fallos: 0,
  });

  const dims = useRef({ width: 0, height: 0, colWidth: 0, tileHeight: 0 });

  const dibujarFondo = useCallback((ctx: CanvasRenderingContext2D) => {
    const { width, height, colWidth, tileHeight } = dims.current;

    ctx.fillStyle = '#09090b'; // dark zinc background
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 1;

    for (let i = 1; i < NUM_COLS; i++) {
      ctx.beginPath();
      ctx.moveTo(i * colWidth, 0);
      ctx.lineTo(i * colWidth, height);
      ctx.stroke();
    }

    const offsetMovimiento = gameData.current.globalY % tileHeight;
    for (let i = 0; i <= ROWS_ON_SCREEN + 1; i++) {
      const y = i * tileHeight + offsetMovimiento - tileHeight;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }, []);

  const redimensionar = useCallback(() => {
    if (!canvasRef.current || !containerRef.current) return;
    const canvas = canvasRef.current;

    canvas.width = containerRef.current.clientWidth;
    canvas.height = containerRef.current.clientHeight;

    dims.current.width = canvas.width;
    dims.current.height = canvas.height;
    dims.current.colWidth = canvas.width / NUM_COLS;
    dims.current.tileHeight = canvas.height / ROWS_ON_SCREEN;

    if (!gameData.current.juegoActivo) {
      const ctx = canvas.getContext('2d');
      if (ctx) dibujarFondo(ctx);
    }
  }, [dibujarFondo]);

  const generarMatriz = () => {
    gameData.current.tilesActivos = [];

    for (let fila = 0; fila < MAX_FILAS_MATRIZ; fila++) {
      const filaDatos = [0, 0, 0, 0];
      const cantidadRectangulos = Math.random() < 0.2 ? 2 : 1;
      const columnasElegidas: number[] = [];

      while (columnasElegidas.length < cantidadRectangulos) {
        const colAleatoria = Math.floor(Math.random() * NUM_COLS);
        if (!columnasElegidas.includes(colAleatoria)) {
          columnasElegidas.push(colAleatoria);
          filaDatos[colAleatoria] = 1;
        }
      }

      for (let col = 0; col < NUM_COLS; col++) {
        if (filaDatos[col] === 1) {
          gameData.current.tilesActivos.push({
            fila: fila,
            col: col,
            pulsado: false,
            fallado: false,
          });
        }
      }
    }
  };

  const terminarJuego = useCallback(() => {
    gameData.current.juegoActivo = false;
    setGameState('gameover');
  }, []);

  const registrarFallo = useCallback(() => {
    gameData.current.fallos++;
    setMisses(gameData.current.fallos);
    if (gameData.current.fallos >= MAX_FALLOS) {
      terminarJuego();
    }
  }, [terminarJuego]);

  const dibujarBotones = useCallback((ctx: CanvasRenderingContext2D) => {
    const { width, height, colWidth, tileHeight } = dims.current;
    const zonaGolpeY = height - tileHeight;

    ctx.fillStyle = 'rgba(161, 161, 170, 0.15)';
    ctx.fillRect(0, zonaGolpeY, width, tileHeight);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    for (let i = 0; i < NUM_COLS; i++) {
      ctx.strokeRect(i * colWidth + 2, zonaGolpeY + 2, colWidth - 4, tileHeight - 4);
    }
  }, []);

  const loopJuego = useCallback(() => {
    if (!gameData.current.juegoActivo || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, colWidth, tileHeight } = dims.current;

    gameData.current.globalY += gameData.current.velocidad;

    ctx.clearRect(0, 0, width, height);
    dibujarFondo(ctx);
    dibujarBotones(ctx);

    let tilesEnPantalla = 0;

    for (let i = 0; i < gameData.current.tilesActivos.length; i++) {
      const tile = gameData.current.tilesActivos[i];
      const tileY = gameData.current.globalY - tile.fila * tileHeight - tileHeight;

      if (tileY > height && !tile.pulsado && !tile.fallado) {
        tile.fallado = true;
        registrarFallo();
      }

      if (tileY > -tileHeight && tileY < height) {
        tilesEnPantalla++;

        if (!tile.pulsado && !tile.fallado) {
          ctx.fillStyle = '#ffffff';
        } else if (tile.pulsado) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        } else if (tile.fallado) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
        }

        ctx.fillRect(tile.col * colWidth + 2, tileY + 2, colWidth - 4, tileHeight - 4);
      }
    }

    if (tilesEnPantalla === 0 && gameData.current.globalY > MAX_FILAS_MATRIZ * tileHeight + height) {
      terminarJuego();
      return;
    }

    gameData.current.velocidad += 0.0008;
    requestRef.current = requestAnimationFrame(loopJuego);
  }, [dibujarFondo, dibujarBotones, registrarFallo, terminarJuego]);

  // Mobile & Desktop Touch Processing
  const procesarToque = (x: number, y: number) => {
    if (!gameData.current.juegoActivo) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    // Convert viewport screen coordinates to local canvas pixel coordinates
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const canvasX = (x - rect.left) * scaleX;
    const canvasY = (y - rect.top) * scaleY;

    const { height, colWidth, tileHeight } = dims.current;
    const zonaGolpeY = height - tileHeight;

    if (canvasY < zonaGolpeY - tileHeight * 0.5) return;

    const colTocada = Math.floor(canvasX / colWidth);
    const toleranciaHit = tileHeight * 0.8;
    let tileEncontrado = false;

    for (let i = 0; i < gameData.current.tilesActivos.length; i++) {
      const tile = gameData.current.tilesActivos[i];

      if (tile.col === colTocada && !tile.pulsado && !tile.fallado) {
        const tileY = gameData.current.globalY - tile.fila * tileHeight - tileHeight;

        if (tileY > -tileHeight && tileY < height + tileHeight) {
          const parteInferiorTile = tileY + tileHeight;
          const parteSuperiorTile = tileY;

          if (parteInferiorTile > zonaGolpeY - toleranciaHit && parteSuperiorTile < height + toleranciaHit) {
            tile.pulsado = true;
            gameData.current.puntuacion++;
            const newScore = gameData.current.puntuacion;
            setScore(newScore);

            if (newScore >= targetScore) {
              gameData.current.juegoActivo = false;
              onWin();
              return;
            }

            tileEncontrado = true;
            break;
          }
        }
      }
    }

    if (!tileEncontrado) {
      registrarFallo();
    }
  };

  const iniciarJuego = () => {
    setGameState('playing');
    redimensionar();
    generarMatriz();

    gameData.current = {
      ...gameData.current,
      globalY: 0,
      puntuacion: 0,
      fallos: 0,
      velocidad: dims.current.height / 200,
      juegoActivo: true,
    };

    setScore(0);
    setMisses(0);

    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    requestRef.current = requestAnimationFrame(loopJuego);
  };

  useEffect(() => {
    redimensionar();
    window.addEventListener('resize', redimensionar);
    return () => {
      window.removeEventListener('resize', redimensionar);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [redimensionar]);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[320px] aspect-[3/4] rounded-2xl overflow-hidden border-4 border-zinc-800 shadow-xl mx-auto touch-none select-none font-sans bg-zinc-950"
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full touch-none"
        onTouchStart={(e) => {
          e.preventDefault(); // Prevents mobile browser scrolling & tap delay
          for (let i = 0; i < e.changedTouches.length; i++) {
            procesarToque(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
          }
        }}
        onMouseDown={(e) => procesarToque(e.clientX, e.clientY)}
      />

      {/* HUD Layer */}
      <div className="absolute top-3 left-3 right-3 flex justify-between text-xs font-bold pointer-events-none drop-shadow">
        <span className="text-zinc-100 bg-zinc-900/80 px-2.5 py-1 rounded-full border border-zinc-800">
          Tiles: {score} / {targetScore}
        </span>
        <span className="text-red-400 bg-zinc-900/80 px-2.5 py-1 rounded-full border border-zinc-800">
          Misses: {misses} / {MAX_FALLOS}
        </span>
      </div>

      {/* Start / Gameover Overlays */}
      {gameState === 'start' && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center text-white">
          <h2 className="text-2xl font-black mb-1">PIANO TILES</h2>
          <p className="text-xs text-zinc-400 mb-6 max-w-[200px]">
            Tap the falling white tiles as they reach the bottom zone! Tap {targetScore} to win.
          </p>
          <button
            onClick={iniciarJuego}
            className="px-6 py-2.5 bg-zinc-100 text-zinc-900 font-extrabold rounded-full text-xs uppercase shadow-md active:scale-95 transition-all"
          >
            Start Game
          </button>
        </div>
      )}

      {gameState === 'gameover' && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center text-white">
          <h2 className="text-2xl font-black text-red-500 mb-1">GAME OVER</h2>
          <p className="text-xs text-zinc-400 mb-2">Too many missed tiles!</p>
          <p className="text-xs font-mono mb-6 text-zinc-300">Score: {score}</p>
          <button
            onClick={iniciarJuego}
            className="px-6 py-2.5 bg-zinc-100 text-zinc-900 font-extrabold rounded-full text-xs uppercase shadow-md active:scale-95 transition-all"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}