"""No silent errors (governance/giants.json, no-silent-errors): a place that catches an error and says nothing hides the next big failure.
A study of five large data systems found 92% of the worst failures began that way. The counts below may only fall. To add a place where silence
is right, mend another one first, or let it tell someone."""
import ast
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
PYTHON, LIFE_OS = 195, 415                       # 2027-01-02
OTHERS = re.compile(r"/(tests|vendor|node_modules|wasm|ocr|pdf)/|(^|/)tests?/|(^|/)test_")
SILENT_JS = re.compile(r"catch\s*(\(\w*\))?\s*\{\s*(/\*.*?\*/)?\s*\}|\.catch\(\s*(\(\w*\)|\w+)\s*=>\s*(\{\s*\}|null|undefined|0|false)\s*\)")


def silent_python() -> dict[str, int]:
    out = {}
    for f in subprocess.run(["git", "ls-files", "-co", "--exclude-standard", "*.py"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split("\n"):
        if not f or OTHERS.search(f) or not (ROOT / f).is_file():
            continue
        try:
            tree = ast.parse((ROOT / f).read_text("utf-8"))
        except (SyntaxError, UnicodeDecodeError):      # a template, not a program
            continue
        n = sum(isinstance(h, ast.ExceptHandler) and all(isinstance(b, (ast.Pass, ast.Continue)) for b in h.body) for h in ast.walk(tree))
        if n:
            out[f] = n
    return out


def test_places_that_swallow_an_error_only_get_fewer():
    found = silent_python()
    n = sum(found.values())
    assert n <= PYTHON, f"{n} places in Python catch an error and say nothing (at most {PYTHON}): {sorted(found, key=found.get, reverse=True)[:5]}"


def test_the_life_os_swallows_no_more_than_before():
    n = len(SILENT_JS.findall((ROOT / "guiding-map/ops.js").read_text("utf-8")))
    assert n <= LIFE_OS, f"{n} places in the Life OS catch an error and say nothing (at most {LIFE_OS})"


def test_the_finder_sees_what_it_should():
    assert SILENT_JS.search("try { a() } catch (e) {}") and SILENT_JS.search("p.catch(() => null)") and not SILENT_JS.search("catch (e) { tell(e) }")
