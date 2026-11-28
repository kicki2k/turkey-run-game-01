// Tiny WebAudio sound effects, drawn from oscillators - no audio files.
// Starts lazily on the first user gesture; safe to call before that.
export class Sfx {
  constructor() { this.ctx = null; this.muted = false; }
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  blip(freqA, freqB, seconds, type = 'square', gain = 0.05) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t + seconds);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + seconds);
  }
  jump() { this.blip(320, 660, 0.14, 'square', 0.04); }
  corn() { this.blip(880, 1320, 0.1, 'sine', 0.06); }
  stumble() { this.blip(220, 70, 0.25, 'sawtooth', 0.06); }
  caught() { this.blip(392, 392, 0.16, 'triangle', 0.06); setTimeout(() => this.blip(330, 330, 0.16, 'triangle', 0.06), 170); setTimeout(() => this.blip(262, 196, 0.34, 'triangle', 0.06), 340); }
  escaped() { this.blip(523, 523, 0.12, 'square', 0.05); setTimeout(() => this.blip(659, 659, 0.12, 'square', 0.05), 130); setTimeout(() => this.blip(784, 1046, 0.3, 'square', 0.05), 260); }
}
