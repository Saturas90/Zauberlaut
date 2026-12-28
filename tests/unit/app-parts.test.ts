import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clipName } from '../../src/audio/names';
import { RecordingStore } from '../../src/audio/recordings';
import { readSaved, STORAGE_KEY, Store } from '../../src/store';
import { Clock } from '../../src/ui/clock';

function memory(start: Record<string, string> = {}): Pick<Storage, 'getItem' | 'setItem'> & { data: Record<string, string> } {
  const data = { ...start };
  return { data, getItem: (key) => data[key] ?? null, setItem: (key, value) => void (data[key] = value) };
}

describe('Spielstand', () => {
  it('heißt "zauberlaut" und rührt fremde Einträge nicht an', () => {
    const storage = memory({ hopsabet: 'fremd' });
    const store = new Store(storage);
    store.markSolved('fisch');
    store.markSolved('fisch');
    expect(STORAGE_KEY).toBe('zauberlaut');
    expect(storage.data.hopsabet).toBe('fremd');
    expect(new Store(storage).solved).toEqual(['fisch']);
  });

  it('Zurücksetzen löscht nur den Fortschritt', () => {
    const storage = memory();
    const store = new Store(storage);
    store.unlockAll = true;
    store.muted = true;
    store.markSolved('fisch');
    store.resetProgress();
    expect(readSaved(storage.data[STORAGE_KEY] ?? null)).toEqual({ solved: [], unlockAll: true, muted: true });
  });

  it.each([null, '', '{', 'null', '[]', '7', '{"solved":"fisch"}', '{"solved":[1,null,"gibtsnicht"],"muted":"ja"}'])('verträgt %s', (text) => {
    expect(readSaved(text)).toEqual({ solved: [], unlockAll: false, muted: false });
  });

  it('läuft auch ohne und mit gesperrtem Speicher', () => {
    const locked = {
      getItem: () => {
        throw new Error('gesperrt');
      },
      setItem: () => {
        throw new Error('gesperrt');
      },
    };
    for (const storage of [null, locked]) {
      const store = new Store(storage);
      store.markSolved('fisch');
      expect(store.solved).toEqual(['fisch']);
    }
  });
});

describe('Uhr', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('window', globalThis);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('steht in der Pause still und holt nur den Rest nach', async () => {
    const clock = new Clock();
    const done = vi.fn();
    void clock.wait(1000).then(done);
    await vi.advanceTimersByTimeAsync(600);
    clock.pause();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(done).not.toHaveBeenCalled();
    clock.resume();
    await vi.advanceTimersByTimeAsync(399);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2);
    expect(done).toHaveBeenCalledOnce();
  });

  it('beginnt eine Wartezeit aus der Pause erst danach', async () => {
    const clock = new Clock();
    const done = vi.fn();
    clock.pause();
    clock.pause();
    void clock.wait(100).then(done);
    await vi.advanceTimersByTimeAsync(5000);
    expect(done).not.toHaveBeenCalled();
    clock.resume();
    clock.resume();
    await vi.advanceTimersByTimeAsync(101);
    expect(done).toHaveBeenCalledOnce();
  });
});

describe('Namen und Aufnahmen', () => {
  it('Umlaute werden im Dateinamen ausgeschrieben', () => {
    expect(clipName('wort', 'Schlüssel')).toBe('wort-schluessel');
    expect(clipName('laut', 'SCHL')).toBe('laut-schl');
    expect(clipName('reim', 'ücke')).toBe('reim-uecke');
  });

  it('Aufnahmen liegen in der eigenen Datenbank "zauberlaut"', async () => {
    const store = new RecordingStore();
    const data = new Uint8Array([1, 2, 3]).buffer;
    await store.put({ letter: 'SCH', mimeType: 'audio/mp4', data });
    expect((await store.all()).map((r) => r.letter)).toEqual(['SCH']);
    expect((await indexedDB.databases()).map((d) => d.name)).toEqual(['zauberlaut']);
    await store.delete('SCH');
    expect(await store.all()).toEqual([]);
  });
});
