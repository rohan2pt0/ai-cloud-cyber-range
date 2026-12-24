"""The release workflow publishes an SBOM and signs what it publishes (keyless), with both actions pinned to a commit."""
import re
from pathlib import Path

RELEASE = (Path(__file__).resolve().parents[2] / ".github/workflows/release.yml").read_text(encoding="utf-8")


def pinned(action: str) -> bool:
    return bool(re.search(rf"^\s*uses:\s*{re.escape(action)}@[0-9a-f]{{40}}\b", RELEASE, re.M))


def test_release_makes_an_sbom_with_a_pinned_action():
    assert pinned("anchore/sbom-action")


def test_release_signs_its_files_keyless_with_a_pinned_action():
    assert pinned("actions/attest-build-provenance")
    assert re.search(r'^\s*subject-path:\s*"dist/\*"', RELEASE, re.M)
    assert re.search(r"^\s*id-token:\s*write\b", RELEASE, re.M)
