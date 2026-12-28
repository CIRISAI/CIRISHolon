#!/bin/bash
# the cold liquid's whole crowds (crowds/) and its fresh triples (solves/) from the machines' branches
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; O=$S/tmp/crowd/cold260; mkdir -p $O/crowds $O/solves
M="47 48 52 43 50 49 42 44 32"; T="40 45 39 53"
sp=""; for n in $M $T; do sp="$sp claude/water-runs-$n:refs/remotes/origin/water-runs-$n"; done; $G fetch -q origin $sp 2>/dev/null
for n in $M; do for f in $($G ls-tree --name-only origin/water-runs-$n engine/kernel/water_runs/crowd/whole/ 2>/dev/null | grep "cold17_[0-9]*.jsonl"); do $G show origin/water-runs-$n:$f > $O/crowds/$(basename $f); done; done
for n in $T; do for f in $($G ls-tree --name-only origin/water-runs-$n engine/kernel/water_runs/past/cold/solves/ 2>/dev/null | grep "jsonl$"); do $G show origin/water-runs-$n:$f > $O/solves/$(basename $f); done; done
echo "$(date -u +%H:%M) cold crowds: $(cat $O/crowds/*.jsonl 2>/dev/null | wc -l) lines; cold triples: $(cat $O/solves/*.jsonl 2>/dev/null | wc -l) of 12758"
