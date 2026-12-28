import { ZAUSEL } from '../art/figures';
import { ICONS } from '../art/icons';
import { svgInline } from '../art/svg';
import { thingArt } from '../art/things';
import type { Sfx } from '../audio/sfx';
import type { Voice } from '../audio/voice';
import { puzzleById } from '../core/catalog';
import { nextUnsolved } from '../core/progress';
import type { Spot } from '../core/land';
import type { LandView } from '../land/view';
import type { Clock } from './clock';
import { el } from './dom';

export interface LandOptions {
  readonly voice: Voice;
  readonly sfx: Sfx;
  readonly clock: Clock;
  readonly solved: () => readonly string[];
  readonly onEnter: (id: string) => void;
  /** Dieses Gerät kann kein 3D. */
  readonly onUnavailable: () => void;
}

/** Woher Zausel in die Welt zurückkommt. */
export interface Return {
  readonly id: string;
  /** Eben erst gelöst: Die Stelle verwandelt sich vor seinen Augen. */
  readonly fresh: boolean;
}

const KEYS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0],
};
/** Kinder drücken lange. Was kürzer ist und nicht verrutscht, gilt als Tipp. */
const TAP_MS = 450;
const TAP_PX = 16;
/** So lange wartet die Stimme, bis sie das Laufen noch einmal erklärt. */
const REMIND_MS = 14_000;
/** Die Geschichte darf beim Aufbau der Welt auf sich warten lassen, aber nicht ausfallen. */
const STORY_PATIENCE_MS = 6000;
/** Kurz vor dem Ende des Sprungs geht das Rätsel auf. */
const JUMP_WAIT_MS = 700;

/** Die begehbare Welt: verbindet Finger, Tasten und Stimme mit der 3D-Ansicht. */
export class LandScreen {
  readonly root: HTMLElement;
  view: LandView | null = null;
  /** Rätsel, vor dem Zausel steht. */
  reached: string | null = null;
  private loading: Promise<void> | null = null;
  private failed = false;
  private opened = false;
  private entering = false;
  private told = false;
  private invited = false;
  private readonly canvas = el('canvas', { attrs: { 'aria-label': 'Zauberwelt zum Herumlaufen' } });
  /** Zausel hüpft auf der Stelle, solange die Welt lädt. */
  private readonly waiting = el('div', { class: 'waiting', svg: svgInline(ZAUSEL), attrs: { 'aria-hidden': 'true' } });
  private readonly jumpButton: HTMLButtonElement;
  private readonly pressed = new Set<string>();

  constructor(private readonly options: LandOptions) {
    this.jumpButton = el('button', { class: 'btn accent jump', attrs: { type: 'button', 'aria-label': 'Hineinspringen' } });
    this.jumpButton.hidden = true;
    this.jumpButton.addEventListener('click', () => {
      if (this.reached) void this.enter(this.reached);
    });
    this.root = el('section', { class: 'screen land loading', attrs: { 'aria-label': 'Zauberwelt' } }, [this.canvas, this.waiting, this.jumpButton]);
    this.listen();
  }

  /** Ohne 3D bleibt die Übersicht als Weg zu allen Rätseln. */
  get available(): boolean {
    return !this.failed;
  }

  /** Lädt die 3D-Welt. Sie ist der größte Teil des Spiels und kommt deshalb erst nach der Startseite. */
  load(): Promise<void> {
    // Nur einmal: Sonst wäre die Welt nach dem ersten Laden schon sichtbar, aber bis zum zweiten nicht gestartet.
    this.loading ??= this.build();
    return this.loading;
  }

  private async build(): Promise<void> {
    try {
      const { LandView } = await import('../land/view');
      this.view = new LandView(this.canvas, {
        onReach: (id) => this.reach(id),
        onEnter: (id) => void this.enter(id),
        onStep: () => this.options.sfx.step(),
      });
      this.root.classList.remove('loading');
      this.waiting.hidden = true;
    } catch {
      this.failed = true;
    }
  }

  async open(from: Return | null): Promise<void> {
    this.opened = true;
    this.entering = false;
    this.reach(null);
    if (!this.view && !this.failed) await this.load();
    if (!this.isOpen()) return;
    const { view } = this;
    if (!view) {
      this.options.onUnavailable();
      return;
    }
    const solved = this.options.solved();
    view.update(solved, nextUnsolved(solved)?.id ?? null);
    if (from) {
      view.jumpOut(from.id, from.fresh);
      this.options.sfx.swish();
      if (from.fresh) void this.options.clock.wait(650).then(() => {
        if (this.isOpen()) this.options.sfx.magic();
      });
    }
    view.setPaused(this.options.clock.paused);
    view.start();
    if (solved.length === 0) void this.explain();
  }

  close(): void {
    this.opened = false;
    this.pressed.clear();
    this.view?.halt();
  }

  setPaused(paused: boolean): void {
    this.pressed.clear();
    this.view?.setPaused(paused);
  }

  /** Als Funktion, weil sich die Antwort während jedes Wartens ändern kann. */
  private isOpen(): boolean {
    return this.opened;
  }

  /** Beim ersten Mal die Geschichte und wie man läuft. Rührt sich nichts, noch ein einziges Mal. */
  private async explain(): Promise<void> {
    const { voice, clock } = this.options;
    if (this.told) return;
    this.told = true;
    voice.prepare([['satz', 'laufen'], ['satz', 'sprung']]);
    const start = this.view?.spot;
    const still = (): boolean => this.isOpen() && this.view?.spot === start;
    if (await voice.say('satz', 'anfang', STORY_PATIENCE_MS) && still()) await voice.say('satz', 'laufen');
    await clock.wait(REMIND_MS);
    if (still()) await voice.say('satz', 'laufen');
  }

  private reach(id: string | null): void {
    this.reached = id;
    this.jumpButton.hidden = id === null;
    if (id === null) return;
    const { from, to } = puzzleById(id);
    const solved = this.options.solved();
    const done = solved.includes(id);
    this.jumpButton.classList.toggle('accent', !done);
    this.jumpButton.innerHTML = `${svgInline(thingArt(done ? to.word : from.word))}<span class="badge">${svgInline(ICONS.jump)}</span>`;
    if (solved.length === 0 && !this.invited) {
      this.invited = true;
      void this.options.voice.say('satz', 'sprung');
    }
  }

  private async enter(id: string): Promise<void> {
    if (this.entering || !this.view) return;
    this.entering = true;
    this.pressed.clear();
    this.jumpButton.hidden = true;
    this.options.voice.stop();
    this.options.sfx.hop();
    this.view.jumpIn(id);
    await this.options.clock.wait(JUMP_WAIT_MS);
    if (this.isOpen()) this.options.onEnter(id);
  }

  private listen(): void {
    let finger: { id: number; x: number; y: number; since: number; moved: boolean; from: Spot | undefined } | null = null;
    this.canvas.addEventListener('pointerdown', (event) => {
      if (finger || this.entering || event.button !== 0) return;
      finger = { id: event.pointerId, x: event.clientX, y: event.clientY, since: event.timeStamp, moved: false, from: this.view?.spot };
      try {
        this.canvas.setPointerCapture(event.pointerId);
      } catch {
        // Der Zeiger ist schon wieder weg.
      }
      this.view?.follow(event);
    });
    this.canvas.addEventListener('pointermove', (event) => {
      if (finger?.id !== event.pointerId || this.entering) return;
      finger.moved ||= Math.hypot(event.clientX - finger.x, event.clientY - finger.y) > TAP_PX;
      this.view?.follow(event);
    });
    const lift = (event: PointerEvent): void => {
      if (finger?.id !== event.pointerId) return;
      // Ist Zausel noch gar nicht losgelaufen, war es auf einem langsamen Gerät auch nur ein Tipp.
      const short = event.timeStamp - finger.since < TAP_MS || this.view?.spot === finger.from;
      const tapped = event.type === 'pointerup' && !finger.moved && short;
      finger = null;
      if (this.entering) return;
      if (tapped) this.view?.tap(event);
      else this.view?.release();
    };
    this.canvas.addEventListener('pointerup', lift);
    this.canvas.addEventListener('pointercancel', lift);

    const steer = (): void => {
      let x = 0;
      let z = 0;
      for (const code of this.pressed) {
        x += KEYS[code]?.[0] ?? 0;
        z += KEYS[code]?.[1] ?? 0;
      }
      this.view?.steer({ x, z });
    };
    window.addEventListener('keydown', (event) => {
      if (!this.opened || this.entering || event.ctrlKey || event.altKey || event.metaKey) return;
      if (KEYS[event.code]) {
        event.preventDefault();
        this.pressed.add(event.code);
        steer();
      } else if ((event.key === 'Enter' || event.key === ' ') && !(event.target instanceof HTMLButtonElement) && this.reached) {
        event.preventDefault();
        void this.enter(this.reached);
      }
    });
    window.addEventListener('keyup', (event) => {
      if (this.pressed.delete(event.code)) steer();
    });
    window.addEventListener('blur', () => {
      this.pressed.clear();
      steer();
    });
    new ResizeObserver(() => this.view?.resize()).observe(this.canvas);
  }
}
