"""The home-screen icon (owner 2026-12-24): one picture, the path to your star, whole under any mask, and shipped wherever it is named."""
import json
import pathlib

GM = pathlib.Path(__file__).resolve().parents[1]
MAN = json.loads((GM / "manifest.json").read_text())


def test_every_icon_named_is_shipped_cached_and_published():
    names = {i["src"] for i in MAN["icons"]}
    assert names == {"path-192.png", "path-512.png"} and MAN["short_name"] == "Guiding Map"
    sw, page = (GM / "sw.js").read_text(), (GM / "index.html").read_text()
    publish = (GM.parent / "tools" / "pwa_publish.py").read_text()
    for n in names | {"path-badge.png"}:
        assert (GM / n).exists() and n in sw and f'"{n}"' in publish, n
    assert '<link rel="apple-touch-icon" href="path-192.png">' in page


def test_the_png_sizes_are_what_the_manifest_says():
    for size in (192, 512):
        head = (GM / f"path-{size}.png").read_bytes()[16:24]   # width and height in the PNG header
        assert head == size.to_bytes(4, "big") * 2
