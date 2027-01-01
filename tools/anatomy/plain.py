"""Plain shoes (owner 2026-12-31): the free shoe the trainer wears was photographed from a real one, and its maker's mark came along on the toe, on the
label inside and under the heel. A mark that is not ours does not belong on him: each is covered with the shoe's own cloth from beside it.
And the hem of his shorts, turned in like a real one, lay so close behind the cloth that it came through in a squat: the fold goes further in. The seat
of them, half bound to each leg, opened along the middle: there it goes with the hips.
Under his arms the shirt went with the arm at one point and with the chest at the next, and tore into flaps: the change from one to the other is
spread along the cloth. And whatever lies under cloth (skin at the collar, shorts under the shirt) goes in a little, so it never comes through.
A piece of each inner arm had been cut away with the skin under the shirt, though no shirt covers it: one looked into the arm. It is closed.
The last step after wear.py; each half is done once.

    python plain.py [person.glb]"""
import io
import json
import pathlib
import struct
import sys

import numpy as np
from PIL import Image, ImageFilter

# in the picture of 2048 x 1024: the mark's box, and how far away the clean cloth that covers it lies
MARKS = (((1766, 404, 1802, 428), (-30, 6)), ((1762, 194, 1838, 244), (0, -50)), ((2006, 76, 2030, 108), (-24, 0)))


def plain(im):
    im = im.copy()
    for (x0, y0, x1, y1), (dx, dy) in MARKS:
        patch = im.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy))
        soft = np.zeros((y1 - y0, x1 - x0), "uint8")
        soft[4:-4, 4:-4] = 255
        im.paste(patch, (x0, y0), Image.fromarray(soft).filter(ImageFilter.GaussianBlur(2)))
    return im


def reader(j, body):
    """The rows of one attribute, to read and to write in place."""
    a = j["meshes"][0]["primitives"][0]["attributes"]

    def rows(name, kind):
        c = j["accessors"][a[name]]
        v = j["bufferViews"][c["bufferView"]]
        width = np.dtype(kind).itemsize
        return np.ndarray((c["count"], {"VEC3": 3, "VEC4": 4}[c["type"]]), kind, body, v.get("byteOffset", 0) + c.get("byteOffset", 0), (v.get("byteStride") or width * int(c["type"][3]), width))

    return rows


def tuck(j, body, deep=0.007):
    """The turned-in side of the hem goes in, by nothing at the edge and most at its top."""
    rows = reader(j, body)
    at, turn, part = rows("POSITION", "<i2"), rows("NORMAL", "i1"), rows("_PART", "u1")
    size = j["extras"]["size"]
    x = at / 32767 * size
    n = turn[:, :3] / np.maximum(np.linalg.norm(turn[:, :3], axis=1, keepdims=True), 1)
    moved = 0
    for side in (1, -1):
        leg = (part[:, 0] == 7) & (x[:, 1] < 0.72) & (x[:, 0] * side > 0)
        mid = x[leg].mean(0)
        way = (x - mid) * [1, 0, 1]
        fold = leg & (x[:, 1] < 0.70) & ((way * n).sum(1) < 0) & (part[:, 2] < 224)
        edge = np.array([x[leg & (np.abs(x - q) @ [1, 0, 1] < 0.03), 1].min() for q in x[fold]])
        up = np.clip((x[fold, 1] - edge) / 0.02, 0, 1)
        way = way[fold] / np.linalg.norm(way[fold], axis=1, keepdims=True)
        x[fold] -= way * (deep * up)[:, None]
        at[fold, :3] = np.round(x[fold] / size * 32767)
        moved += int(fold.sum())
    return moved


def seat(j, body):
    """The middle of the seat goes with the hips and evenly with both legs, more of its own leg the further out and down."""
    rows = reader(j, body)
    names = [j["nodes"][k]["name"] for k in j["skins"][0]["joints"]]
    x, part, bone, heavy = rows("POSITION", "<i2") / 32767 * j["extras"]["size"], rows("_PART", "u1"), rows("JOINTS_0", "u1"), rows("WEIGHTS_0", "u1")
    smooth = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    much = (part[:, 0] == 7) * (1 - smooth(np.abs(x[:, 0]), 0.004, 0.06)) * smooth(x[:, 1], 0.79, 0.84)
    hit = np.flatnonzero(much > 0.01)
    w = np.zeros((len(hit), len(names)))
    np.add.at(w, (np.repeat(np.arange(len(hit)), 4), bone[hit].reshape(-1)), heavy[hit].reshape(-1) / 255.0)
    w *= 1 - much[hit, None]
    for name, share in (("hips", 0.6), ("leftHipHalf", 0.2), ("rightHipHalf", 0.2)):
        w[:, names.index(name)] += share * much[hit]
    bone[hit], heavy[hit] = four(w)
    return len(hit)


def weld(x):
    """Points at one place count as one: the cloth is cut along its picture, not along the body."""
    return np.unique(np.round(x * 20000).astype(int), axis=0, return_inverse=True)[1].reshape(-1)


def faces(j, body):
    c = j["accessors"][j["meshes"][0]["primitives"][0]["indices"]]
    v = j["bufferViews"][c["bufferView"]]
    return np.frombuffer(body, "<u2", c["count"], v.get("byteOffset", 0) + c.get("byteOffset", 0)).reshape(-1, 3).astype(int)


def four(w):
    """The four strongest bones of each row, in whole steps that add up to 255."""
    b = np.argsort(-w, axis=1, kind="stable")[:, :4]
    q = np.take_along_axis(w, b, 1)
    q = np.floor(q / q.sum(1, keepdims=True) * 255 + 0.5).astype(int)
    q[:, 0] += 255 - q.sum(1)
    return b, q


def armpit(j, body, rounds=60):
    """Round the arm hole each point of the shirt takes the middle of its neighbours' bones, many times over; further away it keeps its own."""
    rows = reader(j, body)
    x, part, bone, heavy = rows("POSITION", "<i2") / 32767 * j["extras"]["size"], rows("_PART", "u1"), rows("JOINTS_0", "u1"), rows("WEIGHTS_0", "u1")
    f, same = faces(j, body), weld(x)
    f = same[f[part[f[:, 0], 0] == 6]]
    edge, times = np.unique(np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), axis=1), axis=0, return_counts=True)
    a, b = np.concatenate([edge, edge[:, ::-1]]).T
    n, bones = same.max() + 1, len(j["skins"][0]["joints"])
    first = np.unique(same, return_index=True)[1]
    w = np.zeros((n, bones))
    np.add.at(w, (np.repeat(np.arange(n), 4), bone[first].reshape(-1)), heavy[first].reshape(-1) / 255.0)
    near = np.linalg.norm((np.abs(x[first]) - [0.20, 1.345, 0]) * [1, 1, 0.6], axis=1)
    rim = x[first][np.unique(edge[times == 1])]
    rim = rim[(np.abs(rim[:, 0]) > 0.17) & (rim[:, 1] > 1.15)]                       # the hem of each sleeve stays with its arm
    hem = np.linalg.norm(x[first][:, None] - rim[None], axis=2).min(1)
    much = (np.clip((0.16 - near) / 0.10, 0, 1) * np.clip((0.25 - np.abs(x[first, 0])) / 0.03, 0, 1) * np.clip((hem - 0.008) / 0.03, 0, 1))[:, None]
    count = np.maximum(np.bincount(a, minlength=n), 1)[:, None]
    for _ in range(rounds):
        mean = np.zeros_like(w)
        np.add.at(mean, a, w[b])
        w = w * (1 - much * 0.7) + mean / count * much * 0.7
    hit = np.flatnonzero((part[:, 0] == 6) & (much[same, 0] > 0))
    bone[hit], heavy[hit] = four(w[same[hit]])
    return len(hit)


def under(j, body, deep=0.008):
    """Skin under the clothes and shorts under the shirt go in, by nothing at the edge of the cloth over them."""
    rows = reader(j, body)
    at, turn, part = rows("POSITION", "<i2"), rows("NORMAL", "i1"), rows("_PART", "u1")
    size = j["extras"]["size"]
    x, f, moved = at / 32767 * size, faces(j, body), 0
    n = turn[:, :3] / np.maximum(np.linalg.norm(turn[:, :3], axis=1, keepdims=True), 1)
    same = weld(x)
    for over, below in (((6, 7), 0), ((6,), 7)):
        g = same[f[np.isin(part[f[:, 0], 0], over)]]
        e, times = np.unique(np.sort(np.concatenate([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]), axis=1), axis=0, return_counts=True)
        rim = np.isin(same, np.unique(e[times == 1]))
        cloth, low = np.flatnonzero(np.isin(part[:, 0], over)), np.flatnonzero(part[:, 0] == below)
        border = x[cloth[rim[cloth]]]
        for i in low:
            d = np.linalg.norm(x[cloth] - x[i], axis=1)
            k = d.argmin()
            if d[k] < 0.03 and not rim[cloth[k]]:
                x[i] -= n[i] * deep * min(np.linalg.norm(border - x[i], axis=1).min() / 0.012, 1)
                at[i, :3] = np.round(x[i] / size * 32767)
                moved += 1
    return moved


def close(j, body):
    """The hole inside each arm, below the sleeve: the smallest cloth of triangles across its edge. Gives the new corners, as the file writes them."""
    rows = reader(j, body)
    x, part, f = rows("POSITION", "<i2") / 32767 * j["extras"]["size"], rows("_PART", "u1"), faces(j, body)
    same, skin = weld(x), np.flatnonzero(part[:, 0] == 0)
    one = dict(zip(same[skin][::-1], skin[::-1], strict=True))
    g = same[f[(part[f, 0] == 0).all(1)]]
    e = np.concatenate([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]])
    _, back, times = np.unique(np.sort(e, axis=1), axis=0, return_inverse=True, return_counts=True)
    after, out = {int(a): int(b) for a, b in e[times[back.reshape(-1)] == 1]}, []
    while after:
        ring = [next(iter(after))]
        while ring[-1] in after:
            ring.append(after.pop(ring[-1]))
        ring = [one[k] for k in ring[:0:-1]]                                         # the other way round: these faces lie across the edge
        mid = x[ring].mean(0)
        if not (0.19 < abs(mid[0]) < 0.24 and 1.19 < mid[1] < 1.25):
            continue                                                                  # the neck, the sleeves, the legs: open on purpose, under cloth
        q = x[ring]
        far = np.linalg.norm(q[:, None] - q[None], axis=2)
        n = len(ring)
        best, cut = np.zeros((n, n)), {}
        for gap in range(2, n):
            for a in range(n - gap):
                b = a + gap
                best[a, b], cut[a, b] = min((best[a, k] + best[k, b] + far[a, k] + far[k, b] + far[a, b], k) for k in range(a + 1, b))
        todo = [(0, n - 1)]
        while todo:
            a, b = todo.pop()
            if b - a > 1:
                k = cut[a, b]
                out += [ring[a], ring[k], ring[b]]
                todo += [(a, k), (k, b)]
    return np.array(out, "<u2").tobytes()


def picture(raw):
    """The file's own first picture, and where it lies: head, body, the view that holds it."""
    n = struct.unpack("<I", raw[12:16])[0]
    j = json.loads(raw[20 : 20 + n])
    return j, raw[28 + n :], j["images"][0]["bufferView"]


def main(path):
    f = pathlib.Path(path)
    j, body, k = picture(f.read_bytes())
    done = j["asset"].get("extras", {}).get("plain", 0)
    if done > 1:
        print("done already")
        return
    body = bytearray(body)
    if not done:
        print(tuck(j, body), "points of the hem tucked in,", seat(j, body), "of the seat follow the hips")
    print(armpit(j, body), "points round the arms eased,", under(j, body), "under cloth moved in")
    corners = close(j, body)
    turns = j["accessors"][j["meshes"][0]["primitives"][0]["indices"]]
    turns["count"] += len(corners) // 2
    print(len(corners) // 6, "faces close the arms")
    v = j["bufferViews"]
    out, new = io.BytesIO(), b""
    a = v[k].get("byteOffset", 0)
    if done:
        out.write(body[a : a + v[k]["byteLength"]])
    else:
        plain(Image.open(io.BytesIO(bytes(body[a : a + v[k]["byteLength"]]))).convert("RGBA")).save(out, "WEBP", quality=88, method=6, exact=True, alpha_quality=95)
    for i, w in enumerate(v):
        o = w.get("byteOffset", 0)
        part = out.getvalue() if i == k else body[o : o + w["byteLength"]]
        if i == turns["bufferView"]:
            part = bytes(part) + corners
        new += b"\0" * (-len(new) % 4)
        w["byteOffset"], w["byteLength"] = len(new), len(part)
        new += bytes(part)
    new += b"\0" * (-len(new) % 4)
    j["buffers"][0]["byteLength"] = len(new)
    j["asset"].setdefault("extras", {})["plain"] = 2
    head = json.dumps(j, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    f.write_bytes(struct.pack("<4sII", b"glTF", 2, 28 + len(head) + len(new)) + struct.pack("<I4s", len(head), b"JSON") + head + struct.pack("<I4s", len(new), b"BIN\0") + new)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2] / "guiding-map/moves/3d/person.glb")
