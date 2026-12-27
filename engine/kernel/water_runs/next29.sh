#!/bin/bash
# The list twentynine on machine N when the four walks of twentyeight have ended.
# usage: bash next29.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn29.sh || exit 1
exec bash /tmp/turn29.sh "twentyeight$n" "twentynine$n" "$b" walk.mjs 4
