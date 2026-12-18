// Library of 8 well-known 2-hand songs with accurate durations, chords, and time signatures
// IDs: 100..107

function buildSong({ id, title, composer, level, bpm, sig = '4/4', desc, events }) {
  // events: Array of [notesArray, durationInQuarters]
  // notesArray: MIDI numbers (e.g. [48, 52, 55, 64])
  const [num, den] = sig.split('/').map(Number);
  const beatMs = 60000 / bpm;
  const out = [];
  out.clicks = [];
  let beat = 0;

  for (const [notes, q] of events) {
    const sorted = [...notes].sort((a, b) => a - b);
    const ms = beat * beatMs;
    const g = sorted;
    g.bar = 1 + Math.floor(beat / num);
    g.ms = ms;
    g.sig = sig;
    g.beat = beatMs;
    g.details = {};
    const accent = beat % num === 0;
    for (const n of sorted) {
      g.details[n] = {
        duration: q * beatMs * 0.92,
        quarters: q,
        velocity: n < 60 ? 78 : accent ? 105 : 92,
      };
    }
    out.push(g);
    beat += q;
  }

  const totalBeats = Math.ceil(beat);
  for (let b = 0; b < totalBeats; b++) {
    out.clicks.push({ ms: b * beatMs, accent: b % num === 0 });
  }

  return { id, title, composer, level, bpm, sig, desc, groups: out };
}

export const SONG_LIBRARY = [
  buildSong({
    id: 100,
    title: 'Ode to Joy',
    composer: 'Beethoven',
    level: 'Cơ bản',
    bpm: 92,
    sig: '4/4',
    desc: 'Giai điệu quen thuộc ở giọng Đô trưởng, tay trái đệm hợp âm C và G.',
    events: [
      [[48, 55, 64], 1], [[64], 1], [[65], 1], [[67], 1],
      [[48, 55, 67], 1], [[65], 1], [[64], 1], [[62], 1],
      [[48, 52, 60], 1], [[60], 1], [[62], 1], [[64], 1],
      [[43, 55, 64], 1.5], [[62], 0.5], [[43, 50, 62], 2],
      [[48, 55, 64], 1], [[64], 1], [[65], 1], [[67], 1],
      [[48, 55, 67], 1], [[65], 1], [[64], 1], [[62], 1],
      [[48, 52, 60], 1], [[60], 1], [[62], 1], [[64], 1],
      [[43, 55, 62], 1.5], [[60], 0.5], [[48, 52, 60], 2],
    ],
  }),

  buildSong({
    id: 101,
    title: 'Twinkle Twinkle Little Star',
    composer: 'Dân ca Pháp',
    level: 'Cơ bản',
    bpm: 88,
    sig: '4/4',
    desc: 'Luyện nhảy quãng 5 (Đô – Sol) và ghép hợp âm C – F – G.',
    events: [
      [[48, 55, 60], 1], [[60], 1], [[67], 1], [[67], 1],
      [[41, 48, 69], 1], [[69], 1], [[48, 52, 67], 2],
      [[41, 48, 65], 1], [[65], 1], [[48, 52, 64], 1], [[64], 1],
      [[43, 50, 62], 1], [[62], 1], [[48, 52, 60], 2],
      [[48, 55, 67], 1], [[67], 1], [[41, 48, 65], 1], [[65], 1],
      [[48, 52, 64], 1], [[64], 1], [[43, 50, 62], 2],
      [[48, 55, 67], 1], [[67], 1], [[41, 48, 65], 1], [[65], 1],
      [[48, 52, 64], 1], [[64], 1], [[43, 50, 62], 2],
    ],
  }),

  buildSong({
    id: 102,
    title: 'Happy Birthday',
    composer: 'Truyền thống',
    level: 'Cơ bản',
    bpm: 96,
    sig: '3/4',
    desc: 'Nhịp 3/4 vui tươi, luyện tiết tấu móc đơn và quãng 8.',
    events: [
      [[60], 0.5], [[60], 0.5],
      [[48, 52, 62], 1], [[60], 1], [[65], 1],
      [[43, 50, 64], 2], [[60], 0.5], [[60], 0.5],
      [[43, 50, 62], 1], [[60], 1], [[67], 1],
      [[48, 52, 65], 2], [[60], 0.5], [[60], 0.5],
      [[48, 55, 72], 1], [[69], 1], [[41, 48, 65], 1],
      [[64], 1], [[43, 50, 62], 2],
      [[70], 0.5], [[70], 0.5],
      [[41, 48, 69], 1], [[65], 1], [[43, 50, 67], 1],
      [[48, 52, 65], 2],
    ],
  }),

  buildSong({
    id: 103,
    title: 'Canon in C (Rút gọn)',
    composer: 'Pachelbel',
    level: 'Trung cấp',
    bpm: 76,
    sig: '4/4',
    desc: 'Vòng hòa âm kinh điển C – G – Am – Em – F – C – F – G.',
    events: [
      [[48, 55, 64], 2], [[43, 50, 62], 2],
      [[45, 52, 60], 2], [[40, 47, 59], 2],
      [[41, 48, 57], 2], [[48, 55, 55], 2],
      [[41, 48, 57], 2], [[43, 50, 59], 2],
      [[48, 55, 72], 1], [[71], 1], [[43, 50, 69], 1], [[67], 1],
      [[45, 52, 65], 1], [[64], 1], [[40, 47, 62], 1], [[64], 1],
      [[41, 48, 65], 1], [[69], 1], [[48, 55, 67], 1], [[64], 1],
      [[41, 48, 65], 1], [[62], 1], [[43, 50, 67], 2],
    ],
  }),

  buildSong({
    id: 104,
    title: 'Für Elise (Mở đầu)',
    composer: 'Beethoven',
    level: 'Trung cấp',
    bpm: 84,
    sig: '3/4',
    desc: 'Đoạn mở đầu nổi tiếng, luyện phím đen (Rê♯, Sol♯) và chuyển tay.',
    events: [
      [[76], 0.5], [[75], 0.5],
      [[76], 0.5], [[75], 0.5], [[76], 0.5], [[71], 0.5], [[74], 0.5], [[72], 0.5],
      [[45, 52, 69], 1.5], [[60], 0.5], [[64], 0.5], [[69], 0.5],
      [[40, 47, 71], 1.5], [[64], 0.5], [[68], 0.5], [[71], 0.5],
      [[45, 52, 72], 1.5], [[64], 0.5], [[76], 0.5], [[75], 0.5],
      [[76], 0.5], [[75], 0.5], [[76], 0.5], [[71], 0.5], [[74], 0.5], [[72], 0.5],
      [[45, 52, 69], 1.5], [[60], 0.5], [[64], 0.5], [[69], 0.5],
      [[40, 47, 71], 1.5], [[64], 0.5], [[72], 0.5], [[71], 0.5],
      [[45, 52, 69], 2],
    ],
  }),

  buildSong({
    id: 105,
    title: 'Trống Cơm',
    composer: 'Dân ca Bắc Bộ',
    level: 'Cơ bản',
    bpm: 96,
    sig: '4/4',
    desc: 'Âm hưởng ngũ cung Việt Nam (Đô – Rê – Mi – Sol – La) vui nhộn.',
    events: [
      [[48, 55, 67], 1], [[67], 0.5], [[69], 0.5], [[67], 1], [[64], 1],
      [[48, 55, 62], 1], [[64], 1], [[67], 2],
      [[45, 52, 69], 1], [[67], 0.5], [[64], 0.5], [[62], 1], [[60], 1],
      [[43, 50, 62], 1], [[64], 1], [[48, 55, 60], 2],
      [[48, 55, 64], 1], [[64], 0.5], [[67], 0.5], [[69], 1], [[67], 1],
      [[45, 52, 64], 1], [[62], 1], [[48, 55, 60], 2],
    ],
  }),

  buildSong({
    id: 106,
    title: 'Bèo Dạt Mây Trôi',
    composer: 'Dân ca Quan họ',
    level: 'Cơ bản',
    bpm: 72,
    sig: '4/4',
    desc: 'Giai điệu êm dịu, luyện giữ phách chậm và sắc thái mềm mại.',
    events: [
      [[48, 55, 64], 1.5], [[67], 0.5], [[69], 1], [[67], 1],
      [[45, 52, 64], 1], [[62], 1], [[48, 55, 60], 2],
      [[41, 48, 62], 1.5], [[64], 0.5], [[67], 1], [[64], 1],
      [[43, 50, 62], 2], [[60], 2],
      [[45, 52, 69], 1.5], [[67], 0.5], [[64], 1], [[62], 1],
      [[48, 55, 64], 1], [[62], 1], [[48, 52, 60], 2],
    ],
  }),

  buildSong({
    id: 107,
    title: 'Minuet in G (Rút gọn)',
    composer: 'Petzold / Bach',
    level: 'Trung cấp',
    bpm: 96,
    sig: '3/4',
    desc: 'Nhịp 3/4 cổ điển thanh lịch ở giọng Sol trưởng (có Fa♯).',
    events: [
      [[43, 55, 74], 1], [[67], 0.5], [[69], 0.5], [[71], 0.5], [[72], 0.5],
      [[43, 55, 74], 1], [[67], 1], [[67], 1],
      [[48, 55, 76], 1], [[72], 0.5], [[74], 0.5], [[76], 0.5], [[78], 0.5],
      [[43, 55, 79], 1], [[67], 1], [[67], 1],
      [[48, 52, 72], 1], [[74], 0.5], [[72], 0.5], [[71], 0.5], [[69], 0.5],
      [[43, 47, 71], 1], [[72], 0.5], [[71], 0.5], [[69], 0.5], [[67], 0.5],
      [[45, 50, 66], 1], [[67], 0.5], [[69], 0.5], [[71], 0.5], [[67], 0.5],
      [[43, 50, 69], 3],
    ],
  }),
];

export const isLibrarySong = (id) => id >= 100 && id < 100 + SONG_LIBRARY.length;
export const getLibrarySong = (id) => SONG_LIBRARY.find((s) => s.id === id);
