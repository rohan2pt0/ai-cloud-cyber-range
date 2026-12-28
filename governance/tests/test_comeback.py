"""Everything back on an empty server with GitHub gone (doc 131): one file, the locked copies and two emergency codes. The whole of it, with GitHub's
names leading nowhere, is the second half of infra/server/rebuild-drill.sh; here are the parts that must not drift. Fake data only."""
import pathlib
import subprocess
import sys

import pytest

pytest.importorskip("cryptography")
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import comeback_file  # noqa: E402
import keystore  # noqa: E402
import rebuild  # noqa: E402


def test_one_whole_file_that_works_with_no_securax_beside_it(tmp_path, monkeypatch):
    f = tmp_path / "comeback.sh"
    f.write_text(comeback_file.build(), "utf-8")
    assert subprocess.run(["bash", "-n", str(ROOT / "infra/server/comeback.sh")]).returncode == 0
    out = tmp_path / "w"
    out.mkdir()
    line = next(x for x in f.read_text("utf-8").splitlines() if x.startswith("mkdir \"$W/governance\"")).split(" || die")[0]
    subprocess.run(["bash", "-euc", "W=\"$1\"\n" + line, str(f), str(out)], check=True)          # the very line the script uses
    for name in comeback_file.FILES:
        assert (out / name).read_text("utf-8") == (ROOT / name).read_text("utf-8")
    assert sorted(str(p.relative_to(out)) for p in out.rglob("*.py")) == sorted(comeback_file.FILES)
    for k, v in {"SECURAX_KEYSTORE": "v.sealed", "SECURAX_KEYSTORE_KEYFILE": "v.key", "SECURAX_BACKUP_DIR": "b", "SECURAX_HOME_DIR": "h"}.items():
        monkeypatch.setenv(k, str(tmp_path / v))
    (tmp_path / "b").mkdir()
    keystore.put(rebuild.BACKUP_KEY, "the-backup-key")
    codes = keystore.breakglass_make()
    vault, key, run = tmp_path / "b/securax-vault.sealed", tmp_path / "key", [sys.executable, str(out / "governance/rebuild.py"), "--key-only"]
    env = {"PATH": "/usr/bin:/bin", "HOME": str(tmp_path / "empty")}
    p = subprocess.run([*run, str(vault), str(key)], input=f"{codes[0]}\n{codes[1]}\n", text=True, capture_output=True, env=env)
    assert p.returncode == 0, p.stderr
    assert key.read_text().strip() == "the-backup-key" and key.stat().st_mode & 0o777 == 0o600
    p = subprocess.run([*run, str(vault), str(tmp_path / "k2")], input=f"{codes[0]}\nSX1-2-WRONG\n", text=True, capture_output=True, env=env)
    assert p.returncode == 1 and not (tmp_path / "k2").exists() and "do not open the vault" in p.stderr


def test_it_never_asks_github():
    text = (ROOT / "infra/server/comeback.sh").read_text("utf-8")
    assert "http" not in text and "--from-copy" in text and "trap 'rm -rf \"$W\" \"$D\"' EXIT" in text


def test_the_installer_takes_your_own_copy(tmp_path):
    def git(*a):
        subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.test", *a], check=True, capture_output=True)
    src = tmp_path / "src"
    git("init", "-q", "-b", "main", str(src))
    (src / "securax").write_text("#!/bin/sh\n")
    (src / "install.sh").write_text((ROOT / "install.sh").read_text("utf-8"))
    git("-C", str(src), "add", ".")
    git("-C", str(src), "commit", "-qm", "x")
    git("-C", str(src), "bundle", "create", str(tmp_path / "c.bundle"), "--all")
    p = subprocess.run(["bash", str(ROOT / "install.sh"), "--from-copy", str(tmp_path / "c.bundle"), "--dir", str(tmp_path / "out"), "--no-start"],
                       env={"PATH": "/usr/bin:/bin", "HOME": str(tmp_path), "SECURAX_REPO": "a/b"}, capture_output=True, text=True)
    assert p.returncode == 0 and "your own copy" in p.stdout and (tmp_path / "out/securax").exists(), p.stdout + p.stderr
    r = subprocess.run(["git", "-C", str(tmp_path / "out"), "remote", "get-url", "origin"], capture_output=True, text=True).stdout.strip()
    assert r.endswith("github.com/a/b.git"), "updates go on from there once it answers"


def test_a_restored_door_does_not_open_on_another_machine(tmp_path, monkeypatch):
    from governance import front_door as fd
    monkeypatch.setattr(fd, "ENVF", tmp_path / ".env")
    (tmp_path / ".env").write_text("DOOR_HOST=door.example.test\nDOOR_ON=1\nDOOR_PUBLIC_IP=192.0.2.7\n", "utf-8")
    monkeypatch.setattr(fd, "public_ip", lambda: "192.0.2.7")
    assert fd.own()["DOOR_PUBLIC_IP"]
    monkeypatch.setattr(fd, "public_ip", lambda: "192.0.2.8")
    assert "DOOR_PUBLIC_IP" not in fd.own()


@pytest.mark.parametrize("gone", [True, False])
def test_with_githubs_registry_silent_the_router_has_a_second_home_and_chat_rests(tmp_path, gone):
    """The real shell function, with a stand-in docker: the same fingerprint from the second home, and back to the first by itself."""
    (tmp_path / "local/compose").mkdir(parents=True)
    (tmp_path / "local/compose/docker-compose.yml").write_text((ROOT / "local/compose/docker-compose.yml").read_text("utf-8"))
    env, made = tmp_path / "local/compose/.env", tmp_path / "local/compose/router-second-home.generated.yml"
    env.write_text("KEEP=me\nCOMPOSE_FILE=docker-compose.yml:tls.yml" + ("" if gone else ":router-second-home.generated.yml") + "\n")
    if not gone:
        made.write_text("old")
    (tmp_path / "docker").write_text('#!/bin/sh\n[ "$1" = image ] && exit 1\ncase "$*" in *ghcr.io*) exit ' + ("1" if gone else "0") + " ;; esac\nexit 0\n")
    (tmp_path / "docker").chmod(0o755)
    cli = (ROOT / "securax").read_text("utf-8")
    parts, lines = [], cli.splitlines()
    for name in ("skv(){", "ev(){", "chat_rests(){", "router_home(){"):
        i = next(n for n, x in enumerate(lines) if x.startswith(name))
        j = i
        while subprocess.run(["bash", "-n", "-c", "\n".join(lines[i:j + 1])], capture_output=True).returncode:
            j += 1
        parts.append("\n".join(lines[i:j + 1]))
    p = subprocess.run(["bash", "-c", "C(){ echo \"$*\"; }\nROOT=" + str(tmp_path) + "\n" + "\n".join(parts) + '\nrouter_home; echo "chat=${CHAT_PROFILE:-ai}"'],
                       env={"PATH": f"{tmp_path}:/usr/bin:/bin"}, capture_output=True, text=True)
    assert p.returncode == 0, p.stderr
    if gone:
        pinned = next(x for x in (ROOT / "local/compose/docker-compose.yml").read_text("utf-8").splitlines() if "berriai/litellm" in x).split("@")[1].split()[0]
        assert "docker.io/litellm/litellm:" in made.read_text() and made.read_text().strip().endswith("@" + pinned) and "chat=resting" in p.stdout
        assert "KEEP=me" in env.read_text() and env.read_text().strip().endswith(":router-second-home.generated.yml")
    else:
        assert not made.exists() and env.read_text().strip() == "KEEP=me\nCOMPOSE_FILE=docker-compose.yml:tls.yml" and "chat=ai" in p.stdout
