#!/bin/bash
# The list thirtyone on machine N at once: 600 pairs of the liquid in the next space, 48 pairs with their arms moved and
# the pairs at 18 bohr, then thirty's own lines but its walks, whose solved places are passed over.
# usage: bash next31.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
until pgrep -f "water_runs/go.sh thirty$n $b" > /dev/null; do sleep 10; done
sleep 15; git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn31.sh || exit 1
touch "water_runs/log/thirty$n.ended.txt"; exec bash /tmp/turn31.sh "thirty$n" "thirtyone$n" "$b" walk 0
