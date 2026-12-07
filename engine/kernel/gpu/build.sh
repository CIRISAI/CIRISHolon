#!/bin/sh
# Build the GPU kernel (SPEC_L2_AMEND1 section 2): translate kernel.wasm, then nvcc with the contract's flags.
# usage: gpu/build.sh [outdir] [--plant NAME] [--wasm path]   (default outdir gpu/build; the flags are logged to <outdir>/build.log)
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/build"; if [ $# -gt 0 ] && [ "${1#--}" = "$1" ]; then OUT="$1"; shift; fi
PLANT=""; WASM="$HERE/../kernel.wasm"; FMAD=false; DEFS="${L2GPU_DEFS:-}"
while [ $# -gt 0 ]; do
  case "$1" in
    --plant) PLANT="$2"; shift 2;;
    --wasm) WASM="$2"; shift 2;;
    *) echo "unknown $1" >&2; exit 2;;
  esac
done
mkdir -p "$OUT/keep"
case "$PLANT" in
  GP2) FMAD=true;;
  GP3) DEFS="$DEFS -DPLANT_GP3";;
  GP4) DEFS="$DEFS -DPLANT_GP4";;
  GP7) DEFS="$DEFS -DPLANT_GP7";;
esac
node "$HERE/translate.mjs" "$WASM" "$OUT" ${PLANT:+--plant $PLANT} --inline-max ${L2GPU_INLINE_MAX:-0} > "$OUT/translate.log"
FLAGS="-O3 -arch=sm_89 -fmad=$FMAD -prec-div=true -prec-sqrt=true -ftz=false -Xcompiler -fno-fast-math,-ffp-contract=off"
cp "$HERE/l2gpu.cu" "$HERE/l2rt.cuh" "$OUT/"; mkdir -p "$OUT/plants"; rm -f "$OUT"/plants/*; case "$PLANT" in GP3) cp "$HERE/plants/gp3.cuh" "$OUT/plants/";; GP4) cp "$HERE/plants/gp4.cuh" "$OUT/plants/";; esac
mkdir -p "$OUT/build"; cp "$OUT/l2dev.cuh" "$OUT/l2const.cuh" "$OUT/build/"
{
  echo "nvcc_flags=$FLAGS $DEFS"
  echo "plant=${PLANT:-none}"
  echo "inline_max=${L2GPU_INLINE_MAX:-0}"
  echo "wasm_sha256=$(sha256sum "$WASM" | cut -d' ' -f1)"
  nvcc --version | tail -1
} > "$OUT/build.log"
cd "$OUT"
nvcc $FLAGS $DEFS --keep --keep-dir keep -Xptxas -v -o l2gpu l2gpu.cu >> build.log 2>&1 || { tail -40 build.log; exit 1; }
cp keep/l2gpu.ptx l2gpu.ptx
grep -E 'Function properties|spill|Used' build.log | head -40
