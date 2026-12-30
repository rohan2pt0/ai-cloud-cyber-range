"""The ears of your own machine (doc 53): the languages a phone needs to write down speech by itself, kept here so no phone ever asks an outside site.

  ./securax voice ears        fetch what is missing (about 100 MB, once) and say what is here

TinyASR (Apache-2.0), one exact version, each file checked against its fingerprint before it takes its place. A machine without them, or a site that does not
answer, changes nothing: the app then offers the browser's own listening and the hosted model, as before.
"""
import hashlib
import json
import pathlib
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
HERE = ROOT / "guiding-map" / "hear" / "packs"
BASE = "https://huggingface.co/TelegramMessenger/TinyASR/resolve/0b8ad96c026b90e3d47e20fa2b3d7b0c87a68239/models/"
# file: (bytes, fingerprint, the app's languages in it). The same numbers stand in guiding-map/hear/tinyasr.js, and a test holds them together.
FILES = {
    "silero_vad.onnx.gz": (1936861, "4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13", ()),
    "en-ru-uk.tzf.gz": (33400935, "5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53", ("en",)),
    "hi-mr-ur.tzf.gz": (31845582, "e3e961db0dfb0fc7508b70015280a1e7aae97d5a458840ca08b7d475e59a94ed", ("hi", "mr", "ur")),
    "gu-bn-pa-si-or-as.tzf.gz": (38290793, "5199fb8981ed019731d7baa1b078043607814b9c10ee76f0ef741a4583d9c83d", ("gu", "pa", "or")),
}


def _get(url: str) -> bytes:
    with urllib.request.urlopen(url, timeout=120) as r:  # noqa: S310 - one fixed https address
        return r.read(60_000_000)


def right(data: bytes, size: int, print_: str) -> bool:
    return len(data) == size and hashlib.sha256(data).hexdigest() == print_


def fetch(get=_get, here: pathlib.Path = HERE) -> dict:
    """Bring what is missing. ready.json names only what is whole and here; it is what the app reads."""
    here.mkdir(parents=True, exist_ok=True)
    ok = set()
    for name, (size, print_, _) in FILES.items():
        f = here / name
        try:
            if not (f.is_file() and right(f.read_bytes(), size, print_)):
                data = get(BASE + name)
                if not right(data, size, print_):
                    continue
                part = here / (name + ".part")
                part.write_bytes(data)
                part.chmod(0o644)
                part.replace(f)
            ok.add(name)
        except OSError:
            continue
    langs = {c: {"mb": round(size / 1048576)} for n, (size, _, codes) in FILES.items() if n in ok for c in codes} if "silero_vad.onnx.gz" in ok else {}
    part = here / "ready.json.part"
    part.write_text(json.dumps({"langs": langs}), "utf-8")
    part.chmod(0o644)
    part.replace(here / "ready.json")
    return langs
