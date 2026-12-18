#!/usr/bin/env bash
# SPEC_S1X section 5: build a device lane. Translate the kernel's leaves, compile with the one compiler and its flags,
# gate the emitted PTX (rule 1), log digests and versions.
# usage: build.sh <unit: step1|sxm|sxr|sxc|sxd|sxw> <kernel.wasm> <roots> <outdir> [--plant XP22|XP26|XR-P13|...|XC-P7|XC-P8|XD-P3|WP13]
# unit sxr (SPEC_S1X amendment 2, lane R): the leaves are translated with --slot (the slot row); roots with x0_op make XR0's gate build.
# units sxc, sxd (SPEC_S1X amendment 7, lanes C and D): translated with --slot --slot-base and each export's section-5 --slot-bytes.
# unit sxw (SPEC_S1X amendment 8, lane W): WALK at --slot-bytes 0xC20000, GRID, SOLVE and TAIL at 0x20000, both at --slot-base 0x4B60000.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
UNIT="$1"; WASM="$(realpath "$2")"; ROOTS="$3"; OUT="$(realpath -m "$4")"; shift 4
PLANT=""; [ "${1:-}" = "--plant" ] && PLANT="$2"
FMAD=false; { [ "$PLANT" = "XP22" ] || [ "$PLANT" = "XR-P13" ] || [ "$PLANT" = "XK-P9" ] || [ "$PLANT" = "XC-P7" ] || [ "$PLANT" = "XD-P3" ] || [ "$PLANT" = "WP13" ]; } && FMAD=true
DEFS=""; [ "$PLANT" = "XP25" ] && DEFS="-DPLANT_XP25"; [ "$PLANT" = "XR-P16" ] && DEFS="-DPLANT_XRP16"; [ "$PLANT" = "XC-P8" ] && DEFS="-DPLANT_XCP8"
case ",$ROOTS," in *,x0_op,*) DEFS="$DEFS -DSXR_X0";; esac
case ",$ROOTS," in *,xr_div,*) DEFS="$DEFS -DSXR_DIV";; esac
case ",$ROOTS," in *,sxr_kread_s,*) DEFS="$DEFS -DSXR_KREAD";; esac
case ",$ROOTS," in *,sxr_axis_s,*) DEFS="$DEFS -DSXR_AXIS";; esac
[ "$PLANT" = "XA-P6d" ] && DEFS="$DEFS -DPLANT_XAP6D"
SLOTARG=""; [ "$UNIT" = sxr ] && SLOTARG="--slot"
case ",$ROOTS," in *,sxm_r20,*) DEFS="$DEFS -DSXM_AMEND2";; esac
case ",$ROOTS," in *,sxm_r22_init,*) DEFS="$DEFS -DSXM_A22";; esac
mkdir -p "$OUT/keep"
TPLANT=""; case "$PLANT" in XP26) TPLANT=XP26;; XR-P15) TPLANT=XP26;; XR-P17|XR-P18|XR-P20|XR-P21|XR-P22) TPLANT=$PLANT;; esac
if [ "$UNIT" = sxc ]; then
  {
    node "$HERE/translate.mjs" "$WASM" "$OUT/sxc_rec_leaves.cuh"   sxc_rec     --slot --slot-base 0x38E0000 --slot-bytes 0x1000  ${TPLANT:+--plant $TPLANT}
    node "$HERE/translate.mjs" "$WASM" "$OUT/sxc_line_leaves.cuh"  sxc_line    --slot --slot-base 0x38E0000 --slot-bytes 0x4000  ${TPLANT:+--plant $TPLANT}
    node "$HERE/translate.mjs" "$WASM" "$OUT/sxc_pair_leaves.cuh"  sxc_pairsum --slot --slot-base 0x38E0000 --slot-bytes 0x6000  ${TPLANT:+--plant $TPLANT}
    node "$HERE/translate.mjs" "$WASM" "$OUT/sxc_chain_leaves.cuh" sxc_chain   --slot --slot-base 0x38E0000 --slot-bytes 0xCF000 ${TPLANT:+--plant $TPLANT}
  } > "$OUT/translate.log"
  LEAVES_SHA=$(cat "$OUT/sxc_rec_leaves.cuh" "$OUT/sxc_line_leaves.cuh" "$OUT/sxc_pair_leaves.cuh" "$OUT/sxc_chain_leaves.cuh" | sha256sum | cut -d' ' -f1)
elif [ "$UNIT" = sxw ]; then
  {
    node "$HERE/translate.mjs" "$WASM" "$OUT/sxw_walk_leaves.cuh"   sxw_walk                   --slot --slot-base 0x4B60000 --slot-bytes 0xC20000 ${TPLANT:+--plant $TPLANT}
    node "$HERE/translate.mjs" "$WASM" "$OUT/sxw_region_leaves.cuh" sxw_lnk,sxw_solve,sxw_tail --slot --slot-base 0x4B60000 --slot-bytes 0x20000  ${TPLANT:+--plant $TPLANT}
  } > "$OUT/translate.log"
  LEAVES_SHA=$(cat "$OUT/sxw_walk_leaves.cuh" "$OUT/sxw_region_leaves.cuh" | sha256sum | cut -d' ' -f1)
elif [ "$UNIT" = sxd ]; then
  node "$HERE/translate.mjs" "$WASM" "$OUT/sxd_leaves.cuh" "$ROOTS" --slot --slot-base 0x3AE0000 --slot-bytes 0x1000 ${TPLANT:+--plant $TPLANT} > "$OUT/translate.log"
  LEAVES_SHA=$(sha256sum "$OUT/sxd_leaves.cuh" | cut -d' ' -f1)
else
  node "$HERE/translate.mjs" "$WASM" "$OUT/${UNIT}_leaves.cuh" "$ROOTS" $SLOTARG ${TPLANT:+--plant $TPLANT} > "$OUT/translate.log"
  LEAVES_SHA=$(sha256sum "$OUT/${UNIT}_leaves.cuh" | cut -d' ' -f1)
fi
cp "$HERE/$UNIT.cu" "$OUT/"
FLAGS="-O3 -fmad=$FMAD -prec-div=true -prec-sqrt=true -arch=sm_89 -Xcompiler -fno-fast-math,-ffp-contract=off"
cd "$OUT"
nvcc $FLAGS $DEFS -Xptxas -v --keep --keep-dir keep -o "$UNIT" "$UNIT.cu" > nvcc.log 2>&1 || { cat nvcc.log; exit 1; }
cp "keep/$UNIT.ptx" "$UNIT.ptx"
# rule 1 (amendment 3): every f64 add/sub/mul/div/sqrt carries .rn. Banned anywhere: floating-point fma or mad, any .approx, rcp
# without .rn. Allowed and counted: integer mad.lo and mad.hi; rcp.rn.f64 only if the leaves divide the constant 1.0 (div_one_sites).
bad_rn=$(grep -E '^\s*(add|sub|mul|div|sqrt)(\.[a-z0-9]+)*\.f64' "$UNIT.ptx" | grep -vcE '^\s*(add|sub|mul|div|sqrt)\.rn\.f64' || true)
all_op=$(grep -oE '\b(fma|mad|rcp)\.[a-z0-9.]+|\.approx' "$UNIT.ptx" || true)
n_madint=$(echo "$all_op" | grep -cE '^mad\.(lo|hi)\.(s|u)(16|32|64)$' || true)
n_rcprn=$(echo "$all_op" | grep -cE '^rcp\.rn\.f64$' || true)
div_one=$(grep -oE '^div_one_sites=[0-9]+' "$OUT/translate.log" | cut -d= -f2 | awk '{s+=$1} END {print s+0}')
bad_op=$(echo "$all_op" | grep -vE '^mad\.(lo|hi)\.(s|u)(16|32|64)$|^rcp\.rn\.f64$' | grep -c . || true)
[ "$n_rcprn" != 0 ] && [ "$div_one" = 0 ] && bad_op=$((bad_op + n_rcprn))
n_f64=$(grep -cE '^\s*(add|sub|mul|div|sqrt)(\.[a-z0-9]+)*\.f64' "$UNIT.ptx" || true)
ptx_gate=GREEN; { [ "$bad_rn" != 0 ] || [ "$bad_op" != 0 ]; } && ptx_gate=RED
{
  echo "unit=$UNIT"
  echo "plant=${PLANT:-none}"
  echo "inline=${SX_INLINE:-none}"
  echo "nvcc_flags=$FLAGS"
  echo "wasm_sha256=$(sha256sum "$WASM" | cut -d' ' -f1)"
  echo "leaves_sha256=$LEAVES_SHA"
  echo "ptx_sha256=$(sha256sum "$UNIT.ptx" | cut -d' ' -f1)"
  echo "bin_sha256=$(sha256sum "$UNIT" | cut -d' ' -f1)"
  echo "nvcc=$(nvcc --version | tail -2 | tr '\n' ' ')"
  echo "driver=$(nvidia-smi --query-gpu=driver_version --format=csv,noheader | head -1)"
  echo "ptx_f64_arith=$n_f64 ptx_f64_without_rn=$bad_rn ptx_fma_mad_rcp_approx=$bad_op"
  echo "ptx_allowed: int_mad_lo_hi=$n_madint rcp_rn_f64=$n_rcprn div_one_sites=$div_one (amendment 3)"
  echo "ptx_forms: $(echo "$all_op" | grep . | sort | uniq -c | awk '{printf "%s %s; ", $2, $1}')"
  echo "ptx_gate=$ptx_gate"
  cat translate.log
} > build.log
cat build.log
