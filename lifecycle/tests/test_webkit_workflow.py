"""The WebKit job (queue webkit-ci) stays wired: it installs WebKit and runs the device audit in that engine."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
WF = (ROOT / ".github/workflows/webkit.yml").read_text()
AUDIT = (ROOT / "guiding-map/tests/device_audit.py").read_text()


def test_the_job_installs_webkit_and_runs_the_audit_in_it():
    assert "playwright install --with-deps webkit" in WF
    assert "AUDIT_ENGINE=webkit python3 guiding-map/tests/device_audit.py" in WF
    assert "permissions:\n  contents: read" in WF


def test_the_audit_switches_engine_and_keeps_apple_devices():
    assert 'os.environ.get("AUDIT_ENGINE", "chromium")' in AUDIT
    assert "p.webkit.launch()" in AUDIT
    for d in ("iPhone SE", "iPad Mini", "iPad Pro 11 landscape"):
        assert d in AUDIT


def test_the_chromium_pass_line_the_sandbox_reads_is_unchanged():
    assert "DEVICE AUDIT{'' if ENGINE == 'chromium'" in AUDIT
