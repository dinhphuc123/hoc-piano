// Upgraded Web Audio Piano Synthesizer + Sample Player
// Presets: 'piano' (Acoustic Grand), 'epiano' (Electric Piano), 'warm' (Soft/Warm Felt)

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.dryGain = null;
    this.wetGain = null;
    this.convolver = null;
    this.voices = new Map();
    this.sustained = new Set();
    this.samples = new Map();
    this.volume = 0.8;
    this.clickVolume = 0.45;
    this.preset = 'piano';
    this.pedalActive = false;
    this.onVoiceOff = null;
  }

  ensureContext() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;

      // Subtle algorithmic room reverb (stereo impulse response)
      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.85;
      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.22;

      this.convolver = this.ctx.createConvolver();
      this.convolver.buffer = this._createReverbImpulse(1.4, 2.8);

      this.dryGain.connect(this.master);
      this.convolver.connect(this.wetGain);
      this.wetGain.connect(this.master);
      this.master.connect(this.ctx.destination);
    }
    this.master.gain.value = this.volume;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  _createReverbImpulse(seconds, decay) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.5;
      }
    }
    return buf;
  }

  setVolume(v) {
    this.volume = v;
    if (this.master) this.master.gain.value = v;
  }

  setClickVolume(v) {
    this.clickVolume = v;
  }

  setPreset(p) {
    this.preset = p || 'piano';
  }

  setPedal(active) {
    this.pedalActive = active;
    if (!active) {
      for (const k of this.sustained) this.off(k);
      this.sustained.clear();
    }
  }

  async loadSamples(files) {
    this.ensureContext();
    if (files.reduce((a, f) => a + f.size, 0) > 50000000) {
      throw Error('Chọn tối đa 50 MB mẫu âm');
    }
    const ready = new Map();
    for (const f of files) {
      const n = Number(f.name.split('.')[0]);
      if (Number.isInteger(n) && n >= 21 && n <= 108) {
        ready.set(n, await this.ctx.decodeAudioData(await f.arrayBuffer()));
      }
    }
    if (!ready.size) throw Error('Cần tên tệp là số MIDI 21–108.');
    this.samples.clear();
    ready.forEach((v, n) => this.samples.set(n, v));
    return this.samples.size;
  }

  off(k) {
    const v = this.voices.get(k);
    if (!v || !this.ctx) return;
    const t = this.ctx.currentTime;
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setTargetAtTime(0.0001, t, 0.035);
    v.os.forEach((o) => {
      try {
        o.stop(t + 0.22);
      } catch {}
    });
    this.voices.delete(k);
    if (this.onVoiceOff) this.onVoiceOff(v.n);
  }

  release(k) {
    if (this.pedalActive && this.voices.has(k)) {
      this.sustained.add(k);
    } else {
      this.off(k);
    }
  }

  play(k, n, duration = 0, velocity = 95) {
    const ctx = this.ensureContext();
    this.sustained.delete(k);
    this.off(k);

    const t = ctx.currentTime;
    const vel = Math.max(0.08, Math.min(1, velocity / 127));
    const g = ctx.createGain();
    const os = [];

    // Metronome click (independent clickVolume)
    if (k === 'click') {
      g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, 0.35 * this.clickVolume * vel), t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = n >= 90 ? 1150 : 780;
      o.connect(g);
      o.start(t);
      o.stop(t + 0.09);
      os.push(o);
      const v = { n, g, os };
      this.voices.set(k, v);
      if (duration) setTimeout(() => { if (this.voices.get(k) === v) this.off(k); }, duration);
      return;
    }

    // Custom loaded audio samples
    if (this.samples.size) {
      g.connect(this.dryGain);
      g.connect(this.convolver);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35 * vel, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 5.2);
      const nearest = [...this.samples.keys()].sort((a, b) => Math.abs(a - n) - Math.abs(b - n))[0];
      const o = ctx.createBufferSource();
      o.buffer = this.samples.get(nearest);
      o.playbackRate.value = 2 ** ((n - nearest) / 12);
      o.connect(g);
      o.start(t);
      os.push(o);
    } else {
      // Upgraded multi-preset synthesizer
      const freq = 440 * 2 ** ((n - 69) / 12);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';

      // Register-aware decay: bass rings longer, treble decays faster
      const decaySec = Math.max(1.4, Math.min(5.5, 4.8 - (n - 36) * 0.045));
      const peakGain = 0.42 * vel;

      if (this.preset === 'epiano') {
        // Rhodes-like Electric Piano: warm fundamental + bell overtone
        filter.frequency.setValueAtTime(Math.min(7000, freq * (4 + vel * 6)), t);
        filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.8), t + 0.8);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peakGain, t + 0.005);
        g.gain.exponentialRampToValueAtTime(peakGain * 0.45, t + 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, t + decaySec * 0.85);

        const partials = [
          { r: 1, a: 1.0, type: 'sine' },
          { r: 2, a: 0.22, type: 'sine' },
          { r: 3, a: 0.08, type: 'triangle' },
          { r: 7, a: 0.045 * vel, type: 'sine', short: true }, // tine bell
        ];
        for (const p of partials) {
          const o = ctx.createOscillator();
          const a = ctx.createGain();
          o.type = p.type;
          o.frequency.value = freq * p.r;
          a.gain.setValueAtTime(p.a, t);
          if (p.short) a.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
          o.connect(a);
          a.connect(filter);
          o.start(t);
          o.stop(t + decaySec);
          os.push(o);
        }
      } else if (this.preset === 'warm') {
        // Felt / Warm Soft Piano
        filter.frequency.setValueAtTime(Math.min(3200, freq * (2.5 + vel * 3)), t);
        filter.frequency.exponentialRampToValueAtTime(Math.max(280, freq * 1.3), t + 1.2);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peakGain * 0.9, t + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t + decaySec);

        const partials = [
          { r: 1, a: 1.0, type: 'triangle' },
          { r: 2.001, a: 0.22, type: 'sine' },
          { r: 3.002, a: 0.06, type: 'sine' },
        ];
        for (const p of partials) {
          const o = ctx.createOscillator();
          const a = ctx.createGain();
          o.type = p.type;
          o.frequency.value = freq * p.r;
          a.gain.value = p.a;
          o.connect(a);
          a.connect(filter);
          o.start(t);
          o.stop(t + decaySec);
          os.push(o);
        }
      } else {
        // Acoustic Grand Piano: stereo unison strings + inharmonicity + velocity brightness + hammer transient
        const bright = 3.2 + vel * 7.5;
        filter.frequency.setValueAtTime(Math.min(11500, freq * bright), t);
        filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.9), t + 1.0);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peakGain, t + 0.004);
        g.gain.exponentialRampToValueAtTime(peakGain * 0.52, t + 0.3);
        g.gain.exponentialRampToValueAtTime(0.0001, t + decaySec);

        // Subtle stereo panning: bass slightly left, treble slightly right
        const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (panner) {
          panner.pan.value = Math.max(-0.55, Math.min(0.55, (n - 60) / 48));
        }

        const bassBoost = n < 55 ? 1.35 : 1;
        // Bichord/unison detuned fundamentals (±0.7 cents) for rich acoustic warmth
        const partials = [
          { r: 0.9996, a: 0.55, type: 'triangle' },
          { r: 1.0004, a: 0.55, type: 'triangle' },
          { r: 2.0008, a: 0.34 * bassBoost, type: 'sine' },
          { r: 3.0025, a: 0.15 * bassBoost, type: 'sine' },
          { r: 4.006, a: 0.07, type: 'sine' },
          { r: 5.012, a: 0.03 * vel, type: 'sine' },
        ];
        for (const p of partials) {
          if (freq * p.r > 16000) continue;
          const o = ctx.createOscillator();
          const a = ctx.createGain();
          o.type = p.type;
          o.frequency.value = freq * p.r;
          a.gain.value = p.a;
          o.connect(a);
          a.connect(filter);
          o.start(t);
          o.stop(t + decaySec);
          os.push(o);
        }

        // Subtle felt-hammer attack transient
        const noiseLen = Math.floor(ctx.sampleRate * 0.016);
        const nBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
        const nData = nBuf.getChannelData(0);
        for (let i = 0; i < noiseLen; i++) {
          nData[i] = (Math.random() * 2 - 1) * (1 - i / noiseLen);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = nBuf;
        const nGain = ctx.createGain();
        nGain.gain.value = 0.08 * vel;
        noise.connect(nGain);
        nGain.connect(filter);
        noise.start(t);
        os.push(noise);

        if (panner) {
          filter.connect(g);
          g.connect(panner);
          panner.connect(this.dryGain);
          panner.connect(this.convolver);
          const v = { n, g, os };
          this.voices.set(k, v);
          if (duration) setTimeout(() => { if (this.voices.get(k) === v) this.off(k); }, duration);
          return;
        }
      }

      filter.connect(g);
      g.connect(this.dryGain);
      g.connect(this.convolver);
    }

    const v = { n, g, os };
    this.voices.set(k, v);
    if (duration) {
      setTimeout(() => {
        if (this.voices.get(k) === v) this.off(k);
      }, duration);
    }
  }
}
