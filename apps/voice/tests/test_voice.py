"""The voice of the machine (apps/voice): it answers its own pages only, one short line at a time, and says nothing it was not given."""
import base64
import hashlib
import pathlib
import re
import sys

import pytest

np = pytest.importorskip("numpy")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from fastapi.testclient import TestClient  # noqa: E402
from voicesvc import main, speak  # noqa: E402


class Pretend:
    said = []

    def say(self, text, voice):
        self.said.append(text)
        if text == "...":
            raise ValueError("nothing to say")
        return np.zeros(2400, np.float32), [[0.0, "aa", 0.5], [0.1, "", 0]]


@pytest.fixture
def web(monkeypatch):
    monkeypatch.setattr(main, "_speaker", Pretend())
    monkeypatch.setattr(main, "mp3", lambda pcm: b"sound")
    Pretend.said = []
    return TestClient(main.app)


def test_a_line_comes_back_as_sound_and_lips(web):
    r = web.post("/voice/say", json={"text": "Hello there.", "voice": "bf_emma"})
    assert r.status_code == 200 and base64.b64decode(r.json()["sound"]) == b"sound" and r.json()["lips"][-1][1] == ""


def test_another_site_cannot_make_it_speak(web):
    assert web.post("/voice/say", json={"text": "Hi", "voice": "bf_emma"}, headers={"sec-fetch-site": "cross-site"}).status_code == 403
    assert web.post("/voice/say", content='{"text":"Hi","voice":"bf_emma"}', headers={"content-type": "text/plain"}).status_code == 403
    assert Pretend.said == []


def test_only_short_lines_in_a_voice_it_has(web):
    for b in ({"text": "a" * 421, "voice": "bf_emma"}, {"text": "", "voice": "bf_emma"}, {"text": "Hi", "voice": "../../etc"}, {"text": 5, "voice": "bf_emma"}, ["Hi"]):
        assert web.post("/voice/say", json=b).status_code == 422
    assert web.post("/voice/say", json={"text": "x" * 5000, "voice": "bf_emma"}).status_code == 413
    assert web.post("/voice/say", json={"text": "...", "voice": "bf_emma"}).status_code == 422


def test_it_never_queues_without_end(web):
    held = [main._queue.acquire(blocking=False) for _ in range(main.WAITING)]
    try:
        assert all(held) and web.post("/voice/say", json={"text": "Hi", "voice": "bf_emma"}).status_code == 429
    finally:
        for _ in held:
            main._queue.release()
    assert web.post("/voice/say", json={"text": "Hi", "voice": "bf_emma"}).status_code == 200


def test_signs_are_said_as_words_and_every_line_is_equally_loud():
    assert speak.plain("₹1.2 crore, 47% & more") == "1.2 crore rupees, 47 percent and more"
    assert speak.plain("<b>$(rm)</b> ₹1,85,000") == "b rm b 185000 rupees"
    t = np.sin(np.arange(24000) / 20).astype(np.float32)
    a, b = speak.level(t * 0.02), speak.level(t * 0.7)
    assert abs(np.abs(a).max() - np.abs(b).max()) < 0.01 and np.abs(a).max() < 0.95


def test_the_container_has_no_way_out_and_its_model_is_one_exact_file():
    root = pathlib.Path(__file__).resolve().parents[3]
    compose, docker = (root / "local/compose/docker-compose.yml").read_text("utf-8"), (root / "apps/voice/Dockerfile").read_text("utf-8")
    part = compose[compose.index("\n  voice:\n    build"):]
    part = part[:part.index("\n  #")]
    assert "networks: [voice]" in part and "ports:" not in part and 'cap_drop: ["ALL"]' in part and "read_only: true" in part
    assert re.search(r"\n  voice:[^\n]*\n    internal: true", compose)
    assert len(re.findall(r"^ADD .*--checksum=sha256:[0-9a-f]{64} https://huggingface\.co/\S+/resolve/[0-9a-f]{40}/", docker, re.M)) == 5 and "USER 10004" in docker
    assert "phonemizer" not in (root / "apps/voice/requirements.txt").read_text("utf-8")      # GPL: only ever called as a program of its own


def test_hindi_is_said_as_hindi():
    p = speak.plain_hi
    assert p("मुंबई में 5.3, 61% और ₹1,500।") == "मुम्बई में 5 दशमलव 3, 61 प्रतिशत और 1500 रुपये."
    assert p("शांत अंतरिक्ष <b>") == "शान्त अन्तरिक्ष b"
    assert "hf_beta" in speak.VOICES and "hf_beta" not in speak.ENGLISH
    f = pathlib.Path(__file__).resolve().parents[1] / "voices" / "hf_beta.bin"
    assert hashlib.sha256(f.read_bytes()).hexdigest() == "cd83ae0bb9b2e4e4fb92b4973bd8d1822ca0036d3c498bf4fc89aa8e33917cc7"
