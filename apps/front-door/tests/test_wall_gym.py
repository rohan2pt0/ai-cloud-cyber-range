"""The trainer on a TV that was let in (owner 2026-12-30: the button led to a bare 401): a pass for his page alone, and nothing else opens with it."""
import json
import time

from doorsvc.store import Store
from doorsvc.wall import gym_ok, gym_pass

from .test_door_web_server import site  # noqa: F401  (a fixture)

FILES = ("/wall/gym/", "/wall/gym/?app=tv", "/wall/gym/moves/squat.webp", "/wall/gym/moves/hi/squat-b.webp", "/wall/gym/moves/3d/person.glb", "/wall/gym/moves/3d/view.js", "/wall/gym/moves/coach/lines.json", "/wall/gym/moves/coach/000e0b8187.mp3")


def test_the_pass_ends_and_cannot_be_made_up(tmp_path):
    s, now = Store(str(tmp_path / "d.db")), int(time.time())
    good = gym_pass(s, now + 60)
    assert gym_ok(s, good) and not gym_ok(None, good)
    for bad in ("", ".", "x", good + "0", good[:-1], f"{now + 9999}." + good.partition(".")[2], gym_pass(s, now - 1), "-1.a", "é.é", "9" * 40 + ".a"):
        assert not gym_ok(s, bad), bad
    assert not gym_ok(Store(str(tmp_path / "other.db")), good)


def test_a_screen_that_was_let_in_reaches_the_trainer_and_nothing_else(site):  # noqa: F811
    h = {"Content_Type": "application/json", "Origin": site.origin}
    key = "g" * 24
    room = json.loads(site("/wall/link/new", "POST", body=json.dumps({"key": key}).encode(), **h)[2])
    ask = json.dumps({"screen": room["screen"]}).encode()
    assert site(f"/wall/link/{room['id']}/gym", "POST", body=ask, **h)[0] == 403                                      # nobody let it in yet
    assert site(f"/wall/link/{room['id']}/say", "POST", body=json.dumps({"key": key}).encode(), signed=True, **h)[0] == 200
    assert site(f"/wall/link/{room['id']}/gym", "POST", body=b'{"screen": "guess"}', **h)[0] == 404
    code, head, _ = site(f"/wall/link/{room['id']}/gym", "POST", body=ask, **h)
    given = {k.lower(): v for k, v in head.items()}["set-cookie"]
    assert code == 200 and all(w in given for w in ("Path=/wall/gym/", "HttpOnly", "Secure", "SameSite=strict"))
    cookie = given.partition(";")[0]
    for path in FILES:
        code, _, body = site(path, Cookie=cookie, Tailscale_User_Login="owner@example.test")
        assert code == 200, (path, code, cookie)
        got = json.loads(body)
        assert code == 200 and got["path"] == path.replace("/wall/gym/", "/", 1), path
        assert not got["head"].get("cookie") and not got["head"].get("tailscale-user-login")
        assert site(path, "POST", body=b"{}", Cookie=cookie)[0] in (302, 403)
    for path in ("/", "/ops.js", "/sync/state", "/wall/news", "/build.json"):
        assert site(path, Cookie=cookie)[0] in (302, 401), path                                                       # the pass opens nothing beside him
    for path in ("/wall/gym/ops.js", "/wall/gym/sync/state", "/wall/gym/estate-home.json", "/wall/gym/../sync/state", "/wall/gym/%2e%2e/%2e%2e/sync/state", "/wall/gym/moves/../sync/state", "/wall/gym/moves/3d/room.js", "/wall/gym/build.json"):
        code, _, body = site(path, Cookie=cookie)
        assert code in (302, 400, 401, 404) and b'"path"' not in body, path


def test_without_a_pass_the_globe_opens_never_an_error(site):  # noqa: F811
    for cookie in ("", "sx_gym=1.a"):
        code, head, body = site("/wall/gym/?app=tv", Cookie=cookie)
        assert code == 302 and head["Location"].endswith("/wall/?tv") and b'"path"' not in body
    assert site("/wall/may-train")[0] == 404 and site("/wall/may-gym")[0] == 404
    assert site("/build.json")[1]["X-Door"] == "signin"                                                               # what sends the app's own worker to the sign-in
