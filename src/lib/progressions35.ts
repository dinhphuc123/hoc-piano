export type EmotionCategory =
  | 'Pop & Vui tươi'
  | 'Lãng mạn'
  | 'Sâu lắng & Buồn'
  | 'Hoài niệm & Folk'
  | 'Điện ảnh & Hùng tráng'
  | 'Jazz & Lo-fi'
  | 'Anime & J-Pop';

export interface ChordSpec {
  degree: number; // semitones from root (0..11)
  quality: 'maj' | 'min' | 'dim' | 'maj7' | 'min7' | 'dom7' | 'add9';
  roman: string;
}

export interface ProgressionItem {
  id: string;
  name: string;
  category: EmotionCategory;
  mood: string;
  bpm: number;
  chords: ChordSpec[];
}

export const KEYS_12 = [
  { name: 'C', label: 'C (Đô trưởng)', semi: 0 },
  { name: 'Db', label: 'Db (Rê♭)', semi: 1 },
  { name: 'D', label: 'D (Rê trưởng)', semi: 2 },
  { name: 'Eb', label: 'Eb (Mi♭)', semi: 3 },
  { name: 'E', label: 'E (Mi trưởng)', semi: 4 },
  { name: 'F', label: 'F (Fa trưởng)', semi: 5 },
  { name: 'F#', label: 'F# (Fa#)', semi: 6 },
  { name: 'G', label: 'G (Sol trưởng)', semi: 7 },
  { name: 'Ab', label: 'Ab (La♭)', semi: 8 },
  { name: 'A', label: 'A (La trưởng)', semi: 9 },
  { name: 'Bb', label: 'Bb (Si♭)', semi: 10 },
  { name: 'B', label: 'B (Si trưởng)', semi: 11 },
];

const SHARP_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_NOTES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const USE_FLAT = new Set([1, 3, 5, 8, 10]);

const QUALITY_SUFFIX: Record<ChordSpec['quality'], string> = {
  maj: '',
  min: 'm',
  dim: 'dim',
  maj7: 'maj7',
  min7: 'm7',
  dom7: '7',
  add9: '(add9)',
};

const QUALITY_INTERVALS: Record<ChordSpec['quality'], number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  dom7: [0, 4, 7, 10],
  add9: [0, 2, 4, 7],
};

export function formatChordName(spec: ChordSpec, keySemi: number): string {
  const rootSemi = (keySemi + spec.degree) % 12;
  const names = USE_FLAT.has(keySemi) ? FLAT_NOTES : SHARP_NOTES;
  return names[rootSemi] + QUALITY_SUFFIX[spec.quality];
}

export function getChordMidis(spec: ChordSpec, keySemi: number): { bass: number; rh: number[] } {
  const rootSemi = (keySemi + spec.degree) % 12;
  // Keep bass comfortably in G2 (43) .. F#3 (54)
  let bass = 48 + rootSemi;
  if (bass > 54) bass -= 12;
  if (bass < 43) bass += 12;
  // Keep RH voicing around C4 (60) .. E5 (76)
  const rhRoot = 60 + rootSemi;
  const rh = QUALITY_INTERVALS[spec.quality].map((iv) => rhRoot + iv);
  return { bass, rh };
}

// Helper shorthands in C major degrees
const C: ChordSpec = { degree: 0, quality: 'maj', roman: 'I' };
const Cmaj7: ChordSpec = { degree: 0, quality: 'maj7', roman: 'Imaj7' };
const Cadd9: ChordSpec = { degree: 0, quality: 'add9', roman: 'Iadd9' };
const Dm: ChordSpec = { degree: 2, quality: 'min', roman: 'ii' };
const Dm7: ChordSpec = { degree: 2, quality: 'min7', roman: 'ii7' };
const D7: ChordSpec = { degree: 2, quality: 'dom7', roman: 'II7' };
const Em: ChordSpec = { degree: 4, quality: 'min', roman: 'iii' };
const Em7: ChordSpec = { degree: 4, quality: 'min7', roman: 'iii7' };
const E7: ChordSpec = { degree: 4, quality: 'dom7', roman: 'III7' };
const F: ChordSpec = { degree: 5, quality: 'maj', roman: 'IV' };
const Fm: ChordSpec = { degree: 5, quality: 'min', roman: 'iv' };
const Fmaj7: ChordSpec = { degree: 5, quality: 'maj7', roman: 'IVmaj7' };
const G: ChordSpec = { degree: 7, quality: 'maj', roman: 'V' };
const G7: ChordSpec = { degree: 7, quality: 'dom7', roman: 'V7' };
const Am: ChordSpec = { degree: 9, quality: 'min', roman: 'vi' };
const Am7: ChordSpec = { degree: 9, quality: 'min7', roman: 'vi7' };
const Bb: ChordSpec = { degree: 10, quality: 'maj', roman: '♭VII' };
const Ab: ChordSpec = { degree: 8, quality: 'maj', roman: '♭VI' };

export const PROGRESSIONS_35: ProgressionItem[] = [
  // 1. POP & VUI TƯƠI (5)
  { id: 'p01', name: 'Pop Kinh Điển', category: 'Pop & Vui tươi', mood: 'Tươi sáng, bắt tai, dễ hát theo', bpm: 96, chords: [C, G, Am, F] },
  { id: 'p02', name: 'Vòng Canon (4 ô rút gọn)', category: 'Pop & Vui tươi', mood: 'Trang nhã, tràn đầy hy vọng', bpm: 84, chords: [C, G, Am, Em] },
  { id: 'p03', name: 'Pop Hiện Đại (add9)', category: 'Pop & Vui tươi', mood: 'Trẻ trung, trong trẻo', bpm: 92, chords: [Cadd9, G, Am7, Fmaj7] },
  { id: 'p04', name: 'Năng Lượng Tích Cực', category: 'Pop & Vui tươi', mood: 'Hào hứng, rộn ràng', bpm: 108, chords: [C, F, Am, G] },
  { id: 'p05', name: 'Vòng Radio Hit', category: 'Pop & Vui tươi', mood: 'Bùng nổ điệp khúc', bpm: 100, chords: [F, C, G, Am] },

  // 2. LÃNG MẠN (5)
  { id: 'p06', name: 'Romantic Cổ Điển (50s)', category: 'Lãng mạn', mood: 'Ngọt ngào, dịu dàng như tình đầu', bpm: 78, chords: [C, Am, F, G] },
  { id: 'p07', name: 'Ballad Ngọt Ngào', category: 'Lãng mạn', mood: 'Êm ái, sâu sắc', bpm: 72, chords: [Cmaj7, Am7, Dm7, G7] },
  { id: 'p08', name: 'Hoàng Hôn Bên Biển', category: 'Lãng mạn', mood: 'Mơ màng, ấm áp', bpm: 74, chords: [Fmaj7, Em7, Dm7, Cmaj7] },
  { id: 'p09', name: 'Tình Ca V-Pop', category: 'Lãng mạn', mood: 'Da diết, giàu cảm xúc', bpm: 70, chords: [C, Em, F, G] },
  { id: 'p10', name: 'Nụ Hôn Đêm Giáng Sinh', category: 'Lãng mạn', mood: 'Ấm cúng, lãng mạn cổ điển', bpm: 76, chords: [C, Am, Dm, G7] },

  // 3. SÂU LẮNG & BUỒN (5)
  { id: 'p11', name: 'Emotional (Cảm Xúc)', category: 'Sâu lắng & Buồn', mood: 'Chạm tim, dễ tạo cao trào', bpm: 74, chords: [Am, F, C, G] },
  { id: 'p12', name: 'Nỗi Nhớ Mùa Thu', category: 'Sâu lắng & Buồn', mood: 'Man mác, cô đơn', bpm: 68, chords: [Am, Em, F, C] },
  { id: 'p13', name: 'Nước Mắt (iv thứ)', category: 'Sâu lắng & Buồn', mood: 'Day dứt khi chuyển F → Fm', bpm: 66, chords: [C, F, Fm, C] },
  { id: 'p14', name: 'Đêm Mưa Tự Sự', category: 'Sâu lắng & Buồn', mood: 'Trầm lắng, sâu thẳm', bpm: 68, chords: [Am, Dm, E7, Am] },
  { id: 'p15', name: 'Chia Xa', category: 'Sâu lắng & Buồn', mood: 'Tiếc nuối, da diết', bpm: 70, chords: [Dm, Am, F, E7] },

  // 4. HOÀI NIỆM & FOLK (5)
  { id: 'p16', name: 'Folk Mộc Mạc', category: 'Hoài niệm & Folk', mood: 'Giản dị, gần gũi, ấm áp', bpm: 88, chords: [C, F, G, C] },
  { id: 'p17', name: 'Reflective (Suy Tư)', category: 'Hoài niệm & Folk', mood: 'Nhẹ nhàng, hoài niệm', bpm: 76, chords: [F, G, Em, Am] },
  { id: 'p18', name: 'Chiều Quê Yên Bình', category: 'Hoài niệm & Folk', mood: 'Thư thái, chậm rãi', bpm: 82, chords: [C, F, C, G] },
  { id: 'p19', name: 'Ký Ức Tuổi Thơ', category: 'Hoài niệm & Folk', mood: 'Trong sáng, bình yên', bpm: 80, chords: [F, C, Dm, G] },
  { id: 'p20', name: 'Đường Về Nhà', category: 'Hoài niệm & Folk', mood: 'Ấm lòng, nhẹ nhõm', bpm: 84, chords: [C, Dm, F, C] },

  // 5. ĐIỆN ẢNH & HÙNG TRÁNG (5)
  { id: 'p21', name: 'Anh Hùng Ca (Epic)', category: 'Điện ảnh & Hùng tráng', mood: 'Mạnh mẽ, hoành tráng kiểu Hans Zimmer', bpm: 86, chords: [Am, F, G, Am] },
  { id: 'p22', name: 'Chinh Phục Đỉnh Cao', category: 'Điện ảnh & Hùng tráng', mood: 'Hùng vĩ với bước ♭VI – ♭VII – I', bpm: 90, chords: [Ab, Bb, C, C] },
  { id: 'p23', name: 'Nhạc Phim Huyền Bí', category: 'Điện ảnh & Hùng tráng', mood: 'Kịch tính, rộng mở', bpm: 80, chords: [Am, G, F, E7] },
  { id: 'p24', name: 'Bình Minh Hy Vọng', category: 'Điện ảnh & Hùng tráng', mood: 'Bừng sáng, truyền cảm hứng', bpm: 88, chords: [F, G, Am, C] },
  { id: 'p25', name: 'Hành Trình Bất Tận', category: 'Điện ảnh & Hùng tráng', mood: 'Phiêu lưu, phóng khoáng', bpm: 94, chords: [C, Bb, F, C] },

  // 6. JAZZ & LO-FI (5)
  { id: 'p26', name: 'Jazz Kinh Điển (ii–V–I)', category: 'Jazz & Lo-fi', mood: 'Sang trọng, mượt mà chuẩn quán café', bpm: 82, chords: [Dm7, G7, Cmaj7, Cmaj7] },
  { id: 'p27', name: 'Lo-fi Học Bài Đêm Khuya', category: 'Jazz & Lo-fi', mood: 'Chill, thư giãn, êm dịu', bpm: 74, chords: [Fmaj7, Em7, Am7, Cmaj7] },
  { id: 'p28', name: 'Bossa Nova Sài Gòn', category: 'Jazz & Lo-fi', mood: 'Lả lướt, tinh tế', bpm: 92, chords: [Cmaj7, D7, Dm7, G7] },
  { id: 'p29', name: 'Turnaround Jazz', category: 'Jazz & Lo-fi', mood: 'Linh hoạt, giàu màu sắc', bpm: 88, chords: [Cmaj7, Am7, Dm7, G7] },
  { id: 'p30', name: 'Neo-Soul Ấm Áp', category: 'Jazz & Lo-fi', mood: 'Hiện đại, sâu lắng', bpm: 78, chords: [Dm7, Em7, Fmaj7, G7] },

  // 7. ANIME & J-POP (5)
  { id: 'p31', name: 'Royal Road (Ōdō Shinkō)', category: 'Anime & J-Pop', mood: 'Vòng huyền thoại của 70% nhạc Anime!', bpm: 96, chords: [Fmaj7, G, Em7, Am7] },
  { id: 'p32', name: 'Ghibli Mơ Mộng', category: 'Anime & J-Pop', mood: 'Bay bổng, cổ tích như Joe Hisaishi', bpm: 82, chords: [Fmaj7, E7, Am7, Cmaj7] },
  { id: 'p33', name: 'Thanh Xuân Vườn Trường', category: 'Anime & J-Pop', mood: 'Rực rỡ, đầy kỷ niệm', bpm: 104, chords: [F, G, Am, Em] },
  { id: 'p34', name: 'Anime Cao Trào', category: 'Anime & J-Pop', mood: 'Bùng nổ cảm xúc với III7', bpm: 98, chords: [F, G, E7, Am] },
  { id: 'p35', name: 'Ending Phim Lắng Đọng', category: 'Anime & J-Pop', mood: 'Nhẹ nhàng, lưu luyến', bpm: 74, chords: [Cadd9, Em7, Fmaj7, Fm] },
];
