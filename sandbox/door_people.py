"""Virtual people at the own front door (doc 140): no phone, no private network, no real person. Each is a browser of their own with a passkey chip of
their own (Chrome's virtual authenticator, which signs with real keys). Used by the `front_door` journey, and by hand against any running door."""
from __future__ import annotations

import json
import time


def until(ask, seconds: float = 30) -> bool:
    """Asked from outside: the door's page forbids the eval a waiting script would need, and that rule stays."""
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        try:
            if ask():
                return True
        except Exception:  # noqa: BLE001 - a page on its way to the next one cannot answer yet
            pass
        time.sleep(.2)
    return False


class Person:
    def __init__(self, browser, url: str, device: dict | None = None):
        self.url = url
        self.ctx = browser.new_context(ignore_https_errors=True, **(device or {}))
        self.page = self.ctx.new_page()
        self.errors: list[str] = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)[:200]))
        cdp = self.ctx.new_cdp_session(self.page)
        cdp.send("WebAuthn.enable")
        cdp.send("WebAuthn.addVirtualAuthenticator", {"options": {"protocol": "ctap2", "transport": "internal", "hasResidentKey": True, "hasUserVerification": True,
                                                                  "isUserVerified": True, "automaticPresenceSimulation": True}})

    def join(self, link: str) -> bool:
        self.page.goto("about:blank")
        self.page.goto(link)
        clean = "#" not in self.page.url                                 # the one-time code does not stay in the address
        self.page.click("#go")
        return self.home() and clean

    def home(self) -> bool:
        try:
            self.page.wait_for_url(self.url + "/", timeout=30000)
            return until(lambda: self.page.evaluate("() => !!(window.gmSyncInit && localStorage.getItem('gm_sync_cfg'))"), 45)
        except Exception:  # noqa: BLE001 - "not there" is the answer
            return False

    def fetch(self, path: str) -> int:
        return self.page.evaluate("p => fetch(p, {cache: 'no-store'}).then(r => r.status)", path)

    def write(self, key: str, text: str) -> None:
        self.page.evaluate("([k, t]) => { localStorage.setItem(k, t); gmSyncInit(true); }", [key, text])

    def reads(self, key: str, text: str) -> bool:
        def asked():
            self.page.evaluate("() => gmSyncInit(true)")
            time.sleep(.6)
            return self.page.evaluate("k => localStorage.getItem(k)", key) == text
        return until(asked)


def walk(browser, url: str, first_link: str, shot=None) -> list[tuple[bool, str, str]]:
    """The whole story: (passed, what, detail) for each thing a person would notice."""
    out: list[tuple[bool, str, str]] = []
    say = lambda ok, what, detail="": out.append((bool(ok), what, str(detail)[:300]))      # noqa: E731
    phone = {"viewport": {"width": 390, "height": 844}, "is_mobile": True, "has_touch": True}
    tablet = {"viewport": {"width": 744, "height": 1133}, "is_mobile": True, "has_touch": True}
    stranger = Person(browser, url, phone)
    stranger.page.goto(url + "/")
    say(stranger.page.url == url + "/door/" and "Sign in" in stranger.page.inner_text("#go"), "a stranger sees only the door", stranger.page.url)
    say({stranger.fetch(p) for p in ("/index.html", "/sync/state?user=me", "/v1/models", "/portal/")} == {401}, "and every other page refuses them")
    stranger.page.click("#go")
    until(lambda: len(stranger.page.inner_text("#note")) > 10)
    say(stranger.page.url == url + "/door/", "a passkey nobody added does not open it, and the page says what to do", stranger.page.inner_text("#note"))
    if shot:
        shot(stranger.page, "door_stranger")
    owner = Person(browser, url, phone)
    say(owner.join(first_link), "the owner's phone is added with one link and one touch, and the app opens already connected", owner.page.url)
    say(not owner.page.query_selector("#gmMoveBar"), "nobody at the door is told to move to an address that exists only on the machine itself")
    owner.write("gm_fake_door_note", "written on the phone")
    owner.page.goto("about:blank")
    owner.page.goto(first_link)
    say(until(lambda: owner.page.inner_text("#title") == "This device is already yours") and owner.page.inner_text("#go") == "Open SecuRAX", "the link opened again on the phone it added says so, and leads in",
        owner.page.inner_text("#title"))
    owner.page.click("#go")
    owner.home()
    second = Person(browser, url, phone)
    second.page.goto(first_link)
    second.page.click("#go")
    until(lambda: len(second.page.inner_text("#note")) > 10)
    say("used" in second.page.inner_text("#note"), "the same link does not work twice", second.page.inner_text("#note"))
    owner.page.goto(url + "/door/")
    owner.page.wait_for_selector("#mine:not([hidden])")
    owner.page.click("#add")
    owner.page.wait_for_selector("#link:not([hidden])")
    link = owner.page.input_value("#url")
    pad = Person(browser, url, tablet)
    say(pad.join(link), "the phone adds a tablet: one link, one touch, nothing installed", pad.page.url)
    say(pad.reads("gm_fake_door_note", "written on the phone"), "what was written on the phone is on the tablet by itself")
    pad.write("gm_fake_door_back", "written on the tablet")
    owner.page.goto(url + "/")
    until(lambda: owner.page.evaluate("() => !!window.gmSyncInit"), 45)
    say(owner.reads("gm_fake_door_back", "written on the tablet"), "and the other way round")
    say({pad.fetch(p) for p in ("/keys", "/vault/", "/studio/", "/_machines.json", "/watch/")} == {404}, "the vault, the keys, the code editor and the private lists never open here")
    say(pad.fetch("/theatre/") in (200, 503) and stranger.fetch("/theatre/") == 401, "the Theatre answers a device let in, with no private network, and nobody else")
    owner.page.goto(url + "/door/")
    owner.page.wait_for_selector("#devices li")
    if shot:
        shot(owner.page, "door_devices")
    row = owner.page.locator("#devices li").nth(1).locator("button")
    row.click()
    row.click()
    until(lambda: owner.page.locator("#devices li").count() == 1)
    say(pad.fetch("/sync/state?user=me") == 401, "a lost tablet, removed on the phone, is shut out at once")
    pad.page.goto(url + "/door/")
    pad.page.click("#go")
    until(lambda: len(pad.page.inner_text("#note")) > 10)
    say(pad.page.url == url + "/door/", "and its passkey no longer opens the door", pad.page.inner_text("#note"))
    owner.page.click("#out")
    until(lambda: owner.page.inner_text("#go") == "Sign in" and owner.page.is_enabled("#go"))
    say(owner.fetch("/index.html") == 401, "signed out means signed out")
    owner.page.click("#go")
    say(owner.home(), "and one touch signs the owner back in")
    errs = [e for p in (stranger, owner, second, pad) for e in p.errors]
    say(not errs, "no page error anywhere", json.dumps(errs[:3]))
    for p in (stranger, owner, second, pad):
        p.ctx.close()
    return out
