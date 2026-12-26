import addon_utils
import bpy
from mathutils import Vector


def boot(f):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable("bl_ext.user_default.mpfb", default_set=True)
    addon_utils.enable("cycles", default_set=True)
    bpy.ops.wm.open_mainfile(filepath=f)


def mat(name, base, rough, metal=0, coat=0.0, sss=0, sheen=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    i = b.inputs
    i["Base Color"].default_value = (*base, 1)
    i["Roughness"].default_value = rough
    i["Metallic"].default_value = metal
    i["Coat Weight"].default_value = coat
    i["Coat Roughness"].default_value = 0.18
    i["Subsurface Weight"].default_value = sss
    i["Subsurface Radius"].default_value = (0.06, 0.03, 0.018)
    i["Subsurface Scale"].default_value = 0.35
    i["Sheen Weight"].default_value = sheen
    return m, b


def prepare():
    o = bpy.data.objects["Human"]
    rig = bpy.data.objects["Human.rig"]
    me = o.data
    # one clean shape: bake the shape keys, keep the body and the eyes
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    if me.shape_keys:
        bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
    keep = {o.vertex_groups[n].index for n in ("body", "helper-l-eye", "helper-r-eye")}
    import bmesh

    bm = bmesh.new()
    bm.from_mesh(me)
    dl = bm.verts.layers.deform.active
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not any(g in keep for g in v[dl].keys())], context="VERTS")
    # muscle glow and the training shorts are painted by place on the resting body
    bm.to_mesh(me)
    bm.free()
    print("verts", len(me.vertices))
    s = o.modifiers.new("sub", "SUBSURF")
    s.levels = 1
    s.render_levels = 2
    for p in me.polygons:
        p.use_smooth = True
    return o, rig


def camera(loc, look, lens=60):
    c = bpy.data.cameras.new("c")
    c.lens = lens
    co = bpy.data.objects.new("c", c)
    bpy.context.collection.objects.link(co)
    co.location = loc
    co.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = co
    return co


def area(loc, look, size, power, color=(1, 1, 1)):
    l = bpy.data.lights.new("l", "AREA")
    l.size = size
    l.energy = power
    l.color = color
    lo = bpy.data.objects.new("l", l)
    bpy.context.collection.objects.link(lo)
    lo.location = loc
    lo.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return lo


def studio(w=640, h=480, spp=48):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = spp
    sc.cycles.use_denoising = True
    sc.cycles.use_adaptive_sampling = True
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.render.threads_mode = "FIXED"
    sc.render.threads = 2
    wd = bpy.data.worlds.new("w")
    sc.world = wd
    wd.use_nodes = True
    wd.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.62, 0.75, 1)
    wd.node_tree.nodes["Background"].inputs[1].default_value = 0.35


def floor():
    bpy.ops.mesh.primitive_plane_add(size=12)
    f = bpy.context.object
    f.is_shadow_catcher = True
    return f
