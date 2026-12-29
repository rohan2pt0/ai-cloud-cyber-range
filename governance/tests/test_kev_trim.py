"""The KEV feed is trimmed to the fields we keep, newest first, with a floor on how much may be lost."""
import importlib.util
import json
import pathlib

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
_s = importlib.util.spec_from_file_location("kev_trim", ROOT / "tools" / "kev_trim.py")
mod = importlib.util.module_from_spec(_s)
_s.loader.exec_module(mod)


def _row(cve, vendor="Acme", product="Widget", added="2026-01-01", ransom="Unknown"):
    return {"cveID": cve, "vendorProject": vendor, "product": product,
            "dateAdded": added, "knownRansomwareCampaignUse": ransom}


def _feed(rows, made="2026-01-01"):
    return {"dateReleased": made, "vulnerabilities": rows}


def _valid_rows(n, added="2026-01-01"):
    return [_row(f"CVE-2024-{1000 + i}", added=added) for i in range(n)]


def test_made_order_and_ransomware_flag():
    feed = _feed([
        _row("CVE-2024-1000", added="2026-01-01", ransom="Known"),
        _row("CVE-2024-1001", added="2026-01-03", ransom="Unknown"),
        _row("CVE-2024-1002", added="2026-01-02", ransom=""),
    ], made="2026-02-09")
    out = mod.trim(feed, 0)
    assert out["made"] == "2026-02-09"
    assert [r[0] for r in out["rows"]] == ["CVE-2024-1001", "CVE-2024-1002", "CVE-2024-1000"]
    flags = {r[0]: r[4] for r in out["rows"]}
    assert flags["CVE-2024-1000"] == 1
    assert flags["CVE-2024-1001"] == 0
    assert flags["CVE-2024-1002"] == 0


def test_text_values_are_stripped_of_angle_brackets():
    feed = _feed([_row("CVE-2024-1000", vendor="<Acme>", product="Wid<get>", added="<2026-01-01>")], made="<2026-02-09>")
    out = mod.trim(feed, 0)
    assert out["made"] == "2026-02-09"
    row = out["rows"][0]
    assert row[1] == "Acme"
    assert row[2] == "Widget"
    assert row[3] == "2026-01-01"


def test_rows_with_a_bad_cve_id_are_skipped():
    feed = _feed([
        _row("CVE-2024-123"),
        _row("GHSA-xxxx"),
        _row(""),
        _row("CVE-2024-1234x"),
        _row("CVE-2024-1234-extra"),
        _row("CVE-2024-1234"),
        _row("CVE-2024-12345"),
    ])
    kept = [r[0] for r in mod.trim(feed, 0)["rows"]]
    assert kept == ["CVE-2024-1234", "CVE-2024-12345"]


def test_the_floor_refuses_a_feed_that_loses_too_much():
    with pytest.raises(ValueError):
        mod.trim(_feed(_valid_rows(94)), 100)
    assert len(mod.trim(_feed(_valid_rows(95)), 100)["rows"]) == 95


def test_an_empty_feed_is_refused_but_a_non_empty_one_passes():
    with pytest.raises(ValueError):
        mod.trim(_feed([]), 0)
    assert len(mod.trim(_feed(_valid_rows(1)), 0)["rows"]) == 1


def test_a_feed_of_the_wrong_shape_is_refused():
    for bad in (None, [], {"vulnerabilities": None}, {"vulnerabilities": ["not a row"]}):
        with pytest.raises(ValueError):
            mod.trim(bad, 0)


def test_main_writes_compact_json(tmp_path):
    src = tmp_path / "feed.json"
    src.write_text(json.dumps(_feed([_row("CVE-2024-1000", added="2026-01-01")])), "utf-8")
    out = tmp_path / "kev.json"
    assert mod.main(["--from", str(src), "--out", str(out)]) == 0
    text = out.read_text("utf-8")
    assert ", " not in text and ": " not in text
    assert json.loads(text) == mod.trim(_feed([_row("CVE-2024-1000", added="2026-01-01")]), 0)


def test_main_leaves_an_existing_out_untouched_when_the_floor_trips(tmp_path, capsys):
    out = tmp_path / "kev.json"
    snapshot = json.dumps(mod.trim(_feed(_valid_rows(100)), 0))
    out.write_text(snapshot, "utf-8")
    src = tmp_path / "tiny.json"
    src.write_text(json.dumps(_feed(_valid_rows(3))), "utf-8")
    assert mod.main(["--from", str(src), "--out", str(out)]) == 1
    assert out.read_text("utf-8") == snapshot
    assert "kev_trim:" in capsys.readouterr().err


def test_a_snapshot_that_cannot_be_read_is_not_overwritten(tmp_path, capsys):
    src = tmp_path / "feed.json"
    src.write_text(json.dumps(_feed(_valid_rows(1))), "utf-8")
    for bad in ([], {"rows": "not a list"}, {"other": 1}):
        out = tmp_path / "kev.json"
        out.write_text(json.dumps(bad), "utf-8")
        assert mod.main(["--from", str(src), "--out", str(out)]) == 1
        assert json.loads(out.read_text("utf-8")) == bad
    assert "kev_trim:" in capsys.readouterr().err


def test_defaults_read_cisa_and_write_the_app_file(tmp_path, monkeypatch):
    monkeypatch.setattr(mod, "ROOT", tmp_path)
    seen = {}

    def fake_read(src):
        seen["src"] = src
        return _feed([_row("CVE-2024-1000")])

    monkeypatch.setattr(mod, "_read", fake_read)
    assert mod.main([]) == 0
    assert seen["src"] == mod.CISA_URL
    assert (tmp_path / "guiding-map" / "kev.json").exists()
