"""Marathi in the voice of this machine: numbers and money as they are said, one exact model, and lips that follow the lengths the voice chose."""
import importlib.util
import pathlib
import sys

import pytest

np = pytest.importorskip("numpy")
HERE = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
from voicesvc import marathi, speak  # noqa: E402


def test_numbers_as_marathi_says_them():
    assert len(marathi.ONES) == 100 == len(set(marathi.ONES))
    for n, said in ((100, "शंभर"), (105, "एकशे पाच"), (1947, "एकोणीसशे सत्तेचाळीस"), (2026, "दोन हजार सव्वीस"), (7175, "सात हजार एकशे पंच्याहत्तर"), (150000, "एक लाख पन्नास हजार"), (20000000, "दोन कोटी")):
        assert marathi.count(n) == said


def test_money_shares_and_signs_in_words():
    p = marathi.plain
    assert p("₹7,175 कोटी, 40%।") == "सात हजार एकशे पंच्याहत्तर कोटी रुपये, चाळीस टक्के ."
    assert p("५.३ तीव्रता") == "पाच पॉइंट तीन तीव्रता"
    assert p("2026–27 <b>") == "दोन हजार सव्वीस ते सत्तावीस"
    assert not any(c.isdigit() for c in p("$3 अब्ज, 14व्या, 9" + "9" * 40))


def test_a_long_line_is_said_in_breaths_and_loses_nothing():
    long = marathi.plain("सरकारने लोकसभेत एक विधेयक आणले आहे, जे 14 नद्या एका प्राधिकरणाखाली आणते " * 5)
    b = marathi.breaths(long)
    assert len(b) > 3 and max(map(len, b)) <= 141 and "".join(b).replace(" ", "") == long.replace(" ", "")
    assert marathi.breaths("नमस्कार. ... !") == ["नमस्कार."]


def test_hindi_money_keeps_its_size():
    assert speak.plain_hi("₹7,175 करोड़") == "7175 करोड़ रुपये"
    assert speak.plain_hi("₹2 लाख करोड़ और $3 अरब") == "2 लाख करोड़ रुपये और 3 अरब डॉलर"
    assert speak.plain_hi("2026-27 में") == "2026 से 27 में"


class Net:
    """In place of the three model files: 10 frames a token."""
    def __init__(self, name, options=None):
        self.name = pathlib.Path(name).stem

    def run(self, _, i):
        if self.name == "text_encoder":
            n = i["tokens"].shape[1]
            return np.zeros((1, 100, n), np.float32), np.full((1, 1, n), np.log(9.5), np.float32), np.zeros((1, 4), np.float32)
        if self.name == "flow_decoder":
            return [np.zeros_like(i["x"])]
        t = i["mel"].shape[2]
        return np.random.default_rng(2).standard_normal((2, 1, 513, t)).astype(np.float32) * 20


def test_a_line_and_its_lips(tmp_path, monkeypatch):
    letters = sorted({c for c in "आज बुधवार. नमस्कार"})
    (tmp_path / "marathi").mkdir()
    (tmp_path / "marathi" / "config.json").write_text(__import__("json").dumps({"voices": {"female": "f", "male": "m"}, "vocab": {"symbols": ["<blank>", "<unk>", *("c:" + c for c in letters)]}, "ids": {"language": 0, "speakers": {"f": 3, "m": 4}}, "synthesis": {"length_scale": {"f": 1.0}}, "mel_stats": [0.0, 1.0]}), "utf-8")
    ort = type(sys)("onnxruntime")
    ort.InferenceSession, ort.SessionOptions = Net, type("O", (), {})
    monkeypatch.setitem(sys.modules, "onnxruntime", ort)
    s = speak.Speaker.__new__(speak.Speaker)
    s.folder, s.threads, s.mr = tmp_path, 1, None
    pcm, lips = s.say("आज बुधवार. नमस्कार", "mr_rasa")
    times = [t for t, _, _ in lips]
    assert times == sorted(times) and lips[-1][1] == "" and times[-1] == round(len(pcm) / 24000, 2)
    assert [x[1] for x in lips][:4] == ["aa", "CH", "PP", "U"] and all(0 <= o <= 1 for _, _, o in lips)
    with pytest.raises(ValueError):
        s.say("...", "mr_rasa")


def test_the_model_is_one_exact_version_and_never_fetched_while_it_runs():
    spec = importlib.util.spec_from_file_location("fetch_marathi", HERE / "fetch_marathi.py")
    f = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(f)
    assert len(f.FILES) == 4 and all(len(h) == 64 for h in f.FILES.values()) and "/resolve/350f922dbd6b0b6d4f54cbc26e804ce7f24bca6d/" in f.FROM
    docker = (HERE / "Dockerfile").read_text("utf-8")
    assert "RUN python fetch_marathi.py /marathi" in docker.split("\nFROM ")[1] and "COPY --from=build /marathi /models/marathi" in docker
    assert "http" not in (HERE / "voicesvc" / "marathi.py").read_text("utf-8")
    assert "mr_rasa" in speak.VOICES and "mr_rasa" not in speak.ENGLISH


def test_a_wrong_file_stops_the_build(tmp_path, monkeypatch):
    spec = importlib.util.spec_from_file_location("fetch_marathi", HERE / "fetch_marathi.py")
    f = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(f)
    monkeypatch.setattr(f.urllib.request, "urlopen", lambda *a, **k: __import__("io").BytesIO(b"something else"))
    with pytest.raises(SystemExit):
        f.main(tmp_path / "m")
    assert not list((tmp_path / "m").iterdir())
