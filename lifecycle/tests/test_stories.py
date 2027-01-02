"""One feature at a time: no new story starts while another is built, used or not yet understood."""
import datetime

from lifecycle import stories as st

DAY = datetime.date(2027, 1, 10)


def put(root, *states, prd=True):
    d = root / "stories" / "demo"
    d.mkdir(parents=True, exist_ok=True)
    if prd:
        (d / "PRD.md").write_text("# Demo\n")
    for i, (state, since, words) in enumerate(states, 1):
        (d / f"0{i}-thing.md").write_text(f"# Thing {i}\n\nStatus: {state}\nUsing since: {since}\n\n## In my words\n{words}\n")


def may(root):
    return st.main(["--may-start"], root, DAY) == 0


def test_the_next_story_waits_for_use_and_understanding(tmp_path, capsys):
    assert not may(tmp_path)
    put(tmp_path, ("written", "", ""), ("written", "", ""))
    assert may(tmp_path)
    put(tmp_path, ("building", "", ""), ("written", "", ""))
    assert not may(tmp_path)
    put(tmp_path, ("using", "2027-01-10", ""), ("written", "", ""))
    assert not may(tmp_path) and "a day or two" in capsys.readouterr().out
    put(tmp_path, ("using", "2027-01-08", ""), ("written", "", ""))
    assert not may(tmp_path) and "/grill-me check me" in capsys.readouterr().out
    put(tmp_path, ("understood", "2027-01-08", "It does one thing."), ("written", "", ""))
    assert may(tmp_path) and "Thing 2" in capsys.readouterr().out


def test_a_broken_rule_is_named(tmp_path, capsys):
    put(tmp_path, ("understood", "2027-01-08", ""), ("using", "", ""), ("building", "", ""), ("nearly", "", ""), prd=False)
    assert st.main(["--check"], tmp_path, DAY) == 1
    out = capsys.readouterr().out
    for word in ("In my words", "no 'Using since:'", "more than one story at once", "Status must be", "no PRD.md"):
        assert word in out


def test_the_real_stories_and_the_command_keep_the_rule():
    assert st.main(["--check"]) == 0
    skill = (st.ROOT / ".claude/skills/grill-me/SKILL.md").read_text("utf-8")
    assert "disable-model-invocation: true" in skill and "--may-start" in skill and (st.ROOT / "stories/TEMPLATE.md").is_file()
