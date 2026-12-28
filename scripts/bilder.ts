/**
 * Zeichnet jedes Ding einzeln als PNG für den Bildertest und dazu eine Übersicht.
 * Die Dateinamen sind Nummern, damit sie nichts verraten. Aufruf: npm run bilder
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { STONE_PICTURES } from '../src/art/stones';
import { svgInline } from '../src/art/svg';
import { THINGS } from '../src/art/things';

const dir = new URL('../screenshots/dinge/', import.meta.url);
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

const all = [...Object.entries(THINGS), ...Object.values(STONE_PICTURES).map(({ word, art }) => [word, art] as const)];
// Feste, aber gemischte Reihenfolge: Nachbarn sollen sich nicht reimen.
const order = all.map((entry, i) => ({ entry, at: (i * 23) % all.length })).sort((a, b) => a.at - b.at);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 400, height: 400 } });
const key: Record<string, string> = {};
for (const [i, { entry }] of order.entries()) {
  const [word, art] = entry;
  const name = String(i + 1).padStart(2, '0');
  key[name] = word;
  await page.setContent(`<style>body{margin:0;background:#dfeefa;display:grid;place-items:center;height:100vh}svg{width:320px;height:320px;overflow:visible}</style>${svgInline(art)}`);
  writeFileSync(new URL(`${name}.png`, dir), await page.screenshot());
}
writeFileSync(new URL('../schluessel.json', dir), JSON.stringify(key, null, 2));
await page.setViewportSize({ width: 1500, height: 1300 });
await page.setContent(
  `<style>body{margin:8px;background:#dfeefa;display:grid;grid-template-columns:repeat(10,1fr);gap:8px;font:14px sans-serif;text-align:center}svg{width:130px;height:130px;overflow:visible}</style>${all.map(([word, art]) => `<div>${svgInline(art)}${word}</div>`).join('')}`,
);
writeFileSync(new URL('../dinge.png', dir), await page.screenshot({ fullPage: true }));
await browser.close();
console.log(`${all.length} Bilder in screenshots/dinge, Auflösung in screenshots/schluessel.json`);
