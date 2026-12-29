import { type Puzzle, type Result, resultOf, solutionOf, type Stone } from './catalog';

/** Nach so viel Ruhe wird das Wort einmalig noch einmal zerlegt. */
export const IDLE_HELP_MS = 20_000;
export const MISSES_UNTIL_SPLIT = 2;
export const MISSES_UNTIL_OUTLINE = 3;
export const MISSES_UNTIL_GLOW = 4;

/** Was die Oberfläche nach einer Eingabe zeigen und sagen soll. */
export type Reaction =
  /** Laut des Steins abspielen. */
  | { readonly type: 'sound'; readonly stone: Stone }
  /** „Tisch“, dann „T ... isch“. */
  | { readonly type: 'split' }
  /** Der Zauber. Danach muss die Oberfläche finish() rufen. */
  | { readonly type: 'cast'; readonly stones: readonly Stone[]; readonly result: Result };

export type Phase = 'ready' | 'casting' | 'solved';

/** Ein Rätsel, während es gespielt wird. Kennt weder Bild noch Ton, nur Eingaben und vergangene Zeit. */
export class Round {
  private readonly places: (Stone | null)[];
  private state: Phase = 'ready';
  private missCount = 0;
  private idle = 0;
  private idleHelped = false;
  private last: Result | null = null;

  constructor(readonly puzzle: Puzzle) {
    this.places = Array.from({ length: puzzle.slots }, () => null);
  }

  get phase(): Phase {
    return this.state;
  }
  get misses(): number {
    return this.missCount;
  }
  /** Inhalt der Steinplätze von links nach rechts. Bei einem Platz ist das der ausgewählte Stein. */
  get slots(): readonly (Stone | null)[] {
    return this.places;
  }
  get placed(): Stone[] {
    return this.places.filter((s) => s !== null);
  }
  /** Der Umriss des gesuchten Dings ist zu sehen. */
  get outline(): boolean {
    return this.state !== 'solved' && this.missCount >= MISSES_UNTIL_OUTLINE;
  }
  /** Dieser Stein leuchtet. */
  get glow(): Stone | null {
    if (this.state !== 'ready' || this.missCount < MISSES_UNTIL_GLOW) return null;
    const solution = solutionOf(this.puzzle);
    const placed = this.placed;
    const onTheWay = placed.every((stone, i) => stone === solution[i]);
    return (onTheWay ? solution[placed.length] : solution[0]) ?? null;
  }

  /** Stein antippen: Er klingt und liegt im nächsten freien Platz. Ist alles voll, ersetzt er den letzten. */
  tapStone(stone: Stone): Reaction[] {
    return this.place(stone);
  }

  /**
   * Stein auf einen bestimmten Platz ziehen, ohne Angabe auf den nächsten freien. Liegt er schon woanders, zieht er um.
   * Sind danach beide Plätze voll, beginnt der Zauber von selbst.
   */
  place(stone: Stone, wanted?: number): Reaction[] {
    if (!this.touch() || !this.puzzle.stones.includes(stone)) return [];
    this.put(stone, wanted);
    const full = this.places.length > 1 && !this.places.includes(null);
    return [{ type: 'sound', stone }, ...(full ? this.tapThing() : [])];
  }

  private put(stone: Stone, wanted?: number): void {
    const chosen = wanted !== undefined && wanted in this.places ? wanted : null;
    const now = this.places.indexOf(stone);
    if (now >= 0) {
      if (chosen === null) return;
      this.places[now] = null;
    }
    const free = this.places.indexOf(null);
    this.places[chosen ?? (free >= 0 ? free : this.places.length - 1)] = stone;
  }

  /** Stein wieder herausnehmen. */
  tapSlot(index: number): Reaction[] {
    if (!this.touch()) return [];
    if (index in this.places) this.places[index] = null;
    return [];
  }

  /** Ding antippen: Mit Stein wird gezaubert, ohne wird das Wort zerlegt. */
  tapThing(): Reaction[] {
    if (!this.touch()) return [];
    const stones = this.placed;
    if (stones.length === 0) return [{ type: 'split' }];
    const result = resultOf(this.puzzle, stones);
    this.state = 'casting';
    this.last = result;
    return [{ type: 'cast', stones, result }];
  }

  /** Stein auf das Ding ziehen: hineinlegen und gleich zaubern. */
  dropOnThing(stone: Stone): Reaction[] {
    if (!this.touch() || !this.puzzle.stones.includes(stone)) return [];
    this.put(stone);
    return this.tapThing();
  }

  /** Die Zauberanimation ist vorbei. */
  finish(): Reaction[] {
    if (this.state !== 'casting') return [];
    this.idle = 0;
    this.places.fill(null);
    if (this.last?.kind === 'solution') {
      this.state = 'solved';
      return [];
    }
    this.state = 'ready';
    this.missCount += 1;
    return this.missCount === MISSES_UNTIL_SPLIT ? [{ type: 'split' }] : [];
  }

  /** Vergangene Zeit melden, solange das Spiel zu sehen ist. */
  tick(ms: number): Reaction[] {
    if (this.state !== 'ready' || this.idleHelped) return [];
    this.idle += ms;
    if (this.idle < IDLE_HELP_MS) return [];
    this.idleHelped = true;
    return [{ type: 'split' }];
  }

  /** Jede Berührung beendet die Ruhe. Ergibt false, wenn gerade nichts angenommen wird. */
  private touch(): boolean {
    this.idle = 0;
    return this.state === 'ready';
  }
}
