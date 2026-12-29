"""The voices of Face the room, made once and shipped: Kokoro-82M (Apache-2.0), an open voice model, run on our own machine. No voice of a real person is copied.

    python3 tools/figures/voices.py MODEL_DIR guiding-map/moves/people/voice

Every line is spoken by each of the four voices, because any of the eleven people may ask it. It becomes one small sound file and a track of lip shapes that fits it: the sounds of the words in order, laid over the moments where the voice is heard.
The words come from guiding-map/presence (room-core.js and stories.js), so a line that is changed there is spoken anew; test_room_people.js holds them together.
"""
import hashlib
import json
import pathlib
import subprocess
import sys

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
VOICES = {"bf_emma": 0.98, "af_heart": 1.0, "bm_george": 0.95, "am_michael": 1.0}      # two women and two men, each at an easy pace; cast.js gives every person one
LIP = {"p": "PP", "b": "PP", "m": "PP", "f": "FF", "v": "FF", "θ": "TH", "ð": "TH", "t": "DD", "d": "DD", "k": "KK", "ɡ": "KK", "g": "KK", "ŋ": "KK", "h": "KK", "ʃ": "CH", "ʒ": "CH", "ʧ": "CH", "ʤ": "CH", "s": "SS", "z": "SS", "n": "nn", "l": "nn",
       "ɹ": "RR", "r": "RR", "ɾ": "DD", "w": "U", "j": "I", "ɑ": "aa", "æ": "aa", "a": "aa", "ʌ": "aa", "ɐ": "aa", "ə": "E", "ɚ": "RR", "ɜ": "RR", "ɛ": "E", "e": "E", "A": "E", "ɪ": "I", "i": "I", "I": "aa", "ɔ": "O", "ɒ": "O", "o": "O", "O": "O", "Q": "O", "W": "aa", "Y": "O", "ʊ": "U", "u": "U"}
LONG = {"aa": 1.5, "O": 1.5, "U": 1.35, "I": 1.2, "E": 1.05, "PP": 0.8, "DD": 0.7, "nn": 0.75, "RR": 0.8}


def lines() -> list[dict]:
    js = """const fs=require('fs');const m=f=>import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('guiding-map/presence/'+f)).toString('base64'));
    (async()=>{const R={...(await m('room-core.js')).ROOMS,...(await m('stories.js')).STORIES};const o=[];for(const k in R)R[k].asks.forEach((q,i)=>{o.push({id:k+'-'+i,who:q.who,text:q.ask});if(q.cut)o.push({id:k+'-'+i+'c',who:q.who,text:q.cut})});console.log(JSON.stringify(o))})()"""
    return json.loads(subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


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


if __name__ == "__main__":
    import onnxruntime as ort
    from kokoro_onnx.tokenizer import Tokenizer
    src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    net, tok = ort.InferenceSession(str(src / "model.onnx")), Tokenizer()
    names = [i.name for i in net.get_inputs()]
    for voice in sys.argv[3:] or VOICES:
        book, pack = {}, np.fromfile(src / f"{voice}.bin", np.float32).reshape(-1, 1, 256)
        (out / voice).mkdir(exist_ok=True)
        for ln in lines():
            ph = tok.phonemize(ln["text"].replace("’", "'"), "en-gb" if voice[0] == "b" else "en-us")
            ids = tok.tokenize(ph)
            pcm = net.run(None, dict(zip(names, [np.array([[0, *ids, 0]], np.int64), pack[len(ids)], np.array([VOICES[voice]], np.float32)], strict=True)))[0].reshape(-1).astype(np.float32)
            on = np.nonzero(np.abs(pcm) > 0.01)[0]
            pcm = pcm[max(0, on[0] - 1200):on[-1] + 4800]
            pcm = pcm / np.abs(pcm).max() * 0.86
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", "24000", "-ac", "1", "-i", "-", "-af", "highpass=f=70,loudnorm=I=-17:TP=-1.5:LRA=8,aresample=24000", "-map_metadata", "-1", "-b:a", "48k", str(out / voice / f"{ln['id']}.mp3")], input=pcm.tobytes(), check=True)
            book[ln["id"]] = {"of": hashlib.sha256(ln["text"].encode()).hexdigest()[:12], "lips": lips(ph, pcm, 24000)}
        (out / voice / "lips.json").write_text(json.dumps(book, ensure_ascii=False, separators=(",", ":")), "utf-8")
        print(voice, len(book), "lines", sum(f.stat().st_size for f in (out / voice).iterdir()) // 1024, "KB", flush=True)
