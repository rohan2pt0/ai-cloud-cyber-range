"""The people on film (owner 2027-01-01): the newsreader on the open globe, the two trainers behind the TV's pass; each by name, and nothing beside them."""
import json

from .test_door_web_server import site  # noqa: F401  (a fixture)


def test_the_newsreader_is_public_and_only_by_name(site):  # noqa: F811
    for path in ("/moves/film/hi-hello.mp4", "/moves/film/mr-bye.mp3", "/moves/film/en-hello.mp4"):
        code, _, body = site(path)
        assert code == 200 and json.loads(body)["path"] == path, path
        assert site(path, "POST", body=b"{}")[0] in (302, 401, 403), path
    for path in ("/moves/film/", "/moves/film/squat.mp4", "/moves/film/she/squat.mp4", "/moves/film.js", "/moves/film/hi-other.mp4", "/moves/film/../people/wear.json"):
        assert site(path)[0] in (302, 400, 401, 404), path


def test_the_trainers_come_with_the_pass(site):  # noqa: F811
    h = {"Content_Type": "application/json", "Origin": site.origin}
    key = "g" * 24
    room = json.loads(site("/wall/link/new", "POST", body=json.dumps({"key": key}).encode(), **h)[2])
    site(f"/wall/link/{room['id']}/say", "POST", body=json.dumps({"key": key}).encode(), signed=True, **h)
    head = site(f"/wall/link/{room['id']}/gym", "POST", body=json.dumps({"screen": room["screen"]}).encode(), **h)[1]
    cookie = {k.lower(): v for k, v in head.items()}["set-cookie"].partition(";")[0]
    for path in ("/wall/gym/moves/film.js", "/wall/gym/moves/film/squat.mp4", "/wall/gym/moves/film/she/march.mp4", "/wall/gym/moves/coach/she/000e0b8187.mp3"):
        code, _, body = site(path, Cookie=cookie)
        assert code == 200 and json.loads(body)["path"] == path.replace("/wall/gym/", "/", 1), path
        assert site(path)[0] == 302, path
    assert site("/wall/gym/moves/film/other.mp4", Cookie=cookie)[0] == 404
