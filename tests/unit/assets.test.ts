import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SCENES } from '../../src/art/scenes';
import { STONE_PICTURES } from '../../src/art/stones';
import { thingArt, THINGS } from '../../src/art/things';
import { type ClipKind, clipName } from '../../src/audio/names';
import { PUZZLES, thingsOf } from '../../src/core/catalog';

interface Measured {
  text: string;
  sekunden: number;
  lautstaerke: number;
  spitze: number;
  geprueft: boolean;
}

const root = new URL('../../', import.meta.url);
const report = JSON.parse(readFileSync(new URL('scripts/voice/pruefung.json', root), 'utf8')) as Record<string, Measured>;
const texts = JSON.parse(readFileSync(new URL('scripts/voice/ansagen.json', root), 'utf8')) as { satz: Record<string, string> };
const files = readdirSync(new URL('src/voice/', root)).map((file) => file.replace(/\.mp3$/, ''));

function clip(kind: ClipKind, text: string): Measured {
  const name = clipName(kind, text);
  expect(files, `Ton ${name}`).toContain(name);
  const measured = report[name];
  if (!measured) throw new Error(`${name} ist nicht vermessen`);
  return measured;
}

const results = PUZZLES.flatMap((puzzle) => Object.entries(puzzle.results).map(([key, result]) => ({ puzzle, key, result })));

describe('Bilder', () => {
  it('es gibt zu jedem Ding, das erscheinen kann, ein eigenes Bild', () => {
    const words = new Set(PUZZLES.flatMap((p) => thingsOf(p)));
    const seen = new Map<string, string>();
    for (const word of words) {
      const { body } = thingArt(word);
      expect(body.length, word).toBeGreaterThan(50);
      expect(seen.get(body), `${word} sieht aus wie`).toBeUndefined();
      seen.set(body, word);
    }
    expect(Object.keys(THINGS).filter((word) => !words.has(word))).toEqual([]);
  });

  it('jedes Rätsel hat eine Szene, die sich durch das Lösen verändert', () => {
    for (const { id } of PUZZLES) expect(SCENES[id]?.layers.some((l) => l.when === 'after'), id).toBe(true);
  });

  it('das Bild auf einem Stein ist nie ein Wort aus demselben Rätsel und beginnt mit seinem Laut', () => {
    for (const puzzle of PUZZLES) {
      const words = Object.values(puzzle.results).flatMap((r) => (r.kind === 'plop' ? [] : [r.word]));
      const sentence = (texts.satz[puzzle.id] ?? '').toLowerCase();
      for (const stone of puzzle.stones) {
        const { word } = STONE_PICTURES[stone];
        expect(word.toUpperCase().startsWith(stone), `${stone} wie ${word}`).toBe(true);
        expect([...words, puzzle.from.word, puzzle.to.word], puzzle.id).not.toContain(word);
        expect(sentence, puzzle.id).not.toContain(word.toLowerCase());
      }
    }
  });
});

describe('Ansagen', () => {
  it('zu jedem Ergebnis gibt es Laut, Reimteil und Wort, zusammen unter drei Sekunden', () => {
    for (const { puzzle, key, result } of results) {
      if (result.kind === 'plop') continue;
      const seconds = clip('laut', key.replaceAll('+', '')).sekunden + clip('reim', puzzle.rime.word).sekunden + clip('wort', result.word).sekunden;
      // Flug (0,33 s) und zwei kurze Pausen kommen dazu.
      expect(seconds + 0.33 + 0.12, `${puzzle.id} ${key}`).toBeLessThan(2.8);
    }
  });

  it('zu jedem Rätsel gibt es Satz, Ausgangswort, Anlaut und alle Steinlaute', () => {
    for (const puzzle of PUZZLES) {
      clip('satz', puzzle.id);
      clip('wort', puzzle.from.word);
      clip('laut', puzzle.onset);
      for (const stone of puzzle.stones) clip('laut', stone);
    }
    for (const name of ['anfang', 'laufen', 'sprung', 'tausch', 'pause', 'ende']) clip('satz', name);
  });

  it('der Satz nennt das falsche Ding und verrät das gesuchte Wort nie', () => {
    for (const puzzle of PUZZLES) {
      const text = texts.satz[puzzle.id] ?? '';
      expect(text, puzzle.id).toMatch(new RegExp(`(^|[^a-zäöüß])${puzzle.from.word}n?([^a-zäöüß]|$)`, 'i'));
      expect(text.toLowerCase(), puzzle.id).not.toMatch(new RegExp(`(^|[^a-zäöüß])${puzzle.to.word}([^a-zäöüß]|$)`, 'i'));
    }
  });

  it('jede Datei ist vermessen, laut genug, nicht übersteuert und nicht leer', () => {
    expect(Object.keys(report).sort()).toEqual([...files].sort());
    for (const [name, { lautstaerke, spitze, sekunden }] of Object.entries(report)) {
      expect(spitze, name).toBeLessThanOrEqual(0.96);
      expect(spitze, name).toBeGreaterThan(0.1);
      expect(sekunden, name).toBeGreaterThan(0.05);
      if (!name.startsWith('laut-')) expect(lautstaerke, name).toBeGreaterThan(0.1);
      expect(statSync(new URL(`src/voice/${name}.mp3`, root)).size, name).toBeGreaterThan(600);
    }
  });

  it('die Spracherkennung hat jedes echte Wort und jeden Satz verstanden', () => {
    const real = new Set(PUZZLES.flatMap((p) => thingsOf(p)).map((word) => clipName('wort', word)));
    const unheard = Object.entries(report).filter(([name, { geprueft }]) => (real.has(name) || name.startsWith('satz-')) && !geprueft);
    expect(unheard.map(([name]) => name)).toEqual([]);
  });
});

describe('Symbole und Manifest', () => {
  const manifest = JSON.parse(readFileSync(new URL('public/manifest.webmanifest', root), 'utf8')) as { id: string; icons: { src: string }[] };

  it('die Kennung unterscheidet die App vom Nachbarspiel', () => {
    expect(manifest.id).toBe('/Zauberlaut/');
  });

  it('alle Symbole liegen bereit', () => {
    for (const { src } of manifest.icons) expect(existsSync(new URL(`public/${src}`, root)), src).toBe(true);
    expect(existsSync(new URL('public/icons/apple-touch-icon.png', root))).toBe(true);
  });
});
