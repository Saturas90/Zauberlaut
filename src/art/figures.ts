import { curve, eye, INK } from './pic';
import type { Art } from './svg';

/** Zausel, der Zauberzottel. Frei erfunden. Er steht dem Kind zur Seite. */
function zausel(mouth: string, eyes: string, extra = ''): Art {
  return {
    w: 140,
    h: 170,
    body:
      `${curve('M112 112C124 106 130 96 128 84', '#27a59b', 12)}<path d="M126 88L118 40" stroke="#8a5434" stroke-width="5" stroke-linecap="round"/><path d="M116 14L121 26L134 28L124 36L127 49L116 42L105 49L108 36L98 28L111 26Z" fill="#ffd23d" stroke="#e8a427" stroke-width="2"/>` +
      '<path d="M70 58C92 54 104 66 104 80C114 84 116 96 110 104C118 112 114 126 106 130C108 144 94 154 84 150C78 158 62 158 56 150C46 154 32 144 34 130C26 126 22 112 30 104C24 96 26 84 36 80C36 66 48 54 70 58Z" fill="#35c2b6"/>' +
      '<path d="M70 104C86 104 92 116 90 128C88 142 80 146 70 146S52 142 50 128C48 116 54 104 70 104Z" fill="#b9f1ea"/><g class="foot"><ellipse cx="54" cy="156" rx="14" ry="8" fill="#ff9a3d"/></g><g class="foot other"><ellipse cx="86" cy="156" rx="14" ry="8" fill="#ff9a3d"/></g>' +
      `${curve('M30 112C20 116 16 124 18 132', '#27a59b', 12)}<path d="M28 66C40 40 52 16 78 4C76 14 84 18 92 16C90 34 100 52 112 66C90 78 50 78 28 66Z" fill="#6a45c9"/><path d="M28 66C50 78 90 78 112 66L108 58C90 68 52 68 33 57Z" fill="#ffd23d"/><path d="M66 30L69 37L77 38L71 43L73 51L66 47L59 51L61 43L55 38L63 37Z" fill="#ffd23d"/>` +
      `${eyes}<g fill="#ff8f7a" opacity=".6"><circle cx="42" cy="102" r="6"/><circle cx="98" cy="102" r="6"/></g>${mouth}${extra}`,
  };
}

const open = `<circle cx="55" cy="88" r="11" fill="#fff"/><circle cx="85" cy="88" r="11" fill="#fff"/>${eye(56, 89, 6)}${eye(84, 89, 6)}`;

export const ZAUSEL = zausel(curve('M60 103C65 110 75 110 80 103', INK, 3.5), open);
export const ZAUSEL_HAPPY = zausel(`<path d="M56 101H84C83 114 76 119 70 119S57 114 56 101Z" fill="${INK}"/><path d="M62 113C66 109 74 109 78 113C76 118 64 118 62 113Z" fill="#ef6f8b"/>`, open);
export const ZAUSEL_SLEEPY = zausel(
  `<ellipse cx="70" cy="107" rx="9" ry="8" fill="${INK}"/>`,
  curve('M45 90C50 95 60 95 65 90M75 90C80 95 90 95 95 90', INK, 4),
);

/** Der freche Wirbelwind, der alles vertauscht hat. */
export const WIRBELWIND: Art = {
  w: 140,
  h: 160,
  body:
    '<path d="M10 24C10 6 130 6 130 24C130 40 112 44 112 52C112 66 100 70 98 78C96 92 86 96 84 104C82 120 74 128 70 154C64 130 54 124 54 106C52 96 42 94 40 80C38 70 26 66 26 54C26 44 10 40 10 24Z" fill="#b9c8ee"/>' +
    '<ellipse cx="70" cy="22" rx="60" ry="15" fill="#dfe8fd"/><ellipse cx="70" cy="22" rx="38" ry="8" fill="#97abdf"/>' +
    curve('M14 34C40 50 100 50 126 34M28 60C50 72 92 72 110 58M42 86C56 94 84 94 96 84M54 110C62 116 76 116 83 108', '#8096d2', 5) +
    `<circle cx="52" cy="57" r="10" fill="#fff"/><circle cx="86" cy="57" r="10" fill="#fff"/>${eye(54, 58, 5.5)}${eye(84, 58, 5.5)}${curve('M40 44L60 50M98 44L78 50', INK, 4)}${curve('M54 76C62 86 78 86 88 74', INK, 4)}`,
};

/** Alberne Gesichter für Quatschwörter, sie liegen über dem Ausgangsding. */
export const SILLY_FACES: readonly Art[] = [
  `<circle cx="34" cy="36" r="17" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="68" cy="34" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="40" cy="41" r="6" fill="${INK}"/><circle cx="63" cy="30" r="5" fill="${INK}"/><path d="M26 62C40 72 62 72 78 60C76 78 66 84 52 84S28 78 26 62Z" fill="${INK}"/><path d="M42 74C48 70 58 70 62 74C64 92 60 98 52 98S40 92 42 74Z" fill="#ff6f91"/>${curve('M52 78V90', '#d9456a', 2.5)}`,
  `<circle cx="32" cy="38" r="15" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="70" cy="38" r="15" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="40" cy="40" r="6" fill="${INK}"/><circle cx="62" cy="40" r="6" fill="${INK}"/><circle cx="51" cy="56" r="10" fill="#ff5a5a"/><circle cx="48" cy="52" r="3" fill="#fff"/>${curve('M22 68C34 86 68 86 80 68', INK, 5)}<path d="M44 78H58V88H44Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`,
  `${curve('M22 42C28 30 40 30 46 42', INK, 5)}<circle cx="69" cy="37" r="16" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="69" cy="42" r="7" fill="${INK}"/><path d="M12 60C26 50 42 52 50 58C58 52 74 50 88 60C78 72 60 72 50 64C40 72 22 72 12 60Z" fill="#7a4326"/>${curve('M34 80C42 90 60 90 68 78', INK, 5)}`,
].map((body) => ({ w: 100, h: 100, body }));
