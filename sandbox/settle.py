"""Wait for a browser journey's app to settle before the journey reads the page.

A slow first paint, or a crash mid-load, is not a product failure by itself. So a journey waits for
the app to show its active section and collects the page's console errors, and a failure names the
page it was on and the first errors seen. Kept in its own module so the wait and the check can be
read and tested without starting a browser (queue phone-device-settle, 2026-11-30).
"""
from __future__ import annotations

SETTLE_TIMEOUT_MS = 20000
ACTIVE_SECTION = ".section.active"


def watch_console(page, notes):
    """Collect the page's console errors as notes: they name a failure's cause, but on their own they do not fail the
    check (a missing favicon or an offline fetch is not a broken app); only real page errors do, as before."""
    page.on("console", lambda m: m.type == "error" and notes.append("console: " + m.text))


def wait_for_app(page, errors, notes=None):
    """Wait for the app to load and show its active section; return (ok, detail) for the caller's check.

    A timeout is recorded in `errors` rather than raised, so a page that never shows its section fails
    the caller's check with its cause instead of crashing the journey.
    """
    try:
        page.wait_for_load_state("networkidle")
        page.wait_for_selector(ACTIVE_SECTION, timeout=SETTLE_TIMEOUT_MS)
    except Exception as e:  # noqa: BLE001 - reported by the check below, not raised
        errors.append(str(e)[:200])
    ok = page.locator(ACTIVE_SECTION).count() >= 1 and not errors
    return ok, f"{page.url} | {errors[:3]} | {(notes or [])[:3]}"
