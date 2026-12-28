import { curve, eye, INK, pic } from './pic';

/** Bilder aus dem Schwesterspiel Hopsabet: Dinge, die auch hier vorkommen, und Anlautbilder der Steine. */

const star = (x: number, y: number, s: number, fill: string): string =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z" fill="${fill}"/>`;

const cheeks = (y: number, left: number, right: number): string =>
  `<g fill="#ff8f7a" opacity=".55"><circle cx="${left}" cy="${y}" r="4.500"/><circle cx="${right}" cy="${y}" r="4.500"/></g>`;

const ball = pic(
  '<circle cx="50" cy="50" r="42" fill="#fff"/><path d="M50 8A42 42 0 0 1 86 29C70 32 58 40 50 50C46 36 46 20 50 8Z" fill="#ef4b4b"/>' +
    '<path d="M86 71A42 42 0 0 1 50 92C42 78 44 62 50 50C64 52 77 60 86 71Z" fill="#3b82f6"/><path d="M14 71A42 42 0 0 1 14 29C28 32 42 38 50 50C36 52 23 60 14 71Z" fill="#ffc83d"/>' +
    '<circle cx="50" cy="50" r="42" fill="none" stroke="#2a2146" stroke-width="3" opacity=".25"/><circle cx="50" cy="50" r="7" fill="#fff" stroke="#e5e1f5" stroke-width="2"/><path d="M22 34C25 27 30 22 36 19" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>',
);

const fisch = pic(
  '<path d="M66 50L94 26C90 42 90 58 94 74Z" fill="#ff8a3d"/><path d="M6 50C16 28 36 20 52 24C64 27 72 38 76 50C72 62 64 73 52 76C36 80 16 72 6 50Z" fill="#ffa64d"/>' +
    '<path d="M36 24C42 12 54 12 60 16L56 26Z" fill="#ff8a3d"/><path d="M40 77C46 88 54 88 58 84L54 75Z" fill="#ff8a3d"/>' +
    `${curve('M34 34C42 44 42 56 34 66', '#e2731f', 4)}${curve('M50 40C54 46 54 54 50 60M62 42C65 47 65 53 62 58', '#ffd19a', 4)}<circle cx="23" cy="44" r="7" fill="#fff"/>${eye(22, 44, 4.5)}${curve('M9 54C13 57 17 57 20 55')}`,
);

const gabel = pic(
  '<g transform="rotate(32 50 50)"><path d="M34 6V28C34 38 40 43 45 44V90A5 5 0 0 0 55 90V44C60 43 66 38 66 28V6" fill="none" stroke="#7c86a3" stroke-width="0"/>' +
    '<path d="M31 8A3.500 3.500 0 0 1 38 8V28H42V8A3.500 3.500 0 0 1 49 8V28H51V8A3.500 3.500 0 0 1 58 8V28H62V8A3.500 3.500 0 0 1 69 8V30C69 41 62 47 56 49V92A6 6 0 0 1 44 92V49C38 47 31 41 31 30Z" fill="#c9d1e4" stroke="#8b95b3" stroke-width="2.500"/><path d="M48 54V90" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>',
);

const haus = pic(
  '<rect x="16" y="44" width="68" height="48" rx="3" fill="#ffe0a6"/><rect x="66" y="14" width="11" height="24" fill="#c65b41"/><path d="M50 8L96 48H4Z" fill="#e4573d" stroke="#c43f2a" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M41 92V68A9 9 0 0 1 59 68V92Z" fill="#8a5434"/><circle cx="55" cy="78" r="2" fill="#ffd166"/>' +
    '<g fill="#8fd3ff" stroke="#fff" stroke-width="3"><rect x="22" y="56" width="14" height="14"/><rect x="64" y="56" width="14" height="14"/><circle cx="50" cy="33" r="6"/></g>',
);

const katze = pic(
  '<path d="M14 10L42 26H58L86 10V52C86 76 70 90 50 90S14 76 14 52Z" fill="#f59f3a"/><path d="M21 21L34 29L22 38ZM79 21L66 29L78 38Z" fill="#ffc9c9"/>' +
    `${curve('M50 27V38M40 29L42 38M60 29L58 38', '#c97518', 5)}<ellipse cx="50" cy="69" rx="19" ry="14" fill="#fff3e2"/>${eye(35, 52, 6)}${eye(65, 52, 6)}<path d="M45 62H55L50 68Z" fill="#e4576e"/>` +
    `${curve('M50 68C50 75 42 76 39 72M50 68C50 75 58 76 61 72', INK, 3)}${curve('M28 64L6 60M28 71L7 74M72 64L94 60M72 71L93 74', '#fff', 2.5)}`,
);

const lampe = pic(
  '<path d="M16 56L34 10H66L84 56Z" fill="#fff0b8" opacity=".0"/><path d="M34 8H66L86 54H14Z" fill="#ffc83d"/><path d="M34 8H44L32 54H14Z" fill="#ffe08a"/><path d="M22 58L10 76H90L78 58Z" fill="#fff6cf" opacity=".55"/>' +
    '<rect x="45" y="54" width="10" height="30" fill="#6c86e4"/><path d="M26 94C26 86 36 82 50 82S74 86 74 94Z" fill="#4c63c4"/><circle cx="50" cy="57" r="6" fill="#fff"/>',
);

const maus = pic(
  '<path d="M70 82C88 84 96 74 92 62" fill="none" stroke="#f3a5b5" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="28" r="20" fill="#9aa3b8"/><circle cx="76" cy="28" r="20" fill="#9aa3b8"/><circle cx="24" cy="28" r="12" fill="#f7bcc8"/><circle cx="76" cy="28" r="12" fill="#f7bcc8"/>' +
    '<path d="M50 24C72 24 82 42 80 58C78 76 64 92 50 92S22 76 20 58C18 42 28 24 50 24Z" fill="#b4bccd"/>' +
    `${eye(38, 52, 5.5)}${eye(62, 52, 5.5)}<ellipse cx="50" cy="69" rx="7" ry="5.500" fill="#ef6f8b"/>${curve('M50 75V80M42 82C46 85 54 85 58 82', INK, 3)}${curve('M34 70L12 66M34 76L13 80M66 70L88 66M66 76L87 80', '#fff', 2.5)}`,
);

const nest = pic(
  '<ellipse cx="34" cy="40" rx="14" ry="19" fill="#a9dcf5"/><ellipse cx="66" cy="40" rx="14" ry="19" fill="#a9dcf5"/><ellipse cx="50" cy="36" rx="15" ry="21" fill="#c8ebfa"/><g fill="#6fb6d6"><circle cx="46" cy="28" r="2"/><circle cx="55" cy="36" r="2"/><circle cx="31" cy="36" r="2"/><circle cx="69" cy="34" r="2"/></g>' +
    '<path d="M6 48C14 56 32 60 50 60S86 56 94 48C94 74 76 90 50 90S6 74 6 48Z" fill="#8a5a34"/>' +
    `${curve('M10 56C30 70 60 72 90 56M14 68C36 80 66 80 86 66M26 80C42 86 60 86 74 80M4 46L20 58M96 46L82 58M36 62L30 76M60 63L68 78', '#c08a4e', 4)}${curve('M20 62L34 74M52 66L46 84M76 64L62 80', '#5f3b20', 3)}`,
);

const rakete = pic(
  '<g transform="rotate(28 50 50)"><path d="M40 80C38 90 44 94 50 102C56 94 62 90 60 80Z" fill="#ffab2e"/><path d="M45 80C44 86 47 89 50 94C53 89 56 86 55 80Z" fill="#fff0a8"/><path d="M32 52L16 72V84L34 76ZM68 52L84 72V84L66 76Z" fill="#e4573d"/>' +
    '<path d="M50 -2C68 12 72 36 68 58L64 80H36L32 58C28 36 32 12 50 -2Z" fill="#f4f6ff"/><path d="M50 -2C59 5 64 14 67 25H33C36 14 41 5 50 -2Z" fill="#e4573d"/><path d="M50 -2C68 12 72 36 68 58L64 80H56C62 50 62 20 50 -2Z" fill="#c9cfe8" opacity=".6"/>' +
    '<circle cx="50" cy="42" r="11" fill="#5fc4ff" stroke="#6c7aa8" stroke-width="5"/></g>',
);

const sonne = pic(
  `${curve('M50 4V16M50 84V96M4 50H16M84 50H96M17 17L26 26M74 74L83 83M17 83L26 74M74 26L83 17', '#ffb31f', 7)}<circle cx="50" cy="50" r="28" fill="#ffd23d"/><circle cx="50" cy="50" r="28" fill="none" stroke="#ffb31f" stroke-width="3"/>` +
    `${eye(41, 46, 4)}${eye(59, 46, 4)}${curve('M39 57C44 64 56 64 61 57')}<circle cx="33" cy="55" r="4" fill="#ff9a5c" opacity=".7"/><circle cx="67" cy="55" r="4" fill="#ff9a5c" opacity=".7"/>`,
);

const tasse = pic(
  `${curve('M34 26C28 20 38 14 32 6M50 26C44 20 54 14 48 6M66 26C60 20 70 14 64 6', '#dfe7ff', 4)}<path d="M72 46H80C92 46 92 70 78 70H70" fill="none" stroke="#2f7fd6" stroke-width="8"/>` +
    '<path d="M16 34H76V62C76 76 66 84 54 84H38C26 84 16 76 16 62Z" fill="#4a9df0"/><ellipse cx="46" cy="35" rx="30" ry="7" fill="#7a4a2a"/><ellipse cx="46" cy="35" rx="30" ry="7" fill="none" stroke="#8cc4ff" stroke-width="4"/><ellipse cx="46" cy="90" rx="42" ry="7" fill="#dfe7ff"/><ellipse cx="46" cy="87" rx="24" ry="3" fill="#b8c4ea"/>' +
    '<circle cx="34" cy="60" r="5" fill="#fff"/><circle cx="56" cy="60" r="5" fill="#fff"/><circle cx="45" cy="71" r="5" fill="#fff"/>',
);

const wolke = pic(
  '<path d="M26 78C12 78 4 68 6 57C8 47 16 42 24 43C26 28 38 20 51 22C61 23 69 30 72 39C84 37 95 46 94 59C93 71 84 78 73 78Z" fill="#fff" stroke="#8fb4ea" stroke-width="6"/><path d="M26 78C12 78 4 68 6 57C10 66 20 69 30 67C40 73 58 73 66 67C78 70 90 66 94 56C95 70 85 78 73 78Z" fill="#c3d5f5"/>',
);

const zahn = pic(
  '<path d="M30 8C39 8 43 14 50 14S61 8 70 8C84 8 91 20 89 36C87 50 80 56 78 70C76 84 74 94 67 94C58 94 60 66 50 66S42 94 33 94C26 94 24 84 22 70C20 56 13 50 11 36C9 20 16 8 30 8Z" fill="#fff" stroke="#c6d3ee" stroke-width="4"/>' +
    `${curve('M23 32C24 24 28 20 34 19', '#dfe8fb', 6)}${eye(39, 40, 4.5)}${eye(61, 40, 4.5)}${curve('M41 50C46 56 54 56 59 50')}`,
);

const nase = pic(
  '<path d="M44 6C46 30 38 42 26 56C16 66 18 82 32 84C38 85 40 90 50 90S62 85 68 84C82 82 84 66 74 56C62 42 56 30 58 6Z" fill="#f6bd93"/><path d="M58 6C56 30 62 42 74 56C84 66 82 82 68 84C78 72 66 62 60 50C54 38 52 24 52 6Z" fill="#e5a274"/>' +
    `<ellipse cx="39" cy="78" rx="6.500" ry="4.500" fill="#a85f3d"/><ellipse cx="61" cy="78" rx="6.500" ry="4.500" fill="#a85f3d"/>${curve('M24 66C22 72 25 78 30 80M76 66C78 72 75 78 70 80', '#d18c5f', 4)}${curve('M46 14C46 28 43 36 38 43', '#ffdcc0', 5)}`,
);

const rose = pic(
  `${curve('M50 52C50 70 48 84 46 98', '#3f9c4b', 6)}<path d="M49 80C38 66 22 68 18 72C24 84 38 88 49 80ZM50 72C60 58 76 60 80 64C76 76 62 80 50 72Z" fill="#4fb85c"/>` +
    '<path d="M50 4C70 2 84 16 82 34C80 52 66 60 50 60S20 52 18 34C16 16 30 2 50 4Z" fill="#e02f55"/><path d="M18 30C28 26 34 44 50 46C66 44 72 26 82 30C84 50 68 62 50 62S16 50 18 30Z" fill="#f4547a"/>' +
    '<path d="M34 22C36 12 62 10 66 22C68 32 60 38 50 38S32 32 34 22Z" fill="#c01f45"/><path d="M42 24C44 18 56 18 58 24C59 30 54 32 50 30C48 29 49 26 52 26" fill="none" stroke="#ff9db5" stroke-width="4" stroke-linecap="round"/>',
);

const dose = pic(
  '<path d="M20 20V82C20 90 34 95 50 95S80 90 80 82V20Z" fill="#c9d1e4"/><path d="M20 34V72C20 80 34 85 50 85S80 80 80 72V34C80 42 66 46 50 46S20 42 20 34Z" fill="#3fa66a"/><ellipse cx="50" cy="20" rx="30" ry="11" fill="#eef2fb"/><ellipse cx="50" cy="20" rx="23" ry="7" fill="#aeb8d2"/>' +
    '<path d="M50 20L62 14" stroke="#eef2fb" stroke-width="5" stroke-linecap="round"/><path d="M50 53C58 49 66 55 65 63C64 72 57 77 50 77S36 72 35 63C34 55 42 49 50 53Z" fill="#ef4b4b"/><path d="M50 55L44 50L50 52L54 46L55 52L60 53Z" fill="#b9ecb0"/>' +
    curve('M27 42V72', '#8bdca8', 4),
);

const fahne = pic(
  '<rect x="14" y="8" width="7" height="88" rx="3.500" fill="#a86a3c"/><circle cx="17.500" cy="8" r="6" fill="#ffd23d"/><path d="M21 14C36 4 50 24 66 16C78 10 86 12 94 16V60C86 56 78 54 66 60C50 68 36 48 21 58Z" fill="#a24de8"/><path d="M58 24L62 33L72 34L65 41L67 51L58 46L49 51L51 41L44 34L54 33Z" fill="#ffd23d"/>',
);

const geist = pic(
  '<path d="M50 6C74 6 84 26 84 48V92C78 98 72 94 68 88C64 96 56 98 50 90C44 98 36 96 32 88C28 94 22 98 16 92V48C16 26 26 6 50 6Z" fill="#fff" stroke="#b9c3ee" stroke-width="4"/><path d="M18 56C8 56 4 64 6 70C12 72 18 70 22 64ZM82 56C92 56 96 64 94 70C88 72 82 70 78 64Z" fill="#fff" stroke="#b9c3ee" stroke-width="4" stroke-linejoin="round"/>' +
    `${eye(38, 40, 6)}${eye(62, 40, 6)}<ellipse cx="50" cy="59" rx="8" ry="10" fill="${INK}"/><path d="M44 64C46 60 54 60 56 64C55 68 45 68 44 64Z" fill="#ef6f8b"/>${cheeks(52, 28, 72)}`,
);

const hase = pic(
  '<path d="M38 40C24 30 22 6 32 2C44 4 48 24 47 38ZM62 40C76 30 78 6 68 2C56 4 52 24 53 38Z" fill="#c9a27c"/><path d="M39 34C31 26 29 12 33 9C40 12 43 24 43 33ZM61 34C69 26 71 12 67 9C60 12 57 24 57 33Z" fill="#f7bcc8"/><path d="M50 32C70 32 80 46 78 64C76 84 64 96 50 96S24 84 22 64C20 46 30 32 50 32Z" fill="#d9b58f"/>' +
    `<circle cx="42" cy="75" r="11" fill="#fff6ea"/><circle cx="58" cy="75" r="11" fill="#fff6ea"/><path d="M45 82H55V92H45Z" fill="#fff" stroke="#d9cfc4" stroke-width="1.500"/><path d="M50 82V92" stroke="#d9cfc4" stroke-width="1.500"/><path d="M44 64H56L50 71Z" fill="#ef6f8b"/>${eye(36, 56, 5.5)}${eye(64, 56, 5.5)}${curve('M34 74L14 70M34 80L15 83M66 74L86 70M66 80L85 83', '#a98660', 2.5)}`,
);

const mond = pic(
  `<path d="M62 6C34 8 14 28 14 52C14 78 34 96 58 96C72 96 84 90 90 80C66 82 48 68 46 46C45 28 52 14 62 6Z" fill="#ffd95c"/><path d="M14 52C14 78 34 96 58 96C72 96 84 90 90 80C60 94 24 82 24 28C18 34 14 44 14 52Z" fill="#f2b933"/>${eye(34, 48, 4.5)}${curve('M38 66C42 70 48 70 52 67')}` +
    star(78, 24, 1.1, '#ffe99a') + star(70, 54, 0.8, '#ffe99a') + star(92, 46, 0.6, '#ffe99a'),
);

const sofa = pic(
  '<path d="M20 86V94M80 86V94" stroke="#6e4a35" stroke-width="7" stroke-linecap="round"/><path d="M16 52V32C16 22 22 18 32 18H68C78 18 84 22 84 32V52Z" fill="#7a5bd6"/><path d="M50 18V52" stroke="#6243bb" stroke-width="3"/><rect x="18" y="52" width="32" height="18" rx="6" fill="#9b80ea"/><rect x="50" y="52" width="32" height="18" rx="6" fill="#9b80ea"/><rect x="12" y="68" width="76" height="20" rx="5" fill="#6243bb"/>' +
    '<rect x="2" y="42" width="19" height="46" rx="9" fill="#8a6be0"/><rect x="79" y="42" width="19" height="46" rx="9" fill="#8a6be0"/><rect x="26" y="33" width="20" height="20" rx="4" fill="#ffc83d" transform="rotate(-10 36 43)"/>',
);

const tisch = pic(
  '<path d="M20 46L16 92H25L31 46ZM80 46L84 92H75L69 46Z" fill="#a9672c"/><path d="M36 46V74H42V46ZM64 46V74H58V46Z" fill="#8a5023"/><path d="M18 28H82L98 44H2Z" fill="#e0a05c"/><rect x="2" y="43" width="96" height="9" rx="3" fill="#c98544"/>' +
    '<path d="M42 16H58L55 35C54 38 46 38 45 35Z" fill="#4a9df0"/><path d="M50 16C46 8 40 8 38 10M50 16C50 8 54 4 58 4" stroke="#4fae45" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="37" cy="10" r="5" fill="#ef6f8b"/><circle cx="59" cy="5" r="5" fill="#ffd23d"/>',
);

export const PICTURES = { ball, fisch, gabel, haus, katze, lampe, maus, nest, rakete, sonne, tasse, wolke, zahn, nase, rose, dose, fahne, geist, hase, mond, sofa, tisch };
