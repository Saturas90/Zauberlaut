/** Öffnet die veröffentlichte Adresse in einem echten Browser und prüft, dass das Spiel startet. */
import { chromium } from '@playwright/test';

const url = process.argv[2];
if (!url) throw new Error('Aufruf: tsx scripts/smoke.ts <adresse>');

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const response = await page.goto(url, { waitUntil: 'load' });
  if (!response?.ok()) throw new Error(`HTTP ${response?.status() ?? 'keine Antwort'} für ${url}`);
  await page.getByRole('heading', { name: 'Zauberlaut' }).waitFor({ state: 'visible' });
  // Einmal wirklich spielen: Tisch wird mit F zu Fisch.
  await page.getByRole('button', { name: 'Spielen', exact: true }).click();
  // Die 3D-Welt muss wirklich da sein, dann über die Übersicht ins erste Rätsel.
  await page.locator('.land:not(.loading) canvas').waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Alle Rätsel' }).click();
  await page.locator('[data-open="fisch"]').click();
  await page.locator('.stones [data-stone="F"]').click();
  await page.locator('button.thing').click();
  await page.getByRole('img', { name: 'Fisch' }).waitFor({ state: 'visible' });
  if (errors.length > 0) throw new Error(`Fehler im Browser: ${errors.join(' | ')}`);
  console.log(`OK: ${url} lädt das Spiel, und das erste Rätsel ist lösbar.`);
} finally {
  await browser.close();
}
