import { expect, type Page } from '@playwright/test';
import { distance, START } from '../../src/core/land';
import { arrived, cast, inLand, jumpIn, land, openGame, openLand, phase, screen, seedSave, spoken, test, walkTo } from './helpers';

// Hier geht es um das Laufen selbst, also mit voller Bewegung.
test.use({ contextOptions: { reducedMotion: 'no-preference' } });

const zausel = async (page: Page): Promise<{ x: number; z: number; reached: string | null }> => {
  const at = await page.evaluate(() => window.zauberlautTest?.land());
  if (!at) throw new Error('Die Welt ist nicht da');
  return at;
};
const jumpButton = (page: Page) => page.getByRole('button', { name: 'Hineinspringen' });
const size = (page: Page): { width: number; height: number } => page.viewportSize() ?? { width: 800, height: 600 };

test('„Spielen“ führt in die Welt, die Stimme erzählt die Geschichte und erklärt das Laufen', async ({ page }) => {
  await openGame(page);
  await openLand(page);
  await expect.poll(() => spoken(page), { timeout: 25_000 }).toEqual(['satz-anfang', 'satz-laufen']);
  expect(await zausel(page)).toEqual({ ...START, reached: null });
  await expect(jumpButton(page)).toBeHidden();
  await walkTo(page, 'fisch');
  await expect.poll(async () => (await spoken(page)).at(-1)).toBe('satz-sprung');
  await jumpIn(page, 'fisch');
  await expect.poll(async () => (await spoken(page)).slice(-2), { timeout: 20_000 }).toEqual(['satz-fisch', 'satz-tausch']);
});

/** Wie viele deutlich verschiedene Farben auf dem Bildschirm wirklich zu sehen sind. */
async function colors(page: Page): Promise<number> {
  const picture = (await page.screenshot({ scale: 'css' })).toString('base64');
  return page.evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = document.createElement('canvas');
    canvas.width = 60;
    canvas.height = 60;
    const pen = canvas.getContext('2d');
    if (!pen) throw new Error('Kein Bild');
    // Ohne die Knopfleiste, die auch über einer leeren Welt zu sehen wäre.
    pen.drawImage(image, 0, image.height * 0.25, image.width, image.height * 0.7, 0, 0, 60, 60);
    const { data: pixels } = pen.getImageData(0, 0, 60, 60);
    const seen = new Set<number>();
    for (let i = 0; i < pixels.length; i += 4) seen.add((((pixels[i] ?? 0) >> 4) << 8) | (((pixels[i + 1] ?? 0) >> 4) << 4) | ((pixels[i + 2] ?? 0) >> 4));
    return seen.size;
  }, picture);
}

test('die Welt ist wirklich zu sehen, auch nach einer Weile und nach dem Drehen', async ({ page }) => {
  await page.setViewportSize({ width: 1080, height: 810 });
  await openGame(page);
  await openLand(page);
  await expect.poll(() => colors(page)).toBeGreaterThan(40);
  // Langsame Geräte zeichnen nach kurzer Zeit gröber.
  await page.waitForTimeout(4000);
  expect(await colors(page)).toBeGreaterThan(40);
  await page.setViewportSize({ width: 810, height: 1080 });
  await page.waitForTimeout(1000);
  expect(await colors(page)).toBeGreaterThan(40);
  await page.setViewportSize({ width: 1080, height: 810 });
  await page.waitForTimeout(1000);
  expect(await colors(page)).toBeGreaterThan(40);
});

test('jede Pfeiltaste steuert in ihre Richtung, Loslassen hält an', async ({ page }) => {
  await openGame(page);
  await openLand(page);
  for (const [key, axis, sign] of [
    ['ArrowLeft', 'x', -1],
    ['ArrowRight', 'x', 1],
    ['ArrowUp', 'z', -1],
    ['ArrowDown', 'z', 1],
    ['a', 'x', -1],
    ['w', 'z', -1],
  ] as const) {
    const before = await zausel(page);
    await page.keyboard.down(key);
    await expect.poll(async () => ((await zausel(page))[axis] - before[axis]) * sign, { message: key }).toBeGreaterThan(1);
    await page.keyboard.up(key);
  }
  await page.waitForTimeout(200);
  const still = await zausel(page);
  await page.waitForTimeout(400);
  expect(await zausel(page)).toEqual(still);
});

test('ein Tipp auf den Boden schickt Zausel dorthin', async ({ page }) => {
  await openGame(page);
  await openLand(page);
  const { width, height } = size(page);
  await page.mouse.click(width * 0.75, height * 0.7);
  await expect.poll(async () => (await zausel(page)).x).toBeGreaterThan(START.x + 1.5);
  await expect(async () => {
    const before = await zausel(page);
    await page.waitForTimeout(400);
    expect(await zausel(page)).toEqual(before);
  }).toPass();
});

test('auch ein Tipp vor dem ersten gezeichneten Bild zählt', async ({ page }) => {
  await openGame(page);
  await page.waitForFunction(() => window.zauberlautTest?.land());
  // Alles in einem Zug, damit dazwischen sicher kein Bild gezeichnet wird.
  await page.evaluate(() => {
    document.querySelector<HTMLElement>('[aria-label="Spielen"]')?.click();
    const canvas = document.querySelector('.land canvas');
    const at = { clientX: window.innerWidth * 0.75, clientY: window.innerHeight * 0.7, pointerId: 1, bubbles: true };
    for (const type of ['pointerdown', 'pointerup']) canvas?.dispatchEvent(new PointerEvent(type, at));
  });
  await expect.poll(async () => (await zausel(page)).x).toBeGreaterThan(START.x + 1.5);
});

test('ein Tipp zählt auch, wenn die Welt beim Spielen erst fertig lädt', async ({ page, context }) => {
  await context.route('**/sw.js', (route) => route.abort());
  let release = (): void => undefined;
  const held = new Promise<void>((resolve) => (release = resolve));
  await context.route('**/assets/view-*.js', async (route) => {
    await held;
    await route.continue();
  });
  // WebKit hält die Seite erst für geladen, wenn auch die angehaltene Datei da ist.
  await page.goto('./?test=1', { waitUntil: 'commit' });
  await page.waitForFunction(() => window.zauberlautTest !== undefined);
  await page.locator('.play-btn').dispatchEvent('click');
  await expect(land(page)).toBeVisible();
  // Tippt, sobald die Welt zum ersten Mal zu sehen ist.
  await page.evaluate(() => {
    const world = document.querySelector('.land');
    if (!world) throw new Error('Die Welt fehlt');
    new MutationObserver((_, observer) => {
      observer.disconnect();
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => {
        const at = { clientX: window.innerWidth * 0.75, clientY: window.innerHeight * 0.7, pointerId: 1, bubbles: true };
        for (const type of ['pointerdown', 'pointerup']) world.querySelector('canvas')?.dispatchEvent(new PointerEvent(type, at));
      };
      port2.postMessage(null);
    }).observe(world, { attributeFilter: ['class'] });
  });
  release();
  await expect.poll(async () => (await page.evaluate(() => window.zauberlautTest?.land()))?.x ?? 0).toBeGreaterThan(START.x + 1.5);
});

test('dem liegenden Finger läuft Zausel nach, bis er losgelassen wird', async ({ page }) => {
  await openGame(page);
  await openLand(page);
  const { width, height } = size(page);
  await page.mouse.move(width * 0.1, height * 0.7);
  await page.mouse.down();
  await expect.poll(async () => (await zausel(page)).x).toBeLessThan(START.x - 6);
  await page.mouse.move(width * 0.9, height * 0.7);
  const turned = await zausel(page);
  await expect.poll(async () => (await zausel(page)).x).toBeGreaterThan(turned.x + 3);
  await page.mouse.up();
  await page.waitForTimeout(200);
  const still = await zausel(page);
  await page.waitForTimeout(400);
  expect(await zausel(page)).toEqual(still);
  await expect(screen(page)).toHaveCount(0);
});

test('auf ein Rätsel getippt: hinlaufen, hineinspringen, lösen, verwandelt zurück in der Welt', async ({ page }) => {
  const errors = await openGame(page);
  await openLand(page);
  const { width, height } = size(page);
  // Nach links laufen, bis der Teich im Bild ist.
  await page.mouse.move(width * 0.1, height * 0.7);
  await page.mouse.down();
  await page.waitForFunction(() => window.zauberlautTest?.landSpot('fisch'));
  await page.mouse.up();
  await page.waitForTimeout(500);
  const pond = await page.evaluate(() => window.zauberlautTest?.landSpot('fisch'));
  if (!pond) throw new Error('Der Teich ist nicht im Bild');
  await page.mouse.click(pond.x, pond.y);
  await expect(screen(page)).toHaveAttribute('data-puzzle', 'fisch');
  await arrived(page);
  await cast(page, ['F']);
  await phase(page, 'solved');
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await inLand(page);
  await expect.poll(() => page.evaluate(() => window.zauberlautTest?.landShows('fisch'))).toBe('after');
  expect(await page.evaluate(() => window.zauberlautTest?.landShows('sonne'))).toBe('before');
  // Von dort geht es gleich weiter, auch kreuz und quer.
  await expect.poll(async () => (await zausel(page)).reached).toBe('fisch');
  await walkTo(page, 'turm');
  await jumpIn(page, 'turm');
  await page.getByRole('button', { name: 'Zurück', exact: true }).click();
  await expect.poll(async () => (await zausel(page)).reached).toBe('turm');
  expect(await page.evaluate(() => window.zauberlautTest?.landShows('turm'))).toBe('before');
  expect(errors).toEqual([]);
});

test('mit der Leertaste springt Zausel hinein', async ({ page }) => {
  await openGame(page);
  await openLand(page);
  await walkTo(page, 'maus');
  await page.keyboard.press('Space');
  await expect(screen(page)).toHaveAttribute('data-puzzle', 'maus');
});

test('wildes Tippen in der Welt bringt nichts durcheinander', async ({ page }) => {
  const errors = await openGame(page);
  await openLand(page);
  const { width, height } = size(page);
  for (let i = 0; i < 40; i++) await page.mouse.click(width * (0.1 + 0.8 * ((i * 0.37) % 1)), height * (0.25 + 0.7 * ((i * 0.61) % 1)));
  // Vielleicht ist er dabei in ein Rätsel gesprungen. Dann geht es von dort zurück.
  await page.waitForTimeout(1500);
  if ((await screen(page).count()) > 0) await page.getByRole('button', { name: 'Zurück', exact: true }).click();
  await inLand(page);
  await walkTo(page, 'maus');
  await jumpIn(page, 'maus');
  await cast(page, ['M']);
  await phase(page, 'solved');
  expect(errors).toEqual([]);
});

test('beim App-Wechsel bleibt Zausel stehen', async ({ page }) => {
  await openGame(page);
  await openLand(page);
  const hide = (hidden: boolean): Promise<void> =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { value, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  const { width, height } = size(page);
  await page.mouse.click(width * 0.85, height * 0.6);
  await expect.poll(async () => distance(await zausel(page), START)).toBeGreaterThan(0.5);
  await hide(true);
  const still = await zausel(page);
  await page.waitForTimeout(800);
  expect(await zausel(page)).toEqual(still);
  await hide(false);
  await walkTo(page, 'maus');
});

test('ohne 3D führt „Spielen“ zur Übersicht, und alles bleibt spielbar', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  const errors = await openGame(page);
  await page.getByRole('button', { name: 'Spielen', exact: true }).click();
  const map = page.getByRole('region', { name: 'Rätsel wählen' });
  await expect(map).toBeVisible();
  await expect(land(page)).toBeHidden();
  await page.locator('[data-open="fisch"]').click();
  await arrived(page);
  await cast(page, ['F']);
  await phase(page, 'solved');
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await expect(map).toBeVisible();
  await expect(page.locator('[data-open="sonne"]')).not.toHaveClass(/locked/);
  await page.getByRole('button', { name: 'Startseite' }).click();
  await expect(page.getByRole('region', { name: 'Start', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('die Übersicht zeigt, welches Rätsel als nächstes dran ist', async ({ page }) => {
  await seedSave(page, { solved: ['fisch', 'sonne'] });
  await openGame(page);
  await openLand(page);
  await page.getByRole('button', { name: 'Alle Rätsel' }).click();
  await expect(page.locator('.here')).toHaveCount(1);
  await expect(page.locator('[data-open="nase"] .here')).toBeVisible();
});
