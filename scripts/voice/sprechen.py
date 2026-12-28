"""Erzeugt die Ansagen in src/voice/ mit einer Frauenstimme. Anleitung: README.md in diesem Ordner.

Von jedem Text entstehen mehrere Fassungen. Eine Spracherkennung hört sie ab, und nur
eine Fassung, die sie richtig versteht, kommt ins Spiel. Für die Buchstaben kommt vor
"wie Maus" der Laut aus laute.json.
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
VOICE = "F2"
RATE = 44100
STEPS = 12
SPEEDS = (0.75, 0.82, 0.9)  # größer = schneller
MAX_SEEDS = 8
# Klingt genauso, die Spracherkennung schreibt es nur anders.
SOUNDS_LIKE = {
    "Rad": {"rat"},
    "Lok": {"log"},
    "wie Rad": {"wie rat"},
    "wie Wal": {"wie wahl"},
    "wie Iglu": {"wie iglo"},
    "wie Sofa": {"wieso fa"},
}
# So geschrieben spricht die Stimme den Vokal richtig.
SPELLED = {
    "Mond": "Moohnd",
    "Ufo": "Uhfo",
    "Uhr": "Uur",
    "wie Hase": "wie Haase",
    "wie Mond": "wie Moohnd",
    "wie Uhu": "wie Uuhu",
    "wie Wal": "wie Wahl",
    "wie Zelt": "wie Zellt",
    "wie Zug": "wie Zuug",
}
# Bilder des Mel-Spektrogramms, in denen "von", "bis" und "lang" in laute.json zählen.
MEL_RATE, FRAME, WINDOW = 22050, 256, 1024
LAUT_SPEED, LAUT_SEED = 0.7, 1  # Dazu passen "von" und "bis" in laute.json.
LAUT_PAUSE = 0.2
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
        whole = self.raw(recipe["aus"], LAUT_SPEED, LAUT_SEED)
        if "lang" in recipe:
            audio = self.stretch(whole, recipe["von"], recipe["bis"], recipe["lang"], recipe.get("fest", 0))
            fade_in, fade_out = 0.01, 0.18
        else:
            step = FRAME * RATE // MEL_RATE
            audio = whole[recipe["von"] * step : recipe["bis"] * step].copy()
            fade_in, fade_out = 0.004, 0.06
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
    """Muss zu clipName() in src/game/audio/clips.ts passen."""
    name = text.lower()
    for umlaut, letters in {"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss"}.items():
        name = name.replace(umlaut, letters)
    return re.sub(r"[^a-z]+", "-", name).strip("-")


def save(audio: np.ndarray, path: Path) -> None:
    pcm = (audio * 32767).astype("<i2").tobytes()
    command = ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
    subprocess.run([*command, "-c:a", "libmp3lame", "-b:a", "64k", "-map_metadata", "-1", str(path)], input=pcm, check=True)


def best_version(speaker: Speaker, model: Model, text: str) -> tuple[np.ndarray, str] | None:
    wanted = {" ".join(re.findall(r"[a-zäöüß]+", text.lower()))} | SOUNDS_LIKE.get(text, set())
    good, count = [], 0
    for seed in range(1, MAX_SEEDS + 1):
        for speed in SPEEDS:
            audio = speaker.say(SPELLED.get(text, text), speed, seed)
            heard, confidence = listen(model, audio)
            count += 1
            if heard in wanted:
                question = max(0.0, rise(audio)) if text[-1] != "?" else 0.0
                # Das Tempo schwankt trotz gleicher Einstellung. Für Kinder ist die ruhigere Fassung besser.
                calm = min(len(audio) / RATE, 0.95 if " " in text else 0.75)
                score = min(confidence, 0.95) - 0.08 * question + calm
                good.append((score, confidence, question, speed, audio))
        if seed >= 3 and good and max(g[1] for g in good) > 0.85:
            break
    if not good:
        return None
    _, confidence, question, speed, audio = max(good, key=lambda g: g[0])
    return audio, f"{len(good)}/{count} verstanden, Sicherheit {confidence:.2f}, Anstieg {question:.1f}, Tempo {speed}"


def main() -> None:
    SetLogLevel(-1)
    ort.set_default_logger_severity(3)
    speaker, ears = Speaker(Path(sys.argv[1]), Path(sys.argv[2])), sys.argv[3]
    only = set(sys.argv[4:])
    model = Model(ears)
    OUT.mkdir(parents=True, exist_ok=True)
    failed = []

    def record(text: str, spoken: str, laut: np.ndarray | None = None) -> None:
        result = best_version(speaker, model, spoken)
        if not result:
            failed.append(text)
            print(f"{text}: NICHT VERSTANDEN", flush=True)
            return
        audio, report = result
        if laut is not None:
            audio = np.concatenate([laut, np.zeros(int(LAUT_PAUSE * RATE)), audio])
        save(audio, OUT / f"{file_name(text)}.mp3")
        print(f"{text}: {report}, {len(audio) / RATE:.2f} s", flush=True)

    for text in json.loads((HERE / "ansagen.json").read_text(encoding="utf-8")):
        if not only or text in only:
            record(text, text)
    for letter, recipe in json.loads((HERE / "laute.json").read_text(encoding="utf-8")).items():
        for word in recipe["Wörter"]:
            text = f"{letter} wie {word}"
            if not only or letter in only or text in only:
                record(text, f"wie {word}", speaker.laut(recipe))
    if failed:
        sys.exit(f"Ohne brauchbare Fassung: {', '.join(failed)}")


main()
