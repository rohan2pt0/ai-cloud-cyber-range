"""The band: real recorded instruments for the score (guiding-map/wall/score.js), as one small file.

  python3 tools/band/band.py FOLDER guiding-map/wall/band.bin      (needs numpy, scipy, soundfile)

FOLDER holds the unpacked instruments of VSCO 2 Community Edition (Versilian Studios, CC0; each `NAME.xrni` is a zip: unpack it into FOLDER/NAME) and, in FOLDER/piano,
the Salamander Grand Piano's `A4v8.mp3` and so on (Alexander Holm, CC BY 3.0). A held note is cut so that it can go round for ever: its end melts into its own middle.
The file: 4 bytes, the length of the list; the list (JSON: [instrument, note, loop start, loop end, offset, size]); then the notes, each a small MP3.
"""
import glob
import io
import json
import pathlib
import re
import struct
import sys

import numpy as np
import soundfile
from scipy.signal import butter, resample_poly, sosfiltfilt

RATE = 44100
# instrument: (folder, notes to keep, seconds of attack kept, seconds of the round part, loudness)
HELD = {"bass": ("ContrabassSusVB", [28, 33, 38], 0.9, 3.4, 0.11), "cello": ("CelloEnsSusVib-Quiet", [36, 43, 50, 57, 64], 0.9, 3.4, 0.10), "viola": ("ViolaEnsSusVib-Quiet", [52, 59, 65, 71], 0.9, 3.4, 0.09),
        "violin": ("ViolinEnsSusVib-Quiet", [57, 62, 69, 76, 83], 0.9, 3.4, 0.08), "horn": ("FHornSus", [41, 50, 58], 0.5, 1.8, 0.10)}
STRUCK = {"pizz": ("CelloEnsPizz", [40, 47, 53, 60, 67], 1.6, 0.35), "harp": ("Harp", [43, 55, 64, 74, 86], 3.2, 0.35)}
PIANO = [39, 45, 51, 57, 63, 69, 75, 81, 87]
NAMES = {"A": 9, "C": 0, "D#": 3, "F#": 6}


def load(path):
    x, r = soundfile.read(path, dtype="float32", always_2d=True)
    return x if r == RATE else resample_poly(x, RATE, r, axis=0).astype(np.float32)


def start(x, floor=0.03):
    m = np.abs(x).max(axis=1)
    return max(0, int(np.argmax(m > m.max() * floor)) - int(0.012 * RATE))


def book(folder):
    """{note: file}, the softest version of each, from the instrument's own list."""
    t = next(pathlib.Path(folder).glob("*.xml")).read_text("utf-8")
    base = [int(n) for n in re.findall(r"<Mapping>.*?<BaseNote>(\d+)</BaseNote>", t, re.S)] or [int(n) for n in re.findall(r"<BaseNote>(\d+)</BaseNote>", t)]
    files, out = sorted(glob.glob(f"{folder}/*.flac")), {}
    for n, f in zip(base, files, strict=False):
        out.setdefault(n, f)
    return out


def round_(x, attack, part):
    """attack + a part that can repeat: the last stretch of the part melts into what comes just before it begins."""
    a, p, f = int(attack * RATE), int(part * RATE), int(0.9 * RATE)
    x = x[start(x):].mean(axis=1)
    best = min(range(a + f, max(a + f + 1, min(len(x) - p - f, int(4.5 * RATE))), RATE // 20), key=lambda s: abs(np.log(rms(x[s:s + f]) / rms(x[s + p - f:s + p]))))
    y = x[best:best + p].copy()
    e = np.array([rms(y[max(0, i - 4410):i + 4410]) for i in range(0, p, 2205)])                     # a bow leans in and away: even that out, slowly, so the circle has no swell of its own
    y *= np.interp(np.arange(p), np.arange(0, p, 2205), np.median(e) / np.maximum(e, 1e-5)) ** 0.8
    w = np.linspace(0, np.pi / 2, f)
    lead = x[best - f:best] * rms(y[:f]) / rms(x[best - f:best])
    y[-f:] = y[-f:] * np.cos(w) + lead * np.sin(w)
    head = x[:a].copy()
    k = min(a, int(0.35 * RATE))
    w = np.linspace(0, np.pi / 2, k)
    head[-k:] = head[-k:] * np.cos(w) + np.roll(y, k)[:k] * np.sin(w)
    return np.concatenate([head, y, y[:int(0.4 * RATE)]]), a / RATE + 0.05, (a + p) / RATE + 0.05     # the tail is the beginning again, so the exact place of the seam does not matter


def rms(x):
    return float(np.sqrt(np.mean(np.square(x)) + 1e-10))


def mp3(x, quality):
    b = io.BytesIO()
    soundfile.write(b, np.clip(x, -0.99, 0.99), RATE, format="MP3", bitrate_mode="VARIABLE", compression_level=quality)
    return b.getvalue()


def main(folder, out):
    notes = []
    for name, (d, keep, attack, part, loud) in HELD.items():
        b = book(f"{folder}/{d}")
        for want in keep:
            n = min(b, key=lambda k: abs(k - want))
            y, l0, l1 = round_(load(b[n]), attack, part)
            y = sosfiltfilt(butter(2, max(25, 440 * 2 ** ((n - 69) / 12) * 0.6), "high", fs=RATE, output="sos"), y)
            notes.append([name, n, round(l0, 4), round(l1, 4), mp3(y / rms(y) * loud, 0.55)])
    for name, (d, keep, secs, peak) in STRUCK.items():
        b = book(f"{folder}/{d}")
        for want in keep:
            n = min(b, key=lambda k: abs(k - want))
            notes.append([name, n, 0, 0, mp3(struck(load(b[n]).mean(axis=1, keepdims=True), secs, peak), 0.55)])
    for n in PIANO:
        k = next(k for k, v in NAMES.items() if v == n % 12)
        notes.append(["piano", n, 0, 0, mp3(struck(load(f"{folder}/piano/{k}{n // 12 - 1}v8.mp3"), 5.0 if n < 70 else 3.6, 0.5), 0.6)])
    at, index = 0, []
    for name, n, a, b, data in notes:
        index.append([name, n, a, b, at, len(data)])
        at += len(data)
    head = json.dumps(index, separators=(",", ":")).encode()
    pathlib.Path(out).write_bytes(struct.pack("<I", len(head)) + head + b"".join(x[4] for x in notes))
    print(len(notes), "notes,", pathlib.Path(out).stat().st_size, "bytes")


def struck(x, secs, peak):
    x = x[start(x, 0.02):][:int(secs * RATE)]
    f = int(min(1.2, secs / 2) * RATE)
    x = x * np.concatenate([np.ones(len(x) - f), np.cos(np.linspace(0, np.pi / 2, f)) ** 2])[:, None]
    return x / np.abs(x).max() * peak


if __name__ == "__main__":
    main(*sys.argv[1:3])
