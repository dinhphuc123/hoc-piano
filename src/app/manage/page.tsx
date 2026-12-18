'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Lock, Plus, Trash2 } from 'lucide-react';
import { getSupabase } from '@/lib/supabase';
import { useAuth } from '@/lib/useAuth';

interface PianoSongRow {
  id: string;
  title: string;
  level: string;
  key_sig: string;
  bpm: number;
}

export default function ManagePage() {
  const auth = useAuth();
  const [songs, setSongs] = useState<PianoSongRow[]>([]);
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('Cấp độ 1');
  const [keySig, setKeySig] = useState('C');
  const [bpm, setBpm] = useState(80);
  const [status, setStatus] = useState('');

  async function loadSongs() {
    const sb = getSupabase();
    if (!sb) return;
    const { data } = await sb.from('piano_songs').select('id,title,level,key_sig,bpm').order('created_at', { ascending: false });
    if (data) setSongs(data);
  }

  useEffect(() => {
    if (auth.isAdmin) loadSongs();
  }, [auth.isAdmin]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb || !title.trim()) return;
    const id = 'song-' + Date.now();
    const { error } = await sb.from('piano_songs').insert({
      id,
      title: title.trim(),
      level,
      key_sig: keySig,
      bpm,
    });
    if (error) setStatus(`Lỗi: ${error.message}`);
    else {
      setTitle('');
      setStatus('✓ Đã lưu bài hát mới lên Supabase!');
      loadSongs();
    }
  }

  async function handleDelete(id: string) {
    const sb = getSupabase();
    if (!sb) return;
    await sb.from('piano_songs').delete().eq('id', id);
    loadSongs();
  }

  if (auth.loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="p-12 text-center text-sm text-[#765f52]">Đang kiểm tra quyền Giáo viên…</div>
      </div>
    );
  }

  if (!auth.isAdmin) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="mx-auto flex max-w-md flex-1 items-center px-4">
          <div className="w-full rounded-3xl border border-[#d9c7b5] bg-white p-8 text-center shadow-sm">
            <Lock className="mx-auto h-10 w-10 text-amber-600" />
            <h1 className="mt-3 text-xl font-black text-[#543a2b]">Khu vực Quản trị Giáo viên</h1>
            <p className="mt-2 text-sm text-[#765f52]">Chỉ tài khoản Giáo viên được cấp quyền mới có thể Thêm, Sửa, Xoá bài hát Piano trên Supabase.</p>
            <Link href="/studio" className="mt-5 inline-block rounded-full border border-[#d9c7b5] px-5 py-2 text-sm font-bold text-[#543a2b] hover:bg-[#f8f0e6]">
              Quay lại Phòng tập
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-black text-[#543a2b]">🎹 Quản trị Kho Bài Hát Piano (Supabase Cloud)</h1>
        <p className="mt-1 text-sm text-[#765f52]">Chỉ tài khoản Giáo viên ({auth.email}) mới có quyền thêm/xoá bài hát.</p>

        <form onSubmit={handleAdd} className="mt-6 grid gap-3 rounded-2xl border border-[#d9c7b5] bg-white p-5 sm:grid-cols-5">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tên bài hát mới…" className="rounded-xl border border-[#d9c7b5] px-3 py-2 text-sm sm:col-span-2" required />
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="rounded-xl border border-[#d9c7b5] px-3 py-2 text-sm">
            <option>Cấp độ 1</option>
            <option>Cấp độ 2</option>
            <option>Cấp độ 3</option>
          </select>
          <input type="number" value={bpm} onChange={(e) => setBpm(+e.target.value)} min={45} max={180} className="rounded-xl border border-[#d9c7b5] px-3 py-2 text-sm" />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#543a2b] px-4 py-2 text-sm font-extrabold text-white hover:bg-[#6b4b38]">
            <Plus className="h-4 w-4" /> Thêm bài
          </button>
          {status && <div className="text-xs font-bold text-emerald-700 sm:col-span-5">{status}</div>}
        </form>

        <div className="mt-6 space-y-2">
          {songs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d9c7b5] bg-white p-6 text-center text-sm text-[#765f52]">
              Chưa có bài hát Cloud nào trong bảng <code>piano_songs</code> (6 tác phẩm mặc định + Vòng Canon đã tích hợp sẵn trong Phòng tập Pro).
            </div>
          ) : (
            songs.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-[#d9c7b5] bg-white px-4 py-3">
                <div>
                  <div className="font-extrabold text-[#543a2b]">{s.title}</div>
                  <div className="text-xs text-[#765f52]">{s.level} · Giọng {s.key_sig} · {s.bpm} BPM</div>
                </div>
                <button onClick={() => handleDelete(s.id)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
