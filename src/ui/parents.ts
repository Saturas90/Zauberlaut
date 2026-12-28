import { wordArt } from '../art/glyphs';
import { STONE_PICTURES } from '../art/stones';
import { svgInline } from '../art/svg';
import { type ActiveRecording, recordingFormat, startRecording } from '../audio/recorder';
import type { Voice } from '../audio/voice';
import type { Stone } from '../core/catalog';
import { keepStorage, type Store } from '../store';
import { el, iconButton } from './dom';

const STONES = Object.keys(STONE_PICTURES) as Stone[];

interface ParentsOptions {
  readonly store: Store;
  readonly voice: Voice;
  readonly onClose: () => void;
}

/** Elternbereich: eigene Laute, Freischalten, Zurücksetzen. Der einzige Ort mit Text. */
export class ParentsScreen {
  readonly root: HTMLElement;
  private active: { stone: Stone; recording: ActiveRecording } | null = null;
  private starting = false;
  private readonly status = el('p', { class: 'status', attrs: { role: 'status' } });
  private readonly rows = new Map<Stone, { record: HTMLButtonElement; remove: HTMLButtonElement }>();
  private readonly unlock = el('input', { id: 'unlock-all', attrs: { type: 'checkbox' } });

  constructor(private readonly options: ParentsOptions) {
    this.unlock.addEventListener('change', () => {
      options.store.unlockAll = this.unlock.checked;
    });
    this.root = el('section', { class: 'screen parents', attrs: { 'aria-label': 'Elternbereich' } }, [
      el('header', {}, [el('h1', { text: 'Elternbereich' }), iconButton('close', 'Schließen', 'round', () => this.close())]),
      el('div', { class: 'scroll' }, [
        el('div', { class: 'panel' }, [
          el('h2', { text: 'So geht das Spiel' }),
          el('p', {
            text: 'Ein Wirbelwind hat die Anlaute vertauscht. Ihr Kind tippt auf das falsche Ding und hört das Wort zerlegt: „T ... isch“. Dann wählt es unten einen Laut und tippt wieder auf das Ding. Im dritten Kapitel passen zwei Steine zusammen, zum Beispiel B und R.',
          }),
        ]),
        el('div', { class: 'panel' }, [
          el('label', { class: 'switch' }, [this.unlock, el('span', { text: 'Alle Rätsel freischalten' })]),
          this.resetControl(),
        ]),
        el('div', { class: 'panel' }, [
          el('h2', { text: 'Eigene Laute aufnehmen' }),
          el('p', {
            text: 'Sprechen Sie kurz den Laut, nicht den Namen des Buchstabens: „mmm“, nicht „Em“. Mikrofon antippen, sprechen, noch einmal antippen. Ihre Aufnahme ersetzt den mitgelieferten Laut und bleibt auf diesem Gerät. Zusammengesetzte Anlaute wie „Br“ spricht weiter die mitgelieferte Stimme.',
          }),
          this.status,
          el('div', { class: 'letters' }, STONES.map((stone) => this.row(stone))),
        ]),
        el('div', { class: 'panel' }, [
          el('p', { text: 'Die Stimme im Spiel ist computergeneriert. Fortschritt und Aufnahmen bleiben auf diesem Gerät, nichts wird verschickt. Es gibt keine Werbung und kein Tracking.' }),
        ]),
      ]),
    ]);
  }

  open(): void {
    this.unlock.checked = this.options.store.unlockAll;
    this.status.textContent = recordingFormat() === null ? 'Dieser Browser kann nicht aufnehmen. Die mitgelieferten Laute funktionieren trotzdem.' : '';
    for (const stone of STONES) this.refreshRow(stone);
  }

  /** Beendet eine laufende Aufnahme, zum Beispiel beim App-Wechsel. */
  stopRecording(): void {
    this.active?.recording.stop();
  }

  private close(): void {
    this.stopRecording();
    this.options.voice.stop();
    this.options.onClose();
  }

  private row(stone: Stone): HTMLElement {
    const { voice } = this.options;
    const { word, art } = STONE_PICTURES[stone];
    const record = iconButton('mic', `${stone} aufnehmen`, 'round record', () => void this.toggleRecording(stone));
    const play = iconButton('play', `${stone} anhören`, 'round', () => void voice.sound(stone));
    const remove = iconButton('trash', `Aufnahme für ${stone} löschen`, 'round', () => {
      void voice.deleteRecording(stone).then(
        () => this.refreshRow(stone),
        () => (this.status.textContent = 'Das Löschen hat nicht geklappt.'),
      );
    });
    this.rows.set(stone, { record, remove });
    return el('div', { class: 'letter-row', attrs: { 'data-letter': stone } }, [
      el('span', { class: 'glyph', svg: svgInline(wordArt(stone, ['currentColor'])) }),
      el('span', { class: 'art', svg: svgInline(art) }),
      el('span', { class: 'name', text: `wie ${word}` }),
      record,
      play,
      remove,
    ]);
  }

  private refreshRow(stone: Stone): void {
    const row = this.rows.get(stone);
    if (!row) return;
    const recording = this.active?.stone === stone;
    const recorded = this.options.voice.hasRecording(stone);
    row.record.classList.toggle('recording', recording);
    row.record.classList.toggle('has', recorded);
    row.record.setAttribute('aria-pressed', String(recording));
    row.remove.disabled = !recorded;
  }

  private async toggleRecording(stone: Stone): Promise<void> {
    if (this.starting) return;
    const running = this.active;
    if (running) {
      running.recording.stop();
      if (running.stone === stone) return;
      await running.recording.result.catch(() => undefined);
    }
    this.options.voice.stop();
    this.starting = true;
    try {
      const recording = await startRecording();
      this.active = { stone, recording };
      this.status.textContent = `Aufnahme für ${stone} läuft …`;
      this.refreshRow(stone);
      this.starting = false;
      const { mimeType, data } = await recording.result;
      await this.options.voice.saveRecording({ letter: stone, mimeType, data });
      keepStorage();
      this.status.textContent = `Aufnahme für ${stone} gespeichert.`;
      void this.options.voice.sound(stone);
    } catch (error) {
      this.status.textContent = explain(error);
    } finally {
      this.starting = false;
      if (this.active?.stone === stone) this.active = null;
      this.refreshRow(stone);
    }
  }

  private resetControl(): HTMLElement {
    const button = el('button', { class: 'text-btn', text: 'Fortschritt zurücksetzen', attrs: { type: 'button' } });
    let armed = 0;
    button.addEventListener('click', () => {
      if (!armed) {
        button.textContent = 'Wirklich zurücksetzen? Noch einmal tippen';
        armed = window.setTimeout(() => {
          armed = 0;
          button.textContent = 'Fortschritt zurücksetzen';
        }, 4000);
        return;
      }
      window.clearTimeout(armed);
      armed = 0;
      this.options.store.resetProgress();
      button.textContent = 'Fortschritt ist zurückgesetzt';
    });
    return button;
  }
}

function explain(error: unknown): string {
  // Safaris OverconstrainedError ist nicht überall ein Error, hat aber immer einen Namen.
  const name = typeof error === 'object' && error !== null && 'name' in error ? String(error.name) : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Das Mikrofon ist nicht erlaubt. Bitte in den Einstellungen des Browsers für diese Seite freigeben.';
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'Es wurde kein Mikrofon gefunden.';
  return `Die Aufnahme hat nicht geklappt. ${error instanceof Error ? error.message : ''}`.trim();
}
