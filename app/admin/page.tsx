'use client';

import { QRCodeSVG } from 'qrcode.react';

const locations = ['library-stop', 'courtyard-fountain'];

export default function AdminQRCodes() {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://192.168.1.33:3000';

  return (
    <main className="p-6 grid gap-8 grid-cols-1 sm:grid-cols-2">
      {locations.map((loc) => {
        const questUrl = `${baseUrl}/quest/${loc}`;
        return (
          <div key={loc} className="p-4 border rounded-xl flex flex-col items-center text-center">
            <h2 className="font-bold text-lg mb-2">{loc}</h2>
            <QRCodeSVG value={questUrl} size={180} />
            <p className="text-xs text-gray-500 mt-2 break-all">{questUrl}</p>
          </div>
        );
      })}
    </main>
  );
}