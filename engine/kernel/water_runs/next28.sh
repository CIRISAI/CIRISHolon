#!/bin/bash
# The list twentyeight on machine N as soon as twentyseven has begun: four walks of the trial law first, then
# twentyseven's own lines, whose solved places are passed over.
# usage: bash next28.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
until pgrep -f "water_runs/go.sh twentyseven$n $b" > /dev/null; do sleep 10; done
sleep 15; git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn28.sh || exit 1
touch "water_runs/log/twentyseven$n.ended.txt"; exec bash /tmp/turn28.sh "twentyseven$n" "twentyeight$n" "$b" walk 0
