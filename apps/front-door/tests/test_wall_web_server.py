"""The living globe's open places in the door's web server, run for real: a TV gets the public earth, and nothing beside it opens."""
import json

from .test_door_web_server import site  # noqa: F401  (a fixture)


def test_a_tv_gets_the_public_earth_without_a_sign_in(site):  # noqa: F811
    code, head, _ = site("/tv")
    assert code == 302 and head["Location"].endswith("/wall/?tv")
    for path in ("/wall/", "/wall/?tv", "/wall/index.html", "/wall/wand.html", "/wall/globe.js", "/wall/day.webp", "/wall/lights.bin", "/wall/places/a.txt", "/wall/places/names.json"):
        code, _, body = site(path, signed=True, Tailscale_User_Login="owner@example.test")
        got = json.loads(body)
        assert code == 200 and got["path"] == path, path
        assert not got["head"].get("cookie") and not got["head"].get("tailscale-user-login")      # it never knows who looks


def test_nothing_beside_it_opens(site):  # noqa: F811
    for path in ("/wall/../index.html", "/wall/../sync/state", "/wall/%2e%2e/index.html", "/wall/x.json", "/wall/places/../../ops.js", "/wall/places/names.jsonx", "/wall/.env", "/wall/link/", "/wall/a/b.js"):
        code, _, body = site(path)
        assert code in (400, 401, 404) and b'"path"' not in body, path
    assert site("/wall/index.html", "POST", body=b"{}")[0] == 403


def test_the_link_reaches_the_door_and_only_from_its_own_pages(site):  # noqa: F811
    h = {"Content_Type": "application/json"}
    b = json.dumps({"key": "k" * 24}).encode()
    code, _, body = site("/wall/link/new", "POST", body=b, Origin=site.origin, **h)
    room = json.loads(body)
    assert code == 200 and len(room["id"]) == 16
    assert site("/wall/link/new", "POST", body=b, Origin="https://evil.example", **h)[0] == 403
    s = json.dumps({"key": "k" * 24, "m": {"t": "zoom", "k": 0.5}}).encode()
    assert site(f"/wall/link/{room['id']}/say", "POST", body=s, Origin=site.origin, **h)[0] == 403
    assert site(f"/wall/link/{room['id']}/say", "POST", body=s, signed=True, Origin=site.origin, **h)[0] == 200
    assert "k" * 24 not in site.log.read_text()


def test_the_one_who_tells_the_day_comes_by_name_and_nothing_beside_them(site):  # noqa: F811
    for path in ("/moves/3d/room.js", "/presence/cast.js", "/moves/people/w1.glb", "/moves/people/m12-head-n.webp", "/moves/people/loft.hdr", "/wall/hands.html", "/living/heart.js", "/moves/3d/chest.bin"):
        code, _, body = site(path, signed=True, Tailscale_User_Login="owner@example.test")
        got = json.loads(body)
        assert code == 200 and got["path"] == path and not got["head"].get("cookie") and not got["head"].get("tailscale-user-login")
        assert site(path)[0] == 200 and site(path, "POST", body=b"{}")[0] == 403
    for path in ("/heart.html", "/heart/heart.js", "/living/alive.js", "/moves/3d/view.js", "/presence/people.js", "/moves/people/wear.json", "/moves/people/voice/bf_emma/lips.json", "/moves/people/../../ops.js", "/moves/people/w1.glb/x", "/wall/may", "/wall/may-speak", "/voice/say"):
        code, _, body = site(path)
        assert code in (400, 401, 404) and b'"path"' not in body, path


def test_the_voice_answers_only_a_screen_that_was_opened(site):  # noqa: F811
    h = {"Content_Type": "application/json", "Origin": site.origin}
    key, line = "v" * 24, json.dumps({"text": "Good morning.", "voice": "bf_emma"}).encode()
    room = json.loads(site("/wall/link/new", "POST", body=json.dumps({"key": key}).encode(), **h)[2])
    who = {"X_Room": room["id"], "X_Screen": room["screen"]}
    assert site("/wall/voice", "POST", body=line, **h)[0] == 403 and site("/wall/voice", "POST", body=line, **h, **who)[0] == 403
    assert site("/wall/voice", "POST", body=line, signed=True, **h)[0] == 403              # a sign-in is not a screen
    assert site(f"/wall/link/{room['id']}/say", "POST", body=json.dumps({"key": key}).encode(), signed=True, **h)[0] == 200
    code, _, body = site("/wall/voice", "POST", body=line, **h, **who)
    got = json.loads(body)
    assert code == 200 and got["path"] == "/voice/say" and not {"cookie", "x-screen", "x-room"} & set(got["head"])
    assert site("/wall/voice", "POST", body=b"x" * 3000, **h, **who)[0] == 413 and site("/wall/voice", **who)[0] == 403
    assert room["screen"] not in site.log.read_text()


def test_a_recorded_language_reaches_the_tv_and_nothing_beside_it(site):  # noqa: F811
    for path in ("/moves/people/voice/mr/lips.json", "/moves/people/voice/mr/day-1.mp3", "/moves/people/voice/mr/t-hong-kong.mp3", *(f"/moves/people/voice/{c}/lips.json" for c in ("gu", "bn", "ta", "te", "kn", "ml", "pa"))):
        code, _, body = site(path, signed=True, Tailscale_User_Login="owner@example.test")
        assert code == 200 and not json.loads(body)["head"].get("cookie") and site(path)[0] == 200 and site(path, "POST", body=b"{}")[0] == 403
    for path in ("/moves/people/voice/mr/", "/moves/people/voice/mr/x.json", "/moves/people/voice/xx/lips.json", "/moves/people/voice/af_heart/lips.json", "/moves/people/voice/mr/../af_heart/lips.json"):
        code, _, body = site(path)
        assert code in (400, 401, 404) and b'"path"' not in body, path


def test_the_clothes_reach_the_tv_by_name_and_nothing_beside_them(site):  # noqa: F811
    for path in ("/moves/people/wear/saree.bin", "/moves/people/wear/suit.bin", "/moves/people/wear/kurta.bin", "/moves/people/wear/jacket.bin"):
        assert site(path)[0] == 200 and site(path, "POST", body=b"{}")[0] == 403, path
    for path in ("/moves/people/wear/", "/moves/people/wear/other.bin", "/moves/people/wear/saree.json", "/moves/people/wear/../w1.bin"):
        code, _, body = site(path)
        assert code in (400, 401, 404) and b'"path"' not in body, path


def test_every_file_a_person_on_the_tv_asks_for_reaches_it(site):  # noqa: F811
    # The map that tells skin from cloth was left out when the clothes came: a TV with nobody signed in painted the hands wrong
    for path in ("/moves/people/m2-wear.png", "/moves/people/w1-wear.png", "/moves/people/m10-wear.png"):
        assert site(path)[0] == 200 and site(path, "POST", body=b"{}")[0] == 403, path
    for path in ("/moves/people/wear.png", "/moves/people/m2-body.png", "/moves/people/x1-wear.png", "/moves/people/m2-wear.json"):
        code, _, body = site(path)
        assert code in (400, 401, 404) and b'"path"' not in body, path
