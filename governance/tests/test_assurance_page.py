"""The assurance page is a plain, private, script-free summary people can trust and read offline."""
import importlib.util
import pathlib
import re
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]


def _module():
    spec = importlib.util.spec_from_file_location("assurance_page", ROOT / "tools" / "assurance_page.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_the_page_helpers_are_safe_and_plain(tmp_path):
    mod = _module()
    assert mod._e('<a href="x">&') == "&lt;a href=&quot;x&quot;&gt;&amp;"
    assert mod._percent(0.75) == "75%"
    assert mod._percent(0) == "0%"

    empty = mod._backlog_items([])
    assert isinstance(empty, str) and "No detection backlog items." in empty

    gaps = [{"id": f"gap-{i}", "owasp_llm": "LLM01", "rules": ["rule-a"], "suggestion": "do it"} for i in range(1, 5)]
    html = mod._backlog_items(gaps)
    assert isinstance(html, str)
    assert html.count("<li>") == 3
    assert "gap-1" in html and "gap-2" in html and "gap-3" in html
    assert "gap-4" not in html, "only the top three backlog items are shown"
    assert "Showing the top 3." in html

    three = mod._backlog_items(gaps[:3])
    assert three.count("<li>") == 3 and "Showing the top 3." not in three


def test_a_failed_check_names_the_script_and_its_last_words(tmp_path):
    mod = _module()
    bad = tmp_path / "fake_check.py"
    bad.write_text('import sys\nsys.stderr.write("Q" + "Z" * 500)\nsys.exit(3)\n', "utf-8")
    with pytest.raises(SystemExit) as exc:
        mod._run([str(bad), "--ignored"])
    message = str(exc.value)
    assert "fake_check.py" in message, "the failure names the script that broke"
    assert "ZZZ" in message, "the failure keeps the stderr tail"
    assert "Q" not in message, "only the last 500 characters of stderr are kept"
    assert "b'" not in message, "stderr is decoded as text"


def test_a_failed_check_still_leaves_a_calm_page_so_the_hub_link_never_breaks(tmp_path, monkeypatch):
    mod = _module()

    def broken(out_html):
        raise SystemExit("assurance check failed: purple.py: No module named 'httpx'")

    monkeypatch.setattr(mod, "main", broken)
    out = tmp_path / "assurance" / "index.html"
    assert mod.cli([str(out)]) == 1, "the build still hears that the check failed"
    page = out.read_text("utf-8")
    assert "not ready" in page and "<script" not in page.lower()
    assert 'name="viewport"' in page and "prefers-color-scheme:dark" in page


def test_assurance_page_is_plain_private_and_script_free(tmp_path):
    out = tmp_path / "assurance" / "index.html"
    r = subprocess.run([sys.executable, str(ROOT / "tools" / "assurance_page.py"), str(out)],
                       capture_output=True, text=True, cwd=ROOT, timeout=120)
    assert r.returncode == 0, f"the assurance page build failed: {r.stderr[-800:]}"
    assert out.is_file(), "the build writes assurance/index.html"

    page = out.read_text("utf-8")
    lower = page.lower()
    assert "%" in page, "the page shows a percentage"
    assert "Attacks prevented" in page and "Attacks logged" in page and "Attacks alerted" in page
    assert "Detection backlog" in page, "the page names the detection backlog"
    assert "1 item prevented" in page, "a single backlog item is named in the singular"
    assert "<details" in page, "the working is folded away"
    assert "How we worked this out" in page, "the working has a plain label"
    assert "<script" not in lower, "the page runs no scripts"
    assert re.search(r"\son[a-z]+\s*=", lower) is None, "the page has no inline event handler"
    assert "/home/" not in page, "no local home path leaks into the page"
    assert str(ROOT) not in page and "/tmp/" not in page and "/Users/" not in page, "no absolute local path leaks"
    assert "vault" not in lower, "no private vault reference leaks into the page"
    assert "localhost" not in lower, "no raw local address appears in the page"
    assert re.search(r"\d{13,19}", page) is None, "no long number run looks like identity data"
