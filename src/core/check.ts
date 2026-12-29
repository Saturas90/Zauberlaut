import { type Puzzle, sequenceKey, sequences, SOUND_IPA } from './catalog';

/**
 * Klingt oder steht zu nah an einem Schimpfwort. Verglichen wird das ganze Wort,
 * damit harmlose Wörter wie „Tasche“ nicht hängen bleiben.
 */
const RUDE = [
  'arsch', 'kack', 'kacke', 'pisse', 'scheiß', 'scheiße', 'fick', 'ficke', 'fotze', 'hure', 'nutte', 'wichse', 'titte', 'pimmel', 'penner',
  'depp', 'sau', 'schwanz', 'furz', 'kotze', 'rotze', 'pups', 'popel', 'dumm', 'doof', 'trottel', 'vögel', 'vögeln', 'klo',
];

/** Prüft ein Rätsel vollständig und nennt jeden Fehler. Leer = in Ordnung. */
export function checkPuzzle(puzzle: Puzzle): string[] {
  const { id, from, to, onset, rime, results, stones, slots, sentence } = puzzle;
  const errors: string[] = [];
  const need = (ok: boolean, message: string): void => {
    if (!ok) errors.push(`${id}: ${message}`);
  };
  const fits = (letters: string, sounds: string, word: { word: string; ipa: string }, what: string): void => {
    need((letters + rime.word).toLowerCase() === word.word.toLowerCase(), `${what}: ${letters} + ${rime.word} ergibt nicht ${word.word}`);
    need(sounds + rime.ipa === word.ipa, `${what}: Lautschrift ${sounds} + ${rime.ipa} ergibt nicht ${word.ipa}`);
  };
  const ipa = (parts: readonly string[]): string => parts.map((p) => SOUND_IPA[p] ?? '?').join('');

  need(new Set(stones).size === stones.length && stones.length >= 2, 'braucht mindestens zwei verschiedene Steine');
  need(from.word !== to.word, 'falsches und richtiges Wort sind gleich');
  fits(onset, ipa([onset]), from, 'falsches Wort');
  need(to.word.toLowerCase().endsWith(rime.word), `Reimteil ${rime.word} fehlt in ${to.word}`);
  need(to.ipa.endsWith(rime.ipa), `Reimteil ${rime.ipa} fehlt in der Lautschrift ${to.ipa}`);

  const wanted = sequences({ stones, slots }).map(sequenceKey);
  for (const key of wanted) need(key in results, `kein Ergebnis für ${key}`);
  for (const key of Object.keys(results)) need(wanted.includes(key), `Ergebnis für unmögliche Folge ${key}`);

  let solutions = 0;
  for (const [key, result] of Object.entries(results)) {
    if (result.kind === 'plop') {
      need(key.includes('+'), `ein einzelner Stein (${key}) darf nicht herauspurzeln`);
      continue;
    }
    const parts = key.split('+');
    fits(parts.join(''), ipa(parts), result, key);
    if (result.kind === 'solution') {
      solutions += 1;
      need(parts.length === slots, `${slots} Plätze, aber die Lösung braucht ${parts.length}`);
      need(result.word === to.word && result.ipa === to.ipa, `Lösung ${result.word} ist nicht das gesuchte Wort ${to.word}`);
    } else {
      need(result.word !== to.word, `${key} ergibt die Lösung, gilt aber nicht als Lösung`);
    }
    if (result.kind === 'nonsense') {
      need(!RUDE.includes(result.word.toLowerCase()), `${result.word} klingt wie ein Schimpfwort`);
      need(result.word !== from.word, `${key} ergibt ${from.word}, das ist kein Quatschwort`);
    }
  }
  need(solutions === 1, `${solutions} Lösungen statt genau einer`);

  const spoken = sentence.toLowerCase().split(/[^a-zäöüß]+/);
  need(spoken.some((w) => w.startsWith(from.word.toLowerCase())), `Der Satz nennt ${from.word} nicht`);
  need(!spoken.includes(to.word.toLowerCase()), `Der Satz verrät ${to.word}`);
  return errors;
}
