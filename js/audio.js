/**
 * Web Audio API を使った軽量効果音ジェネレーター（初期状態：消音）
 */
class GachaAudio {
  constructor() {
    this.enabled = false;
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

  playReveal(rating) {
    if (rating >= 5) {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.35, 'triangle', 0.13, idx * 0.075);
      });
    } else if (rating <= 1) {
      this.playTone(392, 0.22, 'sawtooth', 0.06, 0);
      this.playTone(349.23, 0.25, 'triangle', 0.09, 0.09);
      this.playTone(311.13, 0.32, 'triangle', 0.11, 0.18);
    } else {
      this.playTone(440, 0.16, 'sine', 0.12, 0);
      this.playTone(587.33, 0.24, 'triangle', 0.12, 0.09);
    }
  }
}

window.gachaAudio = new GachaAudio();
