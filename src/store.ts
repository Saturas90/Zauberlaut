import { PUZZLES } from './core/catalog';

/** Spielstand. Liegt nur im localStorage dieses Browsers. */
interface Saved {
  /** Kennungen der gelösten Rätsel. */
  solved: string[];
  unlockAll: boolean;
  muted: boolean;
}

/** Die Adresse teilt sich den Speicher mit anderen Spielen, deshalb der eigene Name. */
export const STORAGE_KEY = 'zauberlaut';

/** Liest auch beschädigte oder fremde Daten ohne Absturz. */
export function readSaved(text: string | null): Saved {
  const saved: Saved = { solved: [], unlockAll: false, muted: false };
  try {
    const raw = JSON.parse(text ?? '{}') as Partial<Record<keyof Saved, unknown>> | null;
    const list: unknown[] = Array.isArray(raw?.solved) ? raw.solved : [];
    saved.solved = PUZZLES.map((p) => p.id).filter((id) => list.includes(id));
    saved.unlockAll = raw?.unlockAll === true;
    saved.muted = raw?.muted === true;
  } catch {
    // Unlesbar: neu anfangen.
  }
  return saved;
}

export class Store {
  private saved: Saved;

  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'> | null) {
    let text: string | null = null;
    try {
      text = storage?.getItem(STORAGE_KEY) ?? null;
    } catch {
      // Speicher gesperrt: Der Stand gilt nur für diese Sitzung.
    }
    this.saved = readSaved(text);
  }

  private write(change: Partial<Saved>): void {
    this.saved = { ...this.saved, ...change };
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.saved));
    } catch {
      // Voll oder gesperrt: weiterspielen geht trotzdem.
    }
  }

  get solved(): readonly string[] {
    return this.saved.solved;
  }
  markSolved(id: string): void {
    if (!this.saved.solved.includes(id)) this.write({ solved: [...this.saved.solved, id] });
  }
  resetProgress(): void {
    this.write({ solved: [] });
  }

  get unlockAll(): boolean {
    return this.saved.unlockAll;
  }
  set unlockAll(value: boolean) {
    this.write({ unlockAll: value });
  }

  get muted(): boolean {
    return this.saved.muted;
  }
  set muted(value: boolean) {
    this.write({ muted: value });
  }
}

export function openStore(): Store {
  try {
    return new Store(window.localStorage);
  } catch {
    return new Store(null);
  }
}

/** Bittet den Browser, Spielstand und Aufnahmen nicht von selbst zu löschen. */
export function keepStorage(): void {
  if ('storage' in navigator && 'persist' in navigator.storage) void navigator.storage.persist().catch(() => false);
}
