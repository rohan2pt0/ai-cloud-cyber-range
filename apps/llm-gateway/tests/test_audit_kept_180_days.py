"""The audit log is kept as long as the rules ask (CERT-In Directions, April 2022: 180 days) and still never fills the disk."""
import gzip
import importlib.util
import logging
import os
import pathlib
import time

import app.main as m
import pytest

ROOT = pathlib.Path(__file__).resolve().parents[3]
_s = importlib.util.spec_from_file_location("auditchain", ROOT / "governance" / "auditchain.py")
ac = importlib.util.module_from_spec(_s)
_s.loader.exec_module(ac)


@pytest.fixture
def run(tmp_path, monkeypatch):
    monkeypatch.setenv("AUDIT_LOG_MAX_BYTES", "4000")
    monkeypatch.setattr(m, "AUDIT_LOG_FILE", str(tmp_path / "audit.log"))

    def go(events, **env):
        for k, v in env.items():
            monkeypatch.setenv(k, v)
        h = m._audit_file_handler(m.AUDIT_LOG_FILE)
        m.audit.addHandler(h)
        lvl = m.audit.level
        m.audit.setLevel(logging.INFO)
        try:
            for i in range(events):
                m._emit({"decision": "allow", "i": i, "pad": "x" * 40})
        finally:
            m.audit.removeHandler(h)
            m.audit.setLevel(lvl)
            h.close()
        return sorted(tmp_path.glob("audit-*.log.gz"), key=lambda p: p.stat().st_mtime)
    return go


def test_nothing_younger_than_180_days_is_forgotten(run, tmp_path):
    m._CHAIN.update(boot="kept0", seq=0, prev="0" * 64)
    packs = run(300, AUDIT_KEEP_DAYS="180")
    assert packs and not (tmp_path / "audit.log.4").exists() and not list(tmp_path.glob("*.part"))
    lines = [x for p in packs for x in gzip.decompress(p.read_bytes()).decode().splitlines()]
    for f in ("audit.log.3", "audit.log.2", "audit.log.1", "audit.log"):
        lines += (tmp_path / f).read_text("utf-8").splitlines()
    n, problems = ac.verify(sorted(lines, key=lambda x: __import__("json").loads(x)["chain"]["seq"]) if '"chain"' in lines[0] else lines)
    assert problems == [] and n == 300                                         # every event is still there, and the chain holds from the first


def test_older_than_that_goes_and_the_rest_stays(run, tmp_path):
    old, young = tmp_path / "audit-20200101T000000.log.gz", tmp_path / "audit-20200102T000000.log.gz"
    for p, days in ((old, 181), (young, 179)):
        p.write_bytes(gzip.compress(b"{}"))
        os.utime(p, (time.time() - days * 86400,) * 2)
    run(200, AUDIT_KEEP_DAYS="180")
    assert not old.exists() and young.exists()


def test_the_room_is_bounded_and_it_is_said(run, caplog):
    with caplog.at_level(logging.WARNING, "gateway"):
        packs = run(500, AUDIT_KEEP_DAYS="180", AUDIT_CEILING_BYTES="1500")
    assert len(packs) < 5 and any("were dropped" in r.message for r in caplog.records)


def test_a_mistyped_number_never_means_forget_sooner(tmp_path, monkeypatch):
    monkeypatch.setenv("AUDIT_KEEP_DAYS", "6 months")
    h = m._audit_file_handler(str(tmp_path / "audit.log"))
    h.close()
    assert h.keep_days == 180


def test_the_estate_asks_for_it_and_watches_the_border_by_default():
    text = (ROOT / "local/compose/docker-compose.yml").read_text("utf-8")
    assert "AUDIT_KEEP_DAYS: ${AUDIT_KEEP_DAYS:-180}" in text and "RESIDENCY_MODE: ${RESIDENCY_MODE:-monitor}" in text
