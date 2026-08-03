// app/components/TangramMinigame.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';

interface Point {
  x: number;
  y: number;
}

interface PieceData {
  id: string;
  points: string;
  fill: string;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  rot: number;
  isSnapping: boolean;
}

const SNAP_TOLERANCE = 70;

const TARGET_SLOTS = [
  "-350,752.36 -350,1152.36 -550,952.36",
  "-550,552.36 -550,952.36 -350,752.36",
  "-500,602.36 -500,402.36 -600,502.36",
  "-208.58,1152.4 -350,1010.98 -350,1152.4",
  "-550,952.36 -350,1152.4 -550,1152.4",
  "-400,102.36 -300,202.36 -400,302.36 -500,202.36",
  "-500,402.36 -400,302.36 -400,502.36 -500,602.36",
];

const PIECE_DEFINITIONS = [
  { points: TARGET_SLOTS[0], fill: "#ffea00" },
  { points: TARGET_SLOTS[1], fill: "#7cff00" },
  { points: TARGET_SLOTS[2], fill: "#c900ff" },
  { points: TARGET_SLOTS[3], fill: "#6600ff" },
  { points: TARGET_SLOTS[4], fill: "#ff000f" },
  { points: TARGET_SLOTS[5], fill: "#327e00" },
  { points: TARGET_SLOTS[6], fill: "#0f1dff" },
];

const parsePoints = (pointsStr: string): Point[] => {
  return pointsStr
    .trim()
    .split(/\s+/)
    .map((p) => {
      const [x, y] = p.split(',').map(Number);
      return { x, y };
    });
};

const getCenter = (pointsStr: string) => {
  const pts = parsePoints(pointsStr);
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  return { cx: minX + (maxX - minX) / 2, cy: minY + (maxY - minY) / 2 };
};

const sortPoints = (points: Point[]): Point[] => {
  return [...points].sort((a, b) => {
    const ax = Math.round(a.x * 10) / 10;
    const bx = Math.round(b.x * 10) / 10;
    if (Math.abs(ax - bx) > 0.5) return ax - bx;
    return Math.round(a.y * 10) / 10 - Math.round(b.y * 10) / 10;
  });
};

const getTransformedPoints = (piece: PieceData): Point[] => {
  const pts = parsePoints(piece.points);
  const rad = (piece.rot * Math.PI) / 180;

  const transformed = pts.map((p) => {
    const rx = p.x - piece.cx;
    const ry = p.y - piece.cy;
    const rotatedX = rx * Math.cos(rad) - ry * Math.sin(rad);
    const rotatedY = rx * Math.sin(rad) + ry * Math.cos(rad);
    return { x: rotatedX + piece.cx + piece.tx, y: rotatedY + piece.cy + piece.ty };
  });

  return sortPoints(transformed);
};

interface TangramMinigameProps {
  onWin: () => void;
}

export default function TangramMinigame({ onWin }: TangramMinigameProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [pieces, setPieces] = useState<PieceData[]>([]);
  const [gameActive, setGameActive] = useState(true);
  const [resultStatus, setResultStatus] = useState<'playing' | 'win' | 'lose'>('playing');

  const dragRef = useRef({
    activeId: null as string | null,
    startX: 0,
    startY: 0,
    hasMoved: false,
    initialTx: 0,
    initialTy: 0,
    initialRot: 0,
  });

  const initializeGame = () => {
    const initialPieces = PIECE_DEFINITIONS.map((def, i) => {
      const { cx, cy } = getCenter(def.points);
      return {
        id: `piece-${i}`,
        points: def.points,
        fill: def.fill,
        cx,
        cy,
        tx: -100 + Math.random() * 300 - cx,
        ty: 200 + Math.random() * 800 - cy,
        rot: Math.floor(Math.random() * 8) * 45,
        isSnapping: false,
      };
    });
    setPieces(initialPieces);
    setGameActive(true);
    setResultStatus('playing');
  };

  useEffect(() => {
    initializeGame();
  }, []);

  const getMousePosition = (clientX: number, clientY: number) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const CTM = svgRef.current.getScreenCTM();
    if (!CTM) return { x: 0, y: 0 };
    return {
      x: (clientX - CTM.e) / CTM.a,
      y: (clientY - CTM.f) / CTM.d,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGPolygonElement>, piece: PieceData) => {
    if (!gameActive) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getMousePosition(e.clientX, e.clientY);

    dragRef.current = {
      activeId: piece.id,
      startX: pt.x - piece.tx,
      startY: pt.y - piece.ty,
      hasMoved: false,
      initialTx: piece.tx,
      initialTy: piece.ty,
      initialRot: piece.rot,
    };

    setPieces((prev) => {
      const activePiece = prev.find((p) => p.id === piece.id);
      const others = prev.filter((p) => p.id !== piece.id);
      return activePiece ? [...others, activePiece] : prev;
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!gameActive || !dragRef.current.activeId) return;

    const pt = getMousePosition(e.clientX, e.clientY);
    const newX = pt.x - dragRef.current.startX;
    const newY = pt.y - dragRef.current.startY;

    if (Math.hypot(newX - dragRef.current.initialTx, newY - dragRef.current.initialTy) > 5) {
      dragRef.current.hasMoved = true;
    }

    setPieces((prev) =>
      prev.map((p) => (p.id === dragRef.current.activeId ? { ...p, tx: newX, ty: newY } : p))
    );
  };

  const handlePointerUp = () => {
    if (!gameActive || !dragRef.current.activeId) return;

    if (!dragRef.current.hasMoved) {
      setPieces((prev) =>
        prev.map((p) =>
          p.id === dragRef.current.activeId ? { ...p, rot: (p.rot + 45) % 360 } : p
        )
      );
    }

    dragRef.current.activeId = null;
  };

  const handleDone = () => {
    if (!gameActive) return;

    setGameActive(false);
    let snappedCount = 0;
    const filledSlots = new Set<number>();

    const slotsParsed = TARGET_SLOTS.map((points) => sortPoints(parsePoints(points)));

    setPieces((prevPieces) => {
      const newPieces = [...prevPieces];

      newPieces.forEach((piece) => {
        const piecePoints = getTransformedPoints(piece);

        for (let i = 0; i < slotsParsed.length; i++) {
          if (filledSlots.has(i)) continue;
          if (slotsParsed[i].length !== piecePoints.length) continue;

          const slotPoints = slotsParsed[i];
          let isMatch = true;

          for (let j = 0; j < piecePoints.length; j++) {
            const dist = Math.hypot(
              piecePoints[j].x - slotPoints[j].x,
              piecePoints[j].y - slotPoints[j].y
            );
            if (dist > SNAP_TOLERANCE) {
              isMatch = false;
              break;
            }
          }

          if (isMatch) {
            const dx = slotPoints[0].x - piecePoints[0].x;
            const dy = slotPoints[0].y - piecePoints[0].y;

            piece.tx += dx;
            piece.ty += dy;
            piece.isSnapping = true;

            filledSlots.add(i);
            snappedCount++;
            break;
          }
        }
      });

      return newPieces;
    });

    if (snappedCount === PIECE_DEFINITIONS.length) {
      setResultStatus('win');
      onWin();
    } else {
      setResultStatus('lose');
    }
  };

  return (
    <div className="relative w-full max-w-[320px] aspect-[3/4] rounded-2xl overflow-hidden border-4 border-zinc-800 shadow-xl mx-auto select-none font-sans bg-zinc-950">
      {/* Top Controls Overlay */}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-10 pointer-events-none">
        <span className="text-[11px] font-bold text-zinc-300 bg-zinc-900/90 px-3 py-1.5 rounded-full border border-zinc-800">
          🧩 Tap = Rotate | Drag = Move
        </span>
        <button
          onClick={handleDone}
          disabled={!gameActive}
          className={`pointer-events-auto px-4 py-1.5 text-xs font-black uppercase rounded-full shadow-md transition-all ${
            gameActive
              ? 'bg-blue-600 hover:bg-blue-500 text-white active:scale-95'
              : 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
          }`}
        >
          Check
        </button>
      </div>

      {/* SVG Canvas Area */}
      <div className="w-full h-full">
        <svg
          ref={svgRef}
          viewBox="0 0 1000 1600"
          className="w-full h-full touch-none select-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <g transform="translate(850, 100)">
            {/* 1. Silhouette / Target Slots */}
            <g fill="#27272a" stroke="#3f3f46" strokeWidth="4" strokeLinejoin="round">
              {TARGET_SLOTS.map((pts, i) => (
                <polygon key={`slot-${i}`} points={pts} />
              ))}
            </g>

            {/* 2. Interactive Pieces */}
            <g id="pieces">
              {pieces.map((piece) => (
                <polygon
                  key={piece.id}
                  points={piece.points}
                  fill={piece.fill}
                  stroke="#ffffff"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  onPointerDown={(e) => handlePointerDown(e, piece)}
                  style={{
                    cursor: gameActive
                      ? dragRef.current.activeId === piece.id
                        ? 'grabbing'
                        : 'grab'
                      : 'default',
                    pointerEvents: gameActive ? 'visiblePainted' : 'none',
                    transition: piece.isSnapping
                      ? 'transform 0.3s cubic-bezier(0.25, 1.5, 0.5, 1)'
                      : 'none',
                    transform: `translate(${piece.tx}px, ${piece.ty}px) rotate(${piece.rot}deg)`,
                    transformOrigin: `${piece.cx}px ${piece.cy}px`,
                  }}
                />
              ))}
            </g>
          </g>
        </svg>
      </div>

      {/* Overlays */}
      {resultStatus === 'lose' && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center z-20">
          <h2 className="text-2xl font-black text-red-500 mb-1">INCORRECT</h2>
          <p className="text-xs text-zinc-400 mb-6">Some pieces are misaligned!</p>
          <button
            onClick={initializeGame}
            className="px-6 py-2.5 bg-zinc-100 text-zinc-900 font-extrabold rounded-full text-xs uppercase shadow-md active:scale-95 transition-all"
          >
            Try Again
          </button>
        </div>
      )}

      {resultStatus === 'win' && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center z-20">
          <h2 className="text-2xl font-black text-emerald-400 mb-1">PUZZLE SOLVED!</h2>
          <p className="text-xs text-zinc-300">Station cleared successfully!</p>
        </div>
      )}
    </div>
  );
}