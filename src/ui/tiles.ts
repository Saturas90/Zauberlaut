import { wordArt } from '../art/glyphs';
import { STONE_PICTURES } from '../art/stones';
import { svgInline } from '../art/svg';
import type { Stone } from '../core/catalog';
import { el } from './dom';

const LETTER = '#3b2a7a';
export const ONSET_COLOR = '#e8304f';

export const stoneFace = (stone: Stone): string =>
  `<span class="stone-pic">${svgInline(STONE_PICTURES[stone].art)}</span><span class="stone-letter">${svgInline(wordArt(stone, [LETTER]))}</span>`;

/** Der Anlaut allein, wie er durch die Luft fliegt. */
export const onsetTile = (onset: string): HTMLElement => el('div', { class: 'onset-tile', svg: svgInline(wordArt(onset, [ONSET_COLOR])), attrs: { 'aria-hidden': 'true' } });

/** Das ganze Wort in Großbuchstaben, der Anlaut in Farbe. */
export function wordFace(onset: string, rime: string): string {
  const word = onset + rime.toUpperCase();
  const colors = [...word].map((_, i) => (i < onset.length ? ONSET_COLOR : LETTER));
  return svgInline(wordArt(word, colors));
}
