"""The vault has more than one way in (owner 2026-12-27: "ensure break glass scenarios always ... safeguarding from SPOF"). The machine
can burn down: any two of three emergency codes and a copy of the vault bring back every secret, the backup key included. One code opens
nothing. Invented secrets only."""
import datetime
import importlib.util
import itertools
import json
import pathlib
import stat

import pytest

G = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("securax_keystore_bg", G / "keystore.py")
ks = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ks)
bg = ks.breakglass
FAKE = "not-a-real-secret-only-for-tests"


@pytest.fixture
def home(tmp_path, monkeypatch):
    (tmp_path / "backups").mkdir()
    monkeypatch.setenv("SECURAX_BACKUP_DIR", str(tmp_path / "backups"))

    def machine(name):
        monkeypatch.setenv("SECURAX_KEYSTORE", str(tmp_path / name / "provider-keys.sealed"))
        monkeypatch.setenv("SECURAX_KEYSTORE_KEYFILE", str(tmp_path / name / "keys" / "k.key"))
        return tmp_path / name
    machine("old")
    return machine, tmp_path / "backups" / "securax-vault.sealed"


def test_any_two_codes_rebuild_the_secret_and_one_never_does():
    secret = bytes(range(32))
    codes = bg.split(secret)
    for two in itertools.permutations(codes, 2):
        assert bg.join(list(two)) == secret
    assert bg.join(codes) == secret
    for one in codes:
        with pytest.raises(ValueError, match="two DIFFERENT"):
            bg.join([one, one])
    assert bg._mul(0x57, 0x83) == 0xC1 and bg._mul(0x53, 0xCA) == 1        # the AES standard's own worked examples
    assert all(bg._mul(a, bg._inv(a)) == 1 for a in range(1, 256))


def test_a_single_code_is_consistent_with_every_possible_secret():
    """One share tells nothing: for each value the secret byte could have, some line passes through that same share."""
    share, x = 0xA7, 2
    assert {share ^ bg._mul(k, x) for k in range(256)} == set(range(256))


def test_a_code_survives_how_people_type_and_a_wrong_letter_is_caught():
    a, b, _ = bg.split(b"\x07" * 32)
    messy = a.lower().replace("-", " ").replace("o", "0")
    assert bg.join([messy, b]) == b"\x07" * 32
    i = len(a) - 9
    bad = a[:i] + ("A" if a[i] != "A" else "B") + a[i + 1:] if a[i] != "-" else a[:i + 1] + ("A" if a[i + 1] != "A" else "B") + a[i + 2:]
    with pytest.raises(ValueError, match="wrong letter") as e:
        bg.join([bad, b])
    assert bad not in str(e.value)
    with pytest.raises(ValueError, match="two different sets"):
        bg.join([a, bg.split(b"\x07" * 32)[1]])


def test_the_machine_is_gone_and_everything_comes_back(home):
    machine, copy = home
    ks.seal({"GEMINI_API_KEY": FAKE})
    ks.put(ks.BACKUP_KEY, FAKE + "-backup")
    codes = ks.breakglass_make()
    ks.put("GITHUB_TOKEN", FAKE + "-later")                   # saved after the codes were made: they must still bring it back
    assert FAKE not in copy.read_text() and stat.S_IMODE(copy.stat().st_mode) == 0o600
    machine("new")
    assert ks.recover(copy, [codes[2], codes[0]]) == ["GEMINI_API_KEY", "GITHUB_TOKEN", ks.BACKUP_KEY]
    assert ks.contents()["k"][ks.BACKUP_KEY] == FAKE + "-backup" and ks.unseal() == {"GEMINI_API_KEY": FAKE}
    assert ks.breakglass_test([codes[1], codes[2]]) == 3      # and the same codes still work for the next time
    with pytest.raises(ks.Locked, match="already has a vault"):
        ks.recover(copy, codes[:2])


def test_new_codes_stop_the_old_ones(home):
    ks.seal({"GEMINI_API_KEY": FAKE})
    old = ks.breakglass_make()
    new = ks.breakglass_make()
    with pytest.raises(ks.Locked):
        ks.breakglass_test(old[:2])
    assert ks.breakglass_test(new[1:]) == 1


def test_it_says_when_this_machine_is_the_only_way_in_and_when_the_codes_are_stale(home):
    ks.seal({"GEMINI_API_KEY": FAKE})
    assert ks.breakglass_state()["state"] == "none"
    codes = ks.breakglass_make()
    assert ks.breakglass_state()["state"] == "untested"
    ks.breakglass_test(codes[:2])
    assert ks.breakglass_state()["state"] == "ok"
    assert ks.breakglass_state(datetime.date.today() + datetime.timedelta(days=ks.TEST_DAYS + 1))["state"] == "due"
    ks.breakglass_make()
    assert ks.breakglass_state()["state"] == "untested"       # a new set is unproven, whatever the old one did


def test_a_first_version_vault_opens_and_is_upgraded_without_losing_a_key(home):
    key = ks._read_key(create=True)
    ks._write_private(ks.store_path(), json.dumps({"v": 1, "alg": "AES-256-GCM", **ks._enc(key, json.dumps({"GEMINI_API_KEY": FAKE}).encode(), ks.AAD)}))
    assert ks.unseal() == {"GEMINI_API_KEY": FAKE} and ks.breakglass_state()["state"] == "none"
    ks.put("GITHUB_TOKEN", "x" * 20)
    assert json.loads(ks.store_path().read_text())["v"] == 2 and ks.unseal() == {"GEMINI_API_KEY": FAKE}


def test_other_secrets_stay_out_of_the_routers_environment(home, capsys):
    ks.seal({"GEMINI_API_KEY": FAKE})
    ks.put("GITHUB_TOKEN", "never-exported")
    ks.seal({"GROQ_API_KEY": FAKE})                           # replacing the provider keys must not drop the rest
    assert ks.contents()["k"]["GITHUB_TOKEN"] == "never-exported"
    ks.export_env()
    assert "GITHUB_TOKEN" not in capsys.readouterr().out
    for bad in ("path", "A", "X;rm", "LD_PRELOAD\n"):
        with pytest.raises(ValueError):
            ks.put(bad, "v")


def test_a_broken_backup_disk_never_blocks_a_save(home, monkeypatch):
    monkeypatch.setenv("SECURAX_BACKUP_DIR", "/proc/nowhere")
    ks.put("GITHUB_TOKEN", "v" * 12)
    assert ks.contents()["k"]["GITHUB_TOKEN"] == "v" * 12


def test_a_vault_that_does_not_open_is_set_aside_never_written_over(home):
    machine, copy = home
    ks.put("GITHUB_TOKEN", FAKE)
    codes, good = ks.breakglass_make(), copy.read_text()
    ks.key_path().write_text("00" * 32 + "\n")
    ks.seal({"GEMINI_API_KEY": FAKE})
    kept = [f for f in copy.parent.iterdir() if ".aside-" in f.name]
    assert len(kept) == 1 and kept[0].read_text() == good
    machine("third")
    assert ks.recover(kept[0], codes[:2]) == ["GITHUB_TOKEN"]
