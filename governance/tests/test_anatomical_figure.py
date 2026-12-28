"""The anatomical figure (owner 2026-12-28: "a sports physician must recognise the detail"): checked on the shipped file itself, not on the code that made it.
The numbers a clinician would check, the names of every muscle, the evidence behind every claim about effort, and the credit the licence asks for."""
import json
import math
import re
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GLB = (ROOT / "guiding-map/moves/3d/figure.glb").read_bytes()
N = struct.unpack("<I", GLB[12:16])[0]
DOC, BIN = json.loads(GLB[20 : 20 + N]), GLB[28 + N :]
X = DOC["extras"]


def read(i):
    """One list of the file, as rows of numbers."""
    a = DOC["accessors"][i]
    v = DOC["bufferViews"][a["bufferView"]]
    row = struct.Struct("<" + str({"SCALAR": 1, "VEC3": 3, "VEC4": 4, "MAT4": 16}[a["type"]]) + {5120: "b", 5121: "B", 5122: "h", 5125: "I", 5126: "f"}[a["componentType"]])
    step = v.get("byteStride", row.size)
    return [row.unpack_from(BIN, v["byteOffset"] + k * step) for k in range(a["count"])]


def test_one_file_all_moves_and_light_enough_for_a_phone():
    assert struct.unpack("<4sII", GLB[:12]) == (b"glTF", 2, len(GLB)) and len(GLB) < 4_300_000
    assert {a["name"] for a in DOC["animations"]} == {"pushup", "squat", "plank", "row", "press"}
    bones = {n["name"] for n in DOC["nodes"]}
    assert {"hips", "spine", "upperChest", "head", "leftUpperArm", "leftHand", "rightUpperLeg", "rightFoot", "rightScapula", "leftPatella"} <= bones
    assert not any("uri" in b for b in DOC["buffers"]) and "images" not in DOC


def test_every_muscle_is_named_as_a_clinician_names_it():
    m = {x["id"]: x for x in X["muscles"]}
    assert len(m) == len(X["muscles"]) >= 70
    for x in m.values():
        assert x["name"] and x["origin"] and x["insertion"] and x["action"] and (x["nerve"] or x["cord"]), x["id"]
    # the heads and parts that a painted figure never tells apart
    assert {"pec_clav", "pec_stern", "delt_ant", "delt_mid", "delt_post", "trap_up", "trap_mid", "trap_low", "triceps_long", "triceps_lat", "triceps_med", "biceps_long", "biceps_short",
            "vast_lat", "vast_med", "vast_int", "rectus_fem", "bf_long", "bf_short", "gastroc_med", "gastroc_lat", "supraspinatus", "infraspinatus", "teres_minor", "subscapularis"} <= set(m)
    pieces = read(DOC["meshes"][0]["primitives"][0]["attributes"]["_PIECE"])
    drawn = {p[0] for p in pieces if p[1] == 0}
    assert drawn == set(range(len(m))), "every muscle in the list is there to be touched"


def test_the_shoulder_moves_as_it_was_measured():
    """Ludewig 2009, bone pins, twelve people: blade 39 up, 21 back, 2 out; clavicle 16 back, 6 up."""
    s = X["shoulder"]
    for k, want in (("blade turned up", 39), ("blade tipped back", 21), ("blade turned in", -2), ("clavicle back", 16), ("clavicle up", 6)):
        assert abs(s[k] - want) <= 2.5, (k, s[k])


def test_the_squat_is_deep_and_he_would_not_fall_over():
    e = X["angles"]["squat"]["end"]
    assert 105 <= e["knee"] <= 120 and abs(e["com over midfoot mm"]) < 5
    assert 100 <= X["angles"]["pushup"]["end"]["elbow"] <= 130 and X["angles"]["pushup"]["start"]["knee"] < 6


def test_both_sides_are_true_mirrors_and_every_vertex_is_held():
    sw = X["mirror"]
    names = [n["name"] for n in DOC["nodes"]]
    assert all(sw[sw[i]] == i for i in range(len(sw))) and all(names[i].replace("right", "left") == names[j].replace("right", "left") for i, j in enumerate(sw))
    w = read(DOC["meshes"][0]["primitives"][0]["attributes"]["WEIGHTS_0"])
    assert all(sum(x) == 255 for x in w)


def test_no_move_jumps():
    for a in DOC["animations"]:
        for c in a["channels"]:
            if c["target"]["path"] != "rotation":
                continue
            s = a["samplers"][c["sampler"]]
            q, t = read(s["output"]), [x[0] for x in read(s["input"])]
            for k in range(1, len(q)):
                dot = min(1.0, abs(sum(m * n for m, n in zip(q[k], q[k - 1], strict=True))) / math.hypot(*q[k]) / math.hypot(*q[k - 1]))
                speed = math.degrees(2 * math.acos(dot)) / (t[k] - t[k - 1])
                assert speed < 190, (a["name"], DOC["nodes"][c["target"]["node"]]["name"], speed)


def test_a_number_about_effort_always_has_its_study():
    ids = {x["id"] for x in X["muscles"]}
    for move, m in X["effort"].items():
        assert set(m) <= ids, move
        for k, v in m.items():
            assert not v or (0 < v["at"] <= 1 and v["from"] and v["url"].startswith("https://")), (move, k)
    assert not any(v for v in X["effort"]["press"].values()), "no study fits the band press yet, so nothing is claimed"


def test_the_credit_travels_with_him():
    line = "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"
    assert "BodyParts3D" in DOC["asset"]["copyright"] and "CC Attribution 4.0" in DOC["asset"]["copyright"]
    fig = json.loads((ROOT / "governance/immersive.json").read_text("utf-8"))["figures"][0]
    assert fig["credit"] == line and fig["licence"] == "CC-BY-4.0" and all((ROOT / f).is_file() for f in fig["files"])
    assert line in (ROOT / "THIRD-PARTY-NOTICES.md").read_text("utf-8")
    ops = (ROOT / "guiding-map/ops.js").read_text("utf-8")
    assert line.replace("©", "\\u00a9") in ops


def test_the_person_has_the_same_skeleton_names_and_moves():
    raw = (ROOT / "guiding-map/moves/3d/person.glb").read_bytes()
    d = json.loads(raw[20 : 20 + struct.unpack("<I", raw[12:16])[0]])
    assert len(raw) < 1_800_000, "everyone downloads him"
    assert [n["name"] for n in d["nodes"]] == [n["name"] for n in DOC["nodes"]]
    assert [(a["name"], d["accessors"][a["samplers"][0]["input"]]["max"]) for a in d["animations"]] == [(a["name"], DOC["accessors"][a["samplers"][0]["input"]]["max"]) for a in DOC["animations"]]
    assert d["extras"]["effort"] == X["effort"] and d["extras"]["muscles"] == X["muscles"]
    ops = (ROOT / "guiding-map/ops.js").read_text("utf-8")
    assert "Shows the body without skin" in ops and "var pro = !!w.pro;" in ops, "the bare body stays behind its notice"


def test_the_part_needs_nothing_of_the_app():
    js = (ROOT / "tools/anatomy/figure.js").read_text("utf-8")
    assert set(re.findall(r'from "([^"]+)"', (ROOT / "tools/anatomy/person.js").read_text("utf-8"))) == {"three", "./figure.js"}
    assert set(re.findall(r'from "([^"]+)"', js)) == {"three"} and not re.search(r"\b(localStorage|document\.|fetch\()", js)
