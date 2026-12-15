"""The audit chain is anchored off-box: a daily head is written to a separate folder, and a later check proves the log still holds it."""
import datetime as dt
import importlib.util
import io
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
_s = importlib.util.spec_from_file_location("auditchain", ROOT / "governance" / "auditchain.py")
ac = importlib.util.module_from_spec(_s)
_s.loader.exec_module(ac)


def _line(boot, seq, prev, decision="boot"):
    ev = {"decision": decision, "chain": {"boot": boot, "seq": seq, "prev": prev}}
    ev["h"] = ac.chain_hash(ev)
    return json.dumps(ev)


def _head(path, boot, seq, prev, ts="2026-12-09T00:00:00Z"):
    path.write_text(json.dumps({"boot": boot, "seq": seq, "prev": prev, "ts": ts}))
    return path


def test_anchor_writes_only_the_head_keys(tmp_path):
    head = _head(tmp_path / "head.json", "run-a", 7, "a" * 64)
    out = ac.anchor(head, tmp_path, "2026-12-09")
    f = tmp_path / "audit-anchors" / "2026-12-09.json"
    assert pathlib.Path(out) == f and f.exists()
    assert set(json.loads(f.read_text())) == {"boot", "seq", "prev", "ts"}


def test_anchor_keeps_at_most_400_files(tmp_path):
    d = tmp_path / "audit-anchors"
    d.mkdir()
    first = dt.date(2025, 1, 1)
    for i in range(400):
        (d / f"{first + dt.timedelta(days=i)}.json").write_text("{}")
    oldest = f"{first}.json"
    head = _head(tmp_path / "head.json", "run-a", 1, "b" * 64)
    ac.anchor(head, tmp_path, "2026-12-09")
    names = sorted(p.name for p in d.iterdir())
    assert len(names) == 400 and oldest not in names


def test_check_anchor_passes_when_the_event_is_present_and_unchanged(tmp_path):
    line = _line("run-a", 7, "c" * 64)
    ev = json.loads(line)
    head = _head(tmp_path / "head.json", "run-a", 7, ev["h"])
    ac.anchor(head, tmp_path, "2026-12-09")
    assert ac.check_anchor(tmp_path, [line]) == (1, [])


def test_check_anchor_flags_an_edited_event_and_names_the_date(tmp_path):
    line = _line("run-a", 7, "c" * 64)
    ev = json.loads(line)
    head = _head(tmp_path / "head.json", "run-a", 7, ev["h"])
    ac.anchor(head, tmp_path, "2026-12-09")
    ev["h"] = "d" * 64
    n, probs = ac.check_anchor(tmp_path, [json.dumps(ev)])
    assert n == 1 and probs and any("2026-12-09" in p for p in probs)


def test_check_anchor_flags_an_edited_body_that_kept_the_hash(tmp_path):
    ev = json.loads(_line("run-a", 7, "c" * 64))
    head = _head(tmp_path / "head.json", "run-a", 7, ev["h"])
    ac.anchor(head, tmp_path, "2026-12-09")
    ev["decision"] = "login"                                       # the body changed, the stored h was left alone
    n, probs = ac.check_anchor(tmp_path, [json.dumps(ev)])
    assert n == 1 and probs and any("2026-12-09" in p for p in probs)


def test_check_anchor_flags_a_cut_event_and_names_the_date(tmp_path):
    line = _line("run-a", 7, "c" * 64)
    ev = json.loads(line)
    head = _head(tmp_path / "head.json", "run-a", 7, ev["h"])
    ac.anchor(head, tmp_path, "2026-12-09")
    n, probs = ac.check_anchor(tmp_path, [_line("run-a", 8, ev["h"])])
    assert n == 1 and probs and any("2026-12-09" in p for p in probs)


def test_check_anchor_is_quiet_without_anchors(tmp_path):
    assert ac.check_anchor(tmp_path, [_line("run-a", 1, "0" * 64)]) == (0, [])


def test_check_anchor_matches_the_boot_and_the_seq_not_either_one(tmp_path):
    ev = json.loads(_line("run-a", 7, "c" * 64))
    head = _head(tmp_path / "head.json", "run-a", 7, ev["h"])
    ac.anchor(head, tmp_path, "2026-12-09")
    decoy = {"decision": "boot", "chain": {"boot": "run-b", "seq": 7, "prev": "c" * 64}, "h": ev["h"]}
    n, probs = ac.check_anchor(tmp_path, [json.dumps(decoy)])       # same hash, wrong run: still not the anchored line
    assert n == 1 and probs


def test_the_anchor_cli_writes_the_anchor(tmp_path, monkeypatch):
    head = _head(tmp_path / "head.json", "run-a", 3, "e" * 64)
    monkeypatch.setattr(sys, "argv", ["auditchain.py", "anchor", str(head), str(tmp_path)])
    assert ac.main() == 0
    assert (tmp_path / "audit-anchors" / f"{dt.date.today().isoformat()}.json").exists()
    monkeypatch.setattr(sys, "argv", ["auditchain.py", "anchor", str(head), str(tmp_path), "2026-01-02"])
    assert ac.main() == 0 and (tmp_path / "audit-anchors" / "2026-01-02.json").exists()


def test_the_anchor_cli_returns_usage_without_an_off_dir(monkeypatch):
    monkeypatch.setattr(sys, "argv", ["auditchain.py", "anchor", "head.json"])
    assert ac.main() == 2


def test_the_check_cli_returns_usage_without_an_off_dir(monkeypatch):
    monkeypatch.setattr(sys, "argv", ["auditchain.py", "check-anchor"])
    assert ac.main() == 2


def test_the_check_cli_is_quiet_then_flags_a_cut(tmp_path, monkeypatch):
    monkeypatch.setattr(sys, "argv", ["auditchain.py", "check-anchor", str(tmp_path)])
    monkeypatch.setattr(sys, "stdin", io.StringIO(""))
    assert ac.main() == 1                                          # no anchors yet: cannot prove it, so it is not silent
    ev = json.loads(_line("run-a", 7, "c" * 64))
    ac.anchor(_head(tmp_path / "head.json", "run-a", 7, ev["h"]), tmp_path, "2026-12-09")
    monkeypatch.setattr(sys, "stdin", io.StringIO(_line("run-a", 7, "c" * 64) + "\n"))
    assert ac.main() == 0                                          # the anchored line is present and unchanged
    monkeypatch.setattr(sys, "stdin", io.StringIO(_line("run-a", 8, ev["h"]) + "\n"))
    assert ac.main() == 1                                          # the anchored line was cut


def test_anchor_never_removes_the_anchor_it_just_wrote(tmp_path):
    d = tmp_path / "audit-anchors"
    d.mkdir()
    first = dt.date(2026, 1, 1)
    for i in range(400):
        (d / f"{first + dt.timedelta(days=i)}.json").write_text("{}")
    head = _head(tmp_path / "head.json", "run-a", 1, "a" * 64)
    out = ac.anchor(head, tmp_path, "2025-06-01")                # older than every anchor: it must still be kept
    assert pathlib.Path(out).exists() and len(list(d.iterdir())) == 400


def test_anchor_returns_none_when_it_cannot_write(tmp_path):
    afile = tmp_path / "afile"
    afile.write_text("x")                                        # the off-site path is not a folder
    head = _head(tmp_path / "head.json", "run-a", 1, "a" * 64)
    assert ac.anchor(head, afile, "2026-12-09") is None


def test_check_anchor_flags_an_anchor_that_is_not_a_head(tmp_path):
    d = tmp_path / "audit-anchors"
    d.mkdir()
    (d / "2026-12-09.json").write_text("[]")                     # valid JSON, but not a head
    n, probs = ac.check_anchor(tmp_path, [])
    assert n == 1 and probs


def test_anchor_makes_the_folder_and_the_cli_reports_a_missing_head(tmp_path, monkeypatch):
    head = _head(tmp_path / "head.json", "run-a", 1, "a" * 64)
    out = ac.anchor(head, tmp_path / "new" / "off", "2026-12-09")     # the off-site folder itself need not exist yet
    assert out and (tmp_path / "new" / "off" / "audit-anchors" / "2026-12-09.json").exists()
    monkeypatch.setattr(sys, "argv", ["auditchain.py", "anchor", str(tmp_path / "missing.json"), str(tmp_path)])
    assert ac.main() == 1                                             # no head: warn and return, never a crash


def test_anchor_reports_nothing_for_a_head_it_cannot_use(tmp_path):
    assert ac.anchor(tmp_path / "missing.json", tmp_path, "2026-12-09") is None
    bad = tmp_path / "bad.json"
    bad.write_text('{"boot":"x","seq":1,"prev":"y"}')             # no ts: not a usable head
    assert ac.anchor(bad, tmp_path, "2026-12-09") is None


def test_a_damaged_anchor_file_is_reported(tmp_path):
    d = tmp_path / "audit-anchors"
    d.mkdir()
    (d / "2026-12-09.json").write_text("not json")
    n, probs = ac.check_anchor(tmp_path, [])
    assert n == 1 and probs


def test_the_verify_cli_still_runs_by_default(monkeypatch):
    monkeypatch.setattr(sys, "argv", ["auditchain.py"])
    monkeypatch.setattr(sys, "stdin", io.StringIO(_line("run-a", 1, "0" * 64) + "\n"))
    assert ac.main() == 0
    monkeypatch.setattr(sys, "stdin", io.StringIO(_line("run-a", 5, "f" * 64) + "\n"))   # starts mid-chain
    assert ac.main() == 1                                                                # fails without --rotated


def test_the_backup_anchors_the_head_off_site_and_never_fails():
    cli = (ROOT / "securax").read_text("utf-8")
    assert 'auditchain.py" anchor "$_AD/head.json" "$OFF"' in cli              # the head is anchored off-site
    assert 'docker compose --profile ai cp gateway:/var/lib/securax/audit-head.json' in cli
    assert "Could not anchor the audit chain off-site (the backup is fine)" in cli   # a failure warns, never aborts
