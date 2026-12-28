import type { Art } from './svg';

/** Bausteine für die kleinen Bilder zu Lauten und Wörtern. */
export const pic = (body: string): Art => ({ w: 100, h: 100, body });

export const INK = '#2a2146';

export const curve = (d: string, color = INK, width = 3.5): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const eye = (x: number, y: number, r = 4): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`;

/** Gesicht für MAMA, PAPA, OMA, OPA und PILOT. */
export function face(options: { skin: string; back: string; front: string; extra: string; shirt: string }): Art {
  const { skin, back, front, extra, shirt } = options;
  return pic(
    `<path d="M16 100C16 84 32 78 50 78S84 84 84 100Z" fill="${shirt}"/>${back}<rect x="42" y="68" width="16" height="16" fill="${skin}"/><circle cx="50" cy="48" r="27" fill="${skin}"/>` +
      `<circle cx="23" cy="50" r="5" fill="${skin}"/><circle cx="77" cy="50" r="5" fill="${skin}"/>${front}` +
      `${eye(40, 49, 4)}${eye(60, 49, 4)}<circle cx="33" cy="59" r="4.500" fill="#f08a7a" opacity=".6"/><circle cx="67" cy="59" r="4.500" fill="#f08a7a" opacity=".6"/>${curve('M41 62C45 68 55 68 59 62')}${extra}`,
  );
}
