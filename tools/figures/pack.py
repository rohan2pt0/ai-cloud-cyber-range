"""Frames to one picture per move: a soft edge so the floor's shadow fades out, four frames a row, WebP with transparency."""

import pathlib
import sys

import numpy as np
from PIL import Image

src, out = map(pathlib.Path, sys.argv[1:3])
out.mkdir(parents=True, exist_ok=True)
for ex in ("pushup", "row", "squat", "press", "plank"):
    fs = sorted(src.glob(ex + "_*.png"))
    if not fs:
        continue
    w, h = Image.open(fs[0]).size
    y, x = np.mgrid[0:h, 0:w]
    edge = np.minimum.reduce([x / (w * 0.12), (w - 1 - x) / (w * 0.12), (h - 1 - y) / (h * 0.10), np.full((h, w), 1.0)])
    fade = np.clip(edge, 0, 1) ** 1.3
    sheet = Image.new("RGBA", (w * 4, h * ((len(fs) + 3) // 4)))
    for i, f in enumerate(fs):
        a = np.asarray(Image.open(f).convert("RGBA")).astype(float)
        lum = a[..., :3].max(-1)
        shadow = np.where(lum < 8, fade, 1)  # only the shadow fades; the body and the band stay whole
        a[..., 3] *= shadow
        sheet.paste(Image.fromarray(a.astype("uint8")), ((i % 4) * w, (i // 4) * h))
    sheet.save(out / (ex + ".webp"), quality=76, method=6, alpha_quality=75)
    print(ex, len(fs), sheet.size, (out / (ex + ".webp")).stat().st_size // 1024, "KB")
