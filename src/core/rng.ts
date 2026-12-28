/** Kleiner Zufallsgenerator mit Seed (mulberry32). Rechnet nur mit 32-Bit-Ganzzahlen. */
export class Rng {
  private state: number;

  constructor(seed: number) {
    this.state = seed | 0;
  }

  /** Ganzzahl von 0 bis 2^32 - 1. */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }

  /** Ganzzahl von min bis max, beide eingeschlossen. */
  int(min: number, max: number): number {
    return min + (this.next() % (max - min + 1));
  }

  /** Trifft in `percent` von 100 Fällen zu. */
  chance(percent: number): boolean {
    return this.int(0, 99) < percent;
  }

  pick<T>(items: readonly T[]): T {
    const item = items[this.int(0, items.length - 1)];
    if (item === undefined) throw new Error('Rng.pick: leere Liste');
    return item;
  }
}

/** Seed aus Text (FNV-1a), damit derselbe Name immer dasselbe Level ergibt. */
export function hashText(text: string): number {
  let h = 0x811c9dc5;
  for (const char of text) {
    h ^= char.codePointAt(0) ?? 0;
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
