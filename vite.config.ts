import { defineConfig } from 'vitest/config';
import { offlinePlugin } from './scripts/pwa-plugin';

export default defineConfig({
  // Relative Pfade: der Build läuft unter jeder Adresse, auch unter /Zauberlaut/ auf GitHub Pages.
  base: './',
  plugins: [offlinePlugin()],
  build: {
    target: ['es2022', 'safari16', 'chrome108'],
    assetsInlineLimit: 0,
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    testTimeout: 120_000,
  },
});
