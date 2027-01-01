#!/usr/bin/env bash
# The open models build a task inside THIS machine (a Claude cloud session or a laptop), the same loop as autobuild.yml:
# OpenCode Go models -> the estate's gates -> retry -> a commit only when green. It is the second path, so a missing GitHub
# secret or a busy Actions queue never stops the work (the third is Claude itself, the fourth ./securax autobuild on local models).
# Exit 3 (ALL-OUT): no open-model provider can pay right now; the caller sends the brief to path C at once.
# Exit 4 (NO-MODEL): every model that can pay failed its probe (refused, no answer); one line says why; path C too.
#   bash lifecycle/delegate_here.sh "task in plain words" [tries]
# The key: OPENCODE_GO_API_KEY from the environment, or, in a Claude cloud session, a network secret saved once for
# opencode.ai (the proxy puts it on each request, so a placeholder is enough here and the key never touches the disk).
# It builds in a throwaway worktree of origin/main, so your branch is never touched. When green it pushes the branch
# autobuild/<slug>-here-<time> and prints PUSHED <branch>; the caller opens the PR. Exit 0 green, 1 red, 2 cannot start.
set -euo pipefail
TASK="${1:?usage: bash lifecycle/delegate_here.sh \"task\" [tries]}"
TRIES="${2:-3}"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"
# Everything this run writes (the worktree, temp files, logs) stays inside the repository: a sandbox refuses paths outside the
# project, and the build stalls there. The folder ignores itself, so a base without the .gitignore line never commits it.
scratch() { mkdir -p "$1/.claude/scratch" && printf '*\n' > "$1/.claude/scratch/.gitignore" && printf '%s' "$1/.claude/scratch"; }
# the main checkout's folder, even when run from a worktree: a browser's socket under TMPDIR fails past about 100 characters
SCRATCH="$(scratch "$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")")"

# A brief one model can finish alone is one step: short, its test named, no slow audit (.claude/skills/delegate/GOLDEN-BRIEF.md).
# Stop here, in a second, rather than after an hour of a model reading and planning. DELEGATE_FORCE=1 sends it anyway.
if [ "${DELEGATE_FORCE:-0}" != 1 ] && ! why="$(TASK="$TASK" python3 lifecycle/autobuild_ci.py check)"; then
  echo "CANNOT-START the brief is not one a model can finish alone:"; echo "$why"
  echo "Rewrite it from .claude/skills/delegate/GOLDEN-BRIEF.md (or send it as it is with DELEGATE_FORCE=1)."; exit 2
fi

command -v opencode >/dev/null 2>&1 || npm install -g -s opencode-ai@1.19.0 >/dev/null 2>&1 || {
  echo "CANNOT-START opencode could not be installed (npm blocked?)"; exit 2; }
export OPENCODE_GO_API_KEY="${OPENCODE_GO_API_KEY:-placeholder-the-proxy-adds-the-real-key}"
# AUTOBUILD_PROVIDER=openrouter sends the build to OpenRouter instead (its key: OPENROUTER_API_KEY, or the proxy adds it)
export OPENROUTER_API_KEY="${OPENROUTER_API_KEY:-placeholder-the-proxy-adds-the-real-key}"
# the third provider, Google AI Studio (Gemini, free, its own account): GEMINI_API_KEY, or the proxy adds it
export GEMINI_API_KEY="${GEMINI_API_KEY:-placeholder-the-proxy-adds-the-real-key}"
# the fourth provider, DeepSeek (its own account, pay as you go): DEEPSEEK_API_KEY, or the proxy adds it
export DEEPSEEK_API_KEY="${DEEPSEEK_API_KEY:-placeholder-the-proxy-adds-the-real-key}"
# No single point of failure, for money too (owner 2026-11-23): ask each provider once whether it can pay for a real build. When
# none can, stop in seconds with exit 3 (ALL-OUT) so the caller hands the same brief to path C (a cheaper Claude model), instead
# of four builds retrying a capped plan for 20 minutes each.
if ! paid="$(python3 lifecycle/autobuild_ci.py allowance 2>&1)"; then
  echo "ALL-OUT $(printf '%s\n' "$paid" | tail -n1)"; echo "$paid" | sed '$d'
  echo "Hand this same brief to path C (a Sonnet subagent), as .claude/skills/delegate/SKILL.md says."; exit 3
fi
# the gates need what CI installs first (the gateway's packages, ruff); without them a correct change fails on an import
python3 -c "import fastapi, httpx, ruff" >/dev/null 2>&1 || python3 -m pip install -q -r "$ROOT/apps/llm-gateway/requirements-dev.txt" pyyaml ruff >/dev/null 2>&1 || {
  echo "CANNOT-START the gate's Python packages could not be installed"; exit 2; }

BASE="${DELEGATE_BASE:-origin/main}"   # a branch whose fixes are not merged yet can be the base
# two runs started together race for the same ref lock: retry the fetch a few times before giving up
for _try in 1 2 3 4; do git fetch -q origin "${BASE#origin/}" && break; sleep $((_try * 3)); done
HOLD="$(mktemp -d "$SCRATCH/XXXXXX")"    # short, for the same reason
WT="$HOLD/build"
git worktree add -q --detach "$WT" "$BASE"
trap 'git -C "$ROOT" worktree remove --force "$WT" >/dev/null 2>&1 || true; rm -rf "$HOLD"' EXIT
cd "$WT"
RUNG_FILE="$HOLD/.autobuild-rung"    # written by agent() beside the checkout, so no test the gates run can overwrite it; the commit below names it
scratch "$WT" >/dev/null    # where the model keeps its own notes, logs and screenshots
# Tool temp files go beside the checkout, not in it (the gates scan the tree); git must not take them for part of this repo.
mkdir -p "$HOLD/t"
export TMPDIR="$HOLD/t" GIT_CEILING_DIRECTORIES="$HOLD/t"
# the Life OS tests need jsdom: a fresh worktree has none, and the model lost minutes finding that out and installing it
if [ -f guiding-map/package-lock.json ] && command -v npm >/dev/null 2>&1; then
  ( cd guiding-map && { npm ci --silent >/dev/null 2>&1 || npm install --silent >/dev/null 2>&1; } ) || echo "note: guiding-map packages not installed; the model will have to"
fi

cfg="$(mktemp)"
python3 lifecycle/autobuild_ci.py config > "$cfg"
export OPENCODE_CONFIG="$cfg" BUILD_MODEL=ci AUTOBUILD_AGENT="AUTOBUILD_RUNG_PATH='$RUNG_FILE' python3 lifecycle/autobuild_ci.py agent" TASK
export GIT_AUTHOR_NAME="SecuRAX autobuild" GIT_AUTHOR_EMAIL="autobuild@securax.local" GIT_COMMITTER_NAME="SecuRAX autobuild" GIT_COMMITTER_EMAIL="autobuild@securax.local"
# Every model that can pay must also answer: when none does (refused tool calls, no answer), say why in one line and run no
# attempt (2026-12-15: every build fell to a model whose tool calls were refused and burned three attempts silently). Exit 4.
set +e; probed="$(python3 lifecycle/autobuild_ci.py probe 2>/dev/null)"; prc=$?; set -e
if [ "$prc" = 4 ]; then
  echo "NO-MODEL $(printf '%s\n' "$probed" | tail -n1)"
  echo "Hand this same brief to path C (a Sonnet subagent), as .claude/skills/delegate/SKILL.md says."; exit 4
fi
start="$(git rev-parse HEAD)"
echo "delegate_here: started $(date -u +%H:%M) UTC on $BASE; a model silent for 6 min while it runs nothing is stopped, one running a command is not"
set +e; bash ./securax autobuild "$TASK" --tries "$TRIES" --force; rc=$?; set -e
if [ "$rc" != 0 ] || [ "$(git rev-parse HEAD)" = "$start" ]; then
  echo "RED after $TRIES tries (rc=$rc). The brief for a stronger model follows, if one was written."
  [ -f escalation-brief.md ] && tail -n 40 escalation-brief.md || true
  exit 1
fi
# Name which builder rung wrote this commit, from the file agent() left, so ./securax ai share counts it (owner 2026-11-23)
if [ -f "$RUNG_FILE" ]; then
  built="$(python3 lifecycle/autobuild_ci.py manifest "$RUNG_FILE" "$(opencode --version 2>/dev/null | head -n1 || true)")"    # Built-by, the brief's fingerprint, the tool and the attempt
  if [ -n "$built" ]; then
    { git log -1 --format=%B; printf '\n%s\n' "$built"; } | git commit -q --amend -F -
  fi
fi
rm -f "$RUNG_FILE"    # one run's rung never names the next run's commit
br="autobuild/$(python3 lifecycle/autobuild_ci.py slug)-here-$(date -u +%Y%m%d%H%M)"
git push -q origin "HEAD:refs/heads/$br"
echo "PUSHED $br"
