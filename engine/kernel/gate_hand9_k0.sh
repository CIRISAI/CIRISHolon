#!/usr/bin/env bash
# G-K0 and P-K0 (SPEC_HAND9_MASS section 4) on the WebAssembly forks kernel_h9.wasm (light) and kernel_h9e.wasm (electron).
# The referee's pins (holon-kernel-ref examples/hand9_pins.rs) are written to build/hand9_pins and their sha256 printed:
#   light: words 9, 10, 11, 3, 5 at lam 0, 0.25, 1 and word 9 at lam 0.25 with P-W2 (plants 1), HAND-6's 1,400 G-Z1 modes
#          x 12 combinations each; electron: words 9, 10, 11 at lam 0, 0.25, 1 in one pins_h9e.json.
# Then: gate_hand9_mass.mjs (the light kept forms, and F3, F5 against the referee, P-K0 and P-M0 on every line);
# gate_h9_same.mjs (light f = 0, 3, 5 against kernel_h8.wasm); gate_hand5.mjs with and without --plants (light f = 0
# against pins_hand5.json); gate_h9e.mjs (the electron kept forms, P-K0); gate_h9e_same.mjs against kernel_h8e2.wasm (f = 0,
# 3, 5) and kernel_h8e.wasm (f = 0, 5); gate_h5e.mjs (electron f = 0 against pins_h5e.json); gate_h8e.mjs (electron F3, F5
# against pins_h8e.json with P-M0).
# usage: bash gate_hand9_k0.sh <directory of the built holon-kernel-ref examples>; threads from H9_THREADS (default 2)
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EX="${1:?usage: gate_hand9_k0.sh <directory of the built holon-kernel-ref examples>}"
OUT="$HERE/build/hand9_pins"
mkdir -p "$OUT"
export H9_THREADS="${H9_THREADS:-2}"
fail=0
run() { echo "\$ $*"; "$@" || fail=1; }
sha() { shasum -a 256 "$1" | cut -d' ' -f1; }
echo "kernels: kernel_h9.wasm $(sha "$HERE/kernel_h9.wasm"), kernel_h9e.wasm $(sha "$HERE/kernel_h9e.wasm")"
echo "         kernel_h8.wasm $(sha "$HERE/kernel_h8.wasm"), kernel_h8e2.wasm $(sha "$HERE/kernel_h8e2.wasm"), kernel_h8e.wasm $(sha "$HERE/kernel_h8e.wasm")"
for w in 9 10 11 3 5; do
  for lam in 0 0.25 1; do
    "$EX/hand9_pins" light "$w" "$lam" > "$OUT/pins_${w}_${lam}.txt" || fail=1
    echo "pins light word $w lam $lam: $(wc -l < "$OUT/pins_${w}_${lam}.txt") lines, sha256 $(sha "$OUT/pins_${w}_${lam}.txt")"
  done
done
"$EX/hand9_pins" light 9 0.25 1 > "$OUT/pins_9_0.25_pw2.txt" || fail=1
echo "pins light word 9 lam 0.25 plants 1: $(wc -l < "$OUT/pins_9_0.25_pw2.txt") lines, sha256 $(sha "$OUT/pins_9_0.25_pw2.txt")"
"$EX/hand9_pins" electron "$OUT/pins_h9e.json" 9:0 9:0.25 9:1 10:0 10:0.25 10:1 11:0 11:0.25 11:1 || fail=1
echo "pins electron pins_h9e.json: sha256 $(sha "$OUT/pins_h9e.json")"
cd "$HERE"
run node gate_hand9_mass.mjs kernel_h9.wasm "$OUT"/pins_9_0.txt "$OUT"/pins_9_0.25.txt "$OUT"/pins_9_1.txt \
  "$OUT"/pins_10_0.txt "$OUT"/pins_10_0.25.txt "$OUT"/pins_10_1.txt "$OUT"/pins_11_0.txt "$OUT"/pins_11_0.25.txt "$OUT"/pins_11_1.txt \
  "$OUT"/pins_9_0.25_pw2.txt
run node gate_hand9_mass.mjs kernel_h9.wasm "$OUT"/pins_3_0.txt "$OUT"/pins_3_0.25.txt "$OUT"/pins_3_1.txt \
  "$OUT"/pins_5_0.txt "$OUT"/pins_5_0.25.txt "$OUT"/pins_5_1.txt
run node gate_h9_same.mjs kernel_h9.wasm kernel_h8.wasm "$OUT"/pins_9_0.25.txt
run node gate_hand5.mjs kernel_h9.wasm
run node gate_hand5.mjs kernel_h9.wasm --plants
run node gate_h9e.mjs kernel_h9e.wasm --pins "$OUT/pins_h9e.json"
run node gate_h9e_same.mjs kernel_h9e.wasm kernel_h8e2.wasm --words 0,3,5,0x103,0x105
run node gate_h9e_same.mjs kernel_h9e.wasm kernel_h8e.wasm --words 0,5,0x105
run node gate_h5e.mjs kernel_h9e.wasm
run node gate_h8e.mjs kernel_h9e.wasm
echo "G-K0 on the WebAssembly forks: $([ "$fail" = 0 ] && echo PASS || echo FAIL)"
exit "$fail"
