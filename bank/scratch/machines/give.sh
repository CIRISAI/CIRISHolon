#!/bin/bash
# give.sh MACHINE LIST FIRST-SLICE : the twins' next list laid on a machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad; m=$1; l=$2; a=$3; cd $S/wt/tip; git fetch -q origin claude/water-runs-$m:refs/remotes/origin/water-runs-$m 2>/dev/null; export GIT_INDEX_FILE=$S/tmp/machines/index$m; W=engine/kernel/water_runs
git read-tree origin/water-runs-$m
put() { b=$(git hash-object -w "$1"); git update-index --add --cacheinfo ${3:-100644},$b,$W/$2; }
D=$S/tmp/machines/next5; : > $D/$l.list; for k in 0 1 2 3; do echo "node run4l.mjs thirds $((a + k))/12 --places water_runs/triples_e.json --runs water_runs/triples_e" >> $D/$l.list; done; for k in a b c d; do echo "node water_runs/past/lanes.mjs $k" >> $D/$l.list; done
put $S/tmp/twins/e_order.json triples_e.json; put $D/$l.list $l.list; put $S/tmp/twins/f_part$m.json past/places.json; put $S/tmp/solve6/lanes.mjs past/lanes.mjs; put $S/tmp/solve6/run4b.mjs past/run4b.mjs; put $S/tmp/solve6/kernel_s4b.wasm past/kernel_s4b.wasm; put $S/tmp/solve6/runs/molecule_1of1.jsonl past/runs/molecule_1of1.jsonl; printf 'claims/\n' > $D/ignore; put $D/ignore past/.gitignore
t=$(git write-tree); N=$(git log -1 --format=%an); E=$(git log -1 --format=%ae); c=$(GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" git commit-tree $t -p origin/water-runs-$m -F $D/msg); unset GIT_INDEX_FILE
git diff --stat origin/water-runs-$m $c | tail -n 9; git push -q origin $c:refs/heads/claude/water-runs-$m 2>&1 | grep -v "moved\|CIRISAI" | head -3; git ls-remote origin refs/heads/claude/water-runs-$m | cut -c1-8
