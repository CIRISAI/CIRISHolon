#!/bin/bash
# The next list after the first part of this one: when COUNT lines of the list OLD that hold WORD have ended, stop OLD,
# commit what stands, take the branch's own new files and run NEW.
# usage: bash turn.sh OLD NEW BRANCH WORD COUNT        from engine/kernel, by a copy outside the tree
old=$1; new=$2; branch=$3; word=$4; count=$5; log=water_runs/log
[ -d water_runs ] || { echo "not in engine/kernel"; exit 1; }
until [ "$(grep -c "$word" "$log/$old.ended.txt" 2>/dev/null)" -ge "$count" ] 2>/dev/null; do sleep 10; done
# a list's own program is stopped before its solves, or it starts the next ones while they are being stopped
stop() { local c k; k=$(pgrep -P "$1"); kill "$1" 2>/dev/null; for c in $k; do stop "$c"; done; }
for p in $(pgrep -f "water_runs/go.sh $old $branch"); do stop "$p"; done
sleep 3; git add -A water_runs
git diff --cached --quiet || git -c user.name="$(git log -1 --format=%an)" -c user.email="$(git log -1 --format=%ae)" \
  commit -q -m "water runs: what stands of $old" \
  -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1"
git -c user.name="$(git log -1 --format=%an)" -c user.email="$(git log -1 --format=%ae)" pull -q --rebase origin "$branch" || exit 1
git push -q origin "HEAD:refs/heads/$branch"; [ -s "water_runs/$new.list" ] || { echo "no list $new"; exit 1; }
echo "$old stopped, $new runs"; exec bash water_runs/go.sh "$new" "$branch"
