"""The languages a phone needs to translate by itself (governance/translate.py): whole or not at all, and no answer changes nothing."""
import hashlib
import json

from governance import translate


def small(monkeypatch):
    data = {n: n.encode() * 3 for n in translate.FILES}
    monkeypatch.setattr(translate, "FILES", {n: (len(d), hashlib.sha256(d).hexdigest()) for n, d in data.items()})
    return data


def name(url):
    return url.rsplit("/", 1)[1].removesuffix(".ttpack.gz")


def test_it_fetches_once_and_names_what_is_whole(tmp_path, monkeypatch):
    data, asked = small(monkeypatch), []

    def get(url):
        asked.append(url)
        return data[name(url)]
    got = translate.fetch(get, tmp_path)
    assert len(got) == 12 and {"en", "hi", "mr"} <= set(got) and len(asked) == 37 and all(u.startswith("https://dkaraush.github.io/tinytranslate/models/") for u in asked)
    translate.fetch(get, tmp_path)
    assert len(asked) == 37 and not list(tmp_path.glob("*.part"))
    assert set(json.loads((tmp_path / "ready.json").read_text("utf-8"))["files"]) == set(data)


def test_a_changed_or_missing_file_takes_its_language_away_and_no_other(tmp_path, monkeypatch):
    data = small(monkeypatch)

    def bad(url):
        n = name(url)
        if n == "gu_in":
            raise OSError("no line")
        return b"x" * len(data[n]) if n == "hi" else data[n]
    got = translate.fetch(bad, tmp_path)
    assert "gu" not in got and "hi" not in got and len(got) == 10 and not (tmp_path / "hi.ttpack.gz").exists()
    ready = json.loads((tmp_path / "ready.json").read_text("utf-8"))
    assert not {"gu", "gu_out", "hi_in"} & set(ready["files"])


def test_without_the_heart_of_it_nothing_is_offered(tmp_path, monkeypatch):
    data = small(monkeypatch)

    def none(url):
        if name(url) == "core":
            raise OSError("gone")
        return data[name(url)]
    assert translate.fetch(none, tmp_path) == []


def test_the_languages_stay_out_of_the_public_repository():
    assert "guiding-map/translate/packs/" in (translate.ROOT / ".gitignore").read_text("utf-8")
