#!/bin/bash
# the fresh triples' solves from the machines' branches: more/got/third_K_s.jsonl
S=/tmp/claude-0/s/584917408965/scratchpad; P=$S/tmp/own/past/more; mkdir -p $P/got; G="git -c gc.auto=0 -c maintenance.auto=false -C /home/user/cirisai/cirisholon"
for n in "$@"; do $G fetch -q origin claude/water-runs-$n:refs/remotes/origin/water-runs-$n 2>/dev/null; for f in $($G ls-tree --name-only origin/water-runs-$n engine/kernel/water_runs/past/more/solves/ 2>/dev/null | grep 'jsonl$'); do $G show origin/water-runs-$n:$f > $P/got/$(basename $f); done; done
echo "$(date -u +%H:%M) fresh triples: $(cat $P/got/*.jsonl 2>/dev/null | wc -l) of 25470"
