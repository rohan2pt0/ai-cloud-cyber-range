#!/usr/bin/env python3
"""FIRST LIGHT, the film's score: an original piece for orchestra, choir, piano and drums, with every sound effect made here from noise and sine waves.

It is written to the picture (tools/film/film.js uses the same beats): 64 beats a minute, a resting heart. D minor in the dark, D major at the sunrise.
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
LONG = 128 * BEAT
LANDS = (45.3, 51, 57, 64, 69, 75, 80, 84)                                             # when the light becomes each thing (POWERS in film.js)
t = np.arange(int(R * LONG)) / R
rng = np.random.default_rng(12)
b = lambda n: n * BEAT  # noqa: E731
PIANO, GLOCK, BELLS, VIOLIN, CELLO, BASSES, TREM, PIZZ, HARP, TIMP, STRINGS, SLOW, CHOIR, OOHS, TROMB, TUBA, HORN, BRASS, ORGAN, TAIKO = 0, 9, 14, 40, 42, 43, 44, 45, 46, 47, 48, 49, 52, 53, 57, 58, 60, 61, 19, 116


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
        off = 44 if k in app else 56 if k in sun_ or k.startswith("sun") else 0
        go = (lambda a: a + 56 if a > 50 else a) if k == "timpani" else (lambda a, off=off: a + off)
        P[k] = (prog_, [(n, go(a), d, v) for n, a, d, v in notes], [(a + off, v) for a, v in swell] if swell else None, *more)
    P.update(becoming())
    return P


def becoming():
    """Eight scenes in one breath, each its own colour, each landing on the beat, coming faster and faster; then one life, then everyone."""
    P = {}
    pulse = [(44, (50, 57, 65, 69)), (48, (46, 58, 62, 69)), (51, (50, 57, 62, 65)), (54, (48, 55, 60, 64))]
    P["mind"] = PIANO, ostinato(44.5, 51, [(a, [k + 12 for k in ks]) for a, ks in pulse], 58, .25, 14), None, -17, .7
    P["mind glass"] = GLOCK, [(86 + d, a, 1, 58) for a, d in ((45.3, 0), (46.5, 7), (47.25, 3), (48, 8), (49.5, 5), (50.25, 0))], None, -23, .9
    P["mind air"] = OOHS, chord((62, 65, 69, 76), 44.5, 3.6, 70) + chord((62, 65, 70, 74), 48, 3.2, 74), ((44.2, 0), (46, 90), (50, 110), (51.4, 0)), -18, .8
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
    P["world"] = STRINGS, ostinato(84, 86.6, ((84, (58, 65, 70, 74)), (85.5, (57, 64, 69, 73))), 86, .25), ((84, 120), (85.2, 110), (86.7, 0)), -14.5, .5
    P["world bow"] = SLOW, chord((46, 58, 62, 69), 84, 2.6, 90), ((84, 110), (85.2, 100), (86.7, 0)), -14.5, .7
    P["still here"] = PIANO, [(74, 86.75, 3, 64), (81, 87.5, 3, 54)], None, -19, .9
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
    return P


def made():
    """Effects: (stereo, dB, hall, how much goes to the back of the room)."""
    hits = ((28, .4), (28.5, -.75), (29, .1), (29.75, .8), (30, -.3), (30.5, -.85), (31, .6), (31.5, 0))
    hot = [62, 65, 69, 74, 77]
    return {
        "heart": lambda: (sum(heart(a if a < 60 else a + 56, s) for a, s in [(i, .5 + .06 * i) for i in range(0, 8)] + [(i, .7) for i in range(8, 12)] + [(16, 1.), (17, 1.), (18, 1.), (19, 1.1)] + [(68, .75), (69, .6), (70, .42)]), -9, .12, .05),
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
        "swing": lambda: (sum(sweep(88 + i * .23, 88.9 + i * .23, .8, 300, 2200, 1.4, .12, (-.8 + i * .4, .6 - i * .3)) for i in range(5)), -24, .4, .4),
        "breath in": lambda: (sweep(111, 113.96, 1, 160, 6800, 2.8, .02), -13, .6, .6),
        "sun": lambda: (boom(114, 1.4, 36.7, 5) + boom(116, .8, 36.7, 3.4) + boom(118, .5, 41, 2.6) + boom(119.5, .8, 36.7, 5), -5.5, .4, .25),
        "light": lambda: (shimmer(((113.9, 0), (114, 1), (117, .7), (122, .3), (126, 0), (128, 0)), 1, [62, 66, 69, 74, 78, 81], 130), -20, .8, .8),
        "sky": lambda: (f("band", (500, 5200), rng.normal(size=(2, t.size)), 1) * env((113.8, 0), (114.1, .8), (117, .3), (124, .1), (127, 0)), -27, .4, .8),
        # each thing the light becomes: it gathers, it lands, and it has a voice of its own
        "gathers": lambda: (sum(sweep(a - 1.05, a - .02, .8 + .05 * i, 380, 6200, 2.2, .05, (-.7 + 1.4 * (i % 2), .7 - 1.4 * (i % 2))) for i, a in enumerate(LANDS)), -14, .5, .7),
        "lands": lambda: (sum(boom(a, k, h, 2.2) for a, k, h in zip(LANDS, (.8, 1., .55, .7, .7, 1.05, .9, .9), (37, 33, 29, 41, 39, 33, 31, 35))), -8.5, .35, .25),
        "grains": lambda: (shimmer(((44, 0), (45, .7), (50, .4), (50.6, 1), (51.3, .2), (56.3, .9), (57.3, .2), (63.3, .9), (66, .8), (69, .5), (74.3, .8), (75.4, .1), (82, 0), (82.1, 1), (84, .5), (85.5, .1), (87, 0), (128, 0)), 1, [62, 65, 69, 74, 77, 81], 110), -20.5, .7, .75),
        "sparks of thought": lambda: (sum(shimmer(((a - .02, 0), (a, 1), (a + .3, 0), (128, 0)), 1, [81, 86, 88, 93], 60) for a in (46, 46.75, 47.5, 48.5, 49.25, 50)), -25, .4, .5),
        "waves": lambda: (f("band", (160, 2600), rng.normal(size=(2, t.size)), 1) * env((56.4, 0), (57.4, .5), (58.6, 1), (59.8, .4), (61.2, 1), (62.6, .45), (63.6, .8), (64.4, 0)), -19, .3, .6),
        "call from a stranger": lambda: (ring(80.05) + ring(81.25), -15, .35, .3),
        "stranger's braam": lambda: (braam(80, 1.5, 37, 1), -11.5, .35, .35),
        "shatter": lambda: (boom(82.1, 1.2, 34, 3) + glass(82.1), -7.5, .5, .5),
        "signal lost": lambda: (static(84.6, 86.7), -21, .1, .4),
        "one light": lambda: (heart(86.75, .8) + heart(87.6, .7), -11, .15, .05),
        "they light up": lambda: (shimmer(((99.8, 0), (101, .5), (104, .9), (109, 1), (109.9, .9), (110, 0), (128, 0)), 1, [62, 66, 69, 71, 74, 78], 190), -18, .7, .85),
        "all of them": lambda: (sweep(103, 109.95, 1, 140, 7600, 2.4, .02), -13, .6, .7)}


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
            sub += f("low", 90, x.mean(0), 4) * (1.1 if k in ("home", "sun", "drop", "heart", "thrown", "braams", "call", "lands", "shatter") else .3)
            room(wet, x)
            print(k, flush=True)
        wets = list(pool.map(lambda q: hall(q[1] * q[0], 2.2 + 2.6 * q[0]), rooms.items()))
    # when the music stops, the hall must stop too: silence is the loudest moment of the film
    hush = env((0, 1), (15.9, 1), (16.02, .10), (16.5, .5), (19.9, .5), (19.955, .03), (19.985, .03), (20, 1), (81.95, 1), (82.05, .15), (82.1, 1), (86.4, 1), (86.8, .45), (88, 1), (109.9, 1), (110.1, .4), (111, 1), (128, 1))
    wet = sum(wets) * hush
    front, back, sub = front + wet * .62, back + wet[::-1] * .66, sub
    out_ = env((0, 1), (125.2, 1), (127.7, 0), (128, 0))
    front, back = f("high", 26, front * out_), f("high", 60, back * out_)
    front = front - .28 * f("band", (240, 480), front, 1) + .55 * f("high", 5200, front, 1)          # less mud, more air
    ride = env((0, .9), (8, .85), (15.9, .72), (16, .85), (19.9, .85), (20, 1.08), (32, 1.05), (32.5, 1.5), (43, 1.35), (45, 1.25), (51, 1.05), (56.8, 1.0), (57.5, 1.35), (63.5, 1.3), (69, 1.2), (74.5, 1.25), (75, 1.0), (82, 1.0), (84, 1.05), (86.7, 1.2), (89, 1.6), (97, 1.35), (99, 1.4), (103, 1.05), (109.9, 1.0), (110, 1.1), (113.9, .9), (114, 1.12), (122, 1.1), (128, 1.1))   # the conductor: the build held back, the quiet brought near
    front, back, sub = front * ride, back * ride, sub * ride
    stereo = front + .62 * back
    k = 10 ** (float(sys.argv[3]) / 20) if len(sys.argv) > 3 else 1.45 / np.abs(stereo).max()
    save(limit(np.tanh(stereo * k * .8) / .8, .86), out / "first-light.wav")
    mid = front.mean(0) * .5
    m = np.array([front[0] - mid * .35, front[1] - mid * .35, mid, sub * out_ * .9, back[0], back[1]]) * k * .82          # left, right, centre, bass, back left, back right
    save(limit(np.tanh(m * .8) / .8, .86), out / "first-light-51.wav")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
