#!/usr/bin/env python3
"""Check whether an update crosses an n8n major version, from the compose file at two commits.

    python3 governance/n8n_major.py PREV NEW    exit 0 only when NEW's n8n major is greater than PREV's

Reads `git show SHA:local/compose/docker-compose.yml` for each SHA. A missing or unreadable
compose file, or a tag without a major version, gives exit 1. Standard library only.
"""
from __future__ import annotations

import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def major(text: str) -> int | None:
    """The major version of the first `n8nio/n8n:X.Y.Z` in text, or None."""
    m = re.search(r"n8nio/n8n:(\d+)\.\d+\.\d+", text)
    return int(m.group(1)) if m else None


def _major_at(sha: str) -> int | None:
    try:
        r = subprocess.run(
            ["git", "-C", str(ROOT), "show", f"{sha}:local/compose/docker-compose.yml"],
            capture_output=True, text=True, timeout=10,
        )
    except (OSError, subprocess.SubprocessError):
        return None
    return major(r.stdout) if r.returncode == 0 else None


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print("usage: python3 governance/n8n_major.py PREV NEW")
        return 1
    prev, new = _major_at(argv[0]), _major_at(argv[1])
    return 0 if prev is not None and new is not None and new > prev else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
