"""How he moves: five strength moves solved from the joints, not drawn. The right side is solved and mirrored.

- Squat: knee bend sets the depth, and the hips travel back exactly as far as keeps his centre of mass over the middle of the foot
  (segment masses and centres: Winter, Biomechanics and Motor Control of Human Movement, table 4.1).
- Shoulder: as the arm rises, the clavicle retracts 16, lifts 6 and rolls back 31 degrees while the scapula turns up 39 and tips back 21
  (Ludewig et al. 2009, bone pins in twelve people, J Bone Joint Surg Am 91:378-389).
- Patella: turns about seven tenths as far as the knee and stays in its groove."""
import numpy as np
from scipy.optimize import fsolve

X, Y, Z = np.eye(3)
F = np.diag([-1.0, 1, 1, 1])
unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)
MASS = {"trunk": 0.497, "head": 0.081, "humerus": 0.028, "ulna": 0.016, "hand": 0.006, "femur": 0.100, "tibia": 0.0465, "foot": 0.0145}
PACE = {"pushup": (3, 0.5, 2, 0.5), "squat": (3, 0.5, 2, 0.5), "plank": (4, 0, 4, 0), "row": (2, 0.5, 3, 0.5), "press": (2, 0.5, 3, 0.5)}


def rot(axis, deg):
    a, t = unit(axis), np.radians(deg)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K


def between(u, h, u0, h0):
    """The turn that takes a bone's rest line u0 and hinge h0 to u and h."""
    def fr(a, b):
        a = unit(a)
        b = unit(b - a * (a @ b))
        return np.stack([a, b, np.cross(a, b)], 1)
    return fr(u, h) @ fr(u0, h0).T


def slerp(A, B, t):
    R = A.T @ B
    c = np.clip((np.trace(R) - 1) / 2, -1, 1)
    a = np.degrees(np.arccos(c))
    if a < 1e-4:
        return A.copy()
    ax = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]])
    return A @ rot(ax, a * t)


def aa(R):
    return np.degrees(np.arccos(np.clip((np.trace(R) - 1) / 2, -1, 1)))


class Body:
    def __init__(s, J, parent, axes, marks):
        knee_axis, elbow_axis = axes
        s.J, s.P, s.kh, s.eh, s.M = J, parent, np.array(knee_axis), np.array(elbow_axis), {}
        s.l = {k: np.linalg.norm(J[a] - J[b]) for k, a, b in (("femur", "femur", "tibia"), ("tibia", "tibia", "foot"), ("humerus", "humerus", "ulna"), ("ulna", "ulna", "hand"))}
        w = unit(J["finger10"] - J["finger40"])
        s.hf = unit(J["finger20"] - J["hand"])
        s.hw = unit(w - s.hf * (w @ s.hf))
        s.note = {}
        s.landmarks(*marks)

    def at(s, seg, p):
        return s.M[seg][:3, :3] @ np.asarray(p) + s.M[seg][:3, 3]

    def set(s, seg, R, pos=None):
        c = s.J[seg]
        T = s.at(s.P[seg], c) if pos is None else np.asarray(pos)
        m = np.eye(4)
        m[:3, :3], m[:3, 3] = R, T - R @ c
        s.M[seg] = m

    def trunk(s, pos, tilt, lumbar=0, thorax=0, neck=0, skull=0):
        """Forward lean in degrees, each part on top of the one below."""
        a = tilt
        s.set("pelvis", rot(X, a), pos)
        for seg, d in (("lumbar", lumbar), ("thorax", thorax), ("neck", neck), ("skull", skull)):
            a += d
            s.set(seg, rot(X, a))

    def two(s, A, B, l1, l2, pole):
        d = B - A
        L = min(np.linalg.norm(d), (l1 + l2) * 0.9995)
        u = unit(d)
        x = (l1**2 - l2**2 + L**2) / (2 * L)
        p = np.asarray(pole, float)
        p = unit(p - u * (p @ u))
        return A + u * x + p * np.sqrt(max(0, l1**2 - x**2)), p

    def leg(s, ankle, pole, foot_R, toes=0):
        H = s.at("pelvis", s.J["femur"])
        K, p = s.two(H, np.asarray(ankle), s.l["femur"], s.l["tibia"], pole)
        h = np.cross(p, ankle - H)
        s.set("femur", between(K - H, h, s.J["tibia"] - s.J["femur"], s.kh))
        s.set("tibia", between(ankle - K, h, s.J["foot"] - s.J["tibia"], s.kh))
        fl = np.degrees(np.arccos(np.clip(unit(K - H) @ unit(ankle - K), -1, 1)))
        s.note["knee"] = fl
        s.set("patella", rot(s.M["femur"][:3, :3] @ s.kh, 0) @ rot(s.M["femur"][:3, :3] @ s.kh, 0.7 * fl) @ s.M["femur"][:3, :3])
        s.set("foot", foot_R)
        s.set("toes", foot_R @ rot(X, toes) if np.isscalar(toes) else toes)

    def girdle(s, d, protract=0):
        """Clavicle and scapula for an upper arm pointing along d (world), plus how far the shoulder reaches forward."""
        T = s.M["thorax"][:3, :3]
        e = np.degrees(np.arccos(np.clip(unit(T.T @ d) @ -Z, -1, 1)))
        k = np.clip((e - 15) / 105, 0, 1.25)
        s.note["arm"] = e
        cl = unit(s.J["scapula"] - s.J["clavicle"])                          # from the breastbone out to his right
        roll = rot(cl, 31 * k)
        if (roll @ -Y)[2] < (-Y)[2]:                                          # its front edge turns up: posterior rotation
            roll = rot(cl, -31 * k)
        C = rot(Z, -16 * k + protract) @ rot(Y, 6 * k) @ roll                 # the lateral end goes back and up on the right side
        s.set("clavicle", T @ C)
        # the blade in the frame clinicians use (ISB: along its spine, across its plane), so the measured angles go in as they were published
        turn, up, tip = s.blade
        S = s.frame(turn - 2 * k + protract * 1.0, up + 39 * k, tip + 21 * k) @ s.F0.T
        s.set("scapula", T @ S)

    @staticmethod
    def frame(turn, up, tip):
        """Turned in about the upright, turned up about the line straight through the blade, tipped back about its own spine. Columns: forward, up, right."""
        A = np.stack([-Y, Z, -X], 1)
        return A @ rot(Y, turn) @ rot(X, -up) @ rot(Z, tip)

    def landmarks(s, acromion, root, low):
        z = unit(acromion - root)
        x = np.cross(low - root, z)
        x = unit(x) * np.sign(unit(x) @ -Y)
        s.F0 = np.stack([x, np.cross(z, x), z], 1)
        A = np.stack([-Y, Z, -X], 1)
        R = A.T @ s.F0                                                        # Y, then X, then Z
        s.blade = (np.degrees(np.arctan2(R[0, 2], R[2, 2])), np.degrees(np.arcsin(R[1, 2])), np.degrees(np.arctan2(R[1, 0], R[1, 1])))
        s.lm = {"acromion": acromion, "root": root, "low": low}
        assert np.allclose(s.frame(*s.blade), s.F0, atol=1e-6)

    def blade_now(s):
        """The three angles of the shoulder blade on the ribs, as a motion laboratory would report them."""
        R = np.stack([-Y, Z, -X], 1).T @ s.M["thorax"][:3, :3].T @ s.M["scapula"][:3, :3] @ s.F0
        return np.degrees(np.arctan2(R[0, 2], R[2, 2])), np.degrees(np.arcsin(R[1, 2])), np.degrees(np.arctan2(R[1, 0], R[1, 1]))

    def arm(s, wrist, pole, protract=0, hand=None, curl=0):
        for _ in range(4):                                                    # the shoulder moves with the arm, so settle it
            u = s.M["humerus"][:3, :3] @ (s.J["ulna"] - s.J["humerus"]) if "humerus" in s.M else -Z
            s.girdle(u, protract)
            Sh = s.at("scapula", s.J["humerus"])
            E, p = s.two(Sh, np.asarray(wrist, float), s.l["humerus"], s.l["ulna"], pole)
            h = np.cross(E - Sh, p)
            s.set("humerus", between(E - Sh, h, s.J["ulna"] - s.J["humerus"], s.eh))
        W = Sh + unit(wrist - Sh) * min(np.linalg.norm(wrist - Sh), (s.l["humerus"] + s.l["ulna"]) * 0.9995)
        s.set("ulna", between(W - E, h, s.J["hand"] - s.J["ulna"], s.eh))
        s.note["elbow"] = np.degrees(np.arccos(np.clip(unit(E - Sh) @ unit(W - E), -1, 1)))
        U = s.M["ulna"][:3, :3]
        ax = unit(s.J["hand"] - s.J["ulna"])
        if hand is None:
            hand = U
        else:
            fwd, palm = hand
            fwd, palm = unit(fwd), np.asarray(palm, float)
            w = np.cross(fwd, palm)                                           # palm = w x f, so w = f x palm
            hand = between(fwd, w, s.hf, s.hw)
        R = U.T @ hand                                                        # the turn about the forearm belongs to the radius, the rest to the wrist
        q = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]])
        w4 = np.sqrt(max(0, 1 + np.trace(R))) / 2
        v3 = q / (4 * w4) if w4 > 1e-3 else unit(q + 1e-9)
        tw = np.degrees(2 * np.arctan2(v3 @ ax, w4))
        tw = (tw + 180) % 360 - 180
        s.note["pronation"] = tw
        s.set("radius", U @ rot(ax, tw))
        s.set("hand", hand)
        hinge = s.hw                                                          # fingers bend about the line across the knuckles
        for i in range(5):
            R, a = hand, curl if np.isscalar(curl) else curl[i]
            for j in range(3):
                k = f"finger{i}{j}"
                if k in s.J:
                    ax = hinge if i else unit(s.hw * 0.35 + s.hf * 0.9)
                    R = R @ rot(ax, a * (0.85, 1.15, 0.75)[j] * (0.35 if not i else 1))
                    s.set(k, R)

    def com(s):
        """His centre of mass, both sides."""
        P = lambda a, b, f, sa, sb: s.at(sa, s.J[a]) * (1 - f) + s.at(sb, s.J[b]) * f
        hip, sh = s.at("pelvis", s.J["pelvis"]), s.at("thorax", (s.J["humerus"] * [0, 1, 1]))
        c = MASS["trunk"] * (hip * 0.5 + sh * 0.5) + MASS["head"] * s.at("skull", s.J["skull"] + [0, -0.01, 0.05])
        for m, p in ((MASS["femur"], P("femur", "tibia", 0.433, "femur", "femur")), (MASS["tibia"], P("tibia", "foot", 0.433, "tibia", "tibia")), (MASS["foot"], P("foot", "toes", 0.5, "foot", "foot")),
                     (MASS["humerus"], P("humerus", "ulna", 0.436, "humerus", "humerus")), (MASS["ulna"], P("ulna", "hand", 0.430, "ulna", "ulna")), (MASS["hand"], s.at("hand", s.J["finger20"]))):  # fmt: skip
            c = c + 2 * m * p * [0, 1, 1]
        return c / 1.0

    def all(s):
        """Every segment of both sides and the half-turned helpers, as world matrices from the rest position."""
        from rig import HALF, MID
        o = dict(s.M)
        for (a, b), h in HALF.items():
            if h == "elbowHalf" and b == "radius":
                continue
            piv = {"hipHalf": "femur", "kneeHalf": "tibia", "shoulderHalf": "humerus", "chestHalf": "humerus", "elbowHalf": "ulna", "ankleHalf": "foot"}[h]
            R = slerp(o[a][:3, :3], o[b][:3, :3], 0.5)
            m = np.eye(4)
            m[:3, :3], m[:3, 3] = R, (o[b][:3, :3] @ s.J[piv] + o[b][:3, 3]) - R @ s.J[piv]
            o[h] = m
        m, R = np.eye(4), slerp(o["ulna"][:3, :3], o["radius"][:3, :3], 0.5)       # the middle of the forearm turns half as far as the wrist
        m[:3, :3], m[:3, 3] = R, s.at("ulna", s.J["ulna"]) - R @ s.J["ulna"]
        o["foreHalf"] = m
        both = {}
        for k, m in o.items():
            if k in MID:
                both[k] = m
            else:
                both[k + ".R"], both[k + ".L"] = m, F @ m @ F
        return both


def pose(B, move, t):
    """t: 0 at the start of the move, 1 at its end position."""
    J = B.J
    B.M, B.note = {}, {}
    lerp = lambda a, b: a + (b - a) * t
    if move in ("squat", "press"):
        out = rot(Z, -9 if move == "squat" else -2)                             # toes a little out
        ank = np.array([-0.165 if move == "squat" else -0.11, J["foot"][1], J["foot"][2]])
        fd = out @ unit((J["toes"] - J["foot"]) * [1, 1, 0])
        mid = ank[1] - 0.045
        knee, lean = (lerp(6, 112), lerp(2, 30)) if move == "squat" else (10, 4)

        def put(q):
            if move == "squat":
                B.trunk([0, q[0], q[1]], lean, lerp(0, 7), lerp(1, 6), lerp(2, -14), lerp(0, -16))
            else:
                B.trunk([0, q[0], q[1]], lean, 0, 1, 0, -4)
            B.leg(ank, fd, out)
            if move == "squat":                                                 # arms come up in front: they balance him
                e = np.radians(lerp(8, 82))
                sh = B.at("thorax", J["humerus"])
                w = sh + np.array([-lerp(0.10, 0.02), -np.sin(e), -np.cos(e)]) * lerp(0.505, 0.485)
                f = unit([lerp(0, 0.18), -np.sin(e), -np.cos(e)])
                B.arm(w, unit([-0.5, 0.8, -0.5]), lerp(0, 2), (f, unit([1, 0, -0.35])), lerp(16, 9))
            else:
                sh = B.at("thorax", J["humerus"])
                w = np.array([lerp(-0.215, -0.135), sh[1] + lerp(-0.13, -0.475), sh[2] + lerp(-0.10, -0.045)])
                B.arm(w, unit([-0.85, 0.55, -0.35]), lerp(-10, 9), (unit([lerp(0.1, 0.05), -1, 0.06]), [0, 0.0, -1]), 74)
            return B

        def miss(q):
            put(q)
            return [(B.note["knee"] - knee) / 60, (B.com()[1] - mid) * 5]
        k = np.radians(knee)
        leg = np.sqrt(B.l["femur"] ** 2 + B.l["tibia"] ** 2 + 2 * B.l["femur"] * B.l["tibia"] * np.cos(k))
        q = fsolve(miss, [ank[1] + 0.22 * np.sin(k / 2) ** 2, ank[2] + leg * (1 - 0.06 * np.sin(k / 2))], xtol=1e-7)
        put(q)
        B.note["com over midfoot mm"] = (B.com()[1] - mid) * 1000
    elif move in ("pushup", "plank"):
        ball = np.array([-0.095, 0.0, 0.022])
        fR = between([0, -0.16, -1], X, (J["toes"] - J["foot"]) * [0.3, 1, 1], X)
        ank = ball - fR @ (J["toes"] - J["foot"])
        up = B.l["humerus"] + B.l["ulna"]
        S0 = J["humerus"] - J["foot"]

        def body(h):
            """The straight body from ankle to crown, at the lean that brings the shoulder to this height."""
            a = 90 - np.degrees(np.arcsin(np.clip((h - ank[2]) / np.hypot(S0[1], S0[2]), -1, 1)) + np.arctan2(S0[1], S0[2]) * 0)
            return a
        h = lerp(up + 0.020, 0.205) if move == "pushup" else B.l["humerus"] + 0.045 + 0.004 * t
        a = body(h)
        R = rot(X, a)
        pel = np.array([0, ank[1], ank[2]]) + R @ ((J["pelvis"] - J["foot"]) * [0, 1, 1])
        B.trunk(pel, a, 0, 0, -8, -10)
        B.leg(ank, R @ -Y, fR, rot(X, 4))
        if move == "pushup":
            sh = B.at("thorax", J["humerus"])
            top = [0, ank[1], ank[2]] + rot(X, body(up + 0.020)) @ ((J["humerus"] - J["foot"]) * [0, 1, 1])
            w = np.array([-0.235, top[1] + 0.045, 0.030])
            B.arm(w, unit([-0.75, 0.75, 0.10]), lerp(11, -13), (unit([-0.10, -1, 0]), [0, 0, -1]), 3)
        else:
            sh = B.at("thorax", J["humerus"])
            for _ in range(3):
                e = np.array([-0.175, sh[1] + 0.01, 0.038])
                B.arm(e + [0.055, -np.sqrt(B.l["ulna"] ** 2 - 0.055**2), 0.0], unit([0, 0.4, -1]), 6, (unit([0.12, -1, 0.0]), [1, 0, 0]), 62)
    elif move == "row":
        tilt = lerp(6, -7)
        B.trunk([0, 0, 0], tilt, lerp(4, -1), lerp(5, -3), lerp(-6, 2), -4)
        hip = B.at("pelvis", J["femur"])
        ank = np.array([-0.105, hip[1] - 0.785, -0.080])
        B.leg(ank, unit([-0.12, 0, 1]), rot(X, -74))
        sh = B.at("thorax", J["humerus"])
        w0, w1 = np.array([-0.12, sh[1] - 0.47, sh[2] - 0.22]), np.array([-0.175, sh[1] - 0.125, sh[2] - 0.255])
        B.arm(w0 + (w1 - w0) * t, unit([-0.30, 0.9, -0.55]), lerp(13, -17), (unit([lerp(0.05, 0.10), -1, lerp(-0.25, 0.05)]), [1, 0, 0]), 78)
    return B
