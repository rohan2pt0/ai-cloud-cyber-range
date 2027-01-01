"""CERT-In CIAD-2026-0063 (4 December 2026): the measures this estate claims, held where they are set."""
import importlib.util
import json
import pathlib
import re
import shutil
import subprocess

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]


def mod(name):
    s = importlib.util.spec_from_file_location("t_" + name, ROOT / "governance" / f"{name}.py")
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


def test_the_public_door_speaks_tls_13_only_hybrid_first_then_p384():
    conf = (ROOT / "local/compose/front-door.conf.template").read_text("utf-8")
    assert re.findall(r"ssl_protocols ([^;]+);", conf) == ["TLSv1.3"]
    assert re.findall(r"ssl_ecdh_curve ([^;]+);", conf) == ["X25519MLKEM768:secp384r1:X25519"]
    assert "Ciphersuites TLS_AES_256_GCM_SHA384:TLS_CHACHA20_POLY1305_SHA256;" in conf


def test_every_name_of_the_door_asks_for_a_p384_certificate(tmp_path):
    line = "    ssl_certificate /etc/door/door.crt;\n    ssl_certificate_key /etc/door/door.key;\n"
    for f in ("door.conf", "pdf.conf"):
        (tmp_path / f).write_text(line)
    (tmp_path / "nginx.conf").write_text("events {}\n")
    subprocess.run(["sh", str(ROOT / "local/compose/door-edge/40-own-certificate.sh")], check=True, env={
        "PATH": "/usr/bin:/bin", "DOOR_HOST": "door.example.test", "DOOR_ACME": "on", "DOOR_CONF": str(tmp_path / "door.conf"), "DOOR_PDF_CONF": str(tmp_path / "pdf.conf"),
        "DOOR_NGINX": str(tmp_path / "nginx.conf"), "DOOR_STATE": str(tmp_path / "state")})
    for f in ("door.conf", "pdf.conf"):
        assert re.findall(r"acme_certificate door([^;]*);", (tmp_path / f).read_text()) == [" key=ecdsa:384"]


def test_the_home_web_server_offers_p384_before_p256():
    tls = mod("tls")
    g = re.search(r"ssl_ecdh_curve ([^;]+);", tls.render_edge_conf("home.test", internal=False)).group(1).split(":")
    assert g[0] == "X25519MLKEM768" and g.index("secp384r1") < g.index("prime256v1") and tls.CURVE == "secp384r1"


@pytest.mark.parametrize("version,ready", [("1.106.6", True), ("2.0.1", True), ("1.98.0", False), ("", False)])
def test_the_tunnel_is_called_ready_only_from_the_version_that_is(monkeypatch, version, ready):
    c = mod("crypto")
    monkeypatch.setattr(c, "tailscale_version", lambda: version)
    vpn = next(i for i in c.inventory(probe_docker=False) if i["id"] == "vpn")
    assert (vpn["quantum"] == c.HYBRID) is ready and "BOTH" in vpn["note"]


@pytest.mark.skipif(not shutil.which("openssl"), reason="needs openssl")
@pytest.mark.parametrize("curve,flagged", [("prime256v1", True), ("secp384r1", False)])
def test_a_p256_key_in_the_public_chain_is_named(monkeypatch, tmp_path, curve, flagged):
    c = mod("crypto")
    subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:" + curve, "-nodes", "-days", "2", "-subj", "/CN=door.example.test",
                    "-keyout", str(tmp_path / "k"), "-out", str(tmp_path / "c")], check=True, capture_output=True)
    fact = c.cert_facts(tmp_path / "c")
    monkeypatch.setattr(c, "read_env", lambda: {"DOOR_ON": "1", "DOOR_HOST": "door.example.test"})
    monkeypatch.setattr(c, "live_chain", lambda host, port=443: [fact])
    row = next(i for i in c.inventory(probe_docker=True) if i["id"] == "door-cert")
    assert ("P-256 key is still" in row["note"]) is flagged


def test_our_own_services_use_the_stronger_exchange_first_at_both_ends():
    tls = mod("tls")
    side = re.search(r"ssl_ecdh_curve ([^;]+);", tls.sidecar_conf("x", 1)).group(1).split(":")
    edge = re.search(r"proxy_ssl_conf_command Groups ([^;]+);", tls.render_edge_conf("home.test", internal=True)).group(1).split(":")
    assert side[:2] == edge[:2] == ["SecP384r1MLKEM1024", "X25519MLKEM768"] and set(edge) <= set(side)


def test_what_must_stay_secret_longest_is_ranked_first():
    c = mod("crypto")
    row = {"harvest_now": True, "quantum": c.VULNERABLE, "control": "third-party"}
    assert [i["n"] for i in c.rank([{**row, "n": "mail", "secret_years": 5}, {**row, "n": "health", "secret_years": 50}])] == ["health", "mail"]
    items = c.inventory(probe_docker=False)
    assert all(i["secret_years"] > 0 for i in items if i["harvest_now"]) and "years" in c.render_text(items)


def test_a_name_that_is_not_one_is_never_passed_on():
    assert mod("crypto").live_chain("a.test; id") == []


def test_the_map_is_true_and_every_open_step_has_a_date():
    rm = mod("regmap")
    m = rm.load("cert-in-pqc")
    assert not rm.problems(m)
    page = ROOT / "docs/securax/regulatory/cert-in-pqc-assessment.md"
    assert page.read_text("utf-8").rstrip() == rm.render_md("cert-in-pqc", m, None, rm.problems(m)).rstrip()
    plan = (ROOT / "docs/securax/40-ENCRYPTION-IN-TRANSIT.md").read_text("utf-8").split("## Quantum-safe plan", 1)[1].split("\n## ")[0]
    queue = {i["id"]: i for i in json.loads((ROOT / "governance/queue.json").read_text("utf-8"))["items"]}
    named = re.findall(r"`(pqc-[a-z0-9-]+)`", plan)
    assert len(set(named)) >= 3 and all(re.fullmatch(r"\d{4}-\d\d-\d\d", queue[n]["due"]) for n in named)


def test_an_advisory_is_held_to_the_same_proof_and_named_as_one(capsys, monkeypatch):
    from governance import regmap as rm
    assert rm.main(["--verify"]) == 0
    out = capsys.readouterr().out
    assert out.count(": consistent") == len(rm.MAPS) - len(rm.ADVISORY) and "cert-in-pqc: an advisory, not a rulebook; every reference resolves" in out
    monkeypatch.setattr(rm, "problems", lambda m, root=None: ["something without proof"])
    assert rm.main(["cert-in-pqc", "--verify"]) == 1 and "something without proof" in capsys.readouterr().out
