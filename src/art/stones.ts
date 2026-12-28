import type { Stone } from '../core/catalog';
import { PICTURES as p } from './pictures';
import type { Art } from './svg';
import { SCHAF } from './things';

/**
 * Anlautbilder der Lautsteine. Das Wort beginnt mit genau diesem Laut und kommt
 * in keinem Rätsel vor, in dem der Stein liegt (geprüft in tests/unit/assets.test.ts).
 */
export const STONE_PICTURES: Readonly<Record<Stone, { readonly word: string; readonly art: Art }>> = {
  B: { word: 'Ball', art: p.ball },
  F: { word: 'Fahne', art: p.fahne },
  G: { word: 'Gabel', art: p.gabel },
  H: { word: 'Haus', art: p.haus },
  K: { word: 'Katze', art: p.katze },
  L: { word: 'Lampe', art: p.lampe },
  M: { word: 'Mond', art: p.mond },
  N: { word: 'Nest', art: p.nest },
  R: { word: 'Rakete', art: p.rakete },
  S: { word: 'Sofa', art: p.sofa },
  SCH: { word: 'Schaf', art: SCHAF },
  T: { word: 'Tasse', art: p.tasse },
  W: { word: 'Wolke', art: p.wolke },
  Z: { word: 'Zahn', art: p.zahn },
};
