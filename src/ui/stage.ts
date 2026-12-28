import { SILLY_FACES } from '../art/figures';
import { type Layer, placeOf, type Scene, SCENES } from '../art/scenes';
import { svgInline } from '../art/svg';
import { thingArt } from '../art/things';
import type { Puzzle } from '../core/catalog';
import { el } from './dom';
import { animate } from './motion';

/** Die Szene mit dem verzauberten Ding. Das Quadrat in der Mitte ist immer ganz zu sehen. */
export class Stage {
  readonly root: HTMLElement;
  /** Tippfläche. Sie bewegt sich nie, nur das Bild darin. */
  readonly thing: HTMLButtonElement;
  private readonly scene: Scene;
  private readonly picture: HTMLElement;
  private readonly square: HTMLElement;

  constructor(private readonly puzzle: Puzzle) {
    const scene = SCENES[puzzle.id];
    if (!scene) throw new Error(`Keine Szene für "${puzzle.id}"`);
    this.scene = scene;
    this.picture = el('div', { class: 'thing-pic' });
    this.thing = el('button', { class: 'thing', attrs: { type: 'button' } });
    this.square = el('div', { class: 'square' }, [
      ...scene.layers.filter((l) => !l.front).map(layer),
      this.picture,
      ...scene.layers.filter((l) => l.front).map(layer),
      this.thing,
    ]);
    this.root = el('div', { class: 'stage' }, [this.square]);
    this.show(puzzle.from.word);
  }

  /** Zeigt ein Ding, auf Wunsch mit albernem Gesicht. Das Etikett nennt nur, was zu sehen ist. */
  show(word: string, silly = false): void {
    const { x, y, size, turn = 0 } = placeOf(this.scene, word);
    const face = silly ? `<div class="silly">${svgInline(SILLY_FACES[(word.length + this.puzzle.stones.length) % SILLY_FACES.length] ?? { w: 1, h: 1, body: '' })}</div>` : '';
    this.picture.innerHTML = `<div class="turn" style="rotate:${turn}deg">${svgInline(thingArt(word))}</div>${face}`;
    for (const box of [this.picture, this.thing]) {
      box.style.left = `${(x - size / 2) / 6}%`;
      box.style.top = `${(y - size / 2) / 6}%`;
      box.style.width = box.style.height = `${size / 6}%`;
    }
    this.thing.setAttribute('aria-label', word);
    this.root.dataset.shows = silly ? `${word} albern` : word;
  }

  /** Alles wird lebendig. */
  solve(): void {
    this.square.classList.add('solved');
    this.picture.classList.add(`move-${this.scene.alive}`);
  }

  wobble(): void {
    animate(this.picture, [{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], 420);
  }

  bounce(): void {
    animate(this.picture, [{ scale: '1' }, { scale: '1.12' }, { scale: '1' }], 380);
  }

  shrink(ms: number): void {
    animate(this.picture, [{ scale: '1', rotate: '0deg' }, { scale: '.55', rotate: '200deg' }], ms, 'ease-in', true);
  }

  grow(ms: number): void {
    for (const animation of this.picture.getAnimations()) if (!(animation instanceof CSSAnimation)) animation.cancel();
    animate(this.picture, [{ scale: '.4', rotate: '-160deg' }, { scale: '1.15', rotate: '10deg', offset: 0.75 }, { scale: '1', rotate: '0deg' }], ms, 'ease-out');
  }

  spin(): void {
    animate(this.picture, [{ rotate: '0deg' }, { rotate: '720deg' }], 900);
  }

  giggle(): void {
    animate(
      this.picture,
      [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -9%', rotate: '-9deg' }, { translate: '0 0', rotate: '9deg' }, { translate: '0 -9%', rotate: '-6deg' }, { translate: '0 0', rotate: '0deg' }],
      800,
    );
  }

  /** Funken um das Ding. */
  sparkle(count = 10): void {
    const { x, y, size } = placeOf(this.scene, this.puzzle.from.word);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const spark = el('div', { class: `spark spark-${i % 3}` });
      spark.style.left = `${x / 6}%`;
      spark.style.top = `${y / 6}%`;
      this.square.append(spark);
      const far = size * 0.13;
      animate(
        spark,
        [{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(angle) * far}vmin), calc(-50% + ${Math.sin(angle) * far}vmin)) scale(1.2)`, opacity: 0 }],
        700,
        'ease-out',
        true,
      );
      window.setTimeout(() => spark.remove(), 750);
    }
  }
}

function layer({ body, when, move, origin }: Layer): HTMLElement {
  const classes = ['layer', when ?? '', move ? `move-${move}` : ''].join(' ');
  const node = el('div', { class: classes, svg: svgInline({ w: 600, h: 600, body }) });
  if (origin) node.style.transformOrigin = `${origin[0] / 6}% ${origin[1] / 6}%`;
  return node;
}
