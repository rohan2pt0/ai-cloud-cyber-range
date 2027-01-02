#!/usr/bin/env python3
"""Fingerprints of our own code: proof of what existed when, and a fair test of whether other code was copied from it.

    ./securax copyproof seal [--out FILE]        one seal for the whole code: a sha256 of every file and one root over them all
    ./securax copyproof verify FILE              does this checkout still match a seal? (what changed, if anything)
    ./securax copyproof compare PATH [--json]    how much of PATH (a file, or a folder you unpacked) matches our code, and where
    ./securax copyproof newkey [--out FILE]      make the owner's secret mark key (kept in vault/ip/, never in the repository)
    ./securax copyproof mark FILE...             hide the owner's marks in a built page (the publish step does this; no key: no change)
    ./securax copyproof check PATH               does PATH carry the owner's marks, and from which version was it taken?
    ./securax copyproof check-url URL            the same for a website: fetch the page and its scripts, then check and compare
    ./securax copyproof search [--n 8]           ready-made searches (OSINT) for our own sentences on the public web
    ./securax copyproof watch                    the same on GitHub's code search, by itself every week; red when someone else has them

What it can and cannot do. It PROVES; it does not PREVENT: anyone who can read a public repository can copy it. A seal alone shows
that the files are unchanged; the date comes from whoever signs it (each release's seal gets GitHub's signed, public-log attestation).
A match is evidence for a person (and a lawyer) to read, never a verdict: both sides may share an open-source ancestor.

Three signals, from easy to hard to disguise:
  same words    runs of 30 tokens as written, comments and spacing ignored: a plain copy
  same shape    runs of 60 tokens with every name and value blanked: a copy with the names changed
  same phrases  our own sentences (40 characters or more inside the code): these survive renaming, reformatting and minifying
Marks: the last, invisible digits of some see-through colours (.18 becomes .1847: under 1%, no eye can tell). Which digits is decided by
the secret key, so only its holder can show that they are not chance. They carry nothing about a person, and nothing ever calls home: a
hidden beacon would spy on the people who trust the app. They survive minifying, not a rewrite of every colour. The public repository
shows how marks work, never which: they are added when the site is published.
The key makes itself (owner 2026-12-25: no laptop, no script): the first publish creates it and keeps it in the private settings of the
owner's own Cloudflare project, where only the account's owner and its publish step can read it. A key in COPY_MARK_KEY or in
vault/ip/ wins over that one.
Canaries: our own unusual sentences, a different handful each week, so there is no list to strip.
Standard library only, reads files as text and never runs them; only `watch`, `check-url` and the key store use the network. Limits: 5 MB a file, 20,000 files.
Exit codes: 0 done (compare: nothing notable), 1 seal does not match, 2 usage, 3 compare, check or watch: worth a person's look.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import hmac
import ipaddress
import json
import math
import os
import pathlib
import re
import secrets
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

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


# ---- marks: the owner's hidden signature in the published page ----
COLOUR = re.compile(r"rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*0?\.(\d{1,2})\s*\)")
MARKED = re.compile(r"rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*0?\.(\d{4})\s*\)")
MARKS, CHANCE = 48, 1 / 81          # how many colours carry one; two digits, neither of them zero
SURE = 1e-6                         # call it a mark only when chance would do this less than once in a million


def key_file() -> pathlib.Path:
    return pathlib.Path(os.environ.get("SECURAX_VAULT_DIR") or ROOT / "vault") / "ip" / "copy-mark.key"


def _cloudflare(body: dict | None = None) -> dict:
    """The production variables of the owner's own Pages project (or change them)."""
    url = f"https://api.cloudflare.com/client/v4/accounts/{os.environ['CF_ACCOUNT']}/pages/projects/{os.environ.get('CF_PROJECT', 'securax')}"
    req = urllib.request.Request(url, method="PATCH" if body else "GET", data=json.dumps(body).encode() if body else None,
                                 headers={"Authorization": f"Bearer {os.environ['CF_TOKEN']}", "Content-Type": "application/json", "User-Agent": "copyproof"})
    with urllib.request.urlopen(req, timeout=30) as r:  # noqa: S310 - a fixed https address
        d = json.load(r)
    if not d.get("success"):
        raise ValueError("the key store refused")
    return ((d["result"].get("deployment_configs") or {}).get("production") or {}).get("env_vars") or {}


def cloud_key(create: bool, store=_cloudflare, name: str = "COPY_MARK_KEY") -> str:
    """A key kept in the owner's Cloudflare project. Made only when the store answered and has none, and used only once read back.
    The variables already there are sent along unchanged, so making one can never lose another."""
    now = store()
    have = (now.get(name) or {}).get("value") or ""
    if have or not create:
        return have
    new = secrets.token_hex(32)
    store({"deployment_configs": {"production": {"env_vars": {**{k: v for k, v in now.items() if v and v.get("type") == "plain_text"},
                                                                 name: {"type": "plain_text", "value": new}}}}})
    after = store()
    kept = all((after.get(k) or {}).get("value") == v.get("value") for k, v in now.items() if v and v.get("type") == "plain_text")
    return new if kept and (after.get(name) or {}).get("value") == new else ""


def load_key(create: bool = False) -> bytes:
    k = os.environ.get("COPY_MARK_KEY", "").strip()
    if not k and key_file().is_file():
        k = key_file().read_text("utf-8").strip()
    if not k and os.environ.get("CF_TOKEN") and os.environ.get("CF_ACCOUNT"):
        k = cloud_key(create)
    if k and not re.fullmatch(r"[0-9a-f]{64}", k):
        raise ValueError("the mark key is not one that newkey made (64 hex characters)")
    return bytes.fromhex(k)


def _digits(key: bytes, what: str) -> str:
    n = int.from_bytes(hmac.new(key, what.encode(), hashlib.sha256).digest()[:8], "big") % 81
    return f"{n // 9 + 1}{n % 9 + 1}"


def _base(m: re.Match, alpha: str) -> str:
    return f"{int(m[1])},{int(m[2])},{int(m[3])},{alpha}"


def mark(text: str, key: bytes, commit: str) -> tuple[str, int]:
    """Two marks in three name the owner, one names the version. The same colour is changed everywhere, so nothing disagrees."""
    bases = sorted({_base(m, m[4].ljust(2, "0")) for m in COLOUR.finditer(text)},
                   key=lambda b: hmac.new(key, ("pick|" + b).encode(), hashlib.sha256).digest())[:MARKS]
    chosen = {b: _digits(key, (f"version|{commit[:12]}|" if i % 3 == 2 else "owner|") + b) for i, b in enumerate(bases)}

    def put(m: re.Match) -> str:
        b = _base(m, m[4].ljust(2, "0"))
        return f"rgba({m[1]},{m[2]},{m[3]},.{b.rsplit(',', 1)[1]}{chosen[b]})" if b in chosen else m[0]
    return COLOUR.sub(put, text), len(chosen)


def _odds(hits: int, n: int) -> float:
    """The chance of at least this many matches by luck alone."""
    return min(1.0, sum(math.comb(n, i) * CHANCE ** i * (1 - CHANCE) ** (n - i) for i in range(hits, n + 1))) if hits else 1.0


def check(path: pathlib.Path, key: bytes, commits: list[str]) -> dict:
    seen = {_base(m, m[4][:2]) + "|" + m[4][2:] for p in suspects(path) for m in MARKED.finditer(_read(p))}
    pairs = [s.rsplit("|", 1) for s in sorted(seen)]
    hits = sum(_digits(key, "owner|" + b) == d for b, d in pairs)
    best, version = 0, ""
    for c in commits:
        h = sum(_digits(key, f"version|{c[:12]}|" + b) == d for b, d in pairs)
        if h > best:
            best, version = h, c[:12]
    chance = _odds(hits, len(pairs))
    known = bool(version) and _odds(best, len(pairs)) * max(1, len(commits)) < SURE
    return {"looked_at": len(pairs), "owner_marks": hits, "chance": chance, "ours": chance < SURE, "version": version if known else ""}


# ---- canaries: our own sentences, looked for on the public web ----
GITHUB_MAX = 350_000        # GitHub's code search does not index larger files


def canaries(n: int, seed: str, small: bool, root: pathlib.Path = ROOT) -> list[str]:
    count: dict[str, int] = {}
    for f in our_files(root):
        p = root / f
        if "/tests/" in f or f.startswith("sandbox/") or (small and p.stat().st_size > GITHUB_MAX):
            continue
        for s in {re.sub(r"\s+", " ", x).strip() for x in re.findall(r"[A-Za-z][A-Za-z ,]{44,88}(?=[^A-Za-z ,])", _read(p))}:
            if s.count(" ") >= 7:
                count[s] = count.get(s, 0) + 1
    once = [s for s, c in count.items() if c == 1]
    return sorted(once, key=lambda s: hashlib.sha256((seed + s).encode()).digest())[:n]


def search_links(phrase: str) -> dict[str, str]:
    q = urllib.parse.quote(f'"{phrase}"')
    return {"Google": "https://www.google.com/search?q=" + q, "Bing": "https://www.bing.com/search?q=" + q,
            "GitHub": "https://github.com/search?type=code&q=" + q, "Live sites": "https://publicwww.com/websites/" + q + "/",
            "Public code": "https://sourcegraph.com/search?q=" + q}


def _github(phrase: str, token: str) -> list[str]:
    req = urllib.request.Request("https://api.github.com/search/code?per_page=50&q=" + urllib.parse.quote(f'"{phrase}"'),
                                 headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json", "User-Agent": "copyproof"})
    with urllib.request.urlopen(req, timeout=30) as r:  # noqa: S310 - a fixed https address
        return sorted({x["repository"]["full_name"] for x in json.load(r).get("items", [])})


def patient(ask, tries: int = 8, sleep=time.sleep):
    """Ask again when the search says "too many questions" (it did on the first real run, 2026-12-25), after as long as it asks for.
    Seven minutes were not enough on 2026-12-28, so the later waits are five minutes each."""
    def again(phrase: str) -> list[str]:
        for i in range(tries):
            try:
                return ask(phrase)
            except urllib.error.HTTPError as e:
                if e.code not in (403, 429) or i == tries - 1:
                    raise
                wait = e.headers.get("Retry-After", "") if e.headers else ""
                sleep(min(900, int(wait) + 1 if wait.isdigit() else 30 * (i + 1) if i < 3 else 300))
        return []
    return again


def watch(own: str, ask, n: int = 8, seed: str = "", pause: float = 20.0) -> dict:
    """Someone else's repositories holding our sentences. Our own repository must be found too, or the search did not really look.
    When the search stops answering, what it already said is kept: `looked` counts only the sentences it answered for."""
    found: dict[str, int] = {}
    control = looked = 0
    for i, s in enumerate(canaries(n, seed, small=True)):
        if i:
            time.sleep(pause)       # the search allows ten questions a minute
        try:
            repos = ask(s)
        except urllib.error.HTTPError as e:
            if e.code not in (403, 429) or not looked:
                raise
            break
        looked += 1
        for repo in repos:
            if repo.lower() == own.lower():
                control += 1
            else:
                found[repo] = found.get(repo, 0) + 1
    return {"looked": looked, "control": control, "found": dict(sorted(found.items(), key=lambda x: -x[1]))}


def _commits() -> list[str]:
    return subprocess.run(["git", "-C", str(ROOT), "log", "--all", "-3000", "--format=%H"], capture_output=True, text=True, check=False).stdout.split()


def _seal_again(p: pathlib.Path, text: str) -> str | None:
    """A mark changes a colour inside the page's own scripts, and the page's policy names each script by its fingerprint. So the policy is
    written again after the marks. Without this the browser refused the app's own program and every new visitor of the public copy met a
    dead form, from 29 December 2026 to 2 January 2027. None: the policy does not fit, so the page must stay as it was."""
    if "Content-Security-Policy" not in text:
        return text
    sys.path.insert(0, str(ROOT / "tools"))
    import pages_csp
    try:
        text = pages_csp.stamp(text, "/".join(p.parts[-2:]))
    except ValueError:
        return None
    return None if pages_csp.refused(text) else text


def _marks_cli(a: argparse.Namespace) -> int:
    if a.cmd == "newkey":
        out = pathlib.Path(a.out) if a.out else key_file()
        if out.exists():
            print(f"A key is already at {out}. It is kept: a new one could not recognise the marks made with it.")
            return 1
        out.parent.mkdir(parents=True, exist_ok=True)
        with open(os.open(out, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w", encoding="utf-8") as f:
            f.write(secrets.token_hex(32) + "\n")
        print(f"Mark key made: {out} (readable by you only). Keep a second copy with your other secrets; without it the marks prove nothing.")
        return 0
    try:
        key = load_key(create=a.cmd == "mark")
    except (OSError, ValueError, KeyError) as e:      # never the key itself in a message
        print(f"Cannot use the mark key ({type(e).__name__}). Nothing was changed.")
        return 1
    if a.cmd == "mark":
        if not key:
            print("No mark key: the page is published unmarked.")
            return 0
        commit = (os.environ.get("GITHUB_SHA") or (_commits() or [""])[0])
        for f in a.files:
            p = pathlib.Path(f)
            text, n = mark(p.read_text("utf-8"), key, commit)
            text = _seal_again(p, text)
            if text is None:
                print(f"{p.name}: not marked. Its safety policy could not be written again, and a page that opens is worth more than a mark.")
                continue
            p.write_text(text, "utf-8")
            print(f"{p.name}: marked." if n >= 12 else f"{p.name}: too few places for a mark that proves anything ({n}).")
        return 0
    if not key and a.cmd != "check-url":
        print(f"No mark key here. It belongs at {key_file()}.")
        return 1
    if a.cmd == "check-url":
        return _site_cli(a, key)
    p = pathlib.Path(a.path).expanduser()
    if not p.exists():
        print(f"Nothing at {p}. Give a file, or a folder you unpacked.")
        return 2
    r = check(p, key, _commits())
    if r["ours"]:
        print(f"It carries your marks: {r['owner_marks']} match. The chance of that by luck is about 1 in {1 / max(r['chance'], 1e-300):.0e}.")
        print(f"It was taken from version {r['version']}." if r["version"] else "The version could not be told.")
        return 3
    print(f"No marks found ({r['looked_at']} places looked at). That does not prove it is separate work: run compare as well.")
    return 0


# ---- a suspect website ----
def _public(url: str) -> str:
    """The address, if it is a public https one; never something inside a private network."""
    u = urllib.parse.urlsplit(url)
    if u.scheme != "https" or not u.hostname or u.username or u.port not in (None, 443):
        raise ValueError("give a normal https:// address")
    for x in socket.getaddrinfo(u.hostname, 443, type=socket.SOCK_STREAM):
        if not ipaddress.ip_address(x[4][0]).is_global:
            raise ValueError("that address is not on the public internet")
    return url


class _PublicOnly(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        _public(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def _get(url: str) -> tuple[str, str]:
    op = urllib.request.build_opener(_PublicOnly)
    with op.open(urllib.request.Request(_public(url), headers={"User-Agent": "Mozilla/5.0 (compatible; copyproof)"}), timeout=30) as r:
        return r.geturl(), r.read(MAX_BYTES).decode("utf-8", "replace")


def fetch_site(url: str, out: pathlib.Path, get=_get) -> int:
    """The page, and up to 20 scripts and styles from the same site. Saved as text; nothing in them is run."""
    home, page = get(url)
    (out / "page.html").write_text(page, "utf-8")
    n = 1
    links = re.findall(r"""<script[^>]+src=["']?([^"' >]+)|<link[^>]+href=["']?([^"' >]+\.css[^"' >]*)""", page, re.I)
    for a, b in links[:20]:
        full = urllib.parse.urljoin(home, a or b)
        if urllib.parse.urlsplit(full).hostname != urllib.parse.urlsplit(home).hostname:
            continue
        try:
            (out / f"part{n}{'.js' if a else '.css'}").write_text(get(full)[1], "utf-8")
            n += 1
        except (OSError, ValueError):
            continue
    return n


def _site_cli(a: argparse.Namespace, key: bytes) -> int:
    with tempfile.TemporaryDirectory() as d:
        try:
            n = fetch_site(a.url.strip(), pathlib.Path(d))
        except (OSError, ValueError) as e:
            print(f"NOT CHECKED: the site could not be read ({e if isinstance(e, ValueError) else type(e).__name__}).")
            return 1
        m, c = check(pathlib.Path(d), key, _commits()) if key else None, compare(pathlib.Path(d))
    print(f"Read {n} file(s) from the site.")
    print("Hidden marks: not checked, there is no key yet." if m is None else
          f"Hidden marks: YOURS, taken from version {m['version'] or 'unknown'}." if m["ours"] else "Hidden marks: none found.")
    print(f"Same words {c['same_words_pct']}%, same shape {c['same_shape_pct']}%, same phrases {c['same_phrases']}.")
    ours = c["notable"] or bool(m and m["ours"])
    print("This looks like your code. Save a dated copy (web.archive.org) before you write to anyone." if ours else "This looks like separate work.")
    return 3 if ours else 0


def _search_cli(a: argparse.Namespace) -> int:
    if a.cmd == "search":
        for s in canaries(a.n, secrets.token_hex(8), small=False):
            print(f'"{s}"')
            for name, url in search_links(s).items():
                print(f"    {name}: {url}")
        print("A page that is not yours and holds one of these: save it (web.archive.org keeps a dated copy), then run compare and check on it.")
        return 0
    token, own = os.environ.get("GITHUB_TOKEN", ""), os.environ.get("GITHUB_REPOSITORY", "")
    if not (token and own):
        print("NOT CHECKED: watch runs in the repository's weekly job. Here, use: ./securax copyproof search")
        return 1
    try:
        r = watch(own, patient(lambda s: _github(s, token)), seed="%d-%d" % dt.datetime.now(dt.timezone.utc).isocalendar()[:2])
    except (urllib.error.URLError, OSError, ValueError) as e:
        print(f"NOT CHECKED: GitHub's search did not answer ({e}).")
        return 1
    if r["found"]:
        print("Our sentences are in other repositories. Read them before acting; the licence allows many uses:")
        for repo, n in r["found"].items():
            print(f"  https://github.com/{repo}  ({n} of {r['looked']} sentences)")
        return 3
    if not r["control"]:
        print("NOT CHECKED: the search did not find even our own repository, so finding nobody else means nothing.")
        return 1
    print(f"Looked for {r['looked']} of our sentences: found only in our own repository.")
    return 0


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
    sub.add_parser("newkey").add_argument("--out")
    sub.add_parser("mark").add_argument("files", nargs="+")
    sub.add_parser("check").add_argument("path")
    sub.add_parser("check-url").add_argument("url")
    sub.add_parser("search").add_argument("--n", type=int, default=8)
    sub.add_parser("watch")
    a = ap.parse_args(argv)
    if a.cmd in ("newkey", "mark", "check", "check-url"):
        return _marks_cli(a)
    if a.cmd in ("search", "watch"):
        return _search_cli(a)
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
