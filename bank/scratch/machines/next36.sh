#!/bin/bash
# The list thirtysix on machine N once the fresh twins of law 7's own walk have been solved: the walks of the fine law
# on its final numbers, liquid from 260 to 400 K and ice at 240 K, then the rest of the older walk's triples.
# usage: bash next36.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn36.sh || exit 1
exec bash /tmp/turn36.sh "thirtyfive$n" "thirtysix$n" "$b" water_runs/fresh 16
