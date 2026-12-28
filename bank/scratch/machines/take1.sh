#!/bin/bash
# machine 1's solves of the arms, laid beside this tree's own lines
S=/tmp/claude-0/s/584917408965/scratchpad; T=$S/wt/tip; D=$S/wt/arms/engine/kernel/s4d_runs
git -C $T fetch -q origin claude/water-runs-1:refs/remotes/origin/water-runs-1 2>/dev/null
for f in $(git -C $T ls-tree --name-only origin/water-runs-1 engine/kernel/s4d_runs/ | grep -E "share_[0-9]of4|thirds_[0-9]of8"); do git -C $T show origin/water-runs-1:$f > $D/$(basename $f); done
ls -la $D | awk '{print $5,$9}'
cd $D/..; node run4d.mjs form --short --answers $S/tmp/arms/now/arms4d.json; python3 $S/tmp/arms/now/table.py | tail -n 1
