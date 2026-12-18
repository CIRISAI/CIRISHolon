#!/bin/bash
# The kernel-side plants of SPEC_L2_AMEND3 section 6: each a change to a copy of c0_beat2.wat, built and run against the
# gate it must turn red (gatel2j.mjs). Prints one PLANT line each. usage: plantsl2j.sh [JP2 JP3 ...]
set -u
cd "$(dirname "$0")"
work=${PLANT_WORK:-$(mktemp -d)}
list=("$@"); [ ${#list[@]} -eq 0 ] && list=(JP1k JP2 JP3 JP5 JP7 JP8k JP9k JP10 JP11k JP14)
plant_src() {
  local d="$work/$1/src"; mkdir -p "$d"; cp src/*.wat "$d/"
  local f="$d/c0_beat2.wat"
  case $1 in
    JP1k) sed -i 's/^  (local.set \$hz (f64.mul (f64.const 0.01) (local.get \$rho)))$/  (local.set $hz (f64.mul (f64.mul (f64.const 0.01) (local.get $rho)) (f64.load offset=112 (global.get $H2))))/; s/^  (local.set \$hz (f64.mul (local.get \$hz) (f64.load offset=112 (global.get \$H2))))$/  ;; JP1: the product moved before the clamp/' "$f";;
    JP2) sed -i 's/(local.set \$tag (f64.lt (local.get \$r) (f64.load offset=128 (global.get \$H2))))/(local.set $tag (f64.lt (local.get $r) (f64.const 8e-6)))/' "$f";;
    JP3) sed -i 's/(then (local.set \$u0 (global.get \$L2_LNRMIN5))/(then (local.set $u0 (global.get $L2_LNRMIN))/' "$f";;
    JP5) sed -i 's/^  (local.set \$L (i32.shl (i32.mul (i32.add (local.get \$md) (i32.const 1)) (local.get \$ngd)) (i32.const 1)))$/  (local.set $ngw (local.get $ngd)) (local.set $L (i32.shl (i32.mul (i32.add (local.get $md) (i32.const 1)) (local.get $ngd)) (i32.const 1)))/' "$f";;
    JP6) sed -i 's/^                  (i32.const 6) (i32.const 0)))$/                  (i32.const 6) (i32.load offset=140 (global.get $H2))))/' "$f";;
    JP7) sed -i 's/(f64.div (local.get \$x) (local.get \$rf)) (local.get \$t) (local.get \$rf)/(f64.sub (f64.const 1.0) (local.get $t)) (local.get $t) (local.get $rf)/' "$f";;
    JP8k) sed -i 's/^                                   (f64.div (f64.const 1.0) (f64.mul (local.get \$z) (local.get \$z))))$/                                   (f64.const 0.0))/' "$f";;
    JP9k) sed -i 's/(f64.div (f64.mul (f64.const 9.0) (local.get \$x)) (local.get \$e))/(f64.div (f64.mul (f64.const 3.0) (local.get $x)) (local.get $e))/' "$f";;
    JP10) sed -i 's/(global.get \$L2_GX10_/(global.get $L2_GX12_/' "$f";;
    JP11k) sed -i 's/^(func (export "l2_dir") (param \$d i32) (result i32) (call \$b2_dirsum (local.get \$d) (i32.const 1)))$/(func (export "l2_dir") (param $d i32) (result i32) (local $c i32) (local $i i32) (local.set $c (call $b2_dirsum (local.get $d) (i32.const 1))) (if (i32.and (i32.eq (local.get $d) (i32.const 383230)) (i32.eq (i32.load offset=56 (global.get $H2)) (i32.const 10))) (then (block $z (loop $lz (br_if $z (i32.ge_u (local.get $i) (i32.const 24))) (f64.store (i32.add (global.get $B_PART) (i32.shl (local.get $i) (i32.const 3))) (f64.const 0.0)) (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $lz))))) (local.get $c))/' "$f";;
    JP14) sed -i 's/(global \$B_CAL   i32 (i32.const 0x1F102C0))/(global $B_CAL   i32 (i32.const 0x1F102C8))/' "$f";;
    *) echo "unknown plant $1" >&2; return 1;;
  esac
  if cmp -s "$f" src/c0_beat2.wat; then echo "  $1: the change did not apply" >&2; return 1; fi
  echo "  $1: $(diff src/c0_beat2.wat "$f" | grep -c '^>') line(s) changed" >&2
}
for p in "${list[@]}"; do
  plant_src "$p" || { echo "PLANT $p NOT APPLIED"; continue; }
  out="$work/$p/k.wasm"
  if ! ./build.sh "$work/$p/src" "$out" > "$work/$p/build.log" 2>&1; then echo "PLANT $p BUILD FAILED: $(grep -m1 -i error "$work/$p/build.log")"; continue; fi
  [ "$p" = JP6 ] && { echo "PLANT JP6 built at $out (LJ2 (c) reads it on the lane)"; continue; }
  node gatel2j.mjs "$out" --threads 16 > "$work/$p/gate.log" 2>&1; rc=$?
  red=$(grep -E '^(LJ1 .* FAIL|GATE .* FAIL|LJ3b .* FAIL)' "$work/$p/gate.log" | awk '{print $1" "$2}' | tr '\n' ';')
  if [ $rc -ne 0 ]; then echo "PLANT $p CAUGHT (red: $red)"; else echo "PLANT $p NOT CAUGHT"; fi
  grep -m3 -E '^   |^  LJ' "$work/$p/gate.log" | cut -c1-200
done
