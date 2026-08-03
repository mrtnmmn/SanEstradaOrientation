// app/quest/[id]/page.tsx
'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { QUEST_REGISTRY, QuestConfig } from '@/app/data/quests';

// Import your quest mini-games
import FlappyMinigame from '@/app/components/minigames/FlappyMinigame';
import QuizMinigame from '@/app/components/minigames/QuizMinigame';
import TiltMazeMinigame from '@/app/components/minigames/TiltMazeMinigame';
import CannonMinigame from '@/app/components/minigames/CannonMinigame';
import HiveDefenderMinigame from '@/app/components/minigames/HiveDefender';
import AsteroidShooterMinigame from '@/app/components/minigames/AsteroidShooterMinigame';
import BouncingCansMinigame from '@/app/components/minigames/BouncingCansMinigame';
import TilesMinigame from '@/app/components/minigames/TilesMinigame';
import BarrelBasketballMinigame from '@/app/components/minigames/BarrelBasketballMinigame';
import TangramMinigame from '@/app/components/minigames/TangramMinigame';

export default function QuestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [unlocked, setUnlocked] = useState(false);

  // 1. Fetch quest configuration from database or static registry
  const quest: QuestConfig | undefined = QUEST_REGISTRY[id];

  useEffect(() => {
    if (!quest) return;
    const completed = JSON.parse(localStorage.getItem('completed_quests') || '[]');
    if (completed.includes(quest.id)) {
      setUnlocked(true);
    }
  }, [quest]);

  if (!quest) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm text-center">
          <h1 className="text-lg font-bold text-slate-800">Invalid QR Code</h1>
          <p className="text-xs text-slate-500 mt-1">This quest location does not exist.</p>
        </div>
      </main>
    );
  }

  const handleWin = () => {
    const completed = JSON.parse(localStorage.getItem('completed_quests') || '[]');
    if (!completed.includes(quest.id)) {
      localStorage.setItem('completed_quests', JSON.stringify([...completed, quest.id]));
    }
    setUnlocked(true);
  };

  // 2. Dynamic Minigame Renderer
  const renderMinigame = () => {
    switch (quest.type) {
      case 'flappy':
        return <FlappyMinigame targetScore={quest.targetScore} onWin={handleWin} />;

      case 'tilt-maze':
        return <TiltMazeMinigame onWin={handleWin} />;

      case 'cannon':
        return <CannonMinigame targetScore={quest.targetScore} onWin={handleWin} />;

      case 'hive':
        return <HiveDefenderMinigame targetTime={quest.targetTime} onWin={handleWin} />;

      case 'asteroid':
        return <AsteroidShooterMinigame targetScore={quest.targetScore} onWin={handleWin} />;

      case 'bounce-can':
        return <BouncingCansMinigame targetTime={quest.targetTime} onWin={handleWin} />;

      case 'tiles':
        return <TilesMinigame targetScore={quest.targetScore} onWin={handleWin} />;

      case 'tangram':
        return <TangramMinigame onWin={handleWin} />;

      case 'barrel':
        return (
          <BarrelBasketballMinigame
            targetScore={quest.targetScore}
            maxShots={quest.maxShots}
            onWin={handleWin}
          />
        );

      case 'quiz':
        return (
          <QuizMinigame
            question={quest.question}
            options={quest.options}
            correctIndex={quest.correctIndex}
            onWin={handleWin}
          />
        );

      case 'text-answer':
        return (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const val = new FormData(e.currentTarget).get('ans')?.toString().trim().toLowerCase();
              if (quest.acceptedAnswers.map((a) => a.toLowerCase()).includes(val || '')) {
                handleWin();
              } else {
                alert('Wrong answer!');
              }
            }}
            className="space-y-3"
          >
            <p className="text-sm text-slate-700">{quest.question}</p>
            <input
              name="ans"
              type="text"
              required
              placeholder="Your answer..."
              className="w-full p-3 border rounded-xl text-sm"
            />
            <button type="submit" className="w-full bg-blue-600 text-white font-bold p-3 rounded-xl text-sm">
              Submit Answer
            </button>
          </form>
        );

      default:
        return <p className="text-xs text-slate-400">Minigame type not supported.</p>;
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-md border border-slate-200">
        {/* Header Information */}
        <div className="text-center mb-6">
          <span className="text-[10px] font-bold tracking-wider uppercase bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full">
            {quest.locationName}
          </span>
          <h1 className="text-xl font-bold mt-2 text-slate-800">{quest.title}</h1>
          <p className="text-xs text-slate-500 mt-1">{quest.instructions}</p>
        </div>

        {/* Dynamic View: Game vs Reward */}
        {!unlocked ? (
          renderMinigame()
        ) : (
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 text-center text-emerald-800">
            <div className="text-3xl mb-1">🏅</div>
            <h2 className="text-base font-bold mb-2">Station Cleared!</h2>
            <div className="bg-white border border-emerald-200 p-3 rounded-xl text-xs font-mono text-emerald-900 mb-4 shadow-sm">
              {quest.clueReward}
            </div>
            <button
              onClick={() => router.push('/')}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm"
            >
              Back to Overview
            </button>
          </div>
        )}
      </div>
    </main>
  );
}