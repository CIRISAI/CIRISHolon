#!/usr/bin/env bash
# SPEC_GOLDWORM section 10: build lane GW's device unit (gw.cu) from kernel.wasm. Translate with --gw, compile with amendment 3's
# compiler and -fmad=false -ftz=false -prec-div=true -prec-sqrt=true, gate the PTX (the f32 clause), log digests and versions.
# Called by build.sh for unit gw. usage: build_gw_unit.sh <kernel.wasm> <roots> <outdir> [plant: GWP5|GWP6|GWP8|GWP11]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WASM="$1"; ROOTS="$2"; OUT="$3"; PLANT="${4:-}"
FMAD=false; FTZ=false; TPLANT=""
case "$PLANT" in GWP5) FMAD=true; TPLANT=GWP5;; GWP6) FTZ=true;; GWP8|GWP11) TPLANT=$PLANT;; "") ;; *) echo "unknown gw plant $PLANT"; exit 2;; esac
mkdir -p "$OUT/keep"
node "$HERE/translate.mjs" "$WASM" "$OUT/gw_leaves.cuh" "$ROOTS" --gw ${TPLANT:+--plant $TPLANT} > "$OUT/translate.log"
LEAVES_SHA=$(sha256sum "$OUT/gw_leaves.cuh" | cut -d' ' -f1)
HEADGW=$(wasm-tools print "$WASM" | sed -nE 's/^  \(global \$HEADGW \(;[0-9]+;\) i32 i32.const ([0-9]+)\)$/\1/p')
[ -n "$HEADGW" ] || { echo "no \$HEADGW in $WASM"; exit 2; }
cp "$HERE/gw.cu" "$OUT/"
FLAGS="-O3 -fmad=$FMAD -ftz=$FTZ -prec-div=true -prec-sqrt=true -arch=sm_89 -Xcompiler -fno-fast-math,-ffp-contract=off"
cd "$OUT"
nvcc $FLAGS -DGW_HEADGW=${HEADGW}u -Xptxas -v --keep --keep-dir keep -o gw gw.cu > nvcc.log 2>&1 || { cat nvcc.log; exit 1; }
cp keep/gw.ptx gw.ptx
# the PTX gate's f32 clause (SPEC_GOLDWORM section 10): every f32 add, sub, mul, div, sqrt carries .rn and no .ftz; banned anywhere:
# floating-point fma or mad, any .approx, any .ftz on a float instruction, any rcp without .rn; rcp.rn.f32 allowed and counted only
# where the kernel's text divides the constant 1.0 (div_one_sites); integer mad.lo and mad.hi allowed and counted.
F32='^\s*(add|sub|mul|div|sqrt)(\.[a-z0-9]+)*\.f32'
n_f32=$(grep -cE "$F32" gw.ptx || true)
bad_rn=$(grep -E "$F32" gw.ptx | grep -vcE '^\s*(add|sub|mul|div|sqrt)\.rn\.f32' || true)
n_ftz=$(grep -cE '^\s*[a-z]+(\.[a-z0-9]+)*\.ftz(\.[a-z0-9]+)*\.f(16|32|64)' gw.ptx || true)
all_op=$(grep -oE '\b(fma|mad|rcp)\.[a-z0-9.]+|\.approx' gw.ptx || true)
n_madint=$(echo "$all_op" | grep -cE '^mad\.(lo|hi)\.(s|u)(16|32|64)$' || true)
n_rcprn=$(echo "$all_op" | grep -cE '^rcp\.rn\.f32$' || true)
div_one=$(grep -oE '^div_one_sites=[0-9]+' translate.log | cut -d= -f2 | awk '{s+=$1} END {print s+0}')
bad_op=$(echo "$all_op" | grep -vE '^mad\.(lo|hi)\.(s|u)(16|32|64)$|^rcp\.rn\.f32$' | grep -c . || true)
[ "$n_rcprn" != 0 ] && [ "$div_one" = 0 ] && bad_op=$((bad_op + n_rcprn))
ptx_gate=GREEN; { [ "$bad_rn" != 0 ] || [ "$bad_op" != 0 ] || [ "$n_ftz" != 0 ]; } && ptx_gate=RED
{
  echo "unit=gw"
  echo "plant=${PLANT:-none}"
  echo "nvcc_flags=$FLAGS -DGW_HEADGW=${HEADGW}u"
  echo "wasm_sha256=$(sha256sum "$WASM" | cut -d' ' -f1)"
  echo "leaves_sha256=$LEAVES_SHA"
  echo "ptx_sha256=$(sha256sum gw.ptx | cut -d' ' -f1)"
  echo "bin_sha256=$(sha256sum gw | cut -d' ' -f1)"
  echo "nvcc=$(nvcc --version | tail -2 | tr '\n' ' ')"
  echo "driver=$(nvidia-smi --query-gpu=driver_version --format=csv,noheader | head -1)"
  echo "ptx_f32_arith=$n_f32 ptx_f32_without_rn=$bad_rn ptx_float_ftz=$n_ftz ptx_fma_mad_rcp_approx=$bad_op"
  echo "ptx_allowed: int_mad_lo_hi=$n_madint rcp_rn_f32=$n_rcprn div_one_sites=$div_one"
  echo "ptx_forms: $(echo "$all_op" | grep . | sort | uniq -c | awk '{printf "%s %s; ", $2, $1}')"
  echo "ptx_gate=$ptx_gate"
  cat translate.log
} > build.log
cat build.log
