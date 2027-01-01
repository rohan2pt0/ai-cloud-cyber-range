"""The trainer's voice, recorded once and shipped: Kokoro-82M (Apache-2.0) on our own machine. A TV's browser has no voice of its own, and a phone's sounds like a machine.

    python3 tools/figures/coach_voice.py MODEL_DIR          # his voice; add "she" for hers

Every sentence of every possible workout (guiding-map/tests/coach_lines.js) becomes one small file in guiding-map/moves/coach; test_trainer_tv.js holds the two together.
"""
import hashlib
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "apps" / "voice"))
from voicesvc.speak import Speaker, mp3  # noqa: E402

SHE = "she" in sys.argv[2:]
VOICE = "af_heart" if SHE else "bm_george"

if __name__ == "__main__":
    out = ROOT / "guiding-map" / "moves" / "coach" / ("she" if SHE else "")
    out.mkdir(parents=True, exist_ok=True)
    said = json.loads(subprocess.run(["node", "guiding-map/tests/coach_lines.js"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip().split("\n")[-1])
    speaker, book = Speaker(pathlib.Path(sys.argv[1])), {}
    for line in said:
        book[line] = hashlib.sha256(line.encode()).hexdigest()[:10]
        f = out / f"{book[line]}.mp3"
        if not f.exists():
            f.write_bytes(mp3(speaker.say(line if line[-1] in ".?!" else line + ".", VOICE)[0]))
    for f in out.glob("*.mp3"):
        if f.stem not in book.values():
            f.unlink()
    if not SHE:
        (out / "lines.json").write_text(json.dumps(book, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print(len(book), "lines", sum(x.stat().st_size for x in out.iterdir()) // 1024, "KB")
