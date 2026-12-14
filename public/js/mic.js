// Real-time pitch detection: YIN (monophonic) + FFT 12-bin Chroma (polyphonic chords)

export function computeChroma(freqData, sampleRate, fftSize) {
  const chroma = new Float32Array(12);
  const binHz = sampleRate / fftSize;
  const minBin = Math.max(1, Math.floor(65 / binHz));
  const maxBin = Math.min(freqData.length - 1, Math.ceil(1800 / binHz));

  for (let i = minBin; i <= maxBin; i++) {
    const db = freqData[i];
    if (db < -68) continue;
    const mag = Math.pow(10, (db + 70) / 20);
    const freq = i * binHz;
    const midi = Math.round(69 + 12 * Math.log2(freq / 440));
    if (midi >= 21 && midi <= 108) {
      chroma[((midi % 12) + 12) % 12] += mag;
    }
  }
  let maxVal = 0;
  for (let i = 0; i < 12; i++) if (chroma[i] > maxVal) maxVal = chroma[i];
  if (maxVal > 0) for (let i = 0; i < 12; i++) chroma[i] /= maxVal;
  return chroma;
}

export function matchesChordChroma(chroma, expectedMidis, minStrength = 0.32) {
  const pcs = [...new Set(expectedMidis.map((m) => ((m % 12) + 12) % 12))];
  if (!pcs.length) return false;
  return pcs.every((pc) => chroma[pc] >= minStrength);
}

export class MicPitchDetector {
  constructor({ onNoteOn, onNoteOff, onChordMatch, getExpectedNotes, onMeter } = {}) {
    this.onNoteOn = onNoteOn;
    this.onNoteOff = onNoteOff;
    this.onChordMatch = onChordMatch;
    this.getExpectedNotes = getExpectedNotes;
    this.onMeter = onMeter;
    this.active = false;
    this.threshold = 0.025;
    this.ctx = null;
    this.stream = null;
    this.analyser = null;
    this.buf = null;
    this.freqBuf = null;
    this.raf = 0;

    this.currentMidi = null;
    this.candidateMidi = null;
    this.candidateFrames = 0;
    this.silentFrames = 0;
    this.chordFrames = 0;
    this.chordCooldown = 0;
  }

  setSensitivity(level) {
    const clamped = Math.max(1, Math.min(10, Number(level) || 5));
    this.threshold = 0.065 - clamped * 0.0055;
  }

  async start() {
    if (this.active) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      throw Error('Trình duyệt không hỗ trợ thu âm micro.');
    }
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    this.ctx = new AudioContext();
    const src = this.ctx.createMediaStreamSource(this.stream);
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 4096;
    src.connect(this.analyser);
    this.buf = new Float32Array(this.analyser.fftSize);
    this.freqBuf = new Float32Array(this.analyser.frequencyBinCount);
    this.active = true;
    this.currentMidi = null;
    this.candidateMidi = null;
    this.candidateFrames = 0;
    this.silentFrames = 0;
    this.chordFrames = 0;
    this.chordCooldown = 0;
    this._loop();
  }

  stop() {
    if (!this.active) return;
    this.active = false;
    cancelAnimationFrame(this.raf);
    if (this.currentMidi !== null) {
      this.onNoteOff?.(this.currentMidi);
      this.currentMidi = null;
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ctx?.close().catch(() => {});
    this.stream = null;
    this.ctx = null;
    this.analyser = null;
    this.onMeter?.(0, null, 0);
  }

  _loop() {
    if (!this.active) return;
    this.analyser.getFloatTimeDomainData(this.buf);
    if (this.chordCooldown > 0) this.chordCooldown--;

    let sumSq = 0;
    for (let i = 0; i < this.buf.length; i++) sumSq += this.buf[i] * this.buf[i];
    const rms = Math.sqrt(sumSq / this.buf.length);

    const expected = this.getExpectedNotes?.() || [];

    // Polyphonic chord path via FFT Chroma when target has >1 note
    if (rms >= this.threshold && expected.length > 1 && this.chordCooldown === 0) {
      this.analyser.getFloatFrequencyData(this.freqBuf);
      const chroma = computeChroma(this.freqBuf, this.ctx.sampleRate, this.analyser.fftSize);
      if (matchesChordChroma(chroma, expected)) {
        this.chordFrames++;
        if (this.chordFrames >= 3) {
          this.chordFrames = 0;
          this.chordCooldown = 18; // ~300ms debounce before next chord
          this.onMeter?.(rms, expected[0], 0, true);
          this.onChordMatch?.(expected);
          this.raf = requestAnimationFrame(() => this._loop());
          return;
        }
      } else {
        this.chordFrames = 0;
      }
    } else {
      this.chordFrames = 0;
    }

    // Monophonic YIN path
    let detectedMidi = null;
    let cents = 0;
    if (rms >= this.threshold) {
      const freq = this._yin(this.buf, this.ctx.sampleRate);
      if (freq && freq >= 55 && freq <= 2200) {
        const midiFloat = 69 + 12 * Math.log2(freq / 440);
        const midi = Math.round(midiFloat);
        cents = Math.round((midiFloat - midi) * 100);
        if (midi >= 21 && midi <= 108) detectedMidi = midi;
      }
    }

    this.onMeter?.(rms, detectedMidi, cents, false);

    if (detectedMidi !== null) {
      this.silentFrames = 0;
      if (detectedMidi === this.candidateMidi) this.candidateFrames++;
      else {
        this.candidateMidi = detectedMidi;
        this.candidateFrames = 1;
      }
      if (this.candidateFrames >= 3 && detectedMidi !== this.currentMidi) {
        if (this.currentMidi !== null) this.onNoteOff?.(this.currentMidi);
        this.currentMidi = detectedMidi;
        this.onNoteOn?.(detectedMidi);
      }
    } else {
      this.candidateMidi = null;
      this.candidateFrames = 0;
      if (this.currentMidi !== null) {
        this.silentFrames++;
        if (this.silentFrames >= 5) {
          this.onNoteOff?.(this.currentMidi);
          this.currentMidi = null;
          this.silentFrames = 0;
        }
      }
    }

    this.raf = requestAnimationFrame(() => this._loop());
  }

  _yin(buffer, sampleRate) {
    // Use first 2048 samples for fast YIN while keeping 4096 FFT for chroma precision
    const half = 1024;
    const minTau = Math.floor(sampleRate / 2200);
    const maxTau = Math.min(half - 1, Math.floor(sampleRate / 55));
    const yinBuf = new Float32Array(maxTau + 1);

    for (let tau = 1; tau <= maxTau; tau++) {
      let sum = 0;
      for (let i = 0; i < half; i++) {
        const d = buffer[i] - buffer[i + tau];
        sum += d * d;
      }
      yinBuf[tau] = sum;
    }
    yinBuf[0] = 1;
    let runningSum = 0;
    for (let tau = 1; tau <= maxTau; tau++) {
      runningSum += yinBuf[tau];
      yinBuf[tau] = runningSum ? (yinBuf[tau] * tau) / runningSum : 1;
    }

    let tauEstimate = -1;
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (yinBuf[tau] < 0.14) {
        while (tau + 1 <= maxTau && yinBuf[tau + 1] < yinBuf[tau]) tau++;
        tauEstimate = tau;
        break;
      }
    }
    if (tauEstimate === -1) return null;

    let betterTau = tauEstimate;
    if (tauEstimate > 1 && tauEstimate < maxTau) {
      const s0 = yinBuf[tauEstimate - 1];
      const s1 = yinBuf[tauEstimate];
      const s2 = yinBuf[tauEstimate + 1];
      const denom = 2 * s1 - s2 - s0;
      if (denom !== 0) betterTau = tauEstimate + (s2 - s0) / (2 * denom);
    }
    return sampleRate / betterTau;
  }
}
