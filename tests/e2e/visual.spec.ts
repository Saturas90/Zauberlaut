import { expect, type Page } from '@playwright/test';
import { CHAPTERS, PUZZLES, puzzlesOf, solutionOf, type Stone } from '../../src/core/catalog';
import { backToMap, cast, inLand, jumpIn, openGame, openLand, openMap, openPuzzle, phase, seedSave, shown, test, walkTo } from './helpers';

/** Bilder für die Sichtprüfung. Sie landen in screenshots/ und werden angesehen, nicht verglichen. */
const SIZES = {
  'handy-hoch': [412, 839],
  'handy-quer': [839, 412],
  'ipad-hoch': [810, 1080],
  'ipad-quer': [1080, 810],
} as const;

async function shot(page: Page, size: string, name: string): Promise<void> {
  await page.screenshot({ path: `screenshots/${test.info().project.name}/${size}/${name}.png`, scale: 'css' });
}

for (const [size, [width, height]] of Object.entries(SIZES)) {
  // Je Kapitel ein eigener Test, damit sie nebeneinander laufen können.
  for (const chapter of CHAPTERS) {
    test(`Bilder ${size}, Kapitel ${chapter}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await seedSave(page, { unlockAll: true, solved: ['fisch'] });
      const errors = await openGame(page);
      await openMap(page);
      for (const puzzle of puzzlesOf(chapter)) {
        const name = `${10 + PUZZLES.indexOf(puzzle)}-${puzzle.id}`;
        await openPuzzle(page, puzzle.id);
        await shot(page, size, `${name}-1`);
        const wrong = Object.entries(puzzle.results).filter(([, r]) => r.kind === 'nonsense' || r.kind === 'word');
        const [key, result] = wrong.find(([, r]) => r.kind === 'word') ?? wrong[0] ?? [];
        if (key && result && result.kind !== 'plop') {
          await cast(page, key.split('+') as Stone[]);
          await expect(shown(page)).toHaveAttribute('data-shows', result.kind === 'nonsense' ? `${puzzle.from.word} albern` : result.word);
          await page.waitForTimeout(450);
          await shot(page, size, `${name}-2`);
          await phase(page, 'ready');
        }
        await cast(page, solutionOf(puzzle));
        await phase(page, 'solved');
        await page.waitForTimeout(1900);
        await shot(page, size, `${name}-3`);
        await backToMap(page);
      }
      expect(errors).toEqual([]);
    });
  }

  test(`Bilder ${size}, übrige Bildschirme`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seedSave(page, { unlockAll: true, solved: PUZZLES.filter((p, i) => i < 7 || (p.chapter === 3 && p.id !== 'schatz')).map((p) => p.id) });
    const errors = await openGame(page);
    await shot(page, size, '01-start');
    await page.getByRole('button', { name: 'Zauberbuch' }).first().click();
    await shot(page, size, '02-buch');
    await page.locator('[data-pair="fisch"]').click();
    await shot(page, size, '03-buchseite');
    await page.getByRole('button', { name: 'Buch schließen' }).click();
    await page.getByRole('button', { name: 'Buch schließen' }).click();
    await openLand(page);
    await page.waitForTimeout(700);
    await shot(page, size, '04-welt-start');
    await page.getByRole('button', { name: 'Alle Rätsel' }).click();
    await shot(page, size, '04-karte');
    await openPuzzle(page, 'kopf');
    await cast(page, ['K']);
    await phase(page, 'solved');
    await page.getByRole('button', { name: 'Weiter', exact: true }).click();
    await inLand(page);
    await page.waitForTimeout(2500);
    await shot(page, size, '05-welt-verwandelt');
    await walkTo(page, 'maus');
    await page.waitForTimeout(700);
    await shot(page, size, '06-welt-dorf');
    await walkTo(page, 'schatz');
    await page.waitForTimeout(700);
    await shot(page, size, '07-welt-berg');
    await jumpIn(page, 'schatz');
    for (const stones of [['L'], ['M'], ['SCH', 'M'], ['L', 'M']] as Stone[][]) {
      await cast(page, stones);
      await phase(page, 'ready');
    }
    await shot(page, size, '30-hilfe');
    await cast(page, ['SCH']);
    await phase(page, 'solved');
    await page.getByRole('button', { name: 'Weiter', exact: true }).click();
    await shot(page, size, '31-pause');
    await page.getByRole('button', { name: 'Pause machen' }).click();
    await page.getByRole('button', { name: /Elternbereich/ }).hover();
    await page.mouse.down();
    await expect(page.getByRole('region', { name: 'Elternbereich' })).toBeVisible();
    await page.mouse.up();
    await shot(page, size, '32-eltern');
    expect(errors).toEqual([]);
  });
}
