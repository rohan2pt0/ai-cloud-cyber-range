"""Builds comeback.sh, the one file that brings SecuRAX back on an empty server without GitHub (doc 131).

    python3 governance/comeback_file.py OUT      infra/server/comeback.sh with the five Python files it needs inside it

The website serves the result (website/build.sh) and every backup folder gets one, so losing one place does not lose it. It holds no secret."""
from __future__ import annotations

import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ("governance/offsite_r2.py", "governance/online.py", "governance/keystore.py", "governance/breakglass.py", "governance/rebuild.py")


def build() -> str:
    parts = [(ROOT / "infra/server/comeback.sh").read_text("utf-8")]
    for name in FILES:
        parts.append(f"#==> {name}\n" + (ROOT / name).read_text("utf-8"))
    return "".join(parts)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    pathlib.Path(sys.argv[1]).write_text(build(), "utf-8")
