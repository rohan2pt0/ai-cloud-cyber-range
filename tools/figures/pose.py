import math

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector
from scene import area

V = Vector


def paint(o):
    """Glow masks and the rest position, painted on the body at rest."""
    me = o.data
    n = len(me.vertices)
    g = {v.name: v.index for v in o.vertex_groups}
    w = lambda i, name: next((x.weight for x in me.vertices[i].groups if x.group == g.get(name)), 0)
    co = np.array([v.co[:] for v in me.vertices])
    no = np.array([v.normal[:] for v in me.vertices])
    ax = np.abs(co[:, 0])
    b = lambda c, r: np.exp(-(((np.stack([ax, co[:, 1], co[:, 2]], 1) - np.array(c)) / np.array(r)) ** 2).sum(1))
    arm = np.array([w(i, "upperarm_l") + w(i, "upperarm_r") for i in range(n)])
    front = np.clip(-no[:, 1] * 1.6 + 0.1, 0, 1)
    back = np.clip(no[:, 1] * 1.6 + 0.1, 0, 1)
    chest = b((0.095, -0.10, 1.325), (0.105, 0.10, 0.075)) * front
    delt = b((0.215, -0.04, 1.40), (0.07, 0.08, 0.075))
    tri = arm * b((0.29, 0.03, 1.29), (0.12, 0.08, 0.12)) * back
    bi = arm * b((0.29, -0.05, 1.27), (0.10, 0.08, 0.10)) * front
    lats = b((0.11, 0.09, 1.23), (0.11, 0.12, 0.14)) * back
    rhom = b((0.06, 0.09, 1.36), (0.10, 0.1, 0.09)) * back
    abs_ = b((0.0, -0.10, 1.09), (0.105, 0.12, 0.155)) * front
    obl = b((0.13, -0.03, 1.06), (0.05, 0.1, 0.10)) * 0.7
    quad = b((0.13, -0.08, 0.70), (0.10, 0.12, 0.20)) * np.clip(-no[:, 1] * 1.2 + 0.35, 0, 1)
    glut = b((0.09, 0.11, 0.90), (0.11, 0.11, 0.12)) * np.clip(no[:, 1] + 0.4, 0, 1)
    M = {
        "pushup": chest + tri + 0.8 * delt,
        "row": lats + rhom + 0.9 * bi,
        "squat": quad + glut,
        "press": chest + 0.9 * delt + 0.9 * tri,
        "plank": abs_ + obl + 0.35 * delt,
    }
    return M, co, {k: arm for k in ["arm"]}


def use(o, m, co, arm):
    me = o.data
    for nm, ty, d in (("glow", "FLOAT", m), ("arm", "FLOAT", arm)):
        a = me.attributes.get(nm) or me.attributes.new(nm, ty, "POINT")
        a.data.foreach_set("value", np.clip(d, 0, 1).astype("f"))
    a = me.attributes.get("rest") or me.attributes.new("rest", "FLOAT_VECTOR", "POINT")
    a.data.foreach_set("vector", co.astype("f").ravel())


def skin(o):
    m = bpy.data.materials.new("body")
    m.use_nodes = True
    t = m.node_tree
    N = t.nodes
    L = t.links
    b = N["Principled BSDF"]

    def at(n):
        a = N.new("ShaderNodeAttribute")
        a.attribute_name = n
        return a

    def ma(op, x, y, clamp=False):
        q = N.new("ShaderNodeMath")
        q.operation = op
        q.use_clamp = clamp
        for i, v in enumerate((x, y)):
            if isinstance(v, (int, float)):
                q.inputs[i].default_value = v
            else:
                L.new(v, q.inputs[i])
        return q.outputs[0]

    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(at("rest").outputs["Vector"], sep.inputs[0])
    z = sep.outputs[2]
    noarm = ma("LESS_THAN", at("arm").outputs["Fac"], 0.02)
    ax = ma("ABSOLUTE", sep.outputs[0], 0)
    near = ma("LESS_THAN", ax, 0.34)
    sh = ma("MULTIPLY", ma("MULTIPLY", ma("GREATER_THAN", z, 0.655), ma("LESS_THAN", z, 1.005)), ma("MULTIPLY", noarm, near))
    band = ma("MULTIPLY", sh, ma("GREATER_THAN", z, 0.985))
    hem = ma("MULTIPLY", sh, ma("LESS_THAN", z, 0.664))
    trim = ma("ADD", band, hem, True)

    def mix(f, a, c):
        q = N.new("ShaderNodeMix")
        q.data_type = "RGBA"
        L.new(f, q.inputs[0])
        for i, v in ((6, a), (7, c)):
            if isinstance(v, tuple):
                q.inputs[i].default_value = (*v, 1)
            else:
                L.new(v, q.inputs[i])
        return q.outputs[2]

    noise = N.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 90
    L.new(at("rest").outputs["Vector"], noise.inputs["Vector"])
    bump = N.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.05
    bump.inputs["Distance"].default_value = 0.004
    L.new(noise.outputs[0], bump.inputs["Height"])
    L.new(bump.outputs[0], b.inputs["Normal"])
    c = mix(trim, mix(sh, (0.235, 0.128, 0.072), (0.018, 0.028, 0.055)), (0.62, 0.40, 0.13))
    L.new(c, b.inputs["Base Color"])
    L.new(ma("ADD", ma("MULTIPLY", sh, 0.24), 0.34), b.inputs["Roughness"])
    b.inputs["Coat Weight"].default_value = 0.35
    b.inputs["Coat Roughness"].default_value = 0.22
    b.inputs["Subsurface Weight"].default_value = 0.10
    b.inputs["Subsurface Radius"].default_value = (0.05, 0.022, 0.012)
    b.inputs["Subsurface Scale"].default_value = 0.3
    L.new(ma("ADD", ma("MULTIPLY", trim, 0.7), ma("MULTIPLY", ma("SUBTRACT", 1, sh), 0.38), True), b.inputs["Metallic"])
    gl = ma("MULTIPLY", ma("POWER", at("glow").outputs["Fac"], 1.35), 1)
    v = N.new("ShaderNodeValue")
    v.name = "GLOW"
    v.outputs[0].default_value = 1
    off = ma("SUBTRACT", 1, ma("MULTIPLY", sh, 0.55))
    L.new(ma("MULTIPLY", ma("MULTIPLY", gl, off), v.outputs[0]), b.inputs["Emission Strength"])
    b.inputs["Emission Color"].default_value = (1, 0.19, 0.022, 1)
    o.data.materials.clear()
    o.data.materials.append(m)
    return m


class Rig:
    def __init__(s, rig):
        s.r = rig
        s.p = rig.pose.bones
        rig.animation_data_clear()
        for b in s.p:
            b.rotation_mode = "QUATERNION"

    def up(s):
        bpy.context.view_layer.update()

    def reset(s, loc, rx):
        for b in s.p:
            b.matrix_basis = Matrix()
        s.r.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(rx, 4, "X")
        s.up()

    def head(s, n):
        return s.r.matrix_world @ s.p[n].head

    def tail(s, n):
        return s.r.matrix_world @ s.p[n].tail

    def rot(s, n, q):
        """Turn a bone by a world rotation, about its head."""
        b = s.p[n]
        W = s.r.matrix_world
        m = W @ b.matrix
        h = m.to_translation()
        m2 = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ m
        b.matrix = W.inverted() @ m2
        s.up()

    def turn(s, n, axis, deg):
        s.rot(n, Quaternion(V(axis), math.radians(deg)))

    def aim(s, n, d):
        c = (s.tail(n) - s.head(n)).normalized()
        s.rot(n, c.rotation_difference(V(d).normalized()))

    def limb(s, a, b, end, pole):
        """Two bones to a point, bending toward the pole."""
        A = s.head(a)
        l1 = (s.tail(a) - A).length
        l2 = (s.tail(b) - s.head(b)).length
        d = V(end) - A
        L = min(d.length, (l1 + l2) * 0.9985)
        u = d.normalized()
        x = (l1 * l1 - l2 * l2 + L * L) / (2 * L)
        h = math.sqrt(max(0, l1 * l1 - x * x))
        p = V(pole) - A
        p = (p - u * p.dot(u)).normalized()
        k = A + u * x + p * h
        s.aim(a, k - A)
        s.aim(b, A + u * L - s.head(b))

    def hand(s, c, fwd, palm, curl=0, thumb=0):
        """The hand's own direction and where its palm faces; fingers curl round a grip."""
        n = "hand_" + c
        K = lambda f, i: f"{f}_0{i}_{c}"
        f = (s.head(K("middle", 1)) - s.head(n)).normalized()
        s.rot(n, f.rotation_difference(V(fwd).normalized()))
        f = V(fwd).normalized()
        w = s.head(K("pinky", 1)) - s.head(K("index", 1))
        pn = f.cross(w).normalized() * (-1 if c == "l" else 1)
        t = V(palm)
        t = (t - f * t.dot(f)).normalized()
        ang = math.atan2(f.dot(pn.cross(t)), pn.dot(t))
        s.rot(n, Quaternion(f, ang))
        if curl:
            w = (s.head(K("pinky", 1)) - s.head(K("index", 1))).normalized()
            ax = w * (1 if c == "l" else -1)
            f = s.head(K("middle", 2)) - s.head(K("middle", 1))
            sg = 1 if (Quaternion(ax, 0.3) @ f).dot(V(palm)) > f.dot(V(palm)) else -1
            for fn in ("index", "middle", "ring", "pinky"):
                for i, k in ((1, 0.9), (2, 1.15), (3, 0.8)):
                    s.rot(K(fn, i), Quaternion(ax, sg * math.radians(curl * k)))
            t = s.p.get(K("thumb", 1))
            if t:
                s.rot(K("thumb", 2), Quaternion(f.normalized(), sg * math.radians(0)))


def ease(t):
    return t


def tube(name, pts, r, m):
    c = bpy.data.objects.get(name)
    if c:
        bpy.data.objects.remove(c)
    d = bpy.data.curves.new(name, "CURVE")
    d.dimensions = "3D"
    d.bevel_depth = r
    d.bevel_resolution = 4
    sp = d.splines.new("NURBS")
    sp.points.add(len(pts) - 1)
    for q, p in zip(sp.points, pts):
        q.co = (*p, 1)
    sp.use_endpoint_u = True
    sp.order_u = 3
    d.materials.append(m)
    ob = bpy.data.objects.new(name, d)
    bpy.context.collection.objects.link(ob)
    return ob


L2 = lambda a, b, t: V(a).lerp(V(b), t)


def mx(p, c):
    return V((p[0] * (1 if c == "l" else -1), p[1], p[2]))


def pose(R, ex, t, band=None):
    lr = ("l", "r")
    if ex in ("pushup", "plank"):
        z = (0.50 - 0.285 * t) if ex == "pushup" else 0.335 + 0.008 * t
        ank = V((0, 0.60, 0.156))
        al = math.asin((z - ank.z) / 1.335)
        rx = math.pi / 2 - al
        M = Matrix.Rotation(rx, 4, "X")
        R.reset(ank - M @ V((0, -0.02, 0.07)), rx)
        for c in lr:
            R.limb("thigh_" + c, "calf_" + c, mx((0.10, ank.y, ank.z), c), R.head("thigh_" + c) + V((0, 0, -1)))
            R.aim("foot_" + c, (0, -0.05, -1))
            R.aim("ball_" + c, (0, -1, 0.05))
        s = R.head("upperarm_l")
        for c in lr:
            if ex == "pushup":
                R.limb("upperarm_" + c, "lowerarm_" + c, mx((0.27, -0.615, 0.079), c), mx((0.62, 0.05, 0.35), c))
                R.hand(c, mx((-0.06, -1, -0.10), c), (0, 0, -1))
            else:
                el = mx((0.20, s.y, 0.030), c)
                R.aim("upperarm_" + c, el - R.head("upperarm_" + c))
                R.aim("lowerarm_" + c, mx((-0.10, -1, 0.0), c))
                R.hand(c, mx((-0.12, -1, 0), c), mx((-1, 0, -0.15), c), 62)
        R.turn("neck_01", (1, 0, 0), -12)
        R.turn("head", (1, 0, 0), -14)
        if ex == "plank":
            R.turn("spine_03", (1, 0, 0), 1.2 * t)
    elif ex == "squat":
        e = t
        hip = V((0, 0.02 + 0.27 * e, 0.935 - 0.44 * e))
        lean = math.radians(2 + 36 * e)
        M = Matrix.Rotation(lean, 4, "X")
        R.reset(hip - M @ V((0, 0, 0.95)), lean)
        for c in lr:
            R.limb("thigh_" + c, "calf_" + c, mx((0.20, 0.03, 0.075), c), mx((0.42, -1.4, 0.55), c))
            R.aim("foot_" + c, mx((0.10, -0.90, -0.42), c))
            R.aim("ball_" + c, mx((0.10, -1, 0), c))
        R.turn("spine_02", (1, 0, 0), -7 * e)
        R.turn("neck_01", (1, 0, 0), -14 * e)
        R.turn("head", (1, 0, 0), -12 * e)
        for c in lr:
            sh = R.head("upperarm_" + c)
            a = math.radians(8 + 80 * e)
            R.limb(
                "upperarm_" + c,
                "lowerarm_" + c,
                sh + mx((0.05 - 0.05 * e, -math.sin(a) * 0.50, -math.cos(a) * 0.50), c),
                sh + mx((0.8, 0.5, -0.5), c),
            )
            R.hand(c, mx((-0.02, -math.sin(a), -math.cos(a)), c), mx((-1, 0, -0.25 * e), c), 14)
    elif ex == "row":
        lean = math.radians(20 - 28 * t)
        hip = V((0, 0.30, 0.057))
        M = Matrix.Rotation(lean, 4, "X")
        R.reset(hip - M @ V((0, 0, 0.95)), lean)
        for c in lr:
            R.limb("thigh_" + c, "calf_" + c, mx((0.10, -0.545, 0.052), c), mx((0.25, -0.1, 1.5), c))
            R.aim("foot_" + c, mx((0.10, -0.16, 1), c))
            R.aim("ball_" + c, mx((0.06, -0.05, 1), c))
        R.turn("neck_01", (1, 0, 0), -8 + 8 * t)
        R.turn("head", (1, 0, 0), -6 + 4 * t)
        for c in lr:
            h = L2((0.12, -0.36, 0.56), (0.19, 0.17, 0.47), t)
            R.limb("upperarm_" + c, "lowerarm_" + c, mx(h, c), mx((0.42, 1.1, 0.25), c))
            R.hand(c, mx(L2((-0.05, -1, -0.25), (-0.10, -1, -0.20), t), c), mx((-1, 0, 0), c), 72)
    elif ex == "press":
        lean = math.radians(4)
        hip = V((0, 0.03, 0.935))
        M = Matrix.Rotation(lean, 4, "X")
        R.reset(hip - M @ V((0, 0, 0.95)), lean)
        for c in lr:
            y = -0.20 if c == "l" else 0.26
            R.limb("thigh_" + c, "calf_" + c, mx((0.13, y, 0.065 if c == "l" else 0.085), c), mx((0.2, -3, 0.5), c))
            R.aim("foot_" + c, mx((0.08, -0.90, -0.42 if c == "l" else -0.55), c))
            R.aim("ball_" + c, mx((0.08, -1, 0), c))
        for c in lr:
            h = L2((0.21, -0.20, 1.32), (0.13, -0.60, 1.36), t)
            R.limb("upperarm_" + c, "lowerarm_" + c, mx(h, c), mx((0.75, 0.35, 0.85), c))
            R.hand(c, mx((-0.10, -1, 0.10), c), mx((-0.35, 0, -1), c), 80)


def ground(o):
    """The lowest point of the posed body: feet, hands and seat must touch the floor, not hover over it."""
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = e.to_mesh()
    n = len(me.vertices)
    a = np.zeros(n * 3)
    me.vertices.foreach_get("co", a)
    a = a.reshape(-1, 3)
    W = np.array(o.matrix_world)
    z = (np.c_[a, np.ones(n)] @ W.T)[:, :3]
    e.to_mesh_clear()
    return z


def bandage(R, ex, m):
    if ex == "row":
        g = lambda c: (R.head("middle_02_" + c) + R.head("hand_" + c)) / 2
        a, b = g("l"), g("r")
        fl = R.head("ball_l") + V((0, -0.045, -0.02))
        fr = R.head("ball_r") + V((0, -0.045, -0.02))
        tube(
            "band",
            [
                a + V((0.0, 0.04, 0)),
                a,
                a.lerp(fl, 0.5) + V((0.012, 0, 0)),
                fl + V((0.075, 0.05, 0)),
                fl + V((0.05, -0.02, 0)),
                (fl + fr) / 2 + V((0, -0.03, 0)),
                fr + V((-0.05, -0.02, 0)),
                fr + V((-0.075, 0.05, 0)),
                b.lerp(fr, 0.5) + V((-0.012, 0, 0)),
                b,
                b + V((0, 0.04, 0)),
            ],
            0.009,
            m,
        )
    elif ex == "press":
        for c in ("l", "r"):
            a = (R.head("middle_02_" + c) + R.head("hand_" + c)) / 2
            e = R.head("lowerarm_" + c)
            s = mx((0.34, 2.6, 1.34), c)
            tube(
                "band" + c, [a + V((0, -0.03, 0)), a, a.lerp(e, 0.5) + mx((0.05, 0, 0.035), c), e + mx((0.055, 0.02, 0.03), c), s], 0.009, m
            )


CAM = {
    "pushup": ((2.75, -2.05, 1.0), (0, -0.24, 0.30), 60, (640, 400)),
    "plank": ((2.75, -2.05, 0.9), (0, -0.30, 0.24), 60, (640, 400)),
    "row": ((2.7, -1.5, 1.1), (0, -0.10, 0.46), 68, (640, 560)),
    "squat": ((2.6, -2.5, 1.2), (0, -0.02, 0.86), 62, (520, 720)),
    "press": ((2.75, -2.3, 1.4), (0, -0.08, 0.88), 62, (520, 720)),
}


def lights():
    area((1.6, -3.0, 2.9), (0, 0, 0.7), 1.3, 62, (1, 0.93, 0.84))
    area((-2.6, 0.6, 2.3), (0, 0, 0.8), 0.8, 95, (0.55, 0.75, 1))
    area((1.4, 2.8, 2.2), (0, 0, 0.8), 0.8, 85, (1, 0.72, 0.42))
    area((3.2, -0.4, 0.7), (0, 0, 0.6), 1.6, 16, (0.8, 0.88, 1))
