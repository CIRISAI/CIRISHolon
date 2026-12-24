#!/usr/bin/env bash
# REASON R33: the native tests of holon-reason-wasm, the native probabilities of arms (a) and (b) on seed 9, and the
# two WebAssembly builds (plain, and with -C target-feature=+simd128), one slot an item. Outputs in $T/out.
set -uo pipefail
cd /home/user/wt/wasmarm/engine
S="/home/user/sched/bin/slot"
T=/home/user/targets/wasmarm
C="env RUSTC_WRAPPER= CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0"
echo "== native tests"; SLOTS=2 $S $C CARGO_TARGET_DIR=$T cargo test --release -p holon-reason-wasm -- --test-threads=1; echo "rc $?"
echo "== native example build"; SLOTS=2 $S $C CARGO_TARGET_DIR=$T cargo build --release -p holon-reason-wasm --example native_probs; echo "rc $?"
for a in a b; do
  f=/home/user/runs/explore/arm_$a.s9.1500.bin
  [ -f "$f" ] && { echo "== native probs $a"; SLOTS=2 $S $T/release/examples/native_probs $a "$f" /home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin $T/out/native_$a.hrp; echo "rc $?"; }
done
echo "== wasm plain"; SLOTS=2 $S $C CARGO_PROFILE_RELEASE_DEBUG=false CARGO_TARGET_DIR=$T/wplain cargo build --release -p holon-reason-wasm --lib --target wasm32-unknown-unknown; echo "rc $?"
cp $T/wplain/wasm32-unknown-unknown/release/holon_reason_wasm.wasm $T/out/arm_plain.wasm
echo "== wasm simd128"; SLOTS=2 $S $C CARGO_PROFILE_RELEASE_DEBUG=false RUSTFLAGS="-C target-feature=+simd128" CARGO_TARGET_DIR=$T/wsimd cargo build --release -p holon-reason-wasm --lib --target wasm32-unknown-unknown; echo "rc $?"
cp $T/wsimd/wasm32-unknown-unknown/release/holon_reason_wasm.wasm $T/out/arm_simd128.wasm
sha256sum $T/out/*.wasm
