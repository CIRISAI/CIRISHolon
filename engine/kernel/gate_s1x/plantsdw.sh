#!/usr/bin/env bash
# SPEC_S1X amendment 9, step 2's plants: each a one-line change to a copy of the fragments, built, and XW1 run on it; each must
# turn XW1 red (the plant FAILS if XW1 stays green). usage: plantsdw.sh <scratch dir>
set -uo pipefail
S="${1:?scratch}"; K="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
plant() {
  local name="$1" file="$2" from="$3" to="$4" P="$S/plant_$1"
  rm -rf "${P:?}"; mkdir -p "$P"; cp "$K"/src_dw/*.wat "$P"/
  local n; n=$(grep -cF -- "$from" "$P/$file")
  [ "$n" -ge 1 ] || { echo "$name: anchor not found"; return; }
  node -e 'const fs=require("fs");const [p,a,b]=process.argv.slice(1);fs.writeFileSync(p,fs.readFileSync(p,"utf8").split(a).join(b))' "$P/$file" "$from" "$to"
  bash "$K/build.sh" "$P" "$S/kernel_$name.wasm" > "$S/build_$name.log" 2>&1 || { echo "$name: build failed (RED by construction)"; return; }
  if node "$K/gatedw.mjs" "$S/kernel_$name.wasm" "$K/pinsdw.json" > "$S/xw1_$name.txt" 2>&1; then echo "$name: XW1 GREEN -- the plant FAILS"; else echo "$name: XW1 RED -- caught ($(grep -c 'red row' "$S/xw1_$name.txt") red rows; $(grep -E '^XW1 RED' "$S/xw1_$name.txt"))"; fi
}
plant XW-P1 d9_doublex.wat '(call $sc_m2mul (global.get $SDW_TCP) (local.get $g) (local.get $g))' '(call $sc_m2mul (local.get $g) (global.get $SDW_TCP) (local.get $g))'
plant XW-P2 d9_doublex.wat '(i64.sub (local.get $d0) (i64.mul (local.get $m)' '(i64.add (local.get $d0) (i64.mul (local.get $m)'
plant XW-P3a 00_memory.wat '(memory (export "memory") 5788 5788)' '(import "Math" "sin" (func $plant_sin (param f64) (result f64)))
(memory (export "memory") 5788 5788)'
plant XW-P3b d9_doublex.wat '(func $sxdw_refuse' '(func $plant_grow (result i32) (memory.grow (i32.const 1)))
(func $sxdw_refuse'
