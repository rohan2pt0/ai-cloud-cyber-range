"""Every browser test here waits without eval, so the pages keep the strict script policy a person gets (tools/pw_wait.py)."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "tools"))
import pw_wait  # noqa: E402

try:
    pw_wait.use()
except ImportError:
    pass   # no browser library here: the tests that need one skip themselves
