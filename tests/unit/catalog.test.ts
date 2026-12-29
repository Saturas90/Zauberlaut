import { describe, expect, test } from 'vitest';
import { CHAPTERS, type Puzzle, puzzleById, PUZZLES, puzzlesOf, sequences, solutionOf } from '../../src/core/catalog';
import { checkPuzzle } from '../../src/core/check';

test('24 Rätsel in drei Kapiteln zu je acht', () => {
  expect(PUZZLES).toHaveLength(24);
  for (const chapter of CHAPTERS) expect(puzzlesOf(chapter)).toHaveLength(8);
  expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(24);
  expect(PUZZLES.map((p) => p.slots)).toEqual([...Array<number>(16).fill(1), 2, 2, 2, 2, 1, 2, 2, 2]);
});

test('die Rätsel entsprechen dem Auftrag und seiner Erweiterung', () => {
  const list = PUZZLES.map((p) => {
    const others = Object.values(p.results).flatMap((r) => (r.kind === 'word' && r.word !== p.from.word ? [r.word] : []));
    return `${p.from.word}-${p.to.word} ${[...p.stones].sort().join(' ')}${others.length ? ` | ${others.sort().join(' ')}` : ''}`;
  });
  expect(list).toEqual([
    'Tisch-Fisch F M',
    'Tonne-Sonne L S',
    'Hase-Nase K N',
    'Dose-Rose H R | Hose',
    'Wurm-Turm L T',
    'Hund-Mund L M',
    'Zahn-Hahn H M',
    'Puppe-Suppe S W',
    'Haus-Maus F L M | Laus',
    'Kanne-Wanne L T W | Tanne',
    'Topf-Kopf K M Z | Zopf',
    'Buch-Tuch K M T',
    'Kuh-Schuh B M SCH | Buh Muh',
    'Wal-Schal N R SCH',
    'Ziege-Wiege K M W',
    'Bauch-Rauch F L R | Lauch',
    'Lücke-Brücke B M R | Mücke',
    'Socke-Glocke F G L | Flocke Locke',
    'Hügel-Flügel B F L | Bügel',
    'Schüssel-Schlüssel L R SCH | Rüssel',
    'Spatz-Schatz L M SCH | Latz',
    'Tasche-Flasche B F L',
    'Topf-Knopf K N Z | Kopf Zopf',
    'Taube-Traube R SCH T | Schraube',
  ]);
});

test.each(PUZZLES.map((p) => [p.id, p] as const))('%s ist fehlerfrei', (_id, puzzle) => {
  expect(checkPuzzle(puzzle)).toEqual([]);
});

test('zwei Plätze ergeben mit drei Steinen neun Folgen', () => {
  expect(sequences(puzzleById('bruecke'))).toHaveLength(9);
  expect(solutionOf(puzzleById('bruecke'))).toEqual(['B', 'R']);
});

describe('Gegenprobe: fehlerhafte Rätsel fallen auf', () => {
  const base = puzzleById('fisch');
  const two = puzzleById('bruecke');
  const without = (puzzle: Puzzle, key: string): Puzzle['results'] => Object.fromEntries(Object.entries(puzzle.results).filter(([k]) => k !== key));
  const cases: [string, Puzzle, RegExp][] = [
    ['anderer Reimteil', { ...base, to: { word: 'Busch', ipa: 'bʊʃ' } }, /Reimteil isch fehlt in Busch/],
    ['gleiche Schrift, anderer Klang', { ...base, to: { word: 'Fisch', ipa: 'fiːʃ' } }, /Lautschrift/],
    ['falscher Anlaut', { ...base, onset: 'K' }, /ergibt nicht Tisch/],
    ['Ergebnis passt nicht zum Stein', { ...base, results: { ...base.results, M: { kind: 'nonsense', word: 'Nisch', ipa: 'nɪʃ' } } }, /M \+ isch ergibt nicht Nisch/],
    ['Lautschrift passt nicht zum Stein', { ...base, results: { ...base.results, M: { kind: 'nonsense', word: 'Misch', ipa: 'nɪʃ' } } }, /ergibt nicht nɪʃ/],
    ['keine Lösung', { ...base, results: { ...base.results, F: { kind: 'nonsense', word: 'Fisch', ipa: 'fɪʃ' } } }, /0 Lösungen/],
    ['zwei Lösungen', { ...base, results: { ...base.results, M: { kind: 'solution', word: 'Misch', ipa: 'mɪʃ' } } }, /2 Lösungen/],
    ['fehlendes Ergebnis', { ...base, results: without(base, 'M') }, /kein Ergebnis für M/],
    ['fehlende Steinfolge', { ...two, results: without(two, 'R+B') }, /kein Ergebnis für R\+B/],
    ['zweiter Platz ohne Zweck', { ...two, results: { ...two.results, B: { kind: 'solution', word: 'Brücke', ipa: 'bʁʏkə' } } }, /2 Plätze, aber die Lösung braucht 1/],
    ['unmögliche Folge', { ...base, results: { ...base.results, 'F+M': { kind: 'plop' } } }, /unmögliche Folge F\+M/],
    ['einzelner Stein purzelt', { ...two, results: { ...two.results, B: { kind: 'plop' } } }, /einzelner Stein/],
    ['Satz verrät die Lösung', { ...base, sentence: 'Nanu! Der Tisch ist ein Fisch.' }, /verrät Fisch/],
    ['Satz nennt das Ding nicht', { ...base, sentence: 'Nanu!' }, /nennt Tisch nicht/],
    ['doppelter Stein', { ...base, stones: ['F', 'M', 'F'] }, /verschiedene Steine/],
    [
      'Schimpfwort',
      {
        ...base,
        rime: { word: 'otze', ipa: 'ɔtsə' },
        onset: 'K',
        from: { word: 'Kotze', ipa: 'kɔtsə' },
        to: { word: 'Motze', ipa: 'mɔtsə' },
        stones: ['M', 'R'],
        results: { M: { kind: 'solution', word: 'Motze', ipa: 'mɔtsə' }, R: { kind: 'nonsense', word: 'Rotze', ipa: 'ʁɔtsə' } },
      },
      /Schimpfwort/,
    ],
  ];
  test.each(cases)('%s', (_name, puzzle, message) => {
    expect(checkPuzzle(puzzle).join('\n')).toMatch(message);
  });
});
