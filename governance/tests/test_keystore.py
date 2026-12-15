"""Provider keys sealed at rest (doc 105 gap G9; threat model `provider-keys`). The AI provider keys leave the plain `.env`
for one AES-256-GCM sealed file, opened at start with a key file kept apart from it. A copied disk or backup without the key
file shows no key; a wrong key or an edited file opens nothing; the move from `.env` blanks the keys there and prints none."""
import importlib.util
import json
import os
import pathlib
import stat
import subprocess
import sys

import pytest

G = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("securax_keystore", G / "keystore.py")
ks = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ks)

FAKE = "sk-fake-test-only-not-a-real-key-zzzz"          # obviously fake: no long digit run
FAKE2 = "gsk_fake-test-only-other-key-yyyy"


@pytest.fixture
def paths(tmp_path, monkeypatch):
    env = tmp_path / ".env"
    env.write_text("# comment stays\nGEMINI_API_KEY=" + FAKE + "\nGROQ_API_KEY=\"" + FAKE2 + "\"\n"
                   "OPENAI_API_KEY=\nLITELLM_MASTER_KEY=sk-range-change-me\nSECURAX_DOMAIN=example.test\n")
    store, keyf = tmp_path / "state" / "provider-keys.sealed", tmp_path / "keys" / "provider-keys.key"
    monkeypatch.setenv("SECURAX_KEYSTORE", str(store))
    monkeypatch.setenv("SECURAX_KEYSTORE_KEYFILE", str(keyf))
    return env, store, keyf


def test_only_provider_keys_are_moved(paths):
    assert ks.is_provider_key("GEMINI_API_KEY") and ks.is_provider_key("AWS_SECRET_ACCESS_KEY")
    for k in ("LITELLM_MASTER_KEY", "WEBUI_SECRET_KEY", "GATEWAY_API_KEYS_B64", "SECURAX_DOMAIN", "UPSTREAM_API_KEY"):
        assert not ks.is_provider_key(k), k


def test_seal_round_trip_and_no_plain_text_on_disk(paths):
    env, store, keyf = paths
    ks.seal({"GEMINI_API_KEY": FAKE})
    raw = store.read_bytes()
    assert FAKE.encode() not in raw and b"GEMINI_API_KEY" not in raw       # even the names are inside the seal
    doc = json.loads(raw)
    assert doc["alg"] == "AES-256-GCM" and len(bytes.fromhex(keyf.read_text().strip())) == 32
    assert ks.unseal() == {"GEMINI_API_KEY": FAKE}
    for p in (store, keyf):
        assert stat.S_IMODE(p.stat().st_mode) == 0o600, p


def test_each_seal_uses_a_fresh_nonce(paths):
    ks.seal({"GEMINI_API_KEY": FAKE})
    n1 = json.loads(paths[1].read_text())["nonce"]
    ks.seal({"GEMINI_API_KEY": FAKE})
    assert json.loads(paths[1].read_text())["nonce"] != n1


def test_wrong_key_or_tampered_file_opens_nothing(paths):
    env, store, keyf = paths
    ks.seal({"GEMINI_API_KEY": FAKE})
    doc = json.loads(store.read_text())
    ct = bytearray(bytes.fromhex(doc["ct"]))
    ct[0] ^= 1
    store.write_text(json.dumps({**doc, "ct": ct.hex()}))
    with pytest.raises(ks.Locked):
        ks.unseal()
    ks.seal({"GEMINI_API_KEY": FAKE})
    keyf.write_text("00" * 32 + "\n")
    with pytest.raises(ks.Locked):
        ks.unseal()


def test_missing_key_file_is_locked_not_a_crash(paths):
    env, store, keyf = paths
    ks.seal({"GEMINI_API_KEY": FAKE})
    keyf.unlink()
    with pytest.raises(ks.Locked) as e:
        ks.unseal()
    assert "key file" in str(e.value) and FAKE not in str(e.value)
    env.write_text("GEMINI_API_KEY=\n")                   # keys already moved out of .env
    assert ks.state(env) == "locked"


def test_key_file_readable_by_others_is_refused(paths):
    env, store, keyf = paths
    ks.seal({"GEMINI_API_KEY": FAKE})
    os.chmod(keyf, 0o644)
    with pytest.raises(ks.Locked) as e:
        ks.unseal()
    assert "chmod 600" in str(e.value)


def test_migrate_moves_keys_in_and_blanks_env_printing_none(paths, capsys):
    env, store, keyf = paths
    assert ks.state(env) == "plain"
    assert ks.main(["migrate", "--env-file", str(env)]) == 0
    out = capsys.readouterr()
    assert FAKE not in out.out + out.err and FAKE2 not in out.out + out.err
    text = env.read_text()
    assert FAKE not in text and FAKE2 not in text
    assert "GEMINI_API_KEY=\n" in text and "GROQ_API_KEY=\n" in text
    assert "# comment stays" in text and "LITELLM_MASTER_KEY=sk-range-change-me" in text and "SECURAX_DOMAIN=example.test" in text
    assert ks.unseal() == {"GEMINI_API_KEY": FAKE, "GROQ_API_KEY": FAKE2}
    assert ks.state(env) == "sealed"


def test_migrate_merges_a_key_added_later_to_env(paths):
    env, store, keyf = paths
    ks.main(["migrate", "--env-file", str(env)])
    env.write_text(env.read_text().replace("OPENAI_API_KEY=\n", "OPENAI_API_KEY=sk-fake-later-key\n"))
    assert ks.state(env) == "plain"                       # a plain key beside a sealed store is still warned about
    ks.main(["migrate", "--env-file", str(env)])
    assert ks.unseal() == {"GEMINI_API_KEY": FAKE, "GROQ_API_KEY": FAKE2, "OPENAI_API_KEY": "sk-fake-later-key"}
    assert "sk-fake-later-key" not in env.read_text()


def test_migrate_with_nothing_to_move_changes_nothing(paths):
    env, store, keyf = paths
    env.write_text("GEMINI_API_KEY=\n")
    assert ks.main(["migrate", "--env-file", str(env)]) == 0
    assert not store.exists() and not keyf.exists()
    assert ks.state(env) == "none"


def test_migrate_never_blanks_env_when_sealing_fails(paths, monkeypatch):
    env, store, keyf = paths
    before = env.read_text()
    monkeypatch.setattr(ks, "unseal", lambda: {})       # the read-back check fails
    assert ks.main(["migrate", "--env-file", str(env)]) != 0
    assert env.read_text() == before


def test_export_env_is_shell_safe(paths, capsys):
    env, store, keyf = paths
    tricky = "sk-fake'; touch pwned; echo '"
    ks.seal({"GEMINI_API_KEY": tricky})
    assert ks.main(["export-env"]) == 0
    line = capsys.readouterr().out.strip()
    got = subprocess.run(["bash", "-c", line + '; printf %s "$GEMINI_API_KEY"'], capture_output=True, text=True, cwd=env.parent)
    assert got.stdout == tricky and not (env.parent / "pwned").exists()


def test_status_names_keys_but_never_values(paths, capsys):
    env, store, keyf = paths
    ks.main(["migrate", "--env-file", str(env)])
    capsys.readouterr()
    assert ks.main(["status", "--env-file", str(env)]) == 0
    out = capsys.readouterr().out
    assert "GEMINI_API_KEY" in out and FAKE not in out and "sealed" in out.lower()


def test_cli_state_word_for_the_start_script(paths):
    env, store, keyf = paths
    run = subprocess.run([sys.executable, str(G / "keystore.py"), "state", "--env-file", str(env)],
                         capture_output=True, text=True, env=os.environ.copy())
    assert run.stdout.strip() == "plain"
