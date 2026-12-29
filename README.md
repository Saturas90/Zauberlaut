# Zauberlaut

Ein Lern-Rätselspiel für Kinder, die noch nicht lesen können. Ein Wirbelwind hat im Zauberland die Anlaute vertauscht: Im Bach schwimmt ein Tisch, am Himmel hängt eine Tonne. Das Kind tauscht den ersten Laut aus, und das Ding verwandelt sich zurück.

**Spielen: https://saturas90.github.io/Zauberlaut/**

Läuft im Browser auf Android, iPad und PC. Über „Zum Startbildschirm hinzufügen“ wird es zur App. Nach dem ersten Laden braucht es kein Internet mehr.

Das Kind steuert Zausel, den Zauberlehrling, frei durch eine 3D-Welt aus Wiese, Dorf und Bergen. Überall dort, wo ein Wirbelwind kreist, stimmt etwas nicht. Zausel springt hinein, das Kind löst das Rätsel, und zurück in der Welt hat sich die Stelle verwandelt.

## Durch die Welt laufen

- **Tippen:** Zausel läuft dorthin. Auf ein Rätsel getippt, läuft er hin und springt gleich hinein.
- **Finger liegen lassen:** Er läuft dem Finger nach.
- **Tastatur:** Pfeiltasten oder WASD, die Leertaste springt hinein.

Lichtstrahl und gelber Pfeil zeigen zum nächsten ungelösten Rätsel. Die Reihenfolge ist aber frei. Der Knopf mit den vier Punkten öffnet die Übersicht als Abkürzung. Kann ein Gerät kein 3D, spielt man alles von dort.

## So geht ein Rätsel

1. Eine Stimme sagt, was nicht stimmt: „Nanu! Im Bach schwimmt ein Tisch.“
2. Tipp auf das Ding: Es wird zerlegt, „T ... isch“.
3. Tipp auf einen Lautstein: Er sagt seinen Laut und ist ausgewählt.
4. Tipp auf das Ding, oder den Stein daraufziehen: „F ... isch ... Fisch!“

Falsche Steine ergeben etwas Lustiges, sonst passiert nichts. Nach Fehlversuchen helfen Stimme, Umriss und ein leuchtender Stein. Im dritten Kapitel gibt es meist zwei Plätze für Steine, etwa für B und R. Sind beide belegt, zaubert es von selbst. Gelöste Paare sammelt das Zauberbuch. Es gibt 24 Rätsel in drei Kapiteln, von leicht bis schwer, keine Punkte und keinen Zeitdruck.

## Für Eltern

Den Knopf oben rechts auf der Startseite drei Sekunden halten. Dort lassen sich eigene Laute aufnehmen, alle Rätsel freischalten und der Fortschritt zurücksetzen.

Alles bleibt auf dem Gerät. Es gibt keine Konten, keine Werbung, kein Tracking und keine Aufrufe fremder Server.

**Die Stimme im Spiel ist computergeneriert** (siehe [scripts/voice](scripts/voice/README.md)).

## Auf dem Gerät installieren

- **iPad:** Adresse in Safari öffnen, *Teilen*, *Zum Home-Bildschirm*. Dann einmal mit Internet über das neue Symbol starten.
- **Android:** Adresse in Chrome öffnen, im Menü *App installieren* oder *Zum Startbildschirm hinzufügen*.
- **PC:** Adresse im Browser öffnen.

Auf dem iPad haben Safari und das Symbol getrennte Speicher. Laute deshalb erst nach dem Installieren in der App aufnehmen.

## Entwickeln

Node 22.13 oder neuer, Windows oder Linux.

| Befehl | Wirkung |
| --- | --- |
| `npm ci` | Abhängigkeiten holen |
| `npx playwright install chromium webkit` | Browser für die Tests holen |
| `npm run dev` | Spiel lokal starten |
| `npm run verify` | alles prüfen: Typen, Lint, Unit-Tests, Build, beide Browser |
| `npm run hoeren` | lokale Seite mit allen Ansagen, Ungeprüftes oben |
| `npm run bilder` | jedes Ding einzeln als PNG zeichnen, für den Bildertest |
| `npm run icons` | App-Symbole neu zeichnen |

- `src/core`: Rätselkatalog, Spielzustand und Bots, ohne Browser
- `src/art`: alle Bilder als SVG, selbst gezeichnet
- `src/audio`: Ansagen, Effekte, eigene Aufnahmen
- `src/land`: die 3D-Welt, aus einfachen Körpern gebaut (Karte und Laufregeln stehen in `src/core/land.ts`)
- `src/ui`: Oberfläche
- `scripts/voice`: erzeugt die Ansagen

Nach jedem Push auf `main` prüft die CI alles. Ist sie grün, wird die Seite veröffentlicht und einmal probegespielt.

Die 3D-Welt nutzt [three.js](https://threejs.org) (MIT-Lizenz, siehe [public/lizenzen.txt](public/lizenzen.txt)).

Warum etwas so ist, steht in [DECISIONS.md](DECISIONS.md), der Stand in [PROGRESS.md](PROGRESS.md).
