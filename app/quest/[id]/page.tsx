'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const QUEST_DATA: Record<string, { title: string; challenge: string; answer: string }> = {
  'test': {
    title: 'The Great Archive',
    challenge: 'Find the year the main hall was built.',
    answer: '1924',
  },
  'courtyard-fountain': {
    title: 'Whispering Waters',
    challenge: 'Count the bronze frogs around the rim.',
    answer: '6',
  },
};

export default function QuestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const quest = QUEST_DATA[id];
  const [input, setInput] = useState('');
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    // Check if previously completed
    const completed = JSON.parse(localStorage.getItem('completed_quests') || '[]');
    if (completed.includes(id)) setSolved(true);
  }, [id]);

  if (!quest) return <div className="p-6 text-center">Quest location not found.</div>;

  const handleSolve = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() === quest.answer) {
      const completed = JSON.parse(localStorage.getItem('completed_quests') || '[]');
      if (!completed.includes(id)) {
        localStorage.setItem('completed_quests', JSON.stringify([...completed, id]));
      }
      setSolved(true);
    } else {
      alert('Incorrect answer, try again!');
    }
  };

  return (
    <main className="p-6 max-w-md mx-auto min-h-screen flex flex-col justify-center">
      <h1 className="text-2xl font-bold mb-2">{quest.title}</h1>
      
      {solved ? (
        <div className="bg-green-100 border border-green-400 text-green-700 p-4 rounded-lg text-center">
          🎉 Quest Completed!
          <button 
            onClick={() => router.push('/')}
            className="mt-4 block w-full bg-green-600 text-white py-2 rounded-lg font-medium"
          >
            View Progress
          </button>
        </div>
      ) : (
        <form onSubmit={handleSolve} className="space-y-4">
          <p className="text-gray-700">{quest.challenge}</p>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter your answer"
            className="w-full border p-3 rounded-lg text-lg"
          />
          <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg text-lg font-bold">
            Submit Solution
          </button>
        </form>
      )}
    </main>
  );
}