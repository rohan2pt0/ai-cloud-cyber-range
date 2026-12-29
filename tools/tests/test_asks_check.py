"""Nothing a person asked is lost: also what was typed while the machine worked, and never what the machine wrote itself."""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import asks_check  # noqa: E402


def test_every_ask_once_and_only_the_persons():
    rows = [{"type": "user", "timestamp": "2026-01-01T10:00:00Z", "message": {"content": "Add a newsletter"}},
            {"type": "attachment", "timestamp": "2026-01-01T10:05:00Z", "attachment": {"type": "queued_command", "prompt": "And a paid plan"}},
            {"type": "user", "timestamp": "2026-01-01T10:06:00Z", "message": {"content": [{"type": "text", "text": "add a newsletter!"}, {"type": "tool_result", "content": "x"}]}},
            {"type": "user", "timestamp": "2026-01-01T10:07:00Z", "message": {"content": "<task-notification>done</task-notification>"}},
            {"type": "user", "isCompactSummary": True, "message": {"content": "a summary"}}, {"type": "assistant", "message": {"content": "I will"}}]
    lines = [json.dumps(r) for r in rows] + ["not json"]
    assert [t for _, t in asks_check.asks(lines)] == ["Add a newsletter", "And a paid plan"]
    assert [t for _, t in asks_check.asks(lines, "2026-01-01T10:01")] == ["And a paid plan"]
