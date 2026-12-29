import { expect, test } from 'vitest';
import { type Bot, idleBot, perfectBot, randomBot, Simulation, wildBot } from '../../src/core/bots';
import { puzzleById, PUZZLES } from '../../src/core/catalog';
import { Rng } from '../../src/core/rng';

const start = (): Simulation => new Simulation(puzzleById('fisch'));

/** Spielt, bis alles gelöst ist. Ergibt die Zahl der Schritte oder scheitert an der Sackgasse. */
function play(sim: Simulation, bot: Bot, limit: number): number {
  for (let step = 1; step <= limit; step++) {
    bot(sim);
    if (sim.done) return step;
  }
  throw new Error(`Sackgasse: nach ${limit} Schritten nur ${sim.solved.join(', ')} gelöst, zuletzt ${sim.round.puzzle.id}`);
}

test('der perfekte Bot löst alles ohne Fehlversuch', () => {
  const sim = start();
  play(sim, perfectBot, 400);
  expect(sim.solved).toEqual(PUZZLES.map((p) => p.id));
  const casts = sim.heard.filter((r) => r.type === 'cast');
  expect(casts).toHaveLength(24);
  expect(casts.every((c) => c.result.kind === 'solution')).toBe(true);
});

test('der zufällige Bot löst mit 1000 Seeds alles', () => {
  for (let seed = 0; seed < 1000; seed++) play(start(), randomBot(new Rng(seed)), 20_000);
});

test('der wild tippende Bot löst mit 1000 Seeds alles', () => {
  // Er springt oft zurück und braucht für 24 Rätsel bis zu 115.000 Schritte. Die Grenze soll nur eine Sackgasse zeigen.
  for (let seed = 0; seed < 1000; seed++) {
    const sim = start();
    // Er springt auch in andere Rätsel. Wo er am Ende feststeckt, darf nichts gesperrt sein.
    const bot = wildBot(new Rng(seed));
    play(sim, (s) => (s.round.phase === 'solved' && s.solved.length < PUZZLES.length && PUZZLES.at(-1) === s.round.puzzle ? openFirstLeft(s) : bot(s)), 200_000);
  }
});

function openFirstLeft(sim: Simulation): void {
  const left = PUZZLES.find((p) => !sim.solved.includes(p.id));
  if (!left || !sim.open(left)) throw new Error('Das erste ungelöste Rätsel ist gesperrt');
}

test('der untätige Bot bekommt einmal Hilfe, danach ist jedes Rätsel weiter lösbar', () => {
  for (const puzzle of PUZZLES) {
    const sim = new Simulation(puzzle);
    for (let i = 0; i < 3600; i++) idleBot(sim);
    expect(sim.heard).toEqual([{ type: 'split' }]);
    expect(sim.round.phase).toBe('ready');
    for (let i = 0; i < 20 && sim.round.phase !== 'solved'; i++) perfectBot(sim);
    expect(sim.round.phase).toBe('solved');
  }
});
