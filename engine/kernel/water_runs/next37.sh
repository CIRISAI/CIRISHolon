#!/bin/bash
# The list thirtyseven on machine N once the walks of law 7's final numbers have ended: the machine's part of the full
# pass of the cube's sheet in counts, then the rest of the older walk's triples.
# usage: bash next37.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn37.sh || exit 1
exec bash /tmp/turn37.sh "thirtysix$n" "thirtyseven$n" "$b" fine/walk.mjs 15
