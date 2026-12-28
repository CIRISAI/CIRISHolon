#!/bin/bash
# Small crowds, the middle water with its 4 or its 8 nearest: what sets past triples hold there, four at once.
# usage, from engine/kernel: bash water_runs/crowd/whole/small/run_small.sh LIST OUT K N   (the K-th of every N crowds)
# crowd17.py comes beside this file from its message, not from the tree; python is the one with pyscf 2.15.1.
set -u
at=water_runs/crowd/whole/small; list=$1; out=$2; k=$3; n=$4
for p in 0 1 2 3; do
  nice -n 19 "${PY:-python3}" "${SOLVER:?the path of crowd17.py}" "$at/$list" "$at/${out}_$((k + n * p)).jsonl" $((k + n * p)) $((4 * n)) 1 > "/tmp/small_$p.log" 2>&1 &
done
wait
