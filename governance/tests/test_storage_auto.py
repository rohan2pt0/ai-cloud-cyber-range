"""`./securax storage --auto`, the unattended storage policy: it removes only what can be rebuilt, folds old exercise data
into totals, and tells the phone only when the disk is still short afterwards."""
import importlib.util
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
_s = importlib.util.spec_from_file_location("storage", ROOT / "governance" / "storage.py")
st = importlib.util.module_from_spec(_s)
_s.loader.exec_module(st)
sys.path.insert(0, str(ROOT))
from exercise import engine, scenario  # noqa: E402


def test_only_unused_old_versions_of_our_own_images_are_removed():
    imgs = [{"Repository": "securax-exercise-gamebox", "Tag": "aaa", "ID": "1"},            # current
            {"Repository": "securax-exercise-gamebox", "Tag": "bbb", "ID": "2"},            # old, unused: goes
            {"Repository": "securax-exercise-gamebox", "Tag": "ccc", "ID": "3"},            # old, but a stopped range still uses it
            {"Repository": "postgres", "Tag": "16-alpine", "ID": "4"}]                      # third-party: never
    assert st.superseded(imgs, {"securax-exercise-gamebox:ccc"}, {"securax-exercise-gamebox": "aaa"}) == ["securax-exercise-gamebox:bbb"]
    assert st.superseded(imgs, set(), {}) == []                                           # current version unknown: keep everything


OLLAMA = [{"Repository": "ollama/ollama", "Tag": "0.26", "ID": "new"}, {"Repository": "ollama/ollama", "Tag": "0.25", "ID": "old"},
          {"Repository": "open-webui", "Tag": "main", "ID": "rest"}, {"Repository": "ollama/ollama", "Tag": "<none>", "ID": "x"}]


def test_a_replaced_version_goes_after_two_days_and_a_resting_program_stays():
    day = 86400.0
    assert st.replaced(OLLAMA, {"new": "ollama/ollama"}, {"new": 0.5 * day}, 3 * day) == ["ollama/ollama:0.25"]
    assert st.replaced(OLLAMA, {"new": "ollama/ollama"}, {"new": 2 * day}, 3 * day) == [], "the way back stays for two days"
    assert st.replaced(OLLAMA, {"new": "ollama/ollama"}, {"new": None}, 3 * day) == [], "an unknown age keeps everything"
    assert st.replaced(OLLAMA, {"new": "ollama/ollama", "old": "ollama/ollama"}, {"new": 1.0}, 9 * day) == [], "a stopped container still needs it"
    assert st._stamp("2026-12-30 11:23:42.53080843 +0000 UTC") == st._stamp("2026-12-30T16:53:42+05:30") > 1.7e9
    assert st._stamp("0001-01-01 00:00:00 +0000 UTC") is None and st._stamp("") is None


def test_it_reads_docker_as_docker_answers(monkeypatch):
    said = {"ps": "c1\n", "inspect": "sha256:new reg.io:5000/ollama/ollama:0.26@sha256:ff\n", "image inspect": "2026-01-01 00:00:00 +0000 UTC\n",
            "image ls": '{"Repository":"reg.io:5000/ollama/ollama","Tag":"0.25","ID":"sha256:old"}\n{"Repository":"reg.io:5000/ollama/ollama","Tag":"0.26","ID":"sha256:new"}\n'}
    monkeypatch.setattr(st, "docker_json", lambda *a, **k: said[" ".join(a[:2]) if a[0] == "image" else a[0]])
    monkeypatch.setattr(st.time, "time", lambda: 1.8e9)
    assert st._replaced_now() == ["reg.io:5000/ollama/ollama:0.25"]
    monkeypatch.setattr(st, "docker_json", lambda *a, **k: None)
    assert st._replaced_now() == []


def test_build_leftovers_are_held_to_a_size_on_new_and_older_docker(monkeypatch):
    asked = []

    def docker(*a, **k):
        asked.append(a)
        return "Total:\t4.0GB" if a[0] == "image" or "--keep-storage" in a else None
    monkeypatch.setattr(st, "docker_json", docker)
    out = st.tidy(True)
    assert "--max-used-space" in asked[1] and "--keep-storage" in asked[2] and out[1].endswith("reclaimed 4.0GB")
    assert not any("until=168h" in a for a in asked), "a server younger than a week was never cleaned"


def test_auto_folds_exercise_data_and_alerts_only_when_still_short(tmp_path, monkeypatch):
    home = tmp_path / "ex"
    engine.Game.create(home / "EX-1", team=4)
    g = engine.Game(home / "EX-1")
    g.start()
    rows = scenario.checks(g.scenario())
    for _ in range(1445):
        g.db.execute("INSERT INTO checks (round, ts, team, host, zone, service, kind, ok, detail) VALUES (?,?,?,?,?,?,?,?,?)",
                     (_ + 1, 0, 4, rows[0]["host"], rows[0]["zone"], rows[0]["service"], "service", 1, "ok"))
    g.set_meta("round", "1445")
    monkeypatch.setenv("SECURAX_EXERCISE_HOME", str(home))
    sent = []
    healthy = {"docker": False, "disk": {"free_pct": 55.0}}
    monkeypatch.setattr(st, "measure", lambda **k: healthy)
    out = st.auto(healthy, notify=sent.append)
    assert out == ["exercise data: 5 old check results folded into totals"] and sent == []
    short = {"docker": False, "disk": {"free_pct": 4.0}}
    monkeypatch.setattr(st, "measure", lambda **k: short)
    out = st.auto(short, notify=sent.append)
    assert out[-1].startswith("ALERT: Only 4.0%") and len(sent) == 1 and "doc 80" in sent[0]
