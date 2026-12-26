"""The owner's name stays off every public page while the code is private (owner 2026-12-26)."""
import importlib.util
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]


def load(rel):
    spec = importlib.util.spec_from_file_location("_t_" + pathlib.Path(rel).stem, ROOT / rel)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


cfg, words, hook = load("governance/config.py"), load("tools/owner_words.py"), load("docs/hooks/repo_links.py")
PRIVATE = {"REPO_SLUG": "some-one/some-code", "CODE_PUBLIC": "no", "SECOND_HOST_URL": "https://app.example/"}
PUBLIC = {**PRIVATE, "CODE_PUBLIC": ""}


def test_the_site_address_never_carries_the_owner_while_the_code_is_private():
    assert cfg.site_url(PRIVATE) == "https://app.example/" and "some-one" in cfg.site_url(PUBLIC)
    assert cfg.owner_words(PRIVATE) == ["some-one", "some-code"] and cfg.owner_words(PUBLIC) == []


def test_a_page_shows_the_code_links_only_while_the_code_is_public():
    page = '<p>a</p>\n<!-- code --><a href="https://github.com/{{REPO_SLUG}}">code</a><!-- /code -->\n<!-- private --><b>yours</b><!-- /private -->\n'
    hidden, shown = cfg.render(page, {**PRIVATE, "CONTACT_EMAIL": "a@b.example"}), cfg.render(page, {**PUBLIC, "CONTACT_EMAIL": "a@b.example"})
    assert "github" not in hidden and "yours" in hidden and "<!--" not in hidden
    assert "some-one/some-code" in shown and "yours" not in shown


def test_every_page_of_the_site_is_clean_once_built():
    for p in [*(ROOT / "website").glob("*.html"), *(ROOT / "website").glob("*/*.html")]:
        if "docs" in p.parts:
            continue
        out = cfg.render(p.read_text("utf-8"), {**cfg.values(), **PRIVATE})
        assert "github.com/{{" not in out and "some-one" not in out and "github.com/\"" not in out, p.name


def test_the_docs_keep_the_words_and_lose_the_link():
    conf = {"repo_url": None, "extra": {"private_words": ["some-one", "some-code"]}, "docs_dir": str(ROOT / "docs")}
    out = hook.rewrite("See [the `LICENSE` file](../LICENSE) and [this change](https://github.com/some-one/some-code/pull/1), or [home](index.md).", "docs", "docs", str(ROOT), conf)
    assert out == "See the `LICENSE` file and this change, or [home](index.md)."
    assert "some-one" not in hook._hide("git clone https://github.com/Some-One/x\n[New]: https://github.com/some-one/some-code/compare/a...b\n", ["some-one", "some-code"])


def test_a_build_with_the_name_in_it_stops(tmp_path):
    (tmp_path / "ok.html").write_text("fine")
    assert words.find(tmp_path, ["some-one"]) == []
    (tmp_path / "bad.js").write_text("x='Some-One'")
    assert words.find(tmp_path, ["some-one"]) == ["bad.js"]
    assert "tools/owner_words.py website" in (ROOT / "website" / "build.sh").read_text("utf-8")
