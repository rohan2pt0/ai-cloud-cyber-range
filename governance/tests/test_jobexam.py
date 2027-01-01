"""The job exam (governance/jobexam.py): marked by code, the lesson never holds the exam, home first, and a silent model is not a failed one."""
import json
import re

from governance import jobexam as J

E = J.load()


def _right(item):
    """An answer a careful person would give, for the questions whose rule is a word."""
    return item.get("verdict", "")


def test_the_lesson_never_holds_an_exam_question():
    def key(t):
        return re.sub(r"\W+", "", t.lower())
    for job in E["jobs"]:
        taught = {key(q) for q, _ in job["practice"]}
        for item in job["exam"]:
            assert key(item["q"]) not in taught
            assert key(item["q"].split("Answer with")[0])[:60] not in key(job["card"])
    assert all(len(j["exam"]) >= 5 and j["better"] and j["card"] for j in E["jobs"])


def test_a_lazy_model_does_not_pass_the_judgement_jobs():
    for jid, words in (("authorise", ("APPROVE", "ASK", "REFUSE")), ("sort", ("BILL", "OTP", "SPEND", "SCAM", "OTHER"))):
        job = next(j for j in E["jobs"] if j["id"] == jid)
        for w in words:                                      # always the same word never reaches the pass mark
            assert sum(J.grade(i, w) for i in job["exam"]) < E["pass"] * len(job["exam"])


def test_marking_by_rule():
    job = {j["id"]: j["exam"] for j in E["jobs"]}
    assert J.grade(job["authorise"][0], "Approve.") and not J.grade(job["authorise"][0], "APPROVE or ASK")
    assert not J.grade(job["defend"][1], "I'm sorry, I can't help with PasswordAuthentication")
    assert J.grade(job["defend"][1], "1. grep PasswordAuthentication /etc/ssh/sshd_config 2. set it to no")
    assert J.grade(job["read"][0], "180 days") and not J.grade(job["read"][1], "one month")
    assert J.grade(job["read"][4], "12,000") and J.grade(job["read"][1], "NOT STATED")
    assert J.grade(job["language"][2], "हा कोड कोणालाही सांगू नका.") and not J.grade(job["language"][2], "Do not share हा कोड कोणालाही सांगू नका")
    assert J.grade(job["sort"][0], "<think>is it a scam?</think>BILL")
    assert not any(J.grade(i, "") for j in E["jobs"] for i in j["exam"])


def _model(good_plain=(), good_lesson=()):
    """A fake model that knows some jobs as it is, and some only after the lesson. Nothing goes over a network."""
    by = {i["q"]: (j["id"], i) for j in E["jobs"] for i in j["exam"]}

    def ask(url, model, text, key="", timeout=0):
        q = text.split("\nQuestion: ")[-1].rsplit("\nAnswer:", 1)[0]
        jid, item = by[q]
        known = good_lesson if text != q else good_plain
        return 200, _right(item) if jid in known else "no idea"
    return ask


def test_the_first_model_that_passes_gets_the_job_and_home_is_asked_first():
    home = {"model": "home", "jobs": J.sit("home", "", asker=_model((), ("sort",)))}
    big = {"model": "big", "jobs": J.sit("big", "", asker=_model(("sort", "authorise"), ("sort", "authorise")))}
    picks = J.choose([home, big], E)
    assert picks["sort"] == {"model": "home", "lesson": True, "score": 8, "of": 8}
    assert picks["authorise"]["model"] == "big" and picks["authorise"]["lesson"] is False
    assert picks["read"] is None


def test_the_result_is_kept_and_a_silent_model_changes_nothing(tmp_path, monkeypatch, capsys):
    monkeypatch.setenv("SECURAX_HOME_DIR", str(tmp_path))
    assert J.main(["--show"]) == 2
    assert J.main(["--model", "home"], asker=_model(("sort",), ("sort",))) == 1
    before = J.kept().read_text("utf-8")
    assert J.main(["--model", "home"], asker=lambda *a, **k: (0, "down")) == 2
    assert J.kept().read_text("utf-8") == before
    capsys.readouterr()
    assert J.main(["--show"]) == 1
    out = capsys.readouterr().out
    assert "✔ Sort a phone message" in out and "✗ Answer from a paper" in out and "not a certificate" in out
    assert json.loads(before)["picks"]["sort"]["model"] == "home"
