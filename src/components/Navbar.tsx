'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, GraduationCap, LayoutDashboard, Music, ShieldCheck, UserCircle2 } from 'lucide-react';
import { useAuth } from '@/lib/useAuth';

export function Navbar() {
  const path = usePathname();
  const auth = useAuth();

  const links = [
    { href: '/pianolab', label: 'PianoLab 12 Tuần', icon: Music },
    { href: '/roadmap', label: 'Lộ trình 4 bước', icon: GraduationCap },
    { href: '/canon', label: 'Vòng Canon', icon: BookOpen },
    { href: '/studio', label: 'Phòng tập Pro', icon: Music },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#d9c7b5] bg-[#fdfaf6]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#543a2b] text-lg text-amber-200 shadow-sm">
            🎹
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-base font-extrabold text-[#543a2b]">
              PianoLab Studio
              <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">PRO</span>
            </div>
            <div className="text-[11px] font-medium text-[#765f52]">Lý thuyết · Kỹ thuật · Tác phẩm · Tự học</div>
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
                    ? 'bg-[#543a2b] text-white'
                    : 'text-[#543a2b] hover:bg-[#f1e3d3]'
                }`}
              >
                <Icon className="h-4 w-4" /> {l.label}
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
              <ShieldCheck className="h-4 w-4" /> Quản trị GV
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {auth.userId ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-[#d9c7b5] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#543a2b] hover:bg-[#f8f0e6]"
            >
              <UserCircle2 className="h-4 w-4" />
              <span>{auth.name}</span>
              {auth.isAdmin && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-800">GV</span>}
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-[#543a2b] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#6b4b38]"
            >
              Đăng nhập miễn phí
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
