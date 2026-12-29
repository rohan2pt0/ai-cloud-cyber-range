"""The natural person as one glTF file: the same skeleton, names and five moves as the anatomical figure, with one picture for skin, hair, eyes and shoes.

    python wear.py man.npz ASSETS_DIR OUT.glb"""
import io
import json
import pathlib
import sys

import numpy as np
from effort import EFFORT
from pack import Glb, Q, Rig
from PIL import Image, ImageFilter
from table import CORD, MUSCLES

SKINS = (("young_asian_male", 0.34), ("young_caucasian_male", 0.24), ("young_african_male", 0.42))       # many people in one, not one people
# where each part sits in the picture, in 512ths: x, y, side; and the file it comes from
PLACE = {0: (0, 0, 1024, None), 2: (1024, 0, 512, "hair/short01/short01_diffuse.png"), 5: (1536, 0, 512, "clothes/shoes06/shoes06_diffuse.png"), 1: (1792, 768, 256, "eyes/materials/brown_eye.png"), 6: (1024, 512, 512, "clothes/male_casualsuit06/male_casualsuit06_ao.png"), 3: (1536, 512, 256, "eyebrows/eyebrow001/eyebrow001.png"), 4: (1792, 512, 256, "eyelashes/eyelashes01/eyelashes01.png")}
SIZE = (2048, 1024)


def picture(A):
    im = Image.new("RGBA", SIZE)
    for kind, (x, y, s, f) in PLACE.items():
        if kind:
            p = Image.open(f"{A}/{f}").convert("RGBA").resize((s, s), Image.LANCZOS)
            a = np.asarray(p).astype(float)
            if kind == 6:                                                       # the cloth: only its folds and seams; its colour is chosen in the viewer
                g = p.convert("L")
                q = np.asarray(g).astype(float) / np.maximum(np.asarray(g.filter(ImageFilter.GaussianBlur(28))).astype(float), 1)
                a[..., :3], a[..., 3] = np.clip(q[..., None], 0.82, 1.3) * 150, 255
            if kind in (2, 3, 4):                                               # the colour runs on under the clear parts, so no light rim shows
                m = a[..., 3:] / 255
                a[..., :3] = a[..., :3] * m + (a[..., :3] * m).sum((0, 1)) / m.sum() * (1 - m)
            p = Image.fromarray(a.astype("uint8"))
        else:
            mix = sum(w * (np.asarray(Image.open(next(iter(pathlib.Path(f"{A}/skins/{n}").glob("*.png")))).convert("RGB").resize((s, s), Image.LANCZOS)).astype(float) / 255) ** 2.2 for n, w in SKINS)
            p = Image.fromarray((mix ** (1 / 2.2) * 255).astype("uint8")).filter(ImageFilter.UnsharpMask(1.2, 60, 0)).convert("RGBA")
        im.paste(p, (x, y))
    b = io.BytesIO()
    im.save(b, "WEBP", quality=82, method=6, exact=True, alpha_quality=90)
    return b.getvalue()


def main(src, assets, dst):
    K = np.load(src)
    S, G = Rig(K), Glb()
    v, n, kind, left = K["v"] @ Q.T, K["n"] @ Q.T, K["kind"], K["left"]
    m = len(v)
    size = float(np.abs(v).max())
    s = K["s"]
    jo = np.zeros(s.shape, int)
    for q in np.unique(s):
        for sd, who in ((".R", ~left), (".L", left)):
            jo[(s == q) & who[:, None]] = S.ix[q] if q in S.ix else S.ix[q + sd]
    w8 = np.floor(K["w"] * 255).astype(int)
    w8[np.arange(m), K["w"].argmax(1)] += 255 - w8.sum(1)
    uv = np.zeros((m, 2))
    for k, (x, y, d, _) in PLACE.items():
        q = K["uv"][kind == k] % 1.0
        uv[kind == k] = np.c_[x + q[:, 0] * d, y + (1 - q[:, 1]) * d] / SIZE
    for k, (x, y, d) in {7: (1024, 512, 512), 8: (0, 0, 1024)}.items():
        q = K["uv"][kind == k] % 1.0
        uv[kind == k] = np.c_[x + q[:, 0] * d, y + (1 - q[:, 1]) * d] / SIZE
    i8 = lambda a: np.round(np.clip(a, -1, 1) * 127).astype("i1")
    u8 = lambda a: np.round(np.clip(a, 0, 1) * 255).astype("u1")
    arr = 34962
    at = {"POSITION": G.put(np.c_[np.round(v / size * 32767), np.zeros(m)].astype("<i2"), 5122, "VEC3", True, arr, True), "NORMAL": G.put(np.c_[i8(n), np.zeros(m, "i1")], 5120, "VEC3", True, arr),
          "TEXCOORD_0": G.put(np.round(uv * 65535).astype("<u2"), 5123, "VEC2", True, arr), "JOINTS_0": G.put(jo.astype("u1"), 5121, "VEC4", False, arr), "WEIGHTS_0": G.put(w8.astype("u1"), 5121, "VEC4", True, arr),
          "_MUS": G.put(K["mus"].astype("u1"), 5121, "VEC4", False, arr), "_HEAVY": G.put(u8(K["heavy"]), 5121, "VEC4", True, arr),
          # which part it is, how far inside the hem (10 cm is all the way), how open to the sky, which side
          "_PART": G.put(np.c_[kind, u8(0.5 + K["hem"] / 0.2), u8(K["ao"]), left].astype("u1"), 5121, "VEC4", False, arr), "_LID": G.put(np.c_[i8(K["lid"] @ Q.T / 0.02), np.zeros(m, "i1")], 5120, "VEC3", True, arr)}  # fmt: skip
    idx = G.put(K["f"].reshape(-1).astype("<u2" if m < 65536 else "<u4"), 5123 if m < 65536 else 5125, "SCALAR", False, 34963)
    skin, nodes = S.nodes(G, size)
    foot = np.isin(kind, (0, 5))
    clips, _ = S.clips(G, {"all": (np.where(left[:, None], K["v"] * [-1, 1, 1], K["v"])[foot], K["w"][foot], K["s"][foot])})
    im = G.raw(picture(assets))
    b = io.BytesIO()
    Image.fromarray(K["chart"]).save(b, "WEBP", lossless=True, quality=100, method=6)
    ch = G.raw(b.getvalue())
    print("drawing", len(b.getvalue()) // 1024, "KB")
    info = [{k: x[k] for k in ("id", "name", "group", "origin", "insertion", "action", "nerve")} | {"cord": x["id"] in CORD} for x in MUSCLES]
    G.save(dst, {"copyright": "MakeHuman, CC0. Which muscle lies where: from BodyParts3D, (c) The Database Center for Life Science licensed under CC Attribution 4.0 International.",
                 "extensionsUsed": ["KHR_mesh_quantization", "EXT_texture_webp"], "extensionsRequired": ["KHR_mesh_quantization", "EXT_texture_webp"], "scene": 0, "scenes": [{"nodes": [len(nodes) - 1]}], "nodes": nodes,
                 "meshes": [{"primitives": [{"attributes": at, "indices": idx, "material": 0}]}], "materials": [{"name": "person", "doubleSided": True, "pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": 0.6, "baseColorTexture": {"index": 0}}, "occlusionTexture": {"index": 1}}],
                 "textures": [{"extensions": {"EXT_texture_webp": {"source": i}}} for i in (0, 1)], "images": [{"bufferView": i, "mimeType": "image/webp"} for i in (im, ch)],
                 "skins": [{"joints": list(range(len(S.ix))), "inverseBindMatrices": skin, "skeleton": 0}], "animations": clips, "extras": {"size": size, "muscles": info, "effort": EFFORT}})  # fmt: skip
    print(json.dumps({"vertices": m, "triangles": len(K["f"])}))


if __name__ == "__main__":
    main(*sys.argv[1:])
