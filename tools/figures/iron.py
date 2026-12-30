"""Irons the clothes (wardrobe.py makes them): where cloth physics left a crumple, a tear-like fold in an armhole or a jagged pleat, each point moves towards its neighbours, and so do its bones.

    python3 tools/figures/iron.py guiding-map/moves/people/wear/saree.bin [...]

Points that share a place are one point, so no seam opens; a free edge is smoothed only along itself; the pattern is ironed with the cloth, so stripes stay straight;
shrinking is undone after every step (Taubin 1995).
"""
import json
import pathlib
import struct
import sys

import numpy as np

STEPS, IN, OUT = 9, 0.55, -0.57
LONG = 0.12              # a thread longer than this ties two places that are not neighbours (in metres)
MOST = 0.045             # the furthest a point goes, in metres


def read(p: pathlib.Path) -> tuple[dict, dict]:
    raw = p.read_bytes()
    n = struct.unpack("<I", raw[:4])[0]
    h, o, d = json.loads(raw[4:4 + n]), 4 + n, {}
    for k, t, c in (("at", np.int16, 3), ("turn", np.int8, 4), ("bone", np.uint8, 4), ("weight", np.uint8, 4), ("uv", np.int16, 2), ("mark", np.uint8, 4), ("tri", np.uint16, 0)):
        m = h["n"] * c if c else h["t"]
        d[k] = np.frombuffer(raw, t, m, o).reshape(-1, c or 3).copy()
        o += d[k].nbytes
        o += -o & 3
    d["head"] = raw[:4 + n]
    return h, d


def write(p: pathlib.Path, d: dict) -> None:
    out = bytearray(d["head"])
    for k in ("at", "turn", "bone", "weight", "uv", "mark", "tri"):
        out += d[k].tobytes()
        out += b"\0" * (-len(out) & 3)
    p.write_bytes(bytes(out))


def iron(h: dict, d: dict) -> float:
    at = d["at"].astype(float) / 20000
    _, one = np.unique(np.round(at / 2e-4).astype(int), axis=0, return_inverse=True)
    one = one.ravel()
    n = one.max() + 1
    many = np.bincount(one, minlength=n)
    P = np.stack([np.bincount(one, at[:, c], n) for c in range(3)], 1) / many[:, None]
    W = np.zeros((n, len(h["bones"])))
    for k in range(4):
        np.add.at(W, (one, d["bone"][:, k]), d["weight"][:, k] / 255)
    W /= W.sum(1, keepdims=True)
    T = one[d["tri"].astype(int)]
    T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    T = T[np.linalg.norm(P[T] - P[T[:, [1, 2, 0]]], axis=2).max(1) < LONG]
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1)
    e, times = np.unique(e, axis=0, return_counts=True)
    rim = np.zeros(n, bool)
    rim[e[times == 1]] = True
    keep = (times == 1) | ~(rim[e[:, 0]] | rim[e[:, 1]])                # between two inner points, or along an edge
    half = ~keep                                                         # an inner point may lean on the edge, never the edge on it
    a = np.concatenate([e[keep, 0], e[keep, 1], np.where(rim[e[half, 0]], e[half, 1], e[half, 0])])
    b = np.concatenate([e[keep, 1], e[keep, 0], np.where(rim[e[half, 0]], e[half, 0], e[half, 1])])
    both = rim[a] & rim[b] & np.concatenate([np.zeros(2 * keep.sum(), bool), np.ones(half.sum(), bool)])
    a, b = a[~both], b[~both]
    deg = np.maximum(np.bincount(a, minlength=n), 1)[:, None]

    def lean(X: np.ndarray) -> np.ndarray:
        return np.stack([np.bincount(a, X[b, c], n) for c in range(X.shape[1])], 1) / deg - X * (np.bincount(a, minlength=n) > 0)[:, None]

    def out_of(P: np.ndarray) -> np.ndarray:
        N, f = np.zeros((n, 3)), np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
        for k in range(3):
            np.add.at(N, T[:, k], f)
        return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)

    # The pattern is ironed with the cloth, by the same steps, or stripes and borders would bend. A seam has two patterns in one place: there it keeps its own
    C = np.concatenate([d["uv"], d["mark"][:, :1]], 1).astype(float)
    t = d["tri"].astype(int)
    t = t[np.linalg.norm(at[t] - at[t[:, [1, 2, 0]]], axis=2).max(1) < LONG]
    ca, cb = np.concatenate([t[:, x] for x in (0, 1, 2, 1, 2, 0)]), np.concatenate([t[:, x] for x in (1, 2, 0, 0, 1, 2)])
    ok = ~(rim[one[ca]] & ~rim[one[cb]]) & (one[ca] != one[cb])
    pair = np.unique(np.stack([ca[ok], cb[ok]], 1), axis=0)
    ca, cb = pair[:, 0], pair[:, 1]
    cn = np.bincount(ca, minlength=len(at))
    still = (many[one] > 1) | (cn == 0) | rim[one]

    def follow(X: np.ndarray) -> np.ndarray:
        q = np.stack([np.bincount(ca, X[cb, c], len(at)) for c in range(X.shape[1])], 1) / np.maximum(cn, 1)[:, None] - X
        q[still] = 0
        return q

    old = P.copy()
    for _ in range(STEPS):
        for much in (IN, OUT):
            P += much * lean(P)
            C += much * follow(C)
        W += 0.5 * lean(W)
    move = P - old
    far = np.linalg.norm(move, axis=1)
    print("  points left alone:", int((far > 3 * MOST).sum()), "of", n)
    move[far > 3 * MOST] = 0                # a loose corner that hangs by one thread would fly off
    P = old + move * np.minimum(1, MOST / (np.linalg.norm(move, axis=1, keepdims=True) + 1e-12))
    N = out_of(P)
    d["uv"], d["mark"][:, 0] = np.round(C[:, :2]).astype(np.int16), np.round(C[:, 2]).clip(0, 255).astype(np.uint8)
    top = np.argsort(-W, 1)[:, :4]
    w = np.take_along_axis(W, top, 1).clip(0)
    w = np.floor(w / w.sum(1, keepdims=True) * 255 + 1e-6)
    w[:, 0] += 255 - w.sum(1)
    d["at"] = np.round(P[one] * 20000).astype(np.int16)
    known = np.linalg.norm(N, axis=1)[one] > 0.5             # a point no cloth hangs on keeps the way it faced
    d["turn"][known, :3] = np.round(N[one][known] * 127).astype(np.int8)
    d["bone"], d["weight"] = top[one].astype(np.uint8), w[one].astype(np.uint8)
    return float(np.linalg.norm(P - old, axis=1).max())


if __name__ == "__main__":
    for f in map(pathlib.Path, sys.argv[1:]):
        h, d = read(f)
        same = f.read_bytes()
        write(f, d)
        assert f.read_bytes() == same, "the file is not laid out as expected"
        print(f.name, "moved at most", round(iron(h, d) * 1000, 1), "mm")
        write(f, d)
