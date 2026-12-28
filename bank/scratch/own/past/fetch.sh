#!/bin/bash
# the fresh solves past second order from the eight machines, and the basic thirds from two, into own/past/got
S=/tmp/claude-0/s/584917408965/scratchpad; cd /home/user/cirisai/cirisholon || exit 1; G="git -c gc.auto=0 -c maintenance.auto=false"; O=$S/tmp/own/past/got
for n in 23 24 32 34 35 36 37 39 41 42 44 45 48 49 50 51 52 33 38 46 47; do timeout 60 $G fetch -q origin claude/water-runs-$n:refs/remotes/origin/water-runs-$n >/dev/null 2>&1; for d in runs seconds; do for f in $($G ls-tree --name-only origin/water-runs-$n engine/kernel/water_runs/past/$d/ 2>/dev/null | grep jsonl$); do $G show origin/water-runs-$n:$f > $O/$(basename $f).new 2>/dev/null && mv $O/$(basename $f).new $O/$(basename $f); done; done; done
echo "$(date -u +%H:%M) past $(cat $O/past_*.jsonl 2>/dev/null | grep -o '"id":"[^"]*"' | sort -u | wc -l) of 956; basic thirds $(cat $O/second_*.jsonl 2>/dev/null | wc -l) of 9586"
