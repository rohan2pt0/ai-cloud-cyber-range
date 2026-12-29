#!/usr/bin/env python3
"""Make the PUBLISHED apps harder to copy and possible to recognise. Sources and the committed files are never touched.

Copying a web app cannot be prevented: the browser must receive the code. This only makes a copy harder to read, traceable
and honest about itself. tools/pwa_publish.py calls it on the copies it has just made, before the page policies are written:

  - comments and whitespace go and local names are shortened (esbuild, one pinned version in tools/minify/; never top-level
    names or properties, no eval, no encrypted strings);
  - each HTML and JS file starts with a short copyright and licence notice carrying the build.
Third-party files (ocr/) are left exactly as they came. Nothing is personal, nothing tracks a visitor, no network call.
Without the minifier the readable files are published, and it says so; with SECURAX_REQUIRE_MINIFY=1 (the deploy
workflows) that is a failure instead. Standard library only, plus node and esbuild when they are there.
"""
from __future__ import annotations

import json
import pathlib
import re
import shutil
import subprocess

import pages_csp

ROOT = pathlib.Path(__file__).resolve().parent.parent
MINIFY_DIR = ROOT / "tools" / "minify"
APPS = pages_csp.APPS
MODULE = re.compile(r"^(?:import|export)\b|[;}]export\{[\w$ ,]+\};", re.M)   # the second: one built by esbuild, which says it in the middle of a line
THIRD_PARTY = ("ocr", "pdf", "write")   # not ours: never minified again, never stamped with our notice
_KEEP = re.compile(r"@license|@preserve|SPDX|copyright|©|licen[cs]e|^<!--!|^<!--\[if", re.I)
# a short font or library licence comment is kept although it is not written as /*!
_FONT = re.compile(r"/\*(?!!)(?:(?!/\*|\*/)[^\n]){0,200}?(?:Open Font License|OFL-1\.1)(?:(?!/\*|\*/)[^\n]){0,200}?\*/")


def holder() -> str:
    """The copyright line of LICENSE, the one place it lives."""
    for line in (ROOT / "LICENSE").read_text("utf-8").splitlines():
        if line.startswith("Copyright "):
            return line.strip()
    raise ValueError("LICENSE has no Copyright line")


def notice(info: dict) -> str:
    build = str(info.get("label") or info.get("commit") or "unknown").replace("--", "-").replace("*/", "")
    return f"{holder()} · FSL-1.1-MIT (see LICENSE) · copying to run a competing product is not allowed · build {build}"


def _script_type(attrs: str) -> str | None:
    """"js", "module", or None for a block that is not JavaScript (or lives elsewhere)."""
    if re.search(r"\bsrc\s*=", attrs, re.I):
        return None
    typ = re.search(r"\btype\s*=\s*[\"']?([^\"'\s>]+)", attrs, re.I)
    if not typ:
        return "js"
    t = typ.group(1).lower()
    return "module" if t == "module" else "js" if re.search(r"javascript|ecmascript", t) else None


def _blocks(html: str):
    """(match, "js"|"module"|"css"|"comment") for every part of a page this module may change."""
    for m in pages_csp._BLOCKS.finditer(html):
        if not m.group(1):
            yield m, "comment"
        elif m.group(1).lower() == "style":
            yield m, "css"
        else:
            kind = _script_type(m.group(2) or "")
            if kind:
                yield m, kind


def _job(name: str, kind: str, code: str) -> dict:
    return {"name": name, "kind": "css" if kind == "css" else "js", "module": kind == "module", "code": code}


def _kept_licences(code: str) -> str:
    return "".join("/*!" + c[2:] + "\n" for c in dict.fromkeys(_FONT.findall(code)))


def minify(jobs: list[dict]) -> list[str]:
    """Minify every job with the pinned esbuild. Raises RuntimeError with the reason; nothing is half done."""
    node = shutil.which("node")
    if not node:
        raise RuntimeError("node is not installed")
    if not (MINIFY_DIR / "node_modules" / "esbuild").is_dir():
        raise RuntimeError("the minifier is not installed (npm ci in tools/minify)")
    run = subprocess.run([node, str(MINIFY_DIR / "minify.js")], input=json.dumps(jobs), capture_output=True, encoding="utf-8", timeout=600)
    if run.returncode != 0:
        raise RuntimeError("minify failed: " + (run.stderr.strip()[:500] or f"exit {run.returncode}"))
    done = json.loads(run.stdout)
    return [_kept_licences(j["code"]) + c for j, c in zip(jobs, done, strict=True)]


def _files(out: pathlib.Path) -> list[pathlib.Path]:
    return [p for app in APPS for p in sorted((out / app).rglob("*"))
            if p.is_file() and p.suffix in (".html", ".js", ".css") and p.relative_to(out / app).parts[0] not in THIRD_PARTY and not p.name.startswith("scanic")]   # scan/ holds our page and its MIT library side by side


def _minify_tree(files: list[pathlib.Path], out: pathlib.Path) -> None:
    texts = {p: p.read_text("utf-8") for p in files}
    jobs: list[dict] = []
    for p, text in texts.items():
        rel = p.relative_to(out).as_posix()
        if p.suffix == ".html":
            jobs += [_job(f"{rel}#{i}", kind, m.group(3)) for i, (m, kind) in
                     enumerate((m, k) for m, k in _blocks(text) if k != "comment")]
        else:
            module = p.suffix == ".js" and MODULE.search(text)   # a file that imports is a module, and says so itself
            jobs.append(_job(rel, "module" if module else p.suffix[1:], text))
    done = iter(minify(jobs))   # every file is worked out before any is written
    for p, text in texts.items():
        if p.suffix != ".html":
            p.write_text(next(done), "utf-8", newline="\n")
            continue
        parts, last = [], 0
        for m, kind in _blocks(text):
            if kind == "comment":
                if _KEEP.search(m.group(0)):
                    continue
                parts.append(text[last:m.start()])
                last = m.end()
            else:
                parts.append(text[last:m.start(3)] + next(done).rstrip("\n"))
                last = m.end(3)
        p.write_text("".join(parts) + text[last:], "utf-8", newline="\n")


def _stamp(path: pathlib.Path, line: str) -> None:
    text = path.read_text("utf-8")
    if path.suffix == ".js":
        path.write_text(f"/*! {line} */\n{text}", "utf-8", newline="\n")
        return
    doctype = re.match(r"\s*<!doctype[^>]*>", text, re.I)   # after the doctype, before nothing the browser needs first
    at = doctype.end() if doctype else 0
    path.write_text(text[:at] + f"\n<!--! {line} -->" + text[at:], "utf-8", newline="\n")


def protect(out: pathlib.Path, info: dict, strict: bool = False) -> dict:
    """Protect the published copies under `out`. Returns {"minified", "why", "before", "after"} (bytes of our own files)."""
    files = _files(out)
    before = sum(p.stat().st_size for p in files)
    why = ""
    try:
        _minify_tree(files, out)
    except (RuntimeError, OSError, subprocess.TimeoutExpired) as e:
        if strict:
            raise RuntimeError(f"the published code could not be minified, so nothing is published readable: {e}") from e
        why = str(e)
    line = notice(info)
    for p in files:
        if p.suffix != ".css":
            _stamp(p, line)
    return {"minified": not why, "why": why, "before": before, "after": sum(p.stat().st_size for p in files)}
