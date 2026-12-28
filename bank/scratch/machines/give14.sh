#!/bin/bash
# give14.sh MACHINE LIST MESSAGE-FILE : a list of lists/ on a machine's branch, with the deep solver and its draw g, the
# solver of the arms' way to the limit (arms3), and turn.sh, which starts the list when the one before it has done its part
S=/tmp/claude-0/s/584917408965/scratchpad
m=$1; l=$2; msg=$3
[ -s "$msg" ] && [ -s "$S/tmp/machines/lists/$l.list" ] || { echo "no message or no list"; exit 1; }
W=engine/kernel/water_runs; cd "$S/wt/tip" || exit 1
git fetch -q origin "claude/water-runs-$m:refs/remotes/origin/water-runs-$m" 2>/dev/null
export GIT_INDEX_FILE=$S/tmp/machines/index$m
git read-tree "origin/water-runs-$m"
put() { b=$(git hash-object -w "$1"); git update-index --add --cacheinfo "100644,$b,$W/$2"; }
H=$S/tmp/armtwin/host3
for f in run4d.mjs scripts4d.mjs run4b.mjs kernel_s4d.wasm kernel_s4b.wasm kernel_s4l.wasm s4b_runs/molecule_1of1.jsonl s4d_runs/places4d.json runs/lone_1of1.jsonl; do put "$H/$f" "arms3/$f"; done
put "$S/tmp/deep3/deep.mjs" deep/deep.mjs; put "$S/tmp/deep3/places_g.json" deep/places_g.json
git show origin/water-runs-3:$W/deep/kernel_deep3w.wasm > "$S/tmp/machines/kernel_deep3w.wasm"; put "$S/tmp/machines/kernel_deep3w.wasm" deep/kernel_deep3w.wasm
put "$S/tmp/machines/turn.sh" turn.sh; put "$S/tmp/machines/lists/$l.list" "$l.list"
t=$(git write-tree); N=$(git log -1 --format=%an); E=$(git log -1 --format=%ae)
c=$(GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" git commit-tree "$t" -p "origin/water-runs-$m" -F "$msg")
unset GIT_INDEX_FILE
git diff --stat "origin/water-runs-$m" "$c" | tail -n 16
git push -q origin "${c:?no commit, nothing is pushed}:refs/heads/claude/water-runs-$m" 2>&1 | grep -v "moved\|CIRISAI" | head -3
git ls-remote origin "refs/heads/claude/water-runs-$m" | cut -c1-8
