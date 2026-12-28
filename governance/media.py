#!/usr/bin/env python3
"""The Theatre: your own films, music, photos, audiobooks and books, streamed from your own machine to your own devices (doc 139).

    ./securax media                     where it is, what is in it, how much room is left
    ./securax media add FILE [--title T] [--kind film|music|spoken|photo|book] [--album A] [--artist A]
                                        add a file that is already on this machine (from a phone or a laptop, use the page's Add button)
    ./securax media serve               what `./securax up` runs in the background

Open it at https://YOUR-SERVER/watch/ on any device signed in to your private network, or at /theatre/ behind your own front door (doc 140), where
the passkey says who is asking and every device let in is the owner's. Nothing is fetched from anywhere else: no player library,
no service, no counting. This door listens on this machine only (127.0.0.1); Tailscale brings your devices to it and says who is asking. Anyone
signed in to your private network may watch and has their own list and their own place in each film; only the owner (the first person to open
it) may add, change or remove. A removed title waits 30 days in the bin. The original file is kept exactly as it came; a 1080p and a 720p
copy are made beside it when ffmpeg is on the machine, so a slow line still plays without stopping. Adding stops when less than 10 GB is
free. Standard library only.
"""
from __future__ import annotations

import argparse
import hashlib
import hmac
import json
import mimetypes
import os
import pathlib
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import online  # noqa: E402

PORT = 8138
ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ROOT / "guiding-map" / "theatre"
# The front door's own way in: a file on this machine, never a port. Outside the vault: a backup copies that folder whole, and cannot copy this.
SOCK = pathlib.Path.home() / ".securax" / "door-theatre" / "door.sock"
SPARE = 10 << 30                                       # never fill the disk the estate lives on
PIECE = 16 << 20                                       # one part of an upload; a dropped line loses at most this much
BIN_DAYS = 30
FILM = {".mp4", ".m4v", ".mov", ".mkv", ".webm"}
MUSIC = {".flac", ".wav", ".m4a", ".mp3", ".ogg", ".opus", ".aac", ".m4b"}
PHOTO = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}       # never .svg: it can carry a program
BOOK = {".pdf", ".epub"}
SOUND = ("music", "spoken")                            # a song, or something told: a podcast, an audiobook, a talk
TOLD = 25 * 60                                         # sound this long is taken as told, until the owner says otherwise
SUBS = {".srt", ".vtt"}
TYPES = {".mp4": "video/mp4", ".m4v": "video/mp4", ".mov": "video/quicktime", ".mkv": "video/x-matroska", ".webm": "video/webm", ".flac": "audio/flac",
         ".wav": "audio/wav", ".m4a": "audio/mp4", ".m4b": "audio/mp4", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".opus": "audio/ogg", ".aac": "audio/aac",
         ".vtt": "text/vtt; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".avif": "image/avif", ".pdf": "application/pdf", ".epub": "application/epub+zip", ".webp": "image/webp", ".png": "image/png", ".js": "text/javascript; charset=utf-8",
         ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2"}
ID = re.compile(r"^[a-z0-9][a-z0-9-]{0,59}$")
FILE = re.compile(r"^(subs/)?[A-Za-z0-9][A-Za-z0-9._-]{0,79}$")
LANG = re.compile(r"^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$")
TEXT = {"title": 120, "about": 600, "year": 12, "genre": 60, "album": 120, "artist": 120, "row": 60, "lyrics": 8000}
_LOCK = threading.RLock()


def home() -> pathlib.Path:
    return pathlib.Path(online.env_get("SECURAX_MEDIA_DIR") or pathlib.Path.home() / "SecuRAX-Media").expanduser()


def private_name() -> str:
    try:
        import synclink
        return synclink.tailscale_name() or ""
    except Exception:
        return ""


def write(path: pathlib.Path, doc) -> None:
    """Whole or not at all, readable by this user only."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".w")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False)
    os.replace(tmp, path)


def read(path: pathlib.Path, other):
    try:
        return json.loads(path.read_text("utf-8"))
    except (OSError, ValueError):
        return other


def kind_of(ext: str) -> str:
    return "film" if ext in FILM else "photo" if ext in PHOTO else "book" if ext in BOOK else "spoken" if ext == ".m4b" else "music" if ext in MUSIC else ""


def looks_right(src: pathlib.Path, ext: str) -> bool:
    """A picture or a book is what its name says: these are handed to the browser as they are."""
    with src.open("rb") as f:
        b = f.read(16)
    return {".pdf": b[:5] == b"%PDF-", ".epub": b[:4] == b"PK\x03\x04", ".jpg": b[:3] == b"\xff\xd8\xff", ".jpeg": b[:3] == b"\xff\xd8\xff", ".png": b[:8] == b"\x89PNG\r\n\x1a\n",
            ".gif": b[:4] == b"GIF8", ".webp": b[8:12] == b"WEBP", ".avif": b[4:8] == b"ftyp"}.get(ext, True)


def finished(t: float, d: float) -> bool:
    return bool(d and t > d - min(d * .05, 400))


def slug(text: str, taken=()) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:48] or "title-" + hashlib.sha256(text.encode()).hexdigest()[:8]
    n, out = 2, base
    while out in taken:
        out, n = f"{base}-{n}", n + 1
    return out


def clean(doc: dict) -> dict:
    """Only the fields we know, as plain short text: the page shows them as text, never as markup."""
    out = {k: re.sub(r"[\x00-\x08\x0b-\x1f]", "", str(doc[k])).strip()[:n] for k, n in TEXT.items() if isinstance(doc.get(k), (str, int))}
    if isinstance(doc.get("track"), int):
        out["track"] = max(0, min(999, doc["track"]))
    for k in ("chapters", "skip"):
        if isinstance(doc.get(k), list):
            out[k] = [[round(float(a), 2), str(b)[:80]] for a, b in doc[k][:60]] if k == "chapters" else [round(float(x), 2) for x in doc[k][:2]]
    return out


def to_vtt(raw: bytes) -> str:
    """Subtitles in the one form a browser reads. The times are rebuilt, and markup is dropped, so a file can carry nothing but words."""
    text = raw[:2_000_000].decode("utf-8-sig", "replace").replace("\r\n", "\n").replace("\r", "\n")
    out = ["WEBVTT", ""]
    clock = r"(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})"
    for block in re.split(r"\n\s*\n", text):
        rows = block.strip().split("\n")
        i = next((k for k, r in enumerate(rows) if re.match(rf"\s*{clock}\s*-->\s*{clock}", r)), None)
        if i is None:
            continue
        g = re.match(rf"\s*{clock}\s*-->\s*{clock}", rows[i]).groups()
        a, b = (f"{int(x[0] or 0):02d}:{int(x[1]):02d}:{x[2]}.{x[3].ljust(3, '0')}" for x in (g[:4], g[4:]))
        words = [re.sub(r"<[^>]*>|\{\\[^}]*\}", "", r).replace("&", "&amp;").replace("<", "&lt;").replace("-->", "→").strip() for r in rows[i + 1:]]
        if any(words):
            out += [f"{a} --> {b}", *[w for w in words if w], ""]
    return "\n".join(out)


class Library:
    def __init__(self, where: pathlib.Path | None = None):
        self.dir = where or home()
        for d in ("titles", "people", "in", "bin"):
            (self.dir / d).mkdir(parents=True, exist_ok=True)
        os.chmod(self.dir, 0o700)
        self.busy: dict[str, str] = {}

    # who
    def owner(self, login: str) -> bool:
        p = self.dir / "owner"
        login = login.strip().lower()
        if not login or len(login) > 200 or login == "tagged-devices":
            return False
        with _LOCK:
            if not p.exists():
                p.touch(mode=0o600)
                p.write_text(login + "\n", "utf-8")
            return hmac.compare_digest(p.read_text("utf-8").strip().encode(), login.encode())

    def owner_login(self) -> str:
        """Who a device at the front door is: the owner, by the name they first came with, so their list and places are the same either way in."""
        try:
            return (self.dir / "owner").read_text("utf-8").strip() or "front-door"
        except OSError:
            return "front-door"

    def _me(self, login: str) -> pathlib.Path:
        return self.dir / "people" / (hashlib.sha256(login.strip().lower().encode()).hexdigest()[:24] + ".json")

    def me(self, login: str) -> dict:
        return read(self._me(login), {"at": {}, "list": [], "loved": [], "plays": []})

    def keep(self, login: str, doc: dict) -> None:
        """A place in a film, a title on the list, a loved song: this person's own, kept small."""
        i = str(doc.get("id", ""))
        if not ID.match(i) or not (self.dir / "titles" / i).is_dir():
            raise ValueError("no such title")
        with _LOCK:
            m = self.me(login)
            if doc.get("do") == "at":
                t, d = float(doc.get("t", 0)), float(doc.get("d", 0))
                if not (0 <= t <= 1e6 and 0 <= d <= 1e6):
                    raise ValueError("not a time")
                m["at"][i] = {"t": round(t, 1), "d": round(d, 1), "w": int(time.time()), "done": finished(t, d)}
            elif doc.get("do") == "played":
                m["plays"] = ([i] + [x for x in m["plays"] if x != i])[:50]
            elif doc.get("do") in ("list", "loved"):
                was = [x for x in m[doc["do"]] if x != i]
                m[doc["do"]] = ([i] + was if doc.get("on") else was)[:500]
            elif doc.get("do") == "forget":
                m["at"].pop(i, None)
            else:
                raise ValueError("unknown")
            write(self._me(login), m)

    # what
    def titles(self) -> list[dict]:
        out = []
        for d in (self.dir / "titles").iterdir():
            t = read(d / "title.json", None)
            if not isinstance(t, dict) or not ID.match(d.name):
                continue
            files = {f.name: f.stat().st_size for f in d.iterdir() if f.is_file() and f.name != "title.json" and not f.name.startswith(".")}
            subs = sorted(f.stem for f in (d / "subs").glob("*.vtt")) if (d / "subs").is_dir() else []
            out.append({**t, "id": d.name, "files": files, "subs": subs, "busy": self.busy.get(d.name, "")})
        return sorted(out, key=lambda t: -t.get("added", 0))

    def take(self, src: pathlib.Path, name: str, doc: dict, move: bool = True) -> str:
        """A new title from a file. The original is never changed."""
        ext = pathlib.PurePath(name).suffix.lower()
        if ext in (".heic", ".heif"):
            raise ValueError("This kind of photo (HEIC) opens on few devices. On the iPhone, share it as a JPEG and add that.")
        if not (own := kind_of(ext)):
            raise ValueError("That kind of file cannot be opened here. Films: mp4, mov, mkv, webm. Sound: flac, wav, m4a, m4b, mp3, ogg. Photos: jpg, png, webp, gif, avif. Books: pdf, epub.")
        if not looks_right(src, ext):
            raise ValueError("That file is not what its name says, so it was not added.")
        info = clean(doc)
        info["kind"] = doc["kind"] if own in SOUND and doc.get("kind") in SOUND else own
        auto = not info.get("title")                    # until a person names it, the file's own words may
        info["title"] = info.get("title") or re.sub(r"[_\s]+", " ", pathlib.PurePath(name).stem).strip()[:120] or "Untitled"
        when = doc.get("when")
        info["when"] = int(when) if isinstance(when, (int, float)) and 0 < when < time.time() + 86400 else int(time.time())
        if doc.get("kind") in SOUND:
            info["said"] = True
        with _LOCK:
            i = slug(info["title"], {d.name for d in (self.dir / "titles").iterdir()})
            d = self.dir / "titles" / i
            d.mkdir()
        (shutil.move if move else shutil.copy2)(str(src), str(d / f"original{ext}"))
        write(d / "title.json", {**info, "added": int(time.time()), "original": f"original{ext}", "auto": auto})
        (FILMS if info["kind"] == "film" else QUICK).submit(self.prepare, i)
        return i

    def change(self, i: str, doc: dict) -> None:
        p = self.dir / "titles" / i / "title.json"
        if not ID.match(i) or not p.exists():
            raise ValueError("no such title")
        new = clean(doc)
        with _LOCK:
            was = read(p, {})
            if was.get("kind") in SOUND and doc.get("kind") in SOUND:
                new.update(kind=doc["kind"], said=True)
            write(p, {**was, **new, **({"auto": False} if "title" in new else {})})

    def change_all(self, ids, doc: dict) -> None:
        """One change to many at once: an album for the photos just added."""
        if not isinstance(ids, list) or not 0 < len(ids) <= 500 or "title" in doc or "kind" in doc:
            raise ValueError("not a request")
        for i in ids:
            self.change(str(i), doc)

    def subtitle(self, i: str, lang: str, raw: bytes) -> None:
        d = self.dir / "titles" / i
        if not ID.match(i) or not d.is_dir() or not LANG.match(lang):
            raise ValueError("no such title or language")
        text = to_vtt(raw)
        if "-->" not in text:
            raise ValueError("No subtitles were found in that file.")
        (d / "subs").mkdir(exist_ok=True)
        (d / "subs" / f"{lang}.vtt").write_text(text, "utf-8")

    def remove(self, i: str) -> None:
        d = self.dir / "titles" / i
        if not ID.match(i) or not d.is_dir():
            raise ValueError("no such title")
        d.rename(self.dir / "bin" / f"{int(time.time())}-{i}")

    def restore(self, i: str) -> None:
        back = sorted(x for x in (self.dir / "bin").iterdir() if x.name.split("-", 1)[-1] == i)
        if not ID.match(i) or not back or (self.dir / "titles" / i).exists():
            raise ValueError("nothing to bring back")
        back[-1].rename(self.dir / "titles" / i)

    def tidy(self) -> None:
        """The bin after 30 days, an unfinished upload after 7."""
        now = time.time()
        for x in (self.dir / "bin").iterdir():
            if x.name.split("-")[0].isdigit() and now - int(x.name.split("-")[0]) > BIN_DAYS * 86400:
                shutil.rmtree(x)
        for x in (self.dir / "in").iterdir():
            if x.is_file() and now - x.stat().st_mtime > 7 * 86400:
                x.unlink()

    def room(self) -> int:
        return max(0, shutil.disk_usage(self.dir).free - SPARE)

    # uploads: numbered parts of one file, so a dropped line goes on where it stopped
    def part(self, key: str, at: int, body: bytes) -> int:
        if not re.fullmatch(r"[0-9a-f]{32}", key):
            raise ValueError("not an upload")
        p = self.dir / "in" / key
        with _LOCK:
            have = p.stat().st_size if p.exists() else 0
            if at != have:                                  # the page asks again from here
                return have
            if len(body) > self.room():
                raise ValueError("There is not enough room on the machine. Remove something first.")
            with p.open("ab") as f:
                f.write(body)
            return have + len(body)

    # the lighter copies, the pictures
    def prepare(self, i: str) -> None:
        ff, fp = shutil.which("ffmpeg"), shutil.which("ffprobe")
        d = self.dir / "titles" / i
        t = read(d / "title.json", {})
        src = d / str(t.get("original", ""))
        if not (ff and fp and src.is_file()) or t.get("kind") == "book" or (t.get("kind") == "photo" and (d / "small.jpg").exists()):
            return
        with _WORK if t.get("kind") == "film" else _SOON:                                         # one at a time, at the lowest priority: the estate comes first
            def run(what: str, *args: str, limit: int = 6 * 3600) -> bool:
                self.busy[i] = what
                try:
                    return subprocess.run(["nice", "-n", "19", *args], stdin=subprocess.DEVNULL, capture_output=True, timeout=limit).returncode == 0
                except (OSError, subprocess.SubprocessError):
                    return False
            only = ["-protocol_whitelist", "file"]          # a file that names an address can make this machine open nothing
            try:
                p = subprocess.run([fp, "-v", "error", *only, "-show_entries", "format=duration:format_tags:stream=codec_type,codec_name,width,height,pix_fmt,sample_rate,bits_per_raw_sample:stream_tags:chapter=start_time:chapter_tags=title", "-show_chapters", "-of", "json", str(src)], capture_output=True, text=True, timeout=60)
                j = json.loads(p.stdout or "{}")
                v = next((s for s in j.get("streams", []) if s.get("codec_type") == "video"), {})
                a = next((s for s in j.get("streams", []) if s.get("codec_type") == "audio"), {})
                secs = float(j.get("format", {}).get("duration", 0) or 0)
                if t.get("kind") == "photo":
                    return self._photo(ff, fp, only, d, src, v, run)
                with _LOCK:
                    now = read(d / "title.json", t)
                    now.update(secs=round(secs, 1), w=v.get("width", 0), h=v.get("height", 0), vcodec=v.get("codec_name", ""), deep="10" in str(v.get("pix_fmt", "")),
                               acodec=a.get("codec_name", ""), rate=int(a.get("sample_rate", 0) or 0))
                    if now.get("kind") in SOUND:
                        now = {**now, **words_in(j, now)}
                        if not now.get("said"):
                            now["kind"] = "spoken" if src.suffix == ".m4b" or secs > TOLD else "music"
                    if len(j.get("chapters", [])) > 1 and not now.get("chapters"):
                        now.update(clean({"chapters": [[c.get("start_time", 0), c.get("tags", {}).get("title") or f"Part {k + 1}"] for k, c in enumerate(j["chapters"])]}))
                    write(d / "title.json", now)
                inp = [ff, "-v", "error", "-y", *only, "-i", str(src)]
                if t.get("kind") in SOUND:
                    if not (d / "stream.m4a").exists() and src.suffix not in (".m4a", ".m4b", ".mp3", ".aac"):
                        run("Making a lighter copy", *inp, "-vn", "-map_metadata", "-1", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(d / ".s.m4a")) and (d / ".s.m4a").rename(d / "stream.m4a")
                    if v and not (d / "cover.jpg").exists():
                        run("Taking the cover", *inp, "-an", "-frames:v", "1", "-vf", "scale=800:-2", str(d / "cover.jpg"), limit=120)
                    return
                if not v or not secs:
                    return
                shot = min(secs * .3, 60)
                if not (d / "wide.jpg").exists():
                    run("Taking a picture", ff, "-v", "error", "-y", *only, "-ss", f"{shot:.1f}", "-i", str(src), "-frames:v", "1", "-vf", "scale=1600:-2", "-q:v", "3", str(d / "wide.jpg"), limit=300)
                step = max(1., secs / 100)
                if not (d / "thumbs.jpg").exists():         # 100 small pictures on one sheet, for the time bar
                    run("Reading it", *inp, "-an", "-vf", f"fps=1/{step:.3f},scale=192:108:force_original_aspect_ratio=increase,crop=192:108,tile=10x10", "-frames:v", "1", "-q:v", "5", str(d / "thumbs.jpg"))
                    with _LOCK:
                        write(d / "title.json", {**read(d / "title.json", {}), "step": round(step, 3)})
                if not (d / "preview.mp4").exists():
                    run("Making the preview", ff, "-v", "error", "-y", *only, "-ss", f"{shot:.1f}", "-t", "14", "-i", str(src), "-an", "-vf", "scale=960:-2,format=yuv420p", "-c:v", "libx264", "-crf", "25", "-preset", "fast", "-movflags", "+faststart", str(d / "preview.mp4"), limit=1800)
                for h, crf, rate in ((1080, 19, "8M"), (720, 21, "3500k")):
                    if (d / f"{h}.mp4").exists() or (v.get("width", 0) <= h * 16 / 9 and v.get("codec_name") == "h264" and h == 1080):
                        continue
                    if run(f"Making the {h}p copy", *inp, "-map", "0:v:0", "-map", "0:a:0?", "-map_metadata", "-1", "-vf", f"scale='min({h * 16 // 9},iw)':-2,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", str(crf), "-maxrate", rate,
                           "-bufsize", "12M", "-g", "48", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(d / f".{h}.mp4"), limit=24 * 3600):
                        (d / f".{h}.mp4").rename(d / f"{h}.mp4")
            except (OSError, ValueError, subprocess.SubprocessError):
                pass
            finally:
                self.busy.pop(i, None)

    def _photo(self, ff: str, fp: str, only: list, d: pathlib.Path, src: pathlib.Path, v: dict, run) -> None:
        """A copy for the screen and a small one for the wall, turned the right way up and without the place it was taken."""
        if not v or v.get("width", 0) * v.get("height", 0) > 200_000_000:       # a small file can unpack into a picture that fills the memory
            return
        p = subprocess.run([fp, "-v", "error", *only, "-read_intervals", "%+#1", "-show_entries", "frame_tags=DateTimeOriginal,DateTime", "-of", "json", str(src)], capture_output=True, text=True, timeout=60)
        tags = next(iter(json.loads(p.stdout or "{}").get("frames", [])), {}).get("tags", {})
        try:
            taken = int(time.mktime(time.strptime(str(tags.get("DateTimeOriginal") or tags.get("DateTime") or "").strip(), "%Y:%m:%d %H:%M:%S")))
        except (ValueError, OverflowError):
            taken = 0
        with _LOCK:
            now = read(d / "title.json", {})
            now.update(w=v["width"], h=v["height"], **({"when": taken} if taken > 0 else {}))
            write(d / "title.json", now)
        for name, box, q in (("view", 2560, "2"), ("small", 640, "4")):
            if name == "view" and max(v["width"], v["height"]) <= box and src.stat().st_size < 3 << 20:
                continue                                    # light enough to show as it is
            if run("Making it ready", ff, "-v", "error", "-y", *only, "-i", str(src), "-frames:v", "1", "-map_metadata", "-1", "-vf", f"scale='min({box},iw)':'min({box},ih)':force_original_aspect_ratio=decrease", "-pix_fmt", "yuvj420p", "-q:v", q, str(d / f".{name}.jpg"), limit=120):
                (d / f".{name}.jpg").rename(d / f"{name}.jpg")


def words_in(j: dict, now: dict) -> dict:
    """What a sound file says about itself, only where no person has said it."""
    tags = {}
    for part in (*j.get("streams", []), j.get("format", {})):
        tags.update({str(k).lower(): x for k, x in (part.get("tags") or {}).items()})
    found = {"artist": tags.get("artist") or tags.get("album_artist"), "album": tags.get("album"), "genre": tags.get("genre"), "year": str(tags.get("date") or "")[:4]}
    if now.get("auto"):
        found["title"] = tags.get("title")
    if (n := re.match(r"\d+", str(tags.get("track") or ""))):
        found["track"] = int(n.group())
    return {k: x for k, x in clean({k: x for k, x in found.items() if x}).items() if x and (k == "title" or not now.get(k))}


_WORK, _SOON = threading.Lock(), threading.Lock()       # a film's copies take hours: photos and songs never wait behind them
FILMS, QUICK = ThreadPoolExecutor(1), ThreadPoolExecutor(1)


def make_server(lib: Library, port: int = PORT, name=private_name) -> ThreadingHTTPServer:
    class Door(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"
        server_version, sys_version = "Theatre", ""

        def log_message(self, *a):                          # what a person watches is written nowhere but their own list
            pass

        def _head(self, code: int, kind: str, size: int, **more: str) -> None:
            self.send_response(code)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(size))
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            # a book opens in the browser's own reader, which some browsers block when objects are refused; it may still load nothing and run nothing here
            self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'none'; frame-ancestors 'none'" if kind == "application/pdf" else "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
            for k, v in {"Cache-Control": "no-cache", **{k.replace("_", "-"): v for k, v in more.items()}}.items():
                self.send_header(k, v)
            self.end_headers()

        def _json(self, code: int, doc) -> None:
            b = json.dumps(doc, ensure_ascii=False).encode()
            self._head(code, "application/json", len(b), Cache_Control="no-store")
            if self.command != "HEAD":
                self.wfile.write(b)

        def _who(self) -> str:
            """The signed-in person, or "" (and a plain refusal is sent). Tailscale names the person; nothing else can reach this door."""
            if getattr(self.server, "front_door", False):       # only the front door's web server can open that file, and only after a passkey
                host = self.headers.get("Host", "").lower()
                if self.command not in ("GET", "HEAD") and (not host or self.headers.get("Origin", "").lower() != f"https://{host}"):
                    try:                                     # hear a short request out: refused with its words still arriving, the answer would be lost
                        self.connection.settimeout(5)
                        self.rfile.read(min(64_000, max(0, int(self.headers.get("Content-Length", "0")))))
                    except (OSError, ValueError):
                        pass
                    self.close_connection = True
                    self._json(403, {"error": "That did not come from this page."})
                    return ""
                return lib.owner_login()
            host, own = self.headers.get("Host", "").lower(), name()
            login = self.headers.get("Tailscale-User-Login", "").strip()
            origin = self.headers.get("Origin", "")
            if not own or host != own or not login or login == "tagged-devices":
                self._json(403, {"error": "Open this on your own server, signed in to your private network."})
                return ""
            if self.command not in ("GET", "HEAD") and origin != f"https://{own}":      # another site cannot act in your name
                self._json(403, {"error": "That did not come from this page."})
                return ""
            return login

        def _body(self, most: int) -> bytes:
            try:
                n = int(self.headers.get("Content-Length", ""))
            except ValueError:
                n = -1
            if not 0 <= n <= most:
                self.close_connection = True
                raise ValueError("too large")
            return self.rfile.read(n)

        def _file(self, p: pathlib.Path, cache: str = "no-cache", save: str = "") -> None:
            """A file, or the part of it that was asked for: what lets a film jump, and a download go on after a break."""
            try:
                f = p.open("rb")
            except OSError:
                return self._json(404, {"error": "Not here."})
            with f:
                st = os.fstat(f.fileno())
                size, tag = st.st_size, f'"{st.st_mtime_ns:x}-{st.st_size:x}"'
                a, b, code = 0, size - 1, 200
                m = re.fullmatch(r"bytes=(\d*)-(\d*)", self.headers.get("Range", ""))
                if m and (m.group(1) or m.group(2)) and self.headers.get("If-Range", tag) == tag:
                    a, b = (max(0, size - int(m.group(2))), size - 1) if not m.group(1) else (int(m.group(1)), min(size - 1, int(m.group(2) or size - 1)))
                    if a > b or a >= size:
                        return self._head(416, "text/plain", 0, Content_Range=f"bytes */{size}")
                    code = 206
                elif self.headers.get("If-None-Match") == tag:
                    self.send_response(304)
                    self.send_header("ETag", tag)
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                more = {"Accept_Ranges": "bytes", "ETag": tag, "Cache_Control": cache}
                if code == 206:
                    more["Content_Range"] = f"bytes {a}-{b}/{size}"
                if save:
                    more["Content_Disposition"] = "attachment; filename*=UTF-8''" + urllib.parse.quote(save, safe="")
                self._head(code, TYPES.get(p.suffix.lower()) or mimetypes.guess_type(p.name)[0] or "application/octet-stream", b - a + 1, **more)
                if self.command == "HEAD":
                    return
                f.seek(a)
                left = b - a + 1
                try:
                    while left > 0 and (chunk := f.read(min(1 << 18, left))):
                        self.wfile.write(chunk)
                        left -= len(chunk)
                except OSError:                             # the person closed the page or jumped elsewhere
                    self.close_connection = True

        def do_HEAD(self):
            self.do_GET()

        def do_GET(self):
            if not (who := self._who()):
                return
            u = urllib.parse.urlsplit(self.path)
            path = u.path
            if path == "/watch":
                self.send_response(301)
                self.send_header("Location", "/watch/")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            if path == "/watch/api/library":
                return self._json(200, {"titles": lib.titles(), "me": lib.me(who), "owner": lib.owner(who), "room": lib.room(), "makes": bool(shutil.which("ffmpeg"))})
            m = re.fullmatch(r"/watch/media/([^/]+)/(.+)", path)
            if m and ID.match(m.group(1)) and FILE.match(m.group(2)):
                f = lib.dir / "titles" / m.group(1) / m.group(2)
                if f.name == "title.json" or f.is_symlink():
                    return self._json(404, {"error": "Not here."})
                save = ""
                if u.query == "dl=1":
                    t = read(f.parent / "title.json", {}) if f.parent.name != "subs" else {}
                    save = re.sub(r'[\\/:*?"<>|\x00-\x1f]', "", str(t.get("title", f.stem))).strip() + ("" if f.stem in ("original", "stream", "view", "small") else f" {f.stem}p" if f.stem.isdigit() else "") + f.suffix
                return self._file(f, "private, max-age=86400", save)
            page = "index.html" if path == "/watch/" else path[7:] if path.startswith("/watch/") else ""
            if re.fullmatch(r"[a-z0-9-]+\.(html|js|css|svg|webmanifest|png|woff2)", page) and (PAGES / page).is_file():
                if page.endswith(".webmanifest") and getattr(self.server, "front_door", False):     # added to a home screen, it opens where it came from
                    b = (PAGES / page).read_bytes().replace(b'"/watch/"', b'"/theatre/"')
                    self._head(200, TYPES[".webmanifest"], len(b))
                    return self.wfile.write(b) if self.command != "HEAD" else None
                return self._file(PAGES / page)
            self._json(404, {"error": "Not here."})

        def do_PUT(self):
            """One part of an upload, or a subtitle file."""
            if not (who := self._who()):
                return
            try:
                if not lib.owner(who):
                    self.close_connection = True
                    return self._json(403, {"error": "Only the owner can add to the library."})
                u = urllib.parse.urlsplit(self.path)
                q = {k: v[0] for k, v in urllib.parse.parse_qs(u.query).items()}
                if u.path == "/watch/api/part":
                    return self._json(200, {"have": lib.part(q.get("key", ""), int(q.get("at", "0")), self._body(PIECE))})
                if u.path == "/watch/api/subtitle":
                    lib.subtitle(q.get("id", ""), q.get("lang", ""), self._body(2_000_000))
                    return self._json(200, {"ok": True})
                if u.path == "/watch/api/cover":
                    body, i = self._body(8 << 20), q.get("id", "")
                    kind = "jpg" if body[:3] == b"\xff\xd8\xff" else "png" if body[:8] == b"\x89PNG\r\n\x1a\n" else "webp" if body[8:12] == b"WEBP" else ""
                    d = lib.dir / "titles" / i
                    if not kind or not ID.match(i) or not d.is_dir():
                        raise ValueError("Choose a JPG, PNG or WebP picture.")
                    for old in d.glob("cover.*"):
                        old.unlink()
                    (d / f"cover.{kind}").write_bytes(body)
                    return self._json(200, {"ok": True})
                self._json(404, {"error": "Not here."})
            except ValueError as e:
                self._json(400, {"error": str(e)})

        def do_POST(self):
            if not (who := self._who()):
                return
            try:
                if self.headers.get("Content-Type", "").split(";")[0].strip() != "application/json":
                    self.close_connection = True
                    return self._json(415, {"error": "Send JSON."})
                doc = json.loads(self._body(64_000) or b"{}")
                if not isinstance(doc, dict):
                    raise ValueError("not a request")
                if self.path == "/watch/api/mine":
                    lib.keep(who, doc)
                    return self._json(200, {"ok": True})
                if not lib.owner(who):
                    return self._json(403, {"error": "Only the owner can change the library."})
                i = str(doc.get("id", ""))
                if self.path == "/watch/api/add":
                    key = str(doc.get("key", ""))
                    f = lib.dir / "in" / key
                    if not re.fullmatch(r"[0-9a-f]{32}", key) or not f.is_file() or f.stat().st_size != doc.get("size"):
                        raise ValueError("The upload is not complete.")
                    return self._json(200, {"id": lib.take(f, str(doc.get("name", "")), doc)})
                if self.path == "/watch/api/change":
                    lib.change_all(doc["ids"], {k: v for k, v in doc.items() if k != "ids"}) if "ids" in doc else lib.change(i, doc)
                elif self.path == "/watch/api/remove":
                    lib.remove(i)
                elif self.path == "/watch/api/restore":
                    lib.restore(i)
                else:
                    return self._json(404, {"error": "Not here."})
                self._json(200, {"ok": True})
            except (ValueError, TypeError) as e:
                self._json(400, {"error": str(e) if not isinstance(e, json.JSONDecodeError) else "not a request"})
            except OSError:
                self._json(500, {"error": "The machine could not write that. Is the disk full?"})

    class Server(ThreadingHTTPServer):
        daemon_threads = True
        request_queue_size = 64
    s = Server(("127.0.0.1", port), Door)
    s.handler = Door
    return s


class DoorServer(socketserver.ThreadingMixIn, socketserver.UnixStreamServer if hasattr(socketserver, "UnixStreamServer") else object):
    """The same Theatre for the front door, over a file instead of a port. The folder is the only thing the door's web server is given of this machine."""
    daemon_threads = True
    request_queue_size = 64
    front_door = True

    def get_request(self):
        c, _ = super().get_request()
        return c, ("front-door", 0)


def door_server(handler, sock: pathlib.Path | None = None) -> DoorServer | None:
    """None where such a file cannot be made (Windows, a very long path): the Theatre then opens over the private network only."""
    sock = sock or SOCK
    try:
        sock.parent.mkdir(parents=True, exist_ok=True)
        sock.parent.chmod(0o711)
        sock.unlink(missing_ok=True)
        s = DoorServer(str(sock), handler)
        sock.chmod(0o666)                               # the web server in its container is another user; no other person's account reaches into this home
        return s
    except (OSError, AttributeError, TypeError):
        return None


def range_door(sock: pathlib.Path | None = None) -> DoorServer | None:
    """The cyber range portal (doc 79) by the same way in: it was only ever open at the machine's own keyboard (owner 2026-12-29). A fault in it
    never touches the Theatre, and it runs no attack: the practice machines still need ./securax exercise lite up."""
    try:
        if str(ROOT) not in sys.path:
            sys.path.insert(0, str(ROOT))
        from exercise import portal
        d = door_server(portal.make_handler(portal.door_game(), door=True), sock or SOCK.with_name("range.sock"))
        if d:
            threading.Thread(target=d.serve_forever, daemon=True).start()
        return d
    except Exception as e:  # noqa: BLE001 - the Theatre opens whatever happens here
        print(f"(the cyber range did not start: {e})", file=sys.stderr)
        return None


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(prog="./securax media", description=__doc__.split("\n")[0])
    ap.add_argument("do", nargs="?", default="status", choices=["status", "add", "serve"])
    ap.add_argument("file", nargs="?")
    for k in ("title", "about", "album", "artist", "kind", "genre", "year"):
        ap.add_argument("--" + k)
    a = ap.parse_args(argv)
    lib = Library()
    if a.do == "serve":
        lib.tidy()
        for t in lib.titles():                              # a restart in the middle of a copy: pick it up again
            (FILMS if t.get("kind") == "film" else QUICK).submit(lib.prepare, t["id"])
        s = make_server(lib)
        if d := door_server(s.handler):
            threading.Thread(target=d.serve_forever, daemon=True).start()
        range_door()
        s.serve_forever()
    if a.do == "add":
        f = pathlib.Path(a.file or "").expanduser()
        if not a.file or not f.is_file():
            print("Give a film or a song that is on this machine:  ./securax media add ~/film.mp4")
            return 2
        if f.stat().st_size > lib.room():
            print("✗ There is not enough room: 10 GB always stays free.")
            return 1
        try:
            i = lib.take(f, f.name, {k: v for k, v in vars(a).items() if v and k not in ("do", "file")}, move=False)
        except ValueError as e:
            print(f"✗ {e}")
            return 1
        lib.prepare(i)
        print(f"✔ Added: {read(lib.dir / 'titles' / i / 'title.json', {}).get('title')}")
        return 0
    ts, own = lib.titles(), private_name()
    n = {k: sum(t.get("kind") == k for t in ts) for k in ("film", "music", "photo", "spoken", "book")}
    print(f"The Theatre: {n['film']} films, {n['music']} songs, {n['photo']} photos, {n['spoken']} to listen to, {n['book']} books, {lib.room() / 1e9:.0f} GB left to fill")
    print(f"  Open it: https://{own}/watch/" if own else "  It opens on your devices once this machine is on your private network:  ./securax phones --apply")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
