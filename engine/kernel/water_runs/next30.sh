#!/bin/bash
# The list thirty on machine N as soon as twentynine has begun: four walks of the law with every trial correction
# first, then twentynine's own lines, whose solved places are passed over.
# usage: bash next30.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
until pgrep -f "water_runs/go.sh twentynine$n $b" > /dev/null; do sleep 10; done
sleep 15; git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn30.sh || exit 1
touch "water_runs/log/twentynine$n.ended.txt"; exec bash /tmp/turn30.sh "twentynine$n" "thirty$n" "$b" walk 0
