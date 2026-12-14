#!/usr/bin/env bash
# The electron at the strengths that locate HAND-6's lambda* (the lead's word, 2026-12-14): each strength at levels 3 then
# 4, slice by slice under the lock and the 75/83/85 C rule, then its record (record_staked.mjs). Waits for HAND6_AMEND6 on
# hand1/hand6-run before any device read. Prints "STRENGTH <lam> DONE" after each record, "LAMSTAR DONE" at the end,
# "FAILED: ..." at the first failure.
set -uo pipefail
H="$(cd "$(dirname "$0")" && pwd)"; R="$H/build/runs"; W="$H/../../../.."; C="$W/conformance/unify/hand5_runs"
until git -C "$W" fetch -q origin hand1/hand6-run 2>/dev/null && git -C "$W" ls-tree -r --name-only origin/hand1/hand6-run conformance/unify | grep -q "HAND6_AMEND6.md"; do sleep 60; done
echo "HAND6_AMEND6 on hand1/hand6-run: $(git -C "$W" log -1 --format=%h origin/hand1/hand6-run -- conformance/unify/HAND6_AMEND6.md)"
for lam in "$@"; do
  for lv in 3 4; do
    ns=$([ $lv = 3 ] && echo 32 || echo 48)
    "$H/queue_h5e.sh" "$lam" 0 "$lv" "$R/L${lv}_lam${lam}" "$ns" || { echo "FAILED: L$lv lam $lam"; exit 1; }
    [ -s "$R/L${lv}_lam${lam}/record.json" ] || { echo "FAILED: L$lv lam $lam no record"; exit 1; }
  done
  node "$H/record_staked.mjs" "$R" "$C/ELECTRON_hand6_lam$lam.txt" "$lam" > /dev/null || { echo "FAILED: record lam $lam"; exit 1; }
  echo "STRENGTH $lam DONE"
done
echo "LAMSTAR DONE"
