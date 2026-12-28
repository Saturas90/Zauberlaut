import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from '@playwright/test';
import { cast, openMap, openPuzzle, phase, sources, test } from './helpers';

const DIST = fileURLToPath(new URL('../../dist/', import.meta.url));
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

/** Eigener Server für diesen Test, damit er wirklich abgeschaltet werden kann. */
async function serveDist(): Promise<{ url: string; bytes: () => number; stop: () => Promise<void> }> {
  let bytes = 0;
  const server: Server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://x').pathname.replace(/^\/Zauberlaut\//, '/');
    const file = join(DIST, path === '/' ? 'index.html' : normalize(path));
    if (!file.startsWith(DIST) || !existsSync(file) || !statSync(file).isFile()) {
      response.writeHead(404).end();
      return;
    }
    bytes += statSync(file).size;
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}/Zauberlaut/?test=1`,
    bytes: () => bytes,
    stop: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}

test('nach dem ersten Laden startet und läuft das Spiel ohne Server', async ({ page }) => {
  const server = await serveDist();
  await page.goto(server.url);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 60_000 });
  // Alles zusammen, was über die Leitung ging: Seite plus Vorrat des Service Workers.
  expect(server.bytes()).toBeLessThan(5 * 1024 * 1024);
  await server.stop();
  await expect(page.request.get(server.url)).rejects.toThrow();

  await page.reload();
  await openMap(page);
  await openPuzzle(page, 'fisch');
  await cast(page, ['M']);
  await phase(page, 'ready');
  await cast(page, ['F']);
  await phase(page, 'solved');
  await page.getByRole('button', { name: 'Alle Rätsel' }).click();
  await openPuzzle(page, 'bruecke');
  await cast(page, ['B', 'R']);
  await phase(page, 'solved');
  // Auch die Stimme kommt ohne Netz.
  expect((await sources(page)).filter((s) => !s.startsWith('clip '))).toEqual([]);
});

test('Daten und Vorräte des Nachbarspiels bleiben unangetastet, alte eigene verschwinden', async ({ page, context }) => {
  const server = await serveDist();
  // Dieselbe Herkunft, aber noch ohne das Spiel: So sieht es aus, wenn vorher nur das andere Spiel da war.
  const neutral = server.url.replace(/\?.*/, 'icons/icon.svg');
  await page.goto(neutral);
  // Das WebKit von Playwright leert Vorräte bei jedem Seitenwechsel, auch ganz ohne Spiel, solange sie niemand
  // offen hält. Deshalb steht das Nachbarspiel hier in einem zweiten Tab, wie es auch im echten Leben vorkommt.
  const neighbour = await context.newPage();
  await neighbour.goto(neutral);
  await neighbour.evaluate(async () => {
    Object.assign(window, { held: [await caches.open('hopsabet-abc123'), await caches.open('zauberlaut-alt')] });
  });
  await page.evaluate(async () => {
    window.localStorage.setItem('hopsabet', '{"done":["mama"]}');
    await (await caches.open('hopsabet-abc123')).put('/Hopsabet/index.html', new Response('nachbar'));
    await (await caches.open('zauberlaut-alt')).put('/Zauberlaut/alt.txt', new Response('alt'));
    await new Promise<void>((resolve, reject) => {
      const open = indexedDB.open('hopsabet', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('recordings').put('aufnahme', 'M');
      open.onsuccess = () => {
        open.result.close();
        resolve();
      };
      open.onerror = () => reject(new Error('IndexedDB'));
    });
  });
  await page.goto(server.url);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 60_000 });
  await openMap(page);
  await openPuzzle(page, 'fisch');
  await cast(page, ['F']);
  await phase(page, 'solved');
  const after = await page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open('hopsabet');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(new Error('IndexedDB'));
    });
    const recording = await new Promise<unknown>((resolve) => {
      const get = database.transaction('recordings').objectStore('recordings').get('M');
      get.onsuccess = () => resolve(get.result);
    });
    return {
      storage: window.localStorage.getItem('hopsabet'),
      cache: await (await (await caches.open('hopsabet-abc123')).match('/Hopsabet/index.html'))?.text(),
      version: database.version,
      stores: [...database.objectStoreNames],
      recording,
      caches: (await caches.keys()).filter((key) => key.startsWith('zauberlaut-')),
    };
  });
  expect(after).toMatchObject({ storage: '{"done":["mama"]}', cache: 'nachbar', version: 1, stores: ['recordings'], recording: 'aufnahme' });
  expect(after.caches).toHaveLength(1);
  expect(after.caches).not.toContain('zauberlaut-alt');
  await server.stop();
});

test('der ganze Build ist kleiner als 5 MB', () => {
  const size = (dir: string): number =>
    readdirSync(dir, { withFileTypes: true }).reduce(
      (sum, entry) => sum + (entry.isDirectory() ? size(join(dir, entry.name)) : statSync(join(dir, entry.name)).size),
      0,
    );
  expect(size(DIST)).toBeLessThan(5 * 1024 * 1024);
});
