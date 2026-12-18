#!/usr/bin/env bash
# SPEC_S1X amendment 2 (lane R) plants of step 1: XR-P8 (the referee's platform mode reducing the phase in integers: XR2 (a) red) and
# XR-P9 (one character of a frozen file changed: XR2 (a)'s digest red). usage: plants_r1.sh <plant_target> <target>
set -uo pipefail
PT="$1"; T="$2"
E="$(cd "$(dirname "$0")/../.." && pwd)"
SCR="$(mktemp -d "$PT/plantsrXXXX")"
missed=0
( cd "$E" && S1X_PLANT=XR-P8 RUSTC_WRAPPER= CARGO_TARGET_DIR="$PT" CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo build -q --release -p holon-kernel-ref --example gater_ref 2>/dev/null )
out=$(cd "$E" && "$PT/release/examples/gater_ref"); rc=$?
echo "PLANT XR-P8: $( [ $rc != 0 ] && echo CAUGHT || echo MISSED ) ($(echo "$out" | grep -E '^XR2\(a\) (block|read|GREEN|RED)' | tr '\n' ' ' | cut -c1-200))"; [ $rc != 0 ] || missed=1
cp -r "$E/kernel/frozen/moving_read1" "$SCR/mr1"; sed -i '0,/instrument/s//instrumenT/' "$SCR/mr1/src/moving_read.rs"
out=$(cd "$E" && "$T/release/examples/gater_ref" --frozen-dir "$SCR/mr1"); rc=$?
echo "PLANT XR-P9: $( [ $rc != 0 ] && echo CAUGHT || echo MISSED ) ($(echo "$out" | grep -E 'DIFFERS|^XR2\(a\) (GREEN|RED)' | tr '\n' ' ' | cut -c1-200))"; [ $rc != 0 ] || missed=1
rm -rf "${SCR:?}"
exit $missed
