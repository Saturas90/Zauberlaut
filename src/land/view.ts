import { CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Fog, GreaterDepth, Group, HemisphereLight, Mesh, MeshBasicMaterial, type Object3D, PerspectiveCamera, PlaneGeometry, Raycaster, RingGeometry, Scene, Sphere, SRGBColorSpace, Vector2, Vector3, WebGLRenderer } from 'three';
import { svgDocument } from '../art/svg';
import { thingArt } from '../art/things';
import { type Puzzle, PUZZLES } from '../core/catalog';
import { besideOf, distance, frontOf, heightAt, reachedStation, type Spot, START, stationOf, step } from '../core/land';
import { MODELS, star, whirlwind, zauselBody, zauselFoot } from './models';
import { decor, ground, horizon } from './scenery';
import { Kit } from './kit';

export interface LandEvents {
  /** Zausel steht vor einem Rätsel oder vor keinem mehr. */
  readonly onReach: (id: string | null) => void;
  /** Ein Rätsel wurde angetippt, und Zausel ist dort angekommen. */
  readonly onEnter: (id: string) => void;
  readonly onStep: () => void;
}

/** Eine Stelle der Welt mit allem, was sich nach dem Lösen ändert. */
interface Station {
  readonly puzzle: Puzzle;
  readonly group: Group;
  readonly thing: Mesh<PlaneGeometry, MeshBasicMaterial>;
  readonly before: Object3D[];
  readonly after: Object3D[];
  solved: boolean;
}

const SKY = '#aee0ff';
/** Kamera hinter und über Zausel. Sie dreht sich nie, damit rechts immer rechts bleibt. */
const CAMERA = new Vector3(0, 6.3, 12);
const STEP_SECONDS = 0.05;
const FOOTSTEP_SECONDS = 0.3;
const SLOW_FRAME_SECONDS = 1 / 28;
const MIN_PIXEL_RATIO = 0.6;
/** Bis zu dieser Kantenlänge ist die Zeichenfläche quadratisch, damit das Drehen des Geräts hineinpasst. */
const LARGEST_SQUARE = 1400;
/** Näher als so liegt der Finger auf Zausel selbst, dann bleibt er stehen. */
const HOLD_STILL_PX = 34;
export const JUMP_MS = 750;

/** Zeichnet die Zauberwelt und bewegt Zausel. Rätsel und Knöpfe kennt sie nicht, sie meldet nur, was geschieht. */
export class LandView {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(50, 1, 0.5, 260);
  private readonly stations = new Map<string, Station>();
  private readonly zausel = new Group();
  private readonly figure = new Group();
  private readonly feet: Mesh[] = [];
  private readonly shadow: Mesh;
  private readonly goalRing: Mesh;
  private readonly beam: Mesh;
  private readonly arrow: Mesh;
  private readonly focus = new Vector3();

  private at: Spot = START;
  private keys: Spot = { x: 0, z: 0 };
  private goal: Spot | null = null;
  /** Soll Zausel am Ziel gleich ins Rätsel springen? */
  private goalStation: string | null = null;
  private pointer: { x: number; y: number } | null = null;
  private reached: string | null = null;
  private guide: string | null = null;
  private heading = 0;
  private striding = 0;
  private untilStep = 0;
  private stuck = 0;
  private time = 0;
  private last = 0;
  /** Größe der Zeichenfläche in CSS-Pixeln. */
  private surface = { width: 0, height: 0 };
  /** Anteil der vollen Auflösung, mit dem gezeichnet wird. */
  private quality = 1;
  /** Gleitender Mittelwert der Dauer eines Bildes. */
  private slowness = 0;
  private frame = 0;
  private jump: { readonly from: Vector3; readonly to: Vector3; readonly out: boolean; t: number } | null = null;
  private magic: { readonly station: Station; t: number } | null = null;
  private paused = false;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly events: LandEvents,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.scene.background = new Color(SKY);
    this.scene.fog = new Fog(SKY, 48, 150);
    const sun = new DirectionalLight('#fff4dc', 1.9);
    sun.position.set(-20, 40, 30);
    this.scene.add(new HemisphereLight('#ffffff', '#b7d8a4', 2.1), sun, ground(), horizon(), ...decor());

    for (const puzzle of PUZZLES) this.stations.set(puzzle.id, this.buildStation(puzzle));

    this.shadow = new Mesh(new CircleGeometry(0.75, 24).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#1e3240', transparent: true, opacity: 0.28, depthWrite: false }));
    this.goalRing = new Mesh(new RingGeometry(0.45, 0.7, 28).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false }));
    this.beam = new Mesh(new CylinderGeometry(1.1, 1.5, 16, 20, 1, true).translate(0, 8, 0), new MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: 0.24, depthWrite: false, side: DoubleSide, fog: false }));
    this.arrow = new Kit().cone('#ffc83d', 0.34, 0.75, [0, 0, 0], [Math.PI / 2, 0, 0], 4).build();
    this.scene.add(this.shadow, this.goalRing, this.beam, this.arrow);
    this.buildZausel();
    this.place(null);
  }

  // --- Aufbau ---------------------------------------------------------------

  private buildStation(puzzle: Puzzle): Station {
    const model = MODELS[puzzle.id];
    if (!model) throw new Error(`Kein 3D-Bild für "${puzzle.id}"`);
    const group = new Group();
    const spot = stationOf(puzzle.id);
    group.position.set(spot.x, heightAt(spot) - 0.05, spot.z);
    const base = new Kit();
    // Ein flacher Sockel, damit die Szene auch am Hang gerade steht.
    base.tube(puzzle.id === 'nase' ? '#f4f9ff' : puzzle.chapter === 3 ? '#8cc495' : '#a5dc7c', 3.1, 3.5, 0.5, [0, -0.22, 0], undefined, 32);
    model.base(base);
    const part = (build: ((kit: Kit) => void) | undefined): Object3D[] => {
      if (!build) return [];
      const kit = new Kit();
      build(kit);
      return [kit.build()];
    };
    const thing = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ transparent: true, alphaTest: 0.4, side: DoubleSide }));
    thing.position.set(...model.thing.at);
    thing.scale.setScalar(model.thing.size);
    const wind = whirlwind().build();
    const medal = star().build();
    wind.position.y = medal.position.y = model.top;
    const before = [...part(model.before), wind];
    const after = [...part(model.after), medal];
    group.add(base.build(), thing, ...before, ...after);
    this.scene.add(group);
    const station: Station = { puzzle, group, thing, before, after, solved: false };
    this.dress(station, false);
    return station;
  }

  private dress(station: Station, solved: boolean): void {
    station.solved = solved;
    for (const part of station.before) part.visible = !solved;
    for (const part of station.after) part.visible = solved;
    const word = solved ? station.puzzle.to.word : station.puzzle.from.word;
    void picture(word).then((map) => {
      // Inzwischen kann es schon wieder anders aussehen sollen.
      if (station.solved !== solved) return;
      station.thing.material.map = map;
      station.thing.material.needsUpdate = true;
    });
  }

  private buildZausel(): void {
    const body = zauselBody().build();
    this.figure.add(body);
    for (const side of [-1, 1]) {
      const foot = zauselFoot().build();
      foot.position.set(side * 0.26, 0.12, 0);
      this.feet.push(foot);
      this.figure.add(foot);
    }
    // Steht etwas vor ihm, bleibt er als Umriss sichtbar.
    const ghost = new MeshBasicMaterial({ color: '#7a5bd6', depthFunc: GreaterDepth, depthWrite: false, fog: false });
    for (const mesh of [body, ...this.feet]) {
      const outline = new Mesh(mesh.geometry, ghost);
      outline.renderOrder = 1;
      mesh.renderOrder = 2;
      mesh.add(outline);
    }
    this.zausel.scale.setScalar(1.15);
    this.zausel.add(this.figure);
    this.scene.add(this.zausel);
  }

  // --- Von außen ------------------------------------------------------------

  /** Zeigt den Spielstand. `guide` ist das Rätsel, zu dem Lichtsäule und Pfeil weisen. */
  update(solved: readonly string[], guide: string | null): void {
    for (const station of this.stations.values()) {
      const now = solved.includes(station.puzzle.id);
      if (now !== station.solved) this.dress(station, now);
    }
    this.guide = guide;
    this.beam.visible = this.arrow.visible = guide !== null;
    if (guide) this.beam.position.copy(this.ground(stationOf(guide)));
  }

  /** Stellt Zausel vor ein Rätsel, ohne Angabe auf den Startplatz. */
  place(id: string | null): void {
    this.at = id ? besideOf(id) : START;
    this.heading = id ? Math.PI : 0;
    this.stop();
    this.jump = null;
    this.focus.copy(this.ground(this.at));
    this.reached = null;
  }

  stop(): void {
    this.goal = this.goalStation = this.pointer = null;
    this.keys = { x: 0, z: 0 };
  }

  start(): void {
    if (this.frame) return;
    this.resize();
    // Schon ein Tipp vor dem ersten Bild muss wissen, wohin die Kamera schaut.
    this.shoot(0);
    this.last = performance.now();
    const loop = (now: number): void => {
      this.frame = requestAnimationFrame(loop);
      const seconds = Math.min(0.25, Math.max(0, (now - this.last) / 1000));
      this.keepSmooth(seconds);
      this.last = now;
      if (!this.paused) this.advance(seconds);
      this.renderer.render(this.scene, this.camera);
    };
    this.frame = requestAnimationFrame(loop);
  }

  /** Kommt das Gerät nicht mit, zeichnet es gröber: Flüssig laufen ist wichtiger als scharfe Kanten. */
  private keepSmooth(seconds: number): void {
    this.slowness += (seconds - this.slowness) * 0.08;
    const least = Math.min(1, MIN_PIXEL_RATIO / this.renderer.getPixelRatio());
    if (this.slowness < SLOW_FRAME_SECONDS || this.quality <= least) return;
    this.quality = Math.max(least, this.quality * 0.75);
    this.slowness = 0;
    this.resize();
  }

  halt(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.stop();
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) this.stop();
  }

  /** Der sichtbare Teil der Welt. Die Zeichenfläche selbst ragt darüber hinaus. */
  private frameBox(): DOMRect {
    return (this.canvas.parentElement ?? this.canvas).getBoundingClientRect();
  }

  /** Legt die Zeichenfläche an, groß genug für Hoch- und Querformat. Nur sehr große Bildschirme drehen sich nicht. */
  private allocate(width: number, height: number): void {
    const wide = Math.max(width, window.screen.width);
    const high = Math.max(height, window.screen.height);
    const side = Math.max(wide, high);
    this.surface = side <= LARGEST_SQUARE ? { width: side, height: side } : { width: wide, height: high };
    this.renderer.setSize(this.surface.width, this.surface.height);
    this.renderer.setScissorTest(true);
  }

  resize(): void {
    const { width, height } = this.frameBox();
    if (!width || !height) return;
    // Die Zeichenfläche bleibt, wie sie ist: WebKit zeigt sie nach einer Größenänderung womöglich nicht mehr an.
    // Gezeichnet wird nur in ihre linke untere Ecke, und die wird passend vergrößert.
    if (width > this.surface.width || height > this.surface.height) this.allocate(width, height);
    this.renderer.setViewport(0, 0, width * this.quality, height * this.quality);
    this.renderer.setScissor(0, 0, width * this.quality, height * this.quality);
    this.canvas.style.transform = `scale(${1 / this.quality})`;
    this.camera.aspect = width / height;
    // Im Hochformat weiter öffnen, damit links und rechts genug zu sehen ist.
    this.camera.fov = width < height ? 66 : 50;
    this.camera.updateProjectionMatrix();
  }

  /** Richtung aus der Tastatur, 0/0 heißt loslassen. */
  steer(direction: Spot): void {
    this.keys = direction;
    if (direction.x || direction.z) this.goal = this.goalStation = this.pointer = null;
  }

  /** Der Finger liegt hier auf dem Bildschirm: Zausel läuft ihm nach. */
  follow(point: { x: number; y: number }): void {
    this.pointer = { x: point.x, y: point.y };
    this.goal = this.goalStation = null;
  }

  /** Kurzer Tipp: bis dorthin laufen. Auf ein Rätsel getippt, springt Zausel dort hinein. */
  tap(point: { x: number; y: number }): void {
    this.pointer = null;
    const id = this.stationUnder(point);
    this.stuck = 0;
    if (id) {
      this.goalStation = id;
      this.goal = frontOf(id);
    } else {
      this.goalStation = null;
      this.goal = this.groundUnder(point);
    }
  }

  release(): void {
    this.pointer = this.goal = null;
  }

  /** Bogen vom Platz davor mitten ins Rätsel. */
  jumpIn(id: string): void {
    this.stop();
    const target = this.ground(stationOf(id));
    target.y += 1.4;
    this.heading = Math.PI;
    this.jump = { from: this.ground(this.at), to: target, out: false, t: 0 };
  }

  /** Und wieder heraus. Ist das Rätsel frisch gelöst, verwandelt sich die Stelle dabei. */
  jumpOut(id: string, fresh: boolean): void {
    this.place(id);
    this.heading = 0;
    const inside = this.ground(stationOf(id));
    inside.y += 1.4;
    this.jump = { from: inside, to: this.ground(this.at), out: true, t: 0 };
    const station = this.stations.get(id);
    if (fresh && station) {
      this.dress(station, false);
      this.magic = { station, t: 0 };
    }
  }

  // --- Nur zum Mitlesen in Tests ---------------------------------------------

  get spot(): Spot {
    return this.at;
  }

  shows(id: string): 'before' | 'after' {
    return this.stations.get(id)?.solved ? 'after' : 'before';
  }

  /** Wo das Rätsel gerade auf dem Bildschirm liegt, null außerhalb. */
  onScreen(id: string): { x: number; y: number } | null {
    const point = this.ground(stationOf(id));
    point.y += 1.2;
    point.project(this.camera);
    if (Math.abs(point.x) > 0.95 || Math.abs(point.y) > 0.9 || point.z > 1) return null;
    const box = this.frameBox();
    return { x: box.left + ((point.x + 1) / 2) * box.width, y: box.top + ((1 - point.y) / 2) * box.height };
  }

  // --- Bild für Bild ----------------------------------------------------------

  private advance(seconds: number): void {
    this.time += seconds;
    let moved = false;
    if (this.jump) this.fly(this.jump, seconds);
    else {
      for (let left = seconds; left > 0; left -= STEP_SECONDS) moved = this.walk(Math.min(STEP_SECONDS, left)) || moved;
      this.pose(moved, seconds);
      const reached = reachedStation(this.at);
      if (reached !== this.reached) {
        this.reached = reached;
        this.events.onReach(reached);
      }
      if (this.goalStation && this.goalStation === reached && distance(this.at, frontOf(reached)) < 1.6) {
        const id = this.goalStation;
        this.stop();
        this.events.onEnter(id);
      }
    }
    this.enliven(seconds);
    this.shoot(seconds);
  }

  private direction(): Spot {
    if (this.keys.x || this.keys.z) return this.keys;
    if (this.pointer) return this.towardsFinger(this.pointer);
    if (!this.goal) return { x: 0, z: 0 };
    const way = { x: this.goal.x - this.at.x, z: this.goal.z - this.at.z };
    const far = Math.hypot(way.x, way.z);
    if (far < 0.35) {
      this.goal = null;
      return { x: 0, z: 0 };
    }
    // Kurz vor dem Ziel langsamer, sonst zittert er darum herum.
    const speed = Math.min(1, far / 0.6) / far;
    return { x: way.x * speed, z: way.z * speed };
  }

  /** Liegt der Finger rechts von Zausel, läuft er nach rechts, darüber nach hinten: wie an einer unsichtbaren Leine. */
  private towardsFinger(point: { x: number; y: number }): Spot {
    const box = this.frameBox();
    const middle = this.ground(this.at);
    middle.y += 0.9;
    middle.project(this.camera);
    const x = point.x - box.left - ((middle.x + 1) / 2) * box.width;
    const z = point.y - box.top - ((1 - middle.y) / 2) * box.height;
    const far = Math.hypot(x, z);
    return far < HOLD_STILL_PX ? { x: 0, z: 0 } : { x: x / far, z: z / far };
  }

  private walk(seconds: number): boolean {
    const direction = this.direction();
    if (!direction.x && !direction.z) return false;
    const next = step(this.at, direction, seconds);
    const way = { x: next.x - this.at.x, z: next.z - this.at.z };
    const far = Math.hypot(way.x, way.z);
    // Kommt er seinem Ziel nicht mehr näher, bleibt er stehen statt auf der Stelle zu laufen.
    const closer = this.goal ? distance(this.at, this.goal) - distance(next, this.goal) : 1;
    this.stuck = closer > 0.02 * seconds ? 0 : this.stuck + seconds;
    if (this.stuck > 2.5) this.goal = this.goalStation = null;
    if (far < 0.002) return false;
    this.at = next;
    const wanted = Math.atan2(way.x, way.z);
    const turn = Math.atan2(Math.sin(wanted - this.heading), Math.cos(wanted - this.heading));
    this.heading += turn * Math.min(1, seconds * 12);
    return true;
  }

  private pose(moved: boolean, seconds: number): void {
    this.striding += ((moved ? 1 : 0) - this.striding) * Math.min(1, seconds * 12);
    const swing = Math.sin(this.time * 11);
    this.zausel.position.copy(this.ground(this.at));
    this.zausel.rotation.y = this.heading;
    this.zausel.scale.setScalar(1.15);
    this.figure.position.y = Math.abs(swing) * 0.16 * this.striding;
    this.figure.rotation.set(0.12 * this.striding, 0, swing * 0.07 * this.striding);
    this.figure.scale.y = 1 + Math.sin(this.time * 2.6) * 0.025 * (1 - this.striding);
    this.feet.forEach((foot, i) => {
      const side = i ? -1 : 1;
      foot.position.z = swing * side * 0.34 * this.striding;
      foot.position.y = 0.12 + Math.max(0, Math.cos(this.time * 11) * side) * 0.2 * this.striding;
    });
    this.shadow.position.copy(this.ground(this.at));
    this.shadow.position.y += 0.07;
    this.untilStep -= seconds;
    if (moved && this.untilStep <= 0) {
      this.untilStep = FOOTSTEP_SECONDS;
      this.events.onStep();
    }
  }

  private fly(jump: NonNullable<LandView['jump']>, seconds: number): void {
    jump.t = Math.min(1, jump.t + (seconds * 1000) / JUMP_MS);
    const { from, to, t, out } = jump;
    this.zausel.position.lerpVectors(from, to, t);
    this.zausel.position.y += Math.sin(t * Math.PI) * 2.6;
    this.zausel.rotation.y = this.heading + t * Math.PI * 2;
    this.zausel.scale.setScalar(1.15 * (out ? 0.3 + 0.7 * t : 1 - 0.85 * t ** 3));
    this.shadow.position.copy(this.ground({ x: this.zausel.position.x, z: this.zausel.position.z }));
    this.shadow.position.y += 0.07;
    if (t === 1 && out) this.jump = null;
  }

  private enliven(seconds: number): void {
    for (const { before, after, thing, puzzle, solved } of this.stations.values()) {
      const wind = before.at(-1);
      const medal = after.at(-1);
      const model = MODELS[puzzle.id];
      if (!wind || !medal || !model) continue;
      wind.rotation.y = Math.sin(this.time * 3 + model.top) * 0.7;
      wind.rotation.z = Math.sin(this.time * 4.3) * 0.12;
      wind.position.y = model.top + Math.sin(this.time * 2 + model.top) * 0.18;
      medal.rotation.y = Math.sin(this.time * 1.6 + model.top) * 0.8;
      const clear = !this.blocks(stationOf(puzzle.id));
      wind.visible = !solved && clear;
      medal.visible = solved && clear;
      thing.rotation.z = solved ? 0 : Math.sin(this.time * 2.4 + model.top) * 0.09;
      thing.position.y = model.thing.at[1] + (solved ? Math.abs(Math.sin(this.time * 2.2 + model.top)) * 0.1 : 0);
      thing.scale.setScalar(model.thing.size);
    }
    if (this.magic) {
      const { station } = this.magic;
      const was = this.magic.t;
      this.magic.t += seconds / 1.3;
      const t = this.magic.t;
      if (was < 0.5 && t >= 0.5) this.dress(station, true);
      const size = MODELS[station.puzzle.id]?.thing.size ?? 1;
      // Zusammenschnurren, umdrehen, groß wieder heraus.
      station.thing.scale.setScalar(size * Math.max(0.05, t < 0.5 ? 1 - t * 2 : Math.min(1.25, (t - 0.5) * 3) - Math.max(0, t - 0.92) * 3));
      station.thing.rotation.z = t * Math.PI * 4;
      if (t >= 1) this.magic = null;
    }
    this.goalRing.visible = this.goal !== null;
    if (this.goal) {
      this.goalRing.position.copy(this.ground(this.goal));
      this.goalRing.position.y += 0.12;
      this.goalRing.scale.setScalar(1 + Math.sin(this.time * 7) * 0.12);
    }
    if (this.guide) {
      const to = stationOf(this.guide);
      const far = distance(this.at, to);
      this.arrow.visible = far > 7 && !this.jump;
      const angle = Math.atan2(to.x - this.at.x, to.z - this.at.z);
      const reach = 1.75 + Math.sin(this.time * 5) * 0.15;
      this.arrow.position.copy(this.ground(this.at)).add(new Vector3(Math.sin(angle) * reach, 0.5, Math.cos(angle) * reach));
      this.arrow.rotation.y = angle;
      this.beam.rotation.y = this.time * 0.5;
      this.beam.visible = !this.blocks(to);
    }
  }

  /** Steht diese Stelle zwischen Kamera und Zausel? Dann würden Lichtsäule und Zeichen die Sicht verdecken. */
  private blocks({ x, z }: Spot): boolean {
    return Math.abs(x - this.at.x) < 6 && z > this.at.z + 2 && z < this.at.z + CAMERA.z + 3;
  }

  private shoot(seconds: number): void {
    const ease = Math.min(1, seconds * 6);
    this.focus.lerp(this.ground(this.at), ease);
    const near = this.jump && !this.jump.out ? 1 - this.jump.t * 0.45 : 1;
    this.camera.position.copy(this.focus).addScaledVector(CAMERA, near);
    this.camera.lookAt(this.focus.x, this.focus.y + 1.5, this.focus.z - 4.5);
    this.camera.updateMatrixWorld();
  }

  // --- Rechnen -----------------------------------------------------------------

  private ground(spot: Spot): Vector3 {
    return new Vector3(spot.x, heightAt(spot), spot.z);
  }

  private ray(point: { x: number; y: number }): Raycaster {
    const box = this.frameBox();
    const caster = new Raycaster();
    caster.setFromCamera(new Vector2(((point.x - box.left) / box.width) * 2 - 1, 1 - ((point.y - box.top) / box.height) * 2), this.camera);
    return caster;
  }

  private stationUnder(point: { x: number; y: number }): string | null {
    const { ray } = this.ray(point);
    let best: string | null = null;
    let least = 60;
    for (const { puzzle, group } of this.stations.values()) {
      const top = MODELS[puzzle.id]?.top ?? 3;
      for (const y of [1.4, top - 0.8]) {
        const hit = ray.intersectSphere(new Sphere(group.position.clone().add(new Vector3(0, y, 0)), 2), new Vector3());
        const far = hit?.distanceTo(ray.origin) ?? Infinity;
        if (far < least) {
          least = far;
          best = puzzle.id;
        }
      }
    }
    return best;
  }

  /** Der Punkt am Boden unter dem Finger. Zeigt er in den Himmel, gilt der Horizont in dieser Richtung. */
  private groundUnder(point: { x: number; y: number }): Spot {
    const { ray } = this.ray(point);
    const at = ray.origin.clone();
    for (let i = 0; i < 160; i++) {
      if (at.y <= heightAt({ x: at.x, z: at.z })) break;
      at.addScaledVector(ray.direction, 0.4);
    }
    return { x: at.x, z: at.z };
  }
}

const pictures = new Map<string, Promise<CanvasTexture>>();

/** Das Bild eines Dings als Aufsteller mit weißem Rand, wie aus Pappe ausgeschnitten. */
function picture(word: string): Promise<CanvasTexture> {
  let ready = pictures.get(word);
  if (!ready) pictures.set(word, (ready = drawPicture(word)));
  return ready;
}

async function drawPicture(word: string): Promise<CanvasTexture> {
  const SIZE = 256;
  const EDGE = 7;
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(svgDocument(thingArt(word), 2.2))}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const pen = canvas.getContext('2d');
  const inner = SIZE - EDGE * 4;
  if (pen) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      pen.drawImage(image, EDGE * 2 + Math.cos(a) * EDGE, EDGE * 2 + Math.sin(a) * EDGE, inner, inner);
    }
    pen.globalCompositeOperation = 'source-in';
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, SIZE, SIZE);
    pen.globalCompositeOperation = 'source-over';
    pen.drawImage(image, EDGE * 2, EDGE * 2, inner, inner);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
