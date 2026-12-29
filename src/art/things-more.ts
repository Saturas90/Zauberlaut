import { curve, eye, INK, pic } from './pic';

/** Die Dinge der später dazugekommenen Rätsel. */

const hund = pic(
  '<path d="M50 10C70 10 82 24 82 46C82 62 78 72 70 80C64 88 58 91 50 91S36 88 30 80C22 72 18 62 18 46C18 24 30 10 50 10Z" fill="#d99a5b"/><path d="M50 10C56 10 60 12 60 20C60 36 56 44 50 48C44 44 40 36 40 20C40 12 44 10 50 10Z" fill="#fff3e2"/>' +
    '<path d="M28 14C12 8 2 24 4 46C5 62 12 72 20 70C28 66 26 50 28 38C29 30 34 22 28 14ZM72 14C88 8 98 24 96 46C95 62 88 72 80 70C72 66 74 50 72 38C71 30 66 22 72 14Z" fill="#8a4f26"/>' +
    `<path d="M50 50C64 50 74 60 72 72C70 84 60 88 50 88S30 84 28 72C26 60 36 50 50 50Z" fill="#fff3e2"/><path d="M43 78H57V90A7 7 0 0 1 43 90Z" fill="#f0708c"/>${curve('M50 80V89', '#c94a68', 2.5)}<path d="M39 56C39 50 61 50 61 56C61 63 54 68 50 68S39 63 39 56Z" fill="${INK}"/><ellipse cx="46" cy="55" rx="4" ry="2" fill="#fff" opacity=".6"/>` +
    `${curve('M50 68V75M36 74C40 80 47 80 50 75C53 80 60 80 64 74', INK, 3)}${eye(34, 42, 5.5)}${eye(66, 42, 5.5)}<g fill="#c9a98a"><circle cx="35" cy="66" r="1.600"/><circle cx="33" cy="71" r="1.600"/><circle cx="65" cy="66" r="1.600"/><circle cx="67" cy="71" r="1.600"/></g>`,
);

const mund = pic(
  '<path d="M2 42C16 30 26 18 38 18C44 18 47 22 50 25C53 22 56 18 62 18C74 18 84 30 98 42C88 72 70 86 50 86S12 72 2 42Z" fill="#e23b55"/><path d="M13 43C28 38 38 36 50 38C62 36 72 38 87 43C78 62 66 70 50 70S22 62 13 43Z" fill="#6e1a2e"/>' +
    `<path d="M17 42C30 38 40 37 50 39C60 37 70 38 83 42C80 48 77 51 74 53H26C23 51 20 48 17 42Z" fill="#fff"/>${curve('M32 40V52M41 38.500V53M50 39V53M59 38.500V53M68 40V52', '#cfd6e8', 1.8)}<path d="M32 62C38 54 62 54 68 62C62 69 38 69 32 62Z" fill="#f58299"/>` +
    curve('M30 78C40 82 52 83 62 80M26 29C30 25 34 24 38 24', '#ff9aad', 4),
);

const hahn = pic(
  '<path d="M66 60C62 40 70 18 88 14C80 22 80 28 82 30C88 24 96 26 98 32C90 32 88 38 88 42C94 40 98 44 98 50C90 50 86 58 78 70Z" fill="#2f8a6a"/><path d="M66 60C64 46 70 32 80 30C76 40 78 44 80 46C86 42 90 46 90 50C84 52 82 62 76 70Z" fill="#3f6fc4"/>' +
    `${curve('M46 82V95M58 82V95M46 95L38 97M46 95H53M58 95L51 97M58 95H66', '#e8902a', 4)}<path d="M24 34C30 22 44 24 46 36C48 48 58 52 70 52C82 54 80 74 68 82C54 90 34 86 28 70C24 58 26 46 24 34Z" fill="#c9622a"/>` +
    '<path d="M23 34C28 20 46 22 47 36C48 46 52 52 56 56C48 62 32 62 25 54C24 46 24 40 23 34Z" fill="#f2b23a"/><path d="M46 60C56 54 72 58 72 68C68 78 52 78 46 60Z" fill="#8f3f1c"/>' +
    `${curve('M52 64C56 70 64 72 70 69', '#d98a4a', 3)}<path d="M22 26C16 20 18 12 23 13C23 5 31 4 32 11C36 4 44 7 42 15C48 14 50 22 44 28C38 27 28 28 24 32Z" fill="#e8344a"/><path d="M22 34L6 40L22 45L28 40Z" fill="#ffb02e"/><path d="M22 44C16 48 17 58 23 59C29 58 29 49 27 44Z" fill="#e8344a"/><circle cx="31" cy="33" r="5.500" fill="#fff"/>${eye(30, 33, 3.4)}`,
);

const puppe = pic(
  `${curve('M40 78L37 92M60 78L63 92', '#f6c9a4', 9)}<path d="M30 91H42V99H27A5 5 0 0 1 30 91ZM70 91H58V99H73A5 5 0 0 0 70 91Z" fill="#4a72c0"/>${curve('M38 54L20 66M62 54L80 66', '#f6c9a4', 9)}<path d="M40 48H60L74 82H26Z" fill="#ef5f86"/><path d="M29 74H71L74 82H26Z" fill="#fff"/><path d="M42 56H58V72H42Z" fill="#fff" stroke="#ef9ab2" stroke-width="1.500"/><path d="M50 69C44 65 44 59 47 59S50 61 50 62C50 61 50 59 53 59S56 65 50 69Z" fill="#ef4b5f"/>` +
    '<path d="M24 28C8 30 6 48 12 60C18 62 22 58 22 52C24 44 28 38 32 34ZM76 28C92 30 94 48 88 60C82 62 78 58 78 52C76 44 72 38 68 34Z" fill="#e8872a"/><path d="M8 49H24V55H8ZM76 49H92V55H76Z" fill="#4a9df0"/>' +
    `<circle cx="50" cy="28" r="25" fill="#fbdcc0"/><path d="M24 30C22 8 38 1 50 1S78 8 76 30C70 16 62 13 50 14S30 16 24 30Z" fill="#e8872a"/>${curve('M33 6C31 9 30 12 29 16M42 3C41 6 40 9 40 13M58 3C59 6 60 9 60 13M67 6C69 9 70 12 71 16', '#b85f12', 2)}${eye(40, 28, 5)}${eye(60, 28, 5)}` +
    `${curve('M34 24L31 21M37 21L35 17M66 24L69 21M63 21L65 17', INK, 1.8)}<g fill="#f58299"><circle cx="32" cy="38" r="4.500"/><circle cx="68" cy="38" r="4.500"/></g>${curve('M41 39C45 45 55 45 59 39', '#c93f52', 3)}${curve('M24 62L28 68M30 58L34 64M76 62L72 68M70 58L66 64', '#c98a62', 1.8)}`,
);

const suppe = pic(
  `${curve('M34 24C28 18 38 13 33 5M50 22C44 16 54 11 49 3M66 24C60 18 70 13 65 5', '#fff', 5)}${curve('M74 46L97 20', '#9aa6c4', 6)}<path d="M4 46H96C96 72 80 90 50 90S4 72 4 46Z" fill="#fff" stroke="#c3cbe0" stroke-width="2.500"/><path d="M30 88H70L73 96H27Z" fill="#dfe5f3"/>${curve('M10 62C26 74 74 74 90 62', '#ef5b52', 5)}<ellipse cx="50" cy="46" rx="46" ry="16" fill="#fff" stroke="#c3cbe0" stroke-width="2.500"/><ellipse cx="50" cy="47" rx="39" ry="12" fill="#f59a2e"/>` +
    '<g fill="#e8602a"><ellipse cx="28" cy="46" rx="6" ry="3.500"/><ellipse cx="56" cy="54" rx="6" ry="3.500"/><ellipse cx="46" cy="40" rx="5" ry="3"/></g><g fill="#6fc04e"><circle cx="38" cy="50" r="2.800"/><circle cx="64" cy="43" r="2.800"/><circle cx="71" cy="50" r="2.800"/><circle cx="20" cy="50" r="2.400"/></g>' +
    curve('M42 54C46 50 48 57 52 53M56 45C59 42 61 48 65 45M30 41C33 38 35 43 38 40', '#ffe08a', 2.6),
);

const wal = pic(
  `${curve('M34 34C34 24 32 18 24 16C18 15 16 20 18 24M34 34C34 24 37 18 44 16C50 15 52 20 50 24', '#5fb8f0', 4.5)}<path d="M4 62C4 44 18 34 38 34C58 34 66 48 76 52C80 48 80 42 78 36C70 36 66 30 66 24C74 22 80 26 83 31C86 26 92 21 99 24C98 32 94 37 88 38C92 56 88 88 52 90C22 92 4 82 4 62Z" fill="#3f7fd0"/>` +
    `<path d="M4 64C14 72 30 74 46 70C44 82 40 88 36 89C18 87 5 78 4 64Z" fill="#e6f2ff"/>${curve('M12 72C14 76 17 79 20 81M22 74C24 79 26 83 29 86M33 74C34 79 35 83 38 86', '#a9c6ea', 2.5)}${curve('M5 64C16 72 32 74 46 70', INK, 2.5)}<path d="M50 72C58 70 68 76 68 86C58 88 50 82 50 72Z" fill="#2f66b0"/>${eye(28, 58, 4.5)}${curve('M46 42C54 44 60 50 66 55', '#7fb0ea', 4)}`,
);

const schalStripes = (d: string): string => `<path d="${d}" fill="none" stroke="#ffd23d" stroke-width="6"/>`;
const schal = pic(
  `${curve('M57 90V98M63 90V98M69 90V98M75 90V98M26 80L22 88M32 82L29 90M38 84L36 92M44 86L43 94', '#c92c3f', 3.5)}<path d="M52 44L78 42L80 92H54Z" fill="#e8413f"/>${schalStripes('M52.500 60H78.500M53 72H79M53.500 84H79.500')}<path d="M36 44L62 52L48 88L20 80Z" fill="#f2605a"/>${schalStripes('M31.500 54L58 62M27 65L54 73M23 75L50 84')}` +
    `<path d="M50 4C78 4 94 14 94 28S78 54 50 54S6 42 6 28S22 4 50 4Z" fill="#e8413f"/><ellipse cx="50" cy="20" rx="30" ry="9" fill="#8f2230"/>${schalStripes('M20 30L15 45M35 31L31 52M72 30L77 48M85 26L90 39')}<path d="M44 34C52 30 66 32 68 40C70 50 60 58 52 56C42 54 38 40 44 34Z" fill="#f2605a"/>${schalStripes('M50 32L47 54M62 32L59 57')}`,
);

const ziege = pic(
  '<path d="M34 64H43V95H34ZM76 62H85V95H76Z" fill="#e4e0ea"/><path d="M46 66H54V91H46ZM66 64H74V91H66Z" fill="#c9c3d6"/><path d="M34 88H43V96H34ZM76 88H85V96H76ZM46 85H54V92H46ZM66 85H74V92H66Z" fill="#4a4358"/><path d="M84 42C88 34 94 32 97 36C96 42 92 46 87 50Z" fill="#fff" stroke="#c9c3d6" stroke-width="2"/>' +
    '<path d="M36 40C48 34 78 34 86 42C94 52 90 68 82 70C68 74 48 74 38 68C28 62 26 46 36 40Z" fill="#fff" stroke="#c9c3d6" stroke-width="2"/>' +
    `<path d="M22 20C20 8 28 0 42 2C34 6 32 12 34 20ZM32 22C34 10 44 4 56 8C46 10 44 16 42 26Z" fill="#b98a4a" stroke="#8f6530" stroke-width="2"/><path d="M36 30C46 26 54 30 54 36C46 40 40 40 36 36Z" fill="#e9c6cc" stroke="#c9c3d6" stroke-width="2"/><path d="M26 18C38 16 42 26 40 36C40 48 34 58 24 60C12 62 4 58 6 52C8 44 14 42 16 34C16 26 18 20 26 18Z" fill="#fff" stroke="#c9c3d6" stroke-width="2"/>` +
    `<path d="M14 60C14 70 18 78 24 84C30 76 32 66 30 57Z" fill="#d9d2e2"/>${curve('M20 64L22 76M26 62V74', '#b3a9c2', 2)}<ellipse cx="9" cy="50" rx="4" ry="3" fill="#e79aa8"/>${curve('M9 56C13 58 17 57 20 54', INK, 2.5)}<ellipse cx="25" cy="33" rx="5.500" ry="5" fill="#ffd86a"/><rect x="21" y="31.500" width="8" height="3.200" rx="1.500" fill="${INK}"/>`,
);

const wiege = pic(
  `${curve('M6 80C26 98 74 98 94 80', '#8a5023', 8)}<path d="M20 70L16 88H25L29 72ZM80 70L84 88H75L71 72Z" fill="#a9672c"/><path d="M4 12C4 4 18 4 20 14L28 76H16Z" fill="#c98544"/><path d="M96 30C96 24 86 24 84 32L72 76H84Z" fill="#c98544"/><path d="M12 34C20 26 34 28 36 40L38 50H14Z" fill="#fff" stroke="#c3cbe0" stroke-width="2"/><path d="M32 46C44 32 78 36 90 46V56H30Z" fill="#8fc4ff"/>` +
    '<g fill="#fff"><circle cx="50" cy="44" r="3"/><circle cx="64" cy="43" r="3"/><circle cx="77" cy="46" r="3"/></g><path d="M10 48H92L82 80H20Z" fill="#e0a05c"/><path d="M8 46H94V54H8Z" fill="#c98544"/>' +
    `${curve('M26 58L30 77M40 58L42 77M62 58L60 77M76 58L72 77', '#b87a3c', 3)}<path d="M51 74C40 66 42 57 47 58C50 58 51 61 51 62C51 61 52 58 55 58C60 57 62 66 51 74Z" fill="#ef6f8b"/>`,
);

const bauch = pic(
  '<path d="M50 18C80 18 94 36 94 58S78 92 50 92S6 80 6 58S20 18 50 18Z" fill="#f3c39a"/><path d="M80 32C90 40 94 48 94 58C94 80 78 92 50 92C76 82 86 62 80 32Z" fill="#e3a87c"/>' +
    `<path d="M20 0H80C88 6 92 16 92 26C70 16 30 16 8 26C8 16 12 6 20 0Z" fill="#4a9df0"/><path d="M34 3V15M66 3V15" stroke="#8cc4ff" stroke-width="5"/>${curve('M8 26C30 16 70 16 92 26', '#2a6fc0', 4)}<path d="M10 76C30 90 70 90 90 76L92 100H8Z" fill="#6b4a9c"/>${curve('M10 77C30 91 70 91 90 77', '#4a3078', 6)}<ellipse cx="50" cy="58" rx="5" ry="6.500" fill="#a85f3d"/>${curve('M43 53C46 49 54 49 57 53', '#c98058', 3)}${curve('M24 42C28 36 34 32 40 30', '#ffe0c4', 5)}`,
);

const rauch = pic(
  '<path d="M34 78H66V100H34Z" fill="#c2553f"/><path d="M30 72H70V81H30Z" fill="#9b3f2d"/><path d="M34 90H66M44 81V90M57 81V90M50 90V100" stroke="#e39a84" stroke-width="2"/>' +
    '<g fill="#8d92a8"><circle cx="50" cy="64" r="11"/><circle cx="42" cy="50" r="14"/><circle cx="60" cy="46" r="15"/><circle cx="42" cy="28" r="17"/><circle cx="66" cy="24" r="18"/><circle cx="84" cy="12" r="13"/><circle cx="56" cy="12" r="14"/></g><g fill="#b4b9ca"><circle cx="47" cy="62" r="6"/><circle cx="38" cy="46" r="8"/><circle cx="58" cy="41" r="9"/><circle cx="38" cy="23" r="10"/><circle cx="64" cy="18" r="11"/><circle cx="83" cy="8" r="7"/></g>',
);

const lauch = pic(
  `<g transform="rotate(32 50 50)">${curve('M44 96L40 106M50 97V108M56 96L60 106M47 97L45 107M53 97L56 107', '#d9c9a0', 2.2)}<path d="M42 50C32 34 20 20 14 -2C28 4 42 22 48 42ZM58 50C68 34 80 20 86 -2C72 4 58 22 52 42Z" fill="#2f8a4a"/><path d="M43 50C38 30 34 12 38 -8C48 4 52 24 52 46ZM57 50C62 30 66 12 62 -8C52 4 48 24 48 46Z" fill="#4fb85c"/>` +
    `<path d="M40 40H60L62 90C62 98 38 98 38 90Z" fill="#f6fbe8"/><path d="M40 38C44 34 56 34 60 38L61 62H39Z" fill="#a5dc7c"/><path d="M40 38C44 34 56 34 60 38V48H40Z" fill="#6fc760"/>${curve('M45 40V92M50 38V94M55 40V92', '#cfe3b0', 1.8)}${curve('M22 8C32 18 40 30 44 42M78 8C68 18 60 30 56 42', '#7cd07c', 2)}</g>`,
);

const tasche = pic(
  `${curve('M28 40C28 -4 72 -4 72 40', '#8a3f6a', 7)}<path d="M14 36H86L96 90C96 95 92 97 88 97H12C8 97 4 95 4 90Z" fill="#d9578f"/><path d="M76 36H86L96 90C96 95 92 97 88 97H76C84 80 82 56 76 36Z" fill="#b83f74"/><path d="M12 36H88L84 62C80 70 60 74 50 74S20 70 16 62Z" fill="#ef7fae"/><path d="M12 36H88L84 62C80 70 60 74 50 74S20 70 16 62Z" fill="none" stroke="#b83f74" stroke-width="3"/>` +
    '<rect x="41" y="64" width="18" height="18" rx="5" fill="#ffc83d"/><circle cx="50" cy="73" r="4" fill="#b67f1f"/><g fill="#ffc83d"><circle cx="28" cy="40" r="5"/><circle cx="72" cy="40" r="5"/></g>',
);

const flasche = pic(
  '<path d="M44 14C44 2 56 2 56 14C56 20 62 22 64 28H36C38 22 44 20 44 14Z" fill="#e8a05c"/><path d="M30 27H70V40H30Z" fill="#4a9df0"/><path d="M38 28V39M46 28V39M54 28V39M62 28V39" stroke="#2a6fc0" stroke-width="2.500"/><path d="M32 40H68C76 46 78 52 78 60V88C78 95 72 98 66 98H34C28 98 22 95 22 88V60C22 52 24 46 32 40Z" fill="#e6f4ff" stroke="#9cc4e6" stroke-width="3"/>' +
    '<path d="M25 58C40 54 60 62 75 58V88C75 93 71 95 66 95H34C29 95 25 93 25 88Z" fill="#fff"/><path d="M58 66H72M64 74H72M58 82H72" stroke="#4a9df0" stroke-width="3" stroke-linecap="round"/><path d="M32 52V84" stroke="#cfe6f7" stroke-width="5" stroke-linecap="round"/><path d="M44 84C34 77 36 69 41 70C43 70 44 72 44 73C44 72 45 70 47 70C52 69 54 77 44 84Z" fill="#ff8fb1"/>',
);

const knopf = pic(
  '<circle cx="50" cy="53" r="45" fill="#b8325a"/><circle cx="50" cy="48" r="45" fill="#ef5f86"/><circle cx="50" cy="48" r="34" fill="#e04a74"/><path d="M50 14A34 34 0 0 1 84 48C84 30 70 20 50 20S16 30 16 48A34 34 0 0 1 50 14Z" fill="#b8325a"/>' +
    `<g fill="#6e1a36"><circle cx="38" cy="37" r="7"/><circle cx="62" cy="37" r="7"/><circle cx="38" cy="60" r="7"/><circle cx="62" cy="60" r="7"/></g>${curve('M38 37L62 60M62 37L38 60', '#fff3c4', 5)}${curve('M14 34C18 24 26 14 36 11', '#ffb3c8', 5)}`,
);

const taube = pic(
  `${curve('M46 82L43 95M56 82L57 95M43 95L36 97M43 95H50M57 95L50 97M57 95H64', '#e8606a', 3.5)}<path d="M66 56L99 70L95 82L62 76Z" fill="#5f6a88"/><path d="M28 36C34 44 44 44 58 46C76 50 84 62 78 72C70 84 46 90 34 78C24 68 22 50 28 36Z" fill="#a3aec8"/><path d="M42 54C58 48 80 58 86 72C70 78 48 76 42 54Z" fill="#c3ccdf"/>${curve('M56 72C62 68 66 60 66 55M67 74C72 70 75 66 76 62', '#4a5370', 4.5)}` +
    `<path d="M16 26C18 14 36 10 42 24C44 34 46 40 50 46C44 58 28 60 24 50C24 40 20 34 16 26Z" fill="#7d8aa8"/><path d="M25 42C32 46 40 44 45 38L50 46C46 56 30 60 24 51Z" fill="#4fae8f"/><path d="M24 50C32 56 42 54 50 46C50 58 32 66 25 58Z" fill="#a870c0"/><path d="M19 22L4 31L20 33Z" fill="#4a4358"/><ellipse cx="17" cy="25" rx="3" ry="2" fill="#e9edf6"/><circle cx="28" cy="24" r="5" fill="#ff9a3d"/><circle cx="28" cy="24" r="2.800" fill="${INK}"/>`,
);

const berry = (x: number, y: number): string => `<circle cx="${x}" cy="${y}" r="11.500" fill="#7a3fb0" stroke="#542a80" stroke-width="2"/><circle cx="${x - 3.5}" cy="${y - 3.5}" r="3.200" fill="#c9a0ea"/>`;
const traube = pic(
  `${curve('M50 24C50 14 54 8 60 3', '#7a4f2c', 6)}<path d="M50 20C38 22 26 18 18 22C20 14 14 10 12 4C22 6 28 0 36 2C44 4 50 10 50 20Z" fill="#4fae45"/>${curve('M20 9C32 10 42 14 49 20', '#2f7a34', 2.5)}` +
    [[24, 34], [42, 31], [60, 31], [77, 35], [32, 49], [51, 47], [69, 50], [40, 64], [60, 64], [50, 79], [50, 90]].map(([x = 0, y = 0]) => berry(x, y)).join(''),
);

const schraube = pic(
  '<g transform="rotate(35 50 50)"><path d="M42 28H58V82L50 100L42 82Z" fill="#aab4cd"/><path d="M52 28H58V82L50 100Z" fill="#8893b3"/>' +
    `${curve('M38 42L62 36M38 52L62 46M38 62L62 56M38 72L62 66M39 82L61 76M44 91L57 86', '#5f6a8c', 4.5)}<path d="M24 14C24 2 76 2 76 14V20C76 24 62 30 50 30S24 24 24 20Z" fill="#c4cde4"/><path d="M60 5C70 6 76 9 76 14V20C76 24 66 28 56 29C64 22 66 12 60 5Z" fill="#9aa6c4"/><ellipse cx="50" cy="13" rx="26" ry="9" fill="#d6def0"/><path d="M27 10L73 13V18L27 15Z" fill="#4a5370"/></g>`,
);

export const MORE_THINGS = {
  Hund: hund,
  Mund: mund,
  Hahn: hahn,
  Puppe: puppe,
  Suppe: suppe,
  Wal: wal,
  Schal: schal,
  Ziege: ziege,
  Wiege: wiege,
  Bauch: bauch,
  Rauch: rauch,
  Lauch: lauch,
  Tasche: tasche,
  Flasche: flasche,
  Knopf: knopf,
  Taube: taube,
  Traube: traube,
  Schraube: schraube,
};
