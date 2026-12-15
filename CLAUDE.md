# Claude here is the NAVIGATOR, not the builder (owner, 2026-11-10)

Build, fix, add or change work goes to the open models through the `delegate` skill (path B: `lifecycle/delegate_here.sh`).
Claude routes, writes the brief, reviews the diff and merges. It writes code by hand only for strong-tier work, review fixes,
merge conflicts and paperwork, and says why in one line. `.claude/settings.json` reminds every session of this on every message.

Lessons are not loaded on every turn (owner 2026-12-02: about 8,700 tokens re-sent each message). Before a task run
`./securax brief "the task"`: it prints the lessons that apply, the likely files and the checks. Read LESSONS.md itself only
when a check fails for a reason you do not recognise.

@AGENTS.md
