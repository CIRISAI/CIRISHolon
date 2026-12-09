#!/usr/bin/env bash
# ARRAY-DRIVE-1 amendments 9 to 11: one sweep of the pump instrument, under the shared GPU lock, started with no
# other compute process on the card. The binary keeps the card's thermal marks itself (a step starts at or below
# 72 C; the sweep stops at 85 C).
#   run_sweep.sh <tag> <arm c0|s|f8|all> <strength> <seconds a step> <band:lo:hi | tongue | locks | gain | f1,f2@s,...>
set -u
BIN=${ARRAY_DRIVE1_BIN:?set ARRAY_DRIVE1_BIN to the array-drive1 binary}
LOCK=${ARRAY_DRIVE1_LOCK:?set ARRAY_DRIVE1_LOCK to the shared GPU lock file}
if [ -z "${SW_LOCKED:-}" ]; then exec flock -w 86400 "$LOCK" env SW_LOCKED=1 "$0" "$@"; fi
while [ -n "$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)" ]; do sleep 5; done
"$HOME/.local/bin/grace-sched" run --owner holon --kind "ARRAY-DRIVE-1 sweep $1" --peak 3 --priority low --wait 86400 -- \
  env RAYON_NUM_THREADS=1 OMP_NUM_THREADS=1 "$BIN" sweep "$@" 2>&1 | grep -v '^grace-sched'
echo "rc ${PIPESTATUS[0]} $(date -Is) $(nvidia-smi --query-gpu=temperature.gpu,power.draw --format=csv,noheader)"
