"""The translation engine keeps the facts, refuses private text, and never hides a doubtful result."""
import json

import pytest

from tools import translate_text as X

EN = "22,151 complaints by 27 November.\n\u2022 Call {phone}\nhttps://a.example/x"
ES = "22.151 denuncias hasta el 27 de noviembre.\n\u2022 Llame a {phone}\nhttps://a.example/x"


@pytest.mark.parametrize("out,ok", [(ES, True), (ES.replace("22.151", "22.115"), False), (ES.replace("{phone}", "{tel}"), False),
                                    (ES.replace("\u2022 ", ""), False), (ES.replace("/x", ""), False), (EN, False), ("", False), (None, False)])
def test_every_fact_survives_or_it_is_refused(out, ok):
    assert (X.check(EN, out, "es") == "") is ok


def test_numbers_are_the_same_in_any_script():
    assert X.check("Call 1930", "\u09e7\u09ef\u09e9\u09e6 \u09a8\u09ae\u09cd\u09ac\u09b0\u09c7 \u09ab\u09cb\u09a8 \u0995\u09b0\u09c1\u09a8", "bn") == ""


def test_subtitles_keep_their_lines():
    assert X.check("One\nTwo", "Uno dos", "es", "subtitles") and not X.check("One\nTwo", "Uno\nDos", "es", "subtitles")


def test_a_fault_is_repaired_once_with_its_reason():
    seen = []

    def fake(prompt, items, key):
        seen.append(prompt)
        if "tr" in items:
            return {"faults": ["Hola: too informal"] if len(seen) < 3 else [], "back": "Good day"}
        return {"text": "Buenos d\u00edas" if len(seen) > 2 else "Hola a todos"}
    r = X.one("Good day all", "es", "post", "k", fake)
    assert r == {"text": "Buenos d\u00edas", "back": "Good day", "note": ""} and "too informal" in seen[2]


def test_what_still_fails_is_shown_and_saved(tmp_path, monkeypatch, capsys):
    monkeypatch.setenv("DEEPSEEK_API_KEY", "k")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.setattr(X.ui, "ask_deepseek", lambda p, i, k, look=False: {"faults": ["wrong sense"], "back": "b"} if look else {"text": "Hola"})
    assert X.main(["Hello there", "--to", "es", "--out", str(tmp_path)]) == 1
    assert "CHECK Spanish: wrong sense" in capsys.readouterr().out
    assert json.loads((tmp_path / "read-back.json").read_text("utf-8"))["languages"]["es"]["back"] == "b"


@pytest.mark.parametrize("text", ["Write to someone" + "@" + "mail.example.org", "Call 98" + "765 43210 now", "ABCDE" + "1234F"])
def test_private_text_is_never_sent(text, monkeypatch, capsys):
    monkeypatch.setenv("DEEPSEEK_API_KEY", "k")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.setattr(X.ui, "ask_deepseek", lambda *a, **k: pytest.fail("it was sent"))
    assert X.main([text, "--to", "es"]) == 2 and "Not sent" in capsys.readouterr().err


def test_it_says_what_to_do_next(monkeypatch, capsys):
    monkeypatch.delenv("DEEPSEEK_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    assert X.main([]) == 0 and "Spanish" in capsys.readouterr().out
    assert X.main(["Hello", "--to", "xx"]) == 2 and X.main(["Hello", "--to", "es"]) == 2


def test_with_two_providers_one_writes_and_the_other_checks():
    r = X.one("Good day", "es", "post", "g", lambda p, i, k: {"text": "Buenos d\u00edas " + k}, (lambda p, i, k: {"faults": [], "back": k}, "d"))
    assert r["text"].endswith(" g") and r["back"] == "d" and not r["note"]
