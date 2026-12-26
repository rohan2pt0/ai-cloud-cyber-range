"""The athlete as a real 3D file, for a phone's own AR viewer now and any headset or game engine later.

    python export3d.py EXERCISE OUT       writes OUT/athlete-EXERCISE.glb (Android, WebXR, every engine) and .usdz (iPhone, iPad, Vision Pro)

Open standards only: glTF 2.0 and USD, metres, Y up in the file, life size. The bones carry the VRM 1.0 humanoid names, so another avatar can do the
same motion and this body can do another's. The band is its own part, shaped at nine moments of the pull and blended between them (glTF morph targets);
Apple's viewer does not take that from this exporter, so the two band moves have no .usdz.
"""
import json
import os
import struct
import sys

sys.path.insert(0, ".")
import bpy
from pose import Rig, bandage, paint, pose, skin, use
from scene import boot, prepare
from scene import mat as stuff

VRM = {"pelvis": "hips", "spine_01": "spine", "spine_02": "chest", "spine_03": "upperChest", "neck_01": "neck", "head": "head"}
for c, side in (("l", "left"), ("r", "right")):
    VRM |= {
        "clavicle_" + c: side + "Shoulder", "upperarm_" + c: side + "UpperArm", "lowerarm_" + c: side + "LowerArm", "hand_" + c: side + "Hand",
        "thigh_" + c: side + "UpperLeg", "calf_" + c: side + "LowerLeg", "foot_" + c: side + "Foot", "ball_" + c: side + "Toes",
    }  # fmt: skip
    for f, to in (("index", "Index"), ("middle", "Middle"), ("ring", "Ring"), ("pinky", "Little")):
        VRM |= {f"{f}_0{i}_{c}": side + to + n for i, n in ((1, "Proximal"), (2, "Intermediate"), (3, "Distal"))}
    VRM |= {f"thumb_0{i}_{c}": side + "Thumb" + n for i, n in ((1, "Metacarpal"), (2, "Proximal"), (3, "Distal"))}


def one_clip(path):
    """His body and the band come out as two clips, and a phone's viewer plays only the first: make them one."""
    b = open(path, "rb").read()
    n = struct.unpack("<I", b[12:16])[0]
    doc, rest = json.loads(b[20 : 20 + n]), b[20 + n :]
    first, *more = doc["animations"]
    for a in more:
        base = len(first["samplers"])
        first["samplers"] += a["samplers"]
        first["channels"] += [c | {"sampler": c["sampler"] + base} for c in a["channels"]]
    doc["animations"] = [first]
    j = json.dumps(doc, separators=(",", ":")).encode()
    j += b" " * (-len(j) % 4)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sIIII", b"glTF", 2, 20 + len(j) + len(rest), len(j), 0x4E4F534A) + j + rest)


# seconds down, held, up, held: the coach's own slow count
PACE = {"pushup": (3, 0.5, 2, 0.5), "squat": (3, 0.5, 2, 0.5), "plank": (4, 0, 4, 0), "row": (2, 0.5, 3, 0.5), "press": (2, 0.5, 3, 0.5)}
FPS, STEP, TEX = 24, 4, 1024
ex, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
boot("body0.blend")
o, rig = prepare()
M, co, A = paint(o)
use(o, M[ex], co, A["arm"])
for m in list(o.modifiers):
    if m.type == "SUBSURF":
        o.modifiers.remove(m)

# The studio skin is made of shader nodes no viewer knows: bake what it looks like into one picture.
mat = skin(o)
N, L = mat.node_tree.nodes, mat.node_tree.links
bsdf, end = N["Principled BSDF"], next(n for n in N if n.type == "OUTPUT_MATERIAL")
N["GLOW"].outputs[0].default_value = 0.85
flat, warm, add = N.new("ShaderNodeEmission"), N.new("ShaderNodeEmission"), N.new("ShaderNodeAddShader")
L.new(bsdf.inputs["Base Color"].links[0].from_socket, flat.inputs[0])
warm.inputs[0].default_value = bsdf.inputs["Emission Color"].default_value
L.new(bsdf.inputs["Emission Strength"].links[0].from_socket, warm.inputs[1])
L.new(flat.outputs[0], add.inputs[0])
L.new(warm.outputs[0], add.inputs[1])
L.new(add.outputs[0], end.inputs[0])
img = bpy.data.images.new("athlete", TEX, TEX)
tx = N.new("ShaderNodeTexImage")
tx.image = img
N.active = tx
sc = bpy.context.scene
sc.render.engine, sc.cycles.device, sc.cycles.samples = "CYCLES", "CPU", 4
bpy.ops.object.select_all(action="DESELECT")
o.select_set(True)
bpy.context.view_layer.objects.active = o
rig.data.pose_position = "REST"
bpy.ops.object.bake(type="EMIT", margin=8)
rig.data.pose_position = "POSE"
img.filepath_raw, img.file_format = os.path.abspath(f"{out}/athlete-{ex}.jpg"), "JPEG"
img.save()
plain = bpy.data.materials.new("athlete")
plain.use_nodes = True
P = plain.node_tree
t2 = P.nodes.new("ShaderNodeTexImage")
t2.image = bpy.data.images.load(img.filepath_raw)
pb = P.nodes["Principled BSDF"]
P.links.new(t2.outputs[0], pb.inputs["Base Color"])
pb.inputs["Roughness"].default_value, pb.inputs["Metallic"].default_value = 0.42, 0.15
o.data.materials.clear()
o.data.materials.append(plain)

# One slow repetition, keyed bone by bone
R = Rig(rig)
band, SHAPES = None, 9
if ex in ("row", "press"):
    red, _ = stuff("band", (0.80, 0.16, 0.05), 0.45, 0, 0.3)
    looks = []
    for i in range(SHAPES):
        pose(R, ex, i / (SHAPES - 1))
        bandage(R, ex, red)
        parts = [x for x in bpy.data.objects if x.type == "CURVE"]
        verts, faces = [], []
        for c in parts:
            e = c.evaluated_get(bpy.context.evaluated_depsgraph_get())
            me = e.to_mesh()
            faces += [[v + len(verts) for v in p.vertices] for p in me.polygons]
            verts += [e.matrix_world @ v.co for v in me.vertices]
            e.to_mesh_clear()
        looks.append((verts, faces))
    for c in [x for x in bpy.data.objects if x.type == "CURVE"]:
        bpy.data.objects.remove(c)
    me = bpy.data.meshes.new("band")
    me.from_pydata(looks[0][0], [], looks[0][1])
    me.materials.append(red)
    for p in me.polygons:
        p.use_smooth = True
    band = bpy.data.objects.new("band", me)
    bpy.context.collection.objects.link(band)
    band.shape_key_add(name="rest")
    for i, (vs, _) in enumerate(looks[1:], 1):
        k = band.shape_key_add(name=f"pull{i}")
        for d, v in zip(k.data, vs, strict=True):
            d.co = v
rig.rotation_mode = "QUATERNION"
down, h1, up, h2 = PACE[ex]
last, was = round((down + h1 + up + h2) * FPS), {}
sc.render.fps, sc.frame_start, sc.frame_end = FPS, 0, last
for f in [*range(0, last, STEP), last]:
    s = f / FPS
    k = s / down if s < down else 1 if s < down + h1 else 1 - (s - down - h1) / up if s < down + h1 + up else 0
    k = max(0.0, min(1.0, k))
    pose(R, ex, k * k * (3 - 2 * k))
    for b in rig.pose.bones:
        q = b.rotation_quaternion.copy()
        if b.name in was and was[b.name].dot(q) < 0:
            b.rotation_quaternion = -q  # the short way round, or the limb spins
        was[b.name] = b.rotation_quaternion.copy()
        b.keyframe_insert("rotation_quaternion", frame=f)
        b.keyframe_insert("location", frame=f)
    if band:
        at = k * k * (3 - 2 * k) * (SHAPES - 1)
        for i in range(1, SHAPES):
            kb = band.data.shape_keys.key_blocks[f"pull{i}"]
            kb.value = max(0.0, 1 - abs(at - i))
            kb.keyframe_insert("value", frame=f)
    rig.keyframe_insert("location", frame=f)
    rig.keyframe_insert("rotation_quaternion", frame=f)
for b in rig.data.bones:
    if b.name in VRM:
        b.name = VRM[b.name]
if rig.animation_data and rig.animation_data.action:
    rig.animation_data.action.name = ex
bpy.ops.object.select_all(action="DESELECT")
for ob in (o, rig, band):
    if ob:
        ob.select_set(True)
name = os.path.abspath(f"{out}/athlete-{ex}")
bpy.ops.export_scene.gltf(filepath=name + ".glb", export_format="GLB", use_selection=True, export_image_format="JPEG", export_jpeg_quality=82, export_optimize_animation_size=True, export_attributes=False)  # fmt: skip
if not band:
    bpy.ops.wm.usd_export(filepath=name + ".usdz", selected_objects_only=True, export_animation=True, export_armatures=True, export_materials=True, generate_preview_surface=True, convert_orientation=True, export_global_forward_selection="NEGATIVE_Z", export_global_up_selection="Y")  # fmt: skip
if band:
    one_clip(name + ".glb")
os.remove(img.filepath_raw)
for e in ("glb",) if band else ("glb", "usdz"):
    print(name, e, os.path.getsize(f"{name}.{e}") // 1024, "KB")
