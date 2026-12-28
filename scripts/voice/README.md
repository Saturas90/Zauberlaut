# Ansagen erzeugen

`src/voice/*.mp3` enthält alle Ansagen. Zum Spielen und Bauen ist hier nichts nötig, nur für neue Texte.

1. Text in `ansagen.json` eintragen: `satz`, `wort` (echte Wörter), `quatsch` oder `reim`. Laute stehen in `laute.json`.
2. Modelle holen, außerhalb des Repositorys:
   - Stimme: [Supertone/supertonic-3](https://huggingface.co/Supertone/supertonic-3), die Ordner `onnx` und `voice_styles`
   - Vocoder zum Dehnen der Laute: `larynx/hifi_gan/universal_large/generator.onnx` aus dem Docker-Image `synesthesiam/opentts:de`, Ordner `/home/opentts/app/voices`
   - Spracherkennung: [vosk-model-de-0.21](https://alphacephei.com/vosk/models). Bei wenig Arbeitsspeicher die Ordner `rescore` und `rnnlm` weglassen.
3. `pip install supertonic librosa vosk` und `ffmpeg` mit MP3 installieren.
4. `python scripts/voice/sprechen.py <supertonic-3> <generator.onnx> <vosk-model> [Auswahl ...]` aufrufen. Ohne Auswahl entsteht alles neu, sonst nur eine Art (`laut`, `reim`, `wort`, `satz`) oder eine Datei (`wort-fisch`).
5. `npm run hoeren` und selbst anhören.

## Prüfung

Von jedem echten Wort und jedem Satz entstehen mehrere Fassungen. Das Skript behält eine, die die Spracherkennung richtig versteht, und bevorzugt ruhig gesprochene, die am Ende nicht wie eine Frage klingen. Sehr kurze Wörter wie „Kuh“ müssen notfalls hinter einem Satzanfang verstanden werden.

Reimteile, Laute und Quatschwörter kann die Spracherkennung nicht prüfen. Dort werden nur Länge, Lautstärke und Übersteuerung gemessen. Alles steht in `pruefung.json`.

## Laute

`aus` ist ein Wort, in dem der Laut rein vorkommt, `von` und `bis` sind seine Bilder im Mel-Spektrogramm (je 11,6 ms), `lang` dehnt ihn auf so viele Bilder, die ersten `fest` Bilder ausgenommen. Ohne `lang` bleibt er, wie er gesprochen wurde.

## Herkunft

- Stimme: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) von Supertone, Stimme F2. Lizenz des Modells: OpenRAIL-M. An den erzeugten Ansagen beansprucht der Hersteller keine Rechte, sie müssen aber als computergeneriert erkennbar sein. Der Hinweis steht im Elternbereich und im README.
- Vocoder: [HiFi-GAN](https://github.com/jik876/hifi-gan), MIT.
