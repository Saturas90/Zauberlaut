import { svgInline } from '../art/svg';
import { thingArt } from '../art/things';
import type { Sfx } from '../audio/sfx';
import type { Voice } from '../audio/voice';
import { type Puzzle, PUZZLES, solutionOf, type Stone } from '../core/catalog';
import { el, iconButton } from './dom';
import { animate } from './motion';
import { wordFace } from './tiles';

interface BookOptions {
  readonly voice: Voice;
  readonly sfx: Sfx;
  readonly solved: () => readonly string[];
  readonly onClose: () => void;
}

/** Das Zauberbuch: gelöste Paare ansehen, anhören und hin und her verwandeln. */
export class BookScreen {
  readonly root: HTMLElement;
  private readonly grid = el('div', { class: 'grid' });
  private readonly page = el('div', { class: 'page' });
  private turn = 0;

  constructor(private readonly options: BookOptions) {
    this.root = el('section', { class: 'screen book', attrs: { 'aria-label': 'Zauberbuch' } }, [
      el('header', {}, [iconButton('home', 'Buch schließen', 'round', () => this.back())]),
      this.grid,
      this.page,
    ]);
  }

  open(): void {
    const solved = this.options.solved();
    this.showPage(null);
    this.grid.replaceChildren(
      ...PUZZLES.map((puzzle) => {
        if (!solved.includes(puzzle.id)) return el('div', { class: 'card empty', attrs: { 'aria-hidden': 'true' }, svg: '<span>?</span>' });
        const card = el('button', {
          class: 'card',
          svg: svgInline(thingArt(puzzle.from.word)) + svgInline(thingArt(puzzle.to.word)),
          attrs: { type: 'button', 'aria-label': `${puzzle.from.word} und ${puzzle.to.word}`, 'data-pair': puzzle.id },
        });
        card.addEventListener('click', () => this.showPage(puzzle));
        return card;
      }),
    );
  }

  /** Von der Seite zurück zur Übersicht, von dort aus dem Buch hinaus. */
  private back(): void {
    this.options.voice.stop();
    this.turn += 1;
    if (this.page.hidden) this.options.onClose();
    else this.showPage(null);
  }

  private showPage(puzzle: Puzzle | null): void {
    this.grid.hidden = puzzle !== null;
    this.page.hidden = puzzle === null;
    if (!puzzle) return;
    const { voice, sfx, solved } = this.options;
    this.turn += 1;
    let right = true;
    const thing = el('button', { class: 'magic', attrs: { type: 'button' } });
    const word = el('div', { class: 'word' });
    const sides = {
      false: { word: puzzle.from.word, onset: puzzle.onset, sound: puzzle.onset as Stone },
      true: { word: puzzle.to.word, onset: solutionOf(puzzle).join(''), sound: solutionOf(puzzle).join('') },
    };
    const show = (): void => {
      const side = sides[`${right}`];
      thing.innerHTML = svgInline(thingArt(side.word));
      thing.setAttribute('aria-label', side.word);
      word.innerHTML = wordFace(side.onset, puzzle.rime.word);
    };
    show();
    thing.addEventListener('click', () => {
      right = !right;
      const turn = ++this.turn;
      sfx.magic();
      show();
      const picture = thing.firstElementChild;
      if (picture) animate(picture, [{ scale: '.4', rotate: '-180deg' }, { scale: '1.1', rotate: '8deg', offset: 0.8 }, { scale: '1', rotate: '0deg' }], 450);
      const side = sides[`${right}`];
      void (async () => {
        if ((await voice.sound(side.sound)) && turn === this.turn && (await voice.say('reim', puzzle.rime.word)) && turn === this.turn) await voice.say('wort', side.word);
      })();
    });
    const mine = PUZZLES.filter((p) => solved().includes(p.id));
    const step = (by: number): void => this.showPage(mine[(mine.indexOf(puzzle) + by + mine.length) % mine.length] ?? puzzle);
    const back = iconButton('next', 'Vorige Seite', 'mid prev', () => step(-1));
    const next = iconButton('next', 'Nächste Seite', 'mid', () => step(1));
    back.disabled = next.disabled = mine.length < 2;
    const listen = iconButton('sound', 'Anhören', 'mid accent', () => {
      this.turn += 1;
      void voice.say('wort', sides[`${right}`].word);
    });
    this.page.dataset.pair = puzzle.id;
    this.page.replaceChildren(thing, word, el('div', { class: 'row' }, [back, listen, next]));
    void voice.say('wort', puzzle.to.word);
  }
}
