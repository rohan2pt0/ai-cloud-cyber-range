"""The new cast (owner 2027-01-01): the same doors as the films before them, each film by name and nothing beside it."""
import json

from .test_door_web_server import site  # noqa: F401  (a fixture)


def test_the_newsreader_is_public_and_only_by_name(site):  # noqa: F811
    for path in ("/moves/cast/hi-hello.mp4", "/moves/cast/mr-bye.mp4", "/moves/cast/en-hello.mp4"):
        code, _, body = site(path)
        assert code == 200 and json.loads(body)["path"] == path, path
        assert site(path, "POST", body=b"{}")[0] in (302, 401, 403), path
    for path in ("/moves/cast/", "/moves/cast/squat.mp4", "/moves/cast/she/lit-squat.mp4", "/moves/cast/hi-hello.mp3", "/moves/cast/hi-other.mp4"):
        assert site(path)[0] in (302, 400, 401, 404), path


def test_the_trainers_come_with_the_pass(site):  # noqa: F811
    h = {"Content_Type": "application/json", "Origin": site.origin}
    key = "g" * 24
    room = json.loads(site("/wall/link/new", "POST", body=json.dumps({"key": key}).encode(), **h)[2])
    site(f"/wall/link/{room['id']}/say", "POST", body=json.dumps({"key": key}).encode(), signed=True, **h)
    head = site(f"/wall/link/{room['id']}/gym", "POST", body=json.dumps({"screen": room["screen"]}).encode(), **h)[1]
    cookie = {k.lower(): v for k, v in head.items()}["set-cookie"].partition(";")[0]
    for path in ("/wall/gym/moves/cast/squat.mp4", "/wall/gym/moves/cast/she/march.mp4", "/wall/gym/moves/cast/she/lit-press.mp4"):
        code, _, body = site(path, Cookie=cookie)
        assert code == 200 and json.loads(body)["path"] == path.replace("/wall/gym/", "/", 1), path
        assert site(path)[0] == 302, path
    assert site("/wall/gym/moves/cast/other.mp4", Cookie=cookie)[0] == 404
