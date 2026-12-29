import { curve, eye, INK, pic } from './pic';
import { PICTURES as known } from './pictures';
import type { Art } from './svg';
import { MORE_THINGS } from './things-more';

/** Alle Dinge, in die sich etwas verwandeln kann. Jedes muss ohne Erklärung zu erkennen sein. */

const tonne = pic(
  '<path d="M24 28H76L70 90H30Z" fill="#4c9a5b"/><path d="M58 28H76L70 90H60Z" fill="#3b7f49"/><path d="M18 18H82L84 30H16Z" fill="#5fb56f"/><path d="M26 10H74L82 18H18Z" fill="#7acb88"/><rect x="38" y="5" width="24" height="6" rx="3" fill="#3b7f49"/>' +
    `${curve('M38 40L40 78M50 40V78M62 40L60 78', '#2f6a3c', 4)}<circle cx="32" cy="90" r="8" fill="${INK}"/><circle cx="68" cy="90" r="8" fill="${INK}"/><circle cx="32" cy="90" r="3" fill="#c9d1e4"/><circle cx="68" cy="90" r="3" fill="#c9d1e4"/>`,
);

const wurm = pic(
  `${curve('M10 84C26 94 34 84 34 70C34 54 46 48 56 56C68 66 82 60 80 42C79 32 74 28 72 24', '#d9707f', 19)}${curve('M10 84C26 94 34 84 34 70C34 54 46 48 56 56C68 66 82 60 80 42C79 32 74 28 72 24', '#f3949f', 14)}` +
    curve('M18 81V94M27 78L33 90M27 70L41 71M30 57L42 63M43 46L45 60M57 50L52 62M69 53L66 66M74 48L87 53M73 40L87 38', '#d9707f', 2.5) +
    `<circle cx="69" cy="20" r="14" fill="#f3949f"/>${eye(64, 17, 4)}${eye(75, 17, 4)}${curve('M64 25C67 29 72 29 75 25', INK, 2.5)}`,
);

const turm = pic(
  '<path d="M30 34H70V96H30Z" fill="#b9b3c9"/><path d="M58 34H70V96H58Z" fill="#9d96b2"/><path d="M22 14H32V21H40V14H60V21H68V14H78V36H22Z" fill="#cdc8da"/><path d="M66 21H68V14H78V36H64Z" fill="#aca5c0"/>' +
    '<path d="M44 96V82A6 6 0 0 1 56 82V96Z" fill="#7a4f2c"/><path d="M45 56V49A5 5 0 0 1 55 49V56Z" fill="#3a3260"/>' +
    `${curve('M34 46H40M60 62H66M34 72H40M62 78H66M34 64H37M61 46H64M24 28H30M66 28H74M44 28H54', '#8a83a3', 2.5)}${curve('M50 21V2', '#7a4f2c', 3)}<path d="M51 2L68 7L51 12Z" fill="#ef4b4b"/>`,
);

const hose = pic(
  '<path d="M24 8H76L86 94H58L50 40L42 94H14Z" fill="#3b78d8"/><path d="M76 8L86 94H58L50 40V8Z" fill="#2f66c0"/><path d="M24 8H76L77 18H23Z" fill="#2553a3"/><rect x="45" y="9" width="10" height="8" rx="2" fill="#ffc83d"/>' +
    `${curve('M50 19V38M28 24C29 32 25 35 21 35M72 24C71 32 75 35 79 35', '#9cc3ff', 2.5)}${curve('M15 86H43M57 86H85', '#9cc3ff', 3)}`,
);

const laus = pic(
  `<rect x="0" y="0" width="100" height="100" rx="18" fill="#f3c39a"/>${curve('M6 98C14 66 2 34 10 2M18 98C24 70 16 40 22 2M82 98C76 70 86 40 80 2M94 98C88 66 98 34 92 2', '#8a4f26', 5)}` +
    curve('M40 34L26 26L16 30M38 42L22 44L12 50M40 50L26 60L18 72M60 34L74 26L84 30M62 42L78 44L88 50M60 50L74 60L82 72', '#a9743c', 6) +
    '<path d="M50 44C62 44 66 52 70 58C73 60 72 66 71 68C73 72 71 78 68 80C66 90 58 95 50 95S34 90 32 80C29 78 27 72 29 68C28 66 27 60 30 58C34 52 38 44 50 44Z" fill="#e8cfa4" stroke="#a9743c" stroke-width="3"/><path d="M50 56C58 56 60 64 59 74C58 82 55 86 50 86S42 82 41 74C40 64 42 56 50 56Z" fill="#b5403f" opacity=".75"/>' +
    `${curve('M33 68H40M60 68H67M34 79H41M59 79H66', '#a9743c', 2.5)}<ellipse cx="50" cy="40" rx="13" ry="10" fill="#e8cfa4" stroke="#a9743c" stroke-width="3"/><circle cx="50" cy="24" r="11" fill="#e8cfa4" stroke="#a9743c" stroke-width="3"/>${curve('M42 16L35 10M58 16L65 10', '#a9743c', 4)}` +
    `${eye(46, 23, 3.4)}${eye(54, 23, 3.4)}${curve('M46 29C48 31 52 31 54 29', INK, 2)}`,
);

const kanne = pic(
  `${curve('M74 38C98 34 98 74 72 72', '#d8453f', 8)}<path d="M30 62C16 58 18 40 6 32L14 26C28 32 26 44 34 46Z" fill="#d8453f"/><path d="M30 30H72L80 78C80 90 68 94 52 94S24 90 24 78Z" fill="#ef5b52"/><path d="M60 30H72L80 78C80 88 72 92 62 93C70 72 68 50 60 30Z" fill="#d8453f"/>` +
    '<path d="M32 22H70L73 32H29Z" fill="#fff"/><path d="M34 22C36 12 66 12 68 22Z" fill="#ef5b52"/><circle cx="51" cy="10" r="6" fill="#ffc83d"/><g fill="#fff"><circle cx="40" cy="50" r="5"/><circle cx="58" cy="58" r="5"/><circle cx="40" cy="72" r="5"/><circle cx="60" cy="78" r="5"/></g>',
);

const wanne = pic(
  '<path d="M20 78L14 92H24L30 82ZM80 78L86 92H76L70 82Z" fill="#e0a93a"/><path d="M8 46H92C92 72 82 84 66 84H34C18 84 8 72 8 46Z" fill="#fff" stroke="#b9c6e4" stroke-width="3"/><path d="M74 48H90C90 70 80 82 64 82C74 74 76 60 74 48Z" fill="#dce5f7"/><rect x="3" y="40" width="94" height="10" rx="5" fill="#fff" stroke="#b9c6e4" stroke-width="3"/>' +
    `${curve('M84 40V22C84 14 72 14 72 22V26', '#9aa6c4', 5)}<path d="M66 26H78V31H66Z" fill="#9aa6c4"/><g fill="#d5efff" stroke="#8cc9ee" stroke-width="2"><circle cx="24" cy="34" r="9"/><circle cx="38" cy="30" r="11"/><circle cx="52" cy="35" r="8"/><circle cx="30" cy="20" r="5"/><circle cx="46" cy="14" r="4"/></g>`,
);

const tanne = pic(
  '<rect x="43" y="80" width="14" height="17" fill="#8a5434"/><path d="M50 2L70 32H60L80 58H68L90 84H10L32 58H20L40 32H30Z" fill="#2f8a4a"/><path d="M50 2L70 32H60L80 58H68L90 84H50Z" fill="#24733c"/>' +
    curve('M36 40L44 44M28 66L38 70M46 24L52 28M52 54L60 58M56 74L66 77', '#63b873', 3.5),
);

const topf = pic(
  '<path d="M8 42H92V52H8Z" rx="5" fill="#5b6484"/><path d="M4 44A6 6 0 0 1 10 38H20V54H10A6 6 0 0 1 4 48ZM96 44A6 6 0 0 0 90 38H80V54H90A6 6 0 0 0 96 48Z" fill="#454d6b"/><path d="M16 34H84V78C84 88 76 92 66 92H34C24 92 16 88 16 78Z" fill="#8f9bbd"/><path d="M70 34H84V78C84 88 76 92 66 92H60C70 80 71 56 70 34Z" fill="#7582a8"/>' +
    `<rect x="12" y="30" width="76" height="8" rx="4" fill="#c4cde4"/><path d="M18 30C22 16 78 16 82 30Z" fill="#a9b5d3"/><rect x="42" y="9" width="16" height="9" rx="4" fill="#454d6b"/>${curve('M28 48V76', '#d6def0', 5)}`,
);

const kopf = pic(
  '<path d="M38 74H62V98H38Z" fill="#e0a57c"/><path d="M50 8C74 8 82 26 80 46C79 68 66 82 50 82S21 68 20 46C18 26 26 8 50 8Z" fill="#f3c39a"/><ellipse cx="19" cy="48" rx="7" ry="10" fill="#f3c39a"/><ellipse cx="81" cy="48" rx="7" ry="10" fill="#f3c39a"/>' +
    `<path d="M18 42C12 14 32 2 52 4C76 4 88 20 82 42C78 34 76 28 70 24C56 30 38 28 30 22C24 28 22 34 18 42Z" fill="#8a4f26"/>${eye(38, 46, 4.5)}${eye(62, 46, 4.5)}${curve('M50 48C47 55 47 58 52 58M38 67C44 73 56 73 62 67M32 37C35 34 40 34 43 36M57 36C60 34 65 34 68 37', '#a85f3d', 3)}`,
);

/** Ein Paar Strähnen, die sich nach unten kreuzen. Mehrere davon übereinander ergeben den Zopf. */
const strands = (y: number, s: number): string =>
  `<g transform="translate(50 ${y}) scale(${s})" stroke="#8f4d12" stroke-width="2.500"><path d="M4 16C-14 20 -30 8 -26 -8C-24 -16 -14 -16 -8 -10C-2 -4 4 4 4 16Z" fill="#e39a35"/><path d="M-4 20C14 24 30 12 26 -4C24 -12 14 -12 8 -6C2 0 -4 8 -4 20Z" fill="#f4b450"/></g>`;

const zopf = pic(
  `<path d="M24 0H76C76 10 70 14 62 16H38C30 14 24 10 24 0Z" fill="#e39a35" stroke="#8f4d12" stroke-width="2.500"/>${strands(66, 0.62)}${strands(54, 0.74)}${strands(41, 0.85)}${strands(27, 0.95)}${strands(13, 1)}` +
    '<path d="M44 80C40 86 36 92 38 99C42 96 44 96 46 99C48 96 52 96 54 99C56 96 58 96 62 99C64 92 60 86 56 80Z" fill="#f4b450" stroke="#8f4d12" stroke-width="2"/><path d="M50 78C40 68 28 70 28 78S40 88 50 80C60 88 72 86 72 78S60 68 50 78Z" fill="#ef4b7f"/><circle cx="50" cy="79" r="5" fill="#c92c5f"/>',
);

const buch = pic(
  '<path d="M20 12H76A6 6 0 0 1 82 18V80H26A8 8 0 0 0 18 88V20A8 8 0 0 1 20 12Z" fill="#c43f3f"/><path d="M26 80H82V94H26A7 7 0 0 1 26 80Z" fill="#fff6e0"/><path d="M26 78H84V83H27A4.500 4.500 0 0 0 27 92H84V96H26A9 9 0 0 1 26 78Z" fill="#9f2f34"/>' +
    `${curve('M32 86H80M32 89H80', '#d8c9a4', 1.5)}<path d="M28 12V79" stroke="#9f2f34" stroke-width="3"/><rect x="38" y="24" width="34" height="24" rx="3" fill="#ffe08a"/>${curve('M44 32H66M44 40H60', '#c43f3f', 3)}<path d="M55 56L58 63L66 64L60 69L62 76L55 72L48 76L50 69L44 64L52 63Z" fill="#ffe08a"/>`,
);

const tuch = pic(
  '<path d="M10 14C36 18 64 18 90 14C86 40 92 62 88 88C74 94 66 82 52 88C38 94 28 84 12 90C14 64 6 40 10 14Z" fill="#fff"/><path d="M10 14C36 18 64 18 90 14C86 40 92 62 88 88C74 94 66 82 52 88C38 94 28 84 12 90C14 64 6 40 10 14Z" fill="none" stroke="#7aa9e0" stroke-width="3" stroke-linejoin="round"/>' +
    `${curve('M11 28C36 32 64 32 88 28M10 36C36 40 64 40 88 36M12 70C28 66 38 74 52 69C66 64 74 74 89 69M12 78C28 74 38 82 52 77C66 72 74 82 89 77', '#4a8fe0', 5)}${curve('M32 44C30 52 32 58 31 63M66 44C68 52 65 58 67 62', '#c3d8f2', 3)}`,
);

const kuh = pic(
  `${curve('M88 40C98 42 96 58 95 66', '#5b4a44', 3.5)}<circle cx="95" cy="68" r="4" fill="#5b4a44"/><path d="M34 62H44V94H34ZM76 62H86V94H76Z" fill="#e4dfe8"/><path d="M46 62H55V90H46ZM66 62H75V90H66Z" fill="#cdc6d6"/><path d="M34 88H44V95H34ZM76 88H86V95H76ZM46 85H55V91H46ZM66 85H75V91H66Z" fill="#5b4a44"/>` +
    '<rect x="28" y="34" width="62" height="38" rx="16" fill="#fff"/><path d="M50 34H70C72 46 62 52 54 48C48 45 48 38 50 34ZM80 36C90 38 92 52 88 62C80 60 74 48 80 36ZM42 72C40 62 50 58 56 64C58 68 56 72 54 72Z" fill="#4a3d3a"/><path d="M58 70C58 80 72 80 72 70Z" fill="#f6b3bd"/>' +
    '<path d="M10 22C2 20 0 28 6 32L14 32ZM44 22C52 20 54 28 48 32L40 32Z" fill="#4a3d3a"/><path d="M16 18C12 14 12 8 16 5C18 10 21 13 24 15ZM38 18C42 14 42 8 38 5C36 10 33 13 30 15Z" fill="#e9c37a"/><path d="M27 12C40 12 44 24 42 36C41 48 36 56 27 56S13 48 12 36C10 24 14 12 27 12Z" fill="#fff"/><path d="M27 12C40 12 43 22 42 34C34 34 28 26 27 12Z" fill="#4a3d3a"/>' +
    `<ellipse cx="27" cy="48" rx="15" ry="10" fill="#f6b3bd"/><ellipse cx="21" cy="47" rx="2.500" ry="3" fill="#b8606f"/><ellipse cx="33" cy="47" rx="2.500" ry="3" fill="#b8606f"/>${eye(20, 31, 4)}<circle cx="35" cy="31" r="5" fill="#fff"/>${eye(35, 31, 4)}`,
);

const schuh = pic(
  '<path d="M8 34C16 38 30 38 40 30L48 24C54 40 68 48 84 52C94 55 97 62 96 74H8C4 60 4 46 8 34Z" fill="#ef4b4b"/><path d="M84 52C94 55 97 62 96 74H70C72 62 76 54 84 52Z" fill="#fff"/><path d="M4 72H97V80C97 86 94 88 90 88H12C6 88 4 84 4 78Z" fill="#fff" stroke="#c3cbe0" stroke-width="2.500"/>' +
    `<path d="M8 34C16 38 30 38 40 30L36 24C28 30 18 30 10 26Z" fill="#c43636"/>${curve('M44 40L56 31M52 47L63 38M61 53L71 44', '#fff', 5)}${curve('M12 56C24 60 36 58 46 70', '#ffb0b0', 4)}${curve('M50 29C40 14 30 18 36 24M52 30C58 14 68 18 60 27', '#fff', 3)}`,
);

const schall = (color: string): string => curve('M8 62L1 60M9 70L2 73M14 78L9 84', color, 3.5);

const muh = pic(

    '<path d="M22 24C8 18 2 30 10 40L26 40ZM78 24C92 18 98 30 90 40L74 40Z" fill="#4a3d3a"/><path d="M28 18C20 12 20 4 26 1C30 8 36 12 42 14ZM72 18C80 12 80 4 74 1C70 8 64 12 58 14Z" fill="#e9c37a"/>' +
    '<path d="M50 10C74 10 80 28 77 48C75 64 70 70 50 70S25 64 23 48C20 28 26 10 50 10Z" fill="#fff"/><path d="M50 10C74 10 80 26 78 42C64 42 52 28 50 10Z" fill="#4a3d3a"/><path d="M50 50C70 50 78 58 76 70C74 88 64 97 50 97S26 88 24 70C22 58 30 50 50 50Z" fill="#f6b3bd"/>' +
    `<ellipse cx="41" cy="59" rx="4" ry="4.500" fill="#b8606f"/><ellipse cx="59" cy="59" rx="4" ry="4.500" fill="#b8606f"/><ellipse cx="50" cy="80" rx="15" ry="12" fill="#7a2f45"/><path d="M38 86C44 80 56 80 62 86C58 94 42 94 38 86Z" fill="#ef6f8b"/>${eye(38, 36, 6)}<circle cx="64" cy="36" r="8" fill="#fff"/>${eye(64, 36, 6)}` +
    `${schall('#6a5bd0')}<g transform="matrix(-1 0 0 1 100 0)">${schall('#6a5bd0')}</g>`,
);

const luecke = pic(
  '<path d="M0 58H30L26 66L32 74L27 82L31 100H0ZM100 58H70L74 66L68 74L73 82L69 100H100Z" fill="#8a6a4a"/><path d="M0 48H31L28 53L32 60H0ZM100 48H69L72 53L68 60H100Z" fill="#c9b79a"/>' +
    `${curve('M12 48V60M22 48V60M88 48V60M78 48V60', '#a08c6c', 2.5)}<path d="M36 47H64V61H36Z" fill="#fff" fill-opacity=".35" stroke="#ef4b4b" stroke-width="3" stroke-dasharray="6 5"/>${curve('M50 8V34M41 26L50 36L59 26', '#ef4b4b', 6)}`,
);

const bruecke = pic(
  '<path d="M0 40C30 22 70 22 100 40V84H84C84 62 70 52 50 52S16 62 16 84H0Z" fill="#b98a5a"/><path d="M0 40C30 22 70 22 100 40V50C70 32 30 32 0 50Z" fill="#d9ad7a"/>' +
    `${curve('M4 40V20M24 31V11M50 27V7M76 31V11M96 40V20', '#7a4f2c', 6)}${curve('M4 22C30 6 70 6 96 22', '#8f5f36', 5)}${curve('M12 60L22 64M10 72H18M88 60L78 64M90 72H82M34 44L36 53M50 41V51M66 44L64 53', '#8f6540', 3)}<path d="M0 84H100V98H0Z" fill="#6fc0f0"/>${curve('M8 90C14 86 20 94 26 90M42 92C48 88 54 96 60 92M74 90C80 86 86 94 92 90', '#d3f0ff', 3)}`,
);

const muecke = pic(
  '<path d="M52 42C58 20 78 6 92 12C94 26 76 42 56 48ZM46 42C46 18 30 2 16 6C12 20 28 40 42 48Z" fill="#cfe6f7" fill-opacity=".9" stroke="#8fb3cf" stroke-width="2"/>' +
    `${curve('M44 54L28 58L16 90M50 58L42 74L38 97M56 58L64 74L62 97M60 54L78 60L88 90M40 50L22 46L8 66M64 50L80 46L96 66', '#4a4358', 3)}<path d="M52 46C66 46 88 58 94 74C78 78 58 66 48 56Z" fill="#6d6480"/>${curve('M66 52L60 62M76 58L70 68M85 65L79 73', '#b9aecb', 3.5)}` +
    `<circle cx="48" cy="50" r="10" fill="#7d7392"/><circle cx="34" cy="54" r="9" fill="#5b5270"/><circle cx="32" cy="51" r="4.500" fill="#fff"/><circle cx="31" cy="51" r="2.500" fill="${INK}"/>${curve('M27 60L10 82', '#4a4358', 3)}${curve('M30 46L20 36M34 45L30 34', '#4a4358', 2.5)}`,
);

const socke = pic(
  '<path d="M34 4H70V48C70 56 66 62 60 66L36 86C26 94 10 90 8 78C6 70 12 64 20 60L34 50Z" fill="#4aa3e0"/><path d="M58 4H70V48C70 56 66 62 60 66L36 86C30 91 22 91 16 88C40 78 58 62 58 44Z" fill="#3a8cc8"/><path d="M32 2H72V16H32Z" fill="#ffc83d"/><path d="M20 60C10 64 6 70 8 78C10 90 26 94 36 86C38 74 30 62 20 60Z" fill="#ffc83d"/>' +
    curve('M34 26H70M34 38H70', '#fff', 5),
);

const glocke = pic(
  `${curve('M50 14V6', '#a86a1c', 7)}<circle cx="50" cy="88" r="9" fill="#a86a1c"/><path d="M50 10C70 10 76 26 77 46C78 62 82 70 90 78H10C18 70 22 62 23 46C24 26 30 10 50 10Z" fill="#ffc83d"/><path d="M50 10C70 10 76 26 77 46C78 62 82 70 90 78H64C66 54 64 28 50 10Z" fill="#e8a427"/><rect x="6" y="74" width="88" height="10" rx="5" fill="#d9921c"/>` +
    curve('M34 30C31 40 32 52 28 64', '#fff0b0', 6),
);

/** Ein blasser Kopf, an dem nur die eine gedrehte Haarlocke farbig ist. */
const LOCKE = 'M58 22C76 20 88 30 78 36C68 41 57 36 63 31C71 26 88 37 79 45C70 52 58 47 64 42C71 37 87 47 78 56C70 63 60 58 65 53C71 48 85 58 77 67C70 74 62 68 66 64C71 59 82 68 75 77C70 83 65 80 66 76';
const locke = pic(
  '<path d="M10 52C10 28 24 16 42 16C60 16 72 28 72 52C72 76 60 90 42 90C24 90 10 76 10 52Z" fill="#fbf3ee" stroke="#d6cad2" stroke-width="2"/>' +
    '<path d="M7 58C2 26 20 8 42 8C62 8 76 20 74 34C62 34 52 30 46 24C36 34 16 34 7 58Z" fill="#e6dde6" stroke="#d6cad2" stroke-width="2" stroke-linejoin="round"/>' +
    '<g opacity=".4"><circle cx="28" cy="55" r="3.6" fill="#2a2146"/><circle cx="50" cy="55" r="3.6" fill="#2a2146"/><path d="M30 73Q39 80 48 73" fill="none" stroke="#2a2146" stroke-width="2.6" stroke-linecap="round"/></g>' +
    curve(LOCKE, '#5a2f10', 8.6) +
    curve(LOCKE, '#d98a35', 5.4) +
    curve(LOCKE, '#ffcf87', 1.4),
);

const flocke = pic(
  [0, 60, 120, 180, 240, 300]
    .map((turn) => `<g transform="rotate(${turn} 50 50)">${curve('M50 50V6M50 22L38 12M50 22L62 12M50 36L40 28M50 36L60 28', '#4aa8e8', 6)}</g>`)
    .join('') + '<circle cx="50" cy="50" r="7" fill="#bfe6ff"/>',
);

const huegel = pic(
  '<path d="M0 92C14 40 34 24 52 24S88 42 100 92Z" fill="#7ccb5e"/><path d="M52 24C70 24 88 42 100 92H60C74 70 70 40 52 24Z" fill="#62b34a"/><path d="M44 92C40 80 60 74 54 62C50 52 42 50 48 38C50 34 52 30 52 25" fill="none" stroke="#e9d3a0" stroke-width="6" stroke-linecap="round"/>' +
    '<g fill="#fff"><circle cx="26" cy="66" r="3"/><circle cx="74" cy="60" r="3"/><circle cx="80" cy="80" r="3"/><circle cx="18" cy="82" r="3"/></g><g fill="#ffd23d"><circle cx="34" cy="50" r="3"/><circle cx="68" cy="76" r="3"/><circle cx="30" cy="80" r="3"/></g>' +
    curve('M58 25V14M58 14C52 14 50 6 58 3C66 6 64 14 58 14', '#3f9c4b', 4) + curve('M8 92L10 86L13 92M88 92L91 86L94 92', '#4a9a3a', 2.5),
);

const wing = '<path d="M52 60C46 36 30 14 4 10C2 20 6 26 10 30C4 32 4 40 12 44C8 48 10 56 18 58C16 64 22 70 30 70C32 78 44 82 52 74Z" fill="#fff" stroke="#8fa6d8" stroke-width="3" stroke-linejoin="round"/>';
const fluegel = pic(
  `<g transform="translate(-3 6)">${wing}${curve('M12 30C24 32 34 42 40 54M14 44C24 46 32 52 38 60M20 58C28 58 34 62 40 66', '#8fa6d8', 3)}</g><g transform="matrix(-1 0 0 1 103 6)">${wing}${curve('M12 30C24 32 34 42 40 54M14 44C24 46 32 52 38 60M20 58C28 58 34 62 40 66', '#8fa6d8', 3)}</g>`,
);

const buegel = pic(
  `${curve('M50 38V30C50 24 62 24 62 15C62 5 46 3 43 13', '#8b95b3', 6)}<path d="M50 34L95 66C99 70 97 78 90 78H10C3 78 1 70 5 66ZM50 47L20 69H80Z" fill="#c98544" fill-rule="evenodd"/>${curve('M50 39L92 69', '#e6ae74', 3)}`,
);

const schuessel = pic(
  '<path d="M34 84H66L70 94H30Z" fill="#3a86c4"/><path d="M4 36H96C96 66 78 88 50 88S4 66 4 36Z" fill="#5fb0ea"/><path d="M76 38H96C96 66 78 88 50 88C68 78 76 58 76 38Z" fill="#4798d6"/><ellipse cx="50" cy="36" rx="46" ry="13" fill="#d8efff"/><ellipse cx="50" cy="38" rx="38" ry="9" fill="#9fd0f2"/>' +
    '<g fill="#fff"><circle cx="24" cy="62" r="5"/><circle cx="42" cy="70" r="5"/><circle cx="62" cy="69" r="5"/><circle cx="78" cy="59" r="5"/></g>',
);

const schluessel = pic(
  '<g transform="rotate(-40 50 50)"><path d="M44 44H98V56H92V70H84V60H78V66H70V56H44Z" fill="#e8a427"/><circle cx="24" cy="50" r="24" fill="#ffc83d"/><circle cx="24" cy="50" r="24" fill="none" stroke="#e8a427" stroke-width="4"/><circle cx="20" cy="50" r="9" fill="#fff"/><circle cx="20" cy="50" r="9" fill="none" stroke="#e8a427" stroke-width="3"/><path d="M46 47H94" stroke="#ffe08a" stroke-width="4" stroke-linecap="round"/></g>',
);

const ruessel = pic(
  '<path d="M14 0H62C60 10 58 20 58 32C58 48 62 60 74 62C82 63 84 56 83 48L97 47C100 66 90 82 72 82C46 82 32 62 28 36C26 22 20 10 14 0Z" fill="#8fa0c8"/><path d="M44 0H62C60 10 58 20 58 32C58 48 62 60 74 62C78 63 81 61 82 58C82 70 72 74 64 70C48 62 42 30 44 0Z" fill="#a9b8da"/>' +
    `${curve('M26 14C36 18 48 18 58 14M29 28C38 32 48 32 57 28M31 42C40 46 50 44 58 40M37 56C44 56 54 52 61 48M47 68C52 66 60 62 65 56M62 78C64 74 68 68 70 62', '#6d7fab', 3)}<ellipse cx="90" cy="47" rx="8" ry="4" fill="#5b6b96"/>${curve('M84 38C82 30 76 28 72 30M90 36C91 26 90 18 88 12M96 38C99 30 100 28 100 24', '#5fb8f0', 4)}`,
);

const spatz = pic(
  `<path d="M70 58L97 74L92 82L64 70Z" fill="#6b4528"/>${curve('M44 82L42 94M54 82L54 94M36 95H46M49 95H59', '#d98a4a', 3.5)}<path d="M36 40C54 36 78 46 78 64C76 78 62 86 48 86C32 86 22 74 24 58Z" fill="#e6d6c0"/><path d="M46 46C64 42 82 54 82 72C68 76 48 70 44 58Z" fill="#9a6238"/>${curve('M52 52L70 66M58 49L78 66M50 59L62 68', '#5a371c', 3.5)}${curve('M54 62C60 60 66 62 70 68', '#fff', 3)}` +
    `<circle cx="36" cy="32" r="22" fill="#e6d6c0"/><path d="M15 26C18 12 30 8 40 10C52 12 60 24 57 40C52 34 46 28 38 26C30 24 22 24 15 26Z" fill="#7d5030"/><path d="M20 16C28 8 42 8 50 18C42 22 28 22 18 22Z" fill="#8f949f"/><path d="M18 40C20 50 28 58 38 56C42 48 36 40 26 38Z" fill="#2f2a33"/><path d="M4 34L20 27L21 40Z" fill="#4a4448"/><path d="M20 30L34 29" stroke="#2f2a33" stroke-width="4"/>${eye(31, 30, 4)}<circle cx="44" cy="40" r="4" fill="#4a3d3a"/>`,
);

const coin = (x: number, y: number): string => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6.500" fill="#ffd23d" stroke="#d9921c" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="4.500" ry="3" fill="#ffe99a"/>`;
const schatz = pic(
  '<path d="M4 94C10 66 30 48 50 48S90 66 96 94Z" fill="#e8a427"/>' +
    [[14, 88], [30, 90], [46, 88], [62, 90], [80, 88], [24, 77], [40, 76], [58, 77], [74, 76], [34, 65], [66, 65], [50, 63]].map(([x = 0, y = 0]) => coin(x, y)).join('') +
    '<path d="M26 50L20 18L36 32L50 10L64 32L80 18L74 50Z" fill="#ffc83d" stroke="#d9921c" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="17" r="5" fill="#ef4b5f"/><circle cx="50" cy="9" r="5" fill="#4a9df0"/><circle cx="80" cy="17" r="5" fill="#ef4b5f"/><circle cx="50" cy="40" r="5" fill="#ef4b5f"/><circle cx="35" cy="41" r="3.500" fill="#4fbf67"/><circle cx="65" cy="41" r="3.500" fill="#4fbf67"/>' +
    '<path d="M12 72L20 64L28 72L20 82Z" fill="#5fd0f0" stroke="#2f9cc0" stroke-width="2"/><path d="M76 66L84 58L92 66L84 76Z" fill="#ef5f86" stroke="#b8325a" stroke-width="2"/><path d="M50 74L57 68L64 74L57 83Z" fill="#6fd68a" stroke="#3a9c55" stroke-width="2"/>',
);

const latz = pic(
  '<path d="M30 8C22 14 20 24 24 32C10 38 8 54 12 70C16 88 34 95 50 95S84 88 88 70C92 54 90 38 76 32C80 24 78 14 70 8C72 26 62 36 50 36S28 26 30 8Z" fill="#fff" stroke="#6fb8ee" stroke-width="5" stroke-linejoin="round"/>' +
    `${curve('M30 8C24 2 14 4 12 10M70 8C76 2 86 4 88 10', '#6fb8ee', 4)}<circle cx="40" cy="55" r="6" fill="#c98a5a"/><circle cx="60" cy="55" r="6" fill="#c98a5a"/><circle cx="50" cy="66" r="15" fill="#dba070"/><ellipse cx="50" cy="72" rx="7" ry="5" fill="#fff0dc"/>${eye(45, 63, 2.5)}${eye(55, 63, 2.5)}<circle cx="50" cy="70" r="2" fill="${INK}"/><path d="M70 74C76 72 80 78 75 82C70 84 66 78 70 74Z" fill="#ff9a3d" opacity=".8"/>`,
);


const schaf = pic(
  `${curve('M34 74V94M46 78V95M62 78V95M74 74V94', '#4a4048', 7)}<g fill="#fff" stroke="#c9c3d6" stroke-width="3"><circle cx="38" cy="34" r="14"/><circle cx="56" cy="28" r="15"/><circle cx="75" cy="36" r="14"/><circle cx="84" cy="54" r="13"/><circle cx="75" cy="70" r="14"/><circle cx="56" cy="74" r="14"/><circle cx="38" cy="70" r="13"/></g><circle cx="58" cy="52" r="26" fill="#fff"/>` +
    `<path d="M10 38C2 38 0 46 4 50L14 48ZM42 38C50 38 52 46 48 50L38 48Z" fill="#4a4048"/><path d="M26 28C38 28 41 38 39 50C38 62 34 70 26 70S14 62 13 50C11 38 14 28 26 28Z" fill="#5b5058"/><g fill="#fff"><circle cx="19" cy="28" r="7"/><circle cx="28" cy="24" r="8"/><circle cx="36" cy="29" r="6"/></g><circle cx="21" cy="46" r="5" fill="#fff"/><circle cx="33" cy="46" r="5" fill="#fff"/>${eye(21, 46, 3)}${eye(33, 46, 3)}${curve('M23 60C25 62 29 62 31 60', '#f3b6c4', 2.5)}`,
);

/** Bild zu jedem Ding aus dem Katalog, nach geschriebenem Wort. */
export const THINGS: Readonly<Record<string, Art>> = {
  Tisch: known.tisch,
  Fisch: known.fisch,
  Tonne: tonne,
  Sonne: known.sonne,
  Hase: known.hase,
  Nase: known.nase,
  Dose: known.dose,
  Rose: known.rose,
  Hose: hose,
  Wurm: wurm,
  Turm: turm,
  Haus: known.haus,
  Maus: known.maus,
  Laus: laus,
  Kanne: kanne,
  Wanne: wanne,
  Tanne: tanne,
  Topf: topf,
  Kopf: kopf,
  Zopf: zopf,
  Buch: buch,
  Tuch: tuch,
  Kuh: kuh,
  Schuh: schuh,
  Muh: muh,
  Buh: known.geist,
  Lücke: luecke,
  Brücke: bruecke,
  Mücke: muecke,
  Socke: socke,
  Glocke: glocke,
  Locke: locke,
  Flocke: flocke,
  Hügel: huegel,
  Flügel: fluegel,
  Bügel: buegel,
  Schüssel: schuessel,
  Schlüssel: schluessel,
  Rüssel: ruessel,
  Spatz: spatz,
  Schatz: schatz,
  Latz: latz,
  Zahn: known.zahn,
  ...MORE_THINGS,
};

export const thingArt = (word: string): Art => {
  const art = THINGS[word];
  if (!art) throw new Error(`Kein Bild für "${word}"`);
  return art;
};

/** Neues Anlautbild für den Laut SCH. */
export const SCHAF = schaf;
