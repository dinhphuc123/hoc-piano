import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { BookOpen, CheckCircle2, GraduationCap, Music, Sparkles, Sliders, Radio } from 'lucide-react';

const PILLARS = [
  { icon: '📖', title: '1. Lý thuyết âm nhạc', desc: 'Hiểu 7 nốt nhạc, trường độ (Tròn–Trắng–Đen–Móc đơn), nhịp 4/4 & 6/8 và đọc khuông nhạc sống.' },
  { icon: '🎹', title: '2. Kỹ thuật ngón', desc: 'Luyện 5 ngón chuẩn 1–5, rải hợp âm 1–5–8–5, phối hợp hai tay và kiểm soát lực đánh (pp → f).' },
  { icon: '🎵', title: '3. Thực hành tác phẩm', desc: 'Áp dụng ngay vào Vòng Canon & 6 tác phẩm kinh điển (Giáng sinh & V-Pop Ballad) có Nốt rơi.' },
  { icon: '🌟', title: '4. Khả năng tự học', desc: 'Checklist 5 bước phân tích bản nhạc mới, Chế độ Chờ (Wait Mode), Lặp A–B và nhập file .mid bất kỳ.' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-br from-[#3a271d] via-[#543a2b] to-[#7d5b47] py-20 text-white">
          <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-amber-200">
              <Sparkles className="h-3.5 w-3.5" /> 100% MIỄN PHÍ · FALLING NOTES · WAIT MODE · WEB MIDI · CLOUD
            </div>
            <h1 className="mx-auto max-w-4xl text-4xl font-black tracking-tight sm:text-5xl">
              Học Piano Bài Bản từ <span className="text-amber-300">Con Số 0 đến Tự Chơi</span> Tác Phẩm Yêu Thích
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base text-amber-100/90 sm:text-lg">
              Kết hợp trọn bộ Lộ trình 4 trụ cột, Đàn Piano ảo 44 phím, Nốt rơi Synthesia, Khuông nhạc sống song song, Chế độ Chờ (Wait Mode) và hỗ trợ cắm đàn MIDI thật.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link href="/pianolab" className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3.5 text-base font-extrabold text-emerald-950 shadow-lg hover:bg-emerald-300">
                <Music className="h-5 w-5" /> PianoLab 12 Tuần (48 bài)
              </Link>
              <Link href="/studio" className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3.5 text-base font-extrabold text-amber-950 shadow-lg hover:bg-amber-300">
                <Music className="h-5 w-5" /> Phòng Tập Pro (6 Tác phẩm)
              </Link>
              <Link href="/roadmap" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-base font-bold text-white hover:bg-white/20">
                <GraduationCap className="h-5 w-5 text-amber-300" /> Lộ Trình 4 Bước
              </Link>
              <Link href="/canon" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-base font-bold text-white hover:bg-white/20">
                <BookOpen className="h-5 w-5 text-amber-300" /> Vòng Canon
              </Link>
            </div>
          </div>
        </section>

        {/* 4 Pillars */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-black text-[#543a2b]">4 Nội Dung Quan Trọng Của Lộ Trình</h2>
            <p className="mt-2 text-[#765f52]">Học chắc từ gốc để bạn tự tin đọc, phân tích và tự tập bất kỳ bản nhạc nào.</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p) => (
              <div key={p.title} className="rounded-2xl border border-[#d9c7b5] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="text-3xl">{p.icon}</div>
                <h3 className="mt-3 text-lg font-extrabold text-[#543a2b]">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#765f52]">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pro Features Banner */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-[#543a2b] p-8 text-white sm:flex-row sm:p-10">
            <div>
              <h3 className="text-2xl font-black">Phòng Tập Piano Chuẩn Học Viện — Miễn Phí 100%</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-amber-100">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Nốt rơi Synthesia 60fps + Khuông nhạc sống Khóa Sol &amp; Fa song song</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Chế độ Chờ (Wait Mode), Chấm điểm % &amp; 3 Sao, Tăng tốc A–B tự động</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Nhập file MIDI (.mid) bất kỳ &amp; kết nối đàn Piano MIDI thật qua USB</li>
              </ul>
            </div>
            <Link href="/login" className="rounded-full bg-amber-400 px-7 py-3.5 text-sm font-extrabold text-amber-950 shadow-md hover:bg-amber-300">
              Đăng nhập lưu tiến độ →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
