"""Dress the natural person and hang him on the same skeleton as the anatomical figure, so both move with one body.

    python natural.py person.npz skin.npz ao.npy... OUT.npz

His arms are let down from MakeHuman's open pose to the atlas's, his own joints are kept (nothing is stretched), a T-shirt and shorts are cut from his
own surface, and every point of him learns which muscles lie under it, from the anatomical figure."""
import sys

import numpy as np
from motion import between, unit
from rig import halves
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
from table import MUSCLES

KIND = {"body": 0, "eyes": 1, "hair": 2, "brows": 3, "lashes": 4, "shoes": 5, "shirt": 6, "shorts": 7}
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
FLIP = np.array([-1.0, 1, 1])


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
    for part in ("body", "eyes", "brows", "lashes", "hair", "shoes"):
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
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    G = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(m, m)).tocsr()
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
    # his clothes: how far each point is inside the hem, in metres
    along = lambda a, c, R: (R - N[a]) @ (N[c] - N[a]) / np.linalg.norm(N[c] - N[a])
    armness = seg["humerus"] + seg["shoulderHalf"] + seg["chestHalf"] + seg["ulna"] + seg["elbowHalf"] + seg["foreHalf"] + seg["radius"] + sum(seg[s] for s in segs if s.startswith(("hand", "finger")))
    c, tip = N["neck"] + [0, -0.030, -0.050], unit([0, -0.10, 1.0])                    # a round neck, a little lower in front

    def hem_shirt(V, armness):
        R = np.where(V[:, :1] > 0, V * FLIP, V)
        d = V - c
        ring = np.where(d @ tip < -0.10, 1, np.linalg.norm(d - np.outer(d @ tip, tip), axis=1) - 0.078)
        return np.minimum.reduce([R[:, 2] - (N["pelvis"][2] + 0.005), np.where(armness > 0.5, 0.165 - along("humerus", "ulna", R), 1), ring, N["neck"][2] + 0.005 - R[:, 2]])

    def hem_shorts(V, armness):
        R = np.where(V[:, :1] > 0, V * FLIP, V)
        return np.minimum.reduce([N["pelvis"][2] + 0.050 - R[:, 2], along("tibia", "femur", R) - 0.165, np.where(armness > 0.3, -1, 1)])
    shirt, shorts = hem_shirt(V, armness), hem_shorts(V, armness)

    def cloth(h, off, rounds):
        """A piece cut from his own surface: smoothed so it hangs over the hollows, and never nearer to him than `off`."""
        X = V.copy()
        w = smooth(-0.05, 0.0, h)[:, None]
        d = V - c
        near = 0.6 * w * (0.05 + 0.95 * smooth(0.0, 0.07, np.where(d @ tip < -0.12, 1, np.linalg.norm(d - np.outer(d @ tip, tip), axis=1) - 0.078)))[:, None]      # the collar keeps its shape
        soft = V
        for _ in range(10):                                                     # cloth lies on the shape of him, not on each small bump
            soft = soft * 0.4 + (G @ soft) * 0.6
        fine = np.zeros(m)                                                      # small detail needs more rounds than broad shape
        np.add.at(fine, e.ravel(), np.repeat(np.linalg.norm(V[e[:, 0]] - V[e[:, 1]], axis=1), 2))
        fine = smooth(0.017, 0.011, fine / np.bincount(e.ravel(), minlength=m))
        for _ in range(3):
            fine = np.maximum(fine, G @ fine)
        fine = (fine * smooth(0.05, 0.09, h))[:, None]
        for _ in range(150):
            soft = soft * (1 - 0.6 * fine) + (G @ soft) * 0.6 * fine
        soft = V + (soft - V) * smooth(0.035, 0.07, h)[:, None]
        NS = normals(soft)
        for _ in range(rounds + 80):
            X = X * (1 - near) + (G @ X) * near
            X += NS * np.maximum(off - ((X - soft) * NS).sum(1), 0)[:, None] * w
        X = V + (X - V) * w
        X += NS * (np.maximum(off * w[:, 0] - ((X - soft) * NS).sum(1), 0)[:, None])
        chest = (armness < 0.5) & (V[:, 1] < N["pelvis"][1]) & (V[:, 2] > N["thorax"][2] - 0.02) & (h > 0.05) & (fine[:, 0] > 0.5)
        for sd in (V[:, 0] < 0, V[:, 0] > 0):                                    # over the chest a smooth curve takes the place of the finest detail
            if (chest & sd).sum() < 5:
                continue
            o = np.median(X[chest & sd], 0)
            q = (X - o)[:, [0, 2]] * 20
            r = np.linalg.norm(q, axis=1) / 20
            M = np.c_[np.ones(m), q, q**2, q[:, 0] * q[:, 1]]
            close = np.abs(X[:, 1] - o[1]) < 0.05
            on = close & (r > 0.018) & (r < 0.05)
            X[:, 1] += (M @ np.linalg.lstsq(M[on], X[on, 1], rcond=None)[0] - X[:, 1]) * smooth(0.032, 0.018, r) * close
        return X
    S1 = cloth(shirt, 0.007 + 0.003 * smooth(0.12, 0.05, R[:, 2] - N["pelvis"][2]) + 0.004 * smooth(0.10, 0.165, np.where(armness > 0.5, along("humerus", "ulna", R), 0)) - 0.004 * smooth(0.06, 0.0, np.linalg.norm((V - c)[:, :2], axis=1) - 0.086) * (V[:, 2] > c[2] - 0.06), 160)
    S2 = cloth(shorts, 0.004 + 0.009 * smooth(0.30, 0.165, along("tibia", "femur", R)), 120)
    for name, X, h, hem in (("shirt", S1, shirt, hem_shirt), ("shorts", S2, shorts, hem_shorts)):
        g = b["f"][(h[f] > -0.02).any(1)]
        used = np.unique(g)
        g = np.searchsorted(used, g)
        p = {k: b[k][used].astype(float) for k in ("uv", "W", "lid")} | {"v": X[whole][used], "at": V[whole][used], "arm": armness[whole][used], "Mw": used[:, None]}
        rows = p.pop("Mw")[:, 0]
        # each triangle in four, so the hem is a clean curve and the folds are soft
        es = np.sort(np.vstack([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]), 1)
        eu, inv = np.unique(es, axis=0, return_inverse=True)
        k, t = len(used), len(g)
        ab, bc, ca = (k + inv[i * t : (i + 1) * t] for i in range(3))
        p = {q: np.concatenate([x, (x[eu[:, 0]] + x[eu[:, 1]]) / 2]) for q, x in p.items()}
        g = np.vstack([np.c_[g[:, 0], ab, ca], np.c_[g[:, 1], bc, ab], np.c_[g[:, 2], ca, bc], np.c_[ab, bc, ca]])
        _, one = np.unique(np.round(p["at"] * 1e6), axis=0, return_inverse=True)
        e2 = np.vstack([one[g[:, [0, 1]]], one[g[:, [1, 2]]], one[g[:, [2, 0]]]])
        q = one.max() + 1
        L2 = coo_matrix((np.ones(len(e2) * 2), (np.r_[e2[:, 0], e2[:, 1]], np.r_[e2[:, 1], e2[:, 0]])), shape=(q, q)).tocsr()
        L2 = L2.multiply(1 / np.maximum(np.asarray(L2.sum(1)), 1)).tocsr()
        Y = np.zeros((q, 3))
        Y[one] = p["v"]
        for amount in (0.55, -0.53) * 3:                                        # smooth without shrinking (Taubin)
            Y += amount * (L2 @ Y - Y)
        p["v"] = Y[one]
        spot, arm = p.pop("at"), p.pop("arm")
        h = hem(spot, arm)
        g = g[(h[g] > -0.002).any(1)]
        if name == "shorts":                                                    # what the shirt covers is left out, so it can never show through
            g = g[hem_shirt(spot, arm)[g].min(1) < 0.022]
        keep = np.unique(g)
        both = [(rows[i], rows[i]) for i in range(k)] + [(rows[i], rows[j]) for i, j in eu]
        P[name] = {q: x[keep] for q, x in p.items()} | {"f": np.searchsorted(keep, g), "hem": h[keep], "from": np.array(both)[keep], "left": p["v"][keep, 0] > 0}
    under = np.maximum(shirt, shorts)[f]
    hidden = (under.min(1) > 0.004) | ((under.min(1) > -0.004) & (under.mean(1) > 0.012))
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
            x = Mw[whole] if part == "body" else Mw[whole[p["from"]]].mean(1)
            p["mus"] = np.argsort(-x, 1)[:, :4]
            p["heavy"] = np.take_along_axis(x, p["mus"], 1)
        else:
            p["mus"], p["heavy"] = np.full((len(p["v"]), 4), 255), np.zeros((len(p["v"]), 4))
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
    solid = np.isin(res["kind"], (0, 1, 5, 6, 7))
    vis = F[solid[F].all(1) & (res["hem"][F] > 0).any(1)]
    ao = np.ones(len(V))
    todo = np.where(np.isin(res["kind"], (0, 5, 6, 7)))[0]
    ao[todo] = shade_at(BVHTree.FromPolygons(V.tolist(), vis.tolist()), V[todo], res["n"][todo], Vector)
    res["ao"] = np.interp(ao, [0.05, 0.95], [0, 1])
    W = res.pop("W")
    t4 = np.argsort(-W, 1)[:, :4]
    w = np.take_along_axis(W, t4, 1)
    w[w < 0.02] = 0
    w /= w.sum(1, keepdims=True)
    move = N["humerus"] - O["humerus"]
    np.savez_compressed(out, **res, w=w, s=np.array(segs)[t4], marks=K["marks"] + move, axes=np.array([[1.0, 0, 0], K["axes"][1]]), **{"J/" + k: x for k, x in N.items()})


if __name__ == "__main__":
    main(*sys.argv[1:])
