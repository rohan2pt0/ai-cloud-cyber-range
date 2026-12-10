"""The gateway's rotated audit files are verified as one chain: a deleted or edited rotated file is named."""
import importlib.util
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
_s = importlib.util.spec_from_file_location("auditchain", ROOT / "governance" / "auditchain.py")
ac = importlib.util.module_from_spec(_s)
_s.loader.exec_module(ac)


def _chain(n, start=1):
    """n chained events, seq start..start+n-1, in one run."""
    out, prev = [], "0" * 64 if start == 1 else "e" * 64
    for seq in range(start, start + n):
        ev = {"decision": "allow", "chain": {"boot": "run-a", "seq": seq, "prev": prev}}
        ev["h"] = ac.chain_hash(ev)
        prev = ev["h"]
        out.append(json.dumps(ev))
    return out


def _set(tmp_path):
    lines = _chain(8, start=3)          # oldest kept file starts mid-chain
    p = tmp_path / "audit.log"
    parts = {f"{p}.3": lines[0:2], f"{p}.2": lines[2:4], f"{p}.1": lines[4:6], str(p): lines[6:8]}
    for name, ls in parts.items():
        pathlib.Path(name).write_text("\n".join(ls) + "\n")
    return p


def _cli(p):
    r = subprocess.run([sys.executable, str(ROOT / "governance" / "auditchain.py"), "files", str(p)],
                       capture_output=True, text=True)
    return r.returncode, r.stdout


def test_intact_set_is_one_chain(tmp_path):
    p = _set(tmp_path)
    assert ac.verify_files(p) == (8, [])
    code, out = _cli(p)
    assert code == 0 and "intact" in out


def test_deleted_middle_file_is_named(tmp_path):
    p = _set(tmp_path)
    pathlib.Path(f"{p}.2").unlink()
    n, probs = ac.verify_files(p)
    assert n == 6 and any("missing" in x for x in probs)
    code, out = _cli(p)
    assert code == 1 and "missing" in out


def test_edited_line_is_named(tmp_path):
    p = _set(tmp_path)
    f = pathlib.Path(f"{p}.1")
    f.write_text(f.read_text().replace('"allow"', '"deny"', 1))
    n, probs = ac.verify_files(p)
    assert n == 8 and any("changed" in x for x in probs)
    code, out = _cli(p)
    assert code == 1 and "changed" in out


def test_only_the_live_file_is_fine(tmp_path):
    p = tmp_path / "audit.log"
    p.write_text("\n".join(_chain(3)) + "\n")
    assert ac.verify_files(p) == (3, [])
