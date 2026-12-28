#!/bin/bash
# give13.sh MACHINE LIST FIRST MESSAGE-FILE LINES-FILE : the arms' answers of the chosen pairs (four of twelve slices from
# FIRST), then the lines of LINES-FILE, laid on a machine's branch in a folder of their own, water_runs/arms2
S=/tmp/claude-0/s/584917408965/scratchpad
m=$1; l=$2; a=$3; msg=$4; more=$5
[ -s "$msg" ] && [ -s "$more" ] || { echo "no message or no lines"; exit 1; }
H=$S/tmp/armtwin/host; W=engine/kernel/water_runs
cd "$S/wt/tip" || exit 1
git fetch -q origin "claude/water-runs-$m:refs/remotes/origin/water-runs-$m" 2>/dev/null
export GIT_INDEX_FILE=$S/tmp/machines/index$m
git read-tree "origin/water-runs-$m"
put() { b=$(git hash-object -w "$1"); git update-index --add --cacheinfo "100644,$b,$W/$2"; }
D=$S/tmp/machines/lists; mkdir -p "$D"; : > "$D/$l.list"
for k in 0 1 2 3; do echo "node water_runs/arms2/run4d.mjs pairs $((a + k))/12 --runs water_runs/arms2/runs" >> "$D/$l.list"; done
cat "$more" >> "$D/$l.list"
for f in run4d.mjs scripts4d.mjs run4b.mjs kernel_s4d.wasm kernel_s4b.wasm kernel_s4l.wasm s4b_runs/molecule_1of1.jsonl; do put "$H/$f" "arms2/$f"; done
put "$S/tmp/armtwin/host2/s4d_runs/places4d.json" arms2/s4d_runs/places4d.json
put "$H/runs/lone_1of1.jsonl" arms2/runs/lone_1of1.jsonl
put "$D/$l.list" "$l.list"
t=$(git write-tree); N=$(git log -1 --format=%an); E=$(git log -1 --format=%ae)
c=$(GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" git commit-tree "$t" -p "origin/water-runs-$m" -F "$msg")
unset GIT_INDEX_FILE
git diff --stat "origin/water-runs-$m" "$c" | tail -n 14
git push -q origin "${c:?no commit, nothing is pushed}:refs/heads/claude/water-runs-$m" 2>&1 | grep -v "moved\|CIRISAI" | head -3
git ls-remote origin "refs/heads/claude/water-runs-$m" | cut -c1-8
cat "$D/$l.list"
