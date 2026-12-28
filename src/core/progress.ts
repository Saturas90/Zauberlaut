import { PUZZLES, type Puzzle, puzzlesOf } from './catalog';

/**
 * In der Übersicht offen ist das erste Rätsel jedes Kapitels, jedes gelöste und das, was auf ein gelöstes folgt.
 * In der begehbaren Welt gilt das nicht: Was das Kind zu Fuß erreicht, darf es auch lösen.
 */
export function isOpen(puzzle: Puzzle, solved: readonly string[], unlockAll: boolean): boolean {
  if (unlockAll || solved.includes(puzzle.id)) return true;
  const chapter = puzzlesOf(puzzle.chapter);
  const before = chapter[chapter.indexOf(puzzle) - 1];
  return before === undefined || solved.includes(before.id);
}

/** Ist jetzt das ganze Kapitel dieses Rätsels gelöst? Dann schlägt die Figur eine Pause vor. */
export function chapterDone(puzzle: Puzzle, solved: readonly string[]): boolean {
  return puzzlesOf(puzzle.chapter).every((p) => solved.includes(p.id));
}

/** Das Rätsel danach, null nach dem allerletzten. */
export function puzzleAfter(puzzle: Puzzle): Puzzle | null {
  return PUZZLES[PUZZLES.indexOf(puzzle) + 1] ?? null;
}

/** Womit es weitergeht: das erste offene, noch ungelöste Rätsel. */
export function nextUnsolved(solved: readonly string[]): Puzzle | null {
  return PUZZLES.find((p) => !solved.includes(p.id)) ?? null;
}
