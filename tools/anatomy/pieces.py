"""The atlas made light and complete: every muscle and bone of the right side (and the middle) as one clean mesh, ready to be hung on joints.

    python pieces.py ATLAS_DIR HEAD.glb OUT.npz        (needs bpy; see README.md)

What the atlas does not hold is made here from its documented attachments: latissimus dorsi with its thoracolumbar fascia, laid over the ribs, the
back muscles and teres major; and rectus abdominis in its sheath, parted from the external oblique along the linea semilunaris."""
import json
import math
import re
import sys

import bpy
import numpy as np
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
from table import MUSCLES

ATLAS, HEAD, OUT = sys.argv[1:4]
NAMES = {}
for k, (n, _b, _v) in json.load(open(ATLAS + "/table.json")).items():
    NAMES.setdefault(re.sub(r"\b[Rr]ight\b", "R", n).lower(), k)
DEEP = set("pec_minor subscapularis supraspinatus coracobrachialis rhomboid levator_scap serr_post scalenes neck_front neck_back spinalis psoas iliacus "
           "glut_min hip_rot vast_int add_long popliteus foot_small intercostals hand_small forearm_turn".split())  # fmt: skip
FINE = {"deep_calf": 2600, "hip_rot": 900, "add_long": 900, "popliteus": 500, "serratus": 3432, "ext_oblique": 2772, "rectus_abd": 2772, "glut_max": 2300, "trap_mid": 1584, "trap_low": 1716, "trap_up": 1452, "wrist_ext": 2112, "wrist_flex": 2112,
        "finger_ext": 3432, "finger_flex": 3036, "hand_small": 2772, "toe_ext": 2772, "foot_small": 2112, "lat": 2772, "neck_front": 1716, "neck_back": 1716, "intercostals": 3300}  # fmt: skip


def load(names):
    """The named atlas elements as one object, in metres: x to his left, y to his back, z up."""
    vs, fs, n = [], [], 0
    for nm in names:
        first, face0 = n, len(fs)
        for line in open(f"{ATLAS}/isa_BP3D_4.0_obj_99/{NAMES[nm.lower()]}.obj", errors="replace"):
            if line.startswith("v "):
                vs.append([float(x) / 1000 for x in line.split()[1:4]])
            elif line.startswith("f "):
                fs.append([int(x.split("/")[0]) - 1 + n for x in line.split()[1:]])
        n = len(vs)
        if re.search(r"\bR\b", nm) and sum(v[0] for v in vs[first:]) / (n - first) > 0.01:      # one hand muscle is filed on the wrong side in the atlas
            vs[first:] = [[-v[0], v[1], v[2]] for v in vs[first:]]
            fs[face0:] = [f[::-1] for f in fs[face0:]]
    return obj(names[0], vs, fs)


def obj(name, vs, fs):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in vs], [], fs)
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o


def mod(o, kind, **kw):
    m = o.modifiers.new(kind, kind)
    for k, v in kw.items():
        setattr(m, k, v)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=m.name)


def light(o, faces, weld=0.0004):
    mod(o, "WELD", merge_threshold=weld)
    mod(o, "TRIANGULATE")
    if len(o.data.polygons) > faces:
        mod(o, "DECIMATE", ratio=faces / len(o.data.polygons))
    return o


def arrays(o):
    me = o.data
    me.calc_loop_triangles()
    v = np.array([x.co[:] for x in me.vertices], "f4")
    f = np.array([t.vertices[:] for t in me.loop_triangles], "i4")
    return v, f


def semilunaris(z):
    """The outer edge of rectus abdominis: wide at the costal margin, narrow at the pubis (metres)."""
    return np.interp(z, [0.78, 0.82, 0.90, 1.00, 1.10, 1.20], [0.012, 0.030, 0.050, 0.064, 0.072, 0.076])


def lat():
    """Latissimus dorsi. Each fibre runs from a point of its long origin to the floor of the bicipital groove and lies on what is beneath it.
    The tendon turns half round: the lowest fibres end highest, which makes the back wall of the armpit."""
    under = ["R iliocostalis lumborum", "R iliocostalis thoracis", "R longissimus thoracis", "R spinalis thoracis", "R serratus posterior inferior", "R serratus anterior", "R external oblique",
             "R teres major", "R infraspinatus muscle", "R scapula", "R hip bone", "Sacrum", "R rhomboid major", "R gluteus medius"] + [f"R {n} rib" for n in "sixth seventh eighth ninth tenth eleventh twelfth".split()]  # fmt: skip
    b = load(under)
    tree = BVHTree.FromPolygons([v.co[:] for v in b.data.vertices], [p.vertices[:] for p in b.data.polygons])
    hum = arrays(load(["R humerus"]))[0]
    top = hum[:, 2].max()
    neck = hum[(hum[:, 2] > top - 0.075) & (hum[:, 2] < top - 0.040)]
    front = neck[:, 1].min()
    groove = [V((neck[:, 0].mean() + 0.008, front + 0.006, top - z)) for z in (0.078, 0.042)]          # low fibres of T7 ... high fibres of the crest
    # the origin, from the spine of T7 down to the sacrum, and out along the back of the iliac crest
    org = [(-0.004, 1.215), (-0.004, 1.15), (-0.004, 1.08), (-0.004, 1.01), (-0.004, 0.95), (-0.006, 0.905), (-0.038, 0.905), (-0.062, 0.928), (-0.092, 0.953)]
    A, B = 56, 44
    P = np.zeros((A, B, 3))
    axis = V((-0.045, -0.085, 0))

    def on(x, z, guess):
        """Outward from the middle of his trunk to the outermost thing beneath, at this height."""
        d = V((guess.x - axis.x, guess.y - axis.y, 0)).normalized()
        o = V((axis.x, axis.y, z)) + d * 0.35
        best = None                                                           # the outermost of a small patch, so no rib or digitation stands proud
        for dz in (-0.012, -0.006, 0, 0.006, 0.012):
            h = tree.ray_cast(o + V((0, 0, dz)), -d, 0.34)[0]
            if h and (best is None or (o.xy - h.xy).length < (o.xy - best.xy).length):
                best = V((h.x, h.y, z))
        return best, d

    s_org = np.linspace(0, len(org) - 1, A)
    for i, s in enumerate(s_org):
        x, z = np.interp(s, range(len(org)), [p[0] for p in org]), np.interp(s, range(len(org)), [p[1] for p in org])
        h = tree.ray_cast(V((x, 0.2, z)), V((0, -1, 0)), 0.4)[0]
        start = h if h else V((x, 0.0, z))
        f = i / (A - 1)
        end = groove[0].lerp(groove[1], f)
        # the fibre passes behind the inferior angle of the scapula and gathers at the back wall of the armpit
        gate = V((-0.150 - 0.022 * f, -0.030 - 0.018 * f, 1.235 - 0.085 * f))
        for j in range(B):
            t = j / (B - 1)
            p = (start * (1 - t) ** 2 + gate * 2 * t * (1 - t) * 1.0 + end * t**2) if t < 1 else end
            P[i, j] = p
            if t < 0.74:
                h, d = on(p.x, p.z, p)
                if h:
                    k = min(1, (0.74 - t) / 0.18)
                    q = h + d * (0.0062 + 0.004 * math.sin(math.pi * min(1, t / 0.74)))
                    r_free, r_on = (V((p.x, p.y, 0)) - V((axis.x, axis.y, 0))).length, (V((q.x, q.y, 0)) - V((axis.x, axis.y, 0))).length
                    r = max(r_free, r_on) if k < 1 else r_on
                    P[i, j] = V((axis.x, axis.y, p.z)) + d * (r_free * (1 - k) + r * k)
    for _ in range(14):                                                       # one smooth sheet, its edges left where they are
        Q = P.copy()
        Q[1:-1, 1:-1] = (P[:-2, 1:-1] + P[2:, 1:-1] + P[1:-1, :-2] + P[1:-1, 2:]) / 4
        P = Q
    fs = [(i * B + j, i * B + j + 1, (i + 1) * B + j + 1, (i + 1) * B + j) for i in range(A - 1) for j in range(B - 1)]
    o = obj("lat", P.reshape(-1, 3), fs)
    o["u"] = 0
    # thickness: a thin fascia near the spine, 8 mm of flesh, thicker along its free outer border, a flat tendon at the end
    me = o.data
    me.update()
    n = np.array([v.normal[:] for v in me.vertices])
    c = P.reshape(-1, 3)
    q = np.array(fs)
    if (np.cross(c[q[:, 1]] - c[q[:, 0]], c[q[:, 3]] - c[q[:, 0]]) * (c[q[:, 0]] - np.array([axis.x, axis.y, 0])) * [1, 1, 0]).sum() < 0:
        fs = [tuple(reversed(f)) for f in fs]                                 # the sheet faces outwards
    if ((c - np.array([axis.x, axis.y, 0])) * n * [1, 1, 0]).sum() < 0:
        n = -n
    T, F = np.meshgrid(np.linspace(0, 1, B), np.linspace(0, 1, A))
    th = 0.0012 + 0.0075 * np.clip((T - 0.13 - 0.10 * F) / 0.15, 0, 1) * np.clip((1 - T) / 0.22, 0, 1) * (0.75 + 0.75 * F**3)
    inner, outer = c - n * 0.0004, c + n * th.reshape(-1, 1)
    vs = np.vstack([outer, inner])
    m = A * B
    tri = [f for f in fs] + [tuple(m + k for k in reversed(f)) for f in fs]
    edge = [i * B for i in range(A)] + [(A - 1) * B + j for j in range(1, B)] + [i * B + B - 1 for i in range(A - 2, -1, -1)] + [j for j in range(B - 2, 0, -1)]
    tri += [(edge[k], edge[k - 1], m + edge[k - 1], m + edge[k]) for k in range(len(edge))]
    # what trapezius covers is not needed, but for a hand's breadth of overlap
    trap = load(["Ascending part of R trapezius", "Transverse part of R trapezius"])
    cover = BVHTree.FromPolygons([v.co[:] for v in trap.data.vertices], [p.vertices[:] for p in trap.data.polygons])
    hid = np.zeros(m, bool)
    for i in range(m):
        d = V((c[i][0] - axis.x, c[i][1] - axis.y, 0)).normalized()
        hid[i] = cover.ray_cast(V(c[i]) + d * 0.0005, d, 0.03)[0] is not None
    H = hid.reshape(A, B)
    for _ in range(5):
        G = H.copy()
        G[1:] &= H[:-1]
        G[:-1] &= H[1:]
        G[:, 1:] &= H[:, :-1]
        G[:, :-1] &= H[:, 1:]
        H = G
    hid = np.r_[H.ravel(), H.ravel()]
    tri = [t for t in tri if not all(hid[k] for k in t)]
    out = obj("lat2", vs, tri)
    mod(out, "TRIANGULATE")
    return out


def head(path):
    """The person's own head (MakeHuman, CC0), eyes open, as a sculptor would show it, fitted to this skull. path: man.npz from natural.py."""
    if path.endswith(".npz"):                                                   # eyes shut on a body without skin looked like a death mask (owner 2026-12-29)
        K = np.load(path)
        on = np.isin(K["kind"], (0, 1)) & (K["v"][:, 2] > K["v"][:, 2].max() - 0.42) & (np.abs(K["v"][:, 0]) < 0.14)
        u, inv = np.unique(np.round(K["v"][on] * 1e5), axis=0, return_inverse=True)
        to = np.full(len(on), -1)
        to[on] = inv
        f = to[K["f"]]
        v, f = (u / 1e5).astype("f4"), f[(f >= 0).all(1)].astype("i4")
        return fitted(v, f)
    bpy.ops.import_scene.gltf(filepath=path)
    m = next(o for o in bpy.context.selected_objects if o.type == "MESH" and len(o.data.vertices) > 4000)
    arm = next(o for o in bpy.context.selected_objects if o.type == "ARMATURE")
    arm.data.pose_position = "REST"
    bpy.context.view_layer.update()
    v = np.array([(m.matrix_world @ x.co)[:] for x in m.data.vertices], "f4")
    f = np.array([p.vertices[:] for p in m.data.polygons if len(p.vertices) == 3], "i4")
    return fitted(v, f)


def fitted(v, f):
    skull = out["b:skull"][0]
    # the head alone, down to the jaw in front and the hairline behind, so the muscles of the neck come out from under it
    top = v[:, 2].max()
    mid = v[(np.abs(v[:, 0]) < 0.012) & (v[:, 2] > top - 0.30)]
    face = mid[mid[:, 1] < np.median(mid[:, 1])]
    zs = np.arange(top - 0.27, top - 0.10, 0.004)
    prof = np.array([face[np.abs(face[:, 2] - z) < 0.006][:, 1].min() if (np.abs(face[:, 2] - z) < 0.006).any() else 0 for z in zs])
    under = zs[np.argmax(np.diff(prof) < -0.010)]                             # where the profile jumps forward from throat to chin
    print("HEAD top", top, "chin", under, "skull", skull.min(0), skull.max(0))
    k = (skull[:, 2].max() + 0.006 - (skull[:, 2].min() - 0.007)) / (top - under)
    v = np.c_[v[:, 0] * k, v[:, 1] * k, (v[:, 2] - top) * k + skull[:, 2].max() + 0.006]
    h = v[v[:, 2] > skull[:, 2].min() + 0.06]
    v[:, 1] += (skull[:, 1].max() + 0.007) - h[:, 1].max()
    lo = skull[:, 2].min() - 0.008
    y0, y1 = skull[:, 1].min(), skull[:, 1].max()
    cut = lo + np.interp(v[:, 1], [y0 + 0.035, y0 + 0.085, y0 + 0.13, y1], [0.0, 0.014, 0.034, 0.040])
    keep = (v[:, 2] > cut)[f].any(1)
    v[:, 2] = np.where(np.isin(np.arange(len(v)), f[keep]), np.maximum(v[:, 2], cut), v[:, 2])      # the edge follows the line, not the net
    u, inv = np.unique(f[keep], return_inverse=True)
    return arrays(light(obj("head", v[u], inv.reshape(-1, 3).tolist()), 5200, 0.00005))


bpy.ops.wm.read_factory_settings(use_empty=True)
out = {}
for m in MUSCLES:
    k = m["id"]
    if m["parts"][0] == "@lat":
        o = light(lat(), FINE["lat"], 0.0001)
    elif m["parts"][0] in ("@rectus", "@oblique"):
        o = load(["R external oblique"])
        mod(o, "WELD", merge_threshold=0.0002)
        v, f = arrays(o)
        c = v[f].mean(1)
        inside = np.abs(c[:, 0]) < semilunaris(c[:, 2])
        f = f[inside if k == "rectus_abd" else ~inside]
        edge = semilunaris(v[:, 2])                                          # both sides end on the same clean line
        x = np.abs(v[:, 0])
        near = np.unique(f)
        x[near] = np.minimum(x[near], edge[near]) if k == "rectus_abd" else np.maximum(x[near], edge[near])
        v = np.c_[-x, v[:, 1:]]
        used, inv = np.unique(f, return_inverse=True)
        o = light(obj(k, v[used], inv.reshape(-1, 3).tolist()), FINE[k])
    else:
        o = light(load(m["parts"]), FINE.get(k, 420 if k in DEEP else 1300))
    out[f"m:{k}"] = arrays(o)
FINGERS, TOES = "thumb index:finger middle:finger ring:finger little:finger", ("big second third fourth little")
hand = "scaphoid lunate triquetral pisiform trapezium trapezoid capitate hamate".split()
count = "first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth".split()
f_n = ["thumb", "index finger", "middle finger", "ring finger", "little finger"]
t_n = [t + " toe" for t in ("big", "second", "third", "fourth", "little")]
disk = lambda reg, ns: [f"Intervertebral disk of {n} {reg} vertebra" for n in ns if f"intervertebral disk of {n} {reg} vertebra" in NAMES]
BONES = {
    "skull": (["Frontal bone", "Occipital bone", "Sphenoid bone", "Mandible"] + [f"{s} {b}" for s in ("R", "Left") for b in ("parietal bone", "temporal bone", "maxilla", "zygomatic bone", "nasal bone")], 5200),
    "neck": (["Atlas", "Axis"] + [f"{n} cervical vertebra" for n in count[2:7]], 3600),
    "ribs": ([f"R {n} rib" for n in count] + [f"R {n} costal cartilage" for n in count[:7]], 6400),
    "sternum": (["Body of sternum", "Manubrium", "Xiphoid process"], 900),
    "thoracic": ([f"{n} thoracic vertebra" for n in count] + disk("thoracic", count), 5200),
    "lumbar": ([f"{n} lumbar vertebra" for n in count[:5]] + disk("lumbar", count), 3600),
    "sacrum": (["Sacrum"], 1200), "hipbone": (["R hip bone"], 2200), "femur": (["R femur"], 1800), "patella": (["R patella"], 320), "shin": (["R tibia", "R fibula"], 2400),
    "foot": (["R talus", "R calcaneus", "Navicular bone of R foot", "R cuboid bone", "R medial cuneiform bone", "R intermediate cuneiform bone", "R lateral cuneiform bone"] + [f"R {n} metatarsal bone" for n in count[:5]], 3600),
    "toes": ([f"{p} phalanx of R {t}" for p in ("Proximal", "Middle", "Distal") for t in t_n if f"{p} phalanx of R {t}".lower() in NAMES], 1700),
    "clavicle": (["R clavicle"], 700), "scapula": (["R scapula"], 1800), "humerus": (["R humerus"], 1500), "ulna": (["R ulna"], 1000), "radius": (["R radius"], 900),
    "hand": ([f"R {b}" for b in hand] + [f"R {n} metacarpal bone" for n in count[:5]], 3200),
}  # fmt: skip
for i, t in enumerate(f_n):
    for j, p in enumerate(("Proximal", "Middle", "Distal")):
        if f"{p} phalanx of R {t}".lower() in NAMES:
            BONES[f"finger{i}{j}"] = ([f"{p} phalanx of R {t}"], 260)
for k, (names, n) in BONES.items():
    out[f"b:{k}"] = arrays(light(load(names), int(n * 0.6)))
out["h:head"] = head(HEAD)


def tidy(v, f):
    """Faces look outwards, and no crumb of the atlas floats away from its muscle."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]]])
    n, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(v), len(v))), directed=False)
    size = np.bincount(lab[f[:, 0]], minlength=n)
    f = f[size[lab[f[:, 0]]] >= 12]
    if np.einsum("ij,ij->i", v[f[:, 0]] - v.mean(0), np.cross(v[f[:, 1]] - v.mean(0), v[f[:, 2]] - v.mean(0))).sum() < 0:
        f = f[:, ::-1]
    u, inv = np.unique(f, return_inverse=True)
    return v[u], inv.reshape(-1, 3).astype("i4")


for k, (v, f) in list(out.items()):
    if k not in ("h:head", "m:lat"):
        out[k] = tidy(v, f)
np.savez_compressed(OUT, **{f"{k}/{w}": a for k, (v, f) in out.items() for w, a in (("v", v), ("f", f))})
for k, (v, f) in out.items():
    print("P", k, len(v), len(f))
print("TOTAL", sum(len(v) for v, _ in out.values()))
