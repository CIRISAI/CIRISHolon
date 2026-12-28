#!/usr/bin/env bash
# Takes the other machines' shares in: fetches each branch by name and takes its share's folder alone
# (shares/README.md). usage: bash take.sh
set -u
root="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
cd "$root" || exit 1
k=1
for b in 22 23 24 25; do
  if git fetch -q origin "claude/water-runs-$b" 2>/dev/null; then
    git checkout -q FETCH_HEAD -- "engine/kernel/water_runs/ice/shares/$k" 2>/dev/null || echo "share $k: no folder on $b"
  else
    echo "share $k: no branch claude/water-runs-$b"
  fi
  k=$((k + 1))
done
node engine/kernel/water_runs/ice/shares.mjs stand
