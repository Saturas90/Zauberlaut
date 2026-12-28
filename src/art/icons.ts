import type { Art } from './svg';

/** Bildzeichen für Knöpfe. `currentColor` folgt der Schriftfarbe des Knopfs. */
function icon(body: string): Art {
  return { w: 64, h: 64, body };
}

const line = (d: string, width = 7): string =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Drei Stufen einer Treppe, die ersten `filled` ausgefüllt. So ist die Schwierigkeit ohne Lesen zu sehen. */
const steps = (filled: number): Art =>
  icon(
    [0, 1, 2]
      .map((i) => `<rect x="${5 + i * 19}" y="${40 - i * 15}" width="16" height="${18 + i * 15}" rx="4" fill="currentColor"${i < filled ? '' : ' opacity=".28"'}/>`)
      .join(''),
  );

export const ICONS = {
  einfach: steps(1),
  mittel: steps(2),
  schwer: steps(3),
  child: icon('<circle cx="32" cy="20" r="13" fill="currentColor"/><path d="M10 58C10 44 19 37 32 37S54 44 54 58Z" fill="currentColor"/>'),
  play: icon('<path d="M20 13C20 9 24 7 27 9L52 28C55 30 55 34 52 36L27 55C24 57 20 55 20 51Z" fill="currentColor"/>'),
  pause: icon('<rect x="16" y="12" width="12" height="40" rx="5" fill="currentColor"/><rect x="36" y="12" width="12" height="40" rx="5" fill="currentColor"/>'),
  next: icon(line('M12 32H50M34 14L52 32L34 50', 9)),
  again: icon(`${line('M50 34A19 19 0 1 1 43 17', 8)}<path d="M34 8L52 12L43 28Z" fill="currentColor"/>`),
  map: icon(
    '<circle cx="16" cy="18" r="9" fill="currentColor"/><circle cx="46" cy="16" r="7" fill="currentColor"/>' +
      '<circle cx="20" cy="46" r="7" fill="currentColor"/><circle cx="47" cy="44" r="10" fill="currentColor"/>',
  ),
  home: icon('<path d="M32 8L58 32H50V52A4 4 0 0 1 46 56H38V40H26V56H18A4 4 0 0 1 14 52V32H6Z" fill="currentColor"/>'),
  sound: icon(`<path d="M8 25H18L32 13V51L18 39H8Z" fill="currentColor"/>${line('M41 23A13 13 0 0 1 41 41M49 15A24 24 0 0 1 49 49', 5)}`),
  mute: icon(`<path d="M8 25H18L32 13V51L18 39H8Z" fill="currentColor"/>${line('M42 24L56 40M56 24L42 40', 6)}`),
  lock: icon(
    `<rect x="13" y="28" width="38" height="28" rx="7" fill="currentColor"/>${line('M21 28V20A11 11 0 0 1 43 20V28', 6)}`,
  ),
  check: icon(line('M12 34L27 49L53 17', 10)),
  close: icon(line('M16 16L48 48M48 16L16 48', 9)),
  mic: icon(`<rect x="23" y="6" width="18" height="32" rx="9" fill="currentColor"/>${line('M14 30A18 18 0 0 0 50 30M32 48V58', 5)}`),
  stop: icon('<rect x="14" y="14" width="36" height="36" rx="7" fill="currentColor"/>'),
  trash: icon(`${line('M12 17H52M25 17V10H39V17', 5)}<path d="M16 23H48L45 54A4 4 0 0 1 41 58H23A4 4 0 0 1 19 54Z" fill="currentColor"/>`),
  star: icon('<path d="M32 5L40 23L59 25L45 38L49 57L32 47L15 57L19 38L5 25L24 23Z" fill="currentColor"/>'),
  moon: icon('<path d="M42 8A25 25 0 1 0 56 42A21 21 0 0 1 42 8Z" fill="currentColor"/>'),
  parents: icon(
    '<circle cx="22" cy="17" r="9" fill="currentColor"/><path d="M6 56V44A15 15 0 0 1 36 40V56Z" fill="currentColor"/>' +
      '<circle cx="47" cy="29" r="7" fill="currentColor"/><path d="M40 56V46A10 10 0 0 1 58 46V56Z" fill="currentColor"/>',
  ),
  hand: {
    w: 72,
    h: 84,
    body:
      '<path d="M22 12C22 4 34 4 34 12V38C36 34 45 35 45 41C48 37 56 39 56 45C59 42 66 44 66 50V62C66 74 57 81 45 81H40C31 81 26 77 21 69L8 48C4 41 13 35 18 41L22 47Z" fill="#fff" stroke="#1d1650" stroke-width="4.500" stroke-linejoin="round"/>' +
      '<path d="M45 42V52M56 46V54" stroke="#1d1650" stroke-width="3.500" stroke-linecap="round"/>',
  },
} as const satisfies Record<string, Art>;

export type IconName = keyof typeof ICONS;
