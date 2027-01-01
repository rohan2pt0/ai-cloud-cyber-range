"""The trainer's clothes (owner 2026-12-31): no maker's mark on his shoes, the turned-in hem of his shorts stays behind the cloth, and their seat does not open."""
import io
import json
import pathlib
import struct
import subprocess
import sys

import pytest

np = pytest.importorskip("numpy")
Image = pytest.importorskip("PIL.Image")
ROOT = pathlib.Path(__file__).resolve().parents[2]
GLB = ROOT / "guiding-map/moves/3d/person.glb"


def whole():
    raw = GLB.read_bytes()
    n = struct.unpack("<I", raw[12:16])[0]
    return json.loads(raw[20 : 20 + n]), raw[28 + n :]


def rows(j, body, name, kind):
    c = j["accessors"][j["meshes"][0]["primitives"][0]["attributes"][name]]
    v = j["bufferViews"][c["bufferView"]]
    w = np.dtype(kind).itemsize
    return np.ndarray((c["count"], int(c["type"][3])), kind, body, v.get("byteOffset", 0) + c.get("byteOffset", 0), (v.get("byteStride") or w * int(c["type"][3]), w))


def test_no_makers_mark_on_the_shoes():
    j, body = whole()
    v = j["bufferViews"][j["images"][0]["bufferView"]]
    im = Image.open(io.BytesIO(body[v["byteOffset"] : v["byteOffset"] + v["byteLength"]])).convert("RGB")
    assert im.size == (2048, 1024)
    toe, label, heel = (np.asarray(im.crop(b)).astype(int) for b in ((1770, 408, 1798, 424), (1766, 198, 1834, 240), (2010, 80, 2026, 104)))
    assert toe.min(2).max() < 130, "a light mark on the blue toe"
    assert label.min() > 70, "dark print on the light lining"
    assert (heel[..., 0] - heel[..., 2]).max() < 60, "an orange mark under the heel"


def test_the_seat_of_the_shorts_does_not_open():
    """Two points in one place, one of each half, must go the same way, whatever the legs do."""
    j, body = whole()
    size = j["extras"]["size"]
    x, part = rows(j, body, "POSITION", "<i2") / 32767 * size, rows(j, body, "_PART", "u1")
    bone, heavy = rows(j, body, "JOINTS_0", "u1"), rows(j, body, "WEIGHTS_0", "u1")
    assert (heavy.astype(int).sum(1) == 255).all()
    mid = np.flatnonzero((part[:, 0] == 7) & (np.abs(x[:, 0]) < 0.008) & (x[:, 1] > 0.84))
    w = np.zeros((len(mid), 256))
    np.add.at(w, (np.repeat(np.arange(len(mid)), 4), bone[mid].reshape(-1)), heavy[mid].reshape(-1) / 255)
    left, right = np.flatnonzero(x[mid, 0] > 0), np.flatnonzero(x[mid, 0] < 0)
    near = np.linalg.norm(x[mid][left][:, None] - x[mid][right][None], axis=2)
    pairs = np.argwhere(near < 0.012)
    assert len(pairs) > 20
    assert max(np.abs(w[left[a]] - w[right[b]]).sum() / 2 for a, b in pairs) < 0.35


def test_it_is_done_once():
    was = GLB.read_bytes()
    said = subprocess.run([sys.executable, str(ROOT / "tools/anatomy/plain.py"), str(GLB)], capture_output=True, text=True, check=True).stdout
    assert "done already" in said and GLB.read_bytes() == was
