"""What each person wears, piece by piece, for the atelier: a small picture beside the body's picture, where each grey is one piece (0 skin, then the pieces, by size).

    python3 tools/figures/wear.py guiding-map/moves/people [w5 m9 ...]

Skin is found from the hands: their colour, on bare places of the body only. The rest is cut by where it sits (above the hips, legs, feet) and, above the hips, by colour.
"""
import json
import pathlib
import struct
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import label

N = 512
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def smooth(m: np.ndarray, r: float) -> np.ndarray:
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float) / 255


def pieces(folder: pathlib.Path, name: str) -> tuple[str, dict]:
    raw = (folder / f"{name}.glb").read_bytes()
    n = struct.unpack("<I", raw[12:16])[0]
    g, data = json.loads(raw[20:20 + n]), raw[28 + n:]

    def acc(i):
        a = g["accessors"][i]
        v = g["bufferViews"][a["bufferView"]]
        c, t = NC[a["type"]], np.dtype(CT[a["componentType"]])
        st = v.get("byteStride") or c * t.itemsize
        return np.lib.stride_tricks.as_strided(np.frombuffer(data, t, offset=v.get("byteOffset", 0) + a.get("byteOffset", 0)), (a["count"], c), (st, t.itemsize)).copy()

    p = next(p for p in g["meshes"][0]["primitives"] if g["materials"][p["material"]]["name"] == "body")
    at, joints = p["attributes"], [g["nodes"][j]["name"] for j in g["skins"][0]["joints"]]
    uv, tri = acc(at["TEXCOORD_0"]).astype(float) % 1.0, acc(p["indices"])[:, 0].reshape(-1, 3)
    j, w = acc(at["JOINTS_0"]), acc(at["WEIGHTS_0"]).astype(float)

    def of(*keys):
        k = np.array([any(x in q for x in keys) for q in joints])
        return (w * k[j]).sum(1) / np.maximum(w.sum(1), 1)

    maps = {"hand": of("_Hand", "Finger"), "bare": of("_Hand", "Finger", "Forearm", "Neck", "Thigh", "Calf", "Foot", "Toe", "UpperArm", "Clavicle", "Spine2"), "leg": of("Thigh", "Calf", "Pelvis"), "foot": of("Foot", "Toe")}
    pic = {k: Image.new("L", (N, N), 0) for k in [*maps, "used"]}
    for t in tri:
        q = [tuple(x) for x in uv[t] * N]
        if max(abs(q[0][0] - q[1][0]), abs(q[1][0] - q[2][0]), abs(q[0][1] - q[1][1]), abs(q[1][1] - q[2][1])) > N / 2:
            continue
        for k in pic:
            ImageDraw.Draw(pic[k]).polygon(q, fill=255 if k == "used" else int(maps[k][t].mean() * 255), outline=255 if k == "used" else int(maps[k][t].mean() * 255))
    A = {k: np.asarray(v).astype(float) / 255 for k, v in pic.items()}
    c = np.asarray(Image.open(folder / f"{name}-body.webp").convert("RGB").resize((N, N), Image.LANCZOS)).astype(float)
    used, lum = A["used"] > 0.5, c.mean(-1)
    chroma = c / np.maximum(c.sum(-1, keepdims=True), 1)
    hand = used & (A["hand"] > 0.9) & (lum > np.percentile(lum[used & (A["hand"] > 0.9)], 35))
    mid, ml = np.median(chroma[hand], 0), np.median(lum[hand])
    off = np.abs(chroma - mid).sum(-1)
    near = (off < 0.075) & (lum > ml * 0.38) & (lum < ml * 1.6)
    near |= (off < 0.21) & (A["leg"] > 0.5) & (chroma[..., 0] - chroma[..., 2] > 0.55 * (mid[0] - mid[2])) & (lum > ml * 0.42)
    skin = smooth(used & near & (A["bare"] > 0.45), 1.2) > 0.5
    skin |= used & (A["hand"] > 0.62)
    out, info, ids = np.zeros((N, N), np.uint8), {}, 1
    lab_, count = label(used)                                                                # the pattern pieces the clothes were cut from: a coat's hem stays with the coat
    is_leg, is_foot = np.zeros((N, N), bool), np.zeros((N, N), bool)
    for i in range(1, count + 1):
        m = lab_ == i
        is_leg |= m & (np.mean(A["leg"][m]) > 0.55)
        is_foot |= m & (np.mean(A["foot"][m]) > 0.6)                                         # a hem hangs over the shoe and still is the trousers
        if np.mean(A["hand"][m]) > 0.45:
            skin |= m
    feet = used & ~skin & is_foot
    legs = used & ~skin & ~feet & is_leg
    trunk = used & ~skin & ~feet & ~legs
    main = np.median(np.concatenate([lum[..., None] / 255, chroma * 4], -1)[trunk], 0)
    for i in range(1, count + 1):                                                            # a long cardigan's front hangs over the legs: what is made of the coat's cloth is the coat
        m = (lab_ == i) & legs
        if m.any() and np.mean(A["leg"][m]) < 0.86 and np.abs(np.median(np.concatenate([lum[..., None] / 255, chroma * 4], -1)[m], 0) - main).max() < 0.12:
            legs = legs & ~m
    top = used & ~skin & ~feet & ~legs
    lab = np.concatenate([lum[..., None] / 255 * 1.4, (chroma - 1 / 3) * 5.5], -1)
    lab = np.stack([np.asarray(Image.fromarray(lab[..., i].astype(np.float32)).filter(ImageFilter.MedianFilter(7))) for i in range(4)], -1)
    x = lab[top]
    cen = x[np.argsort(x[:, 0])[[len(x) // 12, len(x) // 2, -len(x) // 12]]]                    # three piles of colour: the coat, the shirt, the tie
    for _ in range(25):
        d = ((x[:, None] - cen[None]) ** 2).sum(-1)
        k = d.argmin(1)
        cen = np.stack([x[k == i].mean(0) if (k == i).any() else cen[i] for i in range(3)])
    same = lambda i, q: np.abs(cen[i][1:] - cen[q][1:]).max() < 0.16 and abs(cen[i][0] - cen[q][0]) < 0.42      # one colour in light and in shade is one piece
    lone = [i for i in range(3) for q in range(i) if same(i, q)]
    for i in lone:
        k[k == i] = min(q for q in range(i) if same(i, q))
    full = np.full((N, N), -1)
    full[top] = k
    votes = np.stack([smooth(full == i, 2.2) for i in range(3)], -1)
    full = np.where(top, votes.argmax(-1), -1)
    parts = sorted([full == i for i in range(3) if (full == i).sum() > 0.02 * top.sum()], key=lambda m: -m.sum())
    for m, kind in [*[(m, "top") for m in parts], (legs, "legs"), (feet, "feet")]:
        if m.sum() < 60:
            continue
        out[m] = ids * 40
        q = c[m]
        info[ids] = {"kind": kind, "is": [int(v) for v in np.median(q, 0)], "lum": round(float(np.mean(lum[m])) / 255, 3)}
        ids += 1
    grown = Image.fromarray(out)                                                              # past the seams, so no old colour shows at an edge
    for _ in range(3):
        big = np.asarray(grown.filter(ImageFilter.MaxFilter(3)))
        cur = np.asarray(grown).copy()
        cur[~used & (cur == 0)] = big[~used & (cur == 0)]
        grown = Image.fromarray(cur)
    grown.save(folder / f"{name}-wear.png", optimize=True)
    return name, info


if __name__ == "__main__":
    f = pathlib.Path(sys.argv[1])
    who = sys.argv[2:] or sorted(x.stem for x in f.glob("*.glb"))
    b = f / "wear.json"
    book = json.loads(b.read_text("utf-8")) if b.exists() else {}
    with ProcessPoolExecutor(3) as run:
        for name, info in run.map(pieces, [f] * len(who), who):
            book[name] = info
            print(name, {k: v["kind"] for k, v in info.items()}, (f / f"{name}-wear.png").stat().st_size // 1024, "KB", flush=True)
    b.write_text(json.dumps(dict(sorted(book.items())), separators=(",", ":")), "utf-8")
