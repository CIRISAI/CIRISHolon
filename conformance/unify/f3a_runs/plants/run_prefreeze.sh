#!/usr/bin/env bash
# G1 before the freeze: each Refute<X>.lean proves a planted statement FALSE (must exit 0, no sorry), and each
# Refute<X>Twin.lean is the same file with the one planted term restored (the same script must exit nonzero).
# Run from the repository root: bash conformance/unify/f3a_runs/plants/run_prefreeze.sh
# After the freeze (section 8, order of work step 3): Tag and Lone added, written by plants.mjs from the true proofs.
set -u
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../../../.." && pwd)"
export PATH="$HOME/.elan/bin:$PATH"
cd "$root/lean" || exit 2
fail=0
for p in IdFibre Const MeetTwo Closed Deloc Tag Lone; do
  plant="$here/Refute$p.lean"; twin="$here/Refute${p}Twin.lean"
  out="$(lake env lean "$plant" 2>&1)"; pe=$?
  if printf '%s' "$out" | grep -q "declaration uses 'sorry'"; then pe=99; echo "Refute$p: uses sorry"; fi
  lake env lean "$twin" >/dev/null 2>&1; te=$?
  if [ "$pe" -eq 0 ] && [ "$te" -ne 0 ]; then v=OK; else v=FAIL; fail=1; fi
  echo "Refute$p: planted refuted exit $pe (want 0); twin same script exit $te (want nonzero): $v"
done
exit "$fail"
