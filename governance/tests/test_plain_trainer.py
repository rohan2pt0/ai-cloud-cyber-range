"""The trainer's clothes (owner 2026-12-31): no maker's mark on his shoes, the turned-in hem of his shorts stays behind the cloth, their seat does not open,
his shirt does not tear under the arms, no skin comes through it, his arms are whole, and the small pictures show the man he is now."""
import hashlib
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


def shirt(j, body):
    x, part = rows(j, body, "POSITION", "<i2") / 32767 * j["extras"]["size"], rows(j, body, "_PART", "u1")
    c = j["accessors"][j["meshes"][0]["primitives"][0]["indices"]]
    f = np.frombuffer(body, "<u2", c["count"], j["bufferViews"][c["bufferView"]].get("byteOffset", 0) + c.get("byteOffset", 0)).reshape(-1, 3).astype(int)
    same = np.unique(np.round(x * 20000).astype(int), axis=0, return_inverse=True)[1].reshape(-1)
    return x, part, f, same


def test_the_shirt_does_not_tear_under_the_arms():
    """Two neighbours in the cloth may not follow bones that go apart: a step from arm to chest between them is a flap when he reaches forward."""
    j, body = whole()
    x, part, f, _ = shirt(j, body)
    f = f[part[f[:, 0], 0] == 6]
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    e = e[(np.linalg.norm((np.abs(x[e].mean(1)) - [0.20, 1.345, 0]) * [1, 1, 0.6], axis=1) < 0.06) & (np.linalg.norm(x[e[:, 0]] - x[e[:, 1]], axis=1) < 0.03)]
    names = [j["nodes"][k]["name"] for k in j["skins"][0]["joints"]]
    arm = np.array(["Arm" in n for n in names])
    much = (arm[rows(j, body, "JOINTS_0", "u1")] * (rows(j, body, "WEIGHTS_0", "u1") / 255)).sum(1)
    assert len(e) > 200
    assert (np.abs(much[e[:, 0]] - much[e[:, 1]]) > 0.6).sum() < 5


def test_no_skin_comes_through_the_clothes():
    j, body = whole()
    x, part, f, same = shirt(j, body)
    g = same[f[np.isin(part[f[:, 0], 0], (6, 7))]]
    e, times = np.unique(np.sort(np.concatenate([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]), axis=1), axis=0, return_counts=True)
    rim = np.isin(same, np.unique(e[times == 1]))
    cloth, skin = np.flatnonzero(np.isin(part[:, 0], (6, 7))), np.flatnonzero(part[:, 0] == 0)
    n = rows(j, body, "NORMAL", "i1")[:, :3] / 127
    low = 0
    for i in skin:
        d = np.linalg.norm(x[cloth] - x[i], axis=1)
        k = cloth[d.argmin()]
        low += d.min() < 0.03 and not rim[k] and ((x[k] - x[i]) * n[i]).sum() < 0.001
    assert low == 0, low


def test_no_hole_in_an_arm():
    """Between the sleeve and the wrist the skin is whole: no edge there belongs to one face only."""
    j, body = whole()
    x, part, f, same = shirt(j, body)
    f = f[(part[f, 0] == 0).all(1)]
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    _, first, times = np.unique(np.sort(same[e], axis=1), axis=0, return_index=True, return_counts=True)
    mid = x[e[first[times == 1]]].mean(1)
    assert not ((np.abs(mid[:, 0]) > 0.19) & (mid[:, 1] > 0.75) & (mid[:, 1] < 1.25)).any()


def test_the_small_pictures_show_the_same_man():
    """Redraw them (still.py --sheets) whenever the figure changes; the command notes which figure it drew."""
    drawn = json.loads((ROOT / "tools/anatomy/drawn.json").read_text("utf-8"))
    now = hashlib.sha256(GLB.read_bytes()).hexdigest()[:16]
    assert drawn == {m: now for m in ("plank", "press", "pushup", "row", "squat")}


def test_it_is_done_once():
    was = GLB.read_bytes()
    said = subprocess.run([sys.executable, str(ROOT / "tools/anatomy/plain.py"), str(GLB)], capture_output=True, text=True, check=True).stdout
    assert "done already" in said and GLB.read_bytes() == was
