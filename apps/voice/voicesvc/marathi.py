"""Marathi, from a voice made in Marathi (owner 2026-12-30: "the news in Hindi and Marathi"): Indic Tiny TTS by Sulabh Katiyar, taught on AI4Bharat's Rasa recordings (both CC-BY-4.0).

The Hindi voice of the other model reads these letters with a Hindi tongue, so it is not used for them. Only the woman's voice is here: the man's recording says nothing about consent.
Its makers' own steps in plain numpy: letters to sounds and lengths, four steps to a picture of the speech, the picture to sound. No second program, no network.
"""
import json
import pathlib
import re
import unicodedata

import numpy as np

HOP, WIN = 256, 1024
ONES = ("शून्य एक दोन तीन चार पाच सहा सात आठ नऊ दहा अकरा बारा तेरा चौदा पंधरा सोळा सतरा अठरा एकोणीस वीस एकवीस बावीस तेवीस चोवीस पंचवीस सव्वीस सत्तावीस अठ्ठावीस एकोणतीस "
        "तीस एकतीस बत्तीस तेहतीस चौतीस पस्तीस छत्तीस सदतीस अडतीस एकोणचाळीस चाळीस एक्केचाळीस बेचाळीस त्रेचाळीस चव्वेचाळीस पंचेचाळीस सेहेचाळीस सत्तेचाळीस अठ्ठेचाळीस एकोणपन्नास "
        "पन्नास एक्कावन्न बावन्न त्रेपन्न चोपन्न पंचावन्न छप्पन्न सत्तावन्न अठ्ठावन्न एकोणसाठ साठ एकसष्ट बासष्ट त्रेसष्ट चौसष्ट पासष्ट सहासष्ट सदुसष्ट अडुसष्ट एकोणसत्तर "
        "सत्तर एक्काहत्तर बाहत्तर त्र्याहत्तर चौऱ्याहत्तर पंच्याहत्तर शहात्तर सत्याहत्तर अठ्ठ्याहत्तर एकोणऐंशी ऐंशी एक्क्याऐंशी ब्याऐंशी त्र्याऐंशी चौऱ्याऐंशी पंच्याऐंशी शहाऐंशी सत्त्याऐंशी अठ्ठ्याऐंशी एकोणनव्वद "
        "नव्वद एक्क्याण्णव ब्याण्णव त्र्याण्णव चौऱ्याण्णव पंच्याण्णव शहाण्णव सत्त्याण्णव अठ्ठ्याण्णव नव्व्याण्णव").split()
# What the lips do for each letter; a consonant with no vowel written after it carries a short a
LIP = {**dict.fromkeys("पफबभम", "PP"), "व": "FF", **dict.fromkeys("तथदधटठडढ", "DD"), **dict.fromkeys("कखगघङह", "KK"), **dict.fromkeys("चछजझञशष", "CH"), "स": "SS", **dict.fromkeys("नणलळ", "nn"), **dict.fromkeys("रऱ", "RR"), "य": "I",
       **dict.fromkeys("अआाॲऍॅ", "aa"), **dict.fromkeys("इईिीऋृ", "I"), **dict.fromkeys("उऊुू", "U"), **dict.fromkeys("एऐेै", "E"), **dict.fromkeys("ओऔऑोौॉ", "O")}
SILENT = "्ािीुूृॅेैॉोौ"                                    # after these a consonant has no a of its own


def count(n: int) -> str:
    """A whole number as Marathi says it; 1100 to 1999 go by hundreds, as years do."""
    if n < 100:
        return ONES[n]
    if n < 1000 or 1100 <= n < 2000:
        return "शंभर" if n == 100 else ONES[n // 100] + "शे" + (" " + ONES[n % 100] if n % 100 else "")
    for size, name in ((10**7, "कोटी"), (10**5, "लाख"), (1000, "हजार")):
        if n >= size:
            return count(n // size) + " " + name + (" " + count(n % size) if n % size else "")
    raise ValueError(n)


def plain(text: str) -> str:
    """Marathi as it is said: money, shares and every number in words."""
    t = unicodedata.normalize("NFC", text).translate(str.maketrans("०१२३४५६७८९", "0123456789"))
    for sign, name in (("₹", "रुपये"), (r"\$", "डॉलर")):
        t = re.sub(sign + r"\s?([\d.,]*\d)(\s?(?:लाख कोटी|कोटी|लाख|हजार|अब्ज))?", rf"\1\2 {name}", t)
    t = re.sub(r"(\d),(?=\d)", r"\1", t).replace("%", " टक्के ").replace("&", " आणि ").replace("किमी", "किलोमीटर")
    t = re.sub(r"(\d)\s?[–-]\s?(?=\d)", r"\1 ते ", t)
    t = re.sub(r"(\d+)\.(\d+)", lambda m: f"{count(int(m[1][-12:]))} पॉइंट {' '.join(ONES[int(c)] for c in m[2][:4])}", t)
    t = re.sub(r"\d+", lambda m: count(int(m[0][-12:])) + ("" if t[m.end():m.end() + 1] in " .,;:!?)।" else " "), t)
    return re.sub(r"\s+", " ", re.sub(r"[^\u0900-\u0963\s.,:!?-]", " ", re.sub(r"[;—–]", ",", t).replace("।", "."))).strip()


def lip(c: str) -> str:
    return LIP.get(c, "")


def breaths(text: str, most: int = 140, lip=lip) -> list[str]:
    """One sentence at a time, and a long one in two or more breaths, at a comma where there is one: memory grows with the longest."""
    out = []
    for one in re.findall(r"[^.!?]+[.!?]*", text):
        while len(one) > most:
            at = max(one.rfind(", ", 30, most), 0) or max(one.rfind(" ", 0, most), 0) or most
            out.append(one[:at + 1])
            one = one[at + 1:]
        out.append(one)
    return [o.strip() for o in out if any(lip(c) for c in o)]


class Marathi:
    def __init__(self, folder: pathlib.Path, threads: int = 0, voice: str = "female", sound: pathlib.Path | None = None, plain=plain, lip=lip):
        import onnxruntime as ort
        options = ort.SessionOptions()
        options.intra_op_num_threads = threads
        options.enable_cpu_mem_arena = False             # it shares a small machine with the other voice: what a line needed is given back
        c = json.loads((folder / "config.json").read_text("utf-8"))
        self.words, self.flow, self.sound = (ort.InferenceSession(str(f), options) for f in (folder / "text_encoder.onnx", folder / "flow_decoder.onnx", sound or folder / "vocoder.onnx"))
        self.plain, self.lip = plain, lip
        who = c["voices"][voice]
        self.letters = {s[2:]: i for i, s in enumerate(c["vocab"]["symbols"]) if s.startswith("c:")}
        self.lang, self.who, self.pace, (self.mean, self.std) = c["ids"]["language"], c["ids"]["speakers"][who], c["synthesis"]["length_scale"][who], c["mel_stats"]

    def say(self, text: str) -> tuple[np.ndarray, list]:
        """The sound of the line, and [[second, shape], ...] straight from the lengths the voice itself chose."""
        parts, shapes, at = [], [], 0.0
        for one in breaths(self.plain(text), lip=self.lip):
            pcm, lips = self._one(one)
            shapes += [[at + t, s] for t, s in lips]
            parts += [pcm, np.zeros(3600, np.float32)]
            at += len(pcm) / 24000 + 0.15
        if not parts:
            raise ValueError("nothing to say")
        return np.concatenate(parts), shapes

    def _one(self, text: str, steps: int = 4, seed: int = 1) -> tuple[np.ndarray, list]:
        ch = [c for c in text if c in self.letters]
        ids = np.zeros(2 * len(ch) + 1, np.int64)
        ids[1::2] = [self.letters[c] for c in ch]
        n = len(ids)
        mu, logw, cond = self.words.run(None, {"tokens": ids[None], "token_lengths": np.array([n]), **{k: np.array([v]) for k, v in (("language", self.lang), ("speaker", self.who), ("style", 0))}})
        ends = np.cumsum(np.ceil(np.exp(logw[0, 0])) * self.pace)
        long = int(ends[-1])
        frame = np.arange(long + long % 2)
        token = np.searchsorted(ends, frame, side="right")
        real = (token < n) & (frame < long)
        mu = np.where(real, mu[0][:, np.minimum(token, n - 1)], 0).astype(np.float32)[None]
        x = np.random.default_rng(seed).standard_normal(mu.shape, np.float32) * 0.667
        for i in range(steps):
            x = x + self.flow.run(None, {"x": x.astype(np.float32), "mask": real[None, None].astype(np.float32), "mu": mu, "t": np.array([i / steps], np.float32), "cond": cond})[0] / steps
        re_, im = self.sound.run(None, {"mel": (x[:, :, :long] * self.std + self.mean).astype(np.float32)})
        win = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(WIN) / WIN)
        frames = np.fft.irfft(re_[0] + 1j * im[0], n=WIN, axis=0).T * win
        out, weight = np.zeros(WIN + HOP * (len(frames) - 1)), np.zeros(WIN + HOP * (len(frames) - 1))
        for i, f in enumerate(frames):
            out[i * HOP:i * HOP + WIN] += f
            weight[i * HOP:i * HOP + WIN] += win * win
        pcm = (out[WIN // 2:-WIN // 2] / np.maximum(weight[WIN // 2:-WIN // 2], 1e-8)).astype(np.float32)
        start, stop, lips = ends[0::2] * HOP / 24000, ends[1::2] * HOP / 24000, []
        for i, c in enumerate(ch):
            if self.lip(c):
                lips.append([float(start[i]), self.lip(c)])
                if 0x15 <= ord(c) & 0x7F <= 0x39 and i + 1 < len(ch) and chr(0x900 + (ord(ch[i + 1]) & 0x7F)) not in SILENT and ch[i + 1] not in " .,:!?-":
                    lips.append([float(stop[i]), "aa"])
        return pcm, lips
