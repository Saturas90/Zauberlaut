/** Lokale Seite mit allen Ansagen zum Anhören, Ungeprüftes zuerst. Aufruf: npm run hoeren */
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';

interface Measured {
  text: string;
  sekunden: number;
  lautstaerke: number;
  spitze: number;
  geprueft: boolean;
  gehoert?: string;
  sicherheit?: number;
}

const root = new URL('../', import.meta.url);
const PORT = Number(process.env.PORT ?? 4180);
const KINDS: Readonly<Record<string, string>> = { laut: 'Laut', reim: 'Reimteil', wort: 'Wort', satz: 'Satz' };
/** Was die Erkennung nur mit Mühe verstanden hat, gehört ebenfalls nach oben. */
const isSure = (m: Measured): boolean => m.geprueft && (m.sicherheit ?? 0) >= 0.5;
const escape = (text: string): string => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

function page(): string {
  const report = JSON.parse(readFileSync(new URL('scripts/voice/pruefung.json', root), 'utf8')) as Record<string, Measured>;
  const rows = (checked: boolean): string =>
    Object.entries(report)
      .filter(([, m]) => isSure(m) === checked)
      .map(([name, m]) => {
        const kind = KINDS[name.split('-')[0] ?? ''] ?? '';
        const numbers = `${m.sekunden.toFixed(2)} s · Lautstärke ${m.lautstaerke} · Spitze ${m.spitze}`;
        return `<li><button data-name="${name}" aria-label="${escape(m.text)} abspielen">▶</button><b>${escape(m.text)}</b><small>${kind} · ${name}.mp3 · ${numbers}${m.gehoert ? ` · erkannt: ${escape(m.gehoert)}` : ''}</small></li>`;
      })
      .join('');
  return `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Zauberlaut anhören</title>
<style>body{font:17px system-ui;max-width:820px;margin:24px auto;padding:0 16px;color:#2c1f5e}ul{list-style:none;padding:0}li{display:grid;grid-template-columns:56px 1fr;column-gap:12px;align-items:center;padding:6px 0;border-bottom:1px solid #ddd}button{grid-row:span 2;width:52px;height:52px;border:0;border-radius:50%;background:#ffc83d;font-size:20px;cursor:pointer}small{color:#666}.all{width:auto;padding:0 20px;border-radius:26px}</style>
<h1>Alle Ansagen</h1><p>Die Stimme ist computergeneriert. Laute, Reimteile und Quatschwörter kann keine Spracherkennung prüfen. Bitte hier selbst hineinhören.</p>
<h2>Ungeprüft oder unsicher <button class="all">Alle nacheinander</button></h2><ul id="offen">${rows(false)}</ul><h2>Von der Spracherkennung verstanden</h2><ul>${rows(true)}</ul>
<script>const audio=new Audio();let queue=[];const play=n=>{audio.src='/voice/'+n+'.mp3';void audio.play();document.querySelector('[data-name="'+n+'"]').scrollIntoView({block:'nearest'})};
audio.onended=()=>{const n=queue.shift();if(n)setTimeout(()=>play(n),500)};
document.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.name){queue=[];play(b.dataset.name)}else{queue=[...document.querySelectorAll('#offen [data-name]')].map(x=>x.dataset.name);play(queue.shift())}}</script></html>`;
}

createServer((request, response) => {
  const name = /^\/voice\/([a-z-]+\.mp3)$/.exec(request.url ?? '')?.[1];
  const file = name ? new URL(`src/voice/${name}`, root) : null;
  if (file && existsSync(file)) response.writeHead(200, { 'content-type': 'audio/mpeg' }).end(readFileSync(file));
  else if (request.url === '/') response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page());
  else response.writeHead(404).end();
}).listen(PORT, '127.0.0.1', () => console.log(`Bitte im Browser öffnen: http://127.0.0.1:${PORT}/  (Beenden mit Strg+C)`));
