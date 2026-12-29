import type { Stone } from '../core/catalog';
import type { Clock } from '../ui/clock';
import { clipUrl } from './clips';
import type { AudioEngine } from './engine';
import { type ClipKind, clipName } from './names';
import type { Recording, RecordingStore } from './recordings';

/** Was zuletzt zu hören war oder ohne Ton zu hören gewesen wäre. */
export interface Spoken {
  readonly source: 'recording' | 'clip' | 'silent';
  readonly name: string;
}

/** So lange dauert eine Ansage, wenn sie nicht abgespielt werden kann. Das Spiel läuft dann im selben Takt weiter. */
const SILENT_MS: Readonly<Record<ClipKind, number>> = { laut: 400, reim: 450, wort: 600, satz: 2500 };
/** Länger wartet das Spiel nicht auf eine Tondatei. */
const LOAD_LIMIT_MS = 700;
/** Beim Tipp auf einen Stein drängt nichts: Lieber klingt er etwas später als gar nicht. */
export const STONE_PATIENCE_MS = 2500;
/** Eigene Laute werden im Zauber gekürzt, damit er unter drei Sekunden bleibt. */
const LONGEST_SOUND_S = 0.9;

/** Spielt Ansagen ab, eine nach der anderen. Eigene Aufnahmen haben Vorrang vor den mitgelieferten Lauten. */
export class Voice {
  private readonly recordings = new Map<string, Recording>();
  private readonly buffers = new Map<string, AudioBuffer>();
  /** Was gerade lädt, damit ein früher Tipp darauf wartet, statt von vorn anzufangen. */
  private readonly loading = new Map<string, Promise<AudioBuffer>>();
  private playing: AudioBufferSourceNode | null = null;
  /** Zählt jede neue Ansage und jedes Stoppen: Was zu spät geladen ist, bleibt still. */
  private turn = 0;
  readonly log: Spoken[] = [];

  constructor(
    private readonly engine: AudioEngine,
    private readonly store: RecordingStore,
    private readonly clock: Clock,
  ) {}

  async load(): Promise<void> {
    try {
      for (const recording of await this.store.all()) this.recordings.set(recording.letter, recording);
    } catch {
      // Ohne Datenbank (z. B. im privaten Modus) gibt es eben keine Aufnahmen.
    }
  }

  hasRecording(stone: string): boolean {
    return this.recordings.has(stone);
  }

  async saveRecording(recording: Recording): Promise<void> {
    await this.store.put(recording);
    this.recordings.set(recording.letter, recording);
    this.forget(recordingKey(recording.letter));
  }

  async deleteRecording(stone: string): Promise<void> {
    await this.store.delete(stone);
    this.recordings.delete(stone);
    this.forget(recordingKey(stone));
  }

  /** Lädt Ansagen vor, damit sie später ohne Verzögerung kommen. */
  prepare(items: readonly (readonly [ClipKind, string])[]): void {
    for (const [kind, text] of items) void this.buffer(kind, text).catch(() => null);
  }

  /** Laut eines Steins oder einer Steinfolge („BR“). Nie der Buchstabenname. */
  sound(stones: readonly Stone[] | string, patienceMs = LOAD_LIMIT_MS): Promise<boolean> {
    return this.say('laut', typeof stones === 'string' ? stones : stones.join(''), patienceMs);
  }

  /**
   * Spielt eine Ansage und wartet, bis sie vorbei ist. Ergibt false, wenn
   * inzwischen eine andere begonnen hat oder gestoppt wurde. `patienceMs` ist die längste Wartezeit auf die Datei.
   */
  async say(kind: ClipKind, text: string, patienceMs = LOAD_LIMIT_MS): Promise<boolean> {
    const turn = this.begin();
    const loaded = await Promise.race([this.buffer(kind, text).catch(() => null), this.clock.wait(patienceMs).then(() => null)]);
    if (turn !== this.turn) return false;
    const name = clipName(kind, text);
    const seconds = loaded ? this.start(loaded.buffer, loaded.own) : 0;
    this.note({ source: seconds === 0 ? 'silent' : loaded?.own ? 'recording' : 'clip', name });
    await this.clock.wait(seconds > 0 ? seconds * 1000 : SILENT_MS[kind]);
    return turn === this.turn;
  }

  stop(): void {
    this.begin();
  }

  private begin(): number {
    this.turn += 1;
    try {
      this.playing?.stop();
    } catch {
      // War schon zu Ende.
    }
    this.playing = null;
    return this.turn;
  }

  /** Ergibt die Spieldauer in Sekunden, 0 ohne Ton. */
  private start(buffer: AudioBuffer, own: boolean): number {
    const out = this.engine.output;
    if (!out) return 0;
    try {
      const source = out.context.createBufferSource();
      source.buffer = buffer;
      source.connect(out.master);
      const from = own ? firstSound(buffer) : 0;
      const length = own ? Math.min(LONGEST_SOUND_S, buffer.duration - from) : buffer.duration;
      source.start(0, from, length);
      this.playing = source;
      return length;
    } catch {
      return 0;
    }
  }

  private async buffer(kind: ClipKind, text: string): Promise<{ buffer: AudioBuffer; own: boolean } | null> {
    const recording = kind === 'laut' ? this.recordings.get(text) : undefined;
    if (recording) {
      try {
        // decodeAudioData leert den übergebenen Speicher, deshalb eine Kopie.
        const buffer = await this.decode(recordingKey(text), () => Promise.resolve(recording.data.slice(0)));
        if (buffer) return { buffer, own: true };
      } catch {
        // Unlesbare Aufnahme: Dann spricht die mitgelieferte Stimme.
      }
    }
    const url = clipUrl(clipName(kind, text));
    if (!url) return null;
    const buffer = await this.decode(url, async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      return response.arrayBuffer();
    });
    return buffer && { buffer, own: false };
  }

  private async decode(key: string, load: () => Promise<ArrayBuffer>): Promise<AudioBuffer | null> {
    const known = this.buffers.get(key);
    if (known) return known;
    const out = this.engine.output;
    if (!out) return null;
    const running = this.loading.get(key) ?? load().then((data) => out.context.decodeAudioData(data));
    this.loading.set(key, running);
    try {
      const buffer = await running;
      // Inzwischen kann eine neue Aufnahme die alte abgelöst haben.
      if (this.loading.get(key) === running) this.buffers.set(key, buffer);
      return buffer;
    } finally {
      if (this.loading.get(key) === running) this.loading.delete(key);
    }
  }

  private forget(key: string): void {
    this.buffers.delete(key);
    this.loading.delete(key);
  }

  private note(spoken: Spoken): void {
    this.log.push(spoken);
    if (this.log.length > 200) this.log.shift();
  }
}

const recordingKey = (stone: string): string => `aufnahme ${stone}`;

/** Überspringt die Stille, bevor bei einer Aufnahme gesprochen wird. */
function firstSound(buffer: AudioBuffer): number {
  const samples = buffer.getChannelData(0);
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  const at = samples.findIndex((sample) => Math.abs(sample) > peak * 0.12);
  return Math.max(0, at / buffer.sampleRate - 0.05);
}
