import sys

sys.path.insert(0, ".")
import bpy
from pose import CAM, Rig, bandage, lights, paint, pose, skin, use
from scene import boot, camera, floor, mat, prepare, studio

ex = sys.argv[1]
ts = (
    [float(x) for x in sys.argv[2].split(",")]
    if "," in sys.argv[2] or "." in sys.argv[2]
    else [i / (int(sys.argv[2]) - 1) for i in range(int(sys.argv[2]))]
)
out = sys.argv[3]
sc_ = float(sys.argv[4])
spp = int(sys.argv[5])
boot("body0.blend")
o, rig = prepare()
M, co, A = paint(o)
use(o, M[ex], co, A["arm"])
m = skin(o)
R = Rig(rig)
c, l, ln, (w, h) = CAM[ex]
studio(int(w * sc_), int(h * sc_), spp)
floor()
camera(c, l, ln)
lights()
bm, _ = mat("band", (0.80, 0.16, 0.05), 0.45, 0, 0.3)
import os

for t in ts:
    if os.path.exists(f"{out}_{int(round(t * 1000)):04d}.png"):
        continue
    pose(R, ex, t)
    bandage(R, ex, bm)
    m.node_tree.nodes["GLOW"].outputs[0].default_value = 0.35 + 1.15 * (
        t if ex in ("row",) else (1 - abs(2 * t - 1) * 0.35 if ex == "plank" else 0.35 + 0.65 * t)
    )
    bpy.context.scene.render.filepath = f"{out}_{int(round(t * 1000)):04d}.png"
    bpy.ops.render.render(write_still=True)
