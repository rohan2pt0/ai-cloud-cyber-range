"""Stop a build that would publish the owner's name (owner 2026-12-26).

    python3 tools/owner_words.py DIR        every text file under DIR is read; any hit fails the build and names the file

What it looks for: the repository's owner while brand.env says CODE_PUBLIC=no (governance/config.py owner_words)."""
import importlib.util
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
TEXT = {".html", ".js", ".mjs", ".css", ".json", ".xml", ".txt", ".svg", ".webmanifest", ".md", ".ics", ".csv", ".map", ""}


def words() -> list[str]:
    spec = importlib.util.spec_from_file_location("_owner_words_cfg", ROOT / "governance" / "config.py")
    cfg = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cfg)
    return cfg.owner_words(cfg.values())


def find(folder: pathlib.Path, needles: list[str]) -> list[str]:
    hits = []
    for p in sorted(folder.rglob("*")):
        if p.is_file() and p.suffix.lower() in TEXT and "tests" not in p.relative_to(folder).parts:
            low = p.read_text("utf-8", "ignore").lower()
            hits += [str(p.relative_to(folder)) for w in needles if w and w in low]
    return hits


def main(argv: list[str]) -> int:
    folder, needles = pathlib.Path(argv[0] if argv else "website"), words()
    hits = find(folder, needles)
    for h in hits[:40]:
        print(f"the owner's name is in {h}", file=sys.stderr)      # which file, never the name
    print(f"{len(hits)} page(s) carry the owner's name: nothing may be published" if hits else "no page carries the owner's name")
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
