"""The bigger PDF tools (threat model `pdf-suite`): one's own address, files only, nothing sent out, and not there at all unless switched on."""
import json
import os
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[3]
APP, COMPOSE = ROOT / "apps/pdf-suite", ROOT / "local/compose"
sys.path.insert(0, str(ROOT / "governance"))
import front_door  # noqa: E402


def address(tmp, name, door="home.example.org"):
    conf, inc = tmp / "pdf.conf", tmp / "door-pdf.inc"
    conf.write_text("server {}\n")
    subprocess.run(["sh", str(COMPOSE / "door-edge/35-pdf-address.sh")], check=True,
                   env={**os.environ, "DOOR_PDF_HOST": name, "DOOR_HOST": door, "DOOR_PDF_CONF": str(conf), "DOOR_PDF_INC": str(inc)})
    return conf.exists(), inc.read_text() if inc.exists() else ""


def test_it_is_not_there_until_it_has_an_address_of_its_own(tmp_path):
    for bad in ("", "pdf", "home.example.org", "a.b; return 200", "x.org/{", "-a.org", "$host.org"):
        assert address(tmp_path, bad) == (False, ""), bad
    on, way = address(tmp_path, "pdf.example.org")
    assert on and "return 302 https://pdf.example.org/;" in way and "auth_request /door/check" in way


def test_a_paper_cannot_leave():
    conf = (APP / "nginx.conf").read_text()
    csp = re.search(r'Content-Security-Policy "([^"]+)"', conf)[1]
    assert "http" not in csp and "*" not in csp and "default-src 'self'" in csp and "form-action 'none'" in csp
    assert "GET|HEAD" in conf and "return 405" in conf and "client_max_body_size 1k" in conf and "proxy_pass" not in conf
    edge = (COMPOSE / "front-door-pdf.conf.template").read_text()
    assert 'proxy_set_header Cookie ""' in edge and "access_log off" in edge


def test_everything_in_it_is_pinned():
    docker = (APP / "Dockerfile").read_text()
    for line in re.findall(r"^FROM (\S+)", docker, re.M):
        assert "@sha256:" in line or line.startswith("node:"), line
    assert "--ignore-scripts" in docker and "USER nginx" in docker
    parts = json.loads((APP / "package.json").read_text())["dependencies"]
    assert parts and all(re.fullmatch(r"[\d.]+", v) for v in parts.values()), parts
    lock = json.loads((APP / "package-lock.json").read_text())["packages"]
    assert all(v.get("integrity", "").startswith("sha512-") for k, v in lock.items() if k)


def test_it_runs_with_nothing_it_does_not_need():
    block = re.search(r"^  pdf-suite:\n(.*?)(?=^  \S)", (COMPOSE / "docker-compose.yml").read_text(), re.M | re.S)[1]
    for must in ("read_only: true", 'cap_drop: ["ALL"]', "no-new-privileges", "mem_limit", "networks: [pdf]", 'profiles: ["pdf"]'):
        assert must in block, must
    assert "ports:" not in block and "volumes:" not in block


def test_a_missing_part_stops_the_build(tmp_path):
    html, parts = tmp_path / "html", tmp_path / "parts"
    (html / "assets").mkdir(parents=True)
    (html / "index.html").write_text("<h1>PDF</h1>")
    for p in ("@bentopdf/gs-wasm", "@bentopdf/pymupdf-wasm", "@embedpdf/pdfium", "coherentpdf", "tesseract.js", "tesseract.js-core",
              "@tesseract.js-data/eng", "@tesseract.js-data/hin", "@tesseract.js-data/mar"):
        (parts / p).mkdir(parents=True)
        (parts / p / "package.json").write_text('{\n  "version": "1.0.0"\n}')
    (parts / "tesseract.js/dist").mkdir()
    (parts / "tesseract.js/dist/worker.min.js").write_text("")
    for d, f in (("noto-sans", "NotoSans"), ("noto-sans-devanagari", "NotoSansDevanagari")):
        q = parts / "@expo-google-fonts" / d / "400Regular"
        q.mkdir(parents=True)
        (q / f"{f}_400Regular.ttf").write_text("")
    js = html / "assets/a.js"
    def build(text):
        js.write_text(text)
        return subprocess.run(["sh", str(APP / "prepare.sh"), str(html), str(parts)], capture_output=True, text=True)
    r = build('x="https://cdn.jsdelivr.net/npm/@bentopdf/gs-wasm@1.0.0/package.json"')
    assert r.returncode == 0, r.stderr
    assert js.read_text() == 'x="/cdn/@bentopdf/gs-wasm@1.0.0/package.json"'
    r = build('x="https://cdn.jsdelivr.net/npm/@bentopdf/gs-wasm@2.0.0/gs.js"')
    assert r.returncode == 1 and "missing: /cdn/@bentopdf/gs-wasm@2.0.0/gs.js" in r.stderr


def test_the_command_takes_only_a_real_name_and_puts_back_what_fails(monkeypatch):
    kept, ran = {}, []
    monkeypatch.setattr(front_door, "own", lambda: {"DOOR_HOST": "home.example.org", **{k: v for k, v in kept.items() if v}})
    monkeypatch.setattr(front_door.online, "env_set", lambda d, f: kept.update(d))
    monkeypatch.setattr(front_door, "public_ip", lambda: "192.0.2.7")
    monkeypatch.setattr(front_door, "points_to", lambda n: {"192.0.2.7"} if n.startswith("pdf.") else {"192.0.2.9"})
    monkeypatch.setattr(front_door, "compose", lambda *a: ran.append(a) or 0)
    monkeypatch.setattr(front_door, "start", lambda: 0)
    assert front_door.pdf_tools("home.example.org") == 2 and front_door.pdf_tools("a b.org") == 2 and not kept
    assert front_door.pdf_tools("other.example.org") == 1 and not kept
    assert front_door.pdf_tools("pdf.example.org") == 0 and kept["DOOR_PDF_HOST"] == "pdf.example.org"
    assert front_door.pdf_tools("off") == 0 and kept["DOOR_PDF_HOST"] == "" and ("--profile", "pdf", "stop", "pdf-suite") in ran
    monkeypatch.setattr(front_door, "start", lambda: 1)
    assert front_door.pdf_tools("pdf.example.org") == 1 and kept["DOOR_PDF_HOST"] == ""


def test_the_app_shows_the_way_only_where_it_leads_somewhere():
    ops = (ROOT / "guiding-map/ops.js").read_text("utf-8")
    assert re.search(r'id="gmDocBig"[^>]*display:none', ops) and 'fetch("/pdf-tools", { method: "HEAD", redirect: "manual" })' in ops
    assert 'url.pathname === "/pdf-tools"' in (ROOT / "guiding-map/sw.js").read_text("utf-8")
