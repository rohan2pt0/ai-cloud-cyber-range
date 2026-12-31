"""Cuffs (owner 2026-12-31): the cut left the end of every sleeve torn, and what hung past the wrist folded back on itself. The sleeve is cut again,
straight, a hand's breadth is drawn in to the wrist, and a cuff is sewn on: a band with an edge that turns in, following the forearm as a cuff does.
Its points are those of the cloth that was cut away, so no file grows. Run once, after wardrobe.py and seams.py; --check says whether it was.

    python3 tools/figures/cuffs.py [--check]"""
import sys

import numpy as np
from seams import DIR, parts, ties, write

# elbow and wrist of the left arm, and the cuff around it: middle and half width, across and up, in metres
ARM = {"m": ((0.416, 1.23, -0.019), (0.588, 1.046, 0.081), (0.002, 0.004), (0.050, 0.042)),
       "w": ((0.359, 1.21, -0.063), (0.524, 1.063, 0.031), (0.007, 0.006), (0.044, 0.036))}
CUT, EDGE, DRAWN = -0.052, 0.024, -0.17
ROWS = ((-0.036, 1.03), (-0.020, 1.0), (-0.004, 1.0), (0.011, 1.0), (EDGE, 1.0), (EDGE - 0.002, 0.93), (0.004, 0.92))


def ease(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def loops(t):
    """The open edges of these triangles, each as a ring of points in the order the cloth has them."""
    e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]])
    e = e[e[:, 0] != e[:, 1]]
    seen = {(int(i), int(j)) for i, j in e}
    to = {}
    for i, j in sorted(seen):
        if (j, i) not in seen:
            to.setdefault(i, []).append(j)
    out = []
    while to:
        i = next(iter(to))
        ring, where = [i], {i: 0}
        while i in to:
            j = to[i].pop()
            if not to[i]:
                del to[i]
            if j in where:                             # a loop has closed: take it, go on with what came before it
                out.append(ring[where[j]:])
                for x in ring[where[j] + 1:]:
                    where.pop(x)
                ring = ring[: where[j] + 1]
            else:
                where[j] = len(ring)
                ring.append(j)
            i = j
    return [r for r in out if len(r) > 2]


def pieces(t, n):
    lab = np.arange(n)
    while True:
        was = lab.copy()
        m = lab[t].max(1)
        for k in range(3):
            np.maximum.at(lab, t[:, k], m)
        if (lab == was).all():
            return lab


def cuff(h, a, kind, side, sex):
    """Sew one cuff. Returns how many points of the old end it is made of."""
    B, C, mid, half = (np.array(x) for x in ARM[sex])
    d = (C - B) / np.linalg.norm(C - B)
    u = np.cross(d, [0, 1, 0])
    u /= np.linalg.norm(u)
    v = np.cross(d, u)
    if side == 3:                                      # the right arm is the left one in a mirror
        C, d, u, v = (x * [-1, 1, 1] for x in (C, d, u, v))
    at = a["at"][1] / 20000.0
    _, first, same = np.unique(a["at"][1], axis=0, return_index=True, return_inverse=True)
    same = same.reshape(-1)
    X = at[first].copy()
    w = (X - C) @ d
    mine = np.zeros(len(X), bool)
    mine[same[(kind == side) & (np.abs(at[:, 0]) > 0.3)]] = True
    tri = a["tri"][1].astype(int)
    t = same[tri]
    gone = (mine[t] & (w[t] > CUT)).any(1)
    lab = pieces(t[~gone], len(X))
    near = mine & (w > DRAWN)
    main = np.bincount(lab[mine & (w < DRAWN)]).argmax()
    gone |= (near[t] & (lab[t] != main)).any(1)
    tri, t = tri[~gone], t[~gone]
    flat = lambda p: np.stack([(p - C) @ u - mid[0], (p - C) @ v - mid[1]], -1) / half
    turn = lambda r: np.angle(np.exp(1j * np.diff(np.arctan2(*flat(X[r + r[:1]]).T[::-1])))).sum()
    ends = [r for r in loops(t) if w[r].max() > CUT - 0.05 and mine[r].all()]
    ring = max(ends, key=lambda r: abs(turn(r)) * 1000 + len(r))
    assert abs(turn(ring)) > 6, (side, [(len(r), turn(r)) for r in ends])
    way = np.sign(turn(ring))
    # what is left of the sleeve is drawn in to the wrist, evenly, and its end is a true ring
    q = flat(X)
    r = np.linalg.norm(q, axis=1)
    pull = ease(w, DRAWN, CUT) * near
    want = 1.12 + 0.30 * np.tanh(np.maximum(r - 1.12, -0.5) / 0.9)
    k = 1 + pull * (want / np.maximum(r, 1e-6) - 1)
    place = lambda q, w: C + np.outer(w, d) + np.outer(q[:, 0] * half[0] + mid[0], u) + np.outer(q[:, 1] * half[1] + mid[1], v)
    X[near] = place(q[near] * k[near, None], w[near])
    ring = np.array(ring)
    p = X[ring]
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.vstack([p, p[:1]]), axis=0), axis=1))]
    s = s[:-1] / s[-1]
    a0 = np.angle(np.exp(1j * (np.arctan2(*flat(p).T[::-1]) - way * 2 * np.pi * s)).mean())
    around = lambda s: np.stack([np.cos(a0 + way * 2 * np.pi * s), np.sin(a0 + way * 2 * np.pi * s)], -1)
    X[ring] = place(around(s) * 1.10, np.full(len(ring), CUT))
    e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]])
    e = np.vstack([e, e[:, ::-1]])
    soft = 0.75 * ease(w, CUT - 0.075, CUT - 0.03) * near
    soft[ring] = 0
    e = e[soft[e[:, 0]] > 0]
    c = np.bincount(e[:, 0], minlength=len(X))
    soft[c == 0] = 0
    c = np.maximum(c, 1)
    for _ in range(30):
        x2 = np.zeros_like(X)
        np.add.at(x2, e[:, 0], X[e[:, 1]])
        X += soft[:, None] * (x2 / c[:, None] - X)
    # the cuff, from points nothing uses any more
    free = np.setdiff1d(np.flatnonzero((kind == side) & (np.abs(at[:, 0]) > 0.3)), tri)
    M = min(44, len(free) // len(ROWS) - 1)
    assert M >= 24, (side, len(free))
    new = free[: len(ROWS) * (M + 1)].reshape(len(ROWS), M + 1)
    now = X[same]
    sm = np.arange(M + 1) / M
    lead = np.array([np.flatnonzero(same == i)[0] for i in ring])
    uv = a["uv"][1] / 20000.0
    fit = np.isin(same, np.flatnonzero(near & (w < CUT)))
    fit[np.setdiff1d(np.arange(len(fit)), tri)] = False
    slope, base = np.polyfit(w[same[fit]], uv[fit, 1], 1)
    long = 2 * np.pi * half.mean()
    for j, (z, big) in enumerate(ROWS):
        crease = 1 + 0.010 * np.sin(2 * np.pi * (3 * sm + 0.13 * j)) + 0.007 * np.sin(2 * np.pi * (7 * sm + 0.31 * j + 0.2 * side))
        now[new[j]] = place(around(sm) * (big * crease)[:, None], np.full(M + 1, z))
        now[new[j, -1]] = now[new[j, 0]]
        uv[new[j]] = np.stack([sm * long, np.full(M + 1, base + slope * z)], -1)
        a["mark"][1][new[j], 0] = min(255, round((EDGE - z) * 2550)) if j < 5 else 255
        a["mark"][1][new[j], 1:3] = 0
    out = []
    i = j = 0
    K = len(ring)
    ss = np.r_[s, 1.0]
    while i < K or j < M:                              # the last row of the sleeve to the first of the cuff
        p0, p1 = lead[i % K], new[0, j]
        if j == M or (i < K and ss[i + 1] <= sm[j + 1]):
            out.append((lead[(i + 1) % K], p0, p1))
            i += 1
        else:
            out.append((new[0, j + 1], p0, p1))
            j += 1
    for j in range(len(ROWS) - 1):
        for i in range(M):
            p0, p1, q0, q1 = new[j, i], new[j, i + 1], new[j + 1, i], new[j + 1, i + 1]
            out += [(p1, p0, q0), (p1, q0, q1)]
    tri = np.vstack([tri, np.array(out)])
    # it goes with the forearm, and only a little with the hand
    L = "_L_" if side == 2 else "_R_"
    fore, hand = h["bones"].index("Bip01" + L + "Forearm"), h["bones"].index("Bip01" + L + "Hand")
    z = (now - C) @ d
    band = np.zeros(len(now), bool)
    band[new] = True
    band |= near[same] & (kind == side)
    hit = np.flatnonzero(band & (z > DRAWN))
    old = np.zeros((len(hit), len(h["bones"])))
    np.add.at(old, (np.repeat(np.arange(len(hit)), 4), a["bone"][1][hit].reshape(-1)), a["weight"][1][hit].reshape(-1) / 255.0)
    mine = np.zeros_like(old)
    mine[:, hand] = 0.35 * ease(z[hit], -0.045, EDGE)
    mine[:, fore] = 1 - mine[:, hand]
    f = np.where(np.isin(hit, new), 1, ease(z[hit], DRAWN, CUT - 0.02))[:, None]
    old = old * (1 - f) + mine * f
    b = np.argsort(-old, axis=1)[:, :4]
    x = np.take_along_axis(old, b, 1)
    x = np.floor(x / x.sum(1, keepdims=True) * 255 + 0.5).astype(int)
    x[:, 0] += 255 - x.sum(1)
    a["bone"][1][hit], a["weight"][1][hit] = b, x
    a["at"][1][:] = np.round(now * 20000)
    a["uv"][1][new] = np.round(uv[new] * 20000)
    # the light on it
    _, same = np.unique(a["at"][1], axis=0, return_inverse=True)
    same = same.reshape(-1)
    t, P = same[tri], np.zeros((same.max() + 1, 3))
    P[same] = now
    lit, face = np.zeros_like(P), np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]])
    for k in range(3):
        np.add.at(lit, t[:, k], face)
    size = np.linalg.norm(lit, axis=1)
    hit = hit[size[same[hit]] > 1e-12]
    a["turn"][1][hit, :3] = np.round((lit / np.maximum(size, 1e-12)[:, None])[same[hit]] * 127)
    a["tri"] = (a["tri"][0], tri)
    return new.size


def whole(h, a, sex):
    """How many of the two sleeves end in one clean ring at the wrist."""
    n = 0
    for sg in (1, -1):
        B, C = (np.array(x) * [sg, 1, 1] for x in ARM[sex][:2])
        at = a["at"][1] / 20000.0
        d = (C - B) / np.linalg.norm(C - B)
        _, same = np.unique(a["at"][1], axis=0, return_inverse=True)
        t = same.reshape(-1)[a["tri"][1].astype(int)]
        t = t[a["mark"][1][a["tri"][1].astype(int)[:, 0], 2] == 0]
        w = np.zeros(same.max() + 1)
        w[same.reshape(-1)] = np.where(at[:, 0] * sg > 0.3, (at - C) @ d, -1)
        ends = [r for r in loops(t) if w[r].max() > -0.10]
        n += len(ends) == 1 and np.abs(w[ends[0]] - ROWS[-1][0]).max() < 0.002
    return n


def main(argv):
    bad = 0
    for f in sorted(DIR.glob("*.bin")):
        h, a = parts(f.read_bytes())
        sex = "m" if f.stem in ("kurta", "jacket") else "w"
        if "--check" in argv:
            n = whole(h, a, sex)
            bad += n != 2
            print(f"{f.name}: {n} of 2 cuffs whole")
            continue
        if whole(h, a, sex) == 2:
            print(f"{f.name}: sewn already")
            continue
        kind = ties(h, a)[2]
        kind = np.where(a["mark"][1][:, 2] == 0, kind, 0)
        n = [cuff(h, a, kind, side, sex) for side in (2, 3)]
        write(f, h, a, a["tri"][1])
        print(f"{f.name}: cuffs of {n[0]} and {n[1]} points")
    return int(bad > 0)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
