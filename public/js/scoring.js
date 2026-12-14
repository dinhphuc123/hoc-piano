export function score(targets, events, offset = 0, gradeDuration = false) {
  if (!targets.length || !Number.isFinite(offset) || Math.abs(offset) > 250) {
    throw RangeError('Dữ liệu lượt tập không hợp lệ');
  }
  const notes = targets
    .map(({ midi, ms, bar, duration }, i) => ({
      midi,
      ms,
      bar,
      duration: duration || 500,
      i,
      grade: 'Miss',
      points: 0,
      durPoints: 0,
      durGrade: null,
    }))
    .sort((a, b) => a.ms - b.ms);

  const extra = [];
  const held = new Set();
  const activeMatches = new Map();
  const pending = new Map();

  for (const n of notes) {
    if (!Number.isFinite(n.ms) || !Number.isInteger(n.midi) || n.midi < 0 || n.midi > 127) {
      throw RangeError('Nốt đích không hợp lệ');
    }
    if (!pending.has(n.midi)) pending.set(n.midi, []);
    pending.get(n.midi).push(n);
  }

  const cursor = new Map();
  for (const e of [...events].sort((a, b) => a.ms - b.ms)) {
    if (e.source !== 'user' || !Number.isFinite(e.ms)) continue;
    const key = e.key ?? e.midi;
    const t = e.ms - offset;

    if (e.type === 'up' || e.velocity === 0) {
      held.delete(key);
      const match = activeMatches.get(key);
      if (match) {
        activeMatches.delete(key);
        const heldMs = Math.max(10, t - match.downMs);
        const ratio = heldMs / Math.max(80, match.note.duration);
        if (ratio >= 0.6 && ratio <= 1.55) {
          match.note.durPoints = 100;
          match.note.durGrade = 'ok';
        } else if (ratio < 0.6) {
          match.note.durPoints = Math.max(30, Math.round((ratio / 0.6) * 80));
          match.note.durGrade = 'short';
        } else {
          match.note.durPoints = Math.max(40, Math.round((1.55 / ratio) * 85));
          match.note.durGrade = 'long';
        }
      }
      continue;
    }

    if (e.type !== 'down' || held.has(key) || e.repeat) continue;
    held.add(key);

    const q = pending.get(e.midi) || [];
    let j = cursor.get(e.midi) || 0;
    let best = null;
    while (j < q.length && (q[j].ms < t - 150 || q[j].points)) j++;
    cursor.set(e.midi, j);

    for (; j < q.length && q[j].ms <= t + 150; j++) {
      const n = q[j];
      if (!n.points && (!best || Math.abs(t - n.ms) < Math.abs(t - best.ms))) {
        best = n;
      }
    }
    if (!best) {
      extra.push(e);
      continue;
    }
    best.delta = t - best.ms;
    const d = Math.abs(best.delta);
    best.points = d <= 50 ? 100 : d <= 100 ? 85 : 70;
    best.grade = d <= 50 ? 'Perfect' : d <= 100 ? 'Great' : 'Good';
    best.durPoints = 85; // default if key still held at end of piece
    best.durGrade = 'ok';
    activeMatches.set(key, { note: best, downMs: t });
  }

  const N = notes.length;
  const K = notes.filter((n) => n.points).length;
  const E = extra.length;
  const A = (100 * K) / (N + E);
  const T = notes.reduce((s, n) => s + n.points, 0) / N;
  const D = notes.reduce((s, n) => s + (n.points ? n.durPoints : 0), 0) / N;
  const S = gradeDuration ? Math.round(0.5 * A + 0.3 * T + 0.2 * D) : Math.round(0.6 * A + 0.4 * T);

  const shortCount = notes.filter((n) => n.durGrade === 'short').length;
  const longCount = notes.filter((n) => n.durGrade === 'long').length;

  return {
    N,
    K,
    E,
    A,
    T,
    D,
    S,
    gradeDuration,
    shortCount,
    longCount,
    stars: +(S >= 60) + +(S >= 80) + +(S >= 95),
    notes,
    extra,
  };
}

export function createSession({
  groups: allGroups,
  clicks: rawClicks,
  timed,
  id,
  isCourse,
  step,
  mode,
  bpm,
  offset,
  gradeDuration = false,
  first = 0,
  to = Infinity,
}) {
  const G = allGroups.slice(first, to);
  const events = [];
  const held = new Map();
  const scale = timed ? 100 / bpm : 1;
  const B = timed ? G[0].beat * scale : 60000 / bpm;
  const times = G.map((g, i) => (timed ? (g.ms - G[0].ms) * scale : i * B));
  const bars = G.map((g, i) => g.bar || 1 + Math.floor((i + first) / 4));
  const detail = G.map((g) =>
    Object.fromEntries(
      g.map((n) => [
        n,
        g.details
          ? { ...g.details[n], duration: g.details[n].duration * scale }
          : { duration: B * 0.75, quarters: 1, velocity: 95 },
      ])
    )
  );

  const clicks =
    timed && rawClicks
      ? rawClicks
          .filter(
            (c) =>
              c.ms >= G[0].ms &&
              c.ms < G.at(-1).ms + Math.max(...G.at(-1).map((n) => G.at(-1).details[n].duration))
          )
          .map((c) => ({ ...c, ms: (c.ms - G[0].ms) * scale }))
      : times.map((ms, i) => ({ ms, accent: (first + i) % 4 === 0 }));

  let tail = times.at(-1) + 1;
  G.forEach((g, i) => g.forEach((n) => (tail = Math.max(tail, times[i] + detail[i][n].duration))));

  function position(t) {
    if (t < 0) return t / B;
    let l = 0;
    let h = times.length;
    while (l + 1 < h) {
      const m = (l + h) >> 1;
      if (times[m] <= t) l = m;
      else h = m;
    }
    return l + Math.min(0.9999, (t - times[l]) / ((times[l + 1] ?? tail) - times[l]));
  }

  const targets = G.flatMap((g, i) =>
    g.map((midi) => ({
      midi,
      ms: times[i],
      bar: bars[i],
      duration: detail[i][midi].duration,
    }))
  );

  let index = 0;
  let errors = 0;
  let retries = 0;

  function input(type, key, midi, ms) {
    if (type === 'up') {
      if (!held.has(key)) return;
      midi = held.get(key);
      held.delete(key);
    } else {
      if (held.has(key)) return;
      held.set(key, midi);
    }
    if (mode === 'beat' && ms - offset >= -150 && ms - offset <= tail + 350) {
      events.push({ type, key, midi, ms, source: 'user' });
    }
    if (mode !== 'wait' || type === 'up' || index === G.length) return;
    const g = G[index];
    const down = [...held.values()];
    if (!g.includes(midi)) {
      errors++;
      retries++;
      return 'wrong';
    }
    if (g.every((n) => down.includes(n)) && down.every((n) => g.includes(n))) {
      index++;
      retries = 0;
      return 'ok';
    }
    return 'hold';
  }

  function result() {
    if (mode === 'free') return null;
    const r = mode === 'beat' ? score(targets, events, offset, gradeDuration) : null;
    const pass = mode === 'wait' ? index === G.length : r.S >= 80 && bpm >= 36;
    const qualified = isCourse
      ? pass && (step !== 3 || mode === 'beat')
      : pass && (id === 0 || id > 30 || (id <= 7 ? mode === 'wait' : mode === 'beat'));
    return { r, pass, qualified, errors };
  }

  return {
    G,
    B,
    first,
    times,
    detail,
    bars,
    clicks,
    tail,
    position,
    input,
    result,
    get index() {
      return index;
    },
    get retries() {
      return retries;
    },
    end: Math.max(tail, times.at(-1) + 150 + Math.max(0, offset)),
  };
}
