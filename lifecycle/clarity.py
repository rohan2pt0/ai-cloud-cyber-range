#!/usr/bin/env python3
"""Glass and clarity, checked in the source (principle `glass-and-clarity`, doc spec docs/specs/glass-and-clarity.md).

    python3 -m lifecycle.clarity            list every finding, by file
    python3 -m lifecycle.clarity --json

Two rules a page we ship must keep, read straight from the files (no browser, seconds):
1. Pinch-zoom is never blocked. No viewport meta may say user-scalable=no (or 0), or a maximum-scale below 5
   (WCAG 2.2 SC 1.4.4 asks for 200%; Lighthouse flags anything under 5). This one is hard: zero, always.
2. Frosted glass always has a solid way back. Every rule that turns on backdrop-filter must be switched off inside a
   `prefers-reduced-transparency: reduce` block in the same file, by naming the same selector there or by one universal rule
   (`*`). People who ask their phone for less transparency, and old phones that cannot blur, then read on a solid surface.
   Findings here are a ratchet: the count only goes down (lifecycle/fitness.json `glass_unfenced_baseline`).
3. Glass on a page scene is the one dated exception (owner, 2026-12-22): the wide overview's sidebar and cards (and the floating top bar) are clear
   glass over the real sky (SXSky.vista), not only what floats. It is allowed only inside the scope `body.gm-glass` (1024 px and
   wider, the overview only, set by the frame in guiding-map/ops.js), and the frame alone turns it on. Any other surface that is
   not floating gets glass nowhere: a rule giving glass or the page scene to a listed surface outside that scope is a finding,
   and a hard one (zero, always).

The reading rules that need a real browser (body text 16 px or more on a 390 px phone, contrast, no sideways scroll) live in
guiding-map/tests/clarity_audit.py. Standard library only.
"""
from __future__ import annotations

import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
# where shipped pages and their CSS (or the code that writes it) live; tests and generated site copies are not shipped sources
SCOPES = ("guiding-map/", "website/", "portal/", "exercise/web/", "docs/stylesheets/", "governance/", "tools/", "app/", "vantage/")
KINDS = (".html", ".css", ".js", ".py")
SKIP = ("/tests/", "website/docs/", "/node_modules/", "lifecycle/clarity.py")
MIN_MAX_SCALE = 5.0

_VIEWPORT = re.compile(r"""name\s*=\s*\\?["']viewport\\?["'][^>]*?content\s*=\s*\\?["']([^"'\\]*)""", re.I)
_VIEWPORT2 = re.compile(r"""content\s*=\s*\\?["']([^"'\\]*)\\?["'][^>]*?name\s*=\s*\\?["']viewport""", re.I)
_RULE = re.compile(r"([^{}]*)\{([^{}]*)\}")
_ACTIVE = re.compile(r"(?<![-\w])backdrop-filter\s*:\s*(?!none\b)[^;}\"']+", re.I)


def shipped() -> list[str]:
    out = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True, check=False).stdout.split()
    return [f for f in out if f.startswith(SCOPES) and f.endswith(KINDS) and not any(s in f for s in SKIP)]


def zoom_problems(text: str) -> list[str]:
    """Each viewport meta in `text` that stops a person zooming in."""
    out = []
    for content in _VIEWPORT.findall(text) + _VIEWPORT2.findall(text):
        c = content.replace(" ", "").lower()
        if re.search(r"user-scalable=(no|0)\b", c):
            out.append(f"viewport blocks pinch-zoom ({content.strip()})")
        m = re.search(r"maximum-scale=([0-9.]+)", c)
        if m and float(m.group(1) or 0) < MIN_MAX_SCALE:
            out.append(f"viewport caps zoom at {m.group(1)}x (needs {MIN_MAX_SCALE:g}x or no cap)")
    return out


def _selectors(raw: str) -> list[str]:
    """Clean selectors out of CSS that may sit inside a JS or Python string ("...}\\n" + "sel{...")."""
    raw = raw.replace("\\n", "\n").replace("\\t", " ")
    raw = re.split(r"""["'`]\s*\+?\s*["'`]?|;|\*/|\n\s*\n""", raw)[-1]
    raw = re.sub(r"/\*.*?\*/", "", raw, flags=re.S)
    return [re.sub(r"\s+", " ", s).strip() for s in raw.split(",") if s.strip()]


def _reduced_blocks(text: str) -> list[str]:
    """The body of every @media block that names prefers-reduced-transparency:reduce."""
    out = []
    for m in re.finditer(r"prefers-reduced-transparency\s*:\s*reduce", text, re.I):
        i = text.find("{", m.end())
        if i < 0:
            continue
        depth, j = 0, i
        while j < len(text):
            depth += {"{": 1, "}": -1}.get(text[j], 0)
            if depth == 0:
                break
            j += 1
        out.append(text[i + 1:j])
    return out


def glass_problems(text: str) -> list[str]:
    """Each glass rule (a live backdrop-filter) in `text` with no reduced-transparency fallback for its selector."""
    fenced: set[str] = set()
    universal = False
    blocks = _reduced_blocks(text)
    for b in blocks:
        for sel, body in _RULE.findall(b):
            if re.search(r"backdrop-filter\s*:\s*none", body, re.I):
                names = _selectors(sel)
                fenced.update(names)
                universal |= any(n.split(" ")[-1].startswith("*") or n == "*" for n in names)
    inside = "".join(blocks)
    out = []
    for sel, body in _RULE.findall(text):
        if not _ACTIVE.search(body) or (inside and body in inside):
            continue
        if universal:
            continue
        missing = [s for s in _selectors(sel) if s not in fenced]
        if missing:
            out.append(f"glass on {', '.join(missing)[:80]} has no prefers-reduced-transparency fallback")
    return out


GLASS_PAGE = {"scope": "body.gm-glass", "since": "2026-12-22", "file": "guiding-map/shared/lux.css",
              "surfaces": (".sx-ov-card", ".sx-ov-area", ".sx-ov-hero", ".sx-side", "#gmSide", ".sx-scene-cv")}   # the top bar floats: it was glass already


def glass_page_problems(text: str, frame: str = "") -> list[str]:
    """Rule 3: glass (or the page scene) on a listed overview surface only inside `body.gm-glass`; the frame alone sets it."""
    out = []
    for sel, body in _RULE.findall(text):
        for one in _selectors(sel):
            flat = re.sub(r":not\([^)]*\)", "", one.replace(" > ", ">"))
            if not any(x in flat for x in GLASS_PAGE["surfaces"]):
                continue
            glassy = ("sx-glass" in flat and "sx-glass-on" not in flat) or _ACTIVE.search(body) or (".sx-scene-cv" in flat and re.search(r"display\s*:\s*block", body))
            if glassy and GLASS_PAGE["scope"] not in flat and "prefers-reduced" not in sel:
                out.append(f"glass on {one[:70]} outside {GLASS_PAGE['scope']} (the wide overview's exception only)")
    if frame and frame.count('classList.add("gm-glass")') != 1:
        out.append("body.gm-glass must be turned on in one place only: the wide frame in guiding-map/ops.js")
    return out


def scan(files: list[str] | None = None, read=None) -> dict[str, dict[str, list[str]]]:
    read = read or (lambda f: (ROOT / f).read_text("utf-8", errors="replace"))
    res: dict[str, dict[str, list[str]]] = {}
    for f in files if files is not None else shipped():
        try:
            t = read(f)
        except OSError:
            continue
        z, g = (zoom_problems(t), glass_problems(t) if "backdrop-filter" in t else [])
        if z or g:
            res[f] = {"zoom": z, "glass": g}
    return res


def totals(res: dict) -> tuple[int, int]:
    return sum(len(v["zoom"]) for v in res.values()), sum(len(v["glass"]) for v in res.values())


def main(argv: list[str] | None = None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    res = scan()
    if "--json" in argv:
        print(json.dumps(res, indent=1))
    else:
        for f, v in sorted(res.items()):
            for p in v["zoom"] + v["glass"]:
                print(f"{f}: {p}")
        z, g = totals(res)
        print(f"{z} zoom blocker(s) (must be 0); {g} glass rule(s) with no solid fallback (only goes down)")
    gp = glass_page_problems((ROOT / GLASS_PAGE["file"]).read_text("utf-8"), (ROOT / "guiding-map" / "ops.js").read_text("utf-8"))
    if "--json" not in argv:
        for p in gp:
            print(f"{GLASS_PAGE['file']}: {p}")
        print(f"{len(gp)} glass-on-a-scene rule(s) outside the wide overview (must be 0)")
    return 1 if totals(res)[0] or gp else 0


if __name__ == "__main__":
    sys.exit(main())
