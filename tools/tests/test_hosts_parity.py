"""Both hosts serve every public door: a door missing on either host fails (no single point of failure)."""
import importlib.util
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("hosts_parity", ROOT / "tools" / "hosts_parity.py")
hp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hp)


def test_the_doors_include_the_ones_that_broke():
    for door in ("app/map.html", "app/hub.html", "portal/estate-map.html", "docs/"):
        assert door in hp.DOORS


def test_a_door_missing_on_one_host_is_named():
    bases = ["https://a.example/", "https://b.example/"]
    bad = hp.check(bases, fetch=lambda u: 404 if u == "https://a.example/app/map.html" else 200)
    assert bad == ["404  https://a.example/app/map.html"]
    assert hp.check(bases, fetch=lambda u: 200) == []
    assert hp.check(bases[:1], fetch=lambda u: 0) and "no answer" in hp.check(bases[:1], fetch=lambda u: 0)[0]


def test_both_hosts_come_from_brand_env():
    hs = hp.hosts()
    assert len(hs) == 2 and all(h.startswith("https://") and h.endswith("/") for h in hs)
