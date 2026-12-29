import { CHAPTERS, PUZZLES } from './catalog';
import { Rng } from './rng';

/**
 * Die Zauberwelt von oben: wo die Rätsel stehen, wo Wege und Bäume sind und wie man sich darin bewegt.
 * Maße in Metern. x wächst nach rechts, z nach vorn zum Kind hin. In der Mitte liegt der Startplatz,
 * links die Wiese, rechts das Dorf und hinten der Berg.
 */
export interface Spot {
  readonly x: number;
  readonly z: number;
}

export const START: Spot = { x: 0, z: 8 };
export const BOUNDS = { left: -62, right: 62, back: -66, front: 40 } as const;
/** Tempo in Metern je Sekunde. */
export const SPEED = 8;
/** So dick ist Zausel. */
const BODY = 0.6;
/** So viel Platz braucht eine Rätselstelle. */
const STATION_RADIUS = 2.6;
/** Ab hier kann man ins Rätsel hineinspringen. */
const REACH = 5.2;

/** Hier steht jedes Rätsel. Zausel stellt sich davor. */
export const STATIONS: Readonly<Record<string, Spot>> = {
  fisch: { x: -17, z: 6 },
  sonne: { x: -31, z: 14 },
  nase: { x: -47, z: 10 },
  rose: { x: -52, z: -7 },
  turm: { x: -34, z: -8 },
  maus: { x: 17, z: 6 },
  wanne: { x: 31, z: 14 },
  kopf: { x: 47, z: 10 },
  tuch: { x: 52, z: -7 },
  schuh: { x: 34, z: -8 },
  bruecke: { x: -9, z: -27 },
  glocke: { x: -27, z: -38 },
  fluegel: { x: -13, z: -55 },
  schluessel: { x: 13, z: -55 },
  schatz: { x: 25, z: -37 },
  mund: { x: -19, z: -8 },
  hahn: { x: -40, z: 30 },
  suppe: { x: -20, z: 29 },
  schal: { x: 19, z: -8 },
  wiege: { x: 40, z: 30 },
  rauch: { x: 20, z: 29 },
  flasche: { x: -45, z: -45 },
  knopf: { x: 48, z: -50 },
  traube: { x: 46, z: -30 },
};

export function stationOf(id: string): Spot {
  const spot = STATIONS[id];
  if (!spot) throw new Error(`Rätsel "${id}" steht nirgends`);
  return spot;
}

/** Der Platz vor einem Rätsel. */
export function frontOf(id: string): Spot {
  const { x, z } = stationOf(id);
  return { x, z: z + 3.8 };
}

/** Schräg vor einem Rätsel, damit Zausel es nach dem Herausspringen nicht verdeckt. */
export function besideOf(id: string): Spot {
  const { x, z } = stationOf(id);
  return { x: x + 2.4, z: z + 3.6 };
}

/** In dieser Reihenfolge führt der Weg an den Rätseln einer Gegend vorbei. Gespielt wird in jeder Reihenfolge. */
const TOURS: Readonly<Record<number, readonly string[]>> = {
  1: ['fisch', 'mund', 'turm', 'rose', 'nase', 'sonne', 'hahn', 'suppe'],
  2: ['maus', 'schal', 'schuh', 'tuch', 'kopf', 'wanne', 'wiege', 'rauch'],
  3: ['bruecke', 'glocke', 'flasche', 'fluegel', 'schluessel', 'knopf', 'traube', 'schatz'],
};

/** Umwege, damit kein Weg durch eine Rätselstelle führt: Zwischenpunkte hinter dem genannten Rätsel. */
const DETOURS: Readonly<Record<string, readonly Spot[]>> = {
  fisch: [{ x: -22.5, z: 7 }],
  rose: [{ x: -53, z: 12 }],
  sonne: [{ x: -34, z: 33 }],
  suppe: [{ x: -13, z: 31 }],
  maus: [{ x: 22.5, z: 7 }],
  tuch: [{ x: 53, z: 12 }],
  wanne: [{ x: 34, z: 33 }],
  rauch: [{ x: 13, z: 31 }],
  bruecke: [{ x: -16, z: -27 }],
  knopf: [{ x: 52, z: -29 }],
};

/** Je Gegend ein Rundweg vom Startplatz an allen Rätseln vorbei. */
export const PATHS: readonly (readonly Spot[])[] = CHAPTERS.map((chapter) => {
  const gate = chapter === 3 ? [START, { x: 0, z: -10 }] : [START];
  return [...gate, ...(TOURS[chapter] ?? []).flatMap((id) => [frontOf(id), ...(DETOURS[id] ?? [])]), ...[...gate].reverse()];
});

export type Region = 1 | 2 | 3;
export function regionOf({ x, z }: Spot): Region {
  if (z < -17) return 3;
  return x < 0 ? 1 : 2;
}

export const distance = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.z - b.z);

export function distanceToPath(spot: Spot): number {
  let best = Infinity;
  for (const path of PATHS) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      if (!a || !b) continue;
      const length = distance(a, b) || 1;
      const t = Math.min(1, Math.max(0, ((spot.x - a.x) * (b.x - a.x) + (spot.z - a.z) * (b.z - a.z)) / length ** 2));
      best = Math.min(best, distance(spot, { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }));
    }
  }
  return best;
}

const smooth = (from: number, to: number, value: number): number => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Höhe des Bodens. Rund um jedes Rätsel ist er eben. */
export function heightAt(spot: Spot): number {
  let height = hillsAt(spot);
  for (const station of Object.values(STATIONS)) {
    const far = distance(station, spot);
    if (far < 9.5) height += (hillsAt(station) - height) * (1 - smooth(3.6, 9.5, far));
  }
  return height;
}

/** Sanfte Hügel, hinten geht es den Berg hinauf, und am Rand steigt der Boden steil an. */
function hillsAt({ x, z }: Spot): number {
  const hills = 0.45 * Math.sin(x * 0.13 + 1) * Math.cos(z * 0.16);
  const mountain = 5 * smooth(-7, -31, z);
  const outside = Math.max(0, BOUNDS.left - x, x - BOUNDS.right, BOUNDS.back - z);
  return hills + mountain + Math.min(14, outside * 0.55);
}

export type DecorKind = 'tree' | 'fir' | 'bush' | 'rock' | 'house' | 'flowers';
export interface Decor extends Spot {
  readonly kind: DecorKind;
  readonly size: number;
  /** 0 bis 1, für Farbe und Drehung. */
  readonly shade: number;
  /** Hindernis mit diesem Radius, 0 zum Durchlaufen. */
  readonly radius: number;
}

const GROWS: Readonly<Record<Region, readonly DecorKind[]>> = {
  1: ['tree', 'tree', 'bush', 'flowers', 'flowers', 'flowers'],
  2: ['house', 'house', 'house', 'house', 'tree', 'bush', 'flowers'],
  3: ['fir', 'fir', 'fir', 'rock', 'rock', 'flowers'],
};
const WIDTH: Readonly<Record<DecorKind, number>> = { tree: 0.7, fir: 0.8, bush: 0.9, rock: 1.1, house: 2.3, flowers: 0 };

/** Bäume, Häuser und Felsen, immer an denselben Stellen und nie im Weg. */
export const DECOR: readonly Decor[] = (() => {
  const rng = new Rng(2027);
  const fraction = (): number => rng.next() / 2 ** 32;
  const between = (a: number, b: number): number => a + fraction() * (b - a);
  const list: Decor[] = [];
  for (let i = 0; i < 1700 && list.length < 370; i++) {
    const spot = { x: between(BOUNDS.left - 16, BOUNDS.right + 16), z: between(BOUNDS.back - 16, BOUNDS.front + 1) };
    const kinds = GROWS[regionOf(spot)];
    const kind = rng.pick(kinds);
    const size = between(0.8, 1.3);
    const radius = WIDTH[kind] * size;
    // Auch vor jedem Rätsel bleibt es frei, sonst steht dort etwas zwischen Kamera und Zausel.
    const nearStation = Object.values(STATIONS).some((s) => Math.abs(s.x - spot.x) < 6 + radius && spot.z > s.z - 4.5 - radius && spot.z < s.z + (radius ? 17 : 7));
    // Zwischen zwei Hindernissen bleibt immer genug Platz zum Durchlaufen.
    const crowded = list.some((other) => distance(other, spot) < other.radius + radius + 2.4);
    if (nearStation || crowded || distance(spot, START) < 7 || distanceToPath(spot) < 2.2 + radius) continue;
    list.push({ ...spot, kind, size, shade: fraction(), radius });
  }
  return list;
})();

const OBSTACLES: readonly (Spot & { readonly radius: number })[] = [...Object.values(STATIONS).map((s) => ({ ...s, radius: STATION_RADIUS })), ...DECOR.filter((d) => d.radius > 0)];

export const isFree = (spot: Spot): boolean =>
  spot.x >= BOUNDS.left && spot.x <= BOUNDS.right && spot.z >= BOUNDS.back && spot.z <= BOUNDS.front && OBSTACLES.every((o) => distance(o, spot) >= o.radius + BODY - 0.01);

/**
 * Ein Schritt in eine Richtung. Steht etwas im Weg, läuft Zausel von selbst daran vorbei.
 * Eine Richtung kürzer als 1 heißt langsamer.
 */
export function step(from: Spot, direction: Spot, seconds: number): Spot {
  const length = Math.hypot(direction.x, direction.z);
  if (length < 0.001) return from;
  const way = SPEED * Math.min(1, length) * seconds;
  let dx = direction.x / length;
  let dz = direction.z / length;
  for (const o of OBSTACLES) {
    const gap = distance(o, from) - o.radius - BODY;
    if (gap > way) continue;
    const nx = (o.x - from.x) / (distance(o, from) || 1);
    const nz = (o.z - from.z) / (distance(o, from) || 1);
    if (dx * nx + dz * nz <= 0) continue;
    // Am Rand entlang, auf der Seite, die eher in die gewünschte Richtung führt.
    const side = dx * -nz + dz * nx >= 0 ? 1 : -1;
    dx = -nz * side;
    dz = nx * side;
  }
  let x = from.x + dx * way;
  let z = from.z + dz * way;
  for (const o of OBSTACLES) {
    const far = Math.hypot(x - o.x, z - o.z);
    const least = o.radius + BODY;
    if (far >= least) continue;
    x = o.x + ((x - o.x) / (far || 1)) * least;
    z = o.z + ((z - o.z) / (far || 1)) * least;
  }
  const to = { x: Math.min(BOUNDS.right, Math.max(BOUNDS.left, x)), z: Math.min(BOUNDS.front, Math.max(BOUNDS.back, z)) };
  // Eingeklemmt zwischen Hindernis und Rand der Welt: stehen bleiben.
  return isFree(to) ? to : from;
}

/** Das Rätsel, vor dem Zausel gerade steht. */
export function reachedStation(spot: Spot): string | null {
  let best: string | null = null;
  let least = REACH;
  for (const { id } of PUZZLES) {
    const far = distance(stationOf(id), spot);
    if (far < least) {
      least = far;
      best = id;
    }
  }
  return best;
}
