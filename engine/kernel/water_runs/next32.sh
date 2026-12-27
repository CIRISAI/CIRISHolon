#!/bin/bash
# The list thirtytwo on machine N once its 200 pairs of the liquid in the next space have ended: four walks of the law
# with every look whole at 5 fs, then the rest of thirtyone.
# usage: bash next32.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn32.sh || exit 1
touch "water_runs/log/thirtyone$n.ended.txt"; exec bash /tmp/turn32.sh "thirtyone$n" "thirtytwo$n" "$b" pairs_h.json 4
