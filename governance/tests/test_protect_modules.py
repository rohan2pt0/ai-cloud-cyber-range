"""A module we bundled ourselves says `export` in the middle of a line; the published copy must know it for one (the living globe, 2026-12-29: the docs build
stopped on it). Every .js that a page loads as a module, or that another one imports, is recognised."""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
import pwa_protect  # noqa: E402


def test_a_bundled_module_is_known_for_one():
    assert pwa_protect.MODULE.search('var a=1;export{a as open,b as at};\n/*! licence */')
    assert pwa_protect.MODULE.search('function f(){return 1}export{f as station};')
    assert not pwa_protect.MODULE.search('var a={export:1};exports.b=2;// no export{here}')
    for d in ("wall", "presence", "clock"):
        for f in (ROOT / "guiding-map" / d).glob("*.js"):
            for name in re.findall(r'from "\./([a-z-]+\.js)"', f.read_text("utf-8")):
                assert pwa_protect.MODULE.search((f.parent / name).read_text("utf-8")), f"{d}/{name}"
