#!/usr/bin/env python3
"""FIRST LIGHT, the score: the sound of the opening, played by recorded instruments (grand piano, strings, choir, horns, trombones, harp, timpani, tanpura drone and a flute).
The notes are ours. The instruments are MuseScore_General (S. Christian Collins, from FluidR3 by Frank Wen and others; MIT, with a public
domain Splendid grand piano), Debian package musescore-general-soundfont-lossless: any use is allowed. It is timed to the film
(tools/first_light_film.py): the phrase settles as the sun breaks (SUN seconds), three harp notes light the three points, and the last of it rings on into the app.

    python3 tools/first_light_score.py SOUNDFONT.sf2 OUTDIR     needs fluidsynth, mido, numpy, scipy
Then: ffmpeg -i OUTDIR/homage.wav -c:a libmp3lame -b:a 112k first-light.mp3
"""
import pathlib
import subprocess
import sys
import tempfile
import wave

import mido
import numpy as np
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

R, SUN, LONG = 44100, 1.35, 7.8
GRAND, HARP, STRINGS, SLOW, CHOIR, HUM, TROMBONE, HORN, TIMPANI, CELLO, BASSES = 0, 46, 48, 49, 52, 53, 57, 60, 47, 42, 43
FLUTE, SITAR, TRUMPET, TUBA = 73, 104, 56, 58
KIT = 48                                                                           # the orchestra's own drums and cymbals
t = np.arange(int(R * LONG)) / R
rng = np.random.default_rng(4)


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


S = SUN - .10                                                                      # bows and breath speak a moment late: they start a moment early
TURN, HOME = SUN + .92, SUN + 1.84                                                 # the harmony moves on twice after the sunrise: away, and home


def level(x, db):
    """A fader: each section is first brought to the same strength (its loudest third of a second), then set where the conductor wants it."""
    p = np.convolve((x ** 2).mean(0), np.ones(R // 3) / (R // 3), "same").max() ** .5
    return x * (10 ** (db / 20) / (p + 1e-9)) * .1


def chorale(f, program, voices, loud, swell, lead=.10, hold=.10):
    """A section sings three chords; every voice moves by the smallest step it can, as in a hymn."""
    notes = []
    for a, b, c in voices:
        ends = ((SUN, TURN), (TURN, HOME), (HOME, LONG))
        line = [(k, *e) for k, e in zip((a, b, c), ends)]
        while line:                                                                # a note that stays is held, not struck again
            k, start, end = line.pop(0)
            while line and line[0][0] == k:
                end = line.pop(0)[2]
            notes.append((k, start - lead, end - start + hold, loud))
    return play(f, program, notes, swell)


def mix(x):
    x = narrow(x, .5)
    return master(x + .46 * narrow(hall(x, 4.0), .8))


def symphony(f, full=True):
    return mix(symphony_dry(f, full))


def symphony_dry(f, full=True):
    """Owner 2026-12-25: the grand piano, the voices and the last quiet version together, as a great symphony orchestra would do it, with the dignity of
    an anthem (its qualities, never its tune). A piano climbs D, A, E over humming voices; the sun breaks and everyone enters on D major; the
    harmony moves on to G and comes home, while violins and voices carry one simple line: F sharp, up to B, and down to A."""
    grow = ((0, 10), (.7, 36), (SUN - .08, 112), (SUN + .1, 30))
    arc = ((0, 80), (SUN, 104), (SUN + .28, 112), (TURN - .05, 84), (HOME - .1, 100), (HOME + .3, 127), (HOME + .8, 108), (HOME + 1.7, 60), (LONG, 20))
    # night
    x = level(soften(play(f, GRAND, [(62, .08, 5, 60), (69, .50, 5, 66), (76, .92, SUN - .93, 72)]), 6000), -9)
    x += level(soften(play(f, HUM, [(43, 0, SUN + .05, 80), (50, 0, SUN + .05, 80), (59, .2, SUN - .15, 76)], grow), 2600), -9)
    x += level(soften(play(f, SLOW, [(43, 0, SUN + .05, 80), (50, 0, SUN + .05, 80), (62, .3, SUN - .25, 76)], grow), 3000), -9)
    # sunrise: the ground
    x += level(soften(soften(play(f, GRAND, [(26, SUN, 5, 96), (38, SUN, 5, 100), (31, TURN, 5, 76), (43, TURN, 5, 80), (26, HOME, 5, 100), (38, HOME, 5, 104)]), 900), 1600), -5)
    x += level(soften(play(f, GRAND, [(57, SUN, 5, 86), (62, SUN, 5, 80), (66, SUN, 5, 82), (78, SUN, 5, 92), (83, TURN, 5, 84), (74, TURN, 5, 74), (69, HOME, 5, 84), (81, HOME, 5, 92)]), 6000), -7)
    x += level(soften(chorale(f, BASSES, [(38, 43, 38)], 100, arc), 900), -6)
    x += level(soften(chorale(f, CELLO, [(50, 55, 50)], 96, arc), 2200), -8)
    # strings: warm in the middle, one line on top
    x += level(soften(chorale(f, SLOW, [(57, 59, 57), (62, 62, 62), (66, 67, 66)], 92, arc), 3600), -4)
    x += level(soften(chorale(f, STRINGS, [(66, 71, 69), (78, 83, 81)], 100, arc, .05), 5200), -3)
    # voices and brass: a chorale
    x += level(soften(chorale(f, CHOIR, [(50, 50, 50), (57, 59, 57), (62, 62, 62), (66, 71, 69)], 104, arc, .12), 4200), -3)
    x += level(soften(chorale(f, HORN, [(50, 55, 50), (57, 59, 57), (62, 62, 66)], 92, arc, .03), 2400), -6 if full else -10)
    if full:
        x += level(soften(chorale(f, TROMBONE, [(38, 43, 38), (45, 50, 45)], 84, arc, .02), 1500), -9)
        roll = [(38, at, .3, int(20 + 62 * ((at - .55) / (SUN - .55)) ** 1.6)) for at in np.arange(.55, SUN - .06, .062)]
        x += level(soften(play(f, TIMPANI, roll + [(38, SUN, 2, 108), (43, TURN, 2, 60), (45, HOME - .23, .22, 54), (38, HOME, 3, 100)]), 2400), -7)
        x += level(soften(play(f, KIT, [(49, SUN, 3, 60), (49, HOME, 4, 72)], channel=9), 5000), -17)
    # the three points
    x += level(play(f, HARP, [(81, SUN + .16, 3, 70), (86, SUN + .46, 3, 66), (90, SUN + .76, 3, 62)]), -13)
    return x


def tanpura(f):
    """The drone under all Indian music: Pa, Sa, Sa, low Sa, plucked softly and left to ring."""
    return play(f, SITAR, [(k, at, 4, v) for k, at, v in ((45, .02, 52), (50, .36, 54), (50, .70, 56), (38, 1.02, 60), (45, SUN + .5, 44), (50, SUN + .95, 44), (50, SUN + 1.4, 42), (38, SUN + 1.84, 50))])


def grander(f):
    """The full width of the stage, for the way home to the last chord: violins an octave higher, high voices, a warm row of trumpets, the tuba below,
    and a roll and a cymbal that rise like a wave and break exactly on the chord. Wider and taller, not louder."""
    late = ((0, 20), (SUN, 60), (TURN, 72), (HOME - .1, 104), (HOME + .35, 127), (HOME + .9, 106), (HOME + 1.7, 56), (LONG, 10))
    x = level(soften(chorale(f, STRINGS, [(90, 95, 93), (81, 86, 86)], 92, late, .06), 5600), -9)
    x += level(soften(chorale(f, CHOIR, [(74, 74, 78), (78, 79, 81)], 96, late, .12), 4600), -7)
    x += level(soften(play(f, TRUMPET, [(k, HOME, 2.2, 82) for k in (62, 66, 69, 74)], late), 2300), -11)
    x += level(soften(chorale(f, TUBA, [(38, 43, 38)], 92, late, .03), 900), -9)
    start = HOME - .72
    roll = [(38, at, .3, int(16 + 74 * ((at - start) / .72) ** 1.7)) for at in np.arange(start, HOME - .05, .058)]
    x += level(soften(play(f, TIMPANI, roll), 2400), -10)
    crash = play(f, KIT, [(49, .05, 3, 84)], channel=9)
    n, end = int(R * .95), int(R * HOME)
    wave_in = np.zeros_like(crash)
    wave_in[:, end - n:end] = crash[:, int(R * .05):int(R * .05) + n][:, ::-1] * np.linspace(0, 1, n) ** 1.5      # the same cymbal, played backwards: a wave drawing in
    x += level(soften(wave_in, 4200), -21) + level(soften(play(f, KIT, [(49, HOME, 4, 78)], channel=9), 4600), -18)
    return x


def homage(f):
    """Owner 2026-12-25: something of India's anthem, subtly. Its tune may not be used in a product, nor cut short, so none of it is here. What is here is
    the family it comes from: raga Alhaiya Bilawal, a drone, and a bamboo flute that turns once through the raga's own colour (Pa Dha ni Dha
    Pa, with the softened ni) far behind the orchestra. The turn is a common phrase of the raga, not a line of the anthem."""
    x = symphony_dry(f) + grander(f)
    t = np.arange(x.shape[1]) / R
    x = x * 10 ** (np.interp(t, (0, SUN + .3, TURN, HOME - .25, HOME + .02, HOME + 1.2, LONG), (-1, -1, -3.5, -3, 1, 0, 0)) / 20)      # the conductor holds back, so the last chord opens
    x += level(soften(tanpura(f), 3800), -17)
    a = HOME + .62                                                                 # after the last chord has landed, as the app appears
    turn = [(81, a, .34, 62), (83, a + .30, .30, 66), (84, a + .56, .40, 70), (83, a + .92, .34, 64), (81, a + 1.22, 2.2, 62)]
    x += level(soften(play(f, FLUTE, turn, ((0, 60), (a, 70), (a + .7, 112), (a + 1.3, 90), (LONG, 10))), 3600), -11.5)
    return mix(x)


def symphony_soft(f):
    return symphony(f, full=False)


if __name__ == "__main__":
    out = pathlib.Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    for make in (homage, symphony, symphony_soft):
        with wave.open(str(out / (make.__name__ + ".wav")), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(R)
            w.writeframes((make(sys.argv[1]).T * 32767).astype("<i2").tobytes())
