'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap, LayoutDashboard, Moon, Music, ShieldCheck, Sun, UserCircle2 } from 'lucide-react';
import { useAuth } from '@/lib/useAuth';

export function Navbar() {
  const path = usePathname();
  const auth = useAuth();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = typeof window !== 'undefined' && localStorage.getItem('pianolab_dark') === '1';
    if (saved) {
      setDark(true);
      document.documentElement.classList.add('dark-stage');
    }
  }, []);

  function toggleDark() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark-stage', next);
    localStorage.setItem('pianolab_dark', next ? '1' : '0');
  }

  const links = [
    { href: '/daily', label: '30 Ngày', full: 'Luyện 30 Ngày', icon: GraduationCap },
    { href: '/progressions', label: '35 Vòng', full: '35 Vòng Cảm Xúc', icon: BookOpen },
    { href: '/pianolab', label: '12 Tuần', full: 'PianoLab 12 Tuần', icon: Music },
    { href: '/studio', label: 'Tập Pro', full: 'Phòng tập Pro', icon: Music },
    { href: '/dashboard', label: 'Hồ sơ', full: 'Dashboard', icon: LayoutDashboard },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#d9c7b5] bg-[#fdfaf6]/95 backdrop-blur transition-colors dark-nav">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#3a271d] to-[#7d5b47] text-lg text-amber-200 shadow-sm ring-1 ring-amber-400/30">
              🎹
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-base font-extrabold text-[#543a2b] dark-title">
                PianoLab Studio
                <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">PRO</span>
              </div>
              <div className="hidden text-[11px] font-medium text-[#765f52] sm:block dark-muted">
                Warm Concert Hall · Học Piano Bài Bản
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const Icon = l.icon;
              const active = path === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold transition ${
                    active
                      ? 'bg-[#543a2b] text-white shadow-sm'
                      : 'text-[#543a2b] hover:bg-[#f1e3d3] dark-link'
                  }`}
                >
                  <Icon className="h-4 w-4" /> {l.full}
                </Link>
              );
            })}
            {auth.isAdmin && (
              <Link
                href="/manage"
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold transition ${
                  path === '/manage'
                    ? 'bg-emerald-700 text-white'
                    : 'text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                <ShieldCheck className="h-4 w-4" /> GV
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDark}
              title={dark ? 'Chuyển sang giao diện Sáng' : 'Chế độ Dark Stage tập ban đêm'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d9c7b5] bg-white text-[#543a2b] transition hover:bg-[#f1e3d3] dark-btn"
            >
              {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {auth.userId ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d9c7b5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#543a2b] hover:bg-[#f8f0e6] dark-btn"
              >
                <UserCircle2 className="h-4 w-4" />
                <span className="max-w-[90px] truncate">{auth.name}</span>
                {auth.isAdmin && <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] text-emerald-800">GV</span>}
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-[#543a2b] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#6b4b38]"
              >
                Đăng nhập
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t border-[#d9c7b5] bg-[#fdfaf6]/95 px-2 py-1.5 backdrop-blur md:hidden dark-nav">
        {links.map((l) => {
          const Icon = l.icon;
          const active = path === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold transition ${
                active ? 'bg-[#543a2b] text-amber-200' : 'text-[#765f52] dark-muted'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{l.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
