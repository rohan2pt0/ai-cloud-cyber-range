"""The translator keeps only what code accepts, never touches a reviewed word, and sends only the app's own English."""
import json
import re

import pytest

from tools import translate_ui as T


@pytest.mark.parametrize("en,out,lang,ok", [
    ("Later ({n})", "नंतर ({n})", "mr", True),
    ("Later ({n})", "नंतर", "mr", False),                       # the count was lost
    ("Save 10% now", "आता 20% वाचवा", "mr", False),             # a number changed
    ("Save", "Save", "hi", False),                              # not translated
    ("Save", "સાચવો", "gu", True),
    ("Save", "सहेजें", "gu", False),                            # the wrong script
    ("Your SIP", "तुमची एसआयपी", "mr", False),                  # a kept term was rewritten
    ("Save", "<b>जतन करा</b>", "mr", False),
    ("Save", "जतन करा https://x.example", "mr", False),
    ("Save", "जतन करा " * 20, "mr", False),
    ("Save", "সংরক্ষণ করুন", "bn", True),
    ("Save", "सहेजें", "bn", False),                            # the wrong script
    ("Save 10% now", "Ahorra un 10% ahora", "es", True),
    ("Save this for later", "Save this for later", "es", False),  # not translated
    ("Save", None, "mr", False),
    ("Save", {"a": 1}, "mr", False),
])
def test_only_a_sound_answer_is_kept(en, out, lang, ok):
    assert (T.check(en, out, lang) == "") is ok


def test_a_refused_answer_is_asked_once_more_with_the_reason():
    calls = []

    def fake(prompt, items, key):
        calls.append(prompt)
        return {k: ("जतन करा" if len(calls) > 1 else "Save") for k in items}

    kept, refused = T.translate("mr", ["Save it zz"], "k", fake)
    assert kept == {"Save it zz": "जतन करा"} and not refused and len(calls) == 2 and "was refused" in calls[1]


def test_the_scripts_own_digits_are_the_same_number():
    kept, refused = T.translate("mr", ["Focus 25 min on zz"], "k", lambda p, i, k: {x: "यावर २५ मिनिटे लक्ष द्या" for x in i})
    assert kept == {"Focus 25 min on zz": "यावर 25 मिनिटे लक्ष द्या"} and not refused


def test_a_refused_text_is_not_paid_for_twice(monkeypatch):
    src = T.missing("mr", redo=True)[0]
    monkeypatch.setattr(T, "skipped", lambda: {"mr": {src: "too long"}})
    assert src not in T.missing("mr") and src in T.missing("mr", redo=True)


def test_a_provider_that_stops_loses_nothing(capsys):
    n = []

    def fake(prompt, items, key):
        n.append(1)
        if len(n) > 1:
            raise RuntimeError("HTTP 429")
        return {k: "ठीक" for k in items}

    kept, _ = T.translate("hi", [f"word {chr(97 + i // 26)}{chr(97 + i % 26)}" for i in range(T.BATCH + 5)], "k", fake)
    assert len(kept) == T.BATCH


def test_a_second_model_finds_wrong_meanings_and_silence_is_not_approval():
    def fake(prompt, items, key, look=False):
        assert look and all(set(v) == {"en", "tr"} for v in items.values())
        return {k: "gym exercise, not calculated" for k, v in items.items() if v["en"] == "worked out for you"} | {"s999": "invented"}

    assert T.second_look("hi", {"worked out for you": "कसरत", "Save": "सहेजें"}, "k", fake) == {"worked out for you": "gym exercise, not calculated"}

    def dead(*a, **k):
        raise RuntimeError("HTTP 402")
    assert T.second_look("hi", {"Save": "सहेजें"}, "k", dead) == {"Save": "it could not be checked"}


def test_reviewed_words_are_locked_and_shown_as_the_example():
    rev = T.load("reviewed.json")
    for lang in T.BUILT_IN:
        have = T.load(f"lifeos.{lang}.json")["strings"]
        assert len(rev[lang]) >= 40 and all(k in have for k in rev[lang])
        assert not set(rev[lang]) & set(T.missing(lang, redo=True))
    seen = []
    T.translate("mr", ["Save it zz"], "k", lambda p, i, k: seen.append(p) or {})
    assert "Move = हालचाल" in seen[0]


def test_no_personal_or_made_up_person_text_is_in_the_list():
    src = T.load("lifeos.source.json")["strings"]
    assert not [s for s in src if re.search(r"Zzfake|[a-z0-9]@[a-z]+\.", s)]
    assert len(src) == len(set(src))


def test_the_job_with_the_key_cannot_write():
    y = (T.ROOT / ".github/workflows/translate.yml").read_text(encoding="utf-8")
    draft, publish = y.split("\n  publish:\n")
    assert "GEMINI_API_KEY" in draft and "contents: write" not in draft and "persist-credentials: false" in draft
    assert "GEMINI_API_KEY" not in publish and "secrets." not in publish
    assert sorted(T.BUILT_IN) == ["gu", "hi", "mr"]
    assert "'" + ",".join(T.LANGS) + "'" in draft          # the nightly run tops up every language the app offers


def test_a_downloaded_language_has_its_own_file_and_may_begin_empty(monkeypatch, tmp_path):
    assert T.catalog("mr") == "lifeos.mr.json" and T.catalog("es") == "more/es.json"
    monkeypatch.setattr(T, "I18N", tmp_path)
    new = T.words("es")
    assert new["strings"] == {} and new["_meta"]["locale"] == "es-ES" and "native Spanish" in new["_meta"]["note"]


def test_the_daily_thought_is_kept_by_its_english_line_and_a_wrong_meaning_is_left_out(tmp_path, monkeypatch):
    """A line that changes falls back to English; what a second look calls wrong twice never ships (31 Dec 2026)."""
    (tmp_path / "t").mkdir()
    (tmp_path / "i18n").mkdir()
    lines = [{"id": "a", "text": "Fake calm line.", "who": "Fake Person", "src": "Fake Book 2.47"}, {"id": "b", "text": "Fake wrong line.", "who": "Fake Person", "src": "Fake Book 2.47"}]
    (tmp_path / "t" / "thoughts.json").write_text(json.dumps({"thoughts": lines}), encoding="utf-8")
    for name in ("reviewed.json", "glossary.hi.json"):
        (tmp_path / "i18n" / name).write_text('{"keep": [], "terms": {}}' if "glossary" in name else "{}", encoding="utf-8")
    (tmp_path / "i18n" / "lifeos.hi.json").write_text('{"_meta": {}, "strings": {}}', encoding="utf-8")
    (tmp_path / "i18n" / "thoughts").mkdir()
    (tmp_path / "i18n" / "thoughts" / "hi.json").write_text(json.dumps({"_meta": {}, "strings": {"A line that is gone.": "पुराना"}}), encoding="utf-8")
    monkeypatch.setattr(T, "THOUGHTS", tmp_path / "t")
    monkeypatch.setattr(T, "I18N", tmp_path / "i18n")

    def call(prompt, items, key):
        if "tr" in next(iter(items.values())):
            return {k: "wrong meaning" for k, v in items.items() if v["en"] == "Fake wrong line."}
        return {k: "नकली 2.47" if "2.47" in s else "नकली" for k, s in items.items()}

    new, bad, left = T.thoughts("hi", 100, "fake", call)
    got = json.loads((tmp_path / "i18n" / "thoughts" / "hi.json").read_text(encoding="utf-8"))["strings"]
    assert set(got) == {"Fake calm line.", "Fake Person", "Fake Book 2.47"} and (new, left) == (3, 1)
