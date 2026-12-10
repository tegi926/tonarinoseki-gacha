/**
 * Web Audio API を使った軽量効果音ジェネレーター
 */
class GachaAudio {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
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

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playTone(freq, duration, type = 'sine', gainPeak = 0.14, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPackTear() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Crisp foil rip noise burst + rising shimmer
    const duration = 0.26;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = 1 - i / bufferSize;
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(4800, ctx.currentTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    this.playTone(440, 0.12, 'triangle', 0.12, 0.05);
    this.playTone(660, 0.16, 'triangle', 0.12, 0.14);
  }

  playReveal(rarity) {
    if (rarity === 'SSR' || rarity === 'UR') {
      // Sparkly fanfare
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.35, 'triangle', 0.13, idx * 0.075);
      });
    } else if (rarity === 'SR') {
      // Dramatic tension chord
      this.playTone(392, 0.22, 'sawtooth', 0.07, 0);
      this.playTone(493.88, 0.25, 'triangle', 0.1, 0.08);
      this.playTone(587.33, 0.3, 'triangle', 0.12, 0.16);
    } else {
      // Playful pop reveal
      this.playTone(440, 0.16, 'sine', 0.12, 0);
      this.playTone(587.33, 0.24, 'triangle', 0.12, 0.09);
    }
  }
}

window.gachaAudio = new GachaAudio();
