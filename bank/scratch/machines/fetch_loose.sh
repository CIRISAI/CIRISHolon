#!/bin/bash
# the counted and the clean walks, the clean rings, and the second-order small crowds, laid beside the older ones
S=/tmp/claude-0/s/584917408965/scratchpad; G="git -c gc.auto=0 -c maintenance.auto=false -C /home/user/cirisai/cirisholon"; O=$S/tmp/ringcheck/loose/got; D=$S/tmp/crowd/small/got; mkdir -p $O $D
r=""; for b in 33 35 36 37 24 55 42 43 44 49 50 32 23 47 48 52; do r="$r claude/water-runs-$b:refs/remotes/origin/water-runs-$b"; done; $G fetch -q origin $r 2>/dev/null
$G ls-remote --exit-code origin refs/heads/claude/water-runs-55w >/dev/null 2>&1 && $G fetch -q origin claude/water-runs-55w:refs/remotes/origin/water-runs-55w 2>/dev/null
mkdir -p $O/../inner; for f in $($G ls-tree --name-only origin/water-runs-33 engine/kernel/water_runs/crowd/loose/inner/ 2>/dev/null | grep "txt$"); do $G show origin/water-runs-33:$f > $O/../inner/$(basename $f); done
for b in 33 35 36 37 24 55; do for f in $($G ls-tree --name-only origin/water-runs-$b engine/kernel/water_runs/crowd/loose/out/ engine/kernel/water_runs/crowd/loose/out_thick/ 2>/dev/null | grep "txt$"); do $G show origin/water-runs-$b:$f > $O/$(basename $f); done; done
for b in 44 32 42 43 49 50 23 47 48 52; do for f in $($G ls-tree --name-only origin/water-runs-$b engine/kernel/water_runs/crowd/whole/small/ 2>/dev/null | grep "jsonl$"); do t=$(basename $f); case $t in small9*) t=${b}_$t;; esac; $G show origin/water-runs-$b:$f > $D/$t; done; done
s=""; for f in $O/*.txt; do s="$s $(basename $f .txt):$(awk '/ ps /{l=$1; k=$NF} END{print l+0 "/" k}' $f)"; done
echo "$(date -u +%H:%M) ps/loose:$s; crowds of five $(cat $D/small5_*.jsonl | wc -l), second order $(cat $D/second5_*.jsonl 2>/dev/null | wc -l) of 720; of nine second order $(cat $D/second9_*.jsonl 2>/dev/null | wc -l) of 720; of seventeen second order $(cat $D/second17_*.jsonl 2>/dev/null | wc -l) of 414"
