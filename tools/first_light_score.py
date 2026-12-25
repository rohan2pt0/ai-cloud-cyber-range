#!/usr/bin/env python3
"""FIRST LIGHT, the score: the sound of the opening. One gesture, not a tune: a resting heart, one wide chord that opens like light, and a few voices.

It is drawn from the film (tools/first_light_film.py). The heart beats 65 times a minute, a resting pulse, so that one beat falls as the sun breaks (SUN)
and one as the app arrives (HOME). The brightness of the sound follows the light measured in the film's own frames (LIGHT). The three points under the
name each light on a soft note, from left to right. The page's light beats with the heart (gmoBeat in guiding-map/index.html).
Why one gesture: the openings people love are one (two knocks and a bloom; one wide chord), and little of this lies between 2 and 5 kHz, where sounds grate.

The notes are ours; heart, chord and bass are made here from sine waves. The recorded piano, strings and voices are MuseScore_General (S. Christian
Collins, from FluidR3 by Frank Wen and others; MIT, with a public domain Splendid grand piano), Debian package musescore-general-soundfont-lossless.

    python3 tools/first_light_score.py SOUNDFONT.sf2 OUTDIR     needs fluidsynth, mido, numpy, scipy
Then: ffmpeg -i OUTDIR/first_light.wav -t 7.4 -c:a libmp3lame -b:a 112k first-light.mp3
"""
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

R, SUN, LONG = 44100, 1.35, 7.8
PULSE = .92                                                                        # one heartbeat to the next: 65 a minute
HOME = SUN + 2 * PULSE                                                             # the app arrives
GRAND, SLOW, CHOIR, HUM = 0, 49, 52, 53
t = np.arange(int(R * LONG)) / R
rng = np.random.default_rng(4)
# (second, mean light of the picture 0-255): measured in the film's frames to 2.8 s, then the flood of light as the scene melts into the app
LIGHT = ((0, 7), (.6, 8), (1.0, 10), (1.3, 11), (1.4, 18), (1.5, 27), (1.7, 29.5), (2.1, 32.5), (2.8, 35), (HOME, 36), (HOME + .45, 50), (HOME + 1.4, 34), (HOME + 2.6, 17), (LONG, 7))


def play(font, program, notes, swell=(), channel=0):
    """One player: notes are (key, start, length, loudness 1-127); swell is (second, 0-127) for how the bow or breath grows."""
    ev = [(0., mido.Message("program_change", program=program, channel=channel)), (0., mido.Message("control_change", control=7, value=110, channel=channel))]
    ev += [(at, mido.Message("control_change", control=11, value=int(v), channel=channel)) for at, v in curve(swell)] if swell else []
    for key, at, length, loud in notes:
        ev += [(at, mido.Message("note_on", note=key, velocity=loud, channel=channel)), (at + length, mido.Message("note_off", note=key, velocity=30, channel=channel))]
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
    """Nothing is distorted: only the few loudest instants (a drum stroke) are eased down, a hair before they come, so the body can be full."""
    x = sosfilt(butter(2, 38, btype="high", fs=R, output="sos"), x)
    x = band(band(band(x, 330, -2.5, .8), 2900, -2.5, .9), 7500, 4., .6)
    x = x * (np.cos(np.clip((t - (LONG - 2.6)) / 2.6, 0, 1) * np.pi) * .5 + .5)
    x = x / np.abs(x).max()
    top = np.abs(x).max(0)
    want = np.minimum(1, .74 / np.maximum(maximum_filter1d(top, int(R * .012)), 1e-6))
    ease = uniform_filter1d(minimum_filter1d(want, int(R * .09)), int(R * .09))
    x = x * ease
    return x / np.abs(x).max() * .75                                                # 2.5 dB of air above the loudest instant


def level(x, db):
    """A fader: each section is first brought to the same strength (its loudest third of a second), then set where the conductor wants it."""
    p = uniform_filter1d((x ** 2).mean(0), R // 3, mode="constant").max() ** .5
    return x * (10 ** (db / 20) / (p + 1e-9)) * .1


def slow(*points):
    """An envelope without corners."""
    return uniform_filter1d(np.interp(t, *zip(*points)), int(R * .05), mode="nearest")


def glow(low, high):
    """How far a voice's overtones are open, in Hz, second by second: the light of the picture."""
    return low + (high - low) * (slow(*LIGHT) - 7) / 28


def warm(key, amp, cut, voices=5, spread=7., glide=0.):
    """A warm, slowly drifting voice: a few copies a hair apart, their overtones opened and closed by one gentle filter. No digital edge."""
    out, base = np.zeros((2, t.size)), 440 * 2 ** ((key - 69) / 12)
    on = np.flatnonzero(amp > 1e-4)
    part = slice(on[0], on[-1] + 1)
    now, open_to = t[part], cut[part] * 1.7
    for v in range(voices):
        place = v / (voices - 1) * 2 - 1
        cents = place * spread + 1.6 * np.sin(2 * np.pi * (.11 + .05 * v) * now + rng.uniform(0, 6)) + 100 * (glide[part] if np.ndim(glide) else glide)
        turn = 2 * np.pi * np.cumsum(base * 2 ** (cents / 1200)) / R + rng.uniform(0, 6)
        s = sum(np.sin(n * turn + rng.uniform(0, .6)) / n ** 1.15 / (1 + (n * base / open_to) ** 2.2) for n in range(1, int(min(28, 5200 / base)) + 1)) * amp[part]
        side = (.5 + .32 * place) * np.pi / 2
        out[:, part] += np.array([s * np.cos(side), s * np.sin(side)])
    return out / voices


def beat(at, size):
    """A heartbeat: felt in the chest on headphones; its warm skin, above 140 Hz, lets a phone's small speaker tell it too."""
    s, on = np.clip(t - at, 0, None), t >= at
    turn, start = 2 * np.pi * np.cumsum((47 + 52 * np.exp(-s * 26)) * on) / R, 1 - np.exp(-s * 400)
    x = sum(a * np.sin(n * turn) * np.exp(-s * fade) for n, a, fade in ((1, 1., 6.5), (2, .5, 10), (4, .6, 14), (6, .3, 18)))
    skin = sosfilt(butter(2, (140, 520), btype="band", fs=R, output="sos"), rng.normal(size=t.size)) * np.exp(-s * 34)
    return np.tile((x + 1.6 * skin) * start * on * size, (2, 1))


def bloom(x, end, length):
    """The room heard backwards: a chord's own echo, reversed, so that it gathers out of silence and arrives exactly at end."""
    wet, n, e, y = hall(x, length * 1.5), int(R * length), int(R * end), np.zeros_like(x)
    first = int(np.argmax(np.abs(x).max(0) > np.abs(x).max() * .02)) + int(.05 * R)
    m = min(n, e)
    y[:, e - m:e] = wet[:, first:first + n][:, ::-1][:, n - m:] * np.linspace(0, 1, m) ** 1.3
    y[:, e - 60:e] *= np.linspace(1, 0, 60)
    return y


def pan(x, place):
    """Set a sound where its picture is: -1 left, 0 middle, 1 right."""
    return x.mean(0) * np.array([[1 - .5 * max(0, place)], [1 + .5 * min(0, place)]])


def first_light(f):
    """Owner 2026-12-25: the heartbeat, the one wide chord and the voices together, mapped to the animation."""
    arc = ((0, 0), (.15, 10), (SUN - .05, 84), (SUN + .3, 104), (HOME - .2, 104), (HOME + .45, 124), (HOME + 1.4, 92), (HOME + 2.8, 18), (LONG, 0))
    late = HOME + 2.7
    both = [(50, SUN - .1, late - SUN, 98), (62, SUN - .1, late - SUN, 92)]                                                   # D holds through both chords
    parts = dict(
        gather=(GRAND, [(k, .05, 4, 90) for k in (50, 55, 62, 67, 74)]),
        # the sun: both hands as wide as they reach, struck once. Home: the same reach, the third on top
        struck=(GRAND, [(k, SUN, 5, v) for k, v in ((31, 96), (38, 100), (50, 80), (59, 76), (62, 74), (69, 76), (74, 88))]
                + [(k, HOME, 5, v) for k, v in ((26, 100), (38, 104), (50, 82), (57, 80), (66, 78), (69, 76), (78, 94))]),
        points=(GRAND, [(69, SUN + .16, 3, 62), (74, SUN + .46, 3, 60), (78, SUN + .76, 3, 58)]),
        # a person hums a sunrise: A, up to D, up to F sharp; others join when the light comes
        hum=(HUM, [(57, .15, SUN - .25, 96), (62, SUN - .12, 1.86, 104), (66, HOME - .12, 3, 112)], arc),
        choir=(CHOIR, both + [(k, SUN - .1, 1.9, v) for k, v in ((55, 90), (59, 84), (74, 98))] + [(k, HOME - .12, late - HOME, v) for k, v in ((57, 96), (66, 92), (69, 84), (78, 104))], arc),
        strings=(SLOW, both + [(k, SUN - .1, 1.9, 88) for k in (55, 67, 71)] + [(k, HOME - .1, late - HOME, 92) for k in (57, 66, 69, 74)], arc))
    with ThreadPoolExecutor(4) as pool:
        p = dict(zip(parts, pool.map(lambda a: play(f, *a), parts.values())))
    pulse = ((SUN - PULSE - .30, .34), (SUN - PULSE, .52), (SUN - .30, .62), (SUN, 1.), (SUN + PULSE - .30, .42), (SUN + PULSE, .60), (HOME - .30, .66), (HOME, 1.), (HOME + PULSE - .30, .20), (HOME + PULSE, .30))
    heart = level(sum(beat(at, size) for at, size in pulse), -1.5)
    x = np.zeros((2, t.size))
    # the wide chord: leaning (G over D) while the sun climbs, at rest (D) when the app is there
    lean = slow((0, 0), (SUN - .03, 0), (SUN + .07, 1), (HOME - .1, 1), (HOME + .25, 0), (LONG, 0))
    rest = slow((0, 0), (HOME - .14, 0), (HOME + .10, 1), (HOME + .8, .95), (HOME + 2.2, .4), (HOME + 4, 0), (LONG, 0))
    x += level(sum(warm(k, lean * w, glow(320, 2100)) for k, w in ((38, 1), (45, .8), (50, .8), (55, .7), (59, .6), (62, .5), (67, .42), (69, .3), (74, .26))), -3)
    x += level(sum(warm(k, rest * w, glow(320, 2100), spread=8.) for k, w in ((26, .7), (38, 1), (45, .8), (50, .8), (57, .7), (62, .55), (66, .55), (69, .4), (74, .3), (78, .28))), 0)
    x += level(warm(38, slow((0, 0), (.3, .12), (SUN - .1, .8), (SUN + .1, 0), (LONG, 0)), glow(250, 900), glide=slow((0, -5), (.55, -5), (SUN - .05, 0), (LONG, 0))), -9)      # the ground rises to meet it
    x += level(bloom(soften(soften(p["gather"], 3800), 8400), SUN, 1.25), -7)
    x += level(soften(soften(p["struck"], 4600), 9500), -4)
    first = int(R * (SUN + .02))
    for place, at in ((-1, SUN + .16), (0, SUN + .46), (1, SUN + .76)):                                                    # each point's note, where the point is
        gate = np.clip((t - at + .01) / .01, 0, 1) * np.clip((at + .29 - t) / .03, 0, 1) if place < 1 else np.clip((t - at + .01) / .01, 0, 1)
        note = soften(soften(p["points"], 3600), 7000) * gate
        x += pan(note, place * .6) * 10 ** (-15 / 20) * .1 / (np.sqrt((p["points"][:, first:first + R // 2] ** 2).mean()) + 1e-9)
    # the ray across the horizon: a breath of air that opens to both sides
    air = np.array([sosfilt(butter(2, (700, 2600), btype="band", fs=R, output="sos"), rng.normal(size=t.size)) for _ in range(2)])
    x += level(air * slow((0, 0), (SUN - .5, 0), (SUN - .02, .5), (SUN + .35, 1), (SUN + 1.4, 0), (LONG, 0)), -21)
    x += level(soften(p["hum"], 4200), -5) + level(soften(p["choir"], 4600), -3) + level(soften(p["strings"], 3000), -9)
    x = x * 10 ** (slow((0, 0), (SUN + .3, 0), (SUN + PULSE, -1.5), (HOME - .1, -2), (HOME + .05, .5), (HOME + .45, 2), (LONG, 1)) / 20)                 # held back a little, so that arriving feels like arriving
    x = narrow(x, .7)
    x += .55 * narrow(hall(x, 5.2), .9)
    for at, size in pulse:                                                             # everyone breathes with the heart, the room too; not where all strike together
        if size == 1:
            continue
        s = t - at
        x *= 1 - .5 * size ** .5 * np.where(s < 0, np.clip(1 + s / .05, 0, 1), np.exp(-np.clip(s - .02, 0, None) / .13))
    x = band(band(band(x + heart + .2 * narrow(hall(heart, 2.5), .9), 3200, -1.5, .8), 1500, 3., .5), 130, -4, .6)
    return master(sosfilt(butter(2, 9000, fs=R, output="sos"), x))


if __name__ == "__main__":
    out = pathlib.Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out / "first_light.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(R)
        w.writeframes((first_light(sys.argv[1]).T * 32767).astype("<i2").tobytes())
