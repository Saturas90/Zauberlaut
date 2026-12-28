import { Kit, type Triple } from './kit';

/** Ein Rätsel als kleine Szene in der Welt. Das vertauschte Ding steht als Bild darin. */
export interface Model {
  readonly base: (kit: Kit) => void;
  /** Nur solange es verzaubert ist, oder erst danach. */
  readonly before?: (kit: Kit) => void;
  readonly after?: (kit: Kit) => void;
  /** Mitte und Größe des Dings. */
  readonly thing: { readonly at: Triple; readonly size: number };
  /** Hier oben schwebt das Zeichen. */
  readonly top: number;
}

const WOOD = '#9b6236';
const STONE = '#c4bed4';
const HALF = Math.PI / 2;

const bird = (kit: Kit, [x, y, z]: Triple, color: string): void => {
  kit.ball(color, 0.2, [x, y, z], [1.3, 1, 1]).ball(color, 0.13, [x + 0.22, y + 0.14, z]).cone('#ffb02e', 0.05, 0.14, [x + 0.38, y + 0.14, z], [0, 0, -HALF]);
};

const sunflower = (kit: Kit, x: number, z: number, happy: boolean): void => {
  const h = happy ? 1.9 : 1.1;
  kit.rod(happy ? '#3f9c4b' : '#4c7a58', 0.06, [x, 0, z], [x, h, z]).ball(happy ? '#4fb85c' : '#4c7a58', 0.25, [x + 0.2, h * 0.45, z], [1, 0.3, 0.6]);
  const tilt = happy ? 0 : 1;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    kit.ball(happy ? '#ffc83d' : '#b38a3c', 0.17, [x + Math.cos(a) * 0.32, h + Math.sin(a) * 0.32 * (1 - tilt * 0.4), z + 0.1 + tilt * 0.15], [1, 1, 0.5]);
  }
  kit.ball('#7a4a26', 0.26, [x, h, z + 0.14 + tilt * 0.15], [1, 1, 0.6]);
};

const sheep = (kit: Kit, x: number, y: number, z: number): void => {
  for (const [dx, dy, r] of [[-0.3, 0, 0.32], [0, 0.12, 0.38], [0.3, 0, 0.32], [0, -0.1, 0.36]] as const) kit.ball('#ffffff', r, [x + dx, y + 0.65 + dy, z]);
  for (const dx of [-0.28, 0.28]) for (const dz of [-0.15, 0.15]) kit.tube('#4a4048', 0.05, 0.05, 0.4, [x + dx, y + 0.2, z + dz]);
  kit.ball('#5b5058', 0.22, [x + 0.6, y + 0.8, z + 0.1], [0.9, 1.1, 0.9]).eyes([x + 0.62, y + 0.86, z + 0.28], 0.08, 0.06);
};

export const MODELS: Readonly<Record<string, Model>> = {
  fisch: {
    thing: { at: [0, 1.15, 0.1], size: 2.1 },
    top: 3.4,
    base: (kit) => {
      kit.tube('#54b4ee', 2.5, 2.5, 0.12, [0, 0.06, 0], undefined, 32).tube('#8fd2f8', 1.5, 1.5, 0.13, [0.2, 0.07, 0.2], undefined, 28);
      for (let i = 0; i < 15; i++) {
        const a = (i / 15) * Math.PI * 2;
        kit.ball(i % 2 ? '#a9a3b8' : '#c4bfd0', 0.36, [Math.cos(a) * 2.55, 0.08, Math.sin(a) * 2.55], [1, 0.7, 0.9]);
      }
      kit.rod('#a86a3c', 0.05, [-2.7, 0.2, 0.2], [-1.6, 2.7, 0.2]).rod('#ffffff', 0.015, [-1.6, 2.7, 0.2], [-1.4, 0.2, 0.4]).ball('#ef4b4b', 0.13, [-1.4, 0.2, 0.4]);
      for (const x of [1.9, 2.1, 2.3]) kit.rod('#3f9c4b', 0.05, [x, 0, -1.4], [x + 0.1, 1.5, -1.4]).ball('#7a4a26', 0.1, [x + 0.1, 1.5, -1.4], [1, 2.4, 1]);
    },
    after: (kit) => {
      kit.ball('#ffd23d', 0.32, [1.5, 0.3, 1], [1.3, 0.8, 1]).ball('#ffd23d', 0.22, [1.8, 0.65, 1]).cone('#ff9a3d', 0.08, 0.2, [2.05, 0.62, 1], [0, 0, -HALF]);
    },
  },
  sonne: {
    thing: { at: [0, 4.1, 0], size: 2.6 },
    top: 6.1,
    base: () => undefined,
    before: (kit) => {
      for (const [x, y, z, r] of [[-2, 4.6, -0.8, 0.9], [-1.1, 5, -0.9, 1], [1.2, 5, -0.9, 1], [2.1, 4.6, -0.8, 0.9], [0, 5.3, -1, 1]] as const) kit.ball('#6b779f', r, [x, y, z], [1.2, 0.8, 0.8]);
      for (const x of [-1.6, 0, 1.6]) sunflower(kit, x, x === 0 ? 0.6 : 0.2, false);
    },
    after: (kit) => {
      for (const x of [-1.6, 0, 1.6]) sunflower(kit, x, x === 0 ? 0.6 : 0.2, true);
      bird(kit, [-2.3, 2.6, 0.4], '#4a9df0');
    },
  },
  nase: {
    thing: { at: [0, 2.75, 1.12], size: 0.95 },
    top: 5.4,
    base: (kit) => {
      kit.tube('#f4f9ff', 3.2, 3.4, 0.1, [0, 0.05, 0], undefined, 28).ball('#ffffff', 1.3, [0, 1.05, 0], [1, 0.9, 1]).ball('#ffffff', 1.05, [0, 2.75, 0]);
      kit.eyes([0, 3.15, 0.93], 0.36, 0.16).ring('#ef4b5f', 0.78, 0.16, [0, 1.98, 0], [HALF, 0, 0]).box('#ef4b5f', [0.34, 0.9, 0.14], [0.45, 1.5, 1.05], [-0.25, 0, 0.1]);
      kit.tube('#33345e', 1.05, 1.05, 0.12, [0, 3.62, 0]).tube('#454780', 0.68, 0.74, 0.95, [0, 4.1, 0]).tube('#ef4b5f', 0.75, 0.75, 0.2, [0, 3.76, 0]);
      for (const s of [-1, 1]) kit.rod(WOOD, 0.07, [s, 1.4, 0], [s * 2.2, 2.2, 0.2]).rod(WOOD, 0.05, [s * 1.8, 1.92, 0.1], [s * 2.1, 1.6, 0.2]);
      for (const y of [0.7, 1.1, 1.5]) kit.ball('#2a2146', 0.09, [0, y, 1.2 - Math.abs(y - 1) * 0.12]);
    },
    after: (kit) => {
      for (const s of [-1, 1]) kit.ball('#ff9a8a', 0.16, [s * 0.62, 2.6, 0.8], [1, 0.8, 0.5]);
    },
  },
  rose: {
    thing: { at: [0, 3.35, 0.1], size: 2 },
    top: 5,
    base: (kit) => {
      kit.tube('#d9774a', 1.15, 0.8, 1.2, [0, 0.6, 0]).tube('#ef8f5e', 1.3, 1.3, 0.34, [0, 1.25, 0]).tube('#6b4429', 1.1, 1.1, 0.1, [0, 1.4, 0]).rod('#3f9c4b', 0.12, [0, 1.3, 0], [0, 2.7, 0]);
      for (const s of [-1, 1]) kit.ball('#4fb85c', 0.55, [s * 0.55, 1.95 + s * 0.12, 0.1], [1.1, 0.28, 0.6], [0, 0, s * 0.5]);
    },
    after: (kit) => {
      kit.ball('#ffd23d', 0.18, [1.4, 3.5, 0.5], [1.4, 1, 1]).ball('#2a2146', 0.12, [1.62, 3.5, 0.5]).ball('#dff3ff', 0.14, [1.35, 3.72, 0.5], [0.7, 1.2, 0.4]);
    },
  },
  turm: {
    thing: { at: [0, 3.7, -0.3], size: 2.9 },
    top: 5.8,
    base: (kit) => {
      kit.box(STONE, [4.6, 2.3, 2.6], [0, 1.15, -0.4]);
      for (const x of [-2, -1, 0, 1, 2]) for (const z of [0.7, -1.5]) kit.box('#d6d1e2', [0.6, 0.5, 0.4], [x, 2.5, z]);
      kit.box('#7a4f2c', [1.1, 1.1, 0.1], [0, 0.55, 0.93]).tube('#7a4f2c', 0.55, 0.55, 0.1, [0, 1.1, 0.93], [HALF, 0, 0]);
      for (const [x, y] of [[-1.7, 0.6], [-1.2, 1.4], [1.3, 0.7], [1.8, 1.5], [-1.9, 1.8], [1.2, 1.9]] as const) kit.box('#a39cb8', [0.5, 0.12, 0.06], [x, y, 0.92]);
      for (const s of [-1, 1]) kit.tube(STONE, 0.6, 0.65, 2.9, [s * 2.3, 1.45, 0.8]).cone('#c2553f', 0.8, 1, [s * 2.3, 3.4, 0.8]);
    },
  },
  maus: {
    thing: { at: [1.35, 0.95, 0.2], size: 1.75 },
    top: 3.2,
    base: (kit) => {
      kit.ball('#f59f3a', 0.6, [-1.3, 0.9, 0], [1.5, 0.85, 0.85]).ball('#f7ab4f', 0.5, [-0.4, 1.35, 0.15]);
      for (const x of [-1.9, -0.8]) for (const z of [-0.25, 0.25]) kit.rod('#f59f3a', 0.12, [x, 0.6, z], [x + (z > 0 ? 0.25 : -0.25), 0.08, z]);
      kit.rod('#f59f3a', 0.1, [-2.1, 1, 0], [-2.6, 1.9, 0]).eyes([-0.33, 1.45, 0.58], 0.2, 0.12).ball('#ef6f8b', 0.07, [-0.33, 1.26, 0.66]);
      for (const x of [-0.68, -0.1]) kit.cone('#f59f3a', 0.18, 0.36, [x, 1.86, 0.12], undefined, 4);
      for (const x of [-1.7, -1.3, -0.95]) kit.ring('#c97518', 0.5, 0.05, [x, 0.92, 0], [0, HALF, 0]);
    },
    after: (kit) => {
      kit.box('#ffd23d', [0.6, 0.35, 0.4], [0.3, 0.18, 1]).ball('#e8a427', 0.07, [0.2, 0.2, 1.2]).ball('#e8a427', 0.06, [0.42, 0.28, 1.2]);
    },
  },
  wanne: {
    thing: { at: [0, 1.05, 1.1], size: 2.1 },
    top: 4.3,
    base: (kit) => {
      kit.ball('#f7b0c0', 1.15, [0, 1.2, -0.4], [1, 1.05, 0.9]).ball('#f9bccb', 0.95, [0, 2.6, -0.1]).ball('#ee8fa6', 0.36, [0, 2.45, 0.8], [1.2, 0.85, 0.6]).eyes([0, 2.85, 0.72], 0.34, 0.16);
      for (const s of [-1, 1]) kit.ball('#a9546c', 0.07, [s * 0.14, 2.45, 1.02]).cone('#ee8fa6', 0.34, 0.6, [s * 0.62, 3.4, -0.1], [0, 0, -s * 0.5], 5);
    },
    after: (kit) => {
      for (const [x, y, z, r] of [[-0.3, 3.5, 0, 0.3], [0.1, 3.65, 0, 0.36], [0.45, 3.5, 0, 0.26], [-1.5, 2.4, 0.6, 0.2], [1.6, 2.8, 0.4, 0.24], [1.3, 1.9, 1, 0.15]] as const) kit.ball('#f2fbff', r, [x, y, z]);
    },
  },
  kopf: {
    thing: { at: [0, 3.65, 0.1], size: 1.75 },
    top: 5.2,
    base: (kit) => {
      kit.tube(WOOD, 0.12, 0.12, 3, [0, 1.5, -0.1]).box('#d9534f', [1.5, 1.5, 0.7], [0, 2.1, 0]).box('#3f6fc4', [1.3, 0.7, 0.68], [0, 1.1, 0]).box('#ffd23d', [0.32, 0.3, 0.05], [0.3, 1, 0.36], [0, 0, 0.2]);
      for (const y of [1.7, 2.1, 2.5]) kit.box('#a83a3a', [1.53, 0.08, 0.72], [0, y, 0]);
      for (const s of [-1, 1]) {
        kit.rod('#d9534f', 0.27, [s * 0.7, 2.55, 0], [s * 1.8, 2.5, 0]);
        for (const y of [2.25, 2.5, 2.75]) kit.rod('#f0c04c', 0.05, [s * 1.8, 2.5, 0], [s * 2.25, y, 0.1]);
      }
      for (let i = 0; i < 18; i++) {
        const x = -2.4 + (i % 6) * 0.95;
        const z = -1.4 + Math.floor(i / 6) * 0.9;
        if (Math.abs(x) > 0.6 || z < -0.5) kit.rod('#d9a53a', 0.04, [x, 0, z], [x + 0.08, 1, z]).ball('#f0c04c', 0.12, [x + 0.08, 1.1, z], [1, 2, 1]);
      }
    },
    before: (kit) => {
      bird(kit, [-1.4, 2.95, 0], '#33345e');
      bird(kit, [1.3, 2.95, 0], '#33345e');
    },
  },
  tuch: {
    thing: { at: [0, 1.75, 0.15], size: 1.7 },
    top: 4.2,
    base: (kit) => {
      for (const s of [-1, 1]) kit.tube(WOOD, 0.1, 0.12, 3, [s * 2.4, 1.5, 0]).box(WOOD, [0.9, 0.14, 0.14], [s * 2.4, 2.8, 0]);
      kit.rod('#ffffff', 0.03, [-2.4, 2.75, 0.1], [2.4, 2.75, 0.1]);
      kit.box('#7a5bd6', [0.8, 1, 0.12], [-1.55, 2.15, 0.1]).box('#7a5bd6', [1.2, 0.35, 0.12], [-1.55, 2.45, 0.1]).box('#b7a4f2', [0.81, 0.12, 0.13], [-1.55, 1.95, 0.1]);
      kit.box('#4fbf67', [0.8, 0.35, 0.12], [1.55, 2.5, 0.1]);
      for (const s of [-1, 1]) kit.box('#4fbf67', [0.36, 0.6, 0.12], [1.55 + s * 0.22, 2.1, 0.1]);
      for (const x of [-1.8, -1.3, -0.45, 0.45, 1.3, 1.8]) kit.box('#e0a05c', [0.09, 0.32, 0.16], [x, 2.75, 0.14]);
      kit.tube('#d9a05c', 0.7, 0.55, 0.5, [0, 0.25, 0.9]);
    },
  },
  schuh: {
    thing: { at: [0.75, 0.75, 1.1], size: 1.5 },
    top: 6.8,
    base: (kit) => {
      for (const s of [-1, 1]) kit.tube('#7d5a3c', 0.42, 0.4, 1.7, [s * 0.6, 1, 0]).rod('#4fa36a', 0.32, [s * 1.1, 3.7, 0], [s * 1.6, 2, 0.2]).ball('#f3c39a', 0.32, [s * 1.62, 1.8, 0.25]);
      kit.ball('#f3c39a', 0.5, [-0.65, 0.22, 0.45], [0.9, 0.5, 1.5]).tube('#6b4a9c', 1, 1.15, 0.9, [0, 1.95, 0]).tube('#4fa36a', 0.95, 1.05, 1.9, [0, 3.1, 0]).tube('#2a2146', 1.08, 1.08, 0.24, [0, 2.3, 0]).box('#ffd23d', [0.4, 0.34, 0.1], [0, 2.3, 1.08]);
      kit.ball('#f3c39a', 1, [0, 4.75, 0]).ball('#a84a28', 1.04, [0, 5.05, -0.18], [1.02, 0.85, 1]).ball('#b5532f', 0.8, [0, 4.25, 0.38], [1.05, 0.8, 0.85]).eyes([0, 4.95, 0.88], 0.36, 0.16).ball('#eaa77c', 0.2, [0, 4.68, 1.02]).ball('#2a2146', 0.18, [0, 4.32, 1.02], [1.3, 0.7, 0.5]);
    },
  },
  bruecke: {
    thing: { at: [0, 1.15, 0.5], size: 2.6 },
    top: 3.6,
    base: (kit) => {
      kit.box('#54b4ee', [1.9, 0.08, 6], [0, 0.1, 0]);
      for (const s of [-1, 1]) {
        kit.box('#8f7a62', [1.5, 0.7, 2.2], [s * 1.75, 0.3, 0]).box('#e6d2a4', [1.5, 0.1, 1.5], [s * 1.75, 0.7, 0]);
        for (const z of [-2.4, -1.7, 1.7, 2.4]) kit.ball('#a9a3b8', 0.34, [s * 1.1, 0.12, z], [1, 0.7, 1]);
      }
      for (const [x, z] of [[-0.4, -1.8], [0.3, -0.6], [-0.2, 2.2]] as const) kit.box('#bfe6ff', [0.6, 0.02, 0.09], [x, 0.16, z]);
    },
    before: (kit) => { sheep(kit, -1.9, 0.75, -0.3); },
    after: (kit) => { sheep(kit, 1.9, 0.75, -0.3); },
  },
  glocke: {
    thing: { at: [0, 4, 0.7], size: 1.7 },
    top: 8.6,
    base: (kit) => {
      kit.box('#efe3cf', [2.8, 2.9, 2.6], [0, 1.45, -0.2]).box('#dccbb0', [3.1, 0.25, 2.9], [0, 2.95, -0.2]).box('#5a6fa8', [2.3, 2.1, 0.1], [0, 4.1, -1]);
      for (const x of [-1.2, 1.2]) for (const z of [0.9, -1.3]) kit.box('#efe3cf', [0.4, 2.2, 0.4], [x, 4.1, z]);
      kit.box('#dccbb0', [3.1, 0.25, 2.9], [0, 5.3, -0.2]).cone('#c2553f', 2.4, 2.4, [0, 6.6, -0.2], [0, Math.PI / 4, 0], 4);
      kit.tube('#ffffff', 0.55, 0.55, 0.1, [0, 1.9, 1.12], [HALF, 0, 0], 24).rod('#2a2146', 0.04, [0, 1.9, 1.2], [0, 2.25, 1.2]).rod('#2a2146', 0.04, [0, 1.9, 1.2], [0.25, 1.75, 1.2]);
      kit.box('#7a4f2c', [0.8, 1.1, 0.1], [0, 0.55, 1.12]).rod(WOOD, 0.08, [-1.2, 5, 0.5], [1.2, 5, 0.5]);
    },
  },
  fluegel: {
    thing: { at: [0.75, 2.75, 0.4], size: 2.3 },
    top: 5,
    base: (kit) => {
      kit.ball('#46bd9e', 1.15, [0.4, 1.25, -0.2], [1.2, 0.95, 0.9]).ball('#c8f0c0', 0.75, [0.1, 1.05, 0.45], [1, 1, 0.6]).rod('#46bd9e', 0.42, [-0.5, 1.6, 0], [-1.2, 2.7, 0.1]).ball('#52cbab', 0.72, [-1.4, 3, 0.15], [1.25, 0.9, 0.95]).ball('#52cbab', 0.46, [-2, 2.8, 0.25], [1.1, 0.8, 1]);
      kit.eyes([-1.3, 3.3, 0.68], 0.26, 0.19).ball('#2a7f6a', 0.06, [-2.3, 2.95, 0.6]).ball('#2a7f6a', 0.06, [-2, 2.95, 0.7]);
      for (const x of [-1.5, -1, -0.6]) kit.cone('#ff9a3d', 0.16, 0.45, [x, 3.72 - (x + 1.5) * 0.7, -0.05], [0, 0, -(x + 1.5) * 0.6]);
      for (const x of [-0.4, 1.1]) kit.tube('#3aa58a', 0.34, 0.4, 0.8, [x, 0.4, 0.3]);
      kit.rod('#3aa58a', 0.3, [1.4, 1, -0.3], [2.3, 0.7, -0.3]).rod('#3aa58a', 0.18, [2.3, 0.7, -0.3], [2.7, 1.4, -0.3]).cone('#ff9a3d', 0.3, 0.5, [2.75, 1.7, -0.3], undefined, 4);
    },
  },
  schluessel: {
    thing: { at: [0, 1.9, 1], size: 1.7 },
    top: 5.4,
    base: (kit) => {
      for (const [x, y, z, r] of [[-2.1, 1, -0.6, 1.4], [2.1, 1, -0.6, 1.4], [-1.6, 2.7, -0.8, 1.3], [1.6, 2.7, -0.8, 1.3], [0, 3.6, -0.9, 1.4]] as const) kit.ball('#8d9ac4', r, [x, y, z], [1, 1.1, 0.8]);
      kit.box('#c9c2d6', [3.1, 2.6, 0.5], [0, 1.3, 0.3]).tube('#c9c2d6', 1.55, 1.55, 0.5, [0, 2.6, 0.3], [HALF, 0, 0], 28);
      kit.box('#9b6236', [2.5, 2.6, 0.5], [0, 1.3, 0.42]).tube('#9b6236', 1.25, 1.25, 0.5, [0, 2.6, 0.42], [HALF, 0, 0], 28);
      for (const x of [-0.75, 0, 0.75]) kit.box('#7a4a26', [0.06, 3.4, 0.04], [x, 1.7, 0.68]);
      kit.box('#f2c45a', [1.6, 1.8, 0.1], [0, 1.9, 0.72]).box('#4a4a68', [2.4, 0.16, 0.08], [0, 0.6, 0.7]).box('#4a4a68', [2.4, 0.16, 0.08], [0, 3.05, 0.7]);
    },
  },
  schatz: {
    thing: { at: [0, 1.75, 0.2], size: 1.9 },
    top: 4.2,
    base: (kit) => {
      kit.box('#a9672c', [3, 1.2, 1.8], [0, 0.6, 0.2]).box('#4a2c18', [2.7, 0.1, 1.5], [0, 1.2, 0.2]).box('#e0a93a', [3.1, 0.2, 1.9], [0, 1.15, 0.2]).box('#4a2c18', [2.6, 0.12, 1.4], [0, 1.22, 0.2]);
      kit.box('#8a5023', [3, 1.7, 0.4], [0, 2, -0.95], [-0.25, 0, 0]).box('#4a2c18', [2.6, 1.4, 0.1], [0, 2, -0.72], [-0.25, 0, 0]);
      for (const s of [-1, 1]) kit.box('#e0a93a', [0.26, 1.22, 1.86], [s * 1, 0.6, 0.2]).box('#e0a93a', [0.26, 1.75, 0.44], [s * 1.37, 2, -0.93], [-0.25, 0, 0]);
      kit.box('#ffd23d', [0.5, 0.55, 0.14], [0, 1, 1.15]).ball('#2a2146', 0.1, [0, 1.02, 1.22]);
    },
    after: (kit) => {
      for (const [x, z] of [[-1.7, 1.2], [1.8, 1], [1.4, 1.6], [-1.3, 1.7]] as const) kit.tube('#ffd23d', 0.2, 0.2, 0.08, [x, 0.06, z]);
    },
  },
};

/** Zausel in echt: Körper, zwei Füße. Er schaut nach vorn (+z). */
export function zauselBody(): Kit {
  const kit = new Kit().ball('#35c2b6', 0.62, [0, 0.82, 0], [1, 1.08, 0.92]);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    kit.ball('#35c2b6', 0.22, [Math.cos(a) * 0.5, 0.45, Math.sin(a) * 0.44]);
  }
  kit.ball('#b9f1ea', 0.42, [0, 0.66, 0.3], [1, 1, 0.75]).eyes([0, 1.12, 0.5], 0.2, 0.17).ring('#2a2146', 0.12, 0.028, [0, 0.93, 0.585], [-0.1, 0, Math.PI], Math.PI);
  for (const s of [-1, 1]) kit.ball('#ff9f8d', 0.08, [s * 0.36, 0.95, 0.47], [1, 0.8, 0.5]);
  kit.rod('#27a59b', 0.09, [-0.55, 0.85, 0], [-0.82, 0.55, 0.12]).rod('#27a59b', 0.09, [0.55, 0.85, 0], [0.8, 1.05, 0.25]);
  kit.rod('#8a5434', 0.035, [0.82, 0.7, 0.3], [0.86, 1.75, 0.3]).ball('#ffd23d', 0.17, [0.86, 1.85, 0.3], [1, 1, 0.5]);
  for (let i = 0; i < 5; i++) {
    const a = HALF + (i / 5) * Math.PI * 2;
    kit.cone('#ffd23d', 0.09, 0.2, [0.86 + Math.cos(a) * 0.2, 1.85 + Math.sin(a) * 0.2, 0.3], [0, 0, a - HALF], 6);
  }
  kit.tube('#6a45c9', 0.74, 0.74, 0.07, [0, 1.36, -0.03], [-0.08, 0, 0], 22).cone('#6a45c9', 0.52, 1.05, [0, 1.86, -0.08], [-0.12, 0, 0], 18).ring('#ffd23d', 0.5, 0.06, [0, 1.42, -0.03], [HALF - 0.08, 0, 0]);
  return kit.ball('#ffd23d', 0.09, [0, 1.75, 0.27]).ball('#ffd23d', 0.09, [0.02, 1.8, -0.42]);
}
export const zauselFoot = (): Kit => new Kit().ball('#ff9a3d', 0.2, [0, 0, 0.1], [0.95, 0.55, 1.5]);

export function whirlwind(): Kit {
  const kit = new Kit();
  for (let i = 0; i < 6; i++) kit.ring(i % 2 ? '#97abdf' : '#c5d2f3', 0.14 + i * 0.1, 0.09, [Math.sin(i * 1.7) * 0.08, i * 0.2, Math.cos(i * 1.7) * 0.08], [HALF + 0.12 * Math.sin(i), 0, 0]);
  kit.eyes([0, 0.78, 0.5], 0.2, 0.15);
  return kit;
}
export function star(): Kit {
  const kit = new Kit().ball('#ffc83d', 0.3, [0, 0, 0], [1, 1, 0.6]);
  for (let i = 0; i < 5; i++) {
    const a = HALF + (i / 5) * Math.PI * 2;
    kit.cone('#ffd23d', 0.24, 0.5, [Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0], [0, 0, a - HALF], 8);
  }
  return kit;
}
