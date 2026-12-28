"""The second provider's copy (owner yes, 2026-12-27): only locked files leave, a copy counts only when it was read back, and nothing planted there lands here."""
import datetime
import io
import pathlib
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import offsite_r2 as o  # noqa: E402

GOOD = "securax-20261227-172723.tar.gz.gpg"


@pytest.fixture
def store(monkeypatch):
    box = {}

    def call(method, path="", query="", body=b""):
        if method == "PUT":
            assert path not in box, "a locked copy cannot be replaced"
            box[path] = body
            return b""
        if not path:
            return "".join(f"<Contents><Key>{k}</Key><Size>{len(v)}</Size></Contents>" for k, v in box.items()).encode()
        return box[path]
    monkeypatch.setattr(o, "call", call)
    return box


def test_the_signature_is_the_one_amazons_own_library_makes():
    now = datetime.datetime(2026, 12, 27, 12, tzinfo=datetime.timezone.utc)
    h = o.sign("PUT", f"https://acct.r2.example.com/box/backups/{GOOD}", b"locked", "KEYID", "not-a-real-secret", now)
    assert h["Authorization"].endswith("258b664c8613aeee59dae1c501b6622d570773293af2a922a7390b9996c79ac9")
    h = o.sign("GET", "https://acct.r2.example.com/box?continuation-token=a%2Fb%3D&list-type=2", b"", "KEYID", "not-a-real-secret", now)
    assert h["Authorization"].endswith("92029703d7f7c2139b99c12b2c3eda0b4c7022cbd331c6cf56e0261ade83d6b4")
    assert "not-a-real-secret" not in str(h)


def test_only_locked_files_leave(tmp_path, store):
    for n in (GOOD, "securax-20261227-172723.tar.gz", "securax-20261227-172723-SUSPECT.tar.gz.gpg", "securax-backup.key", ".env", "securax-vault.sealed"):
        (tmp_path / n).write_bytes(n.encode())
    o.push(tmp_path)
    assert sorted(k.split("/")[0] for k in store) == ["backups", "vault"] and f"backups/{GOOD}" in store


def test_nothing_is_sent_twice_and_a_changed_vault_is_a_new_copy(tmp_path, store):
    (tmp_path / GOOD).write_bytes(b"x")
    (tmp_path / o.VAULT).write_bytes(b"one")
    assert len(o.push(tmp_path)) == 2 and o.push(tmp_path) == []
    (tmp_path / o.VAULT).write_bytes(b"two")
    assert len(o.push(tmp_path)) == 1 and len(store) == 3


def test_a_copy_that_comes_back_different_does_not_count(tmp_path, monkeypatch):
    (tmp_path / GOOD).write_bytes(b"x")
    monkeypatch.setattr(o, "call", lambda m, path="", query="", body=b"": b"" if m == "PUT" or not path else b"y")
    with pytest.raises(o.Problem):
        o.push(tmp_path)


def test_a_planted_name_never_reaches_this_disk(tmp_path, store):
    store.update({f"backups/{GOOD}": b"mine", "backups/../../.ssh/authorized_keys": b"bad", "vault/x.sealed": b"bad", "zz": b"bad"})
    assert [f.name for f in o.fetch(tmp_path / "d")] == [GOOD]
    assert [f.name for f in (tmp_path / "d").iterdir()] == [GOOD] and (tmp_path / "d" / GOOD).stat().st_mode & 0o077 == 0


def test_a_wrong_key_changes_nothing(monkeypatch):
    env = dict(zip(o.KEYS, ("https://a.example.com", "b", "old", "old")))
    monkeypatch.setattr(o.online, "env_get", lambda k, d="", path=None: env.get(k, d))
    monkeypatch.setattr(o.online, "env_set", env.update)
    monkeypatch.setattr(o, "stored", lambda: (_ for _ in ()).throw(o.Problem("the key was refused")))
    monkeypatch.setattr(sys, "stdin", io.StringIO("https://n.example.com\nb2\nnew\nnew\n"))
    assert o.main(["setup"]) == 1 and env["OFFSITE_R2_KEY_ID"] == "old"


def test_the_backup_says_off_site_only_when_it_is():
    cli = (ROOT / "securax").read_text("utf-8")
    part = cli[cli.index("offsite_r2.py\" push"):][:300]
    assert 'rm -f "$OFF/$(basename "$OUTF")"' in part, "a failed send must not leave a file that says it is off-site"
    drill = cli[cli.index('if [ "${2:-}" = drill ]'):][:900]
    assert "offsite_r2.py\" fetch" in drill, "the drill proves the provider's copy"
    assert subprocess.run(["bash", "-n", str(ROOT / "securax")]).returncode == 0


def test_the_code_goes_sealed_once_a_day_and_old_copies_leave(store, tmp_path, monkeypatch):
    day = datetime.datetime(2027, 1, 1, 3, tzinfo=datetime.timezone.utc)
    f, real = tmp_path / "code.gpg", o.call
    monkeypatch.setattr(o, "call", lambda method, path="", query="", body=b"": store.pop(path) if method == "DELETE" else real(method, path, query, body))
    f.write_bytes(b"# v2 git bundle\nreadable")
    with pytest.raises(o.Problem, match="not sealed"):
        o.code_push(f, "a" * 40, day)
    assert not store and o.code_due("a" * 40, day) and not o.code_due("", day)
    for n in range(40):
        head, now = f"{n:040x}"[::-1], day + datetime.timedelta(days=n)
        assert o.code_due(head, now)
        f.write_bytes(b"sealed %d" % n)
        o.code_push(f, head, now)
        assert not o.code_due("b" * 40, now), "one a day is enough"
        assert not o.code_due(head, now + datetime.timedelta(days=1)), "nothing changed"
    assert len(store) == 32 and all(k.startswith("code/2027") for k in store)
    assert o.code_fetch(tmp_path / "back").read_bytes() == b"sealed 39"
    assert o.fetch(tmp_path / "b2") == []                                                     # the data and the code are fetched apart
