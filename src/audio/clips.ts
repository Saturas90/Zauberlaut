/**
 * Mitgelieferte Ansagen (src/voice/*.mp3, erzeugt mit scripts/voice). Sie laufen
 * über denselben Ausgang wie die Effekte und klingen deshalb auf jedem Gerät gleich.
 */
const URLS = import.meta.glob<string>('../voice/*.mp3', { eager: true, query: '?url', import: 'default' });

/** Adresse der Ansage, oder null, wenn es sie nicht gibt. */
export function clipUrl(name: string): string | null {
  return URLS[`../voice/${name}.mp3`] ?? null;
}
