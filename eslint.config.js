import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['dist', 'node_modules', 'test-results', 'playwright-report', 'screenshots'] },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: {
        projectService: { allowDefaultProject: ['eslint.config.js'] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/consistent-type-imports': 'error',
      // Wörter bestehen nur aus einfachen Buchstaben, Zerlegen mit [...wort] ist sicher.
      '@typescript-eslint/no-misused-spread': ['error', { allow: ['string'] }],
      eqeqeq: 'error',
    },
  },
  {
    // Der Kern ist reines, deterministisches TypeScript: kein Browser, kein Zufall ohne Seed.
    files: ['src/core/**/*.ts'],
    languageOptions: { globals: Object.fromEntries(Object.keys(globals.browser).map((k) => [k, 'off'])) },
    rules: {
      'no-restricted-imports': ['error', { patterns: ['../ui/*', '../art/*', '../audio/*'] }],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Im Kern nur den Zufall mit Seed (rng.ts) nutzen.' },
        { object: 'Date', property: 'now', message: 'Der Kern kennt nur Ticks.' },
      ],
    },
  },
  {
    files: ['scripts/**/*.ts', 'tests/**/*.ts', '*.config.ts'],
    languageOptions: { globals: { ...globals.node } },
  },
);
