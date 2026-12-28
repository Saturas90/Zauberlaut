import type { Clock } from './clock';
import { el } from './dom';
import { animate } from './motion';

const LAND_MS = 650;

const PATHS: Readonly<Record<number, readonly [string, string, string]>> = {
  1: ['#ecd49a', '#d8b872', '#7cc25a'],
  2: ['#d9cbb8', '#b9a68e', '#8cc063'],
  3: ['#b9bdd4', '#959bba', '#6fae74'],
};

/** Der Weg vor der Szene. Ein Stück Muster, das sich ohne Naht wiederholt. */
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

/** Eine Rätselstelle von Nahem: ihre Szene, der Weg davor und Zausel, der hereinspringt. */
export class Spot {
  readonly root: HTMLElement;

  constructor(
    chapter: number,
    scene: HTMLElement,
    private readonly guide: HTMLElement,
  ) {
    const path = el('div', { class: 'path' });
    path.style.backgroundImage = pathTile(chapter);
    this.root = el('div', { class: 'view' }, [scene, path, guide]);
  }

  /** Zausel landet nach seinem Sprung aus der Welt in der Szene. */
  async arrive(clock: Clock): Promise<void> {
    const landing = animate(
      this.guide,
      [
        { transform: 'translate(40%, -330%) rotate(-200deg) scale(.6)' },
        { transform: 'translate(0, 0) scale(1.12, .84)', offset: 0.7 },
        { transform: 'translate(0, -12%) scale(.96, 1.06)', offset: 0.85 },
        { transform: 'none' },
      ],
      LAND_MS,
      'ease-in',
    );
    await clock.wait(LAND_MS);
    // Auf langsamen Geräten hängen die Bilder der Uhr hinterher. Ab jetzt muss alles an seinem Platz und antippbar sein.
    landing?.finish();
    for (const iris of this.root.closest('.puzzle')?.getAnimations() ?? []) iris.finish();
  }
}
