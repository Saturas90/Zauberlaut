/** Alle Rätsel: welches Wort falsch dasteht, welche Steine es gibt und was jede Steinfolge ergibt. */

/** Ein Lautstein. SCH ist ein einziger Laut und deshalb ein einziger Stein. */
export type Stone = 'B' | 'F' | 'G' | 'H' | 'K' | 'L' | 'M' | 'N' | 'R' | 'S' | 'SCH' | 'T' | 'W' | 'Z';

/** Anlaute in Lautschrift. Folgen aus zwei Steinen setzen sich daraus zusammen. */
export const SOUND_IPA: Readonly<Record<string, string>> = {
  B: 'b',
  D: 'd',
  F: 'f',
  G: 'ɡ',
  H: 'h',
  K: 'k',
  L: 'l',
  M: 'm',
  N: 'n',
  P: 'p',
  R: 'ʁ',
  S: 'z',
  SCH: 'ʃ',
  SP: 'ʃp',
  T: 't',
  W: 'v',
  Z: 'ts',
};

export interface Word {
  /** Wie es geschrieben wird: „Fisch“. */
  readonly word: string;
  readonly ipa: string;
}

export interface Outcome extends Word {
  /** Lösung, echtes Wort oder Quatschwort. */
  readonly kind: 'solution' | 'word' | 'nonsense';
}

/** Unaussprechlich: Die Steine purzeln wieder heraus. */
export interface Plop {
  readonly kind: 'plop';
}

export type Result = Outcome | Plop;

export interface Puzzle {
  readonly id: string;
  readonly chapter: number;
  /** So viele Steine passen in die Fassung. */
  readonly slots: 1 | 2;
  /** „Nanu! Im Bach schwimmt ein Tisch.“ */
  readonly sentence: string;
  /** Anlaut des falschen Worts, in Großbuchstaben. */
  readonly onset: string;
  /** Der Teil, der bleibt: „isch“. */
  readonly rime: Word;
  readonly from: Word;
  readonly to: Word;
  readonly stones: readonly Stone[];
  /** Zu jeder möglichen Steinfolge ein Ergebnis, Schlüssel wie „B+R“. */
  readonly results: Readonly<Record<string, Result>>;
}

const say = (word: string, ipa: string): Word => ({ word, ipa });
const solution = (word: string, ipa: string): Outcome => ({ kind: 'solution', word, ipa });
const real = (word: string, ipa: string): Outcome => ({ kind: 'word', word, ipa });
const silly = (word: string, ipa: string): Outcome => ({ kind: 'nonsense', word, ipa });
const plop: Plop = { kind: 'plop' };

export const PUZZLES: readonly Puzzle[] = [
  {
    id: 'fisch',
    chapter: 1,
    slots: 1,
    sentence: 'Nanu! Im Bach schwimmt ein Tisch.',
    onset: 'T',
    rime: say('isch', 'ɪʃ'),
    from: say('Tisch', 'tɪʃ'),
    to: say('Fisch', 'fɪʃ'),
    stones: ['M', 'F'],
    results: { F: solution('Fisch', 'fɪʃ'), M: silly('Misch', 'mɪʃ') },
  },
  {
    id: 'sonne',
    chapter: 1,
    slots: 1,
    sentence: 'Nanu! Am Himmel hängt eine Tonne.',
    onset: 'T',
    rime: say('onne', 'ɔnə'),
    from: say('Tonne', 'tɔnə'),
    to: say('Sonne', 'zɔnə'),
    stones: ['S', 'L'],
    results: { S: solution('Sonne', 'zɔnə'), L: silly('Lonne', 'lɔnə') },
  },
  {
    id: 'nase',
    chapter: 1,
    slots: 1,
    sentence: 'Nanu! Der Schneemann hat im Gesicht einen Hasen.',
    onset: 'H',
    rime: say('ase', 'aːzə'),
    from: say('Hase', 'haːzə'),
    to: say('Nase', 'naːzə'),
    stones: ['K', 'N'],
    results: { N: solution('Nase', 'naːzə'), K: silly('Kase', 'kaːzə') },
  },
  {
    id: 'rose',
    chapter: 1,
    slots: 1,
    sentence: 'Nanu! Auf dem Blumenstiel sitzt eine Dose.',
    onset: 'D',
    rime: say('ose', 'oːzə'),
    from: say('Dose', 'doːzə'),
    to: say('Rose', 'ʁoːzə'),
    stones: ['R', 'H'],
    results: { R: solution('Rose', 'ʁoːzə'), H: real('Hose', 'hoːzə') },
  },
  {
    id: 'turm',
    chapter: 1,
    slots: 1,
    sentence: 'Nanu! Aus der Burg ragt ein Wurm.',
    onset: 'W',
    rime: say('urm', 'ʊʁm'),
    from: say('Wurm', 'vʊʁm'),
    to: say('Turm', 'tʊʁm'),
    stones: ['L', 'T'],
    results: { T: solution('Turm', 'tʊʁm'), L: silly('Lurm', 'lʊʁm') },
  },
  {
    id: 'mund',
    chapter: 1,
    slots: 1,
    sentence: 'Nanu! Der Clown hat im Gesicht einen Hund.',
    onset: 'H',
    rime: say('und', 'ʊnt'),
    from: say('Hund', 'hʊnt'),
    to: say('Mund', 'mʊnt'),
    stones: ['L', 'M'],
    results: {
      M: solution('Mund', 'mʊnt'),
      L: silly('Lund', 'lʊnt'),
    },
  },
  {
    id: 'hahn',
    chapter: 1,
    slots: 1,
    sentence: 'Nanu! Auf dem Misthaufen kräht ein Zahn.',
    onset: 'Z',
    rime: say('ahn', 'aːn'),
    from: say('Zahn', 'tsaːn'),
    to: say('Hahn', 'haːn'),
    stones: ['H', 'M'],
    results: {
      H: solution('Hahn', 'haːn'),
      M: silly('Mahn', 'maːn'),
    },
  },
  {
    id: 'suppe',
    chapter: 1,
    slots: 1,
    sentence: 'Nanu! Im Teller schwimmt eine Puppe.',
    onset: 'P',
    rime: say('uppe', 'ʊpə'),
    from: say('Puppe', 'pʊpə'),
    to: say('Suppe', 'zʊpə'),
    stones: ['W', 'S'],
    results: {
      S: solution('Suppe', 'zʊpə'),
      W: silly('Wuppe', 'vʊpə'),
    },
  },
  {
    id: 'maus',
    chapter: 2,
    slots: 1,
    sentence: 'Nanu! Die Katze jagt ein Haus.',
    onset: 'H',
    rime: say('aus', 'aʊs'),
    from: say('Haus', 'haʊs'),
    to: say('Maus', 'maʊs'),
    stones: ['L', 'M', 'F'],
    results: { M: solution('Maus', 'maʊs'), L: real('Laus', 'laʊs'), F: silly('Faus', 'faʊs') },
  },
  {
    id: 'wanne',
    chapter: 2,
    slots: 1,
    sentence: 'Nanu! Das Schwein badet in einer Kanne.',
    onset: 'K',
    rime: say('anne', 'anə'),
    from: say('Kanne', 'kanə'),
    to: say('Wanne', 'vanə'),
    stones: ['T', 'L', 'W'],
    results: { W: solution('Wanne', 'vanə'), T: real('Tanne', 'tanə'), L: silly('Lanne', 'lanə') },
  },
  {
    id: 'kopf',
    chapter: 2,
    slots: 1,
    sentence: 'Nanu! Die Vogelscheuche hat obendrauf einen Topf.',
    onset: 'T',
    rime: say('opf', 'ɔpf'),
    from: say('Topf', 'tɔpf'),
    to: say('Kopf', 'kɔpf'),
    stones: ['K', 'Z', 'M'],
    results: { K: solution('Kopf', 'kɔpf'), Z: real('Zopf', 'tsɔpf'), M: silly('Mopf', 'mɔpf') },
  },
  {
    id: 'tuch',
    chapter: 2,
    slots: 1,
    sentence: 'Nanu! Auf der Wäscheleine hängt ein Buch.',
    onset: 'B',
    rime: say('uch', 'uːx'),
    from: say('Buch', 'buːx'),
    to: say('Tuch', 'tuːx'),
    stones: ['M', 'T', 'K'],
    results: { T: solution('Tuch', 'tuːx'), M: silly('Much', 'muːx'), K: silly('Kuch', 'kuːx') },
  },
  {
    id: 'schuh',
    chapter: 2,
    slots: 1,
    sentence: 'Nanu! Der Riese trägt an einem Fuß eine Kuh.',
    onset: 'K',
    rime: say('uh', 'uː'),
    from: say('Kuh', 'kuː'),
    to: say('Schuh', 'ʃuː'),
    stones: ['M', 'SCH', 'B'],
    results: { SCH: solution('Schuh', 'ʃuː'), M: real('Muh', 'muː'), B: real('Buh', 'buː') },
  },
  {
    id: 'schal',
    chapter: 2,
    slots: 1,
    sentence: 'Nanu! Die Giraffe trägt um den Hals einen Wal.',
    onset: 'W',
    rime: say('al', 'aːl'),
    from: say('Wal', 'vaːl'),
    to: say('Schal', 'ʃaːl'),
    stones: ['N', 'R', 'SCH'],
    results: {
      SCH: solution('Schal', 'ʃaːl'),
      N: silly('Nal', 'naːl'),
      R: silly('Ral', 'ʁaːl'),
    },
  },
  {
    id: 'wiege',
    chapter: 2,
    slots: 1,
    sentence: 'Nanu! Das Baby schläft in einer Ziege.',
    onset: 'Z',
    rime: say('iege', 'iːɡə'),
    from: say('Ziege', 'tsiːɡə'),
    to: say('Wiege', 'viːɡə'),
    stones: ['W', 'M', 'K'],
    results: {
      W: solution('Wiege', 'viːɡə'),
      M: silly('Miege', 'miːɡə'),
      K: silly('Kiege', 'kiːɡə'),
    },
  },
  {
    id: 'rauch',
    chapter: 2,
    slots: 1,
    sentence: 'Nanu! Aus dem Schornstein kommt ein Bauch.',
    onset: 'B',
    rime: say('auch', 'aʊx'),
    from: say('Bauch', 'baʊx'),
    to: say('Rauch', 'ʁaʊx'),
    stones: ['F', 'R', 'L'],
    results: {
      R: solution('Rauch', 'ʁaʊx'),
      L: real('Lauch', 'laʊx'),
      F: silly('Fauch', 'faʊx'),
    },
  },
  {
    id: 'bruecke',
    chapter: 3,
    slots: 2,
    sentence: 'Nanu! Im Weg über den Fluss ist eine Lücke.',
    onset: 'L',
    rime: say('ücke', 'ʏkə'),
    from: say('Lücke', 'lʏkə'),
    to: say('Brücke', 'bʁʏkə'),
    stones: ['R', 'M', 'B'],
    results: {
      B: silly('Bücke', 'bʏkə'),
      R: silly('Rücke', 'ʁʏkə'),
      M: real('Mücke', 'mʏkə'),
      'B+R': solution('Brücke', 'bʁʏkə'),
      'B+M': plop,
      'R+B': plop,
      'R+M': plop,
      'M+B': plop,
      'M+R': plop,
    },
  },
  {
    id: 'glocke',
    chapter: 3,
    slots: 2,
    sentence: 'Nanu! Im Kirchturm hängt eine Socke.',
    onset: 'S',
    rime: say('ocke', 'ɔkə'),
    from: say('Socke', 'zɔkə'),
    to: say('Glocke', 'ɡlɔkə'),
    stones: ['L', 'G', 'F'],
    results: {
      G: silly('Gocke', 'ɡɔkə'),
      L: real('Locke', 'lɔkə'),
      F: silly('Focke', 'fɔkə'),
      'G+L': solution('Glocke', 'ɡlɔkə'),
      'G+F': plop,
      'L+G': plop,
      'L+F': plop,
      'F+G': plop,
      'F+L': real('Flocke', 'flɔkə'),
    },
  },
  {
    id: 'fluegel',
    chapter: 3,
    slots: 2,
    sentence: 'Nanu! Der Drache hat auf dem Rücken einen Hügel.',
    onset: 'H',
    rime: say('ügel', 'yːɡl̩'),
    from: say('Hügel', 'hyːɡl̩'),
    to: say('Flügel', 'flyːɡl̩'),
    stones: ['B', 'F', 'L'],
    results: {
      F: silly('Fügel', 'fyːɡl̩'),
      L: silly('Lügel', 'lyːɡl̩'),
      B: real('Bügel', 'byːɡl̩'),
      'F+L': solution('Flügel', 'flyːɡl̩'),
      'F+B': plop,
      'L+F': plop,
      'L+B': plop,
      'B+F': plop,
      'B+L': silly('Blügel', 'blyːɡl̩'),
    },
  },
  {
    id: 'schluessel',
    chapter: 3,
    slots: 2,
    sentence: 'Nanu! Im Türschloss steckt eine Schüssel.',
    onset: 'SCH',
    rime: say('üssel', 'ʏsl̩'),
    from: say('Schüssel', 'ʃʏsl̩'),
    to: say('Schlüssel', 'ʃlʏsl̩'),
    stones: ['L', 'R', 'SCH'],
    results: {
      SCH: real('Schüssel', 'ʃʏsl̩'),
      L: silly('Lüssel', 'lʏsl̩'),
      R: real('Rüssel', 'ʁʏsl̩'),
      'SCH+L': solution('Schlüssel', 'ʃlʏsl̩'),
      'SCH+R': silly('Schrüssel', 'ʃʁʏsl̩'),
      'L+SCH': plop,
      'L+R': plop,
      'R+SCH': plop,
      'R+L': plop,
    },
  },
  {
    id: 'schatz',
    chapter: 3,
    slots: 1,
    sentence: 'Nanu! In der Truhe sitzt ein Spatz.',
    onset: 'SP',
    rime: say('atz', 'ats'),
    from: say('Spatz', 'ʃpats'),
    to: say('Schatz', 'ʃats'),
    stones: ['M', 'SCH', 'L'],
    results: { SCH: solution('Schatz', 'ʃats'), L: real('Latz', 'lats'), M: silly('Matz', 'mats') },
  },
  {
    id: 'flasche',
    chapter: 3,
    slots: 2,
    sentence: 'Nanu! Das Lamm trinkt aus einer Tasche.',
    onset: 'T',
    rime: say('asche', 'aʃə'),
    from: say('Tasche', 'taʃə'),
    to: say('Flasche', 'flaʃə'),
    stones: ['L', 'B', 'F'],
    results: {
      F: silly('Fasche', 'faʃə'),
      L: silly('Lasche', 'laʃə'),
      B: silly('Basche', 'baʃə'),
      'F+L': solution('Flasche', 'flaʃə'),
      'F+B': plop,
      'L+F': plop,
      'L+B': plop,
      'B+F': plop,
      'B+L': silly('Blasche', 'blaʃə'),
    },
  },
  {
    id: 'knopf',
    chapter: 3,
    slots: 2,
    sentence: 'Nanu! Der Bär hat an der Jacke einen Topf.',
    onset: 'T',
    rime: say('opf', 'ɔpf'),
    from: say('Topf', 'tɔpf'),
    to: say('Knopf', 'knɔpf'),
    stones: ['N', 'Z', 'K'],
    results: {
      K: real('Kopf', 'kɔpf'),
      N: silly('Nopf', 'nɔpf'),
      Z: real('Zopf', 'tsɔpf'),
      'K+N': solution('Knopf', 'knɔpf'),
      'K+Z': plop,
      'N+K': plop,
      'N+Z': plop,
      'Z+K': plop,
      'Z+N': plop,
    },
  },
  {
    id: 'traube',
    chapter: 3,
    slots: 2,
    sentence: 'Nanu! Am Weinstock wächst eine Taube.',
    onset: 'T',
    rime: say('aube', 'aʊbə'),
    from: say('Taube', 'taʊbə'),
    to: say('Traube', 'tʁaʊbə'),
    stones: ['R', 'SCH', 'T'],
    results: {
      T: real('Taube', 'taʊbə'),
      R: silly('Raube', 'ʁaʊbə'),
      SCH: silly('Schaube', 'ʃaʊbə'),
      'T+R': solution('Traube', 'tʁaʊbə'),
      'SCH+R': real('Schraube', 'ʃʁaʊbə'),
      'T+SCH': plop,
      'R+T': plop,
      'R+SCH': plop,
      'SCH+T': plop,
    },
  },
];

export const CHAPTERS = [1, 2, 3] as const;

export const puzzlesOf = (chapter: number): Puzzle[] => PUZZLES.filter((p) => p.chapter === chapter);

export function puzzleById(id: string): Puzzle {
  const puzzle = PUZZLES.find((p) => p.id === id);
  if (!puzzle) throw new Error(`Kein Rätsel "${id}"`);
  return puzzle;
}

export const sequenceKey = (stones: readonly Stone[]): string => stones.join('+');

/** Jede Folge, die das Kind legen kann: ein Stein, bei zwei Plätzen auch zwei verschiedene. */
export function sequences({ stones, slots }: Pick<Puzzle, 'stones' | 'slots'>): Stone[][] {
  const single = stones.map((s) => [s]);
  if (slots === 1) return single;
  return [...single, ...stones.flatMap((a) => stones.filter((b) => b !== a).map((b) => [a, b]))];
}

export function resultOf(puzzle: Puzzle, stones: readonly Stone[]): Result {
  const result = puzzle.results[sequenceKey(stones)];
  if (!result) throw new Error(`${puzzle.id}: kein Ergebnis für "${sequenceKey(stones)}"`);
  return result;
}

export function solutionOf(puzzle: Puzzle): Stone[] {
  const found = sequences(puzzle).find((s) => puzzle.results[sequenceKey(s)]?.kind === 'solution');
  if (!found) throw new Error(`${puzzle.id}: keine Lösung`);
  return found;
}

/** Alle echten Dinge eines Rätsels. Zu jedem gibt es ein Bild. */
export function thingsOf(puzzle: Puzzle): string[] {
  const words = Object.values(puzzle.results).flatMap((r) => (r.kind === 'word' || r.kind === 'solution' ? [r.word] : []));
  return [...new Set([puzzle.from.word, ...words])];
}
