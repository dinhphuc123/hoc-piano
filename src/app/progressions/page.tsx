'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import {
  EmotionCategory,
  KEYS_12,
  PROGRESSIONS_35,
  ProgressionItem,
  formatChordName,
  getChordMidis,
} from '@/lib/progressions35';
import { Heart, Play, Printer, Sparkles, Square } from 'lucide-react';

const NOTE_VI: Record<string, string> = { C: 'Đô', D: 'Rê', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
const NOTE_SEMI: Record<string, number> = { C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11 };
const WHITE_KEYS = [
  'G2','A2','B2','C3','D3','E3','F3','G3','A3','B3',
  'C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5','A5','B5','C6'
];
const BLACK_AFTER = new Set(['C','D','F','G','A']);

function noteToMidi(note: string): number {
  const m = note.match(/^([A-G][#b]?)(\d)$/);
  return m ? (parseInt(m[2], 10) + 1) * 12 + NOTE_SEMI[m[1]] : 60;
}

const CATEGORIES: ('Tất cả' | 'Yêu thích' | EmotionCategory)[] = [
  'Tất cả',
  'Yêu thích',
  'Pop & Vui tươi',
  'Lãng mạn',
  'Sâu lắng & Buồn',
  'Hoài niệm & Folk',
  'Điện ảnh & Hùng tráng',
  'Jazz & Lo-fi',
  'Anime & J-Pop',
];

export default function ProgressionsPage() {
  const [keySemi, setKeySemi] = useState(0); // 0 = Key of C
  const [cat, setCat] = useState<'Tất cả' | 'Yêu thích' | EmotionCategory>('Tất cả');
  const [selected, setSelected] = useState<ProgressionItem>(PROGRESSIONS_35[0]);
  const [style, setStyle] = useState<'block' | 'ballad' | 'arp8'>('ballad');
  const [bpm, setBpm] = useState(PROGRESSIONS_35[0].bpm);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBar, setActiveBar] = useState<number>(-1);
  const [activeLH, setActiveLH] = useState<number[]>([]);
  const [activeRH, setActiveRH] = useState<number[]>([]);
  const [favs, setFavs] = useState<string[]>([]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);
  const playingRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('pianolab_fav_progs');
      if (raw) setFavs(JSON.parse(raw));
    } catch {}
  }, []);

  function toggleFav(id: string) {
    setFavs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem('pianolab_fav_progs', JSON.stringify(next)); } catch {}
      return next;
    });
  }

  const playMidi = useCallback((midi: number, dur = 1.0, vol = 0.2) => {
    if (!audioCtxRef.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AC();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    const o1 = ctx.createOscillator();
    o1.type = 'triangle'; o1.frequency.setValueAtTime(freq, now);
    const o2 = ctx.createOscillator();
    o2.type = 'sine'; o2.frequency.setValueAtTime(freq * 2, now);
    const g2 = ctx.createGain(); g2.gain.value = 0.22;

    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(ctx.destination);
    o1.start(now); o2.start(now);
    o1.stop(now + dur + 0.06); o2.stop(now + dur + 0.06);
  }, []);

  const stopPlay = useCallback(() => {
    playingRef.current = false;
    setIsPlaying(false);
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setActiveBar(-1);
    setActiveLH([]);
    setActiveRH([]);
  }, []);

  useEffect(() => () => stopPlay(), [stopPlay]);

  const scheduleLoop = useCallback((prog: ProgressionItem, kSemi: number, curBpm: number, curStyle: 'block' | 'ballad' | 'arp8') => {
    if (!playingRef.current) return;
    const beatMs = (60 / curBpm) * 1000;
    const barMs = beatMs * 4;

    prog.chords.forEach((ch, barIdx) => {
      const barStart = barIdx * barMs;
      const { bass, rh } = getChordMidis(ch, kSemi);

      const id0 = window.setTimeout(() => {
        if (!playingRef.current) return;
        setActiveBar(barIdx);
        setActiveLH([bass]);
        setActiveRH(rh);

        if (curStyle === 'block') {
          playMidi(bass, (barMs / 1000) * 0.95, 0.23);
          rh.forEach((m) => playMidi(m, (barMs / 1000) * 0.95, 0.15));
        } else if (curStyle === 'ballad') {
          // LH 1 - 5 - 8 - 5 on beats 0,1,2,3; RH holds chord on beat 0 & 2
          const bassSeq = [bass, bass + 7, bass + 12, bass + 7];
          rh.forEach((m) => playMidi(m, (beatMs * 3.8) / 1000, 0.15));
          bassSeq.forEach((bm, bi) => {
            const bid = window.setTimeout(() => {
              if (!playingRef.current) return;
              playMidi(bm, (beatMs * 1.15) / 1000, 0.22);
              setActiveLH([bm]);
            }, bi * beatMs);
            timersRef.current.push(bid);
          });
        } else {
          // Arp 8 eighth-notes flowing
          const arpSeq = [bass, bass + 7, bass + 12, rh[0], rh[1] ?? rh[0], rh[2] ?? rh[0], rh[1] ?? rh[0], bass + 7];
          arpSeq.forEach((am, ai) => {
            const aid = window.setTimeout(() => {
              if (!playingRef.current) return;
              playMidi(am, (beatMs * 0.85) / 1000, ai < 3 ? 0.21 : 0.17);
              if (ai < 3 || ai === 7) setActiveLH([am]);
              else setActiveRH([am]);
            }, ai * (beatMs / 2));
            timersRef.current.push(aid);
          });
        }
      }, barStart);
      timersRef.current.push(id0);
    });

    const loopId = window.setTimeout(() => {
      if (playingRef.current) scheduleLoop(prog, kSemi, curBpm, curStyle);
    }, prog.chords.length * barMs);
    timersRef.current.push(loopId);
  }, [playMidi]);

  function startPlay(prog = selected) {
    stopPlay();
    playingRef.current = true;
    setIsPlaying(true);
    scheduleLoop(prog, keySemi, bpm, style);
  }

  function selectProgression(p: ProgressionItem, autoPlay = false) {
    stopPlay();
    setSelected(p);
    setBpm(p.bpm);
    if (autoPlay) {
      playingRef.current = true;
      setIsPlaying(true);
      scheduleLoop(p, keySemi, p.bpm, style);
    }
  }

  function previewSingleChord(barIdx: number) {
    const ch = selected.chords[barIdx];
    if (!ch) return;
    const { bass, rh } = getChordMidis(ch, keySemi);
    setActiveBar(barIdx);
    setActiveLH([bass]);
    setActiveRH(rh);
    playMidi(bass, 1.4, 0.23);
    rh.forEach((m, i) => window.setTimeout(() => playMidi(m, 1.3, 0.16), i * 25));
  }

  const filteredList = PROGRESSIONS_35.filter((p) => {
    if (cat === 'Tất cả') return true;
    if (cat === 'Yêu thích') return favs.includes(p.id);
    return p.category === cat;
  });

  const curKeyObj = KEYS_12.find((k) => k.semi === keySemi) || KEYS_12[0];

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-8">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Header Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#2a1b13] via-[#543a2b] to-[#7d5b47] p-6 text-white shadow-md">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-200">
              <Sparkles className="h-3.5 w-3.5" /> 35 PROGRESSIONS &amp; THEIR EMOTIONS · 12 GIỌNG
            </div>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">35 Vòng Hợp Âm Theo Cảm Xúc</h1>
            <p className="mt-1 text-xs text-amber-100/90 sm:text-sm">
              Chọn tâm trạng → Dịch tự động 12 giọng → Nghe mẫu 3 kiểu đệm &amp; tập trực tiếp trên Đàn Piano ảo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={keySemi}
              onChange={(e) => { stopPlay(); setKeySemi(+e.target.value); }}
              className="rounded-xl border border-amber-300/40 bg-white/15 px-3.5 py-2 text-xs font-extrabold text-white outline-none backdrop-blur"
            >
              {KEYS_12.map((k) => (
                <option key={k.name} value={k.semi} className="text-[#3a271d]">
                  Giọng {k.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-amber-950 hover:bg-amber-300 print:hidden"
            >
              <Printer className="h-4 w-4" /> In / PDF A4
            </button>
          </div>
        </div>

        {/* Active Progression Stage + Virtual Piano */}
        <section className="mt-5 rounded-3xl border border-[#d9c7b5] bg-white p-5 shadow-sm dark-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                {selected.category} · Giọng {curKeyObj.name}
              </span>
              <h2 className="mt-1 text-xl font-black text-[#543a2b] dark-title">{selected.name}</h2>
              <p className="text-xs text-[#765f52] dark-muted">{selected.mood}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                onClick={() => (isPlaying ? stopPlay() : startPlay())}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#543a2b] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#6b4b38]"
              >
                {isPlaying ? <><Square className="h-3.5 w-3.5" /> Dừng</> : <><Play className="h-3.5 w-3.5" /> Phát vòng hợp âm</>}
              </button>
              <label className="flex items-center gap-2 rounded-xl border border-[#d9c7b5] bg-[#f8f0e6] px-3 py-1.5 text-xs font-bold text-[#543a2b]">
                <span>{bpm} BPM</span>
                <input type="range" min={55} max={130} value={bpm} onChange={(e) => setBpm(+e.target.value)} className="w-20 accent-[#543a2b]" />
              </label>
              {([
                { id: 'block', label: 'Chập cơ bản' },
                { id: 'ballad', label: 'Rải 1–5–8–5' },
                { id: 'arp8', label: 'Arpeggio 8 nốt' },
              ] as const).map((st) => (
                <button
                  key={st.id}
                  onClick={() => { stopPlay(); setStyle(st.id); }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                    style === st.id ? 'border-[#543a2b] bg-[#f1e3d3] text-[#543a2b]' : 'border-[#d9c7b5] bg-white text-[#765f52] dark-btn'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4-Bar Chord Boxes */}
          <div className="mt-4 grid grid-cols-4 gap-3">
            {selected.chords.map((ch, idx) => (
              <button
                key={idx}
                onClick={() => previewSingleChord(idx)}
                className={`rounded-2xl border p-3.5 text-center transition ${
                  activeBar === idx
                    ? 'scale-[1.03] border-[#543a2b] bg-[#543a2b] text-white shadow-md'
                    : 'border-[#d9c7b5] bg-[#fdfaf6] text-[#543a2b] hover:bg-[#f1e3d3] dark-btn'
                }`}
              >
                <div className="text-xl font-black sm:text-2xl">{formatChordName(ch, keySemi)}</div>
                <div className={`mt-0.5 text-xs font-bold ${activeBar === idx ? 'text-amber-200' : 'text-[#765f52]'}`}>
                  Bậc {ch.roman} · Ô {idx + 1}
                </div>
              </button>
            ))}
          </div>

          {/* Interactive Piano */}
          <div className="mt-4 overflow-x-auto pb-1 print:hidden">
            <div className="relative flex h-32 min-w-[780px] select-none rounded-xl bg-[#2b1e17] p-1.5">
              {WHITE_KEYS.map((n, idx) => {
                const m = noteToMidi(n);
                const isLH = activeLH.includes(m);
                const isRH = activeRH.includes(m);
                const bMidi = m + 1;
                const hasBlack = BLACK_AFTER.has(n[0]) && idx < WHITE_KEYS.length - 1;
                const bLH = activeLH.includes(bMidi);
                const bRH = activeRH.includes(bMidi);

                return (
                  <div key={n} className="relative flex flex-1">
                    <button
                      type="button"
                      onPointerDown={() => playMidi(m, 1.0, 0.22)}
                      className={`mx-[1px] flex flex-1 flex-col items-center justify-end rounded-b-md border border-[#cbb9a8] pb-1 transition ${
                        isLH ? 'bg-amber-400 text-amber-950' : isRH ? 'bg-teal-400 text-teal-950' : 'bg-white text-[#543a2b] hover:bg-[#f8f0e6]'
                      }`}
                    >
                      <span className="text-[10px] font-extrabold">{NOTE_VI[n[0]]}</span>
                      <span className="text-[8px] opacity-70">{n}</span>
                    </button>
                    {hasBlack && (
                      <button
                        type="button"
                        onPointerDown={(e) => { e.stopPropagation(); playMidi(bMidi, 1.0, 0.22); }}
                        className={`absolute -right-[32%] top-0 z-10 h-[58%] w-[64%] rounded-b-md border border-black transition ${
                          bLH ? 'bg-amber-500' : bRH ? 'bg-teal-500' : 'bg-[#221712] hover:bg-[#3b2a21]'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Category Filter Pills */}
        <div className="mt-6 flex flex-wrap gap-1.5 print:hidden">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                cat === c
                  ? 'bg-[#543a2b] text-white'
                  : 'border border-[#d9c7b5] bg-white text-[#543a2b] hover:bg-[#f1e3d3] dark-btn'
              }`}
            >
              {c === 'Yêu thích' ? `♥ Yêu thích (${favs.length})` : c}
            </button>
          ))}
        </div>

        {/* 35 Progressions Grid */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredList.map((p) => {
            const isSel = p.id === selected.id;
            const isFav = favs.includes(p.id);
            const chordStr = p.chords.map((c) => formatChordName(c, keySemi)).join(' → ');
            const romanStr = p.chords.map((c) => c.roman).join(' – ');
            return (
              <div
                key={p.id}
                onClick={() => selectProgression(p, true)}
                className={`cursor-pointer rounded-2xl border p-4 transition hover:-translate-y-0.5 ${
                  isSel
                    ? 'border-[#543a2b] bg-[#f1e3d3] shadow-sm'
                    : 'border-[#d9c7b5] bg-white hover:border-[#7d5b47] dark-card'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-[#f8f0e6] px-2 py-0.5 text-[10px] font-extrabold text-[#7d5b47]">
                      {p.category}
                    </span>
                    <h3 className="mt-1 text-sm font-black text-[#543a2b] dark-title">{p.name}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); toggleFav(p.id); }}
                    className={`rounded-full p-1.5 transition ${isFav ? 'text-rose-600' : 'text-slate-400 hover:text-rose-500'}`}
                    title="Lưu vào Yêu thích"
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-rose-600' : ''}`} />
                  </button>
                </div>
                <div className="mt-2 rounded-xl bg-white/80 px-3 py-2 text-sm font-extrabold text-[#3a271d] dark-btn">
                  {chordStr}
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#765f52] dark-muted">
                  <span>{romanStr}</span>
                  <span>{p.mood}</span>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
