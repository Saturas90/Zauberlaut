import type { AudioEngine } from './engine';

interface Tone {
  readonly at?: number;
  readonly from: number;
  readonly to?: number;
  readonly length: number;
  readonly type?: OscillatorType;
  readonly volume?: number;
}

/** Alle Effekte entstehen aus einfachen Schwingungen, es gibt keine Klangdateien. */
export class Sfx {
  constructor(private readonly engine: AudioEngine) {}

  private play(...tones: Tone[]): void {
    const out = this.engine.output;
    if (!out) return;
    const { context, master } = out;
    for (const { at = 0, from, to = from, length, type = 'sine', volume = 0.2 } of tones) {
      const start = context.currentTime + at;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + length);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.02, length / 4));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
      osc.connect(gain).connect(master);
      osc.start(start);
      osc.stop(start + length + 0.02);
    }
  }

  /** Ein Stein fliegt. */
  swish(): void {
    this.play({ from: 300, to: 900, length: 0.28, volume: 0.09 });
  }

  /** Das Ding verwandelt sich. */
  magic(): void {
    [784, 988, 1175, 1568].forEach((from, i) => this.play({ at: i * 0.05, from, length: 0.22, type: 'triangle', volume: 0.07 }));
  }

  /** Unaussprechlich: Die Steine purzeln heraus. */
  plop(): void {
    this.play({ from: 520, to: 120, length: 0.13, volume: 0.26 }, { at: 0.2, from: 620, to: 160, length: 0.12, volume: 0.2 }, { at: 0.34, from: 700, to: 200, length: 0.1, volume: 0.14 });
  }

  /** Etwas Lustiges ist entstanden. Freundlich, kein Fehlersignal. */
  boing(): void {
    this.play({ from: 180, to: 420, length: 0.16, type: 'triangle', volume: 0.2 }, { at: 0.16, from: 420, to: 240, length: 0.14, type: 'triangle', volume: 0.17 }, { at: 0.3, from: 240, to: 340, length: 0.14, type: 'triangle', volume: 0.12 });
  }

  hop(): void {
    this.play({ from: 260, to: 900, length: 0.3, volume: 0.16 }, { at: 0.42, from: 900, to: 380, length: 0.26, volume: 0.1 });
  }

  step(): void {
    this.play({ from: 170, to: 120, length: 0.05, volume: 0.07 });
  }

  tap(): void {
    this.play({ from: 440, to: 560, length: 0.08, volume: 0.12 });
  }

  /** Gesperrt: freundliches Kopfschütteln. */
  nope(): void {
    this.play({ from: 240, length: 0.1, volume: 0.12 }, { at: 0.13, from: 200, length: 0.14, volume: 0.12 });
  }

  /** Glockenschlag. */
  bell(): void {
    for (const at of [0, 0.55]) this.play({ at, from: 523, length: 1.1, volume: 0.18 }, { at, from: 1318, length: 0.7, volume: 0.07 }, { at, from: 2093, length: 0.4, volume: 0.04 });
  }

  fanfare(): void {
    [523, 659, 784, 1047, 784, 1047].forEach((from, i) => {
      this.play({ at: i * 0.13, from, length: i === 5 ? 0.6 : 0.2, type: 'triangle', volume: 0.18 });
    });
  }
}
