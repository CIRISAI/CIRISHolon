#!/usr/bin/env bash
# Task 1 of the HAND-5 light device line: cost-only lines (counts only, values HIDDEN) at HAND5_AMEND1 section 4's
# tolerances, lam = 1, scalar field, axis 0, q = 0.035 and 0.00625 at T(q) and T2(q). One scheduler job per line.
# usage: cost_hand5_amend1.sh <q> <tol> <outfile> [threads] [max_evals] [timeout_s]
set -euo pipefail
cd "$(dirname "$0")"
Q="$1"; TOL="$2"; OUT="$3"; T="${4:-4}"; ME="${5:-6000000000}"; TO="${6:-28800}"
~/.local/bin/grace-sched run --owner holon --kind "hand5-cost-amend1 f0 q$Q t$TOL" --peak 1 --priority low \
  --wait 86400 --timeout "$((TO + 120))" -- \
  nice -n 19 timeout "$TO" node hand5_drive.mjs 1 0 0 "$Q" "$TOL" 0 "$T" "$ME" --cost-only 2>&1 \
  | grep -E "^(OK|CAPPED)|rror|grace-sched: .* (done|killed|refused)" | tee -a "$OUT"
echo "rc_end q=$Q tol=$TOL field=0" >> "$OUT"
