#!/bin/sh
# Build the native GPU form of the HAND-1 point (stage B deliverable B5).
# Calls the unmodified gpu/translate.mjs into a build directory of its own (default gpu/build_hand1),
# then compiles hand1_gpu.cu with the exact contract flags of gpu/build.sh.
# usage: gpu/build_hand1.sh [outdir] [--wasm path]
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/build_hand1"
if [ $# -gt 0 ] && [ "${1#--}" = "$1" ]; then OUT="$1"; shift; fi
WASM="$HERE/../kernel.wasm"
while [ $# -gt 0 ]; do
  case "$1" in
    --wasm) WASM="$2"; shift 2;;
    *) echo "unknown $1" >&2; exit 2;;
  esac
done
mkdir -p "$OUT/keep" "$OUT/build"
node "$HERE/translate.mjs" "$WASM" "$OUT" --inline-max "${H1GPU_INLINE_MAX:-0}" > "$OUT/translate.log"
FLAGS="-O3 -arch=sm_89 -fmad=false -prec-div=true -prec-sqrt=true -ftz=false -Xcompiler -fno-fast-math,-ffp-contract=off"
cp "$HERE/hand1_gpu.cu" "$HERE/hand1_native.cuh" "$HERE/l2rt.cuh" "$OUT/"
cp "$OUT/l2dev.cuh" "$OUT/l2const.cuh" "$OUT/build/"
{
  echo "nvcc_flags=$FLAGS"
  echo "layout=hand1_native"
  echo "inline_max=${H1GPU_INLINE_MAX:-0}"
  echo "wasm_sha256=$(sha256sum "$WASM" | cut -d' ' -f1)"
  nvcc --version | tail -1
} > "$OUT/build.log"
cd "$OUT"
nvcc $FLAGS --keep --keep-dir keep -Xptxas -v -o hand1_gpu hand1_gpu.cu >> build.log 2>&1 || { tail -40 build.log; exit 1; }
cp keep/hand1_gpu.ptx hand1_gpu.ptx
grep -E 'Function properties|spill|Used' build.log | head -40
