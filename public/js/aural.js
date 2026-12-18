// International Standard Aural Tests (ABRSM/RCM) & Grade Progress Calculator

const SCALE_C = [60, 62, 64, 65, 67, 69, 71];

export function generateAuralQuestion(mode, noteNameFn = (n) => String(n)) {
  if (mode === 'chord') {
    const roots = [60, 62, 64, 65, 67, 69];
    const root = roots[Math.floor(Math.random() * roots.length)];
    const isMajor = Math.random() < 0.5;
    const notes = isMajor ? [root, root + 4, root + 7] : [root, root + 3, root + 7];
    return {
      mode,
      answerId: isMajor ? 'major' : 'minor',
      answerLabel: isMajor ? 'Hợp âm Trưởng (Major)' : 'Hợp âm Thứ (Minor)',
      notes,
      playStyle: 'chord',
      choices: [
        { id: 'major', label: 'Trưởng (Major · sáng)' },
        { id: 'minor', label: 'Thứ (Minor · buồn)' },
      ],
    };
  }

  if (mode === 'interval') {
    const intervals = [
      { id: '2', semitones: 2, label: 'Quãng 2 (2 bậc)' },
      { id: '3', semitones: 4, label: 'Quãng 3 (3 bậc)' },
      { id: '5', semitones: 7, label: 'Quãng 5 (5 bậc)' },
      { id: '8', semitones: 12, label: 'Quãng 8 (1 bát độ)' },
    ];
    const pick = intervals[Math.floor(Math.random() * intervals.length)];
    const root = [60, 62, 64, 65, 67][Math.floor(Math.random() * 5)];
    return {
      mode,
      answerId: pick.id,
      answerLabel: pick.label,
      notes: [root, root + pick.semitones],
      playStyle: 'arpeggio',
      choices: intervals.map(({ id, label }) => ({ id, label })),
    };
  }

  if (mode === 'meter') {
    const meters = [
      { id: '2/4', label: 'Nhịp 2/4 (Mạnh–Nhẹ)', accents: [91, 84, 91, 84] },
      { id: '3/4', label: 'Nhịp 3/4 (Waltz · 1–2–3)', accents: [91, 84, 84, 91, 84, 84] },
      { id: '4/4', label: 'Nhịp 4/4 (1–2–3–4)', accents: [91, 84, 88, 84, 91, 84, 88, 84] },
    ];
    const pick = meters[Math.floor(Math.random() * meters.length)];
    return {
      mode,
      answerId: pick.id,
      answerLabel: pick.label,
      accents: pick.accents,
      playStyle: 'meter',
      choices: meters.map(({ id, label }) => ({ id, label })),
    };
  }

  // Default: single note
  const n = SCALE_C[Math.floor(Math.random() * SCALE_C.length)];
  return {
    mode: 'note',
    answerId: String(n),
    answerLabel: noteNameFn(n),
    notes: [n],
    playStyle: 'single',
    choices: SCALE_C.map((midi) => ({ id: String(midi), label: noteNameFn(midi) })),
  };
}

export function computeGradeProgress(data) {
  const doneDays = (data.done || []).length;
  const bestKeys = Object.keys(data.best || {});
  const earCorrect = data.ear || 0;

  const passedIds = new Set(bestKeys.map((k) => Number(k.split('/')[0])));
  const countIn = (ids) => ids.filter((id) => passedIds.has(id)).length;

  const pct = (val, max) => Math.min(100, Math.round((100 * Math.min(val, max)) / max));

  // Prep Grade: Days 1-14 + Gam C + 5 Aural
  const prepScore = Math.round(
    (pct(doneDays, 14) + pct(countIn([201]), 1) + pct(earCorrect, 5)) / 3
  );

  // Grade 1: Days 1-30 + 2 Library Songs + 3 Scales/Technique + Sight-Reading + 15 Aural
  const g1Score = Math.round(
    (pct(doneDays, 30) +
      pct(countIn([100, 101, 102, 105, 106]), 2) +
      pct(countIn([201, 202, 203, 204]), 3) +
      pct(countIn([200]), 1) +
      pct(earCorrect, 15)) /
      5
  );

  // Grade 2: 4 Library Songs + 3 Accompaniment/Hanon + Sight-Reading + 30 Aural
  const g2Score = Math.round(
    (pct(countIn([103, 104, 107, 100, 105]), 3) +
      pct(countIn([205, 206, 207, 208, 209, 210]), 3) +
      pct(countIn([200]), 1) +
      pct(earCorrect, 30)) /
      4
  );

  return [
    { name: 'Initial / Prep', desc: '14 ngày đầu · Gam C · 5 câu Luyện tai', pct: prepScore },
    { name: 'Grade 1', desc: '30 ngày · 2 bài hát · 3 Gam · Thị tấu · 15 Luyện tai', pct: g1Score },
    { name: 'Grade 2', desc: '3 bài trung cấp · 3 Đệm/Hanon · Thị tấu · 30 Luyện tai', pct: g2Score },
  ];
}
