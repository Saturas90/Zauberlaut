import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Plugin } from 'vite';

/** Obergrenze für alles, was ein Gerät beim ersten Start lädt. */
export const MAX_DOWNLOAD_BYTES = 5 * 1024 * 1024;

function listFiles(dir: string, root = dir): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path, root) : [relative(root, path).split(sep).join('/')];
  });
}

/**
 * Schreibt nach dem Build einen Service Worker, der alle Dateien auf einmal
 * auf dem Gerät ablegt. Danach startet das Spiel ohne Netz.
 */
export function offlinePlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'zauberlaut-offline',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const files = listFiles(outDir)
        .filter((file) => file !== 'sw.js')
        .sort();
      const bytes = files.reduce((sum, file) => sum + statSync(join(outDir, file)).size, 0);
      if (bytes > MAX_DOWNLOAD_BYTES) {
        throw new Error(`Der Build ist ${(bytes / 1024 / 1024).toFixed(2)} MB groß, erlaubt sind 5 MB.`);
      }
      const hash = createHash('sha256');
      for (const file of files) hash.update(file).update(readFileSync(join(outDir, file)));
      writeFileSync(join(outDir, 'sw.js'), serviceWorker(`zauberlaut-${hash.digest('hex').slice(0, 12)}`, files));
      console.log(`offline: ${files.length} Dateien, ${(bytes / 1024 / 1024).toFixed(2)} MB`);
    },
  };
}

function serviceWorker(cacheName: string, files: readonly string[]): string {
  return `// Automatisch erzeugt von scripts/pwa-plugin.ts
const CACHE = ${JSON.stringify(cacheName)};
const FILES = ${JSON.stringify(files)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('zauberlaut-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const wanted = request.mode === 'navigate' ? 'index.html' : request;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(wanted, { ignoreSearch: true }))
      .then((hit) => hit || fetch(request)),
  );
});
`;
}
