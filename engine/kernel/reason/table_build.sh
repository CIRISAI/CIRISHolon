#!/usr/bin/env bash
# REASON R44, KW: the native tests of holon-count-wasm, the native example, and the two WebAssembly builds (plain, and
# with -C target-feature=+simd128), one slot an item.
#   table_build.sh <target dir> <out dir>
# Out: count_plain.wasm, count_simd128.wasm, native_table (built for this processor, as KN's speeds were read).
set -euo pipefail
T="${1:?target dir}"; O="${2:?out dir}"
cd "$(dirname "$0")/../.."
S=/home/user/sched/bin/slot; [ -x "$S" ] || S=env
C="env RUSTC_WRAPPER= CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0"
mkdir -p "$O"
echo "== native tests"
SLOTS=2 $S $C CARGO_TARGET_DIR="$T" cargo test --release -p holon-count-wasm --test count -- --test-threads=1
echo "== native example"
SLOTS=2 $S $C RUSTFLAGS="-C target-cpu=native" CARGO_TARGET_DIR="$T/native" cargo build --release -p holon-count-wasm --example native_table
cp "$T/native/release/examples/native_table" "$O/native_table"
W=wasm32-unknown-unknown
echo "== wasm plain"
SLOTS=2 $S $C CARGO_PROFILE_RELEASE_DEBUG=false CARGO_TARGET_DIR="$T/wplain" cargo build --release -p holon-count-wasm --lib --target $W
cp "$T/wplain/$W/release/holon_count_wasm.wasm" "$O/count_plain.wasm"
echo "== wasm simd128"
SLOTS=2 $S $C CARGO_PROFILE_RELEASE_DEBUG=false RUSTFLAGS="-C target-feature=+simd128" CARGO_TARGET_DIR="$T/wsimd" cargo build --release -p holon-count-wasm --lib --target $W
cp "$T/wsimd/$W/release/holon_count_wasm.wasm" "$O/count_simd128.wasm"
sha256sum "$O"/count_*.wasm "$O/native_table"; wc -c "$O"/count_*.wasm
