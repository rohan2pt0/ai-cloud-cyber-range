"""One move from either camera, or the camera walking from the first to the second while the start pose holds.

python shot.py EXERCISE a|b|turn FRAMES OUT SCALE SAMPLES     (a frame that exists is kept, so a stopped run carries on)
"""
import math
import os
import sys

sys.path.insert(0, ".")
import bpy
from pose import CAM, Rig, V, bandage, lights, paint, pose, skin, use
from scene import area, boot, camera, floor, mat, prepare, studio

# The second camera of each move: the one that shows what the first cannot (the line of the back, the elbows, the knees).
SECOND = {
    "pushup": ((3.55, -0.55, 0.62), (0, -0.24, 0.30), 60),
    "plank": ((3.55, -0.60, 0.55), (0, -0.30, 0.24), 60),
    "row": ((2.35, 2.15, 1.25), (0, -0.02, 0.46), 66),
    "squat": ((0.45, -3.75, 1.25), (0, -0.05, 0.86), 64),
    "press": ((3.75, -0.95, 1.30), (0, -0.12, 0.90), 62),
}
ex, view, n, out, scale, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], float(sys.argv[5]), int(sys.argv[6])
boot("body0.blend")
o, rig = prepare()
M, co, A = paint(o)
use(o, M[ex], co, A["arm"])
m = skin(o)
R = Rig(rig)
c, look0, lens0, (w, h) = CAM[ex]
studio(round(w * scale / 4) * 4, round(h * scale / 4) * 4, spp)
floor()
lights()
bm, _ = mat("band", (0.80, 0.16, 0.05), 0.45, 0, 0.3)
if view != "a" and ex == "row":
    area((2.2, 2.6, 2.4), (0, 0, 0.6), 1.4, 38, (1, 0.93, 0.84))  # the back needs its own light
bpy.context.scene.render.use_persistent_data = True
c1, look1, lens1 = SECOND[ex]
cam = camera(c, look0, lens0)


def put(k):
    """The camera k of the way round: distance, angle, height, aim and lens all move together, easing at both ends."""
    a, b = V(c) - V(look0), V(c1) - V(look1)
    k = k * k * (3 - 2 * k)
    r = math.hypot(a.x, a.y) * (1 - k) + math.hypot(b.x, b.y) * k
    t = math.atan2(a.y, a.x) * (1 - k) + math.atan2(b.y, b.x) * k
    look = V(look0).lerp(V(look1), k)
    p = look + V((r * math.cos(t), r * math.sin(t), a.z * (1 - k) + b.z * k))
    cam.location = p
    cam.rotation_euler = (look - p).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lens0 * (1 - k) + lens1 * k


for i in range(n):
    f, x = f"{out}_{i:02d}.png", i / max(1, n - 1)
    if os.path.exists(f):
        continue
    t = 0 if view == "turn" else x
    put(x if view == "turn" else (0 if view == "a" else 1))
    pose(R, ex, t)
    bandage(R, ex, bm)
    m.node_tree.nodes["GLOW"].outputs[0].default_value = 0.35 + 1.15 * (
        t if ex == "row" else (1 - abs(2 * t - 1) * 0.35 if ex == "plank" else 0.35 + 0.65 * t)
    )
    bpy.context.scene.render.filepath = f
    bpy.ops.render.render(write_still=True)
