#!/usr/bin/env bash
# S0 plants (SCAFFOLD §7): one edit each to a copy of src/, build, gate, check the named gate went red.
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"
mkdir -p build

# rep DIR FILE OLD NEW: replace the FIRST exact occurrence of OLD; fail loudly if it is absent
rep() {
  node -e '
    const fs=require("fs"); const [f,o,n]=process.argv.slice(1); const s=fs.readFileSync(f,"utf8");
    const i=s.indexOf(o); if(i<0){console.error("PLANT EDIT FOUND NOTHING in "+f+": "+o); process.exit(1);}
    fs.writeFileSync(f, s.slice(0,i)+n+s.slice(i+o.length));' "$1/$2" "$3" "$4"
}

PLANT_EDIT_norm_reassociated() { # K1: the four-square sum taken as (r+r)+(l+l), not left to right
  rep "$1" 10_walk.wat '  (f64.add
    (f64.add
      (f64.add
        (f64.mul (f64.load offset=0 (local.get $p)) (f64.load offset=0 (local.get $p)))
        (f64.mul (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p))))
      (f64.mul (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $p))))
    (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))))' '  (f64.add
      (f64.add
        (f64.mul (f64.load offset=0 (local.get $p)) (f64.load offset=0 (local.get $p)))
        (f64.mul (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p))))
      (f64.add
      (f64.mul (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $p)))
    (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p))))))'
}
PLANT_EDIT_travel_two() { # K2: the travel half moves a right-mover two cells
  rep "$1" 10_walk.wat '(i64.store offset=32 (local.get $q) (i64.load offset=0 (local.get $p)))' '(i64.store offset=64 (local.get $q) (i64.load offset=0 (local.get $p)))' &&
  rep "$1" 10_walk.wat '(i64.store offset=40 (local.get $q) (i64.load offset=8 (local.get $p)))' '(i64.store offset=72 (local.get $q) (i64.load offset=8 (local.get $p)))'
}
PLANT_EDIT_coarse_wrong_coin() { # K3: the cumulative reads b where a belongs
  rep "$1" 30_coarse.wat '(local.set $a (f64.load offset=16 (i32.const 0)))' '(local.set $a (f64.load offset=24 (i32.const 0)))'
}
PLANT_EDIT_ledger_unposted() { # K4: refine posts nothing
  rep "$1" 20_acuity.wat '(call $ledger_post (i32.const 2) (call $norm_fine))' '(drop (call $norm_fine))'
}
PLANT_EDIT_bank_not_restored() { # K4: refine does not copy the bank back
  rep "$1" 20_acuity.wat '(call $fine_copy (global.get $CELLS) (global.get $BANK) (i32.const 2404))' '(nop)'
}
PLANT_EDIT_skip_tagged() { # K5: the tagged holon mark is not written
  rep "$1" 40_marks.wat '  (call $write_instance
    (f64.const 0.0)
    (f64.convert_i32_s (call $reach)) (f64.const 0.0)' '  (if (i32.const 0) (then (call $write_instance
    (f64.const 0.0)
    (f64.convert_i32_s (call $reach)) (f64.const 0.0)' &&
  rep "$1" 40_marks.wat '(i32.or (i32.const 1) (i32.shl (i32.load (i32.const 44)) (i32.const 1)))))' '(i32.or (i32.const 1) (i32.shl (i32.load (i32.const 44)) (i32.const 1)))))))'
}
PLANT_EDIT_math_import() { # K6: one Math import
  rep "$1" 00_memory.wat '(memory ' '(import "Math" "sin" (func $plant_sin (param f64) (result f64)))
(memory '
}
PLANT_EDIT_v128() { # K7: one v128 instruction
  rep "$1" 50_exact.wat '(func $exact_t (export "exact_t") (result i32)' '(func $exact_t (export "exact_t") (result i32)
  (drop (v128.const i64x2 0 0))'
}
PLANT_EDIT_exact_swapped() { # X2 red, X1 green: l'"'"' = l - r
  rep "$1" 50_exact.wat '(i32.sub (local.get $rr) (local.get $lr))' '(i32.sub (local.get $lr) (local.get $rr))' &&
  rep "$1" 50_exact.wat '(i32.sub (local.get $ri) (local.get $li))' '(i32.sub (local.get $li) (local.get $ri))'
}
PLANT_EDIT_exact_unwidened() { # X1: the product taken in 32 bits, then widened
  rep "$1" 50_exact.wat '(i64.mul (local.get $v) (local.get $v))' '(i64.extend_i32_s (i32.mul (i32.wrap_i64 (local.get $v)) (i32.wrap_i64 (local.get $v))))'
}

# name : gate expected red : (for X2 also require X1 green)
PLANTS=(
  "norm_reassociated K1" "travel_two K2" "coarse_wrong_coin K3" "ledger_unposted K4" "bank_not_restored K4"
  "skip_tagged K5" "math_import K6" "v128 K7" "exact_swapped X2" "exact_unwidened X1"
)

bad=0
for spec in "${PLANTS[@]}"; do
  name=${spec% *}; want=${spec#* }
  dir="build/plant_$name"; wasm="build/plant_$name.wasm"
  rm -rf "$dir" "$wasm"; cp -r src "$dir"
  if ! "PLANT_EDIT_$name" "$dir"; then
    echo "PLANT $name: EDIT FAILED"; bad=1; continue
  fi
  out=$(./build.sh "$dir" "$wasm" 2>&1); brc=$?
  if [ "$want" = K7 ]; then
    if [ $brc -ne 0 ]; then echo "PLANT $name: K7 red (validate rejected the module)"; else echo "PLANT $name: K7 NOT red (module validated)"; bad=1; fi
    continue
  fi
  if [ $brc -ne 0 ]; then echo "PLANT $name: build failed unexpectedly: $out"; bad=1; continue; fi
  if [ "$want" = K6 ]; then
    n=$(sed -n 's/^imports=//p' <<<"$out")
    if [ "${n:-0}" -gt 0 ]; then echo "PLANT $name: K6 red (imports=$n)"; else echo "PLANT $name: K6 NOT red"; bad=1; fi
    continue
  fi
  g=$(node gate.mjs "$wasm" 2>&1)
  if grep -q "^$want FAIL" <<<"$g"; then
    if [ "$want" = X2 ] && ! grep -q '^X1 PASS' <<<"$g"; then echo "PLANT $name: X2 red but X1 not green"; bad=1; continue; fi
    echo "PLANT $name: $want red as expected"
  else
    echo "PLANT $name: $want NOT red"; grep -E 'FAIL|gates:' <<<"$g"; bad=1
  fi
done
[ $bad -eq 0 ] && echo "plants: all red as named" || { echo "plants: PROBLEMS"; exit 1; }
