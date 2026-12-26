#!/usr/bin/env python3
"""FIRST LIGHT, the film's score: an original piece for orchestra, choir, piano and drums, with every sound effect made here from noise and sine waves.

It is written to the picture (tools/film/film.js uses the same beats): 64 beats a minute, a resting heart. D minor in the dark, D major at the sunrise.
Under the shield, the risks and the climb there are Indian drums, a tanpura, a deep 808 and a rock guitar, all played or made here.
One theme, five notes, carries it: alone on a piano, on the horns when the light comes home, warm when he turns real, in a new colour for each thing the
light becomes, and by everyone at dawn. When the signal goes, the music goes with it, and one note stays.

    python3 tools/film/score.py SOUNDFONT.sf2 OUTDIR      writes first-light-51.wav (5.1 surround) and first-light.wav (stereo), 48 kHz, 24 bit
The recorded instruments are MuseScore_General (S. Christian Collins, from FluidR3 by Frank Wen and others; MIT), Debian package
musescore-general-soundfont-lossless. Needs fluidsynth, mido, numpy, scipy."""
import pathlib
import subprocess
import sys
import tempfile
import wave
from concurrent.futures import ThreadPoolExecutor

import mido
import numpy as np
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

R, BEAT = 48000, 60 / 64
LONG = 178 * BEAT
LANDS = (45.3, 51, 59, 65, 72, 77, 83, 88, 92, 121, 125, 128, 131, 134)                                             # when the light becomes each thing (POWERS in film.js)
t = np.arange(int(R * LONG)) / R
rng = np.random.default_rng(12)
b = lambda n: n * BEAT  # noqa: E731
PIANO, GLOCK, BELLS, VIOLIN, CELLO, BASSES, TREM, PIZZ, HARP, TIMP, STRINGS, SLOW, CHOIR, OOHS, TROMB, TUBA, HORN, BRASS, ORGAN, TAIKO, GUITAR, SITAR, FLUTE = 0, 9, 14, 40, 42, 43, 44, 45, 46, 47, 48, 49, 52, 53, 57, 58, 60, 61, 19, 116, 30, 104, 73
CUTS = (53, 53.5, 54, 54.25, 54.5, 55, 55.25, 55.5)                                     # the risks are cut away on these (film.js)


def play(font, program, notes, swell=None, bank=0):
    """notes: (key, beat, length in beats, loudness). swell: (beat, 0-127) for how the bow or breath grows."""
    ev = [(0., mido.Message("program_change", program=program)), (0., mido.Message("control_change", control=7, value=112))]
    if swell:
        at = np.arange(swell[0][0], swell[-1][0] + .01, .05)
        ev += [(b(a), mido.Message("control_change", control=11, value=int(np.clip(v, 0, 127)))) for a, v in zip(at, np.interp(at, *zip(*swell)))]
    for key, at, length, loud in notes:
        lag = rng.normal(0, .006)                                                   # players, not a machine
        ev += [(max(0, b(at) + lag), mido.Message("note_on", note=int(key), velocity=int(np.clip(loud + rng.normal(0, 3), 1, 127)))), (b(at + length) + lag, mido.Message("note_off", note=int(key), velocity=30))]
    ev.sort(key=lambda e: e[0])
    mid, track, now = mido.MidiFile(ticks_per_beat=1000), mido.MidiTrack(), 0
    track.append(mido.MetaMessage("set_tempo", tempo=1000000))
    for at, m in ev:
        tick = round(at * 1000)
        track.append(m.copy(time=max(0, tick - now)))
        now = max(now, tick)
    track.append(mido.MetaMessage("end_of_track", time=max(0, int(LONG * 1000) - now)))
    mid.tracks.append(track)
    with tempfile.TemporaryDirectory() as d:
        mid.save(d + "/a.mid")
        subprocess.run(["fluidsynth", "-niq", "-R", "0", "-C", "0", "-g", "0.5", "-r", str(R), "-F", d + "/a.wav", font, d + "/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        with wave.open(d + "/a.wav") as w:
            x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2).T / 32768
    out = np.zeros((2, t.size), np.float32)
    n = min(t.size, x.shape[1])
    out[:, :n] = x[:, :n]
    return out


def f(kind, freq, x, order=2):
    return sosfilt(butter(order, freq, btype=kind, fs=R, output="sos"), x)


def env(*points):
    """An envelope in beats, without corners."""
    return uniform_filter1d(np.interp(t, [b(p) for p, _ in points], [v for _, v in points]), int(R * .012), mode="nearest")


def hall(x, secs, width=1.):
    """A great hall: early walls, then a long warm tail that darkens as it dies."""
    n, out = np.arange(int(R * secs * 1.1)) / R, []
    send = f("high", 130, x, 1)
    for side in range(2):
        noise = rng.normal(size=n.size)
        tail = sum(f("band", (lo, hi), noise, 1) * np.exp(-n * 6.9 / (secs * life)) for lo, hi, life in ((130, 500, 1.), (500, 1600, .86), (1600, 5000, .58), (5000, 11000, .3)))
        tail *= np.clip((n - .018) / .05, 0, 1)
        for d, g in ((.013, .5), (.023, .4), (.037, .32), (.051, .25)):
            tail[int(R * (d + side * .0031))] += g * 9
        out.append(fftconvolve(send[side], tail / np.sqrt((tail ** 2).sum()))[:t.size])
    return np.array(out)


def level(x, db):
    """A fader: first the same strength for all (the loudest third of a second), then where the conductor wants it."""
    p = uniform_filter1d((x ** 2).mean(0), R // 3, mode="constant").max() ** .5
    return x * (10 ** (db / 20) / (p + 1e-9)) * .1


# ------------------------------------------------------------------------------------------------------ sounds made from nothing
def heart(at, size):
    s, on = np.clip(t - b(at), 0, None), t >= b(at)
    y = 0
    for lag, k in ((0, 1.), (.30, .62)):
        q = np.clip(s - lag, 0, None)
        y = y + k * (q > 0) * np.sin(2 * np.pi * (43 * q + 2.1 * (1 - np.exp(-q * 26)))) * np.exp(-q * 8.5) * (1 - np.exp(-q * 300)) + k * .22 * f("band", (90, 380), rng.normal(size=t.size) * np.exp(-q * 32) * (q > 0))
    return np.tile(y * on * size, (2, 1))


def boom(at, size, deep=34., long=2.6):
    """The hit you feel: a drum the size of a room."""
    q, on = np.clip(t - b(at), 0, None), t >= b(at)
    y = np.sin(2 * np.pi * (deep * q + 3.4 * (1 - np.exp(-q * 13)))) * np.exp(-q * 3.2 / long * 1.4) + .5 * np.sin(2 * np.pi * (deep * 2.02 * q + 2.4 * (1 - np.exp(-q * 17)))) * np.exp(-q * 5)
    crack = np.array([f("band", (60, 2400), rng.normal(size=t.size) * np.exp(-q * 16) * on, 1) + .28 * f("high", 2500, rng.normal(size=t.size) * np.exp(-q * 34) * on, 1) for _ in range(2)])
    return (np.tanh(y * 1.7) * on * (1 - np.exp(-q * 900)) + crack * .55) * size


def braam(at, length, key, size):
    """The low call of the machine: many detuned saws, a filter that opens like a mouth, and a little pain."""
    q, on = np.clip(t - b(at), 0, None), (t >= b(at)) & (t < b(at) + length + 2)
    out = np.zeros((2, t.size))
    a = (1 - np.exp(-q * 9)) * np.exp(-np.clip(q - length * .55, 0, None) * 1.9) * on
    for v in range(7):
        for octave, g in ((0, 1.), (12, .55), (-12, .8), (7, .3)):
            hz = 440 * 2 ** ((key + octave - 69) / 12 + (v - 3) * .0016 + .0009 * np.sin(v + 1.))
            ph = (hz * q + rng.random()) % 1
            s = (2 * ph - 1) * g
            out += np.array([s * (.5 + (v - 3) * .12), s * (.5 - (v - 3) * .12)])
    lo, mid, hi = f("low", 180, out), f("low", 620, out), f("low", 1900, out)
    k = np.exp(-((q - .5) / .55) ** 2)
    return np.tanh((lo + mid * .8 * (1 - np.exp(-q * 5)) * np.exp(-q * .7) + hi * .55 * k) * a * .55) * size


def sweep(start, end, size, lo, hi, curve=2.2, tail=.03, place=None):
    """Air that rises (or falls) towards a moment."""
    s = np.clip((t - b(start)) / (b(end) - b(start)), 0, 1)
    a = s ** curve * np.clip((b(end) + tail - t) / tail, 0, 1) * (t >= b(start))
    out, bands = np.zeros((2, t.size)), np.geomspace(min(lo, hi), max(lo, hi), 12)
    want = np.log(lo) + (np.log(hi) - np.log(lo)) * s
    for fc in bands:
        w = np.exp(-((np.log(fc) - want) / .38) ** 2)
        out += np.array([f("band", (fc * .8, min(fc * 1.25, 23000)), rng.normal(size=t.size), 1) for _ in range(2)]) * w
    y = out * a * size
    if place is not None:
        p = np.interp(s, (0, 1), place)
        y = y * np.array([np.sqrt(np.clip(.5 - p / 2, 0, 1)), np.sqrt(np.clip(.5 + p / 2, 0, 1))]) * 1.4
    return y


def drum(at, size, stroke):
    """Indian hand drums. dha: both hands; na: the ringing rim (a tabla is tuned: its overtones are whole numbers); ge: the bass that bends upwards; ta: the stick of a dhol; te: a dry tap."""
    n = int(R * .9)
    q, y = np.arange(n) / R, np.zeros(n)
    if stroke in ("dha", "ge"):
        y += np.tanh(1.6 * np.sin(2 * np.pi * (74 * q + 1.5 * (1 - np.exp(-q * 40)) + 26 * q ** 2 / (1 + 4 * q)))) * np.exp(-q * 6.5) * .9 + .35 * f("band", (120, 900), rng.normal(size=n), 1) * np.exp(-q * 60)
    if stroke in ("dha", "na"):
        y += sum(np.sin(2 * np.pi * 293.7 * h * q + h) * np.exp(-q * (7 + 2.4 * h)) * g for h, g in ((1, .28), (2, .42), (3, .34), (4, .16), (5, .10))) + .5 * f("high", 2200, rng.normal(size=n), 1) * np.exp(-q * 180)
    if stroke == "ta":
        y += .7 * np.sin(2 * np.pi * (236 * q + .9 * (1 - np.exp(-q * 70)))) * np.exp(-q * 17) + .9 * f("band", (900, 7500), rng.normal(size=n), 1) * np.exp(-q * 48)
    if stroke == "te":
        y += .5 * f("band", (500, 3800), rng.normal(size=n), 1) * np.exp(-q * 95) + .2 * np.sin(2 * np.pi * 330 * q) * np.exp(-q * 50)
    out, i, p = np.zeros((2, t.size), np.float32), int(R * max(0, b(at) + rng.normal(0, .003))), {"dha": .5, "ge": .42, "na": .62, "ta": .7, "te": .3}[stroke]
    y = y * (1 - np.exp(-q * 1500)) * np.minimum(1, (n - np.arange(n)) / 400) * size * rng.uniform(.9, 1.06)
    out[:, i:i + n] = (y * np.array([[np.sqrt(1 - p)], [np.sqrt(p)]]))[:, :max(0, t.size - i)]
    return out


def groove(start, end, bar, loud=1., grow=0.):
    """One bar of four beats in sixteenths, spoken the way drummers speak it."""
    out = np.zeros((2, t.size), np.float32)
    for n, a in enumerate(np.arange(start, end - 1e-6, .25)):
        w = bar[n % len(bar)]
        if w != ".":
            out += drum(a, (loud + grow * (a - start) / (end - start)) * (1.15 if n % 4 == 0 else .8), w)
    return out


def tihai(end, step, words, loud):
    """The oldest way in India to end a story in rhythm: one phrase, three times, and its last stroke is the landing."""
    out, n = np.zeros((2, t.size), np.float32), len(words) * 3
    for i in range(n):
        if words[i % len(words)] != ".":
            out += drum(end - (n - i) * step, loud * (.7 + .5 * i / n), words[i % len(words)])
    return out


def deep(notes, size=1.):
    """The 808: one long low note that slides, and grit so a phone can hear it."""
    out = np.zeros(t.size)
    for at, length, key in notes:
        q, on = np.clip(t - b(at), 0, None), (t >= b(at)) & (t < b(at + length) + .06)
        hz = 440 * 2 ** ((key - 69) / 12)
        y = np.sin(2 * np.pi * (hz * q + 2.2 * (1 - np.exp(-q * 30)))) * np.exp(-q * .9) * (1 - np.exp(-q * 700)) * np.clip((b(at + length) + .05 - t) / .05, 0, 1) * on
        out += np.tanh(y * 3.2) * .6 + .22 * f("band", (110, 900), np.tanh(y * 9), 1)
    return np.tile(out * size, (2, 1))


def clap(ats):
    out = np.zeros((2, t.size))
    for at in ats:
        q, on = np.clip(t - b(at), 0, None), t >= b(at)
        e = sum(np.exp(-np.clip(q - d, 0, None) * k) * (q >= d) for d, k in ((0, 160), (.011, 160), (.023, 26))) * on
        out += np.array([f("band", (850, 5200), rng.normal(size=t.size), 1) * e for _ in range(2)])
    return out


def tanpura(start, end, size=1.):
    """Four strings that never stop, and the buzz of the bridge that makes the overtones climb: the sound an Indian evening begins with."""
    out, n = np.zeros((2, t.size)), int(R * 5)
    q = np.arange(n) / R
    for i, a in enumerate(np.arange(start, end, .75)):
        hz = 440 * 2 ** (((45, 50, 50, 38)[i % 4] - 69) / 12) * (1 + rng.normal(0, .0006))
        y = sum(np.sin(2 * np.pi * hz * h * q + h * h) * np.exp(-q * (.55 + .035 * h)) * (np.exp(-((h - 3 - 9 * np.exp(-q * .9)) / 3.4) ** 2) + .25 / h) for h in range(1, 26))
        at, p = int(R * b(a)), (.35, .6, .45, .55)[i % 4]
        m = max(0, min(n, t.size - at))
        out[:, at:at + m] += (y * (1 - np.exp(-q * 90)) * np.minimum(1, (n - np.arange(n)) / R))[:m] * np.array([[np.sqrt(1 - p)], [np.sqrt(p)]])
    return out * size


def shimmer(points, size, keys, rate=60, fall=False):
    """The light itself: thousands of tiny bells, each a grain, as many as there are points moving on the screen."""
    e, out = env(*points), np.zeros((2, t.size))
    for _ in range(int(rate * LONG)):
        at = rng.integers(0, t.size - R)
        if rng.random() > e[at]:
            continue
        hz = 440 * 2 ** ((rng.choice(keys) + 12 * rng.integers(0, 3) - 69) / 12) * (1 + rng.normal(0, .0012))
        if hz > 9500:
            hz /= 2
        n = int(R * rng.uniform(.12, .7))
        q = np.arange(n) / R
        g = np.sin(2 * np.pi * hz * q * (1 - .02 * q if fall else 1)) * np.exp(-q * rng.uniform(6, 22)) * (1 - np.exp(-q * 500)) * rng.uniform(.2, 1) ** 2 * e[at]
        p = rng.random()
        out[:, at:at + n] += g * np.array([[np.sqrt(p)], [np.sqrt(1 - p)]])
    return out * size


def clang(at, size, place):
    """Something thrown at the shield, and the shield answering."""
    q, on = np.clip(t - b(at), 0, None), t >= b(at)
    base = 146.8 * 2 ** (rng.choice([0, 3, 5, 7]) / 12)
    y = sum(np.sin(2 * np.pi * base * m * q + m) * np.exp(-q * (2.4 + m * .75)) / m ** .8 for m in (1, 2.76, 5.4, 8.93, 13.3)) * on * .5
    y += f("band", (300, 7000), rng.normal(size=t.size) * np.exp(-q * 11) * on, 1) * .9
    y = y + boom(at, .5, 44, 1.)[0]
    zip_ = sweep(at - .62, at, .8, 500, 4200, 3.2, .01)[0]
    return np.array([(y + zip_) * np.sqrt(.5 - place / 2), (y + zip_) * np.sqrt(.5 + place / 2)]) * size


# ------------------------------------------------------------------------------------------------------ the music
THEME = ((0, 2, 0), (2, 1, -5), (3, 1, -3), (4, 2.5, -5), (6.5, .5, -8), (7, 1, -10))         # from the top note, in semitones: it leans up and opens


def theme(start, top, loud, k=1., n=6):
    return [(top + s, start + a * k, d * k * 1.05, loud) for a, d, s in THEME[:n]]


def chord(keys, at, length, loud):
    return [(k, at, length, loud) for k in keys]


def ostinato(start, end, bars, loud, step=.25, grow=0):
    """Strings that will not rest. bars: (from beat, four notes)."""
    out, n = [], 0
    for at in np.arange(start, end - 1e-6, step):
        ks = [k for a, k in bars if a <= at + 1e-6][-1]
        out.append((ks[n % len(ks)], at, step * .85, loud + grow * (at - start) / (end - start) + (14 if n % 4 == 0 else 0)))
        n += 1
    return out


def parts():
    dm, bb = (38, 45, 50, 53, 57), (34, 46, 50, 53, 58)
    P = {}
    # 1. the dark: a heart, one note, a few keys of a piano
    P["dark"] = SLOW, chord((38, 50), 0, 17, 60) + chord((57, 62), 3, 5.5, 55) + chord((65,), 5, 3.5, 50), ((0, 0), (3, 52), (7, 84), (12, 90), (15.7, 118), (15.95, 0)), -17, .5
    P["keys"] = PIANO, [(74, 3.5, 3, 58), (69, 5, 2, 50), (77, 6, 2, 54), (74, 8.5, 2, 46), (69, 10, 2, 42)] + [(62, 16.5, 3, 52), (65, 17.5, 2.4, 54), (69, 18.5, 1.4, 58)] + [(38, 16.5, 3.4, 40)], None, -17, .6
    P["breath"] = OOHS, chord((62, 65, 69), 4, 4, 60) + chord((62, 65, 70), 8, 4, 64) + chord((61, 64, 69), 12, 3.8, 72), ((3.8, 0), (6, 70), (8, 60), (12, 88), (15.6, 124), (15.95, 0)), -20, .7
    # 2. it is taken: low strings, a clock, brass from far below
    bars = ((8, (50, 57, 62, 57)), (10, (50, 58, 62, 58)), (12, (50, 55, 58, 55)), (14, (49, 57, 61, 57)))
    P["taken"] = STRINGS, ostinato(8, 15.8, bars, 58, .25, 44), ((8, 50), (15.8, 127)), -15, .35
    P["taken low"] = CELLO, chord((38,), 7.4, 2.6, 80) + chord((34,), 10, 2, 84) + chord((31,), 12, 2, 92) + chord((33,), 14, 1.8, 104), ((7.4, 30), (11, 90), (15.8, 127)), -14, .35
    P["fear"] = TREM, chord((74, 77), 10, 2, 60) + chord((74, 79), 12, 2, 74) + chord((73, 76, 81), 14, 1.85, 92), ((10, 10), (14, 80), (15.85, 127), (15.95, 0)), -18, .5
    # 3. it comes home: everyone at once
    march = ((20, (50, 57, 62, 57, 65, 62, 57, 62)), (22, (46, 53, 58, 53, 62, 58, 53, 58)), (24, (53, 60, 65, 60, 69, 65, 60, 65)), (26, (48, 55, 60, 55, 64, 60, 55, 60)), (28, (50, 57, 62, 57, 65, 62, 57, 62)), (30, (46, 53, 58, 53, 62, 58, 53, 58)), (31, (48, 55, 60, 55, 64, 60, 55, 60)))
    P["home strings"] = STRINGS, ostinato(20, 32, march, 96, .25, 14), None, -13, .35
    P["home high"] = STRINGS, [(k + 12, *r) for k, *r in ostinato(24, 32, march, 80, .25, 20)], None, -18, .4
    prog = ((20, 2, dm), (22, 2, bb), (24, 2, (41, 48, 53, 57, 60)), (26, 2, (36, 48, 52, 55, 60)), (28, 2, dm), (30, 1, bb), (31, .9, (36, 48, 52, 55, 60)))
    P["home brass"] = BRASS, [n for a, d, c in prog for n in chord(c[1:], a, d * .97, 100)], ((20, 127), (21.5, 84), (22, 118), (23.6, 80), (24, 127), (31.8, 112), (32, 0)), -13.5, .5
    P["home horns"] = HORN, theme(20, 74, 116, .5) + theme(24, 77, 122, 1.) + [(74, 32, .1, 1)], None, -11.5, .55
    P["home low"] = TUBA, [(c[0], a, d * .95, 112) for a, d, c in prog], None, -14, .3
    P["home bones"] = TROMB, [(c[0] + 12, a, d * .95, 112) for a, d, c in prog], None, -15, .4
    P["home choir"] = CHOIR, [n for a, d, c in prog for n in chord([k + 12 for k in c[2:]], a, d, 110)], ((20, 100), (22, 112), (24, 127), (31.8, 118), (32.4, 0)), -13, .75
    hitk = [(k, a, .3, v) for a, v in [(20, 127), (22, 122), (24, 127), (28, 120), (28.5, 104), (29, 122), (29.75, 104), (30, 126), (30.5, 108), (31, 124), (31.5, 118)] for k in (36, 43)]
    P["taiko"] = TAIKO, hitk + [(41, a, .2, 74 + 26 * (a % 1 == 0)) for a in np.arange(24, 31.9, .25) if a % .75 != .5], None, -11, .4
    P["timpani"] = TIMP, [(38, 20, 1.5, 124), (34 + 12, 22, 1.5, 116), (41, 24, 1.5, 122), (36, 26, 1.5, 112)] + [(45, 57 + i / 8, .12, 46 + i * 9) for i in range(8)] + [(38, 58, 2, 126), (43, 60, 2, 118), (45, 62, 1.4, 112), (38, 64, 3, 112)], None, -13, .5
    # 4. what it is for: warm, near, alone, then not alone
    P["warm piano"] = PIANO, theme(32.5, 78, 62, .5) + theme(36, 78, 66, .5) + theme(40, 81, 72, .5) + [(k, a, 1.9, 48 + 3 * i) for i, (a, ks) in enumerate(((32.5, (50, 57, 66)), (34, (47, 54, 62)), (36, (43, 55, 59)), (38, (45, 57, 61)), (40, (50, 57, 66)), (42, (43, 59, 62)))) for k in ks], None, -13, .5
    P["warm bow"] = SLOW, chord((50, 57, 62), 35, 1.2, 60) + chord((43, 55, 59, 62), 36, 2, 64) + chord((45, 57, 61, 64), 38, 2, 70) + chord((50, 57, 62, 66), 40, 2, 76) + chord((43, 55, 62, 67), 42, 2.2, 80), ((34.8, 0), (37, 66), (40, 96), (42, 112), (43.6, 90), (44.5, 40)), -14, .6
    P["warm cello"] = CELLO, [(62, 36, 2, 74), (64, 38, 2, 78), (66, 40, 1, 82), (69, 41, 1, 84), (67, 42, 2, 84)], ((36, 50), (38, 96), (42, 120), (44, 40)), -14.5, .5
    P["people"] = CHOIR, chord((62, 66, 69), 40, 2, 76) + chord((62, 67, 71), 42, 2.2, 82), ((39.8, 10), (41, 88), (42.5, 112), (44.4, 0)), -17, .8
    P["rings"] = GLOCK, [(86, 36, 2, 70), (90, 38, 2, 70), (93, 40, 2, 74), (98, 40.25, 2, 54)], None, -21, .8
    # 5. the app: light on its feet
    run_ = ((44, (62, 69, 74, 78, 74, 69)), (46, (59, 66, 71, 74, 71, 66)), (48, (55, 62, 67, 71, 67, 62)), (50, (57, 64, 69, 73, 69, 64)), (52, (57, 62, 69, 74, 69, 62)), (53, (57, 64, 69, 73, 69, 64)))
    P["harp"] = HARP, ostinato(44, 54, run_, 68, .25, 26), None, -14, .5
    P["pluck"] = PIZZ, [(k - 12, *r) for k, *r in ostinato(44, 54, run_, 70, .5, 24)], None, -16, .4
    P["app keys"] = PIANO, theme(46, 81, 66, .5) + theme(50, 83, 80, .5, 4) + [(k, a, 1.9, 56) for a, ks in ((44, (38, 50)), (46, (35, 47)), (48, (31, 43)), (50, (33, 45)), (52, (33, 45))) for k in ks], None, -15, .5
    P["app bow"] = SLOW, chord((62, 66, 69), 44, 2, 54) + chord((59, 62, 66), 46, 2, 60) + chord((55, 59, 62, 67), 48, 2, 68) + chord((57, 61, 64, 69), 50, 2, 78) + chord((57, 62, 64, 69), 52, 2, 88), ((44, 30), (50, 80), (53.9, 112), (54.2, 60)), -15, .6
    # 6. first light: held breath, then everything
    P["wait"] = TREM, chord((69, 76, 81), 54, 4, 70), ((54, 12), (56, 40), (57.9, 124), (58, 0)), -17, .7
    P["wait low"] = SLOW, chord((33, 45, 57, 64), 54, 4, 70), ((54, 30), (56, 50), (57.95, 124), (58.1, 0)), -16, .6
    D, G, A = (38, 50, 57, 62, 66, 69), (43, 50, 55, 62, 67, 71), (45, 52, 57, 61, 64, 69)
    sun = ((58, 2, D), (60, 2, G), (62, 1.5, A), (63.5, 6.5, D))
    full = ((57.95, 90), (58.05, 127), (59.5, 108), (60, 122), (62, 112), (63.5, 122), (66, 86), (69.5, 0))
    P["sun strings"] = STRINGS, [n for a, d, c in sun for n in chord([k for k in c] + [c[-1] + 12, c[-2] + 12], a, d, 116)], full, -11, .55
    P["sun brass"] = BRASS, [n for a, d, c in sun for n in chord(c[1:], a, d, 112)], full, -13, .55
    P["sun horns"] = HORN, theme(58, 78, 122, .5) + [(74, 62, 1.5, 116), (78, 63.5, 5, 112)], full, -11.5, .6
    P["sun violins"] = VIOLIN, [(k + 12, *r) for k, *r in theme(58, 78, 116, .5)] + [(88, 62, .75, 108), (85, 62.75, .75, 104), (86, 63.5, 6, 106)], full, -15, .6
    P["sun choir"] = CHOIR, [n for a, d, c in sun for n in chord([k + 12 for k in c[1:5]], a, d, 120)], full, -10.5, .8
    P["sun organ"] = ORGAN, [n for a, d, c in sun for n in chord((c[0], c[0] + 12, c[2]), a, d, 96)], full, -15, .6
    P["sun bells"] = BELLS, [(74, 58, 4, 104), (79, 60, 4, 96), (81, 62, 3, 90), (74, 63.5, 6, 88)], None, -19, .8
    P["sun harp"] = HARP, [(k, 57.5 + i * .055, 2, 70 + 4 * i) for i, k in enumerate((50, 54, 57, 62, 66, 69, 74, 78, 81, 86))] + ostinato(58, 63.5, ((58, (62, 69, 74, 78)), (60, (62, 67, 71, 79)), (62, (61, 69, 76, 81))), 74, .25), None, -18, .6
    P["sun low"] = BASSES, [(c[0] - 12 * j, a, d, 118) for a, d, c in sun for j in (0, 1)], full, -9.5, .25
    P["last keys"] = PIANO, [(78, 65.5, 2, 58), (73 + 1, 66.5, 2, 52), (69, 67.5, 3, 48), (50, 65.5, 5, 46), (38, 67.5, 4, 42)], None, -17, .7
    app, sun_ = ("harp", "pluck", "app keys", "app bow"), ("wait", "wait low", "last keys")
    for k, (prog_, notes, swell, *more) in list(P.items()):                                # the closing scenes were written on a shorter clock
        off = 94 if k in app else 106 if k in sun_ or k.startswith("sun") else 0
        go = (lambda a: a + 106 if a > 50 else a) if k == "timpani" else (lambda a, off=off: a + off)
        P[k] = (prog_, [(n, go(a), d, v) for n, a, d, v in notes], [(a + off, v) for a, v in swell] if swell else None, *more)
    P.update(becoming())
    return P


def shift(part, by):
    prog, notes, swell, *more = part
    return (prog, [(n, a + by, d, v) for n, a, d, v in notes], [(a + by, v) for a, v in swell] if swell else None, *more)


def risks():
    """A thousand risks: rock guitar on a dark Indian scale (D, E flat, F sharp), stopped dead for the one that matters."""
    P, low = {}, []
    for a, k in ((51, 38), (51.5, 38), (51.75, 39), (52, 38), (52.5, 41), (52.75, 39), *((c, (38, 39, 38, 41, 39, 38, 42, 43)[i]) for i, c in enumerate(CUTS))):
        low += [(k, a, .2, 116), (k + 7, a, .2, 110), (k + 12, a, .2, 104)]
    P["risk guitar"] = GUITAR, low, None, -15, .3
    P["risk strings"] = STRINGS, ostinato(51, 55.9, ((51, (62, 63, 66, 63)), (53, (62, 66, 69, 70)), (55, (69, 70, 74, 75))), 78, .125, 30), ((51, 70), (55.9, 127), (55.98, 0)), -17.5, .4
    P["risk brass"] = BRASS, chord((38, 45, 50), 51, 1.9, 104) + chord((39, 46, 51), 53, .9, 106) + chord((38, 45, 50, 54), 54, .9, 110) + chord((39, 46, 51, 55), 55, .9, 118), ((51, 110), (52.8, 70), (55.9, 127), (55.98, 0)), -16, .45
    P["the one"] = SITAR, [(62, 56, 2.6, 92), (69, 56.75, 2, 70), (74, 57.25, 1.6, 76)], None, -17, .8
    P["the one glass"] = GLOCK, [(86, 56, 2.4, 80)], None, -21, .9
    P["shield guitar"] = GUITAR, [(k + n, a, d, 108) for a, d, k in ((24, 1.4, 41), (25.5, .4, 41), (26, 1.4, 36), (27.5, .4, 36), (28, .45, 38), (28.5, .45, 38), (29, .7, 38), (29.75, .2, 41), (30, .45, 34 + 12), (30.5, .45, 34 + 12), (31, .45, 36), (31.5, .4, 36)) for n in (0, 7, 12)], None, -18.5, .35
    P["climb guitar"] = GUITAR, [(k + n, a, .4, 108) for a, k in ((83, 43), (83.5, 43), (84.25, 43), (84.75, 46), (85.5, 45), (86, 45), (86.5, 45), (87, 45), (87.25, 45), (87.5, 45), (87.75, 46)) for n in (0, 7, 12)], None, -17, .35
    return P


TR_HITS, TR_LATE, BREAK, HEAL = (106, 106.5, 107, 107.5, 108, 108.5, 109, 109.25), (115.5, 116, 116.5, 117, 117.25, 117.5, 118, 118.5), 109.5, 114      # as in film.js


def trust():
    """It is attacked, it breaks, and the music breaks with it. One heart. The theme, alone, in the dark. Then everyone comes back, and there are more of them."""
    P = {}
    P["vow"] = SLOW, chord((50, 57, 62, 66), 102, 2, 66) + chord((47, 54, 62, 66), 104, 1.9, 70), ((102, 30), (103, 90), (105, 84), (106, 0)), -15.5, .7
    P["vow keys"] = PIANO, theme(102.5, 78, 64, .5, 4), None, -16, .7
    fight = ((106, (50, 51, 57, 51)), (107, (50, 53, 58, 53)), (108, (51, 55, 60, 63)), (109, (49, 57, 61, 64)))
    P["siege strings"] = STRINGS, ostinato(106, 109.5, fight, 92, .125, 30), ((106, 80), (109.4, 127), (109.52, 0)), -15, .4
    P["siege guitar"] = GUITAR, [(k + n, a, .22, 112) for a, k in zip(np.arange(106, 109.5, .25), (38, 38, 39, 38, 38, 41, 39, 38, 43, 41, 39, 38, 45, 46)) for n in (0, 7, 12)], None, -16, .3
    P["siege brass"] = BRASS, chord((38, 45, 50), 106, .9, 108) + chord((39, 46, 51), 107, .9, 110) + chord((41, 48, 53), 108, .9, 114) + chord((33, 45, 52, 57, 61), 109, .5, 124), ((106, 110), (109.45, 127), (109.52, 0)), -14.5, .5
    P["alone"] = PIANO, theme(110.75, 74, 58, .4, 5), None, -17, .9
    P["they return"] = TREM, chord((57, 64, 69), 112.2, 1.75, 84) + chord((73, 76, 81), 112.8, 1.15, 90), ((112.2, 0), (113, 60), (113.95, 127), (114, 0)), -16, .6
    G = ((114, 1.5, (38, 50, 57, 62, 66)), (115.5, 1.5, (43, 50, 55, 59, 67)), (117, 1, (45, 52, 57, 61, 64)), (118, 1.9, (38, 50, 57, 62, 66, 69)))
    big = ((114, 127), (115, 106), (115.5, 120), (117, 114), (118, 122), (119.4, 40), (119.9, 0))
    P["heal strings"] = STRINGS, [n for a, d, c in G for n in chord([*c, c[-1] + 12], a, d, 114)], big, -12, .55
    P["heal run"] = STRINGS, ostinato(114, 118, [(a, (c[-1] + 12, c[-2] + 12, c[-3] + 12, c[-2] + 12)) for a, _, c in G], 88, .25, 16), big, -16, .45
    P["heal horns"] = HORN, theme(114, 78, 122, .5) + [(74, 118, 1.6, 114)], big, -11, .6
    P["heal brass"] = BRASS, [n for a, d, c in G for n in chord(c[1:], a, d, 112)], big, -13.5, .5
    P["heal choir"] = CHOIR, [n for a, d, c in G for n in chord([k + 12 for k in c[1:5]], a, d, 118)], big, -11.5, .8
    P["heal low"] = TUBA, [(c[0], a, d, 114) for a, d, c in G], big, -13.5, .3
    P["heal guitar"] = GUITAR, [(c[0] + n + (12 if c[0] < 40 else 0), a, d * .95, 104) for a, d, c in G for n in (0, 7, 12)], big, -19, .4
    P["heal bells"] = BELLS, [(74, 114, 3, 100), (79, 115.5, 2, 88), (78, 118, 2, 92)], None, -20, .8
    return P


def made_of():
    """What is it made of? Five answers, each its own world, on one road that climbs: an organ for the stars, a pulse for the heart, glass for the lock, a march for those who stand guard, and the theme for everyone."""
    P = {}
    road = ((121, (38, 50, 57, 62, 65)), (123, (34, 46, 58, 62, 65)), (125, (31, 43, 55, 58, 62)), (128, (36, 48, 55, 60, 64)), (131, (33, 45, 52, 57, 61)))
    ends = (123, 125, 128, 131, 133.95)
    P["stars organ"] = ORGAN, [n for (a, c), z in zip(road, ends) for n in chord(c, a, z - a, 92)], ((120.8, 0), (121, 70), (124, 104), (128, 92), (133.9, 124), (134.4, 0)), -14.5, .85
    P["stars run"] = ORGAN, ostinato(121, 134, [(a, (c[-1] + 12, c[-2] + 12, c[-3] + 12, c[-2] + 12, c[-1] + 12, c[-3] + 12)) for a, c in road], 70, .25, 24), ((121, 50), (126, 80), (134, 116)), -18.5, .7
    P["heart strings"] = STRINGS, [n for (a, c), z in zip(road[2:], ends[2:]) for n in chord(c[1:], a, z - a, 90)], ((124.8, 0), (125.5, 76), (128, 92), (131, 104), (133.95, 127), (134, 60)), -14.5, .6
    P["lock glass"] = GLOCK, [(k, 128 + i * .25, 1, 66) for i, k in enumerate((84, 88, 91, 96, 91, 88, 84, 91, 96, 88, 91, 84))], None, -21, .8
    P["guard low"] = TROMB, [(k, a, .35, 112) for a, k in ((131, 45), (131.5, 45), (131.75, 45), (132, 45), (132.5, 46), (133, 45), (133.25, 45), (133.5, 49))], None, -14.5, .4
    P["guard strings"] = STRINGS, ostinato(131, 134, ((131, (57, 57, 58, 57)), (133, (57, 61, 64, 69))), 90, .125, 28), None, -16.5, .4
    P["guard guitar"] = GUITAR, [(k + n, a, .22, 108) for a, k in zip(np.arange(131, 134, .25), (45, 45, 45, 46, 45, 45, 49, 46, 45, 45, 46, 49)) for n in (0, 7, 12)], None, -18, .3
    G = ((134, 1.5, (38, 50, 57, 62, 66)), (135.5, 1, (43, 50, 55, 59, 67)), (136.5, 1.4, (38, 50, 57, 62, 66, 69)))
    big = ((134, 127), (135, 108), (135.5, 118), (136.5, 112), (137.4, 50), (137.95, 0))
    P["all strings"] = STRINGS, [n for a, d, c in G for n in chord([*c, c[-1] + 12], a, d, 112)], big, -12.5, .6
    P["all horn"] = HORN, theme(134, 78, 120, .5), big, -11.5, .6
    P["all choirs"] = CHOIR, [n for a, d, c in G for n in chord([k + 12 for k in c[1:5]], a, d, 116)], big, -12, .85
    P["all organ"] = ORGAN, [n for a, d, c in G for n in chord((c[0], c[2], c[0] + 12), a, d, 96)], big, -16, .7
    return P


def becoming():
    """Nine scenes in one breath, each its own colour, each landing on the beat, coming faster and faster; then one life, then everyone."""
    P = {}
    pulse = [(44, (50, 57, 65, 69)), (48, (46, 58, 62, 69)), (51, (50, 57, 62, 65)), (54, (48, 55, 60, 64))]
    P["mind"] = PIANO, ostinato(44.5, 51, [(a, [k + 12 for k in ks]) for a, ks in pulse], 58, .25, 14), None, -17, .7
    P["mind glass"] = GLOCK, [(86 + d, a, 1, 58) for a, d in ((45.3, 0), (46.5, 7), (47.25, 3), (48, 8), (49.5, 5), (50.25, 0))], None, -23, .9
    P["mind air"] = OOHS, chord((62, 65, 69, 76), 44.5, 3.6, 70) + chord((62, 65, 70, 74), 48, 3.2, 74), ((44.2, 0), (46, 90), (50, 110), (51.4, 0)), -18, .8
    first = set(P)
    run_ = [(51, (50, 57, 62, 57, 65, 57, 62, 57)), (54, (48, 55, 60, 55, 64, 55, 60, 55))]
    P["body strings"] = STRINGS, ostinato(51, 57, run_, 92, .25, 16), None, -14, .35
    P["body low"] = BASSES, [(38, a, .4, 108) for a in (51, 51.75, 52.5, 53, 53.75)] + [(36, a, .4, 110) for a in (54, 54.75, 55.5, 56, 56.5)], None, -13, .25
    P["body horns"] = HORN, [(62, 52, 1.5, 104), (69, 53.5, .5, 104), (67, 54, 2.8, 110)], None, -15, .55
    P["body drums"] = TAIKO, [(k, a, .2, v) for a in np.arange(51, 57, .5) for k, v in (((36, 112), (43, 90)) if a % 1 == 0 else ((41, 78),))], None, -14, .4
    P["night"] = SLOW, chord((41, 53, 60, 64, 69), 57, 3.6, 72) + chord((43, 55, 58, 65, 70), 60.5, 3.4, 74), ((56.9, 30), (58.5, 92), (60.5, 80), (62, 104), (64, 40)), -14, .8
    P["night voices"] = OOHS, chord((69, 72, 76), 57.5, 3, 72) + chord((70, 74, 77), 60.5, 3.4, 78), ((57.3, 0), (59, 96), (62.5, 112), (64.2, 0)), -17, .9
    P["night harp"] = HARP, [(k, 57 + i * .5, 2, 62) for i, k in enumerate((53, 60, 64, 69, 72, 76, 72, 55, 62, 65, 70, 74, 77, 74))], None, -16, .7
    P["night keys"] = PIANO, theme(58, 84, 60, .5), None, -17, .8
    grow = (65, 69, 72, 76, 77, 81, 84, 88, 89, 93)
    P["tree harp"] = HARP, [(k - 12, 63.7 + i * .16, 2, 66 + 4 * i) for i, k in enumerate(grow)] + ostinato(65.5, 69, ((65.5, (65, 72, 77, 81)), (67, (64, 72, 76, 79))), 78, .25, 10), None, -15.5, .6
    P["tree bow"] = STRINGS, chord((53, 60, 65, 69), 64, 3, 78) + chord((48, 60, 64, 67, 72), 67, 2, 90), ((63.8, 20), (66.5, 104), (69, 122), (69.3, 0)), -14, .6
    P["tree wood"] = PIZZ, ostinato(64, 69, ((64, (53, 60, 65, 60)), (67, (48, 55, 64, 55))), 78, .5, 12), None, -17, .4
    P["home cello"] = CELLO, [(65, 69, 2, 88), (69, 71, 1, 90), (67, 72, 1.5, 90), (65, 73.5, 1.4, 86)], ((68.9, 60), (71, 118), (74.5, 80), (75, 30)), -13, .6
    P["home piano"] = PIANO, theme(69.5, 82, 68, .5) + [(k, a, 2.8, 58) for a, ks in ((69, (46, 53, 62, 65)), (72, (45, 53, 60, 65))) for k in ks], None, -14, .6
    P["home bow"] = SLOW, chord((46, 58, 62, 65), 69, 3, 70) + chord((45, 57, 60, 65), 72, 3, 72), ((68.9, 30), (71, 90), (74.6, 70), (75.1, 20)), -15.5, .7
    P["climb"] = STRINGS, ostinato(75, 80, ((75, (55, 62, 67, 62, 70, 67, 62, 67)), (77.5, (57, 64, 69, 64, 73, 69, 64, 69))), 94, .25, 24), None, -13, .4
    P["climb horns"] = HORN, theme(75, 79, 112, .5, 4) + [(76, 77.5, 1, 114), (81, 78.5, 1.6, 122)], None, -12.5, .6
    P["climb brass"] = BRASS, chord((43, 55, 62, 67, 70), 75, 2.4, 96) + chord((45, 57, 64, 69, 73), 77.5, 2.4, 108), ((75, 90), (77.4, 96), (79.8, 127), (80, 0)), -14.5, .5
    P["climb drums"] = TAIKO, [(36 if a % 1 == 0 else 41, a, .2, 84 + 8 * (a - 75)) for a in np.arange(75, 80, .25 if False else .5)] + [(43, a, .15, 80 + 9 * (a - 79) * 5) for a in np.arange(79, 80, .125)], None, -12, .4
    P["stranger"] = TREM, chord((61, 62, 68), 80, 2.1, 96) + chord((85, 86), 80, 2.1, 70), ((80, 50), (82, 124), (82.12, 0)), -15, .5
    P["stranger low"] = CELLO, [(38, 80, 2.1, 110), (39, 80, 2.1, 104)], None, -14, .4
    P["freed"] = CHOIR, chord((62, 69, 74, 77), 82.1, 1.7, 116), ((82.1, 120), (84, 0)), -14, .9
    for k in set(P) - first:                                                              # written before the risks came: eight beats later now
        P[k] = shift(P[k], 8)
    P.update(risks())
    P.update(trust())
    P.update(made_of())
    P["world"] = STRINGS, ostinato(92, 99.4, ((92, (58, 65, 70, 74)), (94, (60, 67, 72, 76)), (96, (57, 64, 69, 72)), (98, (58, 65, 70, 74))), 74, .25, 22), ((92, 90), (96, 112), (98.2, 122), (99.4, 0)), -15, .5
    P["world bow"] = SLOW, chord((46, 58, 62, 69), 92, 2, 84) + chord((48, 60, 64, 67), 94, 2, 88) + chord((45, 57, 60, 64, 72), 96, 2, 92) + chord((46, 58, 62, 65, 74), 98, 1.6, 96), ((92, 80), (96, 104), (98.2, 116), (99.6, 0)), -14, .7
    P["world flute"] = FLUTE, theme(92.5, 86, 84, .5) + [(84, 96, .75, 84), (86, 96.75, .25, 78), (81, 97, 1.6, 86)], ((92.4, 80), (95, 110), (98.6, 60), (99, 0)), -15, .8
    P["still here"] = PIANO, [(74, 100, 3, 64), (81, 100.9, 3, 54)], None, -19, .9
    crowd = set(P)
    # one life; now imagine everyone
    P["one"] = PIANO, theme(98.5, 78, 60, .5) + [(k, a, 2.8, 52) for a, ks in ((98.5, (50, 57, 66)), (101, (47, 54, 62))) for k in ks], None, -15, .7
    ch = ((100, 3, (47, 54, 59, 62, 66)), (103, 2, (43, 50, 55, 59, 67)), (105, 2, (40, 52, 55, 59, 64, 71)), (107, 2.95, (45, 52, 57, 61, 64, 69, 73)))
    up = ((99.8, 0), (101, 44), (103, 72), (106, 100), (109.6, 127), (109.95, 0))
    P["all bow"] = STRINGS, [n for a, d, c in ch for n in chord(c, a, d * 1.03, 108)], up, -11.5, .6
    P["all run"] = STRINGS, ostinato(103, 109.9, [(a, (c[-1] + 12, c[-2] + 12, c[-3] + 12, c[-2] + 12)) for a, _, c in ch], 82, .25, 34), up, -15.5, .5
    P["all voices"] = CHOIR, [n for a, d, c in ch for n in chord([k + 12 for k in c[1:5]], a, d * 1.03, 114)], up, -11, .85
    P["all horns"] = HORN, [(74, 103, 1, 104), (71, 104, 1, 104), (76, 105, 2, 112), (78, 107, 1, 116), (81, 108, 1.9, 124)], up, -12, .6
    P["all brass"] = BRASS, [n for a, d, c in ch[1:] for n in chord(c[1:], a, d, 104)], up, -14, .5
    P["all drums"] = TAIKO, [(36, a, .3, 70 + 6 * (a - 102)) for a in np.arange(103, 109.9, 1)] + [(41, a, .2, 50 + 8 * (a - 102)) for a in np.arange(105, 109.9, .5)] + [(43, a, .1, 70 + 50 * (a - 108.9)) for a in np.arange(108.9, 109.9, .125)], None, -12, .45
    P["all low"] = TUBA, [(c[0] - 12, a, d, 112) for a, d, c in ch], up, -13.5, .3
    for k in set(P) - crowd:
        P[k] = shift(P[k], 50)
    return P


def made():
    """Effects: (stereo, dB, hall, how much goes to the back of the room)."""
    hits = ((28, .4), (28.5, -.75), (29, .1), (29.75, .8), (30, -.3), (30.5, -.85), (31, .6), (31.5, 0))
    hot = [62, 65, 69, 74, 77]
    return {
        "heart": lambda: (sum(heart(a if a < 60 else a + 106, s) for a, s in [(i, .5 + .06 * i) for i in range(0, 8)] + [(i, .7) for i in range(8, 12)] + [(16, 1.), (17, 1.), (18, 1.), (19, 1.1)] + [(68, .75), (69, .6), (70, .42)]), -9, .12, .05),
        "gather": lambda: (shimmer(((0, .05), (3, .5), (6, .5), (7.5, .1), (72, 0)), 1, hot, 70), -23, .8, .6),
        "taken away": lambda: (shimmer(((7, 0), (8, .4), (14, 1), (15.8, .8), (16, 0), (72, 0)), 1, [61, 64, 68, 70, 73], 120, True), -20, .7, .8),
        "wind": lambda: (sweep(7.5, 15.95, 1, 180, 2600, 1.6, .02, (-.4, .5)), -15, .3, .7),
        "call": lambda: (braam(12, 2.3, 38, 1) + braam(14, 1.5, 37, .9), -9, .45, .35),
        "drop": lambda: (boom(12, 1, 32, 3) + boom(14, .8, 31, 2.4), -10, .3, .2),
        "inhale": lambda: (sweep(18.4, 19.93, 1, 260, 7800, 3., .015), -13, .5, .6),
        "home": lambda: (boom(20, 1.2, 33, 3.4) + boom(22, .9, 36, 2.4) + boom(24, 1.25, 31, 4), -6.5, .35, .25),
        "rush": lambda: (sweep(19.96, 21.3, 1, 7000, 260, .4, .5, (.9, -.7)), -14, .5, .9),
        "returned": lambda: (shimmer(((19.9, 0), (20, 1), (22, .8), (24, .3), (30, .12), (32, 0), (72, 0)), 1, [62, 65, 69, 74, 77, 81], 150), -19, .6, .7),
        "shield": lambda: (sweep(21.9, 24, 1, 220, 5200, 1.8, .06), -17, .6, .5),
        "braams": lambda: (braam(20, 1.7, 38, 1) + braam(22, 1.6, 34, .9) + braam(24, 2.6, 41, 1), -11.5, .4, .3),
        "thrown": lambda: (sum(clang(a, 1, p) for a, p in hits), -10.5, .4, .45),
        "real": lambda: (shimmer(((37.3, 0), (38, .5), (40.4, .6), (41.5, 0), (72, 0)), 1, [66, 69, 74, 78, 81], 90), -23, .8, .6),
        "swing": lambda: (sum(sweep(138 + i * .23, 138.9 + i * .23, .8, 300, 2200, 1.4, .12, (-.8 + i * .4, .6 - i * .3)) for i in range(5)), -24, .4, .4),
        "breath in": lambda: (sweep(161, 163.96, 1, 160, 6800, 2.8, .02), -13, .6, .6),
        "sun": lambda: (boom(164, 1.4, 36.7, 5) + boom(166, .8, 36.7, 3.4) + boom(168, .5, 41, 2.6) + boom(169.5, .8, 36.7, 5), -5.5, .4, .25),
        "light": lambda: (shimmer(((163.9, 0), (164, 1), (167, .7), (172, .3), (176, 0), (178, 0)), 1, [62, 66, 69, 74, 78, 81], 130), -20, .8, .8),
        "sky": lambda: (f("band", (500, 5200), rng.normal(size=(2, t.size)), 1) * env((163.8, 0), (164.1, .8), (167, .3), (174, .1), (177, 0)), -27, .4, .8),
        # each thing the light becomes: it gathers, it lands, and it has a voice of its own
        "gathers": lambda: (sum(sweep(a - 1.05, a - .02, .8 + .03 * i, 380, 6200, 2.2, .05, (-.7 + 1.4 * (i % 2), .7 - 1.4 * (i % 2))) for i, a in enumerate(LANDS)), -14, .5, .7),
        "lands": lambda: (sum(boom(a, k, h, 2.2) for a, k, h in zip(LANDS, (.8, 1.1, 1., .55, .7, .7, 1.05, .9, .8, .9, .9, 1., 1.05, 1.15), (37, 31, 33, 29, 41, 39, 33, 31, 35, 29, 36, 33, 31, 36.7))), -8.5, .35, .25),
        "grains": lambda: (shimmer(((44, 0), (45, .7), (50, .4), (50.6, 1), (51.3, .2), (56, 0), (58.2, .1), (58.7, 1), (59.3, .2), (64.3, .9), (65.3, .2), (71.3, .9), (74, .8), (77, .5), (82.3, .8), (83.4, .1), (90, 0), (90.1, 1), (92, .6), (94, .4), (98.3, .5), (99.6, 0), (178, 0)), 1, [62, 65, 69, 74, 77, 81], 110), -20.5, .7, .75),
        "sparks of thought": lambda: (sum(shimmer(((a - .02, 0), (a, 1), (a + .3, 0), (178, 0)), 1, [81, 86, 88, 93], 60) for a in (46, 46.75, 47.5, 48.5, 49.25, 50)), -25, .4, .5),
        "waves": lambda: (f("band", (178, 2600), rng.normal(size=(2, t.size)), 1) * env((64.4, 0), (65.4, .5), (66.6, 1), (67.8, .4), (69.2, 1), (70.6, .45), (71.6, .8), (72.4, 0)), -19, .3, .6),
        "call from a stranger": lambda: (ring(88.05) + ring(89.25), -15, .35, .3),
        "stranger's braam": lambda: (braam(88, 1.5, 37, 1), -11.5, .35, .35),
        "shatter": lambda: (boom(90.1, 1.2, 34, 3) + glass(90.1), -7.5, .5, .5),
        "signal lost": lambda: (static(98.2, 100), -21, .1, .4),
        "one light": lambda: (heart(100, .8) + heart(101, .7), -11, .15, .05),
        "they light up": lambda: (shimmer(((149.8, 0), (151, .5), (154, .9), (159, 1), (159.9, .9), (160, 0), (178, 0)), 1, [62, 66, 69, 71, 74, 78], 190), -18, .7, .85),
        "all of them": lambda: (sweep(153, 159.95, 1, 140, 7600, 2.4, .02), -13, .6, .7),
        # India, in the ground of it: a tanpura under the shield and under the world, and hands on skin
        "stars turn": lambda: (shimmer(((120.5, 0), (121, .7), (124, .6), (124.6, 1), (125.4, .1), (127.4, .9), (128.2, .3), (130.4, .9), (131.2, .1), (133.4, 1), (134.2, .5), (137, .1), (138, 0), (178, 0)), 1, [62, 65, 69, 74, 77, 81], 120), -20.5, .8, .8),
        "one heart": lambda: (sum(heart(a, 1.) for a in (125, 126, 127)), -9, .15, .1),
        "the bolt": lambda: (lock(129), -11, .35, .3),
        "sweep of the ground": lambda: (sum(ping(a) for a in (131, 132.1, 133.2)), -21, .8, .6),
        "drums, made": lambda: (groove(125, 128, "ge . . te . . ge .".split(), .7, .2) + groove(128, 131, "dha . te na ge . na te".split(), .8, .2) + groove(131, 133, "ta te ta ta ge te ta ta".split(), 1., .3) + tihai(134, .083333, "dha te na ta".split(), 1.15) + groove(134, 136.5, "dha . ta te ge na ta te".split(), .8, .1), -13, .3, .25),
        "808, made": lambda: (deep(((125, 1.4, 31), (126.5, 1.4, 31), (128, 1.4, 24), (129.5, 1.4, 24), (131, .9, 33), (132, .9, 33), (133, .9, 33), (134, 1.4, 26), (135.5, .9, 31), (136.5, 1.2, 26)), 1.), -13, .06, .05),
        "siege": lambda: (sum(clang(a, 1, p) for a, p in zip(TR_HITS, (.8, -.9, .2, .9, -.4, -.95, .6, -.1))), -9.5, .4, .45),
        "cracks": lambda: (sum(glass(a) * (.12 + .1 * i) for i, a in enumerate(TR_HITS)), -21, .4, .4),
        "the break": lambda: (boom(BREAK, 1.5, 30, 4.5) + glass(BREAK) * 1.3 + glass(BREAK + .12) * .7, -2.5, .55, .5),
        "still beating": lambda: (sum(heart(a, .8) for a in (110.4, 111.4, 112.4, 113.2)), -9.5, .12, .05),
        "pieces": lambda: (shimmer(((109.6, 0), (110, .5), (112, .25), (113.9, 1), (114, 0), (178, 0)), 1, [74, 78, 81, 86], 90), -23, .8, .8),
        "called home": lambda: (sweep(111.9, 113.97, 1, 300, 8200, 2.8, .012, (.8, -.6)), -11, .5, .6),
        "healed": lambda: (boom(HEAL, 1.5, 33, 4.5) + boom(HEAL + .35, .5, 41, 2) + boom(HEAL + .85, .6, 38, 2.2) + braam(HEAL, 1.4, 38, .5), -6, .4, .3),
        "they hold": lambda: (sum(clang(a, .8, p) for a, p in zip(TR_LATE, (-.6, .9, .1, -.9, .5, -.3, .8, 0))), -14, .5, .5),
        "drums, siege": lambda: (groove(106, 109, "dha te ta te ge ta na ta".split(), .95, .35) + tihai(BREAK, .0416667, "dha te na ta".split(), 1.1), -11, .25, .25),
        "drums, healed": lambda: (groove(114, 117.5, "dha . ta te ge na ta te".split(), .9, .2) + tihai(118.5, .083333, "dha te na ta".split(), 1.1), -13, .3, .25),
        "808, siege": lambda: (deep(((106, .9, 26), (107, .9, 27), (108, .9, 29), (109, .45, 25), (114, 1.4, 26), (115.5, 1.4, 31), (117, .9, 33), (118, 1.4, 26)), 1.), -12.5, .06, .05),
        "tanpura": lambda: (tanpura(101.5, 105.5) * .8 + tanpura(22, 31.5) * env((22, 0), (24, 1), (28, .8), (32.5, 0), (178, 0)) + tanpura(33, 43) * .5 + tanpura(91.5, 99) * env((91.5, 0), (93, 1), (98, 1), (102.5, .5), (178, 0)), -20, .5, .4),
        "cells": lambda: (sum(shimmer(((a - .02, 0), (a, 1), (a + .25, 0), (178, 0)), 1, [74, 81, 86], 90) for a in (.55, 1.13, 1.72)) + sum(boom(a, k, 44, .9) for a, k in ((.9, .25), (1.5, .3), (2.05, .35))), -21, .7, .5),
        "drums, shield": lambda: (groove(26, 28, "dha . te na ge . na te dha . te na ge na ta te".split(), .7, .3) + groove(28, 31, "dha te na te ge na ta te".split(), .95, .35) + tihai(32, .083333, "dha te na ta".split(), 1.1), -13.5, .3, .25),
        "drums, risk": lambda: (groove(51, 53, "dha . ta te ge na ta . dha te ta na ge ge ta ta".split(), .95, .2) + sum(drum(c, 1.35, "dha") + drum(c, 1.1, "ta") for c in CUTS) + sum(drum(a, .6, w) for a, w in ((53.25, "te"), (53.75, "na"), (54.75, "ge"), (54.875, "na"))) + tihai(56, .0625, "ta te . dha".split(), .9), -9.5, .25, .2),
        "808, risk": lambda: (deep(((51, 1.4, 26), (52.5, .45, 29), (53, .45, 26), (53.5, .45, 27), (54, .7, 26), (55, .45, 27), (55.5, .4, 30)), 1.), -11, .08, .05),
        "blades": lambda: (sum(sweep(c - .22, c, .7, 900, 7600, 3., .012, (-.8 * (-1) ** i, .8 * (-1) ** i)) + boom(c, .75, 40, .8) for i, c in enumerate(CUTS)), -11.5, .3, .35),
        "claps": lambda: (clap((51.5, 52.5, 60, 61, 62, 63, 64, 83.5, 84.5, 85.5, 86.5)), -18, .35, .3),
        "drums, body": lambda: (groove(59, 65, "dha . . te ge na ta . ge . na te ta . ta te".split(), .85, .2), -14, .25, .2),
        "808, body": lambda: (deep(((59, .7, 26), (59.75, .7, 26), (60.5, .45, 26), (61, .7, 26), (62, .7, 24), (62.75, .7, 24), (63.5, .45, 24), (64, .8, 24)), 1.), -13.5, .06, .05),
        "drums, climb": lambda: (groove(83, 87, "dha te ta te ge na ta te".split(), .8, .4) + tihai(88, .083333, "dha te na ta".split(), 1.1), -12.5, .25, .25),
        "808, climb": lambda: (deep(((83, 1.2, 31), (84.25, 1.1, 31), (85.5, .45, 33), (86, .9, 33), (87, .9, 33)), 1.), -13.5, .06, .05)}


def lock(at):
    """A great lock closes: the bolt, the plate, and the room that hears it."""
    q, on = np.clip(t - b(at), 0, None), t >= b(at)
    y = sum(np.sin(2 * np.pi * hz * q) * np.exp(-q * k) * g for hz, k, g in ((187, 9, .8), (611, 14, .5), (1370, 22, .4), (2930, 38, .3))) * on + f("band", (700, 8000), rng.normal(size=t.size) * np.exp(-q * 70) * on, 1)
    s = np.clip(t - b(at) + .085, 0, None)
    y = y + .5 * f("band", (1200, 9000), rng.normal(size=t.size) * np.exp(-s * 120) * (s > 0), 1)
    return np.tile(y, (2, 1)) + boom(at, .7, 46, 1.2)


def ping(at):
    """Something looks around in the dark."""
    q, on = np.clip(t - b(at), 0, None), t >= b(at)
    return np.tile(np.sin(2 * np.pi * (1174.7 * q - 14 * q ** 2)) * np.exp(-q * 3.4) * (1 - np.exp(-q * 200)) * on, (2, 1))


def ring(at):
    """A telephone in the dark: two tones, a hard edge, cut short."""
    q, on = np.clip(t - b(at), 0, None), (t >= b(at)) & (t < b(at) + .78)
    y = (np.sin(2 * np.pi * 440 * q) + np.sin(2 * np.pi * 480 * q)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 21 * q))) * on * (1 - np.exp(-q * 200))
    return np.tile(np.tanh(f("band", (350, 3200), y, 1) * 1.6), (2, 1))


def glass(at):
    """The mask breaks: a thousand small edges."""
    out, i0 = np.zeros((2, t.size)), int(R * b(at))
    for _ in range(420):
        i, n = i0 + int(R * rng.exponential(.16)), int(R * rng.uniform(.04, .34))
        q = np.arange(n) / R
        g = np.sin(2 * np.pi * rng.uniform(1500, 8200) * q) * np.exp(-q * rng.uniform(14, 60)) * rng.uniform(.1, 1) ** 2
        p = rng.random()
        out[:, i:i + n] += g * np.array([[np.sqrt(p)], [np.sqrt(1 - p)]])
    return out * .22


def static(start, end):
    """The network goes: crackle that thins to nothing."""
    e = env((start - .01, 0), (start, .3), ((start + end) / 2, 1), (end, 0))
    gate = np.repeat(rng.random(t.size // 900 + 1) > .45, 900)[:t.size]
    return np.array([f("band", (900, 7000), rng.normal(size=t.size), 1) for _ in range(2)]) * e * gate


def limit(x, top):
    """Only the few loudest instants are eased, a hair before they come."""
    want = np.minimum(1, top / np.maximum(maximum_filter1d(np.abs(x).max(0), int(R * .006)), 1e-9))
    return x * uniform_filter1d(minimum_filter1d(want, int(R * .10)), int(R * .10))


def save(x, path):
    y = (np.clip(x, -1, 1) * 8388607).astype("<i4").T.reshape(-1)
    raw = y.view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    with wave.open(str(path), "wb") as w:
        w.setnchannels(x.shape[0])
        w.setsampwidth(3)
        w.setframerate(R)
        w.writeframes(raw)


def main(font, out):
    out = pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    front, back, sub = np.zeros((2, t.size)), np.zeros((2, t.size)), np.zeros(t.size)
    with ThreadPoolExecutor(3) as pool:
        P = parts()
        rooms = {}

        def room(wet, x):
            q = round(wet, 1)
            rooms[q] = rooms[q] + x if q in rooms else x.astype(np.float32)

        def few(jobs, n=3):
            """A few at a time: two minutes of every player at once would not fit in the memory."""
            jobs = list(jobs)
            for i in range(0, len(jobs), n):
                yield from [(k, job.result()) for k, job in [(k, pool.submit(*job)) for k, job in jobs[i:i + n]]]
        for k, x in few((k, (play, font, v[0], v[1], v[2])) for k, v in P.items()):
            v = P[k]
            x = level(x, v[3])
            front += x * (1 - .35 * v[4])
            back += x[::-1] * .10 * v[4]
            room(v[4], x)
            print(k, flush=True)
        for k, (x, db, wet, behind) in few((k, (v,)) for k, v in made().items()):
            x = level(x, db)
            front += x * (1 - .45 * behind)
            back += x * .85 * behind
            sub += f("low", 90, x.mean(0), 4) * (1.1 if k in ("home", "sun", "drop", "heart", "thrown", "braams", "call", "lands", "shatter", "808, risk", "808, body", "808, climb", "808, siege", "808, made", "one heart", "blades", "the break", "still beating", "healed", "siege") else .3)
            room(wet, x)
            print(k, flush=True)
        wets = list(pool.map(lambda q: hall(q[1] * q[0], 2.2 + 2.6 * q[0]), rooms.items()))
    # when the music stops, the hall must stop too: silence is the loudest moment of the film
    hush = env((0, 1), (15.9, 1), (16.02, .10), (16.5, .5), (19.9, .5), (19.955, .03), (19.985, .03), (20, 1), (55.5, 1), (55.95, .9), (56.03, .22), (57.5, .5), (59, 1), (89.95, 1), (90.05, .15), (90.1, 1), (98.4, 1), (99.9, .4), (102, 1), (109.45, 1), (109.75, .6), (110.6, .12), (111.5, .5), (113.9, .6), (114, 1), (159.9, 1), (160.1, .4), (161, 1), (178, 1))
    wet = sum(wets) * hush
    front, back, sub = front + wet * .62, back + wet[::-1] * .66, sub
    out_ = env((0, 1), (175.2, 1), (177.7, 0), (178, 0))
    front, back = f("high", 26, front * out_), f("high", 60, back * out_)
    front = front - .28 * f("band", (240, 480), front, 1) + .55 * f("high", 5200, front, 1)          # less mud, more air
    ride = env((0, 1.1), (8, .9), (15.9, .72), (16, .85), (19.9, .85), (20, 1.05), (32, 1.02), (32.5, 1.5), (43, 1.35), (45, 1.25), (50.5, 1.15), (51, .98), (55.9, 1.0), (56, 1.5), (58.7, 1.4), (59, 1.0), (64.8, 1.0), (65.5, 1.35), (71.5, 1.3), (77, 1.2), (82.5, 1.25), (83, .97), (90, .97), (92, 1.15), (98, 1.1), (100, 1.5), (105.5, 1.45), (106, .98), (109.6, 1.0), (110.4, 1.5), (113, 1.3), (113.9, .85), (114, 1.1), (119, 1.1), (120, 1.2), (124, 1.1), (128, 1.02), (134, 1.0), (134.1, 1.1), (137.5, 1.15), (139, 1.6), (147, 1.35), (149, 1.4), (153, 1.05), (159.9, 1.0), (160, 1.1), (163.9, .9), (164, 1.12), (172, 1.1), (178, 1.1))   # the conductor: the build held back, the quiet brought near
    front, back, sub = front * ride, back * ride, sub * ride
    stereo = front + .62 * back
    k = 10 ** (float(sys.argv[3]) / 20) if len(sys.argv) > 3 else 1.45 / np.abs(stereo).max()
    save(limit(np.tanh(stereo * k * .8) / .8, .86), out / "first-light.wav")
    mid = front.mean(0) * .5
    m = np.array([front[0] - mid * .35, front[1] - mid * .35, mid, sub * out_ * .9, back[0], back[1]]) * k * .82          # left, right, centre, bass, back left, back right
    save(limit(np.tanh(m * .8) / .8, .86), out / "first-light-51.wav")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
