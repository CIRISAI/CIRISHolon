#!/usr/bin/env bash
# ARRAY-DRIVE-1 amendment 13: captures of medium W3 on the card, one at a time under the shared GPU lock, each
# through the scheduler. Each line of the list is: <arm> <source cell> <plant> <name>.
#   run_w3.sh <out dir> < list
set -u
BIN=${ARRAY_WALK3_BIN:?set ARRAY_WALK3_BIN to the array-walk3 binary}
LOCK=${ARRAY_DRIVE1_LOCK:?set ARRAY_DRIVE1_LOCK to the shared GPU lock file}
OUT=${1:?out dir}
mkdir -p "$OUT"
if [ -z "${W3_LOCKED:-}" ]; then exec flock -w 86400 "$LOCK" env W3_LOCKED=1 "$0" "$@"; fi
while [ -n "$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)" ]; do sleep 5; done
while read -r arm src plant name; do
  [ -z "${arm:-}" ] && continue
  "$HOME/.local/bin/grace-sched" run --owner holon --kind "ARRAY-DRIVE-1 W3 $name" --peak 2 --priority low --wait 86400 -- \
    "$BIN" run "$arm" "$src" "$plant" "$OUT/$name" 2>&1 | grep -v '^grace-sched'
  echo "  exit ${PIPESTATUS[0]} $(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader) C"
done
