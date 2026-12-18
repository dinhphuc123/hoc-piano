export const isWhiteKey = (n) => [0, 2, 4, 5, 7, 9, 11].includes(n % 12);

// Prefer flat (♭) spelling for Bb (pc 10) and Eb (pc 3) in piano pedagogy
const FLAT_PCS = new Set([3, 10]);

export function renderStaffSvg({ s, at, isMidi, targetLabel, showLabels = false, noteLabel }) {
  const from = Math.floor(at / 8) * 8;
  const end = Math.min(from + 8, s.G.length);
  let svg = `<svg viewBox="0 ${isMidi ? '-45 860 320' : '0 860 216'}" xmlns="http://www.w3.org/2000/svg">`;

  for (const top of [50, 130]) {
    for (let i = 0; i < 5; i++) {
      svg += `<path stroke="#a3afc2" d="M12 ${top + 10 * i}h836"/>`;
    }
  }
  svg += '<text x="14" y="81" font-size="51">𝄞</text><text x="14" y="161" font-size="44">𝄢</text>';

  const diatonicStep = (n, useFlat) => {
    const pc = n % 12;
    const base = 7 * Math.floor(n / 12);
    const mapSharp = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
    const mapFlat = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
    return base + (useFlat ? mapFlat[pc] : mapSharp[pc]);
  };

  // Pre-collect eighth-note stems for beaming consecutive pairs in the same bar
  const beamPairs = new Set();
  const stemTips = new Map();

  for (let j = from; j < end; j++) {
    const x = 105 + 97 * (j - from);
    if (!j || s.bars[j] !== s.bars[j - 1]) {
      svg += `<path stroke="#8594ae" d="M${x - 45} 50v120"/>`;
    }
    if (j === at) {
      svg += `<rect x="${x - 36}" y="5" width="72" height="208" rx="10" fill="#c5f5eb"/>`;
    }

    // Check if there's a gap (rest) before this note
    if (j > from && s.bars[j] === s.bars[j - 1] && s.times) {
      const prevEnd = s.times[j - 1] + Math.max(...s.G[j - 1].map((n) => s.detail[j - 1][n].duration));
      if (s.times[j] - prevEnd > s.B * 0.65) {
        svg += `<text x="${x - 48}" y="78" font-size="24" fill="#52627c">𝄽</text>`;
      }
    }

    // Detect beamable eighth-note pairs (single right-hand note, same bar)
    const canBeamNext =
      j + 1 < end &&
      !beamPairs.has(j) &&
      s.bars[j] === s.bars[j + 1] &&
      s.G[j].length === 1 &&
      s.G[j + 1].length === 1 &&
      s.G[j][0] >= 60 &&
      s.G[j + 1][0] >= 60 &&
      s.detail[j][s.G[j][0]].quarters < 0.8 &&
      s.detail[j + 1][s.G[j + 1][0]].quarters < 0.8;

    if (canBeamNext) {
      beamPairs.add(j);
      beamPairs.add(j + 1);
    }

    svg += `<g data-i="${j}"><title>${targetLabel(j)}</title><rect x="${x - 40}" width="80" height="220" fill="transparent"/>`;

    // Vertical sync line when both hands strike simultaneously
    const hasLeft = s.G[j].some((n) => n < 60);
    const hasRight = s.G[j].some((n) => n >= 60);
    if (hasLeft && hasRight) {
      svg += `<path stroke="#086e62" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.7" d="M${x} 42V176"/>`;
    }

    for (const n of s.G[j]) {
      const left = n < 60;
      const top = left ? 130 : 50;
      const useFlat = !isWhiteKey(n) && FLAT_PCS.has(n % 12);
      const y = top + (diatonicStep(left ? 57 : 77, false) - diatonicStep(n, useFlat)) * 5;
      const color = left ? '#7540b2' : '#046f8a';

      for (let l = top - 10; l >= y; l -= 10) {
        svg += `<path stroke="#52627c" d="M${x - 12} ${l}h24"/>`;
      }
      for (let l = top + 50; l <= y; l += 10) {
        svg += `<path stroke="#52627c" d="M${x - 12} ${l}h24"/>`;
      }
      if (!isWhiteKey(n)) {
        svg += `<text x="${x - 21}" y="${y + 5}" font-size="17">${useFlat ? '♭' : '♯'}</text>`;
      }

      const down = y <= top + 20;
      const q = s.detail[j][n].quarters;
      const sx = x + (down ? -6 : 6);
      const syEnd = y + (down ? 28 : -28);

      if (q >= 1.8) {
        svg += `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="white" stroke="${color}" stroke-width="2"/>`;
      }
      if (q < 0.8 && !beamPairs.has(j)) {
        svg += `<path fill="none" stroke="${color}" stroke-width="2" d="M${sx} ${syEnd}q12 4 8 12"/>`;
      }
      if (q < 1.8) {
        svg += `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="${color}"/>`;
      }
      if (q < 3.8) {
        svg += `<path stroke="${color}" stroke-width="1.6" d="M${sx} ${y}V${syEnd}"/>`;
        if (beamPairs.has(j)) stemTips.set(j, { sx, syEnd, color });
      }
      if (showLabels && noteLabel) {
        svg += `<text x="${x + 12}" y="${y + 4}" font-size="11" font-weight="600" fill="${color}">${noteLabel(n)}</text>`;
      }
    }
    svg += `<text x="${x}" y="16" text-anchor="middle" font-size="14" fill="#375275">${s.first + j + 1}</text></g>`;
  }

  // Draw beams connecting paired eighth notes
  for (let j = from; j < end - 1; j++) {
    if (stemTips.has(j) && stemTips.has(j + 1) && s.bars[j] === s.bars[j + 1]) {
      const a = stemTips.get(j);
      const b = stemTips.get(j + 1);
      svg += `<path stroke="${a.color}" stroke-width="4" d="M${a.sx} ${a.syEnd}L${b.sx} ${b.syEnd}"/>`;
      j++; // skip second note of pair
    }
  }

  return svg + '</svg>';
}
