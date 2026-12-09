"""The on-volume audit log is bounded so it cannot grow without limit: it rotates at AUDIT_LOG_MAX_BYTES and keeps
AUDIT_LOG_BACKUPS old files. A rotated file begins mid-chain, which the verifier accepts with rotated=True."""
import importlib.util
import logging
import pathlib

from app import main as m

_s = importlib.util.spec_from_file_location("auditchain", pathlib.Path(__file__).resolve().parents[3] / "governance" / "auditchain.py")
ac = importlib.util.module_from_spec(_s)
_s.loader.exec_module(ac)


def test_the_on_volume_audit_log_rotates_and_stays_bounded(tmp_path, monkeypatch):
    monkeypatch.setenv("AUDIT_LOG_MAX_BYTES", "4000")
    monkeypatch.delenv("AUDIT_LOG_BACKUPS", raising=False)           # prove the default of 3
    monkeypatch.setattr(m, "AUDIT_LOG_FILE", str(tmp_path / "audit.log"))
    h = m._audit_file_handler(m.AUDIT_LOG_FILE)
    m.audit.addHandler(h)
    lvl = m.audit.level
    m.audit.setLevel(logging.INFO)
    try:
        m._CHAIN.update(boot="bounded0", seq=0, prev="0" * 64)
        for i in range(200):
            m._emit({"decision": "allow", "i": i, "pad": "x" * 40})
    finally:
        m.audit.removeHandler(h)
        m.audit.setLevel(lvl)
        h.close()
    assert (tmp_path / "audit.log.1").exists()                      # the file rotated
    assert (tmp_path / "audit.log.3").exists()                      # AUDIT_LOG_BACKUPS (default 3) old files are kept
    assert not (tmp_path / "audit.log.4").exists()
    assert (tmp_path / "audit.log").stat().st_size < 4000           # the live file stays under the cap
    lines = (tmp_path / "audit.log").read_text("utf-8").splitlines()
    n, probs = ac.verify(lines, rotated=True)
    assert probs == [] and n > 0


def test_a_mistyped_size_cap_falls_back_to_the_default(tmp_path, monkeypatch):
    monkeypatch.setenv("AUDIT_LOG_MAX_BYTES", "20MB")
    monkeypatch.setenv("AUDIT_LOG_BACKUPS", "x")
    h = m._audit_file_handler(str(tmp_path / "audit.log"))
    try:
        assert h.maxBytes == 20000000 and h.backupCount == 3
    finally:
        h.close()
