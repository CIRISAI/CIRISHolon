#!/usr/bin/env bash
# SPEC_S1X amendment 8 step 2's plants: WP8 (the referee's platform mode re-associating interp_cubic's first coefficient; XW2 (a)
# must turn red) and WP15 (one format width in the XW2 (b) printer; XW2 (b) must turn red). Each plant is compiled in by W_PLANT;
# the unplanted build is restored at the end.
# usage: plants_step2.sh <target_dir> <tables_dir> <scratch_dir>
set -uo pipefail
T="$1"; TB="$2"; S="$3"; HERE="$(cd "$(dirname "$0")" && pwd)"; E="$(cd "$HERE/../.." && pwd)"
bld() { (cd "$E" && env W_PLANT="$1" RUSTC_WRAPPER= CARGO_TARGET_DIR="$T" CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo build -q --release -p holon-kernel-ref --example gatew_ref 2>/dev/null); }
red=0
bld WP8; out=$("$T/release/examples/gatew_ref" a "$TB" "$HERE/.." 2>&1); echo "$out" | grep -E "^XW2\(a\) (w-|GREEN|RED)"
if echo "$out" | grep -q "^XW2(a) RED"; then echo "WP8 CAUGHT"; else echo "WP8 MISSED"; red=1; fi
bld WP15; out=$(bash "$HERE/xw2b.sh" "$T" "$S/wp15" 2>&1); echo "$out" | grep -E "^XW2\(b\) (FRAME|GREEN|RED)"
if echo "$out" | grep -q "^XW2(b) RED"; then echo "WP15 CAUGHT"; else echo "WP15 MISSED"; red=1; fi
bld ""
exit $red
