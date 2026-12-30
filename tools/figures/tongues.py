"""The day in a minute in a language of India, spoken once and shipped: Svara TTS v1 (Apache-2.0), an open voice model of nineteen languages, run on our own machine. No voice of a real person is copied.

    python3 tools/figures/tongues.py MODEL_DIR marathi
    python3 tools/figures/tongues.py --tiny TINY_DIR EAR_DIR tamil

With --tiny the voice is Indic Tiny TTS by Sulabh Katiyar (CC BY 4.0), one small model a language, made from AI4Bharat's Rasa recordings: TINY_DIR holds config.json and the three .onnx files of
huggingface.co/sulabhkatiyar/indic-tiny-tts-tamil. Hours become minutes. Kannada is a man's voice: the card says nobody wrote down whether the woman agreed.
EAR_DIR holds model.onnx and vocab.json of the same language from huggingface.co/sulabhkatiyar/indicconformer-120m-onnx (MIT, by AI4Bharat): a hearing model made for these languages.

MODEL_DIR holds svara.gguf (huggingface.co/mradermacher/svara-tts-v1-GGUF, Q4_K_M) and snac.onnx (huggingface.co/onnx-community/snac_24khz-ONNX, decoder_model, MIT).
Needs llama-cpp-python, onnxruntime, faster-whisper, espeak-ng and ffmpeg, on the machine that makes them only; the app needs none of these.

Every sentence of guiding-map/wall/marathi.js and wall/tongues.js is said several times, and a hearing model that has not seen the words writes down what it hears. The take it hears best is kept;
a sentence it never hears well is printed for a person to listen to, never passed over in silence.
"""
import difflib
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import unicodedata

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "apps" / "voice"))
from voicesvc.speak import lips  # noqa: E402

RATE, TAKES, GOOD = 24000, 5, 0.93
LANGS = {"marathi": ("Marathi", "mr"), "gujarati": ("Gujarati", "gu"), "bengali": ("Bengali", "bn"), "tamil": ("Tamil", "ta"), "telugu": ("Telugu", "te"), "kannada": ("Kannada", "kn"), "malayalam": ("Malayalam", "ml"), "punjabi": ("Punjabi", "pa")}


class Svara:
    def __init__(self, src: pathlib.Path):
        import onnxruntime
        from llama_cpp import Llama
        self.words = Llama(str(src / "svara.gguf"), n_ctx=2048, n_threads=4, verbose=False)
        self.sound = onnxruntime.InferenceSession(str(src / "snac.onnx"), providers=["CPUExecutionProvider"])

    def say(self, text: str, who: str, seed: int) -> np.ndarray | None:
        """One take, or None when the model ran on or lost its place."""
        ids = [128259, *self.words.tokenize(f"{who}: {text}".encode(), add_bos=True), 128009, 128260]
        self.words.reset()
        self.words.set_seed(seed)
        out, most = [], int(83 * (2.5 + len(text) * 0.13))                       # 83 marks are a second of sound
        for t in self.words.generate(ids, temp=0.6, top_p=0.9, top_k=0, min_p=0.0, repeat_penalty=1.1):
            if t == 128258:
                break
            out.append(t)
            if len(out) > most:
                return None
        code = [t - 128266 for t in out if t >= 128266]
        n = len(code) // 7
        if n < 4:
            return None
        a = np.array(code[:n * 7]).reshape(n, 7) - np.arange(7) * 4096
        if a.min() < 0 or a.max() > 4095:
            return None
        layers = [a[:, 0], a[:, [1, 4]].ravel(), a[:, [2, 3, 5, 6]].ravel()]
        feed = {i.name: x[None].astype(np.int64) for i, x in zip(self.sound.get_inputs(), layers, strict=True)}
        return self.sound.run(None, feed)[0].squeeze().astype(np.float32)


class Tiny:
    """The small voice; the same steps that speak the Marathi news (apps/voice/voicesvc/marathi.py)."""
    def __init__(self, src: pathlib.Path, voice: str = "female"):
        from voicesvc.marathi import Marathi
        self.net = Marathi(src, 4, voice)

    def say(self, text: str, who: str, seed: int) -> np.ndarray | None:
        out = []
        for one in re.findall(r"[^.!?।]+[.!?।]*", text):
            out += [self.net._one(one.strip(), seed=seed)[0], np.zeros(3600, np.float32)]
        return np.concatenate(out[:-1]) if out else None


class Ear:
    """A hearing model for one language of India, with the picture of the sound it was taught on (its card gives the steps)."""
    def __init__(self, src: pathlib.Path):
        import onnxruntime
        o = onnxruntime.SessionOptions()
        o.intra_op_num_threads = 4
        self.net = onnxruntime.InferenceSession(str(src / "model.onnx"), o)
        self.vocab = json.loads((src / "vocab.json").read_text("utf-8"))
        hz = np.arange(257) * 16000 / 512
        mel = np.linspace(0, 15 + np.log(8) / (np.log(6.4) / 27), 82)            # Slaney's scale: even up to 1000 Hz, by ratio above it
        edge = np.where(mel < 15, mel * 200 / 3, 1000 * np.exp(np.log(6.4) / 27 * (mel - 15)))
        up, down = (hz - edge[:-2, None]) / (edge[1:-1] - edge[:-2])[:, None], (edge[2:, None] - hz) / (edge[2:] - edge[1:-1])[:, None]
        self.bank = np.maximum(0, np.minimum(up, down)) * (2 / (edge[2:] - edge[:-2]))[:, None]
        self.win = np.pad(0.5 - 0.5 * np.cos(2 * np.pi * np.arange(400) / 400), 56)

    def hear(self, y: np.ndarray) -> str:
        """y at 16 kHz."""
        y = np.pad(np.concatenate([y[:1], y[1:] - 0.97 * y[:-1]]), 256)
        frames = np.lib.stride_tricks.sliding_window_view(y, 512)[::160] * self.win
        x = np.log(np.abs(np.fft.rfft(frames)) ** 2 @ self.bank.T + 2 ** -24).T
        x = ((x - x.mean(1, keepdims=True)) / (x.std(1, ddof=1, keepdims=True) + 1e-5)).astype(np.float32)
        ids = self.net.run(None, {"audio_signal": x[None], "length": np.array([x.shape[1]], np.int64)})[0][0].argmax(-1)
        return "".join(self.vocab[t] for i, t in enumerate(ids) if t < len(self.vocab) and (i == 0 or t != ids[i - 1])).replace("\u2581", " ").strip()


def tidy(y: np.ndarray, rest: float = 0.24) -> np.ndarray:
    """Silence off both ends, one loudness for all, and the short rest that follows a sentence."""
    step = RATE // 100
    e = np.sqrt(np.convolve(y ** 2, np.ones(step) / step, "same"))
    heard = np.nonzero(e > np.percentile(e, 95) * 0.04)[0]
    y = y[max(0, heard[0] - 4 * step):heard[-1] + 8 * step].copy()
    y *= min(0.09 / np.sqrt(np.mean(y[np.abs(y) > 0.01] ** 2)), 0.89 / np.abs(y).max())
    y[:step] *= np.linspace(0, 1, step)
    y[-6 * step:] *= np.linspace(1, 0, 6 * step)
    return np.concatenate([y, np.zeros(int(rest * RATE), np.float32)])


def save(y: np.ndarray, f: pathlib.Path) -> None:
    raw = (np.clip(y, -1, 1) * 32767).astype("<i2").tobytes()
    # Bare frames and no header, so files can simply follow each other (guiding-map/wall/spoken.js)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-map_metadata", "-1", str(f)], input=raw, check=True)


def main() -> None:
    tiny = sys.argv[1] == "--tiny"
    args = sys.argv[1 + tiny:]
    src = pathlib.Path(args.pop(0))
    listener = Ear(pathlib.Path(args.pop(0))) if tiny else None
    name, only = args[0], args[1:]
    who, code = LANGS[name]
    clips = json.loads(subprocess.run(["node", "--input-type=module", "-e", "import(process.argv[1]).then(m=>console.log(JSON.stringify(m.CLIPS||m.TONGUES[process.argv[2]].CLIPS)))", "data:text/javascript," + __import__("urllib.parse").parse.quote((ROOT / f"guiding-map/wall/{'marathi' if code == 'mr' else 'tongues'}.js").read_text("utf-8")), code], capture_output=True, text=True, check=True).stdout)
    out = ROOT / "guiding-map/moves/people/voice" / code
    out.mkdir(parents=True, exist_ok=True)
    f = out / "lips.json"
    book = json.loads(f.read_text("utf-8")) if f.exists() else {}
    if tiny:
        voice, ear = Tiny(src, "male" if code == "kn" else "female"), None
    else:
        from faster_whisper import WhisperModel
        voice, ear = Svara(src), WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=4)

    def bare(s: str) -> str:
        if tiny:                                                                  # this ear hears vowels too, so they count
            return "".join(c for c in unicodedata.normalize("NFC", s) if unicodedata.category(c)[0] in "LM")
        return re.sub(r"[\W\d_]", "", re.sub(r"[\u093c\u0901]", "\u0902", s))
    for key, text in clips.items():
        of = hashlib.sha256(text.encode()).hexdigest()[:12]
        if (only and key not in only) or (not only and book.get(key, {}).get("of") == of and (out / f"{key}.mp3").exists()):
            continue
        best = (0.0, None, "")
        for seed in range(1, (12 if tiny else TAKES) + 1):
            y = voice.say(text, f"{who} (Female)", seed + (100 if only else 0))
            if y is None or not len(y):
                continue
            y = tidy(y)
            low = np.interp(np.arange(0, len(y), 1.5), np.arange(len(y)), y).astype(np.float32)
            said = listener.hear(low) if tiny else " ".join(s.text for s in ear.transcribe(low, language=code, beam_size=1, condition_on_previous_text=False)[0])
            score = difflib.SequenceMatcher(None, bare(text), bare(said)).ratio()
            if score > best[0]:
                best = (score, y, said)
            if score >= (0.995 if tiny else GOOD):
                break
        score, y, said = best
        if y is None:
            print("NOT SAID", key, text, flush=True)
            continue
        ph = subprocess.run(["espeak-ng", "-q", "--ipa", "-v", code, text], capture_output=True, text=True, check=True).stdout
        save(y, out / f"{key}.mp3")
        secs = len(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(out / f"{key}.mp3"), "-f", "s16le", "-"], capture_output=True, check=True).stdout) / 2 / RATE
        book[key] = {"of": of, "secs": round(secs, 3), "lips": lips(ph, y, RATE)}
        f.write_text(json.dumps(book, ensure_ascii=False, separators=(",", ":")), "utf-8")
        print("ok   " if score >= (0.9 if tiny else 0.8) else "CHECK", f"{score:.2f}", key, "|", text, "|", said.strip(), flush=True)


if __name__ == "__main__":
    main()
