#!/usr/bin/env bash
# The order the lead set: GP7 (must void), the level-2 speed read at lam = 0, G-W1's electron clause at lam = 0 level 3,
# then P-W9a and P-W9b at lam = 0 level 3. No run at the staked lambda here.
set -uo pipefail
H="$(cd "$(dirname "$0")" && pwd)"; R="$H/build/runs"
"$H/queue_h5e.sh" 0 0 1 "$R/GP7_L1_lam0" 1 --bin "$H/build_GP7/h5egpu" --no-audit; echo "GP7 done"
"$H/queue_h5e.sh" 0 0 2 "$R/L2_lam0" 8; echo "L2 lam0 done"
"$H/queue_h5e.sh" 0 0 3 "$R/L3_lam0" 32; echo "L3 lam0 done"
