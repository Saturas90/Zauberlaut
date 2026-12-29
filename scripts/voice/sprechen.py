"""Erzeugt die Ansagen in src/voice/ mit einer Frauenstimme. Anleitung: README.md in diesem Ordner.

Von jedem Text entstehen mehrere Fassungen. Echte Wörter und Sätze hört eine Spracherkennung ab, und
nur eine Fassung, die sie richtig versteht, gilt als geprüft. Laute, Reimteile und Quatschwörter
kennt sie nicht: Dort zählen nur Länge, Lautstärke und Übersteuerung. Alle Messwerte stehen in
pruefung.json, daraus entsteht die Hörseite (npm run hoeren).
"""

import json
import re
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

import librosa
import numpy as np
import onnxruntime as ort
from scipy.signal import butter, sosfiltfilt
from supertonic import TTS
from vosk import KaldiRecognizer, Model, SetLogLevel

HERE = Path(__file__).parent
OUT = HERE.parent.parent / "src" / "voice"
REPORT = HERE / "pruefung.json"
VOICE = "F2"
RATE = 44100
STEPS = 12
SPEEDS = {"wort": (0.82, 0.9, 1.0), "satz": (0.85, 0.92, 1.0), "reim": (0.8, 0.9), "quatsch": (0.82, 0.9)}
MAX_SEEDS = 8
# Länger dürfen Wort und Reimteil nicht sein, sonst dauert der Zauber über drei Sekunden.
LONGEST = {"wort": 0.95, "quatsch": 0.95, "reim": 0.8, "satz": 6.0}
# Klingt genauso, die Spracherkennung schreibt es nur anders.
SOUNDS_LIKE = {"Muh": {"mu"}, "Buh": {"bu"}, "Laus": {"laos"}}
# So geschrieben spricht die Stimme den Vokal richtig.
SPELLED = {
    "Hase": "Haase", "Kase": "Kaase", "ase": "ahse", "ose": "ohse", "uch": "uhch", "Much": "Muhch", "Kuch": "Kuhch",
    "uh": "Uuh", "Muh": "Muuh", "Buh": "Buh.",
    "al": "ahl", "Nal": "Nahl", "Ral": "Rahl", "iege": "ihge",
}
# Bilder des Mel-Spektrogramms, in denen "von", "bis" und "lang" in laute.json zählen.
MEL_RATE, FRAME, WINDOW = 22050, 256, 1024
LAUT_SPEED, LAUT_SEED = 0.7, 1  # Dazu passen "von" und "bis" in laute.json.
# Unter der Stimme liegt ein leises Brummen, das nach dem Wort weiterläuft.
HUM = butter(4, 90, "high", fs=RATE, output="sos")


class Speaker:
    def __init__(self, voice_dir: Path, vocoder: Path):
        self.tts = TTS(model="supertonic-3", model_dir=voice_dir, auto_download=False)
        self.style = self.tts.get_voice_style(VOICE)
        self.vocoder = ort.InferenceSession(str(vocoder))
        self.filters = librosa.filters.mel(sr=MEL_RATE, n_fft=WINDOW, n_mels=80, fmin=0, fmax=8000)

    @lru_cache(maxsize=None)
    def raw(self, text: str, speed: float, seed: int) -> np.ndarray:
        np.random.seed(seed)
        audio, _ = self.tts.synthesize(text, voice_style=self.style, lang="de", speed=speed, total_steps=STEPS)
        return sosfiltfilt(HUM, np.asarray(audio, np.float64).squeeze()).astype(np.float32)

    def say(self, text: str, speed: float, seed: int) -> np.ndarray:
        return trim(self.raw(text if text[-1] in "?!" else f"{text}.", speed, seed))

    def laut(self, recipe: dict) -> np.ndarray:
        """Schneidet einen einzelnen Laut aus einem Wort. Mit "lang" wird er auf so viele Bilder gedehnt."""
        if "teile" in recipe:
            return join([self.laut(part) for part in recipe["teile"]], recipe.get("pause", 0.0))
        whole = self.raw(recipe["aus"], LAUT_SPEED, LAUT_SEED)
        if "lang" in recipe:
            audio = self.stretch(whole, recipe["von"], recipe["bis"], recipe["lang"], recipe.get("fest", 0))
            fade_in, fade_out = 0.01, 0.18
        else:
            step = FRAME * RATE // MEL_RATE
            audio = whole[recipe["von"] * step : recipe["bis"] * step].copy()
            fade_in, fade_out = 0.004, min(0.06, 0.4 * len(audio) / RATE)
        if "zischen" in recipe:
            # Beim Dehnen geht das Zischen verloren, deshalb kommt es aus einem langen S dazu.
            hiss = self.laut(recipe["zischen"])[: len(audio)]
            audio = audio[: len(hiss)] / loudness(audio) * 0.5 + hiss / loudness(hiss)
        fade(audio, fade_in, fade_out)
        # Leise Laute wie F dürfen leiser bleiben als Vokale, aber nicht untergehen.
        target = np.clip(0.2 * loudness(audio) / loudness(whole), 0.09, 0.17)
        audio *= target / loudness(audio)
        return audio * min(1, 0.95 / np.abs(audio).max())

    def stretch(self, whole: np.ndarray, start: int, end: int, frames: int, fixed: int) -> np.ndarray:
        """Dehnt im Mel-Spektrogramm, damit die Tonhöhe gleich bleibt, und macht daraus wieder Klang.

        Die ersten `fixed` Bilder behalten ihr Tempo: Der Knall von B, D und G verschwimmt sonst.
        """
        audio = np.pad(librosa.resample(whole, orig_sr=RATE, target_sr=MEL_RATE), (WINDOW - FRAME) // 2, mode="reflect")
        spectrum = np.abs(librosa.stft(audio, n_fft=WINDOW, hop_length=FRAME, center=False))
        mel = np.log(np.maximum(1e-5, self.filters @ np.sqrt(spectrum**2 + 1e-9)))
        part = mel[:, start:end]
        at = np.concatenate([np.arange(fixed), np.linspace(fixed, part.shape[1] - 1, frames - fixed)])
        low = np.floor(at).astype(int)
        high = np.minimum(low + 1, part.shape[1] - 1)
        part = part[:, low] * (1 - (at - low)) + part[:, high] * (at - low)
        silence = np.full((80, 8), np.log(1e-5))
        padded = np.concatenate([silence, part, silence], 1)[None].astype(np.float32)
        audio = self.vocoder.run(None, {"mel": padded})[0].squeeze()[8 * FRAME : -8 * FRAME]
        return librosa.resample(audio, orig_sr=MEL_RATE, target_sr=RATE).copy()


def join(parts: list[np.ndarray], pause: float) -> np.ndarray:
    """Setzt zwei Laute zusammen: mit kurzer Pause (vor P) oder weich ineinander."""
    first, second = (part.copy() for part in parts)
    if pause:
        return np.concatenate([first[: -int(0.1 * RATE)], np.zeros(int(pause * RATE)), second])
    # Der Ausklang des ersten Lauts entfällt, sonst entsteht ein Loch.
    first = first[: len(first) - int((0.12 if len(first) > 0.15 * RATE else 0.015) * RATE)]
    over = min(int(0.03 * RATE), len(first) // 2)
    first[-over:] *= np.linspace(1, 0, over)
    second[:over] *= np.linspace(0, 1, over)
    second[:over] += first[-over:]
    return np.concatenate([first[:-over], second])


def fade(audio: np.ndarray, seconds_in: float, seconds_out: float) -> None:
    a, b = int(seconds_in * RATE), int(seconds_out * RATE)
    audio[:a] *= np.linspace(0, 1, a)
    audio[-b:] *= np.linspace(1, 0, b)


def loudness(audio: np.ndarray) -> float:
    active = np.abs(audio) > np.abs(audio).max() * 0.05
    return float(np.sqrt(np.mean(audio[active] ** 2)))


def trim(audio: np.ndarray) -> np.ndarray:
    """Schneidet Stille weg, blendet weich ein und aus und gleicht die Lautstärke an."""
    level = np.convolve(np.abs(audio), np.ones(440) / 440, "same")
    loud = np.where(level > level.max() * 0.03)[0]
    audio = audio[max(0, loud[0] - 800) : loud[-1] + 2000].copy()
    fade(audio, 0.01, 0.045)
    audio *= 0.2 / loudness(audio)
    return audio * min(1, 0.95 / np.abs(audio).max())


def listen(model: Model, audio: np.ndarray) -> tuple[str, float]:
    samples = librosa.resample(audio.astype(np.float32), orig_sr=RATE, target_sr=16000)
    samples = np.concatenate([np.zeros(4800), samples * 0.9, np.zeros(8000)])
    ear = KaldiRecognizer(model, 16000)
    ear.SetWords(True)
    ear.AcceptWaveform((np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes())
    heard = json.loads(ear.FinalResult())
    return heard["text"], float(np.mean([w["conf"] for w in heard.get("result", [])] or [0]))


def rise(audio: np.ndarray) -> float:
    """Um wie viele Halbtöne die Stimme am Ende steigt. Steigt sie, klingt die Ansage wie eine Frage."""
    pitch, voiced, _ = librosa.pyin(librosa.resample(audio.astype(np.float32), orig_sr=RATE, target_sr=16000), fmin=100, fmax=450, sr=16000)
    pitch = pitch[voiced]
    if len(pitch) < 8:
        return 0.0
    middle = np.median(pitch[len(pitch) // 3 : 2 * len(pitch) // 3 + 1])
    return float(12 * np.log2(np.median(pitch[-3:]) / middle))


def file_name(text: str) -> str:
    """Muss zu clipName() in src/audio/names.ts passen."""
    name = text.lower()
    for umlaut, letters in {"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss"}.items():
        name = name.replace(umlaut, letters)
    return re.sub(r"[^a-z]+", "-", name).strip("-")


def save(audio: np.ndarray, path: Path) -> None:
    pcm = (audio * 32767).astype("<i2").tobytes()
    command = ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
    subprocess.run([*command, "-c:a", "libmp3lame", "-b:a", "64k", "-map_metadata", "-1", str(path)], input=pcm, check=True)


def plain(text: str) -> str:
    return "".join(re.findall(r"[a-zäöüß]+", text.lower()))


def measure(audio: np.ndarray) -> dict:
    return {
        "sekunden": round(len(audio) / RATE, 2),
        "lautstaerke": round(loudness(audio), 3),
        "spitze": round(float(np.abs(audio).max()), 3),
    }


BEFORE = {
    "Kuh": "Das ist eine",
    "Muh": "Die Kuh macht",
    "Buh": "Das Gespenst ruft",
    "Locke": "Das ist eine",
    "Rüssel": "Der Elefant hat einen",
    "Wal": "Im Meer schwimmt ein",
    "Schal": "Um den Hals trägt sie einen",
    "Lauch": "In der Suppe ist",
}


class Studio:
    def __init__(self, speaker: Speaker, model: Model):
        self.speaker, self.model = speaker, model
        self.recipes = json.loads((HERE / "laute.json").read_text(encoding="utf-8"))

    def versions(self, kind: str, text: str, seeds: range):
        for seed in seeds:
            for speed in SPEEDS[kind]:
                audio = self.speaker.say(SPELLED.get(text, text), speed, seed)
                if 0.2 < len(audio) / RATE <= LONGEST[kind]:
                    yield audio

    def checked(self, kind: str, text: str) -> tuple[np.ndarray, dict]:
        """Echte Wörter und Sätze: Die Spracherkennung muss sie verstehen."""
        wanted = {plain(text)} | SOUNDS_LIKE.get(text, set())
        good, other = [], []
        for seed in range(1, MAX_SEEDS + 1):
            for audio in self.versions(kind, text, range(seed, seed + 1)):
                heard, confidence = listen(self.model, audio)
                question = max(0.0, rise(audio)) if text[-1] != "?" else 0.0
                calm = min(len(audio) / RATE, 0.75) if kind == "wort" else 0.0
                score = min(confidence, 0.95) - 0.08 * question + calm
                (good if plain(heard) in wanted else other).append((score, confidence, heard, audio))
            if seed >= 3 and good and max(g[1] for g in good) > 0.85:
                break
        if not good and text in BEFORE:
            # Sehr kurze Wörter versteht die Erkennung allein kaum. Dieselbe Aufnahme muss dann hinter einem Satzanfang verstanden werden.
            front = self.speaker.say(BEFORE[text], 1.0, 1)
            again = []
            for score, _, _, audio in other:
                heard, confidence = listen(self.model, join([front, audio], 0.05))
                if plain(heard) == plain(BEFORE[text] + text):
                    again.append((score, confidence, heard, audio))
            good, other = again, [o for o in other if not any(o[3] is a[3] for a in again)]
        _, confidence, heard, audio = max(good or other, key=lambda g: g[0])
        note = {"geprueft": bool(good), "gehoert": heard, "sicherheit": round(confidence, 2), "verstanden": f"{len(good)}/{len(good) + len(other)}"}
        return audio, note

    def rime(self, text: str, onset: str, word: str) -> tuple[np.ndarray, dict]:
        """Bevorzugt die Fassung, die mit dem Laut davor als ganzes Wort verstanden wird. Das ist nur ein Anhaltspunkt."""
        found = []
        front = self.speaker.laut(self.recipes[onset])
        for audio in self.versions("reim", text, range(1, 6)):
            heard, _ = listen(self.model, np.concatenate([front[: -int(0.05 * RATE)] if len(front) > 0.2 * RATE else front, audio]))
            found.append((float(plain(heard) == plain(word)) - 0.08 * max(0.0, rise(audio)), heard, audio))
        _, heard, audio = max(found, key=lambda f: f[0])
        good = sum(plain(f[1]) == plain(word) for f in found)
        return audio, {"geprueft": False, "gehoert": f"{onset} + {text}: {heard} ({good}/{len(found)} als {word} verstanden)"}

    def nonsense(self, text: str) -> tuple[np.ndarray, dict]:
        """Nimmt die Fassung mit mittlerer Länge, die am Ende nicht wie eine Frage klingt."""
        found = list(self.versions("quatsch", text, range(1, 4)))
        middle = float(np.median([len(a) for a in found]))
        return min(found, key=lambda a: abs(len(a) - middle) / RATE + 0.08 * max(0.0, rise(a))), {"geprueft": False}


def main() -> None:
    SetLogLevel(-1)
    ort.set_default_logger_severity(3)
    studio = Studio(Speaker(Path(sys.argv[1]), Path(sys.argv[2])), Model(sys.argv[3]))
    only = set(sys.argv[4:])
    texts = json.loads((HERE / "ansagen.json").read_text(encoding="utf-8"))
    report = json.loads(REPORT.read_text(encoding="utf-8")) if REPORT.exists() else {}
    OUT.mkdir(parents=True, exist_ok=True)

    def record(kind: str, name: str, text: str, make) -> None:
        key = f"{kind}-{file_name(name)}"
        if only and key not in only and kind not in only:
            return
        audio, note = make()
        save(audio, OUT / f"{key}.mp3")
        report[key] = {"text": text, **measure(audio), **note}
        REPORT.write_text(json.dumps(dict(sorted(report.items())), ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
        print(key, {k: v for k, v in report[key].items() if k != "text"}, flush=True)

    for name, recipe in studio.recipes.items():
        record("laut", name, name, lambda: (studio.speaker.laut(recipe), {"geprueft": False}))
    for text, (onset, word) in texts["reim"].items():
        record("reim", text, text, lambda: studio.rime(text, onset, word))
    for text in texts["wort"]:
        record("wort", text, text, lambda: studio.checked("wort", text))
    for text in texts["quatsch"]:
        record("wort", text, text, lambda: studio.nonsense(text))
    for name, text in texts["satz"].items():
        record("satz", name, text, lambda: studio.checked("satz", text))


main()
