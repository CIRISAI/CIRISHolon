#!/usr/bin/env bash
# HAND-6's M4 (the lead's word, 2026-12-13; stake frozen at 5a26dd60): the electron at lambda = 0.82, 0.86, 0.90, 0.95,
# each at levels 3 and 4, slice by slice. Stops at the first failure with FAILED.
set -uo pipefail
H="$(cd "$(dirname "$0")" && pwd)"; R="$H/build/runs"
for lam in 0.82 0.86 0.90 0.95; do
  for lv in 3 4; do
    ns=$([ $lv = 3 ] && echo 32 || echo 48)
    "$H/queue_h5e.sh" "$lam" 0 "$lv" "$R/L${lv}_lam${lam}" "$ns" || { echo "FAILED: L$lv lam $lam"; exit 1; }
    [ -s "$R/L${lv}_lam${lam}/record.json" ] && echo "L$lv lam $lam done" || { echo "FAILED: L$lv lam $lam no record"; exit 1; }
  done
done
echo "HAND6 LADDER DONE"
