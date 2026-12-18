'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { BookOpen, GraduationCap, LogOut, Music, ShieldCheck } from 'lucide-react';
import { getSupabase } from '@/lib/supabase';
import { useAuth } from '@/lib/useAuth';

const TRACKS = [
  { href: '/roadmap', title: 'Lộ trình 4 Trụ Cột', count: 'Lý thuyết · Kỹ thuật · Tự học', color: 'from-[#543a2b] to-[#7d5b47]' },
  { href: '/canon', title: 'Vòng Hợp Âm Canon', count: 'Cấp độ 1 · Giọng C', color: 'from-amber-600 to-amber-800' },
  { href: '/studio', title: 'Phòng Tập Piano Pro', count: '6 Tác phẩm · Nốt rơi · MIDI', color: 'from-teal-700 to-emerald-800' },
];

export default function DashboardPage() {
  const router = useRouter();
  const auth = useAuth();

  async function handleLogout() {
    const sb = getSupabase();
    if (sb) await sb.auth.signOut();
    router.push('/');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#d9c7b5] bg-white p-6 shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-[#543a2b]">
                Xin chào, {auth.loading ? '…' : auth.name} 🎹
              </h1>
              <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-800">100% MIỄN PHÍ</span>
              {auth.isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900">
                  <ShieldCheck className="h-3.5 w-3.5" /> Giáo viên / Admin
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#765f52]">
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
              <button onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-full border border-[#d9c7b5] px-4 py-2 text-xs font-bold text-[#543a2b] hover:bg-[#f8f0e6]">
                <LogOut className="h-4 w-4" /> Đăng xuất
              </button>
            ) : (
              <Link href="/login" className="rounded-full bg-[#543a2b] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#6b4b38]">
                Đăng nhập ngay
              </Link>
            )}
          </div>
        </div>

        <h2 className="mt-10 text-lg font-extrabold text-[#543a2b]">Chọn phòng luyện tập hôm nay</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {TRACKS.map((t) => (
            <Link key={t.href} href={t.href} className={`flex flex-col justify-between rounded-2xl bg-gradient-to-br ${t.color} p-6 text-white shadow-md transition hover:-translate-y-1`}>
              <div>
                <div className="text-xs font-bold uppercase opacity-85">{t.count}</div>
                <div className="mt-1 text-xl font-black">{t.title}</div>
              </div>
              <div className="mt-6 inline-flex items-center gap-1 text-xs font-bold">
                <Music className="h-4 w-4" /> Vào học ngay →
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
