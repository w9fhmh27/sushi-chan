// Synthesized Japanese-flavored Web Audio SFX & optional Festival BGM
// Zero external audio dependencies — crisp, lightweight, instant!

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Called on first user gesture to gently start BGM if sound is enabled
  unlock() {
    if (!this.soundEnabled) return;
    this.ensureCtx();
    if (!this.bgmTimer) {
      this.startBgm();
    }
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    if (this.soundEnabled) {
      this.ensureCtx();
      this.startBgm();
      this.playTap();
    } else {
      this.stopBgm();
    }
    return this.soundEnabled;
  }

  get sfxEnabled() {
    return this.soundEnabled;
  }

  get bgmEnabled() {
    return this.soundEnabled;
  }

  // Woodblock / Hyoshigi tap sound when picking a tile
  playTap() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.055);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // Blocked tile dull thud
  playBlocked() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.06);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // Japanese Yo-scale pentatonic chime on 3-match clear (rises with combo!)
  playMatch(combo = 1) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Japanese Yo pentatonic scale (D5, E5, G5, A5, B5, D6, E6, G6)
    const scale = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51, 1567.98];
    const baseIdx = Math.min(combo - 1, scale.length - 3);
    const notes = [scale[baseIdx], scale[baseIdx + 1], scale[baseIdx + 2]];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  // Power-up swoosh / shamisen pluck
  playItem() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const freqs = [440, 587.33, 880];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.045;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  // Danger warning pulse when 6/7 slots filled
  playWarning() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(310, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Stage Clear celebratory Matsuri fanfare
  playWin() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const melody = [
      { f: 587.33, t: 0.0, d: 0.14 },
      { f: 659.25, t: 0.12, d: 0.14 },
      { f: 783.99, t: 0.24, d: 0.14 },
      { f: 880.00, t: 0.36, d: 0.18 },
      { f: 1174.66, t: 0.52, d: 0.45 },
    ];
    melody.forEach(n => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.22, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    });
  }

  // Game Over comical descending notes
  playFail() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [392.0, 349.23, 311.13, 246.94];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.13;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  // Gentle, bouncy Japanese pentatonic festival BGM loop
  startBgm() {
    this.stopBgm();
    if (!this.bgmEnabled) return;

    // Catchy upbeat Japanese Yo-scale motif (16 steps)
    const melody = [
      587.33, 0, 659.25, 783.99,
      880.00, 0, 783.99, 659.25,
      587.33, 659.25, 783.99, 0,
      987.77, 880.00, 783.99, 0,
      1174.66, 0, 987.77, 880.00,
      783.99, 0, 659.25, 587.33,
      659.25, 783.99, 880.00, 783.99,
      587.33, 0, 0, 0
    ];
    const bass = [
      293.66, 0, 0, 0, 220.0, 0, 0, 0,
      293.66, 0, 0, 0, 329.63, 0, 220.0, 0,
      293.66, 0, 0, 0, 196.0, 0, 0, 0,
      220.0, 0, 329.63, 0, 293.66, 0, 0, 0
    ];

    const stepMs = 210;
    this.bgmTimer = setInterval(() => {
      if (!this.bgmEnabled) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const idx = this.bgmStep % melody.length;

      // Soft Koto/Marimba melody pluck
      const mf = melody[idx];
      if (mf > 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(mf, now);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      }

      // Soft Taiko/Shamisen bass pulse
      const bf = bass[idx];
      if (bf > 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(bf, now);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      }

      this.bgmStep++;
    }, stepMs);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const sound = new SoundEngine();
