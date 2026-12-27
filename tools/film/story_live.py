"""How it was built, the big-room score: the orchestra of tools/story_score.py, with First Light's band, drums and ray hook around it.

    python3 tools/film/story_live.py SOUNDFONT.sf2 OUT.wav"""
import sys
from pathlib import Path

import numpy as np

sys.path[:0] = [str(Path(__file__).parent), str(Path(__file__).parents[1])]
import score as s

SECS = 76.
s.BEAT, s.LONG = 60 / 84, SECS
s.t = np.arange(int(s.R * SECS)) / s.R
import first_light_score as o  # noqa: E402
import score_live as L  # noqa: E402

o.R = s.R
import story_score as o_  # noqa: E402

at = lambda bar, x=0.: bar * 4 + x  # noqa: E731   in beats
P5 = L.power


def band(font):
    kit, wall, lead = [], [], []
    # 0-2, the worry: a heart, the machine's low call, then the ground goes
    M = {"heart": (sum(s.heart(a, .6 + .04 * a) for a in range(1, 8)), -11, .12),
         "call": (s.braam(.02, 2.4, 38, 1.) + s.braam(8, 2.2, 34, .9), -12, .4),
         "first": (s.boom(.02, 1.4, 31, 4) + s.boom(8, 1., 33, 3), -8, .35),
         "taken": (s.shimmer(((4, 0), (7.4, .8), (11.5, .7), (12, 0), (SECS, 0)), 1, [61, 64, 68, 70, 73], 80, True), -23, .7)}
    # 3-5, SecuRAX is built: six parts light up, each with its own note, over hand drums and an 808
    six = list(zip(range(13, 19), (74, 77, 81, 84, 82, 86)))
    M["six rays"] = sum(L.ray(a, k, 1, p) for (a, k), p in zip(six, (.8, -.8, .5, -.5, .2, 0))), -12, .5
    M["hands"] = s.groove(12, 22.5, "dha . . te ge . na te . te ge . dha . na ta".split(), .7, .35) + s.tihai(24, .083333, "dha te na ta".split(), 1.1), -13, .25
    M["808 a"] = s.deep(((12, 3.6, 24), (16, 3.6, 29), (20, 3.8, 26))), -13, .05
    M["up a"] = s.sweep(21.5, 24, 1, 200, 7600, 2.6, .012), -14, .5
    kit += [(L.K, a, .1, 110) for a in (12, 14.5, 16, 18.5, 20, 22.5)] + [(L.HAT, a, .1, 62 + (a - 12) * 3) for a in np.arange(14, 23.5, .5)] + L.roll(22.5, 24, 60, 124)
    # 6-8, the guard: something throws itself at the door. The dark scale, two guitars, and a blow for each private thing that is taken back
    riff = (38, 38, 39, 38, 41, 39, 38, 42)
    wall += [(24 + i * .5, .42 if i % 4 == 0 else .3, riff[i % 8] + (0, 0, 5)[int(i // 8)]) for i in range(24)]
    kit += [(L.CHINA, 24, .1, 122)] + [(L.K, a, .1, 118) for a in np.arange(24, 35.9, .5)] + [(L.K, a + .25, .1, 104) for a in np.arange(32, 35.9, .5)]
    kit += [(L.SN, a, .1, 124) for a in range(25, 36, 2)] + [(L.HAT, a, .1, 88) for a in np.arange(24, 36, .5)] + L.hits((26, 28, 30)) + [(k, 35 + i * .125, .1, 100 + i * 3) for i, k in enumerate((L.SN, L.SN, L.TH, L.TH, L.TM, L.TM, L.TL, L.TL))]
    M["thrown"] = sum(s.clang(a, 1, p) for a, p in ((26, .8), (28, -.8), (30, .1), (33, -.6), (34, .7))), -11, .4
    M["blades"] = sum(s.sweep(a - .3, a, .8, 900, 7600, 3., .012, (-.8, .8)) for a in (26, 28, 30)), -14, .3
    M["dark rays"] = sum(L.ray(a, k, 1, p) for a, k, p in ((26, 74, .8), (28, 75, -.8), (30, 81, .3), (32, 78, -.5), (33, 82, .5), (34, 85, 0))), -13, .45
    M["808 b"] = s.deep([(24 + i * 2, 1.8, (26, 26, 27, 26, 31, 32)[i]) for i in range(6)]), -11.5, .05
    M["dhol"] = s.groove(24, 34.5, "dha . ta te ge na ta . dha te ta na ge ge ta ta".split(), .9, .3) + s.tihai(36, .083333, "dha te na ta".split(), 1.2), -12, .25
    # 9-11, the real question: nearly nothing. The tanpura, one heart.
    M["evening"] = s.tanpura(36, 47) * s.env((35.8, 0), (37, 1), (45, 1), (48.5, 0), (SECS, 0)), -21, .5
    M["one heart"] = sum(s.heart(a, .7) for a in (36, 38, 40, 42, 44, 46)), -13, .12
    M["up b"] = s.sweep(44.5, 48, 1, 160, 7200, 2.6, .012), -14, .5
    # 12-14, the Life OS: it opens
    wall += [(48, 3.8, 34), (52, 3.8, 41), (56, 2.9, 36)]
    kit += L.half(48, 58, .84) + L.roll(58, 60, 60, 124)
    M["808 c"] = s.deep(((48, 3.6, 22), (52, 3.6, 29), (56, 3.8, 24))), -13, .05
    M["open"] = s.boom(48, 1.2, 34, 3.4) + s.shimmer(((47.9, 0), (48, 1), (52, .4), (60, 0), (SECS, 0)), 1, [62, 65, 69, 74, 77, 81], 110) * .5, -9, .5
    # 15-17, harder to break: straight ahead
    wall += [(60 + i * .5, .42, 34 + 12 if i < 8 else 41 if i < 16 else 36) for i in range(24)]
    kit += [(k, 60 + (a - 60) * 2, d, v) for k, a, d, v in L.rock(60, 66)]
    lead += [(k + 24, 60 + x, n * .98, 114) for x, n, k in o_.ASK]
    M["808 d"] = s.deep([(60 + i, .9, (22, 22, 22, 22, 29, 29, 29, 29, 24, 24, 24, 24)[i]) for i in range(12)]), -13, .05
    M["shield"] = sum(L.ray(60 + i, k, 1, p) for i, (k, p) in enumerate(zip((74, 77, 81, 82, 81, 84, 89, 88, 79, 84, 88, 91), (-.9, .5, -.2, .8, -.8, .3, -.6, .6, -.9, .7, .1, -.3)))), -12.5, .45      # one ray a beat, as the picture shows
    M["claps"] = s.clap(range(61, 72, 2)), -17, .35
    # 18-20, the rules: four pillars land, and each one is a ray; then it all runs uphill
    gold = tuple(zip((72, 74, 76, 78), (74, 77, 81, 86)))
    M["pillars"] = sum(L.ray(a, k, 1.2, p) + s.boom(a, 1., 38, 1.6) for (a, k), p in zip(gold, (.8, -.8, .4, 0))), -9, .5
    wall += [(a, 1.6, k) for (a, _), k in zip(gold, (34 + 12, 34 + 12, 41, 41))] + [(80 + i * .25, .22, 45 if i % 4 else 46) for i in range(11)]
    kit += L.hits((72, 74, 76, 78)) + [(L.TL, a, .1, 90 + (a - 72) * 3) for a in np.arange(72.5, 80, .5)] + L.roll(80, 82.8, 60, 127) + [(L.K, a, .1, 110) for a in np.arange(80, 82.8, .5)]
    M["up d"] = s.sweep(79, 82.85, 1, 140, 8200, 2.4, .012), -12, .6
    # 21-23, first light: everyone, half as fast, as big as it gets; the hook in the major, over the top
    wall += [(84, 3.9, 38), (88, 3.9, 43), (92, 3.8, 38)]
    kit += L.half(84, 95, 1.) + [(k, 95 + i * .125, .1, 100 + i * 3) for i, k in enumerate((L.SN, L.SN, L.TH, L.TH, L.TM, L.TM, L.TL, L.TL))] + L.hits((96,), 1.)
    M["sun"] = s.boom(84, 1.5, 36.7, 5) + s.boom(88, .8, 34, 3) + s.boom(92, .9, 36.7, 3) + s.boom(96, 1.4, 36.7, 5), -6.5, .4
    won = tuple(zip((88, 88.5, 89, 89.75, 90, 90.5, 91, 91.5), L.WON))
    M["won"] = sum(L.ray(a, k, 1, 0) for a, k in won), -13, .6
    M["808 e"] = s.deep(((84, 3.6, 26), (88, 3.6, 31), (92, 3.6, 26), (96, 3, 26))), -12.5, .05
    M["last hands"] = s.groove(84, 94, "dha . ta te ge na ta te".split(), .8, .3) + s.tihai(96, .083333, "dha te na ta".split(), 1.3), -13, .3
    parts = {"kit": (L.play(font, L.KIT, kit), -8, .28), "lead": (L.play(font, L.LEAD, lead), -15, .5),
             "left": (L.play(font, L.LEFT, P5(wall)), -11.5, .3), "right": (L.play(font, L.RIGHT, P5(wall)), -11.5, .3),
             "hook horns": (L.play(font, s.HORN, [(k, a, .46, 124) for a, k in won] + [(k, a, 1.8, 120) for a, k in gold]), -12, .55),
             "hook bells": (L.play(font, s.BELLS, [(k, a, 2, 108) for a, k in won + tuple(gold) + tuple(six)]), -17, .8)}
    return {**M, **parts}


if __name__ == "__main__":
    font, out = sys.argv[1:3]
    n = s.t.size
    p, dry, wet = o_.parts(font), np.zeros((2, n)), np.zeros((2, n))
    m = int(o.R * 72)
    for name, (db, room, f) in p.items():
        x = o_.hush(o.level(o.narrow(f(), .85), db))[:, :m]
        dry[:, :m] += x
        wet[:, :m] += x * room
    base = np.abs(dry).max()
    dry, wet = dry / base * .55, wet / base * .55
    stop = np.interp(s.t, [s.b(82.88), s.b(82.92), s.b(84) - .02, s.b(84) - .01], [1, 0, 0, 1])      # the held breath
    B, W = np.zeros((2, n)), np.zeros((2, n))
    for name, (x, db, room) in band(font).items():
        x = s.level(np.asarray(x), db) * stop
        B += x
        W += x * room
        print(name, flush=True)
    k = .62 / np.abs(B).max()
    x = dry + B * k + s.hall(wet + W * k, 3.2) * .5
    x = s.f("high", 26, x) - .25 * s.f("band", (240, 480), x, 1) + .45 * s.f("high", 5200, x, 1)
    x *= np.interp(s.t, [0, 73, 75.8, 76], [1, 1, 0, 0])
    s.save(s.limit(np.tanh(x * 1.5 / np.abs(x).max() * .9) / .9, .86), out)
