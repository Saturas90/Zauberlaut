import { expect } from '@playwright/test';
import { PUZZLES } from '../../src/core/catalog';
import { arrived, backToMap, cast, goHome, inLand, openGame, openLand, openMap, openPuzzle, phase, saved, seedSave, shown, spoken, stone, test, thing, walkTo } from './helpers';

test('das erste Rätsel jedes Kapitels ist offen, die übrigen öffnen sich der Reihe nach', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  await expect(page.locator('.node:not(.locked)')).toHaveCount(3);
  for (const id of ['fisch', 'maus', 'bruecke']) await expect(page.locator(`[data-open="${id}"]`)).not.toHaveClass(/locked/);
  await page.locator('[data-open="sonne"]').click();
  await expect(page.locator('.puzzle')).toHaveCount(0);
  await openPuzzle(page, 'fisch');
  await cast(page, ['F']);
  await phase(page, 'solved');
  await backToMap(page);
  await expect(page.locator('[data-open="sonne"]')).not.toHaveClass(/locked/);
  await expect(page.locator('[data-open="nase"]')).toHaveClass(/locked/);
});

test('der Spielstand übersteht das Neuladen', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'maus');
  await cast(page, ['M']);
  await phase(page, 'solved');
  await page.reload();
  await openMap(page);
  await expect(page.locator('[data-open="maus"]')).toHaveClass(/done/);
  await expect(page.locator('.node.done')).toHaveCount(1);
});

test('unlesbarer Spielstand stört nicht', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('zauberlaut', '{kaputt'));
  const errors = await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'fisch');
  await cast(page, ['F']);
  await phase(page, 'solved');
  expect((await saved(page)).solved).toEqual(['fisch']);
  expect(errors).toEqual([]);
});

test('das Zauberbuch zeigt gelöste Paare und verwandelt sie hin und her', async ({ page }) => {
  await seedSave(page, { solved: ['fisch', 'bruecke'] });
  await openGame(page);
  await page.getByRole('button', { name: 'Zauberbuch' }).first().click();
  const book = page.getByRole('region', { name: 'Zauberbuch' });
  await expect(book.locator('button.card')).toHaveCount(2);
  await expect(book.locator('.card.empty')).toHaveCount(22);
  await book.locator('[data-pair="fisch"]').click();
  const magic = book.locator('.magic');
  await expect(magic).toHaveAttribute('aria-label', 'Fisch');
  await expect.poll(async () => (await spoken(page)).at(-1)).toBe('wort-fisch');
  await magic.click();
  await expect(magic).toHaveAttribute('aria-label', 'Tisch');
  await expect.poll(async () => (await spoken(page)).slice(-3)).toEqual(['laut-t', 'reim-isch', 'wort-tisch']);
  await magic.click();
  await expect(magic).toHaveAttribute('aria-label', 'Fisch');
  await expect.poll(async () => (await spoken(page)).slice(-3)).toEqual(['laut-f', 'reim-isch', 'wort-fisch']);
  await book.getByRole('button', { name: 'Nächste Seite' }).click();
  await expect(magic).toHaveAttribute('aria-label', 'Brücke');
  await magic.click();
  await expect(magic).toHaveAttribute('aria-label', 'Lücke');
  await book.getByRole('button', { name: 'Anhören' }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)).toBe('wort-luecke');
  await book.getByRole('button', { name: 'Buch schließen' }).click();
  await book.getByRole('button', { name: 'Buch schließen' }).click();
  await expect(page.getByRole('region', { name: 'Start' })).toBeVisible();
});

test('ohne Tondateien und ohne WebAudio bleibt alles spielbar', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'AudioContext', { value: undefined });
    Object.defineProperty(window, 'webkitAudioContext', { value: undefined });
  });
  const errors = await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'fisch');
  await cast(page, ['M']);
  await phase(page, 'ready');
  await cast(page, ['F']);
  await phase(page, 'solved');
  expect(errors).toEqual([]);
});

test('ladende oder kaputte Tondateien halten das Spiel nicht auf', async ({ page, context }) => {
  // Der Service Worker würde sie sonst aus seinem Vorrat liefern.
  await context.route('**/sw.js', (route) => route.abort());
  let count = 0;
  await context.route('**/*.mp3', (route) => {
    count += 1;
    if (count % 3 === 0) return route.fulfill({ status: 200, contentType: 'audio/mpeg', body: 'kein Ton' });
    if (count % 3 === 1) return route.abort();
    return; // Diese Antwort kommt nie.
  });
  const errors = await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'fisch');
  await thing(page).click();
  await cast(page, ['F']);
  await phase(page, 'solved');
  expect(count).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('Stummschalten bleibt gespeichert und das Spiel läuft weiter', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  await page.getByRole('button', { name: 'Ton aus' }).click();
  await expect(page.getByRole('button', { name: 'Ton an' })).toBeVisible();
  await page.reload();
  await openMap(page);
  await expect(page.getByRole('button', { name: 'Ton an' })).toBeVisible();
  await openPuzzle(page, 'fisch');
  await cast(page, ['F']);
  await phase(page, 'solved');
});

test('beim App-Wechsel hält alles an und läuft danach weiter', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'fisch');
  await stone(page, 'F').click();
  await thing(page).click();
  const hide = (hidden: boolean): Promise<void> =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { value, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  await hide(true);
  expect(await page.evaluate(() => window.zauberlautTest?.paused())).toBe(true);
  await page.waitForTimeout(4000);
  await phase(page, 'casting');
  await hide(false);
  await phase(page, 'solved');
});

test('alle Tippflächen sind mindestens 64 Pixel groß', async ({ page }) => {
  await seedSave(page, { solved: ['fisch', 'maus'], unlockAll: true });
  await openGame(page);
  const small = (): Promise<string[]> =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('button')]
        .filter((b) => b.offsetParent !== null)
        .filter((b) => b.offsetWidth < 64 || b.offsetHeight < 64)
        .map((b) => `${b.className} ${b.getAttribute('aria-label') ?? b.textContent} ${b.offsetWidth}x${b.offsetHeight}`),
    );
  for (const [width, height] of [
    [360, 640],
    [640, 360],
    [810, 1080],
  ] as const) {
    await page.setViewportSize({ width, height });
    expect(await small()).toEqual([]);
    await openLand(page);
    await walkTo(page, 'fisch');
    await expect(page.getByRole('button', { name: 'Hineinspringen' })).toBeVisible();
    expect(await small()).toEqual([]);
    await page.getByRole('button', { name: 'Startseite' }).click();
    await openMap(page);
    expect(await small()).toEqual([]);
    for (const { id } of PUZZLES) {
      await openPuzzle(page, id);
      expect(await small(), `${id} bei ${width}x${height}`).toEqual([]);
      // Nichts ragt aus dem Bild, und kein Stein liegt unter einem anderen Knopf.
      const outside = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.puzzle button, .hud button')]
          .filter((b) => b.offsetParent !== null)
          .filter((b) => {
            const r = b.getBoundingClientRect();
            const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return r.left < 0 || r.top < 0 || r.right > window.innerWidth || r.bottom > window.innerHeight || !b.contains(top);
          })
          .map((b) => b.className),
      );
      expect(outside, `${id} bei ${width}x${height}`).toEqual([]);
      await backToMap(page);
    }
    await page.getByRole('button', { name: 'Zauberbuch' }).last().click();
    expect(await small()).toEqual([]);
    await page.getByRole('button', { name: 'Buch schließen' }).click();
    await goHome(page);
  }
});

test('auf jedem Knopf und Stein ist das Bild wirklich zu sehen', async ({ page }) => {
  await seedSave(page, { solved: ['fisch', 'maus'], unlockAll: true });
  await openGame(page);
  // Kein sichtbares Bild darf zu einem Strich oder Punkt geschrumpft sein.
  const shrunken = (): Promise<string[]> =>
    page.evaluate(() =>
      [...document.querySelectorAll<SVGSVGElement>('#app svg')]
        .filter((svg) => svg.closest('[hidden]') === null)
        .filter((svg) => svg.getBoundingClientRect().width < 14 || svg.getBoundingClientRect().height < 14)
        .map((svg) => `${svg.parentElement?.className ?? ''} in ${svg.closest('button')?.className ?? ''}`),
    );
  for (const [width, height] of [
    [412, 839],
    [839, 412],
    [810, 1080],
    [1080, 810],
  ] as const) {
    await page.setViewportSize({ width, height });
    expect(await shrunken()).toEqual([]);
    await openMap(page);
    expect(await shrunken()).toEqual([]);
    await openPuzzle(page, 'schluessel');
    await stone(page, 'SCH').click();
    await expect(page.locator('.slot.filled')).toHaveCount(1);
    expect(await shrunken()).toEqual([]);
    const pictures = await page.locator('.stones .stone').evaluateAll((stones) => stones.map((s) => s.querySelectorAll('svg').length));
    expect(pictures).toEqual([2, 2, 2]);
    await page.getByRole('button', { name: 'Zauberbuch' }).last().click();
    expect(await shrunken()).toEqual([]);
    await page.locator('.card').first().click();
    expect(await shrunken()).toEqual([]);
    await page.getByRole('button', { name: 'Buch schließen' }).click();
    await page.getByRole('button', { name: 'Buch schließen' }).click();
    await inLand(page);
    expect(await shrunken()).toEqual([]);
    await page.getByRole('button', { name: 'Startseite' }).click();
  }
});

test('auf der Karte ist in jedem Format alles ohne Scrollen zu sehen', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  for (const [width, height] of [
    [412, 839],
    [839, 412],
    [810, 1080],
    [1080, 810],
    [1366, 1024],
    [1024, 1366],
  ] as const) {
    await page.setViewportSize({ width, height });
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('.node')].filter((n) => {
        const { bottom, right } = n.getBoundingClientRect();
        return bottom > window.innerHeight || right > window.innerWidth;
      }).length,
    );
    expect(hidden, `${width}x${height}`).toBe(0);
  }
});

test('lässt sich mit der Tastatur bedienen und zeigt sofort das verzauberte Ding', async ({ page }) => {
  await openGame(page);
  await page.getByRole('button', { name: 'Spielen', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Alle Rätsel' }).focus();
  await page.keyboard.press('Enter');
  await page.locator('[data-open="fisch"]').focus();
  await page.keyboard.press('Enter');
  await expect(shown(page)).toHaveAttribute('data-shows', 'Tisch');
  await arrived(page);
  await stone(page, 'F').focus();
  await page.keyboard.press('Enter');
  await thing(page).focus();
  await page.keyboard.press('Enter');
  await phase(page, 'solved');
});
