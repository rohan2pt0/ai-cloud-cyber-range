#!/usr/bin/env python3
"""The board pack: one page a board can read in five minutes, decide on, sign and print.

    ./securax board            writes portal/board.html from what this estate measured (every health check refreshes it)

Leadership oversight was the one empty spoke on the posture chart: the numbers existed, and nothing carried them to the people who
answer for them (owner 2026-12-29). The page holds a summary, the three risks that matter, the decisions asked for, where we stand
with each regulator, SEBI's Cyber Capability Index worked out from the person's own counts, and the record of the review. What is
typed stays on that device (gm_private_board: never synced). Nothing is guessed: a count nobody gave scores nothing and says so.
Standard library only; no network."""
from __future__ import annotations

import html
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "governance"))
CCI = ROOT / "governance" / "cci.json"
E = html.escape
MAPS = (("sebi-cscrf", "SEBI cyber resilience framework"), ("rbi-nbfc", "RBI directions for NBFCs"), ("rbi-free-ai", "RBI framework for AI"),
        ("nist-ai-600-1", "NIST risks of generative AI"), ("owasp-llm-agentic", "OWASP risks of AI apps and agents"))


def cci(marks: dict, table: dict | None = None) -> dict:
    """The index from the person's counts: {number: [have, of]}; for the policy [1] when done, for the SOC [score]. Pure."""
    table = table or json.loads(CCI.read_text("utf-8"))
    total, known, rows = 0.0, 0, []
    for p in table["parameters"]:
        m = marks.get(str(p["n"])) or []
        pct = None
        if p["better"] in ("done", "score"):
            pct = (100.0 * bool(m[0]) if p["better"] == "done" else min(100.0, max(0.0, float(m[0])))) if m else None
        elif len(m) == 2 and float(m[1]) > 0 and 0 <= float(m[0]) <= float(m[1]):
            pct = 100.0 * float(m[0]) / float(m[1])
        got = 0.0
        if pct is not None:
            known += 1
            got = p["weight"] * ((1 - pct / 100) if p["better"] == "down" else min(1.0, pct / p["target"]))
        total += got
        rows.append({"n": p["n"], "pct": pct, "got": round(got, 2)})
    score = round(total, 1)
    return {"score": score, "known": known, "of": len(table["parameters"]), "rows": rows,
            "rating": next(name for least, name in table["bands"] if int(score) >= least) if known == len(table["parameters"]) else ""}


def summary(data: dict) -> str:
    """Two or three plain sentences a chair can read out."""
    r = data["radar"]
    if not r:
        return "Nothing has been measured yet."
    low = sorted((a for a in r if a["demonstrated"] < a["target"]), key=lambda a: (a["demonstrated"], a["designed"]))
    live = [m for m in data["metrics"] if m["status"] != "unknown"]
    red = [m for m in live if m["status"] == "red"]
    s = f"We measure {len(r)} areas of cyber security. {len(r) - len(low)} reach the level a regulated organisation should hold, with tests to prove it; {len(low)} do not yet."
    s += (f" Today {len(red)} live checks need action." if len(red) > 1 else " Today one live check needs action." if red else " No live check needs action today.") if any(m["id"] == "backup" for m in live) else ""
    return s + (f" The weakest is “{low[0]['name']}”." if low else "")


def risks(data: dict) -> list[dict]:
    """The three that matter: what is red now, then the weakest areas."""
    out = [{"t": m["label"], "why": f"{m['value']}. {m['why']}", "do": m["action"]} for m in data["metrics"] if m["status"] == "red" and m["action"]]
    for a in sorted(data["radar"], key=lambda a: (a["demonstrated"], a["designed"])):
        if a["demonstrated"] < a["target"]:
            out.append({"t": a["name"], "why": f"{MEANS[a['code']][0]} Proven {a['demonstrated']:.1f} of 5; the level to hold is {a['target']:g}.", "do": MEANS[a["code"]][1]})
    return out[:3]


# What a weak area means for the business, and what a board can ask for: never an engineer's to-do on this page.
MEANS = {
    "GV.OC": ("We could miss a duty the law sets us, and learn it from the regulator.", "Name one owner for each law that applies, and see the list twice a year."),
    "GV.PO": ("Rules nobody approved cannot be enforced when it matters.", "Approve the security policy and its review date."),
    "GV.OV": ("Leaders learn of a weakness from the news, not from us.", "Hold this review every quarter and record what was decided."),
    "GV.RM": ("We take risks nobody chose to take.", "Approve how much risk we accept, and review the register each quarter."),
    "GV.SC": ("One supplier's bad day becomes ours.", "See the suppliers we cannot work without, and how we would leave each."),
    "ID.AM": ("What we do not know we own, we cannot protect.", "Approve the list of systems we cannot run without."),
    "ID.RA": ("An attacker may find our weak spots before we do.", "Ask for one risk score a quarter, and a watch for fake copies of our site."),
    "PR.AA": ("One stolen sign-in could open too much.", "Ask for a quarterly review of who can reach what."),
    "PR.DS": ("Customers' data could be read or lost.", "Ask where customer data sits and which copies are encrypted."),
    "PR.IP": ("A change made in a hurry could open a door.", "Ask for the outside security test before each major release."),
    "PR.MA": ("Known holes stay open longer than the regulator allows.", "Ask for the share of fixes made in time, each quarter."),
    "DE.CM": ("An intruder could stay unseen.", "Ask which critical systems nobody is watching."),
    "DE.DP": ("Quiet attacks go unnoticed until the damage shows.", "Ask for a planned hunt each quarter and its result."),
    "RS.MA": ("The first hour of a crisis is lost deciding who does what.", "Approve the crisis plan and take part in one exercise a year."),
    "RS.CO": ("A late report to the regulator adds a penalty to the damage.", "Confirm who may report within six hours, day or night."),
    "RS.AN": ("Without good evidence we cannot say what was taken.", "Agree in advance which outside experts we would call."),
    "RS.IM": ("The same failure happens twice.", "See the open lessons and their dates each quarter."),
    "RC.RP": ("Customers could wait days for service to return.", "Set the date of the next full recovery exercise."),
    "RC.IM": ("Our recovery works, a partner's does not, and customers see no difference.", "Bring one key partner into the next exercise."),
    "EV.ST": ("New kinds of attack find us with last year's defences.", "Ask once a year what has changed and what we will do about it."),
}
DECISIONS = ("Approve how much cyber risk we accept, and which risks we do not.", "Approve the list of systems we cannot run without.",
             "Set the date of the next recovery exercise, and who takes part.")

CSS = """
.sheet{max-width:52rem;margin:0 auto;padding:20px 16px 64px}h1{font-size:1.7rem;line-height:1.2;margin:.2em 0}h2{font-size:1.2rem;margin:0 0 8px}
.b{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px;margin:0 0 16px;break-inside:avoid}.b p{max-width:62ch}
.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:12px;margin:0;padding:0;list-style:none}.nums b{display:block;font-size:1.6rem;line-height:1.2}
.r{border-top:1px solid var(--line);padding:12px 0}.r:first-of-type{border-top:0}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
label{display:block;font-size:1rem;color:var(--mut);margin-top:8px}input,textarea,select{width:100%;box-sizing:border-box;min-height:44px;padding:9px 12px;font:inherit;font-size:16px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink)}
textarea{min-height:5.5em;resize:vertical}button{min-height:48px;padding:10px 22px;border-radius:999px;border:0;background:var(--ink);color:var(--bg);font:600 1rem/1.2 inherit;font-family:inherit;cursor:pointer}
.mut{color:var(--mut)}table{width:100%;border-collapse:collapse}td,th{text-align:start;padding:9px 6px 9px 0;overflow-wrap:anywhere;hyphens:auto;border-top:1px solid var(--line);vertical-align:top}thead th{border-top:0}summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600}
.sign{display:grid;grid-template-columns:1fr 1fr;gap:28px 24px;margin-top:36px}.sign span{border-top:1px solid var(--ink);padding-top:6px}a{color:inherit}.back{display:inline-block;padding:12px 0}
@media (max-width:34rem){.two{grid-template-columns:1fr}table{font-size:.95rem}.sign{gap:28px 12px}}.sheet *{min-width:0}
@media print{.no-print{display:none!important}body{background:#fff}.sheet{padding:0;max-width:none}.b{border-color:#bbb;border-radius:0;padding:12px}input,textarea,select{border:0;border-bottom:1px solid #999;border-radius:0;min-height:0;padding:2px 0;background:none;resize:none}}
"""

JS = r"""
(function () {
  "use strict";
  var KEY = "gm_private_board", D = JSON.parse(document.getElementById("cci").textContent), s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
  if (typeof s !== "object" || Array.isArray(s)) s = {};
  var all = [].slice.call(document.querySelectorAll("[data-k]"));
  function score() {
    var total = 0, known = 0, gaps = [];
    D.parameters.forEach(function (p) {
      var a = s["c" + p.n + "a"], b = s["c" + p.n + "b"], pct = null, got = 0, out = document.getElementById("o" + p.n);
      if (p.better === "done") pct = a === "yes" ? 100 : a === "no" ? 0 : null;
      else if (p.better === "score") pct = a !== undefined && a !== "" && +a >= 0 && +a <= 100 ? +a : null;
      else if (a !== undefined && a !== "" && +b > 0 && +a >= 0 && +a <= +b) pct = 100 * a / b;
      if (pct !== null) { known++; got = p.weight * (p.better === "down" ? 1 - pct / 100 : Math.min(1, pct / p.target)); }
      total += got; gaps.push({ n: p.name, g: p.weight - got });
      out.textContent = pct === null ? "Not counted yet" : Math.round(pct) + "%, " + got.toFixed(1) + " of " + p.weight + " points";
    });
    total = Math.round(total * 10) / 10;
    var done = known === D.parameters.length, band = D.bands.filter(function (x) { return Math.floor(total) >= x[0]; })[0];
    document.getElementById("cciN").textContent = known ? total.toFixed(1) + " of 100" : "Not started";
    document.getElementById("cciS").textContent = !known ? "Open the list and type two counts for each line. It adds up by itself."
      : (done ? "Rating: " + band[1] + ". " : known + " of " + D.parameters.length + " lines counted; the rating shows when all are. ") + "Most to gain: " + gaps.sort(function (x, y) { return y.g - x.g; }).slice(0, 3).map(function (x) { return x.n.toLowerCase(); }).join(", ") + ".";
  }
  all.forEach(function (e) {
    var k = e.getAttribute("data-k"); if (typeof s[k] === "string") e.value = s[k];
    e.addEventListener("input", function () { s[k] = e.value; var ok = true; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (x) { ok = false; } document.getElementById("saved").textContent = ok ? "Kept on this device" : "Not kept: this browser has no room"; score(); });
  });
  document.getElementById("print").addEventListener("click", function () { window.print(); });
  score();
})();
"""


def page(data: dict, maps: dict, static: bool = False) -> str:
    from cockpit import CSS as LOOK
    table = json.loads(CCI.read_text("utf-8"))
    r = data["radar"]
    ok = sum(a["demonstrated"] >= a["target"] for a in r)
    by = {m["id"]: m for m in data["metrics"]}
    nums = [(f"{ok} of {len(r)}", "areas proven at the level to hold"), (f"{data['coverage'].get('sebi-cscrf', by.get('cov-cscrf', {}).get('value', '—'))}", "of SEBI's software duties")]
    if not static and by.get("backup", {}).get("status") not in (None, "unknown"):
        nums += [(by["backup"]["value"].split(" (")[0], "newest backup"), (str(sum(m["status"] == "red" for m in data["metrics"])), "live checks to act on")]
    h = ["<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Board pack</title>"
         "<meta name='description' content='A cyber risk summary a board can read in five minutes, decide on, sign and print.'>"
         "<meta name='color-scheme' content='light dark'><style>", LOOK, CSS, "</style></head><body><main class='sheet'>",
         "<p class='no-print'><a class='back' href='cockpit.html'>‹ Health at a glance</a></p><h1>Cyber risk: summary for the board</h1>",
         "<div class='two'><label>Organisation<input data-k='org' autocomplete='organization' placeholder='Name'></label><label>Period<input data-k='period' placeholder='Quarter or half year'></label></div><br>",
         f"<section class='b'><h2>In one minute</h2><p>{E(summary(data))}</p><ul class='nums'>", "".join(f"<li><b>{E(str(a))}</b>{E(b)}</li>" for a, b in nums), "</ul>",
         "<label>Add in your own words<textarea data-k='words' placeholder='What changed since the last review, and what it means for customers'></textarea></label></section>",
         "<section class='b'><h2>The three risks that matter most</h2>"]
    for i, x in enumerate(risks(data)):
        h.append(f"<div class='r'><b>{E(x['t'])}</b><br>{E(x['why'])}<br><span class='mut'>Next step: {E(x['do'])}</span><div class='two'><label>Who answers for it<input data-k='r{i}w'></label><label>By when<input type='date' data-k='r{i}d'></label></div></div>")
    h.append("</section><section class='b'><h2>Decisions we ask for</h2>")
    for i, x in enumerate(DECISIONS):
        h.append(f"<div class='r'><label>Decision {i + 1}<textarea data-k='d{i}'>{E(x)}</textarea></label><label>Outcome<select data-k='d{i}o'><option value=''>To be decided</option><option>Approved</option><option>Approved with changes</option><option>Deferred</option></select></label></div>")
    asks = json.loads((ROOT / "governance" / "giants-stack.json").read_text("utf-8"))["steps"]
    h.append("</section><section class='b'><h2>Seven questions other companies learned to ask too late</h2><p>In order: protect first, grow later. Ask one at each meeting.</p>"
             f"<div class='r'><b>1. {E(asks[0]['group']['ask'])}</b><br>{E(asks[0]['group']['do'])}</div><details><summary>The other six</summary>"
             + "".join(f"<div class='r'><b>{n}. {E(s['group']['ask'])}</b><br>{E(s['group']['do'])}<br><span class='mut'>{E(s['lesson'])}</span></div>" for n, s in enumerate(asks[1:], 2)) + "</details>")
    h.append("</section><section class='b'><h2>SEBI Cyber Capability Index</h2><ul class='nums'><li><b id='cciN'></b>your score</li></ul><p id='cciS' role='status'></p>"
             f"<details><summary>The {len(table['parameters'])} counts</summary>")
    for p in table["parameters"]:
        n = p["n"]
        goal = "none" if p["better"] == "down" else "in place" if p["better"] == "done" else f"{p['target']}%"
        if p["better"] == "done":
            f = f"<label>Approved, and reviewed this year<select data-k='c{n}a'><option value=''>Choose</option><option value='yes'>Yes</option><option value='no'>No</option></select></label>"
        elif p["better"] == "score":
            f = f"<label>{E(p['have'])}, 0 to 100<input type='number' min='0' max='100' inputmode='decimal' data-k='c{n}a'></label>"
        else:
            f = (f"<div class='two'><label>{E(p['have'])}<input type='number' min='0' inputmode='decimal' data-k='c{n}a'></label>"
                 f"<label>{E(p['of'])}<input type='number' min='0' inputmode='decimal' data-k='c{n}b'></label></div>")
        h.append(f"<div class='r'><b>{n}. {E(p['name'])}</b> <span class='mut'>target {goal}, {p['weight']} points, {E(p['clause'])}</span>{f}<div id='o{n}' class='mut' role='status'></div></div>")
    h.append("</details><details class='no-print'><summary>How we worked this out</summary><p>The lines, weights, targets and ratings are SEBI's (CSCRF, Annexure-K). SEBI does not say how a part-met target scores, so we give the share "
             "of the target you reached. SEBI also fails an organisation that is below the cut-off in any one area. Stock exchanges and the like need an outside assessor every half year; qualified firms assess themselves once a year. "
             f"<a href='{E(table['source'])}' rel='noopener'>The circular</a></p></details></section>")
    h.append("<section class='b'><h2>Where we stand with each regulator</h2><table><thead><tr><th>Rulebook</th><th>Proven</th><th>Partly</th><th>To build</th><th>Yours</th></tr></thead><tbody>")
    for key, name in MAPS:
        c = {k: sum(i["status"] == k for i in maps[key]["items"]) for k in ("supported", "partial", "gap", "entity")}
        h.append(f"<tr><td>{E(name)}</td><td>{c['supported']}</td><td>{c['partial']}</td><td>{c['gap']}</td><td>{c['entity']}</td></tr>")
    h.append("</tbody></table><p class='mut'>Our own assessment of what the software does. It is not an audit. Yours: board, people and contract duties, which no software can meet.</p></section>")
    h.append("<section class='b'><h2>Record of the review</h2><div class='two'><label>Date<input type='date' data-k='date'></label><label>Next review<input type='date' data-k='next'></label></div>"
             "<label>Present<textarea data-k='present'></textarea></label><label>Actions agreed<textarea data-k='actions' placeholder='What, who, by when'></textarea></label>"
             "<div class='sign'><span>Chair</span><span>Head of information security</span></div></section>"
             "<p class='no-print'><button type='button' id='print'>Print or save as PDF</button></p><p class='mut no-print'><span id='saved' role='status'>What you type stays on this device.</span></p></main>")
    h.append("<script type='application/json' id='cci'>" + json.dumps({k: table[k] for k in ("bands", "parameters")}).replace("<", "\\u003c") + "</script><script>" + JS + "</script></body></html>")
    return "".join(h)


def write(out: pathlib.Path, data: dict, static: bool = False) -> pathlib.Path:
    maps = {k: json.loads((ROOT / "governance" / f"regmap-{k}.json").read_text("utf-8")) for k, _ in MAPS}
    from cockpit import atomic_write
    atomic_write(out, page(data, maps, static))
    return out


def main() -> int:
    import cockpit
    _, data, _ = cockpit.build(fast=True)
    print(f"The board pack is ready: {write(cockpit.OUT.parent / 'board.html', data)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
