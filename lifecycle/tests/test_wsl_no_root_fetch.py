"""install.ps1 runs nothing fetched from the network as root: Docker is installed from commands written in the file."""
import re
from pathlib import Path

PS1 = (Path(__file__).resolve().parents[2] / "install.ps1").read_text(encoding="utf-8")
CODE = "\n".join(ln for ln in PS1.splitlines() if not ln.lstrip().startswith("#"))
FETCH = re.compile(r"raw\.githubusercontent|\bcurl\s+-|\bwget\b|Invoke-WebRequest|\binstall\.sh\s+--")


def _root_text():
    """Every 'wsl ... -u root' line, plus the value of each script variable handed to bash on it."""
    found = []
    for line in CODE.splitlines():
        if not re.search(r"\bwsl\b.*\s-u root\b", line):
            continue
        found.append(line)
        for var in re.findall(r"-l?c \$(\w+)", line):
            value = re.search(rf"^\s*\${var} = (@'\n.*?\n'@|[^\n]*)", CODE, re.M | re.S)
            assert value, f"cannot see what ${var} runs as root"
            found.append(value.group(1))
    return "\n".join(found)


def test_nothing_fetched_runs_as_root():
    assert not FETCH.search(_root_text())


def test_docker_comes_from_dockers_signed_repository_with_a_pinned_key():
    root = _root_text()
    assert "docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin" in root
    assert "signed-by=/etc/apt/keyrings/docker.asc" in root
    assert "9DC858229FC7DD38854AE2D88D81803C0EBFCD88" in root
    for script in re.findall(r"@'\n(.*?)\n'@", CODE, re.S):
        assert '"' not in script, "Windows PowerShell drops double quotes on the way to wsl"
