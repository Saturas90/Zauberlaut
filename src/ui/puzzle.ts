import { ZAUSEL, ZAUSEL_HAPPY } from '../art/figures';
import { ICONS } from '../art/icons';
import { svgInline } from '../art/svg';
import { thingArt } from '../art/things';
import type { Sfx } from '../audio/sfx';
import { STONE_PATIENCE_MS, type Voice } from '../audio/voice';
import type { ClipKind } from '../audio/names';
import { type Puzzle, type Result, solutionOf, type Stone } from '../core/catalog';
import { type Reaction, Round } from '../core/round';
import type { Clock } from './clock';
import { el } from './dom';
import { animate, centerOf, fly } from './motion';
import { Stage } from './stage';
import { onsetTile, stoneFace, wordFace } from './tiles';
import { Spot } from './spot';

export interface PuzzleOptions {
  readonly puzzle: Puzzle;
  /** Beim allerersten Rätsel sagt die Stimme dazu, was zu tun ist. */
  readonly first: boolean;
  readonly voice: Voice;
  readonly sfx: Sfx;
  readonly clock: Clock;
  /** Hierhin fliegt das gelöste Bildpaar. */
  readonly bookButton: HTMLElement;
  readonly onSolved: () => void;
  readonly onNext: () => void;
}

const DRAG_START_PX = 10;

/** Ein Rätsel an seiner Stelle in der Welt: zeigt und sagt, was der Kern (Round) beschließt. */
export class PuzzleScreen {
  readonly root: HTMLElement;
  readonly round: Round;
  private readonly stage: Stage;
  private readonly spot: Spot;
  private readonly tray: HTMLElement;
  private readonly bubble: HTMLElement;
  private readonly guide: HTMLButtonElement;
  private readonly stones = new Map<Stone, HTMLButtonElement>();
  private readonly slots: HTMLButtonElement[] = [];
  private destroyed = false;
  private arriving = true;
  private ticker = 0;
  /** Dauer des letzten Zaubers bis zum Ende des Worts, für den Test. */
  lastCastMs = 0;

  constructor(private readonly options: PuzzleOptions) {
    const { puzzle, voice } = options;
    this.round = new Round(puzzle);
    this.stage = new Stage(puzzle);
    this.stage.thing.addEventListener('click', () => {
      if (!this.arriving) this.run(this.round.tapThing());
    });

    this.bubble = el('div', { class: 'bubble', svg: svgInline(thingArt(puzzle.to.word)), attrs: { 'aria-hidden': 'true' } });
    this.bubble.hidden = true;

    this.guide = el('button', {
      class: 'guide',
      svg: `${svgInline(ZAUSEL)}<span class="badge">${svgInline(ICONS.sound)}</span>`,
      attrs: { type: 'button', 'aria-label': 'Noch einmal hören' },
    });
    this.guide.addEventListener('click', () => {
      if (this.arriving) return;
      if (this.round.phase === 'ready') void this.sayIntro();
      else if (this.round.phase === 'solved') void voice.say('wort', puzzle.to.word);
    });

    if (puzzle.slots > 1) {
      for (let i = 0; i < puzzle.slots; i++) {
        const slot = el('button', { class: 'slot', attrs: { type: 'button', 'aria-label': `Steinplatz ${i + 1}` } });
        slot.addEventListener('click', () => {
          if (this.round.slots[i]) options.sfx.tap();
          this.run(this.round.tapSlot(i));
        });
        this.slots.push(slot);
      }
    }
    for (const stone of puzzle.stones) this.stones.set(stone, this.stoneButton(stone));
    this.tray = el('div', { class: 'tray' }, [
      el('div', { class: 'play' }, [
        ...(this.slots.length ? [el('div', { class: 'slots' }, this.slots)] : []),
        el('div', { class: 'stones' }, [...this.stones.values()]),
      ]),
    ]);
    this.spot = new Spot(puzzle.chapter, this.stage.root, this.guide);
    this.spot.root.append(this.bubble);
    this.root = el('section', { class: `screen puzzle chapter-${puzzle.chapter}${puzzle.slots > 1 ? ' two' : ''}`, attrs: { 'aria-label': 'Rätsel', 'data-puzzle': puzzle.id, 'data-arriving': '' } }, [
      this.spot.root,
      this.tray,
    ]);
    this.refresh();
  }

  /** Lässt Zausel hereinspringen und beginnt dann. */
  async start(): Promise<void> {
    const { puzzle, voice, clock } = this.options;
    const items: [ClipKind, string][] = [
      ['satz', puzzle.id],
      ['wort', puzzle.from.word],
      ['laut', puzzle.onset],
      ['reim', puzzle.rime.word],
      ...puzzle.stones.map((s): [ClipKind, string] => ['laut', s]),
    ];
    for (const [key, result] of Object.entries(puzzle.results)) {
      if (result.kind !== 'plop') items.push(['wort', result.word], ['laut', key.replaceAll('+', '')]);
    }
    voice.prepare(items);
    await this.spot.arrive(clock);
    if (!this.isAlive()) return;
    this.arriving = false;
    delete this.root.dataset.arriving;
    this.ticker = window.setInterval(() => {
      if (!clock.paused) this.run(this.round.tick(250));
    }, 250);
    await this.sayIntro(this.options.first);
  }

  destroy(): void {
    this.destroyed = true;
    window.clearInterval(this.ticker);
    this.options.voice.stop();
    for (const tile of document.querySelectorAll('.flying')) tile.remove();
    this.root.remove();
  }

  /** Als Funktion, weil sich die Antwort während jedes Wartens ändern kann. */
  private isAlive(): boolean {
    return !this.destroyed;
  }

  private playable(): boolean {
    return !this.destroyed && this.round.phase === 'ready';
  }

  private async sayIntro(explain = false): Promise<void> {
    const { voice, puzzle } = this.options;
    if ((await voice.say('satz', puzzle.id)) && explain && this.isAlive()) await voice.say('satz', 'tausch');
  }

  private run(reactions: readonly Reaction[]): void {
    // Der letzte Stein klingt erst aus, bevor der Zauber beginnt.
    let heard: Promise<unknown> = Promise.resolve();
    for (const reaction of reactions) {
      switch (reaction.type) {
        case 'sound':
          heard = this.options.voice.sound([reaction.stone], STONE_PATIENCE_MS);
          animate(this.stones.get(reaction.stone) ?? this.tray, [{ scale: '1' }, { scale: '1.1' }, { scale: '1' }], 260);
          break;
        case 'split':
          void this.split();
          break;
        case 'cast':
          void heard.then(() => {
            if (this.isAlive()) return this.cast(reaction.stones, reaction.result);
          });
          break;
      }
    }
    this.refresh();
  }

  /** „Tisch“, dann „T ... isch“: Der Anlaut löst sich sichtbar vom Ding. */
  private async split(): Promise<void> {
    const { voice, puzzle, clock } = this.options;
    this.stage.bounce();
    if (!(await voice.say('wort', puzzle.from.word))) return;
    await clock.wait(250);
    if (!this.playable()) return;
    const tile = this.onsetBesideThing();
    const spoken = voice.sound(puzzle.onset);
    animate(tile, [{ scale: '.3', opacity: 0 }, { scale: '1.25', opacity: 1 }, { scale: '1' }], 320);
    if (await spoken) {
      await clock.wait(260);
      if (this.playable()) {
        this.stage.wobble();
        await voice.say('reim', puzzle.rime.word);
        await clock.wait(500);
      }
    }
    tile.remove();
  }

  private onsetBesideThing(): HTMLElement {
    for (const old of this.stage.root.querySelectorAll('.onset-tile')) old.remove();
    const tile = onsetTile(this.options.puzzle.onset);
    const thing = this.stage.thing;
    tile.style.left = `calc(${thing.style.left} - 4%)`;
    tile.style.top = `calc(${thing.style.top} + ${parseFloat(thing.style.height) * 0.3}%)`;
    thing.parentElement?.append(tile);
    return tile;
  }

  /** Der Zauber. Bis zum Ende des Worts vergehen höchstens drei Sekunden. */
  private async cast(stones: readonly Stone[], result: Result): Promise<void> {
    const { puzzle, voice, sfx, clock } = this.options;
    const began = performance.now();
    voice.stop();
    const thing = centerOf(this.stage.thing);
    const sources = stones.map((stone) => centerOf(this.slots[this.round.slots.indexOf(stone)] ?? this.stones.get(stone) ?? this.tray));
    this.stage.root.querySelector('.onset-tile')?.remove();
    sfx.swish();
    void fly(clock, onsetTile(puzzle.onset), thing, { x: thing.x + 40, y: -60 }, 380);
    await Promise.all(stones.map((stone, i) => fly(clock, onsetTile(stone), sources[i] ?? thing, { x: thing.x + (i - (stones.length - 1) / 2) * 56, y: thing.y }, 330)));
    if (!this.isAlive()) return;

    if (result.kind === 'plop') {
      sfx.plop();
      this.stage.wobble();
      this.refuse();
      await Promise.all(
        stones.map((stone, i) => fly(clock, onsetTile(stone), thing, { x: thing.x + (i ? 110 : -110), y: window.innerHeight + 60 }, 650, [1, 0.8])),
      );
      this.finish(); return;
    }

    this.stage.shrink(900);
    await voice.sound(stones);
    if (!this.isAlive()) return;
    await clock.wait(60);
    await voice.say('reim', puzzle.rime.word);
    if (!this.isAlive()) return;
    await clock.wait(60);
    const solved = result.kind === 'solution';
    const again = result.word === puzzle.from.word;
    const silly = result.kind === 'nonsense';
    this.stage.show(silly ? puzzle.from.word : result.word, silly);
    this.stage.grow(420);
    this.stage.sparkle();
    sfx.magic();
    await voice.say('wort', result.word);
    this.lastCastMs = performance.now() - began;
    if (!this.isAlive()) return;
    if (solved) { this.finish(); return; }

    if (!silly && !again) this.stage.giggle();
    else if (again) this.stage.spin();
    else this.stage.giggle();
    sfx.boing();
    await clock.wait(1000);
    if (!this.isAlive()) return;
    if (!again) {
      this.stage.show(puzzle.from.word);
      this.stage.grow(320);
      await clock.wait(320);
    }
    if (this.isAlive()) this.finish();
  }

  /** Diese Steine passen so nicht zusammen: Die Plätze schütteln sich wie ein Kopf. */
  private refuse(): void {
    const slots = this.slots[0]?.parentElement;
    if (slots) animate(slots, [{ translate: '0' }, { translate: '-12px' }, { translate: '12px' }, { translate: '-8px' }, { translate: '8px' }, { translate: '0' }], 520);
  }

  /** Der Steinplatz unter dem Finger. Knapp daneben zählt auch, dann gewinnt der nächste. */
  private slotUnder(point: PointerEvent): HTMLButtonElement | null {
    const away = (slot: HTMLElement): number => {
      const { x, y } = centerOf(slot);
      return Math.hypot(point.clientX - x, point.clientY - y);
    };
    return this.slots.filter((slot) => isOver(slot, point, 28)).sort((a, b) => away(a) - away(b))[0] ?? null;
  }

  private finish(): void {
    const reactions = this.round.finish();
    if (this.round.phase === 'solved') void this.celebrate();
    this.run(reactions);
  }

  private async celebrate(): Promise<void> {
    const { puzzle, sfx, clock, bookButton, onSolved, onNext } = this.options;
    window.clearInterval(this.ticker);
    onSolved();
    this.stage.solve();
    this.stage.sparkle(14);
    if (puzzle.id === 'glocke') sfx.bell();
    else sfx.fanfare();
    this.guide.querySelector('svg')?.replaceWith(el('div', { svg: svgInline(ZAUSEL_HAPPY) }).firstElementChild ?? '');
    const next = el('button', { class: 'btn accent next', svg: svgInline(ICONS.next), attrs: { type: 'button', 'aria-label': 'Weiter' } });
    next.addEventListener('click', onNext);
    const word = el('div', { class: 'word', svg: wordFace(solutionOf(puzzle).join(''), puzzle.rime.word), attrs: { role: 'img', 'aria-label': puzzle.to.word } });
    this.tray.classList.add('done');
    this.tray.replaceChildren(word, next);
    animate(word, [{ scale: '.4', opacity: 0 }, { scale: '1.12', opacity: 1 }, { scale: '1' }], 450);
    await clock.wait(500);
    if (!this.isAlive()) return;
    const pair = el('div', { class: 'pair', svg: svgInline(thingArt(puzzle.from.word)) + svgInline(thingArt(puzzle.to.word)), attrs: { 'aria-hidden': 'true' } });
    await fly(clock, pair, centerOf(this.stage.thing), centerOf(bookButton), 900, [1, 0.25]);
    animate(bookButton, [{ scale: '1' }, { scale: '1.25' }, { scale: '1' }], 350);
  }

  /** Gleicht Steine, Plätze und Hilfen mit dem Spielzustand ab. */
  private refresh(): void {
    const { round } = this;
    const placed = round.placed;
    const two = this.slots.length > 0;
    for (const [stone, button] of this.stones) {
      const used = placed.includes(stone);
      button.classList.toggle('selected', used && !two);
      button.classList.toggle('used', used && two);
      button.classList.toggle('glow', round.glow === stone);
      button.setAttribute('aria-pressed', String(used));
    }
    this.slots.forEach((slot, i) => {
      const stone = round.slots[i] ?? null;
      if (slot.dataset.stone === (stone ?? '')) return;
      slot.dataset.stone = stone ?? '';
      slot.innerHTML = stone ? stoneFace(stone) : '';
      slot.classList.toggle('filled', stone !== null);
    });
    this.root.classList.toggle('casting', round.phase === 'casting');
    this.root.classList.toggle('armed', round.phase === 'ready' && placed.length > 0);
    this.root.dataset.phase = round.phase;
    this.root.dataset.misses = String(round.misses);
    if (this.bubble.hidden === round.outline) this.bubble.hidden = !round.outline;
  }

  /** Ein Tipp wählt den Stein aus, Ziehen bringt ihn direkt zum Ding oder auf einen Platz. */
  private stoneButton(stone: Stone): HTMLButtonElement {
    const button = el('button', { class: 'stone', svg: stoneFace(stone), attrs: { type: 'button', 'aria-label': `Lautstein ${stone}`, 'data-stone': stone } });
    let drag: { id: number; x: number; y: number; ghost: HTMLElement | null } | null = null;
    const end = (): void => {
      drag?.ghost?.remove();
      drag = null;
      button.classList.remove('dragging');
      for (const target of [this.stage.thing, ...this.slots]) target.classList.remove('target');
    };
    button.addEventListener('pointerdown', (event) => {
      if (drag || !event.isPrimary || this.arriving) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null };
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        // Der Zeiger ist schon wieder weg.
      }
    });
    button.addEventListener('pointermove', (event) => {
      if (drag?.id !== event.pointerId || this.round.phase !== 'ready') return;
      if (!drag.ghost) {
        if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < DRAG_START_PX) return;
        drag.ghost = el('div', { class: 'stone ghost', svg: stoneFace(stone) });
        drag.ghost.style.width = `${button.offsetWidth}px`;
        drag.ghost.style.height = `${button.offsetHeight}px`;
        document.body.append(drag.ghost);
        button.classList.add('dragging');
      }
      drag.ghost.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%) rotate(-5deg)`;
      const over = this.slotUnder(event);
      for (const slot of this.slots) slot.classList.toggle('target', slot === over);
      this.stage.thing.classList.toggle('target', !over && isOver(this.stage.thing, event, 24));
    });
    button.addEventListener('pointerup', (event) => {
      if (drag?.id !== event.pointerId) return;
      const dragged = drag.ghost !== null;
      end();
      if (!dragged) { this.run(this.round.tapStone(stone)); return; }
      const slot = this.slotUnder(event);
      if (slot) this.run(this.round.place(stone, this.slots.indexOf(slot)));
      else if (isOver(this.stage.thing, event, 24)) this.run(this.round.dropOnThing(stone));
    });
    button.addEventListener('pointercancel', end);
    // Tastatur und Vorlesehilfen lösen einen Klick ohne Zeiger aus.
    button.addEventListener('click', (event) => {
      if (event.detail === 0 && !this.arriving) this.run(this.round.tapStone(stone));
    });
    return button;
  }
}

function isOver(element: Element, { clientX, clientY }: PointerEvent, margin: number): boolean {
  const box = element.getBoundingClientRect();
  return clientX > box.left - margin && clientX < box.right + margin && clientY > box.top - margin && clientY < box.bottom + margin;
}
