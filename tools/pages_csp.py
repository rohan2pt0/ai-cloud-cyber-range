#!/usr/bin/env python3
"""Write a Content-Security-Policy into every published page (GitHub Pages sends no security headers).

  python3 tools/pages_csp.py DIR       stamp every .html under DIR/app, DIR/vantage and DIR/command
  python3 tools/pages_csp.py check DIR|PAGE|https://...   would each page run all of its own code? (the publish step asks before and after)

GitHub Pages cannot send HTTP headers, so the policy goes in a <meta http-equiv> tag, the only place a static host lets
us put one. For each page this module:
  - hashes (sha256) every inline <script> body, so script-src lists exactly the code we shipped and nothing injected later;
  - writes ONE policy tag right after <meta charset> (the charset must stay in the first 1024 bytes; the policy then comes
    before any script, style or link, which is what matters), plus a referrer policy;
  - keeps a page's own hand-written policy (the Command Center door) if it has one, since it is already stricter.

What a meta policy cannot do: frame-ancestors, report-uri and sandbox are ignored in meta, so clickjacking protection
waits for own-origin hosting with real headers (queue own-origin-hosting).

Every page is strict. The Life OS was the last one: until 2026-12-29 it had 325 inline handlers and kept 'unsafe-inline'; what its
buttons do is now plain text read by one listener (guiding-map/shared/do.js). Standard library only.
"""
from __future__ import annotations

import base64
import hashlib
import pathlib
import re
import sys

APPS = ("app", "vantage", "command")

# connect-src: who a page may talk to. Each named host is the feature that calls it.
CONNECT_HOSTS = {
    "https://graph.microsoft.com": "OneDrive backup and restore (Microsoft Graph)",
    "https://login.microsoftonline.com": "OneDrive sign-in, the token exchange",
    "https://*.sharepoint.com": "OneDrive file downloads (Graph hands back a download URL here)",
    "https://*.1drv.com": "OneDrive personal file downloads",
    "https://api.open-meteo.com": "the summit flag's weather",
}
# The person's OWN servers: the sync server, the push relay, the AI gateway and the estate's services. Their addresses
# are typed in by the person (a Tailscale name, a Cloudflare worker, a machine at home), so they cannot be listed ahead
# of time: TLS anywhere, plain only to this machine. Narrowing this needs a server that writes the person's own hosts
# into a header (own-origin-hosting).
CONNECT_OWN = ["https:", "wss:", "http://localhost:*", "http://127.0.0.1:*", "http://*.localhost:*",
               "ws://localhost:*", "ws://127.0.0.1:*", "ws://*.localhost:*"]

# Pages that run a compiled part from our own files (the scanner's page finder, the reader of papers). This allows WebAssembly only, never eval of text.
WASM = {"app/scan.html", "app/index.html"}

# One handler, word for word, on the published Life OS: it fetches the app's program again when the host has not got it yet (tools/pwa_publish.py split).
# Allowed by its fingerprint alone; the browser refuses every other handler.
RETRY = 'onerror="gmOpsLost()"'

# Pages that may not yet use a strict script-src, why, and the inline-handler ceiling. Empty since 2026-12-29, and it stays empty (the test holds it).
INTERIM: dict[str, dict] = {}

_BLOCKS = re.compile(r"<!--.*?-->|<(script|style)\b((?:[^>\"']|\"[^\"]*\"|'[^']*')*)>(.*?)</\1\s*>", re.S | re.I)   # a quoted ">" stays in the tag
_HEAD = re.compile(r"<head(?:\s[^>]*)?>", re.I)
_HTML = re.compile(r"<html(?:\s[^>]*)?>", re.I)
_CHARSET = re.compile(r"\s*<meta\s+charset=[\"']?[\w-]+[\"']?\s*/?>", re.I)
_OLD_CSP = re.compile(r"\n?[ \t]*<meta\b[^>]*http-equiv=[\"']Content-Security-Policy[\"'][^>]*>", re.I)   # attributes in any order
_CONTENT = re.compile(r"\bcontent=\"([^\"]*)\"", re.I)
_OLD_REF = re.compile(r"\n?[ \t]*<meta\s+name=[\"']referrer[\"'][^>]*>", re.I)
# An inline handler attribute, quoted or not, after a space, a slash or a quote; named events only, so `var one =` is not one.
HANDLER = re.compile(r"[\s/\"'\\]on(?:click|dblclick|change|input|beforeinput|submit|reset|load|error|toggle|focus|blur|focusin|focusout"
                     r"|key(?:down|up|press)|mouse\w+|pointer\w+|touch\w+|scroll|resize|drag\w*|drop|wheel|contextmenu|select"
                     r"|animation\w+|transition\w+|play|pause|ended|copy|cut|paste|invalid|search|hashchange|popstate|message)\s*=")


def _sha(body: str) -> str:
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode("utf-8")).digest()).decode() + "'"


def inline_scripts(html: str) -> list[str]:
    """The bodies of inline <script> elements, in order (external scripts and comments skipped)."""
    out = []
    for m in _BLOCKS.finditer(html):
        attrs = m.group(2) or ""
        typ = re.search(r"\btype\s*=\s*[\"']?([^\"'\s>]+)", attrs, re.I)
        data = typ and not re.search(r"javascript|ecmascript|module", typ.group(1), re.I)   # a JSON or data block never runs
        if m.group(1) and m.group(1).lower() == "script" and not re.search(r"\bsrc\s*=", attrs, re.I) and not data:
            out.append(m.group(3))
    return out


def script_hashes(html: str) -> list[str]:
    """The script-src hash source of every inline script, as the browser computes it (line endings normalised)."""
    return sorted({_sha(b.replace("\r\n", "\n").replace("\r", "\n")) for b in inline_scripts(html)})


def policy(rel: str, html: str) -> str:
    """The policy for one page. `rel` is its path under the published folder, like "vantage/index.html"."""
    if rel in INTERIM:
        # Interim: 'unsafe-inline' is ignored once any hash is listed, so the Life OS gets no hashes until it is strict.
        script = "'self' 'unsafe-inline' 'unsafe-eval'"
    else:
        script = " ".join(["'self'", *script_hashes(html)])
        if rel in WASM:
            script += " 'wasm-unsafe-eval'"
        if rel == "app/index.html" and RETRY in html:
            script += f" 'unsafe-hashes' {_sha('gmOpsLost()')}"
    return "; ".join([
        "default-src 'self'",
        f"script-src {script}",
        # Styles: every app builds <style> elements and style attributes at run time, so hashes cannot cover them, and a
        # hash would switch 'unsafe-inline' off. CSS cannot run code; its way to leak data (url() to a foreign host) is
        # closed by img-src and font-src below.
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "media-src 'self' blob:",    # Rest and sounds makes its own sound on the device and plays it from memory; no outside sound is allowed
        "font-src 'self' data:",
        "connect-src " + " ".join(["'self'", *CONNECT_HOSTS, *CONNECT_OWN]),
        "worker-src 'self' blob:",   # the on-device document reader (ocr/) starts its worker from a blob that loads our own file
        "manifest-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
    ])


def refused(html: str) -> list[str]:
    """The inline scripts the page's own policy would refuse to run, by their first words. Empty is the only good answer."""
    tag = _OLD_CSP.search(html)
    content = tag and _CONTENT.search(tag.group(0))
    rule = content and next((d for d in content.group(1).split(";") if d.strip().startswith("script-src ")), "")
    if not rule or "'unsafe-inline'" in rule and "'sha256-" not in rule:
        return []
    return [" ".join(b.split())[:60] for b in inline_scripts(html) if b.strip() and _sha(b.replace("\r\n", "\n").replace("\r", "\n")) not in rule]


def check(where: str) -> int:
    """`where`: a built folder, a page, or the https address of a published one. 1 when a page would refuse its own code."""
    if where.startswith("https://"):
        import urllib.request
        req = urllib.request.Request(where, headers={"User-Agent": "Mozilla/5.0 (SecuRAX page check)", "Cache-Control": "no-cache"})
        with urllib.request.urlopen(req, timeout=30) as r:  # noqa: S310 (https only, checked above)
            pages = {where: r.read().decode("utf-8")}
    else:
        root = pathlib.Path(where)
        pages = {str(f): f.read_text("utf-8") for f in ([root] if root.is_file() else sorted(f for a in APPS for f in (root / a).rglob("*.html")))}
    bad = {n: x for n, h in pages.items() if (x := refused(h))}
    for n, x in bad.items():
        print(f"{n}: {len(x)} of its own scripts would be refused, so it cannot start. The first: {x[0]}")
    if not pages:
        print(f"{where}: no page found")
    elif not bad:
        print(f"{len(pages)} page(s) may run all of their own code.")
    return 1 if bad or not pages else 0


def stamp(html: str, rel: str) -> str:
    """Return `html` with exactly one policy tag (and a referrer policy) at the top of <head>."""
    kept = _OLD_CSP.search(html)
    kept = kept and _CONTENT.search(kept.group(0))
    pol = kept.group(1) if kept and rel not in INTERIM and rel.startswith("command/") else None
    html = _OLD_REF.sub("", _OLD_CSP.sub("", html))
    pol = pol or policy(rel, html)   # hashes are taken after old tags are gone: removing a meta never changes a script body
    tags = (f'\n<meta http-equiv="Content-Security-Policy" content="{pol}">'
            '\n<meta name="referrer" content="strict-origin-when-cross-origin">')
    head = _HEAD.search(html) or _HTML.search(html)   # HTML5 lets a page leave out <head>: then right after <html>
    if not head:
        raise ValueError(f"{rel}: no <head> and no <html>")
    at = head.end()
    cs = _CHARSET.match(html, at)
    if cs:
        at = cs.end()
    before = html[:at]
    # The policy must land in the real <head>: never inside a comment, and before any script or style can run.
    if before.count("<!--") != before.count("-->") or re.search(r"<(script|style)\b", before, re.I):
        raise ValueError(f"{rel}: the first <head> is inside a comment or after code; the policy would not apply")
    return before + tags + html[at:]


def stamp_tree(out: pathlib.Path) -> list[str]:
    """Stamp every published page under `out`; return the relative paths stamped."""
    done = []
    for app in APPS:
        for page in sorted((out / app).rglob("*.html")):
            rel = page.relative_to(out).as_posix()
            page.write_text(stamp(page.read_text("utf-8"), rel), "utf-8", newline="\n")
            done.append(rel)
    return done


def main(argv: list[str]) -> int:
    if not argv:
        print(__doc__)
        return 2
    if argv[0] == "check":
        return max([check(w) for w in argv[1:]] or [2])
    for rel in stamp_tree(pathlib.Path(argv[0])):
        print(f"policy written: {rel}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
