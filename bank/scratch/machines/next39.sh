#!/bin/bash
# The list thirtynine on machine N once the older walk's triples have ended: twins of triples in the wider space and
# past second order, the wide triples left over, then pairs of the liquid in the next space.
# usage: bash next39.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn39.sh || exit 1
exec bash /tmp/turn39.sh "thirtyeight$n" "thirtynine$n" "$b" triples_m 3
