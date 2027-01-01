"""The eyes of your own machine (doc 53): what a phone needs to see a body move by itself, kept here so no phone ever asks an outside site.

  ./securax voice ears        fetches these too (about 22 MB, once), beside what a phone needs to listen and to translate

MediaPipe Pose (Apache-2.0), one exact version, checked against its fingerprint before it takes its place. The version is an older one on purpose: the newest
carry an address to which they report how they are used, this one has none (looked at 2026-12-30; a test holds it). A machine without it changes nothing.
"""
import io
import json
import pathlib
import sys
import tarfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from governance.hear import _get, right  # noqa: E402

HERE = ROOT / "guiding-map" / "see" / "packs"
ENGINE = ("https://registry.npmjs.org/@mediapipe/tasks-vision/-/tasks-vision-0.10.21.tgz", 6164925, "343736570f433c0100ffc360dbe70f09cc502a5fc573f5cd95954692edc9cfde")
BODY = ("https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task", 5777746, "59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a")
FACE = ("https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task", 3758596, "64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff")
PARTS = {"package/vision_bundle.mjs": "vision_bundle.mjs", "package/wasm/vision_wasm_internal.js": "vision_wasm_internal.js", "package/wasm/vision_wasm_internal.wasm": "vision_wasm_internal.wasm"}
NAMES = [*PARTS.values(), "body.task"]


def _put(name: str, data: bytes, here: pathlib.Path) -> None:
    part = here / (name + ".part")
    part.write_bytes(data)
    part.chmod(0o644)
    part.replace(here / name)


def fetch(get=_get, here: pathlib.Path = HERE) -> bool:
    """Whole or not at all: ready.json stands there only when every file does."""
    here.mkdir(parents=True, exist_ok=True)
    mark = {"engine": ENGINE[2], "body": BODY[2], "mb": 16}
    try:
        if json.loads((here / "ready.json").read_text("utf-8")) == mark and all((here / n).is_file() for n in NAMES):
            return True
    except (OSError, ValueError):
        pass
    try:
        engine, body = get(ENGINE[0]), get(BODY[0])
    except OSError:
        return False
    if not (right(engine, *ENGINE[1:]) and right(body, *BODY[1:])):
        return False
    try:
        with tarfile.open(fileobj=io.BytesIO(engine), mode="r:gz") as t:
            files = {name: t.extractfile(inside).read() for inside, name in PARTS.items()}     # only these three are read, each under a name of our own
    except (KeyError, tarfile.TarError):
        return False
    for name, data in files.items():
        _put(name, data, here)
    _put("body.task", body, here)
    _put("ready.json", json.dumps(mark).encode(), here)
    return True


def face(get=_get, here: pathlib.Path = HERE) -> bool:
    """The face model for the interview's Mirror (threat model interview-mirror): the same engine, one more file. face.json stands only when both are there."""
    if not fetch(get, here):
        return False
    mark = {"face": FACE[2], "mb": 14}
    try:
        if json.loads((here / "face.json").read_text("utf-8")) == mark and (here / "face.task").is_file():
            return True
    except (OSError, ValueError):
        pass
    try:
        data = get(FACE[0])
    except OSError:
        return False
    if not right(data, *FACE[1:]):
        return False
    _put("face.task", data, here)
    _put("face.json", json.dumps(mark).encode(), here)
    return True
