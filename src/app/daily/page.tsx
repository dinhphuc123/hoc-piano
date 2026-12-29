'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { DAILY_30, DailyLesson } from '@/lib/daily30';
import { getSupabase } from '@/lib/supabase';
import { useAuth } from '@/lib/useAuth';
import { BookOpen, CheckCircle2, Music, Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react';

// ====== Music & Web Audio Helpers ======
const NOTE_VI: Record<string, string> = { C: 'Đô', D: 'Rê', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
const NOTE_SEMI: Record<string, number> = { C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11 };
const SEMI_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const DIA_MAP = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const IS_SHARP = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];

function noteToMidi(note: string): number {
  const m = note.match(/^([A-G][#b]?)(\d)$/);
  return m ? (parseInt(m[2], 10) + 1) * 12 + NOTE_SEMI[m[1]] : 60;
}
function midiToNote(midi: number): string {
  return SEMI_NAMES[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
}
function midiToDia(m: number): number { return Math.floor(m / 12) * 7 + DIA_MAP[m % 12]; }

const WHITE_KEYS = [
  'G2','A2','B2','C3','D3','E3','F3','G3','A3','B3',
  'C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5','A5','B5','C6'
];
const BLACK_AFTER = new Set(['C','D','F','G','A']);

const KB_MAP: Record<string, string> = {
  z:'C3', s:'C#3', x:'D3', d:'D#3', c:'E3', v:'F3', g:'F#3', b:'G3', h:'G#3', n:'A3', j:'A#3', m:'B3',
  q:'C4', '2':'C#4', w:'D4', '3':'D#4', e:'E4', r:'F4', '5':'F#4', t:'G4', '6':'G#4', y:'A4', '7':'A#4', u:'B4', i:'C5'
};

type DayProgress = Record<number, { read?: boolean; finger?: boolean; chord?: boolean }>;

export default function Daily30Page() {
  const auth = useAuth();
  const [selectedDay, setSelectedDay] = useState(1);
  const [levelFilter, setLevelFilter] = useState<'Tất cả' | 'Cơ bản' | 'Trung cấp' | 'Nâng cao'>('Tất cả');
  const [tab, setTab] = useState<'read' | 'finger' | 'chord'>('read');
  const [practiceMode, setPracticeMode] = useState<'scored' | 'acoustic'>('scored');
  const [progress, setProgress] = useState<DayProgress>({});
  const [showNoteHint, setShowNoteHint] = useState(false);

  // Drill states
  const [readIdx, setReadIdx] = useState(0);
  const [fingerIdx, setFingerIdx] = useState(0);
  const [chordIdx, setChordIdx] = useState(0);
  const [chordHits, setChordHits] = useState<number[]>([]);
  const [bpm, setBpm] = useState(72);
  const [activeMidis, setActiveMidis] = useState<number[]>([]);
  const [feedback, setFeedback] = useState('');
  const [midiStatus, setMidiStatus] = useState('Chưa cắm');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const demoTimers = useRef<number[]>([]);

  const lesson: DailyLesson = DAILY_30[selectedDay - 1];

  // Load saved progress
  useEffect(() => {
    try {
      const raw = localStorage.getItem('pianolab_daily30');
      if (raw) setProgress(JSON.parse(raw));
    } catch {}
  }, []);

  const savePartDone = useCallback(async (day: number, part: 'read' | 'finger' | 'chord') => {
    setProgress((prev) => {
      const cur = prev[day] || {};
      const next: DayProgress = { ...prev, [day]: { ...cur, [part]: true } };
      try { localStorage.setItem('pianolab_daily30', JSON.stringify(next)); } catch {}
      const d = next[day];
      const doneCount = [d.read, d.finger, d.chord].filter(Boolean).length;
      if (auth.userId) {
        const sb = getSupabase();
        if (sb) {
          sb.from('piano_progress').upsert({
            user_id: auth.userId,
            song_id: `daily-day-${String(day).padStart(2, '0')}`,
            best_accuracy: Math.round((doneCount / 3) * 100),
            best_stars: doneCount,
            practice_minutes: doneCount * 5,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id,song_id' }).then(() => {});
        }
      }
      return next;
    });
  }, [auth.userId]);

  const playMidi = useCallback((midi: number, dur = 0.9, vol = 0.22) => {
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
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    const o1 = ctx.createOscillator();
    o1.type = 'triangle'; o1.frequency.setValueAtTime(freq, now);
    const o2 = ctx.createOscillator();
    o2.type = 'sine'; o2.frequency.setValueAtTime(freq * 2, now);
    const g2 = ctx.createGain(); g2.gain.value = 0.2;

    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(ctx.destination);
    o1.start(now); o2.start(now);
    o1.stop(now + dur + 0.05); o2.stop(now + dur + 0.05);
  }, []);

  const clearDemos = useCallback(() => {
    demoTimers.current.forEach((id) => window.clearTimeout(id));
    demoTimers.current = [];
  }, []);

  // Reset drill index when changing day or tab
  useEffect(() => {
    clearDemos();
    setReadIdx(0);
    setFingerIdx(0);
    setChordIdx(0);
    setChordHits([]);
    setBpm(lesson.finger.bpm);
    setActiveMidis([]);
    setFeedback('');
  }, [selectedDay, tab, lesson.finger.bpm, clearDemos]);

  // Handle user pressing a note (Mouse / Keyboard / MIDI)
  const handleNoteInput = useCallback((midi: number) => {
    playMidi(midi, 0.9, 0.24);
    setActiveMidis([midi]);
    window.setTimeout(() => setActiveMidis((cur) => cur.filter((m) => m !== midi)), 220);

    if (practiceMode !== 'scored') return;

    if (tab === 'read') {
      const targetNote = lesson.read.notes[readIdx];
      if (!targetNote) return;
      const targetMidi = noteToMidi(targetNote);
      if (midi === targetMidi) {
        if (readIdx + 1 >= lesson.read.notes.length) {
          setFeedback('🎉 Tuyệt vời! Bạn đã đọc đúng toàn bộ bài Đọc nhạc hôm nay!');
          savePartDone(lesson.day, 'read');
          setReadIdx(0);
        } else {
          setFeedback(`✓ Chính xác (${midiToNote(midi)})!`);
          setReadIdx((i) => i + 1);
        }
      } else {
        setFeedback(`✗ Bạn vừa bấm ${midiToNote(midi)} — thử lại nhé!`);
      }
    } else if (tab === 'finger') {
      const target = lesson.finger.seq[fingerIdx];
      if (!target) return;
      if (midi === noteToMidi(target.n)) {
        if (fingerIdx + 1 >= lesson.finger.seq.length) {
          setFeedback('🎉 Hoàn thành chuỗi Tập ngón hôm nay!');
          savePartDone(lesson.day, 'finger');
          setFingerIdx(0);
        } else {
          setFeedback(`✓ Đúng nốt ${target.n} (Ngón ${target.f})!`);
          setFingerIdx((i) => i + 1);
        }
      } else {
        setFeedback(`✗ Cần bấm ${target.n} (Ngón ${target.f})`);
      }
    } else if (tab === 'chord') {
      const curChord = lesson.chord.items[chordIdx];
      if (!curChord) return;
      const targetMidis = curChord.notes.map(noteToMidi);
      if (targetMidis.includes(midi)) {
        const nextHits = chordHits.includes(midi) ? chordHits : [...chordHits, midi];
        setChordHits(nextHits);
        if (targetMidis.every((m) => nextHits.includes(m))) {
          if (chordIdx + 1 >= lesson.chord.items.length) {
            setFeedback(`🎉 Xuất sắc! Đã bấm chuẩn toàn bộ hợp âm Ngày ${lesson.day}!`);
            savePartDone(lesson.day, 'chord');
            setChordIdx(0);
            setChordHits([]);
          } else {
            setFeedback(`✓ Đúng hợp âm ${curChord.name}! Chuyển sang hợp âm tiếp theo…`);
            setChordIdx((i) => i + 1);
            setChordHits([]);
          }
        } else {
          setFeedback(`✓ Đúng nốt ${midiToNote(midi)} (${nextHits.length}/${targetMidis.length} nốt)`);
        }
      } else {
        setFeedback(`✗ Nốt ${midiToNote(midi)} không thuộc hợp âm ${curChord.name}`);
      }
    }
  }, [playMidi, practiceMode, tab, lesson, readIdx, fingerIdx, chordIdx, chordHits, savePartDone]);

  // Computer keyboard & Web MIDI bindings
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      const n = KB_MAP[e.key.toLowerCase()];
      if (n) handleNoteInput(noteToMidi(n));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleNoteInput]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('requestMIDIAccess' in navigator)) return;
    (navigator as Navigator & { requestMIDIAccess: () => Promise<MIDIAccess> }).requestMIDIAccess()
      .then((access) => {
        let count = 0;
        for (const input of access.inputs.values()) {
          count++;
          input.onmidimessage = (msg) => {
            const data = msg.data;
            if (!data) return;
            const [cmd, note, vel] = data;
            if ((cmd & 0xf0) === 0x90 && vel > 0) handleNoteInput(note);
          };
        }
        setMidiStatus(count ? `Đã kết nối (${count})` : 'Sẵn sàng');
      }).catch(() => {});
  }, [handleNoteInput]);

  // Demo Playback Functions
  function playFingerDemo() {
    clearDemos();
    const stepMs = (60 / bpm) * 1000;
    lesson.finger.seq.forEach((item, idx) => {
      const id = window.setTimeout(() => {
        const m = noteToMidi(item.n);
        playMidi(m, stepMs / 1000 * 0.9, 0.24);
        setActiveMidis([m]);
        if (idx === lesson.finger.seq.length - 1) {
          demoTimers.current.push(window.setTimeout(() => setActiveMidis([]), stepMs));
        }
      }, idx * stepMs);
      demoTimers.current.push(id);
    });
  }

  function playChordDemo(arpeggio: boolean) {
    clearDemos();
    const cur = lesson.chord.items[chordIdx];
    if (!cur) return;
    const midis = cur.notes.map(noteToMidi);
    setActiveMidis(midis);
    midis.forEach((m, i) => {
      const id = window.setTimeout(() => playMidi(m, 1.3, 0.2), arpeggio ? i * 240 : i * 25);
      demoTimers.current.push(id);
    });
    demoTimers.current.push(window.setTimeout(() => setActiveMidis([]), 1200));
  }

  // Computed stats
  const completedDays = DAILY_30.filter((d) => {
    const p = progress[d.day];
    return p && p.read && p.finger && p.chord;
  }).length;
  const filteredDays = levelFilter === 'Tất cả' ? DAILY_30 : DAILY_30.filter((d) => d.level === levelFilter);

  // Target highlights on piano
  const targetMidis: number[] = [];
  if (tab === 'finger' && lesson.finger.seq[fingerIdx]) {
    targetMidis.push(noteToMidi(lesson.finger.seq[fingerIdx].n));
  } else if (tab === 'chord' && lesson.chord.items[chordIdx]) {
    lesson.chord.items[chordIdx].notes.forEach((n) => targetMidis.push(noteToMidi(n)));
  }

  // Grand Staff SVG note for Sight-reading
  const curReadNote = lesson.read.notes[readIdx] || 'C4';
  const curReadMidi = noteToMidi(curReadNote);
  const isTreble = curReadMidi >= 60;
  const readDia = midiToDia(curReadMidi);
  const readY = isTreble ? 50 - (readDia - 37) * 4 : 104 - (readDia - 25) * 4;

  const dayProg = progress[lesson.day] || {};

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-8">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#3a271d] via-[#543a2b] to-[#7d5b47] p-6 text-white shadow-md">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-200">
              <Sparkles className="h-3.5 w-3.5" /> LỘ TRÌNH 30 NGÀY · 15 PHÚT / NGÀY
            </div>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">Đọc Nhạc · Tập Ngón · Tập Hợp Âm Theo Ngày</h1>
            <p className="mt-1 text-xs text-amber-100/90 sm:text-sm">
              Từ Cơ bản (Ngày 1–10) → Trung cấp (Ngày 11–20) → Nâng cao (Ngày 21–30).
            </p>
          </div>
          <div className="min-w-[180px] rounded-2xl bg-white/10 p-3.5 text-center backdrop-blur">
            <div className="text-xs font-bold text-amber-200">Tiến độ 30 ngày</div>
            <div className="mt-0.5 text-2xl font-black">{completedDays} / 30 ngày</div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/25">
              <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${Math.round((completedDays / 30) * 100)}%` }} />
            </div>
          </div>
        </div>

        {/* Level Filter + 30-Day Selector */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(['Tất cả', 'Cơ bản', 'Trung cấp', 'Nâng cao'] as const).map((lv) => (
              <button
                key={lv}
                onClick={() => setLevelFilter(lv)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                  levelFilter === lv
                    ? 'bg-[#543a2b] text-white'
                    : 'border border-[#d9c7b5] bg-white text-[#543a2b] hover:bg-[#f1e3d3] dark-btn'
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPracticeMode('scored')}
              className={`rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                practiceMode === 'scored' ? 'bg-teal-700 text-white' : 'border border-[#d9c7b5] bg-white text-[#543a2b] dark-btn'
              }`}
            >
              🎯 Chấm điểm (Chuột / MIDI)
            </button>
            <button
              onClick={() => setPracticeMode('acoustic')}
              className={`rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                practiceMode === 'acoustic' ? 'bg-amber-600 text-white' : 'border border-[#d9c7b5] bg-white text-[#543a2b] dark-btn'
              }`}
            >
              🎹 Tự tập Đàn cơ
            </button>
          </div>
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-2">
          {filteredDays.map((d) => {
            const p = progress[d.day];
            const fullDone = p && p.read && p.finger && p.chord;
            const active = d.day === selectedDay;
            return (
              <button
                key={d.day}
                onClick={() => setSelectedDay(d.day)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                  active
                    ? 'border-[#543a2b] bg-[#543a2b] text-white shadow-sm'
                    : fullDone
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-[#d9c7b5] bg-white text-[#543a2b] hover:bg-[#f8f0e6] dark-card'
                }`}
              >
                Ngày {d.day} {fullDone ? '✓' : ''}
              </button>
            );
          })}
        </div>

        {/* Active Day Card */}
        <section className="mt-4 rounded-3xl border border-[#d9c7b5] bg-white p-5 shadow-sm sm:p-6 dark-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8dacb] pb-4">
            <div>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                Ngày {lesson.day} · {lesson.level}
              </span>
              <h2 className="mt-1 text-xl font-black text-[#543a2b] dark-title">{lesson.title}</h2>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800">
              🎹 MIDI: {midiStatus}
            </span>
          </div>

          {/* 3 Daily Pillars Tabs */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button
              onClick={() => setTab('read')}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-extrabold transition sm:text-sm ${
                tab === 'read' ? 'border-[#543a2b] bg-[#543a2b] text-white' : 'border-[#d9c7b5] bg-[#fdfaf6] text-[#543a2b] dark-btn'
              }`}
            >
              <BookOpen className="h-4 w-4" /> 1. Đọc nhạc {dayProg.read && '✓'}
            </button>
            <button
              onClick={() => setTab('finger')}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-extrabold transition sm:text-sm ${
                tab === 'finger' ? 'border-[#543a2b] bg-[#543a2b] text-white' : 'border-[#d9c7b5] bg-[#fdfaf6] text-[#543a2b] dark-btn'
              }`}
            >
              <Music className="h-4 w-4" /> 2. Tập ngón {dayProg.finger && '✓'}
            </button>
            <button
              onClick={() => setTab('chord')}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-extrabold transition sm:text-sm ${
                tab === 'chord' ? 'border-[#543a2b] bg-[#543a2b] text-white' : 'border-[#d9c7b5] bg-[#fdfaf6] text-[#543a2b] dark-btn'
              }`}
            >
              <Volume2 className="h-4 w-4" /> 3. Hợp âm {dayProg.chord && '✓'}
            </button>
          </div>

          {/* TAB 1: SIGHT-READING */}
          {tab === 'read' && (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#d9c7b5] bg-[#fffdf9] p-4">
                <svg width="340" height="122" viewBox="0 0 340 122" aria-label="Khuông nhạc đọc nốt">
                  {[18, 26, 34, 42, 50, 72, 80, 88, 96, 104].map((y) => (
                    <line key={y} x1="16" y1={y} x2="324" y2={y} stroke="#b9a593" strokeWidth="1" />
                  ))}
                  <line x1="16" y1="18" x2="16" y2="104" stroke="#543a2b" strokeWidth="2.5" />
                  <text x="22" y="47" fontSize="34" fill="#543a2b">𝄞</text>
                  <text x="22" y="100" fontSize="30" fill="#543a2b">𝄢</text>
                  {curReadMidi === 60 && <line x1="158" y1={readY} x2="184" y2={readY} stroke="#0f766e" strokeWidth="1.5" />}
                  {IS_SHARP[curReadMidi % 12] === 1 && (
                    <text x="152" y={readY + 5} fontSize="14" fontWeight="800" fill="#0f766e">♯</text>
                  )}
                  <ellipse cx="171" cy={readY} rx="7" ry="5" fill="#0f766e" transform={`rotate(-18 171 ${readY})`} />
                  {showNoteHint && (
                    <text x="171" y={readY - 10} fontSize="11" fontWeight="800" textAnchor="middle" fill="#0f766e">
                      {curReadNote} ({NOTE_VI[curReadNote[0]]})
                    </text>
                  )}
                </svg>
                <div className="mt-2 text-xs font-bold text-[#765f52]">
                  Nốt {readIdx + 1} / {lesson.read.notes.length}
                </div>
              </div>
              <div className="flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#543a2b] dark-title">{lesson.read.title}</h3>
                  <p className="mt-1 text-sm text-[#765f52] dark-muted">{lesson.read.tip}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => setShowNoteHint((v) => !v)} className="rounded-xl border border-[#d9c7b5] px-3 py-1.5 text-xs font-bold text-[#543a2b] hover:bg-[#f8f0e6] dark-btn">
                      {showNoteHint ? '🙈 Ẩn gợi ý tên nốt' : '💡 Hiện gợi ý tên nốt'}
                    </button>
                    <button onClick={() => playMidi(curReadMidi, 1.0, 0.24)} className="rounded-xl border border-[#d9c7b5] px-3 py-1.5 text-xs font-bold text-[#543a2b] hover:bg-[#f8f0e6] dark-btn">
                      🔊 Nghe cao độ nốt này
                    </button>
                  </div>
                </div>
                {practiceMode === 'acoustic' && (
                  <button onClick={() => { savePartDone(lesson.day, 'read'); setFeedback('✓ Đã đánh dấu hoàn thành phần Đọc nhạc!'); }} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800">
                    <CheckCircle2 className="h-4 w-4" /> Đã tập xong trên đàn cơ
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: FINGER TECHNIQUE */}
          {tab === 'finger' && (
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#543a2b] dark-title">{lesson.finger.title}</h3>
                  <p className="text-sm text-[#765f52] dark-muted">{lesson.finger.tip}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-2 rounded-xl border border-[#d9c7b5] bg-[#f8f0e6] px-3 py-1.5 text-xs font-bold text-[#543a2b]">
                    <span>{bpm} BPM</span>
                    <input type="range" min={50} max={130} value={bpm} onChange={(e) => setBpm(+e.target.value)} className="w-20 accent-[#543a2b]" />
                  </label>
                  <button onClick={playFingerDemo} className="inline-flex items-center gap-1 rounded-xl bg-[#543a2b] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#6b4b38]">
                    <Play className="h-3.5 w-3.5" /> Nghe mẫu
                  </button>
                  <button onClick={() => setFingerIdx(0)} className="rounded-xl border border-[#d9c7b5] p-2 text-[#543a2b] hover:bg-[#f8f0e6] dark-btn" title="Tập lại từ đầu">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {lesson.finger.seq.map((s, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border px-3 py-2 text-center text-xs font-extrabold transition ${
                      idx === fingerIdx && practiceMode === 'scored'
                        ? 'border-teal-600 bg-teal-600 text-white scale-105 shadow-sm'
                        : idx < fingerIdx && practiceMode === 'scored'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-[#d9c7b5] bg-[#fdfaf6] text-[#543a2b] dark-btn'
                    }`}
                  >
                    <div>{s.n}</div>
                    <div className="text-[10px] opacity-80">Ngón {s.f}</div>
                  </div>
                ))}
              </div>

              {practiceMode === 'acoustic' && (
                <button onClick={() => { savePartDone(lesson.day, 'finger'); setFeedback('✓ Đã đánh dấu hoàn thành phần Tập ngón!'); }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800">
                  <CheckCircle2 className="h-4 w-4" /> Đã tập xong trên đàn cơ
                </button>
              )}
            </div>
          )}

          {/* TAB 3: CHORD DRILL */}
          {tab === 'chord' && (
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#543a2b] dark-title">{lesson.chord.title}</h3>
                  <p className="text-sm text-[#765f52] dark-muted">{lesson.chord.tip}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => playChordDemo(false)} className="inline-flex items-center gap-1 rounded-xl bg-[#543a2b] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#6b4b38]">
                    <Play className="h-3.5 w-3.5" /> Nghe hợp âm
                  </button>
                  <button onClick={() => playChordDemo(true)} className="inline-flex items-center gap-1 rounded-xl border border-[#d9c7b5] px-3.5 py-2 text-xs font-extrabold text-[#543a2b] hover:bg-[#f8f0e6] dark-btn">
                    🎵 Rải hợp âm
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {lesson.chord.items.map((c, idx) => (
                  <button
                    key={c.name + idx}
                    onClick={() => { setChordIdx(idx); setChordHits([]); }}
                    className={`rounded-2xl border p-4 text-left transition ${
                      idx === chordIdx
                        ? 'border-[#543a2b] bg-[#f1e3d3] shadow-sm'
                        : 'border-[#d9c7b5] bg-[#fdfaf6] hover:bg-[#f8f0e6] dark-btn'
                    }`}
                  >
                    <div className="text-lg font-black text-[#543a2b]">{c.name}</div>
                    <div className="text-xs font-bold text-[#3a271d]">{c.vi}</div>
                    <div className="mt-1 text-[11px] text-[#765f52]">{c.notes.join(' – ')}</div>
                  </button>
                ))}
              </div>

              {practiceMode === 'acoustic' && (
                <button onClick={() => { savePartDone(lesson.day, 'chord'); setFeedback('✓ Đã đánh dấu hoàn thành phần Hợp âm!'); }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800">
                  <CheckCircle2 className="h-4 w-4" /> Đã tập xong trên đàn cơ
                </button>
              )}
            </div>
          )}

          {/* Feedback Banner */}
          {feedback && (
            <div className="mt-4 rounded-xl bg-teal-50 px-4 py-2.5 text-xs font-extrabold text-teal-900">
              {feedback}
            </div>
          )}

          {/* Interactive 42-Key Virtual Piano (G2 - C6) */}
          <div className="mt-5 overflow-x-auto pb-2">
            <div className="relative flex h-36 min-w-[780px] select-none rounded-xl bg-[#2b1e17] p-1.5">
              {WHITE_KEYS.map((n, idx) => {
                const m = noteToMidi(n);
                const isActive = activeMidis.includes(m) || chordHits.includes(m);
                const isTarget = targetMidis.includes(m);
                const bMidi = m + 1;
                const hasBlack = BLACK_AFTER.has(n[0]) && idx < WHITE_KEYS.length - 1;
                const bActive = activeMidis.includes(bMidi) || chordHits.includes(bMidi);
                const bTarget = targetMidis.includes(bMidi);

                return (
                  <div key={n} className="relative flex flex-1">
                    <button
                      type="button"
                      onPointerDown={() => handleNoteInput(m)}
                      className={`mx-[1px] flex flex-1 flex-col items-center justify-end rounded-b-md border border-[#cbb9a8] pb-1.5 transition ${
                        isActive
                          ? 'bg-teal-400 text-slate-950'
                          : isTarget
                          ? 'bg-amber-200 ring-2 ring-inset ring-amber-500 text-amber-950'
                          : 'bg-white text-[#543a2b] hover:bg-[#f8f0e6]'
                      }`}
                    >
                      <span className="text-[10px] font-extrabold">{NOTE_VI[n[0]]}</span>
                      <span className="text-[9px] opacity-70">{n}</span>
                    </button>
                    {hasBlack && (
                      <button
                        type="button"
                        onPointerDown={(e) => { e.stopPropagation(); handleNoteInput(bMidi); }}
                        className={`absolute -right-[32%] top-0 z-10 h-[58%] w-[64%] rounded-b-md border border-black transition ${
                          bActive
                            ? 'bg-teal-500'
                            : bTarget
                            ? 'bg-amber-500 ring-2 ring-amber-300'
                            : 'bg-[#221712] hover:bg-[#3b2a21]'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <p className="mt-1.5 text-center text-[11px] text-[#765f52] dark-muted">
              Bấm trực tiếp phím đàn, dùng bàn phím máy tính (<b>Z–M</b> cho quãng 3 · <b>Q–I</b> cho quãng 4–5), hoặc cắm đàn <b>MIDI USB</b>.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
