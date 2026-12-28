import './style.css';
import { openStore } from './store';
import { App } from './ui/app';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Seite unvollständig');
const app = new App(openStore(), root);

// Zugang für automatische Tests, ausschließlich mit ?test=1. Er liest nur mit und steuert nichts.
if (new URLSearchParams(window.location.search).get('test') === '1') {
  window.zauberlautTest = {
    spoken: () => [...app.voice.log],
    lastCastMs: () => app.puzzle?.lastCastMs ?? 0,
    paused: () => app.clock.paused,
    land: () => {
      const { view, reached } = app.land;
      return view && { ...view.spot, reached };
    },
    landSpot: (id) => app.land.view?.onScreen(id) ?? null,
    landShows: (id) => app.land.view?.shows(id) ?? null,
  };
}

/** Legt das ganze Spiel auf dem Gerät ab, danach startet es ohne Netz. */
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // Ohne Service Worker läuft das Spiel weiter, nur eben nicht offline.
  });
}
