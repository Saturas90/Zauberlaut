# Entscheidungen

Kurz notiert: was entschieden wurde und warum.

## Spiel

- **Figur:** Zausel, ein türkises Zauberwesen mit Hut, frei erfunden. Er wiederholt auf Tipp den Satz und schlägt Pausen vor.
- **3D-Welt (Wunsch vom 28.12.2026):** Das Kind steuert Zausel selbst über eine große Karte. Das ersetzt den Weg, auf dem er von allein lief.
- **Freie Reihenfolge:** Wer ein Rätsel zu Fuß erreicht, darf es lösen. Eine gesperrte Stelle wäre in einer offenen Welt nicht zu verstehen. Lichtstrahl und Pfeil empfehlen das nächste der Reihe nach. In der Übersicht gilt die alte Freischaltung.
- **Die Kamera dreht sich nie.** Links bleibt links, das ist für Sechsjährige am einfachsten.
- **Nur ein Finger:** Tippen oder liegen lassen, kein Steuerkreuz auf dem Bildschirm. Auch langes Drücken gilt als Tipp.
- **Im Rätsel bleibt alles wie gehabt**, also gezeichnete Szene, Steine und Verwandlung. In der Welt stehen dieselben Bilder als Aufsteller, damit das Kind sie wiedererkennt.
- **Pausenvorschlag:** Er kommt, sobald ein Kapitel vollständig gelöst ist, egal in welcher Reihenfolge.
- **Spatz und Schatz mit einem Stein (Wunsch vom 29.12.2026):** SCH genügt, ein zweiter Platz führte nur in die Irre. Die Prüfung des Katalogs verlangt jetzt, dass jede Lösung alle Plätze braucht.
- **Zwei volle Plätze zaubern von selbst (Wunsch vom 29.12.2026).** Der letzte Stein klingt noch aus. Falsches wird albern oder purzelt heraus, dabei schütteln sich die Plätze. Ein einzelner Stein lässt sich weiter mit einem Tipp auf das Ding ausprobieren.
- **Muh und Buh** zeigen, wer das ruft: eine muhende Kuh und ein Gespenst.
- **Ein Plopp zählt als Fehlversuch**, sonst käme bei reinen Plopp-Folgen nie Hilfe.
- **Ein Tipp auf einen belegten Platz** räumt ihn. Ein Stein lässt sich auch auf den anderen Platz umziehen.
- **Der Riese trägt am anderen Fuß nichts.** Ein zweiter Schuh hätte die Lösung gezeigt.
- **In der Übersicht** zeigen ungelöste Rätsel nur das falsche Ding, im Zauberbuch steht dort ein Fragezeichen.
- **Umriss:** Er erscheint als dunkle Figur in einer Gedankenblase über Zausel, damit er das Ding in der Szene nicht verdeckt.
- **Schluss:** Nach dem letzten Rätsel gratuliert Zausel und schlägt dann eine Pause vor.

## Erweiterung auf 24 Rätsel

- **Neun neue Rätsel, drei je Schwierigkeit.** Leicht (zwei Steine): Hund/Mund, Zahn/Hahn, Puppe/Suppe. Mittel (drei Steine): Wal/Schal, Ziege/Wiege, Bauch/Rauch. Schwer (zwei Plätze): Tasche/Flasche, Topf/Knopf, Taube/Traube.
- **Neue stehen hinter den alten.** Gelöste Rätsel bleiben gelöst, und in jedem Kapitel ist das erste neue sofort offen. Der Pausenvorschlag kommt jetzt nach acht Rätseln je Kapitel.
- **Die Welt ist nach vorn größer.** Der Weg jeder Gegend führt in eigener Reihenfolge an allen acht Stellen vorbei. Zeichen und Lichtsäule einer Stelle verschwinden, solange sie zwischen Kamera und Zausel stehen.
- **Bildertest:** Von 19 neuen Bildern hieß nur die Bahn zuerst anders („Zug“). Statt Bahn ergibt der Stein dort jetzt das Quatschwort Mahn.
- **Wild tippender Bot:** Seine Schrittgrenze stieg von 60.000 auf 200.000. Er springt oft zurück und braucht für 24 Rätsel bis zu 115.000 Schritte. Alle 1000 Läufe kommen ans Ziel.

## Bilder

- **Bildertest:** Subagenten ohne Vorwissen benannten jedes Ding einzeln. Als bestanden gelten auch Zusammensetzungen und Verkleinerungen des Worts (Mülltonne, Badewanne, Lätzchen, Schneeflocke, Kleiderbügel).
- **Neu gezeichnet:** Laus (erst „Käfer“) und Locke (erst „Schnecke“, dann „Zopf“). Die Locke hängt jetzt farbig an einem blassen Kopf. Beim letzten Test stand dabei, dass blasse Teile nur Umgebung sind.

## Stimme

- **Werkzeug** wie in der Vorlage, gleiche Stimme. SCH und die Doppelanlaute (Br, Gl, Fl, Schl ...) sind neu.
- **Doppelanlaute sind eigene Aufnahmen.** Zwei einzelne Laute hintereinander klingen nicht nach „Br“. Deshalb spricht dort auch dann die mitgelieferte Stimme, wenn Eltern B und R selbst aufgenommen haben.
- **Reimteile:** Gewählt wurde die Fassung, die mit dem Laut davor am ehesten als ganzes Wort verstanden wird. Sie gelten trotzdem als ungeprüft.
- **Spracherkennung ohne `rescore` und `rnnlm`**, weil dem Rechner der Arbeitsspeicher dafür fehlte.
- **Kuh, Muh, Locke und Rüssel** versteht die Erkennung nicht einzeln, aber dieselbe Aufnahme hinter einem Satzanfang („Das ist eine Kuh“).
- **Buh ist nur knapp bestätigt.** Erst nach vielen Versuchen verstand die Erkennung eine Fassung als „bu“, mit geringer Sicherheit (0,17). Bitte selbst anhören: `npm run hoeren`.

## Technik

- **three.js** zeichnet die Welt. Der Auftrag wollte die Oberfläche nur aus HTML und SVG, für frei begehbares 3D reicht das nicht. Die Bibliothek wird mitgeliefert, lädt erst nach der Startseite und funktioniert offline.
- **Alle Modelle entstehen im Code** aus Kugeln, Kästen und Kegeln. Es gibt keine fremden Modelle oder Texturen.
- **Schwache Geräte** zeichnen die Welt gröber, wenn sie nicht mitkommen. **Ohne WebGL** führt „Spielen“ zur Übersicht.
- **Die Zeichenfläche der Welt ändert nie ihre Größe.** Das WebKit von Playwright unter Windows zeigte sie danach leer an, etwa nach dem Drehen. Ob ein echtes iPad das auch täte, ist offen. Gezeichnet wird nur in den sichtbaren Teil, und ein Test zählt die Farben auf dem Bildschirm.
- **Alle Wartezeiten** laufen über eine eigene Uhr, nie über das Ende eines Tons. So läuft das Spiel ohne Ton im selben Takt weiter und hält beim App-Wechsel an.
- **Eigene Aufnahmen** werden im Spiel auf 0,9 Sekunden gekürzt, damit der Zauber unter drei Sekunden bleibt.
- **Test-Zugang** `window.zauberlautTest` gibt es nur mit `?test=1`. Er liest nur mit, gespielt wird mit echten Tipps.
- **WebKit unter Windows** hat weder WebAudio noch Mikrofon. Die Tests setzen dort einen stillen Ersatz ein. In der CI unter Linux läuft das echte WebAudio von WebKit, nur Mikrofon und Aufnahmegerät sind nachgebildet.
- **Bilder auf den Steinen** haben eine feste Lage. Mit Höhen in Prozent zeigte WebKit (iPad) leere Steine. Ein Test verlangt jetzt auf jedem Knopf ein sichtbares Bild.
- **Pages** ließ sich vom Workflow aus nicht einschalten, das hat der Besitzer des Repositorys getan.
- **Commits** tragen eine neutrale Kennung statt einer privaten Mailadresse, weil das Repository öffentlich ist.
- **Ein Stein wartet auf seinen Laut.** Tippt das Kind, während die Tondatei noch lädt, kommt der Ton etwas später statt gar nicht. Früher begann das Laden von vorn und gab nach 0,7 Sekunden stumm auf.
- **Bekannt, nur beim lokalen Test unter Windows:** Das WebKit von Playwright liefert selten nach einem Bildschirmfoto keine Bilder mehr (3 von 210 Rätseln, in allen Kapiteln). Die Seite selbst läuft dabei weiter. Der Bildertest scheitert dann an der Zeitgrenze und bleibt trotzdem unverändert streng. Maßgeblich ist die CI unter Linux.
