"""Stray threads (owner 2026-12-31): a few points of a garment's waist were bound to the arm that lay near them when the cloth was cut, so a spike of
cloth flew out behind the elbow as soon as the arm moved. A point follows the arm only if it is joined to the sleeve; any island of such points on the
body is given to the body again, with the binding and the place of the cloth around it. The hands rested on the belly then, so a few threads also tied
the cuffs to the front and to each other: a body and its sleeves meet at the armhole and nowhere else. Run once after wardrobe.py; --check says whether it was.

    python3 tools/figures/seams.py [--check]"""
import json
import pathlib
import struct
import sys

import numpy as np

DIR = pathlib.Path(__file__).resolve().parents[2] / "guiding-map" / "moves" / "people" / "wear"


def parts(raw):
    n = struct.unpack("<I", raw[:4])[0]
    h, o, a = json.loads(raw[4 : 4 + n]), 4 + n, {}
    for k, t, c in (("at", "<i2", 3), ("turn", "i1", 4), ("bone", "u1", 4), ("weight", "u1", 4), ("uv", "<i2", 2), ("mark", "u1", 4), ("tri", "<u2", 0)):
        q = np.frombuffer(raw, t, h["n"] * c if c else h["t"], o).copy()
        a[k] = (o, q.reshape(-1, c or 3))
        o += q.nbytes
        o += -o & 3
    return h, a


def islands(h, a):
    """Which points follow an arm though no thread joins them to a sleeve: a list of arrays, one for each island."""
    at, tri = a["at"][1].astype(float), a["tri"][1].astype(int)
    _, same = np.unique(a["at"][1], axis=0, return_inverse=True)
    same = same.reshape(-1)
    arm = np.isin(a["bone"][1], [i for i, b in enumerate(h["bones"]) if any(x in b for x in ("UpperArm", "Forearm", "Hand", "Finger"))])
    share = (a["weight"][1] * arm).sum(1) / 255.0
    on = np.zeros(same.max() + 1)
    np.maximum.at(on, same, share)
    t = same[tri]
    e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]])
    e = np.vstack([e, e[:, ::-1]])
    piece = np.arange(len(on))                       # every piece of cloth by itself: a blouse, a pallu
    group = np.where(on > 0.12, np.arange(len(on)), -1)
    for lab, keep in ((piece, np.ones(len(e), bool)), (group, (on[e] > 0.12).all(1))):
        ee = e[keep]
        while True:
            was = lab.copy()
            np.maximum.at(lab, ee[:, 0], was[ee[:, 1]])
            if (lab == was).all():
                break
    size = {g: int((group == g).sum()) for g in np.unique(group) if g >= 0}
    out = []
    for p in np.unique(piece):
        here = sorted({g for g in group[piece == p] if g >= 0}, key=lambda g: -size[g])
        big = size[here[0]] if here else 0
        out += [np.flatnonzero(group == g) for g in here if size[g] < 0.08 * big]
    return out, same, e, at


def mend(h, a, wrong, kind):
    found, same, e, _ = islands(h, a)
    bad = np.zeros(same.max() + 1, bool)
    for i in found:
        bad[i] = True
    np.logical_or.at(bad, same, wrong)
    whose = np.zeros(len(bad), int)
    whose[same] = kind
    e = e[whose[e[:, 0]] == whose[e[:, 1]]]
    total = int(bad.sum())
    first = np.zeros(len(bad), int)
    first[same[::-1]] = np.arange(len(same))[::-1]
    nb = len(h["bones"])
    W = np.zeros((len(bad), nb))
    np.add.at(W, (np.repeat(np.arange(len(bad)), 4), a["bone"][1][first].reshape(-1)), a["weight"][1][first].reshape(-1) / 255.0)
    X = a["at"][1][first].astype(float)
    todo = bad.copy()
    while todo.any():                                 # from the edge of the island inwards
        ee = e[todo[e[:, 0]] & ~todo[e[:, 1]]]
        if not len(ee):
            break
        c = np.bincount(ee[:, 0], minlength=len(bad))
        now = np.flatnonzero(c)
        w2, x2 = np.zeros_like(W), np.zeros_like(X)
        np.add.at(w2, ee[:, 0], W[ee[:, 1]])
        np.add.at(x2, ee[:, 0], X[ee[:, 1]])
        W[now], X[now] = w2[now] / c[now, None], x2[now] / c[now, None]
        todo[now] = False
    for _ in range(60):                               # and lie evenly between what is around them
        ee = e[bad[e[:, 0]]]
        c = np.maximum(np.bincount(ee[:, 0], minlength=len(bad)), 1)
        x2 = np.zeros_like(X)
        np.add.at(x2, ee[:, 0], X[ee[:, 1]])
        X[bad] = (x2 / c[:, None])[bad]
    ring = bad.copy()
    for _ in range(2):                                # the cloth around a mend is pressed with it
        ring[e[ring[e[:, 1]], 0]] = True
    for _ in range(6):
        ee = e[ring[e[:, 0]]]
        c = np.maximum(np.bincount(ee[:, 0], minlength=len(bad)), 1)
        x2 = np.zeros_like(X)
        np.add.at(x2, ee[:, 0], X[ee[:, 1]])
        X[ring] += 0.5 * ((x2 / c[:, None])[ring] - X[ring])
    hit = np.flatnonzero(bad[same])
    b = np.argsort(-W[same[hit]], axis=1)[:, :4]
    w = np.take_along_axis(W[same[hit]], b, 1)
    q = np.floor(w / w.sum(1, keepdims=True) * 255 + 0.5).astype(int) if len(hit) else np.zeros((0, 4), int)
    if len(hit):
        q[:, 0] += 255 - q.sum(1)
    a["bone"][1][hit], a["weight"][1][hit] = b, q
    hit = np.flatnonzero(ring[same])
    a["at"][1][hit] = np.round(X[same[hit]])
    t = same[a["tri"][1].astype(int)]
    way, face = np.zeros_like(X), np.cross(X[t[:, 1]] - X[t[:, 0]], X[t[:, 2]] - X[t[:, 0]])
    for k in range(3):
        np.add.at(way, t[:, k], face)
    size = np.linalg.norm(way, axis=1, keepdims=True)
    hit = hit[size[same[hit], 0] > 1e-6]
    a["turn"][1][hit, :3] = np.round(way / np.maximum(size, 1e-9) * 127)[same[hit]]
    return total


def ties(h, a, some=1.0):
    """The triangles that join a sleeve to the body, or to the other sleeve, away from the armhole. The weave says which is which: on the body it is
    laid out by width and height, on a sleeve by the way along the arm, so the two never touch in it."""
    uv, piece, t = a["uv"][1] / 20000.0, a["mark"][1][:, 2], a["tri"][1].astype(int)
    e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]])
    e = e[np.abs(uv[e[:, 0]] - uv[e[:, 1]]).max(1) < 0.08]
    e = np.vstack([e, e[:, ::-1]])
    lab = np.arange(len(uv))
    while True:
        was = lab.copy()
        np.maximum.at(lab, e[:, 0], was[e[:, 1]])
        if (lab == was).all():
            break
    kind = np.zeros(len(uv), int)                      # 1 the body, 2 and 3 its sleeves, 0 a scrap between them
    for k in np.unique(piece):
        big = [g for g, c in zip(*np.unique(lab[piece == k], return_counts=True)) if c > 500]
        low = [g for g in big if uv[lab == g, 1].max() < 0.7]
        if len(big) == 3 and len(low) == 2:
            kind[piece == k] = 9
            for n, g in enumerate([g for g in big if g not in low] + low):
                kind[lab == g] = n + 1
    at = a["at"][1] / 20000.0
    kind[(kind == 2) | (kind == 3)] = 2
    kind[(kind == 2) & (at[:, 0] < 0)] = 3
    _, same = np.unique(a["at"][1], axis=0, return_inverse=True)
    same = same.reshape(-1)
    full = np.vstack([same[t[:, [0, 1]]], same[t[:, [1, 2]]], same[t[:, [2, 0]]]])
    full = np.vstack([full, full[:, ::-1]])
    for _ in range(40):                                # a scrap belongs to whatever most of its threads go to
        left = kind == 9
        if not left.any():
            break
        votes = np.zeros((same.max() + 1, 10))
        np.maximum.at(votes, (same, kind), 1)
        got = np.zeros_like(votes)
        np.add.at(got, full[:, 0], votes[full[:, 1]])
        got[:, [0, 9]] = 0
        kind = np.where(left & (got[same].max(1) > 0), got[same].argmax(1), kind)
    q = kind[t]
    hole = (np.abs(at[:, 0]) > 0.10) & (at[:, 1] > (1.27 if some == 1 else 1.26))
    of = lambda *n: (a["weight"][1] * np.isin(a["bone"][1], [i for i, b in enumerate(h["bones"]) if any(x in b for x in n)])).sum(1) / 255.0
    arm, fore = of("UpperArm", "Forearm", "Hand", "Finger"), of("Forearm", "Hand", "Finger")
    # below the armhole the body follows no arm (a little, where the cloth between is mended), and past it a sleeve follows nothing else
    wrong = np.where(kind == 1, (uv[:, 1] < 1.38) & (fore > 0.02 * some) | ((uv[:, 1] < 1.27) & (arm > 0.12 * some)), (kind > 1) & (uv[:, 1] > 0.20) & (arm < 0.7 / some))
    return (q > 0).all(1) & (q.min(1) != q.max(1)) & ~hole[t].all(1), wrong, kind


def write(f, h, a, tri):
    raw, h = bytearray(f.read_bytes()), {**h, "t": int(tri.size)}
    n, at = struct.unpack("<I", raw[:4])[0], a["at"][0]
    for k in ("at", "turn", "bone", "weight", "uv", "mark"):
        o, q = a[k]
        raw[o : o + q.nbytes] = q.tobytes()
    head = json.dumps(h, separators=(",", ":")).encode()
    head += b" " * (-(len(head) + 4) % 4)
    assert at == 4 + n
    f.write_bytes(struct.pack("<I", len(head)) + head + bytes(raw[at : a["tri"][0]]) + tri.astype("<u2").tobytes())


def main(argv):
    left = 0
    for f in sorted(DIR.glob("*.bin")):
        h, a = parts(f.read_bytes())
        cut, wrong, kind = ties(h, a, 5.0 if "--check" in argv else 1.0)
        a["tri"] = (a["tri"][0], a["tri"][1][~cut])
        n = sum(len(i) for i in islands(h, a)[0]) + int(wrong.sum()) if "--check" in argv else mend(h, a, wrong, kind)
        if "--check" not in argv and (n or cut.any()):
            write(f, h, a, a["tri"][1])
        left += int(cut.sum())
        print(f"{f.name}: {n} stray points, {int(cut.sum())} ties")
    return 1 if left and "--check" in argv else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
