"""The Theatre (owner, 2026-12-27): your own films and music from your own machine. A film must jump and a download must go on after a break; only the
owner changes the library; another site, another name or a crafted file gets nothing."""
import http.client
import json
import pathlib
import sys
import threading

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import media  # noqa: E402

OWN = "server-1.tail0000.ts.net"
ME = {"Host": OWN, "Tailscale-User-Login": "me@example.com"}
WRITE = {**ME, "Origin": f"https://{OWN}", "Content-Type": "application/json"}


@pytest.fixture
def door(tmp_path, monkeypatch):
    monkeypatch.setattr(media.shutil, "which", lambda n: None)
    monkeypatch.setattr(media.shutil, "disk_usage", lambda p: type("D", (), {"free": 1 << 40})())
    lib = media.Library(tmp_path / "m")
    s = media.make_server(lib, 0, name=lambda: OWN)
    threading.Thread(target=s.serve_forever, daemon=True).start()

    def ask(method, path, body=None, head=ME):
        c = http.client.HTTPConnection("127.0.0.1", s.server_port, timeout=5)
        c.request(method, path, body=json.dumps(body) if isinstance(body, dict) else body, headers=head)
        r = c.getresponse()
        out = r.status, dict(r.getheaders()), r.read()
        c.close()
        return out
    yield lib, ask
    s.shutdown()
    s.server_close()


def film(lib, tmp_path, name="My Film.mp4", data=bytes(range(256)) * 40):
    f = tmp_path / name
    f.write_bytes(data)
    return lib.take(f, name, {})


def test_nobody_without_a_name_on_the_private_network_gets_in(door, tmp_path):
    lib, ask = door
    i = film(lib, tmp_path)
    for head in ({"Host": OWN}, {**ME, "Tailscale-User-Login": "tagged-devices"}, {**ME, "Host": "evil.example.com"}, {**ME, "Host": "127.0.0.1"}):
        for path in ("/watch/", "/watch/api/library", f"/watch/media/{i}/original.mp4"):
            assert ask("GET", path, head=head)[0] == 403
    assert not (lib.dir / "owner").exists(), "a refused visitor never becomes the owner"


def test_a_film_can_jump_and_a_download_can_go_on(door, tmp_path):
    lib, ask = door
    i = film(lib, tmp_path)
    p, all_ = f"/watch/media/{i}/original.mp4", bytes(range(256)) * 40
    s, h, b = ask("GET", p)
    assert (s, b, h["Accept-Ranges"], h["Content-Type"]) == (200, all_, "bytes", "video/mp4")
    for ask_for, a, z in (("bytes=100-199", 100, 200), ("bytes=10000-", 10000, 10240), ("bytes=-5", 10235, 10240), ("bytes=0-99999999", 0, 10240)):
        s, r, b = ask("GET", p, head={**ME, "Range": ask_for})
        assert (s, b, r["Content-Range"]) == (206, all_[a:z], f"bytes {a}-{z - 1}/10240")
    assert ask("GET", p, head={**ME, "Range": "bytes=99999-"})[0] == 416
    assert ask("GET", p, head={**ME, "Range": "bytes=5-9", "If-Range": '"old"'})[0] == 200, "a changed file starts again"
    assert ask("GET", p, head={**ME, "If-None-Match": h["ETag"]})[0] == 304
    s, h, b = ask("HEAD", p + "?dl=1")
    assert s == 200 and b == b"" and h["Content-Disposition"] == "attachment; filename*=UTF-8''My%20Film.mp4"


def test_no_path_leads_out_of_the_library(door, tmp_path):
    lib, ask = door
    i = film(lib, tmp_path)
    (lib.dir / "titles" / i / "link.mp4").symlink_to("/etc/hostname")
    for path in (f"/watch/media/{i}/../../owner", f"/watch/media/{i}/..%2f..%2fowner", "/watch/media/../people/x", f"/watch/media/{i}/title.json", f"/watch/media/{i}/link.mp4", "/watch/../media.py", "/watch/%2e%2e/media.py", "/etc/passwd"):
        assert ask("GET", path)[0] == 404, path


def test_only_the_owner_changes_things_and_only_from_this_page(door, tmp_path):
    lib, ask = door
    i = film(lib, tmp_path)
    assert json.loads(ask("GET", "/watch/api/library")[2])["owner"] is True, "the first person is the owner"
    guest = {**WRITE, "Tailscale-User-Login": "guest@example.com"}
    assert json.loads(ask("GET", "/watch/api/library", head=guest)[2])["owner"] is False
    for path, body in (("change", {"id": i, "title": "x"}), ("remove", {"id": i}), ("restore", {"id": i}), ("add", {"key": "0" * 32})):
        assert ask("POST", "/watch/api/" + path, body, guest)[0] == 403
    assert ask("PUT", "/watch/api/part?key=" + "a" * 32 + "&at=0", b"x", guest)[0] == 403
    for head in (ME, {**WRITE, "Origin": "https://evil.example.com"}):
        assert ask("POST", "/watch/api/remove", {"id": i}, {**head, "Content-Type": "application/json"})[0] == 403
    assert ask("POST", "/watch/api/remove", {"id": i}, WRITE)[0] == 200 and not lib.titles()
    assert ask("POST", "/watch/api/restore", {"id": i}, WRITE)[0] == 200 and len(lib.titles()) == 1


def test_an_upload_goes_on_where_it_stopped(door):
    lib, ask = door
    k, u = "ab" * 16, "/watch/api/part?key=" + "ab" * 16 + "&at="
    assert json.loads(ask("PUT", u + "0", b"12345", WRITE)[2]) == {"have": 5}
    assert json.loads(ask("PUT", u + "0", b"12345", WRITE)[2]) == {"have": 5}, "sent twice, kept once"
    assert ask("POST", "/watch/api/add", {"key": k, "name": "a.mp4", "size": 9}, WRITE)[0] == 400, "not all here yet"
    assert json.loads(ask("PUT", u + "5", b"6789", WRITE)[2]) == {"have": 9}
    s, _, b = ask("POST", "/watch/api/add", {"key": k, "name": "../../A <b>Film.mp4", "size": 9}, WRITE)
    i = json.loads(b)["id"]
    assert s == 200 and media.ID.match(i) and (lib.dir / "titles" / i / "original.mp4").read_bytes() == b"123456789"
    assert ask("PUT", "/watch/api/part?key=../../x&at=0", b"x", WRITE)[0] == 400
    assert ask("POST", "/watch/api/add", {"key": k, "name": "run.sh", "size": 9}, WRITE)[0] == 400


def test_the_disk_is_never_filled(door, monkeypatch):
    lib, ask = door
    monkeypatch.setattr(media.shutil, "disk_usage", lambda p: type("D", (), {"free": media.SPARE + 3})())
    s, _, b = ask("PUT", "/watch/api/part?key=" + "cd" * 16 + "&at=0", b"12345", WRITE)
    assert s == 400 and b"not enough room" in b


def test_each_person_has_their_own_place_and_list(door, tmp_path):
    lib, ask = door
    i = film(lib, tmp_path)
    ask("GET", "/watch/api/library")
    guest = {**WRITE, "Tailscale-User-Login": "guest@example.com"}
    assert ask("POST", "/watch/api/mine", {"id": i, "do": "at", "t": 50, "d": 100}, WRITE)[0] == 200
    assert ask("POST", "/watch/api/mine", {"id": i, "do": "loved", "on": True}, guest)[0] == 200
    me, her = (json.loads(ask("GET", "/watch/api/library", head=x)[2])["me"] for x in (ME, guest))
    assert me["at"][i]["t"] == 50 and not me["loved"] and her["loved"] == [i] and not her["at"]
    assert not any("example.com" in f.name for f in (lib.dir / "people").iterdir())
    for bad in ({"id": "nope", "do": "at"}, {"id": i, "do": "at", "t": "x"}, {"id": i, "do": "at", "t": 1e99}, {"id": i, "do": "fly"}):
        assert ask("POST", "/watch/api/mine", bad, WRITE)[0] == 400


def test_a_subtitle_file_carries_only_words():
    srt = "1\r\n00:00:01,5 --> 00:00:02,000 position:1\r\n<script>x</script><i>नमस्ते</i> {\\an8}\r\n\r\nNOTE hi\r\n\r\n2\r\n1:02:03.004 --> 1:02:04.000\r\na < b\r\n"
    assert media.to_vtt(srt.encode()) == "WEBVTT\n\n00:00:01.500 --> 00:00:02.000\nxनमस्ते\n\n01:02:03.004 --> 01:02:04.000\na &lt; b\n"


def test_a_picture_or_a_book_must_be_what_its_name_says(door, tmp_path):
    lib, ask = door
    for name, data in (("a.jpg", b"<script>"), ("a.png", b"\xff\xd8\xff"), ("a.pdf", b"<html>"), ("a.epub", b"%PDF-"), ("a.svg", b"<svg/>"), ("a.html", b"x"), ("a.heic", b"x")):
        with pytest.raises(ValueError):
            film(lib, tmp_path, name, data)
    assert not lib.titles() and not list((lib.dir / "titles").iterdir()), "a refused file leaves nothing behind"
    film(lib, tmp_path, "Sea.JPG", b"\xff\xd8\xff123")
    i = film(lib, tmp_path, "Paper.pdf", b"%PDF-1.7")
    assert sorted(t["kind"] for t in lib.titles()) == ["book", "photo"]
    s, h, _ = ask("GET", f"/watch/media/{i}/original.pdf")
    assert s == 200 and h["Content-Type"] == "application/pdf" and "script-src 'none'" in h["Content-Security-Policy"] and h["X-Content-Type-Options"] == "nosniff"


def test_a_podcast_can_be_told_from_music_and_photos_share_an_album(door, tmp_path):
    lib, ask = door
    ask("GET", "/watch/api/library")
    song, book = film(lib, tmp_path, "s.mp3"), film(lib, tmp_path, "b.m4b")
    kinds = {t["id"]: t["kind"] for t in lib.titles()}
    assert kinds == {song: "music", book: "spoken"}
    assert ask("POST", "/watch/api/change", {"id": song, "kind": "spoken"}, WRITE)[0] == 200
    assert ask("POST", "/watch/api/change", {"id": song, "kind": "film"}, WRITE)[0] == 200
    assert {t["kind"] for t in lib.titles()} == {"spoken"}, "sound stays sound"
    ph = [film(lib, tmp_path, f"{n}.png", b"\x89PNG\r\n\x1a\n") for n in "ab"]
    assert ask("POST", "/watch/api/change", {"ids": ph, "album": "Sea"}, WRITE)[0] == 200
    assert [t["album"] for t in lib.titles() if t["kind"] == "photo"] == ["Sea", "Sea"]
    for bad in ({"ids": ph, "title": "x"}, {"ids": []}, {"ids": "ab"}, {"ids": ["../x"], "album": "y"}):
        assert ask("POST", "/watch/api/change", bad, WRITE)[0] == 400
    assert ask("POST", "/watch/api/change", {"ids": ph, "album": "x"}, {**WRITE, "Tailscale-User-Login": "guest@example.com"})[0] == 403


def test_the_files_own_words_never_replace_a_persons():
    j = {"format": {"tags": {"TITLE": "Real name", "Artist": "Somebody", "track": "3/12", "date": "2020-01-01"}}}
    assert media.words_in(j, {"auto": True, "artist": "Mine"}) == {"title": "Real name", "track": 3, "year": "2020"}
    assert "title" not in media.words_in(j, {"auto": False})
    assert not media.finished(34200, 36000) and media.finished(35700, 36000), "a ten-hour book is not finished half an hour early"


@pytest.mark.skipif(not media.shutil.which("ffmpeg"), reason="needs ffmpeg")
def test_a_photos_screen_copy_is_smaller_and_carries_no_place(tmp_path, monkeypatch):
    import subprocess
    src = tmp_path / "p.jpg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=3200x2400", "-frames:v", "1", str(src)], check=True)
    raw = src.read_bytes()
    src.write_bytes(raw[:2] + b"\xff\xfe\x00\x0eSECRETPLACE1" + raw[2:])
    monkeypatch.setattr(media.QUICK, "submit", lambda f, *a: f(*a))
    lib = media.Library(tmp_path / "m")
    i = lib.take(src, "p.jpg", {})
    d = lib.dir / "titles" / i
    assert b"SECRETPLACE1" in (d / "original.jpg").read_bytes(), "the original is never changed"
    for f in ("view.jpg", "small.jpg"):
        assert b"SECRETPLACE1" not in (d / f).read_bytes()
    t = lib.titles()[0]
    assert (t["w"], t["h"]) == (3200, 2400) and t["files"]["small.jpg"] < t["files"]["view.jpg"] and not t["busy"]


def test_the_player_needs_nothing_from_anywhere_else():
    page = "".join(p.read_text("utf-8") for p in (ROOT / "guiding-map" / "theatre").glob("*.*") if p.suffix in (".html", ".js", ".css"))
    assert "https://" not in page.replace("http://www.w3.org/2000/svg", "") and "innerHTML" not in page and "eval(" not in page
    assert '"-protocol_whitelist", "file"' in (ROOT / "governance" / "media.py").read_text("utf-8"), "a crafted film cannot make this machine open an address"


def test_the_theatre_shows_itself_only_where_the_app_already_is(monkeypatch):
    import types

    import nodes
    monkeypatch.setattr(nodes.shutil, "which", lambda n: "/usr/bin/tailscale")
    calls = []

    def go(shown):
        calls.clear()
        nodes.finish_theatre(lambda c, **k: calls.append(c[1:]) or types.SimpleNamespace(stdout=shown, returncode=0))
        return [c for c in calls if "--set-path" in c]
    app = "|-- / proxy https+insecure://127.0.0.1:9443\n"
    assert go(app) and not go("No serve config\n") and not go(app + "Funnel on") and not go(app + "|-- /watch proxy http://127.0.0.1:8138/watch\n")


def test_it_starts_and_stops_with_the_estate():
    cli = (ROOT / "securax").read_text("utf-8")
    assert "media_door start" in cli and "media_door stop;" in cli and "--set-path /watch http://127.0.0.1:8138/watch" in cli


def test_it_comes_back_after_a_restart_but_not_after_a_stop(tmp_path):
    """A reboot of the real server (2026-12-27) brought back every container and neither of these two."""
    import subprocess
    cli = (ROOT / "securax").read_text("utf-8")
    keep = cli[cli.index("doors_keep(){"):cli.index("# vault_backup_key KEYFILE")]
    assert '[ "${1:-}" != run ] || doors_keep' in cli, "the job that runs every minute looks after them"
    (tmp_path / ".securax").mkdir()

    def look() -> str:
        sh = "keys_door(){ echo keys $1; }; media_door(){ echo media $1; }\n" + keep + "\ndoors_keep"
        return subprocess.run(["bash", "-c", sh], env={"HOME": str(tmp_path), "PATH": "/usr/bin:/bin"}, capture_output=True, text=True, check=True).stdout
    assert look() == "", "stopped on purpose stays stopped"
    (tmp_path / ".securax" / "media.pid").write_text("999999\n")
    assert look() == "media start\n"
    import os
    (tmp_path / ".securax" / "media.pid").write_text(f"{os.getpid()}\n")
    assert look() == "media start\n", "another program that got the same number is not the Theatre"
    p = subprocess.Popen([sys.executable, "-c", "import time; time.sleep(30)", "governance/media.py", "serve"])
    try:
        (tmp_path / ".securax" / "media.pid").write_text(f"{p.pid}\n")
        assert look() == "", "alive and well is left alone"
    finally:
        p.kill()
        p.wait()
