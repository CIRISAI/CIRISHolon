#!/bin/bash
# Crowds of seventeen waters with second order beside the mean field, one at a time on four threads.
# usage, from engine/kernel: bash water_runs/crowd/whole/small/run17.sh K N   (the K-th of every N crowds of rest17.json)
# crowd2.py comes from its message, not from the tree; python is the one with pyscf 2.15.1. SOLVER is its path.
set -u
at=water_runs/crowd/whole/small
OPENBLAS_NUM_THREADS=4 OMP_NUM_THREADS=4 MKL_NUM_THREADS=4 nice -n 19 "${PY:-python3}" "${SOLVER:?the path of crowd2.py}" \
  "$at/rest17.json" "$at/second17_$1.jsonl" "$1" "$2" 4
