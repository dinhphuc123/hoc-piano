export const PITCHES = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76];

export const PATTERNS =
  '01210 01210 21012 0101210 0123210 012343210 02420 0123420 34543 45654 56765 01234567 76543210 0404141 024675420 234565432 012123234 0011223344 012343210 04152637 024642013531 67876 78987 456765432 0121324354 432321210 02457542 03142536 012345676543210 0246753146420 01234567765432100246420 01242010 43212320 02454210 00123210 22345420 456754320 02464213531 765424567 012453246420 024675428765420'.split(
    ' '
  );

export const PIECES = [
  'Nắng sớm',
  'Giọt sương',
  'Mây trắng',
  'Con đường nhỏ',
  'Vườn cây',
  'Mưa tháng năm',
  'Chuyến tàu',
  'Ánh trăng',
  'Bên dòng sông',
  'Ngày mới',
];

export const TITLES =
  'Ba nốt Đô Rê Mi|Đi lên đến Sol|Giữ đều bốn phách|Nhận biết hợp âm C|Đệm C bằng nốt gốc|Làm quen Sol trưởng|Đổi C sang G|Câu nhạc đầu tiên|La thứ và Đô trưởng|Đệm bằng nốt La|Thêm Fa trưởng|Đổi Am sang F|Câu nhạc thứ hai|Bốn ô đầu|Ba nốt của C|Ba nốt của G|Ba nốt của Am|Ba nốt của F|Đổi C và G đảo|Đổi Am và F đảo|Vòng C G Am F|Ghép hai ô đầu|Ghép ô 3 và 4|Nửa đầu tác phẩm|Câu đáp C và G|Kết F về C|Nửa sau tác phẩm|Nối hai đoạn|Giữ nhịp liên tục|Biểu diễn Bên hiên nhà'.split(
    '|'
  );

export const STAGES = [
  '01 · Làm quen',
  '02 · Đệm nốt gốc',
  '03 · Hợp âm ba',
  '04 · Ghép từng câu',
  '05 · Biểu diễn',
];

export const BARS6 = ['C0242', 'G4141', 'Am5202', 'F3523', 'C4202', 'G4164', 'F5321', 'C0200'];

export const PLANS = [
  'C0121', 'C0124', 'C2220', 'C0240', 'C0242', 'G4141', 'C0242 G4141',
  '01', 'Am5202', 'Am5252', 'F3531', '23', '23', '0123',
  'C0242', 'G4141', 'Am5202', 'F3523', '01', '23', '0123',
  '01', '23', '0123', '45', '67', '4567', '01234567', '01234567', '01234567',
];

export const CHORDS = {
  C: [36, 40, 43],
  G: [38, 43, 47],
  Am: [36, 40, 45],
  F: [36, 41, 45],
};

export const ROOTS = { C: 36, G: 43, Am: 45, F: 41 };

export const THEORY = {
  C: 'Đô trưởng · Đô Mi Sol',
  G: 'Sol trưởng · Sol Si Rê',
  Am: 'La thứ · La Đô Mi',
  F: 'Fa trưởng · Fa La Đô',
};

export const PHASES = ['Giai điệu', 'Tập đệm', 'Ghép hai tay', 'Theo nhịp'];

export const isCourse = (id) => id >= 1 && id <= 30;

export function getCourseLesson(id) {
  const p = PLANS[id - 1];
  const rows = /^\d+$/.test(p) ? [...p].map((n) => BARS6[n]) : p.split(' ');
  return rows.map((row) => {
    const c = row.slice(0, -4);
    const mel = [...row.slice(-4)].map((x) => PITCHES[x]);
    return { c, mel, bass: id < 15 ? [ROOTS[c]] : CHORDS[c] };
  });
}

export function getCourseTask(id, step) {
  return getCourseLesson(id).flatMap(({ mel, bass }) =>
    step === 0
      ? mel.map((n) => [n])
      : step === 1
      ? [bass, bass, bass, bass]
      : mel.map((n, i) => (i ? [n] : [...bass, n]))
  );
}

export function getOriginalGroups(id) {
  if (id === 41) {
    return [
      [60, 64, 67],
      [65, 69, 72],
      [67, 71, 74],
      [60, 64, 67],
    ];
  }
  return [...PATTERNS[id]].map((x) => [PITCHES[+x]]);
}

export const WALTZ_SONG = (() => {
  const notes = [
    [60, 1], [62, 0.5], [64, 0.5], [67, 1], [69, 1], [67, 2],
    [65, 1], [64, 0.5], [62, 0.5], [64, 1], [62, 1], [60, 2],
  ];
  const out = [];
  out.clicks = [];
  let t = 0;
  let beat = 0;
  for (const [n, q] of notes) {
    const b = beat < 6 ? 750 : 600;
    if (beat % 1 === 0) {
      for (let j = 0; j < q; j++) {
        out.clicks.push({ ms: t + j * b, accent: (beat + j) % 3 === 0 });
      }
    }
    const g = [n];
    g.bar = 1 + Math.floor(beat / 3);
    g.ms = t;
    g.sig = '3/4';
    g.beat = b;
    g.details = { [n]: { duration: q * b, quarters: q, velocity: beat % 3 === 0 ? 110 : 86 } };
    out.push(g);
    beat += q;
    t += q * b;
  }
  return out;
})();
