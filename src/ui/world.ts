import { WIRBELWIND } from '../art/figures';
import { svgInline } from '../art/svg';
import type { Sfx } from '../audio/sfx';
import type { Clock } from './clock';
import { el } from './dom';
import { animate } from './motion';

/** So weit liegt die nächste Stelle entfernt, in Bildschirmbreiten. Der Wert gilt auch in style.css. */
const DISTANCE = 1.25;
const WALK_MS = 3200;
const ENTER_MS = 1500;
/** Wer weniger Bewegung wünscht, ist schneller da. */
const CALM_MS = 500;
const STEP_MS = 320;

const PATHS: Readonly<Record<number, readonly [string, string, string]>> = {
  1: ['#ecd49a', '#d8b872', '#7cc25a'],
  2: ['#d9cbb8', '#b9a68e', '#8cc063'],
  3: ['#b9bdd4', '#959bba', '#6fae74'],
};

/** Der Weg, der alle Stellen verbindet. Ein Stück Muster, das sich ohne Naht wiederholt. */
function pathTile(chapter: number): string {
  const [fill, stone, grass] = PATHS[chapter] ?? ['#ecd49a', '#d8b872', '#7cc25a'];
  const blades = [30, 118, 205, 286, 352].map((x) => `M${x} 16l-7 -13M${x} 16v-16M${x} 16l7 -13`).join('');
  const stones = [
    [48, 42, 15],
    [132, 66, 11],
    [210, 38, 12],
    [268, 70, 16],
    [346, 48, 11],
  ]
    .map(([x, y, r = 0]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.5}" fill="${stone}"/>`)
    .join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 90" width="400" height="90"><path d="M0 18C60 8 130 26 200 18S340 8 400 18V90H0Z" fill="${fill}"/>` +
    `<path d="M0 18C60 8 130 26 200 18S340 8 400 18" fill="none" stroke="${grass}" stroke-width="9"/><path d="${blades}" fill="none" stroke="${grass}" stroke-width="5" stroke-linecap="round"/>${stones}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Die Welt hinter einem Rätsel: seine Szene, der Weg davor und Zausel, der darauf läuft. */
export class World {
  readonly root: HTMLElement;
  private readonly strip: HTMLElement;

  constructor(
    chapter: number,
    private readonly scene: HTMLElement,
    private readonly walker: HTMLElement,
  ) {
    const path = el('div', { class: 'path' });
    path.style.backgroundImage = pathTile(chapter);
    this.strip = el('div', { class: 'strip' }, [scene, path]);
    this.root = el('div', { class: 'view' }, [this.strip, walker]);
  }

  /**
   * Zausel läuft zu dieser Stelle. Mit `from` zieht die Welt an ihm vorbei, von der
   * vorigen Stelle bis hierher. Ohne kommt er vom linken Rand ins Bild.
   */
  async arrive(clock: Clock, sfx: Sfx, from: HTMLElement | null): Promise<void> {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ms = calm ? CALM_MS : from ? WALK_MS : ENTER_MS;
    this.walker.classList.add('walking');
    if (from) {
      from.classList.add('behind');
      from.inert = true;
      this.scene.classList.add('ahead');
      this.strip.prepend(from);
      const distance = this.root.clientWidth * DISTANCE;
      animate(this.strip, [{ transform: `translateX(${distance}px)` }, { transform: 'translateX(0)' }], ms, 'cubic-bezier(.35, 0, .65, 1)');
    } else {
      animate(this.walker, [{ translate: '-160% 0' }, { translate: '0 0' }], ms, 'ease-out');
    }
    if (!calm) this.whirl(ms * 0.75);
    for (let left = ms; left > 0; left -= STEP_MS) {
      if (!this.root.isConnected) return;
      sfx.step();
      await clock.wait(Math.min(STEP_MS, left));
    }
    from?.remove();
    this.scene.classList.remove('ahead');
    this.walker.classList.remove('walking');
  }

  /** Der Wirbelwind saust voraus: Er war schon wieder schneller. */
  private whirl(ms: number): void {
    const wind = el('div', { class: 'whirlwind', svg: svgInline(WIRBELWIND), attrs: { 'aria-hidden': 'true' } });
    this.root.append(wind);
    const width = this.root.clientWidth;
    animate(
      wind,
      [
        { transform: 'translate(-120%, 20%) rotate(12deg)' },
        { transform: `translate(${width * 0.35}px, -12%) rotate(-6deg)` },
        { transform: `translate(${width * 0.7}px, 18%) rotate(14deg)` },
        { transform: `translate(${width * 1.15}px, -10%) rotate(10deg)` },
      ],
      ms,
      'linear',
      true,
    );
    window.setTimeout(() => wind.remove(), ms + 400);
  }
}
