#!/usr/bin/env bash
# SPEC_S1X XP17: L1's cosine coefficient C1 moved by 1e-12 relative, in the fragment and the referee's kernel mode alike. It must turn
# XG2(b) red; XG1 (the planted kernel against the planted referee's pins) is expected to stay green, which shows the error is one the
# two share. usage: xp17.sh <plant_target_dir> <scratch_dir> <fns>
set -uo pipefail
PT="$1"; S="$2"; FNS="$3"
K="$(cd "$(dirname "$0")/.." && pwd)"; E="$(cd "$K/.." && pwd)"
mkdir -p "$S/src"
( cd "$E" && S1X_PLANT=XP17 RUSTC_WRAPPER= CARGO_TARGET_DIR="$PT" CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo build -q --release -p holon-kernel-ref --example gatex_tol --example pinx 2>/dev/null ) || { echo "XP17 build failed"; exit 1; }
out=$("$PT/release/examples/gatex_tol" --fns "$FNS"); rc=$?
echo "$out" | grep -E "plant|RED|GREEN" | grep -v " over the bar 0;" | cut -c1-220
if [ $rc != 0 ]; then echo "PLANT XP17: CAUGHT by XG2(b)"; else echo "PLANT XP17: MISSED by XG2(b)"; fi
"$PT/release/examples/pinx" --fns "$FNS" --kernel-dir "$S" 2>&1 | tail -1
node "$K/plantsx.mjs" XP17k "$S/pinsx.json" | tail -2
[ $rc != 0 ]
