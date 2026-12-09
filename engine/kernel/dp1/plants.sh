#!/usr/bin/env bash
# Plants for tier DP1 (DRIVE-PROGRAM-1 stake, section 4): write each planted copy of the tier into OUT, build it, and
# run the gate it targets. Every plant must be CONVICTED. P-G5 is a harness plant (the setting of c written as (0,0,-3)).
# usage: plants.sh <out dir> <ref_gates.json>
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="${1:?out dir}"; REF="${2:?ref_gates.json}"
mkdir -p "$OUT"
SRC="$HERE/86_drive_program1.wat"
mk() { # name, sed program
  sed -e "$2" "$SRC" > "$OUT/$1.wat"
  if cmp -s "$SRC" "$OUT/$1.wat"; then echo "$1: the sed changed nothing" >&2; exit 3; fi
  wasm-tools parse "$OUT/$1.wat" -o "$OUT/$1.wasm"
}
mk P-G0  's|^(module$|(module\n(import "env" "f" (func))|'
mk P-G1  '/PLANT-G1/s|(global.get $CT0) (global.get $CT1))|(global.get $CT1) (global.get $CT0))|'
mk P-G2  '/PLANT-G2$/s|(call $cyc_sub (i32.const 32) (call $ent (local.get $d) (i32.const 1)) (global.get $CT1) (global.get $CT0))|(call $cyc_add (i32.const 32) (call $ent (local.get $d) (i32.const 1)) (global.get $CT0) (global.get $CT1))|'
mk P-G3  's|^  ;; PLANT-G3$|  (return)|'
mk P-G4  '/PLANT-G4/s|(i32.shl (local.get $k3) (i32.const 1))|(local.get $k3)|'
mk P-G6  '/PLANT-G6[ab]/s|(call $cyc_sub|(call $cyc_add|'
mk P-G7a '/PLANT-G7a/s|(call $hop_sx (local.get $M))|(call $hop_sx (i32.add (local.get $M) (i32.const 1)))|'
mk P-G7b '/PLANT-G7b1/s|(local.get $t2)|(i32.mul (local.get $M) (local.get $t2))|;/PLANT-G7b2/s|(local.get $t3)|(i32.mul (local.get $M) (local.get $t3))|'
mk P-G8  '/PLANT-G8[ab]/s|$hop_sx|$hop_sy|'
cp "$HERE/dp1.wasm" "$OUT/P-G5.wasm"
fail=0
for p in P-G0 P-G1 P-G2 P-G3 P-G4 P-G5 P-G6 P-G7a P-G7b P-G8; do
  node "$HERE/../gate_drive_program1.mjs" plant "$p" "$REF" "$OUT/$p.wasm" | cut -c1-400 || fail=$((fail + 1))
done
echo "PLANTS NOT CONVICTED: $fail of 10"
exit "$fail"
