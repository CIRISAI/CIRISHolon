#!/usr/bin/env bash
# The staked read (HAND5_STAKE section 6): lambda = 1, levels 3 and 4, slice by slice. It runs only once record_pw9.mjs
# finds both P-W9 plants caught. Stops at the first failure with FAILED.
set -uo pipefail
H="$(cd "$(dirname "$0")" && pwd)"; R="$H/build/runs"; C="$H/../../../../conformance/unify/hand5_runs"
node "$H/record_pw9.mjs" "$R" "$C/ELECTRON_PW9_plants.txt" || { echo "FAILED: a P-W9 plant is not caught; the staked read does not run"; exit 1; }
echo "PLANTS CAUGHT"
"$H/queue_h5e.sh" 1 0 3 "$R/L3_lam1" 32 || { echo "FAILED: L3 lam1"; exit 1; }
[ -s "$R/L3_lam1/record.json" ] && echo "L3 lam1 done" || { echo "FAILED: L3 lam1 no record"; exit 1; }
"$H/queue_h5e.sh" 1 0 4 "$R/L4_lam1" 48 || { echo "FAILED: L4 lam1"; exit 1; }
[ -s "$R/L4_lam1/record.json" ] && echo "L4 lam1 done" || { echo "FAILED: L4 lam1 no record"; exit 1; }
