#!/bin/bash
# The list twentysix at once on machine N, in the place of twentyfive, whose lines go on inside it.
# usage: bash next26.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn26.sh || exit 1
for p in $(pgrep -f "turn2[2345].sh twenty"); do kill "$p" 2>/dev/null; done
for old in twentyfive$n twentyfour$n twentythree$n twentytwo$n twentyone$n; do
  pgrep -f "water_runs/go.sh $old" > /dev/null || continue
  touch "water_runs/log/$old.ended.txt"; exec bash /tmp/turn26.sh "$old" "twentysix$n" "$b" exit 0
done
touch "water_runs/log/twentyfive$n.ended.txt"; exec bash /tmp/turn26.sh "twentyfive$n" "twentysix$n" "$b" exit 0
