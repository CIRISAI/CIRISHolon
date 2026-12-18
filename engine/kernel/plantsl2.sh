#!/bin/bash
# The kernel-side plants of SPEC_L2 section 10: each a one-line change to a copy of the fragments, built and run
# against the gate it must turn red. Prints one PLANT line each: CAUGHT when the named gate is red.
# usage: plantsl2.sh [LP1 LP2 ...]   (default: LP1 LP2 LP3 LP4 LP5 LP6 LP9 LP12a LP12b; LP7, LP8, LP16, LP17 act on the
# referee and run through gatel2_ref; LP10, LP11 through gatel2_record.mjs; LP13 through gatel2_speed.mjs)
set -u
cd "$(dirname "$0")"
here=$(pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
list=("$@")
[ ${#list[@]} -eq 0 ] && list=(LP1 LP2 LP3 LP4 LP5 LP6 LP9 LP12a LP12b)

plant_src() { # $1 name -> writes $work/$1/src with the change; prints the description
  local d="$work/$1/src"; mkdir -p "$d"; cp src/*.wat "$d/"
  local f="$d/c0_beat2.wat"
  case $1 in
    LP1) sed -i 's/(f64.mul (f64.const 0.5) (call $b2_N))/(f64.mul (f64.const 0.5) (f64.convert_i32_s (local.get $ng)))/' "$f";;
    LP2) sed -i 's/(i32.le_s (local.get $d) (i32.const 0))/(i32.lt_s (local.get $d) (i32.const 0))/' "$f";;
    LP3) sed -i 's/(f64.sub (local.get $p1r) (local.get $m1r))/(f64.sub (local.get $m1r) (local.get $p1r))/' "$f";;
    LP4) sed -i '1220s/(local.get $r)) (local.get $r)))/(local.get $r)) (f64.const 1.0)))/' "$f";;
    LP5) sed -i 's/(i32.rem_u (local.get $off) (local.get $n))/(i32.rem_u (i32.add (local.get $off) (i32.const 1)) (local.get $n))/' "$f";;
    LP6) sed -i 's/(then (return (f64.sub (global.get $L2_PI) (f64.sub (local.get $z) (global.get $L2_PILO))))))/(then (return (f64.sub (global.get $L2_PI) (local.get $z)))))/' "$f";;
    LP9) sed -i 's/(f64.ceil (f64.div/(f64.floor (f64.div/' "$f";;
    LP12a) echo '(import "env" "sin" (func $env_sin (param f64) (result f64)))' > "$d/000_import.wat";;
    LP12b) echo '(func $b2_dead_grow (result i32) (memory.grow (i32.const 1)))' >> "$f";;
    LP16k) sed -i 's/(f64.sqrt (f64.mul (f64.sub (f64.const 1.0) (local.get $x)) (f64.add (f64.const 1.0) (local.get $x))))))/(f64.sqrt (f64.sub (f64.const 1.0) (local.get $x)))))/' "$f";;
    *) echo "unknown plant $1" >&2; return 1;;
  esac
  if cmp -s "$f" src/c0_beat2.wat && [ "$1" != LP12a ]; then echo "  $1: the change did not apply" >&2; return 1; fi
}

for p in "${list[@]}"; do
  plant_src "$p" || { echo "PLANT $p NOT APPLIED"; continue; }
  out="$work/$p/k.wasm"
  if ! ./build.sh "$work/$p/src" "$out" > "$work/$p/build.log" 2>&1; then
    echo "PLANT $p CAUGHT (L2G4: the planted module does not build/validate: $(grep -m1 -i 'error' "$work/$p/build.log"))"
    continue
  fi
  case $p in
    LP12a|LP12b)
      grows=$(wasm-tools print "$out" | grep -c 'memory.grow' || true)
      node gatel2.mjs "$out" --only trig > "$work/$p/gate.log" 2>&1; rc=$?
      if [ $rc -ne 0 ] || [ "$grows" -ne 0 ]; then echo "PLANT $p CAUGHT (L2G4: memory.grow $grows; $(grep -m1 'L2G4' "$work/$p/gate.log"))"; else echo "PLANT $p NOT CAUGHT"; fi;;
    *)
      node gatel2.mjs "$out" > "$work/$p/gate.log" 2>&1; rc=$?
      red=$(grep -E '^L2G1 .* FAIL' "$work/$p/gate.log" | awk '{print $2}' | tr '\n' ' ')
      if [ $rc -ne 0 ]; then echo "PLANT $p CAUGHT (L2G1 red on: $red)"; grep "failing" "$work/$p/gate.log"; else echo "PLANT $p NOT CAUGHT"; fi;;
  esac
done
