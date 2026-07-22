'use client';

import { useState } from 'react';

interface QuizProps {
  question: string;
  options: string[];
  correctIndex: number;
  onWin: () => void;
}

export default function QuizMinigame({ question, options, correctIndex, onWin }: QuizProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState(false);

  const handleSubmit = (index: number) => {
    setSelected(index);
    if (index === correctIndex) {
      setError(false);
      onWin();
    } else {
      setError(true);
    }
  };

  return (
    <div className="space-y-3 w-full">
      <p className="font-medium text-slate-800 text-sm">{question}</p>
      <div className="grid gap-2">
        {options.map((option, idx) => (
          <button
            key={idx}
            onClick={() => handleSubmit(idx)}
            className={`w-full p-3 text-left rounded-xl border font-medium text-sm transition-all ${
              selected === idx
                ? idx === correctIndex
                  ? 'bg-emerald-500 text-white border-emerald-600'
                  : 'bg-red-500 text-white border-red-600'
                : 'bg-white border-slate-200 text-slate-700 active:bg-slate-50'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      {error && <p className="text-xs text-red-500 font-medium text-center">Incorrect! Try another option.</p>}
    </div>
  );
}