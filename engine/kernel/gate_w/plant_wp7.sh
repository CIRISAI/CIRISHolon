#!/usr/bin/env bash
# SPEC_S1X amendment 8 WP7: the referee's kernel mode on Rust's ln in place of ln_fdlibm (W_PLANT=WP7). Its pins and call files
# are written to the scratch directory; gatew.mjs on the true kernel against them must turn XW1 red. The unplanted build is
# restored at the end.
# usage: plant_wp7.sh <target_dir> <tables_dir> <scratch_dir>
set -uo pipefail
T="$1"; TB="$2"; S="$3"; HERE="$(cd "$(dirname "$0")" && pwd)"; E="$(cd "$HERE/../.." && pwd)"
bld() { (cd "$E" && env W_PLANT="$1" RUSTC_WRAPPER= CARGO_TARGET_DIR="$T" CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo build -q --release -p holon-kernel-ref --example pinw 2>/dev/null); }
rm -rf "${S:?}/wp7"; mkdir -p "$S/wp7"
bld WP7 && "$T/release/examples/pinw" "$TB" "$S/wp7" > /dev/null 2>&1
out=$(node "$HERE/../gatew.mjs" "$TB" --pins "$S/wp7/pinsw.json" --calls "$S/wp7/w_calls" --no-xw5 2>&1); rc=$?
echo "$out" | grep -E "^XW1 w-|GATEW"
bld ""
if [ $rc != 0 ]; then echo "WP7 CAUGHT"; else echo "WP7 MISSED"; exit 1; fi
