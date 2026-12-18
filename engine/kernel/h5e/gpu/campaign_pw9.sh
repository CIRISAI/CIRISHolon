#!/usr/bin/env bash
# Plants P-W9a (plants 0x01) and P-W9b (0x02) at lambda = 0, level 3 (HAND5_AMEND1 section 2): each must turn G-W1's
# electron clause red. Stops at the first failure with FAILED.
set -uo pipefail
H="$(cd "$(dirname "$0")" && pwd)"; R="$H/build/runs"
"$H/queue_h5e.sh" 0 1 3 "$R/L3_lam0_PW9A" 32 || { echo "FAILED: P-W9a"; exit 1; }
[ -s "$R/L3_lam0_PW9A/record.json" ] && echo "P-W9a run done" || { echo "FAILED: P-W9a no record"; exit 1; }
"$H/queue_h5e.sh" 0 2 3 "$R/L3_lam0_PW9B" 32 || { echo "FAILED: P-W9b"; exit 1; }
[ -s "$R/L3_lam0_PW9B/record.json" ] && echo "P-W9b run done" || { echo "FAILED: P-W9b no record"; exit 1; }
