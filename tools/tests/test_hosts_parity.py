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


def test_every_phone_door_on_the_hub_is_checked_on_both_hosts():
    """A door the hosted hub shows (PHONE_DOORS) is fetched on both hosts, so its link can never break on one of them."""
    import posixpath
    import re

    hub = (ROOT / "guiding-map" / "hub.html").read_text("utf-8")
    block = re.search(r"var PHONE_DOORS = \[(.*?)\n  \];", hub, re.S).group(1)
    urls = re.findall(r'url:"([^"]+)"', block)
    assert "../assurance/" in urls                                    # the cyber range results (queue assurance-hub-link)
    for url in urls:
        door = posixpath.normpath(posixpath.join("app", url))         # the hub is served at app/hub.html on both hosts
        if url.endswith("/") or door.endswith("/index.html"):
            door = door.removesuffix("index.html").rstrip("/") + "/"   # a folder's door is the folder
        assert door in hp.DOORS, f"{url} (as {door}) is not checked on both hosts"
