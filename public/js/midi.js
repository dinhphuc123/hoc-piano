export function parseMidi(buf) {
  if (buf.byteLength > 5242880) throw Error('Tệp vượt 5 MB');
  const d = new DataView(buf);
  let p = 0;
  let end = d.byteLength;

  function read(k = 1) {
    if (p + k > end) throw Error('Thiếu dữ liệu MIDI');
    let v = 0;
    while (k--) v = v * 256 + d.getUint8(p++);
    return v;
  }

  function vl() {
    let v = 0;
    for (let j = 0; j < 4; j++) {
      const a = read();
      v = v * 128 + (a & 127);
      if (a < 128) return v;
    }
    throw Error('Độ dài MIDI sai');
  }

  if (read(4) !== 0x4d546864 || read(4) !== 6 || read(2) > 1) {
    throw Error('Cần MIDI loại 0 hoặc 1');
  }
  const tracks = read(2);
  const division = read(2);
  const all = new Map();
  const tempo = [[0, 500000]];
  const meter = [[0, 4, 4]];
  let total = 0;

  if (!division || division > 32767 || tracks > 256) {
    throw Error('Không hỗ trợ định dạng thời gian hoặc số bè này');
  }

  for (let t = 0; t < tracks; t++) {
    if (read(4) !== 0x4d54726b) throw Error('Lỗi khối nhạc');
    const size = read(4);
    end = p + size;
    if (end > d.byteLength) throw Error('Tệp bị cắt');

    let at = 0;
    let last = 0;
    const active = new Map();

    while (p < end) {
      at += vl();
      let b = read();
      if (b < 128) {
        if (!last) throw Error('Thiếu trạng thái');
        p--;
        b = last;
      }
      if (b >= 240) {
        last = 0;
        const meta = b === 255 ? read() : -1;
        if (b !== 255 && b !== 240 && b !== 247) throw Error('Sự kiện không hợp lệ');
        const len = vl();
        if (meta === 81 && len === 3) {
          const us = read(3);
          if (!us) throw Error('Tempo không hợp lệ');
          tempo.push([at, us]);
        } else if (meta === 88 && len === 4) {
          const num = read();
          const pow = read();
          read(2);
          if (!num || pow > 7) throw Error('Số chỉ nhịp không hợp lệ');
          meter.push([at, num, 2 ** pow]);
        } else {
          p += len;
        }
        if (p > end) throw Error('Độ dài sai');
        continue;
      }

      last = b;
      const cmd = b >> 4;
      const n = read();
      const v = cmd === 12 || cmd === 13 ? 0 : read();
      if (n > 127 || v > 127) throw Error('Sai dữ liệu nốt');

      const key = (b & 15) * 128 + n;
      if (cmd === 8 || (cmd === 9 && !v)) {
        const a = active.get(key);
        if (a) {
          a.end = at;
          active.delete(key);
        }
      }
      if (cmd === 9 && v && (b & 15) !== 9 && n >= 21 && n <= 108) {
        if (++total > 20000) throw Error('Tối đa 20.000 nốt');
        if (!all.has(at)) all.set(at, new Map());
        if (active.has(key)) active.get(key).end = at;
        const ev = { v, end: at + division * 0.75 };
        all.get(at).set(n, ev);
        active.set(key, ev);
      }
    }
    end = d.byteLength;
  }

  if (!total) throw Error('Không có nốt piano trong phạm vi A0–C8');

  tempo.sort((a, b) => a[0] - b[0]);
  meter.sort((a, b) => a[0] - b[0]);

  for (let i = 0; i < tempo.length; i++) {
    const old = tempo[i - 1];
    tempo[i][2] = i ? old[2] + ((tempo[i][0] - old[0]) * old[1]) / division / 1000 : 0;
  }
  for (let i = 0; i < meter.length; i++) {
    const old = meter[i - 1];
    meter[i][3] = i
      ? old[3] + Math.ceil(((meter[i][0] - old[0]) * old[2]) / (4 * division * old[1]))
      : 1;
  }

  function lookup(arr, t) {
    let l = 0;
    let h = arr.length;
    while (l + 1 < h) {
      const mid = (l + h) >> 1;
      if (arr[mid][0] <= t) l = mid;
      else h = mid;
    }
    return arr[l];
  }

  function ms(t) {
    const a = lookup(tempo, t);
    return a[2] + ((t - a[0]) * a[1]) / division / 1000;
  }

  const result = [...all]
    .sort((a, b) => a[0] - b[0])
    .map(([t, notes]) => {
      const g = [...notes.keys()].sort((x, y) => x - y);
      const m = lookup(meter, t);
      const beat = (division * 4) / m[2];
      const span = beat * m[1];
      g.bar = m[3] + Math.floor((t - m[0]) / span);
      g.ms = ms(t);
      g.beat = (lookup(tempo, t)[1] * 4) / m[2] / 1000;
      g.sig = m[1] + '/' + m[2];
      g.details = {};
      for (const [n, e] of notes) {
        g.details[n] = {
          duration: Math.max(1, ms(e.end) - g.ms),
          quarters: (e.end - t) / division,
          velocity: e.v,
        };
      }
      return g;
    });

  result.clicks = [];
  let lastTick = 0;
  for (const a of all.values()) {
    for (const e of a.values()) lastTick = Math.max(lastTick, e.end - 1);
  }
  for (let i = 0; i < meter.length; i++) {
    const [t, num, den] = meter[i];
    const limit = Math.min(lastTick + 1, meter[i + 1]?.[0] ?? Infinity);
    for (let j = 0; t + (j * division * 4) / den < limit; j++) {
      if (result.clicks.length >= 100000) throw Error('Bản nhạc quá dài');
      result.clicks.push({ ms: ms(t + (j * division * 4) / den), accent: j % num === 0 });
    }
  }
  return result;
}
