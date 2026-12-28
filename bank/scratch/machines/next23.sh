#!/bin/bash
# The list twentythree at once on machine N: a list that waits is left, twentytwo is stopped where it stands and is
# taken up again later, the last lines of twentyone are let end first.
# usage: bash next23.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn23.sh || exit 1
for p in $(pgrep -f "turn22.sh twentyone$n"); do kill "$p" 2>/dev/null; done
if pgrep -f "water_runs/go.sh twentytwo$n" > /dev/null; then
  touch "water_runs/log/twentytwo$n.ended.txt"; exec bash /tmp/turn23.sh "twentytwo$n" "twentythree$n" "$b" exit 0
fi
exec bash /tmp/turn23.sh "twentyone$n" "twentythree$n" "$b" exit 8
