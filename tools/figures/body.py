import sys

import bpy

sys.path.insert(0, ".")
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils

addon_utils.enable("bl_ext.user_default.mpfb", default_set=True)
addon_utils.enable("cycles", default_set=True)
from bl_ext.user_default.mpfb.services.humanservice import HumanService

d = {
    "gender": 0.95,
    "age": 0.5,
    "muscle": 1.0,
    "weight": 0.40,
    "proportions": 1.0,
    "height": 0.56,
    "cupsize": 0.4,
    "firmness": 0.5,
    "race": {"asian": 0.34, "caucasian": 0.33, "african": 0.33},
}
o = HumanService.create_human(
    mask_helpers=False, detailed_helpers=True, extra_vertex_groups=True, feet_on_ground=True, scale=0.1, macro_detail_dict=d
)
print(o.name, len(o.data.vertices), [g.name for g in o.vertex_groups][:70])
print([m.type for m in o.modifiers], len(o.data.shape_keys.key_blocks) if o.data.shape_keys else 0)
import os

from bl_ext.user_default.mpfb.services.locationservice import LocationService
from bl_ext.user_default.mpfb.services.targetservice import TargetService

r = LocationService.get_mpfb_data("targets")
for n in ("eye-left-closure", "eye-right-closure"):
    TargetService.load_target(o, os.path.join(r, "expression", "units", "caucasian", n + ".target.gz"), weight=1.0, name=n)
for n, wt in (
    ("stomach/stomach-tone-incr", 1.0),
    ("torso/torso-muscle-pectoral-incr", 0.75),
    ("torso/torso-muscle-dorsi-incr", 0.8),
    ("arms/l-upperarm-muscle-incr", 0.6),
    ("arms/r-upperarm-muscle-incr", 0.6),
    ("arms/l-upperarm-shoulder-muscle-incr", 0.8),
    ("arms/r-upperarm-shoulder-muscle-incr", 0.8),
    ("arms/l-lowerarm-muscle-incr", 0.5),
    ("arms/r-lowerarm-muscle-incr", 0.5),
    ("legs/l-upperleg-muscle-incr", 0.6),
    ("legs/r-upperleg-muscle-incr", 0.6),
    ("legs/l-lowerleg-muscle-incr", 0.6),
    ("legs/r-lowerleg-muscle-incr", 0.6),
):
    TargetService.load_target(o, os.path.join(r, n + ".target.gz"), weight=wt, name=n.split("/")[1])
rig = HumanService.add_builtin_rig(o, "game_engine")
print(
    rig.name,
    [
        (b.name, tuple(round(x, 2) for x in b.head_local), tuple(round(x, 2) for x in b.tail_local))
        for b in rig.data.bones
        if not any(k in b.name for k in ("thumb", "index", "middle", "ring", "pinky"))
    ],
)
print("dims", o.dimensions[:])
bpy.ops.wm.save_as_mainfile(filepath="body0.blend")
