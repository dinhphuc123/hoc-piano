import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { BookOpen, CheckCircle2, GraduationCap, Music, Play, Sparkles } from 'lucide-react';

const PILLARS = [
  { icon: '📖', title: '1. Lý thuyết âm nhạc', desc: 'Hiểu 7 nốt nhạc, trường độ (Tròn–Trắng–Đen–Móc đơn), nhịp 4/4 & 6/8 và đọc khuông nhạc sống.' },
  { icon: '🎹', title: '2. Kỹ thuật ngón', desc: 'Luyện 5 ngón chuẩn 1–5, rải hợp âm 1–5–8–5, phối hợp hai tay và kiểm soát lực đánh (pp → f).' },
  { icon: '🎵', title: '3. Thực hành tác phẩm', desc: 'Áp dụng ngay vào PianoLab 12 Tuần, Vòng Canon & 6 tác phẩm kinh điển có Nốt rơi.' },
  { icon: '🌟', title: '4. Khả năng tự học', desc: 'Checklist 5 bước phân tích bản nhạc mới, Chế độ Chờ (Wait Mode), Lặp A–B và nhập file .mid.' },
];

const FEATURED_SONGS = [
  { key: 'anhtrang', emoji: '🌕', title: 'Ánh Trăng Nói Hộ Lòng Tôi', meta: 'Giọng C · 100% phím trắng · 74 BPM', level: 'Cấp độ 1' },
  { key: 'lawrence', emoji: '❄️', title: 'Merry Christmas Mr. Lawrence', meta: 'Ryuichi Sakamoto · 4/4 · 82 BPM', level: 'Cấp độ 1' },
  { key: 'holy', emoji: '✨', title: 'O Holy Night', meta: 'Adolphe Adam · 6/8 Flowing · 92 BPM', level: 'Cấp độ 2' },
  { key: 'jingle', emoji: '🎸', title: 'Jingle Bell Rock', meta: 'Giọng G · 4/4 Up Swing · 104 BPM', level: 'Cấp độ 2' },
  { key: 'chamkhe', emoji: '💗', title: 'Chạm Khẽ Tim Anh Một Chút Thôi', meta: 'Tăng Nhật Tuệ · G/Em · 68 BPM', level: 'Cấp độ 2' },
  { key: 'changtrai', emoji: '💔', title: 'Rồi Em Sẽ Gặp Một Chàng Trai Khác', meta: 'Hứa Kim Tuyền · Ab → F · 64 BPM', level: 'Cấp độ 3' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col pb-16 md:pb-0">
      <Navbar />
      <main className="flex-1">
        {/* Warm Concert Hall Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#2a1b13] via-[#543a2b] to-[#7d5b47] py-16 text-white sm:py-20">
          <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-amber-200">
              <Sparkles className="h-3.5 w-3.5" /> 100% MIỄN PHÍ · FALLING NOTES · WAIT MODE · WEB MIDI · CLOUD
            </div>
            <h1 className="mx-auto max-w-4xl text-3xl font-black tracking-tight sm:text-5xl">
              Học Piano Bài Bản từ <span className="text-amber-300">Con Số 0 đến Tự Chơi</span> Tác Phẩm Yêu Thích
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm text-amber-100/90 sm:text-lg">
              Kết hợp trọn bộ Khóa 12 Tuần (48 bài), Lộ trình 4 trụ cột, Nốt rơi Synthesia, Khuông nhạc sống song song, Chế độ Chờ (Wait Mode) và hỗ trợ cắm đàn MIDI thật.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/daily" className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-extrabold text-amber-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-300 sm:text-base">
                <GraduationCap className="h-5 w-5" /> Luyện 30 Ngày (Đọc nhạc · Ngón · Hợp âm)
              </Link>
              <Link href="/studio" className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-extrabold text-emerald-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-300 sm:text-base">
                <Play className="h-5 w-5" /> Phòng Tập Pro (6 Tác phẩm)
              </Link>
              <Link href="/pianolab" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 sm:text-base">
                <Music className="h-5 w-5 text-amber-300" /> PianoLab 12 Tuần
              </Link>
              <Link href="/progressions" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 sm:text-base">
                <Sparkles className="h-5 w-5 text-amber-300" /> 35 Vòng Cảm Xúc
              </Link>
              <Link href="/canon" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 sm:text-base">
                <BookOpen className="h-5 w-5 text-amber-300" /> Vòng Canon
              </Link>
            </div>
          </div>
        </section>

        {/* 6 Featured Interactive Songs */}
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-[#543a2b] dark-title">Chọn Nhanh Tác Phẩm Tập Ngay</h2>
              <p className="mt-1 text-sm text-[#765f52] dark-muted">Bấm vào bất kỳ bản nhạc nào để mở thẳng Nốt rơi + Khuông nhạc sống + Chế độ Chờ.</p>
            </div>
            <Link href="/studio" className="text-xs font-extrabold text-[#543a2b] underline hover:text-amber-700 dark-title">
              Mở toàn bộ Phòng Tập Pro →
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_SONGS.map((s) => (
              <Link
                key={s.key}
                href={`/studio?song=${s.key}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-[#d9c7b5] bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-[#543a2b] hover:shadow-md dark-card"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f8f0e6] text-2xl dark-btn">
                    {s.emoji}
                  </div>
                  <div>
                    <span className="inline-block rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-extrabold text-teal-800">
                      {s.level}
                    </span>
                    <h3 className="mt-0.5 text-sm font-extrabold text-[#543a2b] group-hover:text-amber-700 dark-title">{s.title}</h3>
                    <p className="text-xs text-[#765f52] dark-muted">{s.meta}</p>
                  </div>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1e3d3] text-[#543a2b] transition group-hover:bg-[#543a2b] group-hover:text-white">
                  <Play className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 4 Pillars */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-black text-[#543a2b] dark-title">4 Nội Dung Quan Trọng Của Lộ Trình</h2>
            <p className="mt-1 text-sm text-[#765f52] dark-muted">Học chắc từ gốc để bạn tự tin đọc, phân tích và tự tập bất kỳ bản nhạc nào.</p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p) => (
              <div key={p.title} className="rounded-2xl border border-[#d9c7b5] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark-card">
                <div className="text-3xl">{p.icon}</div>
                <h3 className="mt-3 text-base font-extrabold text-[#543a2b] dark-title">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#765f52] dark-muted">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pro Features Banner */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-[#543a2b] p-8 text-white sm:flex-row sm:p-10">
            <div>
              <h3 className="text-xl font-black sm:text-2xl">Phòng Tập Piano Chuẩn Học Viện — Miễn Phí 100%</h3>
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
