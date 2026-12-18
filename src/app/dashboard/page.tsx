'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Flame, LogOut, Music, ShieldCheck, Star, Timer } from 'lucide-react';
import { getSupabase } from '@/lib/supabase';
import { useAuth } from '@/lib/useAuth';

const TRACKS = [
  { href: '/pianolab', title: 'PianoLab 12 Tuần', count: '48 bài · Điệu Bolero / Rumba / Từ điển', color: 'from-emerald-700 to-teal-800' },
  { href: '/roadmap', title: 'Lộ trình 4 Trụ Cột', count: 'Lý thuyết · Kỹ thuật · Tự học', color: 'from-[#543a2b] to-[#7d5b47]' },
  { href: '/canon', title: 'Vòng Hợp Âm Canon', count: 'Cấp độ 1 · Giọng C · 1-5-8-5', color: 'from-amber-600 to-amber-800' },
  { href: '/studio', title: 'Phòng Tập Piano Pro', count: '6 Tác phẩm · Nốt rơi · MIDI', color: 'from-indigo-700 to-violet-800' },
];

export default function DashboardPage() {
  const router = useRouter();
  const auth = useAuth();
  const [minutesToday, setMinutesToday] = useState(5);
  const [streak, setStreak] = useState(1);

  useEffect(() => {
    try {
      const m = Number(localStorage.getItem('pianolab_minutes_today') || '5');
      const st = Number(localStorage.getItem('pianolab_streak') || '1');
      setMinutesToday(m);
      setStreak(st);
    } catch {}
  }, []);

  function addFiveMin() {
    const next = Math.min(60, minutesToday + 5);
    setMinutesToday(next);
    localStorage.setItem('pianolab_minutes_today', String(next));
  }

  async function handleLogout() {
    const sb = getSupabase();
    if (sb) await sb.auth.signOut();
    router.push('/');
  }

  const goalPct = Math.min(100, Math.round((minutesToday / 15) * 100));

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#d9c7b5] bg-white p-6 shadow-sm dark-card">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-[#543a2b] dark-title">
                Xin chào, {auth.loading ? '…' : auth.name} 🎹
              </h1>
              <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-800">100% MIỄN PHÍ</span>
              {auth.isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900">
                  <ShieldCheck className="h-3.5 w-3.5" /> Giáo viên / Admin
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#765f52] dark-muted">
              {auth.userId ? `Đã đồng bộ Supabase (${auth.email})` : 'Đăng nhập để đồng bộ điểm số & tiến độ luyện tập lên đám mây.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {auth.isAdmin && (
              <Link href="/manage" className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800">
                <ShieldCheck className="h-4 w-4" /> Quản trị CMS
              </Link>
            )}
            {auth.userId ? (
              <button onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-full border border-[#d9c7b5] px-4 py-2 text-xs font-bold text-[#543a2b] hover:bg-[#f8f0e6] dark-btn">
                <LogOut className="h-4 w-4" /> Đăng xuất
              </button>
            ) : (
              <Link href="/login" className="rounded-full bg-[#543a2b] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#6b4b38]">
                Đăng nhập ngay
              </Link>
            )}
          </div>
        </div>

        {/* Gamification: 15-min Goal + Streak + Stars */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#d9c7b5] bg-white p-5 shadow-sm dark-card">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#543a2b] dark-title">
                <Timer className="h-4 w-4 text-amber-600" /> Mục tiêu 15 phút / ngày
              </span>
              <button onClick={addFiveMin} className="rounded-full bg-[#f1e3d3] px-2.5 py-0.5 text-[11px] font-extrabold text-[#543a2b] hover:bg-amber-200">
                +5 phút
              </button>
            </div>
            <div className="mt-2 text-2xl font-black text-[#543a2b] dark-title">{minutesToday} / 15 phút</div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#f1e3d3]">
              <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all" style={{ width: `${goalPct}%` }} />
            </div>
          </div>

          <div className="rounded-2xl border border-[#d9c7b5] bg-white p-5 shadow-sm dark-card">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#543a2b] dark-title">
              <Flame className="h-4 w-4 text-orange-500" /> Chuỗi ngày tập (Streak)
            </div>
            <div className="mt-2 text-2xl font-black text-orange-600">{streak} ngày liên tiếp 🔥</div>
            <p className="mt-1 text-xs text-[#765f52] dark-muted">Duy trì đều 15 phút mỗi ngày để giữ chuỗi!</p>
          </div>

          <div className="rounded-2xl border border-[#d9c7b5] bg-white p-5 shadow-sm dark-card">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#543a2b] dark-title">
              <Star className="h-4 w-4 text-amber-500" /> Huy hiệu 3 Sao
            </div>
            <div className="mt-2 text-2xl font-black text-amber-500">★ ★ ☆</div>
            <p className="mt-1 text-xs text-[#765f52] dark-muted">Bật Chế độ Chờ (Wait Mode) đạt ≥ 90% để mở khóa 3 Sao.</p>
          </div>
        </div>

        <h2 className="mt-8 text-lg font-extrabold text-[#543a2b] dark-title">Chọn phòng luyện tập hôm nay</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRACKS.map((t) => (
            <Link key={t.href} href={t.href} className={`flex flex-col justify-between rounded-2xl bg-gradient-to-br ${t.color} p-5 text-white shadow-md transition hover:-translate-y-1`}>
              <div>
                <div className="text-[11px] font-bold uppercase opacity-85">{t.count}</div>
                <div className="mt-1 text-lg font-black">{t.title}</div>
              </div>
              <div className="mt-5 inline-flex items-center gap-1 text-xs font-bold">
                <Music className="h-4 w-4" /> Vào học ngay →
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
