#!/usr/bin/env python3
"""The score of "Watch the film" (guiding-map/story.html): one piece from the first second to the last, so nothing loops or starts again.
The notes are ours; the players are the same recorded orchestra as the opening (tools/first_light_score.py, whose hall and master it uses).
84 beats a minute, three bars to a scene: the page reads the same beats (story.html, BEAT), so what is seen lands on what is heard.

    python3 tools/story_score.py SOUNDFONT.sf2 OUT.wav     needs fluidsynth, mido, numpy, scipy
Then: ffmpeg -i OUT.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 44100 -c:a libmp3lame -b:a 112k guiding-map/story/score.mp3
"""
import sys
import wave
from concurrent.futures import ThreadPoolExecutor

import first_light_score as o
import numpy as np
from scipy.signal import butter, sosfilt

BEAT, BAR, SECS = 60 / 84, 240 / 84, 72.
o.LONG, o.t = SECS, np.arange(int(o.R * SECS)) / o.R
PIANO, CELESTA, GLOCK, PIZZ, TAIKO, CELLOS = 0, 8, 9, 45, 116, 42
STRINGS, HARP, HORN, TROMBONE, TIMPANI, KIT = 48, 46, 60, 57, 47, 48
# one chord a bar, as (bass, three upper voices); three bars make a scene
DM, BB, F, C, GM, A = (38, 57, 62, 65), (34, 58, 62, 65), (41, 57, 60, 65), (36, 55, 60, 64), (43, 58, 62, 67), (33, 57, 61, 64)
D, G, DD = (38, 57, 62, 66), (43, 59, 62, 67), (38, 62, 66, 69)
CHORDS = [DM, BB, F, DM, BB, C, GM, BB, A, BB, F, C, BB, F, C, DM, BB, F, BB, C, A, D, G, DD]
# the theme, as (beat, length, key): asked in the minor, answered in the major at the end
ASK = [(0, 1.5, 62), (1.5, 1.5, 69), (3, .5, 67), (3.5, .5, 65), (4, 1.5, 65), (5.5, 1.5, 62), (7, .5, 64), (7.5, .5, 65), (8, 3, 69), (11, 1, 67)]
ASK2 = ASK[:-2] + [(8, 3, 67), (11, 1, 69)]                          # over the third chord of scene two
OPEN = [(0, 1.5, 65), (1.5, 1.5, 70), (3, .5, 69), (3.5, .5, 67), (4, 1.5, 69), (5.5, 1.5, 65), (7, .5, 67), (7.5, .5, 69), (8, 3, 67), (11, 1, 64)]
ANSWER = [(0, 1.5, 62), (1.5, 1.5, 69), (3, .5, 67), (3.5, .5, 66), (4, 1.5, 67), (5.5, 1.5, 71), (7, .5, 69), (7.5, .5, 67), (8, 5, 69)]


def at(bar, beat=0.):
    return bar * BAR + beat * BEAT


def tune(notes, bar, up=0, loud=90, lead=0.):
    return [(k + up, max(0, at(bar, b) - lead), n * BEAT * 1.04, loud) for b, n, k in notes]


def held(bars, up=0, loud=80, voices=(1, 2, 3), lead=.08):
    """The section holds each chord; a note two chords share is kept, not struck again."""
    out = []
    for v in voices:
        run = [(CHORDS[b][v] + up, b, b + 1) for b in bars]
        while run:
            k, a, z = run.pop(0)
            while run and run[0][0] == k and run[0][1] == z:
                z = run.pop(0)[2]
            out.append((k, max(0, at(a) - lead), (z - a) * BAR + (4 if z == len(CHORDS) else .12), loud))
    return out


def pulse(bars, step, pattern, up=0, low=58, high=84):
    """The engine: short repeated notes that grow over the bars given."""
    out, n = [], round(4 / step)
    for j, b in enumerate(bars):
        for i in range(n):
            k = CHORDS[b][pattern[i % len(pattern)]] + up
            grow = (j + i / n) / len(bars)
            out.append((k, at(b, i * step), step * BEAT * .8, int(low + (high - low) * grow + (9 if i % round(1 / step) == 0 else 0))))
    return out


def rise(bar, beats=4, top=6500):
    """Air that gathers before a big moment and stops exactly on it."""
    x, end, n = np.zeros((2, o.t.size)), int(at(bar) * o.R), int(beats * BEAT * o.R)
    ramp = np.linspace(0, 1, n)
    for side in range(2):
        w = sosfilt(butter(2, (500, top), btype="band", fs=o.R, output="sos"), o.rng.normal(size=n))
        x[side, end - n:end] = w * ramp ** 3.2
    return x


def deep(times):
    """A felt boom under a hit, with enough of the octave above to be heard on a phone."""
    x, n = np.zeros(o.t.size), np.arange(int(o.R * 1.8)) / o.R
    one = sum(np.sin(2 * np.pi * (f * n + f * .35 * (1 - np.exp(-n * 16)) / 16)) * g * np.exp(-n * d) for f, g, d in ((55, 1, 2.6), (110, .5, 4.5), (165, .22, 7)))
    one *= np.clip(n / .004, 0, 1)
    for a, g in times:
        i = int(a * o.R)
        m = min(n.size, x.size - i)
        x[i:i + m] += one[:m] * g
    return np.array([x, x])


def hush(x):
    """The held breath before the last arrival: every player stops for a beat, only the hall is still ringing, then the light comes."""
    a, b = at(20, 2.9), at(21) - .03
    keep = np.ones(o.t.size)
    keep[int(a * o.R):int(b * o.R)] = 0
    edge = np.interp(o.t, [a - .05, a, b, b + .01], [1, 0, 0, 1])
    return x * np.minimum(np.maximum(keep, edge), 1) if x.ndim == 1 else x * np.where((o.t > a - .05) & (o.t < b + .01), edge, 1)


def parts(f):
    """Who plays what: (loudness in dB, how much of the hall, a function that plays it)."""
    hits = [(at(6, b), g) for b, g in ((2, .5), (4, .6), (6, .7))] + [(at(18, b), .7 + b * .03) for b in (0, 2, 4, 6)]
    big = [(at(2), .5), (at(3), .45), (at(12), .8), (at(15), .8), (at(21), 1.25), (at(22), .6), (at(23), .8), (0.02, 1.15), (at(24), 1.3)]
    drums = [(38, at(b, x), .4, v) for b in (15, 16, 17) for x, v in ((0, 112), (1.5, 78), (2, 96), (3, 84), (3.5, 74))]
    drums += [(38, at(b, x), .4, v) for b in (18, 19) for x, v in ((0, 118), (.5, 72), (1, 80), (1.5, 74), (2, 118), (2.5, 74), (3, 84), (3.5, 80))]
    drums += [(38, at(20, i * .5), .3, 70 + i * 7) for i in range(8)] + [(38, at(b), 1, 120) for b in (21, 22, 23)]
    beatheart = [(38, at(b, x), .5, v) for b in (0, 1) for x, v in ((0, 62), (.5, 44), (2, 58), (2.5, 40))]
    run = [(k, at(2, i * .125) - .02, 2.2, 66 + i) for i, k in enumerate((53, 57, 60, 65, 69, 72, 77, 81))]
    rings = [(k, at(9, b), 3.5, 92) for b, k in ((2, 74), (4, 77), (6, 81))]
    lights = [(k, at(3, 1 + i), 1.6, 76 + i * 3) for i, k in enumerate((74, 77, 81, 82, 84, 86))]
    changed = [(k, at(6, b), 2., 88) for b, k in ((2, 82), (4, 86), (6, 89))]
    shine = [(k, at(21, i * .25), 2.6, 74) for i, k in enumerate((74, 78, 81, 86, 90, 93, 90, 86) * 2)]
    piano_low = [(CHORDS[b][0] + 12, at(b), BAR * .98, 62) for b in (0, 1, 9, 10, 11)]
    broken = [(CHORDS[b][v] + 12, at(b, 1 + i), 1.8, 52) for b in (9, 10, 11) for i, v in enumerate((1, 2, 3))]
    basses = [(CHORDS[b][0] + (12 if CHORDS[b][0] < 36 else 0), at(b) - .06, BAR + (4 if b == 23 else .1), 88) for b in range(24) if b not in (0, 1, 9, 10)]
    grow = [(0, 45), (at(2), 80), (at(3), 62), (at(6), 84), (at(8, 3.5), 112), (at(9), 40), (at(11), 62), (at(12), 104), (at(15), 100), (at(18), 108), (at(20, 3.8), 124), (at(21), 124), (at(23), 118), (at(23, 5), 70), (SECS, 0)]
    strike = [(k, .02, 3.6, 124) for k in (38, 45, 50, 53, 57)]
    last = [(26, at(24), 1.1, 124), (38, at(24), 1.1, 124), (50, at(24), 1.1, 120), (57, at(24), 1.1, 116), (62, at(24), 1.1, 118), (66, at(24), 1.1, 116)]
    sink = [(0, 127), (.7, 118), (1.6, 70), (3.6, 14), (3.8, 0), (SECS, 0)]
    fall = [(0, 0), (at(23), 0), (at(24) - .05, 118), (at(24) + .3, 124), (at(24) + 1.2, 90), (SECS, 0)]
    P = o.play
    return {
        "piano": (0, .5, lambda: o.soften(P(f, PIANO, tune(ASK, 0, 0, 74) + tune(OPEN, 9, 12, 78) + piano_low + broken + [(50, at(23), 7, 84), (62, at(23), 7, 80), (74, at(23), 7, 84)]), 5200)),
        "strings": (1, .6, lambda: P(f, o.SLOW, held(range(1, 9), 0, 78) + held((11,), 0, 60) + held(range(12, 24), 0, 92), grow)),
        "high strings": (-3, .6, lambda: P(f, STRINGS, tune(OPEN, 12, 12, 96, .05) + held(range(18, 21), 12, 88, (2, 3)) + tune(ANSWER, 21, 12, 112, .05), grow)),
        "cellos": (-3, .45, lambda: P(f, CELLOS, tune(ASK2, 3, -12, 92, .05) + tune(OPEN, 12, -12, 84, .05) + tune(ANSWER, 21, -12, 96, .05), grow)),
        "basses": (0, .15, lambda: P(f, STRINGS, basses, grow)),
        "engine": (-4, .3, lambda: P(f, PIZZ, pulse((3, 4, 5), .5, (1, 3, 2, 3), 0, 60, 92) + pulse((12, 13, 14), .5, (1, 3, 2, 3), 12, 70, 88))),
        "bows": (-5, .3, lambda: P(f, STRINGS, pulse((6, 7, 8), .25, (1, 1, 2, 1, 3, 1, 2, 1), -12, 62, 104) + pulse((15, 16, 17, 18, 19, 20), .25, (1, 1, 2, 1, 3, 1, 2, 1), 0, 72, 116))),
        "horns": (-2, .6, lambda: P(f, HORN, tune(ASK, 15, 0, 104, .05) + tune(ASK, 15, -12, 90, .05) + held((18, 19, 20), -12, 92) + tune(ANSWER, 21, 0, 116, .05), grow)),
        "trombones": (-5, .5, lambda: P(f, TROMBONE, held((18, 19, 20, 21, 22, 23), -12, 100), grow)),
        "choir": (-6, .8, lambda: P(f, o.CHOIR, held((2,), 0, 70) + held((9, 10, 11), 0, 62) + held((18, 19, 20), 12, 84) + held((21, 22, 23), 12, 104), grow)),
        "harp": (-6, .7, lambda: P(f, HARP, run + rings + shine + [(CHORDS[b][v] + 12, at(b, i * .5), 1.5, 62) for b in (12, 13, 14) for i, v in enumerate((1, 2, 3, 2, 1, 2, 3, 2))])),
        "bells": (-12, .8, lambda: P(f, CELESTA, lights + rings) + P(f, GLOCK, changed + [(86, at(21), 4, 90), (93, at(2), 3, 60)]) * .6),
        "first word": (5, .9, lambda: P(f, TROMBONE, strike, sink) + P(f, STRINGS, [(k + 12, *n) for k, *n in strike], sink) * .8 + P(f, HORN, strike, sink) + P(f, TAIKO, [(38, .02, 1, 127), (31, .02, 1, 127)]) * 1.5),
        "last word": (1, .7, lambda: P(f, TROMBONE, last, fall) + P(f, STRINGS, [(k + 12, *n) for k, *n in last], fall) * .7),
        "drums": (-4, .4, lambda: P(f, TAIKO, drums)),
        "timpani": (-6, .4, lambda: P(f, TIMPANI, beatheart + [(38, at(b), 1.4, 104) for b in (12, 15, 21, 23)] + [(38, .02, 2, 118), (38, at(24), 2, 124)] + [(45, at(20, i * .25), .2, 40 + i * 5) for i in range(16)])),
        "cymbals": (-13, .5, lambda: P(f, KIT, [(49, at(b), 4, v) for b, v in ((12, 84), (15, 80), (18, 86), (21, 122), (24, 104))], channel=9)),
        "air": (-15, .3, lambda: rise(2, 3) + rise(12) + rise(15, 2) + rise(21, 6)),
        "deep": (-7, .1, lambda: deep(hits + big)),
    }


def score(f):
    p = parts(f)
    with ThreadPoolExecutor(4) as pool:
        played = dict(zip(p, pool.map(lambda v: v[2](), p.values())))
    dry, wet = np.zeros((2, o.t.size)), np.zeros((2, o.t.size))
    for name, (db, room, _) in p.items():
        x = o.level(o.narrow(played[name], .7), db)
        x = hush(x)
        dry, wet = dry + x, wet + x * room
    return o.master(dry + o.hall(wet, 3.2) * .55)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(2)
    with wave.open(sys.argv[2], "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(o.R)
        w.writeframes((score(sys.argv[1]).T * 32767).astype("<i2").tobytes())
