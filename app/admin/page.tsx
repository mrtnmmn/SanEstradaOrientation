'use client';

import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QUEST_REGISTRY } from '@/app/data/quests';

export default function AdminQRCodesPage() {
  const [baseUrl, setBaseUrl] = useState('');

  useEffect(() => {
    // Dynamically grab current host (e.g., http://localhost:3000 or https://your-domain.com)
    // setBaseUrl(window.location.origin);
    //setBaseUrl('http://192.168.1.33:3000');
    setBaseUrl('https://san-estrada-orientation.vercel.app')
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      {/* Header Controls */}
      <div className="max-w-4xl mx-auto mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Quest QR Code Generator</h1>
          <p className="text-sm text-slate-500">
            Automatically rendering {Object.keys(QUEST_REGISTRY).length} station codes from `QUEST_REGISTRY`.
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="bg-slate-900 hover:bg-slate-800 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-all shadow-sm"
        >
          🖨️ Print QR Posters
        </button>
      </div>

      {/* Grid of Dynamically Generated QR Cards */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-6 print:grid-cols-2 print:gap-4">
        {Object.values(QUEST_REGISTRY).map((quest) => {
          const questUrl = baseUrl ? `${baseUrl}/quest/${quest.id}` : `/quest/${quest.id}`;

          return (
            <div
              key={quest.id}
              className="bg-white border-2 border-slate-200 rounded-3xl p-6 flex flex-col items-center text-center shadow-sm print:break-inside-avoid print:shadow-none print:border-slate-300"
            >
              {/* Station Tag */}
              <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-3 py-1 rounded-full mb-3">
                {quest.locationName}
              </span>

              {/* Station Title */}
              <h2 className="text-lg font-bold text-slate-800 mb-1">{quest.title}</h2>
              <p className="text-xs text-slate-400 font-mono mb-4">ID: {quest.id}</p>

              {/* The QR Code Component */}
              <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-inner mb-4">
                {baseUrl ? (
                  <QRCodeSVG
                    value={questUrl}
                    size={180}
                    level="H" // High error correction level for physical print durability
                    includeMargin={true}
                  />
                ) : (
                  <div className="w-[180px] h-[180px] bg-slate-100 animate-pulse rounded-lg flex items-center justify-center text-xs text-slate-400">
                    Generating Code...
                  </div>
                )}
              </div>

              {/* Printable Target URL */}
              <p className="text-[11px] text-slate-500 font-mono break-all max-w-xs">
                {questUrl}
              </p>
              
              <div className="mt-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-t border-slate-100 pt-3 w-full">
                Type: {quest.type}
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}