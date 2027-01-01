"""What makes a face stand in a room: the shade that lies in it, and the skin as sharp as it was photographed (owner 2026-12-30: "need more realistic things especially faces").

    python3 tools/figures/depth.py shade guiding-map/moves/people [w4 m1 ...]              # W-head-ao.webp and W-body-ao.webp, from the models alone
    python3 tools/figures/depth.py face SOURCES guiding-map/moves/people [w4 m1 ...]       # W-face.webp and W-face-n.webp, from the maker's full pictures (people.py says where)
    python3 tools/figures/depth.py hand SOURCES guiding-map/moves/people [w4 m1 ...]       # W-hand.webp and W-hand-n.webp, the same for the hands

Shade: from each point of the skin and the clothes, how much of the sky can be seen past the person's own nose, hair, chin and collar. A drawing engine lights an eye socket like a forehead; this is what
was missing. It is worked out once, by sending rays (it needs a C compiler), and laid into a small grey picture. Hair counts half, for light comes through it.
Face: the middle of the head's picture at the size the maker shot it, twice what the rest carries, so only what the eye looks at grows heavier.
"""
import ctypes
import io
import json
import pathlib
import struct
import subprocess
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from people import CT, NC, WHO, lids, years
from PIL import Image, ImageFilter

BOX = (0.30, 0.10, 0.70, 0.48)      # the face in the head's picture: left, top, right, bottom. room3d.js holds the same four numbers
HAND = {"w": (0, 0, 0.2, 0.26), "m": (0, 0.81, 0.25, 1)}      # the left hand in the body's picture; the right one is its mirror (eye.js holds the same)
RAYS, REACH = 64, 0.22


def read(path: pathlib.Path) -> list[dict]:
    raw = path.read_bytes()
    n = struct.unpack("<I", raw[12:16])[0]
    g, data = json.loads(raw[20:20 + n]), raw[28 + n:]

    def acc(i):
        a, v = g["accessors"][i], g["bufferViews"][g["accessors"][i]["bufferView"]]
        c, t = NC[a["type"]], CT[a["componentType"]]
        st = v.get("byteStride") or c * np.dtype(t).itemsize
        return np.lib.stride_tricks.as_strided(np.frombuffer(data, t, offset=v.get("byteOffset", 0) + a.get("byteOffset", 0)), (a["count"], c), (st, np.dtype(t).itemsize)).astype(np.float64)
    return [{"kind": g["materials"][p["material"]]["name"], "at": acc(p["attributes"]["POSITION"]), "n": acc(p["attributes"]["NORMAL"])[:, :3], "uv": acc(p["attributes"]["TEXCOORD_0"]),
             "tri": acc(p["indices"])[:, 0].astype(int).reshape(-1, 3)} for p in g["meshes"][0]["primitives"]]


C = """#include <math.h>
void sky(int n, const float *P, const float *N, int m, const float *A, const float *E, const float *F, const unsigned char *thin, int rays, const float *H, float reach, float *out) {
  for (int i = 0; i < n; i++) { const float *z = N + 3 * i; float ux = fabsf(z[1]) < .9f ? 0 : 1, uy = 1 - ux, x[3] = {z[1] * 0 - z[2] * uy, z[2] * ux - z[0] * 0, z[0] * uy - z[1] * ux}, l = sqrtf(x[0] * x[0] + x[1] * x[1] + x[2] * x[2]);
    for (int k = 0; k < 3; k++) x[k] /= l; float y[3] = {z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]}, o[3]; for (int k = 0; k < 3; k++) o[k] = P[3 * i + k] + z[k] * .0012f; float shut = 0;
    for (int r = 0; r < rays; r++) { const float *h = H + 3 * r; float d[3], hard = 0, soft = 0; for (int k = 0; k < 3; k++) d[k] = h[0] * x[k] + h[1] * y[k] + h[2] * z[k];
      for (int t = 0; t < m; t++) { const float *a = A + 3 * t, *e = E + 3 * t, *f = F + 3 * t; float p[3] = {d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]}, det = p[0] * e[0] + p[1] * e[1] + p[2] * e[2]; if (fabsf(det) < 1e-12f) continue; float v = 1 / det, s[3] = {o[0] - a[0], o[1] - a[1], o[2] - a[2]}, u = (p[0] * s[0] + p[1] * s[1] + p[2] * s[2]) * v; if (u < 0 || u > 1) continue;
        float q[3] = {s[1] * e[2] - s[2] * e[1], s[2] * e[0] - s[0] * e[2], s[0] * e[1] - s[1] * e[0]}, w = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) * v; if (w < 0 || u + w > 1) continue; float g = (f[0] * q[0] + f[1] * q[1] + f[2] * q[2]) * v; if (g < 1e-4f || g > reach) continue; g = 1 - g * g / (reach * reach); if (thin[t]) { if (.5f * g > soft) soft = .5f * g; } else if (g > hard) hard = g; }
      shut += hard > soft ? hard : soft; } out[i] = 1 - shut / rays; } }"""


def sky(at, n, a, e, f, thin) -> np.ndarray:
    """The share of open sky over each point, the straight-up part counting most. A small C loop, built on the spot; the triangles far from the head or the hands never matter and are left out by reach."""
    k = np.arange(RAYS) + 0.5
    r, t = np.sqrt(k / RAYS), k * np.pi * (3 - 5 ** 0.5)
    hemi = np.stack([r * np.cos(t), r * np.sin(t), np.sqrt(1 - k / RAYS)], 1).astype("<f4")
    with tempfile.TemporaryDirectory() as d:
        (pathlib.Path(d) / "s.c").write_text(C)
        subprocess.run(["cc", "-O3", "-ffast-math", "-march=native", "-shared", "-fPIC", f"{d}/s.c", "-o", f"{d}/s.so", "-lm"], check=True)
        go, out, mid = ctypes.CDLL(f"{d}/s.so").sky, np.ones(len(at), "<f4"), a + (e + f) / 3
        big = np.sqrt(np.maximum((e ** 2).sum(1), (f ** 2).sum(1)))
        n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        p = lambda x: x.ctypes.data_as(ctypes.c_void_p)  # noqa: E731
        cell = np.floor(at / 0.08).astype(int)
        for c in np.unique(cell, axis=0):                                    # neighbours share the few triangles that can shade them
            mine = np.nonzero((cell == c).all(1))[0]
            lo, hi = at[mine].min(0) - REACH, at[mine].max(0) + REACH
            near = np.nonzero(((mid + big[:, None] > lo) & (mid - big[:, None] < hi)).all(1))[0]
            P, N, A, E, F, T, O = (np.ascontiguousarray(x) for x in (at[mine].astype("<f4"), n[mine].astype("<f4"), a[near].astype("<f4"), e[near].astype("<f4"), f[near].astype("<f4"), thin[near].astype("u1"), np.ones(len(mine), "<f4")))
            go(len(mine), p(P), p(N), len(near), p(A), p(E), p(F), p(T), RAYS, p(hemi), ctypes.c_float(REACH), p(O))
            out[mine] = O
    return out


def lay(uv, tri, val, size) -> Image.Image:
    """The values at the corners, spread over the picture the model wears, and a little past every edge."""
    pic, done = np.ones((size, size)), np.zeros((size, size), bool)
    P = uv * size - 0.5
    for t in tri:
        a, b, c = P[t]
        x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int).clip(0, size - 1)
        x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int).clip(0, size - 1)
        det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(det) < 1e-9 or x1 - x0 > size / 2:
            continue
        y, x = np.mgrid[y0:y1 + 1, x0:x1 + 1]
        u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / det
        v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / det
        m = (u >= -.02) & (v >= -.02) & (u + v <= 1.02)
        w = val[t[0]] * (1 - u - v) + val[t[1]] * u + val[t[2]] * v
        pic[y0:y1 + 1, x0:x1 + 1][m] = w[m]
        done[y0:y1 + 1, x0:x1 + 1] |= m
    for _ in range(6):
        grow = np.zeros_like(pic)
        cnt = np.zeros_like(pic)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            r = np.roll(done, (dy, dx), (0, 1))
            grow += np.where(r, np.roll(pic, (dy, dx), (0, 1)), 0)
            cnt += r
        new = ~done & (cnt > 0)
        pic[new] = grow[new] / cnt[new]
        done |= new
    return Image.fromarray((pic.clip(0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(size / 700))


def hand(name: str, src: pathlib.Path, out: pathlib.Path) -> str:
    return face(name, src, out, "hand")


def shade(name: str, out: pathlib.Path) -> str:
    parts = read(out / f"{name}.glb")
    A = np.concatenate([p["at"][p["tri"]] for p in parts])
    thin = np.concatenate([np.full(len(p["tri"]), p["kind"].startswith("hair")) for p in parts])
    said = []
    for p in parts:
        if p["kind"] not in ("head", "body"):
            continue
        at, n, uv, tri = p["at"], p["n"], p["uv"], p["tri"]
        for _ in range(1 if p["kind"] == "head" else 0):            # once finer, so the shade beside a nostril is not as wide as a cheek
            edge = np.sort(np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]]), 1)
            pair, back = np.unique(edge, axis=0, return_inverse=True)
            m = back.reshape(3, -1).T + len(at)
            at, n, uv = (np.concatenate([q, q[pair].mean(1)]) for q in (at, n, uv))
            tri = np.concatenate([np.stack([tri[:, 0], m[:, 0], m[:, 2]], 1), np.stack([m[:, 0], tri[:, 1], m[:, 1]], 1), np.stack([m[:, 2], m[:, 1], tri[:, 2]], 1), m])
        val = sky(at, n, A[:, 0], A[:, 1] - A[:, 0], A[:, 2] - A[:, 0], thin)
        f = out / f"{name}-{p['kind']}-ao.webp"
        lay(uv, tri, val, 512).save(f, quality=74, method=6)
        said.append(f"{p['kind']} {len(at)} points, {val.min():.2f} to {val.max():.2f}, {f.stat().st_size // 1024} KB")
    return f"{name}: " + "; ".join(said)


def face(name: str, src: pathlib.Path, out: pathlib.Path, part: str = "face") -> str:
    raw = next(src.rglob(f"{WHO[name]}.glb")).read_bytes()
    n = struct.unpack("<I", raw[12:16])[0]
    g, data = json.loads(raw[20:20 + n]), raw[28 + n:]
    mat, said = next(m for m in g["materials"] if ("head" if part == "face" else "body") in m["name"]), []
    box = BOX if part == "face" else HAND[name[0]]
    for slot, tex, q in (("", mat["pbrMetallicRoughness"]["baseColorTexture"], 78), ("-n", mat["normalTexture"], 74)):
        v = g["bufferViews"][g["images"][g["textures"][tex["index"]]["source"]]["bufferView"]]
        im = Image.open(io.BytesIO(data[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]])).convert("RGB")
        if not slot and part == "face":
            im = lids(im)
            if name in ("w10", "m13"):
                im = years(im, False)
            if name == "w10":       # a fair skin shows every line twice at this size: the same colours, half the grain
                im = Image.blend(im.filter(ImageFilter.GaussianBlur(im.width / 160)), im, 0.5)
        f = out / f"{name}-{part}{slot}.webp"
        while True:
            im.crop(tuple(round(b * im.width) for b in box)).save(f, quality=q, method=6)
            if f.stat().st_size < 90_000 or q < 45:       # a face full of lines costs more: keep it light
                break
            q -= 6
        said.append(f"{im.width} {f.stat().st_size // 1024} KB")
    return f"{name}: " + ", ".join(said)


if __name__ == "__main__":
    what, rest = sys.argv[1], [pathlib.Path(x) for x in sys.argv[2:3 + (sys.argv[1] != "shade")]]
    who = sys.argv[3 + (what != "shade"):] or list(WHO)
    with ProcessPoolExecutor(4) as run:
        for j in [run.submit(shade, w, *rest) if what == "shade" else run.submit({"face": face, "hand": hand}[what], w, *rest) for w in who]:
            print(j.result(), flush=True)
