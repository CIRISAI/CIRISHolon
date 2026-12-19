#!/usr/bin/env bash
# SPEC_TS step 8 (amendment 1): build the TS device lane. Translate the kernel's walks with translate.mjs --ts, compile with SPEC_S1X
# section 5's one compiler and flags, gate the PTX under SPEC_S1X amendment 3's rule 1, log digests and versions.
# usage: build_tsd.sh <kernel.wasm> <outdir> [--gate] [--plant TP14|TP15|TP16|TP17|TP18|TP25|TP26|TP27|TP28]
#   TP17: TAB_EXP4 entry 45 (the table's j = 37) moved one ulp in the .cuh after translation. TP18: the lane built from a copy of
#   src/ whose ts_walkw sums the words in falling j (the kernel.wasm argument is ignored for the lane; the gates compare against
#   the true kernel).
#   --gate: the TSG0 gate build (the kernel built with gate_ts/tsg0/f0_ts_gate.wat; roots add the tsx_ probes; -DTSD_X0)
set -euo pipefail
K="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; TR="$K/../crates/holon-gpu/s1x/translate_ts.mjs"; CU="$K/../crates/holon-gpu/ts/tsd.cu"
WASM="$(realpath "$1")"; OUT="$(realpath -m "$2")"; shift 2
GATE=0; PLANT=""
while [ $# -gt 0 ]; do case "$1" in --gate) GATE=1; shift;; --plant) PLANT="$2"; shift 2;; *) echo "unknown $1"; exit 2;; esac; done
ROOTS="ts_walk,ts_walk16,ts_walkw,ts_out_y,ts_out_zero,a_exp"
DEFS=""
[ $GATE = 1 ] && { ROOTS="$ROOTS,tsx_op,tsx_tab,tsx_tabg,tsx_ra,tsx_ld,tsx_ldi,tsx_st"; DEFS="-DTSD_X0"; }
FMAD=false; [ "$PLANT" = TP14 ] && FMAD=true
[ "$PLANT" = TP28 ] && DEFS="$DEFS -DPLANT_TP28"
TPLANT=""; case "$PLANT" in TP15|TP16|TP25|TP26|TP27) TPLANT=$PLANT;; esac
mkdir -p "$OUT/keep"
if [ "$PLANT" = TP18 ]; then
  rm -rf "${OUT:?}/tp18src"; mkdir -p "$OUT/tp18src"; cp "$K"/src/*.wat "$OUT/tp18src/"
  node -e '
    const fs = require("fs"); const p = process.argv[1]; let s = fs.readFileSync(p, "utf8");
    const a = "        (local.set $jj (i32.const 0))\n        (block $db (loop $lb\n          (br_if $db (i32.ge_u (local.get $jj) (i32.const 16)))";
    const b = "        (local.set $jj (i32.const 15))\n        (block $db (loop $lb\n          (br_if $db (i32.lt_s (local.get $jj) (i32.const 0)))";
    const c = "          (local.set $jj (i32.add (local.get $jj) (i32.const 1)))\n          (br $lb)))\n        (local.set $w";
    const d = "          (local.set $jj (i32.sub (local.get $jj) (i32.const 1)))\n          (br $lb)))\n        (local.set $w";
    if (!s.includes(a) || !s.includes(c)) { console.error("TP18: the loop was not found"); process.exit(1); }
    fs.writeFileSync(p, s.replace(a, b).replace(c, d));' "$OUT/tp18src/e0_two_sector.wat"
  bash "$K/build.sh" "$OUT/tp18src" "$OUT/tp18.wasm" > "$OUT/tp18_build.log"
  WASM="$OUT/tp18.wasm"
fi
node "$TR" "$WASM" "$OUT/tsd_leaves.cuh" "$ROOTS" --ts ${TPLANT:+--plant $TPLANT} > "$OUT/translate.log"
if [ "$PLANT" = TP17 ]; then
  node -e '
    const fs = require("fs"); const p = process.argv[1]; let s = fs.readFileSync(p, "utf8");
    s = s.replace(/(TAB_EXP4\[264\] = \{)([^}]*)\}/, (_, h, body) => { const v = body.split(", "); const x = BigInt(v[45].replace("ull", "")) + 1n;
      v[45] = "0x" + x.toString(16).padStart(16, "0") + "ull"; return h + v.join(", ") + "}"; });
    fs.writeFileSync(p, s);' "$OUT/tsd_leaves.cuh"
fi
# amendment 1: TAB_EXP4 in the --ts output equals --slot's (the same kernel's EXP4)
node "$TR" "$WASM" "$OUT/slot_exp.cuh" a_exp --slot > /dev/null
e_ts=$(grep -m1 'TAB_EXP4\[' "$OUT/tsd_leaves.cuh" | sha256sum | cut -d' ' -f1); e_sl=$(grep -m1 'TAB_EXP4\[' "$OUT/slot_exp.cuh" | sha256sum | cut -d' ' -f1)
cp "$CU" "$OUT/"
FLAGS="-O3 -fmad=$FMAD -prec-div=true -prec-sqrt=true -arch=sm_89 -Xcompiler -fno-fast-math,-ffp-contract=off"
cd "$OUT"
nvcc $FLAGS $DEFS -Xptxas -v --keep --keep-dir keep -o tsd tsd.cu > nvcc.log 2>&1 || { cat nvcc.log; exit 1; }
cp keep/tsd.ptx tsd.ptx
bad_rn=$(grep -E '^\s*(add|sub|mul|div|sqrt)(\.[a-z0-9]+)*\.f64' tsd.ptx | grep -vcE '^\s*(add|sub|mul|div|sqrt)\.rn\.f64' || true)
all_op=$(grep -oE '\b(fma|mad|rcp)\.[a-z0-9.]+|\.approx' tsd.ptx || true)
n_madint=$(echo "$all_op" | grep -cE '^mad\.(lo|hi)\.(s|u)(16|32|64)$' || true)
n_rcprn=$(echo "$all_op" | grep -cE '^rcp\.rn\.f64$' || true)
div_one=$(grep -oE '^div_one_sites=[0-9]+' translate.log | cut -d= -f2); div_one=${div_one:-0}
bad_op=$(echo "$all_op" | grep -vE '^mad\.(lo|hi)\.(s|u)(16|32|64)$|^rcp\.rn\.f64$' | grep -c . || true)
[ "$n_rcprn" != 0 ] && [ "$div_one" = 0 ] && bad_op=$((bad_op + n_rcprn))
n_f64=$(grep -cE '^\s*(add|sub|mul|div|sqrt)(\.[a-z0-9]+)*\.f64' tsd.ptx || true)
ptx_gate=GREEN; { [ "$bad_rn" != 0 ] || [ "$bad_op" != 0 ]; } && ptx_gate=RED
{
  echo "unit=tsd gate=$GATE plant=${PLANT:-none}"
  echo "nvcc_flags=$FLAGS $DEFS"
  echo "wasm_sha256=$(sha256sum "$WASM" | cut -d' ' -f1)"
  echo "translator_sha256=$(sha256sum "$TR" | cut -d' ' -f1)"
  echo "tsd_cu_sha256=$(sha256sum tsd.cu | cut -d' ' -f1)"
  echo "leaves_sha256=$(sha256sum tsd_leaves.cuh | cut -d' ' -f1)"
  echo "ptx_sha256=$(sha256sum tsd.ptx | cut -d' ' -f1)"
  echo "bin_sha256=$(sha256sum tsd | cut -d' ' -f1)"
  echo "nvcc=$(nvcc --version | tail -2 | tr '\n' ' ')"
  echo "driver=$(nvidia-smi --query-gpu=driver_version --format=csv,noheader | head -1)"
  echo "ptx_f64_arith=$n_f64 ptx_f64_without_rn=$bad_rn ptx_fma_mad_rcp_approx=$bad_op"
  echo "ptx_allowed: int_mad_lo_hi=$n_madint rcp_rn_f64=$n_rcprn div_one_sites=$div_one (SPEC_S1X amendment 3)"
  echo "ptx_forms: $(echo "$all_op" | grep . | sort | uniq -c | awk '{printf "%s %s; ", $2, $1}')"
  echo "ptx_gate=$ptx_gate"
  echo "tab_exp4_sha256 --ts $e_ts, --slot $e_sl: $([ "$e_ts" = "$e_sl" ] && echo equal || echo DIFFER)"
  cat translate.log
} > build.log
cat build.log
