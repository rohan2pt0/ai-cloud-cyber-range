"""Dress the natural person and hang him on the same skeleton as the anatomical figure, so both move with one body.

    python natural.py person.npz skin.npz ao.npy... OUT.npz

His arms are let down from MakeHuman's open pose to the atlas's, his own joints are kept (nothing is stretched), a T-shirt and shorts are cut from his
own surface, and every point of him learns which muscles lie under it, from the anatomical figure."""
import sys

import numpy as np
from motion import between, unit
from rig import halves
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from table import MUSCLES

KIND = {"body": 0, "eyes": 1, "hair": 2, "brows": 3, "lashes": 4, "shoes": 5, "shirt": 6, "shorts": 7, "suit": 8}
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
FLIP = np.array([-1.0, 1, 1])


def finer(p, g):
    """Each triangle in four, the new points on a soft curve through the old ones (Loop's rule, joined over the seams of the picture)."""
    _, one = np.unique(np.round(p["v"] * 1e6), axis=0, return_inverse=True)
    es = np.sort(np.vstack([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]), 1)
    eu, inv = np.unique(es, axis=0, return_inverse=True)
    k, t = len(p["v"]), len(g)
    ab, bc, ca = (k + inv[i * t : (i + 1) * t] for i in range(3))
    p = {q: np.concatenate([x, (x[eu[:, 0]] + x[eu[:, 1]]) / 2]) for q, x in p.items()}
    g = np.vstack([np.c_[g[:, 0], ab, ca], np.c_[g[:, 1], bc, ab], np.c_[g[:, 2], ca, bc], np.c_[ab, bc, ca]])
    _, one = np.unique(np.round(p["v"] * 1e6), axis=0, return_inverse=True)
    e = one[np.vstack([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]])]
    q = one.max() + 1
    L = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(q, q)).tocsr()
    L = L.multiply(1 / np.maximum(np.asarray(L.sum(1)), 1)).tocsr()
    Y = np.zeros((q, 3))
    Y[one] = p["v"]
    for amount in (0.55, -0.53) * 3:                                            # smooth without shrinking (Taubin)
        Y += amount * (L @ Y - Y)
    p["v"] = Y[one]
    return p, g


def cut(p, g, h):
    """The part where h > 0, cut exactly along h = 0, so an edge is a clean line whatever the size of the triangles."""
    k, new, add, seen = len(h), [], [], {}

    def mid(i, j):
        i, j = min(i, j), max(i, j)
        if (i, j) not in seen:
            seen[i, j] = k + len(add)
            add.append((i, j, h[i] / (h[i] - h[j])))
        return seen[i, j]
    s = (h[g] > 0).sum(1)
    for t in g[(s > 0) & (s < 3)]:
        q = []
        for i, j in zip(t, np.roll(t, -1), strict=True):
            if h[i] > 0:
                q.append(i)
            if (h[i] > 0) != (h[j] > 0):
                q.append(mid(i, j))
        new += [(q[0], q[n], q[n + 1]) for n in range(1, len(q) - 1)]
    if add:
        i, j, w = (np.array(x) for x in zip(*add, strict=True))
        p = {n: np.concatenate([x, x[i] * (1 - w[:, None]) + x[j] * w[:, None]]) for n, x in p.items()}
    return p, np.vstack([g[s == 3], np.array(new, int).reshape(-1, 3)])


def rims(v, g):
    """The open edges of a piece, as pairs of points, seams of the picture not counted."""
    _, one = np.unique(np.round(v * 1e6), axis=0, return_inverse=True)
    e = np.vstack([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]])
    _, inv, n = np.unique(np.sort(one[e], 1), axis=0, return_inverse=True, return_counts=True)
    return e[n[inv] == 1]


edge = lambda v, g: v[np.unique(rims(v, g))]


def turned(p, g):
    """A hem turned inwards, so the cloth has a thickness you can see."""
    v, e = p["v"], rims(p["v"], g)
    use = np.unique(e)
    n = np.zeros_like(v)
    for i in range(3):
        np.add.at(n, g[:, i], np.cross(v[g[:, 1]] - v[g[:, 0]], v[g[:, 2]] - v[g[:, 0]]))
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    at = np.full(len(v), -1)
    for step, (deep, rise) in enumerate(((0.0035, 0.0), (0.005, 0.03))):
        k = len(p["v"])
        ring = {q: x[use] for q, x in p.items()} | {"v": v[use] - n[use] * deep + [0, 0, rise]}
        p = {q: np.concatenate([x, ring[q]]) for q, x in p.items()}
        was, at = (np.arange(len(v)) if step == 0 else at), np.full(len(v), -1)
        at[use] = k + np.arange(len(use))
        a, b = e.T
        g = np.vstack([g, np.c_[was[b], was[a], at[a]], np.c_[was[b], at[a], at[b]]])
    return p, g


def joints(B, O):
    """His own joints on the right side and the middle, in our names. O: the atlas's, for the two that MakeHuman does not have."""
    h = lambda n: B[n][0]
    J = {"pelvis": h("thigh_r") * [0, 1, 1], "lumbar": h("spine_01"), "thorax": h("spine_03"), "neck": h("neck_01"), "skull": h("head"), "femur": h("thigh_r"), "tibia": h("calf_r"), "patella": h("calf_r"), "foot": h("foot_r"), "toes": h("ball_r"),
         "humerus": h("upperarm_r"), "ulna": h("lowerarm_r"), "hand": h("hand_r"), "finger00": h("thumb_02_r"), "finger02": h("thumb_03_r")}  # fmt: skip
    for i, f in enumerate(("index", "middle", "ring", "pinky"), 1):
        for j in range(3):
            J[f"finger{i}{j}"] = h(f"{f}_0{j + 1}_r")
    J["scapula"] = J["humerus"] + O["scapula"] - O["humerus"]
    J["clavicle"] = np.array([-0.018, J["humerus"][1] + O["clavicle"][1] - O["humerus"][1], J["humerus"][2] + 0.012])
    J["radius"] = J["ulna"] + O["radius"] - O["ulna"]
    return {k: np.array(v, float) for k, v in J.items()}


def twist(R, ax):
    q = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]])
    w = np.sqrt(max(0, 1 + np.trace(R))) / 2
    return (np.degrees(2 * np.arctan2(q @ ax / (4 * w), w)) + 180) % 360 - 180


def main(src, atlas, *rest):
    *sky, out = rest
    D, K = np.load(src), np.load(atlas)
    names = [str(b) for b in D["bones"]]
    O = {k[2:]: K[k] for k in K.files if k.startswith("J/")}
    J = joints({b: D["B/" + b] for b in names}, O)
    # the arms come down: elbow and wrist take the atlas's directions, and the forearm's turn is spread along it
    hand = lambda j: (unit(j["finger20"] - j["hand"]), unit(j["finger10"] - j["finger40"]))
    ho = -K["axes"][1]
    up, lo = J["ulna"] - J["humerus"], J["hand"] - J["ulna"]
    U = between(O["ulna"] - O["humerus"], ho, up, np.cross(up, lo))
    L = between(O["hand"] - O["ulna"], ho, lo, np.cross(up, lo))
    H = between(*hand(O), *hand(J))
    ax = unit(O["hand"] - O["ulna"])
    turn = twist(H @ L.T, ax)
    A = {"humerus": J["humerus"].copy()}
    A["ulna"] = A["humerus"] + U @ up
    A["hand"] = A["ulna"] + L @ lo
    print("forearm turned", round(turn), "degrees")

    def lower(v, w):
        """The arms let down. v: points of the right side."""
        g = {b: w[:, names.index(b)] for b in names if b.endswith("_r")}
        arm, fore = g["upperarm_r"], g["lowerarm_r"]
        hnd = sum(x for b, x in g.items() if b.split("_")[0] in ("hand", "thumb", "index", "middle", "ring", "pinky"))
        t = np.clip((v - J["ulna"]) @ lo / (lo @ lo), 0, 1)
        a = np.radians(turn * smooth(0.05, 0.97, t))[:, None]
        p = (v - J["ulna"]) @ L.T
        p = p * np.cos(a) + np.cross(ax, p) * np.sin(a) + np.outer(p @ ax, ax) * (1 - np.cos(a)) + A["ulna"]
        q = (v - J["humerus"]) @ U.T + A["humerus"]
        r = (v - J["hand"]) @ H.T + A["hand"]
        return v * (1 - arm - fore - hnd)[:, None] + q * arm[:, None] + p * fore[:, None] + r * hnd[:, None]
    N = dict(J) | A
    for k in J:
        if k.startswith("finger"):
            N[k] = H @ (J[k] - J["hand"]) + A["hand"]
    N["radius"] = A["ulna"] + O["radius"] - O["ulna"]

    def hang(v, w):
        """MakeHuman's weights on our bones, for the right side's points."""
        g = lambda b: w[:, names.index(b)]
        back = smooth(-0.035, 0.03, v[:, 1] - N["humerus"][1])
        cl = g("clavicle_r")
        W = {"pelvis": g("pelvis") + g("Root"), "lumbar": g("spine_01") + g("spine_02") * 0.7, "thorax": g("spine_02") * 0.3 + g("spine_03") + cl * 0.25, "neck": g("neck_01"), "skull": g("head"), "clavicle": cl * 0.75 * (1 - back) * 0.6, "scapula": cl * 0.75 * (back + (1 - back) * 0.4),
             "humerus": g("upperarm_r"), "ulna": g("lowerarm_r"), "hand": g("hand_r") + g("thumb_01_r"), "finger00": g("thumb_02_r"), "finger02": g("thumb_03_r"), "femur": g("thigh_r"), "tibia": g("calf_r"), "foot": g("foot_r"), "toes": g("ball_r")}  # fmt: skip
        for i, f in enumerate(("index", "middle", "ring", "pinky"), 1):
            for j in range(3):
                W[f"finger{i}{j}"] = g(f"{f}_0{j + 1}_r")
        W = halves(W)
        t = np.clip((v - N["ulna"]) @ (N["hand"] - N["ulna"]) / ((N["hand"] - N["ulna"]) ** 2).sum(), 0, 1)
        f, half = W["ulna"], np.clip(1 - np.abs(t - 0.5) / 0.4, 0, 1)
        W["foreHalf"], W["ulna"], W["radius"] = f * half, f * (1 - half) * (t < 0.5), f * (1 - half) * (t >= 0.5)
        return W

    # every part, each side worked out as a right side, and mirrored back
    P = {}
    segs = None
    swap = [names.index(b[:-1] + {"r": "l", "l": "r"}[b[-1]]) if b[-2:] in ("_r", "_l") else i for i, b in enumerate(names)]
    for part in ("body", "eyes", "brows", "lashes", "hair", "shoes", "suit"):
        v, w = D[part + "/v"].astype(float), D[part + "/w"].astype(float)
        w /= np.maximum(w.sum(1, keepdims=True), 1e-9)
        left = v[:, 0] > 0
        rv, rw = np.where(left[:, None], v * FLIP, v), np.where(left[:, None], w[:, swap], w)
        # near the middle a point may hang a little on the other side: fold it over
        for b in names:
            if b.endswith("_l"):
                i = names.index(b)
                rw[:, swap[i]] += rw[:, i]
                rw[:, i] = 0
        nv = lower(rv, rw)
        lid = D[part + "/lid"] if part + "/lid" in D.files else np.zeros_like(v)
        W = hang(nv, rw)
        segs = segs or sorted(W)
        P[part] = {"v": np.where(left[:, None], nv * FLIP, nv), "f": D[part + "/f"], "uv": D[part + "/uv"], "W": np.stack([W[s] for s in segs], 1), "left": left, "lid": lid, "src": D[part + "/src"], "hem": np.ones(len(v))}
    b = P["body"]
    v = b["v"]
    # the seams of the picture cut the skin into islands: the shape is worked out on the whole skin
    u, whole = np.unique(b["src"], return_inverse=True)
    m = len(u)
    f = whole[b["f"]]
    V = np.zeros((m, 3))
    V[whole] = v
    e2 = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    G = coo_matrix((np.ones(len(e2) * 2), (np.r_[e2[:, 0], e2[:, 1]], np.r_[e2[:, 1], e2[:, 0]])), shape=(m, m)).tocsr()
    G.data[:] = 1
    G = G.multiply(1 / np.maximum(np.asarray(G.sum(1)), 1)).tocsr()

    def normals(V):
        g = np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]])
        a = np.zeros_like(V)
        for i in range(3):
            np.add.at(a, f[:, i], g)
        return a / np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-12)
    R = np.where(V[:, :1] > 0, V * FLIP, V)
    seg = {s: np.zeros(m) for s in segs}
    for i, s in enumerate(segs):
        seg[s][whole] = b["W"][:, i]
    # his clothes: MakeHuman's own T-shirt, and its trousers cut to training shorts; and, for the view of the muscles, a suit cut from his own surface
    c, tip = N["neck"] + [0, -0.030, -0.050], unit([0, -0.10, 1.0])
    e = P.pop("suit")
    _, one = np.unique(e["src"], return_inverse=True)
    q = one.max() + 1
    piece = connected_components(coo_matrix((np.ones(len(e["f"]) * 2), (one[e["f"][:, [0, 1]].T.ravel()], one[e["f"][:, [1, 2]].T.ravel()])), shape=(q, q)), False)[1][one]
    top = piece == piece[e["v"][:, 2].argmax()]
    along = lambda a, c, R: (R - N[a]) @ (N[c] - N[a]) / np.linalg.norm(N[c] - N[a])
    skin_at = cKDTree(V)
    NV, rim = normals(V), []
    for name, on in (("shirt", top), ("shorts", ~top)):
        g = e["f"][on[e["f"]].all(1)]
        keep = np.unique(g)
        p = {k: e[k][keep].astype(float) for k in ("v", "uv", "W", "lid")}
        g = np.searchsorted(keep, g)
        if name == "shorts":
            p, g = finer(p, g)
            r = np.where(p["v"][:, :1] > 0, p["v"] * FLIP, p["v"])
            p, g = cut(p, g, along("tibia", "femur", r) - 0.105)                  # just above the knee, a clean edge
            hemline = np.percentile(P["shirt"]["v"][:, 2], 1)
            g = g[p["v"][g][:, :, 2].min(1) < hemline + 0.025]                      # what the shirt covers is left out, so it can never show through
            rim.append(edge(p["v"], g))
            p, g = turned(p, g)
        else:
            rim.append(edge(p["v"], g))
        used = np.unique(g)
        if name == "shorts":                                                     # tucked in
            q = skin_at.query(p["v"])[1]
            p["v"] = p["v"] - NV[q] * (0.006 * smooth(-0.012, 0.004, p["v"][:, 2] - hemline))[:, None]
        p = {k: x[used] for k, x in p.items()}
        near = skin_at.query(p["v"], k=3)[1]
        free = smooth(0.004, 0.03, cKDTree(rim[-1]).query(p["v"])[0])
        for _ in range(3):                                                       # cloth is never inside him, and its edges keep their line
            q = skin_at.query(p["v"])[1]
            p["v"] = p["v"] + NV[q] * np.maximum((0.004 if name == "shirt" else 0.001) - ((p["v"] - V[q]) * NV[q]).sum(1), 0)[:, None] * free[:, None]
        P[name] = p | {"f": np.searchsorted(used, g), "from": near, "left": p["v"][:, 0] > 0, "hem": np.ones(len(used))}
    # what the clothes hide of him is left out: the skin that has cloth close outside it
    dress = np.vstack([P[k]["v"] for k in ("shirt", "shorts")])
    d, i = cKDTree(dress).query(V, k=4)
    out_ = ((dress[i] - V[:, None]) * NV[:, None]).sum(2).max(1)
    rim = np.vstack(rim)
    rim = rim[(rim[:, 2] < hemline - 0.03) | (rim[:, 2] > hemline + 0.10)]       # where the shirt lies over the shorts there is no edge to look under
    under = np.where((d[:, 0] < 0.045) & (out_ > -0.015), np.minimum(cKDTree(rim).query(V)[0], 0.05), -0.05)
    armness = seg["ulna"] + seg["elbowHalf"] + seg["foreHalf"] + seg["radius"] + sum(seg[s] for s in segs if s.startswith(("hand", "finger")))
    under[(seg["skull"] > 0.35) | (seg["neck"] > 0.35) | (armness > 0.3)] = -0.05
    suit = np.minimum.reduce([-((V - c) @ tip) + 0.035, np.where(armness > 0.4, along("hand", "ulna", R) - 0.012, 1), np.where(seg["tibia"] + seg["ankleHalf"] + seg["foot"] + seg["toes"] > 0.4, along("foot", "tibia", R) - 0.10, 1)])
    soft = V
    for _ in range(4):
        soft = soft * 0.4 + (G @ soft) * 0.6
    fine = np.zeros(m)                                                          # small detail is smoothed far more than broad shape
    np.add.at(fine, e2.ravel(), np.repeat(np.linalg.norm(V[e2[:, 0]] - V[e2[:, 1]], axis=1), 2))
    fine = smooth(0.017, 0.011, fine / np.bincount(e2.ravel(), minlength=m)) * (R[:, 2] > N["pelvis"][2] - 0.16) * (R[:, 2] < N["neck"][2] - 0.08) * (seg["ulna"] + armness < 0.2)
    for _ in range(3):
        fine = np.maximum(fine, G @ fine)
    for _ in range(150):
        soft = soft * (1 - 0.6 * fine[:, None]) + (G @ soft) * 0.6 * fine[:, None]
    near = (1 - smooth(0.0, 0.03, np.abs(suit)))[:, None] * (R[:, 2:] > N["thorax"][2])     # at the collar it follows him, so the edge is one clean line
    soft = V * near + soft * (1 - near)
    NS = normals(soft)
    NS = NS - np.outer(NS @ tip, tip) * near
    NS /= np.linalg.norm(NS, axis=1, keepdims=True)
    X = soft + NS * np.maximum(0.0030 - ((soft - V) * NS).sum(1), 0.0022)[:, None]
    chest = (V[:, 1] < N["pelvis"][1]) & (V[:, 2] > N["thorax"][2] - 0.02) & (fine > 0.5)
    for sd in (V[:, 0] < 0, V[:, 0] > 0):                                        # over the chest a smooth curve takes the place of the finest detail
        if (chest & sd).sum() < 5:
            continue
        o = np.median(X[chest & sd], 0)
        q = (X - o)[:, [0, 2]] * 20
        r = np.linalg.norm(q, axis=1) / 20
        M = np.c_[np.ones(m), q, q**2, q[:, 0] * q[:, 1]]
        close = np.abs(X[:, 1] - o[1]) < 0.05
        on = close & (r > 0.018) & (r < 0.05)
        X[:, 1] += (M @ np.linalg.lstsq(M[on], X[on, 1], rcond=None)[0] - X[:, 1]) * smooth(0.032, 0.018, r) * close
    p = {k: b[k].astype(float) for k in ("uv", "W", "lid")} | {"v": X[whole], "at": whole[:, None].astype(float)}
    p, g = cut(p, b["f"], suit[whole])
    used = np.unique(g)
    P["suit"] = {k: x[used] for k, x in p.items() if k != "at"} | {"f": np.searchsorted(used, g), "left": p["v"][used, 0] > 0, "hem": np.ones(len(used))}
    P["suit"]["from"] = skin_at.query(P["suit"]["v"], k=2)[1]
    b["hem"] = -suit[whole]                                                    # in the suit, the skin under it is not drawn
    hidden = under[f].min(1) > 0.03
    b["f"] = b["f"][~hidden]

    # what lies under each point: the anatomical figure's muscles, each bone of it laid over his
    keep = [k[:-6] for k in K.files if k.endswith("/belly") and k[0] == "m"]
    order = sorted({k[:-2] for k in K.files if k.endswith("/v")})
    got = np.vstack([np.load(x) for x in sky])
    open_ = got[np.argsort(got[:, 0]), 1]
    at, off = {}, 0
    for k in order:
        at[k] = off
        off += len(K[k + "/v"]) if k != "b:skull" else 0
    nxt = {"pelvis": "lumbar", "lumbar": "thorax", "thorax": "neck", "neck": "skull", "femur": "tibia", "tibia": "foot", "foot": "toes", "humerus": "ulna", "ulna": "hand", "foreHalf": None, "radius": None, "hand": "finger20", "scapula": "humerus", "clavicle": "scapula"}
    T = np.zeros((m, 3))
    tot = np.zeros(m)
    for s in segs:
        a = {"shoulderHalf": "humerus", "chestHalf": "thorax", "elbowHalf": "ulna", "hipHalf": "femur", "kneeHalf": "tibia", "ankleHalf": "foot", "foreHalf": "ulna", "radius": "ulna"}.get(s, s)
        c = nxt.get(a)
        if c:
            x, y = N[c] - N[a], O[c] - O[a]
            if a in ("pelvis", "lumbar", "thorax", "scapula", "clavicle"):
                M = np.diag([O["humerus"][0] / N["humerus"][0], 1, (O["neck"] - O["pelvis"])[2] / (N["neck"] - N["pelvis"])[2]])
            else:
                k = np.linalg.norm(y) / np.linalg.norm(x)
                M = between(y, [1, 0, 0.0], x, [1, 0, 0.0]) @ (np.eye(3) + (k - 1) * np.outer(unit(x), unit(x)))
            p = (R - N[a]) @ M.T + O[a]
        else:
            p = R - N[a] + O[a] if a in N else R
        T += p * seg[s][:, None]
        tot += seg[s]
    T /= tot[:, None]
    Mw, dist = np.zeros((m, len(MUSCLES))), np.full((m, len(MUSCLES)), 1.0)
    ids = {"m:" + x["id"]: i for i, x in enumerate(MUSCLES)}
    for k in keep:
        pv, belly = K[k + "/v"], K[k + "/belly"]
        good = open_[at[k] : at[k] + len(pv)] > 0.12
        if good.sum() < 20:
            continue
        pv = np.where(pv[:, :1] > 0, pv * FLIP, pv)
        d, i = cKDTree(pv[good]).query(T, k=6)
        dist[:, ids[k]] = d[:, 0]
        Mw[:, ids[k]] = belly[good][i].mean(1)
    gap = dist.min(1, keepdims=True)
    Mw *= np.exp(-(((dist - gap) / 0.007) ** 2)) * (gap < 0.05)
    Mw *= (1 - np.clip(sum(seg[s] for s in segs if s.startswith("finger")) + seg["skull"], 0, 1))[:, None]
    print("skin to muscle, mm:", np.percentile(gap[seg["skull"] < 0.1] * 1000, [50, 90, 99]).round(1))
    for _ in range(3):
        Mw = Mw * 0.5 + (G @ Mw) * 0.5
    for part, p in P.items():
        if part == "body" or "from" in p:
            x = Mw[whole] if part == "body" else Mw[p["from"]].mean(1)
            p["mus"] = np.argsort(-x, 1)[:, :4]
            p["heavy"] = np.take_along_axis(x, p["mus"], 1)
        else:
            p["mus"], p["heavy"] = np.full((len(p["v"]), 4), 255), np.zeros((len(p["v"]), 4))
    # the drawing on the suit: for every dot of it the muscle that lies outermost there, how much of it is flesh, and the way its fibres run
    outer, own, soft_, way = [], [], [], []
    for k in order:
        if k[0] not in "mb" or k == "b:skull":
            continue
        good = open_[at[k] : at[k] + len(K[k + "/v"])] > 0.12
        pv, dr = K[k + "/v"][good], K[k + "/dir"][good]
        lf = pv[:, :1] > 0
        outer.append(np.where(lf, pv * FLIP, pv)), way.append(np.where(lf, dr * FLIP, dr)), own.append(np.full(good.sum(), ids.get(k, 255))), soft_.append(K[k + "/belly"][good])
    outer, own, soft_, way = np.vstack(outer), np.concatenate(own), np.concatenate(soft_), np.vstack(way)
    u, Tu, Xu = P["suit"]["uv"] % 1.0, T[P["suit"]["from"]].mean(1), np.where(P["suit"]["v"][:, :1] > 0, P["suit"]["v"] * FLIP, P["suit"]["v"])
    n = 1024
    px, pt, pa = [], [], []
    for t in P["suit"]["f"]:
        a, b_, c_ = u[t] * n - 0.5
        lo, hi = np.floor(np.min([a, b_, c_], 0)).astype(int) - 1, np.ceil(np.max([a, b_, c_], 0)).astype(int) + 2
        E = np.array([b_ - a, c_ - a]).T
        if abs(np.linalg.det(E)) < 1e-9:
            continue
        xy = np.stack(np.meshgrid(np.arange(lo[0], hi[0]), np.arange(lo[1], hi[1])), -1).reshape(-1, 2)
        s = np.linalg.solve(E, (xy - a).T).T
        w = np.c_[1 - s.sum(1), s]
        on = w.min(1) > -1.6 / np.sqrt(abs(np.linalg.det(E)))                    # a little over the edge, so no gap shows at a seam
        J2 = np.linalg.lstsq(E.T, np.array([Xu[t[1]] - Xu[t[0]], Xu[t[2]] - Xu[t[0]]]), rcond=None)[0]   # along the picture's x and y, on his body
        px.append(np.c_[xy[on], np.clip(w[on], 0, 1).min(1) - np.maximum(-w[on].min(1), 0)]), pt.append((w[on]) @ Tu[t]), pa.append(np.broadcast_to(J2, (on.sum(), 2, 3)))
    px, pt, pa = np.vstack(px), np.vstack(pt), np.concatenate(pa)
    keep_ = np.argsort(px[:, 2], kind="stable")
    px, pt, pa = px[keep_], pt[keep_], pa[keep_]
    d, i = cKDTree(outer).query(pt, k=24, workers=-1)
    votes = np.zeros((len(pt), 256), "f4")
    pull = np.exp(-(((d - d[:, :1]) / 0.006) ** 2)) * np.where(own[i] == 255, 0.3, 1)      # flesh before bone: a suit shows the muscle beside a ridge, not the ridge
    for j in range(24):
        votes[np.arange(len(pt)), own[i[:, j]]] += pull[:, j]
    who = votes.argmax(1)
    # on the picture the borders are drawn smooth: every muscle spreads a little, the strongest keeps the dot
    ok = (px[:, 0] >= 0) & (px[:, 0] < n) & (px[:, 1] >= 0) & (px[:, 1] < n)
    X_, Y_ = px[ok, 0].astype(int), n - 1 - px[ok, 1].astype(int)
    first, best, is_ = np.full((n, n), 255), np.zeros((n, n), "f4"), np.zeros((n, n), bool)
    first[Y_, X_], is_[Y_, X_] = who[ok], True
    final = np.full((n, n), 255)
    for w_ in np.unique(who):
        y, x = np.where((first == w_) & is_)
        if not len(y):
            continue
        y0, y1, x0, x1 = max(y.min() - 40, 0), y.max() + 41, max(x.min() - 40, 0), x.max() + 41
        s = gaussian_filter(((first == w_) & is_)[y0:y1, x0:x1].astype("f4"), 6, truncate=3.5)
        b1, f1 = best[y0:y1, x0:x1], final[y0:y1, x0:x1]
        f1[s > b1] = w_
        np.maximum(b1, s, out=b1)
    # how far each dot is from the border of its muscle: the soft groove between two, and the round of the belly
    deep = np.zeros((n, n), "f4")
    for w_ in np.unique(who[who < 255]):
        y, x = np.where(final == w_)
        if not len(y):
            continue
        y0, y1, x0, x1 = max(y.min() - 2, 0), y.max() + 3, max(x.min() - 2, 0), x.max() + 3
        a_ = (final == w_)[y0:y1, x0:x1] | ~is_[y0:y1, x0:x1]
        e_ = distance_transform_edt(a_)
        deep[y0:y1, x0:x1] = np.where((final == w_)[y0:y1, x0:x1], e_, deep[y0:y1, x0:x1])
    deep = gaussian_filter(np.clip(deep / 7, 0, 1), 0.7)
    who_ = final[np.clip(n - 1 - px[:, 1].astype(int), 0, n - 1), np.clip(px[:, 0].astype(int), 0, n - 1)]
    same = (own[i] == who_[:, None]) * pull + 1e-9
    flesh = (soft_[i] * same).sum(1) / same.sum(1)
    dr = way[np.take_along_axis(i, same.argmax(1)[:, None], 1)[:, 0]]
    ex = pa[:, 0] / np.maximum(np.linalg.norm(pa[:, 0], axis=1, keepdims=True), 1e-9)
    ey = pa[:, 1] / np.maximum(np.linalg.norm(pa[:, 1], axis=1, keepdims=True), 1e-9)
    ang = (np.arctan2((dr * ey).sum(1), (dr * ex).sum(1)) / np.pi) % 1.0
    chart = np.zeros((n, n, 3), "u1")
    img = lambda x: gaussian_filter(np.where(is_, x, 0), 4) / np.maximum(gaussian_filter(is_.astype("f4"), 4), 1e-3)
    pic = np.zeros((3, n, n), "f4")
    pic[:, Y_, X_] = np.c_[flesh, np.cos(2 * np.pi * ang), np.sin(2 * np.pi * ang)][ok].T
    fl_, ca_, sa_ = (img(x) for x in pic)
    chart[..., 0] = np.where(is_, final, 255)
    chart[..., 1] = np.round(deep * 31) * 8
    chart[..., 2] = np.where(is_, np.floor((np.arctan2(sa_, ca_) / (2 * np.pi)) % 1.0 * 32) * 8 + np.clip(np.round(fl_ * 7), 0, 7), 0)
    print("drawing:", len(np.unique(who)), "muscles, dots", len(px))
    # one body
    res, nn = {k: [] for k in ("v", "f", "uv", "W", "left", "lid", "hem", "mus", "heavy", "kind")}, 0
    for part, p in P.items():
        used = np.unique(p["f"])
        new = np.full(len(p["v"]), -1)
        new[used] = np.arange(len(used)) + nn
        for k in res:
            if k == "f":
                res[k].append(new[p["f"]])
            elif k == "kind":
                res[k].append(np.full(len(used), KIND[part]))
            else:
                res[k].append(p[k][used])
        nn += len(used)
        print(part, len(used), len(p["f"]))
    res = {k: np.concatenate(x) for k, x in res.items()}
    # the way each point faces, the same on both sides of a seam in the picture, and the soft dark of folds and hollows
    import bpy  # noqa: F401 (brings mathutils)
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    from rig import shade_at
    V, F = res["v"], res["f"]
    _, one = np.unique(np.c_[res["kind"], np.round(V * 1e6)], axis=0, return_inverse=True)
    g = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    a = np.zeros_like(V)
    for i in range(3):
        np.add.at(a, one[F[:, i]], g)
    a = a[one]
    res["n"] = a / np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-12)
    ao = np.ones(len(V))
    for worn, asked in (((0, 1, 5, 6, 7), (0, 5, 6, 7)), ((0, 5, 8), (8,))):                 # once in his clothes, once in the suit
        vis = F[np.isin(res["kind"], worn)[F].all(1) & ((8 not in worn) | (res["hem"][F] > 0).any(1))]
        todo = np.where(np.isin(res["kind"], asked))[0]
        ao[todo] = shade_at(BVHTree.FromPolygons(V.tolist(), vis.tolist()), V[todo], res["n"][todo], Vector)
    res["ao"] = np.interp(ao, [0.05, 0.95], [0, 1])
    W = res.pop("W")
    t4 = np.argsort(-W, 1)[:, :4]
    w = np.take_along_axis(W, t4, 1)
    w[w < 0.02] = 0
    w /= w.sum(1, keepdims=True)
    move = N["humerus"] - O["humerus"]
    np.savez_compressed(out, **res, chart=chart, w=w, s=np.array(segs)[t4], marks=K["marks"] + move, axes=np.array([[1.0, 0, 0], K["axes"][1]]), **{"J/" + k: x for k, x in N.items()})


if __name__ == "__main__":
    main(*sys.argv[1:])
