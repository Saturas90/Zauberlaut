TITEL: Zauberlaut
REPO: https://github.com/Saturas90/Zauberlaut (öffentlich, noch leer)
ORDNER: G:\AIWorkspace\Zauberlaut
VORLAGE: https://github.com/Saturas90/Hopsabet
         lokal: G:\AIWorkspace\Hopsabet (nur lesen, nichts ändern)
ZIELGRUPPE: Kind, 6 Jahre, kann noch nicht lesen

# Auftrag
Baue ein fertiges Lern-Rätselspiel als Web-App für Android, iPad und PC und
veröffentliche es über GitHub Pages. Arbeite autonom, bis alle
Fertig-Kriterien erfüllt sind. Stelle keine Rückfragen: Triff die einfachste
sinnvolle Entscheidung und notiere sie in DECISIONS.md. Halte den Stand in
PROGRESS.md fest.

# Start
1. Klone das Repo in den ORDNER. Gibt es ihn schon, arbeite dort weiter und
   lies zuerst PROGRESS.md.
2. Lege diesen Auftrag als docs/AUFTRAG.md ab und lies ihn nach jeder
   Unterbrechung neu.
3. Lies README.md und DECISIONS.md der VORLAGE. Was dort über Ton, Laute,
   iPad, Offline und CI steht, gilt auch hier, außer dieser Auftrag sagt
   etwas anderes. Ist der lokale Stand älter als GitHub, klone die VORLAGE
   in einen temporären Ordner.

# Spielidee
Ein Wirbelwind hat im Zauberland die Anlaute vertauscht. Überall sitzt das
falsche Ding am Platz des richtigen: Im Bach schwimmt ein Tisch, am Himmel
hängt eine Tonne. Das Kind ist Zauberlehrling, tauscht den Anlaut aus, und
das Ding verwandelt sich zurück. Die Szene zeigt ohne Worte, was fehlt.

# Spielzug
1. Eine Stimme sagt einen kurzen Satz: "Nanu! Im Bach schwimmt ein Tisch."
   Das gesuchte Wort wird vor der Lösung nie gesagt oder gezeigt.
2. Tipp auf das Ding: Die Stimme sagt "Tisch", dann getrennt "T ... isch".
3. Unten liegen Lautsteine mit Druckbuchstabe und Anlautbild. Ein Tipp
   spielt den Laut und wählt den Stein aus. Nie den Buchstabennamen sagen.
4. Tipp auf das Ding (oder Stein daraufziehen) zaubert: Der alte Anlaut
   fliegt weg, der neue fliegt heran, die Stimme verbindet beide:
   "Fff ... isch ... Fisch!" Höchstens 3 Sekunden.
5. Richtig: Die Szene wird lebendig, das Wort erscheint in Großbuchstaben
   mit farbigem Anlaut, und das Bildpaar kommt ins Zauberbuch.
6. Falsch: Es entsteht kurz etwas Lustiges, die Stimme sagt das Wort, dann
   verwandelt es sich zurück. Ergibt es ein echtes Wort, zeige das echte
   Ding. Bei Quatschwörtern bekommt das Ausgangsding ein albernes Gesicht.
- Hilfen: nach 2 Fehlversuchen oder einmalig nach 20 Sekunden Ruhe Schritt 2
  wiederholen. Nach 3 Fehlversuchen den Umriss des gesuchten Dings zeigen,
  nach 4 leuchtet der richtige Stein.
- Kapitel 3 hat zwei Steinplätze. Das Kind legt einen oder zwei Steine
  hinein, B und R ergeben "Br". Unaussprechliche Folgen purzeln mit einem
  Plopp wieder heraus.
- Kein Game Over, keine Punkte, kein Zeitdruck. Nach jedem Kapitel schlägt
  die Figur eine Pause vor.
- Alles ist ohne Lesen bedienbar. Tippflächen mindestens 64 px.

# Rätsel
Szene | falsch -> richtig | Steine | andere echte Wörter
Kapitel 1, Wiese:
 1 Im Bach schwimmt ein ... | Tisch -> Fisch | F M |
 2 Am Himmel hängt eine ... (alles ist düster) | Tonne -> Sonne | S L |
 3 Der Schneemann hat im Gesicht einen ... | Hase -> Nase | N K |
 4 Auf dem Blumenstiel sitzt eine ... | Dose -> Rose | R H | Hose
 5 Aus der Burg ragt ein ... | Wurm -> Turm | T L |
Kapitel 2, Dorf:
 6 Die Katze jagt ein ... | Haus -> Maus | M L F | Laus
 7 Das Schwein badet in einer ... | Kanne -> Wanne | W T L | Tanne
 8 Die Vogelscheuche hat obendrauf einen ... | Topf -> Kopf | K Z M | Zopf
 9 Auf der Wäscheleine hängt ein ... | Buch -> Tuch | T M K |
10 Der Riese trägt an einem Fuß eine ... | Kuh -> Schuh | SCH M B |
   Muh (die Kuh muht), Buh (ein Gespenst hüpft hervor)
Kapitel 3, Berg:
11 Im Weg über den Fluss ist eine ... | Lücke -> Brücke | B R M | Mücke
12 Im Kirchturm hängt eine ... | Socke -> Glocke | G L F | Locke, Flocke
13 Der Drache hat auf dem Rücken einen ... | Hügel -> Flügel | F L B | Bügel
14 Im Türschloss steckt eine ... | Schüssel -> Schlüssel | SCH L R | Rüssel
   (SCH allein ergibt wieder Schüssel: Sie dreht sich und bleibt.)
15 In der Truhe sitzt ein ... | Spatz -> Schatz | SCH L M | Latz
- Der Katalog enthält für jede mögliche Steinfolge ein Ergebnis: Lösung,
  echtes Wort, Quatschwort oder Plopp.
- Das Anlautbild eines Steins ist nie ein Wort aus demselben Rätsel. Bei
  Rätsel 1 zeigt F also die Fahne, nicht den Fisch.
- Kein Quatschwort darf wie ein Schimpfwort klingen. Tausche sonst den Stein.
- Innerhalb eines Kapitels werden die Rätsel der Reihe nach frei. Das erste
  Rätsel jedes Kapitels ist immer offen.
- Zauberbuch: Gelöste Paare lassen sich ansehen, anhören und hin und her
  verwandeln.
- Alle Figuren sind frei erfunden, keine bekannten Charaktere.

# Stimme
- Erzeuge alle Ansagen als Tondateien mit scripts/voice aus der VORLAGE,
  gleiche Stimme: Wörter, Reimteile ("isch"), Laute, Sätze, Quatschwörter.
  Der Laut SCH fehlt dort und kommt neu dazu.
- Modelle gehören nie ins Repository. Übernimm den Hinweis auf die
  computergenerierte Stimme in Elternbereich und README.
- Die Spracherkennung prüft echte Wörter und Sätze. Reimteile, Laute und
  Quatschwörter kann sie nicht prüfen: Miss dort nur Länge, Lautstärke und
  Übersteuerung.
- Du kannst nichts hören. Baue deshalb "npm run hoeren": eine lokale Seite
  mit allen Aufnahmen, ihrem Text und einem Abspielknopf, Ungeprüftes oben.
- Lässt sich die Erzeugung nach drei Ansätzen nicht einrichten, nutze als
  Notbehelf eine lokal installierte deutsche Gerätestimme, bau weiter und
  nenne die Lücke ganz oben im Abschlussbericht.
- Ohne Ton bleibt das Spiel bedienbar und läuft nie fest.

# Technik
- TypeScript strict, Vite, Vitest, Playwright in den Versionen der VORLAGE.
  Kein Phaser: Oberfläche aus HTML, SVG und Web Animations API.
- Kopiere Bewährtes aus der VORLAGE und benenne es um: SVG-Helfer,
  Druckbuchstaben, Anlautbilder, Ton und Aufnahme, Service Worker,
  Rauchtest, ESLint, CI und Pages. Es bleibt keine Abhängigkeit zu ihr.
- src/core: Katalog, Spielzustand und Bots, reines TypeScript ohne DOM.
- Beide Spiele liegen auf derselben Adresse saturas90.github.io und teilen
  sich den Browserspeicher. localStorage, IndexedDB und Cache heißen hier
  deshalb "zauberlaut", und der Service Worker löscht nur eigene Caches.
  Die Manifest-id ist "/Zauberlaut/", nicht "./" wie in der VORLAGE, sonst
  können Geräte beide Apps für dieselbe halten.
- Elternbereich (3 Sekunden halten): eigene Laute aufnehmen, alle Rätsel
  freischalten, Fortschritt zurücksetzen. Alles bleibt auf dem Gerät.
- Installierbar und offlinefähig, keine externen Aufrufe, kein Tracking.
- Hoch- und Querformat, Safe Areas, kein Zoom, Ton erst nach der ersten
  Berührung, Pause beim App-Wechsel.
- Die npm-Skripte laufen unter Windows und Linux. .gitattributes erzwingt LF.

# Selbst testen
1. Katalog: Anlaut + Reimteil ergibt jedes Wort. Der Reimteil von falschem
   und richtigem Wort ist in Schrift und Lautschrift gleich. Es gibt genau
   eine Lösung, und zu jedem Ergebnis existieren Bild und Ton.
2. Gegenprobe: Absichtlich fehlerhafte Rätsel müssen abgelehnt werden.
3. Bots: perfekt; zufällig (1000 Seeds); wild tippend während der
   Animationen; untätig. Die ersten drei lösen am Ende alles, keiner erzeugt
   Absturz oder Sackgasse.
4. Playwright: Löse alle 15 Rätsel im echten Build mit echten Tipps, dazu
   jedes falsche Ergebnis einmal, in Chromium (Android-Format) und WebKit
   (iPad-Format). Teste auch Ziehen, Offline-Start, Speicherstand,
   Zauberbuch, Elternbereich und Aufnahme. Daten und Caches mit dem Namen
   "hopsabet" müssen danach unverändert sein.
5. Bildertest: Das Spiel scheitert, wenn das Kind eine Dose für eine Tonne
   hält. Lass jedes Ding einzeln als PNG von einem Subagenten ohne Vorwissen
   benennen. Nennt er ein anderes Wort, zeichne neu und prüfe erneut.
6. Sichtprüfung: Mach Screenshots von Start, Zauberbuch, Elternbereich und
   jedem Rätsel (verzaubert, falsch, gelöst) in Handy- und iPad-Größe, hoch
   und quer. Sieh sie dir an und behebe, was abgeschnitten, überlagert oder
   schlecht erkennbar ist, bis nichts mehr auffällt.

# Reihenfolge
M1 Gerüst, CI und Pages-Deployment
M2 Katalog, Spielzustand und Bots
M3 Rätsel 1 bis 3 komplett mit Bild und Ton, veröffentlicht. Danach ohne
   Warten weiterarbeiten.
M4 alle 15 Rätsel und das Zauberbuch
M5 Elternbereich und Offline
M6 Bildertest, Sichtprüfung, README
Nach jedem Meilenstein: alle Tests grün, committen, pushen.

# Regeln
- Du darfst in diesem Repo auf main pushen und GitHub Pages mit der Quelle
  "GitHub Actions" einschalten. Geht das nicht, nenne es im Bericht.
- Schwäche, überspringe oder lösche nie einen Test, damit er grün wird.
- Ändere nur dieses Repository. Kein Force-Push.
- Das Repo ist öffentlich: keine Namen, Fotos, Aufnahmen des Kindes,
  Adressen oder Zugangsdaten.
- Scheitert ein Weg dreimal, wähle einen anderen und notiere den Grund.
- Nicht bauen: Konten, Server, Shop, Werbung, Punkte, weitere Spielmodi,
  Store-Apps.

# Fertig, wenn
- [ ] npm ci && npm run verify läuft grün (Typen, Lint, Unit, Build, E2E)
- [ ] Alle 15 Rätsel sind in beiden Browsern durchgespielt
- [ ] Der Bildertest ist für jedes Ding bestanden
- [ ] Offline-Start funktioniert, Gesamtdownload höchstens 5 MB
- [ ] Die CI ist grün, und https://saturas90.github.io/Zauberlaut/ lädt das
      Spiel
Abschlussbericht: Adresse, Lücken, und was nur ein Mensch am echten Gerät
prüfen kann.
