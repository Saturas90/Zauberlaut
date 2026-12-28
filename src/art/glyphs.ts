import type { Art } from './svg';

/**
 * Selbst gezeichnete Druckbuchstaben, so wie Kinder sie schreiben lernen:
 * gleichmäßig dicke Striche mit runden Enden. Versalhöhe von `top` bis 130.
 */
interface Glyph {
  readonly w: number;
  readonly d: (top: number) => string;
}

const BASE = 130;

/** Oval zwischen oben und Grundlinie um die Mitte cx. */
function oval(cx: number, rx: number, top: number): string {
  const ry = (BASE - top) / 2;
  return `M${cx} ${top}A${rx} ${ry} 0 1 0 ${cx} ${BASE}A${rx} ${ry} 0 1 0 ${cx} ${top}`;
}

const GLYPHS: Record<string, Glyph> = {
  A: { w: 104, d: (t) => `M10 130L52 ${t}L94 130M${t > 20 ? 25 : 24} 92H80` },
  B: { w: 96, d: () => 'M16 130V10H46A29 29 0 0 1 46 68H16M46 68H52A31 31 0 0 1 52 130H16' },
  C: { w: 98, d: () => 'M88 34A42 60 0 1 0 88 106' },
  D: { w: 102, d: () => 'M16 10V130H38A52 60 0 0 0 38 10Z' },
  E: { w: 90, d: () => 'M78 10H16V130H78M16 68H68' },
  F: { w: 88, d: () => 'M78 10H16V130M16 68H66' },
  G: { w: 102, d: () => 'M88 32A42 60 0 1 0 90 102V74H60' },
  H: { w: 100, d: () => 'M16 10V130M84 10V130M16 70H84' },
  I: { w: 40, d: () => 'M20 10V130' },
  J: { w: 76, d: () => 'M60 10V96A25 34 0 0 1 10 96' },
  K: { w: 96, d: () => 'M16 10V130M82 10L16 80M40 56L86 130' },
  L: { w: 86, d: () => 'M16 10V130H76' },
  M: { w: 116, d: () => 'M14 130V10L58 86L102 10V130' },
  N: { w: 100, d: () => 'M16 130V10L84 130V10' },
  O: { w: 106, d: (t) => oval(53, 43, t) },
  P: { w: 94, d: () => 'M16 130V10H48A33 33 0 0 1 48 76H16' },
  Q: { w: 108, d: (t) => `${oval(53, 43, t)}M64 92L95 127` },
  R: { w: 96, d: () => 'M16 130V10H48A33 33 0 0 1 48 76H16M48 76L84 130' },
  S: {
    w: 94,
    d: () => 'M80 30C74 16 62 10 48 10C28 10 16 22 16 38C16 56 32 62 48 68C68 75 82 82 82 98C82 118 66 130 46 130C30 130 18 123 12 110',
  },
  T: { w: 100, d: () => 'M10 10H90M50 10V130' },
  U: { w: 100, d: (t) => `M16 ${t}V90A34 40 0 0 0 84 90V${t}` },
  V: { w: 100, d: () => 'M10 10L50 130L90 10' },
  W: { w: 136, d: () => 'M10 10L38 130L68 34L98 130L126 10' },
  X: { w: 98, d: () => 'M14 10L84 130M84 10L14 130' },
  Y: { w: 98, d: () => 'M12 10L49 72L86 10M49 72V130' },
  Z: { w: 98, d: () => 'M16 10H82L14 130H84' },
  ß: {
    w: 98,
    d: () => 'M16 130V42C16 20 30 10 47 10C65 10 76 22 76 37C76 53 62 60 50 64C70 65 86 78 86 98C86 118 71 130 54 130C48 130 43 129 39 127',
  },
};

const UMLAUTS: Record<string, string> = { Ä: 'A', Ö: 'O', Ü: 'U' };
const STROKE = 17;

function shape(letter: string): { w: number; svg: (color: string) => string } {
  const base = UMLAUTS[letter];
  const glyph = GLYPHS[base ?? letter];
  if (!glyph) throw new Error(`Kein Druckbuchstabe für "${letter}"`);
  const { w } = glyph;
  return {
    w,
    svg: (color) => {
      const path = `<path d="${glyph.d(base ? 40 : 10)}" fill="none" stroke="${color}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (!base) return path;
      const dot = (x: number): string => `<circle cx="${x}" cy="11" r="10.5" fill="${color}"/>`;
      return path + dot(w / 2 - 21) + dot(w / 2 + 21);
    },
  };
}

/** Ein Buchstabe, mittig in einem Kasten von 140 × 140. */
export function letterArt(letter: string, color: string): Art {
  const { w, svg } = shape(letter);
  return { w: 140, h: 140, body: `<g transform="translate(${70 - w / 2} 0)">${svg(color)}</g>` };
}

/** Der Buchstabe in seiner Blase, wie er im Spiel schwebt. Richtige und falsche sehen gleich aus. */
export function letterBubbleArt(letter: string, colors: { fill: string; ring: string; ink: string }): Art {
  const { w, svg } = shape(letter);
  const scale = 0.46;
  return {
    w: 100,
    h: 100,
    body:
      `<circle cx="50" cy="50" r="46" fill="${colors.fill}" stroke="${colors.ring}" stroke-width="6"/>` +
      `<path d="M20 38A33 33 0 0 1 42 19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>` +
      `<g transform="translate(${50 - (w / 2) * scale} ${50 - 70 * scale}) scale(${scale})">${svg(colors.ink)}</g>`,
  };
}

/** Ein ganzes Wort als eine Grafik. */
export function wordArt(word: string, colors: readonly string[]): Art {
  let x = 0;
  let body = '';
  [...word].forEach((letter, i) => {
    const { w, svg } = shape(letter);
    body += `<g transform="translate(${x} 0)">${svg(colors[i % colors.length] ?? '#fff')}</g>`;
    x += w + 10;
  });
  return { w: Math.max(1, x - 10), h: 142, body };
}
