// app/admin/list/page.tsx
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { QUEST_REGISTRY } from '@/app/data/quests';

export default function AdminMinigamesList() {
  const quests = Object.values(QUEST_REGISTRY);

  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-12 px-6 sm:py-20 sm:px-16 bg-white dark:bg-black sm:items-start">
        
        {/* Top Header & Navigation */}
        <div className="w-full flex justify-between items-center mb-8">
          <Image
            className="dark:invert"
            src="/next.svg"
            alt="Next.js logo"
            width={100}
            height={20}
            priority
          />
          <Link
            href="/admin"
            className="text-xs font-bold text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50 transition-colors"
          >
            ← Back to QR Generator
          </Link>
        </div>

        {/* Header Text */}
        <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left mb-8 w-full">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            Minigame Directory
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            San estrada edición de verano 2026 — Admin Suite.
          </p>
        </div>

        {/* Dynamic Quest List */}
        <div className="w-full flex flex-col gap-3 mb-8">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">
            Available Minigames ({quests.length})
          </h2>

          {quests.map((quest) => (
            <Link
              key={quest.id}
              href={`/quest/${quest.id}`}
              className="flex items-center justify-between p-4 rounded-2xl border transition-all bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:scale-[1.01]"
            >
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  {quest.locationName}
                </span>
                <span className="font-semibold text-base">{quest.title}</span>
                <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  ID: {quest.id}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wide font-mono bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                  {quest.type}
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom Home Link */}
        <div className="w-full pt-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-center sm:justify-start">
          <Link
            href="/"
            className="w-full sm:w-auto text-center px-5 py-2.5 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all"
          >
            🏠 Return to Home
          </Link>
        </div>

      </main>
    </div>
  );
}