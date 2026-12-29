"""Real-looking people for the room (owner 2026-12-29: "faces and overall appearance could be made more realistic"): Microsoft Rocketbox (MIT), made light.

    python3 tools/figures/people.py SOURCES guiding-map/moves/people

SOURCES holds the full-size .glb of each person (huggingface.co/datasets/codepawl/rocketbox-avatars-glb, folder engine/) and a .hdr and .jpg of each room (Poly Haven,
CC0: Photo Studio Loft Hall, Lythwood Lounge, Wooden Lounge, Reading Room). Each person keeps the whole body and the 26 face movements used here (175 come with it); a pair that always moves together is one movement.
Pictures stand beside the model, so the page needs no permission for pictures made in memory.
"""
import io
import json
import pathlib
import struct
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageFilter

# Eleven people of a boardroom and ten of a design studio (owner 2026-12-29: chosen by the person); a meeting seats three of them, drawn anew each time (cast.js). The colour is a wash over a white shirt, so no two men are dressed alike
WHO = {**{f"w{i}": f"business-female-0{i}" for i in range(1, 5)}, **{f"m{i}": f"business-male-0{i}" for i in range(1, 8)},
       "w5": "female-adult-07", "w6": "female-adult-11", "w7": "female-adult-14", "w8": "female-adult-15", "w9": "female-party-02", "m8": "male-adult-02", "m9": "male-adult-03", "m10": "male-adult-07", "m11": "male-adult-04", "m12": "male-adult-12",
       "w10": "business-female-02", "m13": "business-male-07"}                      # the older self: two of them again, many years on
SHIRT = {"m6": (0.62, 0.76, 0.95), "m2": (0.95, 0.84, 0.80), "m4": (0.78, 0.84, 0.80)}
ROOMS = ["loft", "lythwood_lounge", "wooden_lounge", "reading_room"]
V = ["PP", "FF", "TH", "DD", "KK", "CH", "SS", "nn", "RR", "aa", "E", "I", "O", "U"]
FACE = {**{v: [f"AA_VI_{i + 1:02d}_{v}"] for i, v in enumerate(V)}, "blink": ["AK_09_EyeBlinkLeft", "AK_10_EyeBlinkRight"], "browUp": ["AK_03_BrowInnerUp", "AK_04_BrowOuterUpLeft", "AK_05_BrowOuterUpRight"],
        "browIn": ["AK_03_BrowInnerUp"], "browDown": ["AK_01_BrowDownLeft", "AK_02_BrowDownRight"], "smile": ["AK_44_MouthSmileLeft", "AK_45_MouthSmileRight"], "frown": ["AK_30_MouthFrownLeft", "AK_31_MouthFrownRight"],
        "squint": ["AK_19_EyeSquintLeft", "AK_20_EyeSquintRight"], "press": ["AK_36_MouthPressLeft", "AK_37_MouthPressRight"], "eyesLeft": ["AU_61_EyesTurnLeft"], "eyesRight": ["AU_62_EyesTurnRight"], "eyesUp": ["AU_63_EyesUp"], "eyesDown": ["AU_64_EyesDown"]}
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def years(im: Image.Image, hair: bool) -> Image.Image:
    """Thirty years, gently: the hair goes silver, the skin pales and shows every line it already had."""
    a = np.asarray(im.convert("RGBA")).astype(float)
    rgb, lum = a[..., :3], a[..., :3].mean(-1, keepdims=True)
    silver = np.clip(lum * 0.95 + 62, 0, 232) * np.array([1.0, 0.995, 0.98])
    if hair:
        rgb = silver
    else:
        n = im.width
        y, x = np.mgrid[0:im.height, 0:n] / n
        soft = np.asarray(im.convert("RGB").filter(ImageFilter.GaussianBlur(n / 130))).astype(float)
        skin = np.clip((rgb[..., :1] - rgb[..., 2:3] - 22) / 26, 0, 1) * np.clip((lum - 60) / 50, 0, 1)
        skin = np.asarray(Image.fromarray((skin[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(float)[..., None] / 255
        face = ((np.abs(x - 0.5) < 0.17 + 0.03 * (y > 0.2)) & (y > 0.17)) | (y > 0.44)                # outside it, a fair colour is hair and not skin
        skin = skin * np.asarray(Image.fromarray((face * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(n / 90))).astype(float)[..., None] / 255
        line = soft + (rgb - soft) * 2.3
        line = line * 0.88 + line.mean(-1, keepdims=True) * 0.12 + 4
        noise = np.asarray(Image.fromarray((np.random.default_rng(80).random((n // 14, n // 14)) * 255).astype(np.uint8)).resize((n, im.height), Image.BICUBIC)).astype(float)[..., None] / 255
        line = line * (1 - 0.10 * np.clip((noise - 0.72) / 0.2, 0, 1))
        top = (y < 0.57)[..., None] * (1 - skin)                                        # what is painted there and is not skin is hair
        rgb = rgb * (1 - skin) + line * skin
        rgb = rgb * (1 - top) + silver * top
    return Image.fromarray(np.concatenate([rgb.clip(0, 255), a[..., 3:]], -1).astype(np.uint8)).convert(im.mode)


def lids(im: Image.Image) -> Image.Image:
    a = np.asarray(im).astype(float)
    n = im.width
    y0, y1 = int(0.235 * n), int(0.325 * n)
    for x0, x1 in ((0.37, 0.485), (0.515, 0.63)):
        box = a[y0:y1, int(x0 * n):int(x1 * n)]
        cheek = np.median(a[int(0.33 * n):int(0.36 * n), int(x0 * n):int(x1 * n)].reshape(-1, 3), 0)
        red, lum = box[..., 0] / (box[..., 1] + 4), box.mean(-1)
        raw = (red > cheek[0] / cheek[1] * 1.22) & (lum < cheek.mean() * 0.62) & (box[..., 0] > 62)
        m = Image.fromarray((raw * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2.2))
        k = (np.asarray(m).astype(float) / 255)[..., None]
        grain = (np.random.default_rng(7).normal(0, 2.0, raw.shape))[..., None]
        box[:] = box * (1 - k) + (cheek * np.array([0.90, 0.85, 0.84]) + grain) * k
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def build(src: pathlib.Path, name: str, out: pathlib.Path) -> str:
    raw = src.read_bytes()
    n = struct.unpack("<I", raw[12:16])[0]
    g, data = json.loads(raw[20:20 + n]), raw[28 + n:]

    def view(i):
        v = g["bufferViews"][i]
        return data[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]], v.get("byteStride")

    def acc(i):
        a = g["accessors"][i]
        c, t = NC[a["type"]], CT[a["componentType"]]
        o = np.zeros((a["count"], c), np.float64 if t == np.float32 else t)
        if "bufferView" in a:
            b, st = view(a["bufferView"])
            st = st or c * np.dtype(t).itemsize
            o = np.lib.stride_tricks.as_strided(np.frombuffer(b, t, offset=a.get("byteOffset", 0)), (a["count"], c), (st, np.dtype(t).itemsize)).astype(o.dtype)
        if "sparse" in a:
            s = a["sparse"]
            ib, _ = view(s["indices"]["bufferView"])
            vb, _ = view(s["values"]["bufferView"])
            idx = np.frombuffer(ib, CT[s["indices"]["componentType"]], s["count"], s["indices"].get("byteOffset", 0))
            o[idx] = np.frombuffer(vb, t, s["count"] * c, s["values"].get("byteOffset", 0)).reshape(-1, c)
        return o

    chunks, views, accs = bytearray(), [], []

    def put(a: np.ndarray, kind: str, norm=False, target=None, minmax=False) -> int:
        b = a.astype(a.dtype.newbyteorder("<")).tobytes()
        while len(chunks) % 4:
            chunks.append(0)
        views.append({"buffer": 0, "byteOffset": len(chunks), "byteLength": len(b), **({"target": target} if target else {}), **({"byteStride": a.shape[1] * a.itemsize} if target == 34962 else {})})
        chunks.extend(b)
        code = {v: k for k, v in CT.items()}[a.dtype.type]
        accs.append({"bufferView": len(views) - 1, "componentType": code, "count": len(a), "type": kind, **({"normalized": True} if norm else {}), **({"min": a.min(0).tolist(), "max": a.max(0).tolist()} if minmax else {})})
        return len(accs) - 1

    def pad4(a):
        return np.concatenate([a, np.zeros((len(a), 1), a.dtype)], 1)

    m = g["meshes"][0]
    names = m.get("extras", {}).get("targetNames") or m["primitives"][0]["extras"]["targetNames"]
    prims, mats, pics = [], [], {}
    for p in m["primitives"]:
        at, mat = p["attributes"], g["materials"][p["material"]]
        pos = acc(at["POSITION"])
        attr = {"POSITION": put(pos.astype(np.float32), "VEC3", target=34962, minmax=True), "NORMAL": put(pad4(np.round(acc(at["NORMAL"]) * 127).astype(np.int8)), "VEC3", True, 34962), "TEXCOORD_0": put(acc(at["TEXCOORD_0"]).astype(np.float32), "VEC2", target=34962),
                "JOINTS_0": put(acc(at["JOINTS_0"]).astype(np.uint8), "VEC4", target=34962)}
        w = acc(at["WEIGHTS_0"]).astype(np.float64)
        w = w / w.sum(1, keepdims=True)
        q = np.floor(w * 255).astype(int)
        q[np.arange(len(q)), w.argmax(1)] += 255 - q.sum(1)
        attr["WEIGHTS_0"] = put(q.astype(np.uint8), "VEC4", True, 34962)
        targets = []
        for parts in FACE.values():
            d = sum(acc(p["targets"][names.index(x)]["POSITION"]) for x in parts)
            idx = np.nonzero(np.abs(d).max(1) > 2e-4)[0]
            a = {"componentType": 5126, "count": len(pos), "type": "VEC3", "min": [float(min(0, d[:, k].min())) for k in range(3)], "max": [float(max(0, d[:, k].max())) for k in range(3)]}
            if len(idx):
                while len(chunks) % 4:
                    chunks.append(0)
                i0 = len(chunks)
                chunks.extend(idx.astype("<u2").tobytes())
                views.append({"buffer": 0, "byteOffset": i0, "byteLength": len(idx) * 2})
                while len(chunks) % 4:
                    chunks.append(0)
                v0 = len(chunks)
                chunks.extend(d[idx].astype("<f4").tobytes())
                views.append({"buffer": 0, "byteOffset": v0, "byteLength": len(idx) * 12})
                a["sparse"] = {"count": len(idx), "indices": {"bufferView": len(views) - 2, "componentType": 5123}, "values": {"bufferView": len(views) - 1}}
            accs.append(a)
            targets.append({"POSITION": len(accs) - 1})
        ix = acc(p["indices"])[:, 0]
        kind = "head" if "head" in mat["name"] else "body" if "body" in mat["name"] else "hair"
        prims.append({"attributes": attr, "indices": put(ix.astype(np.uint16)[:, None], "SCALAR", target=34963), "material": len(mats), "targets": targets})
        mats.append({"name": kind + ("2" if kind in [x["name"] for x in mats] else "")})
        kind_file = mats[-1]["name"]
        pbr = mat.get("pbrMetallicRoughness", {})
        for slot, tex, size in (("", pbr.get("baseColorTexture"), 1024), ("-n", mat.get("normalTexture"), 1024 if kind == "head" else 512)):
            if tex:
                b, _ = view(g["images"][g["textures"][tex["index"]]["source"]]["bufferView"])
                im = Image.open(io.BytesIO(b))
                im = im.convert("RGBA" if kind == "hair" and not slot else "RGB")
                im.thumbnail((size, size), Image.LANCZOS)
                if name in SHIRT and kind == "body" and not slot:
                    a = np.asarray(im).astype(float)
                    hi, lo = a.max(-1), a.min(-1)
                    m = np.clip((hi - 70) / 60, 0, 1) * np.clip((0.22 - (hi - lo) / np.maximum(hi, 1)) / 0.08, 0, 1)
                    im = Image.fromarray((a * (1 - m[..., None] * (1 - np.array(SHIRT[name])))).clip(0, 255).astype(np.uint8))
                if kind == "head" and not slot:                              # the picture leaves the sockets raw and red; a closed eye shows them, so give each a lid
                    im = lids(im)
                if name in ("w10", "m13") and not slot and kind != "body" and kind_file != "hair2":
                    im = years(im, kind == "hair")
                f = f"{name}-{kind_file}{slot}.webp"
                im.save(out / f, quality=80 if not slot else 72, method=6)
                pics[f] = (out / f).stat().st_size
    sk = g["skins"][0]
    ibm = put(acc(sk["inverseBindMatrices"]).astype(np.float32), "MAT4")
    doc = {"asset": {"version": "2.0", "copyright": "Microsoft Rocketbox Avatar Library, Copyright (c) 2020 Microsoft, MIT License", "generator": "tools/figures/people.py"}, "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"],
           "scene": 0, "scenes": [{"nodes": g["scenes"][g.get("scene", 0)]["nodes"]}], "nodes": [{k: v for k, v in x.items() if k in ("name", "children", "translation", "rotation", "scale", "matrix", "mesh", "skin")} for x in g["nodes"]],
           "meshes": [{"primitives": prims, "extras": {"targetNames": list(FACE)}, "weights": [0] * len(FACE)}], "skins": [{**{k: v for k, v in sk.items() if k in ("joints", "skeleton")}, "inverseBindMatrices": ibm}], "materials": mats, "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": 0}]}
    while len(chunks) % 4:
        chunks.append(0)
    doc["buffers"][0]["byteLength"] = len(chunks)
    j = json.dumps(doc, separators=(",", ":")).encode()
    j += b" " * (-len(j) % 4)
    b = struct.pack("<4sII", b"glTF", 2, 28 + len(j) + len(chunks)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(chunks), 0x004E4942) + bytes(chunks)
    (out / f"{name}.glb").write_bytes(b)
    return f"{name}: {len(b) // 1024} KB, pictures {sum(pics.values()) // 1024} KB, {[m['name'] for m in mats]}"


def place(src: pathlib.Path, out: pathlib.Path, name: str) -> str:
    """The room: a photograph, soft as a lens leaves what stands behind a face, and its own light, small."""
    im = Image.open(src / f"{name}.jpg").convert("RGB").resize((3072, 1536), Image.LANCZOS)
    im.filter(ImageFilter.GaussianBlur(3.2)).crop((0, 256, 3072, 1280)).save(out / f"{name}.webp", quality=84, method=6)
    raw = (src / f"{name}.hdr").read_bytes()
    head, _, rest = raw.partition(b"\n\n")
    dims, _, px = rest.partition(b"\n")
    h, w = int(dims.split()[1]), int(dims.split()[3])
    o, i = np.zeros((h, w, 4), np.uint8), 0
    for y in range(h):
        i += 4
        for c in range(4):
            x = 0
            while x < w:
                k = px[i]
                i += 1
                if k > 128:
                    o[y, x:x + k - 128, c] = px[i]
                    x += k - 128
                    i += 1
                else:
                    o[y, x:x + k, c] = np.frombuffer(px, np.uint8, k, i)
                    x += k
                    i += k
    f = o[..., :3].astype(float) * np.where(o[..., 3:] > 0, 2.0 ** (o[..., 3:].astype(float) - 136), 0)
    f = f.reshape(h // 8, 8, w // 8, 8, 3).mean((1, 3))
    e = np.maximum(f.max(-1), 1e-9)
    ex = np.ceil(np.log2(e))
    q = np.concatenate([np.clip(f / 2.0 ** ex[..., None] * 256, 0, 255), (ex + 128)[..., None]], -1).astype(np.uint8)
    (out / f"{name}.hdr").write_bytes(b"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n" + f"-Y {h // 8} +X {w // 8}\n".encode() + q.tobytes())
    return f"{name}: {(out / f'{name}.webp').stat().st_size // 1024} KB, light {(out / f'{name}.hdr').stat().st_size // 1024} KB"


if __name__ == "__main__":
    a, b = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    only = sys.argv[3:] or [*WHO, *ROOMS]
    b.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(4) as run:
        jobs = [run.submit(build, next(a.rglob(f"engine*/{v}.glb"), None) or next(a.rglob(f"eng/{v}.glb")), k, b) for k, v in WHO.items() if k in only] + [run.submit(place, a, b, r) for r in ROOMS if r in only]
        for j in jobs:
            print(j.result())
