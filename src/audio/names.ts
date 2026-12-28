export type ClipKind = 'laut' | 'reim' | 'wort' | 'satz';

const TRANSCRIBED: Readonly<Record<string, string>> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

/** Dateiname einer Ansage: das Wort „Hügel“ wird wort-huegel. */
export function clipName(kind: ClipKind, text: string): string {
  const name = text
    .toLowerCase()
    .replace(/[äöüß]/g, (char) => TRANSCRIBED[char] ?? char)
    .replace(/[^a-z]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${kind}-${name}`;
}
