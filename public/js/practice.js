// Sight-Reading (Thị tấu) Generator + 6 Finger Technique Exercises (Scales, Arpeggios, Hanon #1)
// IDs: 200 = Sight-Reading, 201..206 = Technique Exercises

function buildTimedExercise({ id, title, category, level, bpm, sig = '4/4', desc, events }) {
  const [num] = sig.split('/').map(Number);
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
        duration: q * beatMs * 0.9,
        quarters: q,
        velocity: n < 60 ? 80 : accent ? 102 : 90,
      };
    }
    out.push(g);
    beat += q;
  }

  const totalBeats = Math.ceil(beat);
  for (let b = 0; b < totalBeats; b++) {
    out.clicks.push({ ms: b * beatMs, accent: b % num === 0 });
  }
  return { id, title, category, level, bpm, sig, desc, groups: out };
}

// Sight-Reading Generator (3 levels)
export function generateSightReading(level = 1) {
  const lvl = Math.max(1, Math.min(3, Number(level) || 1));
  const events = [];

  if (lvl === 1) {
    // Cơ bản: 4 ô nhịp, 5 nốt C4-G4, toàn nốt đen
    const pool = [60, 62, 64, 65, 67];
    let idx = 0;
    for (let i = 0; i < 16; i++) {
      if (i === 0 || i === 15) idx = 0;
      else {
        const delta = [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)];
        idx = Math.max(0, Math.min(pool.length - 1, idx + delta));
      }
      events.push([[pool[idx]], 1]);
    }
    return buildTimedExercise({
      id: 200,
      title: 'Thị tấu · Cấp 1 (Cơ bản)',
      category: 'Thị tấu',
      level: 'Cơ bản',
      bpm: 72,
      desc: 'Đọc trực tiếp 5 nốt Đô–Sol (C4–G4) trên khuông nhạc. Bấm "Sinh câu mới" để đổi bài.',
      events,
    });
  }

  if (lvl === 2) {
    // Trung cấp: 1 quãng tám C4-C5, kết hợp nốt đen, trắng, móc đơn
    const pool = [60, 62, 64, 65, 67, 69, 71, 72];
    let idx = 0;
    let beatsLeft = 16;
    while (beatsLeft > 0) {
      const choices = beatsLeft >= 2 ? [0.5, 1, 1, 2] : beatsLeft >= 1 ? [0.5, 1] : [0.5];
      let q = choices[Math.floor(Math.random() * choices.length)];
      if (q === 0.5 && beatsLeft >= 1) {
        // Pair two eighth notes
        for (let k = 0; k < 2; k++) {
          idx = Math.max(0, Math.min(pool.length - 1, idx + [-1, 1][Math.floor(Math.random() * 2)]));
          events.push([[pool[idx]], 0.5]);
        }
        beatsLeft -= 1;
      } else {
        if (beatsLeft <= 2) {
          q = beatsLeft;
          idx = 0;
        } else {
          idx = Math.max(0, Math.min(pool.length - 1, idx + [-2, -1, 1, 2][Math.floor(Math.random() * 4)]));
        }
        events.push([[pool[idx]], q]);
        beatsLeft -= q;
      }
    }
    return buildTimedExercise({
      id: 200,
      title: 'Thị tấu · Cấp 2 (Trung cấp)',
      category: 'Thị tấu',
      level: 'Trung cấp',
      bpm: 76,
      desc: 'Quãng 8 Đô4–Đô5 kết hợp nốt đen, trắng và móc đơn. Đọc khuông nhạc không cần nhớ trước.',
      events,
    });
  }

  // Nâng cao: 2 tay (C4-C5 + bass C3-G3), có dấu hóa (F#, Bb)
  const rightPool = [60, 62, 64, 66, 67, 69, 70, 72];
  const bassPool = [48, 50, 52, 53, 55];
  let idx = 0;
  for (let bar = 0; bar < 4; bar++) {
    const bass = bar === 3 ? 48 : bassPool[Math.floor(Math.random() * bassPool.length)];
    for (let b = 0; b < 4; b++) {
      if (bar === 3 && b === 3) idx = 0;
      else idx = Math.max(0, Math.min(rightPool.length - 1, idx + [-2, -1, 1, 2][Math.floor(Math.random() * 4)]));
      const notes = b === 0 ? [bass, rightPool[idx]] : [rightPool[idx]];
      events.push([notes, 1]);
    }
  }
  return buildTimedExercise({
    id: 200,
    title: 'Thị tấu · Cấp 3 (Nâng cao)',
    category: 'Thị tấu',
    level: 'Nâng cao',
    bpm: 72,
    desc: 'Hai tay kết hợp dấu hóa (Fa♯, Si♭). Luyện đọc song song khóa Sol và khóa Fa.',
    events,
  });
}

// 6 Finger Technique Exercises
export const TECHNIQUE_EXERCISES = [
  buildTimedExercise({
    id: 201,
    title: 'Gam Đô trưởng (C Major)',
    category: 'Kỹ thuật ngón',
    level: 'Cơ bản',
    bpm: 80,
    desc: 'Luyện luồn ngón cái (1-2-3-1-2-3-4-5) đi lên và đi xuống đều tiếng.',
    events: [60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62, 60].map((n, i, a) => [[n], i === a.length - 1 ? 2 : 1]),
  }),
  buildTimedExercise({
    id: 202,
    title: 'Gam Sol trưởng (G Major)',
    category: 'Kỹ thuật ngón',
    level: 'Cơ bản',
    bpm: 80,
    desc: 'Làm quen dấu hóa đầu tiên: Fa♯ (F♯). Giữ cổ tay mềm khi lên phím đen.',
    events: [67, 69, 71, 72, 74, 76, 78, 79, 78, 76, 74, 72, 71, 69, 67].map((n, i, a) => [[n], i === a.length - 1 ? 2 : 1]),
  }),
  buildTimedExercise({
    id: 203,
    title: 'Gam Fa trưởng (F Major)',
    category: 'Kỹ thuật ngón',
    level: 'Cơ bản',
    bpm: 80,
    desc: 'Làm quen Si♭ (A♯/B♭). Tay phải dùng thế ngón 1-2-3-4-1-2-3-4.',
    events: [65, 67, 69, 70, 72, 74, 76, 77, 76, 74, 72, 70, 69, 67, 65].map((n, i, a) => [[n], i === a.length - 1 ? 2 : 1]),
  }),
  buildTimedExercise({
    id: 204,
    title: 'Gam La thứ (A Minor)',
    category: 'Kỹ thuật ngón',
    level: 'Cơ bản',
    bpm: 80,
    desc: 'Gam La thứ tự nhiên (toàn phím trắng), song song với Đô trưởng.',
    events: [57, 59, 60, 62, 64, 65, 67, 69, 67, 65, 64, 62, 60, 59, 57].map((n, i, a) => [[n], i === a.length - 1 ? 2 : 1]),
  }),
  buildTimedExercise({
    id: 205,
    title: 'Hợp âm rải (Arpeggio C–G–Am–F)',
    category: 'Kỹ thuật ngón',
    level: 'Trung cấp',
    bpm: 84,
    desc: 'Rải hợp âm 2 tay vòng C – G – Am – F, nền tảng cho đệm hát Ballad.',
    events: [
      [[48, 60], 1], [[64], 1], [[67], 1], [[72], 1],
      [[43, 59], 1], [[62], 1], [[67], 1], [[71], 1],
      [[45, 60], 1], [[64], 1], [[69], 1], [[72], 1],
      [[41, 60], 1], [[65], 1], [[69], 1], [[72], 1],
      [[48, 60, 64, 67], 4],
    ],
  }),
  buildTimedExercise({
    id: 206,
    title: 'Hanon #1 (Luyện độc lập ngón)',
    category: 'Kỹ thuật ngón',
    level: 'Trung cấp',
    bpm: 88,
    desc: 'Bài tập kinh điển giúp 5 ngón tay đều lực và linh hoạt.',
    events: [
      [60, 64, 65, 67, 69, 67, 65, 64],
      [62, 65, 67, 69, 71, 69, 67, 65],
      [64, 67, 69, 71, 72, 71, 69, 67],
      [65, 69, 71, 72, 74, 72, 71, 69],
    ]
      .flat()
      .map((n) => [[n], 0.5])
      .concat([[[60], 2]]),
  }),
  buildTimedExercise({
    id: 207,
    title: 'Đệm Ballad cơ bản (4/4)',
    category: 'Đệm hát thực chiến',
    level: 'Cơ bản',
    bpm: 76,
    sig: '4/4',
    desc: 'Mẫu đệm Ballad 1–5–8 tay trái kết hợp giai điệu đơn giản vòng C – G – Am – F.',
    events: [
      [[48, 64], 1], [[55], 1], [[60, 67], 1], [[55], 1],
      [[43, 62], 1], [[50], 1], [[55, 67], 1], [[50], 1],
      [[45, 60], 1], [[52], 1], [[57, 64], 1], [[52], 1],
      [[41, 65], 1], [[48], 1], [[53, 64], 1], [[48], 1],
    ],
  }),
  buildTimedExercise({
    id: 208,
    title: 'Đệm Waltz (3/4 · Bùm–Chát–Chát)',
    category: 'Đệm hát thực chiến',
    level: 'Cơ bản',
    bpm: 96,
    sig: '3/4',
    desc: 'Nhịp 3/4 êm dịu: phách 1 đánh nốt trầm (Bùm), phách 2–3 đánh hợp âm (Chát–Chát).',
    events: [
      [[48, 64], 1], [[52, 55], 1], [[52, 55, 67], 1],
      [[43, 62], 1], [[47, 50], 1], [[47, 50, 67], 1],
      [[45, 60], 1], [[48, 52], 1], [[48, 52, 64], 1],
      [[41, 65], 1], [[45, 48], 1], [[45, 48, 60], 1],
    ],
  }),
  buildTimedExercise({
    id: 209,
    title: 'Đệm Slow Rock (6/8 · kiểu Perfect)',
    category: 'Đệm hát thực chiến',
    level: 'Trung cấp',
    bpm: 92,
    sig: '6/8',
    desc: 'Nhịp 6/8 (2 nhóm 3 phách) mượt mà áp dụng cho Perfect và nhiều bản Ballad trữ tình.',
    events: [
      [[48, 64], 0.5], [[55], 0.5], [[60], 0.5], [[52, 67], 0.5], [[55], 0.5], [[60], 0.5],
      [[45, 60], 0.5], [[52], 0.5], [[57], 0.5], [[48, 64], 0.5], [[52], 0.5], [[57], 0.5],
      [[41, 65], 0.5], [[48], 0.5], [[53], 0.5], [[45, 64], 0.5], [[48], 0.5], [[53], 0.5],
      [[43, 62], 0.5], [[50], 0.5], [[55], 0.5], [[47, 62], 0.5], [[50], 0.5], [[55], 0.5],
    ],
  }),
  buildTimedExercise({
    id: 210,
    title: 'Đệm Hợp âm màu (Cmaj7–G6–Am7–Fmaj7)',
    category: 'Đệm hát thực chiến',
    level: 'Trung cấp',
    bpm: 74,
    sig: '4/4',
    desc: 'Nâng cấp từ hợp âm 3 nốt lên hợp âm màu (thêm bậc 7/6) cho tiếng đệm sang và giàu cảm xúc hơn.',
    events: [
      [[48, 55, 64, 71], 2], [[67], 1], [[64], 1],
      [[43, 50, 64, 67], 2], [[62], 1], [[64], 1],
      [[45, 52, 60, 67], 2], [[64], 1], [[60], 1],
      [[41, 48, 64, 69], 2], [[67], 1], [[64], 1],
    ],
  }),
  buildTimedExercise({
    id: 211,
    title: 'Điệu Slow (4/4 · Chậm rãi, sâu lắng)',
    category: 'Đệm hát thực chiến',
    level: 'Cơ bản',
    bpm: 64,
    sig: '4/4',
    desc: 'Âm hình đệm Slow: tay trái giữ trầm chắc ở phách 1 & 3, tay phải rải nhẹ hợp âm ở phách 2 & 4.',
    events: [
      [[48, 60], 1], [[64, 67], 1], [[55, 60], 1], [[64, 67], 1],
      [[45, 60], 1], [[64, 69], 1], [[52, 60], 1], [[64, 69], 1],
      [[41, 60], 1], [[65, 69], 1], [[48, 60], 1], [[65, 69], 1],
      [[43, 59], 1], [[62, 67], 1], [[50, 59], 1], [[62, 67], 1],
    ],
  }),
  buildTimedExercise({
    id: 212,
    title: 'Điệu Swing cơ bản (4/4 · Jazz lơi)',
    category: 'Đệm hát thực chiến',
    level: 'Trung cấp',
    bpm: 108,
    sig: '4/4',
    desc: 'Walking bass tay trái kết hợp hợp âm màu (Cmaj7 – Am7 – Dm7 – G7) nhấn đảo phách kiểu Swing.',
    events: [
      [[48, 64, 71], 1.5], [[64, 71], 0.5], [[52], 1], [[55, 64, 71], 1],
      [[45, 60, 67], 1.5], [[60, 67], 0.5], [[48], 1], [[52, 60, 67], 1],
      [[50, 60, 65], 1.5], [[60, 65], 0.5], [[53], 1], [[57, 60, 65], 1],
      [[43, 59, 65], 1.5], [[59, 65], 0.5], [[47], 1], [[50, 60, 64], 1],
    ],
  }),
  buildTimedExercise({
    id: 213,
    title: 'Nhịp 3/2 (3 phách nốt trắng / ô)',
    category: 'Lý thuyết & Chia nhịp',
    level: 'Trung cấp',
    bpm: 72,
    sig: '3/2',
    desc: 'Mỗi ô nhịp có 3 phách lớn (mỗi phách bằng 1 nốt trắng = 2 nốt đen), tạo cảm giác trang nghiêm, rộng mở.',
    events: [
      [[48, 64], 2], [[55, 67], 2], [[52, 64], 2],
      [[41, 65], 2], [[48, 69], 2], [[45, 65], 2],
      [[43, 62], 2], [[50, 67], 2], [[47, 62], 2],
      [[48, 60], 4], [[64, 67], 2],
    ],
  }),
  buildTimedExercise({
    id: 214,
    title: 'Câu dạo đầu · Chạy ngón · Dạo giữa (Intro & Fill-in)',
    category: 'Đệm hát thực chiến',
    level: 'Trung cấp',
    bpm: 80,
    sig: '4/4',
    desc: 'Ghép 3 kỹ thuật thực chiến: Intro vòng C–G, câu chạy ngón nối (Fill-in) trên Am, và dạo giữa về F–G–C.',
    events: [
      // Intro (C - G)
      [[48, 64], 1], [[67], 0.5], [[72], 0.5], [[71], 1], [[67], 1],
      [[43, 62], 1], [[67], 0.5], [[71], 0.5], [[69], 1], [[67], 1],
      // Fill-in chạy ngón trên Am
      [[45, 60], 0.5], [[62], 0.5], [[64], 0.5], [[67], 0.5], [[69], 0.5], [[72], 0.5], [[71], 0.5], [[69], 0.5],
      // Dạo giữa (F -> G -> C)
      [[41, 65], 1], [[64], 0.5], [[62], 0.5], [[43, 62], 1], [[64], 0.5], [[67], 0.5],
      [[48, 55, 60, 64, 72], 4],
    ],
  }),
  buildTimedExercise({
    id: 215,
    title: 'Điệu Bolero (4/4 · Trữ tình Việt Nam)',
    category: 'Đệm hát thực chiến',
    level: 'Cơ bản',
    bpm: 72,
    sig: '4/4',
    desc: 'Âm hình Bolero kinh điển (Bùm – Chát – Bùm – Bùm – Chát) trên vòng Am – Dm – E7 – Am.',
    events: [
      [[45, 64], 1], [[52, 57, 60], 0.5], [[45], 0.5], [[52], 1], [[57, 60], 1],
      [[50, 65], 1], [[57, 62, 65], 0.5], [[50], 0.5], [[57], 1], [[60, 62], 1],
      [[40, 64], 1], [[47, 52, 56], 0.5], [[40], 0.5], [[47], 1], [[52, 56], 1],
      [[45, 60], 2], [[52, 57, 60], 2],
    ],
  }),
  buildTimedExercise({
    id: 216,
    title: 'Điệu Rumba (4/4 · Lả lướt, êm dịu)',
    category: 'Đệm hát thực chiến',
    level: 'Trung cấp',
    bpm: 84,
    sig: '4/4',
    desc: 'Rumba nhấn đảo phách nhẹ nhàng ở phách 2.5 và 4, rất hợp nhạc trữ tình Việt Nam.',
    events: [
      [[45, 64], 1.5], [[52, 60], 1], [[57, 64], 1.5],
      [[50, 65], 1.5], [[57, 62], 1], [[60, 65], 1.5],
      [[43, 62], 1.5], [[50, 59], 1], [[55, 62], 1.5],
      [[48, 64], 1.5], [[55, 60], 1], [[60, 64], 1.5],
    ],
  }),
  buildTimedExercise({
    id: 217,
    title: 'Điệu Bossa Nova (4/4 · Latin sang trọng)',
    category: 'Đệm hát thực chiến',
    level: 'Trung cấp',
    bpm: 96,
    sig: '4/4',
    desc: 'Bass Bossa Nova (1 – 2.5 – 3) kết hợp hợp âm màu Cmaj7 – Am7 – Dm7 – G7 đảo phách mềm mại.',
    events: [
      [[48, 64, 71], 1.5], [[55], 0.5], [[48, 64, 71], 1], [[55, 67], 1],
      [[45, 60, 67], 1.5], [[52], 0.5], [[45, 60, 67], 1], [[52, 64], 1],
      [[50, 60, 65], 1.5], [[57], 0.5], [[50, 60, 65], 1], [[57, 64], 1],
      [[43, 59, 65], 1.5], [[50], 0.5], [[43, 59, 65], 1], [[50, 64], 1],
    ],
  }),
  buildTimedExercise({
    id: 218,
    title: 'Điệu Jazz Ballad (4/4 · Voicing 7/9)',
    category: 'Đệm hát thực chiến',
    level: 'Trung cấp',
    bpm: 66,
    sig: '4/4',
    desc: 'Rải mềm tay trái kết hợp thế bấm Jazz Ballad (Cmaj9 – Am9 – Fmaj7 – G13) giàu chiều sâu.',
    events: [
      [[48, 55, 62, 64, 71], 2], [[67], 1], [[64], 1],
      [[45, 52, 59, 60, 67], 2], [[64], 1], [[60], 1],
      [[41, 48, 57, 60, 64], 2], [[67], 1], [[64], 1],
      [[43, 53, 59, 64, 67], 2], [[62], 1], [[60], 1],
    ],
  }),
];

export const isSightReading = (id) => id === 200;
export const isTechnique = (id) => id >= 201 && id <= 218;
export const getTechnique = (id) => TECHNIQUE_EXERCISES.find((e) => e.id === id);
