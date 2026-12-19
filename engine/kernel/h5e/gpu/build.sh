#!/bin/sh
# Build the HAND-5 electron tier on the GPU (SPEC_HAND5_ELECTRON section 8): translate kernel_h5e.wasm with this tier's
# roots, then nvcc with lane L2's flags (SPEC_L2_AMEND1 section 2). Forked from hand1/kernel-lane f6db6910 gpu/build.sh.
# usage: h5e/gpu/build.sh [outdir] [--plant GP2|GP7] [--wasm path]   (default outdir h5e/gpu/build)
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/build"; if [ $# -gt 0 ] && [ "${1#--}" = "$1" ]; then OUT="$1"; shift; fi
PLANT=""; WASM="$HERE/../../kernel_h5e.wasm"; FMAD=false; DEFS=""
while [ $# -gt 0 ]; do
  case "$1" in
    --plant) PLANT="$2"; shift 2;;
    --wasm) WASM="$2"; shift 2;;
    *) echo "unknown $1" >&2; exit 2;;
  esac
done
mkdir -p "$OUT/keep" "$OUT/build"
case "$PLANT" in
  GP2) FMAD=true;;
  GP7) DEFS="$DEFS -DPLANT_GP7";;
esac
node "$HERE/translate.mjs" "$WASM" "$OUT/build" ${PLANT:+--plant $PLANT} --inline-max 0 > "$OUT/translate.log"
FLAGS="-O3 -arch=sm_89 -fmad=$FMAD -prec-div=true -prec-sqrt=true -ftz=false -Xcompiler -fno-fast-math,-ffp-contract=off"
cp "$HERE/h5egpu.cu" "$HERE/h5ert.cuh" "$OUT/"
{
  echo "nvcc_flags=$FLAGS $DEFS"
  echo "plant=${PLANT:-none}"
  echo "wasm_sha256=$(sha256sum "$WASM" | cut -d' ' -f1)"
  nvcc --version | tail -1
} > "$OUT/build.log"
cd "$OUT"
nvcc $FLAGS $DEFS --keep --keep-dir keep -Xptxas -v -o h5egpu h5egpu.cu >> build.log 2>&1 || { tail -40 build.log; exit 1; }
cp keep/h5egpu.ptx h5egpu.ptx
grep -E 'Function properties|spill|Used' build.log | head -40
sha256sum h5egpu | cut -d' ' -f1 | sed 's/^/h5egpu_sha256=/'
