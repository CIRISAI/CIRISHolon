#!/bin/bash
# SO10-FORCED-1, gate G6 with plants P-G6 and P-G6b (inputs.lean). Written at the run, 2026-12-19.
# Usage (from the repository root), after g2.sh gate (which makes the olean folder):
#   SCRATCH=<dir> bash conformance/unify/so10_forced_runs/g6.sh
set -u
: "${SCRATCH:?set SCRATCH to a scratch folder}"
ROOT=$(git rev-parse --show-toplevel)
export PATH="$HOME/.elan/bin:$PATH"
cd "$ROOT/lean"
LP=$(lake env printenv LEAN_PATH 2>/dev/null)
d="${SCRATCH:?}/g2frozen"
[ -e "$d/CIRISHolon/SO10Forced.olean" ] || { echo "run g2.sh gate first"; exit 2; }
while pgrep -x lean >/dev/null; do sleep 15; done
echo "# $(date '+%Y-%m-%d %H:%M:%S %z') g6.sh; inputs.lean sha256 $(shasum -a 256 ../conformance/unify/so10_forced_runs/inputs.lean | cut -d' ' -f1); frozen olean sha256 $(shasum -a 256 "$d/CIRISHolon/SO10Forced.olean" | cut -d' ' -f1)"
env LEAN_PATH="$d:$LP" nice -n 19 lean ../conformance/unify/so10_forced_runs/inputs.lean 2>&1
echo "# exit $?"
