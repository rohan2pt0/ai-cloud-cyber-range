#!/usr/bin/env python3
"""The film's last shot: the sun comes up over the real earth, drawn by the same physics as the app's opening (tools/first_light_film.py), slower and wider.

    python3 tools/film/plate.py MAPS OUT wide|tall|pad A B     frames A to B (of FRAMES, 24 a second); the sun breaks at frame SUN
MAPS is the folder made by `tools/first_light.py fetch`."""
import os
import pathlib
import sys
from multiprocessing import Pool

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import first_light as F  # noqa: E402
import first_light_film as L  # noqa: E402
import numpy as np  # noqa: E402

FRAMES, SUN, END, START = 250, 90, 2.7, -5.2
SHAPE = {"wide": (1920, 804, 58, .60), "tall": (1080, 1920, 34, .56), "pad": (1700, 1116, 52, .58)}


def camera(w, h, i):
    _, _, fov, limb = SHAPE[KIND]
    C = F.cam(w, h, 17.5, 64.5, 1150, 84, fov, limb, sun_up=END)
    s = i / (FRAMES - 1)
    k = np.log((END - .02) / (END - START)) / np.log(1 - SUN / (FRAMES - 1))      # so that the first bead of sun falls on SUN
    back = (END - START) * (1 - s) ** k
    up = F.unit(C.o)
    axis = F.unit(np.cross(C.d, up))
    if L.turn(up, axis, 1) @ C.s > up @ C.s:
        axis = -axis
    for n in ("o", "d", "r", "u"):
        setattr(C, n, L.turn(getattr(C, n), axis, back))
    C.back, C.moon, C.city, C.air = back, .010, 1.15, 1.
    return C


def one(i):
    out = OUT / f"{i:03d}.png"
    if not out.exists():
        w, h = SHAPE[KIND][:2]
        F.save(L.frame(i, w, h, 1), str(out))
    print(i, flush=True)


if __name__ == "__main__":
    KIND, OUT = sys.argv[3], pathlib.Path(sys.argv[2]).resolve() / sys.argv[3]
    OUT.mkdir(parents=True, exist_ok=True)
    os.chdir(sys.argv[1])
    L.camera, L.END, L.FRAMES, L.GLOW = camera, END, FRAMES, .8
    F.G = F.load()
    step = int(sys.argv[6]) if len(sys.argv) > 6 else 1
    with Pool(int(os.environ.get("JOBS", "4"))) as P:
        list(P.imap(one, range(int(sys.argv[4]), int(sys.argv[5]) + 1, step)))
