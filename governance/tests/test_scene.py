"""The moments when something is not there (doc 140, `shared/scene.css`): one calm night page, one action, and it opens by itself when it can."""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT), str(ROOT / "tools")]
import pwa_publish  # noqa: E402

from governance import tls  # noqa: E402

CSS = (ROOT / "guiding-map/shared/scene.css").read_text("utf-8")


def _block(conf, port):
    i = conf.index(f"listen {port} ssl")
    return conf[i:conf.index("\n}\n", i)]


def test_a_phone_never_meets_the_web_servers_own_error_page():
    for internal in (False, True):
        conf = tls.render_edge_conf("securax.localhost", internal=internal)
        chat = _block(conf, tls.DEVICE_PORTS["chat"])
        assert "error_page 502 503 504 /_down;" in chat and "Chat is not running" in chat and "https://$host/shared/scene.css" in chat
        hub = _block(conf, tls.DEVICE_PORTS["hub"])
        for api in ("/v1/", "= /healthz", "/sync"):                                     # a program must still see the plain answer
            i = hub.index(f"location {api} ")
            assert "_down" not in hub[i:hub.index("}", i)]


def test_the_page_inside_nginx_holds_no_quote_that_would_end_it():
    for page in (tls._down_page("Chat", "chat"), tls._down_page("Private Docs", "docs"), tls._down_page("Chat", "chat", "https://$host")):
        assert "'" not in page and "\n" not in page and not re.search(r"\$(?!host/)", page)
    assert "http-equiv=refresh" in tls._down_page("Chat", "chat") and "http-equiv=refresh" not in tls._down_page("Private Docs", "docs")


def test_every_such_page_uses_the_one_scene():
    for f in ("guiding-map/keysafe/index.html", "guiding-map/theatre/index.html", "website/404.html"):
        assert "shared/scene.css" in (ROOT / f).read_text("utf-8"), f
    build = (ROOT / "website/build.sh").read_text("utf-8")
    for name in ["scene.css"] + re.findall(r"url\(([\w.-]+)\)", CSS):
        assert (ROOT / "guiding-map/shared" / name).is_file()
    assert "shared/scene.css" in build and "shared/night-*.webp" in build and "shared/share.jpg" in build
    for n in ("night-tall.webp", "night-wide.webp"):
        assert (ROOT / "guiding-map/shared" / n).read_bytes() == (ROOT / "apps/front-door/doorsvc/static" / n).read_bytes()


def test_a_link_sent_to_a_friend_shows_a_picture(tmp_path):
    app = tmp_path / "app"
    app.mkdir()
    (app / "index.html").write_text("<head><title>SecuRAX</title></head>", "utf-8")
    (app / "story.html").write_text('<meta property="og:image" content="first-light.webp">', "utf-8")
    pwa_publish._link_preview(tmp_path, "https://example.org/")
    page = (app / "index.html").read_text("utf-8")
    assert 'og:image" content="https://example.org/shared/share.jpg"' in page and 'og:url" content="https://example.org/app/"' in page
    assert "https://example.org/shared/share.jpg" in (app / "story.html").read_text("utf-8")
    (app / "index.html").write_text("<title>x</title>", "utf-8")
    pwa_publish._link_preview(tmp_path, "")
    assert (app / "index.html").read_text("utf-8") == "<title>x</title>"
