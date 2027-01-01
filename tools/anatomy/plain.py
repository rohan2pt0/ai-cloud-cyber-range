"""Plain shoes (owner 2026-12-31): the free shoe the trainer wears was photographed from a real one, and its maker's mark came along on the toe, on the
label inside and under the heel. A mark that is not ours does not belong on him: each is covered with the shoe's own cloth from beside it.
And the hem of his shorts, turned in like a real one, lay so close behind the cloth that it came through in a squat: the fold goes further in. The seat
of them, half bound to each leg, opened along the middle: there it goes with the hips.
The last step after wear.py, once.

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
    b = np.argsort(-w, axis=1, kind="stable")[:, :4]
    q = np.take_along_axis(w, b, 1)
    q = np.floor(q / q.sum(1, keepdims=True) * 255 + 0.5).astype(int)
    q[:, 0] += 255 - q.sum(1)
    bone[hit], heavy[hit] = b, q
    return len(hit)


def picture(raw):
    """The file's own first picture, and where it lies: head, body, the view that holds it."""
    n = struct.unpack("<I", raw[12:16])[0]
    j = json.loads(raw[20 : 20 + n])
    return j, raw[28 + n :], j["images"][0]["bufferView"]


def main(path):
    f = pathlib.Path(path)
    j, body, k = picture(f.read_bytes())
    if j["asset"].get("extras", {}).get("plain"):
        print("done already")
        return
    body = bytearray(body)
    print(tuck(j, body), "points of the hem tucked in,", seat(j, body), "of the seat follow the hips")
    v = j["bufferViews"]
    out, new = io.BytesIO(), b""
    a = v[k].get("byteOffset", 0)
    plain(Image.open(io.BytesIO(bytes(body[a : a + v[k]["byteLength"]]))).convert("RGBA")).save(out, "WEBP", quality=88, method=6, exact=True, alpha_quality=95)
    for i, w in enumerate(v):
        o = w.get("byteOffset", 0)
        part = out.getvalue() if i == k else body[o : o + w["byteLength"]]
        new += b"\0" * (-len(new) % 4)
        w["byteOffset"], w["byteLength"] = len(new), len(part)
        new += bytes(part)
    new += b"\0" * (-len(new) % 4)
    j["buffers"][0]["byteLength"] = len(new)
    j["asset"].setdefault("extras", {})["plain"] = 1
    head = json.dumps(j, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    f.write_bytes(struct.pack("<4sII", b"glTF", 2, 28 + len(head) + len(new)) + struct.pack("<I4s", len(head), b"JSON") + head + struct.pack("<I4s", len(new), b"BIN\0") + new)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2] / "guiding-map/moves/3d/person.glb")
