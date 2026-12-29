export interface DailyLesson {
  day: number;
  level: 'Cơ bản' | 'Trung cấp' | 'Nâng cao';
  title: string;
  read: {
    title: string;
    clef: 'treble' | 'bass' | 'both';
    tip: string;
    notes: string[]; // e.g. ['C4','D4','E4','F4','G4']
  };
  finger: {
    title: string;
    bpm: number;
    tip: string;
    seq: { n: string; f: number }[];
  };
  chord: {
    title: string;
    tip: string;
    items: { name: string; vi: string; notes: string[] }[];
  };
}

export const DAILY_30: DailyLesson[] = [
  // ================= CƠ BẢN (NGÀY 1 - 10) =================
  {
    day: 1, level: 'Cơ bản', title: 'Làm quen 5 nốt Đô – Sol & Hợp âm C',
    read: { title: 'Đọc 5 nốt Khóa Sol: C4 – G4', clef: 'treble', tip: 'C4 nằm trên đường kẻ phụ dưới cùng của Khóa Sol.', notes: ['C4','D4','E4','F4','G4','E4','C4'] },
    finger: { title: '5 ngón Tay phải (C4 → G4 → C4)', bpm: 66, tip: 'Cong tròn ngón tay, thả lỏng cổ tay, giữ đều từng nốt.', seq: [{n:'C4',f:1},{n:'D4',f:2},{n:'E4',f:3},{n:'F4',f:4},{n:'G4',f:5},{n:'F4',f:4},{n:'E4',f:3},{n:'D4',f:2},{n:'C4',f:1}] },
    chord: { title: 'Hợp âm Đô trưởng (C)', tip: 'Bấm 3 nốt cách nhau 1 phím trắng: Đô – Mi – Sol.', items: [{ name:'C', vi:'Đô – Mi – Sol', notes:['C4','E4','G4'] }] }
  },
  {
    day: 2, level: 'Cơ bản', title: 'Mở rộng Khóa Sol (A4–C5) & Hợp âm G',
    read: { title: 'Đọc nốt cao Khóa Sol: G4 – C5', clef: 'treble', tip: 'Sol (G4) nằm trên dòng kẻ thứ 2 — nơi khóa Sol xoáy vào.', notes: ['G4','A4','B4','C5','B4','A4','G4'] },
    finger: { title: '5 ngón vị trí Sol (G4 → D5 → G4)', bpm: 68, tip: 'Dịch cả bàn tay phải lên vị trí G4 (ngón 1).', seq: [{n:'G4',f:1},{n:'A4',f:2},{n:'B4',f:3},{n:'C5',f:4},{n:'D5',f:5},{n:'C5',f:4},{n:'B4',f:3},{n:'A4',f:2},{n:'G4',f:1}] },
    chord: { title: 'Hợp âm Sol trưởng (G) & C', tip: 'Chuyển mượt từ C sang G không nhìn phím.', items: [{ name:'G', vi:'Sol – Si – Rê', notes:['G4','B4','D5'] }, { name:'C', vi:'Đô – Mi – Sol', notes:['C4','E4','G4'] }] }
  },
  {
    day: 3, level: 'Cơ bản', title: 'Làm quen Khóa Fa (Tay trái) & Hợp âm Am',
    read: { title: 'Đọc 5 nốt Khóa Fa: C3 – G3', clef: 'bass', tip: 'Khóa Fa có 2 chấm bao quanh dòng kẻ thứ 4 (nốt F3).', notes: ['C3','D3','E3','F3','G3','F3','C3'] },
    finger: { title: '5 ngón Tay trái (C3 → G3 → C3)', bpm: 66, tip: 'Tay trái bắt đầu bằng ngón út (5) ở C3 lên ngón cái (1) ở G3.', seq: [{n:'C3',f:5},{n:'D3',f:4},{n:'E3',f:3},{n:'F3',f:2},{n:'G3',f:1},{n:'F3',f:2},{n:'E3',f:3},{n:'D3',f:4},{n:'C3',f:5}] },
    chord: { title: 'Hợp âm La thứ (Am)', tip: 'Hợp âm thứ nghe trầm buồn hơn hợp âm trưởng.', items: [{ name:'Am', vi:'La – Đô – Mi', notes:['A3','C4','E4'] }, { name:'C', vi:'Đô – Mi – Sol', notes:['C4','E4','G4'] }] }
  },
  {
    day: 4, level: 'Cơ bản', title: 'Đọc Quãng 3 & Hợp âm Fa trưởng (F)',
    read: { title: 'Đọc bước nhảy Quãng 3 (Khóa Sol)', clef: 'treble', tip: 'Quãng 3 đi từ dòng lên dòng kế, hoặc khe lên khe kế.', notes: ['C4','E4','G4','E4','D4','F4','A4','F4'] },
    finger: { title: 'Luyện nhảy quãng 3 đều ngón', bpm: 70, tip: 'Dùng cặp ngón 1–3, 2–4, 3–5 rõ ràng, không dính tiếng.', seq: [{n:'C4',f:1},{n:'E4',f:3},{n:'D4',f:2},{n:'F4',f:4},{n:'E4',f:3},{n:'G4',f:5},{n:'F4',f:4},{n:'D4',f:2},{n:'C4',f:1}] },
    chord: { title: 'Hợp âm Fa trưởng (F)', tip: '4 hợp âm vàng: C – G – Am – F chơi được hàng trăm bài Pop!', items: [{ name:'F', vi:'Fa – La – Đô', notes:['F4','A4','C5'] }, { name:'G', vi:'Sol – Si – Rê', notes:['G4','B4','D5'] }] }
  },
  {
    day: 5, level: 'Cơ bản', title: 'Kỹ thuật Luồn ngón cái & Vòng Pop 4 hợp âm',
    read: { title: 'Đọc trọn 1 quãng tám C4 – C5', clef: 'treble', tip: 'Nhớ mốc C4 (dưới), G4 (dòng 2), C5 (khe 3).', notes: ['C4','E4','G4','C5','A4','F4','D4','C4'] },
    finger: { title: 'Chạy gam Đô trưởng 1 quãng tám (1-2-3-1-2-3-4-5)', bpm: 72, tip: 'Sau ngón 3 (E4), luồn ngón cái (1) mượt xuống F4!', seq: [{n:'C4',f:1},{n:'D4',f:2},{n:'E4',f:3},{n:'F4',f:1},{n:'G4',f:2},{n:'A4',f:3},{n:'B4',f:4},{n:'C5',f:5}] },
    chord: { title: 'Vòng Pop bất hủ: C → G → Am → F', tip: 'Chuyển đều từng hợp âm, giữ nhịp 4 phách mỗi hợp âm.', items: [{ name:'C', vi:'Đô – Mi – Sol', notes:['C4','E4','G4'] }, { name:'G', vi:'Sol – Si – Rê', notes:['G3','B3','D4'] }, { name:'Am', vi:'La – Đô – Mi', notes:['A3','C4','E4'] }, { name:'F', vi:'Fa – La – Đô', notes:['F3','A3','C4'] }] }
  },
  {
    day: 6, level: 'Cơ bản', title: 'Đọc Quãng 5 & Hợp âm Dm, Em',
    read: { title: 'Đọc Quãng 5 (Khóa Sol & Fa)', clef: 'both', tip: 'Quãng 5 là nền tảng của tay trái rải bass 1–5–8.', notes: ['C3','G3','C4','G4','D4','A4','E4','B4'] },
    finger: { title: 'Luyện rải bass 1–5–8–5 (C3–G3–C4–G3)', bpm: 74, tip: 'Tay trái dùng ngón 5 – 2 – 1 – 2, cổ tay xoay nhẹ.', seq: [{n:'C3',f:5},{n:'G3',f:2},{n:'C4',f:1},{n:'G3',f:2},{n:'G3',f:2},{n:'D4',f:1},{n:'G3',f:2},{n:'C3',f:5}] },
    chord: { title: 'Hợp âm Rê thứ (Dm) & Mi thứ (Em)', tip: 'Hai hợp âm thứ cực hay gặp trong nhạc Ballad Việt.', items: [{ name:'Dm', vi:'Rê – Fa – La', notes:['D4','F4','A4'] }, { name:'Em', vi:'Mi – Sol – Si', notes:['E4','G4','B4'] }] }
  },
  {
    day: 7, level: 'Cơ bản', title: 'Dấu thăng F# (Giọng Sol trưởng G)',
    read: { title: 'Đọc nốt Fa thăng (F#4) trên Khóa Sol', clef: 'treble', tip: 'F#4 là phím đen ngay bên phải nốt Fa (F4).', notes: ['G4','A4','B4','C5','D5','F#4','G4'] },
    finger: { title: 'Chạy gam Sol trưởng (có F#4)', bpm: 74, tip: 'Giống hệt thế ngón gam C (1-2-3-1-2-3-4-5), chỉ bấm F# bằng ngón 4.', seq: [{n:'G4',f:1},{n:'A4',f:2},{n:'B4',f:3},{n:'C5',f:1},{n:'D5',f:2},{n:'E5',f:3},{n:'F#5',f:4},{n:'G5',f:5}] },
    chord: { title: 'Hợp âm Rê trưởng (D) & G', tip: 'Hợp âm D trưởng có phím đen F# ở giữa.', items: [{ name:'D', vi:'Rê – Fa# – La', notes:['D4','F#4','A4'] }, { name:'G', vi:'Sol – Si – Rê', notes:['G4','B4','D5'] }] }
  },
  {
    day: 8, level: 'Cơ bản', title: 'Dấu giáng Bb (Giọng Fa trưởng F)',
    read: { title: 'Đọc nốt Si giáng (A#4 / Bb4)', clef: 'treble', tip: 'Bb4 là phím đen ngay bên trái nốt Si (B4).', notes: ['F4','G4','A4','A#4','C5','A4','F4'] },
    finger: { title: 'Chạy gam Fa trưởng (1-2-3-4-1-2-3-4)', bpm: 72, tip: 'Bấm Bb bằng ngón 4 rồi luồn ngón cái (1) xuống C5!', seq: [{n:'F4',f:1},{n:'G4',f:2},{n:'A4',f:3},{n:'A#4',f:4},{n:'C5',f:1},{n:'D5',f:2},{n:'E5',f:3},{n:'F5',f:4}] },
    chord: { title: 'Hợp âm Si giáng trưởng (Bb) & F', tip: 'Bb gồm Si♭ – Rê – Fa.', items: [{ name:'Bb', vi:'Si♭ – Rê – Fa', notes:['A#3','D4','F4'] }, { name:'F', vi:'Fa – La – Đô', notes:['F4','A4','C5'] }] }
  },
  {
    day: 9, level: 'Cơ bản', title: 'Thể đảo Hợp âm (Inversions) cho chuyển tay mượt',
    read: { title: 'Đọc nốt nhảy quãng rộng C4 – C5', clef: 'treble', tip: 'Tập mắt nhìn nhanh khoảng cách giữa các nốt.', notes: ['E4','G4','C5','G4','C5','E5','C5'] },
    finger: { title: 'Bài tập Hanon #1 (Mở ngón 1–2)', bpm: 76, tip: 'Nhấc rõ từng ngón, giữ lực đều cả ngón 4 và ngón 5.', seq: [{n:'C4',f:1},{n:'E4',f:2},{n:'F4',f:3},{n:'G4',f:4},{n:'A4',f:5},{n:'G4',f:4},{n:'F4',f:3},{n:'E4',f:2},{n:'D4',f:1}] },
    chord: { title: 'Hợp âm C thể đảo 1 (E–G–C) & đảo 2 (G–C–E)', tip: 'Dùng thể đảo giúp chuyển hợp âm không bị nhảy tay xa.', items: [{ name:'C (Đảo 1)', vi:'Mi – Sol – Đô', notes:['E4','G4','C5'] }, { name:'C (Đảo 2)', vi:'Sol – Đô – Mi', notes:['G4','C5','E5'] }] }
  },
  {
    day: 10, level: 'Cơ bản', title: 'Tổng kết Cơ bản — Vòng Canon hoàn chỉnh',
    read: { title: 'Thị tấu nhanh 2 khóa (C3 – C5)', clef: 'both', tip: 'Đọc luân phiên nốt trầm (Khóa Fa) và nốt cao (Khóa Sol).', notes: ['C3','E4','G3','G4','A3','C5','F3','A4'] },
    finger: { title: 'Rải Ballad 5 nốt (5–2–1–2–1) bài Ánh Trăng', bpm: 76, tip: 'C3 – G3 – C4 – D4 – E4 mượt như nước chảy.', seq: [{n:'C3',f:5},{n:'G3',f:2},{n:'C4',f:1},{n:'D4',f:2},{n:'E4',f:1},{n:'D4',f:2},{n:'C4',f:1},{n:'G3',f:2},{n:'C3',f:5}] },
    chord: { title: 'Chuỗi 5 hợp âm Canon: C – G – Am – Em – F', tip: 'Hoàn thành Ngày 10 là bạn đã vững toàn bộ nền tảng Cơ bản!', items: [{ name:'C', vi:'Đô – Mi – Sol', notes:['C4','E4','G4'] }, { name:'G', vi:'Sol – Si – Rê', notes:['G3','B3','D4'] }, { name:'Am', vi:'La – Đô – Mi', notes:['A3','C4','E4'] }, { name:'Em', vi:'Mi – Sol – Si', notes:['E4','G4','B4'] }, { name:'F', vi:'Fa – La – Đô', notes:['F4','A4','C5'] }] }
  },

  // ================= TRUNG CẤP (NGÀY 11 - 20) =================
  {
    day: 11, level: 'Trung cấp', title: 'Hợp âm 7 (Cmaj7) & Đọc nốt cao E5–G5',
    read: { title: 'Đọc nốt cao Khóa Sol: C5 – G5', clef: 'treble', tip: 'E5 nằm ở khe trên cùng; G5 nằm ngay trên dòng kẻ 5.', notes: ['C5','D5','E5','F5','G5','E5','C5'] },
    finger: { title: 'Rải Arpeggio C trưởng (C4–E4–G4–C5)', bpm: 80, tip: 'Dùng ngón 1–2–3–5 gọn gàng, cổ tay lướt sang phải.', seq: [{n:'C4',f:1},{n:'E4',f:2},{n:'G4',f:3},{n:'C5',f:5},{n:'G4',f:3},{n:'E4',f:2},{n:'C4',f:1}] },
    chord: { title: 'Hợp âm Cmaj7 (Màu Ballad/Jazz êm dịu)', tip: 'Thêm nốt bậc 7 (B4) vào hợp âm C trưởng.', items: [{ name:'Cmaj7', vi:'Đô – Mi – Sol – Si', notes:['C4','E4','G4','B4'] }] }
  },
  {
    day: 12, level: 'Trung cấp', title: 'Hợp âm Thứ 7 (Am7, Dm7) & Hanon #2',
    read: { title: 'Đọc nốt trầm Khóa Fa: F2 – C3', clef: 'bass', tip: 'G2 nằm ở dòng kẻ dưới cùng của Khóa Fa.', notes: ['G2','A2','B2','C3','D3','E3','C3'] },
    finger: { title: 'Hanon #2 — Tăng lực ngón 3–4–5', bpm: 80, tip: 'Giữ nhịp thật đều, không vội ở ngón 4.', seq: [{n:'C4',f:1},{n:'E4',f:2},{n:'A4',f:5},{n:'G4',f:4},{n:'F4',f:3},{n:'G4',f:4},{n:'F4',f:3},{n:'E4',f:2}] },
    chord: { title: 'Hợp âm Am7 & Dm7', tip: 'Cực phổ biến trong Jingle Bell Rock và V-Pop Ballad.', items: [{ name:'Am7', vi:'La – Đô – Mi – Sol', notes:['A3','C4','E4','G4'] }, { name:'Dm7', vi:'Rê – Fa – La – Đô', notes:['D4','F4','A4','C5'] }] }
  },
  {
    day: 13, level: 'Trung cấp', title: 'Hợp âm Át 7 (G7, D7) & Giọng Rê trưởng (2#)',
    read: { title: 'Đọc 2 dấu thăng: F#4 & C#5 (Giọng D)', clef: 'treble', tip: 'Giọng Rê trưởng luôn có F# và C#.', notes: ['D4','E4','F#4','G4','A4','B4','C#5','D5'] },
    finger: { title: 'Chạy gam Rê trưởng (F#, C#)', bpm: 82, tip: 'Ngón 3 bấm F#, ngón 4 bấm C#.', seq: [{n:'D4',f:1},{n:'E4',f:2},{n:'F#4',f:3},{n:'G4',f:1},{n:'A4',f:2},{n:'B4',f:3},{n:'C#5',f:4},{n:'D5',f:5}] },
    chord: { title: 'Hợp âm G7 & D7 (Tạo lực hút về chủ âm)', tip: 'G7 hút mạnh về C; D7 hút mạnh về G.', items: [{ name:'G7', vi:'Sol – Si – Rê – Fa', notes:['G3','B3','D4','F4'] }, { name:'D7', vi:'Rê – Fa# – La – Đô', notes:['D4','F#4','A4','C5'] }] }
  },
  {
    day: 14, level: 'Trung cấp', title: 'Vòng Jazz cơ bản ii – V – I (Dm7 → G7 → Cmaj7)',
    read: { title: 'Đọc song song 2 khóa nâng cao', clef: 'both', tip: 'Mắt đọc từ dưới lên trên (Bass trước, Giai điệu sau).', notes: ['D3','F4','G2','F4','C3','E4','B4'] },
    finger: { title: 'Luyện rải Arpeggio Dm → G → C', bpm: 84, tip: 'Giữ cổ tay mềm khi chuyển từ Dm sang G.', seq: [{n:'D4',f:1},{n:'F4',f:2},{n:'A4',f:3},{n:'D5',f:5},{n:'B4',f:4},{n:'G4',f:2},{n:'E4',f:1},{n:'C4',f:1}] },
    chord: { title: 'Vòng ii – V – I giọng C', tip: 'Xương sống của 80% nhạc Jazz, Lo-fi và Ballad hiện đại.', items: [{ name:'Dm7', vi:'Rê – Fa – La – Đô', notes:['D4','F4','A4','C5'] }, { name:'G7', vi:'Sol – Si – Rê – Fa', notes:['G3','B3','D4','F4'] }, { name:'Cmaj7', vi:'Đô – Mi – Sol – Si', notes:['C4','E4','G4','B4'] }] }
  },
  {
    day: 15, level: 'Trung cấp', title: 'Hợp âm Slash (G/B, C/E) & Rải 6/8 O Holy Night',
    read: { title: 'Đọc nốt móc đơn nhịp 6/8', clef: 'both', tip: 'Nhấn nhẹ phách 1 và phách 4 trong mỗi ô nhịp 6/8.', notes: ['C3','G3','C4','E4','G4','C5'] },
    finger: { title: 'Mẫu rải 6/8 (C3–G3–C4–C3–G3–C4)', bpm: 86, tip: 'Rải đều 6 nốt như sóng vỗ êm dịu.', seq: [{n:'C3',f:5},{n:'G3',f:2},{n:'C4',f:1},{n:'C3',f:5},{n:'G3',f:2},{n:'C4',f:1}] },
    chord: { title: 'Hợp âm Bass đảo: G/B & C/E', tip: 'G/B giúp bass đi mượt: C → G/B → Am!', items: [{ name:'G/B', vi:'Si (bass) + Rê – Sol', notes:['B3','D4','G4'] }, { name:'C/E', vi:'Mi (bass) + Sol – Đô', notes:['E4','G4','C5'] }] }
  },
  {
    day: 16, level: 'Trung cấp', title: 'Hợp âm Si thứ (Bm) & Giọng Mi thứ (Em)',
    read: { title: 'Đọc dấu hóa giọng Em (F#)', clef: 'treble', tip: 'Giọng Mi thứ song song với Sol trưởng (1 dấu F#).', notes: ['E4','F#4','G4','A4','B4','C5','D5','E5'] },
    finger: { title: 'Chạy gam Mi thứ tự nhiên', bpm: 86, tip: 'Chú ý ngón 2 bấm F#4 dứt khoát.', seq: [{n:'E4',f:1},{n:'F#4',f:2},{n:'G4',f:3},{n:'A4',f:1},{n:'B4',f:2},{n:'C5',f:3},{n:'D5',f:4},{n:'E5',f:5}] },
    chord: { title: 'Hợp âm Bm & Em7', tip: 'Hợp âm cốt lõi của bài Chạm Khẽ Tim Anh Một Chút Thôi.', items: [{ name:'Bm', vi:'Si – Rê – Fa#', notes:['B3','D4','F#4'] }, { name:'Em7', vi:'Mi – Sol – Si – Rê', notes:['E4','G4','B4','D5'] }] }
  },
  {
    day: 17, level: 'Trung cấp', title: 'Hợp âm E7, A7 & Dấu hóa bất thường (G#, C#)',
    read: { title: 'Đọc dấu thăng bất thường G#4 & C#5', clef: 'treble', tip: 'G#4 là nốt cảm âm đặc trưng của giọng La thứ hòa âm.', notes: ['E4','G#4','B4','A4','C#5','E5','A4'] },
    finger: { title: 'Chạy gam La thứ hòa âm (có G#)', bpm: 86, tip: 'Quãng tăng F → G# cần vươn ngón 3 → 4 mượt mà.', seq: [{n:'A4',f:1},{n:'B4',f:2},{n:'C5',f:3},{n:'D5',f:1},{n:'E5',f:2},{n:'F5',f:3},{n:'G#5',f:4},{n:'A5',f:5}] },
    chord: { title: 'Hợp âm E7 & A7 (Secondary Dominant)', tip: 'E7 dẫn cực mượt về Am; A7 dẫn về Dm.', items: [{ name:'E7', vi:'Mi – Sol# – Si – Rê', notes:['E4','G#4','B4','D5'] }, { name:'A7', vi:'La – Đô# – Mi – Sol', notes:['A3','C#4','E4','G4'] }] }
  },
  {
    day: 18, level: 'Trung cấp', title: 'Giọng Si giáng (Bb — 2♭) & Hợp âm Cm',
    read: { title: 'Đọc 2 dấu giáng: Bb4 & Eb5', clef: 'treble', tip: 'Eb5 là phím đen bên trái nốt Mi (E5).', notes: ['A#4','C5','D5','D#5','F5','D#5','C5'] },
    finger: { title: 'Luyện câu chuyển C → Cm (Jingle Bell Rock)', bpm: 88, tip: 'Ngón 3 từ E5 lùi nửa cung sang Eb5 (D#5).', seq: [{n:'C5',f:1},{n:'E5',f:3},{n:'G5',f:5},{n:'E5',f:3},{n:'C5',f:1},{n:'D#5',f:3},{n:'G5',f:5},{n:'D#5',f:3}] },
    chord: { title: 'Hợp âm Đô thứ (Cm) & Fmaj7', tip: 'Chuyển từ C trưởng sang Cm tạo màu cảm xúc cực hay!', items: [{ name:'Cm', vi:'Đô – Mi♭ – Sol', notes:['C4','D#4','G4'] }, { name:'Fmaj7', vi:'Fa – La – Đô – Mi', notes:['F4','A4','C5','E5'] }] }
  },
  {
    day: 19, level: 'Trung cấp', title: 'Luyện ngón 4–5 yếu & Rải Ballad 1–5–8–9–10',
    read: { title: 'Đọc nhanh hợp âm rải 2 khóa', clef: 'both', tip: 'Nhận diện hình dáng hợp âm thay vì đánh vần từng nốt.', notes: ['F2','C3','A3','C4','F4','A4','C5'] },
    finger: { title: 'Bài tập chuyên trị ngón 4 & ngón 5', bpm: 88, tip: 'Không gồng vai, để trọng lượng tự nhiên của ngón rơi xuống.', seq: [{n:'E4',f:3},{n:'F4',f:4},{n:'G4',f:5},{n:'F4',f:4},{n:'G4',f:5},{n:'F4',f:4},{n:'E4',f:3},{n:'D4',f:2},{n:'C4',f:1}] },
    chord: { title: 'Hợp âm màu add9: C(add9) & G(add9)', tip: 'Thêm bậc 2 (nốt 9) giúp hợp âm sáng và hiện đại hơn.', items: [{ name:'C(add9)', vi:'Đô – Rê – Mi – Sol', notes:['C4','D4','E4','G4'] }, { name:'G(add9)', vi:'Sol – La – Si – Rê', notes:['G3','A3','B3','D4'] }] }
  },
  {
    day: 20, level: 'Trung cấp', title: 'Tổng kết Trung cấp — Vòng Ballad C–Bm–Am–D–G',
    read: { title: 'Thị tấu tốc độ trung bình (2 khóa)', clef: 'both', tip: 'Giữ mắt nhìn trước 1 nốt so với tay đang bấm.', notes: ['C3','G4','B2','F#4','A2','E4','D3','F#4','G2','G4'] },
    finger: { title: 'Arpeggio liên hoàn C → Bm → Am → G', bpm: 90, tip: 'Giữ đều tốc độ 90 BPM xuyên suốt 4 hợp âm.', seq: [{n:'C4',f:1},{n:'E4',f:2},{n:'G4',f:3},{n:'B4',f:5},{n:'A4',f:4},{n:'F#4',f:2},{n:'E4',f:1},{n:'G4',f:3}] },
    chord: { title: 'Vòng Ballad kinh điển giọng G', tip: 'Chính là vòng hòa thanh của Chạm Khẽ Tim Anh Một Chút Thôi!', items: [{ name:'C', vi:'Đô – Mi – Sol', notes:['C4','E4','G4'] }, { name:'Bm', vi:'Si – Rê – Fa#', notes:['B3','D4','F#4'] }, { name:'Am', vi:'La – Đô – Mi', notes:['A3','C4','E4'] }, { name:'D', vi:'Rê – Fa# – La', notes:['D4','F#4','A4'] }] }
  },

  // ================= NÂNG CAO (NGÀY 21 - 30) =================
  {
    day: 21, level: 'Nâng cao', title: 'Chạy gam Chromatic (Nửa cung) & Hợp âm Dim7',
    read: { title: 'Đọc chuỗi nửa cung (Chromatic)', clef: 'treble', tip: 'Chú ý dấu thăng liên tiếp trên từng phím đen.', notes: ['C4','C#4','D4','D#4','E4','F4','F#4','G4'] },
    finger: { title: 'Gam Chromatic chuẩn (Ngón 1 phím trắng, 3 phím đen)', bpm: 94, tip: 'Quy tắc vàng: Ngón 3 luôn bấm phím đen, ngón 1 phím trắng (trừ E–F dùng 1–2).', seq: [{n:'C4',f:1},{n:'C#4',f:3},{n:'D4',f:1},{n:'D#4',f:3},{n:'E4',f:1},{n:'F4',f:2},{n:'F#4',f:3},{n:'G4',f:1}] },
    chord: { title: 'Hợp âm Giảm 7: G#dim7 & C#dim7', tip: 'Các nốt cách đều nhau đúng 3 nửa cung (quãng 3 thứ).', items: [{ name:'G#dim7', vi:'Sol# – Si – Rê – Fa', notes:['G#3','B3','D4','F4'] }, { name:'C#dim7', vi:'Đô# – Mi – Sol – Si♭', notes:['C#4','E4','G4','A#4'] }] }
  },
  {
    day: 22, level: 'Nâng cao', title: 'Giọng La trưởng (A — 3#) & Arpeggio 2 quãng tám',
    read: { title: 'Đọc 3 dấu thăng: F#, C#, G#', clef: 'treble', tip: 'Thứ tự 3 dấu thăng: Fa – Đô – Sol.', notes: ['A4','B4','C#5','D5','E5','F#5','G#5','A5'] },
    finger: { title: 'Gam La trưởng tốc độ 96 BPM', bpm: 96, tip: 'Luồn ngón cái mượt sau C#5 (ngón 3) sang D5 (ngón 1).', seq: [{n:'A4',f:1},{n:'B4',f:2},{n:'C#5',f:3},{n:'D5',f:1},{n:'E5',f:2},{n:'F#5',f:3},{n:'G#5',f:4},{n:'A5',f:5}] },
    chord: { title: 'Hợp âm A, F#m7, Bm7, E7', tip: 'Bộ hợp âm cực sáng của giọng La trưởng.', items: [{ name:'A', vi:'La – Đô# – Mi', notes:['A3','C#4','E4'] }, { name:'F#m7', vi:'Fa# – La – Đô# – Mi', notes:['F#3','A3','C#4','E4'] }] }
  },
  {
    day: 23, level: 'Nâng cao', title: 'Giọng Mi giáng (Eb — 3♭) & Hợp âm màu 9th',
    read: { title: 'Đọc 3 dấu giáng: Bb, Eb, Ab', clef: 'treble', tip: 'Thứ tự 3 dấu giáng: Si – Mi – La.', notes: ['D#4','F4','G4','G#4','A#4','C5','D5','D#5'] },
    finger: { title: 'Gam Mi giáng trưởng (3–1–2–3–4–1–2–3)', bpm: 94, tip: 'Bắt đầu bằng ngón 3 ở Eb4 (phím đen), ngón cái vào F4.', seq: [{n:'D#4',f:3},{n:'F4',f:1},{n:'G4',f:2},{n:'G#4',f:3},{n:'A#4',f:4},{n:'C5',f:1},{n:'D5',f:2},{n:'D#5',f:3}] },
    chord: { title: 'Hợp âm Eb & Cm7', tip: 'Giọng hát Ballad cực đẹp cho cả nam và nữ.', items: [{ name:'Eb', vi:'Mi♭ – Sol – Si♭', notes:['D#4','G4','A#4'] }, { name:'Cm7', vi:'Đô – Mi♭ – Sol – Si♭', notes:['C4','D#4','G4','A#4'] }] }
  },
  {
    day: 24, level: 'Nâng cao', title: 'Giọng La giáng (Ab — 4♭) — Rồi Em Sẽ Gặp Một Chàng Trai Khác',
    read: { title: 'Đọc 4 dấu giáng: Bb, Eb, Ab, Db', clef: 'both', tip: 'Chú ý Db (C#) là dấu giáng thứ 4.', notes: ['G#3','A#3','C4','C#4','D#4','F4','G4','G#4'] },
    finger: { title: 'Câu Intro giọng Ab (Eb5–Eb5–C5–Ab4–Bb4)', bpm: 70, tip: 'Chơi liền tiếng (Legato) đầy cảm xúc.', seq: [{n:'D#5',f:5},{n:'D#5',f:5},{n:'C5',f:3},{n:'G#4',f:2},{n:'A#4',f:3},{n:'C5',f:4},{n:'G#4',f:2},{n:'G4',f:1}] },
    chord: { title: 'Bộ hợp âm Ab – Fm7 – Dbmaj7', tip: 'Hòa thanh gốc của bài Rồi Em Sẽ Gặp Một Chàng Trai Khác.', items: [{ name:'Ab', vi:'La♭ – Đô – Mi♭', notes:['G#3','C4','D#4'] }, { name:'Fm7', vi:'Fa – La♭ – Đô – Mi♭', notes:['F3','G#3','C4','D#4'] }, { name:'Dbmaj7', vi:'Rê♭ – Fa – La♭ – Đô', notes:['C#4','F4','G#4','C5'] }] }
  },
  {
    day: 25, level: 'Nâng cao', title: 'Hợp âm Tăng & Biến âm: D7(#5) và B7/D#',
    read: { title: 'Đọc nốt biến âm tinh tế (A#4, D#4, F#4)', clef: 'both', tip: 'D7(#5) có nốt bậc 5 tăng lên nửa cung (A#).', notes: ['D4','F#4','A#4','C5','D#4','F#4','B4'] },
    finger: { title: 'Luyện rải Arpeggio mở rộng 4 nốt', bpm: 98, tip: 'Dùng ngón 1–2–3–5 nối mượt lên quãng trên.', seq: [{n:'D4',f:1},{n:'F#4',f:2},{n:'A#4',f:3},{n:'C5',f:5},{n:'A#4',f:3},{n:'F#4',f:2},{n:'D4',f:1}] },
    chord: { title: 'Hợp âm D7(#5) & B7/D#', tip: 'Tạo độ căng cực đẹp trước khi giải quyết về G hoặc Em.', items: [{ name:'D7(#5)', vi:'Rê – Fa# – La# – Đô', notes:['D4','F#4','A#4','C5'] }, { name:'B7/D#', vi:'Rê# – Fa# – La – Si', notes:['D#4','F#4','A4','B4'] }] }
  },
  {
    day: 26, level: 'Nâng cao', title: 'Voicing 9th sang trọng: Cmaj9, Am9, Em(add9)',
    read: { title: 'Đọc hợp âm 4–5 nốt trên khuông nhạc', clef: 'treble', tip: 'Nhìn nhanh nốt thấp nhất và nốt cao nhất để định hình thế tay.', notes: ['E4','G4','B4','D5','C5','E5','G5','B5'] },
    finger: { title: 'Mô-típ ngũ cung 8va (Mr. Lawrence)', bpm: 88, tip: 'Giữ ngón 1 ở A4, ngón 3 ở D5, ngón 4 ở E5, ngón 5 ở G5.', seq: [{n:'D5',f:3},{n:'E5',f:4},{n:'D5',f:3},{n:'A4',f:1},{n:'D5',f:3},{n:'E5',f:4},{n:'G5',f:5},{n:'E5',f:4}] },
    chord: { title: 'Voicing Jazz/Ballad: Am9 & Em(add9)', tip: 'Âm thanh bay bổng, tinh tế như nhạc phim Nhật Bản.', items: [{ name:'Am9', vi:'La – Đô – Mi – Sol – Si', notes:['A3','C4','E4','B4'] }, { name:'Em(add9)', vi:'Mi – Fa# – Sol – Si', notes:['E4','F#4','G4','B4'] }] }
  },
  {
    day: 27, level: 'Nâng cao', title: 'Tăng tốc độ ngón (105 BPM) & Hanon tốc độ',
    read: { title: 'Thị tấu nhanh quãng cao G4 – C6', clef: 'treble', tip: 'C6 nằm trên 2 đường kẻ phụ phía trên Khóa Sol.', notes: ['G4','C5','E5','G5','A5','B5','C6','G5'] },
    finger: { title: 'Hanon tốc độ 105 BPM (Ngón đều như hạt ngọc)', bpm: 105, tip: 'Thả lỏng hoàn toàn cánh tay, chỉ dùng lực đầu ngón.', seq: [{n:'C4',f:1},{n:'E4',f:2},{n:'F4',f:3},{n:'G4',f:4},{n:'A4',f:5},{n:'G4',f:4},{n:'F4',f:3},{n:'E4',f:2},{n:'D4',f:1},{n:'F4',f:2},{n:'G4',f:3},{n:'A4',f:4}] },
    chord: { title: 'Chuyển hợp âm nhanh: Cmaj7 → Em7 → Fmaj7 → G6', tip: 'Giữ tối thiểu 2 nốt chung khi chuyển để tay không di chuyển nhiều.', items: [{ name:'Cmaj7', vi:'Đô – Mi – Sol – Si', notes:['C4','E4','G4','B4'] }, { name:'Em7', vi:'Mi – Sol – Si – Rê', notes:['E4','G4','B4','D5'] }, { name:'Fmaj7', vi:'Fa – La – Đô – Mi', notes:['F4','A4','C5','E5'] }] }
  },
  {
    day: 28, level: 'Nâng cao', title: 'Độc lập 2 tay & Đọc Bass chạy bậc (Walking Bass)',
    read: { title: 'Đọc Walking Bass Khóa Fa (C3 → D3 → E3 → F3 → G3)', clef: 'bass', tip: 'Bass đi liền bậc tạo cảm giác chuyển động không ngừng.', notes: ['C3','D3','E3','F3','F#3','G3','A3','B3'] },
    finger: { title: 'Tay trái Walking Bass Swing (108 BPM)', bpm: 108, tip: 'Đánh nốt bass tròn, chắc và đều 4 phách/ô.', seq: [{n:'G2',f:5},{n:'A2',f:4},{n:'B2',f:3},{n:'C3',f:2},{n:'C#3',f:3},{n:'D3',f:2},{n:'B2',f:3},{n:'G2',f:5}] },
    chord: { title: 'Chuỗi Bass nửa cung (Jingle Bell Rock)', tip: 'C → C#dim7 → G/D — điểm nhấn ăn tiền nhất bài!', items: [{ name:'C', vi:'Đô – Mi – Sol', notes:['C4','E4','G4'] }, { name:'C#dim7', vi:'Đô# – Mi – Sol – Si♭', notes:['C#4','E4','G4','A#4'] }, { name:'G/D', vi:'Rê – Sol – Si', notes:['D4','G4','B4'] }] }
  },
  {
    day: 29, level: 'Nâng cao', title: 'Kỹ thuật Chuyển giọng (Modulation C → D)',
    read: { title: 'Đọc chuyển tiếp từ giọng C sang giọng D (F#, C#)', clef: 'both', tip: 'Khi gặp hợp âm A7 ở cuối đoạn C, chuẩn bị sẵn ngón cho giọng D!', notes: ['C4','E4','G4','A4','C#5','D5','F#5','A5'] },
    finger: { title: 'Chạy gam nối liền C → D (110 BPM)', bpm: 110, tip: 'Giữ đều tốc độ khi chuyển từ phím trắng sang phím đen.', seq: [{n:'C4',f:1},{n:'D4',f:2},{n:'E4',f:3},{n:'G4',f:5},{n:'A4',f:1},{n:'C#5',f:3},{n:'D5',f:1},{n:'F#5',f:3}] },
    chord: { title: 'Cầu nối chuyển giọng: C → A7 → D', tip: 'Dùng hợp âm át A7 để đẩy cao trào lên 1 cung ở điệp khúc cuối!', items: [{ name:'C', vi:'Đô – Mi – Sol', notes:['C4','E4','G4'] }, { name:'A7', vi:'La – Đô# – Mi – Sol', notes:['A3','C#4','E4','G4'] }, { name:'D', vi:'Rê – Fa# – La', notes:['D4','F#4','A4'] }] }
  },
  {
    day: 30, level: 'Nâng cao', title: '🏆 Tốt nghiệp 30 Ngày — Thị tấu, Tốc độ & Hòa thanh tổng hợp',
    read: { title: 'Thử thách Thị tấu tổng hợp 2 khóa', clef: 'both', tip: 'Bấm chính xác toàn bộ 10 nốt trải dài từ G2 đến C6!', notes: ['G2','C3','E4','G4','B4','C5','D#5','F#5','A5','C6'] },
    finger: { title: 'Chạy tốc độ 115 BPM — Phối hợp mượt mà', bpm: 115, tip: 'Chúc mừng bạn đã hoàn thành hành trình 30 ngày luyện Piano bài bản!', seq: [{n:'C4',f:1},{n:'D4',f:2},{n:'E4',f:3},{n:'F4',f:1},{n:'G4',f:2},{n:'A4',f:3},{n:'B4',f:4},{n:'C5',f:5},{n:'G4',f:2},{n:'E4',f:1},{n:'C4',f:1}] },
    chord: { title: 'Vòng Hòa thanh Tổng kết: Cmaj7 → Am9 → Dm7 → G7 → C(add9)', tip: 'Bạn đã sẵn sàng tự đọc, phân tích và chơi bất kỳ bản nhạc nào!', items: [{ name:'Cmaj7', vi:'Đô – Mi – Sol – Si', notes:['C4','E4','G4','B4'] }, { name:'Am9', vi:'La – Đô – Mi – Si', notes:['A3','C4','E4','B4'] }, { name:'Dm7', vi:'Rê – Fa – La – Đô', notes:['D4','F4','A4','C5'] }, { name:'G7', vi:'Sol – Si – Rê – Fa', notes:['G3','B3','D4','F4'] }] }
  },
];
