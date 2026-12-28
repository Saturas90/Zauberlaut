import { expect } from '@playwright/test';
import { arrived, cast, openGame, openMap, openPuzzle, phase, screen, seedSave, spoken, stone, test, thing } from './helpers';

// Hier geht es um das Laufen selbst, also mit voller Bewegung.
test.use({ contextOptions: { reducedMotion: 'no-preference' } });

const play = { name: 'Spielen', exact: true };
const onward = { name: 'Weiter', exact: true };

test('„Spielen“ führt in die Welt, und beim ersten Mal erzählt die Stimme die Geschichte', async ({ page }) => {
  await openGame(page);
  await page.getByRole('button', play).click();
  await expect(screen(page)).toHaveAttribute('data-puzzle', 'fisch');
  await expect(page.locator('.guide')).toHaveClass(/walking/);
  await arrived(page);
  await expect(page.locator('.guide')).not.toHaveClass(/walking/);
  await expect.poll(async () => (await spoken(page)).filter((name) => name.startsWith('satz-')), { timeout: 20_000 }).toEqual(['satz-anfang', 'satz-fisch', 'satz-tausch']);
});

test('nach dem Lösen läuft Zausel zur nächsten Stelle, und die Welt zieht vorbei', async ({ page }) => {
  await seedSave(page, { solved: ['fisch', 'sonne'] });
  const errors = await openGame(page);
  await page.getByRole('button', play).click();
  await expect(screen(page)).toHaveAttribute('data-puzzle', 'nase');
  await cast(page, ['N']);
  await phase(page, 'solved');
  await page.getByRole('button', onward).click();

  await expect(screen(page)).toHaveAttribute('data-puzzle', 'rose');
  await expect(screen(page)).toHaveAttribute('data-walking');
  // Unterwegs sind die gelöste und die nächste Stelle nebeneinander zu sehen.
  await expect(page.locator('.stage')).toHaveCount(2);
  await expect(page.locator('.stage.behind')).toHaveAttribute('data-shows', 'Nase');
  const left = (): Promise<number> => page.locator('.stage.ahead').evaluate((stage) => stage.getBoundingClientRect().left);
  const before = await left();
  await page.waitForTimeout(900);
  expect(await left()).toBeLessThan(before - 40);

  await arrived(page);
  await expect(page.locator('.stage')).toHaveCount(1);
  // Angekommen steht das falsche Ding in der Mitte des Bildschirms.
  const box = await page.locator('.square').boundingBox();
  const width = page.viewportSize()?.width ?? 0;
  expect(Math.abs((box?.x ?? 0) + (box?.width ?? 0) / 2 - width / 2)).toBeLessThan(3);
  await cast(page, ['R']);
  await phase(page, 'solved');
  expect(errors).toEqual([]);
});

test('Tippen unterwegs stört nicht, und man kann jederzeit umkehren', async ({ page }) => {
  await seedSave(page, { unlockAll: true });
  const errors = await openGame(page);
  await openMap(page);
  await openPuzzle(page, 'maus');
  await cast(page, ['M']);
  await phase(page, 'solved');
  await page.getByRole('button', onward).click();
  const { width, height } = page.viewportSize() ?? { width: 800, height: 600 };
  for (let i = 1; i < 12; i++) await page.mouse.click((width * i) / 12, height * (i % 2 ? 0.45 : 0.92));
  await arrived(page);
  await expect(page.locator('.stone[aria-pressed="true"]')).toHaveCount(0);
  await cast(page, ['W']);
  await phase(page, 'solved');
  await page.getByRole('button', onward).click();
  await expect(screen(page)).toHaveAttribute('data-walking');
  await page.getByRole('button', { name: 'Alle Rätsel' }).click();
  await expect(page.locator('.stage')).toHaveCount(0);
  await openPuzzle(page, 'fisch');
  await stone(page, 'F').click();
  await thing(page).click();
  await phase(page, 'solved');
  expect(errors).toEqual([]);
});

test('beim App-Wechsel bleibt Zausel unterwegs stehen', async ({ page }) => {
  await openGame(page);
  await page.getByRole('button', play).click();
  const hide = (hidden: boolean): Promise<void> =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { value, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  await hide(true);
  await page.waitForTimeout(3000);
  await expect(screen(page)).toHaveAttribute('data-walking');
  await hide(false);
  await arrived(page);
});

test('die Übersicht zeigt, wo Zausel steht', async ({ page }) => {
  await seedSave(page, { solved: ['fisch', 'sonne'] });
  await openGame(page);
  await openMap(page);
  await expect(page.locator('.here')).toHaveCount(1);
  await expect(page.locator('[data-open="nase"] .here')).toBeVisible();
});
