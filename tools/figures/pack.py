"""Frames to one picture per move and view, in two sizes: a soft edge so the floor's shadow fades out, four frames a row, WebP with
transparency. OUT/MOVE.webp, MOVE-b.webp, MOVE-turn.webp are the ordinary size; OUT/hi/ holds the sharper ones for strong devices.

python pack.py FRAMES OUT"""
import pathlib
import sys

import numpy as np
from PIL import Image

src, out = map(pathlib.Path, sys.argv[1:3])
(out / "hi").mkdir(parents=True, exist_ok=True)
SIZE = {"pushup": (640, 400), "row": (640, 560), "squat": (520, 720), "press": (520, 720), "plank": (640, 400)}


def soft(f):
    a = np.asarray(Image.open(f).convert("RGBA")).astype(float)
    h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w]
    edge = np.minimum.reduce([x / (w * 0.12), (w - 1 - x) / (w * 0.12), (h - 1 - y) / (h * 0.10), np.full((h, w), 1.0)])
    a[..., 3] *= np.where(a[..., :3].max(-1) < 8, np.clip(edge, 0, 1) ** 1.3, 1)  # only the shadow fades; the body stays whole
    return Image.fromarray(a.astype("uint8"))


def sheet(frames, size, to, quality, alpha=80):
    w, h = size
    s = Image.new("RGBA", (w * 4, h * ((len(frames) + 3) // 4)))
    for i, f in enumerate(frames):
        # shrink with the colour weighed by its transparency, so no dark rim appears
        s.paste(f if f.size == size else f.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA"), ((i % 4) * w, (i // 4) * h))
    s.save(to, quality=quality, method=6, alpha_quality=alpha)
    print(to.name, len(frames), s.size, to.stat().st_size // 1024, "KB")


for ex, size in SIZE.items():
    for view in ("a", "b", "turn"):
        fs = [soft(f) for f in sorted(src.glob(f"{ex}-{view}_*.png"))]
        if fs:
            name = ex + ("" if view == "a" else "-" + view) + ".webp"
            sheet(fs, size, out / name, 50, 60)
            sheet(fs, fs[0].size, out / "hi" / name, 74)
