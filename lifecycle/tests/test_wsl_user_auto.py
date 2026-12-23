"""install.ps1 creates the Ubuntu user itself: the person never opens Ubuntu to pick a username."""
import re
from pathlib import Path

PS1 = (Path(__file__).resolve().parents[2] / "install.ps1").read_text(encoding="utf-8")
CODE = "\n".join(ln for ln in PS1.splitlines() if not ln.lstrip().startswith("#"))


def test_no_interactive_username_step():
    assert "pick a username" not in CODE
    assert not re.search(r"Read-Host[^\n]*user", CODE, re.I)
    for line in CODE.splitlines():
        if re.search(r"\badduser\b", line):
            assert "--gecos" in line or "--disabled-password" in line, line
    assert "--no-launch" in CODE, "Ubuntu must not open its own first-run question"


def test_the_installer_creates_the_user_without_a_password():
    assert re.search(r"-u root -e useradd\b", CODE)
    assert "default=$name" in CODE
    assert not re.search(r"NOPASSWD|chpasswd", CODE)
    assert "--docker" in CODE, "the root step must not need a sudo password"
