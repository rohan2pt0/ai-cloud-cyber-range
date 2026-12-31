"""Any picture of the anatomical figure, for any project.

    python still.py OUT.png squat 3.2 --yaw 40 --size 1600x2000 [--only lat,trap_mid] [--layer deep|bone] [--person] [--distance 4.2] [--height 0.9]
    python still.py --sheets OUT_DIR        the app's picture sheets of the person, all moves, both cameras and the walk between them, in two sizes

First time: `npm i three@0.188.0 esbuild` here, and a Playwright with Chromium."""
import argparse
import base64
import functools
import hashlib
import http.server
import io
import json
import math
import pathlib
import shutil
import subprocess
import tempfile
import threading

HERE = pathlib.Path(__file__).resolve().parent
GLB = HERE.parents[1] / "guiding-map/moves/3d/figure.glb"
EXE = pathlib.Path("/opt/pw-browsers/chromium")
PACE = {"pushup": 3, "squat": 3, "plank": 4, "row": 2, "press": 2}
# camera, what it looks at (atlas axes: x to his left, y to his back, z up), lens in mm on a 36 mm frame, picture size
A = {"pushup": ((2.75, -2.89, 1.0), (0, -0.86, 0.27), 58, (640, 400)), "plank": ((2.75, -2.89, 0.9), (0, -0.86, 0.24), 58, (640, 400)), "row": ((2.7, -1.5, 1.1), (0, -0.34, 0.44), 60, (640, 560)),
     "squat": ((2.6, -2.5, 1.2), (0, -0.12, 0.84), 58, (520, 720)), "press": ((2.75, -2.3, 1.4), (0, -0.12, 0.86), 58, (520, 720))}  # fmt: skip
B = {"pushup": ((3.55, -1.39, 0.62), (0, -0.86, 0.27), 57), "plank": ((3.55, -1.44, 0.55), (0, -0.86, 0.24), 57), "row": ((2.35, 2.15, 1.25), (0, -0.30, 0.44), 62), "squat": ((0.45, -3.75, 1.25), (0, -0.05, 0.84), 60), "press": ((3.75, -0.95, 1.30), (0, -0.12, 0.87), 58)}  # fmt: skip
gl = lambda p: [p[0], p[2], -p[1]]


class Bench:
    def __enter__(s):
        from playwright.sync_api import sync_playwright
        s.dir = pathlib.Path(tempfile.mkdtemp())
        subprocess.run([str(HERE / "node_modules/.bin/esbuild"), str(HERE / "studio.js"), "--bundle", "--minify", "--format=iife", f"--outfile={s.dir}/studio.js", "--log-level=error"], check=True)
        shutil.copy(GLB, s.dir / "figure.glb")
        shutil.copy(GLB.with_name("person.glb"), s.dir / "person.glb")
        (s.dir / "index.html").write_text('<canvas></canvas><script src="studio.js"></script>')

        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *_a):
                pass
        s.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(s.dir)))
        threading.Thread(target=s.srv.serve_forever, daemon=True).start()
        s.pw = sync_playwright().start()
        s.br = s.pw.chromium.launch(executable_path=str(EXE) if EXE.exists() else None, args=["--no-proxy-server", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        s.page = s.br.new_page()
        s.page.goto(f"http://127.0.0.1:{s.srv.server_port}/")
        return s

    def __exit__(s, *_a):
        s.br.close(), s.pw.stop(), s.srv.shutdown(), shutil.rmtree(s.dir)

    def shot(s, **o):
        from PIL import Image
        s.page.evaluate("o => SXBench.shot(o)", o)
        return Image.open(io.BytesIO(base64.b64decode(s.page.evaluate("() => document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))).convert("RGBA")


def sheets(out, only=None):
    import numpy as np
    from PIL import Image

    def soft(im):
        a = np.asarray(im).astype(float)
        h, w = a.shape[:2]
        y, x = np.mgrid[0:h, 0:w]
        e = np.minimum.reduce([x / (w * 0.12), (w - 1 - x) / (w * 0.12), (h - 1 - y) / (h * 0.10), np.full((h, w), 1.0)])
        a[..., 3] *= np.where(a[..., :3].max(-1) < 8, np.clip(e, 0, 1) ** 1.3, 1)     # only the shadow fades; the body stays whole
        return Image.fromarray(a.astype("uint8"))

    def save(fs, size, to, q, alpha=80):
        w, h = size
        im = Image.new("RGBA", (w * 4, h * ((len(fs) + 3) // 4)))
        for i, f in enumerate(fs):
            im.paste(f if f.size == size else f.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA"), ((i % 4) * w, (i // 4) * h))
        im.save(to, quality=q, method=6, alpha_quality=alpha)
        print(to.name, len(fs), im.size, to.stat().st_size // 1024, "KB")
    out = pathlib.Path(out)
    (out / "hi").mkdir(parents=True, exist_ok=True)
    with Bench() as b:
        for ex, (c, look, lens, (w, h)) in A.items():
            if only and ex != only:
                continue
            c1, look1, lens1 = B[ex]
            W, H = round(w * 1.4 / 4) * 4, round(h * 1.4 / 4) * 4
            for view, n in (("", 6 if ex == "plank" else 22), ("-b", 6 if ex == "plank" else 22), ("-turn", 10)):
                fs = []
                for i in range(n):
                    x = i / (n - 1)
                    u, k = (0, x) if view == "-turn" else (x, 0 if view == "" else 1)
                    k = k * k * (3 - 2 * k)
                    a, d = [p - q for p, q in zip(c, look, strict=True)], [p - q for p, q in zip(c1, look1, strict=True)]
                    r = math.hypot(a[0], a[1]) * (1 - k) + math.hypot(d[0], d[1]) * k
                    t = math.atan2(a[1], a[0]) * (1 - k) + math.atan2(d[1], d[0]) * k
                    at = [p * (1 - k) + q * k for p, q in zip(look, look1, strict=True)]
                    pos = [at[0] + r * math.cos(t), at[1] + r * math.sin(t), at[2] + a[2] * (1 - k) + d[2] * k]
                    z = lens * (1 - k) + lens1 * k
                    lo, hi = 0.0, 1.0                                               # the clip eases in and out: when is he this far?
                    for _ in range(24):
                        m = (lo + hi) / 2
                        lo, hi = (m, hi) if m * m * (3 - 2 * m) < u else (lo, m)
                    fov = 2 * math.degrees(math.atan(18 / z * (min(1, H / W))))
                    fs.append(soft(b.shot(url="person.glb", w=W, h=H, move=ex, t=lo * PACE[ex], swell=0.35 + 0.65 * u if ex != "plank" else 0.9, fov=fov, **{"from": gl(pos), "to": gl(at)})))
                save(fs, (w, h), out / f"{ex}{view}.webp", 50, 60)
                save(fs, (W, H), out / "hi" / f"{ex}{view}.webp", 74)
            note = HERE / "drawn.json"                                              # which figure the pictures in the app show (test_plain_trainer.py)
            was = json.loads(note.read_text("utf-8")) if note.exists() else {}
            was[ex] = hashlib.sha256(GLB.with_name("person.glb").read_bytes()).hexdigest()[:16]
            note.write_text(json.dumps(was, indent=1, sort_keys=True) + "\n", "utf-8")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("out"), p.add_argument("move", nargs="?"), p.add_argument("t", nargs="?", type=float, default=0)
    p.add_argument("--yaw", type=float, default=35), p.add_argument("--size", default="1200x1500"), p.add_argument("--only"), p.add_argument("--layer", default="all")
    p.add_argument("--distance", type=float, default=4.4), p.add_argument("--height", type=float, default=0.88), p.add_argument("--sheets", action="store_true"), p.add_argument("--swell", type=float, default=1), p.add_argument("--person", action="store_true")
    a = p.parse_args()
    if a.sheets:
        sheets(a.out, a.move)
    else:
        w, h = map(int, a.size.split("x"))
        y = math.radians(a.yaw)
        with Bench() as b:
            b.shot(url="person.glb" if a.person else "figure.glb", w=w, h=h, move=a.move or "squat", t=a.t, layer=a.layer, swell=a.swell, only=a.only.split(",") if a.only else None,
                   **{"from": [a.distance * math.sin(y), a.height + 0.35, a.distance * math.cos(y)], "to": [0, a.height, 0]}).save(a.out)
