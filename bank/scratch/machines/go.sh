#!/bin/bash
# A list of solves run to its end: every line of water_runs/<list>.list is one command, as many at a time as there are
# processors. Each solve is a line of a .jsonl file the moment it stands, so a list that stopped is started again and
# goes on. What stands is committed and pushed to the branch every ten minutes and at the end.
# usage: bash water_runs/go.sh <list> <branch>        from engine/kernel or from anywhere
cd "$(dirname "$0")/.." || exit 1
list=$1; branch=$2; log=water_runs/log; mkdir -p "$log"
save() {
  for d in water_runs s4d_runs; do [ -d "$d" ] && git add -A "$d"; done
  git diff --cached --quiet || git -c user.name="$(git log -1 --format=%an)" -c user.email="$(git log -1 --format=%ae)" \
    commit -q -m "water runs: what stands of $list" \
    -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1"
  for i in 1 2 3 4; do git push -q origin "HEAD:refs/heads/$branch" && return 0; sleep $((2 ** i)); done
  echo "push failed"; return 1
}
( while sleep 600; do save; done ) & saver=$!
n=0
while IFS= read -r line; do
  [ -z "$line" ] && continue
  n=$((n + 1)); while [ "$(jobs -rp | grep -vc "^$saver$")" -ge "$(nproc)" ]; do sleep 1; done
  ( bash -c "$line" > "$log/$list.$n.txt" 2>&1; echo "exit $?: $line" >> "$log/$list.ended.txt" ) &
done < "water_runs/$list.list"
while [ "$(jobs -rp | grep -vc "^$saver$")" -gt 0 ]; do sleep 2; done
kill "$saver" 2>/dev/null; save; cat "$log/$list.ended.txt"; echo "LIST $list ENDED, $(wc -l < "$log/$list.ended.txt") of $n lines"
