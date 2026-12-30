"""Seven more languages in the voice of this machine: numbers as each says them, lips in every script, one small model open at a time, and each file checked."""
import importlib.util
import pathlib
import re
import sys

import pytest

np = pytest.importorskip("numpy")
pytest.importorskip("indic_numtowords")
HERE = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
from voicesvc import marathi, speak, tongues  # noqa: E402


def test_each_language_says_its_numbers_whole():
    for code in tongues.SAYS:
        said = [tongues.count(n, code) for n in range(100)]
        assert len(set(said)) == 100 and all(said), code
        for n in (100, 1000, 1947, 2026, 7175, 100000, 20000000, 999999999999):
            assert tongues.count(n, code) and not re.search("[0-9\u200b-\u200d]", tongues.count(n, code)), (code, n)
        for some in (range(100, 2100), range(7000, 100000, 997), range(100000, 10000000, 99991)):
            many = [tongues.count(n, code) for n in some]
            assert len(set(many)) == len(many), (code, "two numbers sound the same", [n for n, w in zip(some, many, strict=True) if many.count(w) > 1][:6])
    assert tongues.count(75, "pa") == "ਪਚਹੱਤਰ" and tongues.count(5000, "kn") == "ಐದು ಸಾವಿರ"


def test_a_line_of_news_is_left_with_no_digit_and_no_sign():
    line = {"gu": "₹7,175 કરોડ, 40%. 2026-27માં 14 નદીઓ", "bn": "₹7,175 কোটি, 40%। 2026-27 সালে 14টি নদী", "ta": "₹7,175 கோடி, 40%. 25-ம் தேதி", "te": "₹7,175 కోట్లు, 40%. 2027లో 14 నదులు", "kn": "₹7,175 ಕೋಟಿ, 40%. 2027ರಲ್ಲಿ 14 ನದಿಗಳು", "ml": "₹7,175 കോടി, 40%. 2027ൽ 14 നദികൾ", "pa": "₹7,175 ਕਰੋੜ, 40%। 5.25 ਫ਼ੀਸਦੀ"}
    assert set(line) == set(tongues.SAYS)
    for code, text in line.items():
        said = tongues.plain(text, code)
        assert not re.search(r"[0-9₹%$]|\s[.,]", said) and tongues.SAYS[code][0] in said and tongues.SAYS[code][2] in said, said
    assert "চৌদ্দটি" in tongues.plain(line["bn"], "bn") and "இருபத்து ஐந்தாம் தேதி" in tongues.plain(line["ta"], "ta") and "ഏഴിൽ" in tongues.plain(line["ml"], "ml")
    assert "కోట్ల రూపాయలు" in tongues.plain(line["te"], "te")
    assert tongues.plain("৪২ <b>x</b>", "bn") == "বিয়াল্লিশ"


def test_the_lips_know_every_script():
    for word in ("પાણી", "পানি", "பாம்", "పాని", "ಪಾನಿ", "പാനി", "ਪਾਣੀ"):
        assert tongues.lip(word[0]) == "PP" and tongues.lip(word[1]) == "aa", word
    assert tongues.lip("ൽ") == "nn" and tongues.lip(" ") == "" and marathi.lip("म") == "PP"


def test_one_small_voice_is_open_at_a_time(tmp_path, monkeypatch):
    opened = []

    class One:
        def __init__(self, folder, threads=0, voice="female", sound=None, *_):
            opened.append((folder.name, voice, sound and sound.name))

        def say(self, text):
            return np.random.default_rng(1).standard_normal(24000).astype(np.float32) * 0.1, [[0.1, "aa"]]
    monkeypatch.setattr(marathi, "Marathi", One)
    s = speak.Speaker.__new__(speak.Speaker)
    s.folder, s.threads, s.mr = tmp_path, 1, None
    for v in ("ta_rasa", "ta_rasa", "kn_rasa", "mr_rasa"):
        s.say("x", v)
    assert opened == [("ta", "female", "vocoder.onnx"), ("kn", "male", "vocoder.onnx"), ("marathi", "female", None)] and s.mr[0] == "mr"


def test_every_voice_is_one_exact_version():
    spec = importlib.util.spec_from_file_location("fetch_marathi", HERE / "fetch_marathi.py")
    f = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(f)
    assert set(f.MORE) == set(tongues.SAYS) == set(tongues.BLOCK) and all(re.fullmatch("[0-9a-f]{40}", m[1]) and all(re.fullmatch("[0-9a-f]{64}", h) for h in m[2:]) and len(m) == 5 for m in f.MORE.values())
    assert all(f"{c}_rasa" in speak.VOICES and f"{c}_rasa" not in speak.ENGLISH for c in f.MORE) and len(speak.ENGLISH) == 4
    assert "COPY --from=build /tongues /models/tongues" in (HERE / "Dockerfile").read_text("utf-8")
