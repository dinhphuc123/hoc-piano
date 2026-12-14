// Combinatorial Scale & Arpeggio Generator (12 Keys × 5 Types × 3 Motions)
// ID: 220

export const KEYS_12 = [
  { name: 'C (Đô)', root: 60 },
  { name: 'G (Sol)', root: 67 },
  { name: 'D (Rê)', root: 62 },
  { name: 'A (La)', root: 69 },
  { name: 'E (Mi)', root: 64 },
  { name: 'B (Si)', root: 71 },
  { name: 'F♯ (Fa♯)', root: 66 },
  { name: 'D♭ (Rê♭)', root: 61 },
  { name: 'A♭ (La♭)', root: 68 },
  { name: 'E♭ (Mi♭)', root: 63 },
  { name: 'B♭ (Si♭)', root: 70 },
  { name: 'F (Fa)', root: 65 },
];

export const SCALE_TYPES = [
  { id: 'major', name: 'Gam Trưởng (Major)', steps: [0, 2, 4, 5, 7, 9, 11, 12], tip: 'Luồn ngón cái (1) qua ngón 3 khi đi lên; vắt ngón 3 qua ngón 1 khi đi xuống.' },
  { id: 'minor', name: 'Gam Thứ tự nhiên (Natural Minor)', steps: [0, 2, 3, 5, 7, 8, 10, 12], tip: 'Âm sắc trầm lắng, song song với gam trưởng cách 3 bán cung.' },
  { id: 'harmonic', name: 'Gam Thứ hòa âm (Harmonic Minor)', steps: [0, 2, 3, 5, 7, 8, 11, 12], tip: 'Tăng bậc 7 lên nửa cung tạo lực hút mạnh về nốt chủ âm.' },
  { id: 'pentatonic', name: 'Ngũ cung (Major Pentatonic)', steps: [0, 2, 4, 7, 9, 12], tip: '5 nốt không có bán cung — cực dễ dùng để ngẫu hứng và đánh nhạc Á Đông.' },
  { id: 'arpeggio', name: 'Hợp âm rải (Arpeggio 2 quãng 8)', steps: [0, 4, 7, 12, 16, 19, 24], tip: 'Thả lỏng cổ tay xoay nhẹ theo hướng rải, giữ đều tiếng giữa các ngón 1–2–3–5.' },
];

export const MOTIONS = [
  { id: 'right', name: 'Tay phải (1 tay)' },
  { id: 'parallel', name: 'Song song 2 tay (cách 1 quãng 8)' },
  { id: 'contrary', name: 'Ngược chiều 2 tay (từ cùng nốt gốc)' },
];

export const isScaleLab = (id) => id === 220;

export function generateScaleExercise(keyIdx = 0, typeId = 'major', motionId = 'right') {
  const key = KEYS_12[Math.max(0, Math.min(KEYS_12.length - 1, Number(keyIdx) || 0))];
  const type = SCALE_TYPES.find((t) => t.id === typeId) || SCALE_TYPES[0];
  const motion = MOTIONS.find((m) => m.id === motionId) || MOTIONS[0];

  const up = type.steps.map((s) => key.root + s);
  const rhSeq = [...up, ...up.slice(0, -1).reverse()];
  const lhParallel = rhSeq.map((n) => n - 12);

  // Contrary motion: RH goes up/down, LH mirrors down/up from root-12
  const lhDown = type.steps.map((s) => key.root - 12 - s);
  const lhContrary = [...lhDown, ...lhDown.slice(0, -1).reverse()];

  const bpm = 80;
  const beatMs = 60000 / bpm;
  const out = [];
  out.clicks = [];

  rhSeq.forEach((rn, i) => {
    const notes =
      motion.id === 'right'
        ? [rn]
        : motion.id === 'parallel'
        ? [lhParallel[i], rn]
        : [lhContrary[i], rn];
    const sorted = [...new Set(notes)].sort((a, b) => a - b);
    const q = i === rhSeq.length - 1 ? 2 : 1;
    const ms = i * beatMs;
    const g = sorted;
    g.bar = 1 + Math.floor(i / 4);
    g.ms = ms;
    g.sig = '4/4';
    g.beat = beatMs;
    g.details = {};
    for (const n of sorted) {
      g.details[n] = { duration: q * beatMs * 0.9, quarters: q, velocity: i % 4 === 0 ? 102 : 90 };
    }
    out.push(g);
  });

  const totalBeats = rhSeq.length + 1;
  for (let b = 0; b < totalBeats; b++) {
    out.clicks.push({ ms: b * beatMs, accent: b % 4 === 0 });
  }

  return {
    id: 220,
    title: `${type.name} · Giọng ${key.name}`,
    desc: `${motion.name} — ${type.tip}`,
    bpm,
    sig: '4/4',
    groups: out,
  };
}
