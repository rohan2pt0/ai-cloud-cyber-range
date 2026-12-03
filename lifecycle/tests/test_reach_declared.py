"""reach_declared_problems: every web-facing part is declared in governance/reach.json."""
from lifecycle.fitness import reach_declared_problems

PARTS = [
    {"id": "a", "state": "done", "where": "app/index.html", "covers": ["page:app", "hub:Life OS"]},
    {"id": "b", "state": "queued", "where": "queue x", "covers": ["compose:gateway"]},
]
COMPS = {"page:app", "hub:Life OS", "compose:gateway"}


def yes(_p):
    return True


def test_passing_fixture():
    assert reach_declared_problems(PARTS, COMPS, yes, 1) == []


def test_uncovered_component_named():
    p = reach_declared_problems(PARTS, COMPS | {"compose:n8n"}, yes, 1)
    assert len(p) == 1 and "compose:n8n" in p[0]


def test_done_with_missing_path():
    p = reach_declared_problems(PARTS, COMPS, lambda path: "index.html" not in path, 1)
    assert len(p) == 1 and "guiding-map/index.html" in p[0]


def test_queued_above_baseline():
    p = reach_declared_problems(PARTS, COMPS, yes, 0)
    assert len(p) == 1 and "queued" in p[0]
