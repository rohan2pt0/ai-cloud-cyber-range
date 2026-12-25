#!/usr/bin/env python3
"""Fingerprints of our own code: proof of what existed when, and a fair test of whether other code was copied from it.

    ./securax copyproof seal [--out FILE]        one seal for the whole code: a sha256 of every file and one root over them all
    ./securax copyproof verify FILE              does this checkout still match a seal? (what changed, if anything)
    ./securax copyproof compare PATH [--json]    how much of PATH (a file, or a folder you unpacked) matches our code, and where

What it can and cannot do. It PROVES; it does not PREVENT: anyone who can read a public repository can copy it. A seal alone shows
that the files are unchanged; the date comes from whoever signs it (each release's seal gets GitHub's signed, public-log attestation).
A match is evidence for a person (and a lawyer) to read, never a verdict: both sides may share an open-source ancestor.

Three signals, from easy to hard to disguise:
  same words    runs of 30 tokens as written, comments and spacing ignored: a plain copy
  same shape    runs of 60 tokens with every name and value blanked: a copy with the names changed
  same phrases  our own sentences (40 characters or more inside the code): these survive renaming, reformatting and minifying
Standard library only, offline, reads files as text and never runs them. Limits: 5 MB a file, 20,000 files.
Exit codes: 0 done (compare: nothing notable), 1 seal does not match, 2 usage, 3 compare: worth a person's look.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CODE = {".py", ".js", ".mjs", ".ts", ".tsx", ".jsx", ".sh", ".css", ".html", ".ps1"}
# not ours, or built from ours: a match there would prove nothing (or count twice)
SKIP = re.compile(r"(^|/)(node_modules|\.git|dist|ocr|vendor)/|\.min\.js$|(^|/)shared/qr\.js$|^guiding-map/(index\.html|vantage/)|^guiding-map/.*\.lock")
MAX_BYTES, MAX_FILES = 5_000_000, 20_000
WORDS_K, SHAPE_K, WINDOW = 30, 60, 16
TOKEN = re.compile(r"""/\*.*?\*/|//[^\n]*|\#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[A-Za-z_$][\w$]*|\d[\w.]*|[^\s\w]""", re.S)
PHRASE = re.compile(r"[A-Za-z][A-Za-z0-9 ,;:'()\u2019\u2014-]{39,}")
KEEP = set("if else for while return function def class import from try except catch finally with in not and or new var let const lambda yield async await raise throw switch case break continue".split())
NOTABLE = {"words": 5.0, "shape": 15.0, "phrases": 5}      # calibrated against unrelated code in the tests


def _h(text: str) -> int:
    return int.from_bytes(hashlib.blake2b(text.encode("utf-8", "replace"), digest_size=8).digest(), "big")


def tokens(text: str) -> list[str]:
    # '#' starts a comment in Python and shell but not in CSS or JS; dropping the rest of such a line on both sides stays fair
    return [t for t in TOKEN.findall(text) if not t.startswith(("//", "/*", "#"))]


def blank(token: str) -> str:
    if token[0] in "\"'":
        return "S"
    if token[0].isdigit():
        return "N"
    return token if token in KEEP or not (token[0].isalpha() or token[0] in "_$") else "V"


def winnow(toks: list[str], k: int) -> set[int]:
    """The chosen fingerprints of a token list (Schleimer, Wilkerson and Aiken, 2003): any shared run of k + WINDOW - 1 is found."""
    if len(toks) < k:
        return set()
    grams = [_h("\x00".join(toks[i:i + k])) for i in range(len(toks) - k + 1) if len(set(toks[i:i + k])) > 5]   # not a table of numbers
    if len(grams) <= WINDOW:
        return {min(grams)} if grams else set()
    return {min(grams[i:i + WINDOW]) for i in range(len(grams) - WINDOW + 1)}


def phrases(text: str) -> set[int]:
    return {_h(re.sub(r"\s+", " ", p).strip().lower()) for p in PHRASE.findall(text) if p.count(" ") >= 5}


def prints(text: str) -> dict[str, set[int]]:
    t = tokens(text)
    return {"words": winnow(t, WORDS_K), "shape": winnow([blank(x) for x in t], SHAPE_K), "phrases": phrases(text)}


def our_files(root: pathlib.Path = ROOT) -> list[str]:
    out = subprocess.run(["git", "-C", str(root), "ls-files", "-z"], capture_output=True, check=True).stdout.decode("utf-8", "replace")
    return sorted(f for f in out.split("\0") if f and pathlib.PurePosixPath(f).suffix in CODE and not SKIP.search(f))


def seal(root: pathlib.Path = ROOT) -> dict:
    files = {}
    for f in our_files(root):
        p = root / f
        if p.is_file() and not p.is_symlink():
            files[f] = hashlib.sha256(p.read_bytes()).hexdigest()
    root_hash = hashlib.sha256("".join(f"{h}  {f}\n" for f, h in sorted(files.items())).encode()).hexdigest()
    head = subprocess.run(["git", "-C", str(root), "log", "-1", "--format=%H %cI"], capture_output=True, text=True, check=False).stdout.split()
    return {"kind": "securax-code-seal", "version": 1, "commit": head[0] if head else "", "commit_date": head[1] if len(head) > 1 else "",
            "count": len(files), "root": root_hash, "files": files}


def verify(old: dict, root: pathlib.Path = ROOT) -> dict:
    if old.get("kind") != "securax-code-seal" or not isinstance(old.get("files"), dict):
        raise ValueError("that file is not a code seal")
    again = hashlib.sha256("".join(f"{h}  {f}\n" for f, h in sorted(old["files"].items())).encode()).hexdigest()
    if again != old.get("root"):
        raise ValueError("the seal itself was edited: its root does not match its own list")
    now = seal(root)["files"]
    was = old["files"]
    return {"changed": sorted(f for f in was if f in now and now[f] != was[f]), "missing": sorted(f for f in was if f not in now),
            "added": sorted(f for f in now if f not in was)}


def _read(p: pathlib.Path) -> str:
    try:
        return p.read_text("utf-8", "replace") if p.stat().st_size <= MAX_BYTES else ""
    except OSError:
        return ""


def suspects(path: pathlib.Path) -> list[pathlib.Path]:
    if path.is_file():
        return [path]
    out = []
    for p in sorted(path.rglob("*")):
        rel = p.relative_to(path).as_posix()
        if p.suffix in CODE and p.is_file() and not p.is_symlink() and not re.search(r"(^|/)(node_modules|\.git)/", rel):
            out.append(p)
            if len(out) >= MAX_FILES:
                break
    return out


def compare(path: pathlib.Path, root: pathlib.Path = ROOT) -> dict:
    index: dict[str, dict[int, str]] = {"words": {}, "shape": {}, "phrases": {}}
    for f in our_files(root):
        for kind, hs in prints(_read(root / f)).items():
            for h in hs:
                index[kind].setdefault(h, f)
    total = {"words": 0, "shape": 0, "phrases": 0}
    hit = {"words": 0, "shape": 0, "phrases": 0}
    pairs: dict[tuple[str, str], int] = {}
    files = suspects(path)
    for p in files:
        rel = p.name if path.is_file() else p.relative_to(path).as_posix()
        for kind, hs in prints(_read(p)).items():
            total[kind] += len(hs)
            for h in hs:
                ours = index[kind].get(h)
                if ours:
                    hit[kind] += 1
                    pairs[(rel, ours)] = pairs.get((rel, ours), 0) + 1
    pct = {k: round(100 * hit[k] / total[k], 1) if total[k] else 0.0 for k in ("words", "shape")}
    notable = pct["words"] >= NOTABLE["words"] or pct["shape"] >= NOTABLE["shape"] or hit["phrases"] >= NOTABLE["phrases"]
    top = sorted(pairs.items(), key=lambda x: (-x[1], x[0]))[:10]
    return {"files": len(files), "same_words_pct": pct["words"], "same_shape_pct": pct["shape"], "same_phrases": hit["phrases"],
            "notable": notable, "where": [{"theirs": a, "ours": b, "matches": n} for (a, b), n in top]}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="./securax copyproof", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("seal")
    s.add_argument("--out")
    v = sub.add_parser("verify")
    v.add_argument("file")
    c = sub.add_parser("compare")
    c.add_argument("path")
    c.add_argument("--json", action="store_true")
    a = ap.parse_args(argv)
    if a.cmd == "seal":
        r = seal()
        if a.out:
            pathlib.Path(a.out).write_text(json.dumps(r, indent=1) + "\n", "utf-8")
        print(f"Sealed {r['count']} code files at commit {r['commit'][:12]}.\nRoot fingerprint: {r['root']}" + (f"\nSaved to {a.out}" if a.out else ""))
        return 0
    if a.cmd == "verify":
        try:
            d = verify(json.loads(pathlib.Path(a.file).read_text("utf-8")))
        except (OSError, ValueError) as e:
            print(f"Cannot verify: {e}")
            return 1
        n = sum(len(x) for x in d.values())
        print("Every sealed file is unchanged." if not n else f"{len(d['changed'])} changed, {len(d['missing'])} missing, {len(d['added'])} added since the seal.")
        for kind, fs in d.items():
            for f in fs[:10]:
                print(f"  {kind}: {f}")
        return 1 if n else 0
    p = pathlib.Path(a.path).expanduser()
    if not p.exists():
        print(f"Nothing at {p}. Give a file, or a folder you unpacked.")
        return 2
    r = compare(p)
    if a.json:
        print(json.dumps(r, indent=1))
    else:
        print(f"Compared {r['files']} file(s) with our code.\n  Same words:   {r['same_words_pct']}%\n  Same shape:   {r['same_shape_pct']}% (names ignored)\n  Same phrases: {r['same_phrases']}")
        for w in r["where"]:
            print(f"    {w['theirs']}  <-  {w['ours']}  ({w['matches']} matches)")
        print("Worth a person's look: read the files above side by side, and check for a shared open-source ancestor first." if r["notable"]
              else "Nothing notable: this looks like separate work.")
    return 3 if r["notable"] else 0


if __name__ == "__main__":
    sys.exit(main())
