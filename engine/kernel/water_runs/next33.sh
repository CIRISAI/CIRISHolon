#!/bin/bash
# The list thirtythree on machine N once every pair's moved arms have ended: the triples with every arm moved both
# ways come before the rest of the walk's own triples.
# usage: bash next33.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn33.sh || exit 1
touch "water_runs/log/thirtytwo$n.ended.txt"; exec bash /tmp/turn33.sh "thirtytwo$n" "thirtythree$n" "$b" arms1.mjs 4
