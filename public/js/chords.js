// Interactive 12-Key Chord Dictionary with Inversions

export const ROOTS_12 = [
  { name: 'C (Đô)', midi: 60 },
  { name: 'C♯ / D♭', midi: 61 },
  { name: 'D (Rê)', midi: 62 },
  { name: 'E♭ (Mi♭)', midi: 63 },
  { name: 'E (Mi)', midi: 64 },
  { name: 'F (Fa)', midi: 65 },
  { name: 'F♯ / G♭', midi: 66 },
  { name: 'G (Sol)', midi: 67 },
  { name: 'A♭ (La♭)', midi: 68 },
  { name: 'A (La)', midi: 69 },
  { name: 'B♭ (Si♭)', midi: 70 },
  { name: 'B (Si)', midi: 71 },
];

export const CHORD_QUALITIES = [
  { id: 'maj', suffix: '', name: 'Trưởng (Major)', intervals: [0, 4, 7], formula: '1 – 3 – 5' },
  { id: 'min', suffix: 'm', name: 'Thứ (Minor)', intervals: [0, 3, 7], formula: '1 – ♭3 – 5' },
  { id: '7', suffix: '7', name: 'Bảy át (Dominant 7)', intervals: [0, 4, 7, 10], formula: '1 – 3 – 5 – ♭7' },
  { id: 'maj7', suffix: 'maj7', name: 'Trưởng 7 (Major 7)', intervals: [0, 4, 7, 11], formula: '1 – 3 – 5 – 7' },
  { id: 'm7', suffix: 'm7', name: 'Thứ 7 (Minor 7)', intervals: [0, 3, 7, 10], formula: '1 – ♭3 – 5 – ♭7' },
  { id: 'sus2', suffix: 'sus2', name: 'Treo 2 (Sus2)', intervals: [0, 2, 7], formula: '1 – 2 – 5' },
  { id: 'sus4', suffix: 'sus4', name: 'Treo 4 (Sus4)', intervals: [0, 5, 7], formula: '1 – 4 – 5' },
  { id: 'dim', suffix: 'dim', name: 'Giảm (Diminished)', intervals: [0, 3, 6], formula: '1 – ♭3 – ♭5' },
  { id: 'aug', suffix: 'aug', name: 'Tăng (Augmented)', intervals: [0, 4, 8], formula: '1 – 3 – ♯5' },
  { id: 'add9', suffix: 'add9', name: 'Thêm 9 (Add9)', intervals: [0, 4, 7, 14], formula: '1 – 3 – 5 – 9' },
];

export function buildChordVoicing(rootIdx = 0, qualityId = 'maj', inversion = 0) {
  const root = ROOTS_12[Math.max(0, Math.min(11, Number(rootIdx) || 0))];
  const q = CHORD_QUALITIES.find((x) => x.id === qualityId) || CHORD_QUALITIES[0];
  let notes = q.intervals.map((i) => root.midi + i);
  const inv = Math.max(0, Math.min(notes.length - 1, Number(inversion) || 0));
  for (let k = 0; k < inv; k++) {
    notes.push(notes.shift() + 12);
  }
  const symbol = root.name.split(' ')[0] + q.suffix;
  return {
    symbol,
    title: `${symbol} · ${q.name}`,
    formula: q.formula,
    inversion: inv,
    notes,
  };
}
