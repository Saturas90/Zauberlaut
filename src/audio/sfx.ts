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

  jump(): void {
    this.play({ from: 260, to: 620, length: 0.2, volume: 0.13 });
  }

  land(): void {
    this.play({ from: 150, to: 80, length: 0.09, volume: 0.12 });
  }

  /** Mit jedem Buchstaben eine Stufe höher. */
  collect(index: number): void {
    const scale = [523, 587, 659, 784, 880, 1047, 1175, 1319];
    const base = scale[index % scale.length] ?? 523;
    this.play(
      { from: base, length: 0.16, type: 'triangle', volume: 0.2 },
      { at: 0.08, from: base * 1.25, length: 0.16, type: 'triangle', volume: 0.17 },
      { at: 0.16, from: base * 1.5, length: 0.32, type: 'triangle', volume: 0.17 },
    );
  }

  /**
   * Falscher Buchstabe: zwei Töne abwärts, „nö-nö“. Deutlich anders als der
   * Erfolgston, aber nicht streng. Hoch genug für die kleinen Lautsprecher von Handys.
   */
  decoy(): void {
    this.play(
      { from: 440, to: 415, length: 0.2, type: 'square', volume: 0.1 },
      { from: 440, to: 415, length: 0.2, type: 'triangle', volume: 0.22 },
      { at: 0.24, from: 311, to: 277, length: 0.36, type: 'square', volume: 0.1 },
      { at: 0.24, from: 311, to: 277, length: 0.36, type: 'triangle', volume: 0.22 },
    );
  }

  fall(): void {
    this.play({ from: 520, to: 130, length: 0.55, volume: 0.11 });
  }

  stumble(): void {
    this.play({ from: 210, to: 90, length: 0.16, type: 'triangle', volume: 0.2 }, { at: 0.12, from: 330, to: 200, length: 0.2, volume: 0.09 });
  }

  tap(): void {
    this.play({ from: 440, to: 560, length: 0.08, volume: 0.12 });
  }

  /** Gesperrt: freundliches Kopfschütteln. */
  nope(): void {
    this.play({ from: 240, length: 0.1, volume: 0.12 }, { at: 0.13, from: 200, length: 0.14, volume: 0.12 });
  }

  /** Dampfpfeife: einmal kurz, einmal lang. */
  whistle(): void {
    for (const { at, length } of [
      { at: 0, length: 0.22 },
      { at: 0.32, length: 0.75 },
    ]) {
      for (const from of [587, 740, 880]) this.play({ at, from: from * 0.97, to: from, length, type: 'triangle', volume: 0.09 });
    }
  }

  /** Gong wie vor einer Durchsage am Flughafen: drei Töne, die ineinander ausklingen. */
  gong(): void {
    [659, 523, 784].forEach((from, i) => {
      const at = i * 0.3;
      this.play({ at, from, length: 0.8, volume: 0.2 }, { at, from: from * 2, length: 0.4, volume: 0.05 });
    });
  }

  fanfare(): void {
    [523, 659, 784, 1047, 784, 1047].forEach((from, i) => {
      this.play({ at: i * 0.13, from, length: i === 5 ? 0.6 : 0.2, type: 'triangle', volume: 0.18 });
    });
  }
}
