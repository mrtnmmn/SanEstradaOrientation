// app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { QUEST_REGISTRY } from '@/app/data/quests';

export default function Home() {
  const [completed, setCompleted] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Read local progress after client mounts
    const saved = JSON.parse(localStorage.getItem('completed_quests') || '[]');
    setCompleted(saved);
    setMounted(true);
  }, []);

  const handleResetData = () => {
    if (confirm('Are you sure you want to reset all game progress? This cannot be undone.')) {
      localStorage.removeItem('completed_quests');
      setCompleted([]);
    }
  };

  // Filter registry to only show completed quests
  const completedQuests = Object.values(QUEST_REGISTRY).filter(
    (quest) => mounted && completed.includes(quest.id)
  );

  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-12 px-6 sm:py-20 sm:px-16 bg-white dark:bg-black sm:items-start">
        {/* Logo */}
        <Image
          className="dark:invert mb-8"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />

        {/* Header Text */}
        <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left mb-8 w-full">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            The San Estrada orientation game.
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            San estrada edición de verano 2026.
          </p>
        </div>

        {/* Completed Quests List */}
        <div className="w-full flex flex-col gap-3 mb-8">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">
            Completed Quests
          </h2>

          {!mounted ? (
            <p className="text-sm text-zinc-500 py-4">Loading completed quests...</p>
          ) : completedQuests.length > 0 ? (
            completedQuests.map((quest) => (
              <Link
                key={quest.id}
                href={`/quest/${quest.id}`}
                className="flex items-center justify-between p-4 rounded-2xl border transition-all bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 hover:scale-[1.01]"
              >
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {quest.locationName}
                  </span>
                  <span className="font-semibold text-base">{quest.title}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                    Completed 🏅
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <div className="p-6 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 text-center sm:text-left text-zinc-500 dark:text-zinc-400 text-sm">
              No quests completed yet! Scan QR codes around campus to unlock your first quest.
            </div>
          )}
        </div>

        {/* Reset Progress Button */}
        <div className="w-full pt-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-center sm:justify-start">
          <button
            onClick={handleResetData}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 hover:bg-red-100 dark:hover:bg-red-900/50 transition-all"
          >
            🗑️ Reset Game Progress
          </button>
        </div>
      </main>
    </div>
  );
}