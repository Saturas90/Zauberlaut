import { expect, test } from 'vitest';
import { wordArt } from '../../src/art/glyphs';

test('Druckbuchstaben gibt es für alle Buchstaben, auch Umlaute', () => {
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜß') expect(wordArt(letter, ['#fff']).body).toContain('<path');
});
