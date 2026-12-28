import type { Art } from './svg';

/** Bausteine für die kleinen Bilder zu Lauten und Wörtern. */
export const pic = (body: string): Art => ({ w: 100, h: 100, body });

export const INK = '#2a2146';

export const curve = (d: string, color = INK, width = 3.5): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const eye = (x: number, y: number, r = 4): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`;
