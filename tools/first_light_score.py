#!/usr/bin/env python3
"""FIRST LIGHT, the score: the sound of the opening, played by recorded instruments (grand piano, strings, basses, harp).
The notes are ours. The instruments are MuseScore_General (S. Christian Collins, from FluidR3 by Frank Wen and others; MIT, with a public
domain Splendid grand piano), Debian package musescore-general-soundfont-lossless: any use is allowed. It is timed to the film
(tools/first_light_film.py): the phrase settles as the sun breaks (SUN seconds), three harp notes light the three points, and the last of it rings on into the app.

    python3 tools/first_light_score.py SOUNDFONT.sf2 OUTDIR     needs fluidsynth, mido, numpy, scipy
Then: ffmpeg -i OUTDIR/first_light.wav -c:a libmp3lame -b:a 96k first-light.mp3
"""
import pathlib
import subprocess
import sys
import tempfile
import wave

import mido
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

R, SUN, LONG = 44100, 1.35, 6.4
GRAND, HARP, SLOW, HORN, BASSES = 0, 46, 49, 60, 43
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


def band(x, f, db, q=1.):
    """A gentle bell at f: up or down by db."""
    a, w = 10 ** (db / 40), 2 * np.pi * f / R
    al = np.sin(w) / (2 * q)
    c = np.array([1 + al * a, -2 * np.cos(w), 1 - al * a, 1 + al / a, -2 * np.cos(w), 1 - al / a])
    return sosfilt((c / c[3])[None], x)


def soften(x, f):
    """Felt on the hammers, a player at the back of the room: the top rolls off slowly."""
    return sosfilt(butter(1, f, fs=R, output="sos"), x)


def narrow(x, width):
    """Phones have one small speaker: what differs between left and right would vanish there, so little of it is allowed."""
    mid, side = x.mean(0), (x[0] - x[1]) / 2 * width
    return np.array([mid + side, mid - side])


def hall(x, secs=3.6):
    """A large, warm hall, mostly the same in both ears, with the low notes kept dry so that it never turns to mud."""
    n = np.arange(int(R * secs)) / R
    same, out = rng.normal(size=n.size), []
    send = sosfilt(butter(1, 220, btype="high", fs=R, output="sos"), x.mean(0))
    for side in range(2):
        noise = same * .9 + rng.normal(size=n.size) * .45
        tail = sum(sosfilt(butter(1, (lo, hi), btype="band", fs=R, output="sos"), noise) * np.exp(-n * 6.9 / (secs * life)) for lo, hi, life in ((200, 700, 1.), (700, 1800, .8), (1800, 4200, .5)))
        tail *= np.clip((n - .025) / .09, 0, 1)
        out.append(fftconvolve(send, tail / np.sqrt((tail ** 2).sum()))[:t.size])
    return np.array(out)


def master(x):
    """No loudness tricks: nothing is squeezed or pushed, so the quiet stays quiet and the arrival has room."""
    x = sosfilt(butter(2, 38, btype="high", fs=R, output="sos"), x)
    x = band(band(band(x, 330, -2.5, .8), 2900, -2.5, .9), 7500, 4., .6)
    x = x * (np.cos(np.clip((t - (LONG - 2.6)) / 2.6, 0, 1) * np.pi) * .5 + .5)
    return x / np.abs(x).max() * .71                                                # 3 dB of air above the loudest instant


S = SUN - .10                                                                      # bows speak a moment late: they start a moment early


def first_light(f, solo=False):
    """Few players and a great deal of room. A felt piano climbs in wide, open steps (D, A, E); the E leans, and as the sun breaks it settles one step
    up on F sharp, with one deep note beneath and the strings opening slowly around it. Three quiet harp notes light the points."""
    tune = play(f, GRAND, [(62, .08, 5, 58), (69, .50, 5, 62), (76, .92, SUN - .93, 64)])      # the leaning note is lifted as it settles: it must not rub
    land = play(f, GRAND, [(78, SUN, 5, 68), (74, SUN + .01, 5, 48)])
    deep = play(f, GRAND, [(26, SUN, 5, 66), (38, SUN, 5, 82), (45, SUN + .012, 5, 62)])
    warm = play(f, GRAND, [(57, SUN + .02, 5, 60), (62, SUN + .03, 5, 48)])
    x = 1.15 * soften(tune, 6000) + 2.2 * soften(land, 6500) + 2.3 * soften(soften(deep, 420), 420) + 1.3 * soften(warm, 2200)      # a deep string's own overtones jangle: only its warmth stays
    night = play(f, SLOW, [(43, 0, SUN + .05, 70), (50, 0, SUN + .05, 64)], ((0, 8), (.6, 34), (SUN - .1, 74), (SUN + .1, 40)))
    day = play(f, SLOW, [(50, S, 4, 72), (57, S, 4, 70), (66, S, 4, 66), (74, S + .1, 4, 54)], ((0, 30), (SUN, 62), (SUN + .75, 104), (SUN + 1.9, 70), (LONG, 24)))
    x += 1.0 * soften(night, 2600) + 2.0 * soften(day, 4200)
    x += .7 * soften(play(f, BASSES, [(38, S, 4, 70)], ((0, 40), (SUN + .5, 96), (LONG, 30))), 700)
    x += 1.7 * soften(play(f, HARP, [(81, SUN + .16, 3, 44), (86, SUN + .46, 3, 40), (90, SUN + .76, 3, 36)]), 5200)
    if solo:                                                                       # one horn, far away, answers from the horizon
        x += .6 * soften(play(f, HORN, [(57, SUN + .05, .62, 60), (62, SUN + .62, 3, 66)], ((0, 40), (SUN + .5, 84), (SUN + 1.3, 96), (LONG, 20))), 1700)
    x = narrow(x, .42)
    return master(x + .36 * narrow(hall(x), .8))


def with_horn(f):
    return first_light(f, solo=True)


if __name__ == "__main__":
    out = pathlib.Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    for make in (first_light, with_horn):
        with wave.open(str(out / (make.__name__ + ".wav")), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(R)
            w.writeframes((make(sys.argv[1]).T * 32767).astype("<i2").tobytes())
