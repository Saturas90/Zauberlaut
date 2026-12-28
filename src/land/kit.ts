import { BoxGeometry, type BufferGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Euler, Float32BufferAttribute, Matrix4, Mesh, MeshLambertMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type Triple = readonly [number, number, number];

/** Baukasten: setzt einfache Körper zusammen und verschmilzt sie zu einem einzigen Netz. So bleibt das Zeichnen billig. */
export class Kit {
  private readonly parts: BufferGeometry[] = [];

  add(shape: BufferGeometry, color: string, at: Triple, turn: Triple = [0, 0, 0], scale: Triple = [1, 1, 1]): this {
    const part = shape.index ? shape.toNonIndexed() : shape;
    part.deleteAttribute('uv');
    part.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(...scale)));
    const { r, g, b } = new Color(color);
    const count = part.getAttribute('position').count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3);
    part.setAttribute('color', new Float32BufferAttribute(colors, 3));
    this.parts.push(part);
    return this;
  }

  box(color: string, size: Triple, at: Triple, turn?: Triple): this {
    return this.add(new BoxGeometry(...size), color, at, turn);
  }
  /** Kugel, mit `scale` auch Ei oder Scheibe. */
  ball(color: string, radius: number, at: Triple, scale?: Triple, turn?: Triple): this {
    return this.add(new SphereGeometry(radius, 16, 12), color, at, turn, scale);
  }
  cone(color: string, radius: number, height: number, at: Triple, turn?: Triple, sides = 14): this {
    return this.add(new ConeGeometry(radius, height, sides), color, at, turn);
  }
  tube(color: string, top: number, bottom: number, height: number, at: Triple, turn?: Triple, sides = 14): this {
    return this.add(new CylinderGeometry(top, bottom, height, sides), color, at, turn);
  }
  ring(color: string, radius: number, thick: number, at: Triple, turn?: Triple, arc = Math.PI * 2): this {
    return this.add(new TorusGeometry(radius, thick, 8, 20, arc), color, at, turn);
  }
  /** Stange von einem Punkt zum anderen. */
  rod(color: string, thick: number, from: Triple, to: Triple): this {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const way = b.clone().sub(a);
    const turn = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.clone().normalize()));
    const middle = a.add(b).multiplyScalar(0.5);
    return this.tube(color, thick, thick, way.length(), [middle.x, middle.y, middle.z], [turn.x, turn.y, turn.z], 8);
  }
  /** Augen mit Pupille, sie schauen nach vorn. */
  eyes(at: Triple, apart: number, radius: number): this {
    for (const side of [-1, 1]) {
      this.ball('#ffffff', radius, [at[0] + side * apart, at[1], at[2]], [1, 1, 0.6]);
      this.ball('#2a2146', radius * 0.55, [at[0] + side * apart, at[1], at[2] + radius * 0.42], [1, 1, 0.6]);
    }
    return this;
  }

  build(): Mesh {
    const merged = mergeGeometries(this.parts);
    for (const part of this.parts) part.dispose();
    return new Mesh(merged, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }));
  }
}
