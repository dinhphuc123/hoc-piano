'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/Navbar';

function StudioFrame() {
  const params = useSearchParams();
  const song = params.get('song');
  const src = `/studio/studio-pro.html?embed=1${song ? `&song=${encodeURIComponent(song)}` : ''}`;

  return (
    <iframe
      key={src}
      src={src}
      title="PianoLab Studio Pro"
      className="h-[calc(100vh-4rem)] w-full flex-1 border-0 pb-14 md:pb-0"
    />
  );
}

export default function StudioPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Suspense fallback={<div className="p-8 text-center text-sm text-[#765f52]">Đang mở Phòng tập Pro…</div>}>
        <StudioFrame />
      </Suspense>
    </div>
  );
}
