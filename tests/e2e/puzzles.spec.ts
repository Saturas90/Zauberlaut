import { expect, type Page } from '@playwright/test';
import { clipName } from '../../src/audio/names';
import { type Puzzle, PUZZLES, type Stone, solutionOf } from '../../src/core/catalog';
import { backToMap, cast, inLand, jumpIn, openLand, openGame, openMap, openPuzzle, phase, saved, screen, seedSave, shown, sources, spoken, stone, test, thing, walkTo } from './helpers';

const MAX_CAST_MS = 3000;

/** Nichts auf dem Bildschirm und nichts aus dem Lautsprecher darf die Lösung verraten. */
async function expectSecret(page: Page, puzzle: Puzzle): Promise<void> {
  expect(await spoken(page)).not.toContain(clipName('wort', puzzle.to.word));
  const labels = await screen(page).evaluate((root) => [root.textContent, ...[...root.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'))].join(' | '));
  expect(labels.toUpperCase()).not.toContain(puzzle.to.word.toUpperCase());
  await expect(page.locator('.word')).toHaveCount(0);
}

for (const puzzle of PUZZLES) {
  test(`Rätsel ${puzzle.id}: jede Steinfolge und dann die Lösung`, async ({ page }) => {
    await seedSave(page, { unlockAll: true, solved: puzzle.id === 'fisch' ? ['sonne'] : ['fisch'] });
    const errors = await openGame(page);
    await openMap(page);
    await openPuzzle(page, puzzle.id);
    await expect(shown(page)).toHaveAttribute('data-shows', puzzle.from.word);

    const wrong = Object.entries(puzzle.results).filter(([, result]) => result.kind !== 'solution');
    for (const [i, [key, result]] of wrong.entries()) {
      const before = (await spoken(page)).length;
      await cast(page, key.split('+') as Stone[]);
      if (result.kind !== 'plop') {
        await expect(shown(page)).toHaveAttribute('data-shows', result.kind === 'nonsense' ? `${puzzle.from.word} albern` : result.word);
      }
      await phase(page, 'ready');
      await expect(shown(page)).toHaveAttribute('data-shows', puzzle.from.word);
      await expect(screen(page)).toHaveAttribute('data-misses', String(i + 1));
      const said = (await spoken(page)).slice(before);
      if (result.kind === 'plop') {
        expect(said.filter((name) => name.startsWith('reim-') || name.startsWith('wort-'))).not.toContain(clipName('reim', puzzle.rime.word));
      } else {
        const cluster = clipName('laut', key.replaceAll('+', ''));
        const from = said.lastIndexOf(cluster);
        expect(said.slice(from, from + 3)).toEqual([cluster, clipName('reim', puzzle.rime.word), clipName('wort', result.word)]);
        expect(await page.evaluate(() => window.zauberlautTest?.lastCastMs())).toBeLessThanOrEqual(MAX_CAST_MS);
      }
      await expectSecret(page, puzzle);
      // Erst nach drei Fehlversuchen erscheint der Umriss, nach vier leuchtet ein richtiger Stein.
      await expect(page.locator('.bubble')).toBeVisible({ visible: i + 1 >= 3 });
      await expect(page.locator('.stone.glow')).toHaveCount(i + 1 >= 4 ? 1 : 0);
    }

    await cast(page, solutionOf(puzzle));
    await phase(page, 'solved');
    await expect(shown(page)).toHaveAttribute('data-shows', puzzle.to.word);
    await expect(page.locator('.word')).toHaveAttribute('aria-label', puzzle.to.word);
    expect(await page.evaluate(() => window.zauberlautTest?.lastCastMs())).toBeLessThanOrEqual(MAX_CAST_MS);
    expect((await saved(page)).solved).toContain(puzzle.id);
    // Alles war wirklich eine mitgelieferte Tondatei und nie stumm.
    expect((await sources(page)).filter((s) => !s.startsWith('clip '))).toEqual([]);
    await expect(page.getByRole('button', { name: 'Weiter', exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('zu Fuß durch die Welt zu allen 15 Rätseln, mit Pausen und Schluss', async ({ page }) => {
  const errors = await openGame(page);
  await openLand(page);
  for (const [i, puzzle] of PUZZLES.entries()) {
    await walkTo(page, puzzle.id);
    await jumpIn(page, puzzle.id);
    await cast(page, solutionOf(puzzle));
    await phase(page, 'solved');
    await page.getByRole('button', { name: 'Weiter', exact: true }).click();
    if ((i + 1) % 5 === 0) {
      const rest = page.getByRole('region', { name: 'Pause machen?' });
      await expect(rest).toBeVisible();
      if (i === PUZZLES.length - 1) {
        await expect(rest).toHaveClass(/all-done/);
        await expect.poll(() => spoken(page)).toContain('satz-ende');
      }
      await rest.getByRole('button', { name: 'Weiterspielen' }).click();
    }
    await inLand(page);
    await expect.poll(() => page.evaluate((id) => window.zauberlautTest?.landShows(id), puzzle.id)).toBe('after');
  }
  await page.getByRole('button', { name: 'Alle Rätsel' }).click();
  await expect(page.getByRole('region', { name: 'Rätsel wählen' })).toBeVisible();
  await expect(page.locator('.node.done')).toHaveCount(15);
  expect((await saved(page)).solved).toHaveLength(15);
  expect(errors).toEqual([]);
});

test('Tipp auf das Ding zerlegt das Wort, Tipp auf den Stein spielt den Laut', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'fisch');
  await expect.poll(() => spoken(page)).toContain('satz-fisch');
  await thing(page).click();
  await expect.poll(async () => (await spoken(page)).slice(-3)).toEqual(['wort-tisch', 'laut-t', 'reim-isch']);
  await stone(page, 'M').click();
  await expect.poll(async () => (await spoken(page)).at(-1)).toBe('laut-m');
  await expect(stone(page, 'M')).toHaveAttribute('aria-pressed', 'true');
  await stone(page, 'F').click();
  await expect(stone(page, 'M')).toHaveAttribute('aria-pressed', 'false');
  await expect(stone(page, 'F')).toHaveAttribute('aria-pressed', 'true');
});

test('ein Stein klingt auch, wenn seine Tondatei beim Tippen noch lädt, und lädt nur einmal', async ({ page }) => {
  // In der Seite gebremst, weil der Offline-Speicher das Netz gar nicht erst fragt.
  await page.addInitScript(() => {
    const original = window.fetch.bind(window);
    const slow = Object.assign(window, { slowLoads: 0, letGo: (): void => undefined });
    window.fetch = async (input, init) => {
      if (/laut-m[-.]/.test(input instanceof Request ? input.url : String(input))) {
        slow.slowLoads += 1;
        await new Promise<void>((done) => (slow.letGo = done));
      }
      return original(input, init);
    };
  });
  const loads = (): Promise<unknown> => page.evaluate(() => (window as unknown as { slowLoads: number }).slowLoads);
  await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'fisch');
  await expect.poll(loads).toBe(1);
  await stone(page, 'M').click();
  await page.waitForTimeout(1000);
  expect(await sources(page)).not.toContain('silent laut-m');
  await page.evaluate(() => (window as unknown as { letGo: () => void }).letGo());
  await expect.poll(() => sources(page)).toContain('clip laut-m');
  expect(await loads()).toBe(1);
});

test('nach zwanzig Sekunden Ruhe hilft die Stimme genau einmal', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'fisch');
  const helps = async (): Promise<number> => (await spoken(page)).filter((name) => name === 'reim-isch').length;
  await page.waitForTimeout(15_000);
  expect(await helps()).toBe(0);
  await expect.poll(helps, { timeout: 15_000 }).toBe(1);
  await page.waitForTimeout(23_000);
  expect(await helps()).toBe(1);
});

/** Zieht mit echten Zeigerbewegungen. */
async function drag(page: Page, name: Stone, target: string): Promise<void> {
  const from = await stone(page, name).boundingBox();
  const to = await page.locator(target).first().boundingBox();
  if (!from || !to) throw new Error('Stein oder Ziel fehlt');
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, from.y - 20, { steps: 4 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
}

test('Ziehen auf das Ding zaubert, daneben fallen lassen nicht', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'fisch');
  await drag(page, 'F', '.hud-back');
  await page.waitForTimeout(300);
  await phase(page, 'ready');
  await expect(page.locator('.ghost')).toHaveCount(0);
  await drag(page, 'M', 'button.thing');
  await expect(shown(page)).toHaveAttribute('data-shows', 'Tisch albern');
  await phase(page, 'ready');
  await drag(page, 'F', 'button.thing');
  await phase(page, 'solved');
});

test('zwei Steine in die Plätze gezogen lösen das Rätsel, ganz ohne Tipp auf das Ding', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'bruecke');
  await drag(page, 'R', '.slot >> nth=1');
  await expect(page.locator('.slot >> nth=1')).toHaveAttribute('data-stone', 'R');
  await phase(page, 'ready');
  await drag(page, 'B', '.slot >> nth=0');
  await phase(page, 'solved');
  await expect(page.locator('.word')).toHaveAttribute('aria-label', 'Brücke');
  // Der letzte Stein war noch zu hören, bevor der Zauber anfing.
  expect((await spoken(page)).slice(-4)).toEqual(['laut-b', 'laut-br', 'reim-uecke', 'wort-bruecke']);
});

test('zwei falsche Steine in den Plätzen purzeln heraus, danach geht es weiter', async ({ page }) => {
  await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'bruecke');
  await drag(page, 'R', '.slot >> nth=0');
  await drag(page, 'B', '.slot >> nth=1');
  await expect(screen(page)).toHaveAttribute('data-misses', '1');
  await phase(page, 'ready');
  await expect(page.locator('.slot.filled')).toHaveCount(0);
  await expect(shown(page)).toHaveAttribute('data-shows', 'Lücke');
  // Erst auf den falschen Platz gelegt, dann umgezogen.
  await drag(page, 'B', '.slot >> nth=1');
  await drag(page, 'B', '.slot >> nth=0');
  await expect(page.locator('.slot.filled')).toHaveCount(1);
  await drag(page, 'R', '.slot >> nth=1');
  await phase(page, 'solved');
});

test('der Spatz wird mit einem einzigen Stein zum Schatz', async ({ page }) => {
  await seedSave(page, { unlockAll: true });
  await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'schatz');
  await expect(page.locator('.slot')).toHaveCount(0);
  await drag(page, 'SCH', 'button.thing');
  await phase(page, 'solved');
  await expect(page.locator('.word')).toHaveAttribute('aria-label', 'Schatz');
});

test('wildes Tippen während des Zaubers bringt nichts durcheinander', async ({ page }) => {
  const errors = await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'fisch');
  // Feste Stellen auf dem Bildschirm, wie bei einem Kind: Dauert das Tippen länger als der Zauber,
  // löst es das Rätsel womöglich nebenbei. Auch dann muss danach alles weitergehen.
  const spots = [stone(page, 'M'), thing(page), stone(page, 'F'), thing(page), page.getByRole('button', { name: 'Noch einmal hören' })];
  const points = await Promise.all(
    spots.map(async (spot) => {
      const box = await spot.boundingBox();
      if (!box) throw new Error('Tippstelle fehlt');
      return [box.x + box.width / 2, box.y + box.height / 2] as const;
    }),
  );
  for (let round = 0; round < 12; round++) {
    for (const [x, y] of points) await page.mouse.click(x, y);
  }
  // Mitten im Zauber hinaus und wieder hinein.
  await backToMap(page);
  await openPuzzle(page, 'fisch');
  await expect(shown(page)).toHaveAttribute('data-shows', 'Tisch');
  await cast(page, ['F']);
  await phase(page, 'solved');
  await expect(page.locator('.flying')).toHaveCount(0);
  expect(errors).toEqual([]);
});
