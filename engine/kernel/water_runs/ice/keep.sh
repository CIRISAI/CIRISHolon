#!/usr/bin/env bash
# Commits and pushes what stands of this line every ten minutes while a list of solves runs (notes/ICE.md).
# usage: bash keep.sh [seconds between looks, 600]
set -u
here="$(cd "$(dirname "$0")" && pwd)"
root="$(git -C "$here" rev-parse --show-toplevel)"
branch="claude/water-runs-9"
every="${1:-600}"
while true; do
  sleep "$every"
  cd "$root" || exit 1
  [ "$(git rev-parse --abbrev-ref HEAD)" = "$branch" ] || { echo "not on $branch"; exit 1; }
  git add engine/kernel/water_runs/ice engine/kernel/briefs/ICE.md >/dev/null 2>&1
  if ! git diff --cached --quiet; then
    stand="$(wc -l < "$here/runs/solves.jsonl" 2>/dev/null || echo 0)"
    git commit -q -m "ice: what stands of the list, ${stand} solves

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01QhnFA9pMvzps1fsBQVBZAt" || continue
  fi
  for wait in 2 4 8 16; do
    git push -q -u origin "$branch" && break
    sleep "$wait"
  done
done
