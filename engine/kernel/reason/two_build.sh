#!/usr/bin/env bash
# REASON R50, KF: what row KF adds to table_build.sh's outputs: the native tests of the two files' reader
# (holon-count-wasm, src/two.rs) and the native example native_two; table_build.sh makes the two WebAssembly builds,
# which hold KW's exports and the kf_ exports in one module. With a third argument "tree", in place of those, the
# reader of KZ's two trees (feature "tree"): tree_plain.wasm, tree_simd128.wasm and native_two_tree.
#   two_build.sh <target dir> <out dir> [tree]
set -euo pipefail
T="${1:?target dir}"; O="${2:?out dir}"; TREE="${3:-}"
cd "$(dirname "$0")/../.."
S=/home/user/sched/bin/slot; [ -x "$S" ] || S=env
C="env RUSTC_WRAPPER= CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0"
W=wasm32-unknown-unknown
mkdir -p "$O"
if [ -z "$TREE" ]; then
  echo "== native tests"
  SLOTS=2 $S $C CARGO_TARGET_DIR="$T" cargo test --release -p holon-count-wasm --test two -- --test-threads=1
  echo "== native example"
  SLOTS=2 $S $C RUSTFLAGS="-C target-cpu=native" CARGO_TARGET_DIR="$T/native" cargo build --release -p holon-count-wasm --example native_two
  cp "$T/native/release/examples/native_two" "$O/native_two"
  sha256sum "$O/native_two"
  exit 0
fi
[ "$TREE" = tree ] || { echo "two_build.sh: $TREE is not tree"; exit 2; }
echo "== native example, tree"
SLOTS=2 $S $C RUSTFLAGS="-C target-cpu=native" CARGO_TARGET_DIR="$T/native" cargo build --release -p holon-count-wasm --features tree --example native_two
cp "$T/native/release/examples/native_two" "$O/native_two_tree"
echo "== wasm plain, tree"
SLOTS=2 $S $C CARGO_PROFILE_RELEASE_DEBUG=false CARGO_TARGET_DIR="$T/wplain" cargo build --release -p holon-count-wasm --features tree --lib --target $W
cp "$T/wplain/$W/release/holon_count_wasm.wasm" "$O/tree_plain.wasm"
echo "== wasm simd128, tree"
SLOTS=2 $S $C CARGO_PROFILE_RELEASE_DEBUG=false RUSTFLAGS="-C target-feature=+simd128" CARGO_TARGET_DIR="$T/wsimd" cargo build --release -p holon-count-wasm --features tree --lib --target $W
cp "$T/wsimd/$W/release/holon_count_wasm.wasm" "$O/tree_simd128.wasm"
sha256sum "$O"/tree_*.wasm "$O/native_two_tree"; wc -c "$O"/tree_*.wasm
