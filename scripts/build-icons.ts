/** Zeichnet die App-Symbole aus der Figur. Aufruf: npm run icons */
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { ZAUSEL } from '../src/art/figures';

const dir = new URL('../public/icons/', import.meta.url);

/** `inset` = Anteil Rand um die Figur. Maskierbare Symbole brauchen mehr, weil Android sie rund zuschneidet. */
function icon(inset: number, round: number): string {
  const scale = (512 * (1 - 2 * inset)) / ZAUSEL.h;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">' +
    `<defs><radialGradient id="g" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#9a7bf0"/><stop offset="1" stop-color="#3b2a7a"/></radialGradient><clipPath id="c"><rect width="512" height="512" rx="${round}"/></clipPath></defs>` +
    '<g clip-path="url(#c)"><rect width="512" height="512" fill="url(#g)"/><ellipse cx="256" cy="530" rx="330" ry="90" fill="#8fd069"/>' +
    `<g transform="translate(${(512 - ZAUSEL.w * scale) / 2} ${512 * inset}) scale(${scale})">${ZAUSEL.body}</g></g></svg>`
  );
}

writeFileSync(new URL('icon.svg', dir), icon(0.08, 112));
const browser = await chromium.launch();
const page = await browser.newPage();
const draw = async (file: string, size: number, svg: string): Promise<void> => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
  writeFileSync(new URL(file, dir), await page.screenshot({ omitBackground: true }));
};
await draw('icon-192.png', 192, icon(0.08, 112));
await draw('icon-512.png', 512, icon(0.08, 112));
await draw('maskable-512.png', 512, icon(0.18, 0));
await draw('apple-touch-icon.png', 180, icon(0.1, 0));
await browser.close();
