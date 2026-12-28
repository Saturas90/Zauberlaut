import { PUZZLES, type Puzzle, puzzlesOf } from './catalog';

/** Offen ist das erste Rätsel jedes Kapitels, jedes gelöste und das, was auf ein gelöstes folgt. */
export function isOpen(puzzle: Puzzle, solved: readonly string[], unlockAll: boolean): boolean {
  if (unlockAll || solved.includes(puzzle.id)) return true;
  const chapter = puzzlesOf(puzzle.chapter);
  const before = chapter[chapter.indexOf(puzzle) - 1];
  return before === undefined || solved.includes(before.id);
}

/** War das das letzte Rätsel seines Kapitels? Dann schlägt die Figur eine Pause vor. */
export function endsChapter(puzzle: Puzzle): boolean {
  return puzzlesOf(puzzle.chapter).at(-1) === puzzle;
}

/** Das Rätsel danach, null nach dem allerletzten. */
export function puzzleAfter(puzzle: Puzzle): Puzzle | null {
  return PUZZLES[PUZZLES.indexOf(puzzle) + 1] ?? null;
}

/** Womit es weitergeht: das erste offene, noch ungelöste Rätsel. */
export function nextUnsolved(solved: readonly string[]): Puzzle | null {
  return PUZZLES.find((p) => !solved.includes(p.id)) ?? null;
}
