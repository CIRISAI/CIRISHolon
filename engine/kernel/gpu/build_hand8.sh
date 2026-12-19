#!/bin/sh
# Build the HAND-8 device server gpu/hand8_points (SPEC_HAND6_DRIVE_AMEND3) on the register layout's second form
# (SPEC_HAND5_GPU_AMEND1, H5_LAYOUT_REG2), with the device contract's flags, into gpu/build_h6 (or the given directory).
# usage: gpu/build_hand6.sh [outdir]
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="${1:-$HERE/build_h8}"
WASM="$HERE/../kernel_h8.wasm"
mkdir -p "$OUT/keep" "$OUT/build"
node "$HERE/translate_h5.mjs" "$WASM" "$OUT" --inline-max 400 > "$OUT/translate.log"
cp "$OUT/h5dev.cuh" "$OUT/build/"
cp "$HERE/hand8_points.cu" "$HERE/h5rt.cuh" "$HERE/hand5_reg.cuh" "$HERE/hand8_reg2.cuh" "$OUT/"
FLAGS="-O3 -arch=sm_89 -fmad=false -prec-div=true -prec-sqrt=true -ftz=false -Xcompiler -fno-fast-math,-ffp-contract=off"
LAYOUT="-DH5_LAYOUT_REG2 -DH5_W499_BYTES=8 -DH5_W500_BYTES=0x200"
cd "$OUT"
{ echo "nvcc_flags=$FLAGS"; echo "layout=hand5_native reg2"; echo "inline_max=400"; echo "wasm_sha256=$(sha256sum "$WASM" | cut -d' ' -f1)"; nvcc --version | tail -1; } > build.log
nvcc $FLAGS $LAYOUT --keep --keep-dir keep -Xptxas -v -o hand8_points hand8_points.cu >> build.log 2>&1 || { tail -40 build.log; exit 1; }
cp keep/hand8_points.ptx hand8_points.ptx
grep -E 'spill' build.log | sort | uniq -c
