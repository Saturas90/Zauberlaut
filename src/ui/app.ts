import { WIRBELWIND, ZAUSEL, ZAUSEL_HAPPY, ZAUSEL_SLEEPY } from '../art/figures';
import { wordArt } from '../art/glyphs';
import { ICONS } from '../art/icons';
import { type Art, svgInline } from '../art/svg';
import { thingArt } from '../art/things';
import { AudioEngine } from '../audio/engine';
import { RecordingStore } from '../audio/recordings';
import { Sfx } from '../audio/sfx';
import { Voice } from '../audio/voice';
import { CHAPTERS, type Puzzle, PUZZLES, puzzlesOf } from '../core/catalog';
import { endsChapter, isOpen, nextUnsolved, puzzleAfter } from '../core/progress';
import type { Store } from '../store';
import { BookScreen } from './book';
import { Clock } from './clock';
import { el, holdButton, iconButton } from './dom';
import { animate } from './motion';
import { ParentsScreen } from './parents';
import { PuzzleScreen } from './puzzle';

const PARENTS_HOLD_MS = 3000;
type ScreenName = 'start' | 'map' | 'puzzle' | 'book' | 'parents' | 'rest';

/** Verbindet die Bildschirme miteinander. */
export class App {
  readonly clock = new Clock();
  readonly engine = new AudioEngine();
  private readonly sfx = new Sfx(this.engine);
  readonly voice = new Voice(this.engine, new RecordingStore(), this.clock);
  private readonly start: HTMLElement;
  private readonly map: HTMLElement;
  private readonly rest: HTMLElement;
  private readonly book: BookScreen;
  private readonly parents: ParentsScreen;
  private readonly hud: HTMLElement;
  private readonly mapButton: HTMLButtonElement;
  private readonly bookButton: HTMLButtonElement;
  private readonly muteButton: HTMLButtonElement;
  puzzle: PuzzleScreen | null = null;
  private current: ScreenName = 'start';
  private beforeBook: ScreenName = 'start';
  private sleeping: Animation[] = [];

  constructor(
    private readonly store: Store,
    private readonly root: HTMLElement,
  ) {
    this.mapButton = iconButton('map', 'Alle Rätsel', 'round hud-map', () => {
      this.sfx.tap();
      this.show(this.current === 'map' ? 'start' : 'map');
    });
    this.bookButton = iconButton('book', 'Zauberbuch', 'round hud-book', () => {
      this.sfx.tap();
      this.show('book');
    });
    this.muteButton = iconButton('sound', 'Ton aus', 'round hud-mute', () => {
      store.muted = !store.muted;
      this.applyMute();
      this.sfx.tap();
    });
    this.hud = el('nav', { class: 'hud' }, [this.mapButton, el('span', { class: 'gap' }), this.muteButton, this.bookButton]);
    this.start = this.buildStart();
    this.map = el('section', { class: 'screen map', attrs: { 'aria-label': 'Rätsel wählen' } });
    this.rest = el('section', { class: 'screen rest', attrs: { 'aria-label': 'Pause machen?' } });
    this.book = new BookScreen({ voice: this.voice, sfx: this.sfx, solved: () => store.solved, onClose: () => this.show(this.beforeBook) });
    this.parents = new ParentsScreen({ store, voice: this.voice, onClose: () => this.show('start') });
    root.append(this.start, this.map, this.rest, this.book.root, this.parents.root, this.hud);

    this.applyMute();
    void this.voice.load();
    this.listen();
    this.show('start');
  }

  show(name: ScreenName): void {
    this.voice.stop();
    if (name === 'book' && this.current !== 'book') this.beforeBook = this.current === 'puzzle' ? 'map' : this.current;
    if (name !== 'puzzle') this.closePuzzle();
    this.current = name;
    if (name === 'map') this.fillMap();
    if (name === 'book') this.book.open();
    if (name === 'parents') this.parents.open();
    this.start.hidden = name !== 'start';
    this.map.hidden = name !== 'map';
    this.rest.hidden = name !== 'rest';
    this.book.root.hidden = name !== 'book';
    this.parents.root.hidden = name !== 'parents';
    this.hud.hidden = name === 'start' || name === 'book' || name === 'parents' || name === 'rest';
    const icon = name === 'map' ? 'home' : 'map';
    this.mapButton.innerHTML = svgInline(ICONS[icon]);
    this.mapButton.setAttribute('aria-label', name === 'map' ? 'Startseite' : 'Alle Rätsel');
    this.root.dataset.screen = name;
  }

  /** Mit `walk` läuft Zausel von der eben gelösten Stelle hierher, sonst kommt er vom Bildrand. */
  openPuzzle(puzzle: Puzzle, walk = false): void {
    const from = walk ? (this.puzzle?.leave() ?? null) : null;
    this.closePuzzle();
    this.show('puzzle');
    const screen = new PuzzleScreen({
      puzzle,
      first: this.store.solved.length === 0,
      voice: this.voice,
      sfx: this.sfx,
      clock: this.clock,
      bookButton: this.bookButton,
      onSolved: () => this.store.markSolved(puzzle.id),
      onNext: () => this.afterPuzzle(puzzle),
    });
    this.puzzle = screen;
    this.root.insertBefore(screen.root, this.hud);
    void screen.start(from);
  }

  private closePuzzle(): void {
    this.puzzle?.destroy();
    this.puzzle = null;
  }

  private afterPuzzle(puzzle: Puzzle): void {
    this.sfx.tap();
    if (endsChapter(puzzle)) { this.showRest(puzzle); return; }
    const next = puzzleAfter(puzzle);
    if (next && isOpen(next, this.store.solved, this.store.unlockAll)) this.openPuzzle(next, true);
    else this.show('map');
  }

  /** Nach jedem Kapitel schlägt Zausel eine Pause vor. Ist alles gelöst, freut er sich vorher. */
  private showRest(puzzle: Puzzle): void {
    const allDone = nextUnsolved(this.store.solved) === null;
    const next = puzzleAfter(puzzle);
    this.show('rest');
    this.rest.classList.toggle('all-done', allDone);
    const sleep = el('button', { class: 'btn big', svg: svgInline(ICONS.moon), attrs: { type: 'button', 'aria-label': 'Pause machen' } });
    sleep.addEventListener('click', () => this.show('start'));
    const more = el('button', { class: 'btn big accent', svg: svgInline(ICONS.play), attrs: { type: 'button', 'aria-label': 'Weiterspielen' } });
    more.addEventListener('click', () => {
      if (next && !this.store.solved.includes(next.id)) this.openPuzzle(next);
      else this.show('map');
    });
    const figure = el('div', { class: 'figure', svg: svgInline(allDone ? ZAUSEL_HAPPY : ZAUSEL_SLEEPY) });
    this.rest.replaceChildren(figure, el('div', { class: 'row' }, [sleep, more]));
    void (async () => {
      if (allDone) {
        this.sfx.fanfare();
        if (!(await this.voice.say('satz', 'ende'))) return;
        await this.clock.wait(500);
        if (this.current !== 'rest') return;
        figure.innerHTML = svgInline(ZAUSEL_SLEEPY);
      }
      await this.voice.say('satz', 'pause');
    })();
  }

  private buildStart(): HTMLElement {
    const swap = (from: string, to: string): Art => ({
      w: 210,
      h: 100,
      body: `${thingArt(from).body}<g transform="translate(110 0)">${thingArt(to).body}</g>`,
    });
    const play = el('button', { class: 'btn big accent play-btn', svg: svgInline(ICONS.play), attrs: { type: 'button', 'aria-label': 'Spielen' } });
    play.addEventListener('click', () => {
      this.sfx.tap();
      const next = nextUnsolved(this.store.solved);
      if (next) this.openPuzzle(next);
      else this.show('map');
    });
    const book = iconButton('book', 'Zauberbuch', 'mid', () => {
      this.sfx.tap();
      this.show('book');
    });
    const gate = el('button', { class: 'btn round gate', svg: `${svgInline(ICONS.parents)}<span class="ring"></span>`, attrs: { type: 'button', 'aria-label': 'Elternbereich: drei Sekunden halten' } });
    holdButton(gate, PARENTS_HOLD_MS, () => this.show('parents'));
    return el('section', { class: 'screen start', attrs: { 'aria-label': 'Start' } }, [
      gate,
      el('h1', { attrs: { 'aria-label': 'Zauberlaut' }, svg: svgInline(wordArt('ZAUBERLAUT', ['#ffd23d', '#fff', '#8fe3da', '#fff', '#ff9fb8', '#fff'])) }),
      el('div', { class: 'show' }, [
        el('div', { class: 'figure', svg: svgInline(ZAUSEL) }),
        el('div', { class: 'whirl' }, [
          el('div', { class: 'wind', svg: svgInline(WIRBELWIND) }),
          el('div', { class: 'orbit orbit-a', svg: svgInline(swap('Tisch', 'Tonne')) }),
        ]),
      ]),
      el('div', { class: 'row' }, [play, book]),
    ]);
  }

  /** Übersicht der drei Gegenden. Zausel steht dort, wo es weitergeht. Ungelöste Rätsel zeigen nur das falsche Ding. */
  private fillMap(): void {
    const { solved, unlockAll } = this.store;
    const next = PUZZLES.find((p) => !solved.includes(p.id) && isOpen(p, solved, unlockAll));
    this.map.replaceChildren(
      ...CHAPTERS.map((chapter) =>
        el(
          'div',
          { class: `chapter chapter-${chapter}`, attrs: { 'data-chapter': String(chapter) } },
          puzzlesOf(chapter).map((puzzle) => {
            const done = solved.includes(puzzle.id);
            const open = isOpen(puzzle, solved, unlockAll);
            const shown = done ? puzzle.to.word : puzzle.from.word;
            const badge = done ? ICONS.star : open ? null : ICONS.lock;
            const node = el('button', {
              class: `node${done ? ' done' : ''}${open ? '' : ' locked'}${puzzle === next ? ' next' : ''}`,
              svg: `${svgInline(thingArt(shown))}${badge ? `<span class="badge">${svgInline(badge)}</span>` : ''}${puzzle === next ? `<span class="here">${svgInline(ZAUSEL)}</span>` : ''}`,
              attrs: { type: 'button', 'aria-label': open ? shown : `${shown}, noch zu`, 'data-open': puzzle.id },
            });
            node.addEventListener('click', () => {
              if (open) {
                this.sfx.tap();
                this.openPuzzle(puzzle);
              } else {
                this.sfx.nope();
                const picture = node.querySelector('svg');
                if (picture) animate(picture, [{ translate: '0' }, { translate: '-6px' }, { translate: '6px' }, { translate: '-4px' }, { translate: '0' }], 300);
              }
            });
            return node;
          }),
        ),
      ),
    );
  }

  private applyMute(): void {
    const { muted } = this.store;
    this.engine.setMuted(muted);
    this.muteButton.innerHTML = svgInline(ICONS[muted ? 'mute' : 'sound']);
    this.muteButton.setAttribute('aria-label', muted ? 'Ton an' : 'Ton aus');
  }

  private listen(): void {
    // Ton gibt es auf dem iPad erst nach einer Berührung. Nach dem App-Wechsel weckt sie ihn wieder.
    for (const type of ['pointerdown', 'pointerup', 'keydown'] as const) document.addEventListener(type, () => this.engine.unlock(), { capture: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.sleep();
      else this.wake();
    });
    window.addEventListener('pagehide', () => this.sleep());
    window.addEventListener('pageshow', () => this.wake());
    // Kein Zoom durch zwei Finger oder doppeltes Tippen, kein Menü durch langes Drücken.
    for (const type of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(type, (event) => event.preventDefault());
    document.addEventListener(
      'touchmove',
      (event) => {
        if (event.touches.length > 1) event.preventDefault();
      },
      { passive: false },
    );
  }

  /** App-Wechsel: Uhr, Animationen und Ton halten gemeinsam an. */
  private sleep(): void {
    if (this.clock.paused) return;
    this.clock.pause();
    this.sleeping = document.getAnimations().filter((a) => a.playState === 'running');
    for (const animation of this.sleeping) animation.pause();
    this.parents.stopRecording();
    this.engine.suspend();
  }

  private wake(): void {
    if (document.hidden || !this.clock.paused) return;
    this.engine.resume();
    for (const animation of this.sleeping) if (animation.playState === 'paused') animation.play();
    this.sleeping = [];
    this.clock.resume();
  }
}
