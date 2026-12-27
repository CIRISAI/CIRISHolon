#!/bin/bash
# The list thirtyfour on machine N once the triples by CCSD(T) have ended: the triples with every arm moved, laid again
# at the rest shape of the wider space, then whole twins in that space, then the rest of the walk's own triples.
# usage: bash next34.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn34.sh || exit 1
exec bash /tmp/turn34.sh "thirtythree$n" "thirtyfour$n" "$b" deepw.mjs 4
