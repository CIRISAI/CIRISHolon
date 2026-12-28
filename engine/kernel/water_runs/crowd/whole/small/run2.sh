#!/bin/bash
# Small crowds at second order beside the mean field: what sets past triples hold there, four at once.
# usage, from engine/kernel: bash water_runs/crowd/whole/small/run2.sh LIST OUT K N   (the K-th of every N crowds)
# crowd2.py comes from its message, not from the tree; python is the one with pyscf 2.15.1. SOLVER is its path.
set -u
at=water_runs/crowd/whole/small; list=$1; out=$2; k=$3; n=$4
for p in 0 1 2 3; do
  OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 nice -n 19 "${PY:-python3}" \
    "${SOLVER:?the path of crowd2.py}" "$at/$list" "$at/${out}_$((k + n * p)).jsonl" $((k + n * p)) $((4 * n)) 1 \
    > "/tmp/second_$p.log" 2>&1 &
done
wait
