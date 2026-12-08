#!/usr/bin/env bash
# SPEC_S1X plants of step 2: XP15 (the referee, platform mode, calling the kernel's sine in rot: XG2(a) must go red), XP16 (a frozen
# source file with one character changed: XG2(a)'s digest must go red), XP19b (one character of one VALUES line changed in the
# reproduction: XG3(0) must go red). Each must be caught. usage: plants_step2.sh <plant_target_dir> <xg3_0 outdir> <unplanted target_dir>
set -uo pipefail
PT="$1"; X="$2"; T="$3"
HERE="$(cd "$(dirname "$0")" && pwd)"; ENGINE="$(cd "$HERE/../.." && pwd)"
SCR="$(mktemp -d "$PT/plantsXXXX")"
caught=0; missed=0
verdict() { if [ "$2" != 0 ]; then echo "PLANT $1: CAUGHT ($3)"; caught=$((caught+1)); else echo "PLANT $1: MISSED ($3)"; missed=$((missed+1)); fi; }
# XP15
( cd "$ENGINE" && S1X_PLANT=XP15 RUSTC_WRAPPER= CARGO_TARGET_DIR="$PT" CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo build -q --release -p holon-kernel-ref --example gatex_ref 2>/dev/null )
out=$("$PT/release/examples/gatex_ref" 2>&1); rc=$?
verdict XP15 $rc "$(echo "$out" | grep -E '^XG2\(a\) (GREEN|RED)' | cut -c1-160); plant line: $(echo "$out" | head -1)"
# XP16: one character of src/drift.rs changed in a copy of the frozen crate
cp -r "$ENGINE/kernel/frozen/drift1" "$SCR/drift1"
sed -i '0,/instrument/s//instrumenT/' "$SCR/drift1/src/drift.rs"
out=$(cd "$ENGINE" && "$T/release/examples/gatex_ref" --frozen-dir "$SCR/drift1" 2>&1); rc=$?
verdict XP16 $rc "$(echo "$out" | grep -E 'DIGEST src/drift.rs' | sed 's/ (10559da8.*)//' ) / $(echo "$out" | grep -E '^XG2\(a\) (GREEN|RED)' | cut -c1-80)"
# XP19b: one character of one VALUES line of the reproduction changed
cp "$X/platform_modes_L32.vb" "$SCR/x.vb"
sed -i '0,/^VALUES (ii)/s/e-/E-/' "$SCR/x.vb"
cmp -s "$X/banked_modes_L32.vb" "$SCR/x.vb"; rc=$?
verdict XP19b $rc "cmp of the banked modes_L32 VALUES/BRANCH lines against the edited reproduction"
rm -rf "$SCR"
echo "plants step 2: $caught caught, $missed missed"
[ $missed = 0 ]
