"""Clothes of home for the people of the room (owner 2026-12-30): a saree, a kurta with a dupatta, a kurta, and a kurta under a waistcoat.

    python3 tools/figures/wardrobe.py WORK [guiding-map/moves/people]        (pip install numpy scipy scikit-image numba fast-simplification)

No clothes are copied from anyone. The people come dressed for an office, so first the body under the clothes is found: whatever is inside all of them. Each garment is cut around that body, sewn, and left to
fall by cloth physics (threads that hardly stretch, a bias that gives, folds that cannot pass through the body or each other) while the figure sits down in five steps, the way it sits in the app
(seated.json). The pallu and the dupatta are lengths of woven cloth laid in pleats and pinned at the shoulder. What is kept is the fallen cloth, the bones that move it, and its own measure in metres for
the weave and the border (wardrobe.js). WORK holds what is between; it takes about four minutes and one and a half gigabytes.
"""

import json
import pathlib
import struct
import sys
import time

import fast_simplification as fs
import numba as nb
import numpy as np
import scipy.sparse as sp
from scipy import ndimage as nd
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation
from skimage.measure import marching_cubes

WORK = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
P = (sys.argv[2] if len(sys.argv) > 2 else "guiding-map/moves/people") + "/"
OUT = P + "wear"
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
H = 0.004
LO = np.array([-0.70, 0.70, -0.32])
N = np.array([350, 290, 160])


def load(name):
    """a person's parts as the app carries them: points, picture places, faces, bones and weights"""
    raw = open(P + name + ".glb", "rb").read()
    n = struct.unpack("<I", raw[12:16])[0]
    g = json.loads(raw[20 : 20 + n])
    data = raw[28 + n :]

    def acc(i):
        a = g["accessors"][i]
        v = g["bufferViews"][a["bufferView"]]
        c = NC[a["type"]]
        t = np.dtype(CT[a["componentType"]])
        st = v.get("byteStride") or c * t.itemsize
        return np.lib.stride_tricks.as_strided(
            np.frombuffer(data, t, offset=v.get("byteOffset", 0) + a.get("byteOffset", 0)),
            (a["count"], c),
            (st, t.itemsize),
        ).copy()

    out = {"joints": [g["nodes"][j]["name"].replace(" ", "_") for j in g["skins"][0]["joints"]]}
    for m in g["meshes"]:
        for p in m["primitives"]:
            A = p["attributes"]
            w = acc(A["WEIGHTS_0"]).astype(float)
            out[g["materials"][p["material"]]["name"]] = {
                "v": acc(A["POSITION"]).astype(float),
                "uv": acc(A["TEXCOORD_0"]).astype(float),
                "f": acc(p["indices"])[:, 0].astype(int).reshape(-1, 3),
                "j": acc(A["JOINTS_0"]).astype(int),
                "w": w / w.sum(1, keepdims=True),
            }
    return out


def sample(v, f, d=0.003):
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    L = np.maximum(
        np.linalg.norm(b - a, axis=1), np.maximum(np.linalg.norm(c - a, axis=1), np.linalg.norm(c - b, axis=1))
    )
    k = np.ceil(L / d).astype(int).clip(1, 60)
    out = []
    for n in np.unique(k):
        s = k == n
        i, j = np.meshgrid(np.arange(n + 1), np.arange(n + 1))
        m = i + j <= n
        u, w = i[m] / n, j[m] / n
        out.append(
            (
                a[s][:, None] * (1 - u - w)[None, :, None]
                + b[s][:, None] * u[None, :, None]
                + c[s][:, None] * w[None, :, None]
            ).reshape(-1, 3)
        )
    return np.concatenate(out)


def solid(name):
    """a person in their clothes as a solid block of 4 mm cells: closed by a thick skin, then thinned again"""
    m = load(name)
    g = np.zeros(N, bool)
    for k in ("body", "head"):
        q = np.floor((sample(m[k]["v"], m[k]["f"]) - LO) / H).astype(int)
        ok = ((q >= 0) & (q < N)).all(1)
        q = q[ok]
        g[q[:, 0], q[:, 1], q[:, 2]] = True
    g[:, 0, :] |= nd.binary_fill_holes(nd.binary_closing(g[:, 1, :], iterations=3))
    d = nd.distance_transform_edt(~g)
    shell = d < 4
    shell[:, 0, :] = shell[:, 1, :]
    # the cut plane below is closed by hand, then what the outside cannot reach is inside
    shell[:, 0, :] = nd.binary_fill_holes(shell[:, 0, :])
    lab, _ = nd.label(~shell)
    return nd.distance_transform_edt(lab != lab[0, -1, 0]) > 4


def dummy(sex, names):
    """the tailor's dummy: what is inside all of them is the body under the clothes; collars, lapels and hair differ, so they fall away"""
    if not (WORK / f"{sex}-solid.npy").exists():
        out = None
        for n in names:
            a = solid(n)
            out = a if out is None else out & a
        np.save(WORK / f"{sex}-solid.npy", np.packbits(out))


@nb.njit(cache=True, fastmath=True)
def look(F, lo, h, x, y, z):
    a = (x - lo[0]) / h
    b = (y - lo[1]) / h
    c = (z - lo[2]) / h
    i = int(np.floor(a))
    j = int(np.floor(b))
    k = int(np.floor(c))
    if i < 0 or j < 0 or k < 0 or i >= F.shape[0] - 1 or j >= F.shape[1] - 1 or k >= F.shape[2] - 1:
        return 1.0
    u = a - i
    v = b - j
    w = c - k
    s = 0.0
    for di in (0, 1):
        for dj in (0, 1):
            for dk in (0, 1):
                s += F[i + di, j + dj, k + dk] * (u if di else 1 - u) * (v if dj else 1 - v) * (w if dk else 1 - w)
    return s


@nb.njit(cache=True, fastmath=True)
def run(x, inv, E, L, cE, F, lo, h, thick, frames, sub, mu, drag, g, selfd, skip, side):
    n = len(x)
    p = x.copy()
    v = np.zeros_like(x)
    dt = 1 / 60 / sub
    for fr in range(frames):
        if selfd > 0:
            cell = selfd
            key = np.empty(n, np.int64)
            for i in range(n):
                key[i] = (
                    int(np.floor(x[i, 0] / cell)) * 73856093
                    ^ int(np.floor(x[i, 1] / cell)) * 19349663
                    ^ int(np.floor(x[i, 2] / cell)) * 83492791
                ) & 65535
            order = np.argsort(key)
            start = np.searchsorted(key[order], np.arange(65537))
        for s in range(sub):
            for i in range(n):
                if inv[i] == 0:
                    p[i] = x[i]
                    continue
                for k in range(3):
                    v[i, k] *= drag
                v[i, 1] -= g * dt
                for k in range(3):
                    p[i, k] = x[i, k]
                    x[i, k] += v[i, k] * dt
            for e in range(len(E)):
                a = E[e, 0]
                b = E[e, 1]
                w = inv[a] + inv[b]
                if w == 0:
                    continue
                dx = x[a, 0] - x[b, 0]
                dy = x[a, 1] - x[b, 1]
                dz = x[a, 2] - x[b, 2]
                d = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12
                c = (d - L[e]) / d / (w + cE[e] / dt / dt)
                for k, q in ((0, dx), (1, dy), (2, dz)):
                    x[a, k] -= inv[a] * c * q
                    x[b, k] += inv[b] * c * q
            if selfd > 0 and s % 2 == 0:
                for i in range(n):
                    if inv[i] == 0:
                        continue
                    c0 = int(np.floor(x[i, 0] / cell))
                    c1 = int(np.floor(x[i, 1] / cell))
                    c2 = int(np.floor(x[i, 2] / cell))
                    for a in (-1, 0, 1):
                        for b in (-1, 0, 1):
                            for c in (-1, 0, 1):
                                q = ((c0 + a) * 73856093 ^ (c1 + b) * 19349663 ^ (c2 + c) * 83492791) & 65535
                                for m in range(start[q], start[q + 1]):
                                    j = order[m]
                                    if j <= i or abs(skip[i, 0] - skip[j, 0]) + abs(skip[i, 1] - skip[j, 1]) <= 3:
                                        continue
                                    dx = x[i, 0] - x[j, 0]
                                    dy = x[i, 1] - x[j, 1]
                                    dz = x[i, 2] - x[j, 2]
                                    d = dx * dx + dy * dy + dz * dz
                                    if d < selfd * selfd and d > 1e-14:
                                        d = np.sqrt(d)
                                        f = (selfd - d) / d * 0.4
                                        x[i, 0] += dx * f
                                        x[i, 1] += dy * f
                                        x[i, 2] += dz * f
                                        if inv[j] > 0:
                                            x[j, 0] -= dx * f
                                            x[j, 1] -= dy * f
                                            x[j, 2] -= dz * f
            for i in range(n):
                if inv[i] == 0:
                    continue
                d = look(F[side[i]], lo, h, x[i, 0], x[i, 1], x[i, 2]) - thick[i]
                if d < 0:
                    e = 0.004
                    gx = look(F[side[i]], lo, h, x[i, 0] + e, x[i, 1], x[i, 2]) - look(
                        F[side[i]], lo, h, x[i, 0] - e, x[i, 1], x[i, 2]
                    )
                    gy = look(F[side[i]], lo, h, x[i, 0], x[i, 1] + e, x[i, 2]) - look(
                        F[side[i]], lo, h, x[i, 0], x[i, 1] - e, x[i, 2]
                    )
                    gz = look(F[side[i]], lo, h, x[i, 0], x[i, 1], x[i, 2] + e) - look(
                        F[side[i]], lo, h, x[i, 0], x[i, 1], x[i, 2] - e
                    )
                    l = np.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9
                    gx /= l
                    gy /= l
                    gz /= l
                    d = max(d, -0.006)
                    x[i, 0] -= d * gx
                    x[i, 1] -= d * gy
                    x[i, 2] -= d * gz
                    tx = x[i, 0] - p[i, 0]
                    ty = x[i, 1] - p[i, 1]
                    tz = x[i, 2] - p[i, 2]
                    nn = tx * gx + ty * gy + tz * gz
                    tx -= nn * gx
                    ty -= nn * gy
                    tz -= nn * gz
                    t = np.sqrt(tx * tx + ty * ty + tz * tz) + 1e-12
                    f = min(1.0, mu * (-d) / t)
                    x[i, 0] -= f * tx
                    x[i, 1] -= f * ty
                    x[i, 2] -= f * tz
            for i in range(n):
                if inv[i] == 0:
                    continue
                m = 0.0
                for k in range(3):
                    v[i, k] = (x[i, k] - p[i, k]) / dt
                    m += v[i, k] * v[i, k]
                m = np.sqrt(m)
                if m > 2.0:
                    for k in range(3):
                        v[i, k] *= 2.0 / m
    return x


def edges(f):
    e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1)
    o = np.concatenate([f[:, 2], f[:, 0], f[:, 1]])
    u, inv = np.unique(e, axis=0, return_inverse=True)
    inv = inv.ravel()
    s = np.argsort(inv, kind="stable")
    k = inv[s]
    two = np.flatnonzero(k[1:] == k[:-1])
    return u, np.stack([o[s[two]], o[s[two + 1]]], 1)


def normals(v, f):
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    o = np.zeros_like(v)
    for k in range(3):
        np.add.at(o, f[:, k], n)
    return o / np.maximum(np.linalg.norm(o, axis=1, keepdims=True), 1e-12)


LO2 = np.array([-0.68, 0.70, -0.24])
N2 = np.array([340, 240, 175])
STEPS = (0.2, 0.4, 0.6, 0.8, 1.0)
POSE = json.loads((pathlib.Path(__file__).parent / "seated.json").read_text("utf-8"))


def field(sex):
    s = np.unpackbits(np.load(WORK / f"{sex}-solid.npy"))[: np.prod(N)].reshape(N).astype(bool)
    d = nd.distance_transform_edt(~s) - nd.distance_transform_edt(s) + np.where(s, 0.5, -0.5)
    return nd.gaussian_filter(d, 2.2) * H


def iso(F, o, lo=LO):
    v, f, _, _ = marching_cubes(F, o)
    v = v * H + lo + H / 2
    return v, f


def clip(v, f, g, extra=()):
    """keep g>0; the cut runs exactly along g=0"""
    g = g.copy()
    ed, _ = edges(f)
    a, b = ed.T
    c = (g[a] > 0) != (g[b] > 0)
    t = g[a] / (g[a] - g[b] + 1e-15)
    new = v[a[c]] * (1 - t[c, None]) + v[b[c]] * t[c, None]
    idx = {}
    for i, (p, q) in enumerate(ed[c]):
        idx[(p, q)] = len(v) + i
    out = []
    k = g[f] > 0
    n = k.sum(1)
    out.append(f[n == 3])
    m = lambda p, q: idx[(p, q) if p < q else (q, p)]
    for t3, k3 in zip(f[(n == 1) | (n == 2)], k[(n == 1) | (n == 2)]):
        s = k3.sum()
        i = int(np.flatnonzero(k3 == (s == 1))[0])
        p, q, r = t3[i], t3[(i + 1) % 3], t3[(i + 2) % 3]
        if s == 1:
            out.append([[p, m(p, q), m(p, r)]])
        else:
            out.append([[m(p, q), q, r], [m(p, q), r, m(p, r)]])
    F = np.concatenate(out).astype(int)
    V = np.concatenate([v, new])
    u, i = np.unique(F, return_inverse=True)
    return V[u], i.reshape(-1, 3)


def mats(which, t=1.0):
    P = POSE[which]

    def one_(n):
        I = np.array(P["inv"][n]).reshape(4, 4).T
        B1 = np.array(P["pose"][n]).reshape(4, 4).T
        if t == 1:
            return B1 @ I
        B0 = np.linalg.inv(I)
        a, b = Rotation.from_matrix(B0[:3, :3]), Rotation.from_matrix(B1[:3, :3])
        B = np.eye(4)
        B[:3, :3] = (a * Rotation.from_rotvec((a.inv() * b).as_rotvec() * t)).as_matrix() * np.linalg.norm(B0[:3, 0])
        B[:3, 3] = B0[:3, 3] * (1 - t) + B1[:3, 3] * t
        return B @ I

    return lambda names: np.stack([one_(n) for n in names])


def weigh(v, f, src, it=12):
    b = src["body"]
    J = len(src["joints"])
    W = np.zeros((len(b["v"]), J))
    np.add.at(W, (np.arange(len(W))[:, None], b["j"]), b["w"])
    d, i = cKDTree(b["v"]).query(v, k=8)
    k = 1 / (d + 0.004) ** 2
    w = np.zeros((len(v), J), np.float32)
    for q in range(8):
        w += (W[i[:, q]] * k[:, q, None]).astype(np.float32)
    w /= w.sum(1, keepdims=True)
    e, _ = edges(f)
    A = sp.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v),) * 2).tocsr()
    D = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1))
    for _ in range(it):
        w = 0.5 * w + 0.5 * (D @ (A @ w))
    o = np.argsort(-w, 1)[:, :4]
    q = np.take_along_axis(w, o, 1)
    return o, q / q.sum(1, keepdims=True)


def pose(v, j, w, M, back=False):
    T = (M[j] * w[..., None, None]).sum(1)
    T = np.linalg.inv(T) if back else T
    return (T[:, :3, :3] @ v[..., None])[..., 0] + T[:, :3, 3]


def part(a):
    F, src, which, t = a
    F0 = F.copy()
    F0[:, :2] = 0.01
    v, f = iso(F0, 0.0)
    j, w = weigh(v, f, src, 2)
    p = pose(v, j, w, mats(which, t)(src["joints"]))
    del w, j
    q = np.floor((sample(p, f, 0.003) - LO2) / H).astype(int)
    ok = ((q >= 0) & (q < N2)).all(1)
    q = q[ok]
    g = np.zeros(N2, bool)
    g[q[:, 0], q[:, 1], q[:, 2]] = True
    g = nd.binary_dilation(g, iterations=2)
    for z in (g[:, 0, :], g[:, -1, :], g[:, :, -1], g[:, :, 0]):
        z[:] = nd.binary_fill_holes(z)
    lab, _ = nd.label(~g)
    s = nd.binary_erosion(lab != lab[0, -1, 0], iterations=2)
    del lab, g
    d = nd.distance_transform_edt(~s) - nd.distance_transform_edt(s) + np.where(s, 0.5, -0.5)
    return (nd.gaussian_filter(d, 1.0) * H).astype(np.float32)


def posed_fields(sex, src, which):
    """the arm and the body, each closed at the shoulder, on the way from standing to sitting: a sleeve minds the arm, the bodice minds the body"""
    F = field(sex).astype(np.float32)
    ax = np.abs(np.arange(N[0]) * H + LO[0] + H / 2).astype(np.float32)[:, None, None]
    k = 0.150 if sex == "w" else 0.185
    R = []
    for t in STEPS:
        for m in (ax - (k + 0.045), (k - 0.015) - ax):
            R.append(np.clip(part((np.maximum(F, m), src, which, t)), -0.04, 0.04).astype(np.float16))
    return np.stack([np.stack(R[i : i + 2]) for i in range(0, len(R), 2)]), F


def fields(sex, src, which):
    if not (WORK / f"{sex}-f.npz").exists():
        PF, F = posed_fields(sex, src, which)
        np.savez_compressed(WORK / f"{sex}-f.npz", PF=PF, F=F.astype(np.float32))
    z = np.load(WORK / f"{sex}-f.npz")
    return z["PF"].astype(np.float32), z["F"]


SEX = {
    "m": dict(src="m6", pose="m2t", hand=(0.588, 1.046, 0.081), elbow=(0.416, 1.23, -0.019), sh=(0.21, 1.428, -0.025)),
    "w": dict(src="w8", pose="w4t", hand=(0.524, 1.063, 0.031), elbow=(0.359, 1.21, -0.063), sh=(0.172, 1.38, -0.061)),
}


def arm(p, s):
    """how far along the arm (m) from the shoulder, and past the wrist"""
    q = p.copy()
    q[:, 0] = np.abs(q[:, 0])
    a, b, c = (np.array(s[k]) for k in ("sh", "elbow", "hand"))
    d1 = (b - a) / np.linalg.norm(b - a)
    d2 = (c - b) / np.linalg.norm(c - b)
    return (q - a) @ d1, (q - c) @ d2


def plane(p, back, front):
    """height below the plane of a neckline that falls from back (z,y) to front (z,y)"""
    (z0, y0), (z1, y1) = back, front
    return y0 + (p[:, 2] - z0) * (y1 - y0) / (z1 - z0) - p[:, 1]


def grid():
    i = np.indices(tuple(N)).reshape(3, -1).T
    return i * H + LO + H / 2


def simp(v, f, n):
    v, f = fs.simplify(v.astype(np.float32), f.astype(np.int32), target_count=n)
    return v.astype(float), f.astype(int)


def relax(v, f, k=6, hold=None):
    e, _ = edges(f)
    A = sp.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v),) * 2).tocsr()
    D = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1))
    for _ in range(k):
        n = normals(v, f)
        d = D @ (A @ v) - v
        d -= n * (d * n).sum(1, keepdims=True)
        if hold is not None:
            d[hold] = 0
        v = v + 0.6 * d
    return v


def drape(v, f, sex, PF, pin, ease, thick, bend, frames=60, sub=12, g=9.8, side=None):
    s = SEX[sex]
    src = load(s["src"])
    j, w = weigh(v, f, src)
    e, o = edges(f)
    L = np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1) * (ease[e].mean(1))
    LB = np.linalg.norm(v[o[:, 0]] - v[o[:, 1]], axis=1)
    E = np.concatenate([e, o]).astype(np.int64)
    r = np.random.default_rng(1).permutation(len(E))
    LL = np.concatenate([L, LB])
    c = np.concatenate([np.full(len(L), 1e-7), np.full(len(LB), bend)])
    t = time.time()
    x = v.copy()
    was = v
    side = np.zeros(len(v), int) if side is None else side.astype(int)
    th = np.broadcast_to(np.asarray(thick, float), (len(v),)).copy()
    for k, u in enumerate(STEPS):
        M = mats(s["pose"], u)(src["joints"])
        now = pose(v, j, w, M)
        x = x + now - was
        was = now
        x = run(
            x,
            np.where(pin, 0.0, 1.0),
            E[r],
            LL[r],
            c[r],
            PF[k],
            LO2 + H / 2,
            H,
            th,
            frames if u == 1 else 14,
            sub,
            0.35,
            0.997,
            g,
            0.0,
            np.zeros((len(v), 2)),
            side,
        )
    print("drape", len(v), "verts", round(time.time() - t, 1), "s", flush=True)
    return x, pose(x, j, w, M, True), j, w


def quads(ns, nu):
    I = np.arange(ns * nu).reshape(ns, nu)
    a, b, c, d = I[:-1, :-1].ravel(), I[1:, :-1].ravel(), I[1:, 1:].ravel(), I[:-1, 1:].ravel()
    return np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)])


def neck(p):
    """a round neck: close at the shoulders, a little lower in front"""
    a = plane(p, (-0.14, 1.470), (0.035, 1.393))
    r = np.hypot(p[:, 0], np.minimum(p[:, 2] + 0.055, 0) * 0.95) - 0.070
    k = 0.036
    return np.minimum(np.maximum(a, r) + np.maximum(0, k - np.abs(a - r)) ** 2 / (4 * k), 1.478 - p[:, 1])


def women():
    s = SEX["w"]
    src = load(s["src"])
    PF, F = fields("w", src, "w4t")
    grid()

    def make(off, n, hem, keep):
        v, f = iso(F - off, 0.0)
        v, f = clip(v, f, v[:, 1] - hem + 0.03)
        v, f = simp(v, f, n)
        v = relax(v, f, 4)
        v, f = clip(v, f, neck(v))
        v, f = clip(v, f, v[:, 1] - hem)
        return clip(v, f, keep(v))

    def sleeve(p):
        a, w = arm(p, s)
        return 0.042 - np.where(np.abs(p[:, 0]) > 0.36, w, -1)

    def done(name, **k):
        np.savez(name, **k)

    def bodice(name, off, ease_, thick, hem, n=26000, bend=3e-5):
        v, f = make(off, n, hem, sleeve)
        on = np.clip((np.abs(v[:, 0]) - 0.165) / 0.05, 0, 1)
        pin = (neck(v) < 0.010) | (sleeve(v) < 0.012)
        x, b, j, w = drape(v, f, "w", PF, pin, 1 + ease_ * on, thick, bend, side=on > 0.5)
        done(name, v=v, f=f, x=x, b=b, j=j, w=w)
        return x, f, j, w

    BODY = np.minimum(PF[-1][0], PF[-1][1])[None]

    def snap(p, o):
        for _ in range(12):
            q = (p - LO2 - H / 2) / H
            d = nd.map_coordinates(BODY[0], q.T, order=1, mode="nearest")
            g = np.stack(
                [
                    nd.map_coordinates(BODY[0], (q + e).T, order=1, mode="nearest")
                    - nd.map_coordinates(BODY[0], (q - e).T, order=1, mode="nearest")
                    for e in np.eye(3)
                ],
                1,
            )
            g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9
            p = p - np.clip(d - o, -0.02, 0.02)[:, None] * g
        return p, g

    def cloth_(X, restu, rests, pin, thick, frames, sub=14, shear=2e-6, bend=2e-6, selfd=0.0055):
        """X: ns x nu x 3, a woven sheet: threads hardly stretch, the bias gives"""
        ns, nu = X.shape[:2]
        I = np.arange(ns * nu).reshape(ns, nu)
        e = []
        L = []
        c = []

        def add(a, b, l, k):
            e.append(np.stack([a.ravel(), b.ravel()], 1))
            L.append(np.broadcast_to(l, a.shape).ravel().copy())
            c.append(np.full(a.size, k))

        ru = np.broadcast_to(np.asarray(restu, float), (nu - 1,))
        add(I[:, :-1], I[:, 1:], ru, 1e-8)
        add(I[:-1], I[1:], rests, 1e-8)
        d = np.hypot(ru, rests)
        add(I[:-1, :-1], I[1:, 1:], d, shear)
        add(I[1:, :-1], I[:-1, 1:], d, shear)
        add(I[:, :-2], I[:, 2:], ru[1:] + ru[:-1], bend)
        add(I[:-2], I[2:], 2 * rests, bend)
        e = np.concatenate(e).astype(np.int64)
        L = np.concatenate(L)
        c = np.concatenate(c)
        r = np.random.default_rng(2).permutation(len(e))
        t = time.time()
        sk = np.stack(np.meshgrid(np.arange(ns), np.arange(nu), indexing="ij"), -1).reshape(-1, 2).astype(float)
        x = run(
            X.reshape(-1, 3).astype(np.float64).copy(),
            np.where(pin.ravel(), 0.0, 1.0),
            e[r],
            L[r],
            c[r],
            BODY,
            LO2 + H / 2,
            H,
            np.full(ns * nu, thick),
            frames,
            sub,
            0.45,
            0.995,
            9.8,
            selfd,
            sk,
            np.zeros(ns * nu, int),
        )
        print("sheet", ns, nu, round(time.time() - t, 1), "s", flush=True)
        return x

    def curve(pts, n):
        pts = np.array(pts, float)
        t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
        c = CubicSpline(t / t[-1], pts)
        return c(np.linspace(0, 1, n))

    def even(p, n):
        t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        q = np.linspace(0, t[-1], n)
        return np.stack([np.interp(q, t, p[:, k]) for k in range(3)], 1), t[-1]

    def ribbon(A, B, nu, ns, W, pl, o=0.008, step=0.0045):
        """knife pleats: each face runs up to its fold and lies over the start of the next; the cloth is as wide everywhere, so where the fan narrows they overlap more"""
        pa, la = even(A, nu)
        pb, lb = even(B, nu)
        fan = np.linalg.norm(pa - pb, axis=1)
        q = fan / pl
        w = W / pl
        back = np.maximum((w - q) / 2, 0)
        front = w - back
        X = np.zeros((ns, nu, 3))
        for i in range(ns):
            c = i / (ns - 1) * W
            k = min(int(c / w + 1e-9), pl - 1)
            c -= k * w
            up = c <= front
            lat = np.where(up, k * q + c, k * q + front - (c - front))
            hh = step * front / np.maximum(q, 1e-4)
            h = np.where(up, hh * c / front, hh - (c - front) / np.maximum(back, 1e-6) * (hh - step * 0.0))
            t = (lat / np.maximum(fan, 1e-6))[:, None]
            p, g = snap(pa * (1 - t) + pb * t, o)
            X[i] = p + g * np.minimum(h, 0.026)[:, None]
        return X, (la, lb)

    x, f, j, w = bodice(WORK / "blouse.npz", 0.0045, 0.02, 0.0035, 0.86)
    # the pallu: from the right side of the waist, across, over the left shoulder and down the back, in pleats
    nu, ns, W, pl = 100, 109, 0.66, 6
    hi = [
        (-0.152, 1.03, -0.03),
        (-0.140, 1.13, 0.045),
        (-0.085, 1.235, 0.112),
        (-0.005, 1.335, 0.075),
        (0.050, 1.405, 0.012),
        (0.082, 1.432, -0.05),
        (0.082, 1.38, -0.12),
        (0.07, 1.27, -0.15),
        (0.06, 1.15, -0.16),
    ]
    lo = [
        (0.085, 0.99, 0.085),
        (0.092, 1.08, 0.09),
        (0.100, 1.19, 0.115),
        (0.115, 1.30, 0.085),
        (0.128, 1.385, 0.02),
        (0.136, 1.415, -0.05),
        (0.142, 1.36, -0.12),
        (0.155, 1.25, -0.14),
        (0.16, 1.13, -0.15),
    ]
    A, B = curve(hi, 300), curve(lo, 300)
    X, l = ribbon(A, B, nu, ns, W, pl)
    top = int(np.argmax(X[ns // 2, :, 1]))
    d = np.linalg.norm(np.diff(X, axis=1), axis=2).mean(1)
    print("lengths", l, "line", d.min(), d.max())
    pin = np.zeros((ns, nu), bool)
    pin[:, :2] = True
    pin[:, top - 1 : top + 2] = True
    restu = (np.linalg.norm(np.diff(X, axis=1), axis=2)).mean(0) * 1.012
    p = cloth_(X, restu, W / (ns - 1), pin, 0.0075, 45, selfd=0.0038)
    np.savez(WORK / "pallu.npz", x=p, ns=ns, nu=nu)
    # the saree round the waist, over the end of the pallu, with its row of pleats in front
    v, f = iso(F - 0.013, 0.0)
    v, f = simp(v, f, 26000)
    v = relax(v, f, 4)
    v, f = clip(v, f, 1.055 - 0.10 * v[:, 0] - v[:, 1])
    v, f = clip(v, f, v[:, 1] - 0.80)
    v, f = clip(v, f, 0.30 - np.abs(v[:, 0]))
    ang = (v[:, 0] + 0.02) / 0.012
    m = np.exp(-(((v[:, 0] + 0.02) / 0.07) ** 4)) * (v[:, 2] > 0) * np.clip((1.045 - v[:, 1]) / 0.05, 0, 1)
    n_ = normals(v, f)
    v = v + n_ * (m * (0.006 * (2 * np.abs(ang % 1 - 0.5))))[:, None]
    x2, b2, j2, w2 = drape(v, f, "w", PF, (v[:, 1] > 1.04 - 0.10 * v[:, 0]), np.ones(len(v)), 0.0135, 1e-6, 30, 12)
    done(WORK / "wrap.npz", v=v, f=f, x=x2, b=b2, j=j2, w=w2)

    x, f, j, w = bodice(WORK / "kurti.npz", 0.0085, 0.045, 0.0045, 0.82)
    # the dupatta: one length of light cloth, laid over both shoulders, its middle falling in front
    mirror = lambda p: [(-a, b, c) for a, b, c in p]
    hi = [
        (0.050, 1.18, -0.165),
        (0.066, 1.33, -0.15),
        (0.084, 1.432, -0.05),
        (0.074, 1.36, 0.055),
        (0.045, 1.27, 0.118),
        (0, 1.235, 0.115),
    ]
    lo = [
        (0.115, 1.16, -0.155),
        (0.125, 1.32, -0.14),
        (0.134, 1.415, -0.05),
        (0.140, 1.32, 0.05),
        (0.105, 1.17, 0.115),
        (0, 1.085, 0.105),
    ]
    A = curve(hi + mirror(hi[-2::-1]), 500)
    B = curve(lo + mirror(lo[-2::-1]), 500)
    nu, ns, W, pl = 150, 73, 0.50, 4
    X, l = ribbon(A, B, nu, ns, W, pl, 0.013)
    Y = X[ns // 2, :, 1]
    h = nu // 2
    t1 = int(np.argmax(Y[:h]))
    t2 = h + int(np.argmax(Y[h:]))
    seg = np.linalg.norm(np.diff(X, axis=1), axis=2)
    np.arange(ns) / (ns - 1)
    print("lengths", l, t1, t2)
    pin = np.zeros((ns, nu), bool)
    pin[:, t1 - 1 : t1 + 2] = True
    pin[:, t2 - 1 : t2 + 2] = True
    rest = seg.mean(0)
    rest[t1:t2] = seg[:, t1:t2].sum(1).mean() / (t2 - t1) * 1.03
    p = cloth_(X, rest, W / (ns - 1), pin, 0.0125, 70, selfd=0.0038, shear=2e-5, bend=1e-6)
    np.savez(WORK / "dupatta.npz", x=p, ns=ns, nu=nu)


def men():
    s = SEX["m"]
    src = load("m6")
    PF, F = fields("m", src, "m2t")
    P = grid()

    def collar(p):
        return plane(p, (-0.115, 1.545), (0.075, 1.487))  # >0 below the line where the collar is sewn on

    def make(off, off2, high, keep, n, hem=0.84):
        c = collar(P)
        o = np.where(c < 0, off2, off) - 0.0 * c
        G = F - nd.gaussian_filter(o.reshape(N), 1.0)
        v, f = iso(G, 0.0)
        v, f = clip(v, f, v[:, 1] - hem + 0.02)
        v, f = simp(v, f, n)
        v = relax(v, f, 4)
        c = -collar(v)
        v, f = clip(v, f, high - c)
        v, f = clip(v, f, v[:, 1] - hem)
        return clip(v, f, keep(v))

    def sleeve(p):
        a, w = arm(p, s)
        return 0.046 - np.where(np.abs(p[:, 0]) > 0.40, w, -1)

    v, f = make(0.012, 0.007, 0.036, sleeve, 46000)

    def done(name, v, f, x, back, j, w):
        np.savez(name, v=v, f=f, x=x, b=back, j=j, w=w)

    a, _ = arm(v, s)
    onarm = np.clip((np.abs(v[:, 0]) - 0.2) / 0.05, 0, 1)
    ease = 1.0 + 0.05 * onarm
    pin = (collar(v) < 0.012) | (sleeve(v) < 0.012)
    x, b, j, w = drape(v, f, "m", PF, pin, ease, 0.004, 3e-5, side=onarm > 0.5)
    done(WORK / "kurta.npz", v, f, x, b, j, w)

    # the waistcoat that goes over it: no sleeves, a stiffer cloth, its own collar
    def hole(p):
        x = np.abs(p[:, 0])
        lim = 0.176 - 0.030 * np.exp(-(((p[:, 1] - 1.415) / 0.055) ** 2))
        return np.where(p[:, 1] < 1.30, 0.235 - x, lim - x)

    v, f = make(0.021, 0.0125, 0.031, hole, 40000, 0.92)
    pin = collar(v) < 0.03
    x, b, j, w = drape(v, f, "m", PF, pin, np.full(len(v), 1.0), 0.0135, 2e-7, 40, 12)
    done(WORK / "jacket.npz", v, f, x, b, j, w)


def sheet(name, like, sex):
    z = np.load(name)
    ns, nu = int(z["ns"]), int(z["nu"])
    x = z["x"]
    f = quads(ns, nu)
    b = np.load(like)
    _, i = cKDTree(b["x"]).query(x, k=6)
    SEX[sex]
    J = 80
    w = np.zeros((len(x), J))
    for q in range(6):
        np.add.at(w, (np.arange(len(x))[:, None], b["j"][i[:, q]]), b["w"][i[:, q]] / 6)
    g = w.reshape(ns, nu, J)
    for _ in range(30):
        p = np.pad(g, ((1, 1), (1, 1), (0, 0)), mode="edge")
        g = 0.2 * (g + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:])
    w = g.reshape(-1, J)
    o = np.argsort(-w, 1)[:, :4]
    w = np.take_along_axis(w, o, 1)
    return x, f, o, w / w.sum(1, keepdims=True), ns, nu


def pack(name, sex, parts):
    s = SEX[sex]
    names = load(s["src"])["joints"]
    M = mats(s["pose"])(names)
    P = []
    T = []
    base = 0
    for k, (x, f, j, w, uv, trim, front, n) in enumerate(parts):
        nn = normals(x, f)
        if not n:
            v, g = x.astype(float), f
        else:
            v, g = fs.simplify(x.astype(np.float32), f.astype(np.int32), target_count=min(n, len(f) - 1))
        v = v.astype(float)
        d, i = cKDTree(x).query(v)
        i = i.ravel()
        m0 = normals(v, g)
        j, w = j[i], w[i]
        n_ = nn[i]
        bad = (n_ * m0).sum(1) < 0.2
        n_[bad] = m0[bad]
        n_ = np.nan_to_num(n_)
        lost = (
            np.linalg.norm(n_, axis=1) < 0.5
        )  # a point of a thread-thin triangle faces nowhere: it takes its neighbour's way
        n_[lost] = n_[~lost][cKDTree(v[~lost]).query(v[lost])[1]]
        Tm = (M[j] * w[..., None, None]).sum(1)
        I = np.linalg.inv(Tm)
        r = (I[:, :3, :3] @ v[..., None])[..., 0] + I[:, :3, 3]
        rn = (I[:, :3, :3] @ n_[..., None])[..., 0]
        rn /= np.linalg.norm(rn, axis=1, keepdims=True) + 1e-9
        if n:
            q, z = cKDTree(x).query(v, k=5)
            near = np.abs(uv[z] - uv[i][:, None]).max(-1) < 0.03
            q = near / (q + 0.0015) ** 2
            q /= q.sum(1, keepdims=True)
            U = (uv[z] * q[..., None]).sum(1)
            t_ = (np.clip(trim[z], -0.01, 0.1) * q).sum(1)
        else:
            U, t_ = uv, trim
        P.append((r, rn, j, w, U, np.clip(t_, 0, 0.1), front[i], np.full(len(v), k)))
        T.append(g + base)
        base += len(v)
        print(name, k, len(v), len(g), "off mm", round(d.max() * 1000, 1), "bad", int(bad.sum()))
    r, rn, j, w, uv, tr, fr, k = (np.concatenate([p[q] for p in P]) for q in range(8))
    used, jj = np.unique(j, return_inverse=True)
    jj = jj.reshape(j.shape)
    W = np.floor(w * 255 + 0.5).astype(int)
    W[:, 0] += 255 - W.sum(1)
    g = np.concatenate(T)
    head = json.dumps({"n": len(r), "t": g.size, "bones": [names[u] for u in used]}, separators=(",", ":")).encode()
    head += b" " * (-(len(head) + 4) % 4)
    a = lambda x, t: np.ascontiguousarray(x).astype(t).tobytes()
    body = a(np.round(r * 20000), "<i2")
    body += b"\0" * (-len(body) % 4)
    body += (
        a(np.c_[np.round(rn * 127), np.zeros(len(r))], "i1")
        + a(jj, "u1")
        + a(W, "u1")
        + a(np.round(uv * 20000), "<i2")
        + a(np.c_[np.round(tr * 2550), fr * 255, k, np.zeros(len(r))], "u1")
        + a(g, "<u2")
    )
    open(OUT + "/" + name + ".bin", "wb").write(struct.pack("<I", len(head)) + head + body)
    print(name, len(r), (8 + len(head) + len(body)) // 1024, "KB")


def shellpart(file, sex, trimf, n, cut=None):
    z = np.load(file)
    v, f, x = z["v"], z["f"], z["x"]
    s = SEX[sex]
    if cut is not None:
        k = cut(v) > 0
        f = f[k[f].any(1)]
        u, i = np.unique(f, return_inverse=True)
        f = i.reshape(-1, 3)
        v, x = v[u], x[u]
        j, w = z["j"][u], z["w"][u]
    else:
        j, w = z["j"], z["w"]
    a, b = arm(v, s)
    on = np.abs(v[:, 0]) > s["sh"][0] + 0.02
    uv = np.where(on[:, None], np.stack([v[:, 2] * 1.0, a], 1), v[:, :2])
    return x, f, j, w, uv, trimf(v), ((v[:, 2] > 0.0) & ~on).astype(float), n


def sheetpart(name, like, sex, W, rest, n):
    x, f, j, w, ns, nu = sheet(name, like, sex)
    k = np.zeros((ns, nu), bool)
    k[:, ::2] = True
    k = np.flatnonzero(k)
    x, j, w = x[k], j[k], w[k]
    nu = (nu + 1) // 2
    f = quads(ns, nu)
    a = np.repeat(np.linspace(0, W, ns), nu)
    l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x.reshape(ns, nu, 3), axis=1), axis=2).mean(0))]
    b = np.tile(l, ns)
    return (
        x,
        f,
        j,
        w,
        np.stack([a, b], 1),
        np.minimum(np.minimum(a, W - a), np.minimum(b, l[-1] - b) if rest else 9),
        np.zeros(len(x)),
        n,
    )


sl = lambda s, e: lambda p: e - np.where(np.abs(p[:, 0]) > 0.36, arm(p, SEX[s])[1], -1)
wn = lambda p: np.minimum(neck(p), sl("w", 0.042)(p))
mn = lambda p: np.minimum(plane(p, (-0.115, 1.545), (0.075, 1.487)) + 0.036, sl("m", 0.046)(p))


def packed():
    pack(
        "saree",
        "w",
        [
            shellpart(WORK / "blouse.npz", "w", wn, 13000),
            sheetpart(WORK / "pallu.npz", WORK / "blouse.npz", "w", 0.66, 0, 0),
            shellpart(WORK / "wrap.npz", "w", lambda p: 1.055 - 0.10 * p[:, 0] - p[:, 1], 4500),
        ],
    )
    pack(
        "suit",
        "w",
        [
            shellpart(WORK / "kurti.npz", "w", wn, 15000),
            sheetpart(WORK / "dupatta.npz", WORK / "kurti.npz", "w", 0.50, 1, 0),
        ],
    )
    pack("kurta", "m", [shellpart(WORK / "kurta.npz", "m", mn, 20000)])
    hole = lambda p: np.where(
        np.abs(p[:, 0]) > 0.145, 1, np.where(plane(p, (-0.115, 1.545), (0.075, 1.487)) < 0.012, 1, -1)
    )
    pack(
        "jacket",
        "m",
        [
            shellpart(WORK / "kurta.npz", "m", mn, 15000, hole),
            shellpart(WORK / "jacket.npz", "m", lambda p: plane(p, (-0.115, 1.545), (0.075, 1.487)) + 0.031, 11000),
        ],
    )


if __name__ == "__main__":
    WORK.mkdir(parents=True, exist_ok=True)
    pathlib.Path(OUT).mkdir(exist_ok=True)
    dummy("w", ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8", "w9"])
    dummy("m", ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10", "m11", "m12"])
    women()
    men()
    packed()
