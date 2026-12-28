"""The letter to the family, erased or saved empty by a slip, waits 30 days on the phone and comes back (principle `way-back-first`)."""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from test_sealed_sync import ME, device, reads, world  # noqa: E402, F401 (the same small estate and browser)

LETTER = json.dumps({"t": "a fake letter", "at": "2026-12-01"})


def test_an_erased_letter_comes_back_for_thirty_days(world):  # noqa: F811
    page = device(world, ME | {"gm_private_legacy": LETTER})
    page.evaluate("() => { gmLegacyLetterErase(); }")
    assert "30 days" in page.inner_text("#gmOverlay")
    page.fill("#gmTypeIn", "ERASE")
    page.click("#gmTypeGo")
    page.wait_for_function("localStorage.getItem('gm_private_legacy') === null")
    assert "Bring my letter back" in page.evaluate("() => gmLegacyHTML()")
    assert page.evaluate("() => gmLegacyLetterBack()") and json.loads(reads(page, "gm_private_legacy")) == json.loads(LETTER)
    page.evaluate("() => gmLegacyLetter()")                      # saved empty by a slip
    page.fill("#gmLegT", "")
    page.click("#gmLegSave")
    assert reads(page, "gm_private_legacy") is None and "Bring my letter back" in page.evaluate("() => gmLegacyHTML()")
    page.evaluate("() => { const b = JSON.parse(localStorage.getItem('gm_private_legacy_bin')); b.gone -= 31 * 864e5; localStorage.setItem('gm_private_legacy_bin', JSON.stringify(b)); }")
    assert "Bring my letter back" not in page.evaluate("() => gmLegacyHTML()") and reads(page, "gm_private_legacy_bin") is None
    assert not page.errors
