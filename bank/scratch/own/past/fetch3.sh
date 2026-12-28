#!/bin/bash
# the wider check's lines from the eight machines, set beside the kernel's own solves
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; D=$S/tmp/own/past/got3; mkdir -p $D
sp=""; for n in 23 24 37 39 42 44 45 49; do sp="$sp claude/water-runs-$n:refs/remotes/origin/water-runs-$n"; done; $G fetch -q origin $sp 2>/dev/null
for n in 23 24 37 39 42 44 45 49; do for f in $($G ls-tree --name-only origin/water-runs-$n engine/kernel/water_runs/past/runs/ | grep wide3_); do $G show origin/water-runs-$n:$f > $D/$(basename $f); done; done
wc -l $D/*.jsonl 2>/dev/null | tail -1
