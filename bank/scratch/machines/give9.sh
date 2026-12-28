#!/bin/bash
# give9.sh MACHINE LIST FIRST-SLICE MESSAGE-FILE WALKS-HOT... : law 6's sensitivity walks (none with no hot named), then the wider triples and the arms' twins, laid on a machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad
m=$1; l=$2; a=$3; msg=$4; shift 4
H=$S/tmp/armtwin/host; W3=$S/tmp/third4w; L6=$S/tmp/machines/law6; KW=$S/wt/whole/engine/kernel
cd "$S/wt/tip" || exit 1
git fetch -q origin "claude/water-runs-$m:refs/remotes/origin/water-runs-$m" 2>/dev/null
export GIT_INDEX_FILE=$S/tmp/machines/index$m
git read-tree "origin/water-runs-$m"
put() { b=$(git hash-object -w "$1"); git update-index --add --cacheinfo "100644,$b,engine/kernel/$2"; }
D=$S/tmp/machines/lists; mkdir -p "$D"; : > "$D/$l.list"
for h in "$@"; do for x in base rigid armst15 armsp15 arms15 bend105 far05 bond2; do echo "bash water_runs/law6/walk.sh $x $h" >> "$D/$l.list"; done; done
for k in 0 1 2 3; do echo "node water_runs/wide/runw.mjs water_runs/wide/places.json water_runs/wide/runs $((a + k))/12" >> "$D/$l.list"; done
for v in thirds pairs; do for k in 0 1 2 3; do echo "node water_runs/arms/run4d.mjs $v $((a + k))/12 --runs water_runs/arms/runs" >> "$D/$l.list"; done; done
for f in grow5u.mjs scripts5u.mjs kernel_s5u.wasm; do put "$KW/$f" "$f"; done
for f in run6.mjs vary.mjs walk.sh .gitignore; do put "$L6/$f" "water_runs/law6/$f"; done
put "$S/tmp/solve6/q6.json" water_runs/law6/q6.json; put "$S/tmp/solve6/q6n.json" water_runs/law6/q6n.json
put "$W3/runw.mjs" water_runs/wide/runw.mjs; put "$W3/kernel_s4w.wasm" water_runs/wide/kernel_s4w.wasm; put "$W3/places_w.json" water_runs/wide/places.json
for f in run4d.mjs scripts4d.mjs run4b.mjs kernel_s4d.wasm kernel_s4b.wasm kernel_s4l.wasm s4b_runs/molecule_1of1.jsonl s4d_runs/places4d.json; do put "$H/$f" "water_runs/arms/$f"; done
put "$H/runs/lone_1of1.jsonl" water_runs/arms/runs/lone_1of1.jsonl
put "$D/$l.list" "water_runs/$l.list"
t=$(git write-tree); N=$(git log -1 --format=%an); E=$(git log -1 --format=%ae)
c=$(GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" git commit-tree "$t" -p "origin/water-runs-$m" -F "$msg")
unset GIT_INDEX_FILE
git diff --stat "origin/water-runs-$m" "$c" | tail -n 24
git push -q origin "${c:?no commit, nothing is pushed}:refs/heads/claude/water-runs-$m" 2>&1 | grep -v "moved\|CIRISAI" | head -3
git ls-remote origin "refs/heads/claude/water-runs-$m" | cut -c1-8
wc -l "$D/$l.list"
