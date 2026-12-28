def test_a_server_draws_the_pages_its_doors_lead_to(tmp_path, monkeypatch):
    """2026-12-28: Controls and the estate map answered 404 on a server, because only a typed command made them."""
    import importlib.util
    import pathlib
    import subprocess
    root = pathlib.Path(__file__).resolve().parents[2]
    spec = importlib.util.spec_from_file_location("cockpit_doors", root / "governance/cockpit.py")
    ck = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ck)
    ran = []
    monkeypatch.setattr(ck, "OUT", tmp_path / "cockpit.html")
    monkeypatch.setattr(ck, "build", lambda **k: ("<html>", {"metrics": [], "overall": "green"}, None))
    for f in ("save_hist", "_report", "_load"):
        monkeypatch.setattr(ck, f, lambda *a, **k: None)
    monkeypatch.setattr(ck, "health_card", lambda d: {})
    monkeypatch.setattr(ck.subprocess, "run", lambda a, **k: ran.append(a[1]) or subprocess.CompletedProcess(a, 0))
    ck.main(["--out", str(tmp_path / "cockpit.html"), "--quiet"])
    assert ran == ["governance/controls.py", "tools/estate_map.py"]
    ran.clear()
    (tmp_path / "navigator.html").write_text("fresh")
    ck.main(["--out", str(tmp_path / "cockpit.html"), "--quiet"])
    assert ran == ["tools/estate_map.py"], "a page made today is left alone"
