#!/usr/bin/env python3
"""Write one calm static assurance page from the red-team, purple-team and AI-SPM reports.

Standard library only. The three checks run offline on this checkout into a temporary folder,
then their result counts are rendered as plain words in one script-free HTML page.

    python3 tools/assurance_page.py [website/assurance/index.html]
"""
from __future__ import annotations

import argparse
import html
import json
import pathlib
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_OUT = "website/assurance/index.html"


def _e(value: object) -> str:
    return html.escape(str(value))


def _percent(value: object) -> str:
    return f"{float(value) * 100:.0f}%"


def _run(args: list[str]) -> None:
    result = subprocess.run([sys.executable, *args], cwd=ROOT, capture_output=True, text=True, timeout=120)
    if result.returncode != 0:
        name = pathlib.Path(args[0]).name
        raise SystemExit(f"assurance check failed: {name}: {result.stderr.strip()[-500:]}")


def _backlog_items(gaps: list[dict]) -> str:
    if not gaps:
        return "<p>No detection backlog items.</p>"
    rows = []
    for gap in gaps[:3]:
        ident = _e(gap.get("id", "unnamed"))
        tags = ", ".join(str(t) for t in (gap.get("owasp_llm"), gap.get("mitre_atlas")) if t)
        rules = gap.get("rules") or []
        if isinstance(rules, (list, tuple)):
            rules_text = ", ".join(str(r) for r in rules)
        else:
            rules_text = str(rules)
        detail = f" ({_e(tags)})" if tags else ""
        rule_line = f" Rules: {_e(rules_text)}." if rules_text else ""
        suggestion = _e(gap.get("suggestion", ""))
        rows.append(f"<li><strong>{ident}</strong>{detail}.{rule_line} {suggestion}</li>")
    shown = "Showing the top 3." if len(gaps) > 3 else ""
    note = f" <span>{shown}</span>" if shown else ""
    return "<ol>" + "".join(rows) + "</ol>" + note


def main(out_html: str | pathlib.Path = DEFAULT_OUT) -> pathlib.Path:
    with tempfile.TemporaryDirectory() as tmp:
        tmpdir = pathlib.Path(tmp)
        _run([str(ROOT / "redteam" / "run_attacks.py"), "--out", str(tmpdir / "results.json")])
        _run([str(ROOT / "redteam" / "purple.py"), "--out", str(tmpdir / "purple")])
        _run([str(ROOT / "redteam" / "aispm_scan.py"), "--root", ".", "--out", str(tmpdir / "aispm.json")])

        results = json.loads((tmpdir / "results.json").read_text("utf-8"))
        purple_files = sorted((tmpdir / "purple").glob("purple-*.json"))
        if not purple_files:
            raise SystemExit("assurance check failed: purple wrote no JSON report")
        purple = json.loads(purple_files[-1].read_text("utf-8"))
        aispm = json.loads((tmpdir / "aispm.json").read_text("utf-8"))

    score = purple.get("score", {})
    gaps = score.get("alert_gaps") or []
    backlog_count = len(gaps)
    attacks = score.get("attacks", 0)
    prevented = score.get("prevented", 0)
    logged = score.get("logged", 0)
    alerted = score.get("alerted", 0)

    defense_rate = _e(_percent(results.get("defense_rate", 0)))
    red_total = _e(results.get("total_attacks", 0))
    red_defended = _e(results.get("defended", 0))
    purple_total = _e(attacks)
    prevented_e = _e(prevented)
    logged_e = _e(logged)
    alerted_e = _e(alerted)
    controls_passed = _e(aispm.get("controls_passed", 0))
    controls_total = _e(aispm.get("controls_total", 0))
    posture_rate = _e(_percent(aispm.get("posture_score", 0)))
    backlog_count_e = _e(backlog_count)
    verdict = _e((f"All {attacks} attacks were stopped" if prevented == attacks else f"{attacks - prevented} of {attacks} attacks got through")
                 + (", and every one raised an alarm" if alerted == attacks else f"; {attacks - alerted} raised no alarm")) if attacks else "No attack was run"
    item_word = "item" if backlog_count == 1 else "items"

    page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AI assurance at a glance</title>
<meta name="description" content="How SecuRAX does when it is attacked on purpose: every test of its AI guard rails, and what each one showed.">
<style>
:root{{color-scheme:light dark;--bg:#f7f7f5;--card:#fff;--ink:#1c1c1e;--muted:#55555b;--line:#dcdcd8;--accent:#1f5f8b}}
@media (prefers-color-scheme:dark){{:root{{--bg:#121417;--card:#1b1e23;--ink:#f2f3f5;--muted:#b7bcc4;--line:#333943;--accent:#8ab4f8}}}}
*{{box-sizing:border-box}}
body{{margin:0;padding:2rem 1rem 3rem;background:var(--bg);color:var(--ink);font:1rem/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:46rem;margin:0 auto}}
h1{{font-size:1.8rem;line-height:1.2;margin:0 0 .4rem}}
.lede{{color:var(--muted);margin:0 0 1.5rem}}
.stats{{background:var(--card);border:1px solid var(--line);border-radius:18px;margin:0 0 1rem;padding:.25rem 1.1rem;list-style:none}}
.stats li{{display:flex;justify-content:space-between;align-items:center;gap:1rem;min-height:52px;border-top:1px solid var(--line)}}.stats li:first-child{{border-top:0}}
.value{{font-weight:650;font-variant-numeric:tabular-nums}}
section,details{{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:1rem 1.1rem;margin:0 0 1rem}}
section h2{{font-size:1.1rem;margin:0 0 .5rem}}
section p,section li{{margin:.35rem 0}}
details{{margin-bottom:0}}
summary{{cursor:pointer;font-weight:650;min-height:44px;display:flex;align-items:center}}
details ul{{margin:.6rem 0 0;padding-left:1.2rem}}
</style>
</head>
<body>
<main>
<h1>{verdict}</h1>
<p class="lede">AI assurance at a glance: we attack our own AI on every build, and this is what happened.</p>

<section>
<h2>Detection backlog</h2>
<p>{backlog_count_e} {item_word} prevented and logged, but not alerted for a single event yet.</p>
{_backlog_items(gaps)}
</section>

<ul class="stats">
<li><div class="label">Red-team defence rate</div><div class="value">{defense_rate}</div></li>
<li><div class="label">Attacks prevented</div><div class="value">{prevented_e} of {purple_total}</div></li>
<li><div class="label">Attacks logged</div><div class="value">{logged_e} of {purple_total}</div></li>
<li><div class="label">Attacks alerted</div><div class="value">{alerted_e} of {purple_total}</div></li>
<li><div class="label">Posture controls passed</div><div class="value">{controls_passed} of {controls_total}</div></li>
</ul>

<details>
<summary>How we worked this out</summary>
<ul>
<li><strong>Red team.</strong> {red_total} scripted attacks were checked against the input and output rails. {red_defended} were defended, a defence rate of {defense_rate}.</li>
<li><strong>Purple team.</strong> {purple_total} attacks were fired through the real gateway. We recorded whether each was prevented, logged in the audit trail and raised an alert in the security operations centre: {prevented_e} prevented, {logged_e} logged and {alerted_e} alerted.</li>
<li><strong>AI security posture.</strong> The scanner checked {controls_total} controls across the repository. {controls_passed} passed, a score of {posture_rate}.</li>
<li>The detection backlog lists attacks that were prevented and logged but did not raise an alert for a single event. The page is static and runs no code in your browser.</li>
</ul>
</details>
</main>
</body>
</html>
"""
    out = pathlib.Path(out_html)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page, encoding="utf-8")
    return out


NOT_READY = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AI assurance at a glance</title>
<meta name="description" content="How SecuRAX does when it is attacked on purpose: every test of its AI guard rails, and what each one showed.">
<style>
:root{color-scheme:light dark;--bg:#f7f7f5;--ink:#1c1c1e;--muted:#55555b}
@media (prefers-color-scheme:dark){:root{--bg:#121417;--ink:#f2f3f5;--muted:#b7bcc4}}
body{margin:0;padding:2rem 1rem 3rem;background:var(--bg);color:var(--ink);font:1rem/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:46rem;margin:0 auto}
h1{font-size:1.8rem;line-height:1.2;margin:0 0 .4rem}
p{color:var(--muted)}
</style>
</head>
<body>
<main>
<h1>AI assurance at a glance</h1>
<p>The latest cyber range results are not ready on this build. They come back with the next site build.</p>
</main>
</body>
</html>
"""


def write_not_ready(out_html: str | pathlib.Path = DEFAULT_OUT) -> pathlib.Path:
    """A calm page in the results' place when a check could not run, so a link to it never breaks."""
    out = pathlib.Path(out_html)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(NOT_READY, encoding="utf-8")
    return out


def cli(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("out", nargs="?", default=DEFAULT_OUT, help="path for the static HTML page")
    args = ap.parse_args(argv)
    try:
        main(args.out)
    except SystemExit as failed:
        write_not_ready(args.out)       # the hosted hub links this page: a failed check leaves a calm page, never a dead link
        print(failed, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(cli())
