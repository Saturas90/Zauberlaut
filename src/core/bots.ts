import { PUZZLES, type Puzzle, solutionOf } from './catalog';
import { isOpen, puzzleAfter } from './progress';
import type { Rng } from './rng';
import { type Reaction, Round } from './round';

/** So lange dauert ein Zauber samt Rückverwandlung in der Simulation. */
export const CAST_MS = 5000;

/** Spielt das ganze Spiel ohne Bild und Ton, mit derselben Logik wie die Oberfläche. */
export class Simulation {
  readonly solved: string[] = [];
  readonly heard: Reaction[] = [];
  round: Round;
  private castLeft = 0;

  constructor(first: Puzzle) {
    this.round = new Round(first);
  }

  get done(): boolean {
    return PUZZLES.every((p) => this.solved.includes(p.id));
  }

  open(puzzle: Puzzle): boolean {
    if (!isOpen(puzzle, this.solved, false)) return false;
    this.round = new Round(puzzle);
    this.castLeft = 0;
    return true;
  }

  react(reactions: readonly Reaction[]): void {
    for (const reaction of reactions) {
      this.heard.push(reaction);
      if (reaction.type === 'cast') this.castLeft = CAST_MS;
    }
  }

  /** Lässt Zeit vergehen und beendet dabei laufende Zauber. */
  wait(ms: number): void {
    if (this.castLeft > 0) {
      this.castLeft -= ms;
      if (this.castLeft > 0) return;
      this.castLeft = 0;
      this.react(this.round.finish());
      if (this.round.phase === 'solved' && !this.solved.includes(this.round.puzzle.id)) this.solved.push(this.round.puzzle.id);
      return;
    }
    this.react(this.round.tick(ms));
  }

  /** Nach der Lösung weiter zum nächsten Rätsel. */
  next(): void {
    if (this.round.phase !== 'solved') return;
    const after = puzzleAfter(this.round.puzzle);
    if (after) this.open(after);
  }
}

/** Ein Bot macht bei jedem Aufruf genau einen Schritt. */
export type Bot = (sim: Simulation) => void;

/** Hört sich das Wort an, legt die richtigen Steine und zaubert. */
export const perfectBot: Bot = (sim) => {
  const { round } = sim;
  if (round.phase === 'solved') { sim.next(); return; }
  if (round.phase === 'casting') { sim.wait(500); return; }
  const stone = solutionOf(round.puzzle)[round.placed.length];
  sim.react(stone ? round.tapStone(stone) : round.tapThing());
};

/** Tippt irgendwohin, wartet aber jeden Zauber ab. */
export function randomBot(rng: Rng): Bot {
  return (sim) => {
    const { round } = sim;
    if (round.phase === 'solved') { sim.next(); return; }
    if (round.phase === 'casting') { sim.wait(500); return; }
    sim.react(randomTap(round, rng));
    sim.wait(rng.int(0, 4000));
  };
}

/** Tippt ohne Pause weiter, auch während der Animationen und auf schon gelöste Rätsel. */
export function wildBot(rng: Rng): Bot {
  return (sim) => {
    for (let i = rng.int(1, 6); i > 0; i--) sim.react(randomTap(sim.round, rng));
    sim.wait(rng.int(1, 400));
    if (rng.chance(30)) sim.next();
    // Springt manchmal mitten im Zauber in ein anderes Rätsel.
    if (rng.chance(1)) sim.open(rng.pick(PUZZLES));
  };
}

/** Schaut nur zu. */
export const idleBot: Bot = (sim) => sim.wait(1000);

function randomTap(round: Round, rng: Rng): Reaction[] {
  const stone = rng.pick(round.puzzle.stones);
  switch (rng.int(0, 5)) {
    case 0:
    case 1:
      return round.tapStone(stone);
    case 2:
      return round.tapSlot(rng.int(0, 2));
    case 3:
      return round.dropOnThing(stone);
    case 4:
      return round.place(stone, rng.int(0, 2));
    default:
      return round.tapThing();
  }
}
