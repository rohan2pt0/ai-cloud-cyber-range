"""A big, seldom-opened screen goes out as its own file (tools/pwa_publish.py _parts), so the first download keeps its limit and nothing is lost offline."""
import json
import pathlib
import re
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
import pwa_publish  # noqa: E402

OPS = (ROOT / "guiding-map/ops.js").read_text("utf-8")


def app(tmp, program):
    (tmp / "index.html").write_text("<script>" + program + "</script>", "utf-8")
    (tmp / "sw.js").write_text('const SHELL = [\n  "./hub.html",\n];', "utf-8")
    return tmp


def test_each_part_is_named_kept_offline_and_leaves_only_its_door(tmp_path):
    names = pwa_publish._parts(app(tmp_path, OPS))
    html, worker = (tmp_path / "index.html").read_text("utf-8"), (tmp_path / "sw.js").read_text("utf-8")
    assert names and all(re.fullmatch(r"part-[a-z]+\.[0-9a-f]{12}\.js", n) and (tmp_path / n).is_file() and f'"./{n}"' in worker for n in names)
    assert html.count("window.gmPart=") == 1 and "sx-part:" not in html
    for n in names:
        assert f'=window.gmPart("{n}")' in html and len((tmp_path / n).read_bytes()) > 40_000, "a small part is not worth a trip"


def test_the_rest_of_the_app_calls_only_the_door():
    for m in pwa_publish.PART.finditer(OPS):
        rest = OPS[:m.start()] + OPS[m.end():]
        made = set(re.findall(r"window\.(\w+)\s*=[^=]", m[3]))
        assert m[2] in made
        leaks = {x for x in made - {m[2]} if re.search(rf"\b{x}\b", rest)}
        assert not leaks, f"part {m[1]}: {leaks} are used outside it and would be missing until it is opened"
        assert m[3].startswith("(function () {") and m[3].rstrip().endswith("})();"), "a part closes over nothing of the file around it"


def test_a_mark_left_open_stops_the_release(tmp_path):
    with pytest.raises(AssertionError, match="matching end"):
        pwa_publish._parts(app(tmp_path, "/* sx-part:odd gmX */\n(function () {})();\n"))


def test_the_first_download_has_a_limit():
    assert json.loads((ROOT / "governance/web_quality.json").read_text("utf-8"))
    assert '"app/ops.*.js": 800' in (ROOT / "governance/web_quality.json").read_text("utf-8")


def test_the_thoughts_of_the_day_travel_beside_the_program(tmp_path):
    line = 'window.GM_THOUGHTS = {"thoughts":[{"t":"One step"}]};\n'
    names = pwa_publish._parts(app(tmp_path, "\n" + line + "window.after = 1;\n"))
    html = (tmp_path / "index.html").read_text("utf-8")
    assert len(names) == 1 and (tmp_path / names[0]).read_text("utf-8") == line and names[0] in html and "One step" not in html and "window.after = 1;" in html
    assert f'"./{names[0]}"' in (tmp_path / "sw.js").read_text("utf-8"), "kept for a day without a connection"


def test_all_plain_words_travel_together_and_the_program_starts_without_them(tmp_path):
    app = tmp_path / "app"
    app.mkdir()
    (app / "index.html").write_text('<script>\nvar a=1;\nwindow.GM_LEVERS = {"l":1};\nvar b=2;\nwindow.GM_COUNCIL = {"c":1};\nwindow.GM_THOUGHTS = {"t":1};\nvar d=3;\n</script>', "utf-8")
    (app / "sw.js").write_text('["./hub.html"]', "utf-8")
    names = pwa_publish._parts(app)
    page, part = (app / "index.html").read_text("utf-8"), (app / names[0]).read_text("utf-8")
    assert len(names) == 1 and page.count(names[0]) == 1 and names[0] in (app / "sw.js").read_text("utf-8")
    assert all(k in part and f"window.{k} =" not in page for k in ("GM_LEVERS", "GM_COUNCIL", "GM_THOUGHTS"))
    assert page.index("var a=1") < page.index(names[0]) < page.index("var b=2") < page.index("var d=3")
