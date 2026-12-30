"""The heart, and the chest it lives in, as two small files any page can load (guiding-map/living/heart.js reads them).

  python3 tools/anatomy/organs.py ATLAS_FOLDER guiding-map/moves/3d      (needs numpy, fast_simplification)

ATLAS_FOLDER: the unpacked BodyParts3D set (see README). Real shapes, made lighter: nothing is modelled by hand. The file: 4 bytes, the length of a list; the list (JSON: size,
centre and the parts); then positions (3 x int16) with the way to the nearest coronary vessel (micrometres, up to 30 mm), normals (3 x int8) with the part's number, and the triangles. Millimetres; the heart stands at its own centre.
"""
import json
import pathlib
import re
import struct
import sys

import fast_simplification
import numpy as np
from scipy.spatial import cKDTree

# part: (number, what it is called in the atlas, how many triangles it may keep)
HEART = [("ventricles", r"Wall of ventricle", 15000), ("atria", r"Wall of (left|right) atrium", 9000), ("aorta", r"Ascending aorta|Arch of aorta", 2600), ("lungs_out", r"Pulmonary trunk|(Left|Right) pulmonary artery", 2600),
         ("veins_in", r"Superior vena cava|Inferior vena cava|(Left|Right) (superior|inferior) pulmonary vein", 3200), ("arteries", r"[^|]*(coronary artery)", 9000),
         ("veins", r"[^|]*(cardiac vein|Coronary sinus|interventricular vein|marginal vein)", 5000)]
CHEST = [("ribs", r"(Left|Right) (first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) rib", 15000), ("sternum", r"Body of sternum|Manubrium|Xiphoid process", 1800), ("cartilage", r"[^|]*costal cartilage", 5000),
         ("heart", r"Wall of ventricle|Wall of (left|right) atrium", 6000), ("aorta", r"Ascending aorta|Arch of aorta|Descending (thoracic )?aorta", 2500), ("neck", r"(Left|Right) common carotid artery|Brachiocephalic (artery|trunk)|Trunk of brachiocephalic artery|(Left|Right) internal carotid artery|(Left|Right) vertebral artery|Basilar artery", 3000),
         ("brain", r"[^|]*gyrus|[^|]*lobule|Cerebellum|Cuneus|Precuneus|[^|]*(cuneus|insula)|White matter of (left|right) cerebral hemisphere", 15000), ("skin", r"Skin", 9000)]


def read(folder):
    names = {}
    for f in sorted(pathlib.Path(folder).rglob("*.obj")):
        with f.open(encoding="utf-8", errors="replace") as h:
            for line in h:
                if line.startswith("# English name"):
                    names.setdefault(line.split(":", 1)[1].strip(), []).append(f)
                    break
                if not line.startswith("#"):
                    break
    return names


def shape(f):
    v, t = [], []
    for line in f.read_text("utf-8", errors="replace").splitlines():
        if line.startswith("v "):
            v.append(line.split()[1:4])
        elif line.startswith("f "):
            i = [int(p.split("/")[0]) - 1 for p in line.split()[1:]]
            t += [(i[0], i[k], i[k + 1]) for k in range(1, len(i) - 1)]
    v, t = np.array(v, np.float64), np.array(t, np.int64)
    _, first, back = np.unique(np.round(v, 3), axis=0, return_index=True, return_inverse=True)
    t = back.reshape(-1)[t]
    return v[first], t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]


def normals(v, t):
    c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    n = np.zeros_like(v)
    for k in range(3):
        np.add.at(n, t[:, k], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def bridge(a, b, r=2.9, around=9, along=9):
    """The atlas leaves out a few centimetres of each neck artery between two of its pieces: a plain tube joins them, and is the one thing here we drew."""
    top, low = a[a[:, 2] > a[:, 2].max() - 3].mean(0), b[b[:, 2] < b[:, 2].min() + 3].mean(0)
    up = np.array([0, 0, 1.0]) * np.linalg.norm(low - top) * 0.6
    v, t = [], []
    for i in range(along):
        s = i / (along - 1)
        p = (2 * s**3 - 3 * s**2 + 1) * top + (s**3 - 2 * s**2 + s) * up + (3 * s**2 - 2 * s**3) * low + (s**3 - s**2) * up
        v += [p + r * np.array([np.cos(k), np.sin(k), 0]) for k in np.linspace(0, 2 * np.pi, around, endpoint=False)]
        t += [x for k in range(around) if i for x in ((i * around + k, (i - 1) * around + k, (i - 1) * around + (k + 1) % around), (i * around + k, (i - 1) * around + (k + 1) % around, i * around + (k + 1) % around))]
    return np.array(v), np.array(t)


def pack(names, parts, out, centre):
    V, N, G, T, at, seen = [], [], [], [], 0, set()
    for g, (part, want, most) in enumerate(parts):
        files = [f for n in names if re.fullmatch(want, n) for f in names[n] if f not in seen]
        seen.update(files)
        got = [shape(f) for f in files]
        whole = sum(len(t) for _, t in got)
        if part == "neck":
            got += [bridge(shape(names[f"{s} common carotid artery"][0])[0], shape(names[f"{s} internal carotid artery"][0])[0]) for s in ("Left", "Right")]
        for v, t in got:
            keep = max(24, int(most * len(t) / whole))
            if keep < len(t):
                v, t = fast_simplification.simplify(v.astype(np.float32), t.astype(np.int32), target_count=keep)
            V.append(v)
            N.append(normals(np.asarray(v, float), np.asarray(t)))
            G.append(np.full(len(v), g))
            T.append(np.asarray(t) + at)
            at += len(v)
        print(part, len(files), "pieces,", whole, "->", sum(len(x) for x in T), "triangles so far")
    v, n, g, t = np.concatenate(V), np.concatenate(N), np.concatenate(G), np.concatenate(T).astype(np.uint32)
    far = np.zeros(len(v))                       # how far each point of the heart is from a coronary vessel: that is where a heart keeps its fat
    names_ = [x[0] for x in parts]
    if "arteries" in names_:
        far = cKDTree(v[np.isin(g, [names_.index("arteries"), names_.index("veins")])]).query(v)[0]
    if "skin" in names_:                         # only the upper body: from the waist up
        low = (v[:, 2] - centre[2] < -230) & (g == names_.index("skin"))
        t = t[~low[t].any(axis=1)]
        kept = np.unique(t)
        new = np.zeros(len(v), np.int64)
        new[kept] = np.arange(len(kept))
        v, n, g, far, t = v[kept], n[kept], g[kept], far[kept], new[t].astype(np.uint32)
    v = v - centre
    size = float(np.abs(v).max())
    p = np.zeros((len(v), 4), np.int16)
    p[:, :3] = np.round(v / size * 32767)
    p[:, 3] = np.round(np.clip(far, 0, 30) * 1000)
    q = np.zeros((len(v), 4), np.int8)
    q[:, :3] = np.round(n * 127)
    q[:, 3] = g
    head = json.dumps({"size": round(size, 3), "points": len(v), "triangles": len(t), "parts": [x[0] for x in parts]}, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    idx = t.astype(np.uint16) if len(v) < 65536 else t
    pathlib.Path(out).write_bytes(struct.pack("<I", len(head)) + head + p.tobytes() + q.tobytes() + idx.tobytes())
    print(out, pathlib.Path(out).stat().st_size, "bytes")


def main(folder, out):
    names = read(folder)
    v = np.concatenate([shape(f)[0] for f in names["Wall of ventricle"]])
    centre = (v.min(0) + v.max(0)) / 2
    pack(names, HEART, f"{out}/heart.bin", centre)
    pack(names, CHEST, f"{out}/chest.bin", centre)


if __name__ == "__main__":
    main(*sys.argv[1:3])
