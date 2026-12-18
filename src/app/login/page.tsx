'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { getSupabase } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    const sb = getSupabase();
    if (!sb) { setMsg('Chưa cấu hình Supabase.'); return; }
    setBusy(true);
    try {
      if (mode === 'login') {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) setMsg(`Lỗi: ${error.message}`);
        else router.push('/dashboard');
      } else {
        const { error } = await sb.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName || email.split('@')[0] } },
        });
        if (error) setMsg(`Lỗi: ${error.message}`);
        else setMsg('✓ Đăng ký thành công! Bạn có thể đăng nhập ngay.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
        <form onSubmit={handleSubmit} className="w-full rounded-3xl border border-[#d9c7b5] bg-white p-7 shadow-sm">
          <h1 className="text-2xl font-black text-[#543a2b]">
            {mode === 'login' ? 'Đăng nhập PianoLab Studio' : 'Tạo tài khoản miễn phí'}
          </h1>
          <p className="mt-1 text-xs text-[#765f52]">Đồng bộ tiến độ luyện tập &amp; sao trên Supabase Cloud.</p>

          {mode === 'signup' && (
            <div className="mt-4">
              <label className="block text-xs font-bold text-[#543a2b]">Họ tên</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="VD: Minh Anh" className="mt-1 w-full rounded-xl border border-[#d9c7b5] px-3.5 py-2.5 text-sm outline-none focus:border-[#543a2b]" />
            </div>
          )}

          <div className="mt-4">
            <label className="block text-xs font-bold text-[#543a2b]">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ban@email.com" className="mt-1 w-full rounded-xl border border-[#d9c7b5] px-3.5 py-2.5 text-sm outline-none focus:border-[#543a2b]" />
          </div>

          <div className="mt-4">
            <label className="block text-xs font-bold text-[#543a2b]">Mật khẩu</label>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" className="mt-1 w-full rounded-xl border border-[#d9c7b5] px-3.5 py-2.5 text-sm outline-none focus:border-[#543a2b]" />
          </div>

          {msg && <p className="mt-3 text-xs font-bold text-amber-800">{msg}</p>}

          <button disabled={busy} className="mt-6 w-full rounded-xl bg-[#543a2b] py-3 text-sm font-extrabold text-white hover:bg-[#6b4b38] disabled:opacity-60">
            {busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký miễn phí'}
          </button>

          <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="mt-4 w-full text-center text-xs font-bold text-[#765f52] hover:text-[#543a2b]">
            {mode === 'login' ? 'Chưa có tài khoản? Đăng ký ngay' : 'Đã có tài khoản? Quay lại đăng nhập'}
          </button>
        </form>
      </main>
    </div>
  );
}
