"""The voice of your own machine (doc 53): the people in Face the room, Your council and the Hard talk speak with it. Nothing said leaves the machine.

  ./securax voice on | off | status | ears     ears: the languages a phone needs to write down speech by itself (governance/hear.py)

It needs about 1.2 GB of memory while it speaks. Behind your own front door it starts by itself on a machine with 6 GB or more; `off` keeps it off.
"""
import os
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from governance import hear, online, see, synclink, translate  # noqa: E402

COMPOSE, ENVF = ROOT / "local" / "compose", ROOT / "local" / "compose" / ".env"
ROOMY_GB = 6


def memory_gb() -> float:
    try:
        return os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") / 1024 ** 3
    except (ValueError, OSError, AttributeError):
        return 0


def wanted(env: dict[str, str], gb: float) -> bool:
    """Said yes, or said nothing on a machine with room to spare."""
    return env.get("VOICE_ON") == "1" or (env.get("VOICE_ON", "") == "" and gb >= ROOMY_GB)


def compose(*args: str, quiet: bool = False) -> int:
    try:
        return subprocess.run(["docker", "compose", "--profile", "voice", *args], cwd=COMPOSE, capture_output=quiet).returncode
    except FileNotFoundError:
        print("Docker is not on this machine, so the voice cannot start here.")
        return 1


def ears() -> int:
    got = hear.fetch()
    print(f"Phones can write down speech by themselves in {len(got)} languages." if got else "The languages could not be fetched. The app listens the way it did before.")
    told = translate.fetch()
    print(f"Phones can translate by themselves between {len(told)} languages." if told else "The languages to translate could not be fetched. The app does not offer it yet.")
    print("Phones can watch a workout by themselves." if see.fetch() else "The trainer's eyes could not be fetched. The trainer works the way it did before.")
    print("The interview can show your own face back to you." if see.face() else "The interview's mirror could not be fetched. The interview works the way it did before.")
    return 0 if got else 1


def start_if_wanted() -> None:
    if not wanted(synclink.read_env(ENVF), memory_gb()):
        return
    ears()
    if compose("up", "-d", "--build", "voice"):
        print("The voice did not start; the people speak with the voice of your phone instead. Try again:  ./securax voice on")


def main(a: list[str]) -> int:
    what = a[0] if a else "status"
    if what == "on":
        online.env_set({"VOICE_ON": "1"}, ENVF)
        print("Fetching the voice, about 700 MB, once.")
        return compose("up", "-d", "--build", "voice")
    if what == "off":
        online.env_set({"VOICE_ON": "0"}, ENVF)
        return compose("rm", "-sf", "voice")
    if what == "ears":
        return ears()
    if what == "status":
        out = subprocess.run(["docker", "compose", "--profile", "voice", "ps", "--status", "running", "--services"], cwd=COMPOSE, capture_output=True, text=True).stdout if _docker() else ""
        print("Your machine's own voice is on." if "voice" in out.split() else "Your machine's own voice is off. Switch it on:  ./securax voice on")
        return 0
    print(__doc__)
    return 0 if what in ("-h", "--help", "help") else 2


def _docker() -> bool:
    return subprocess.run(["sh", "-c", "command -v docker"], capture_output=True).returncode == 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
