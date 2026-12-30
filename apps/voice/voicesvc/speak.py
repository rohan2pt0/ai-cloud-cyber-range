"""The one speaking engine of SecuRAX (owner 2026-12-29): words in; a voice, and the shapes the lips make, out. Kokoro-82M (Apache-2.0) on the machine's own processor.

Used by the voice service (main.py), and by tools/figures/voices.py for the lines that never change. Nobody real is copied, and nothing said here is kept.
"""
import io
import pathlib
import re
import subprocess

import numpy as np

VOICES = {"bf_emma": 0.98, "af_heart": 1.0, "bm_george": 0.95, "am_michael": 1.0, "hf_beta": 0.95, "mr_rasa": 1.0, **{f"{c}_rasa": 1.0 for c in ("gu", "bn", "ta", "te", "kn", "ml", "pa")}}      # two women and two men, each at an easy pace; the fifth speaks Hindi, then Marathi (marathi.py) and seven more languages of India (tongues.py)
ENGLISH = [v for v in VOICES if v[:2] in ("af", "am", "bf", "bm")]
RATE = 24000
# The model's own alphabet of sounds: each letter and its number (Kokoro's config, Apache-2.0)
VOCAB = dict(zip(";:,.!?—…\"()“” ̃ʣʥʦʨᵝꭧAIOQSTWYᵊabcdefhijklmnopqrstuvwxyzɑɐɒæβɔɕçɖðʤəɚɛɜɟɡɥɨɪʝɯɰŋɳɲɴøɸθœɹɾɻʁɽʂʃʈʧʊʋʌɣɤχʎʒʔˈˌːʰʲ↓→↗↘ᵻ",
                 [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 31, 33, 35, 36, 39, 41, 42, 43, 44, 45, 46, 47, 48, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 75, 76, 77, 78, 80, 81, 82, 83, 85, 86, 87, 90, 92, 99, 101, 102, 103, 110, 111, 112, 113, 114, 115, 116, 118, 119, 120, 123, 125, 126, 128, 129, 130, 131, 132, 133, 135, 136, 138, 139, 140, 142, 143, 147, 148, 156, 157, 158, 162, 164, 169, 171, 172, 173, 177], strict=True))
# What the pronunciation program writes, turned into the letters the model was taught with (the table of misaki, Apache-2.0)
SAME = [("ʔˌn̩", "tn"), ("ʔn̩", "tn"), ("ʔn", "tn"), ("ʔ", "t"), ("a^ɪ", "I"), ("a^ʊ", "W"), ("d^ʒ", "ʤ"), ("e^ɪ", "A"), ("t^ʃ", "ʧ"), ("ɔ^ɪ", "Y"), ("ə^l", "ᵊl"), ("ɚ", "əɹ"), ("r", "ɹ"), ("x", "k"), ("ç", "k"), ("ɐ", "ə"), ("ɬ", "l"), ("̃", "")]
GB = [("e^ə", "ɛː"), ("iə", "ɪə"), ("i^ə", "ɪə"), ("ə^ʊ", "Q")]
US = [("o^ʊ", "O"), ("ɜːɹ", "ɜɹ"), ("ɜː", "ɜɹ"), ("ɪə", "iə"), ("ː", ""), ("ɾ", "T")]
LIP = {"p": "PP", "b": "PP", "m": "PP", "f": "FF", "v": "FF", "θ": "TH", "ð": "TH", "t": "DD", "d": "DD", "k": "KK", "ɡ": "KK", "g": "KK", "ŋ": "KK", "h": "KK", "ʃ": "CH", "ʒ": "CH", "ʧ": "CH", "ʤ": "CH", "s": "SS", "z": "SS", "n": "nn", "l": "nn",
       "ɹ": "RR", "r": "RR", "ɾ": "DD", "w": "U", "j": "I", "ɑ": "aa", "æ": "aa", "a": "aa", "ʌ": "aa", "ɐ": "aa", "ə": "E", "ɚ": "RR", "ɜ": "RR", "ɛ": "E", "e": "E", "A": "E", "ɪ": "I", "i": "I", "I": "aa", "ɔ": "O", "ɒ": "O", "o": "O", "O": "O", "Q": "O", "W": "aa", "Y": "O", "T": "DD", "ᵊ": "E", "ʊ": "U", "u": "U"}
LONG = {"aa": 1.5, "O": 1.5, "U": 1.35, "I": 1.2, "E": 1.05, "PP": 0.8, "DD": 0.7, "nn": 0.75, "RR": 0.8}


def lips(ph: str, pcm: np.ndarray, rate: int) -> list:
    """[[second, shape, how open], ...]: sounds share out the time the voice is heard; loudness says how far the mouth opens."""
    step = int(rate * 0.02)
    e = np.array([np.sqrt(np.mean(pcm[i:i + step] ** 2)) for i in range(0, len(pcm) - step, step)])
    top = np.percentile(e, 95)
    heard = e > top * 0.07
    seq = [(LIP[c], LONG.get(LIP[c], 1.0) * (1.35 if i + 1 < len(ph) and ph[i + 1] == "ː" else 1)) for i, c in enumerate(ph) if c in LIP]
    clock = np.cumsum(heard) / max(1, heard.sum())
    total, at, out = sum(w for _, w in seq), 0.0, []
    for shape, w in seq:
        i = min(len(e) - 1, int(np.searchsorted(clock, (at + w * 0.25) / total)))
        loud = float(np.clip(e[max(0, i - 1):i + 3].max() / top, 0, 1))
        out.append([round(i * 0.02, 2), shape, round(min(1.0, (0.55 if shape in ("PP", "FF", "SS", "CH") else 0.25) + 0.7 * loud ** 0.7), 2)])
        at += w
    for i in np.nonzero(np.diff(heard.astype(int)) == -1)[0]:         # a breath: the lips come to rest
        if i + 8 < len(heard) and not heard[i + 1:i + 8].any():
            out.append([round((i + 1) * 0.02, 2), "", 0])
    return sorted(out) + [[round(len(pcm) / rate, 2), "", 0]]


def plain(text: str) -> str:
    """Words as they are said: signs a voice would stumble on are spelled out, everything else unsayable goes."""
    t = re.sub(r"[\u2018\u2019]", "'", text)
    t = re.sub(r"\u20b9\s?([\d.,]+)(?:\s?(lakh|crore|thousand))?", lambda m: f"{m[1]}{' ' + m[2] if m[2] else ''} rupees", t)
    t = re.sub(r"(\d),(?=\d)", r"\1", t).replace("%", " percent").replace("&", " and ")
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s.,;:!?'\u2014-]", " ", t)).strip()


def plain_hi(text: str) -> str:
    """Hindi as it is said: signs in words, and the dot over a letter as the nasal its neighbour asks for, so Mumbai keeps its m."""
    t = text.translate(str.maketrans("०१२३४५६७८९", "0123456789"))
    for sign, name in (("\u20b9", "रुपये"), (r"\$", "डॉलर")):
        t = re.sub(sign + r"\s?([\d.,]*\d)(\s?(?:(?:लाख )?करो(?:\u095c|\u0921\u093c)|लाख|ह(?:\u095b|\u091c\u093c?)ार|अरब))?", rf"\1\2 {name}", t)
    t = re.sub(r"(\d)\s?[–-]\s?(?=\d)", r"\1 से ", t)
    t = re.sub(r"(\d),(?=\d)", r"\1", t).replace("%", " प्रतिशत").replace("।", ".").replace("किमी", "किलोमीटर")
    t = re.sub(r"(\d+)\.(\d+)", r"\1 दशमलव \2", t)
    for near, nasal in (("पफबभम", "म्"), ("तथदधन", "न्"), ("टठडढण", "ण्"), ("चछजझ", "न्"), ("कखगघ", "ङ्")):
        t = re.sub(f"ं(?=[{near}])", nasal, t)
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s\u0900-\u097f.,;:!?\u2014-]", " ", t)).strip()


def sounds(text: str, british: bool, voice: str = "") -> str:
    """The sounds of the words. espeak-ng is a program of its own (GPL-3.0), asked one stretch at a time; it is never part of this code."""
    out = []
    for part in re.findall(r"[^.,;:!?—]+|[.,;:!?—]", text):
        if part in ".,;:!?—":
            out.append(part)
        elif part.strip():
            got = subprocess.run(["espeak-ng", "-q", "--ipa", "--tie=^", "-v", voice or ("en-gb" if british else "en-us"), "--stdin"], input=part.strip() + "\n", capture_output=True, text=True, check=True, timeout=10).stdout
            t = " ".join(got.split())
            for a, b in [] if voice else SAME + (GB if british else US):
                t = t.replace(a, b)
            out.append((" " if out else "") + t.replace("^", ""))
    return "".join(c for c in "".join(out) if c in VOCAB).strip()


class Speaker:
    def __init__(self, folder: pathlib.Path, threads: int = 0):
        import onnxruntime as ort
        o = ort.SessionOptions()
        o.intra_op_num_threads = threads
        self.net = ort.InferenceSession(str(folder / "model.onnx"), o)
        self.names = [i.name for i in self.net.get_inputs()]
        self.book = {v: np.fromfile(folder / f"{v}.bin", np.float32).reshape(-1, 1, 256) for v in VOICES if not v.endswith("_rasa")}
        self.folder, self.threads, self.mr = folder, threads, None

    def say(self, text: str, voice: str) -> tuple[np.ndarray, list]:
        if voice.endswith("_rasa"):
            return self.small(text, voice[:2])
        ph = (sounds(plain_hi(text), False, "hi") if voice[0] == "h" else sounds(plain(text), voice[0] == "b"))[:500]
        ids = [VOCAB[c] for c in ph]
        if not ids:
            raise ValueError("nothing to say")
        pcm = self.net.run(None, dict(zip(self.names, [np.array([[0, *ids, 0]], np.int64), self.book[voice][len(ids)], np.array([VOICES[voice]], np.float32)], strict=True)))[0].reshape(-1).astype(np.float32)
        on = np.nonzero(np.abs(pcm) > 0.01)[0]
        if not len(on):
            raise ValueError("nothing to say")
        pcm = pcm[max(0, on[0] - 1200):on[-1] + 4800]
        pcm = level(pcm)
        return pcm, lips(ph, pcm, RATE)

    def small(self, text: str, code: str) -> tuple[np.ndarray, list]:
        """A small model for each language, opened when somebody asks for it, and only one kept open; the lips follow the lengths that voice chose, not a guess."""
        from . import tongues
        from .marathi import Marathi
        if self.mr is None or self.mr[0] != code:
            self.mr = None                                    # the one before is let go first: this machine is small
            home = self.folder / "marathi"
            self.mr = (code, Marathi(home, self.threads) if code == "mr" else Marathi(self.folder / "tongues" / code, self.threads, "male" if code in tongues.MEN else "female", home / "vocoder.onnx", lambda t: tongues.plain(t, code), tongues.lip))
        pcm, shapes = self.mr[1].say(text)
        on = np.nonzero(np.abs(pcm) > 0.01)[0]
        if not len(on):
            raise ValueError("nothing to say")
        first = max(0, on[0] - 1200)
        pcm = level(pcm[first:on[-1] + 4800])
        step = RATE // 50
        e = np.array([np.sqrt(np.mean(pcm[i:i + step] ** 2)) for i in range(0, len(pcm) - step, step)])
        top, out = np.percentile(e, 95), []
        for t, shape in shapes:
            i = min(len(e) - 1, max(0, int((t - first / RATE) / 0.02)))
            loud = float(np.clip(e[max(0, i - 1):i + 3].max() / top, 0, 1))
            out.append([round(i * 0.02, 2), shape, round(min(1.0, (0.55 if shape in ("PP", "FF", "SS", "CH") else 0.25) + 0.7 * loud ** 0.7), 2)])
        out += [[round((i + 1) * 0.02, 2), "", 0] for i in range(len(e) - 9) if e[i] > top * 0.07 and (e[i + 1:i + 9] <= top * 0.07).all()]
        return pcm, sorted(out) + [[round(len(pcm) / RATE, 2), "", 0]]


def level(pcm: np.ndarray) -> np.ndarray:
    """Every line as loud as the next, with no peak cut off."""
    step = RATE // 20
    e = np.array([np.mean(pcm[i:i + step] ** 2) for i in range(0, max(1, len(pcm) - step), step)])
    loud = np.sqrt(np.mean(e[e > e.max() * 0.02]))
    return np.tanh(pcm / max(loud, 1e-6) * 0.165 * 1.15) / 1.15


def mp3(pcm: np.ndarray) -> bytes:
    import soundfile
    b = io.BytesIO()
    soundfile.write(b, pcm, RATE, format="MP3", bitrate_mode="CONSTANT", compression_level=0.6)
    return b.getvalue()
