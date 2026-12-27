"""The Life OS and Vantage are published as static files (doc 130), so they open on any device with no machine of yours running.
The point of the test: the published copy must work from a SUBPATH (GitHub Pages serves a project at /<repo>/app/), install and
update by itself, and never carry tests or build sources. No network, no browser (the real-browser proof is in the PR)."""
import importlib.util
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("pwa_publish", ROOT / "tools" / "pwa_publish.py")
pp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pp)


def _publish(tmp_path):
    res = pp.publish(tmp_path)
    assert res["app"] == [] and res["vantage"] == [] and res["command"] == [], f"incomplete build: {res}"
    return res


def test_both_apps_are_published_with_everything_they_need(tmp_path):
    _publish(tmp_path)
    for name in ("index.html", "manifest.json", "sw.js", "icon-192.png", "icon-512.png", "build.json"):
        assert (tmp_path / "app" / name).is_file(), f"app/{name}"
        assert (tmp_path / "vantage" / name).is_file(), f"vantage/{name}"
    assert (tmp_path / "app" / "features.js").is_file()
    # the real Command Center and its manifest travel with the app (2026-12-03), so All Apps works from the static site
    assert (tmp_path / "app" / "hub.html").is_file() and (tmp_path / "app" / "hub.webmanifest").is_file()
    assert (tmp_path / "app" / "fonts").is_dir() and (tmp_path / "app" / "ocr").is_dir()
    # the Command Center door (doc 131): its own files, the Life OS's icons, and a build.json
    for name in ("index.html", "door.css", "guard.js", "door-logic.js", "door.js", "manifest.json", "sw.js", "icon-192.png", "icon-512.png", "build.json"):
        assert (tmp_path / "command" / name).is_file(), f"command/{name}"


def test_nothing_that_is_not_the_app_is_published(tmp_path):
    _publish(tmp_path)
    published = {p.relative_to(tmp_path).as_posix() for p in tmp_path.rglob("*") if p.is_file()}
    names = {pathlib.PurePosixPath(f).name for f in published}
    for bad in ("build.js", "package.json", "package-lock.json", "ops.js", ".env"):
        assert bad not in names, f"{bad} must not be published"            # exact names: build.json IS published, build.js is not
    for bad_dir in ("node_modules", "tests"):
        assert not any(bad_dir in pathlib.PurePosixPath(f).parts for f in published), f"{bad_dir}/ must not be published"


def test_the_build_json_carries_the_real_commit_so_devices_update_themselves(tmp_path):
    res = _publish(tmp_path)
    for sub in ("app", "vantage", "command"):
        b = json.loads((tmp_path / sub / "build.json").read_text("utf-8"))
        assert b["commit"] and re.fullmatch(r"[0-9a-f]{7,}", b["commit"]), b
        assert b == res["build"]
    # the service worker names its cache after this, so a new commit installs a new worker and drops the old cache
    assert "searchParams.get(\"b\")" in (tmp_path / "app" / "sw.js").read_text("utf-8")


def test_the_published_apps_work_from_a_subpath(tmp_path):
    """GitHub Pages serves a project site at /<repo>/app/, so nothing may point at the site root."""
    _publish(tmp_path)
    for sub in ("app", "vantage", "command"):
        html = (tmp_path / sub / "index.html").read_text("utf-8")
        rooted = re.findall(r'(?:src|href)="(/[^"]*)"', html)
        assert not rooted, f"{sub}/index.html has root-absolute references that break under a subpath: {rooted[:3]}"
        m = json.loads((tmp_path / sub / "manifest.json").read_text("utf-8"))
        assert not m["start_url"].startswith("/") and not m.get("scope", "./").startswith("/"), m
        for icon in m["icons"]:
            assert not icon["src"].startswith("/"), icon
            assert (tmp_path / sub / icon["src"]).is_file(), f"{sub}: manifest icon {icon['src']} missing"


def test_the_offline_shell_is_all_there(tmp_path):
    """Every file the service worker precaches must be published -- the Command Center and its manifest included, now that the
    site serves the real hub (2026-12-03)."""
    _publish(tmp_path)
    sw = (tmp_path / "app" / "sw.js").read_text("utf-8")
    shell = re.findall(r'"\./([^"]*)"', sw.split("const SHELL = [")[1].split("];")[0])
    missing = [f for f in shell if f and not (tmp_path / "app" / f).exists()]
    assert not missing, f"the offline shell names files that are not published: {missing}"


def test_the_door_offline_shell_is_all_there(tmp_path):
    _publish(tmp_path)
    sw = (tmp_path / "command" / "sw.js").read_text("utf-8")
    shell = re.findall(r'"\./([^"]*)"', sw.split("const SHELL = [")[1].split("];")[0])
    missing = [f for f in shell if f and not (tmp_path / "command" / f).exists()]
    assert not missing, f"the door's offline shell names files that are not published: {missing}"


def test_all_apps_is_the_real_command_center_served_statically(tmp_path):
    """Owner, 2026-12-03: the app's All Apps button must open the REAL Command Center, published as-is -- not a stub.
    Where no SecuRAX machine is behind the address a plain host 404s its /_up/ probes, and the page then tells the truth in
    phone mode (runtime proof: tests/test255.js and test_hub_on_phone.py); here we hold the publish itself."""
    _publish(tmp_path)
    published = (tmp_path / "app" / "hub.html").read_text("utf-8")
    sys.path.insert(0, str(ROOT / "tools"))
    import pages_csp  # the only change on the way out is its own policy and referrer tags (tools/pages_csp.py)
    unstamped = pages_csp._OLD_REF.sub("", pages_csp._OLD_CSP.sub("", published))
    assert unstamped == (ROOT / "guiding-map" / "hub.html").read_text("utf-8"), "the site publishes the real Command Center verbatim"
    assert 'href="hub.webmanifest"' in published, "the page links the manifest it ships"
    assert (tmp_path / "app" / "hub.webmanifest").is_file(), "the hub's manifest travels with it"


def test_all_apps_is_subpath_safe_and_has_no_dead_node_only_link(tmp_path):
    """GitHub Pages serves a project at /<repo>/app/, so nothing static may point at the site root, and the node-only cockpit
    must be set from script -- a static href would be a dead link the site's own linkcheck fails."""
    _publish(tmp_path)
    published = (tmp_path / "app" / "hub.html").read_text("utf-8")
    markup = re.sub(r"<script\b.*?</script>", "", published, flags=re.S | re.I)   # script strings are not links
    assert not re.findall(r'(?:src|href)="(/[^"]*)"', markup), "no root-absolute reference may break a subpath host"
    assert 'href="portal/cockpit.html"' not in markup, "the node-only cockpit is set from script, never a static dead href"
    m = json.loads((tmp_path / "app" / "hub.webmanifest").read_text("utf-8"))
    assert not m["id"].startswith("/") and not m["start_url"].startswith("/") and not m.get("scope", "./").startswith("/"), m


def test_all_apps_names_what_opens_and_what_needs_a_machine(tmp_path):
    """Phone mode (owner 2026-12-03): the page carries the five static doors and marks Chat and the full health check as
    needing your laptop or a VPS, keyed only on a 404 from /_up/ -- never a healthy node. test255.js holds the behaviour."""
    _publish(tmp_path)
    published = (tmp_path / "app" / "hub.html").read_text("utf-8")
    assert "function enterPhone()" in published, "the page can enter phone mode"
    assert "status === 404" in published, "phone mode keys only on a 404 from /_up/, never a healthy node"
    for door in ('"index.html"', '"../portal/cockpit.html"', '"../portal/index.html"', '"../vantage/index.html"', '"../docs/"', '"../command/"'):
        assert door in published, f"the door {door} is not in the page"
    assert "Needs your laptop or a VPS" in published, "what needs a machine is named, not left as a dead link"


def test_an_incomplete_app_build_is_refused(tmp_path, monkeypatch):
    # an empty guiding-map (no `node build.js` yet) must fail the build, never publish a broken app
    monkeypatch.setattr(pp, "GM", tmp_path / "empty-guiding-map")
    (tmp_path / "empty-guiding-map" / "vantage").mkdir(parents=True)
    assert pp.main([str(tmp_path / "site")]) == 1


def test_the_build_script_publishes_the_apps_and_git_ignores_the_output():
    build = (ROOT / "website" / "build.sh").read_text("utf-8")
    assert "tools/pwa_publish.py website" in build
    assert build.index("pwa_publish.py") < build.index("linkcheck.py"), "publish before the link check, so the check covers it"
    ignore = (ROOT / ".gitignore").read_text("utf-8")
    assert "website/app/" in ignore and "website/vantage/" in ignore and "website/command/" in ignore, "generated apps must stay out of git"
    docs = (ROOT / ".github" / "workflows" / "docs.yml").read_text("utf-8")
    assert docs.count('"guiding-map/**"') == 2, "a PWA change must republish the site (pull_request and push)"


def test_the_visual_tour_has_one_source():
    """Owner, 2026-11-25: the site carries the visual tour from its one source, website/explainer/index.html; nothing copies an
    old one over it. (The other public pages are reached from the tour and the docs, not from the Command Center's stub, gone 2026-12-03.)"""
    build = (ROOT / "website" / "build.sh").read_text("utf-8")
    assert (ROOT / "website" / "explainer" / "index.html").is_file() and "explainer" not in build
    assert not (ROOT / "portal" / "explainer.html").exists(), "the tour has one source, website/explainer/index.html"
    assert "/explainer/" in (ROOT / "website" / "_headers").read_text("utf-8") and "}}explainer/" in (ROOT / "website" / "sitemap.xml").read_text("utf-8")


def test_govern_lives_in_vantage_not_the_command_center(tmp_path):
    """Owner 2026-12-03: the on-device Govern page belongs to Vantage. It is published next to Vantage with its back link to
    Vantage, never as a Life OS file or a Command Center door, and Vantage's Govern card opens it even with no machine feed."""
    pp.publish(tmp_path)
    g = tmp_path / "vantage" / "govern.html"
    assert g.is_file() and 'href="hub.html"' not in g.read_text("utf-8")
    assert not (tmp_path / "app" / "govern.html").exists()
    hub = (ROOT / "guiding-map" / "hub.html").read_text("utf-8")
    assert 'url:"govern.html"' not in hub
    v = (ROOT / "guiding-map" / "vantage" / "index.html").read_text("utf-8")
    assert '<a class="primary" href="govern.html">' in v and "Mark your security maturity on this device" in v


def test_kit_editions_start_at_the_folder_so_a_redirecting_host_cannot_break_the_installed_app():
    # Cloudflare Pages answers /x/index.html with a 308 to /x/ and the worker refuses redirected pages (queue own-origin-hosting).
    sw = (ROOT / "guiding-map" / "kit" / "sw.js").read_text("utf-8")
    assert '"./index.html"' not in sw and 'caches.match("./")' in sw
    src = (ROOT / "governance" / "oskit.py").read_text("utf-8")
    assert '"start_url": "./"' in src and '"start_url": "./index.html"' not in src


def test_the_public_copy_is_marked_before_its_first_script_and_greets_a_first_visit_at_once(tmp_path):
    """2026-12-27: the mark sat under the title, below the opening's script, so every measuring tool met a dark empty screen."""
    _publish(tmp_path)
    page = (tmp_path / "app" / "index.html").read_text("utf-8")
    assert page.index('<meta name="securax-host" content="static">') < page.index("<script")
    assert 'class="first"' in page and "What you write stays on your own device." in page
    assert ".first{" in page and "animation" not in page.split("#gmOpen .first{", 1)[1].split("}", 1)[0], "there from the first picture, never faded in"
