#!/bin/bash
# The list twentyfour at once on machine N, in the place of twentythree, whose lines go on inside it.
# usage: bash next24.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn24.sh || exit 1
for p in $(pgrep -f "turn2[23].sh twenty"); do kill "$p" 2>/dev/null; done
for old in twentythree$n twentytwo$n twentyone$n; do
  pgrep -f "water_runs/go.sh $old" > /dev/null || continue
  touch "water_runs/log/$old.ended.txt"; exec bash /tmp/turn24.sh "$old" "twentyfour$n" "$b" exit 0
done
touch "water_runs/log/twentythree$n.ended.txt"; exec bash /tmp/turn24.sh "twentythree$n" "twentyfour$n" "$b" exit 0
