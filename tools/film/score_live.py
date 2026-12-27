#!/usr/bin/env python3
"""FIRST LIGHT, the big-room score: score.py, with a band in the room. Made for a television and speakers with a subwoofer.

One new idea carries it, the RAY HOOK: eight notes, one for each ray that strikes the shield (28 to 31.5 in film.js). It is heard gold at first, then dark
when the shield is attacked, then in the major when it heals, and the last time in the sunrise. Around it: a full kit and two guitarists, one on each side.

    python3 tools/film/score_live.py SOUNDFONT.sf2 OUTDIR"""
import subprocess
import sys
import tempfile
import wave

import numpy as np

import mido
import score as s
from score import BEAT, CUTS, R, TR_HITS, TR_LATE, b, boom, f, t

KIT, LEFT, RIGHT, LEAD = 900, 901, 902, 903
RAYS = (28, 28.5, 29, 29.75, 30, 30.5, 31, 31.5)
GOLD, DARK, WON = (74, 77, 81, 84, 82, 81, 79, 81), (74, 75, 81, 78, 82, 81, 79, 85), (74, 78, 81, 86, 83, 81, 79, 86)       # the hook: minor, the dark scale, major
K, SN, TL, TM, TH, HAT, OPEN, CRASH, CRASH2, RIDE, CHINA = 36, 38, 41, 45, 48, 42, 46, 49, 57, 51, 52
player = s.play


def kit(font, notes):
    """A drummer on the power kit: channel ten, a hair behind the beat, never two strokes alike."""
    rng = np.random.default_rng(7)
    ev = [(0., mido.Message("program_change", channel=9, program=16))]
    for key, at, _, loud in notes:
        w = b(at) + (rng.normal(.004, .003) if key == SN else rng.normal(0, .0025))
        v = int(np.clip(loud + rng.normal(0, 4), 1, 127))
        ev += [(max(0, w), mido.Message("note_on", channel=9, note=key, velocity=v)), (w + .12, mido.Message("note_off", channel=9, note=key))]
    ev.sort(key=lambda e: e[0])
    mid, tr, now = mido.MidiFile(ticks_per_beat=1000), mido.MidiTrack(), 0
    tr.append(mido.MetaMessage("set_tempo", tempo=1000000))
    for at, m in ev:
        tick = round(at * 1000)
        tr.append(m.copy(time=max(0, tick - now)))
        now = max(now, tick)
    mid.tracks.append(tr)
    with tempfile.TemporaryDirectory() as d:
        mid.save(d + "/a.mid")
        subprocess.run(["fluidsynth", "-niq", "-R", "0", "-C", "0", "-g", "0.6", "-r", str(R), "-F", d + "/a.wav", font, d + "/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        with wave.open(d + "/a.wav") as w:
            x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2).T / 32768
    out = np.zeros((2, t.size), np.float32)
    n = min(t.size, x.shape[1])
    out[:, :n] = x[:, :n]
    low = f("band", (45, 95), out, 2)                                                        # the kick has a chest, the snare has a crack, and the room is pressed together
    out = out + .7 * low + .35 * f("high", 4200, out, 1)
    return (np.tanh(out * 5) * .5 + out).astype(np.float32)


def amp(x, side):
    """A speaker cabinet and a hot valve: what makes a guitar sound like a wall."""
    m = f("high", 85, x.mean(0), 2)
    m = np.tanh(f("band", (110, 4800), m, 1) * 9) * .5 + .35 * f("band", (1800, 3600), m, 1)
    m = f("low", 5600, m, 3)
    return (np.array([m, m]) * np.array([[.95 if side < 0 else .16], [.16 if side < 0 else .95]])).astype(np.float32) if side else np.array([m, m], np.float32)


def play(font, program, notes, swell=None, bank=0):
    if program == KIT:
        return kit(font, notes)
    if program in (LEFT, RIGHT, LEAD):
        side = {LEFT: -1, RIGHT: 1, LEAD: 0}[program]
        x = player(font, 30 if program != RIGHT else 29, notes, swell)
        if side > 0:                                                                          # the second player is late by a breath, and not quite in tune
            n = np.arange(t.size)
            x = np.array([np.interp(n * 1.0009 - R * .011, n, c) for c in x])
        return amp(x / max(1e-6, np.abs(x).max()), side)
    return player(font, program, notes, swell, bank)


def power(rows, loud=112):
    return [(k + n, a, d, loud) for a, d, k in rows for n in (0, 7, 12)]


def rock(start, end, fill=True, loud=1.):
    """Straight ahead, twice as fast as the heart: kick on the beat, snare between, hats that breathe."""
    out = [(CRASH, start, .1, 118 * loud)]
    for a in np.arange(start, end - 1e-6, .25):
        q = round((a - start) * 4)
        out += [(HAT if q % 4 else OPEN, a, .1, (92 if q % 2 == 0 else 66) * loud)]
        if q % 4 == 0 or q % 8 == 3 or q % 8 == 6:
            out.append((K, a, .1, 122 * loud))
        if q % 4 == 2:
            out.append((SN, a, .1, 122 * loud))
    if fill:
        out = [n for n in out if n[1] < end - .5 or n[0] == K] + [(k, end - .5 + i * .0625, .1, (92 + i * 4) * loud) for i, k in enumerate((SN, SN, TH, TH, TM, TM, TL, TL))]
    return out


def half(start, end, loud=1.):
    """Half as fast: the size of a stadium."""
    out = []
    for i, a in enumerate(np.arange(start, end - 1e-6, 1)):
        out += [(K if i % 2 == 0 else SN, a, .1, 127 * loud), (RIDE, a, .1, 84 * loud), (RIDE, a + .5, .1, 70 * loud)]
        out += [(CRASH if i % 4 == 0 else CRASH2, a, .1, 112 * loud)] * (i % 2 == 0) + [(K, a + .75, .1, 108 * loud)] * (i % 2 == 0)
    return out


def hits(ats, loud=1.):
    return [(k, a, .1, v * loud) for i, a in enumerate(ats) for k, v in ((K, 127), (SN, 116), (CRASH if i % 2 else CRASH2, 108))]


def roll(start, end, lo=50, hi=124):
    ats = np.arange(start, end - 1e-6, .125)
    return [(SN, a, .1, lo + (hi - lo) * i / len(ats)) for i, a in enumerate(ats)]


old_parts, old_made = s.parts, s.made


def parts():
    P = old_parts()
    rays = lambda ats, keys, o, d, v: [(k + o, a, d, v) for a, k in zip(ats, keys)]  # noqa: E731
    # the shield is struck: the hook, in horns, bells and guitar, with the drummer on every ray
    kit_ = half(20, 28, .92) + roll(27, 28, 60, 118) + hits(RAYS) + roll(31.5, 32, 80, 127)
    P["hook horn"] = s.HORN, rays(RAYS, GOLD, 0, .46, 124), None, -10.5, .5
    P["hook bells"] = s.BELLS, rays(RAYS, GOLD, 0, 1.4, 108), None, -17, .7
    P["hook glass"] = s.GLOCK, rays(RAYS, GOLD, 12, 1, 112), None, -18, .7
    low = [(a, .42, k) for a, k in zip(RAYS, (38, 41, 45, 48, 46, 45, 43, 45))]
    dark = list(zip(TR_HITS, (.42,) * 7 + (.2,), (38, 39, 45, 42, 46, 45, 43, 49)))
    won = [(114, 1.4, 38), (115.5, 1.4, 43), (117, .9, 45), (118, 1.6, 38)]
    # a thousand risks: the wall of guitars, doubled, and a lead that climbs the dark scale
    risk = [(51, .42, 38), (51.5, .2, 38), (51.75, .2, 39), (52, .42, 38), (52.5, .2, 41), (52.75, .2, 39)] + [(c, .2, k) for c, k in zip(CUTS, (38, 39, 38, 41, 39, 38, 42, 43))]
    kit_ += [(CHINA, 51, .1, 120)] + [(K, a, .1, 116) for a in np.arange(51, 55.95, .125) if a < 53 and round(a * 8) % 8 in (0, 3, 4, 6) or a >= 53] + [(SN, a, .1, 124) for a in (51.5, 52.5)] + hits(CUTS)
    P["risk lead"] = LEAD, [(k, 53 + i * .125, .12, 104 + i) for i, k in enumerate((74, 75, 78, 79, 81, 79, 78, 75, 78, 79, 81, 82, 81, 79, 82, 85, 86, 85, 82, 81, 86, 87, 90, 91))], None, -17, .45
    # every day, harder to break: straight ahead, and it does not let go
    body = [(59 + i * .25, .22, 38) for i in range(6)] + [(60.5 + i * .25, .22, 41) for i in range(6)] + [(62 + i * .25, .22, 36) for i in range(6)] + [(63.5, .7, 43), (64.25, .22, 43), (64.5, .5, 45)]
    kit_ += rock(59, 65)
    P["body lead"] = LEAD, s.theme(59, 86, 112, .5, 4) + [(84, 62, .5, 112), (86, 62.5, .5, 112), (88, 63, .5, 114), (89, 63.5, .75, 118), (91, 64.25, .25, 118), (93, 64.5, .55, 124)], None, -14.5, .5
    P["body voices"] = s.CHOIR, s.chord((62, 69, 74), 59, 2.9, 104) + s.chord((60, 67, 72, 76), 62, 1.5, 108) + s.chord((62, 67, 71, 79), 63.5, 1.45, 118), None, -16, .7
    # the climb, and the stranger who is caught
    climb = [(83 + i * .25, .22, 43 if i < 6 else 46 if i < 10 else 45) for i in range(19)]
    kit_ += rock(83, 88) + [(CHINA, 90.1, .1, 124), (K, 90.1, .1, 127)]
    # attacked, broken, healed: the same hook, dark, then won
    kit_ += [(K, a, .1, 114) for a in np.arange(106, 109.5, .125)] + hits(TR_HITS) + half(114, 118, 1.) + hits((118, 118.5), .95)
    P["hook dark"] = s.HORN, rays(TR_HITS, DARK, 0, .46, 124), None, -11, .5
    P["hook dark bones"] = s.TROMB, rays(TR_HITS, DARK, -24, .42, 122), None, -12.5, .4
    P["hook won"] = s.BRASS, rays(TR_LATE, WON, 0, .4, 122), None, -12.5, .55
    P["hook won bells"] = s.BELLS, rays(TR_LATE, WON, 0, 1.4, 108), None, -16.5, .8
    # what it is made of: a march, then the anthem
    kit_ += [(K, a, .1, 112) for a in np.arange(131, 134, .5)] + roll(131, 134, 46, 120) + half(134, 137.4, 1.)
    anthem = [(134, 1.4, 38), (135.5, .95, 43), (136.5, 1.3, 38)]
    # everyone, then the sun: the last time the hook is heard, slow, over everything
    kit_ += [(TL, a, .1, 74 + 4 * (a - 153)) for a in np.arange(153, 159.9, .5)] + roll(157, 159.9, 40, 122) + half(164, 169.5, .92) + [(CRASH, 169.5, .1, 120), (K, 169.5, .1, 120)]
    crowd = [(153, 1.9, 43), (155, 1.9, 40), (157, 2.8, 45)]
    dawn = [(164, 1.95, 38), (166, 1.95, 43), (168, 1.45, 45), (169.5, 3.6, 38)]
    P["hook dawn"] = s.BELLS, [(k, 166 + i * .5, 2, 104) for i, k in enumerate(WON)], None, -17, .85
    wall = power([(24 + i * .25, .22, 41 if i < 8 else 36) for i in range(16)], 104) + power(low + risk + body + climb + dark + won + anthem + crowd + dawn)
    P["wall left"], P["wall right"] = (LEFT, wall, None, -11.5, .3), (RIGHT, wall, None, -11.5, .3)
    P["kit"] = KIT, kit_, None, -8.5, .3
    for quiet in ("risk guitar", "siege guitar", "shield guitar", "climb guitar", "guard guitar", "heal guitar"):         # the wall takes their place, they stay as its body
        P[quiet] = (*P[quiet][:3], P[quiet][3] - 5, P[quiet][4])
    return P


def ray(at, key, size, place):
    """A ray crosses the room and strikes: a bright line that falls, then the shield rings its note."""
    q, on = np.clip(t - b(at), 0, None), t >= b(at)
    s_ = np.clip(1 + (t - b(at)) / .34, 0, 1) * (t < b(at))
    hz = 440 * 2 ** ((key - 69) / 12)
    beam = np.sin(2 * np.pi * np.cumsum(hz * (6 - 4.5 * s_)) / R) * s_ ** 4 * .35
    ringing = sum(np.sin(2 * np.pi * hz * m * q + m) * np.exp(-q * k) * g for m, k, g in ((1, 1.6, .6), (2, 2.1, .5), (3.01, 3., .28), (4.2, 4.5, .2), (6.8, 8, .12))) * on * (1 - np.exp(-q * 1200))
    p0 = np.clip(place * (1 - s_) * 1.4, -1, 1)
    y = beam + ringing + f("high", 3000, s.rng.normal(size=t.size) * np.exp(-q * 45) * on, 1) * .4
    return np.array([y * np.sqrt(np.clip(.5 - p0 / 2, 0, 1)), y * np.sqrt(np.clip(.5 + p0 / 2, 0, 1))]) * size


def made():
    M = old_made()
    side = (.9, -.9, .4, -.5, .7, -.8, .2, 0)
    M["rays"] = lambda: (sum(ray(a, k, 1, p) for a, k, p in zip(RAYS, GOLD, side)) + sum(boom(a, .8, 41, 1.1) for a in RAYS), -10, .5, .4)
    M["rays, dark"] = lambda: (sum(ray(a, k, 1, p) for a, k, p in zip(TR_HITS, DARK, side)), -13, .4, .45)
    M["rays, won"] = lambda: (sum(ray(a, k, 1, p) for a, k, p in zip(TR_LATE, WON, side)), -14, .6, .5)
    M["808, more"] = lambda: (s.deep(((20, 1.9, 26), (22, 1.9, 22), (24, 1.4, 29), (26, 1.4, 24), *((a, .42, k - 12) for a, k in zip(RAYS, (38, 41, 45, 48, 46, 45, 43, 45))), (134, 1.4, 26), (164, 1.9, 26), (166, 1.9, 31), (168, 1.4, 33), (169.5, 3, 26))), -13, .06, .05)
    M["up to it"] = lambda: (s.sweep(48.6, 51, 1, 200, 7600, 2.6, .012) + s.sweep(57.4, 59, 1, 240, 8000, 2.8, .012) + s.sweep(81.6, 83, .8, 300, 7000, 2.6, .012) + s.sweep(104.2, 106, .9, 160, 6000, 2.4, .012), -14, .5, .6)
    return M


s.play, s.parts, s.made = play, parts, made
if __name__ == "__main__":
    s.main(sys.argv[1], sys.argv[2])
    print("beat", BEAT)
