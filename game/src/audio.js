// Turkey Trot — all sound is synthesized with the Web Audio API.
// No audio files are loaded, so the game stays fully offline.
// The context is created on the first user gesture (browsers block audio
// before one); every call is guarded, so a silent environment never breaks
// the game.

export class SoundFX {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  // Call from any user gesture (key, click) to unlock audio.
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // One short oscillator blip: a note that slides from `from` to `to`.
  blip(from, to, seconds, type, volume) {
    if (this.muted || !this.context || this.context.state !== 'running') return;
    try {
      const now = this.context.currentTime;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(from, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + seconds);
      gain.gain.setValueAtTime(volume || 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
      osc.connect(gain);
      gain.connect(this.context.destination);
      osc.start(now);
      osc.stop(now + seconds + 0.02);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  jump() {
    this.blip(280, 620, 0.14, 'square', 0.06);
  }

  duck() {
    this.blip(420, 180, 0.1, 'sine', 0.05);
  }

  corn() {
    this.blip(880, 880, 0.07, 'sine', 0.07);
    if (!this.context) return;
    setTimeout(() => this.blip(1320, 1320, 0.09, 'sine', 0.07), 60);
  }

  pie() {
    this.blip(660, 660, 0.08, 'triangle', 0.08);
    setTimeout(() => this.blip(990, 990, 0.08, 'triangle', 0.08), 70);
    setTimeout(() => this.blip(1320, 1320, 0.12, 'triangle', 0.08), 140);
  }

  stumble() {
    this.blip(220, 70, 0.25, 'sawtooth', 0.1);
  }

  caught() {
    this.blip(392, 392, 0.16, 'sawtooth', 0.09);
    setTimeout(() => this.blip(311, 311, 0.16, 'sawtooth', 0.09), 160);
    setTimeout(() => this.blip(233, 150, 0.4, 'sawtooth', 0.09), 320);
  }

  escaped() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((note, i) => {
      setTimeout(() => this.blip(note, note, 0.18, 'triangle', 0.09), i * 130);
    });
  }

  click() {
    this.blip(700, 500, 0.05, 'square', 0.04);
  }
}
