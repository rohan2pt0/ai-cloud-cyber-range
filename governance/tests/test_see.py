"""What a phone needs to see a body move (governance/see.py): whole or not at all, a version that reports to nobody, and no answer changes nothing."""
import hashlib
import io
import json
import tarfile

from governance import see


def made(monkeypatch, names=tuple(see.PARTS)):
    b = io.BytesIO()
    with tarfile.open(fileobj=b, mode="w:gz") as t:
        for n in (*names, "package/../../evil", "package/README.md"):
            i = tarfile.TarInfo(n)
            i.size = len(n)
            t.addfile(i, io.BytesIO(n.encode()))
    engine, body = b.getvalue(), b"a body"
    for what, data in (("ENGINE", engine), ("BODY", body)):
        monkeypatch.setattr(see, what, (getattr(see, what)[0], len(data), hashlib.sha256(data).hexdigest()))
    return {see.ENGINE[0]: engine, see.BODY[0]: body}


def test_it_takes_three_files_once_and_nothing_else(tmp_path, monkeypatch):
    data, asked = made(monkeypatch), []

    def get(url):
        asked.append(url)
        return data[url]
    assert see.fetch(get, tmp_path) and see.fetch(get, tmp_path) and len(asked) == 2
    assert {p.name for p in tmp_path.iterdir()} == {*see.NAMES, "ready.json"} and not (tmp_path.parent / "evil").exists()
    assert json.loads((tmp_path / "ready.json").read_text("utf-8"))["mb"] == 16


def test_a_changed_half_or_missing_answer_takes_nothing(tmp_path, monkeypatch):
    data = made(monkeypatch)

    def none(url):
        raise OSError("no line")
    assert not see.fetch(none, tmp_path) and not see.fetch(lambda u: data[u] + b"x", tmp_path) and not (tmp_path / "ready.json").exists()
    short = made(monkeypatch, tuple(see.PARTS)[:1])
    assert not see.fetch(short.__getitem__, tmp_path) and not (tmp_path / "ready.json").exists()


def test_the_face_model_arrives_by_fingerprint_or_not_at_all(tmp_path, monkeypatch):
    data = made(monkeypatch)
    face = b"a face"
    monkeypatch.setattr(see, "FACE", (see.FACE[0], len(face), hashlib.sha256(face).hexdigest()))
    data[see.FACE[0]] = face + b"x"
    assert not see.face(data.__getitem__, tmp_path) and not (tmp_path / "face.json").exists()
    data[see.FACE[0]] = face
    assert see.face(data.__getitem__, tmp_path) and see.face(data.__getitem__, tmp_path) and (tmp_path / "face.task").read_bytes() == face


def test_the_pinned_engine_is_the_one_that_reports_to_nobody():
    assert see.ENGINE[0].endswith("tasks-vision-0.10.21.tgz"), "look for an address it reports to (grep http in vision_bundle.mjs) before the version is changed"
    ours = see.HERE / "vision_bundle.mjs"
    if ours.is_file():
        assert "https://" not in ours.read_text("utf-8")     # "type.googleapis.com/..." in it is a name, not an address


def test_the_engine_stays_out_of_the_public_repository():
    assert "guiding-map/see/packs/" in (see.ROOT / ".gitignore").read_text("utf-8")
