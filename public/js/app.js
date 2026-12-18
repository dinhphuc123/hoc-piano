import { AudioEngine } from './audio.js';
import { MicPitchDetector } from './mic.js';
import { parseMidi } from './midi.js';
import { createSession } from './scoring.js';
import { renderStaffSvg, isWhiteKey } from './staff.js';
import {
  PITCHES,
  PIECES,
  TITLES,
  STAGES,
  CHORDS,
  THEORY,
  PHASES,
  WALTZ_SONG,
  isCourse,
  getCourseLesson,
  getCourseTask,
  getOriginalGroups,
} from './course.js';
import { SONG_LIBRARY, isLibrarySong, getLibrarySong } from './songs.js';
import {
  generateSightReading,
  TECHNIQUE_EXERCISES,
  isSightReading,
  isTechnique,
  getTechnique,
} from './practice.js';
import { generateAuralQuestion, computeGradeProgress } from './aural.js';
import { KEYS_12, SCALE_TYPES, MOTIONS, isScaleLab, generateScaleExercise } from './scales.js';
import { COURSE_12_WEEKS } from './course12.js';
import { ROOTS_12, CHORD_QUALITIES, buildChordVoicing } from './chords.js';

const $ = (id) => document.getElementById(id);
const CODES = 'awsedftgyhujkolp;';
const LABELS = [
  'Đô Đô♯ Rê Rê♯ Mi Fa Fa♯ Sol Sol♯ La La♯ Si',
  'C C♯ D D♯ E F F♯ G G♯ A A♯ B',
];
const noteName = (n) => LABELS[$('names').selectedIndex].split(' ')[n % 12] + Math.floor(n / 12 - 1);

// App state
let data = { done: [], best: {}, xp: 0, id: 1, ear: 0, tries: 0 };
try {
  Object.assign(data, JSON.parse(localStorage.getItem('plStudio1') || '{}'));
} catch {}

let imported = [];
let userSong = null;
let savedSongs = [];
let currentSavedSongId = null;
let sightSong = generateSightReading(1);
let scaleSong = generateScaleExercise(0, 'major', 'right');
let hand = 'right';
let wide = 36;
let low = 48;
let high = 83;
let unit = 1;
let baseKey = 60;
let step = 0;
let ready = false;

let s;
let state = 'idle';
let start = 0;
let paused = 0;
let frame = 0;
let cursor = 0;
let pulse = 0;
let last = -1;
let secret = null;
let staffIndex = -1;
let lap = 1;
let clickIndex = 0;
let accompEvents = [];
let accompCursor = 0;
let history = [];
let sectionMode = false;
let rounds = 1;
let waitingChord = false;
let pedal = false;
let keyboardPedal = false;
let midiPedal = false;
let timerG = 0;
let realMicIndex = 0;
let sightExamTimer = 0;
let auralQ = null;
let combo = 0;
let maxCombo = 0;

const buttons = [];
const centers = [];
const mouseKeys = new Set();

const audio = new AudioEngine();
audio.onVoiceOff = (n) => {
  if (buttons[n] && ![...audio.voices.values()].some((w) => w.n === n)) {
    buttons[n].classList.remove('lit', 'bad');
  }
};

const mode = () => $('mode').value;
const msg = (t) => ($('msg').textContent = t);
const info = (t) => ($('info').textContent = t);
const cleared = (id, j) => data.steps?.[id]?.includes(j);

const shortcut = (n) =>
  CODES[n - baseKey] || (hand === 'both' && n >= 36 && n <= 52 ? '1234567890-=[]\\,/'[n - 36] : '');

const target = (i) =>
  s.G[i].map((n) => noteName(n) + (shortcut(n) ? ' (' + shortcut(n).toUpperCase() + ')' : '')).join(' + ');

// Groups & timing
function filterTimedGroups(raw) {
  return raw
    .map((g) =>
      Object.assign(
        g.filter((n) => hand === 'both' || (hand === 'left' ? n < 60 : n >= 60)),
        { ms: g.ms, bar: g.bar, beat: g.beat, sig: g.sig, details: g.details }
      )
    )
    .filter((g) => g.length);
}

function transposeGroups(groups) {
  const shift = Number($('transpose')?.value) || 0;
  if (!shift) return groups;
  return groups.map((g) => {
    const shifted = g.map((n) => Math.max(21, Math.min(108, n + shift)));
    const details = g.details
      ? Object.fromEntries(g.map((n, idx) => [shifted[idx], g.details[n]]))
      : undefined;
    return Object.assign(shifted, { ms: g.ms, bar: g.bar, beat: g.beat, sig: g.sig, details });
  });
}

function getGroups(id) {
  let res;
  if (isCourse(id)) res = getCourseTask(id, step);
  else if (isLibrarySong(id)) res = filterTimedGroups(getLibrarySong(id).groups);
  else if (isSightReading(id)) res = filterTimedGroups(sightSong.groups);
  else if (isScaleLab(id)) res = filterTimedGroups(scaleSong.groups);
  else if (isTechnique(id)) res = filterTimedGroups(getTechnique(id).groups);
  else if (id === 42) res = filterTimedGroups(imported);
  else {
    const right = getOriginalGroups(id);
    res =
      hand === 'right'
        ? right
        : right.map((g) => {
            const left = g.map((n) => n - 24);
            return hand === 'left' ? left : left.concat(g);
          });
  }
  return transposeGroups(res);
}

function isTimedSong(id) {
  return id === 42 || isLibrarySong(id) || isSightReading(id) || isTechnique(id) || isScaleLab(id);
}

function buildAccompEvents(id, bpm, first, to) {
  if (hand === 'both' || !$('autoAccomp').checked) return [];
  const shift = Number($('transpose')?.value) || 0;
  const shiftNotes = (arr) => arr.map((n) => Math.max(21, Math.min(108, n + shift)));
  if (isCourse(id)) {
    const B = 60000 / bpm;
    const rows = getCourseLesson(id);
    const full = rows.flatMap(({ mel, bass }) =>
      step === 0
        ? mel.map((_, i) => (i === 0 ? shiftNotes(bass) : []))
        : step === 1
        ? mel.map((n) => shiftNotes([n]))
        : []
    );
    return full
      .slice(first, to)
      .map((notes, i) => ({ ms: i * B, notes, duration: B * 0.85, velocity: 70 }))
      .filter((e) => e.notes.length);
  }
  const raw = isLibrarySong(id)
    ? getLibrarySong(id).groups
    : isTechnique(id)
    ? getTechnique(id).groups
    : isSightReading(id)
    ? sightSong.groups
    : id === 42
    ? imported
    : null;
  if (!raw || !raw.length) return [];
  const scale = 100 / bpm;
  const activeGroups = getGroups(id).slice(first, to);
  if (!activeGroups.length) return [];
  const startMs = activeGroups[0].ms;
  const endMs = activeGroups.at(-1).ms + activeGroups.at(-1).beat * 2;
  return raw
    .filter((g) => g.ms >= startMs - 10 && g.ms <= endMs)
    .map((g) => {
      const notes = g.filter((n) => (hand === 'right' ? n < 60 : n >= 60));
      const dur = notes.length ? Math.max(...notes.map((n) => g.details?.[n]?.duration || g.beat * 0.8)) * scale : 0;
      return { ms: (g.ms - startMs) * scale, notes: shiftNotes(notes), duration: dur, velocity: 68 };
    })
    .filter((e) => e.notes.length);
}

function getRawClicks(id) {
  if (id === 42) return imported.clicks;
  if (isLibrarySong(id)) return getLibrarySong(id).groups.clicks;
  if (isSightReading(id)) return sightSong.groups.clicks;
  if (isScaleLab(id)) return scaleSong.groups.clicks;
  if (isTechnique(id)) return getTechnique(id).groups.clicks;
  return null;
}

// Audio & Pedal helpers
function updatePedal() {
  const active = pedal || keyboardPedal || midiPedal;
  $('pedal').setAttribute('aria-pressed', String(active));
  audio.setPedal(active);
}

function playNote(k, n, duration = 0, velocity = 95) {
  if (midiOutDevice && k !== 'click' && !String(k).startsWith('m')) {
    sendMidiOut(n, duration, velocity);
  } else {
    audio.play(k, n, duration, velocity);
  }
  if (buttons[n] && k !== 'click' && !String(k).startsWith('ear')) {
    buttons[n].classList.add('lit');
  }
}

function now() {
  return (audio.ensureContext().currentTime - start) * 1000;
}

function lift(k) {
  if (state === 'run') s.input('up', k, 0, now());
  audio.release(k);
}

function clearAll() {
  waitingChord = false;
  mouseKeys.clear();
  cancelAnimationFrame(frame);
  $('countOverlay').hidden = true;
  pedal = keyboardPedal = midiPedal = false;
  updatePedal();
  [...audio.voices.keys()].forEach((k) => audio.off(k));
  if (midiOutDevice) try { midiOutDevice.send([0xb0, 123, 0]); } catch {}
  buttons.forEach((b) => b?.classList.remove('hint', 'bad', 'lit'));
}

function press(k, n, velocity = 95, fromMic = false) {
  if (audio.sustained.has(k)) {
    audio.off(k);
    audio.sustained.delete(k);
  }
  if (state === 'demo' || state === 'paused' || state === 'done' || audio.voices.has(k)) return;
  if (state === 'idle' && mode() !== 'free') {
    if (mode() === 'beat') {
      msg('Nhấn Bắt đầu để đếm vào.');
      return;
    }
    begin();
  }
  const t = state === 'run' ? now() : 0;
  if (state === 'run' && mode() === 'beat' && t > s.end) {
    finish();
    return;
  }
  if (!fromMic) playNote(k, n, 0, velocity);
  else if (buttons[n]) buttons[n].classList.add('lit');

  if (state !== 'run') return;
  const r = s.input('down', k, n, t);
  waitingChord = r === 'hold';
  if (r === 'wrong') {
    combo = 0;
    $('combo').hidden = true;
    buttons[n]?.classList.add('bad');
    msg('Thử lại · ' + target(s.index));
    if (s.retries >= 2) s.G[s.index].forEach((x) => buttons[x]?.classList.add('hint'));
  }
  if (r === 'hold') msg('Giữ đủ các nốt đích. Dùng chuột thì bấm lần lượt từng nốt.');
  if (r === 'ok') {
    combo++;
    maxCombo = Math.max(maxCombo, combo);
    $('combo').hidden = combo < 2;
    $('combo').textContent = `🔥 Combo ×${combo}`;
    buttons.forEach((b) => b?.classList.remove('hint'));
    if (s.index === s.G.length) {
      finish();
      return;
    }
    msg('✓ Tiếp theo · ' + target(s.index));
    render(s.index);
  }
  if (mode() === 'beat') {
    const expected = s.G[Math.min(s.G.length - 1, Math.max(0, Math.floor(s.position(t))))];
    if (expected?.includes(n)) {
      combo++;
      maxCombo = Math.max(maxCombo, combo);
      $('combo').hidden = combo < 2;
      $('combo').textContent = `🔥 Combo ×${combo}`;
    } else {
      combo = 0;
      $('combo').hidden = true;
    }
  }
}

// Keyboard UI
function center(n = 60) {
  $('scroll').scrollLeft = Math.max(
    0,
    ((centers[n] ?? 50) / 100) * $('rack').offsetWidth - $('scroll').clientWidth / 2
  );
}

function mouseUp(k) {
  if (!mouseKeys.has(k)) {
    lift(k);
    return;
  }
  if (state === 'run' && mode() === 'wait' && s.G[s.index]?.length > 1 && waitingChord) return;
  for (const key of mouseKeys) lift(key);
  mouseKeys.clear();
}

function buildKeys() {
  $('keys').replaceChildren();
  buttons.length = centers.length = 0;
  wide = Number($('range').value) || 36;
  low = { 25: 60, 36: 48, 49: 36, 61: 36, 88: 21 }[wide];
  high = low + wide - 1;

  let min = 108;
  let max = 21;
  for (const g of s.G) {
    for (const n of g) {
      min = Math.min(min, n);
      max = Math.max(max, n);
    }
  }
  if (mode() !== 'free' && (min < low || max > high)) {
    if (hand === 'left' && wide === 25 && min >= 36 && max <= 60) {
      low = 36;
      high = 60;
    } else if (min >= 36 && max <= 84 && wide < 49) {
      wide = 49;
      low = 36;
      high = 84;
    } else {
      wide = 88;
      low = 21;
      high = 108;
    }
    $('range').value = String(wide);
  }

  baseKey = hand === 'left' && low <= 36 ? 36 : 60;
  let total = 0;
  for (let n = low; n <= high; n++) if (isWhiteKey(n)) total++;
  unit = 100 / total;
  $('rack').style.width = total * 40 + 'px';

  let w = 0;
  for (let n = low; n <= high; n++) {
    const b = document.createElement('button');
    const dark = !isWhiteKey(n);
    b.className = 'key' + (dark ? ' dark' : '');
    b.setAttribute('aria-label', noteName(n));
    if (dark) {
      b.style.left = (w - 0.31) * unit + '%';
      b.style.width = 0.62 * unit + '%';
      centers[n] = w * unit;
    } else {
      centers[n] = (w++ + 0.5) * unit;
    }
    b.innerHTML = (dark ? '' : noteName(n) + '<br>') + shortcut(n).toUpperCase();
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      const k = e.pointerType === 'mouse' ? 'mouse' + n : 'p' + e.pointerId;
      if (e.pointerType === 'mouse') mouseKeys.add(k);
      press(k, n);
    };
    b.onlostpointercapture = b.onpointerup = b.onpointercancel = (e) =>
      mouseUp(e.pointerType === 'mouse' ? 'mouse' + n : 'p' + e.pointerId);
    b.onclick = (e) => {
      if (e.detail === 0) {
        press('access' + n, n);
        setTimeout(() => lift('access' + n), 240);
      }
    };
    $('keys').append(b);
    buttons[n] = b;
  }
  center(mode() === 'free' ? 60 : s.G[0][0]);
}

function updateStaff(at) {
  $('staff').hidden = !$('sheet').checked || mode() === 'free';
  if (staffIndex === at) return;
  staffIndex = at;
  if ($('staff').hidden) return;
  $('staff').innerHTML = renderStaffSvg({
    s,
    at,
    isMidi: isTimedSong(data.id),
    targetLabel: target,
    showLabels: $('staffLabels').checked,
    noteLabel: (n) => LABELS[$('names').selectedIndex].split(' ')[n % 12],
  });
}

// A-B Loop & Coach
function bounds(total) {
  const limit = (v, fallback, max) => Math.min(max, Math.max(1, Math.floor(Number(v) || fallback)));
  const a = limit($('a').value, 1, total);
  const b = Math.max(a, limit($('b').value, total, total));
  $('a').max = $('b').max = total;
  $('a').value = a;
  $('b').value = b;
  sectionMode = !!$('slice').checked && mode() !== 'free';
  rounds = sectionMode ? limit($('rounds').value, 3, 10) : 1;
  if (sectionMode) $('rounds').value = rounds;
  return sectionMode ? [a - 1, b] : [0, total];
}

function clearRange() {
  $('slice').checked = false;
  $('a').value = 1;
  $('b').value = '';
  lap = 1;
  history = [];
}

function showCoach(r) {
  const box = $('coach');
  box.hidden = !r;
  if (!r) return;
  const stats = new Map();
  for (const n of r.notes) {
    if (!stats.has(n.bar)) stats.set(n.bar, { miss: 0, late: 0, early: 0, cost: 0 });
    const a = stats.get(n.bar);
    a.cost += 100 - n.points;
    if (!n.points) a.miss++;
    else if (n.delta > 50) a.late++;
    else if (n.delta < -50) a.early++;
  }
  const top = [...stats]
    .filter((x) => x[1].cost)
    .sort((a, b) => b[1].cost - a[1].cost)
    .slice(0, 4);

  box.innerHTML =
    '<b>Gợi ý luyện tập</b><br>' +
    (top.length
      ? 'Chọn ô nhịp để tập riêng 3 lượt.'
      : r.E
      ? 'Thử nhấc ngón trước khi nhấn lại.'
      : 'Các nốt đều nằm trong cửa sổ ±50 ms.') +
    (r.E ? ' Có ' + r.E + ' lần nhấn thừa.' : '') +
    (r.gradeDuration && (r.shortCount || r.longCount)
      ? `<br>Trường độ giữ phím: ${r.shortCount} nốt nhả sớm · ${r.longCount} nốt giữ quá lâu.`
      : '');

  for (const [bar, a] of top) {
    const b = document.createElement('button');
    b.textContent = `Ô ${bar} · Thiếu ${a.miss} · Sớm ${a.early} · Muộn ${a.late}`;
    b.onclick = () => {
      const i = s.bars.indexOf(bar);
      const j = s.bars.lastIndexOf(bar);
      $('a').value = s.first + i + 1;
      $('b').value = s.first + j + 1;
      $('rounds').value = 3;
      $('slice').checked = true;
      reset();
      begin();
    };
    box.append(b);
  }
}

// Persistence & Conflict-aware Sync
let syncQueue = Promise.resolve();
let isRemote = location.protocol.startsWith('http');

function updateDashboard() {
  $('journey').value = data.done.length;
  const d = $('days');
  d.replaceChildren();
  for (let i = 1; i <= 30; i++) {
    const b = document.createElement('button');
    b.textContent = i + (data.done.includes(i) ? ' ✓' : '');
    b.className = (data.done.includes(i) ? 'passed ' : '') + (data.id === i ? 'today' : '');
    b.onclick = () => {
      choose(i);
      $('dash').open = false;
    };
    d.append(b);
  }
  const log = data.log5 || [];
  const dates = new Set(log.map((x) => x.day));
  let streak = 0;
  const t = new Date();
  if (!dates.has(t.toDateString())) t.setDate(t.getDate() - 1);
  while (dates.has(t.toDateString())) {
    streak++;
    t.setDate(t.getDate() - 1);
  }
  const earPct = data.tries ? Math.round((100 * data.ear) / data.tries) + '%' : '—';
  $('kpis').innerHTML = [
    ['Tiến độ 30 ngày', `${data.done.length}/30`],
    ['Chuỗi ngày học', `${streak} ngày`],
    ['Tổng điểm XP', `${data.xp} XP`],
    ['Luyện tai', earPct],
  ]
    .map(([label, val]) => `<div class="kpi"><strong>${val}</strong><span>${label}</span></div>`)
    .join('');

  $('grades').innerHTML = computeGradeProgress(data)
    .map(
      (g) =>
        `<div class="grade-card"><header><strong>🎓 ${g.name}</strong><b>${g.pct}%</b></header><small>${g.desc}</small><progress max="100" value="${g.pct}"></progress></div>`
    )
    .join('');

  const todayKey = new Date().toISOString().slice(0, 10);
  const minsToday = Math.floor((data.practiceSec?.[todayKey] || 0) / 60);
  $('dailyGoal').textContent = `⏱ ${minsToday}/15p`;
  $('dailyGoal').classList.toggle('done', minsToday >= 15);
  $('status5').textContent = `${data.done.length}/30 bài đạt · ${streak} ngày liên tiếp · Luyện tai ${data.ear}/${data.tries} · ${data.xp} XP`;
  $('recent').textContent = log.length
    ? 'Lượt gần nhất\n' + log.slice(-5).reverse().map((x) => x.label).join('\n')
    : 'Kết quả sẽ hiện sau lượt tập đầu tiên.';
}

function syncToServer() {
  if (!ready || !isRemote) return;
  const body = JSON.stringify({ ...data, id: data.id === 42 ? 0 : data.id });
  syncQueue = syncQueue
    .then(async () => {
      const r = await fetch('/api/progress', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: body.length < 18000,
      });
      if (r.status === 409) {
        $('cloud').textContent = 'Xung đột tab · có bản lưu mới hơn';
        $('reloadSync').hidden = false;
        return;
      }
      if (!r.ok) throw Error();
      $('cloud').textContent = 'Đã lưu · SQLite';
      $('reloadSync').hidden = true;
    })
    .catch(() => {
      $('cloud').textContent = 'Chưa đồng bộ · kiểm tra máy chủ';
    });
}

function save() {
  data.updated = Date.now();
  updateDashboard();
  syncToServer();
  $('xp').textContent = `${data.done.length}/30 ngày · ${data.xp} XP`;
  $('storage').textContent =
    'PianoLab Studio 3.0 · PWA Offline · Âm tổng hợp Stereo · MIDI In/Out & Micro đa âm · Lưu SQLite / trình duyệt.';
  try {
    localStorage.setItem('plStudio1', JSON.stringify({ ...data, id: data.id === 42 ? 1 : data.id }));
  } catch {
    $('storage').textContent = 'Không lưu được lâu dài. Tiến độ chỉ còn trong phiên này.';
  }
}

$('reloadSync').onclick = async () => {
  try {
    const r = await fetch('/api/progress');
    if (!r.ok) throw Error();
    const saved = await r.json();
    if (saved) {
      Object.assign(data, saved);
      $('reloadSync').hidden = true;
      $('cloud').textContent = 'Đã tải lại · SQLite';
      choose(data.id || 1, true);
    }
  } catch {
    $('cloud').textContent = 'Không thể tải lại từ máy chủ';
  }
};

// Render Roll & Tips
function render(x, time) {
  const at = Math.max(0, Math.min(s.G.length, Math.floor(x)));
  const free = mode() === 'free' && state !== 'demo';
  let html = '';
  if (!free) {
    for (let j = Math.max(0, at - 1); j < Math.min(s.G.length, at + 7); j++) {
      const y = time === undefined ? (j - x) * 52 : ((s.times[j] - time) * 52) / s.B;
      for (const n of s.G[j]) {
        const h = Math.min(500, Math.max(8, (s.detail[j][n].duration * 52) / s.B));
        const bg = Math.abs(j - x) < 0.25 ? '#75e5c7' : n < 60 ? '#c3a2ff' : '#90cafa';
        html += `<i style="height:${h}px;width:${unit * 0.88}%;left:${centers[n] - unit * 0.44}%;bottom:${y}px;background:${bg}">${noteName(n)}</i>`;
      }
    }
  }
  $('roll').innerHTML = html;

  const idx = Math.min(s.G.length - 1, Math.max(0, time === undefined ? Math.ceil(x - 0.02) : Math.floor(x)));
  if (!free && idx !== staffIndex) {
    const n = s.G[idx][0];
    const pos = (centers[n] * $('rack').offsetWidth) / 100 - $('scroll').scrollLeft;
    if (pos < 10 || pos > $('scroll').clientWidth - 10) center(n);
  }
  updateStaff(idx);

  if (isCourse(data.id)) {
    Array.from($('changes').children).forEach((el, i) =>
      el.classList.toggle('current', i === Math.floor((s.first + idx) / 4))
    );
  }

  const g = s.G[idx];
  const fing = g.map((n, k) => {
    if (isCourse(data.id) && n < 60) return g.filter((x) => x < 60).length === 3 ? 'Trái ' + [5, 3, 1][k] : '';
    const i = PITCHES.indexOf(n < 60 ? n + 24 : n);
    return i >= 0 && i < 5 ? (n < 60 ? 'Trái ' + (5 - i) : 'Phải ' + (i + 1)) : '';
  });

  $('tips').textContent = free
    ? ''
    : `Nhóm ${s.first + idx + 1} · Ô ${s.bars[idx]} · ${g.sig || '4/4'} · ` +
      g.map((n) => `${noteName(n)} × ${Number(s.detail[idx][n].quarters.toFixed(2))}`).join(' + ') +
      ' (đơn vị nốt đen)' +
      ((!isCourse(data.id) || data.id <= 5 || step === 1) && !isTimedSong(data.id) && data.id !== 41 && fing.every(Boolean)
        ? ' · Ngón gợi ý ' + fing.join(', ')
        : '');

  $('progress').value = free ? 0 : at / s.G.length;
  $('count').textContent = free ? 'Tự do' : `${at} / ${s.G.length}`;
}

function lock(v) {
  for (const id of ['tempo', 'offset', 'mode', 'names', 'transpose', 'range', 'hand', 'slice', 'a', 'b', 'rounds', 'rampSpeed', 'whole']) {
    $(id).disabled = v;
  }
}

function reset(again = false) {
  if (again !== true) {
    lap = 1;
    history = [];
  }
  $('coach').hidden = true;
  clearAll();
  state = 'idle';
  lock(false);
  cursor = 0;
  last = -1;
  combo = 0;
  maxCombo = 0;
  $('combo').hidden = true;

  const id = data.id;
  const bpm = Math.max(36, Math.min(160, +$('tempo').value || 72));
  const offset = Math.max(-250, Math.min(250, +$('offset').value || 0));
  $('tempo').value = bpm;
  $('offset').value = offset;
  hand = $('hand').value || 'right';

  if (isTimedSong(id) && !getGroups(id).length) {
    hand = 'both';
    $('hand').value = hand;
    info('Bè đã chọn không có nốt. Đang hiển thị cả hai tay.');
  }

  $('speed').textContent = isTimedSong(id) ? 'Tempo %' : 'BPM';
  const allGroups = getGroups(id);
  const pair = bounds(allGroups.length);
  accompEvents = buildAccompEvents(id, bpm, pair[0], pair[1]);
  accompCursor = 0;
  s = createSession({
    groups: allGroups,
    clicks: getRawClicks(id),
    timed: isTimedSong(id),
    id,
    isCourse: isCourse(id),
    step,
    mode: mode(),
    bpm,
    offset,
    gradeDuration: $('gradeDur').checked,
    first: pair[0],
    to: pair[1],
  });

  $('lap').textContent = sectionMode ? `Lượt ${lap} / ${rounds}` : `Cả bài · ${s.G.length} nhóm`;
  staffIndex = -1;
  buildKeys();

  $('go').textContent = '▶ Bắt đầu';
  $('go').disabled = mode() === 'free';
  $('demo').textContent = '▷ Nghe mẫu';
  $('summary').hidden = $('next').hidden = true;

  $('sightBar').hidden = !isSightReading(id);
  $('scaleBar').hidden = !isScaleLab(id);
  $('countOverlay').hidden = true;

  if (isLibrarySong(id)) {
    const song = getLibrarySong(id);
    $('title').textContent = `${song.title} · ${song.composer}`;
    $('tag').textContent = `THƯ VIỆN BÀI HÁT · ${song.sig} · ${song.level.toUpperCase()}`;
    $('goal').textContent = song.desc + ' (100% là tốc độ gốc ' + song.bpm + ' BPM).';
  } else if (isSightReading(id)) {
    $('title').textContent = sightSong.title;
    $('tag').textContent = `THỊ TẤU · ${sightSong.sig} · ${sightSong.level.toUpperCase()}`;
    $('goal').textContent = sightSong.desc;
  } else if (isScaleLab(id)) {
    $('title').textContent = scaleSong.title;
    $('tag').textContent = `PHÒNG GAM & HỢP ÂM · ${scaleSong.sig}`;
    $('goal').textContent = scaleSong.desc;
  } else if (isTechnique(id)) {
    const tech = getTechnique(id);
    $('title').textContent = tech.title;
    $('tag').textContent = `KỸ THUẬT NGÓN · ${tech.sig} · ${tech.level.toUpperCase()}`;
    $('goal').textContent = tech.desc + ' (100% là tốc độ gốc ' + tech.bpm + ' BPM).';
  } else {
    $('title').textContent = $('lesson').selectedOptions[0]?.textContent || 'PianoLab Studio';
    $('tag').textContent = mode() === 'free' ? 'PIANO STUDIO' : 'PHÒNG TẬP · ' + (s.G[0].sig || '4/4');
    $('goal').textContent =
      mode() === 'free'
        ? 'Chơi tự do, không tính điểm.'
        : id === 41
        ? 'Giữ đồng thời ba phím của mỗi hợp âm.'
        : id > 7 && id <= 30
        ? 'Đạt 80 điểm ở chế độ Theo nhịp. Tốc độ gốc 72 BPM.'
        : id > 30
        ? 'Luyện từng câu hoặc thử sức theo nhịp.'
        : 'Chơi hết câu ở chế độ Chờ đúng. Dùng A S D F G cho năm ngón tay phải từ ngón cái.';
    if (mode() !== 'free' && (hand !== 'right' || id === 42)) {
      $('goal').textContent =
        id === 42
          ? 'MIDI · 100% là tốc độ gốc. Chấm lúc nhấn phím, không chấm thời gian giữ.'
          : hand === 'left'
          ? 'Giai điệu hạ hai quãng tám · A = Đô2.'
          : 'Chơi song song cách hai quãng tám · 1 = Đô2, A = Đô4.';
    }
  }

  $('guide').textContent =
    mode() === 'free'
      ? `A = ${noteName(baseKey)} · K = ${noteName(baseKey + 12)}`
      : s.G.slice(0, 24).map((_, i) => target(i)).join('  →  ') + (s.G.length > 24 ? ' …' : '');

  msg(mode() === 'free' ? 'Chạm phím để chơi.' : 'Nốt đầu · ' + target(0));
  showCourse();
  render(0);
  save();
}

function begin(demo = false, again = false) {
  audio.ensureContext();
  const resume = state === 'paused' && !demo;
  if (!resume && (state !== 'idle' || again)) reset(again);
  state = demo ? 'demo' : 'run';
  lock(true);
  $('go').disabled = demo;
  $('go').textContent = demo ? 'Đang nghe' : 'Ⅱ Tạm dừng';
  $('demo').textContent = demo ? '■ Dừng mẫu' : '▷ Nghe mẫu';

  const t = resume
    ? paused
    : demo
    ? -s.B
    : mode() === 'beat'
    ? -Math.min(12, Number(s.G[0].sig?.split('/')[0]) || 4) * s.B
    : 0;
  clickIndex = 0;
  while (clickIndex < s.clicks.length && s.clicks[clickIndex].ms < t) clickIndex++;
  accompCursor = 0;
  while (accompCursor < accompEvents.length && accompEvents[accompCursor].ms < t) accompCursor++;
  start = audio.ensureContext().currentTime - t / 1000;
  pulse = Math.ceil(t / s.B);
  last = -99;

  if (demo) msg('Nghe mẫu · Không tính điểm');
  else if (mode() === 'wait') msg('Chơi ' + target(s.index));
  loop();
}

function loop() {
  if (!['run', 'demo'].includes(state)) return;
  const t = now();
  const x = s.position(t);
  const j = Math.floor(x);

  if (state === 'demo') {
    if (t >= s.tail) {
      reset();
      msg('Đến lượt bạn.');
      return;
    }
    while (cursor < s.G.length && s.times[cursor] <= t) {
      const i = cursor++;
      for (const n of s.G[i]) {
        const a = s.detail[i][n];
        const left = a.duration - (t - s.times[i]);
        if (left > 0) playNote('demo' + n, n, left, a.velocity);
      }
    }
    render(x, t);
  } else {
    if (mode() === 'beat' && t > s.end) {
      finish();
      return;
    }
    if (mode() === 'wait' || t < 0) {
      const beat = Math.floor(t / s.B);
      if (beat >= pulse) {
        pulse = beat + 1;
        if ($('tick').checked) playNote('click', beat % 4 === 0 ? 91 : 84, 75);
      }
    } else {
      while (clickIndex < s.clicks.length && s.clicks[clickIndex].ms <= t) {
        const c = s.clicks[clickIndex++];
        if ($('tick').checked && t - c.ms < 90) playNote('click', c.accent ? 91 : 84, 75);
      }
    }
    if (mode() === 'beat') {
      while (accompCursor < accompEvents.length && accompEvents[accompCursor].ms <= t) {
        const ac = accompEvents[accompCursor++];
        if (t - ac.ms < 120) {
          for (const n of ac.notes) {
            if (midiOutDevice) sendMidiOut(n, ac.duration, ac.velocity);
            else audio.play('acc' + n, n, ac.duration, ac.velocity);
          }
        }
      }
      if (last !== j) {
        if (j < 0) {
          $('countOverlay').hidden = false;
          $('countNum').textContent = String(-j);
          $('countMeta').textContent = `${$('tempo').value} ${$('speed').textContent} · ${s.G[0].sig || '4/4'}`;
          msg('Đếm vào · ' + -j);
        } else {
          $('countOverlay').hidden = true;
          msg(`Ô nhịp ${s.bars[j]} · ${target(j)}`);
        }
        last = j;
      }
      render(x, t);
    }
  }
  frame = requestAnimationFrame(loop);
}

function pause() {
  stopG();
  if (state === 'demo') {
    reset();
    return;
  }
  if (state === 'run') {
    paused = now();
    clearAll();
    state = 'paused';
    $('go').textContent = '▶ Tiếp tục';
    msg('Đã tạm dừng.');
  } else {
    clearAll();
  }
}

function finish() {
  if (state !== 'run') return;
  clearAll();
  state = 'done';
  const { r, pass, qualified, errors } = s.result();
  const id = data.id;
  history.push(r ? r.S + ' điểm' : errors + ' lỗi');

  if (sectionMode && lap < rounds) {
    lap++;
    if ($('rampSpeed').checked) {
      $('tempo').value = String(Math.min(160, (+$('tempo').value || 72) + 5));
    }
    begin(false, true);
    return;
  }

  const key = [id, step, hand, mode(), $('tempo').value].join('/');
  const points = r ? r.S : 100;
  if (!sectionMode && qualified && id !== 42) {
    if (!data.awards) data.awards = {};
    if (!data.awards[key]) {
      data.xp += 10;
      data.awards[key] = true;
    }
    if (isCourse(id)) {
      data.steps ??= {};
      data.steps[id] ??= [];
      if (!cleared(id, step)) data.steps[id].push(step);
      if (data.steps[id].length === 4 && !data.done.includes(id)) data.done.push(id);
    }
  }
  if (!sectionMode && id !== 42 && (r || qualified)) {
    data.best[key] = Math.max(data.best[key] || 0, points);
  }
  data.log5 = [
    ...(data.log5 || []),
    {
      day: new Date().toDateString(),
      label: `${new Date().toLocaleString('vi-VN')} · ${$('title').textContent} · ${sectionMode ? 'A–B ' : ''}${history.join(' → ')}`,
    },
  ].slice(-500);

  save();
  render(s.G.length);
  $('go').textContent = '▶ Chơi lại';
  $('next').hidden = sectionMode || !qualified || id >= 41;

  const title =
    isCourse(id) && !sectionMode && qualified
      ? data.done.includes(id)
        ? 'Hoàn thành ngày ' + id
        : `Đạt bước ${step + 1} / 4`
      : sectionMode
      ? 'Đã tập đoạn A–B · ' + history.join(' → ')
      : qualified
      ? 'Đạt yêu cầu'
      : pass
      ? 'Đã tập xong · Cần đổi chế độ để đạt bài'
      : 'Chưa đạt · Hãy tập lại';

  msg(title);
  $('summary').hidden = false;
  const bars = r ? [...new Set(r.notes.filter((n) => n.grade !== 'Perfect').map((n) => n.bar))].slice(0, 12) : [];
  $('summary').innerHTML =
    `<b>${title}</b><br>` +
    (r
      ? `${r.S}/100 · ${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)} · Cao độ ${r.A.toFixed(1)}% · Nhịp ${r.T.toFixed(1)}/100` +
        (r.gradeDuration ? ` · Trường độ ${r.D.toFixed(1)}/100` : '') +
        '<br>' +
        ['Perfect', 'Great', 'Good', 'Miss']
          .map((g) => `${g} ${r.notes.filter((n) => n.grade === g).length}`)
          .join(' · ') +
        ` · Thừa ${r.E}` +
        (r.gradeDuration ? ` · Nhả sớm ${r.shortCount} · Giữ lâu ${r.longCount}` : '') +
        (bars.length ? '<br>Ô nhịp cần tập lại · ' + bars.join(', ') : '')
      : `Số lần nhấn sai · ${errors} · Không chấm thời gian`);

  showCoach(r);
  lock(false);
  showCourse();
}

// Course & Sidebar
let previewTimers = [];
function stopPreview() {
  previewTimers.forEach((id) => clearTimeout(id));
  previewTimers = [];
  for (const k of [...audio.voices.keys()]) if (String(k).startsWith('pv')) audio.off(k);
}

const LIB_KEY_MAP = { 100: 0, 101: 0, 102: 11, 103: 0, 104: 3, 105: 0, 106: 0, 107: 1, 201: 0, 202: 1, 203: 11, 204: 3, 205: 0, 206: 0, 207: 0, 208: 0, 209: 0, 210: 0 };

function renderLibraryHub() {
  const q = ($('libSearch').value || '').trim().toLowerCase();
  const cat = $('libCat').value;
  const lvl = $('libLvl').value;
  const favs = new Set(data.favorites || []);

  const items = [
    ...SONG_LIBRARY.map((sg) => ({
      id: sg.id,
      title: sg.title,
      sub: sg.composer,
      level: sg.level,
      sig: sg.sig,
      bpm: sg.bpm,
      desc: sg.desc,
      cat: sg.id === 105 || sg.id === 106 ? 'folk' : 'classic',
      groups: sg.groups,
    })),
    ...TECHNIQUE_EXERCISES.map((ex) => ({
      id: ex.id,
      title: ex.title,
      sub: ex.category,
      level: ex.level,
      sig: ex.sig,
      bpm: ex.bpm,
      desc: ex.desc,
      cat: 'tech',
      groups: ex.groups,
    })),
  ].filter((it) => {
    if (cat === 'fav' && !favs.has(it.id)) return false;
    if (cat !== 'all' && cat !== 'fav' && it.cat !== cat) return false;
    if (lvl !== 'all' && it.level !== lvl) return false;
    if (q && !`${it.title} ${it.sub} ${it.desc}`.toLowerCase().includes(q)) return false;
    return true;
  });

  if (!items.length) {
    $('libGrid').innerHTML = '<p>Không tìm thấy bài phù hợp. Thử đổi từ khóa hoặc bộ lọc.</p>';
    return;
  }

  $('libGrid').innerHTML = items
    .map((it) => {
      const kIdx = LIB_KEY_MAP[it.id] ?? 0;
      const isFav = favs.has(it.id);
      return `<div class="lib-card">
        <div class="lib-card-head">
          <div><h3>${it.title}</h3><small>${it.sub}</small></div>
          <button class="fav-btn ${isFav ? 'on' : ''}" data-fav="${it.id}" aria-label="Yêu thích">${isFav ? '★' : '☆'}</button>
        </div>
        <div class="lib-badges">
          <span>${it.level}</span>
          <span>Giọng ${KEYS_12[kIdx].name.split(' ')[0]}</span>
          <span>Nhịp ${it.sig}</span>
          <span>${it.bpm} BPM</span>
        </div>
        <small>${it.desc}</small>
        <div class="lib-actions">
          <button data-pv="${it.id}">▷ Nghe thử</button>
          <button data-warm="${kIdx}">🔥 Khởi động</button>
          <button class="lib-play" data-open="${it.id}">▶ Tập ngay</button>
        </div>
      </div>`;
    })
    .join('');
}

function renderCourse12() {
  const doneSet = new Set(data.c12Done || []);
  const pct = Math.round((100 * doneSet.size) / 48);
  $('course12View').innerHTML =
    `<p><b>Tiến độ khóa 12 tuần: ${doneSet.size} / 48 bài (${pct}%)</b></p>` +
    COURSE_12_WEEKS.map(
      (w) =>
        `<div class="c12-week"><h3>${w.title}</h3>` +
        w.lessons
          .map((l) => {
            const ok = doneSet.has(l.n);
            return `<div class="c12-row"><button class="c12-check ${ok ? 'done' : ''}" data-c12-toggle="${l.n}" aria-label="Đánh dấu hoàn thành">${ok ? '✓' : ''}</button><span><b>Lesson ${l.n}</b> · ${l.title}</span><button data-c12-go="${l.target}">▶ Tập</button></div>`;
          })
          .join('') +
        '</div>'
    ).join('');
}

function renderChordDict() {
  const v = buildChordVoicing(+$('chRoot').value, $('chQual').value, +$('chInv').value);
  const startMidi = 60;
  const endMidi = 84;
  const whites = [];
  for (let m = startMidi; m <= endMidi; m++) if (isWhiteKey(m)) whites.push(m);
  const wUnit = 100 / whites.length;
  let whiteHtml = '';
  let blackHtml = '';
  let wIdx = 0;
  for (let m = startMidi; m <= endMidi; m++) {
    const active = v.notes.includes(m);
    if (isWhiteKey(m)) {
      whiteHtml += `<i class="${active ? 'right' : ''}">${noteName(m)}</i>`;
      wIdx++;
    } else {
      const leftPct = (wIdx - 0.32) * wUnit;
      blackHtml += `<u class="${active ? 'right' : ''}" style="left:${leftPct}%;width:${wUnit * 0.64}%"></u>`;
    }
  }
  $('chCard').innerHTML =
    `<h3>${v.title}</h3>` +
    `<p><b>Công thức bậc:</b> ${v.formula} · <b>Các nốt:</b> ${v.notes.map(noteName).join(' – ')}</p>` +
    `<div class="octG"><div>${whiteHtml}${blackHtml}</div></div>`;
  return v;
}

function openChordDict() {
  pause();
  stopPreview();
  document.body.classList.add('onboard');
  $('day0').hidden = true;
  $('libraryView').hidden = true;
  $('course12View').hidden = true;
  $('chordView').hidden = false;
  $('tag').textContent = 'TRA CỨU HỢP ÂM · 12 GIỌNG × 10 LOẠI × THẾ ĐẢO';
  $('title').textContent = 'Từ điển Hợp âm tương tác';
  $('goal').textContent = 'Chọn nốt gốc, loại hợp âm và thế đảo để xem chính xác vị trí phím và nghe thử.';
  renderChordDict();
}

function openCourse12() {
  pause();
  stopPreview();
  document.body.classList.add('onboard');
  $('day0').hidden = true;
  $('libraryView').hidden = true;
  $('chordView').hidden = true;
  $('course12View').hidden = false;
  $('tag').textContent = 'LỘ TRÌNH 12 TUẦN · 48 BÀI THỰC HÀNH';
  $('title').textContent = 'Khóa học Piano Đệm hát & Trữ tình 12 Tuần';
  $('goal').textContent = '4 bài/tuần: Lý thuyết → Kỹ thuật → Hợp âm → Jazz, Bolero, 3/4, Jazz Ballad, Slow, Rumba & Bossa Nova.';
  renderCourse12();
}

function openLibraryHub() {
  pause();
  stopPreview();
  document.body.classList.add('onboard');
  $('day0').hidden = true;
  $('course12View').hidden = true;
  $('chordView').hidden = true;
  $('libraryView').hidden = false;
  $('tag').textContent = 'THƯ VIỆN BÀI NHẠC & KỸ THUẬT';
  $('title').textContent = 'Khám phá Thư viện';
  $('goal').textContent = 'Tìm bài theo thể loại, cấp độ, nghe thử nhanh hoặc khởi động đúng giọng trước khi tập.';
  renderLibraryHub();
}

function openDay0() {
  pause();
  stopPreview();
  document.body.classList.add('onboard');
  $('libraryView').hidden = true;
  $('course12View').hidden = true;
  $('chordView').hidden = true;
  $('day0').hidden = false;
  $('tag').textContent = 'NHẬP MÔN · DÀNH CHO NGƯỜI MỚI HOÀN TOÀN';
  $('title').textContent = 'Ngày 0 · Bắt đầu từ số 0';
  $('goal').textContent = '4 kiến thức nền tảng trước khi đặt tay lên đàn thật (mất 2 phút).';
  document.querySelectorAll('#road .sel').forEach((el) => el.classList.remove('sel'));
  document.querySelector('#road [data-day="day0"]')?.classList.add('sel');
}

function choose(i, resume = false) {
  stopPreview();
  document.body.classList.remove('onboard');
  $('day0').hidden = true;
  $('libraryView').hidden = true;
  $('course12View').hidden = true;
  $('chordView').hidden = true;
  clearRange();
  $('next').textContent = 'Bài sau →';
  if (isCourse(i)) {
    data.id = i;
    $('lesson').value = String(i);
    const missing = PHASES.findIndex((_, j) => !cleared(i, j));
    selectStep(resume && Number.isInteger(data.phase) ? data.phase : missing < 0 ? 0 : missing);
    return;
  }
  step = 0;
  if (isLibrarySong(i) || isSightReading(i) || isTechnique(i) || isScaleLab(i)) {
    currentSavedSongId = null;
    $('hand').value =
      (isSightReading(i) && +$('sightLevel').value < 3) || (isScaleLab(i) && $('scaleMotion').value === 'right')
        ? 'right'
        : 'both';
    $('tempo').value = 100;
    $('mode').value = 'wait';
  } else {
    if (i !== 42) currentSavedSongId = null;
    $('hand').value = i === 42 ? 'both' : 'right';
    if (i === 42) $('tempo').value = 100;
    else if (isTimedSong(data.id)) $('tempo').value = 72;
    $('mode').value = i >= 8 && i <= 30 ? 'beat' : 'wait';
  }
  data.id = i;
  if ($('lesson').querySelector(`option[value="${i}"]`)) $('lesson').value = String(i);
  reset();
}

function selectStep(j) {
  clearRange();
  step = j;
  data.phase = j;
  $('mode').value = j === 3 ? 'beat' : 'wait';
  $('hand').value = ['right', 'left', 'both', 'both'][j];
  $('tempo').value = data.id < 8 ? 48 : data.id < 22 ? 56 : [60, 60, 60, 60, 60, 60, 52, 60, 72][data.id - 22];
  reset();
}

function showCourse() {
  realUI();
  const id = data.id;
  const inClass = isCourse(id);

  // Build sidebar: Day 0 + 30-day roadmap + 8-song library
  const day0Btn = `<button class="${document.body.classList.contains('onboard') ? 'sel' : ''}" data-day="day0"><span>00</span>Bắt đầu từ số 0</button>`;
  const roadHtml =
    '<h4>00 · Nhập môn</h4>' +
    day0Btn +
    TITLES.map(
      (t, i) =>
        (i % 7 === 0 ? `<h4>${STAGES[i / 7]}</h4>` : '') +
        `<button class="${!document.body.classList.contains('onboard') && id === i + 1 ? 'sel' : ''}" data-day="${i + 1}"><span>${String(i + 1).padStart(2, '0')}</span>${t}${data.done.includes(i + 1) ? ' ✓' : ''}</button>`
    ).join('');

  const libraryHtml =
    '<h4>♫ Thư viện bài hát</h4>' +
    SONG_LIBRARY.map(
      (song) =>
        `<button class="${id === song.id ? 'sel' : ''}" data-day="${song.id}"><span>♫</span>${song.title}</button>`
    ).join('');

  const practiceHtml =
    '<h4>🎯 Luyện kỹ thuật & Thị tấu</h4>' +
    `<button class="${id === 220 ? 'sel' : ''}" data-day="220"><span>🎹</span>Phòng Gam & Hợp âm (12 giọng)</button>` +
    `<button class="${id === 200 ? 'sel' : ''}" data-day="200"><span>🎲</span>Thị tấu (Sight-Reading)</button>` +
    TECHNIQUE_EXERCISES.map(
      (ex) => `<button class="${id === ex.id ? 'sel' : ''}" data-day="${ex.id}"><span>⚡</span>${ex.title}</button>`
    ).join('');

  const savedHtml = savedSongs.length
    ? '<h4>💾 Bài MIDI của tôi</h4>' +
      savedSongs
        .map(
          (sg) =>
            `<div class="saved-row"><button class="${id === 42 && currentSavedSongId === sg.id ? 'sel' : ''}" data-saved="${sg.id}"><span>♪</span>${sg.name}</button><button class="del-song" data-del="${sg.id}" title="Xóa bài">✕</button></div>`
        )
        .join('')
    : '';

  $('road').innerHTML = roadHtml + libraryHtml + practiceHtml + savedHtml;
  $('course').hidden = !inClass;
  $('hand').disabled = inClass || $('hand').disabled;
  $('mode').disabled = inClass || $('mode').disabled;
  if (!inClass) return;

  $('steps').innerHTML = PHASES.map(
    (p, j) => `<button data-phase="${j}" class="${step === j ? 'sel' : ''}"><em>${cleared(id, j) ? '✓' : j + 1}</em>${p}</button>`
  ).join('');

  const rows = getCourseLesson(id);
  $('goal').textContent = [
    'Nghe mẫu, rồi chơi từng nốt bằng tay phải. A S D F G tương ứng Đô Rê Mi Fa Sol.',
    id < 15
      ? 'Tay trái nhấn rồi nhả nốt gốc 4 lần mỗi ô. Dùng phím ghi bên dưới tên hợp âm.'
      : 'Đặt ngón út, giữa, cái theo thứ tự từ thấp lên cao. Nhấn cùng lúc ba nốt rồi nhả, lặp 4 lần mỗi ô.',
    'Nhấn phần đệm cùng nốt đầu mỗi ô, rồi nhả tay trái và chơi ba nốt còn lại bằng tay phải.',
    'Đợi bốn phách đếm vào. Đánh phần đệm ở phách 1 và giai điệu ở cả bốn phách. Đạt ít nhất 80 điểm để qua bước.',
  ][step];

  $('changes').innerHTML = rows
    .map(
      ({ c, bass }, i) =>
        `<button data-bar="${i}"><b>${c}</b> ${bass.map(noteName).join(' · ')}<small>${
          step === 0 ? 'Nghe hợp âm' : bass.map((n) => shortcut(n).toUpperCase()).join(' + ')
        }</small></button>`
    )
    .join('');

  $('lessonTip').textContent =
    [...new Set(rows.map((r) => THEORY[r.c]))].join('   /   ') +
    (id >= 15 ? ' · Dùng thế đảo để bàn tay ít di chuyển.' : ' · Nghe cả hợp âm bằng cách bấm tên hợp âm.');

  $('theory6').textContent =
    id < 6
      ? 'C được tạo từ bậc 1, 3, 5 của gam Đô trưởng. Đệm Đô ở phách đầu để cảm nhận điểm tựa.'
      : id < 9
      ? 'G tạo cảm giác chờ đợi. Thử nghe G rồi C để nhận ra cảm giác kết câu.'
      : id < 15
      ? 'Am dùng La, Đô, Mi. So với C, hai hợp âm cùng có Đô và Mi. F dùng Fa, La, Đô.'
      : id < 22
      ? 'Thế đảo giữ nguyên các nốt nhưng đổi nốt thấp nhất. G/D = Rê Sol Si, Am/C = Đô Mi La, F/C = Đô Fa La.'
      : 'Vòng đệm của Bên hiên nhà là C – G – Am – F | C – G – F – C. Đếm 1 2 3 4, đổi hợp âm đúng phách 1. Cuối bài về C để khép câu.';

  $('guide').textContent = rows.map(({ c, mel }) => `${c}  ${mel.map(noteName).join(' – ')}`).join('   |   ');
  $('next').textContent = data.done.includes(id)
    ? id === 30
      ? 'Chơi lại tác phẩm'
      : 'Ngày tiếp →'
    : 'Bước tiếp →';
}

// Real Piano Mode (GloriaKeys) — Fixed octave range, black keys highlight, 2-hand fingering, 4 beat lights, XP award, and Mic support
function getFingerForNote(n, group) {
  if (n < 60) {
    const leftNotes = group.filter((x) => x < 60).sort((a, b) => a - b);
    if (leftNotes.length === 3) return [5, 3, 1][leftNotes.indexOf(n)] || '';
    return 5; // single bass root note: pinky (5)
  }
  const idx = PITCHES.indexOf(n);
  if (idx >= 0 && idx < 5) return idx + 1;
  if (idx === 5) return 5;
  return '';
}

function setBeatLight(beatIdx, isCountIn = false) {
  const spans = document.querySelectorAll('#beatLights span');
  spans.forEach((sp, i) => {
    sp.classList.toggle('on', !isCountIn && i === beatIdx);
    sp.classList.toggle('countin', isCountIn && i === beatIdx);
  });
}

function stopG() {
  clearTimeout(timerG);
  timerG = 0;
  for (const k of [...audio.voices.keys()]) if (String(k).startsWith('gl')) audio.off(k);
  document.querySelectorAll('#notesG .on').forEach((e) => e.classList.remove('on'));
  setBeatLight(-1);
  $('beatG').textContent = 'Sẵn sàng';
}

function mapKeys(notes) {
  const groups = getCourseTask(data.id, step);
  const allNotes = groups.flat();
  const hasRight = step !== 1;
  const hasLeft = step !== 0;
  const sections = [];

  if (hasLeft) {
    const leftNotes = allNotes.filter((n) => n < 60);
    const minL = Math.min(36, ...(leftNotes.length ? leftNotes : [36]));
    const maxL = Math.max(47, ...(leftNotes.length ? leftNotes : [47]));
    sections.push({ label: 'Tay trái', side: 'left', from: minL, to: maxL });
  }
  if (hasRight) {
    const rightNotes = allNotes.filter((n) => n >= 60);
    const minR = Math.min(60, ...(rightNotes.length ? rightNotes : [60]));
    const maxR = Math.max(71, ...(rightNotes.length ? rightNotes : [71]));
    sections.push({ label: 'Tay phải', side: 'right', from: minR, to: maxR });
  }

  $('mapG').innerHTML = sections
    .map(({ label, side, from, to }) => {
      const startMidi = Math.floor(from / 12) * 12;
      const endMidi = Math.max(startMidi + 11, to);
      const whites = [];
      for (let m = startMidi; m <= endMidi; m++) if (isWhiteKey(m)) whites.push(m);
      const wUnit = 100 / whites.length;

      let whiteHtml = '';
      let blackHtml = '';
      let wIdx = 0;
      for (let m = startMidi; m <= endMidi; m++) {
        if (isWhiteKey(m)) {
          const active = notes.includes(m);
          const f = active ? getFingerForNote(m, notes) : '';
          whiteHtml += `<i class="${active ? side : ''}">${noteName(m)}${f ? `<small>Ngón ${f}</small>` : ''}</i>`;
          wIdx++;
        } else {
          const leftPct = (wIdx - 0.32) * wUnit;
          blackHtml += `<u class="${notes.includes(m) ? side : ''}" style="left:${leftPct}%;width:${wUnit * 0.64}%"></u>`;
        }
      }
      return `<div class="octG"><b>${label} · ${noteName(startMidi)}–${noteName(endMidi)}</b><div>${whiteHtml}${blackHtml}</div></div>`;
    })
    .join('');
}

function realUI() {
  stopG();
  realMicIndex = 0;
  const id = data.id;
  const real = isCourse(id) && data.real !== false;
  document.body.classList.toggle('real', real);
  $('switchG').hidden = !isCourse(id);
  $('switchG').textContent = real ? 'Dùng MIDI / đàn ảo' : 'Tập trên đàn thật';
  if (!real) return;

  const rows = getCourseLesson(id);
  $('goal').textContent = [
    'Tay phải chơi từng nốt, mỗi nốt một phách. Nghe mẫu trước, sau đó thử đánh theo tiếng đếm hoặc bật 🎙 Micro.',
    id < 15
      ? 'Tay trái đánh nốt gốc bốn lần mỗi ô. Nhả nhẹ sau mỗi phách.'
      : 'Tay trái nhấn đồng thời các nốt ghi cùng một ô bằng ngón út, giữa và cái. Nhả và lặp lại bốn lần.',
    'Ở phách 1, đánh tay trái cùng tay phải rồi nhả. Ba phách còn lại chỉ chơi giai điệu tay phải.',
    'Đếm 1 – 2 – 3 – 4. Giữ tốc độ đều qua chỗ đổi hợp âm. Tập đến khi chơi trọn câu hai lần liên tiếp.',
  ][step];

  const pref = data.training?.[id + '-' + step] || {};
  $('bpmG').value = pref.bpm || $('tempo').value;
  $('segmentG').innerHTML =
    '<option value="0">Cả bài</option>' +
    (rows.length > 1 ? rows.map((r, i) => `<option value="${i + 1}">Ô ${i + 1} · ${r.c}</option>`).join('') : '');
  $('segmentG').value = pref.bar || 0;
  $('repeatG').value = pref.repeat || 1;

  $('notesG').innerHTML = rows
    .map(
      ({ c, mel, bass }, i) =>
        `<div class="measure"><b>Ô ${i + 1} · ${c}</b>` +
        mel
          .map((n, j) => {
            const rFinger = getFingerForNote(n, [n]);
            const lFingers = bass.length === 3 ? '5-3-1' : '5';
            const fingerText =
              step === 0
                ? rFinger ? `Phải · Ngón ${rFinger}` : ''
                : step === 1
                ? `Trái · Ngón ${lFingers}`
                : !j
                ? `Trái ${lFingers}${rFinger ? ` · Phải ${rFinger}` : ''}`
                : rFinger ? `Phải · Ngón ${rFinger}` : '';
            return (
              `<div class="slot"><small>Phách ${j + 1}${step > 1 && !j ? ' · ⚡ Khớp 2 tay' : ''}</small>` +
              (step !== 1 ? `<strong>${noteName(n)}</strong>` : '') +
              (step === 1 || (step > 1 && !j) ? `<span>${bass.map(noteName).join(' + ')}</span>` : '') +
              (fingerText ? `<em>${fingerText}</em>` : '') +
              '</div>'
            );
          })
          .join('') +
        '</div>'
    )
    .join('');

  $('placeG').textContent =
    step === 0 && id <= 5
      ? 'Tìm nhóm hai phím đen gần giữa đàn. Phím trắng ngay bên trái nhóm này là Đô giữa (C4). Đặt ngón cái lên Đô, rồi lần lượt ngón 2–5 lên Rê, Mi, Fa, Sol.'
      : step === 0
      ? 'Tay phải chơi quanh Đô giữa (C4). Xem trước nốt cao nhất rồi chọn vị trí tay thoải mái.'
      : 'Đô2 (C2) thấp hơn Đô giữa hai quãng tám. Chữ xanh tím chỉ phần tay trái. Bấm tên hợp âm phía trên để nghe.';

  previewBar();
  $('doneG').textContent = step === 3 ? 'Tôi đã chơi trọn câu →' : 'Tôi đã tập được →';
}

function previewBar() {
  const bar = +$('segmentG').value;
  document.querySelectorAll('#notesG .measure').forEach((m, i) => (m.hidden = !!bar && i !== bar - 1));
  $('doneG').hidden = !!bar;
  const firstIdx = Math.max(0, bar - 1) * 4;
  realMicIndex = firstIdx;
  mapKeys(getCourseTask(data.id, step)[firstIdx]);
}

function playG(playMode) {
  stopG();
  audio.ensureContext();
  const beat = 60000 / Math.max(30, Math.min(160, +$('bpmG').value || 60));
  const startT = audio.ensureContext().currentTime;
  const slots = [...document.querySelectorAll('#notesG .slot')];
  const groups = getCourseTask(data.id, step);
  const bar = +$('segmentG').value;
  const first = Math.max(0, bar - 1) * 4;
  const len = bar ? 4 : groups.length;
  const total = +$('repeatG').value;
  let round = 1;
  let sample = !!playMode;
  let i = sample ? 0 : -4;
  let ticks = 0;

  function tick() {
    if (i >= len) {
      if (playMode === 'echo' && sample) {
        sample = false;
        i = -4;
      } else if (round < total) {
        round++;
        sample = !!playMode;
        i = sample ? 0 : -4;
      } else {
        stopG();
        $('beatG').textContent = `Xong ${total} lượt${bar ? ' · Chọn Cả bài để hoàn thành bước' : ''}`;
        return;
      }
    }
    const pos = first + i;
    $('beatG').textContent = `${round}/${total} · ${
      i < 0 ? 'Đếm vào ' + (i + 5) : `${sample ? 'Nghe' : 'Đánh'} · Ô ${1 + Math.floor(pos / 4)} · Phách ${(i % 4) + 1}`
    }`;
    document.querySelectorAll('#notesG .on').forEach((el) => el.classList.remove('on'));
    if (!sample) playNote('click', i % 4 === 0 ? 91 : 84, 65);
    if (i >= 0) {
      setBeatLight(i % 4, false);
      slots[pos].classList.add('on');
      mapKeys(groups[pos]);
      if (sample) groups[pos].forEach((n) => playNote('gl' + n, n, beat * 0.76));
    } else {
      setBeatLight(i + 4, true);
      mapKeys(groups[first]);
    }
    i++;
    ticks++;
    timerG = setTimeout(tick, Math.max(0, ticks * beat - (audio.ensureContext().currentTime - startT) * 1000));
  }
  tick();
}

// Mic Pitch Detector integration (YIN monophonic + FFT Chroma polyphonic chords)
const mic = new MicPitchDetector({
  getExpectedNotes() {
    if (document.body.classList.contains('real')) {
      const groups = getCourseTask(data.id, step);
      return groups[realMicIndex] || [];
    }
    return state === 'run' && s?.G?.[s.index] ? s.G[s.index] : [];
  },
  onMeter(rms, detectedMidi, cents, isChord) {
    $('micFill').style.width = Math.min(100, rms * 600) + '%';
    if (isChord) {
      $('micNote').textContent = 'Hợp âm ✓';
      $('micCents').textContent = 'Đã khớp đa âm';
    } else if (detectedMidi !== null) {
      $('micNote').textContent = noteName(detectedMidi);
      $('micCents').textContent = (cents >= 0 ? '+' : '') + cents + ' cents';
    } else {
      $('micNote').textContent = '—';
      $('micCents').textContent = 'Đang lắng nghe...';
    }
  },
  onChordMatch(notes) {
    if (document.body.classList.contains('real')) {
      const groups = getCourseTask(data.id, step);
      const slots = [...document.querySelectorAll('#notesG .slot')];
      const bar = +$('segmentG').value;
      const first = Math.max(0, bar - 1) * 4;
      const end = bar ? first + 4 : groups.length;
      slots[realMicIndex]?.classList.add('hit');
      slots.forEach((el) => el.classList.remove('on'));
      realMicIndex++;
      if (realMicIndex < end) {
        slots[realMicIndex]?.classList.add('on');
        mapKeys(groups[realMicIndex]);
        $('beatG').textContent = `✓ Đúng hợp âm · Tiếp: Ô ${1 + Math.floor(realMicIndex / 4)} Phách ${(realMicIndex % 4) + 1}`;
      } else {
        $('beatG').textContent = '✓ Hoàn thành đoạn qua Micro!';
        realMicIndex = first;
      }
      return;
    }
    notes.forEach((n) => press('mic-' + n, n, 95, true));
    setTimeout(() => notes.forEach((n) => { lift('mic-' + n); buttons[n]?.classList.remove('lit', 'bad'); }), 180);
  },
  onNoteOn(midi) {
    if (document.body.classList.contains('real')) {
      const groups = getCourseTask(data.id, step);
      const slots = [...document.querySelectorAll('#notesG .slot')];
      const bar = +$('segmentG').value;
      const first = Math.max(0, bar - 1) * 4;
      const end = bar ? first + 4 : groups.length;
      if (realMicIndex < first || realMicIndex >= end) realMicIndex = first;
      const expected = groups[realMicIndex];
      if (expected && expected.includes(midi)) {
        slots[realMicIndex]?.classList.add('hit');
        slots.forEach((el) => el.classList.remove('on'));
        realMicIndex++;
        if (realMicIndex < end) {
          slots[realMicIndex]?.classList.add('on');
          mapKeys(groups[realMicIndex]);
          $('beatG').textContent = `✓ Đúng ${noteName(midi)} · Tiếp: Ô ${1 + Math.floor(realMicIndex / 4)} Phách ${(realMicIndex % 4) + 1}`;
        } else {
          $('beatG').textContent = '✓ Hoàn thành đoạn qua Micro!';
          realMicIndex = first;
        }
      }
      return;
    }
    press('mic-' + midi, midi, 95, true);
  },
  onNoteOff(midi) {
    if (!document.body.classList.contains('real')) {
      lift('mic-' + midi);
      buttons[midi]?.classList.remove('lit', 'bad');
    }
  },
});

async function toggleMic() {
  if (mic.active) {
    mic.stop();
    $('micBtn').setAttribute('aria-pressed', 'false');
    $('micBtn').textContent = '🎙 Micro';
    $('micBar').hidden = true;
    return;
  }
  try {
    mic.setSensitivity($('micSens').value);
    await mic.start();
    $('micBtn').setAttribute('aria-pressed', 'true');
    $('micBtn').textContent = '🎙 Đang thu';
    $('micBar').hidden = false;
  } catch (err) {
    msg(err.message || 'Không mở được micro.');
  }
}

// Event Listeners
$('micBtn').onclick = toggleMic;
$('micStop').onclick = toggleMic;
$('micSens').oninput = () => mic.setSensitivity($('micSens').value);

$('preset').onchange = () => {
  audio.setPreset($('preset').value);
  data.preset = $('preset').value;
  save();
};

$('road').onclick = (e) => {
  const del = e.target.closest('[data-del]');
  if (del) {
    deleteSavedSong(+del.dataset.del);
    return;
  }
  const savedBtn = e.target.closest('[data-saved]');
  if (savedBtn) {
    openSavedSong(+savedBtn.dataset.saved);
    $('sidebar').classList.remove('open');
    return;
  }
  const b = e.target.closest('[data-day]');
  if (b) {
    if (b.dataset.day === 'day0') openDay0();
    else choose(+b.dataset.day);
    $('sidebar').classList.remove('open');
  }
};

// Day 0 interactive audio demos (notes, chords, meters, tempos, color chords)
$('day0').onclick = (e) => {
  const noteBtn = e.target.closest('[data-d0-note]');
  if (noteBtn) { playNote('d0n', +noteBtn.dataset.d0Note, 1100); return; }
  const chordBtn = e.target.closest('[data-d0-chord]');
  if (chordBtn) { CHORDS[chordBtn.dataset.d0Chord].forEach((n) => playNote('d0c' + n, n, 1200)); return; }
  const notesBtn = e.target.closest('[data-d0-notes]');
  if (notesBtn) { notesBtn.dataset.d0Notes.split(',').forEach((n) => playNote('d0m' + n, +n, 1400)); return; }
  const meterBtn = e.target.closest('[data-d0-meter]');
  if (meterBtn) {
    const m = meterBtn.dataset.d0Meter;
    const accents = {
      '2/4': [91, 84],
      '3/4': [91, 84, 84],
      '4/4': [91, 84, 88, 84],
      '6/8': [91, 84, 84, 88, 84, 84],
      '3/2': [91, 84, 84],
    }[m];
    const gap = m === '6/8' ? 320 : m === '3/2' ? 780 : 520;
    accents.forEach((pitch, idx) => setTimeout(() => playNote('click', pitch, 70), idx * gap));
    return;
  }
  const openBtn = e.target.closest('[data-d0-open]');
  if (openBtn) {
    choose(+openBtn.dataset.d0Open);
    return;
  }
  const tempoBtn = e.target.closest('[data-d0-tempo]');
  if (tempoBtn) {
    const gap = 60000 / +tempoBtn.dataset.d0Tempo;
    [0, 1, 2, 3].forEach((b) => setTimeout(() => playNote('click', b === 0 ? 91 : 84, 70), b * gap));
  }
};
$('d0BeatBtn').onclick = () => {
  [0, 1, 2, 3].forEach((b) => setTimeout(() => playNote('click', b === 0 ? 91 : 84, 70), b * 650));
};
$('startDay1').onclick = () => choose(1);

$('sightLevel').onchange = () => {
  clearInterval(sightExamTimer);
  $('sightTimer').textContent = '';
  sightSong = generateSightReading(+$('sightLevel').value);
  choose(200);
};
$('sightNew').onclick = () => {
  clearInterval(sightExamTimer);
  $('sightTimer').textContent = '';
  sightSong = generateSightReading(+$('sightLevel').value);
  choose(200);
};
$('sightExam').onclick = () => {
  clearInterval(sightExamTimer);
  sightSong = generateSightReading(+$('sightLevel').value);
  choose(200);
  let left = 30;
  $('sightTimer').textContent = `Đọc trước: ${left}s`;
  msg('Thi thử Thị tấu: Đọc khuông nhạc trong 30 giây, chưa chạm phím...');
  sightExamTimer = setInterval(() => {
    left--;
    if (left > 0) {
      $('sightTimer').textContent = `Đọc trước: ${left}s`;
    } else {
      clearInterval(sightExamTimer);
      $('sightTimer').textContent = '▶ Bắt đầu đánh!';
      $('mode').value = 'beat';
      reset();
      begin();
    }
  }, 1000);
};
$('gradeDur').onchange = () => reset();
$('steps').onclick = (e) => {
  const b = e.target.closest('[data-phase]');
  if (b) selectStep(+b.dataset.phase);
};
$('changes').onclick = (e) => {
  const b = e.target.closest('[data-bar]');
  if (!b) return;
  pause();
  const c = getCourseLesson(data.id)[+b.dataset.bar].c;
  CHORDS[c].forEach((n) => playNote('ch' + n, n, 1100));
  msg(THEORY[c]);
};
$('menu').onclick = () => $('sidebar').classList.toggle('open');
$('studio6').onclick = () => {
  choose(0);
  $('mode').value = 'free';
  reset();
  $('sidebar').classList.remove('open');
};
$('openLibBtn').onclick = () => {
  openLibraryHub();
  $('sidebar').classList.remove('open');
};
$('openC12Btn').onclick = () => {
  openCourse12();
  $('sidebar').classList.remove('open');
};
$('openChordBtn').onclick = () => {
  openChordDict();
  $('sidebar').classList.remove('open');
};
ROOTS_12.forEach((r, idx) => $('chRoot').add(new Option(r.name, String(idx))));
CHORD_QUALITIES.forEach((q) => $('chQual').add(new Option(q.name, q.id)));
for (const elId of ['chRoot', 'chQual', 'chInv']) {
  $(elId).onchange = () => {
    const v = renderChordDict();
    v.notes.forEach((n) => playNote('chd' + n, n, 1200));
  };
}
$('chPlay').onclick = () => {
  const v = renderChordDict();
  v.notes.forEach((n) => playNote('chd' + n, n, 1300));
};
$('chArp').onclick = () => {
  const v = renderChordDict();
  v.notes.forEach((n, idx) => setTimeout(() => playNote('cha' + n, n, 900), idx * 240));
};
$('course12View').onclick = (e) => {
  const tog = e.target.closest('[data-c12-toggle]');
  if (tog) {
    const n = +tog.dataset.c12Toggle;
    data.c12Done ??= [];
    const idx = data.c12Done.indexOf(n);
    if (idx >= 0) data.c12Done.splice(idx, 1);
    else data.c12Done.push(n);
    save();
    renderCourse12();
    return;
  }
  const go = e.target.closest('[data-c12-go]');
  if (go) {
    if (go.dataset.c12Go === 'day0') openDay0();
    else choose(+go.dataset.c12Go);
  }
};
for (const id of ['libSearch', 'libCat', 'libLvl']) {
  $(id).oninput = $(id).onchange = renderLibraryHub;
}
$('libGrid').onclick = (e) => {
  const fav = e.target.closest('[data-fav]');
  if (fav) {
    const id = +fav.dataset.fav;
    data.favorites ??= [];
    const idx = data.favorites.indexOf(id);
    if (idx >= 0) data.favorites.splice(idx, 1);
    else data.favorites.push(id);
    save();
    renderLibraryHub();
    return;
  }
  const warm = e.target.closest('[data-warm]');
  if (warm) {
    const kIdx = +warm.dataset.warm;
    $('scaleKey').value = String(kIdx);
    scaleSong = generateScaleExercise(kIdx, $('scaleType').value, $('scaleMotion').value);
    choose(220);
    return;
  }
  const open = e.target.closest('[data-open]');
  if (open) {
    choose(+open.dataset.open);
    return;
  }
  const pv = e.target.closest('[data-pv]');
  if (pv) {
    stopPreview();
    const id = +pv.dataset.pv;
    const g = (isLibrarySong(id) ? getLibrarySong(id) : getTechnique(id))?.groups;
    if (!g) return;
    const sample = g.slice(0, 8);
    const t0 = sample[0].ms;
    sample.forEach((notes, idx) => {
      previewTimers.push(
        setTimeout(() => {
          notes.forEach((n) => playNote('pv' + idx + '-' + n, n, (notes.details?.[n]?.duration || 400) * 0.9, 85));
        }, notes.ms - t0)
      );
    });
  }
};

// Populate lesson dropdown
for (let i = 0; i <= 41; i++) {
  $('lesson').add(
    new Option(
      i === 0
        ? 'Giai điệu đầu tiên'
        : i <= 30
        ? `Ngày ${i} · ${TITLES[i - 1]}`
        : i === 41
        ? 'Hợp âm C – F – G – C'
        : PIECES[i - 31],
      String(i)
    )
  );
}
for (const song of SONG_LIBRARY) {
  $('lesson').add(new Option(`♫ ${song.title} (${song.composer})`, String(song.id)));
}

$('lesson').onchange = () => choose(+$('lesson').value);
$('next').onclick = () => {
  if (!isCourse(data.id)) return choose(data.id + 1);
  const missing = PHASES.findIndex((_, j) => !cleared(data.id, j));
  if (missing >= 0) selectStep(missing);
  else if (data.id === 30) selectStep(3);
  else choose(data.id + 1);
};
$('go').onclick = () => (state === 'run' ? pause() : begin());
$('demo').onclick = () => (state === 'demo' ? reset() : begin(true));
for (const id of ['mode', 'tempo', 'offset', 'names', 'transpose']) {
  $(id).onchange = () => {
    reset();
    buildEarChoices();
  };
}
// Populate Scale Lab selects
KEYS_12.forEach((k, idx) => $('scaleKey').add(new Option(k.name, String(idx))));
SCALE_TYPES.forEach((t) => $('scaleType').add(new Option(t.name, t.id)));
MOTIONS.forEach((m) => $('scaleMotion').add(new Option(m.name, m.id)));
for (const elId of ['scaleKey', 'scaleType', 'scaleMotion']) {
  $(elId).onchange = () => {
    scaleSong = generateScaleExercise(+$('scaleKey').value, $('scaleType').value, $('scaleMotion').value);
    choose(220);
  };
}

$('reset').onclick = () => reset();
$('vol').oninput = () => audio.setVolume($('vol').value / 100);
$('clickVol').oninput = () => audio.setClickVolume($('clickVol').value / 100);
$('hideKeys').onchange = () => ($('keys').hidden = $('hideKeys').checked);

window.onkeydown = (e) => {
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (document.body.classList.contains('real')) {
    if (e.code === 'Space') { e.preventDefault(); timerG ? stopG() : playG(false); }
    else if (e.key === 'Enter') { e.preventDefault(); playG(true); }
    else if (e.key.toLowerCase() === 'e') { e.preventDefault(); playG('echo'); }
    return;
  }
  if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    keyboardPedal = true;
    updatePedal();
    return;
  }
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
  for (let n = low; n <= high; n++) {
    if (shortcut(n) === e.key.toLowerCase()) {
      e.preventDefault();
      press(e.code, n);
      return;
    }
  }
};
window.onkeyup = (e) => {
  if (e.code === 'Space') {
    keyboardPedal = false;
    updatePedal();
  }
  lift(e.code);
};
window.onblur = pause;
document.onvisibilitychange = () => {
  if (document.hidden) pause();
};

// International Aural Tests (note, chord, interval, meter)
function playAuralQuestion(q) {
  if (!q) return;
  pause();
  if (q.playStyle === 'chord') {
    q.notes.forEach((n) => playNote('ear' + n, n, 1200));
  } else if (q.playStyle === 'arpeggio') {
    q.notes.forEach((n, idx) => setTimeout(() => playNote('ear' + idx, n, 700), idx * 520));
  } else if (q.playStyle === 'meter') {
    q.accents.forEach((p, idx) => setTimeout(() => playNote('click', p, 70), idx * 460));
  } else {
    playNote('ear', q.notes[0], 850);
  }
}

function buildEarChoices() {
  $('choices').replaceChildren();
  const list = auralQ
    ? auralQ.choices
    : PITCHES.slice(0, 7).map((n) => ({ id: String(n), label: noteName(n) }));
  for (const c of list) {
    const b = document.createElement('button');
    b.textContent = c.label;
    b.onclick = () => answerEar(c.id);
    $('choices').append(b);
  }
}

function answerEar(choiceId) {
  if (!auralQ) return;
  data.tries++;
  const ok = choiceId === auralQ.answerId;
  if (ok) {
    data.ear++;
    data.xp += 2;
  }
  $('question').textContent = `${ok ? '✓ Chính xác! ' : 'Đáp án: ' + auralQ.answerLabel + ' · '}${data.ear}/${data.tries} câu đúng`;
  auralQ = null;
  save();
}

$('earMode').onchange = () => {
  auralQ = null;
  $('question').textContent = 'Bấm "Câu mới" để bắt đầu chế độ ' + $('earMode').selectedOptions[0].textContent + '.';
  $('choices').replaceChildren();
};
$('new').onclick = () => {
  auralQ = generateAuralQuestion($('earMode').value, noteName);
  $('question').textContent = 'Hãy lắng nghe và chọn đáp án bên dưới:';
  buildEarChoices();
  playAuralQuestion(auralQ);
};
$('again').onclick = () => playAuralQuestion(auralQ);
$('answer').onclick = () => answerEar(null);

// Daily 15-minute practice timer
let tickCounter = 0;
setInterval(() => {
  if (document.hidden) return;
  const active = state === 'run' || Boolean(timerG) || mic.active;
  if (!active) return;
  const todayKey = new Date().toISOString().slice(0, 10);
  data.practiceSec ??= {};
  data.practiceSec[todayKey] = (data.practiceSec[todayKey] || 0) + 1;
  tickCounter++;
  const mins = Math.floor(data.practiceSec[todayKey] / 60);
  $('dailyGoal').textContent = `⏱ ${mins}/15p`;
  $('dailyGoal').classList.toggle('done', mins >= 15);
  if (tickCounter % 30 === 0) save();
}, 1000);

$('range').onchange = $('autoAccomp').onchange = () => reset();
$('hand').onchange = $('whole').onclick = () => {
  clearRange();
  reset();
};
for (const id of ['a', 'b', 'rounds', 'slice']) {
  $(id).onchange = () => {
    if (id !== 'slice') $('slice').checked = true;
    reset();
  };
}
$('center').onclick = () => center();
$('pedal').onclick = () => {
  pedal = !pedal;
  updatePedal();
  $('pedal').blur();
};
$('sheet').onchange = $('staffLabels').onchange = () => {
  staffIndex = -1;
  updateStaff(Math.min(s.G.length - 1, s.index));
};
$('staff').onclick = (e) => {
  const hit = e.target.closest('g[data-i]');
  if (hit && state !== 'run' && state !== 'demo') {
    const g = s.G[+hit.dataset.i];
    g.forEach((n) => playNote('preview' + n, n, s.detail[+hit.dataset.i][n].duration, s.detail[+hit.dataset.i][n].velocity));
    msg('Nghe riêng · ' + g.map(noteName).join(' + '));
  }
};

// Saved MIDI Songs API helpers
async function refreshSavedSongs() {
  if (!isRemote) return;
  try {
    const r = await fetch('/api/songs');
    if (r.ok) {
      savedSongs = await r.json();
      showCourse();
    }
  } catch {}
}

function serializeParsedMidi(g) {
  return {
    clicks: g.clicks || [],
    groups: g.map((notes) => ({
      notes: [...notes],
      ms: notes.ms,
      bar: notes.bar,
      beat: notes.beat,
      sig: notes.sig,
      details: notes.details,
    })),
  };
}

function deserializeParsedMidi(payload) {
  const out = payload.groups.map((item) =>
    Object.assign([...item.notes], {
      ms: item.ms,
      bar: item.bar,
      beat: item.beat,
      sig: item.sig,
      details: item.details,
    })
  );
  out.clicks = payload.clicks || [];
  return out;
}

async function openSavedSong(songId) {
  try {
    const r = await fetch('/api/songs/' + songId);
    if (!r.ok) throw Error('Không tải được bài MIDI');
    const row = await r.json();
    const g = deserializeParsedMidi(row.data);
    currentSavedSongId = row.id;
    userSong = g;
    loadSong(g, row.name);
    info(`Đã mở "${row.name}" từ SQLite (${g.length} nhóm nốt).`);
  } catch (err) {
    info(err.message);
  }
}

async function deleteSavedSong(songId) {
  try {
    const r = await fetch('/api/songs/' + songId, { method: 'DELETE' });
    if (r.ok) {
      if (currentSavedSongId === songId) {
        currentSavedSongId = null;
        choose(1);
      }
      await refreshSavedSongs();
    }
  } catch {}
}

// File MIDI & Samples & Web MIDI
$('file').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    if (f.size > 5242880) throw Error('Tệp vượt 5 MB');
    const g = parseMidi(await f.arrayBuffer());
    const cleanName = f.name.replace(/\.(mid|midi)$/i, '');
    userSong = g;
    currentSavedSongId = null;
    if (isRemote) {
      const r = await fetch('/api/songs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, data: serializeParsedMidi(g) }),
      });
      if (r.ok) {
        const created = await r.json();
        currentSavedSongId = created.id;
        await refreshSavedSongs();
      }
    }
    loadSong(g, cleanName);
    $('waltz').textContent = 'Thử nhịp 3/4';
    info(`${f.name} · ${g.length} nhóm nốt · Đã lưu vào SQLite.`);
  } catch (err) {
    info(err.message);
  } finally {
    e.target.value = '';
  }
};

$('samples').onchange = async (e) => {
  try {
    const count = await audio.loadSamples([...e.target.files]);
    info(`Đã nạp ${count} mẫu âm cho phiên này.`);
  } catch (err) {
    info(err.message);
  } finally {
    e.target.value = '';
  }
};

let midiAccess;
let midiDevice;
let midiOutDevice = null;

function sendMidiOut(n, duration = 0, velocity = 95) {
  if (!midiOutDevice || n < 21 || n > 108) return;
  const v = Math.min(127, Math.max(1, Math.round(velocity)));
  try {
    midiOutDevice.send([0x90, n, v]);
    setTimeout(() => {
      try { midiOutDevice?.send([0x80, n, 0]); } catch {}
    }, Math.max(80, duration || 450));
  } catch {}
}

function selectMidiOut() {
  if (midiOutDevice) try { midiOutDevice.send([0xb0, 123, 0]); } catch {}
  midiOutDevice = midiAccess?.outputs.get($('midiOut').value) || null;
  info(midiOutDevice ? 'Phát tiếng ra đàn: ' + midiOutDevice.name : 'Phát tiếng ra loa máy tính.');
}

function onMidiMessage(e) {
  if (document.body.classList.contains('real')) return;
  const [status, n, v] = e.data;
  const cmd = status >> 4;
  const k = 'm' + (status & 15) + '-' + n;
  if (cmd === 11 && n === 64) {
    midiPedal = v >= 64;
    updatePedal();
  }
  if (n < 21 || n > 108) return;
  if (cmd === 9 && v) press(k, n, v);
  else if (cmd === 8 || cmd === 9) lift(k);
}

function selectMidiDevice() {
  pause();
  if (midiDevice) midiDevice.onmidimessage = null;
  midiDevice = midiAccess?.inputs.get($('devices').value);
  if (midiDevice) {
    midiDevice.onmidimessage = onMidiMessage;
    info('Đang dùng ' + midiDevice.name);
  } else {
    info('Đang dùng đàn ảo.');
  }
}

function refreshMidi() {
  const old = midiDevice?.id;
  $('devices').replaceChildren(new Option('Đàn ảo', ''));
  for (const d of midiAccess.inputs.values()) {
    if (d.state !== 'disconnected') $('devices').add(new Option(d.name, d.id));
  }
  if (old) {
    $('devices').value = old;
    if (!midiAccess.inputs.has(old) || midiAccess.inputs.get(old).state === 'disconnected') {
      $('devices').value = '';
      selectMidiDevice();
      info('Đã ngắt đàn. Đã chuyển sang đàn ảo.');
    } else if (midiDevice !== midiAccess.inputs.get(old)) {
      selectMidiDevice();
    }
  }
  const oldOut = midiOutDevice?.id;
  $('midiOut').replaceChildren(new Option('Loa máy tính', ''));
  for (const d of midiAccess.outputs.values()) {
    if (d.state !== 'disconnected') $('midiOut').add(new Option(d.name, d.id));
  }
  if (oldOut && midiAccess.outputs.has(oldOut) && midiAccess.outputs.get(oldOut).state !== 'disconnected') {
    $('midiOut').value = oldOut;
    midiOutDevice = midiAccess.outputs.get(oldOut);
  } else if (oldOut) {
    midiOutDevice = null;
  }
}

$('devices').onchange = selectMidiDevice;
$('midiOut').onchange = selectMidiOut;
$('connect').onclick = async () => {
  try {
    audio.ensureContext();
    if (!navigator.requestMIDIAccess) {
      throw Error('Trình duyệt hoặc ngữ cảnh hiện tại không hỗ trợ Web MIDI. Vẫn dùng được đàn ảo.');
    }
    midiAccess = await navigator.requestMIDIAccess({ sysex: false });
    midiAccess.onstatechange = refreshMidi;
    refreshMidi();
    info(midiAccess.inputs.size ? 'Chọn đàn trong danh sách.' : 'Chưa thấy đàn MIDI.');
  } catch (err) {
    info(err.message);
  }
};

function loadSong(g, label) {
  imported = g;
  let opt = $('lesson').querySelector('option[value="42"]');
  if (!opt) {
    opt = new Option(label, '42');
    $('lesson').add(opt);
  }
  opt.textContent = label;
  $('hand').value = 'both';
  $('range').value = '88';
  choose(42);
}

$('waltz').onclick = () => {
  if (imported.length && imported !== WALTZ_SONG) userSong = imported;
  if (imported === WALTZ_SONG && userSong) {
    loadSong(userSong, 'MIDI cá nhân');
    $('waltz').textContent = 'Thử nhịp 3/4';
    return;
  }
  loadSong(WALTZ_SONG, 'Vũ khúc nhỏ · 3/4');
  $('waltz').textContent = userSong ? 'Về MIDI cá nhân' : 'Thử nhịp 3/4';
};

// Real piano controls
for (const key of ['segmentG', 'repeatG', 'bpmG']) {
  $(key).onchange = () => {
    stopG();
    const bpm = Math.min(160, Math.max(30, Number($('bpmG').value) || 60));
    $('bpmG').value = bpm;
    data.training ??= {};
    data.training[data.id + '-' + step] = { bar: +$('segmentG').value, repeat: +$('repeatG').value, bpm };
    previewBar();
    save();
  };
}
$('notesG').onclick = (e) => {
  const el = e.target.closest('.slot');
  if (!el) return;
  stopG();
  audio.ensureContext();
  const pos = [...document.querySelectorAll('#notesG .slot')].indexOf(el);
  const g = getCourseTask(data.id, step)[pos];
  el.classList.add('on');
  mapKeys(g);
  g.forEach((n) => playNote('gl' + n, n, 1050));
  $('beatG').textContent = `Ô ${1 + Math.floor(pos / 4)} · Phách ${(pos % 4) + 1}`;
};
$('echoG').onclick = () => playG('echo');
$('listenG').onclick = () => playG(true);
$('practiceG').onclick = () => playG(false);
$('stopG').onclick = stopG;
$('switchG').onclick = () => {
  data.real = data.real === false;
  selectStep(step);
};
$('doneG').onclick = () => {
  stopG();
  const id = data.id;
  data.steps ??= {};
  data.steps[id] ??= [];
  data.awards ??= {};
  const awardKey = `real/${id}/${step}`;
  if (!data.awards[awardKey]) {
    data.xp += 10;
    data.awards[awardKey] = true;
  }
  if (!cleared(id, step)) {
    data.steps[id].push(step);
    data.log5 = [
      ...(data.log5 || []),
      { label: `Tự xác nhận · Ngày ${id} · ${PHASES[step]} (+10 XP)`, day: new Date().toDateString() },
    ].slice(-500);
  }
  if (data.steps[id].length === 4 && !data.done.includes(id)) data.done.push(id);
  save();
  if (step < 3) selectStep(step + 1);
  else if (data.done.includes(id) && id < 30) choose(id + 1);
  else if (!data.done.includes(id)) selectStep(PHASES.findIndex((_, j) => !cleared(id, j)));
  else {
    reset();
    $('beatG').textContent = 'Hoàn thành bài biểu diễn';
  }
};

// UI toggles
$('backupBtn').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `pianolab-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
};
$('restoreFile').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const parsed = JSON.parse(await f.text());
    if (!Array.isArray(parsed.done) || !Number.isFinite(parsed.xp) || typeof parsed.best !== 'object') {
      throw Error('Tệp sao lưu không hợp lệ.');
    }
    data = { ...parsed, updated: Date.now() };
    save();
    choose(data.id || 1, true);
    msg('Đã khôi phục tiến độ thành công.');
  } catch (err) {
    msg(err.message || 'Không đọc được tệp sao lưu.');
  } finally {
    e.target.value = '';
  }
};
function applyTheme(t) {
  const dark = t === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('themeBtn').textContent = dark ? '☀' : '🌙';
}
$('themeBtn').onclick = () => {
  data.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(data.theme);
  save();
};
$('options').onclick = () => ($('tools').hidden = !$('tools').hidden);
$('statsBtn').onclick = () => ($('dash').open = !$('dash').open);
$('focusBtn').onclick = () => {
  const active = document.body.classList.toggle('focus');
  $('focusBtn').textContent = active ? 'Thoát tập trung' : 'Tập trung';
  center();
};
document.addEventListener('click', (e) => {
  if (!e.target.closest('#sidebar,#menu')) $('sidebar').classList.remove('open');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    $('sidebar').classList.remove('open');
    $('tools').hidden = true;
    if (document.body.classList.contains('focus')) $('focusBtn').click();
  }
});

// Boot
async function boot() {
  if (isRemote) {
    try {
      const r = await fetch('/api/progress');
      if (r.status === 404) {
        isRemote = false;
        $('cloud').textContent = 'Lưu trên trình duyệt';
      } else {
        if (!r.ok) throw Error();
        const saved = await r.json();
        if (saved && (!data.updated || saved.updated >= data.updated)) {
          Object.assign(data, saved);
        }
        $('cloud').textContent = 'Đã kết nối · SQLite';
      }
    } catch {
      isRemote = false;
      $('cloud').textContent = 'Lưu trên trình duyệt';
    }
  }
  if (data.preset) {
    $('preset').value = data.preset;
    audio.setPreset(data.preset);
  }
  applyTheme(data.theme || 'light');
  ready = true;
  buildEarChoices();
  await refreshSavedSongs();
  const validId =
    Number.isInteger(data.id) &&
    ((data.id >= 0 && data.id <= 41) || isLibrarySong(data.id) || isSightReading(data.id) || isTechnique(data.id) || isScaleLab(data.id))
      ? data.id
      : 1;
  choose(validId, true);
  $('road .sel')?.scrollIntoView({ block: 'nearest' });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
}

boot();
