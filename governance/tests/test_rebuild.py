"""A lost machine comes back in one command (doc 131): the locked backup, the locked vault and two of three emergency codes are enough. Nothing on
the new machine is replaced before the codes open the vault. The whole of it, on a wiped machine: infra/server/rebuild-drill.sh. Fake data only."""
import pathlib
import subprocess
import sys

import pytest

pytest.importorskip("cryptography")
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import keystore  # noqa: E402
import rebuild  # noqa: E402

NAME = "securax-20260101-000000.tar.gz.gpg"


@pytest.fixture()
def lost(tmp_path, monkeypatch):
    """A machine that made codes and a locked copy, then vanished; and a new one with a vault of its own, as a fresh install has."""
    def on(name):
        d = tmp_path / name
        (d / "backups").mkdir(parents=True, exist_ok=True)
        for k, v in {"SECURAX_KEYSTORE": d / "v.sealed", "SECURAX_KEYSTORE_KEYFILE": d / "v.key", "SECURAX_BACKUP_DIR": d / "backups", "SECURAX_REBUILD_KEY": d / "b.key",
                     "SECURAX_HOME_DIR": d}.items():
            monkeypatch.setenv(k, str(v))
        return d
    old = on("old")
    keystore.put(rebuild.BACKUP_KEY, "the-old-backup-key")
    keystore.put("FAKE_API_KEY", "fake")
    codes = keystore.breakglass_make()
    away = tmp_path / "away"
    away.mkdir()
    (away / "securax-vault.sealed").write_text((old / "backups/securax-vault.sealed").read_text())
    for n in (NAME, "securax-20250101-000000.tar.gz.gpg", "securax-20270101-000000-SUSPECT.tar.gz.gpg"):
        (away / n).write_bytes(b"locked")
    new = on("new")
    keystore.put(rebuild.BACKUP_KEY, "the-new-backup-key")
    (new / "b.key").write_text("the-new-backup-key\n")
    return codes, away, new


def _run(monkeypatch, typed, argv, rc=0, up=True):
    ran = []
    monkeypatch.setattr("sys.stdin", __import__("io").StringIO(typed))
    monkeypatch.setattr(rebuild.subprocess, "run", lambda a, **k: ran.append(a) or subprocess.CompletedProcess(a, rc))
    monkeypatch.setattr(rebuild, "answers", lambda limit=0: up)
    return rebuild.main(argv), ran


def test_two_codes_and_the_copy_bring_it_back(lost, monkeypatch, capsys):
    codes, away, new = lost
    rc, ran = _run(monkeypatch, f"{codes[0]}\n{codes[2]}\n", ["--from", str(away), "--yes"])
    out = capsys.readouterr().out
    assert rc == 0 and "Rebuilt in" in out
    assert ran[0][1:] == ["restore", str(away / NAME), "--yes", "--keyfile", str(new / "b.key")], "the newest one that is not suspect"
    assert ran[1][1:] == ["backup"], "the new machine protects itself at once"
    assert (new / "b.key").read_text().strip() == "the-old-backup-key" and (new / "b.key").stat().st_mode & 0o777 == 0o600
    assert keystore.contents()["k"]["FAKE_API_KEY"] == "fake"
    assert list(new.glob("b.key.aside-*")) and list(new.glob("v.sealed.aside-*")), "what a new install made is kept aside"
    assert "the-old-backup-key" not in out and codes[0] not in out


@pytest.mark.parametrize("bad", ["one", "twice", "nonsense"])
def test_wrong_codes_change_nothing(lost, monkeypatch, capsys, bad):
    codes, away, new = lost
    typed = {"one": f"{codes[0]}\n\n", "twice": f"{codes[0]}\n{codes[0]}\n", "nonsense": "a\nb\n"}[bad]
    rc, ran = _run(monkeypatch, typed, ["--from", str(away), "--yes"])
    assert rc == 1 and not ran and "Not rebuilt" in capsys.readouterr().err
    assert keystore.contents()["k"][rebuild.BACKUP_KEY] == "the-new-backup-key" and (new / "b.key").read_text() == "the-new-backup-key\n"


def test_it_asks_first_and_says_what_is_missing(lost, monkeypatch, capsys, tmp_path):
    codes, away, _ = lost
    assert _run(monkeypatch, "no\n", ["--from", str(away)]) == (0, []) and "Nothing changed" in capsys.readouterr().out
    empty = tmp_path / "empty"
    empty.mkdir()
    assert _run(monkeypatch, "", ["--from", str(empty), "--yes"])[0] == 1 and "no locked backup" in capsys.readouterr().err
    (empty / NAME).write_bytes(b"x")
    assert _run(monkeypatch, "", ["--from", str(empty), "--yes"])[0] == 1 and "vault" in capsys.readouterr().err
    assert _run(monkeypatch, "", ["--what"])[0] == 2


def test_a_restore_or_a_page_that_fails_is_not_called_done(lost, monkeypatch, capsys):
    codes, away, _ = lost
    typed = f"{codes[0]}\n{codes[1]}\n"
    assert _run(monkeypatch, typed, ["--from", str(away), "--yes"], rc=1)[0] == 1
    assert _run(monkeypatch, typed, ["--from", str(away), "--yes"], up=False)[0] == 1 and "✔ Rebuilt" not in capsys.readouterr().out


def test_the_drill_refuses_to_wipe_a_machine_by_accident():
    p = subprocess.run(["bash", str(ROOT / "infra/server/rebuild-drill.sh")], capture_output=True, text=True, env={"PATH": "/usr/bin:/bin"})
    assert p.returncode == 2 and "rehearsal" in p.stdout
