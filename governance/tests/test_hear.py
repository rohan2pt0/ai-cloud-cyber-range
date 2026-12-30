"""The languages phones need to listen by themselves (governance/hear.py): whole or not at all, and no answer changes nothing."""
import hashlib
import json

from governance import hear, voice


def small(monkeypatch):
    data = {n: n.encode() * 3 for n in hear.FILES}
    monkeypatch.setattr(hear, "FILES", {n: (len(data[n]), hashlib.sha256(data[n]).hexdigest(), c) for n, (_, _, c) in hear.FILES.items()})
    return data


def ready(p):
    return json.loads((p / "ready.json").read_text("utf-8"))["langs"]


def test_it_fetches_once_and_names_what_is_here(tmp_path, monkeypatch):
    data, asked = small(monkeypatch), []

    def get(url):
        asked.append(url)
        return data[url.rsplit("/", 1)[1]]
    assert set(hear.fetch(get, tmp_path)) == {"en", "hi", "mr", "ur", "gu", "pa", "or"} == set(ready(tmp_path))
    assert len(asked) == 4 and all(u.startswith("https://huggingface.co/TelegramMessenger/TinyASR/resolve/") for u in asked)
    hear.fetch(get, tmp_path)
    assert len(asked) == 4 and not list(tmp_path.glob("*.part"))


def test_a_changed_or_missing_file_is_never_offered(tmp_path, monkeypatch):
    data = small(monkeypatch)

    def bad(url):
        n = url.rsplit("/", 1)[1]
        if n.startswith("gu"):
            raise OSError("no line")
        return b"x" * len(data[n]) if n.startswith("hi") else data[n]
    assert set(hear.fetch(bad, tmp_path)) == {"en"} == set(ready(tmp_path))
    assert not (tmp_path / "hi-mr-ur.tzf.gz").exists()

    def none(url):
        raise OSError("no line")
    assert set(hear.fetch(none, tmp_path)) == {"en"}, "what is here stays"
    assert hear.fetch(none, tmp_path / "new") == {}


def test_a_small_machine_or_a_no_fetches_nothing(monkeypatch):
    asked = []
    monkeypatch.setattr(voice, "ears", lambda: asked.append(1))
    monkeypatch.setattr(voice, "compose", lambda *a, **k: 0)
    for env, gb, n in (({"VOICE_ON": "0"}, 8, 0), ({}, 2, 0), ({}, 8, 1)):
        asked.clear()
        monkeypatch.setattr(voice.synclink, "read_env", lambda f, e=env: e)
        monkeypatch.setattr(voice, "memory_gb", lambda g=gb: g)
        voice.start_if_wanted()
        assert len(asked) == n


def test_the_languages_stay_out_of_the_public_repository():
    assert "guiding-map/hear/packs/" in (hear.ROOT / ".gitignore").read_text("utf-8")
