"""The closing card: the North Star Shield comes out of the dark, one sweep of light crosses it, and it rests over the name.
   python3 card.py EMBLEM.png FONT.ttf OUT.mkv WIDTH HEIGHT   (132 frames: 5.5 s at 24 a second)"""
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

src, font, out, W, H = *sys.argv[1:4], int(sys.argv[4]), int(sys.argv[5])
N, u = 132, min(W * .62, H) / 1000
tall = H > W
E = Image.open(src).convert("RGBA")
size = int(u * (760 if tall else 640))
cy = int(H * (.43 if tall else .40))
ease = lambda x: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, x)))


def words(text, px, track, colour):
    f = ImageFont.truetype(font, int(px))
    w = [f.getlength(c) + px * track for c in text]
    im = Image.new("RGBA", (int(sum(w) - px * track) + 4, int(px * 1.4)))
    x = 0
    for c, a in zip(text, w):
        ImageDraw.Draw(im).text((x, 0), c, font=f, fill=colour)
        x += a
    return im


name, line = words("SECURAX", 92 * u, .42, (244, 246, 250, 255)), words("ARTIFICIAL INTELLIGENCE ESTATE", 24 * u, .38, (214, 186, 138, 255))
yy, xx = np.mgrid[0:H, 0:W].astype("float32")
glow = np.exp(-(((xx - W / 2) / (560 * u)) ** 2 + ((yy - cy) / (470 * u)) ** 2))[..., None] * np.array([17, 24, 44], "float32")
grain = np.random.default_rng(7)
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "24", "-i", "-", *sys.argv[6:], out], stdin=subprocess.PIPE)


def put(base, im, x, y, k):
    a = np.asarray(im).astype("float32")
    h, w = a.shape[:2]
    m = a[..., 3:] / 255 * k
    base[y:y + h, x:x + w] = base[y:y + h, x:x + w] * (1 - m) + a[..., :3] * m


for n in range(N):
    t, end = n / 24, 1 - ease((n / 24 - 4.75) / .7)
    z = int(size * (1.035 - .035 * ease(t / 3)))
    e = np.asarray(E.resize((z, z), Image.LANCZOS)).astype("float32").copy()
    gy, gx = np.mgrid[0:z, 0:z] / z
    s = -.35 + 1.7 * ease((t - .55) / 1.9)                     # the light, on its way across
    e[..., :3] += (np.exp(-((gx * .82 + gy * .30 - s) / .075) ** 2) * 105)[..., None]
    e = Image.fromarray(np.clip(e, 0, 255).astype("uint8"), "RGBA")
    f = glow * ease(t / 1.4)
    put(f, e, (W - z) // 2, cy - z // 2, ease((t - .1) / 1.2))
    top = cy + size // 2 + int(26 * u)
    put(f, name, (W - name.width) // 2, top, ease((t - 1.3) / .9))
    put(f, line, (W - line.width) // 2, top + int(150 * u), ease((t - 1.9) / .9))
    f = f * end + grain.normal(0, .9, (H, W, 1)).astype("float32") * end      # a trace of grain, so the dark never bands
    p.stdin.write(np.clip(f + .5, 0, 255).astype("uint8").tobytes())
p.stdin.close()
sys.exit(p.wait())
