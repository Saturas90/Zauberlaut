import { existsSync } from 'node:fs';
import { defineConfig, devices, webkit } from '@playwright/test';

const isCI = Boolean(process.env.CI);
// In der CI sind beide Browser Pflicht. Lokal läuft WebKit nur, wenn es installiert ist
// (npx playwright install webkit), damit "npm run verify" auch ohne WebKit nutzbar bleibt.
const hasWebkit = isCI || existsSync(webkit.executablePath());
if (!hasWebkit) {
  console.warn('\n[!] WebKit ist hier nicht installiert: Die iPad-Tests laufen in diesem Lauf NICHT.\n');
}

const BASE = 'http://127.0.0.1:4173/Zauberlaut/';

export default defineConfig({
  testDir: 'tests/e2e',
  // GitHub-Rechner ohne Grafikkarte zeichnen je nach Tag dreimal so langsam. Die Grenzen fangen nur Hänger ab.
  timeout: 360_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: isCI,
  retries: 0,
  workers: isCI ? 2 : 3,
  reporter: isCI ? [['list'], ['github'], ['html', { open: 'never' }]] : [['list']],
  // Ruhige Oberfläche: Playwright wartet sonst vergeblich, bis pulsierende Knöpfe stillstehen.
  use: { baseURL: BASE, contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    {
      name: 'chromium-android',
      use: {
        ...devices['Pixel 7 landscape'],
        permissions: ['microphone'],
        launchOptions: {
          args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
        },
      },
    },
    ...(hasWebkit
      ? [
          {
            name: 'webkit-ipad',
            use: { ...devices['iPad (gen 7) landscape'] },
          },
        ]
      : []),
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1',
    url: BASE,
    reuseExistingServer: !isCI,
  },
});
