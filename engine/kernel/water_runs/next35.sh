#!/bin/bash
# The list thirtyfive on machine N once the triples with every arm moved have ended: its part of the quarter pass of law
# 7's sheet, then the fresh twins of law 7's own walk, then the rest of the walk's triples and the wider space's twins.
# usage: bash next35.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn35.sh || exit 1
exec bash /tmp/turn35.sh "thirtyfour$n" "thirtyfive$n" "$b" triples_v.json 4
