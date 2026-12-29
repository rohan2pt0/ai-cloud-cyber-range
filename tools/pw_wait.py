"""Wait for something on a page without eval (2026-12-29, queue csp-lifeos-handlers).

Playwright's own wait_for_function asks again and again with eval inside the page. A page whose policy refuses eval, as the
Life OS now does, refuses that too: a wait passes only when its first look succeeds. This asks through the debugger instead,
which needs no eval in the page, so the policy stays exactly as strict as a person gets it.

  import pw_wait; pw_wait.use()      # once, before the browser starts; every page.wait_for_function then works this way
"""
import time

GONE = ("Execution context was destroyed", "Cannot find context", "navigation")   # the page moved on while it was asked: ask the next one

# the next drawn frame: the app holds its frames while the opening film plays, and a wait holds with them
FRAME = "() => new Promise(r => { requestAnimationFrame(() => r()); setTimeout(r, 5000); })"


def wait(page, expression, *, arg=None, timeout=None, polling=None):   # noqa: ARG001  (polling: ours is once a drawn frame, as Playwright's is)
    from playwright.sync_api import Error, TimeoutError
    limit = 30000 if timeout is None else timeout
    end = time.monotonic() + limit / 1000 if limit else float("inf")
    while True:
        try:
            got = page.evaluate_handle(expression, arg)
            if got.evaluate("v => !!v"):
                return got
        except Error as e:
            if not any(g in str(e) for g in GONE):
                raise
        if time.monotonic() > end:
            raise TimeoutError(f"Page.wait_for_function: Timeout {limit}ms exceeded: {str(expression)[:120]}")
        try:
            page.evaluate(FRAME)
        except Error as e:
            if not any(g in str(e) for g in GONE):
                raise
            page.wait_for_timeout(50)


def use() -> None:
    try:
        from playwright.sync_api import Page
    except ImportError:   # no browser library here (or a stand-in for it): there is nothing to wait on
        return
    Page.wait_for_function = wait
