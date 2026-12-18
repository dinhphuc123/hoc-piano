import test from 'node:test';
import assert from 'node:assert/strict';
import { score } from './public/js/scoring.js';
import { parseMidi } from './public/js/midi.js';
import { SONG_LIBRARY } from './public/js/songs.js';
import { generateSightReading, TECHNIQUE_EXERCISES } from './public/js/practice.js';
import { matchesChordChroma } from './public/js/mic.js';
import { renderStaffSvg } from './public/js/staff.js';
import { generateAuralQuestion, computeGradeProgress } from './public/js/aural.js';
import { generateScaleExercise } from './public/js/scales.js';
import { COURSE_12_WEEKS } from './public/js/course12.js';
import { buildChordVoicing } from './public/js/chords.js';

test('score: onset accuracy and timing', () => {
  const targets = [
    { midi: 60, ms: 0, bar: 1, duration: 500 },
    { midi: 64, ms: 500, bar: 1, duration: 500 },
  ];
  const events = [
    { type: 'down', key: 'a', midi: 60, ms: 10, source: 'user' },
    { type: 'up', key: 'a', midi: 60, ms: 480, source: 'user' },
    { type: 'down', key: 'd', midi: 64, ms: 520, source: 'user' },
    { type: 'up', key: 'd', midi: 64, ms: 990, source: 'user' },
  ];
  const r = score(targets, events, 0, false);
  assert.equal(r.S, 100);
  assert.equal(r.stars, 3);
  assert.equal(r.E, 0);
});

test('score: duration grading detects short release and long hold', () => {
  const targets = [
    { midi: 60, ms: 0, bar: 1, duration: 500 },
    { midi: 64, ms: 500, bar: 1, duration: 500 },
  ];
  const events = [
    { type: 'down', key: 'a', midi: 60, ms: 0, source: 'user' },
    { type: 'up', key: 'a', midi: 60, ms: 100, source: 'user' }, // too short
    { type: 'down', key: 'd', midi: 64, ms: 500, source: 'user' },
    { type: 'up', key: 'd', midi: 64, ms: 1600, source: 'user' }, // too long
  ];
  const r = score(targets, events, 0, true);
  assert.equal(r.shortCount, 1);
  assert.equal(r.longCount, 1);
  assert.ok(r.S < 100);
});

test('parseMidi: rejects invalid header', () => {
  const bad = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]).buffer;
  assert.throws(() => parseMidi(bad), /MIDI/);
});

test('library songs & sight-reading & technique exercises are valid', () => {
  assert.equal(SONG_LIBRARY.length, 8);
  for (const s of SONG_LIBRARY) {
    assert.ok(s.groups.length > 0, s.title);
    assert.ok(s.groups.clicks.length > 0, s.title);
  }
  assert.equal(TECHNIQUE_EXERCISES.length, 18);
  for (const lvl of [1, 2, 3]) {
    const sr = generateSightReading(lvl);
    assert.ok(sr.groups.length >= 4);
  }
});

test('mic chroma matcher detects polyphonic C major chord and rejects wrong chord', () => {
  const chroma = new Float32Array(12);
  chroma[0] = 1.0; // C
  chroma[4] = 0.7; // E
  chroma[7] = 0.8; // G
  assert.equal(matchesChordChroma(chroma, [36, 40, 43]), true);
  assert.equal(matchesChordChroma(chroma, [36, 41, 45]), false); // F major
});

test('staff renderer supports flat (♭) spelling, eighth-note beaming, and 2-hand sync line', () => {
  const s = {
    G: [[48, 70], [69], [67]],
    bars: [1, 1, 1],
    first: 0,
    B: 600,
    times: [0, 600, 900],
    detail: [
      { 48: { quarters: 1, duration: 500 }, 70: { quarters: 1, duration: 500 } },
      { 69: { quarters: 0.5, duration: 280 } },
      { 67: { quarters: 0.5, duration: 280 } },
    ],
  };
  const svg = renderStaffSvg({ s, at: 0, isMidi: false, targetLabel: () => 'Bb' });
  assert.ok(svg.includes('♭'), 'should render flat symbol for Bb');
  assert.ok(svg.includes('stroke-dasharray'), 'should draw vertical sync line when both hands play together');
  assert.ok(svg.includes('stroke-width="4"'), 'should beam consecutive eighth notes');
});

test('aural tests generate valid questions for all 4 international modes', () => {
  for (const m of ['note', 'chord', 'interval', 'meter']) {
    const q = generateAuralQuestion(m);
    assert.ok(q.answerId, m);
    assert.ok(q.choices.some((c) => c.id === q.answerId), m);
  }
});

test('grade progress computes Prep, Grade 1, and Grade 2 percentages', () => {
  const res = computeGradeProgress({ done: [1, 2, 3, 4, 5, 6, 7], best: { '201/0/right/wait/100': 100 }, ear: 5 });
  assert.equal(res.length, 3);
  assert.ok(res[0].pct >= 80 && res[0].pct <= 100);
});

test('scale lab generates valid 1-hand, parallel, and contrary exercises across keys', () => {
  const r1 = generateScaleExercise(1, 'major', 'right');
  const r2 = generateScaleExercise(0, 'harmonic', 'parallel');
  const r3 = generateScaleExercise(5, 'arpeggio', 'contrary');
  assert.equal(r1.groups[0].length, 1);
  assert.equal(r2.groups[0].length, 2);
  assert.ok(r3.groups.length >= 13);
});

test('12-week course has 12 weeks and 48 lessons', () => {
  assert.equal(COURSE_12_WEEKS.length, 12);
  const total = COURSE_12_WEEKS.reduce((s, w) => s + w.lessons.length, 0);
  assert.equal(total, 48);
});

test('chord dictionary builds accurate root and inverted voicings', () => {
  const cMaj = buildChordVoicing(0, 'maj', 0);
  const cMajInv1 = buildChordVoicing(0, 'maj', 1);
  const aMin7 = buildChordVoicing(9, 'm7', 0);
  assert.deepEqual(cMaj.notes, [60, 64, 67]);
  assert.deepEqual(cMajInv1.notes, [64, 67, 72]);
  assert.deepEqual(aMin7.notes, [69, 72, 76, 79]);
});
