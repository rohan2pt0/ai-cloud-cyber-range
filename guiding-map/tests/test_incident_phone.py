"""The incident clock on the phone (queue incident-clock-on-phone) and the one on the machine are the same clock: the same rules, the same deadlines, the
same chained record, and a case started on one is taken in whole by the other. Fake incidents only."""
import datetime
import json
import pathlib
import re
import shutil
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
CLOCK = ROOT / "guiding-map/clock"
sys.path.insert(0, str(ROOT / "governance"))
import incident  # noqa: E402

JS = """
import * as C from %s; const rules = %s, t0 = Date.parse("2026-12-29T04:00:00Z"), id = C.newId(t0, new Uint8Array([1, 2, 3, 4, 5])), ids = Object.keys(rules);
let ev = await C.append([], "open", { id, title: "Fake: a server is encrypted \\u2013 \\u092e\\u0930\\u093e\\u0920\\u0940", detected_at: C.iso(t0), severity: "", regulators: ids, kind: "", entity_roles: ["stock-broker"], rules }, t0 + 60e3);
ev = await C.append(ev, "set", { impact: "Fake \\"quoted\\" text\\nnext line \\u20b9 \\ud83d\\ude42 \\u007f", [`applies:sebi-cscrf/other-24h`]: "yes" }, t0 + 120e3);
ev = await C.append(ev, "file", { regulator: "cert-in", obligation: "cert-in-6h", reference: "FAKE-1", filed_at: C.iso(t0 + 3600e3) }, t0 + 3601e3);
ev = await C.append(ev, "file", { regulator: "sebi-cscrf", obligation: "sebi-6h", reference: "FAKE-2", filed_at: C.iso(t0 + 7 * 3600e3) }, t0 + 7 * 3600e3);
const st = C.state(id, ev), now = t0 + 8 * 3600e3, rows = C.deadlines(st, now), bent = JSON.parse(JSON.stringify(ev)); bent[2].data.filed_at = "2026-12-29T04:01:00Z";
console.log(JSON.stringify({ id, file: C.file(ev), rows: rows.map(r => ({ regulator: r.regulator, obligation: r.obligation, status: r.status, due: r.due === null ? null : C.iso(r.due) })), ok: await C.verify(ev), bent: await C.verify(bent),
  first: C.next(C.deadlines(C.state(id, ev.slice(0, 1)), t0 + 1)).map(r => r.regulator + "/" + r.obligation), twins: C.twins(st, "cert-in", "cert-in-6h"), draft: C.draft(st, "cert-in", "cert-in-6h", x => "T" + x), ics: C.calendar(st, C.deadlines(st, t0 + 1), t0) }));
"""


@pytest.fixture(scope="module")
def phone(tmp_path_factory):
    if not shutil.which("node"):
        pytest.skip("node is not here")
    f = tmp_path_factory.mktemp("p") / "p.mjs"
    core = f.parent / "core.mjs"
    core.write_text((CLOCK / "core.js").read_text("utf-8"), "utf-8")
    f.write_text(JS % (json.dumps(core.as_uri()), (CLOCK / "rules.json").read_text("utf-8")), "utf-8")
    return json.loads(subprocess.run(["node", str(f)], capture_output=True, text=True, check=True).stdout)


def test_the_phone_carries_the_very_rules_of_the_machine():
    assert json.loads((CLOCK / "rules.json").read_text("utf-8")) == incident.load_regulators()


def test_both_count_the_same_hours_and_keep_the_same_record(phone, tmp_path, monkeypatch, capsys):
    monkeypatch.setenv("SECURAX_INCIDENT_DIR", str(tmp_path / "home"))
    monkeypatch.setattr(incident, "_mirror_push", lambda *a, **k: None)
    f = tmp_path / f"{phone['id']}.jsonl"
    f.write_text(phone["file"], "utf-8")
    assert incident.main(["import", str(f)]) == 0
    c = incident.Case(tmp_path / "home" / f"{phone['id']}.jsonl")
    assert c.verify() == [] == phone["ok"] and len(c.events()) == 4
    now = datetime.datetime(2026, 12, 29, 12, 0, tzinfo=datetime.timezone.utc)
    mine = [{k: d[k] for k in ("regulator", "obligation", "status", "due")} for d in incident.deadlines(c.state(), {}, now)]
    assert mine == phone["rows"] and {"on_time", "late", "overdue", "open"} <= {d["status"] for d in mine}
    assert incident.main(["import", str(f)]) == 0 and "0 new entries" in capsys.readouterr().out, "the same file twice changes nothing"


def test_a_changed_or_a_different_record_is_never_taken_in(phone, tmp_path, monkeypatch, capsys):
    monkeypatch.setenv("SECURAX_INCIDENT_DIR", str(tmp_path / "home"))
    monkeypatch.setattr(incident, "_mirror_push", lambda *a, **k: None)
    assert any("altered" in x for x in phone["bent"])
    f = tmp_path / "x.jsonl"
    f.write_text(phone["file"].replace("FAKE-1", "FAKE-9"), "utf-8")
    assert incident.main(["import", str(f)]) == 1 and "altered" in capsys.readouterr().out
    f.write_text(phone["file"], "utf-8")
    assert incident.main(["import", str(f)]) == 0
    c = incident.Case(tmp_path / "home" / f"{phone['id']}.jsonl")
    c.append("note", {"text": "written on the machine"})
    assert incident.main(["import", str(f)]) == 1 and len(c.events()) == 5, "what the machine knows is never replaced by less"
    for bad in ("", "{}", "[1]", phone["file"].replace(phone["id"], "../../x"), "not json"):
        f.write_text(bad, "utf-8")
        assert incident.main(["import", str(f)]) == 2, bad[:20]
    assert [p.name for p in (tmp_path / "home").iterdir()] == [f"{phone['id']}.jsonl"], "nothing half-written is left"


def test_the_nearest_hour_comes_first_and_one_notice_counts_for_all(phone):
    assert phone["first"][0].split("/")[1] not in ("board-initial", "principals"), "a rule with no hour never pushes a six-hour one down"
    assert ["cert-in", "cert-in-6h"] in phone["twins"] and ["rbi-nbfc", "cert-in"] in phone["twins"]
    assert "[not known yet]" in phone["draft"] and "<<" not in phone["draft"]


def test_the_calendar_says_nothing_of_what_happened(phone):
    assert "BEGIN:VEVENT" in phone["ics"] and "TRIGGER:-PT1H" in phone["ics"]
    assert not re.search(r"encrypt|incident of|cert|rbi:|breach", "\n".join(x for x in phone["ics"].splitlines() if x.startswith(("SUMMARY", "DESC"))), re.I)


def test_it_stays_on_the_phone():
    page, js = (ROOT / "guiding-map/clock.html").read_text("utf-8"), (CLOCK / "clock.js").read_text("utf-8")
    assert "default-src 'none'" in page and "connect-src 'self'" in page and not re.search(r"https?://", js + page)
    assert 'KEY = "sx-incidents"' in js, "a name with sx- never syncs (gmStaysHere)"
    assert js.count("fetch(") == 1
    sw = (ROOT / "guiding-map/sw.js").read_text("utf-8")
    assert all(f'"./clock{x}"' in sw for x in (".html", "/clock.js", "/core.js", "/clock.css", "/rules.json")), "it opens with no signal the first time"
