"""Two installs on one phone are told apart by name, and each line of the press-and-hold menu by its own picture (owner 2027-01-02)."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW = (ROOT / "guiding-map/manifest.json").read_text("utf-8")
MAN = json.loads(RAW)


def test_the_own_machine_gives_its_own_name_and_the_public_copy_keeps_the_plain_one():
    conf = (ROOT / "local/compose/guiding-map.conf").read_text("utf-8")
    for a in ('"name": "SecuRAX"', '"short_name": "SecuRAX"'):
        assert RAW.count(a) == 1, "the words the server looks for are in the file, once"
        assert f"sub_filter '{a}' '{a.replace('SecuRAX', 'My SecuRAX')}';" in conf


def test_every_line_of_the_menu_has_its_own_picture_and_one_way_of_speaking():
    sc = MAN["shortcuts"]
    icons = [s["icons"][0]["src"] for s in sc]
    assert len(set(icons)) == len(sc) == 4 and not any("light" in i for i in icons)
    assert all(s["name"] == s["short_name"] and len(s["name"]) <= 12 for s in sc), "a phone shows either name, so both are the same"
    data = [(ROOT / "guiding-map" / i).read_bytes() for i in icons]
    assert len(set(data)) == 4 and all(d[:8] == b"\x89PNG\r\n\x1a\n" and int.from_bytes(d[16:20], "big") == 192 for d in data)
    pub = (ROOT / "tools/pwa_publish.py").read_text("utf-8")
    assert all(f'"{i}"' in pub for i in icons), "they are published too"
