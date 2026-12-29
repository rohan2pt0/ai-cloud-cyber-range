#!/usr/bin/env python3
"""FIRST LIGHT, the film: the opening of the Life OS as one real shot. We orbit east towards the dawn: the Earth turns below, the
stars climb from the horizon, and the sun breaks over the edge. The sun and the stars are fixed in space and only the camera
moves along its orbit, as from a space station (faster than life). Same maps, light and credits as tools/first_light.py.

    python3 tools/first_light_film.py WORKDIR frame N          one frame, to look at
    python3 tools/first_light_film.py WORKDIR film A B         frames A to B (of FRAMES), as WORKDIR/film/NNN.png
Then, at 60 frames a second, four files: first-light.webm for wide screens; for phones first-light-phone.mp4 (H.264, 720 wide, which
every phone decodes on its own chip), first-light-lite.mp4 (30 a second, 540 wide, for a phone that dropped frames) and first-light-phone.webm
(a browser without H.264):
    ffmpeg -framerate 60 -i film/%03d.png -vf scale=720:1560:flags=lanczos -c:v libx264 -profile:v high -crf 21 -bf 0 -pix_fmt yuv420p -movflags +faststart first-light-phone.mp4
"""
# How the app plays it (the scene at the top of guiding-map/index.html).
# The opening scene, First light (owner 2026-12-25: "the sun must rise, earth must rotate with the stars"). Every open plays one
# real shot, first-light.webm: we orbit towards the dawn, the Earth turns below, the stars climb, and the sun breaks over the edge;
# then its light carries the person into the app. It is computed by tools/first_light_film.py from NASA's public maps with the
# true geometry, and kept on the device by sw.js, so it starts at once and works offline. It begins in the dark that the phone's
# icon screen ends in. It plays at its own 60 frames a second in 2.9 seconds, never sped up (that made it judder),
# lighter on a phone than on a wide screen; a tap skips it. A short score of our own (tools/first_light_score.py) opens as the sun
# breaks (its heart beats 65 times a minute and the light of the horizon beats with it: gmoBeat), where the browser allows it (an installed app); Settings turns it off, and it is silent when less motion is asked for. If the film has not started
# within 1.1 s (2 s once the app is on the device; an old browser, a data saver, a first visit on a slow line), three pictures of the same place play the
# sunrise instead; the first is inside the page. Three points under the name are today's three small things (gold when done); they
# light on three soft notes, then one after another while the app gets ready.
# The film has the phone to itself (owner 2026-12-25: "lagging a lot"): until the sun is up the page behind is not drawn, its
# animation frames wait, and its skies and metals start afterwards (gmAfterOpen). The scene then melts into the app once the
# app answers quickly again. A phone that still drops frames gets a lighter film the next time.
# In the page only opacity and transform move. The scene sits outside the body, above both veils, shows no private word, and
# lights no point when the app is locked. --x, --y: where the sun of the picture lands on this screen.
import os
import sys
from multiprocessing import Pool

import first_light as F
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, zoom

FRAMES, W, H, SS = 174, 900, 1950, 2              # 2.9 seconds at 60 frames a second
GLOW = 1.5
END, START = 3.2, -8.8                    # degrees of the sun above the solid horizon, last and first frame
f4 = np.float32


def turn(v, axis, deg):
    a = np.radians(deg)
    return v * np.cos(a) + np.cross(axis, v) * np.sin(a) + axis * (axis @ v) * (1 - np.cos(a))


def camera(w, h, i):
    C = F.cam(w, h, 17.5, 64.5, 1150, 84, 50, .545, sun_up=END)
    s = i / (FRAMES - 1)
    back = (END - START) * (1 - s) ** 2.11                     # degrees still to travel: the sun breaks at 1.35 s, on the chord, then climbs ever more slowly
    up = F.unit(C.o)
    axis = F.unit(np.cross(C.d, up))                            # turning about it moves the camera away from the sun
    if turn(up, axis, 1) @ C.s > up @ C.s:
        axis = -axis
    for k in ("o", "d", "r", "u"):
        setattr(C, k, turn(getattr(C, k), axis, back))
    bank = -11 * (1 - s) ** 2                                  # the craft levels out as the sun comes
    C.r, C.u = turn(C.r, C.d, bank), turn(C.u, C.d, bank)
    C.city, C.moon, C.air, C.back = 1.3, .045, 3., back
    return C


def starfield():
    rng = np.random.default_rng(11)
    n = 30000
    v = rng.normal(size=(n, 3))
    pole = F.unit(np.array([.35, -.55, .62]))                   # a third of them gather in a band, as the Milky Way does
    k = n // 3
    v[:k] -= (v[:k] @ pole)[:, None] * pole * .86
    v /= np.linalg.norm(v, axis=1, keepdims=True)
    b = np.minimum(.014 * (rng.random(n) + .0012) ** -1.05, 9.)
    b[:k] *= .5
    t = rng.random(n)[:, None]
    return v, b, np.array([1., .86, .70]) * t + np.array([.72, .84, 1.]) * (1 - t)


def smooth_march(C, X, Y, tg, shape):
    """The air in front of the ground changes slowly, so it is worked out on every 8th point and filled in between."""
    q = 8
    ys = np.unique(np.r_[np.arange(0, shape[0], q), shape[0] - 1])
    xs = np.unique(np.r_[np.arange(0, shape[1], q), shape[1] - 1])
    v = F.rays(C, X[np.ix_(ys, xs)].ravel(), Y[np.ix_(ys, xs)].ravel())
    b = v @ C.o
    oo = C.o @ C.o
    t0 = np.maximum(0, -b - np.sqrt(np.maximum(0, b * b - oo + F.Ra ** 2)))
    t1 = -b - np.sqrt(np.maximum(0, b * b - oo + F.Rg ** 2))
    L, T = F.march(C, v, t0, t1, 14)
    cy = np.interp(np.arange(shape[0]), ys, np.arange(len(ys)))
    cx = np.interp(np.arange(shape[1]), xs, np.arange(len(xs)))
    g = np.meshgrid(cy, cx, indexing="ij")
    up = lambda a: np.stack([map_coordinates(a[:, k].reshape(len(ys), len(xs)), g, order=1).ravel() for k in range(3)], -1)
    return up(L), up(T)


def ground(C, X, Y, soft):
    """City lights, moonlit land and cloud, twilight. Rows well below the horizon only when soft."""
    Lt, Dy, Cl = F.G
    v = F.rays(C, X.ravel(), Y.ravel()).astype(f4)
    b = v @ C.o
    dG = b * b - C.o @ C.o + F.Rg ** 2
    tg = -b - np.sqrt(dG)
    n = (C.o + v * tg[:, None]) / F.Rg
    la, lo = np.degrees(np.arcsin(np.clip(n[:, 2], -1, 1))), np.degrees(np.arctan2(n[:, 1], n[:, 0]))
    cl, day, li = F.tex(Cl, la, lo), F.tex(Dy, la, lo), F.tex(Lt, la, lo) * .8
    ed = np.clip(np.minimum(np.minimum(la - 6, 30 - la), np.minimum(lo - 66, 90 - lo)), 0, 1)
    li = li * (1 - ed) + map_coordinates(F.HI, [(30 - la) * 240 - .5, (lo - 66) * 240 - .5], order=1, mode="nearest") * ed
    mu = n @ C.s
    Tg = F.Tsun(np.full(len(mu), F.Rg + .2), mu)
    Tc = F.Tsun(np.full(len(mu), F.Rg + 9.), mu + .035)
    sun = 20 * (Tg * np.maximum(mu, 0)[:, None] * day / np.pi * (1 - cl)[:, None] + Tc * (cl * np.clip(np.maximum(mu, 0) + .035, 0, 1))[:, None] * .82 / np.pi)
    tl = np.exp(np.minimum(mu, 0) / .055)[:, None] * np.array([.10, .17, .34]) * .30 * (day * .7 * (1 - cl)[:, None] + cl[:, None] * .6)
    moon = np.array([.42, .70, 1.30]) * C.moon * (day ** .8 * 1.25 * (1 - cl)[:, None] + (cl ** 1.25 * .55)[:, None] + np.array([.004, .009, .02]))
    warm = np.array([1., .50, .17]) * (1 - li)[:, None] + np.array([1., .80, .52]) * li[:, None]
    city = warm * (li * C.city * (1 - .90 * cl) * np.clip(1 - (mu + .02) * 14, 0, 1))[:, None]
    if soft:
        L, T = smooth_march(C, X, Y, tg, X.shape)
    else:
        L, T = F.march(C, v, np.maximum(0, -b - np.sqrt(np.maximum(0, b * b - C.o @ C.o + F.Ra ** 2))), tg, 14)
    o = (sun + tl + moon + city) * T + L * (1 + (C.air - 1) * np.clip(1 - dG ** .5 / 700, 0, 1))[:, None]
    return o.reshape(*X.shape, 3).astype(f4)


def frame(i, w=W, h=H, ss=SS):
    C = camera(w, h, i)
    lin, S, clear = np.zeros((h, w, 3), f4), np.zeros((h, w, 3), f4), np.ones((h, w), f4)
    xs = (np.arange(w * ss) + .5) / ss
    down = lambda z, n: z.reshape(n, ss, w, ss, 3).mean((1, 3))
    oo = C.o @ C.o
    st = 45
    sun_y, disc = h / 2 - C.f * (C.s @ C.u) / (C.s @ C.d), C.f * F.SUN * 1.5 + 2
    for y in range(0, h, st):
        n = min(st, h - y)
        ys = (np.arange(y * ss, (y + n) * ss) + .5) / ss
        X, Y = np.meshgrid(xs, ys)
        edge = F.rays(C, np.tile([0., w / 2, w], 2), np.repeat([y, y + n], 3).astype(float))
        b = edge @ C.o
        g = (b * b - oo + F.Rg ** 2 > 0) & (b < 0)
        a = (b * b - oo + F.Ra ** 2 > 0) & (b < 0)
        near = (b * b - oo + F.Rg ** 2)[g].min() ** .5 if g.any() else 0
        if g.all():
            lin[y:y + n] = down(ground(C, X, Y, near > 900), n)
            clear[y:y + n] = 0
        elif g.any() or a.any() or y - disc < sun_y < y + n + disc:   # the sun climbs clear of the air: its strip counts too
            keep = C.w, C.h
            _, o, s, k = F.rows((C, y, y + n, ss))
            C.w, C.h = keep
            lin[y:y + n], S[y:y + n], clear[y:y + n] = o, s, k
    u = w / 1440
    v, m, tint = starfield()
    z = v @ C.d
    px, py = w / 2 + C.f * (v @ C.r) / np.where(z > .1, z, 9), h / 2 - C.f * (v @ C.u) / np.where(z > .1, z, 9)
    ok = (z > .1) & (px > 1) & (px < w - 2) & (py > 1) & (py < h - 2)
    star = np.zeros_like(lin)
    x0, y0 = np.floor(px[ok]).astype(int), np.floor(py[ok]).astype(int)
    fx, fy, c = px[ok] - x0, py[ok] - y0, m[ok][:, None] * tint[ok]
    for dx, dy, k in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
        np.add.at(star, (y0 + dy, x0 + dx), c * k[:, None])
    star = gaussian_filter(star, (.75 * u, .75 * u, 0)) * 2.4
    total = S.sum()
    if total > 0:
        j = S.sum(-1)
        yy, xx = np.mgrid[0:h, 0:w]
        sy, sx = (yy * j).sum() / j.sum(), (xx * j).sum() / j.sum()
        star *= (1 - min(1, total / 40) * np.exp(-(np.hypot(yy - sy, xx - sx) / (330 * u)) ** 2))[..., None]
    lin += star * (clear ** 3)[..., None]

    def blur(a, s, q):
        hh, ww = h // q * q, w // q * q
        lo = a[:hh, :ww].reshape(hh // q, q, ww // q, q, 3).mean((1, 3))
        lo = gaussian_filter(lo, (s * u / q, s * u / q, 0), truncate=4)
        return zoom(lo, (h / lo.shape[0], w / lo.shape[1], 1), order=1)
    if total > 0:
        rise = np.clip(1 - C.back / END, 0, 1)                     # the light grows as the sun climbs clear of the air
        HD = S * 900
        V = HD.mean(-1, keepdims=True) * np.ones(3)
        lin += HD * .05
        for s, k, c, q in ((5, .16, (1, 1, 1), 2), (15, .10, (1., .93, .80), 4), (42, .10, (1., .80, .52), 10), (110, .10, (1., .66, .36), 20),
                           (260, .11, (.50, .62, 1.), 30), (520, .10, (.16, .40, 1.25), 60)):
            lin += blur(V, s, q) * k * np.array(c) * GLOW * (1 + .75 * rise * (s > 20))
    hot = np.maximum(lin - .35, 0)
    lin += blur(hot, 7, 2) * .16 + blur(hot, 30, 6) * .05
    o = np.clip(F.aces(lin * 1.7) ** (1 / 2.2), 0, 1)
    return o + (np.random.default_rng(i).random(o.shape[:2])[..., None] - .5) / 255 * 1.1


def one(i):
    F.save(frame(i), "film/%03d.png" % i)
    print(i, flush=True)


if __name__ == "__main__":
    os.chdir(sys.argv[1])
    os.makedirs("film", exist_ok=True)
    F.G = F.load()
    if sys.argv[2] == "frame":
        one(int(sys.argv[3]))
    else:
        a, b = int(sys.argv[3]), int(sys.argv[4])
        with Pool(4) as P:
            P.map(one, [i for i in range(a, b) if not os.path.exists("film/%03d.png" % i)], chunksize=1)
