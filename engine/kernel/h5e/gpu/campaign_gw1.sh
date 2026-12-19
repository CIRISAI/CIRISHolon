#!/usr/bin/env bash
# The order the lead set: GP7 (must void its run), the level-2 speed read at lam = 0, G-W1's electron clause at lam = 0
# level 3. No run at the staked lambda here. Stops at the first failure with a FAILED line; says "done" only for a run
# whose record exists.
set -uo pipefail
H="$(cd "$(dirname "$0")" && pwd)"; R="$H/build/runs"
# GP7: its slice exits with the error flags set (the binary's rc 9), which voids the run: the plant caught
if "$H/queue_h5e.sh" 0 0 1 "$R/GP7_L1_lam0" 1 --bin "$H/build_GP7/h5egpu" --no-audit; then echo "GP7 MISSED: the run was not voided"; exit 1; fi
if grep -q "exit 9" "$R/GP7_L1_lam0/progress.log" 2>/dev/null; then
  echo "GP7 CAUGHT: $(grep 'exit 9' "$R/GP7_L1_lam0/progress.log" | cut -c1-160)"
else
  echo "FAILED: GP7 did not reach the device"; exit 1
fi
"$H/queue_h5e.sh" 0 0 2 "$R/L2_lam0" 8 || { echo "FAILED: L2 lam0"; exit 1; }
[ -s "$R/L2_lam0/record.json" ] && echo "L2 lam0 done" || { echo "FAILED: L2 lam0 no record"; exit 1; }
"$H/queue_h5e.sh" 0 0 3 "$R/L3_lam0" 32 || { echo "FAILED: L3 lam0"; exit 1; }
[ -s "$R/L3_lam0/record.json" ] && echo "L3 lam0 done" || { echo "FAILED: L3 lam0 no record"; exit 1; }
