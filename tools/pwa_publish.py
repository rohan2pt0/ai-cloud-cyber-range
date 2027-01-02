#!/usr/bin/env python3
"""Publish the Life OS and Vantage PWAs as static files, so they have a home that is not one machine (doc 130).

The Life OS (the SecuRAX app) and Vantage (the CISO edition) are single-page, offline-first apps whose data lives on the device
(and in your own encrypted OneDrive copy, doc 72). They only ever needed somewhere to be LOADED from, and that was the laptop:
when it died, the app stopped. This copies the committed builds into the static site, where GitHub Pages (or any static host:
Cloudflare Pages, Netlify, S3) serves them with HTTPS, so they install on every device and update by themselves.

  python3 tools/pwa_publish.py [OUTDIR]       default: website   ->  OUTDIR/app/ (Life OS), OUTDIR/vantage/ (Vantage) and
                                              OUTDIR/command/ (the Command Center door, doc 131)

`website/build.sh` runs it, so the Pages deploy carries the apps with no extra step. It writes build.json from the real commit,
so the service worker's cache is renamed on every release and a device picks up the new build by itself. The command then
protects the published copies (tools/pwa_protect.py: minified, and marked with the licence and build). Copying a web app
cannot be prevented; a copy is only harder to read and recognisable.

Nothing personal is
published: the apps are already public in this repository, and a person's data never leaves their device unencrypted.
Standard library only.
"""
from __future__ import annotations

import hashlib
import importlib.util
import json
import os
import pathlib
import re
import shutil
import struct
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pages_csp  # noqa: E402  (a sibling module: tools/ is not a package)
import pwa_protect  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
GM = ROOT / "guiding-map"

# What each app needs at run time (an allowlist: tests, node_modules and build sources are never published).
LIFE_OS_FILES = ["index.html", "find.js", "hub.html", "hub.webmanifest", "manifest.json", "sw.js", "features.js", "story.html", "scan.html", "clock.html", "presence.html", "speak.js", "words-live.js", "hub-words.js", "remember.js", "book.js", "ways.js", "how.js", "studio/fit.js", "studio/film.js", "icon-192.png", "icon-512.png", "light-192.png", "light-512.png", "light-badge.png", "do-move.png", "do-mind.png", "do-family.png", "do-note.png", "first-light.webp", "first-night.webp", "first-glow.webp", "first-light.webm", "first-light-phone.webm", "first-light-phone.mp4", "first-light-lite.mp4", "first-light.mp3", "calendar.ics"]
LIFE_OS_DIRS = ["fonts", "ocr", "scan", "clock", "presence", "heart", "living", "wall", "pdf", "write", "moves", "story", "explore", "i18n/more", "i18n/thoughts"]                  # the font licence travels with the embedded font; ocr/ is the on-device document reader
VANTAGE_FILES = ["index.html", "manifest.json", "sw.js", "icon-192.png", "icon-512.png"]
COMMAND_FILES = ["index.html", "lux.css", "sans.woff2", "door.css", "guard.js", "way.js", "door-logic.js", "door.js", "health.js", "manifest.json", "sw.js"]   # its icons are the Life OS's: one copy in the repo
COMMAND_ICONS = ["icon-192.png", "icon-512.png"]


def _buildinfo() -> dict:
    spec = importlib.util.spec_from_file_location("securax_buildinfo", ROOT / "governance" / "buildinfo.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.info(ROOT)


def _second_host() -> str:
    """The second static host's address (brand.env SECOND_HOST_URL, or the environment): https only, else empty."""
    spec = importlib.util.spec_from_file_location("securax_config", ROOT / "governance" / "config.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    val = mod.values().get("SECOND_HOST_URL", "").strip()
    return val if val.startswith("https://") else ""


def _copy(src_dir: pathlib.Path, dst: pathlib.Path, files: list[str], dirs: list[str]) -> list[str]:
    dst.mkdir(parents=True, exist_ok=True)
    missing = []
    for name in files:
        s = src_dir / name
        if s.is_file():
            (dst / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(s, dst / name)
        else:
            missing.append(name)
    for name in dirs:
        s = src_dir / name
        if s.is_dir():
            if (dst / name).exists():
                shutil.rmtree(dst / name)
            shutil.copytree(s, dst / name, ignore=shutil.ignore_patterns("node_modules", "*.map", ".DS_Store"))
        else:
            missing.append(name + "/")
    return missing


STATIC = '<meta name="securax-host" content="static">'   # tells a page that no machine of ours is behind this address, so it does not ask for one
SPLIT_FROM = 400_000                                      # an inline script larger than this goes out as its own file


def _words_apart(code: str, folder: pathlib.Path) -> str:
    """Hindi, Marathi and Gujarati travel inside the one-file app so it reads them with no server. On the web they were a third of what every
    person fetched, whatever they read: there they become one file each, like the other languages, fetched by the person who reads them."""
    m, more = re.search(r"window\.GM_I18N\s*=\s*", code), re.search(r"window\.GM_I18N_MORE\s*=\s*(\[[^\]]*\])", code)
    if not m or not more:
        return code
    end = code.index("window.GM_I18N_MORE", m.end())
    try:
        words = json.loads(code[m.end():end].rstrip().rstrip(";,"))
    except ValueError:                                    # written another way by the minifier: nothing is lost, only not lighter
        return code
    folder.mkdir(parents=True, exist_ok=True)
    for lang, doc in words.items():
        (folder / f"{lang}.json").write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")), "utf-8")
    code = code[:more.start(1)] + json.dumps(sorted({*json.loads(more.group(1)), *words})) + code[more.end(1):]
    return code[:m.end()] + "{}" + code[len(code[:end].rstrip().rstrip(";,")):]


WORDS = re.compile(r"^window\.GM_(?:THOUGHTS|LEVERS|COUNCIL) = \{.*\};\n", re.M)   # every reader of these does without them until they come
PART = re.compile(r"/\* sx-part:([a-z]+) (\w+) \*/\n(.*?)/\* sx-part:end \*/\n", re.S)
# Until a part is here, its one door says so, fetches it and draws the screen again. It is kept for offline use with the program.
PART_JS = """window.gmPart=function(src){var asked;return function(){if(!asked){asked=1;var s=document.createElement("script");s.src=src;
s.onload=function(){if(window.renderAll)renderAll()};s.onerror=function(){asked=0;s.remove();var p=document.getElementById("gmPartSay");
if(p)p.textContent="This part is not on this device yet. Connect once and open it again."};document.head.appendChild(s)}
return '<div class="section active"><p id="gmPartSay" role="status">One moment\\u2026</p></div>'}};
"""


def _parts(app: pathlib.Path) -> list[str]:
    """A screen few people open every day goes out as a file of its own, fetched when it is opened, so the first download keeps its size limit
    (governance/web_quality.json). In ops.js it stands between `sx-part:NAME DOOR` and `sx-part:end`; the rest of the app may call only DOOR."""
    page, worker, names = app / "index.html", app / "sw.js", []
    if not page.is_file():
        return names
    html = page.read_text("utf-8")

    def out(m: re.Match) -> str:
        name, door, code = m.groups()
        code = code.replace("<\\/script", "</script")
        names.append(f"part-{name}.{hashlib.sha256(code.encode()).hexdigest()[:12]}.js")
        (app / names[-1]).write_text(code, "utf-8", newline="\n")
        return ("" if names[1:] else PART_JS) + f'window.{door}=window.gmPart("{names[-1]}");\n'

    html = PART.sub(out, html)
    assert "sx-part:" not in html, "an sx-part mark in ops.js has no matching end"

    # The thoughts of the day, the savings levers and the council's lists are only words: they arrive beside the program, in one file, and take their place by themselves.
    said = "".join(m[0] for m in WORDS.finditer(html))
    if said:
        names.append(f"part-thoughts.{hashlib.sha256(said.encode()).hexdigest()[:12]}.js")
        (app / names[-1]).write_text(said.replace("<\\/script", "</script"), "utf-8", newline="\n")
        load = ('(function(){var s=document.createElement("script");s.src="' + names[-1] + '";s.onload=function(){if(window.renderAll)renderAll()};document.head.appendChild(s)})();\n')
        first = WORDS.search(html).start()
        html = html[:first] + load + WORDS.sub("", html[first:])
    if names:
        page.write_text(html, "utf-8", newline="\n")
        w = worker.read_text("utf-8")
        assert w.count('"./hub.html"') == 1, "sw.js no longer lists ./hub.html: the parts would not be kept for offline use"
        worker.write_text(w.replace('"./hub.html"', "".join(f'"./{n}",' for n in names) + '"./hub.html"'), "utf-8", newline="\n")
    return names


def split(out: pathlib.Path) -> str:
    """The Life OS is one file on purpose (it opens from a disk, with no server). On the web that one file kept the screen empty until all of it
    had arrived: 7 seconds on a slow phone (measured 2026-12-27). So the published copy, and only that one, sends its program as a second file
    named after its content: the page shows at once, the program is kept for good and fetched again only when it changes. Returns its name."""
    page, worker = out / "app" / "index.html", out / "app" / "sw.js"
    if not page.is_file():
        return ""
    html = page.read_text("utf-8")
    big = max(re.finditer(r"<script>(.*?)</script>", html, re.S), key=lambda m: len(m.group(1)), default=None)
    if big is None or len(big.group(1)) < SPLIT_FROM:
        return ""
    code = big.group(1).replace("<\\/script", "</script")
    head = re.search(r"<!--!(.*?)-->", html[:2000], re.S)      # the licence notice travels with the program too
    code = (f"/*!{head.group(1)}*/\n" if head else "") + code
    name = f"ops.{hashlib.sha256(code.encode()).hexdigest()[:12]}.js"
    for old in (out / "app").glob("ops.*.js"):
        old.unlink()
    (out / "app" / name).write_text(code, "utf-8", newline="\n")
    # An old page can ask for a program the host no longer has, right after a new version; and for some seconds after a release a new page can be
    # served before its program has reached every place of the host (seen live 2026-12-28). The kept copy goes, and the page opens anew: at once, then
    # after 3, 6 and 12 seconds, then no more.
    lost = ("<script>window.gmOpsLost=function(){var n;try{n=+sessionStorage.gmLost||0;if(n>3)return;sessionStorage.gmLost=n+1}catch(e){return}"
            "var go=function(){setTimeout(function(){location.reload()},[0,3000,6000,12000][n])};!n&&window.caches?caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf('guiding-map-')===0})"
            ".map(function(n){return caches.delete(n)}))}).then(go,go):go()};"
            # the words of the language this device reads, asked for at once, so they are here when the program is
            "(function(){var l;try{l=JSON.parse(localStorage.getItem('gm_lang'))}catch(e){}l=l||String(navigator.language||'en').slice(0,2).toLowerCase();"
            f"if({json.dumps(sorted(x.stem for x in (out / 'app' / 'i18n' / 'more').glob('??.json')), separators=(',', ':'))}.indexOf(l)<0)return;"
            "var k=document.createElement('link');k.rel='preload';k.as='fetch';k.crossOrigin='anonymous';k.href='i18n/more/'+l+'.json';document.head.appendChild(k)})()</script>")
    html = html[:big.start()] + lost + f'<script src="{name}" onerror="gmOpsLost()"></script>' + html[big.end():]
    font = "" if "Open Font License" in html else "<!--! Google Sans Flex: SIL Open Font License 1.1 -->\n"
    page.write_text(html.replace("</title>", "</title>\n" + font + f'<link rel="preload" as="script" href="{name}" fetchpriority="high">', 1), "utf-8", newline="\n")
    if worker.is_file():
        w = worker.read_text("utf-8")
        assert w.count('"./hub.html"') == 1, "sw.js no longer lists ./hub.html: the program would not be kept for offline use"
        worker.write_text(w.replace('"./hub.html"', f'"./{name}","./hub.html"'), "utf-8", newline="\n")
    return name


def _rollout() -> dict:
    """How this version reaches people (governance/rollout.json, doc 141), with the moment it was made."""
    import subprocess
    r = json.loads((ROOT / "governance" / "rollout.json").read_text("utf-8"))
    try:
        at = int(subprocess.run(["git", "log", "-1", "--format=%ct"], cwd=ROOT, capture_output=True, text=True, check=True).stdout) * 1000
    except (OSError, ValueError, subprocess.CalledProcessError):
        at = 0                                               # no history here: nothing to spread over time
    return {"rollout": {"hours": r["hours"], "hold": r["hold"], "at": at}, "off": r["off"]}


def _name_contents(app: pathlib.Path) -> None:
    """kept.json: each offline file and the name of its content, so a device fetches only what changed. Last: of the bytes people get."""
    worker = (app / "sw.js").read_text("utf-8") if (app / "sw.js").is_file() else ""
    files = re.findall(r'"(\./[^"]*)"', worker.split("const SHELL", 1)[-1].split("];", 1)[0])
    names = {f: hashlib.sha256(p.read_bytes()).hexdigest()[:16] for f in files if (p := app / (f[2:] or "index.html")).is_file()}
    (app / "kept.json").write_text(json.dumps(names, indent=0) + "\n", "utf-8")


def _link_preview(out: pathlib.Path, host: str) -> None:
    """What a chat shows when the app's link is sent to someone: a picture and one line, not a bare address (2026-12-28). A preview needs a
    full web address, so it is written here, where the address is known; without one the page goes out as it was."""
    page = out / "app" / "index.html"
    if not host or not page.is_file():
        return
    image, text = host.rstrip("/") + "/shared/share.jpg", "Your goals, money, health and family in one calm app, kept on your own device."
    tags = "".join(f'<meta property="og:{k}" content="{v}">' for k, v in (("title", "SecuRAX"), ("description", text), ("type", "website"), ("url", host.rstrip("/") + "/app/"),
                                                                           ("image", image), ("image:width", "1200"), ("image:height", "630"))) + '<meta name="twitter:card" content="summary_large_image">'
    page.write_text(page.read_text("utf-8").replace("</title>", "</title>\n" + tags, 1), "utf-8", newline="\n")
    story = out / "app" / "story.html"
    if story.is_file():
        story.write_text(story.read_text("utf-8").replace('property="og:image" content="first-light.webp"', f'property="og:image" content="{image}"', 1), "utf-8", newline="\n")


def publish(out: pathlib.Path, protect: bool = False, strict: bool = False) -> dict:
    """Copy both apps under `out` and return {"app": [...missing], "vantage": [...missing], "build": {...}}.
    `protect` (what the command does) also minifies and marks the copies; `strict` fails instead of publishing them readable."""
    info = dict(_buildinfo(), second_host=_second_host(), **_rollout())
    result = {"app": _copy(GM, out / "app", LIFE_OS_FILES, LIFE_OS_DIRS),
              "vantage": _copy(GM / "vantage", out / "vantage", VANTAGE_FILES, []),
              "command": _copy(GM / "command", out / "command", COMMAND_FILES, []), "build": info}
    for icon in COMMAND_ICONS:
        if (GM / icon).is_file():
            shutil.copy2(GM / icon, out / "command" / icon)
        else:
            result["command"].append(icon)
    font = ROOT / "guiding-map" / "fonts" / "InstrumentSerif-Regular.woff2"   # the door's serif: one copy in the repo
    if font.is_file():
        shutil.copy2(font, out / "command" / "serif.woff2")
    else:
        result["command"].append("serif.woff2")
    # Govern belongs to Vantage (owner 2026-12-03): the on-device maturity page is published next to it, its back link
    # pointing at Vantage, and no longer as a Life OS or Command Center page.
    gov = GM / "govern.html"
    if gov.is_file():
        (out / "vantage" / "govern.html").write_text(gov.read_text("utf-8").replace('href="hub.html"', 'href="index.html"')
                                                     .replace('href="hub.webmanifest"', 'href="manifest.json"'), "utf-8")
    else:
        result["vantage"].append("govern.html")
    kev = GM / "kev.json"   # the list its "is it used by attackers?" box reads
    if kev.is_file():
        shutil.copy2(kev, out / "vantage" / "kev.json")
    else:
        result["vantage"].append("kev.json")
    for sub in ("app", "vantage", "command"):
        (out / sub / "build.json").write_text(json.dumps(info, indent=1) + "\n", "utf-8")
    try:   # the architecture map, rebuilt from the repository with this build's stamp (tools/architecture_map.py)
        spec = importlib.util.spec_from_file_location("securax_archmap", ROOT / "tools" / "architecture_map.py")
        amap = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(amap)
        amap.build(out / "app" / "map.html", info)
    except Exception as e:  # noqa: BLE001 - the apps still publish; the missing page is reported, never silent
        result["app"].append(f"map.html ({e})")
    if (GM / "icon-192.png").is_file():                      # every page is asked for this name by some browser: one small file instead of an error
        icon = (GM / "icon-192.png").read_bytes()
        (out / "favicon.ico").write_bytes(struct.pack("<HHHBBBBHHII", 0, 1, 1, 192, 192, 0, 0, 1, 32, len(icon), 22) + icon)
    for page in ("app/index.html", "app/presence.html", "vantage/index.html"):   # the Command Center goes out exactly as written: it knows a public copy by its policy tag
        p = out / page
        if p.is_file():
            # right after the character set, so it is there before the first script asks for it (it sat under the title, and every measuring tool met a blank opening)
            html, n = re.subn(r'(<meta charset="[^"]+"\s*/?>)', lambda m: m.group(1) + "\n" + STATIC + f'<meta name="securax-build" content="{info["commit"]}">\n', p.read_text("utf-8"), count=1, flags=re.I)
            assert n == 1, f"{page} names no character set"
            p.write_text(html, "utf-8", newline="\n")
    _link_preview(out, info["second_host"])
    if protect:   # before the policy: its hashes must be of the bytes the browser gets
        page = out / "app" / "index.html"
        if page.is_file():                                # before the minifier, which writes the words in its own way
            page.write_text(_words_apart(page.read_text("utf-8"), out / "app" / "i18n" / "more"), "utf-8", newline="\n")
        result["parts"] = _parts(out / "app")             # before it too: the minifier takes the marks away
        result["protect"] = pwa_protect.protect(out, info, strict)
        result["program"] = split(out)
    result["csp"] = pages_csp.stamp_tree(out)   # Pages sends no headers: each page carries its own policy (tools/pages_csp.py)
    _name_contents(out / "app")
    return result


MOVED_APPS = ("app", "vantage", "command")
# Pages that hold no person's data stay on the GitHub Pages copy too, so the second host serves every public door when the
# first is down (no single point of failure): the architecture map and the Command Center launcher (it keeps nothing on the device).
PUBLIC_KEEP = {"app": ("map.html", "hub.html", "hub-words.js", "words-live.js", "features.js", "story.html", "icon-192.png", "icon-512.png")}
MOVED_PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Moved</title><meta name="robots" content="noindex">
<noscript><meta http-equiv="refresh" content="0; url={target}"></noscript>
<style>body{{font:17px/1.5 system-ui,sans-serif;max-width:34em;margin:3em auto;padding:0 16px;color:#1c1c1e;background:#fff}}
a{{color:#0a58ca}}@media (prefers-color-scheme:dark){{body{{color:#f2f2f7;background:#111}}a{{color:#8ab4ff}}}}
#down{{display:none}}</style>
</head><body><p id="go">This app now lives at its own address, so your data does not share a browser origin with other sites.</p>
<p><a href="{target}">Open it at {target}</a></p>
<div id="down"><p><b>That address is not answering right now.</b> If you added the app to your home screen, open it from there:
it works offline with your data. Meanwhile these pages work here:</p>
<p><a href="{home}app/map.html">How SecuRAX is built</a> · <a href="{home}portal/estate-map.html">The estate map</a> · <a href="{home}docs/">Documentation</a></p></div>
<script>(function(){{var t={target_js}, done=false;
function go(){{if(done)return;done=true;location.replace(t+location.search+location.hash);}}
function down(){{if(done)return;done=true;document.getElementById("down").style.display="block";}}
setTimeout(down, 6000);
try{{fetch(t,{{mode:"no-cors",cache:"no-store"}}).then(go,down);}}catch(e){{go();}}}})();</script>
</body></html>
"""


def ghpages_copy(src: pathlib.Path, dst: pathlib.Path) -> list[str]:
    """Copy the built site to dst for GitHub Pages, with each app that holds a person's private data replaced by one page
    that sends them to the same app on SECOND_HOST_URL (queue own-origin-hosting). No worker or app file is left there,
    so a phone's old service worker for that path finds no sw.js and unregisters. Without a second host, copy unchanged.
    src is never modified. Returns the apps that were moved."""
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    host = _second_host()
    if not host:
        return []
    moved = []
    for sub in MOVED_APPS:
        if (dst / sub).is_dir():
            keep = {n: (dst / sub / n).read_bytes() for n in PUBLIC_KEEP.get(sub, ()) if (dst / sub / n).is_file()}
            shutil.rmtree(dst / sub)
            (dst / sub).mkdir()
            for n, data in keep.items():
                (dst / sub / n).write_bytes(data)
            target = host.rstrip("/") + "/" + sub + "/"
            (dst / sub / "index.html").write_text(MOVED_PAGE.format(target=target, target_js=json.dumps(target), home="../"), "utf-8")
            moved.append(sub)
    return moved


def main(argv: list[str]) -> int:
    if argv[:1] == ["ghpages"] and len(argv) == 3:              # ghpages SRC DST: the GitHub Pages copy, apps moved out
        moved = ghpages_copy(pathlib.Path(argv[1]), pathlib.Path(argv[2]))
        print("GitHub Pages copy: " + (f"moved {', '.join(moved)} to {_second_host()}" if moved else "no second host, copied unchanged"))
        return 0
    out = pathlib.Path(argv[0]) if argv else ROOT / "website"
    try:
        res = publish(out, protect=True, strict=os.environ.get("SECURAX_REQUIRE_MINIFY") == "1")
    except RuntimeError as e:
        print(f"✘ {e}")
        return 1
    bad = {k: v for k, v in res.items() if k in ("app", "vantage", "command") and v}
    if bad:
        print(f"✘ the app build is incomplete (run `node build.js` in guiding-map/): missing {bad}")
        return 1
    print(f"published the Life OS to {out / 'app'}, Vantage to {out / 'vantage'} and the Command Center door to {out / 'command'}  (build {res['build']['label']})")
    p = res["protect"]
    print(f"minified the published copies: {p['before']:,} -> {p['after']:,} bytes" if p["minified"]
          else f"⚠ the published code is READABLE (not minified): {p['why']}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
