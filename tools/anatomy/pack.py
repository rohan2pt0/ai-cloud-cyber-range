"""The figure as one glTF file: the right side and the middle, his skeleton with VRM bone names, and the five moves as five clips.

    python pack.py skin.npz OUT.glb

Written here byte by byte with numpy, so nothing is needed but numpy: positions in 16 bits, directions in 8. The left side is the mirror of the right and is
made in the viewer (`extras.mirror`), so the person downloads him half as large. Every vertex knows its muscle, its fibre's direction and how
much of it is flesh. Axes in the file: metres, y up, he looks along +z."""
import json
import struct
import sys

import numpy as np
from effort import EFFORT
from motion import PACE, Body, pose
from rig import HALF, MID, PARENT
from table import CORD, MUSCLES

SIDE = {"clavicle": "Shoulder", "humerus": "UpperArm", "ulna": "LowerArm", "hand": "Hand", "femur": "UpperLeg", "tibia": "LowerLeg", "foot": "Foot", "toes": "Toes", "scapula": "Scapula", "radius": "Radius", "patella": "Patella"}
NAME = {"pelvis": "hips", "lumbar": "spine", "thorax": "upperChest", "neck": "neck", "skull": "head"}
for i, f in enumerate(("Thumb", "Index", "Middle", "Ring", "Little")):
    SIDE |= {f"finger{i}{j}": f + p for j, p in enumerate(("Proximal", "Intermediate", "Distal"))}
STEP, FPS = 3, 24
Q = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0.0]])                              # atlas axes to the file's


def quat(R):
    t = np.trace(R)
    if t > 0:
        s = np.sqrt(t + 1) * 2
        q = [(R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s, s / 4]
    else:
        i = int(np.argmax(np.diag(R)))
        j, k = (i + 1) % 3, (i + 2) % 3
        s = np.sqrt(max(1e-12, 1 + R[i, i] - R[j, j] - R[k, k])) * 2
        q = [0, 0, 0, (R[k, j] - R[j, k]) / s]
        q[i], q[j], q[k] = s / 4, (R[j, i] + R[i, j]) / s, (R[k, i] + R[i, k]) / s
    return np.array(q) / np.linalg.norm(q)


def shoulder(B):
    """What the shoulder does from the arm at the side to the arm at 120 degrees, measured on the finished figure as a motion laboratory would."""
    def at(e):
        r = np.radians(e)
        B.M = {}
        B.trunk([0, *B.J["pelvis"][1:]], 0)
        B.girdle(np.array([-0.5 * np.sin(r), -0.85 * np.sin(r), -np.cos(r)]))
        c = B.at("clavicle", B.J["scapula"]) - B.at("clavicle", B.J["clavicle"])
        return np.array([*B.blade_now(), np.degrees(np.arctan2(c[1], -c[0])), np.degrees(np.arcsin(c[2] / np.linalg.norm(c)))])
    d = at(120) - at(0)
    return dict(zip(("blade turned in", "blade turned up", "blade tipped back", "clavicle back", "clavicle up"), (round(float(x), 1) for x in d), strict=True))


class Glb:
    """The file, written byte by byte."""

    def __init__(self):
        self.blob, self.views, self.acc = b"", [], []

    def raw(self, raw, **v):
        self.views.append({"buffer": 0, "byteOffset": len(self.blob), "byteLength": len(raw)} | v)
        self.blob += raw + b"\0" * (-len(raw) % 4)
        return len(self.views) - 1

    def put(self, a, comp, typ, norm=False, target=None, box=False):
        v = ({"target": target} if target else {}) | ({"byteStride": a.strides[0]} if target == 34962 else {})
        c = {"bufferView": self.raw(a.tobytes(), **v), "componentType": comp, "count": len(a), "type": typ}
        if norm:
            c["normalized"] = True
        if box:
            c["min"], c["max"] = [x.item() for x in np.atleast_1d(a.min(0))][:3], [x.item() for x in np.atleast_1d(a.max(0))][:3]
        self.acc.append(c)
        return len(self.acc) - 1

    def save(self, dst, doc):
        doc |= {"asset": {"version": "2.0", "generator": "SecuRAX anatomy", "copyright": doc.pop("copyright")}, "accessors": self.acc, "bufferViews": self.views, "buffers": [{"byteLength": len(self.blob)}]}
        blob = self.blob
        j = json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode()
        j += b" " * (-len(j) % 4)
        with open(dst, "wb") as f:
            f.write(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(j) + 8 + len(blob)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(blob), 0x004E4942) + blob)
        print(dst, (len(j) + len(blob)) // 1024, "KB")


class Rig:
    """One body's skeleton in the file, both sides, with the half-turned helpers under their upper bone."""

    def __init__(self, K):
        J = {k[2:]: K[k] for k in K.files if k.startswith("J/")}
        B = Body(J, PARENT, K["axes"], K["marks"])
        parent, at = dict(PARENT), dict(J)
        piv = {"hipHalf": ("pelvis", "femur"), "kneeHalf": ("femur", "tibia"), "shoulderHalf": ("scapula", "humerus"), "chestHalf": ("thorax", "humerus"), "elbowHalf": ("humerus", "ulna"), "ankleHalf": ("tibia", "foot"), "foreHalf": ("ulna", "ulna")}
        for h, (a, b) in piv.items():
            parent[h], at[h] = a, J[b]
        assert {*HALF.values(), "foreHalf"} == set(piv)
        bones, order = [], [s for s in parent if s in MID] + [s for s in parent if s not in MID]
        for sd in ("", ".R", ".L"):
            for s in order:
                if (s in MID) == (sd == ""):
                    bones.append(s + sd)
        ix = {b: i for i, b in enumerate(bones)}
        par = lambda b: None if parent[b.split(".")[0]] is None else (lambda p: p if p in MID else p + b[-2:])(parent[b.split(".")[0]])
        rest = {b: at[b.split(".")[0]] * ([-1, 1, 1] if b.endswith(".L") else [1, 1, 1]) for b in bones}
        nice = lambda b: NAME[b] if b in NAME else ("left" if b.endswith("L") else "right") + (SIDE.get(b[:-2]) or b[:1].upper() + b[1:-2])
        self.J, self.B, self.bones, self.ix, self.par, self.rest, self.nice = J, B, bones, ix, par, rest, nice

    def nodes(self, G, size):
        bones, ix, par, rest, nice = self.bones, self.ix, self.par, self.rest, self.nice
        ibm = []
        for b in bones:
            m = np.eye(4)
            m[:3, :3] *= size
            m[:3, 3] = -(Q @ rest[b])
            ibm.append(m.T.reshape(-1))
        skin = G.put(np.array(ibm, "<f4"), 5126, "MAT4")
        nodes = [{"name": nice(b), "translation": [float(x) for x in Q @ (rest[b] - (rest[par(b)] if par(b) else 0))]} for b in bones]
        for b in bones:
            if par(b):
                nodes[ix[par(b)]].setdefault("children", []).append(ix[b])
        nodes += [{"name": "figure", "mesh": 0, "skin": 0}, {"name": "root", "children": [ix["pelvis"], len(bones)]}]
        return skin, nodes

    def clips(self, G, Kv):
        """The five moves as five clips. Kv: points, weights and bones of what must stay above the floor."""
        J, B, bones, ix, par, put = self.J, self.B, self.bones, self.ix, self.par, G.put
        clips, notes = [], {}

        def low(M):
            z = 9
            for v, w, s in Kv.values():
                p = np.zeros(len(v))
                for q in np.unique(s):
                    m = M[q] if q in M else M[q + ".R"]
                    p += (w * (s == q)).sum(1) * (v @ m[2, :3] + m[2, 3])
                z = min(z, p.min())
            return z
        for mv, (down, h1, up, h2) in PACE.items():
            last = round((down + h1 + up + h2) * FPS)
            fr = sorted({*range(0, last, STEP), last, round(down * FPS), round((down + h1) * FPS), round((down + h1 + up) * FPS)} - {last + 1})
            floor = min(low(pose(B, mv, t).all()) for t in (0, 0.5, 1))
            cache, rows, hips = {}, {b: [] for b in bones}, []
            for f in fr:
                s = f / FPS
                k = s / down if s < down else 1 if s <= down + h1 else 1 - (s - down - h1) / up if s < down + h1 + up else 0
                k = round(max(0.0, min(1.0, k)), 5)
                e = k * k * (3 - 2 * k)
                if k not in cache:
                    M = pose(B, mv, e).all()
                    cache[k] = ({b: (M[par(b)][:3, :3].T @ M[b][:3, :3] if par(b) else M[b][:3, :3]) for b in bones}, M["pelvis"][:3, :3] @ J["pelvis"] + M["pelvis"][:3, 3] - [0, 0, floor])
                    if k in (0, 1):
                        notes.setdefault(mv, {})["start" if k == 0 else "end"] = {a: round(float(x), 1) for a, x in B.note.items()}
                L, h = cache[k]
                hips.append(Q @ h)
                for b in bones:
                    q = quat(Q @ L[b] @ Q.T)
                    if rows[b] and rows[b][-1] @ q < 0:
                        q = -q
                    rows[b].append(q)
            t = put(np.array([f / FPS for f in fr], "<f4"), 5126, "SCALAR", box=True)
            sam, ch = [], []
            for b in bones:
                a = np.array(rows[b])
                if np.abs(a - [0, 0, 0, 1]).max() < 1e-4:
                    continue
                if np.abs(a - a[0]).max() < 1e-4:
                    tt, a = put(np.array([0], "<f4"), 5126, "SCALAR", box=True), a[:1]
                else:
                    tt = t
                sam.append({"input": tt, "output": put(np.round(a * 32767).astype("<i2"), 5122, "VEC4", True), "interpolation": "LINEAR"})
                ch.append({"sampler": len(sam) - 1, "target": {"node": ix[b], "path": "rotation"}})
            sam.append({"input": t, "output": put(np.array(hips, "<f4"), 5126, "VEC3"), "interpolation": "LINEAR"})
            ch.append({"sampler": len(sam) - 1, "target": {"node": ix["pelvis"], "path": "translation"}})
            clips.append({"name": mv, "samplers": sam, "channels": ch})
        return clips, notes


def main(src, dst, *sky):
    K = np.load(src)
    names = sorted({k[:-2] for k in K.files if k.endswith("/v")})
    start = dict(zip(names, np.cumsum([0] + [len(K[k + "/v"]) if k != "b:skull" else 0 for k in names]), strict=False))
    open_ = np.ones(sum(len(K[k + "/v"]) for k in names))
    if sky:                                                                     # the soft dark, from shade.py, in the order it was cut up in
        got = np.vstack([np.load(x) for x in sky])
        open_ = np.interp(got[np.argsort(got[:, 0]), 1], [0.05, 0.95], [0, 1])
    S = Rig(K)
    ix = S.ix

    # the mesh
    ids = {"m:" + m["id"]: i for i, m in enumerate(MUSCLES)}
    pos, nor, fib, jo, we, pc, tri, n = [], [], [], [], [], [], [], 0
    for name in names:
        v, f, both = K[name + "/v"], K[name + "/f"], bool(K[name + "/both"])
        g = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
        vn = np.zeros_like(v)
        for i in range(3):
            np.add.at(vn, f[:, i], g)
        vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
        s = K[name + "/s"]
        j = np.zeros(s.shape, int)
        for q in np.unique(s):
            j[s == q] = ix[q] if q in ix else ix[q + ".R"]
        if not both:
            left = v[:, 0] > 0
            for q in np.unique(s):
                if q not in ix:
                    j[(s == q) & left[:, None]] = ix[q + ".L"]
        kind = 3 if name == "b:skull" else {"m": 0, "b": 1, "h": 2}[name[0]]
        k = len(v)
        ao = np.full(k, 255) if name == "b:skull" else np.round(open_[start[name] : start[name] + k] * 255).astype(int)
        pos.append(v), nor.append(vn), fib.append(np.c_[K[name + "/dir"], K[name + "/belly"]]), jo.append(j), we.append(K[name + "/w"])
        pc.append(np.c_[np.tile([ids.get(name, 255), kind, int(both)], (k, 1)), ao])
        tri.append(f + n)
        n += k
    pos, nor, fib, jo, we, pc, tri = (np.vstack(x) for x in (pos, nor, fib, jo, we, pc, tri))
    pos, nor, fib = pos @ Q.T, nor @ Q.T, np.c_[fib[:, :3] @ Q.T, fib[:, 3]]
    size = float(np.abs(pos).max())
    w8 = np.floor(we * 255).astype(int)
    w8[np.arange(n), we.argmax(1)] += 255 - w8.sum(1)

    G = Glb()
    put = G.put
    p16 = np.c_[np.round(pos / size * 32767), np.zeros(n)].astype("<i2")
    i8 = lambda a: np.round(np.clip(a, -1, 1) * 127).astype("i1")
    at_ = {"POSITION": put(p16, 5122, "VEC3", True, 34962, True), "NORMAL": put(np.c_[i8(nor), np.zeros(n, "i1")], 5120, "VEC3", True, 34962), "JOINTS_0": put(jo.astype("u1"), 5121, "VEC4", False, 34962),
           "WEIGHTS_0": put(w8.astype("u1"), 5121, "VEC4", True, 34962), "_FIBRE": put(i8(fib), 5120, "VEC4", True, 34962), "_PIECE": put(pc.astype("u1"), 5121, "VEC4", False, 34962)}  # fmt: skip
    idx = put(tri.reshape(-1).astype("<u4"), 5125, "SCALAR", False, 34963)
    skin, nodes = S.nodes(G, size)
    clips, notes = S.clips(G, {k: (K[k + "/v"], K[k + "/w"], K[k + "/s"]) for k in names})
    info = [{k: m[k] for k in ("id", "name", "group", "origin", "insertion", "action", "nerve")} | {"cord": m["id"] in CORD} for m in MUSCLES]
    doc = {"copyright": "Anatomy: BodyParts3D, (c) The Database Center for Life Science licensed under CC Attribution 4.0 International, adapted. Head: MakeHuman, CC0.",
           "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"], "scene": 0, "scenes": [{"nodes": [len(nodes) - 1]}], "nodes": nodes,
           "meshes": [{"primitives": [{"attributes": at_, "indices": idx, "material": 0}]}], "materials": [{"name": "figure", "pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": 0.6}}],
           "skins": [{"joints": list(range(len(ix))), "inverseBindMatrices": skin, "skeleton": 0}], "animations": clips,
           "extras": {"mirror": [ix[b[:-1] + {"R": "L", "L": "R"}[b[-1]]] if b[-2:] in (".R", ".L") else i for i, b in enumerate(S.bones)], "size": size, "muscles": info, "effort": EFFORT, "angles": notes, "shoulder": shoulder(S.B)}}  # fmt: skip
    G.save(dst, doc)
    print(n, "vertices", len(tri), "triangles", notes)


if __name__ == "__main__":
    main(*sys.argv[1:])
