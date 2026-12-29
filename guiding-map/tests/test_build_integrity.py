"""Build-integrity gate — catch the build.js $-replacement bug that duplicated the inlined
ops layer and leaked raw code as page text (jsdom tolerated it; Chromium did not).

Cheap static checks that run in the python CI job alongside the PII gate.
"""
import pathlib

GM = pathlib.Path(__file__).resolve().parents[1]


def test_ops_inlined_exactly_once():
    idx = (GM / "index.html").read_text(encoding="utf-8")
    # Distinctive symbols from the ops layer must appear exactly once. Duplication is the
    # signature of the old build.js bug (ops inserted twice, the second copy as raw text).
    for marker in ("function ensureGloss", "function guidesHTML", "window.gmAsk ="):
        assert idx.count(marker) == 1, f"'{marker}' appears {idx.count(marker)}x — build.js corruption?"


def test_no_premature_script_close():
    idx = (GM / "index.html").read_text(encoding="utf-8")
    # Base app (4) + inlined ops (1) + failsafe (1) + the boot veil in the head (1, 2026-12-01) + the sealed store first in
    # the head (1, vault.js, 2026-12-09), and one more added since: 9 today, no spare. A premature close (raw code leaking into the page) shows up
    # as extra </script> tokens.
    assert idx.count('<script id="gmVaultJs">') == 1, "the sealed store (vault.js) must be placed exactly once"
    assert idx.count("</script>") <= 9, f"{idx.count('</script>')} </script> tags — premature close / duplication?"


def test_ops_source_matches_inlined():
    # The committed index.html must contain the current ops.js (the drift guard proves equality
    # via `node build.js`; here we sanity-check the inline actually happened).
    ops = (GM / "ops.js").read_text(encoding="utf-8")
    idx = (GM / "index.html").read_text(encoding="utf-8")
    assert "window.gmGuideFilter" in ops and "window.gmGuideFilter" in idx


def test_version_badge_matches_VERSION_file():
    # The header badge once said "v13.0.2" (a hardcoded legacy string) while the product was 0.1.0.
    # build.js now stamps it from the repo's VERSION file; this fails if it ever drifts or is hardcoded.
    import re
    version = (GM.parent / "VERSION").read_text(encoding="utf-8").strip()
    idx = (GM / "index.html").read_text(encoding="utf-8")
    m = re.search(r'id="app_ver"[^>]*>(v[^<]*)</span>', idx)
    assert m, 'version badge (id="app_ver") missing from index.html'
    assert m.group(1) == f"v{version}", f"badge shows {m.group(1)} but VERSION is {version} — run `node build.js`"
    assert "v13.0" not in idx, "legacy hardcoded app version string is back"


def test_fresh_profile_never_renders_a_dangling_possessive():
    # A fresh install has no name yet: the title read "'s Life OS" (and, earlier, "My's Life OS").
    idx = (GM / "index.html").read_text(encoding="utf-8")
    assert 'var poss=fn?fn+"\'s":"My";' in idx
    assert 'fn+"\'s Life OS"' not in idx and 'fn+"\'s Life Operating System"' not in idx


def test_fonts_are_native_and_need_no_network():
    # An offline-first app must never block on, or depend on, a web font: a Google Fonts @import
    # left the display headings falling back to Times when the font didn't load. Type is now a
    # native system stack (SF / Segoe UI / Roboto), with hierarchy from weight + tracking.
    for page in ("index.html", "hub.html"):
        html = (GM / page).read_text(encoding="utf-8")
        assert "fonts.googleapis.com" not in html and "fonts.gstatic.com" not in html, \
            f"{page} loads a web font over the network — breaks offline; use the native --font-ui stack"
        assert "DM Serif Display" not in html, \
            f"{page} still references the DM Serif display face (fell back to Times offline)"
    idx = (GM / "index.html").read_text(encoding="utf-8")
    assert "--font-ui:" in idx and "var(--font-ui)" in idx, "the native font token must drive the UI type"
    # The one serif brand headline (Instrument Serif) is bundled as a data URI, not fetched — so it
    # renders offline and never falls back to Times. Its OFL licence must ride along in the repo.
    assert "@font-face" in idx and "data:font/woff2;base64," in idx, \
        "the serif brand face must be embedded as a data URI, not loaded over the network"
    assert (GM / "fonts" / "Instrument_Serif-OFL.txt").exists(), "bundled font must ship its OFL licence"


def test_command_center_rechecks_status_instead_of_one_snapshot():
    hub = (GM / "hub.html").read_text(encoding="utf-8")
    assert "setInterval(tick, 5000)" in hub, "status must be re-polled, or a slow-booting app stays red"
    assert ".dot.starting" in hub and ".dot.off" in hub


def test_a_page_cut_short_is_refused_and_never_written(tmp_path):
    """2026-12-29: a full disk cut index.html short while it was being built, and the next build kept the damaged ending as its own."""
    import subprocess
    idx = (GM / "index.html").read_text(encoding="utf-8")
    assert idx.rstrip().endswith("</html>") and "gmBootReload" in idx[idx.rindex("/* Failsafe"):], "the start-up safety net is not whole"
    for p in GM.iterdir():
        if p.name not in ("index.html", "build.js"):
            (tmp_path / p.name).symlink_to(p)
    (tmp_path / "build.js").write_text((GM / "build.js").read_text(encoding="utf-8"), encoding="utf-8")
    cut = idx[:idx.rindex("/* Failsafe") + 900]
    (tmp_path / "index.html").write_text(cut, encoding="utf-8")
    r = subprocess.run(["node", "build.js"], cwd=tmp_path, capture_output=True, text=True, timeout=60)
    assert r.returncode == 1 and "ends too early" in r.stderr, r.stdout[-300:] + r.stderr[-300:]
    assert (tmp_path / "index.html").read_text(encoding="utf-8") == cut
    src = (GM / "build.js").read_text(encoding="utf-8")
    assert src.count("fs.writeFileSync(") == 1 and "fs.renameSync(t, f)" in src, "every built file goes through put(): whole, or not at all"
