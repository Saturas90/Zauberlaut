# Entscheidungen

Kurz notiert: was entschieden wurde und warum.

## Spiel

- **Figur:** Zausel, ein türkises Zauberwesen mit Hut, frei erfunden. Er wiederholt auf Tipp den Satz und schlägt Pausen vor.
- **Laufwelt (Wunsch vom 28.12.2026):** Zausel läuft von selbst zur nächsten Stelle, das Kind tippt nur auf „Weiter“. Laufen steuern zu müssen hätte vom Lautetauschen abgelenkt. Rätsel und Regeln sind gleich geblieben.
- **Ein Weg dauert gut drei Sekunden.** Solange sind die Steine ausgeblendet, zurück zur Übersicht geht es jederzeit. Wer im Gerät „weniger Bewegung“ einstellt, ist in einer halben Sekunde da.
- **„Spielen“ führt direkt** an die nächste ungelöste Stelle. Die Übersicht liegt hinter dem Knopf oben links und zeigt, wo Zausel steht.
- **Zwischen den Kapiteln** kommt wie bisher der Pausenvorschlag. Danach läuft Zausel vom Bildrand in die neue Gegend.
- **Schmatz ist ein Quatschwort.** Der Auftrag nennt bei Rätsel 15 nur Latz als weiteres echtes Wort. Der Spatz bekommt also ein albernes Gesicht.
- **Muh und Buh** zeigen, wer das ruft: eine muhende Kuh und ein Gespenst.
- **Ein Plopp zählt als Fehlversuch**, sonst käme bei reinen Plopp-Folgen nie Hilfe.
- **Ein dritter Stein** ersetzt den zweiten. Ein Tipp auf einen belegten Platz räumt ihn.
- **Der Riese trägt am anderen Fuß nichts.** Ein zweiter Schuh hätte die Lösung gezeigt.
- **Auf der Karte** zeigen ungelöste Rätsel nur das falsche Ding, im Zauberbuch steht dort ein Fragezeichen.
- **Umriss:** Er erscheint als dunkle Figur in einer Gedankenblase über Zausel, damit er das Ding in der Szene nicht verdeckt.
- **Schluss:** Nach dem letzten Rätsel gratuliert Zausel und schlägt dann eine Pause vor.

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

- **Alle Wartezeiten** laufen über eine eigene Uhr, nie über das Ende eines Tons. So läuft das Spiel ohne Ton im selben Takt weiter und hält beim App-Wechsel an.
- **Eigene Aufnahmen** werden im Spiel auf 0,9 Sekunden gekürzt, damit der Zauber unter drei Sekunden bleibt.
- **Test-Zugang** `window.zauberlautTest` gibt es nur mit `?test=1`. Er liest nur mit, gespielt wird mit echten Tipps.
- **WebKit unter Windows** hat weder WebAudio noch Mikrofon. Die Tests setzen dort einen stillen Ersatz ein. In der CI unter Linux läuft das echte WebAudio von WebKit, nur Mikrofon und Aufnahmegerät sind nachgebildet.
- **Bilder auf den Steinen** haben eine feste Lage. Mit Höhen in Prozent zeigte WebKit (iPad) leere Steine. Ein Test verlangt jetzt auf jedem Knopf ein sichtbares Bild.
- **Pages** ließ sich vom Workflow aus nicht einschalten, das hat der Besitzer des Repositorys getan.
- **Commits** tragen eine neutrale Kennung statt einer privaten Mailadresse, weil das Repository öffentlich ist.
