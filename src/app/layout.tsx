import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-be-vietnam',
});

export const metadata: Metadata = {
  title: 'PianoLab Studio Pro — Học Piano Bài Bản (4 Trụ Cột · Nốt rơi · MIDI · Cloud)',
  description: 'Nền tảng học Piano trực tuyến 100% miễn phí: Lý thuyết âm nhạc, Kỹ thuật ngón, Nốt rơi Synthesia, Chế độ Chờ (Wait Mode), Khuông nhạc sống và Import file MIDI.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={beVietnam.variable}>
      <body className="min-h-screen bg-[#fdfaf6] font-[var(--font-be-vietnam)] text-[#3a271d] antialiased">
        {children}
      </body>
    </html>
  );
}
