#!/usr/bin/env bash
# HAND-8's electron reads (HAND8_STAKE.md, frozen at 1f8173c6; SPEC_HAND8_MASS): the electron at full strength lambda = 1
# under each form given (3 F3, 5 F5) on kernel_h8e.wasm and its device build build_h8e, levels 3 then 4, slice by slice
# under the lock and the 75/83/85 C rule, then its record (record_staked.mjs, run tag _F<f>). Prints "FORM <f> DONE" after
# each record, "HAND8 DONE" at the end, "FAILED: ..." at the first failure.
# usage: campaign_hand8.sh <form> [<form> ...]
set -uo pipefail
H="$(cd "$(dirname "$0")" && pwd)"; R="$H/build/runs"; W="$H/../../../.."; C="$W/conformance/unify/hand8_runs"
mkdir -p "$C"
K="${H8E_WASM:-$(cd "$H/../.." && pwd)/kernel_h8e.wasm}"; B="${H8E_BIN:-$H/build_h8e/h5egpu}"
[ -s "$K" ] && [ -x "$B" ] || { echo "FAILED: kernel or device build missing"; exit 1; }
for f in "$@"; do
  for lv in 3 4; do
    ns=$([ $lv = 3 ] && echo 32 || echo 48)
    "$H/queue_h5e.sh" 1 0 "$lv" "$R/L${lv}_lam1_F$f" "$ns" --wasm "$K" --form "$f" --bin "$B" || { echo "FAILED: L$lv form $f"; exit 1; }
    [ -s "$R/L${lv}_lam1_F$f/record.json" ] || { echo "FAILED: L$lv form $f no record"; exit 1; }
  done
  node "$H/record_staked.mjs" "$R" "$C/ELECTRON_F${f}_lam1.txt" 1 "_F$f" > /dev/null || { echo "FAILED: record form $f"; exit 1; }
  echo "FORM $f DONE"
done
echo "HAND8 DONE"
