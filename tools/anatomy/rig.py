"""The joints, found on the bones themselves, and how each piece hangs on them.

Centres: a sphere fitted to the head of the femur and of the humerus; the knee between the two femoral condyles; the ankle between the malleoli; the
elbow between trochlea and capitulum; the sternoclavicular and acromioclavicular joints at the ends of the clavicle. Atlas axes: x to his left,
y to his back, z up, metres; the right side is modelled and mirrored."""
import numpy as np
from scipy.spatial import cKDTree
from table import BY_ID, CORD, MIDLINE

PARENT = {"pelvis": None, "lumbar": "pelvis", "thorax": "lumbar", "neck": "thorax", "skull": "neck", "clavicle": "thorax", "scapula": "clavicle", "humerus": "scapula", "ulna": "humerus",
          "radius": "ulna", "hand": "radius", "femur": "pelvis", "tibia": "femur", "patella": "femur", "foot": "tibia", "toes": "foot"}  # fmt: skip
PARENT |= {f"finger{i}{j}": f"finger{i}{j - 1}" if j else "hand" for i in range(5) for j in range(3) if (i, j) != (0, 1)}
PARENT["finger02"] = "finger00"
MID = ("pelvis", "lumbar", "thorax", "neck", "skull")
BONE_OF = {"pelvis": ("sacrum", "hipbone"), "lumbar": ("lumbar",), "thorax": ("ribs", "sternum", "thoracic"), "neck": ("neck",), "skull": ("skull",), "tibia": ("shin",)}
# a joint that bends far keeps its roundness by a third, half-turned helper: (upper, lower) -> name
HALF = {("pelvis", "femur"): "hipHalf", ("femur", "tibia"): "kneeHalf", ("scapula", "humerus"): "shoulderHalf", ("thorax", "humerus"): "chestHalf", ("humerus", "ulna"): "elbowHalf",
        ("humerus", "radius"): "elbowHalf", ("tibia", "foot"): "ankleHalf"}  # fmt: skip


def sphere(p):
    a = np.c_[2 * p, np.ones(len(p))]
    x = np.linalg.lstsq(a, (p**2).sum(1), rcond=None)[0]
    return x[:3], float(np.sqrt(x[3] + x[:3] @ x[:3]))


def joints(b):
    """Joint centres of the right side and the middle, and what a clinician may check: radii and angles."""
    J, say = {}, {}
    fem, hum, tib, cl, sc = b["femur"], b["humerus"], b["shin"], b["clavicle"], b["scapula"]
    z = fem[:, 2]
    c = fem[z > z.max() - 0.035]
    c = c[c[:, 0] > np.percentile(c[:, 0], 45)]                    # the head looks inward (to +x on the right side)
    for _ in range(8):
        o, r = sphere(c)
        d = np.linalg.norm(fem - o, axis=1)
        c = fem[(np.abs(d - r) < 0.0022) & (fem[:, 0] > o[0] - r * 0.35)]
    J["femur"], say["femoral head radius mm"] = o, r * 1000
    low = fem[z < z.min() + 0.030]
    back = low[low[:, 1] > np.median(low[:, 1])]                    # the round backs of the condyles
    mid = (low[:, 0].min() + low[:, 0].max()) / 2
    lat, med = back[back[:, 0] < mid], back[back[:, 0] > mid]
    cl_, rl = sphere(lat)
    cm_, rm = sphere(med)
    J["tibia"] = (cl_ + cm_) / 2
    say["knee axis"] = ((cm_ - cl_) / np.linalg.norm(cm_ - cl_)).round(3).tolist()
    shaft = (J["femur"] - J["tibia"]) / np.linalg.norm(J["femur"] - J["tibia"])
    neck = fem[(z > z.max() - 0.075) & (fem[:, 0] < o[0] - 0.02) & (fem[:, 0] > o[0] - 0.045)].mean(0)
    axis = fem[(z > z.min() + 0.15) & (z < z.max() - 0.13)]
    u = np.linalg.svd(axis - axis.mean(0))[2][0]
    u *= np.sign(u[2])
    n = (o - neck) / np.linalg.norm(o - neck)
    say["neck to shaft angle"] = float(np.degrees(np.arccos(n @ -u)))
    say["shaft to mechanical axis"] = float(np.degrees(np.arccos(u @ shaft)))
    ank = tib[tib[:, 2] < tib[:, 2].min() + 0.022]
    J["foot"] = np.array([(ank[:, 0].min() + ank[:, 0].max()) / 2, ank[:, 1].mean(), ank[:, 2].max() - 0.004])
    foot = b["foot"]
    fore = foot[foot[:, 1] < foot[:, 1].min() + 0.02]
    J["toes"] = fore.mean(0)
    J["patella"] = J["tibia"].copy()
    hz = hum[:, 2]
    c = hum[hz > hz.max() - 0.035]
    c = c[c[:, 0] > np.percentile(c[:, 0], 40)]
    for _ in range(8):
        o, r = sphere(c)
        d = np.linalg.norm(hum - o, axis=1)
        c = hum[(np.abs(d - r) < 0.0022) & (hum[:, 0] > o[0] - r * 0.3)]
    J["humerus"], say["humeral head radius mm"] = o, r * 1000
    low = hum[hz < hz.min() + 0.016]
    J["ulna"] = np.array([(low[:, 0].min() + low[:, 0].max()) / 2, low[:, 1].mean(), low[:, 2].mean() + 0.002])
    say["elbow axis"] = ((lambda e: e / np.linalg.norm(e))(low[low[:, 0].argmax()] - low[low[:, 0].argmin()])).round(3).tolist()
    J["radius"] = b["radius"][b["radius"][:, 2] > b["radius"][:, 2].max() - 0.012].mean(0)
    dist = np.vstack([b["radius"][b["radius"][:, 2] < b["radius"][:, 2].min() + 0.010], b["ulna"][b["ulna"][:, 2] < b["ulna"][:, 2].min() + 0.006]])
    J["hand"] = b["radius"][b["radius"][:, 2] < b["radius"][:, 2].min() + 0.012].mean(0) * 0.7 + dist.mean(0) * 0.3
    J["clavicle"] = cl[cl[:, 0] > cl[:, 0].max() - 0.012].mean(0)
    J["scapula"] = cl[cl[:, 0] < cl[:, 0].min() + 0.010].mean(0)
    for i in range(5):
        for j in range(3):
            k = f"finger{i}{j}"
            if k in b:
                par = b["hand"] if not j else b.get(f"finger{i}{j - 1}", b.get(f"finger{i}0"))
                d, _ = cKDTree(par).query(b[k])
                J[k] = b[k][np.argsort(d)[:8]].mean(0)
    hip = J["femur"]
    J["pelvis"] = np.array([0, hip[1], hip[2]])
    lum = b["lumbar"]
    J["lumbar"] = np.array([0, np.median(b["sacrum"][b["sacrum"][:, 2] > b["sacrum"][:, 2].max() - 0.02][:, 1]) - 0.01, lum[:, 2].min() + 0.012])
    th = b["thoracic"]
    lo = th[th[:, 2] < th[:, 2].min() + 0.03]
    J["thorax"] = np.array([0, np.percentile(lo[:, 1], 30), th[:, 2].min()])
    ne = b["neck"]
    lo = ne[ne[:, 2] < ne[:, 2].min() + 0.03]
    J["neck"] = np.array([0, np.percentile(lo[:, 1], 25), ne[:, 2].min() + 0.012])
    hi = ne[ne[:, 2] > ne[:, 2].max() - 0.03]
    J["skull"] = np.array([0, np.median(hi[:, 1]) - 0.005, ne[:, 2].max() - 0.012])
    say["scapula, glenoid to head gap mm"] = float((cKDTree(sc).query(J["humerus"])[0] - say["humeral head radius mm"] / 1000) * 1000)
    return J, say


def ring(v, f):
    from scipy.sparse import coo_matrix, diags
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    a = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(len(v), len(v))).tocsr()
    a.data[:] = 1
    return diags(1 / np.maximum(np.asarray(a.sum(1)).ravel(), 1)) @ a


def fasten(kind, name, v, f, bones):
    """Weights of a piece: {segment: array}. A bone goes with its segment whole. A muscle follows the bones it is fastened to, the nearer the more."""
    if kind == "b":
        seg = next((s for s, bs in BONE_OF.items() if name in bs), name)
        return {seg: np.ones(len(v))}
    if kind == "h":
        return {"skull": np.ones(len(v))}
    segs, W = BY_ID[name]["segs"], {}
    fing = "fingers" in segs
    segs = [s for s in segs if s != "fingers"]
    if fing:
        segs += [k for k in PARENT if k.startswith("finger")]
    for s in segs:
        pts = np.vstack([bones[b] for b in BONE_OF.get(s, (s,)) if b in bones])
        d = cKDTree(pts).query(v)[0]
        if name == "lat" and s == "scapula":
            d = d * 0.45                                                      # it lies over the inferior angle and is carried by it
        W[s] = 1 / (d + 0.004) ** (4 if s.startswith("finger") else 3)
    t = sum(W.values())
    A = ring(v, f)
    n = 3 if fing or name in ("foot_small", "toe_ext", "deep_calf") else 14
    M = np.stack([W[s] / t for s in segs], 1)
    for _ in range(n):
        M = 0.5 * M + 0.5 * (A @ M)
    M /= M.sum(1, keepdims=True)
    return {s: M[:, i] for i, s in enumerate(segs)}


def halves(W):
    """Where two bones share a vertex about evenly, the half-turned helper carries it: no pinching at a bent hip, knee, elbow or shoulder."""
    W = {k: w.copy() for k, w in W.items()}
    for (a, b), h in HALF.items():
        if a in W and b in W:
            s = W[a] + W[b]
            t = np.where(s > 1e-6, W[b] / np.maximum(s, 1e-6), 0)
            mid = np.where(t < 0.5, 2 * t, 2 - 2 * t)
            W[h] = W.get(h, 0) + s * mid
            W[a], W[b] = s * np.clip(1 - 2 * t, 0, 1), s * np.clip(2 * t - 1, 0, 1)
    return W


def flesh(name, v, f, segs_w):
    """0 tendon ... 1 belly for every vertex, read from the shape itself: where a muscle is thin it is its tendon. And the way its fibres run."""
    from scipy.sparse import identity
    from scipy.sparse.linalg import factorized
    if name in CORD:
        belly = np.zeros(len(v))
    else:
        tri = v[f]
        nf = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
        vn = np.zeros_like(v)
        for i in range(3):
            np.add.at(vn, f[:, i], nf)
        vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
        tree = cKDTree(v)
        depth = np.full(len(v), 0.0)                                          # how far to the far side, straight in
        for i, near in enumerate(tree.query_ball_point(v, 0.05)):
            near = np.array(near)
            d = v[near] - v[i]
            along = -(d @ vn[i])
            off = np.linalg.norm(d + along[:, None] * vn[i], axis=1)
            ok = (vn[near] @ vn[i] < -0.2) & (along > 0) & (off < 0.006 + along * 0.35)
            depth[i] = along[ok].min() if ok.any() else np.nan
        depth = np.where(np.isnan(depth), np.nanmedian(depth), depth)
        A = ring(v, f)
        for _ in range(6):
            depth = 0.5 * depth + 0.5 * (A @ depth)
        ref = np.percentile(depth, 80)
        lo, hi = min(0.0042, ref * 0.32), min(0.0085, ref * 0.62)
        belly = np.clip((depth - lo) / max(hi - lo, 1e-4), 0, 1)
        if name in ("rectus_abd", "ext_oblique"):                             # parted along a line, not thin there: only the oblique's own apron is tendon
            z, ax = v[:, 2], np.abs(v[:, 0])
            apron = np.clip((np.interp(z, [0.78, 0.90, 0.99, 1.06], [0.120, 0.075, 0.030, 0.0]) + 0.02 - ax) / 0.03, 0, 1)
            belly = np.ones(len(v)) if name == "rectus_abd" else 1 - 0.9 * apron
            if name == "rectus_abd":                                          # the tendinous intersections: at the navel, the xiphoid and half way
                belly -= 0.45 * sum(np.exp(-(((z - c) / 0.0045) ** 2)) for c in (0.985, 1.045, 1.105))
    # fibres: a smooth potential from one end of the piece to the other; they run up its slope
    x = v - v.mean(0)
    ax = np.linalg.svd(x, full_matrices=False)[2][0]
    s = x @ ax
    A = ring(v, f)
    hold = ((s < np.percentile(s, 5)) | (s > np.percentile(s, 95))).astype(float)
    from scipy.sparse import diags
    k = diags(hold * 1e3 + 1e-6)
    solve = factorized((identity(len(v)) - A + k).tocsc())
    phi = solve(k @ s)
    tri = v[f]
    e1, e2 = tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]
    n = np.cross(e1, e2)
    nn = np.maximum((n**2).sum(1, keepdims=True), 1e-18)
    p = phi[f]
    g = (np.cross(n, e1) * (p[:, 2] - p[:, 0])[:, None] * 1 + np.cross(e2, n) * (p[:, 1] - p[:, 0])[:, None]) / nn
    d = np.zeros_like(v)
    for i in range(3):
        np.add.at(d, f[:, i], g)
    for _ in range(8):
        d = 0.5 * d + 0.5 * (A @ d)
    d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-12)
    return belly, d


def mirror_ok(name):
    return name not in MIDLINE and name not in ("skull", "neck", "sternum", "thoracic", "lumbar", "sacrum", "head")


def shade_at(tree, V, N, Vector, rays=32, reach=0.09):
    """How much open sky each point sees (1 all, 0 none): the soft dark between neighbouring muscles."""
    k = np.arange(rays) + 0.5
    ph, th = np.arccos(np.sqrt(1 - k / rays)), np.pi * (1 + 5**0.5) * k
    D = np.stack([np.sin(ph) * np.cos(th), np.sin(ph) * np.sin(th), np.cos(ph)], 1)
    out = np.ones(len(V))
    for i, n in enumerate(N):
        a = np.array([1.0, 0, 0]) if abs(n[0]) < 0.8 else np.array([0, 1.0, 0])
        t = np.cross(n, a)
        t /= max(np.linalg.norm(t), 1e-9)
        o, s = Vector(V[i] + n * 0.0009), 0.0
        for d in D[:, :1] * t + D[:, 1:2] * np.cross(n, t) + D[:, 2:] * n:
            h = tree.ray_cast(o, Vector(d), reach)
            s += 1.0 if h[0] is None else min(1.0, h[3] / reach) ** 0.6
        out[i] = s / rays
    return out
