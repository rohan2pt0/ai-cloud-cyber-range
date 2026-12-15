"""The solid way back (principle glass-and-clarity, slice 2, owner 2026-12-08).
Every frosted-glass rule in the shared look (guiding-map/shared/lux.css) has a prefers-reduced-transparency fallback that
turns the blur off and puts the text on a solid surface, so a person who asks their device for less transparency reads
on something opaque. A dimming scrim stays a scrim, only deeper. Every page that builds the shared look in inherits it,
and the fitness ratchet (lifecycle/fitness.json glass_unfenced_baseline) is locked at the new, lower count.
"""
import importlib.util
import json
import pathlib
import re

REPO = pathlib.Path(__file__).resolve().parent.parent.parent
LUX = (REPO / "guiding-map" / "shared" / "lux.css").read_text("utf-8")
SCRIMS = {".sx-scrim", "#oskMore"}   # a dimming layer behind a sheet, never a surface that carries text


def _clarity():
    spec = importlib.util.spec_from_file_location("clarity", REPO / "lifecycle" / "clarity.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _block() -> str:
    m = re.search(r"/\* solid-way-back:start.*?\*/(.*?)/\* solid-way-back:end \*/", LUX, re.S)
    assert m, "lux.css carries the solid way back between its markers"
    return m.group(1)


def test_every_glass_rule_in_the_shared_look_has_a_solid_way_back():
    assert _clarity().glass_problems(LUX) == []


def test_the_way_back_is_solid_and_wins():
    b = _block()
    assert "prefers-reduced-transparency" in b
    rules = re.findall(r"([^{}]+)\{([^{}]*)\}", b.split("{", 1)[1])
    assert rules, "the block holds rules"
    for sel, body in rules:
        names = {s.strip() for s in sel.split(",")}
        assert "backdrop-filter:none!important" in body.replace(" ", ""), f"{sel.strip()[:60]}: blur off, and it wins"
        if names <= SCRIMS:
            a = re.search(r"rgba\([^)]*,\s*([0-9.]+)\)", body)
            assert a and float(a.group(1)) >= 0.7, f"{sel.strip()[:60]}: a deeper scrim with no blur"
            continue
        bg = re.search(r"background(?:-color)?:([^;!]+)", body)
        assert bg, f"{sel.strip()[:60]}: names its solid surface"
        v = bg.group(1).strip()
        assert v.startswith("#") or v.startswith("var(--sx-"), f"{sel.strip()[:60]}: an opaque colour or a solid token, not {v}"
        assert "background-image:none" in body.replace(" ", ""), f"{sel.strip()[:60]}: no sheen over the solid surface"


def test_the_ratchet_is_locked_at_the_new_count():
    clarity = _clarity()
    _, glass = clarity.totals(clarity.scan())
    base = json.loads((REPO / "lifecycle" / "fitness.json").read_text("utf-8"))["budgets"]["glass_unfenced_baseline"]
    assert glass == base, f"lower glass_unfenced_baseline to {glass}"
    assert base == 0, "every glass rule the estate ships has its solid way back"
