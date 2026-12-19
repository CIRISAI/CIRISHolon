#!/usr/bin/env bash
# SPEC_S1X amendment 8 step 4's device plants, each read by XW6 on w-net at one launch shape (blocks of 256):
#   WP13: the device built with -fmad=true; the PTX gate must turn red.
#   WP14: in a copy of d8_walkw.wat before translation, WALK stores net at $w + 0xC20000 + 232 (the next thread's slot); the guard's
#         flag must turn XW6 red.
# Run inside gpu_run.sh.  usage: plants_step4.sh <tables_dir> <scratch_dir>
set -uo pipefail
TB="$1"; S="$2"; HERE="$(cd "$(dirname "$0")" && pwd)"; K="$HERE/.."
red=0
out=$(node "$K/gate_s1x/xw6.mjs" "$TB" "$S/wp13" --plant WP13 --scripts w-net --shapes 2 2>&1)
echo "$out" | grep -E "^build: ptx_gate|^XW6"
if echo "$out" | grep -q "^XW6 RED: .*PTX gate"; then echo "WP13 CAUGHT"; else echo "WP13 MISSED"; red=1; fi
rm -rf "${S:?}/wp14"; mkdir -p "$S/wp14"; cp -r "$K/src" "$S/wp14/src"
n=$(grep -c '(f64.store offset=232 (local.get $w) (local.get $net))' "$S/wp14/src/d8_walkw.wat")
[ "$n" = 1 ] || { echo "WP14 NOT APPLIED ($n matches)"; exit 1; }
sed -i 's/(f64.store offset=232 (local.get $w) (local.get $net))/(f64.store offset=232 (i32.add (local.get $w) (i32.const 0xC20000)) (local.get $net))/' "$S/wp14/src/d8_walkw.wat"
bash "$K/build.sh" "$S/wp14/src" "$S/wp14/kernel.wasm" > /dev/null || { echo "WP14 build failed"; exit 1; }
out=$(node "$K/gate_s1x/xw6.mjs" "$TB" "$S/wp14" --wasm "$S/wp14/kernel.wasm" --scripts w-net --shapes 2 2>&1)
echo "$out" | grep -E "^XW6"
if echo "$out" | grep -q "^XW6 RED" && echo "$out" | grep -q "flags"; then echo "WP14 CAUGHT"; else echo "WP14 MISSED"; red=1; fi
exit $red
