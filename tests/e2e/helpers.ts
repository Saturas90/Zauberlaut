import { test as base, expect, type Page } from '@playwright/test';
import { type Puzzle, PUZZLES, type Stone } from '../../src/core/catalog';

export const STORAGE_KEY = 'zauberlaut';

/**
 * Das WebKit von Playwright hat unter Windows weder WebAudio noch navigator.mediaDevices. Nur dort springt
 * dieser Ersatz ein: Er lädt die echten Dateien, ist aber still. In der CI unter Linux läuft das echte WebAudio.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      if (typeof MediaDevices === 'undefined') {
        class SilentDevices {
          getUserMedia(): Promise<unknown> {
            return Promise.reject(new DOMException('kein Mikrofon', 'NotFoundError'));
          }
        }
        Object.defineProperty(window, 'MediaDevices', { value: SilentDevices, configurable: true });
        Object.defineProperty(navigator, 'mediaDevices', { value: new SilentDevices(), configurable: true });
      }
      if (typeof AudioContext !== 'undefined') return;
      const ramp = { value: 0, setValueAtTime: () => ramp, linearRampToValueAtTime: () => ramp, exponentialRampToValueAtTime: () => ramp, setTargetAtTime: () => ramp, cancelScheduledValues: () => ramp };
      const node = (): object => ({ connect: (next: unknown) => next, disconnect: () => undefined, start: () => undefined, stop: () => undefined, gain: ramp, frequency: ramp, detune: ramp, Q: ramp, playbackRate: ramp });
      class SilentContext {
        state = 'running';
        sampleRate = 44_100;
        destination = node();
        private readonly born = performance.now();
        get currentTime(): number {
          return (performance.now() - this.born) / 1000;
        }
        resume = (): Promise<void> => Promise.resolve(void (this.state = 'running'));
        suspend = (): Promise<void> => Promise.resolve(void (this.state = 'suspended'));
        createGain = node;
        createOscillator = node;
        createBufferSource = node;
        createBiquadFilter = node;
        createMediaStreamDestination = (): object => ({ ...node(), stream: { getTracks: () => [{ stop: () => undefined }], getAudioTracks: () => [{ stop: () => undefined }] } });
        createBuffer = (_channels: number, length: number, rate: number): object => this.sound(length / rate, rate);
        /** MP3 mit 64 kBit/s hat 8000 Bytes je Sekunde, die nachgebildete WAV-Aufnahme 16000. */
        decodeAudioData = (data: ArrayBuffer): Promise<object> => {
          const start = String.fromCharCode(...new Uint8Array(data.slice(0, 4)));
          if (start === 'kein') return Promise.reject(new DOMException('kein Ton', 'EncodingError'));
          return Promise.resolve(this.sound(data.byteLength / (start === 'RIFF' ? 16_000 : 8000), 8000));
        };
        private sound(duration: number, sampleRate: number): object {
          const samples = new Float32Array(Math.ceil(duration * sampleRate)).fill(0.5);
          return { duration, sampleRate, length: samples.length, getChannelData: () => samples };
        }
      }
      Object.defineProperty(window, 'AudioContext', { value: SilentContext, configurable: true });
    });
    await use(page);
  },
});

/** Legt den Spielstand vor dem ersten Laden an, überschreibt ihn aber nach einem Neuladen nicht. */
export async function seedSave(page: Page, save: { solved?: readonly string[]; unlockAll?: boolean; muted?: boolean }): Promise<void> {
  await page.addInitScript(
    ([key, text]) => {
      if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, text);
    },
    [STORAGE_KEY, JSON.stringify({ solved: [], unlockAll: false, muted: false, ...save })] as const,
  );
}

/** Öffnet das Spiel und meldet jeden Fehler, der im Browser passiert. */
export async function openGame(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./?test=1');
  await page.waitForFunction(() => window.zauberlautTest !== undefined);
  return errors;
}

export async function openMap(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Spielen', exact: true }).click();
  // „Spielen“ führt an die nächste offene Stelle der Welt. Nur wenn alles gelöst ist, kommt gleich die Übersicht.
  const map = page.getByRole('region', { name: 'Rätsel wählen' });
  await expect(map.or(screen(page))).toBeVisible();
  if (!(await map.isVisible())) await page.getByRole('button', { name: 'Alle Rätsel' }).click();
  await expect(map).toBeVisible();
}

/** Wartet, bis Zausel an der Stelle angekommen ist. */
export async function arrived(page: Page): Promise<void> {
  await expect(screen(page)).not.toHaveAttribute('data-walking');
}

export async function openPuzzle(page: Page, id: string): Promise<void> {
  await page.locator(`[data-open="${id}"]`).click();
  await expect(screen(page)).toHaveAttribute('data-puzzle', id);
  await arrived(page);
  await phase(page, 'ready');
}

export const screen = (page: Page) => page.locator('.puzzle');
export const thing = (page: Page) => page.locator('button.thing');
export const stone = (page: Page, name: Stone) => page.locator(`.stones [data-stone="${name}"]`);
export const shown = (page: Page) => page.locator('.stage');
export const phase = (page: Page, value: 'ready' | 'casting' | 'solved') => expect(screen(page)).toHaveAttribute('data-phase', value);
export const spoken = (page: Page): Promise<string[]> => page.evaluate(() => (window.zauberlautTest?.spoken() ?? []).map((s) => s.name));
export const sources = (page: Page): Promise<string[]> => page.evaluate(() => (window.zauberlautTest?.spoken() ?? []).map((s) => `${s.source} ${s.name}`));

/** Räumt belegte Steinplätze, legt die Steine und tippt auf das Ding. */
export async function cast(page: Page, stones: readonly Stone[]): Promise<void> {
  const slots = page.locator('.slot.filled');
  while ((await slots.count()) > 0) await slots.first().click();
  for (const name of stones) await stone(page, name).click();
  await thing(page).click();
}

export async function saved(page: Page): Promise<{ solved: string[]; unlockAll: boolean; muted: boolean }> {
  return JSON.parse((await page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY)) ?? '{}') as {
    solved: string[];
    unlockAll: boolean;
    muted: boolean;
  };
}

export const puzzle = (id: string): Puzzle => {
  const found = PUZZLES.find((p) => p.id === id);
  if (!found) throw new Error(`Rätsel ${id} fehlt`);
  return found;
};
