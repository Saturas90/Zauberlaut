# Ansagen erzeugen

`src/voice/*.mp3` enthält alle Ansagen außer dem Namen des Kindes. Zum Spielen und Bauen ist hier nichts nötig, nur für neue Wörter.

1. Wort in `ansagen.json` eintragen. Ein weiteres Anlautwort kommt stattdessen in `laute.json` unter `Wörter` und mit Bild in `ANLAUTE` (`src/art/pictures.ts`).
2. Modelle holen:
   - Stimme: [Supertone/supertonic-3](https://huggingface.co/Supertone/supertonic-3), die Ordner `onnx` und `voice_styles`
   - Vocoder zum Dehnen der Laute: `larynx/hifi_gan/universal_large/generator.onnx` aus dem Docker-Image `synesthesiam/opentts:de`, Ordner `/home/opentts/app/voices`
   - Spracherkennung: Ordner `/opt/vosk-model-de/model` aus dem Docker-Image `alphacep/kaldi-de:latest`
3. `pip install supertonic librosa vosk` und `ffmpeg` mit MP3 installieren.
4. `python scripts/voice/sprechen.py <supertonic-3> <generator.onnx> <model> [Wort ...]` aufrufen. Ohne Wörter entstehen alle neu.

Das Skript erzeugt von jedem Wort mindestens neun Fassungen. Es behält nur eine, die die Spracherkennung richtig versteht, und bevorzugt ruhig gesprochene, die am Ende nicht wie eine Frage klingen.

## Laute

Vor „wie Maus“ steht der Laut aus `laute.json`. `aus` ist ein Wort, in dem er rein vorkommt, `von` und `bis` sind seine Bilder im Mel-Spektrogramm (je 11,6 ms), `lang` dehnt ihn auf so viele Bilder, die ersten `fest` Bilder ausgenommen. Ohne `lang` bleibt er, wie er gesprochen wurde. `zischen` mischt beim S einen zweiten Ausschnitt dazu. Neu erzeugen: `... sprechen.py ... M` für alle Wörter mit M, `... sprechen.py ... "M wie Mond"` für eines.

Die Spracherkennung prüft hier nur „wie Maus“, denn einzelne Laute versteht sie nicht. Die Konsonanten wurden einmal geprüft, indem sie direkt vor einen Wortrest gesetzt wurden: „t“ vor „isch“ muss „Tisch“ ergeben. Nur das S ließ sich so nicht eindeutig bestätigen. Bei den Vokalen wurden die Formanten nachgemessen.

## Herkunft

- Stimme: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) von Supertone, Stimme F2. Lizenz des Modells: OpenRAIL-M. An den erzeugten Ansagen beansprucht der Hersteller keine Rechte, sie müssen aber als computergeneriert erkennbar sein. Der Hinweis steht im Elternbereich und im README.
- Vocoder: [HiFi-GAN](https://github.com/jik876/hifi-gan), MIT.
