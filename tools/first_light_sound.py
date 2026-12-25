#!/usr/bin/env python3
"""FIRST LIGHT, the sound: about four seconds, made here from plain sine waves, so it is ours and needs no licence. It is timed to the film
(tools/first_light_film.py): the air swells while it is night, and the note opens at the moment the sun breaks (SUN seconds).

    python3 tools/first_light_sound.py OUTDIR      dawn.wav (the one in the app), bowl.wav, tanpura.wav
Then: ffmpeg -i dawn.wav -c:a libmp3lame -b:a 96k first-light.mp3
"""
import pathlib
import sys
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

R, SUN, LONG = 44100, 1.87, 4.4
t = np.arange(int(R * LONG)) / R
rng = np.random.default_rng(5)


def note(n):
    return 440 * 2 ** ((n - 69) / 12)


def low(x, f):
    return sosfilt(butter(2, f, fs=R, output="sos"), x)


def room(x, secs, bright):
    """A large, soft hall: noise that dies away, a little different on each side."""
    n = np.arange(int(R * secs)) / R
    out = []
    for side in range(2):
        h = low(rng.normal(size=n.size), bright) * np.exp(-n * 6.9 / secs) * np.minimum(1, n / .02)
        out.append(fftconvolve(x[side], h / np.sqrt((h ** 2).sum()))[:t.size])
    return np.array(out)


def ease(a, b):
    k = np.clip((t - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)


def pad(n, gain):
    """One held voice: several slightly different sines and soft overtones, spread between the ears."""
    out = np.zeros((2, t.size))
    for k in range(6):
        f = note(n) * 2 ** (rng.normal() * 5 / 1200)
        p = rng.random() * 6.28
        v = sum(np.sin(2 * np.pi * f * h * t + p * h) / h ** 2.1 for h in (1, 2, 3, 4)) * (1 + .15 * np.sin(2 * np.pi * (.2 + .3 * rng.random()) * t + p))
        s = k / 5
        out += np.array([v * np.cos(s * 1.57), v * np.sin(s * 1.57)])
    return out * gain / 6


def struck(f, at, gain, secs, parts):
    """Something struck softly: each overtone (ratio, loudness, life) fades at its own pace."""
    n = np.maximum(0, t - at)
    v = sum(a * np.sin(2 * np.pi * f * r * n) * np.exp(-n * 5 / (secs * d)) for r, a, d in parts)
    v = v * np.minimum(1, n / .006) * gain
    return np.array([v, np.roll(v, int(R * .004))])


GLASS = ((1, 1, 1), (2.002, .35, .7), (3.01, .12, .45), (5.4, .05, .2))
BOWL = ((1, 1, 1), (1.004, .8, 1), (2.76, .42, .7), (2.768, .3, .7), (5.4, .14, .4), (8.9, .04, .25))


def finish(x):
    x = sosfilt(butter(2, 95, btype="high", fs=R, output="sos"), x)       # a phone's speaker has nothing below this: keep its strength for the rest
    x = x * np.minimum(1, t / .05) * (1 - ease(LONG - 1.3, LONG - .02))
    x = x - x.mean(axis=1, keepdims=True)
    return np.tanh(x / np.abs(x).max() * 1.05) * .72


def dawn():
    """Owner 2026-12-25: likes a full, sure chord, clear glass notes and punch at the moment that counts. Those are qualities; every
    note, rhythm and voice here is our own (the famous ones are trademarks)."""
    swell = ease(-.3, SUN) ** 1.1
    air = np.array([low(rng.normal(size=t.size), 2600) for _ in range(2)]) * .09 * swell * (1 - ease(SUN, SUN + .25))   # the breath before the light
    x = (pad(50, .5) + pad(57, .4)) * swell * .8 + air
    n = np.maximum(0, t - SUN)
    body = np.sin(2 * np.pi * (92 * n + 5.2 * (1 - np.exp(-n * 16)))) * np.exp(-n * 6) * np.minimum(1, n / .004) * (t >= SUN)
    x = x + np.array([body, body]) * .8                                       # the punch: a soft drum that drops in pitch
    hold = np.minimum(1, n / .018) * np.exp(-n * .85)                         # the chord arrives at once and rings away, wide and full
    for k, g in ((50, .8), (57, .7), (62, .75), (66, .6), (69, .5), (74, .34), (76, .16)):
        x = x + pad(k, g) * hold * 1.15 + struck(note(k), SUN, g * .3, 3.2, GLASS)
    for k, d, g in ((81, .16, .34), (78, .30, .27), (88, .46, .22)):          # three glass notes catch the light
        x = x + struck(note(k), SUN + d, g, 2.4, GLASS)
    return finish(x * .8 + room(x, 2.4, 6000) * .36)


def bowl():
    x = struck(note(57), .05, .9, 5.5, BOWL) + struck(note(69), SUN, .6, 4.5, BOWL) + struck(note(76), SUN + .12, .2, 3.5, GLASS)
    return finish(x * .8 + room(x, 2.8, 4000) * .4)


def tanpura():
    x = np.zeros((2, t.size))
    for n, at, g in ((57, .02, .6), (62, .5, .6), (62, .95, .6), (50, 1.4, .75), (57, SUN, .42), (62, SUN + .16, .4)):
        s = np.maximum(0, t - at)                                          # the buzzing bridge: high overtones bloom, then sink
        v = sum(np.sin(2 * np.pi * note(n) * h * s) / h ** .75 * np.exp(-s * (.55 + .07 * h)) * np.exp(-((h - 3 - 9 * np.exp(-s * 1.6)) / 6) ** 2) for h in range(1, 26))
        x += np.array([v, np.roll(v, 170)]) * np.minimum(1, s / .004) * g * .35
    x += pad(62, .3) * ease(SUN - .3, SUN + .5) + pad(66, .22) * ease(SUN, SUN + .6)
    return finish(low(x, 6500) * .8 + room(x, 2.2, 4500) * .35)


if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for f in (dawn, bowl, tanpura):
        with wave.open(str(out / (f.__name__ + ".wav")), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(R)
            w.writeframes((f().T * 32767).astype("<i2").tobytes())
