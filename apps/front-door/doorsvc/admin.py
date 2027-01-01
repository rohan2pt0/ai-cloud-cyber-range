"""The owner's way in from the machine itself, for the first device or when every device is lost. Reached over the private network or SSH only.

    python -m doorsvc.admin code         a link for one new device: ten minutes, works once
    python -m doorsvc.admin devices      the devices that may open the door, and what happened lately
    python -m doorsvc.admin remove ID    take a device off; it is signed out at once
    python -m doorsvc.admin signout      sign every device out
    python -m doorsvc.admin tongues      the languages the news was asked for lately (the news job reads this)
    python -m doorsvc.admin looks        what a signed-in phone said looks wrong: a day, a tab, a screen and names of parts, never a word from the page
    python -m doorsvc.admin taste        which kinds of news the owner wants less or more of (the news job reads this)
"""
from __future__ import annotations

import json
import sys
import time


def main(argv: list[str]) -> int:
    from . import main as door
    day = lambda t: time.strftime("%Y-%m-%d %H:%M", time.gmtime(t)) + " UTC"      # noqa: E731
    what = argv[0] if argv else "devices"
    if what == "code":
        if not door.host():
            print("The door has no address yet, so it stays closed.")
            return 1
        print(f"{door.origin()}/door/#enrol={door.store.new_code()}")
        return 0
    if what == "devices":
        for d in door.store.devices():
            print(f"{d['id']}  {d['name']}  added {day(d['added'])}  last used {day(d['used'])}")
        for e in door.store.events():
            print(f"  {day(e['at'])}  {e['what']}")
        return 0
    if what == "remove" and len(argv) == 2:
        done = door.store.remove_device(argv[1])
        print("Removed and signed out." if done else "No device has that id.")
        return 0 if done else 1
    if what == "signout":
        print(f"Signed out: {door.store.sign_out_all()}")
        return 0
    if what == "taste":
        print(json.dumps(door.store.taste()))
        return 0
    if what == "looks":
        rows = door.store.looks()
        print("\n".join(rows) if rows else "Nothing was reported as looking wrong.")
        return 0
    if what == "tongues":
        print(" ".join(door.store.news_tongues()))
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
