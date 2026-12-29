import { describe, expect, test } from 'vitest';
import { puzzleById, PUZZLES } from '../../src/core/catalog';
import { chapterDone, isOpen, nextUnsolved, puzzleAfter } from '../../src/core/progress';
import { IDLE_HELP_MS, Round } from '../../src/core/round';

const miss = (round: Round, stone: 'M' | 'K' | 'L' = 'M'): ReturnType<Round['finish']> => {
  round.tapStone(stone);
  round.tapThing();
  return round.finish();
};

describe('Spielzug', () => {
  test('Ding ohne Stein wird zerlegt, Stein klingt, Ding mit Stein verwandelt sich', () => {
    const round = new Round(puzzleById('fisch'));
    expect(round.tapThing()).toEqual([{ type: 'split' }]);
    expect(round.tapStone('F')).toEqual([{ type: 'sound', stone: 'F' }]);
    expect(round.slots).toEqual(['F']);
    expect(round.tapThing()).toMatchObject([{ type: 'cast', stones: ['F'], result: { word: 'Fisch' } }]);
    expect(round.phase).toBe('casting');
    round.finish();
    expect(round.phase).toBe('solved');
  });

  test('ein anderer Stein ersetzt den ausgewählten', () => {
    const round = new Round(puzzleById('fisch'));
    round.tapStone('F');
    round.tapStone('M');
    expect(round.placed).toEqual(['M']);
  });

  test('während des Zaubers und nach der Lösung bewirken Tipps nichts', () => {
    const round = new Round(puzzleById('fisch'));
    round.dropOnThing('F');
    for (const tap of [() => round.tapStone('M'), () => round.tapThing(), () => round.dropOnThing('M'), () => round.tapSlot(0)]) expect(tap()).toEqual([]);
    round.finish();
    expect(round.tapThing()).toEqual([]);
    expect(round.finish()).toEqual([]);
    expect(round.phase).toBe('solved');
  });

  test('fremde Steine werden nicht angenommen', () => {
    const round = new Round(puzzleById('fisch'));
    expect(round.tapStone('Z')).toEqual([]);
    expect(round.placed).toEqual([]);
  });
});

describe('zwei Steinplätze', () => {
  test('B und R ergeben Brücke, auch wenn erst der zweite Platz belegt wird', () => {
    const round = new Round(puzzleById('bruecke'));
    expect(round.place('R', 1)).toEqual([{ type: 'sound', stone: 'R' }]);
    expect(round.place('B', 0)).toMatchObject([{ type: 'sound', stone: 'B' }, { type: 'cast', stones: ['B', 'R'], result: { kind: 'solution', word: 'Brücke' } }]);
    expect(round.slots).toEqual(['B', 'R']);
    round.finish();
    expect(round.phase).toBe('solved');
  });

  test('ein Stein allein zählt auch auf dem zweiten Platz, und lässt sich herausnehmen', () => {
    const round = new Round(puzzleById('bruecke'));
    round.place('M', 1);
    expect(round.placed).toEqual(['M']);
    round.tapSlot(1);
    expect(round.placed).toEqual([]);
    round.place('M', 1);
    expect(round.tapThing()).toMatchObject([{ result: { kind: 'word', word: 'Mücke' } }]);
  });

  test('Unaussprechliches purzelt heraus und lässt sich danach neu legen', () => {
    const round = new Round(puzzleById('bruecke'));
    round.tapStone('R');
    expect(round.tapStone('B')).toMatchObject([{ type: 'sound' }, { type: 'cast', result: { kind: 'plop' } }]);
    round.finish();
    expect(round.slots).toEqual([null, null]);
    expect(round.phase).toBe('ready');
    expect(round.misses).toBe(1);
  });

  test('ein Stein zieht auf den anderen Platz um, statt doppelt zu liegen', () => {
    const round = new Round(puzzleById('bruecke'));
    round.place('R', 0);
    expect(round.place('R', 1)).toEqual([{ type: 'sound', stone: 'R' }]);
    expect(round.slots).toEqual([null, 'R']);
  });

  test('den zweiten Stein auf das Ding ziehen zaubert genau einmal', () => {
    const round = new Round(puzzleById('bruecke'));
    round.tapStone('B');
    expect(round.dropOnThing('R')).toMatchObject([{ type: 'cast', result: { word: 'Brücke' } }]);
  });

  test('während des Zaubers nehmen die Plätze nichts mehr an', () => {
    const round = new Round(puzzleById('bruecke'));
    round.tapStone('B');
    round.tapStone('R');
    expect(round.place('M', 1)).toEqual([]);
    expect(round.slots).toEqual(['B', 'R']);
  });
});

describe('Hilfen', () => {
  test('2 Fehlversuche: zerlegen, 3: Umriss, 4: richtiger Stein leuchtet', () => {
    const round = new Round(puzzleById('fisch'));
    expect(miss(round)).toEqual([]);
    expect(miss(round)).toEqual([{ type: 'split' }]);
    expect(round.outline).toBe(false);
    expect(miss(round)).toEqual([]);
    expect(round.outline).toBe(true);
    expect(round.glow).toBeNull();
    miss(round);
    expect(round.glow).toBe('F');
    round.tapStone('F');
    expect(round.glow).toBeNull();
    round.tapThing();
    round.finish();
    expect(round.outline).toBe(false);
  });

  test('bei zwei Plätzen leuchtet immer der nächste richtige Stein', () => {
    const round = new Round(puzzleById('bruecke'));
    for (let i = 0; i < 4; i++) miss(round);
    expect(round.glow).toBe('B');
    round.tapStone('B');
    expect(round.glow).toBe('R');
    round.tapStone('R');
    expect(round.glow).toBeNull();
    round.finish();
    expect(round.phase).toBe('solved');
  });

  test('nach 20 Sekunden Ruhe einmalig zerlegen, jede Berührung beginnt neu', () => {
    const round = new Round(puzzleById('fisch'));
    expect(round.tick(IDLE_HELP_MS - 1)).toEqual([]);
    round.tapStone('F');
    expect(round.tick(IDLE_HELP_MS - 1)).toEqual([]);
    expect(round.tick(1)).toEqual([{ type: 'split' }]);
    expect(round.tick(IDLE_HELP_MS * 3)).toEqual([]);
  });
});

test('Freischalten: der Reihe nach im Kapitel, das erste ist immer offen', () => {
  const open = (solved: string[], all = false): string[] => PUZZLES.filter((p) => isOpen(p, solved, all)).map((p) => p.id);
  expect(open([])).toEqual(['fisch', 'maus', 'bruecke']);
  expect(open(['fisch', 'maus', 'wanne'])).toEqual(['fisch', 'sonne', 'maus', 'wanne', 'kopf', 'bruecke']);
  expect(open([], true)).toHaveLength(24);
});

test('Reihenfolge und Kapitelende', () => {
  // Der Reihe nach gelöst, endet ein Kapitel mit seinem letzten Rätsel.
  const inOrder = PUZZLES.filter((p, i) => chapterDone(p, PUZZLES.slice(0, i + 1).map((q) => q.id)));
  expect(inOrder.map((p) => p.id)).toEqual(['suppe', 'rauch', 'traube']);
  // Kreuz und quer gelöst, endet es mit dem, das noch gefehlt hat.
  const others = ['sonne', 'nase', 'rose', 'turm', 'mund', 'hahn', 'suppe'];
  expect(chapterDone(puzzleById('fisch'), others)).toBe(false);
  expect(chapterDone(puzzleById('fisch'), [...others, 'fisch'])).toBe(true);
  expect(puzzleAfter(puzzleById('turm'))?.id).toBe('mund');
  expect(puzzleAfter(puzzleById('suppe'))?.id).toBe('maus');
  expect(puzzleAfter(puzzleById('traube'))).toBeNull();
  expect(nextUnsolved(['fisch'])?.id).toBe('sonne');
  expect(nextUnsolved(PUZZLES.map((p) => p.id))).toBeNull();
  // Wer die ersten 15 Rätsel schon gelöst hat, behält sie und bekommt als Nächstes die neuen.
  const first = ['fisch', 'sonne', 'nase', 'rose', 'turm', 'maus', 'wanne', 'kopf', 'tuch', 'schuh', 'bruecke', 'glocke', 'fluegel', 'schluessel', 'schatz'];
  expect(nextUnsolved(first)?.id).toBe('mund');
  for (const id of ['mund', 'schal', 'flasche']) expect(isOpen(puzzleById(id), first, false), id).toBe(true);
});
