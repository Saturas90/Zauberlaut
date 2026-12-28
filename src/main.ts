import './style.css';
import { wordArt } from './art/glyphs';
import { svgInline } from './art/svg';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Seite unvollständig');
root.innerHTML = `<h1 class="title" aria-label="Zauberlaut">${svgInline(wordArt('ZAUBERLAUT', ['#ffd23d', '#fff']))}</h1>`;

/** Legt das ganze Spiel auf dem Gerät ab, danach startet es ohne Netz. */
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // Ohne Service Worker läuft das Spiel weiter, nur eben nicht offline.
  });
}
