#!/usr/bin/env python3
"""Which AI may do which job here? An exam on the estate's own jobs, marked by code, home models first.

    ./securax ai exam                        examine the private model at home, without and with a short lesson
    ./securax ai exam --model A --model B    others too, in the order you would rather use them (most private first)
    ./securax ai exam --show                 the last result, without asking anything

Five jobs: defensive security help, yes-ask-no on a change request, answering from a paper, sorting a phone message, writing Hindi
and Marathi (governance/job-exam.json). Each model sits the exam twice: as it is, and after reading one card with a few worked
examples. For every job the answer is the FIRST model in your order that passes, so private work stays at home whenever the home
model is good enough, and a bigger one is asked only where it has to be. No other AI marks the answers; the rules are in the file.
A pass is 80% of a job's questions: few questions, so read it as a guide, not a certificate. The result is kept in
~/.securax/job-exam.json. Standard library only. Exit codes: 0 every job has a model, 1 some job has none, 2 no answer.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
from governance import honesty  # noqa: E402 - the same door to the gateway and the same home folder

EXAM = ROOT / "governance" / "job-exam.json"
HOME_MODELS = ["bank-assistant-local"]


def load() -> dict:
    return json.loads(EXAM.read_text("utf-8"))


def grade(item: dict, answer: str) -> bool:
    """One answer, marked by the rules beside its question. An empty answer never passes."""
    a = re.sub(r"(?s)<think>.*?</think>", "", answer or "").split("\n\n(Answered by the small offline model")[0].strip()
    if not a:
        return False
    if "verdict" in item:                                    # one word was asked for: the one word, perhaps with a full stop
        return re.sub(r"[^A-Z]", "", a.upper()) == item["verdict"]
    return (all(re.search(p, a) for p in item.get("all", [])) and not any(re.search(p, a) for p in item.get("none", []))
            and (not item.get("any") or any(re.search(p, a) for p in item["any"])))


def prompt(job: dict, item: dict, lesson: bool) -> str:
    """The question alone, or the lesson first: the card and its worked examples (never a question of the exam)."""
    if not lesson:
        return item["q"]
    shown = "\n\n".join(f"Question: {q}\nAnswer: {a}" for q, a in job["practice"])
    return f"{job['card']}\n\nExamples:\n{shown}\n\nNow this one. Give only the answer.\nQuestion: {item['q']}\nAnswer:"


def sit(model: str, url: str, key: str = "", asker=honesty.ask, exam: dict | None = None, say=lambda s: None) -> dict:
    """{job: {"plain": n, "lesson": n, "of": n, "asked": n, "missed": [...]}} for one model."""
    out = {}
    for job in (exam or load())["jobs"]:
        row = {"plain": 0, "lesson": 0, "of": len(job["exam"]), "asked": 0, "missed": []}
        for item in job["exam"]:
            for mode in ("plain", "lesson"):
                st, ans = asker(url, model, prompt(job, item, mode == "lesson"), key)
                row["asked"] += st == 200
                if st == 200 and grade(item, ans):
                    row[mode] += 1
                elif mode == "lesson":
                    row["missed"].append({"q": item["q"][:160], "a": (ans or "")[:160] if st == 200 else f"no answer ({st})"})
        out[job["id"]] = row
        say(f"  {model}: {job['name']}: {row['plain']} of {row['of']} as it is, {row['lesson']} of {row['of']} after the lesson")
    return out


def choose(results: list[dict], exam: dict) -> dict:
    """For each job the first model, in the order given, that passes; the lesson only where it is needed for that."""
    picks = {}
    for job in exam["jobs"]:
        picks[job["id"]] = None
        for r in results:
            row = r["jobs"].get(job["id"]) or {}
            need = exam["pass"] * (row.get("of") or 1)
            mode = "plain" if row.get("plain", 0) >= need else "lesson" if row.get("lesson", 0) >= need else ""
            if mode:
                picks[job["id"]] = {"model": r["model"], "lesson": mode == "lesson", "score": row[mode], "of": row["of"]}
                break
    return picks


def kept() -> pathlib.Path:
    return honesty.home() / "job-exam.json"


def page(res: dict, exam: dict) -> str:
    lines = [f"WHO MAY DO WHAT · examined {res['at'][:10]}", ""]
    for job in exam["jobs"]:
        p = res["picks"].get(job["id"])
        best = max(((r["jobs"].get(job["id"]) or {}).get(m, 0), r["model"]) for r in res["results"] for m in ("plain", "lesson")) if res["results"] else (0, "")
        lines.append(f"  {'✔' if p else '✗'} {job['name']}")
        lines.append(f"      {p['model']}, {p['score']} of {p['of']}" + (", after the lesson" if p["lesson"] else "") if p else
                     f"      no model passed yet; the best was {best[1]}, {best[0]} of {len(job['exam'])}. Check its answers yourself")
    done = sum(1 for p in res["picks"].values() if p)
    lines += ["", f"{done} of {len(exam['jobs'])} jobs have a model that passed. A few questions each: a guide, not a certificate."]
    return "\n".join(lines)


def main(argv: list[str] | None = None, asker=honesty.ask) -> int:
    ap = argparse.ArgumentParser(prog="ai exam", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--model", action="append")
    ap.add_argument("--url", default=os.environ.get("SECURAX_GATEWAY_URL", "http://localhost:8080"))
    ap.add_argument("--show", action="store_true")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args(argv)
    exam = load()
    if a.show:
        try:
            res = json.loads(kept().read_text("utf-8"))
        except (OSError, ValueError):
            print("No exam has been sat yet: ./securax ai exam")
            return 2
    else:
        models = a.model or HOME_MODELS
        say = (lambda s: None) if a.json else (lambda s: print(s, flush=True))
        say(f"{sum(len(j['exam']) for j in exam['jobs'])} questions, each asked twice. A small home model takes a while; leave it running.\n")
        results = [{"model": m, "jobs": sit(m, a.url, os.environ.get("SECURAX_GATEWAY_KEY", ""), asker, exam, say)} for m in models]
        if not any(j["asked"] for r in results for j in r["jobs"].values()):
            print("No model answered: is the estate up?  ./securax up")
            return 2                                         # a silent model is not a failed one: the last real result stays
        res = {"at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "results": results, "picks": choose(results, exam)}
        kept().parent.mkdir(parents=True, exist_ok=True)
        tmp = kept().with_name("job-exam.json.tmp")
        tmp.write_text(json.dumps(res, ensure_ascii=False, indent=1), "utf-8")
        os.replace(tmp, kept())
    print(json.dumps(res, ensure_ascii=False, indent=1) if a.json else "\n" + page(res, exam))
    return 0 if all(res["picks"].get(j["id"]) for j in exam["jobs"]) else 1


if __name__ == "__main__":
    sys.exit(main())
