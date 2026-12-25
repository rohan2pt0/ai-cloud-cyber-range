#!/usr/bin/env python3
"""FIRST LIGHT, the score: the sound of the opening, played by recorded instruments (grand piano, strings, choir, horns, harp, celesta, timpani).
The notes are ours. The instruments are MuseScore_General (S. Christian Collins, from FluidR3 by Frank Wen and others; MIT, with a public
domain Splendid grand piano), Debian package musescore-general-soundfont-lossless: any use is allowed. It is timed to the film
(tools/first_light_film.py): the orchestra opens as the sun breaks (SUN seconds), and three celesta notes light the three points.

    python3 tools/first_light_score.py SOUNDFONT.sf2 OUTDIR     needs fluidsynth, mido, numpy, scipy
Then: ffmpeg -i OUTDIR/sunrise.wav -c:a libmp3lame -b:a 128k first-light.mp3
"""
import pathlib
import subprocess
import sys
import tempfile
import wave

import mido
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

R, SUN, LONG = 44100, 1.35, 4.4
GRAND, CELESTA, HARP, TREMOLO, STRINGS, SLOW, CHOIR, HORN, TIMPANI, CELLO, BASSES = 0, 8, 46, 44, 48, 49, 52, 60, 47, 42, 43
t = np.arange(int(R * LONG)) / R
rng = np.random.default_rng(4)


def play(font, program, notes, swell=()):
    """One player: notes are (key, start, length, loudness 1-127); swell is (second, 0-127) for how the bow or breath grows."""
    ev = [(0., mido.Message("program_change", program=program)), (0., mido.Message("control_change", control=7, value=110))]
    ev += [(at, mido.Message("control_change", control=11, value=int(v))) for at, v in curve(swell)] if swell else []
    for key, at, length, loud in notes:
        ev += [(at, mido.Message("note_on", note=key, velocity=loud)), (at + length, mido.Message("note_off", note=key, velocity=30))]
    ev.sort(key=lambda e: e[0])
    mid, track, now = mido.MidiFile(ticks_per_beat=1000), mido.MidiTrack(), 0
    track.append(mido.MetaMessage("set_tempo", tempo=1000000))           # one beat a second: a tick is a thousandth
    for at, m in ev:
        tick = round(at * 1000)
        track.append(m.copy(time=tick - now))
        now = tick
    track.append(mido.MetaMessage("end_of_track", time=max(0, int(LONG * 1000) - now)))
    mid.tracks.append(track)
    with tempfile.TemporaryDirectory() as d:
        mid.save(d + "/a.mid")
        subprocess.run(["fluidsynth", "-niq", "-R", "0", "-C", "0", "-g", "0.6", "-r", str(R), "-F", d + "/a.wav", font, d + "/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        with wave.open(d + "/a.wav") as w:
            x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2).T / 32768
    out = np.zeros((2, t.size))
    n = min(t.size, x.shape[1])
    out[:, :n] = x[:, :n]
    return out


def curve(points):
    at = np.arange(points[0][0], points[-1][0] + .01, .02)
    return list(zip(at, np.clip(np.interp(at, *zip(*points)), 0, 127)))


def hall(x, secs=2.9, bright=5200, wet=.4):
    """A concert hall: a few early walls, then a long soft tail that loses its brightness first."""
    n = np.arange(int(R * secs)) / R
    out = []
    for side in range(2):
        tail = np.zeros(n.size)
        for lo, hi, life in ((120, 500, 1.), (500, 1800, .85), (1800, bright, .55)):
            tail += sosfilt(butter(2, (lo, hi), btype="band", fs=R, output="sos"), rng.normal(size=n.size)) * np.exp(-n * 6.9 / (secs * life))
        tail *= np.clip((n - .018) / .05, 0, 1)
        h = tail / np.sqrt((tail ** 2).sum())
        for ms, g in ((13, .30), (21, .24), (34, .20), (47, .15), (61, .11)):
            h[int(R * (ms + side * 3.1) / 1000)] += g
        out.append(fftconvolve(x[side] * .75 + x[1 - side] * .25, h)[:t.size])
    return x + np.array(out) * wet


def master(x, end=1.5):
    x = sosfilt(butter(2, 45, btype="high", fs=R, output="sos"), x)
    x = x + .55 * sosfilt(butter(1, 2500, btype="high", fs=R, output="sos"), x)      # air
    x = x * (np.cos(np.clip((t - (LONG - end)) / end, 0, 1) * np.pi) * .5 + .5)
    x = x / np.abs(x).max()
    return np.tanh(x * 1.5) / np.tanh(1.5) * .84


def three(font, loud=(88, 80, 72)):
    """The three points of light."""
    return play(font, CELESTA, [(k, SUN + d, 1.8, v) for (k, d), v in zip(((86, .16), (90, .46), (93, .76)), loud)])


S = SUN - .04                                                                      # bows speak a moment late: they start a moment early


def sunrise(f):
    """The whole orchestra breathes in and opens; the grand piano says where."""
    x = 1.1 * play(f, TREMOLO, [(55, 0, S + .1, 70), (62, 0, S + .1, 70), (66, 0, S + .1, 66), (71, .3, S - .2, 64)], ((0, 18), (.7, 48), (SUN, 118), (SUN + .1, 60)))
    x += .8 * play(f, CHOIR, [(59, .1, S, 74), (62, .1, S, 74), (66, .1, S, 70)], ((0, 10), (SUN, 100), (SUN + .1, 80)))
    x += .9 * play(f, HARP, [(k, .62 + q * .092, 1.6, 62 + 6 * q) for q, k in enumerate((50, 55, 59, 62, 66, 69, 74, 78))])
    x += 1.5 * play(f, GRAND, [(26, SUN, 3, 112), (38, SUN, 3, 112), (50, SUN, 3, 92), (57, SUN, 3, 84), (66, SUN, 3, 88), (74, SUN, 3, 96), (78, SUN, 3, 84)])
    x += 1.0 * play(f, TIMPANI, [(38, SUN, 2, 88)])
    x += 1.5 * play(f, STRINGS, [(50, S, 2.6, 100), (57, S, 2.6, 96), (62, S, 2.6, 100), (66, S, 2.6, 104), (69, S, 2.6, 100), (74, S, 2.6, 108), (78, S, 2.6, 96), (81, S, 2.6, 88)], ((0, 90), (SUN, 118), (SUN + .7, 104), (3.6, 64)))
    x += 1.0 * play(f, BASSES, [(38, S, 2.6, 96)]) + 1.0 * play(f, HORN, [(50, SUN, 2.2, 92), (57, SUN, 2.2, 88), (62, SUN, 2.2, 92), (66, SUN, 2.2, 84)], ((0, 100), (SUN + .1, 112), (SUN + 1.6, 60)))
    x += 1.2 * play(f, CHOIR, [(62, S, 2.6, 92), (66, S, 2.6, 92), (69, S, 2.6, 92), (74, S, 2.6, 88), (76, S, 2.6, 60)], ((0, 90), (SUN + .3, 112), (3.7, 60)))
    return master(hall(x + 1.1 * three(f), wet=.38))


def grand(f):
    """A concert grand and one cello: a question of three notes, and the answer, low and wide, as the sun breaks."""
    x = 1.5 * play(f, GRAND, [(62, .16, 3, 62), (69, .52, 3, 70), (67, .90, 3, 74)] + [(26, SUN, 3, 104), (38, SUN, 3, 104), (45, SUN, 3, 82), (54, SUN, 3, 78), (62, SUN, 3, 80), (69, SUN, 3, 82), (78, SUN, 3, 106), (81, SUN + .46, 2.6, 74), (90, SUN + .76, 2.4, 60)])
    x += 1.2 * play(f, CELLO, [(43, .1, S, 80), (50, S, 2.7, 100)], ((0, 20), (SUN, 104), (SUN + .8, 108), (3.8, 60)))
    x += 1.0 * play(f, SLOW, [(59, .1, S, 70), (62, .1, S, 70), (57, S - .1, 2.8, 86), (62, S - .1, 2.8, 86), (66, S - .1, 2.8, 86), (69, S - .1, 2.8, 80), (76, S - .1, 2.8, 58)], ((0, 14), (SUN, 86), (SUN + .7, 104), (3.8, 60)))
    return master(hall(x, wet=.36))


def voices(f):
    """A choir and horns, as light through a cathedral window."""
    x = 1.3 * play(f, CHOIR, [(55, 0, S + .1, 84), (59, 0, S + .1, 84), (62, 0, S + .1, 84), (66, .4, S - .3, 80)], ((0, 26), (SUN, 110)))
    x += .8 * play(f, SLOW, [(43, 0, S + .1, 80), (50, 0, S + .1, 80)], ((0, 20), (SUN, 100)))
    x += 1.6 * play(f, CHOIR, [(50, S - .12, 2.8, 100), (57, S - .12, 2.8, 100), (62, S - .12, 2.8, 104), (66, S - .12, 2.8, 104), (69, S - .12, 2.8, 104), (74, S - .12, 2.8, 104), (78, S - .12, 2.8, 90)], ((0, 100), (SUN + .3, 122), (3.7, 60)))
    x += 1.1 * play(f, HORN, [(38, SUN, 2.4, 92), (50, SUN, 2.4, 96), (57, SUN, 2.4, 96), (62, SUN, 2.4, 92)], ((0, 90), (SUN + .25, 118), (3.4, 50)))
    x += 1.2 * play(f, STRINGS, [(38, S, 2.7, 96), (62, S, 2.7, 92), (69, S, 2.7, 92), (74, S, 2.7, 92), (81, S, 2.7, 78)], ((0, 80), (SUN + .4, 112), (3.7, 60)))
    x += 1.0 * play(f, GRAND, [(26, SUN, 3, 96), (38, SUN, 3, 96)]) + .8 * play(f, TIMPANI, [(38, SUN, 2, 74)])
    return master(hall(x + 1.2 * three(f), 3.6, wet=.5))


if __name__ == "__main__":
    out = pathlib.Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    for make in (sunrise, grand, voices):
        with wave.open(str(out / (make.__name__ + ".wav")), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(R)
            w.writeframes((make(sys.argv[1]).T * 32767).astype("<i2").tobytes())
