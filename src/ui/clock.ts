/**
 * Alle Wartezeiten im Spiel laufen über diese Uhr. Sie steht still, solange die
 * App im Hintergrund ist, und hängt nie vom Ton ab: Fehlt er, geht es trotzdem weiter.
 */
export class Clock {
  private readonly waiting = new Set<{ left: number; since: number; timer: number; done: () => void }>();
  private stopped = false;

  get paused(): boolean {
    return this.stopped;
  }

  wait(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const entry = { left: ms, since: performance.now(), timer: 0, done: resolve };
      this.waiting.add(entry);
      if (!this.stopped) this.start(entry);
    });
  }

  pause(): void {
    if (this.stopped) return;
    this.stopped = true;
    for (const entry of this.waiting) {
      window.clearTimeout(entry.timer);
      entry.left -= performance.now() - entry.since;
    }
  }

  resume(): void {
    if (!this.stopped) return;
    this.stopped = false;
    for (const entry of this.waiting) this.start(entry);
  }

  private start(entry: { left: number; since: number; timer: number; done: () => void }): void {
    entry.since = performance.now();
    entry.timer = window.setTimeout(
      () => {
        this.waiting.delete(entry);
        entry.done();
      },
      Math.max(0, entry.left),
    );
  }
}
