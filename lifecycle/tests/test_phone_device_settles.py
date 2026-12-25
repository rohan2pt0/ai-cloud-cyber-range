"""The phone_device journey must let the Life OS really show before it evaluates the page, and a failure must name its
cause (the page it was on and the first console errors), so a slow first paint or a crash mid-load is not mistaken for a
product failure (queue phone-device-settle, 2026-11-30). Read as text: this test never starts the sandbox and never runs
a journey, the way lifecycle/tests/test_sandbox_shards.py reads the e2e workflow."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = (ROOT / "sandbox" / "run.py").read_text("utf-8")
SETTLE = (ROOT / "sandbox" / "settle.py").read_text("utf-8")


def _phone_device() -> str:
    start = SRC.index("def j_phone_device(")
    return SRC[start:SRC.index("\n@journey", start)]


def _at(body: str, needle: str) -> int:
    i = body.find(needle)
    assert i != -1, f"phone_device must contain: {needle!r}"
    return i


def test_the_phone_device_waits_for_the_app_before_evaluating_the_page():
    body = _phone_device()
    wait = _at(body, "settle.wait_for_app(page, errors, notes)")
    first_eval = _at(body, "page.evaluate")
    assert wait < first_eval, "the journey must wait for the Life OS to show before any page.evaluate"
    assert "settle.watch_console(page, notes)" in body, "console errors are collected as notes for the failure's detail"


def test_the_wait_is_bounded_and_waits_for_the_active_section():
    assert 'page.wait_for_load_state("networkidle")' in SETTLE
    assert "page.wait_for_selector(ACTIVE_SECTION, timeout=SETTLE_TIMEOUT_MS)" in SETTLE
    assert "SETTLE_TIMEOUT_MS = 20000" in SETTLE, "the wait for the active section must allow up to 20 s"


def test_a_phone_that_never_shows_its_section_fails_with_its_cause():
    assert "page.locator(ACTIVE_SECTION).count() >= 1 and not errors" in SETTLE
    assert "errors.append(str(cause)[:200])" in SETTLE, "a timeout must be recorded so the check fails and names the cause"
    assert 'return ok, f"{page.url} | {errors[:3]} | {(notes or [])[:3]}"' in SETTLE, "the failure must name the page, the first errors and the console notes"


def test_console_errors_are_noted_but_do_not_fail_the_check_alone():
    # a missing favicon or an offline fetch logs a console error but is not a broken app: only page errors fail, as before
    assert 'page.on("console"' in SETTLE
    assert 'm.type == "error" and notes.append("console: " + m.text)' in SETTLE
    assert "and not errors" in SETTLE and "not notes" not in SETTLE


def test_every_existing_check_and_the_network_retry_stay():
    body = _phone_device()
    assert "ERR_NETWORK_CHANGED" in body and "for _attempt in range(2)" in body, "the one retry for ERR_NETWORK_CHANGED stays"
    for label in ("the Life OS opens over HTTPS by name, with no page error",
                  "the page fits the screen (no sideways scrolling)",
                  "installable: the manifest has a start page, standalone display and both icon sizes",
                  "a service worker is installed and in control",
                  "the Life OS opens with the network off",
                  "the one-tap link turns sync on, on the page's own origin",
                  "an entry made on the phone reaches the estate",
                  "the laptop, paired with the same link, shows the entry made on the phone"):
        assert label in body, f"a check was removed: {label}"


class _Page:
    """A stand-in page: how many times it fails to show, and what the console says when it does."""
    url = "https://hub.example/"

    def __init__(self, fails, says, notes):
        self.fails, self.says, self.notes, self.reloads = fails, says, notes, 0

    def wait_for_load_state(self, _state):
        pass

    def wait_for_selector(self, _what, timeout):
        if self.fails:
            self.fails -= 1
            self.notes.append(self.says)
            raise TimeoutError("not shown")

    def reload(self):
        self.reloads += 1

    def locator(self, _what):
        return type("L", (), {"count": lambda _self, n=self.fails: 1})()


def _wait(fails, says):
    from sandbox import settle
    notes, errors = [], []
    page = _Page(fails, says, notes)
    return settle.wait_for_app(page, errors, notes), page


def test_a_network_change_while_loading_opens_the_page_once_more_and_only_that():
    (ok, _), page = _wait(1, "console: net::ERR_NETWORK_CHANGED")
    assert ok and page.reloads == 1
    (ok, why), page = _wait(2, "console: net::ERR_NETWORK_CHANGED")
    assert not ok and page.reloads == 1 and "not shown" in why, "it is opened once more, never again and again"
    (ok, _), page = _wait(1, "console: some other error")
    assert not ok and page.reloads == 0, "any other failure fails at once"
