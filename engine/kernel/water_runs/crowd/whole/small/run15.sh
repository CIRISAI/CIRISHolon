#!/bin/bash
# Pressed crowds of fifteen waters, mean field and second order: two at once with two threads each, for each holds up
# to 3.5 GB. usage, from engine/kernel: bash water_runs/crowd/whole/small/run15.sh K N   (the K-th of every N shares)
# crowd2.py comes from its message, not from the tree; python is the one with pyscf 2.15.1. SOLVER is its path.
set -u
at=water_runs/crowd/whole/small; k=$1; n=$2
for p in 0 1; do
  nice -n 19 "${PY:-python3}" "${SOLVER:?the path of crowd2.py}" "$at/list15.json" \
    "$at/pressed15_$((k + n * p)).jsonl" $((k + n * p)) $((2 * n)) 2 > "/tmp/pressed15_$p.log" 2>&1 &
done
wait
