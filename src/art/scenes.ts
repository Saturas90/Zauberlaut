import { curve, eye, INK } from './pic';

/**
 * Die Szenen der Rätsel. Gezeichnet wird in einem Quadrat von 600 × 600, das
 * immer ganz zu sehen ist. Himmel und Boden reichen weit darüber hinaus und
 * füllen jedes Bildschirmformat.
 */
export type Motion = 'sway' | 'bob' | 'hop' | 'swing' | 'float' | 'wave' | 'cross' | 'pulse' | 'run' | 'swim' | 'fly' | 'fall';

export interface Layer {
  readonly body: string;
  /** Nur vor oder nur nach der Lösung zu sehen. Ohne Angabe immer. */
  readonly when?: 'before' | 'after';
  readonly move?: Motion;
  /** Drehpunkt in Szenenkoordinaten. */
  readonly origin?: readonly [number, number];
  /** Liegt vor dem Ding statt dahinter. */
  readonly front?: boolean;
}

/** Mitte und Kantenlänge eines Dings in der Szene. */
export interface Place {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly turn?: number;
}

export interface Scene {
  readonly layers: readonly Layer[];
  readonly thing: Place;
  /** Andere Lage für einzelne Dinge, nach Wort. */
  readonly places?: Readonly<Record<string, Place>>;
  /** So bewegt sich das richtige Ding nach der Lösung. */
  readonly alive: Motion;
}

const ink = (d: string, width = 6, color = INK): string => curve(d, color, width);
const at = (x: number, y: number, scale: number, body: string): string => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
const smile = (x: number, y: number, r: number): string => ink(`M${x - r} ${y}C${x - r * 0.5} ${y + r * 0.8} ${x + r * 0.5} ${y + r * 0.8} ${x + r} ${y}`);
const frown = (x: number, y: number, r: number): string => ink(`M${x - r} ${y}C${x - r * 0.5} ${y - r * 0.7} ${x + r * 0.5} ${y - r * 0.7} ${x + r} ${y}`);

// --- Himmel und Boden -------------------------------------------------------

const sky = (top: string, bottom: string): string => `<rect x="-1500" y="-1300" width="3600" height="1400" fill="${top}"/><rect x="-1500" y="90" width="3600" height="150" fill="${top}"/><rect x="-1500" y="190" width="3600" height="300" fill="${bottom}"/><path d="M-1500 200C-1000 170 -600 230 -100 200S700 170 1100 205S1800 190 2100 200V170H-1500Z" fill="${top}"/>`;
const ground = (y: number, color: string, edge: string): string =>
  `<path d="M-1500 ${y}C-1000 ${y - 40} -600 ${y + 20} -200 ${y - 14}S400 ${y - 30} 800 ${y}S1600 ${y - 30} 2100 ${y}V2100H-1500Z" fill="${color}"/>` + curve(`M-1500 ${y}C-1000 ${y - 40} -600 ${y + 20} -200 ${y - 14}S400 ${y - 30} 800 ${y}S1600 ${y - 30} 2100 ${y}`, edge, 8);
const cloud = (x: number, y: number, s: number, color = '#fff'): string => at(x, y, s, `<path d="M-70 24C-96 22 -96 -8 -68 -10C-64 -36 -26 -42 -12 -22C6 -44 48 -34 48 -8C80 -12 88 22 60 24Z" fill="${color}"/>`);
const clouds = cloud(-420, 60, 1.2) + cloud(-110, -120, 0.9) + cloud(90, 60, 0.7) + cloud(560, 40, 1) + cloud(940, 90, 1.3) + cloud(420, -260, 1.2) + cloud(-300, -420, 1.3) + cloud(200, -520, 1);
const tuft = (x: number, y: number, color: string): string => curve(`M${x} ${y}L${x - 12} ${y - 24}M${x} ${y}V${y - 32}M${x} ${y}L${x + 12} ${y - 24}`, color, 6);
const flower = (x: number, y: number, petals: string, s = 1): string =>
  at(x, y, s, `${curve('M0 0V44', '#3f9c4b', 6)}<g fill="${petals}"><circle cx="0" cy="-14" r="10"/><circle cx="13" cy="-4" r="10"/><circle cx="8" cy="11" r="10"/><circle cx="-8" cy="11" r="10"/><circle cx="-13" cy="-4" r="10"/></g><circle r="8" fill="#ffd23d"/>`);
const tree = (x: number, y: number, s: number, leaf = '#4fae45', light = '#79cc62'): string =>
  at(x, y, s, `<path d="M-14 0L-8 -80H8L14 0Z" fill="#8a5434"/><circle cx="0" cy="-130" r="62" fill="${leaf}"/><circle cx="-44" cy="-100" r="40" fill="${leaf}"/><circle cx="44" cy="-100" r="40" fill="${leaf}"/><circle cx="-18" cy="-148" r="26" fill="${light}"/>`);
const cottage = (x: number, y: number, s: number, wall: string, roof: string): string =>
  at(x, y, s, `<rect x="-60" y="-80" width="120" height="80" fill="${wall}"/><path d="M-78 -76L0 -146L78 -76Z" fill="${roof}"/><rect x="-16" y="-46" width="32" height="46" rx="4" fill="#8a5434"/><rect x="-48" y="-60" width="24" height="24" fill="#cdeaff"/><rect x="24" y="-60" width="24" height="24" fill="#cdeaff"/>`);
const peak = (x: number, y: number, s: number, color: string): string => at(x, y, s, `<path d="M-200 0L0 -300L200 0Z" fill="${color}"/><path d="M-60 -210L0 -300L60 -210L34 -226L12 -200L-14 -226L-36 -200Z" fill="#fff"/>`);

const meadow =
  sky('#aee0ff', '#d9f3ff') + clouds + ground(330, '#a5dc7c', '#bdea96') + tree(-460, 350, 1.1) + tree(-250, 344, 0.8) + tree(890, 350, 1) + tree(1150, 360, 1.2);
const village =
  sky('#b5e3fb', '#e6f7ff') + clouds + ground(340, '#b4dd84', '#cbea9f') + cottage(-420, 350, 1.1, '#ffe7c2', '#d9654a') + cottage(-200, 342, 0.8, '#fff3da', '#5b8fd0') + cottage(860, 350, 1, '#ffe7c2', '#7a63c0') + cottage(1090, 360, 1.2, '#fff3da', '#d9654a') + tree(-600, 360, 1.1) + tree(720, 346, 0.7);
const mountains =
  sky('#b9d4fb', '#e8effd') + clouds + peak(-420, 400, 1.3, '#93a2cf') + peak(60, 390, 0.9, '#a8b5dc') + peak(560, 395, 1.1, '#93a2cf') + peak(1050, 400, 1.4, '#a8b5dc') + ground(370, '#8fc98a', '#a8dba0');

// --- Tiere und Helfer -------------------------------------------------------

const butterfly = (x: number, y: number, s: number, color: string): string =>
  at(x, y, s, `<path d="M0 0C-10 -34 -44 -34 -40 -8C-38 6 -16 6 0 0C-14 6 -28 24 -12 30C-2 32 0 12 0 0C0 12 2 32 12 30C28 24 14 6 0 0C16 6 38 6 40 -8C44 -34 10 -34 0 0Z" fill="${color}"/>${ink('M0 -8V20M0 -8L-8 -24M0 -8L8 -24', 5)}`);
const bird = (x: number, y: number, s: number, color: string): string =>
  at(x, y, s, `<path d="M-46 4C-30 -20 0 -26 20 -14C34 -14 40 -4 38 6C34 26 -10 32 -46 4Z" fill="${color}"/><path d="M38 -2L56 4L37 10Z" fill="#ffab2e"/><path d="M-6 -8C-22 -36 -40 -40 -52 -34C-46 -14 -26 4 -8 6Z" fill="#fff" fill-opacity=".55"/>${eye(26, -2, 4)}`);
const duck = (x: number, y: number, s: number): string =>
  at(x, y, s, `<path d="M-50 0C-56 -20 -40 -18 -30 -10H10C6 -40 20 -58 38 -56C58 -54 62 -34 52 -22C60 8 44 26 6 26H-20C-40 26 -48 14 -50 0Z" fill="#ffd23d"/><path d="M56 -42L76 -36L57 -28Z" fill="#ff8a3d"/><path d="M-24 0C-8 -8 12 -4 16 6C6 16 -14 16 -24 0Z" fill="#eeb01f"/>${eye(42, -40, 5)}`);
const bee = (x: number, y: number, s: number): string =>
  at(x, y, s, `<ellipse cx="-6" cy="-24" rx="12" ry="20" fill="#e2f3ff" stroke="#a8cbe6" stroke-width="3" transform="rotate(-20)"/><ellipse cx="12" cy="-24" rx="12" ry="20" fill="#e2f3ff" stroke="#a8cbe6" stroke-width="3" transform="rotate(15)"/><ellipse rx="30" ry="20" fill="#ffd23d"/><path d="M-12 -18V18M2 -20V20" stroke="${INK}" stroke-width="9"/>${eye(18, -3, 4)}${smile(19, 6, 5)}`);
const spark = (x: number, y: number, s: number, color = '#ffe27a'): string => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -20L5 -5L20 0L5 5L0 20L-5 5L-20 0L-5 -5Z" fill="${color}"/>`;
const heart = (x: number, y: number, s: number): string => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6C-6 -20 -28 -14 -22 4C-18 14 -6 20 0 28C6 20 18 14 22 4C28 -14 6 -20 0 -6Z" fill="#ff6f91"/>`;
const note = (x: number, y: number, s: number): string => at(x, y, s, `<ellipse cx="-10" cy="20" rx="13" ry="10" fill="#6a45c9"/><path d="M2 20V-26L24 -18V-4L2 -12" fill="#6a45c9" stroke="#6a45c9" stroke-width="4" stroke-linejoin="round"/>`);

// --- Kapitel 1: Wiese -------------------------------------------------------

const fisch: Scene = {
  thing: { x: 300, y: 345, size: 250 },
  alive: 'swim',
  layers: [
    {
      body:
        meadow +
        '<path d="M-1500 380C-900 350 -400 400 0 372S700 350 1100 380S1800 360 2100 380V640C1700 610 1200 650 800 620S100 640 -300 616S-1100 650 -1500 620Z" fill="#54b4ee"/><path d="M-1500 380C-900 350 -400 400 0 372S700 350 1100 380S1800 360 2100 380V400C1700 380 1200 420 800 392S100 400 -300 412S-1100 380 -1500 404Z" fill="#8fd2f8"/>' +
        '<ellipse cx="62" cy="372" rx="46" ry="24" fill="#a9a3b8"/><ellipse cx="548" cy="366" rx="54" ry="26" fill="#a9a3b8"/><ellipse cx="540" cy="358" rx="38" ry="14" fill="#c4bfd0"/>',
    },
    { body: `${ink('M-60 330L30 120', 9, '#a86a3c')}${ink('M30 120C70 160 90 260 96 400', 2.5, '#fff')}<circle cx="96" cy="404" r="11" fill="#ef4b4b"/><path d="M85 404A11 11 0 0 0 107 404Z" fill="#fff"/>`, move: 'bob' },
    {
      front: true,
      body:
        '<path d="M-1500 470C-900 446 -400 480 0 462S500 446 700 460S1800 450 2100 470V640C1700 610 1200 650 800 620S100 640 -300 616S-1100 650 -1500 620Z" fill="#54b4ee" fill-opacity=".78"/>' +
        curve('M40 500C70 486 90 514 120 500M250 530C280 516 300 544 330 530M440 496C470 482 490 510 520 496M-200 520C-170 506 -150 534 -120 520M700 520C730 506 750 534 780 520', '#bfe6ff', 7) +
        '<path d="M-1500 606C-900 630 -400 590 0 612S700 636 1100 606S1800 630 2100 606V2100H-1500Z" fill="#8fd069"/>' + tuft(60, 640, '#5fa846') + tuft(480, 650, '#5fa846') + tuft(-160, 660, '#5fa846') + tuft(760, 650, '#5fa846'),
    },
    { front: true, when: 'after', move: 'bob', body: `${duck(520, 470, 0.9)}<g fill="#fff" fill-opacity=".85"><circle cx="190" cy="400" r="10"/><circle cx="172" cy="372" r="7"/><circle cx="182" cy="348" r="5"/></g>` },
    { front: true, when: 'after', move: 'fly', body: butterfly(130, 180, 1, '#ff9a3d') + butterfly(480, 150, 0.8, '#a24de8') },
  ],
};

const sunflower = (x: number, y: number, s: number, up: boolean): string =>
  up
    ? at(x, y, s, `${curve('M0 0V-130', '#3f9c4b', 10)}<path d="M0 -50C-30 -80 -50 -60 -54 -50C-36 -36 -14 -36 0 -50M0 -36C30 -66 50 -46 54 -36C36 -22 14 -22 0 -36" fill="#4fb85c"/><g fill="#ffc83d">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="0" cy="-182" rx="14" ry="24" transform="rotate(${a} 0 -152)"/>`).join('')}</g><circle cx="0" cy="-152" r="26" fill="#8a5434"/>${eye(-9, -156, 4)}${eye(9, -156, 4)}${smile(0, -146, 9)}`)
    : at(x, y, s, `${curve('M0 0C0 -60 -4 -110 24 -112C44 -112 46 -96 46 -84', '#3a7d58', 10)}<path d="M0 -40C-24 -46 -44 -28 -46 -14C-28 -10 -8 -20 0 -40" fill="#3f8a60"/><g fill="#c99a3d">${[-60, -20, 20, 60].map((a) => `<ellipse cx="46" cy="-34" rx="12" ry="22" transform="rotate(${a} 46 -62)"/>`).join('')}</g><circle cx="46" cy="-64" r="24" fill="#6e4a35"/>${ink('M34 -62H42M50 -62H58', 4)}${frown(46, -48, 7)}`);

const sonne: Scene = {
  thing: { x: 300, y: 190, size: 270 },
  alive: 'pulse',
  layers: [
    { body: meadow },
    { when: 'before', body: `<rect x="-1500" y="-1300" width="3600" height="3400" fill="#26305e" fill-opacity=".62"/>${cloud(60, 90, 1.1, '#6b779f')}${cloud(560, 130, 1.2, '#6b779f')}${cloud(-260, 40, 1.4, '#5d6891')}${cloud(880, 60, 1.4, '#5d6891')}` },
    { when: 'before', move: 'sway', origin: [300, 560], body: sunflower(90, 560, 1.15, false) + sunflower(270, 580, 1, false) + sunflower(460, 560, 1.15, false) },
    { when: 'before', move: 'bob', body: at(300, 190, 1, curve('M0 -400V-134', '#4a4358', 6)) },
    { when: 'after', move: 'sway', origin: [300, 560], body: sunflower(90, 560, 1.15, true) + sunflower(290, 580, 1, true) + sunflower(490, 560, 1.15, true) },
    { when: 'after', move: 'fly', body: bird(80, 300, 0.9, '#4a9df0') + bird(520, 330, 0.8, '#ef6f8b') },
  ],
};

const snowman =
  '<ellipse cx="300" cy="590" rx="210" ry="34" fill="#b9cdee"/><circle cx="300" cy="500" r="122" fill="#fff" stroke="#c6d6f2" stroke-width="6"/><circle cx="300" cy="268" r="148" fill="#fff" stroke="#c6d6f2" stroke-width="6"/>' +
  `<g fill="${INK}"><circle cx="300" cy="470" r="10"/><circle cx="300" cy="512" r="10"/><circle cx="300" cy="554" r="10"/></g><path d="M196 392C240 424 360 424 404 392L398 430C350 452 250 452 202 430Z" fill="#ef4b5f"/><path d="M356 428L372 520H408L392 420Z" fill="#d43a4e"/>` +
  `<path d="M212 142L222 34H378L388 142Z" fill="#454780"/><path d="M216 108H384L388 142H212Z" fill="#ef4b5f"/><rect x="170" y="134" width="260" height="22" rx="11" fill="#33345e"/>`;
const winter =
  sky('#bcd9f7', '#e4f1fd') + clouds + ground(400, '#f4f9ff', '#d5e4f8') + at(-330, 420, 1, tree(0, 0, 1, '#e8f2ff', '#fff')) + tree(900, 420, 1.1, '#e8f2ff', '#fff') + tree(-560, 430, 1.2, '#dbe8fb', '#fff') + '<path d="M-1500 560C-800 530 -300 590 300 560S1500 590 2100 560V2100H-1500Z" fill="#e6effc"/>';

const nase: Scene = {
  thing: { x: 300, y: 285, size: 150 },
  alive: 'pulse',
  layers: [
    { body: winter + ink('M190 470L70 400M100 418L70 440M112 424L104 392M410 470L530 400M500 418L530 440M488 424L496 392', 10, '#8a5434') + snowman + eye(238, 212, 15) + eye(362, 212, 15) },
    { when: 'before', body: `${frown(300, 384, 40)}${ink('M212 188L250 172M388 188L350 172', 8)}` },
    { when: 'after', body: `${ink('M236 356C262 398 338 398 364 356', 9)}<g fill="#ff9a8a" opacity=".6"><circle cx="206" cy="300" r="20"/><circle cx="394" cy="300" r="20"/></g>` },
    { when: 'after', move: 'fly', front: true, body: bird(90, 330, 1, '#ef6f5b') + bird(520, 120, 0.8, '#4a9df0') },
    { when: 'after', move: 'fall', front: true, body: [[-200, 60], [-60, 200], [40, 40], [130, 180], [470, 60], [560, 230], [680, 90], [820, 200], [-340, 180], [240, 0]].map(([x = 0, y = 0]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff"/>`).join('') },
  ],
};

const rose: Scene = {
  thing: { x: 300, y: 185, size: 230 },
  places: { Rose: { x: 304, y: 200, size: 260 } },
  alive: 'sway',
  layers: [
    { body: `${meadow}${flower(-120, 480, '#fff', 1.3)}${flower(700, 470, '#fff', 1.3)}${flower(860, 520, '#8fc4ff', 1.4)}${flower(-300, 540, '#8fc4ff', 1.4)}` },
    { body: `${curve('M300 540C290 460 306 380 300 296', '#3f9c4b', 16)}<path d="M298 430C250 370 190 380 176 396C200 440 258 452 298 430ZM302 380C346 316 408 326 422 344C398 388 342 402 302 380Z" fill="#4fb85c"/>${curve('M296 428C256 408 224 400 196 400M306 378C344 358 376 350 402 348', '#3a9648', 5)}` },
    { front: true, body: '<path d="M196 500H404L384 640H216Z" fill="#d9774a"/><path d="M184 484H416V524H184Z" fill="#ef8f5e" /><path d="M340 524H400L384 640H330Z" fill="#c2643b"/>' + tuft(70, 620, '#5fa846') + tuft(520, 630, '#5fa846') },
    { front: true, when: 'before', move: 'float', body: bee(110, 250, 1.1) + at(150, 190, 1, `${ink('M0 -20C0 -44 34 -44 30 -20C28 -6 12 -8 12 8', 7)}<circle cx="12" cy="24" r="5" fill="${INK}"/>`) },
    { front: true, when: 'after', move: 'fly', body: bee(120, 220, 1.1) + butterfly(500, 170, 1, '#5fb8f0') + heart(180, 130, 0.8) },
  ],
};

const bricks = (x: number, y: number, w: number, rows: number): string => {
  let d = '';
  for (let row = 0; row < rows; row++) for (let i = row % 2 ? 30 : 0; i < w - 50; i += 110) d += `M${x + i + 14} ${y + row * 50}H${x + i + 54}`;
  return curve(d, '#8a83a3', 6);
};
const turm: Scene = {
  thing: { x: 300, y: 215, size: 330 },
  places: { Wurm: { x: 300, y: 215, size: 280 } },
  alive: 'pulse',
  layers: [
    { body: `${meadow}<path d="M-1500 460C-900 420 -300 440 300 430S1500 440 2100 460V2100H-1500Z" fill="#94d070"/>` },
    {
      front: true,
      body:
        '<path d="M60 330H100V360H140V330H180V360H220V330H260V360H340V330H380V360H420V330H460V360H500V330H540V600H60Z" fill="#c4bed4"/><path d="M440 360H460V330H500V330H540V600H440Z" fill="#aea7c2"/>' +
        `${bricks(80, 400, 170, 4)}${bricks(380, 400, 170, 4)}<path d="M238 600V500A62 62 0 0 1 362 500V600Z" fill="#7a4f2c"/>${curve('M270 460V600M300 440V600M330 460V600', '#5f3b20', 6)}<path d="M238 600V500A62 62 0 0 1 362 500V600" fill="none" stroke="#8a83a3" stroke-width="10"/>` +
        '<path d="M-1500 596C-900 570 -300 610 300 596S1500 574 2100 596V2100H-1500Z" fill="#83c45f"/><path d="M240 600H360L400 900H200Z" fill="#e6d2a4"/>',
    },
    { front: true, when: 'after', move: 'hop', body: at(120, 300, 1, `<circle r="30" fill="#f6c9a4"/><path d="M-28 -14L-34 -52L-14 -34L0 -58L14 -34L34 -52L28 -14Z" fill="#ffc83d" stroke="#d9921c" stroke-width="3"/><path d="M-28 10C-20 50 20 50 28 10C14 24 -14 24 -28 10Z" fill="#fff"/>${eye(-10, 0, 4)}${eye(10, 0, 4)}<circle cy="9" r="5" fill="#ef8f7a"/>`) },
    { front: true, when: 'after', move: 'pulse', origin: [300, 200], body: spark(90, 90, 1.3) + spark(500, 110, 1.6) + spark(460, 250, 0.9, '#ff8fb1') + spark(130, 200, 0.8, '#8fd3ff') },
  ],
};

// --- Kapitel 2: Dorf --------------------------------------------------------

const catBody =
  `${curve('M-120 -20C-170 -40 -176 -100 -140 -116', '#f59f3a', 22)}<path d="M-120 -40C-110 -80 40 -86 80 -50C100 -20 80 30 40 30H-80C-116 30 -130 0 -120 -40Z" fill="#f59f3a"/>${curve('M-90 10L-130 66M-66 20L-40 76M34 20L10 76M56 14L104 62', '#f59f3a', 24)}` +
  `${curve('M-70 -68L-62 -36M-36 -74L-30 -42M-2 -74L2 -42', '#c97518', 10)}<path d="M60 -130L92 -112H128L162 -132V-64C162 -34 140 -20 110 -20S58 -34 58 -64Z" fill="#f7ab4f"/><path d="M70 -112L88 -100L72 -88ZM152 -114L134 -100L150 -88Z" fill="#ffc9c9"/>${eye(92, -70, 8)}${eye(132, -70, 8)}<path d="M104 -54H120L112 -45Z" fill="#e4576e"/>${curve('M74 -48L46 -52M74 -40L48 -34M150 -48L178 -52M150 -40L176 -34', '#fff', 4)}`;
const maus: Scene = {
  thing: { x: 455, y: 400, size: 220 },
  places: { Maus: { x: 455, y: 410, size: 200 } },
  alive: 'hop',
  layers: [
    { body: `${village}<path d="M-1500 500C-900 470 -300 510 300 496S1500 470 2100 500V640C1500 620 900 650 300 630S-900 650 -1500 630Z" fill="#e9d6a8"/>` },
    { when: 'before', move: 'run', body: at(150, 440, 1, `${catBody}${smile(112, -40, 12)}`) + curve('M-40 380H-90M-50 430H-120M-40 480H-90', '#fff', 8) },
    { when: 'before', move: 'run', body: curve('M344 350H316M344 400H306M344 450H316', '#fff', 8) },
    { when: 'after', move: 'hop', body: at(150, 440, 1, `${catBody}<path d="M98 -44H126C124 -28 100 -28 98 -44Z" fill="${INK}"/>`) },
    { front: true, when: 'after', move: 'pulse', origin: [320, 250], body: `${heart(310, 270, 1.3)}<path d="M330 520L420 480V540L330 560Z" fill="#ffd23d"/><path d="M330 520L420 480L396 470L330 500Z" fill="#ffe99a"/><g fill="#e8a427"><circle cx="360" cy="535" r="8"/><circle cx="396" cy="520" r="9"/></g>` },
  ],
};

const pig = (mouth: string): string =>
  `<path d="M190 150C160 110 176 76 200 80C224 86 236 106 240 126ZM410 150C440 110 424 76 400 80C376 86 364 106 360 126Z" fill="#ee8fa6"/><ellipse cx="300" cy="340" rx="110" ry="130" fill="#f7b0c0"/><circle cx="300" cy="210" r="112" fill="#f9bccb"/><ellipse cx="300" cy="236" rx="46" ry="34" fill="#ee8fa6"/><ellipse cx="284" cy="236" rx="8" ry="12" fill="#a94d66"/><ellipse cx="316" cy="236" rx="8" ry="12" fill="#a94d66"/>${eye(252, 186, 13)}${eye(348, 186, 13)}${mouth}`;
const wanne: Scene = {
  thing: { x: 300, y: 430, size: 290 },
  places: { Wanne: { x: 300, y: 450, size: 400 }, Kanne: { x: 300, y: 445, size: 280 }, Tanne: { x: 300, y: 420, size: 300 } },
  alive: 'bob',
  layers: [
    { body: `${village}<path d="M-1500 500C-900 470 -300 510 300 496S1500 470 2100 500V2100H-1500Z" fill="#9ccf73"/><ellipse cx="300" cy="575" rx="260" ry="34" fill="#83b85e"/>` },
    { when: 'before', move: 'sway', origin: [300, 400], body: pig(frown(300, 296, 26)) },
    { when: 'after', move: 'bob', body: `${pig(`<path d="M262 280H338C334 316 266 316 262 280Z" fill="#a9324f"/>`)}<g fill="#fff"><circle cx="270" cy="100" r="26"/><circle cx="304" cy="86" r="32"/><circle cx="338" cy="102" r="24"/></g>` },
    { front: true, when: 'after', move: 'float', body: [[110, 300, 26], [70, 220, 18], [150, 190, 14], [490, 300, 28], [540, 210, 18], [470, 170, 14]].map(([x = 0, y = 0, r = 0]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9f2ff" fill-opacity=".8" stroke="#8cc9ee" stroke-width="4"/><path d="M${x - r * 0.5} ${y - r * 0.2}A${r * 0.6} ${r * 0.6} 0 0 1 ${x} ${y - r * 0.6}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('') },
  ],
};

const crow = (x: number, y: number, s: number): string =>
  at(x, y, s, `<path d="M-60 20L-30 -6C-20 -40 20 -50 40 -30L70 -22L42 -10C44 24 0 36 -26 20Z" fill="#33345e"/><path d="M-20 0C-6 -14 16 -10 20 4C8 18 -10 16 -20 0Z" fill="#4d4f86"/><circle cx="30" cy="-24" r="7" fill="#fff"/><circle cx="32" cy="-24" r="3.500" fill="${INK}"/>${ink('M-6 24V42M10 24V42', 4, '#ffab2e')}`);
const wheat = (x: number, y: number): string => at(x, y, 1, `${curve('M0 0V-90', '#d9a53a', 6)}<g fill="#f0c04c"><ellipse cx="0" cy="-104" rx="9" ry="18"/><ellipse cx="-11" cy="-84" rx="7" ry="14" transform="rotate(-24 -11 -84)"/><ellipse cx="11" cy="-84" rx="7" ry="14" transform="rotate(24 11 -84)"/></g>`);
const field = [-420, -330, -240, -150, -60, 30, 110, 480, 560, 650, 740, 830, 920].map((x, i) => wheat(x, 590 + (i % 2) * 26)).join('');
const kopf: Scene = {
  thing: { x: 300, y: 176, size: 210 },
  alive: 'sway',
  layers: [
    { body: `${village}<path d="M-1500 480C-900 450 -300 490 300 476S1500 450 2100 480V2100H-1500Z" fill="#e6c25c"/>` },
    {
      body:
        `<rect x="288" y="250" width="24" height="370" fill="#8a5434"/>${ink('M90 330H510', 18, '#8a5434')}${curve('M90 330L56 306M90 330L50 330M90 330L56 354M510 330L544 306M510 330L550 330M510 330L544 354', '#f0c04c', 9)}` +
        '<path d="M120 296H480V364H400V500H200V364H120Z" fill="#d9534f"/><path d="M120 330H480M160 296V364M440 296V364M240 296V500M360 296V500M200 420H400M200 470H400" stroke="#a83a3a" stroke-width="8" opacity=".55"/><path d="M200 490H400L410 590H320L300 530L280 590H190Z" fill="#4a72c0"/><rect x="216" y="540" width="40" height="34" fill="#ffc83d"/><path d="M262 276H338L324 316H276Z" fill="#f0c04c"/>',
    },
    { when: 'before', move: 'bob', body: crow(150, 266, 1.1) + `<g transform="translate(600 0) scale(-1 1)">${crow(150, 266, 1.1)}</g>` },
    { front: true, when: 'after', move: 'fly', body: crow(40, 120, 0.9) + crow(520, 90, 0.8) },
    { front: true, body: field },
    { front: true, when: 'after', move: 'pulse', origin: [300, 170], body: spark(140, 210, 1.1) + spark(470, 200, 1.3) },
  ],
};

const peg = (x: number, y: number): string => `<rect x="${x - 8}" y="${y - 26}" width="16" height="52" rx="5" fill="#e0a05c"/><path d="M${x - 8} ${y - 4}H${x + 8}" stroke="#a9672c" stroke-width="5"/>`;
const shirt = '<path d="M-60 -10L-100 30L-74 60L-54 44V120H54V44L74 60L100 30L60 -10H26C16 10 -16 10 -26 -10Z" fill="#7a5bd6"/><path d="M-54 70H54M-54 96H54" stroke="#b7a4f2" stroke-width="10"/>';
const shorts = '<path d="M-54 0H54L64 96H12L0 50L-12 96H-64Z" fill="#4fbf67"/><path d="M-54 0H54V16H-54Z" fill="#3a9c55"/>';
const tuch: Scene = {
  thing: { x: 300, y: 330, size: 240 },
  places: { Tuch: { x: 300, y: 325, size: 270 } },
  alive: 'wave',
  layers: [
    { body: `${village}<path d="M-1500 520C-900 490 -300 530 300 516S1500 490 2100 520V2100H-1500Z" fill="#9ccf73"/>${ink('M-40 580V170M640 580V170', 20, '#a86a3c')}${ink('M-80 190H0M600 190H680', 14, '#a86a3c')}${ink('M-40 190C140 226 460 226 640 190', 6, '#fff')}` },
    { move: 'wave', origin: [300, 200], body: `${at(66, 226, 0.85, shirt)}${at(536, 226, 0.9, shorts)}${peg(30, 216)}${peg(104, 220)}${peg(500, 220)}${peg(572, 214)}` },
    { front: true, body: peg(226, 226) + peg(374, 226) },
    { front: true, body: '<path d="M196 600C196 560 404 560 404 600L390 650H210Z" fill="#d9a05c"/><path d="M200 612H400M206 632H394" stroke="#b67a3c" stroke-width="7"/>' },
    { front: true, when: 'after', move: 'float', body: curve('M40 110C90 80 130 140 180 110M360 90C410 60 450 120 500 90M420 420C450 400 480 440 520 420', '#fff', 9) },
    { front: true, when: 'after', move: 'fly', body: butterfly(130, 420, 0.9, '#ff9a3d') },
  ],
};

const giant = (face: string): string =>
  '<path d="M196 300H404L420 440H180Z" fill="#6b4a9c"/><path d="M190 420H300V560H200ZM300 420H410L404 540H310Z" fill="#7d5a3c"/><path d="M176 130C130 200 120 300 140 330H190L200 180ZM424 130C470 200 480 300 460 330H410L400 180Z" fill="#4fa36a"/><circle cx="160" cy="344" r="28" fill="#f3c39a"/><circle cx="440" cy="344" r="28" fill="#f3c39a"/><path d="M190 120H410L424 320H176Z" fill="#5fb878"/><path d="M178 300H422V330H178Z" fill="#5f3b20"/><rect x="280" y="296" width="40" height="38" rx="5" fill="#ffc83d"/>' +
  `<circle cx="300" cy="40" r="104" fill="#f3c39a"/><circle cx="194" cy="46" r="20" fill="#f3c39a"/><circle cx="406" cy="46" r="20" fill="#f3c39a"/><path d="M196 20C190 -60 250 -92 300 -88S410 -60 404 20C380 -10 370 -30 350 -40C310 -20 260 -24 240 -36C226 -16 212 4 196 20Z" fill="#b8562a"/><path d="M200 70C204 150 250 176 300 176S396 150 400 70C380 100 350 96 300 96S220 100 200 70Z" fill="#b8562a"/><ellipse cx="300" cy="62" rx="18" ry="14" fill="#e59a72"/>${face}`;
const bareFoot = `<path d="M196 540H284V580C284 604 262 612 230 612H150C124 612 118 588 140 578C166 570 190 566 196 540Z" fill="#f3c39a"/><g fill="#f9d6b8"><ellipse cx="132" cy="594" rx="13" ry="15"/><ellipse cx="152" cy="600" rx="10" ry="12"/><ellipse cx="170" cy="603" rx="9" ry="10"/><ellipse cx="186" cy="605" rx="8" ry="9"/></g><path d="M214 566L244 580M220 584L238 562" stroke="#ffd9a0" stroke-width="12" stroke-linecap="round"/>`;
/** Der Riese passt so auch im Querformat vom Scheitel bis zur Sohle ins Bild. */
const smaller = (body: string): string => `<g transform="translate(48 99.5) scale(.84)">${body}</g>`;
const schuh: Scene = {
  thing: { x: 384, y: 532, size: 210 },
  places: { Schuh: { x: 377, y: 545, size: 176 }, Buh: { x: 401, y: 494, size: 218 }, Muh: { x: 392, y: 511, size: 210 } },
  alive: 'hop',
  layers: [
    { body: `${village}<path d="M-1500 540C-900 510 -300 550 300 536S1500 510 2100 540V2100H-1500Z" fill="#9ccf73"/><ellipse cx="290" cy="622" rx="260" ry="26" fill="#83b85e"/>` },
    { when: 'before', body: smaller(giant(`${eye(262, 24, 11)}${eye(338, 24, 11)}${ink('M240 6L276 -8M360 6L324 -8', 8, '#8f4020')}<ellipse cx="300" cy="118" rx="18" ry="13" fill="${INK}"/>`) + bareFoot) },
    { when: 'after', body: smaller(giant(`${eye(262, 24, 11)}${eye(338, 24, 11)}<path d="M256 104H344C340 146 260 146 256 104Z" fill="${INK}"/><path d="M276 130C290 122 310 122 324 130C314 138 286 138 276 130Z" fill="#ef6f8b"/>`) + bareFoot) },
    { front: true, when: 'after', move: 'float', body: note(90, 160, 1.4) + note(520, 120, 1.2) + note(530, 260, 1) },
    { front: true, body: tuft(80, 650, '#5fa846') + tuft(560, 650, '#5fa846') + tuft(-140, 650, '#5fa846') },
  ],
};

// --- Kapitel 3: Berg --------------------------------------------------------

const wool = '<g fill="#fff" stroke="#c9c3d6" stroke-width="4"><circle cx="-34" cy="-6" r="22"/><circle cx="-10" cy="-22" r="24"/><circle cx="20" cy="-20" r="24"/><circle cx="38" cy="2" r="22"/><circle cx="12" cy="14" r="24"/><circle cx="-20" cy="14" r="22"/></g><circle cx="2" cy="-2" r="28" fill="#fff"/>';
const lamb = (x: number, y: number, s: number): string => at(x, y, s, `${ink('M-24 26V54M-6 30V56M16 30V56M32 24V54', 9, '#4a4048')}${wool}<ellipse cx="56" cy="-16" rx="20" ry="24" fill="#5b5058"/>${eye(62, -20, 5)}<path d="M38 -34C26 -36 24 -24 30 -20L42 -22Z" fill="#4a4048"/>`);
const bruecke: Scene = {
  thing: { x: 300, y: 372, size: 330 },
  alive: 'pulse',
  layers: [
    {
      body:
        mountains +
        '<path d="M190 372C170 420 150 520 60 700L-60 2100H700L560 700C450 520 430 420 410 372Z" fill="#54b4ee"/><path d="M190 372C230 362 370 362 410 372L416 392C370 380 230 380 184 392Z" fill="#8fd2f8"/>' +
        curve('M230 460C250 450 270 470 290 460M320 510C340 500 360 520 380 510M190 560C214 548 236 572 260 560M330 600C354 588 376 612 400 600', '#bfe6ff', 7) +
        '<path d="M-1500 372H140L150 412H-1500ZM2100 372H460L450 412H2100Z" fill="#e6d2a4"/>',
    },
    { when: 'before', move: 'bob', body: lamb(60, 330, 1.25) + at(130, 250, 1, `${ink('M0 -20C0 -44 34 -44 30 -20C28 -6 12 -8 12 8', 7)}<circle cx="12" cy="24" r="5" fill="${INK}"/>`) },
    { when: 'after', move: 'cross', front: true, body: lamb(300, 262, 1.1) },
    { when: 'after', move: 'fly', front: true, body: bird(120, 150, 1, '#ffb347') + bird(500, 170, 0.9, '#4a9df0') },
  ],
};

const glocke: Scene = {
  thing: { x: 300, y: 290, size: 220 },
  places: { Glocke: { x: 300, y: 290, size: 230 } },
  alive: 'swing',
  layers: [
    {
      body:
        `${mountains}<rect x="130" y="120" width="340" height="900" fill="#efe3cf"/><rect x="410" y="120" width="60" height="900" fill="#dccbb0"/><path d="M96 130L300 -120L504 130Z" fill="#c2553f"/><path d="M300 -120L504 130H400Z" fill="#a84532"/>${ink('M300 -120V-190M276 -166H324', 10, '#e8a427')}` +
        `<path d="M176 440V270A124 124 0 0 1 424 270V440Z" fill="#5a6fa8"/><path d="M176 440V270A124 124 0 0 1 424 270V440Z" fill="none" stroke="#c9b592" stroke-width="16"/>${ink('M184 176H416', 16, '#8a5434')}${ink('M300 176V200', 8, '#8a5434')}<rect x="112" y="440" width="376" height="26" fill="#c9b592"/><circle cx="300" cy="540" r="50" fill="#fff" stroke="#c9b592" stroke-width="10"/>${ink('M300 540V508M300 540L322 552', 8)}`,
    },
    { when: 'before', move: 'bob', body: bird(60, 300, 1, '#4a9df0') + at(110, 250, 1, `${ink('M0 -20C0 -44 34 -44 30 -20C28 -6 12 -8 12 8', 7)}<circle cx="12" cy="24" r="5" fill="${INK}"/>`) },
    { front: true, when: 'after', move: 'pulse', origin: [300, 290], body: curve('M130 230C108 270 108 320 130 360M96 200C64 260 64 330 96 390M470 230C492 270 492 320 470 360M504 200C536 260 536 330 504 390', '#ffd23d', 10) },
    { front: true, when: 'after', move: 'fly', body: bird(70, 110, 0.9, '#4a9df0') + bird(560, 60, 1, '#ef6f5b') + bird(40, 440, 0.8, '#ffb347') },
  ],
};

const dragon = (mouth: string): string =>
  '<path d="M430 420C520 430 570 380 556 320C600 340 604 420 560 460C520 500 460 500 420 480Z" fill="#3aa58a"/><path d="M556 326L530 290L590 290Z" fill="#ff9a3d"/><path d="M180 400C190 330 420 320 450 410C468 480 440 550 380 556H240C190 552 170 470 180 400Z" fill="#46bd9e"/><path d="M200 440C216 400 300 400 312 450C318 510 290 548 250 548C210 540 194 490 200 440Z" fill="#d6f5c8"/><path d="M214 456H302M210 486H306M220 516H298" stroke="#a9d99a" stroke-width="6"/>' +
  '<path d="M230 540H290V590H210C206 566 216 552 230 540ZM360 540H420C430 560 430 576 426 590H350Z" fill="#3aa58a"/><path d="M190 300C176 340 180 380 200 420L270 400C256 360 262 330 280 300Z" fill="#46bd9e"/>' +
  `<path d="M60 250C60 200 120 180 170 190C200 150 290 160 296 230C300 290 260 330 190 330C110 336 60 310 60 250Z" fill="#52cbab"/><path d="M210 170L200 120L240 160ZM262 182L276 134L292 190Z" fill="#ff9a3d"/><circle cx="92" cy="244" r="7" fill="#2a7f6a"/><circle cx="122" cy="240" r="7" fill="#2a7f6a"/><circle cx="196" cy="216" r="26" fill="#fff"/>${eye(190, 218, 12)}${mouth}`;
const fluegel: Scene = {
  thing: { x: 390, y: 270, size: 250 },
  places: { Flügel: { x: 390, y: 270, size: 290 }, Hügel: { x: 385, y: 285, size: 240 } },
  alive: 'float',
  layers: [
    { body: `${mountains}<path d="M-1500 560C-900 530 -300 576 300 560S1500 530 2100 560V2100H-1500Z" fill="#7dba78"/>` },
    { body: '<ellipse cx="320" cy="596" rx="220" ry="24" fill="#6aa566"/>' },
    { when: 'before', body: dragon(`${ink('M84 296C116 276 150 280 178 298', 7)}<path d="M214 256C222 270 228 278 220 286C212 290 204 282 206 272Z" fill="#8fd3ff"/>`) },
    { when: 'after', move: 'float', body: dragon(`<path d="M80 276C110 296 160 298 190 278C184 318 96 322 80 276Z" fill="${INK}"/>`) },
    { front: true, when: 'after', move: 'fly', body: cloud(70, 470, 0.8) + cloud(540, 540, 0.9) + spark(120, 110, 1.2) + spark(540, 130, 1.2) },
  ],
};

const door =
  '<path d="M60 700V200A240 240 0 0 1 540 200V700Z" fill="#9b6236"/><path d="M60 700V200A240 240 0 0 1 540 200V700" fill="none" stroke="#c9c2d6" stroke-width="40"/><path d="M150 40V700M240 -20V700M360 -20V700M450 40V700" stroke="#7a4a26" stroke-width="8"/><path d="M80 150H230M80 560H230M370 150H520M370 560H520" stroke="#5b6484" stroke-width="26" stroke-linecap="round"/>';
const lockPlate = `<rect x="190" y="210" width="220" height="280" rx="34" fill="#e0a93a"/><rect x="204" y="224" width="192" height="252" rx="26" fill="#f2c45a"/><g fill="#b67f1f"><circle cx="226" cy="246" r="8"/><circle cx="374" cy="246" r="8"/><circle cx="226" cy="454" r="8"/><circle cx="374" cy="454" r="8"/></g><path d="M300 290A34 34 0 0 1 320 352L334 420H266L280 352A34 34 0 0 1 300 290Z" fill="${INK}"/>`;
const schluessel: Scene = {
  thing: { x: 300, y: 355, size: 250 },
  places: { Schlüssel: { x: 330, y: 330, size: 260, turn: 180 }, Schüssel: { x: 300, y: 365, size: 230 } },
  alive: 'pulse',
  layers: [
    { body: `<rect x="-1500" y="-1300" width="3600" height="3400" fill="#8d9ac4"/><path d="M-1500 640H2100V2100H-1500Z" fill="#6f7ba6"/>${curve('M-400 60H-300M-240 60H-140M-340 140H-240M-180 140H-80M-400 220H-300M-240 220H-140M-340 300H-240M-180 300H-80M-400 380H-300M-240 380H-140M-340 460H-240M-180 460H-80M640 60H740M800 60H900M700 140H800M860 140H960M640 220H740M800 220H900M700 300H800M860 300H960M640 380H740M800 380H900M700 460H800M860 460H960', '#a3afd6', 12)}` },
    { when: 'before', body: door + lockPlate },
    { when: 'after', body: `<path d="M60 700V200A240 240 0 0 1 540 200V700Z" fill="#fff3c4"/><path d="M60 700V480C160 440 260 470 340 450S480 430 540 460V700Z" fill="#a5dc7c"/><path d="M80 260A240 240 0 0 1 520 260V360H80Z" fill="#cfeeff"/>${flower(140, 520, '#ff8fb1', 1.1)}${flower(470, 530, '#8fc4ff', 1.1)}${flower(400, 600, '#fff', 1.1)}<path d="M60 700V200A240 240 0 0 1 540 200V700" fill="none" stroke="#c9c2d6" stroke-width="40"/><path d="M80 700V210L-90 150V760Z" fill="#9b6236"/><path d="M520 700V210L690 150V760Z" fill="#9b6236"/>${curve('M20 190V730M-40 170V750M580 190V730M640 170V750', '#7a4a26', 8)}` },
    { front: true, when: 'after', move: 'pulse', origin: [300, 330], body: spark(150, 160, 1.6) + spark(460, 170, 1.4) + spark(180, 440, 1.1) + spark(440, 460, 1.2) + spark(300, 90, 1.2) },
    { front: true, when: 'after', move: 'fly', body: butterfly(170, 330, 0.9, '#ff9a3d') + butterfly(470, 330, 0.8, '#a24de8') },
  ],
};

const schatz: Scene = {
  thing: { x: 300, y: 300, size: 250 },
  places: { Schatz: { x: 300, y: 300, size: 300 }, Spatz: { x: 300, y: 290, size: 250 } },
  alive: 'pulse',
  layers: [
    { body: '<rect x="-1500" y="-1300" width="3600" height="3400" fill="#6d5f92"/><path d="M-1500 -200C-900 0 -500 -120 -300 60S-140 420 -260 520H-1500ZM2100 -200C1500 0 1100 -120 900 60S740 420 860 520H2100Z" fill="#584b7c"/><path d="M-40 -1300L20 -80L70 -1300ZM300 -1300L350 -40L420 -1300ZM560 -1300L600 -100L660 -1300ZM180 -1300L200 -160L240 -1300Z" fill="#584b7c"/><path d="M-1500 500C-900 470 -300 510 300 496S1500 470 2100 500V2100H-1500Z" fill="#8b7bb3"/><ellipse cx="300" cy="575" rx="290" ry="36" fill="#75669c"/>' },
    { body: '<path d="M90 330L120 90C130 50 470 50 480 90L510 330Z" fill="#7a4a26"/><path d="M112 320L138 110C160 84 440 84 462 110L488 320Z" fill="#4a2c18"/><path d="M90 330L120 90C130 50 470 50 480 90L510 330" fill="none" stroke="#e0a93a" stroke-width="16"/><rect x="100" y="310" width="400" height="90" fill="#3a2212"/>' },
    { front: true, body: '<path d="M80 380H520L500 570H100Z" fill="#a9672c"/><path d="M84 420H516M92 500H508" stroke="#8a5023" stroke-width="8"/><path d="M80 372H520V406H80Z" fill="#e0a93a"/><path d="M150 380H186L194 570H162ZM414 380H450L438 570H406Z" fill="#e0a93a"/><rect x="264" y="376" width="72" height="82" rx="12" fill="#f2c45a"/><path d="M300 398A13 13 0 0 1 307 422L312 442H288L293 422A13 13 0 0 1 300 398Z" fill="#4a2c18"/>' },
    { front: true, when: 'after', move: 'pulse', origin: [300, 260], body: spark(120, 140, 1.8) + spark(480, 130, 1.8) + spark(90, 280, 1.2) + spark(520, 280, 1.2) + spark(300, 50, 1.5) },
    { when: 'before', move: 'float', front: true, body: at(480, 150, 1, `${ink('M0 -20C0 -44 34 -44 30 -20C28 -6 12 -8 12 8', 9, '#ffe27a')}<circle cx="12" cy="28" r="6" fill="#ffe27a"/>`) },
  ],
};

export const SCENES: Readonly<Record<string, Scene>> = {
  fisch, sonne, nase, rose, turm, maus, wanne, kopf, tuch, schuh, bruecke, glocke, fluegel, schluessel, schatz,
};

export function placeOf(scene: Scene, word: string): Place {
  return scene.places?.[word] ?? scene.thing;
}
