/**
 * Mitgelieferte Ansagen (src/voice/*.mp3, erzeugt mit scripts/voice). Sie laufen
 * über denselben Ausgang wie die Effekte und klingen deshalb auf jedem Gerät
 * gleich, auch wenn dessen Sprachausgabe fehlt oder stumm bleibt.
 */
const URLS = import.meta.glob<string>('../../voice/*.mp3', { eager: true, query: '?url', import: 'default' });

const TRANSCRIBED: Readonly<Record<string, string>> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

/** Dateiname eines Texts: "Güterzug" wird gueterzug. */
export function clipName(text: string): string {
  return text
    .toLowerCase()
    .replace(/[äöüß]/g, (char) => TRANSCRIBED[char] ?? char)
    .replace(/[^a-z]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Adresse der Ansage, oder null, wenn es für diesen Text keine gibt. */
export function clipUrl(text: string): string | null {
  return URLS[`../../voice/${clipName(text)}.mp3`] ?? null;
}
