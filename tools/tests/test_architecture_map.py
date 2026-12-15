"""The architecture map (tools/architecture_map.py) is rebuilt from the repository, so it never drifts from the code.

Holds: every placeholder is filled; the counts equal the threat models; every open security item in the queue shows; the
version stamp is the build's; nothing is fetched from another site (it must open offline); the data cannot break out of
its <script>; the page is published next to the Life OS and kept in its offline cache; and changed diagrams are flagged.
"""
import importlib.util
import json
import pathlib
import re

REPO = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("architecture_map", REPO / "tools" / "architecture_map.py")
amap = importlib.util.module_from_spec(spec)
spec.loader.exec_module(amap)

BUILD = {"version": "9.9.9", "changes": 3, "commit": "abc1234", "date": "2026-12-03", "label": "v9.9.9+3 · abc1234",
         "repo": "example/repo"}


def _page(tmp_path):
    out = amap.build(tmp_path / "map.html", dict(BUILD))
    return out.read_text("utf-8")


def test_every_placeholder_is_filled_and_the_stamp_is_the_build(tmp_path):
    page = _page(tmp_path)
    assert "/*@" not in page
    k = json.loads(re.search(r"var K = (\{.*?\}), BUILD = ", page).group(1))
    b = json.loads(re.search(r"BUILD = (\{.*?\});", page).group(1))
    assert b["label"] == "v9.9.9+3 · abc1234" and b["commit"] == "abc1234"
    assert k["today"] == "2026-12-03" and k["monthEnd"] == "2026-12-31"


def test_the_counts_equal_the_threat_models():
    models = json.loads((REPO / "governance" / "threat-models.json").read_text("utf-8"))["models"]
    threats = [t for m in models.values() for t in m["threats"]]
    d = amap.compute(dict(BUILD))
    assert d["K"]["models"] == len(models) == len(d["SEC"]["H"]) == len(d["TM"])
    assert d["K"]["threats"] == len(threats)
    assert d["K"]["accepted"] == len(d["SEC"]["A"]) == sum(t["status"] == "accepted" for t in threats)
    assert d["K"]["mitigated"] == sum(t["status"] == "mitigated" for t in threats)
    assert [a[0] for a in d["SEC"]["A"]] == sorted(a[0] for a in d["SEC"]["A"])      # the register reads by review date


def test_every_open_security_item_in_the_queue_shows():
    items = json.loads((REPO / "governance" / "queue.json").read_text("utf-8"))["items"]
    want = {"queue: " + i["id"] for i in items if i.get("gate") == "security" and i.get("state") == "open"}
    have = {g[3] for g in amap.compute(dict(BUILD))["GAPS"]}
    assert want <= have


def test_every_sign_in_door_shows():
    services = json.loads((REPO / "governance" / "identity.json").read_text("utf-8"))["services"]
    d = amap.compute(dict(BUILD))
    assert [r[0] for r in d["IDS"]] == [s["name"] for s in services.values()]
    assert d["K"]["separate"] == sum(s.get("login") == "separate" for s in services.values())


def test_nothing_is_fetched_from_another_site(tmp_path):
    page = _page(tmp_path)
    assert not re.search(r'<(?:script|link|img|iframe)[^>]+(?:src|href)="https?://', page)
    assert "@import" not in page and "fonts.googleapis" not in page


def test_the_data_cannot_close_its_script():
    js = amap._js({"x": "</script><script>alert(1)</script><!--"})
    assert "</script" not in js and "<!--" not in js


def test_published_next_to_the_life_os_and_cached_offline(tmp_path):
    pub = (REPO / "tools" / "pwa_publish.py").read_text("utf-8")
    assert 'out / "app" / "map.html"' in pub
    assert '"./map.html"' in (REPO / "guiding-map" / "sw.js").read_text("utf-8")
    assert "guiding-map/map.html" in (REPO / ".gitignore").read_text("utf-8")


def test_changed_diagrams_are_flagged_not_shown_as_current(tmp_path, monkeypatch):
    doc = tmp_path / "138.md"
    doc.write_text("```mermaid\nflowchart LR\n a-->b\n```\n", "utf-8")
    drawn = tmp_path / "drawn.sha256"
    drawn.write_text(amap.diagrams_hash(doc) + "\n", "utf-8")
    monkeypatch.setattr(amap, "DOC138", doc)
    monkeypatch.setattr(amap, "DIAGRAMS_DRAWN", drawn)
    assert amap.compute(dict(BUILD))["BUILD"]["diagramsStale"] is False
    doc.write_text("```mermaid\nflowchart LR\n a-->c\n```\n", "utf-8")
    assert amap.compute(dict(BUILD))["BUILD"]["diagramsStale"] is True

