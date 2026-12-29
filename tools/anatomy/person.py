"""The natural person: a MakeHuman body with open eyes, hair and trainers, all CC0, written out piece by piece with his bones.

    python person.py ASSETS_DIR OUT.npz      needs bpy with the MPFB add-on, and MakeHuman's CC0 system assets unpacked in ASSETS_DIR

Only the made shape and pictures go into the app; MPFB (GPL) stays here in the workshop."""
import sys

import bpy
import numpy as np

A, OUT = sys.argv[1:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils

addon_utils.enable("bl_ext.user_default.mpfb", default_set=True)
from bl_ext.user_default.mpfb.services.humanservice import HumanService as H
from bl_ext.user_default.mpfb.services.locationservice import LocationService
from bl_ext.user_default.mpfb.services.targetservice import TargetService

macro = {"gender": 0.93, "age": 0.52, "muscle": 0.78, "weight": 0.47, "proportions": 0.95, "height": 0.58, "cupsize": 0.4, "firmness": 0.5, "race": {"asian": 0.40, "caucasian": 0.40, "african": 0.20}}
body = H.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True, feet_on_ground=True, scale=0.1, macro_detail_dict=macro)
r = LocationService.get_mpfb_data("targets")
for n, w in (("torso/torso-muscle-pectoral-incr", 0.35), ("arms/l-upperarm-shoulder-muscle-incr", 0.35), ("arms/r-upperarm-shoulder-muscle-incr", 0.35), ("stomach/stomach-tone-incr", 0.6), ("torso/measure-shoulder-dist-incr", 0.30), ("torso/torso-vshape-incr", 0.25), ("neck/neck-scale-horiz-incr", 0.25), ("chin/chin-width-incr", 0.15), ("head/head-oval", 0.25)):   # broader shoulders, a sturdier neck
    TargetService.load_target(body, f"{r}/{n}.target.gz", weight=w, name=n.split("/")[1])
for n, w in (("mouth-corner-puller", 0.60), ("eyebrows-left-inner-up", 0.42), ("eyebrows-right-inner-up", 0.42), ("eyebrows-left-extern-up", 0.35), ("eyebrows-right-extern-up", 0.35), ("eye-left-opened-up", 0.25), ("eye-right-opened-up", 0.25)):   # at ease: a hint of a smile, eyes open, brows level
    TargetService.load_target(body, f"{r}/expression/units/caucasian/{n}.target.gz", weight=w, name=n)
rig = H.add_builtin_rig(body, "game_engine")
got = {"body": body}
for name, kind, f in (("eyes", "Eyes", "eyes/low-poly/low-poly"), ("brows", "Eyebrows", "eyebrows/eyebrow001/eyebrow001"), ("lashes", "Eyelashes", "eyelashes/eyelashes01/eyelashes01"), ("hair", "Hair", "hair/short01/short01"), ("shoes", "Clothes", "clothes/shoes06/shoes06"), ("suit", "Clothes", "clothes/male_casualsuit06/male_casualsuit06")):
    before = {m.name for m in body.modifiers}
    got[name] = H.add_mhclo_asset(f"{A}/{f}.mhclo", body, asset_type=kind, subdiv_levels=0)
    if name == "suit":                                                       # what the clothes hide is decided later: under the drawn suit he must be whole
        for m in [m for m in body.modifiers if m.name not in before]:
            body.modifiers.remove(m)
bpy.context.view_layer.update()
out = {}
for b in rig.data.bones:
    out["B/" + b.name] = np.array([(rig.matrix_world @ b.head_local)[:], (rig.matrix_world @ b.tail_local)[:]])
for name, o in got.items():
    for m in list(o.modifiers):
        if m.type in ("ARMATURE", "SUBSURF"):
            o.modifiers.remove(m)
    # the shape as it stands (targets, masks) with its corners' own places on the picture
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=True, depsgraph=bpy.context.evaluated_depsgraph_get())
    me.calc_loop_triangles()
    v = np.array([(o.matrix_world @ x.co)[:] for x in me.vertices])
    uv = np.array([x.uv[:] for x in me.uv_layers[0].data])
    f = np.array([t.vertices[:] for t in me.loop_triangles])
    l = np.array([t.loops[:] for t in me.loop_triangles])
    g = [x.name for x in o.vertex_groups]
    bones = [b.name for b in rig.data.bones]
    W = np.zeros((len(v), len(bones)), "f4")
    at = {n: i for i, n in enumerate(bones)}
    for x in me.vertices:
        for q in x.groups:
            if q.group < len(g) and g[q.group] in at:
                W[x.index, at[g[q.group]]] = q.weight
    keep = np.ones(len(f), bool)
    if name == "body":                                                       # the body itself, none of the helper shapes round it
        bi = o.vertex_groups["body"].index
        isb = np.array([any(q.group == bi for q in x.groups) for x in me.vertices])
        keep = isb[f].all(1)
    # one vertex for every corner that has its own place on the picture
    f, l = f[keep], l[keep]
    key = np.c_[f.reshape(-1), np.round(uv[l.reshape(-1)] * 8192).astype(int)]
    u, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    out |= {name + "/v": v[u[:, 0]], name + "/uv": uv[l.reshape(-1)[first]], name + "/f": inv.reshape(-1, 3), name + "/w": W[u[:, 0]], name + "/src": u[:, 0]}
    print("P", name, len(u), len(f), v.min(0).round(2), v.max(0).round(2))
# the blink: how far each point of the lids travels when he shuts his eyes; the lashes go with the skin they stand on
def skin():
    bpy.context.view_layer.update()
    e = body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    return np.array([(body.matrix_world @ x.co)[:] for x in e.data.vertices])


was = skin()
for sd in ("left", "right"):
    TargetService.load_target(body, f"{r}/expression/units/caucasian/eye-{sd}-closure.target.gz", weight=1.0, name="shut-" + sd)
shut = skin() - was
out["body/lid"] = shut[out["body/src"]]
v = out["lashes/v"]
out["lashes/lid"] = shut[((v[:, None] - was[None, :]) ** 2).sum(2).argmin(1)] if len(v) * len(was) < 2e7 else 0
print("P lids mm", np.abs(shut).max() * 1000)
out["bones"] = np.array([b.name for b in rig.data.bones])
np.savez_compressed(OUT, **out)
