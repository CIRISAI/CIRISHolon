#!/usr/bin/env bash
# One machine's part of the page's long runs, from the root of a checkout of the run branch:
#   nohup bash engine/kernel/water_runs/page_cloud/machine.sh N first 0 4 [plants_rest 0 4 ...] > ../page.log 2>&1 &
# N is the machine's number: the logs and pictures go to its own branch, claude/water-runs-N, every four minutes and at
# the end. After N come three words a part: first, page, plants_rest (the faults that read no molecules' states) or
# after (the smoke test and the other faults, once the states are joined), and which share of how many. The parts run
# one after another. HOME_TREE names the machine's own checkout where it is not ../CIRISHolon's first worktree.
set -uo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; root="$PWD"; N="${1:?the number of the machine}"; shift
export GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=gc.auto GIT_CONFIG_VALUE_0=0 GIT_CONFIG_KEY_1=maintenance.auto GIT_CONFIG_VALUE_1=false
own="${HOME_TREE:-$(git worktree list --porcelain | sed -n '1s/^worktree //p')}"; to="engine/kernel/water_runs/page_out"; mkdir -p cloud_out
[ -d "$own" ] && [ "$own" != "$root" ] || { echo "call it from a second worktree"; exit 2; }
bank() {
  mkdir -p "$own/$to"; tar -C cloud_out --exclude='*.part' --exclude='./shots/file' --exclude='./shots/water-cube.html' -cf - . | tar -C "$own/$to" -xf - || return 1
  ( cd "$own" && git add -f "$to" && { git diff --cached --quiet -- "$to" || git commit -q -m "Page runs of machine $N: $(wc -l < "$to/times.txt" 2>/dev/null || echo 0) ended" -- "$to"; }
    for t in 1 2 3 4; do git push -q origin "HEAD:refs/heads/claude/water-runs-$N" && break; sleep $((t * 5)); done; echo "$(date -u +%H:%M:%S) pushed $(git rev-parse HEAD)" )
}
( while [ $# -ge 3 ]; do
    case "$1" in plants_rest) ONLY=plants_rest bash "$here/cloud.sh" then "$2" "$3";; after) ONLY='^(smoke|plants_w7)' bash "$here/cloud.sh" then "$2" "$3";; *) bash "$here/cloud.sh" "$1" "$2" "$3";; esac
    echo "part $1 $2 of $3 ended with $?"; shift 3
  done; : > cloud_out/.all_ended ) &
work=$!
while kill -0 "$work" 2>/dev/null; do for _ in $(seq 48); do kill -0 "$work" 2>/dev/null || break; sleep 5; done; bank; done
bank; echo "all parts ended"; cat cloud_out/times.txt
