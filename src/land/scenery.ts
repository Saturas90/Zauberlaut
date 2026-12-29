import { CanvasTexture, Float32BufferAttribute, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { BOUNDS, DECOR, heightAt, PATHS, type Spot, START, STATIONS } from '../core/land';
import { Kit } from './kit';

const FIELD = { left: -100, right: 100, back: -104, front: 58 } as const;
const WIDTH = FIELD.right - FIELD.left;
const DEPTH = FIELD.front - FIELD.back;
const PIXELS = 10;

/** Der Boden mit Hügeln. Wiese, Wege, Schnee und Schatten sind ein einziges gemaltes Bild. */
export function ground(): Mesh {
  const plane = new PlaneGeometry(WIDTH, DEPTH, WIDTH / 2, DEPTH / 2);
  plane.rotateX(-Math.PI / 2);
  plane.translate((FIELD.left + FIELD.right) / 2, 0, (FIELD.back + FIELD.front) / 2);
  const position = plane.getAttribute('position');
  const points = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const spot = { x: position.getX(i), z: position.getZ(i) };
    points.set([spot.x, heightAt(spot), spot.z], i * 3);
  }
  plane.setAttribute('position', new Float32BufferAttribute(points, 3));
  plane.computeVertexNormals();
  const map = new CanvasTexture(paintGround());
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return new Mesh(plane, new MeshLambertMaterial({ map }));
}

function paintGround(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * PIXELS;
  canvas.height = DEPTH * PIXELS;
  const pen = canvas.getContext('2d');
  if (!pen) throw new Error('Kein Bild vom Boden');
  pen.scale(PIXELS, PIXELS);
  pen.translate(-FIELD.left, -FIELD.back);
  pen.fillStyle = '#8fd069';
  pen.fillRect(FIELD.left, FIELD.back, WIDTH, DEPTH);
  // Weiche Übergänge zwischen den Gegenden.
  const village = pen.createLinearGradient(-8, 0, 14, 0);
  village.addColorStop(0, '#b9d36b00');
  village.addColorStop(1, '#b9d36b');
  pen.fillStyle = village;
  pen.fillRect(-8, FIELD.back, FIELD.right + 8, DEPTH);
  const mountain = pen.createLinearGradient(0, -11, 0, -24);
  mountain.addColorStop(0, '#79b98500');
  mountain.addColorStop(1, '#79b985');
  pen.fillStyle = mountain;
  pen.fillRect(FIELD.left, FIELD.back, WIDTH, -11 - FIELD.back);

  const spot = (x: number, z: number, rx: number, rz: number, color: string): void => {
    pen.fillStyle = color;
    pen.beginPath();
    pen.ellipse(x, z, rx, rz, 0, 0, Math.PI * 2);
    pen.fill();
  };
  // Flecken, damit man beim Laufen sieht, dass sich der Boden bewegt.
  for (let i = 0; i < 700; i++) {
    const x = FIELD.left + ((i * 73.13) % WIDTH);
    const z = FIELD.back + ((i * 41.77) % DEPTH);
    spot(x, z, 1 + (i % 5) * 0.5, 0.5 + (i % 3) * 0.3, i % 2 ? 'rgba(255,255,255,.1)' : 'rgba(30,90,40,.1)');
  }
  const snow = STATIONS.nase;
  if (snow) spot(snow.x, snow.z, 6, 4.5, '#f4f9ff');
  const field = STATIONS.kopf;
  if (field) spot(field.x, field.z - 1, 5, 3.6, '#e6c25c');

  pen.lineCap = pen.lineJoin = 'round';
  for (const [width, color] of [
    [3.6, 'rgba(90,120,60,.35)'],
    [3, '#ecd49a'],
  ] as const) {
    pen.lineWidth = width;
    pen.strokeStyle = color;
    for (const path of PATHS) {
      pen.beginPath();
      path.forEach(({ x, z }, i) => {
        const next = path[i + 1];
        // Runde Kurven: durch die Mitten, mit den Punkten als Zug.
        if (i === 0 || !next) pen.lineTo(x, z);
        else pen.quadraticCurveTo(x, z, x + (next.x - x) * 0.25, z + (next.z - z) * 0.25);
      });
      pen.stroke();
    }
  }
  spot(START.x, START.z, 5, 4, '#ecd49a');
  spot(START.x, START.z, 3.4, 2.6, '#f7e6bb');
  for (let i = 0; i < 40; i++) {
    const path = PATHS[i % PATHS.length] ?? [];
    const at = path[(i * 7) % path.length];
    if (at) spot(at.x + ((i * 1.7) % 2) - 1, at.z + ((i * 0.9) % 1.4) - 0.7, 0.18, 0.12, '#d3b374');
  }
  for (const s of Object.values(STATIONS)) spot(s.x, s.z + 0.2, 2.9, 1.7, 'rgba(30,50,60,.2)');
  for (const d of DECOR) if (d.radius > 0) spot(d.x + 0.3, d.z + 0.2, d.radius * 1.5, d.radius, 'rgba(30,50,60,.25)');
  return canvas;
}

const PETALS = ['#ffffff', '#ff8fb1', '#ffd23d', '#8fc4ff', '#c79bff'];
const ROOFS = ['#e0664a', '#5b7fd1', '#8a5bc7', '#e39a3b'];
const WALLS = ['#fff3dc', '#fde2c4', '#e8f0ff'];
const pick = (list: readonly string[], shade: number): string => list[Math.floor(shade * list.length)] ?? '#ffffff';

/** Alles, was nur zur Zierde da steht, verschmolzen zu einem Netz je Streifen der Welt. */
export function decor(): Mesh[] {
  const strips = new Map<number, Kit>();
  for (const { x, z, kind, size, shade } of DECOR) {
    const strip = Math.floor(x / 26) * 10 + Math.floor(z / 26);
    let kit = strips.get(strip);
    if (!kit) strips.set(strip, (kit = new Kit()));
    const y = heightAt({ x, z });
    const s = size;
    switch (kind) {
      case 'tree': {
        const leaf = shade < 0.5 ? '#4fae45' : '#66bd4e';
        kit.tube('#8a5434', 0.2 * s, 0.28 * s, 1.5 * s, [x, y + 0.7 * s, z], undefined, 7).ball(leaf, 1.15 * s, [x, y + 2.3 * s, z]).ball(leaf, 0.8 * s, [x - 0.7 * s, y + 1.9 * s, z + 0.1]).ball('#8bd36c', 0.7 * s, [x + 0.45 * s, y + 2.75 * s, z + 0.35 * s]);
        break;
      }
      case 'fir':
        kit.tube('#7a4a2c', 0.18 * s, 0.24 * s, 0.9 * s, [x, y + 0.4 * s, z], undefined, 7);
        for (const [i, r] of [1.3, 1, 0.7].entries()) kit.cone(i % 2 ? '#3f9a70' : '#348760', r * s, 1.4 * s, [x, y + (1.35 + i * 0.85) * s, z], undefined, 9);
        if (shade > 0.5) kit.cone('#ffffff', 0.36 * s, 0.7 * s, [x, y + 3.5 * s, z], undefined, 9);
        break;
      case 'bush':
        kit.ball('#5cb552', 0.75 * s, [x, y + 0.4 * s, z], [1.1, 0.8, 0.9]).ball('#6fc760', 0.5 * s, [x + 0.55 * s, y + 0.35 * s, z + 0.2]);
        for (const [dx, dy] of [[-0.3, 0.75], [0.2, 0.9], [0.5, 0.5]] as const) kit.ball(pick(['#ef4b5f', '#ff8fb1', '#ffd23d'], shade), 0.1, [x + dx * s, y + dy * s, z + 0.5 * s]);
        break;
      case 'rock':
        kit.ball('#a9a7c0', 0.95 * s, [x, y + 0.35 * s, z], [1.1, 0.75, 0.9], [0, shade * 6, 0.1]).ball('#bdbbd1', 0.55 * s, [x + 0.7 * s, y + 0.2 * s, z + 0.3], [1, 0.8, 1]);
        break;
      case 'house': {
        const wall = pick(WALLS, shade);
        kit.box(wall, [2.8 * s, 1.9 * s, 2.3 * s], [x, y + 0.9 * s, z]);
        kit.cone(pick(ROOFS, (shade * 7) % 1), 2.35 * s, 1.5 * s, [x, y + 2.55 * s, z], [0, Math.PI / 4, 0], 4);
        kit.box('#8a5434', [0.6 * s, 1.05 * s, 0.1], [x, y + 0.55 * s, z + 1.16 * s]).box('#c2553f', [0.35 * s, 0.9 * s, 0.35 * s], [x + 0.8 * s, y + 2.8 * s, z - 0.3 * s]);
        for (const side of [-1, 1]) kit.box('#7cc4ee', [0.55 * s, 0.55 * s, 0.1], [x + side * 0.9 * s, y + 1.1 * s, z + 1.16 * s]);
        break;
      }
      case 'flowers':
        for (let i = 0; i < 4; i++) {
          const fx = x + Math.cos(i * 1.9 + shade * 6) * 0.7;
          const fz = z + Math.sin(i * 1.9 + shade * 6) * 0.6;
          const color = pick(PETALS, (shade + i * 0.21) % 1);
          kit.tube('#3f9c4b', 0.035, 0.035, 0.4, [fx, y + 0.2, fz], undefined, 5);
          for (let p = 0; p < 5; p++) kit.tube(color, 0.09, 0.09, 0.04, [fx + Math.cos(p * 1.257) * 0.12, y + 0.42, fz + Math.sin(p * 1.257) * 0.12], undefined, 6);
          kit.ball(color === '#ffd23d' ? '#e8872a' : '#ffd23d', 0.08, [fx, y + 0.45, fz]);
        }
        break;
    }
  }
  return [...strips.values()].map((kit) => kit.build());
}

/** Berge und Wolken am Horizont. */
export function horizon(): Mesh {
  const kit = new Kit();
  const peak = (at: Spot, size: number, color: string): void => {
    kit.cone(color, size, size * 1.25, [at.x, size * 0.62, at.z], [0, size, 0], 7).cone('#ffffff', size * 0.33, size * 0.42, [at.x, size * 1.06, at.z], [0, size, 0], 7);
  };
  for (let i = 0; i < 9; i++) peak({ x: -92 + i * 23, z: BOUNDS.back - 34 - (i % 2) * 8 }, 20 + ((i * 5) % 9), i % 2 ? '#93a2cf' : '#a5b2da');
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) peak({ x: side * (98 + (i % 2) * 6), z: -70 + i * 26 }, 17 + i * 2, '#a5b2da');
  for (let i = 0; i < 22; i++) {
    const x = -90 + ((i * 47) % 180);
    const z = -96 + ((i * 31) % 110);
    const y = 17 + (i % 4) * 2.5;
    for (const [dx, dy, r] of [[-1.8, 0, 1.4], [0, 0.6, 1.9], [1.9, 0, 1.5]] as const) kit.ball('#ffffff', r, [x + dx, y + dy, z], [1.2, 0.7, 0.8]);
  }
  return kit.build();
}
