// Procedural Web Audio API sound engine — zero external assets

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _ready() {
    if (this.muted) return false;
    this.unlock();
    return Boolean(this.ctx);
  }

  _tone({ type = 'sine', startFreq, endFreq, duration = 0.12, gain = 0.12, delay = 0 }) {
    if (!this._ready()) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, t0);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  _noise(duration = 0.16, gain = 0.12, filterFreq = 800) {
    if (!this._ready()) return;
    const t0 = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    filter.Q.setValueAtTime(1.2, t0);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  uiClick() {
    this._tone({ type: 'triangle', startFreq: 520, endFreq: 740, duration: 0.05, gain: 0.05 });
  }

  jump() {
    this._tone({ type: 'triangle', startFreq: 210, endFreq: 460, duration: 0.11, gain: 0.1 });
  }

  pebbleThrow() {
    this._tone({ type: 'sine', startFreq: 680, endFreq: 980, duration: 0.08, gain: 0.07 });
  }

  pebbleClink() {
    this._tone({ type: 'triangle', startFreq: 1380, endFreq: 860, duration: 0.06, gain: 0.07 });
  }

  slideOpen() {
    this._noise(0.14, 0.09, 360);
    this._tone({ type: 'sawtooth', startFreq: 190, endFreq: 95, duration: 0.15, gain: 0.06 });
  }

  slam() {
    this._noise(0.2, 0.18, 220);
    this._tone({ type: 'triangle', startFreq: 110, endFreq: 42, duration: 0.2, gain: 0.16 });
  }

  crumble() {
    this._noise(0.22, 0.14, 520);
    this._tone({ type: 'sawtooth', startFreq: 140, endFreq: 52, duration: 0.16, gain: 0.08 });
  }

  spikeSnap() {
    this._tone({ type: 'square', startFreq: 320, endFreq: 920, duration: 0.07, gain: 0.06 });
    this._tone({ type: 'sawtooth', startFreq: 180, endFreq: 90, duration: 0.09, gain: 0.05, delay: 0.03 });
  }

  doorSlide() {
    this._tone({ type: 'sine', startFreq: 540, endFreq: 280, duration: 0.18, gain: 0.09 });
    this._tone({ type: 'triangle', startFreq: 400, endFreq: 210, duration: 0.15, gain: 0.05, delay: 0.06 });
  }

  fakeDoor() {
    this._tone({ type: 'sawtooth', startFreq: 420, endFreq: 110, duration: 0.26, gain: 0.09 });
    this._tone({ type: 'square', startFreq: 680, endFreq: 220, duration: 0.14, gain: 0.06, delay: 0.04 });
  }

  gravityFlip() {
    this._tone({ type: 'sine', startFreq: 240, endFreq: 760, duration: 0.22, gain: 0.09 });
    this._tone({ type: 'triangle', startFreq: 360, endFreq: 960, duration: 0.18, gain: 0.05, delay: 0.04 });
  }

  gaslight() {
    this._tone({ type: 'sawtooth', startFreq: 460, endFreq: 230, duration: 0.18, gain: 0.07 });
    this._tone({ type: 'square', startFreq: 310, endFreq: 620, duration: 0.12, gain: 0.04, delay: 0.1 });
  }

  die() {
    this._noise(0.22, 0.16, 420);
    this._tone({ type: 'sawtooth', startFreq: 220, endFreq: 62, duration: 0.24, gain: 0.11 });
  }

  taunt() {
    this._tone({ type: 'sawtooth', startFreq: 260, endFreq: 220, duration: 0.08, gain: 0.045 });
    this._tone({ type: 'sawtooth', startFreq: 210, endFreq: 175, duration: 0.1, gain: 0.045, delay: 0.08 });
  }

  clear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this._tone({ type: 'triangle', startFreq: freq, duration: 0.24, gain: 0.09, delay: i * 0.06 });
    });
  }

  victory() {
    const chord = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    chord.forEach((freq, i) => {
      this._tone({ type: 'triangle', startFreq: freq, duration: 0.55, gain: 0.09, delay: i * 0.08 });
    });
  }

  sawPop() {
    this._tone({ type: 'sawtooth', startFreq: 180, endFreq: 420, duration: 0.14, gain: 0.065 });
  }

  dartFire() {
    this._noise(0.08, 0.1, 1400);
    this._tone({ type: 'square', startFreq: 880, endFreq: 260, duration: 0.09, gain: 0.05 });
  }

  wallPush() {
    this._noise(0.22, 0.12, 260);
    this._tone({ type: 'sawtooth', startFreq: 95, endFreq: 68, duration: 0.22, gain: 0.08 });
  }
}

export const audio = new SoundEngine();
