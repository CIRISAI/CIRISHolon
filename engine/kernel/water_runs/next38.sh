#!/bin/bash
# The list thirtyeight on machine N once the machine's part of the full pass has ended: law 7's liquid at 300 K walked
# at half the step, 2.5 fs, then the rest of the older walk's triples.
# usage: bash next38.sh N        from engine/kernel, by a copy outside the tree
n=$1; b=claude/water-runs-$n; [ -d water_runs ] && [ -n "$n" ] || { echo "not in engine/kernel"; exit 1; }
git show HEAD:engine/kernel/water_runs/turn.sh > /tmp/turn38.sh || exit 1
exec bash /tmp/turn38.sh "thirtyseven$n" "thirtyeight$n" "$b" sheet8/pass.sh 1
