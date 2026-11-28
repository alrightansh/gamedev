/** Placeholder sound: tiny synthesised cues so combat has audible feedback. Hooks are final; sounds are not. */
type Cue = 'hit' | 'crit' | 'hurt' | 'dodge' | 'parry' | 'bell' | 'death' | 'cast' | 'seal' | 'open' | 'read' | 'bossDown';
const SHAPES: Record<Cue, [OscillatorType, number, number, number, number]> = {
  // [wave, start Hz, end Hz, seconds, gain]
  hit: ['square', 220, 110, 0.07, 0.12], crit: ['square', 440, 160, 0.12, 0.16], hurt: ['sawtooth', 160, 60, 0.18, 0.18],
  dodge: ['triangle', 500, 900, 0.09, 0.08], parry: ['triangle', 900, 1400, 0.14, 0.16], bell: ['sine', 392, 388, 1.2, 0.2],
  death: ['sawtooth', 200, 40, 0.5, 0.14], cast: ['triangle', 300, 260, 0.05, 0.05], seal: ['sawtooth', 90, 60, 0.4, 0.14],
  open: ['sine', 300, 600, 0.3, 0.1], read: ['sine', 660, 660, 0.12, 0.06], bossDown: ['sine', 196, 98, 2.0, 0.2],
};

export class Sfx {
  private ctx: AudioContext | null = null;
  muted = false;
  play(cue: Cue): void {
    if (this.muted) return;
    try {
      this.ctx ??= new AudioContext();
      const [type, f0, f1, dur, gain] = SHAPES[cue];
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator(), amp = this.ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(f0, t); osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      amp.gain.setValueAtTime(gain, t); amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(amp).connect(this.ctx.destination); osc.start(t); osc.stop(t + dur);
    } catch { /* audio unavailable: stay silent */ }
  }
}
