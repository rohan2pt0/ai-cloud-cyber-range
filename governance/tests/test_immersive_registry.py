"""The immersive and body registry (governance/immersive.json, owner 2026-12-26): every claimed file exists and is a real 3D file, every licence is
one we may use, no library ships before its condition, every rail names what it needs, and every safety rule has a source."""

import json
import pathlib
import struct
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
REG = json.loads((ROOT / "governance" / "immersive.json").read_text("utf-8"))
OPEN = {"MIT", "Apache-2.0", "Unlicense", "BSD-3-Clause"}


def test_assets_are_real_life_size_and_light():
    for a in REG["assets"]:
        assert a["licence"].startswith("CC0")
        for f in a["files"]:
            p = ROOT / f
            assert p.stat().st_size < 1_600_000, f
            if f.endswith(".glb"):
                b = p.read_bytes()
                magic, version, length = struct.unpack("<4sII", b[:12])
                assert (magic, version, length) == (b"glTF", 2, len(b)), f
                doc = json.loads(b[20 : 20 + struct.unpack("<I", b[12:16])[0]])
                bones = {n.get("name") for n in doc["nodes"]}
                assert {"hips", "spine", "head", "leftUpperArm", "leftLowerArm", "leftHand", "rightUpperLeg", "rightLowerLeg", "rightFoot"} <= bones, f
                assert len(doc["animations"]) == 1 and doc["skins"], f
                assert not any("uri" in i for i in doc.get("images", []) + doc["buffers"]), f + " points outside itself"
            else:
                with zipfile.ZipFile(p) as z:
                    assert z.namelist()[0].endswith((".usd", ".usdc")), f
                    # Apple's viewer reads the parts in place: stored, never compressed
                    assert all(i.compress_type == zipfile.ZIP_STORED for i in z.infolist()), f


def test_nothing_ships_before_its_condition_and_licences_are_open():
    app = (ROOT / "guiding-map" / "index.html").read_text("utf-8")
    for x in REG["libraries"]:
        assert x["licence"] in OPEN and x["use"]
        assert x["ships"] is (x["name"] == "three"), x["name"]
    view = (ROOT / "guiding-map" / "moves" / "3d" / "view.js").read_text("utf-8")
    assert "SPDX-License-Identifier: MIT" in view and "Three.js Authors" in view  # its licence travels with it
    assert len(view) < 700_000 and "moves/3d/view.js" in app  # fetched when a move is opened, never part of the first load
    assert "mqtt.connect(" not in app
    assert "THREE.WebGLRenderer" not in app and "<model-viewer" not in app


def test_every_rail_says_what_it_needs_and_when():
    queue = json.dumps(json.loads((ROOT / "governance" / "queue.json").read_text("utf-8")))
    for r in REG["rails"]:
        assert r["speaks"] and r["now"] and r["needs"] and r["when"]
        assert r["queue"] is None or f'"id": "{r["queue"]}"' in queue, r["id"]


def test_every_safety_rule_has_a_source_and_no_medical_claim():
    for r in REG["rules"]:
        assert r["source"].startswith(("https://", "our own careful default")), r["rule"]
    assert "does not diagnose" in REG["not_a_medical_device"]


def test_the_athlete_keeps_his_skin_under_the_published_policy():
    """2026-12-26: live, he was a white statue. The page's policy allows a blob: picture but not a blob: fetch, and only the published page has it."""
    policy = (ROOT / "tools" / "pages_csp.py").read_text("utf-8")
    assert "blob:" in policy.split('"img-src')[1].split("\n")[0]
    for f in ("tools/figures/view3d.js", "guiding-map/moves/3d/view.js"):
        assert ".textureLoader=new" in (ROOT / f).read_text("utf-8").replace(" ", ""), f
