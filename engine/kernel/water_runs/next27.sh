#!/bin/bash
# The list twentyseven on machine N when the three slices of deep pairs of twentysix have ended.
# usage: bash next27.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn27.sh || exit 1
touch "water_runs/log/twentysix$n.ended.txt"; exec bash /tmp/turn27.sh "twentysix$n" "twentyseven$n" "$b" pairs4n 3
