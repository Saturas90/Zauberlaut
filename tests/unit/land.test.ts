import { describe, expect, it } from 'vitest';
import { PUZZLES } from '../../src/core/catalog';
import { besideOf, BOUNDS, DECOR, distance, distanceToPath, frontOf, heightAt, isFree, PATHS, reachedStation, regionOf, SPEED, type Spot, START, STATIONS, stationOf, step } from '../../src/core/land';
import { Rng } from '../../src/core/rng';

/** Läuft stur auf das Ziel zu, wie nach einem Tipp auf den Boden. */
function walk(from: Spot, to: Spot, arrived: (spot: Spot) => boolean): { spot: Spot; seconds: number } {
  let spot = from;
  for (let seconds = 0; seconds < 60; seconds += 0.05) {
    if (arrived(spot)) return { spot, seconds };
    spot = step(spot, { x: to.x - spot.x, z: to.z - spot.z }, 0.05);
  }
  throw new Error(`Von ${JSON.stringify(from)} nach ${JSON.stringify(to)} hängen geblieben bei ${JSON.stringify(spot)}`);
}

describe('Zauberwelt', () => {
  it('hat für jedes Rätsel genau eine Stelle, in der richtigen Gegend und mit Abstand', () => {
    expect(Object.keys(STATIONS).sort()).toEqual(PUZZLES.map((p) => p.id).sort());
    for (const p of PUZZLES) {
      expect(regionOf(stationOf(p.id)), p.id).toBe(p.chapter);
      for (const q of PUZZLES) if (p !== q) expect(distance(stationOf(p.id), stationOf(q.id)), `${p.id} ${q.id}`).toBeGreaterThan(12);
    }
    expect(() => stationOf('gibtsnicht')).toThrow();
  });

  it('lässt Start, Plätze und Wege frei', () => {
    expect(isFree(START)).toBe(true);
    for (const { id } of PUZZLES) {
      expect(isFree(frontOf(id)), id).toBe(true);
      expect(reachedStation(frontOf(id))).toBe(id);
      expect(isFree(besideOf(id)), id).toBe(true);
      expect(reachedStation(besideOf(id))).toBe(id);
    }
    for (const path of PATHS) {
      for (let i = 1; i < path.length; i++) {
        const [a, b] = [path[i - 1], path[i]];
        if (!a || !b) continue;
        for (let t = 0; t <= 1; t += 0.02) {
          const spot = { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
          expect(isFree(spot), JSON.stringify(spot)).toBe(true);
          expect(distanceToPath(spot)).toBeLessThan(0.01);
        }
      }
    }
    expect(reachedStation(START)).toBeNull();
    // Der Weg einer Gegend kommt an jedem ihrer Rätsel vorbei.
    for (const { id, chapter } of PUZZLES) expect(PATHS[chapter - 1], id).toContainEqual(frontOf(id));
  });

  it('jedes Rätsel ist vom Start und von jedem anderen Rätsel aus mit geradem Loslaufen zu erreichen', () => {
    for (const { id } of PUZZLES) {
      for (const from of [START, ...PUZZLES.map((p) => frontOf(p.id))]) {
        const { seconds } = walk(from, frontOf(id), (spot) => reachedStation(spot) === id);
        expect(seconds).toBeLessThan(25);
      }
    }
  });

  it('wildes Herumlaufen führt nie in ein Hindernis oder aus der Welt, und man kommt immer wieder heraus', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const rng = new Rng(seed);
      let spot = START;
      for (let turn = 0; turn < 40; turn++) {
        const angle = (rng.next() / 2 ** 32) * Math.PI * 2;
        for (let i = 0; i < 25; i++) {
          const next = step(spot, { x: Math.cos(angle), z: Math.sin(angle) }, 0.05);
          expect(distance(spot, next)).toBeLessThan(SPEED * 0.05 + 1);
          spot = next;
          if (!isFree(spot)) throw new Error(`Seed ${seed}: steckt in ${JSON.stringify(spot)}`);
        }
      }
      walk(spot, frontOf('fisch'), (s) => reachedStation(s) === 'fisch');
    }
  });

  it('der Boden ist überall begehbar flach, der Berg liegt höher', () => {
    for (let x: number = BOUNDS.left; x <= BOUNDS.right; x += 2) {
      for (let z: number = BOUNDS.back; z <= BOUNDS.front; z += 2) expect(Math.abs(heightAt({ x, z }) - heightAt({ x, z: z + 1 }))).toBeLessThan(0.7);
    }
    expect(heightAt(stationOf('fluegel'))).toBeGreaterThan(heightAt(START) + 3);
  });

  it('Bäume und Häuser stehen immer gleich', () => {
    expect(DECOR.length).toBeGreaterThan(200);
    expect(new Set(DECOR.map((d) => d.kind)).size).toBe(6);
  });
});
