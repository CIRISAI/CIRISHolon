#!/bin/bash
# give12.sh MACHINE LIST MAP-FIRST ARMS-FIRST MESSAGE-FILE : the law's own triples in the wider space (four of twelve slices) by turns with the arms' pairs (four of twelve), laid on a machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad
m=$1; l=$2; d=$3; a=$4; msg=$5
H=$S/tmp/armtwin/host; W3=$S/tmp/third4w; W=engine/kernel/water_runs
cd "$S/wt/tip" || exit 1
git fetch -q origin "claude/water-runs-$m:refs/remotes/origin/water-runs-$m" 2>/dev/null
export GIT_INDEX_FILE=$S/tmp/machines/index$m
git read-tree "origin/water-runs-$m"
put() { b=$(git hash-object -w "$1"); git update-index --add --cacheinfo "100644,$b,$W/$2"; }
D=$S/tmp/machines/lists; mkdir -p "$D"; : > "$D/$l.list"
for k in 0 1 2 3; do
  echo "node water_runs/wide/runw.mjs water_runs/wide/map.json water_runs/wide/map_runs $((d + k))/12" >> "$D/$l.list"
  echo "node water_runs/arms/run4d.mjs pairs $((a + k))/12 --runs water_runs/arms/runs" >> "$D/$l.list"
done
put "$W3/runw.mjs" wide/runw.mjs; put "$W3/kernel_s4w.wasm" wide/kernel_s4w.wasm; put "$S/tmp/law7/map_w.json" wide/map.json
for f in run4d.mjs scripts4d.mjs run4b.mjs kernel_s4d.wasm kernel_s4b.wasm kernel_s4l.wasm s4b_runs/molecule_1of1.jsonl s4d_runs/places4d.json; do put "$H/$f" "arms/$f"; done
put "$H/runs/lone_1of1.jsonl" arms/runs/lone_1of1.jsonl
put "$D/$l.list" "$l.list"
t=$(git write-tree); N=$(git log -1 --format=%an); E=$(git log -1 --format=%ae)
c=$(GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" git commit-tree "$t" -p "origin/water-runs-$m" -F "$msg")
unset GIT_INDEX_FILE
git diff --stat "origin/water-runs-$m" "$c" | tail -n 20
git push -q origin "${c:?no commit, nothing is pushed}:refs/heads/claude/water-runs-$m" 2>&1 | grep -v "moved\|CIRISAI" | head -3
git ls-remote origin "refs/heads/claude/water-runs-$m" | cut -c1-8
cat "$D/$l.list"
