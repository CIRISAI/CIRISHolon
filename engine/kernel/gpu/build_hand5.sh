#!/bin/sh
# Build the GPU form of the HAND-5 point: gpu/translate_h5.mjs on kernel_h5.wasm into a build directory of its own
# (default gpu/build_h5), then hand5_gpu.cu with HAND-1's device flags (gpu/build_hand1.sh), and the host survey h5host.
# usage: gpu/build_hand5.sh [outdir] [--wasm path] [--host-only] [--no-host]
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/build_h5"
if [ $# -gt 0 ] && [ "${1#--}" = "$1" ]; then OUT="$1"; shift; fi
WASM="$HERE/../kernel_h5.wasm"
HOST=1; DEV=1
while [ $# -gt 0 ]; do
  case "$1" in
    --wasm) WASM="$2"; shift 2;;
    --host-only) DEV=0; shift;;
    --no-host) HOST=0; shift;;
    *) echo "unknown $1" >&2; exit 2;;
  esac
done
mkdir -p "$OUT/keep" "$OUT/build"
node "$HERE/translate_h5.mjs" "$WASM" "$OUT" --inline-max "${H5GPU_INLINE_MAX:-400}" > "$OUT/translate.log"
FLAGS="-O3 -arch=sm_89 -fmad=false -prec-div=true -prec-sqrt=true -ftz=false -Xcompiler -fno-fast-math,-ffp-contract=off"
# H5_LAYOUT=reg: the register layout (SPEC_HAND5_GPU_AMEND1) in place of the translated exports
LAYOUT_DEF=""; [ "${H5_LAYOUT:-}" = reg ] && LAYOUT_DEF="-DH5_LAYOUT_REG"
# H5_LAYOUT=reg2: the second form (the parts and masses by hand too; an instance keeps only H5_OUT and H5_STATUS)
[ "${H5_LAYOUT:-}" = reg2 ] && LAYOUT_DEF="-DH5_LAYOUT_REG2 -DH5_W499_BYTES=8 -DH5_W500_BYTES=0x200"
cp "$HERE/hand5_gpu.cu" "$HERE/hand5_native.cuh" "$HERE/h5rt.cuh" "$HERE/h5host.cpp" "$HERE/h5rules_host.cpp" "$HERE/hand5_reg.cuh" "$HERE/hand5_reg2.cuh" "$OUT/"
[ -f "$HERE/hand5_rules.cu" ] && cp "$HERE/hand5_rules.cu" "$HERE/hand5_rules.cuh" "$OUT/"
cp "$OUT/h5dev.cuh" "$OUT/build/"
cd "$OUT"
if [ "$HOST" = 1 ]; then
  g++ -O2 -ffp-contract=off -fno-fast-math -DH5_HOST $LAYOUT_DEF -DH5_W499_BYTES=0x10000 -DH5_W500_BYTES=0x10000 -x c++ h5host.cpp -o h5host
  [ -f h5rules_host.cpp ] && g++ -O2 -ffp-contract=off -fno-fast-math -DH5_HOST $LAYOUT_DEF -x c++ h5rules_host.cpp -o h5rules_host
fi
if [ "$DEV" = 1 ]; then
  {
    echo "nvcc_flags=$FLAGS"
    echo "layout=hand5_native${H5_LAYOUT:+ $H5_LAYOUT}"
    echo "inline_max=${H5GPU_INLINE_MAX:-400}"
    echo "wasm_sha256=$(sha256sum "$WASM" | cut -d' ' -f1)"
    nvcc --version | tail -1
  } > build.log
  nvcc $FLAGS $LAYOUT_DEF --keep --keep-dir keep -Xptxas -v -o hand5_gpu hand5_gpu.cu >> build.log 2>&1 || { tail -40 build.log; exit 1; }
  cp keep/hand5_gpu.ptx hand5_gpu.ptx
  grep -E 'kh5_items|spill|Used' build.log | head -20
fi
# the batched driver's device side (SPEC_HAND5_DRIVE_AMEND3), with the same flags: RULES=1 gpu/build_hand5.sh
if [ "${RULES:-0}" = 1 ]; then
  echo "nvcc_flags=$FLAGS" > build_rules.log
  echo "wasm_sha256=$(sha256sum "$WASM" | cut -d' ' -f1)" >> build_rules.log
  nvcc $FLAGS $LAYOUT_DEF --keep --keep-dir keep -Xptxas -v -o hand5_rules hand5_rules.cu >> build_rules.log 2>&1 || { tail -40 build_rules.log; exit 1; }
  cp keep/hand5_rules.ptx hand5_rules.ptx
  grep -E 'spill' build_rules.log | sort | uniq -c | head
fi
