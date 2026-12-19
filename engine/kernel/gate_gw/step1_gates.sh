#!/usr/bin/env bash
# Lane GW, step 1 (SPEC_GOLDWORM section 17): build the referee, run GW0, GW2, GW-RD, GW-SM (referee half), then every
# step-1 plant on a copy, each of which must turn its gate red. Logs to gate_gw/logs/. Run through the scheduler.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
ENGINE="$(cd "$HERE/../.." && pwd)"
T="${CARGO_TARGET_DIR:?}"
TP="${T}-plant"
LOGS="$HERE/logs"
SCR="${GW_SCRATCH:-/home/emoore/CIRISHolon/.claude/gw-scratch}"
mkdir -p "$LOGS" "$SCR"
cd "$ENGINE" || exit 2
fail=0
cargo build --release -p holon-kernel-ref --example gategw_ref --example gwcore --example pingw 2>&1 | grep -v '^ *Compiling' | tail -5
BINS=("$T/release/examples/gategw_ref" "$T/release/examples/gwcore" "$T/release/examples/pingw")
bash "$HERE/gw0.sh" "$ENGINE/vendor/trace_engine" "$SCR/ratchet_d60123e7/experiments/trace_engine" "${BINS[@]}" > "$LOGS/gw0.log" 2>&1 || fail=1
tail -1 "$LOGS/gw0.log"
"$T/release/examples/gategw_ref" > "$LOGS/gategw_ref.log" 2>&1 || fail=1
grep -E '^(GW2|GW-RD|GW-SM|count|paper|check|step 1)' "$LOGS/gategw_ref.log" | grep -v ' row' 
# plants: each must turn its gate red
P="$SCR/plants"; rm -rf "${P:?}"; mkdir -p "$P"
plant_vendor() { # name, sed expression
  cp -r "$ENGINE/vendor/trace_engine" "$P/$1"; sed -i "$2" "$P/$1/src/lib.rs"
  if cmp -s "$ENGINE/vendor/trace_engine/src/lib.rs" "$P/$1/src/lib.rs"; then echo "PLANT $1 NOT APPLIED"; fail=1; return; fi
  if bash "$HERE/gw0.sh" "$P/$1" "$SCR/ratchet_d60123e7/experiments/trace_engine" > "$LOGS/plant_$1_gw0.log" 2>&1; then
    echo "PLANT $1 MISSED by GW0"; fail=1; else echo "plant $1 caught by GW0: $(grep -c 'RED row' "$LOGS/plant_$1_gw0.log") red rows"; fi
}
plant_vendor GWP1r 's/0xBF58476D1CE4E5B9/0xBF58476D1CE4E5B8/'
plant_vendor GWP10 's/    for i in 0..a.len() {/    for i in (0..a.len()).rev() {/'
plant_ref() { # name, the gate line that must read RED
  CARGO_TARGET_DIR="$TP" GW_PLANT="$1" cargo build --release -p holon-kernel-ref --example gategw_ref 2>&1 | grep -v '^ *Compiling' | tail -3
  "$TP/release/examples/gategw_ref" > "$LOGS/plant_$1.log" 2>&1
  if grep -q "^$2 RED" "$LOGS/plant_$1.log"; then echo "plant $1 caught by $2: $(grep "^$2 RED" "$LOGS/plant_$1.log")"; else echo "PLANT $1 MISSED by $2"; fail=1; fi
}
plant_ref GWP13 GW2
plant_ref GWP12r GW-RD
if [ "$fail" = 0 ]; then echo "step 1 gates green, every plant caught"; else echo "step 1 RED"; exit 1; fi
