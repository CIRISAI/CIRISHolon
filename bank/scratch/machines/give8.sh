#!/bin/bash
# give8.sh MACHINE LIST FIRST-SLICE MESSAGE-FILE : the wider triples and the arms' twins laid on a machine's branch, twelve slices in all, four a machine
S=/tmp/claude-0/s/584917408965/scratchpad
m=$1; l=$2; a=$3; msg=$4
H=$S/tmp/armtwin/host; W3=$S/tmp/third4w; W=engine/kernel/water_runs
cd "$S/wt/tip" || exit 1
git fetch -q origin "claude/water-runs-$m:refs/remotes/origin/water-runs-$m" 2>/dev/null
export GIT_INDEX_FILE=$S/tmp/machines/index$m
git read-tree "origin/water-runs-$m"
put() { b=$(git hash-object -w "$1"); git update-index --add --cacheinfo "100644,$b,$W/$2"; }
D=$S/tmp/machines/lists; mkdir -p "$D"; : > "$D/$l.list"
for k in 0 1 2 3; do echo "node water_runs/wide/runw.mjs water_runs/wide/places.json water_runs/wide/runs $((a + k))/12" >> "$D/$l.list"; done
for v in thirds pairs; do for k in 0 1 2 3; do echo "node water_runs/arms/run4d.mjs $v $((a + k))/12 --runs water_runs/arms/runs" >> "$D/$l.list"; done; done
put "$W3/runw.mjs" wide/runw.mjs; put "$W3/kernel_s4w.wasm" wide/kernel_s4w.wasm; put "$W3/places_w.json" wide/places.json
for f in run4d.mjs scripts4d.mjs run4b.mjs kernel_s4d.wasm kernel_s4b.wasm kernel_s4l.wasm s4b_runs/molecule_1of1.jsonl s4d_runs/places4d.json; do put "$H/$f" "arms/$f"; done
put "$H/runs/lone_1of1.jsonl" arms/runs/lone_1of1.jsonl
put "$D/$l.list" "$l.list"
t=$(git write-tree); N=$(git log -1 --format=%an); E=$(git log -1 --format=%ae)
c=$(GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" git commit-tree "$t" -p "origin/water-runs-$m" -F "$msg")
unset GIT_INDEX_FILE
git diff --stat "origin/water-runs-$m" "$c" | tail -n 16
git push -q origin "${c:?no commit, nothing is pushed}:refs/heads/claude/water-runs-$m" 2>&1 | grep -v "moved\|CIRISAI" | head -3
git ls-remote origin "refs/heads/claude/water-runs-$m" | cut -c1-8
