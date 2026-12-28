#!/bin/bash
# the crowds' solves from the machines that walk them
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; O=$S/tmp/crowd/whole17/got; mkdir -p $O
sp=""; for n in ${@:-47}; do sp="$sp claude/water-runs-$n:refs/remotes/origin/water-runs-$n"; done; $G fetch -q origin $sp 2>/dev/null
for n in ${@:-47}; do for f in $($G ls-tree --name-only origin/water-runs-$n engine/kernel/water_runs/crowd/whole/ 2>/dev/null | grep "whole17.*jsonl"); do $G show origin/water-runs-$n:$f > $O/$(basename $f); done; done
echo "$(date -u +%H:%M) crowds' solves: $(cat $O/*.jsonl 2>/dev/null | wc -l) lines"
