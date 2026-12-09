#!/usr/bin/env bash
# RIPPLES-2's step 6 on lane D (RIPPLES2_AMEND1.md item 3, "The order of step 6"): each phase is prep (the Rust host), run (the
# kernel runner), replay (the Rust referee, kernel mode, every call) and eval (the Rust host). A plant runs on the certified
# kernel with its planted input, or on a planted copy of the kernel's text; a plant is not a read and is not replayed.
# usage: ripples2_gates.sh <scratch dir> <phase> [extra host args]   (phases as ripples2_host.rs documents)
# The scheduler's literal command wraps every build and run; the text output goes to conformance/omega/ripples2_runs/gates/.
set -euo pipefail
S="${1:?scratch dir}"; PH="${2:?phase}"; shift 2
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; K="$HERE/.."
REPO="$(cd "$K/../.." && pwd)"; OUT="$REPO/conformance/omega/ripples2_runs/gates"
B="${RIPPLES_BIN:?set RIPPLES_BIN to the release examples directory}"
mkdir -p "$S" "$OUT"
SCHED=(~/.local/bin/grace-sched run --owner holon --kind "ripples-reads r2 $PH" --peak 4 --priority low --wait 86400 --)
KER="$K/kernel.wasm"; PLANTOK=()
if [ "$PH" = p-mover ]; then
  P="$S/plant_mover"; rm -rf "${P:?}"; mkdir -p "$P"; cp "$K"/src/*.wat "$P"/
  for a in 0 1 2; do
    sed -i "s|(local.set \$f$a (f64.sub (f64.const 1.0) (f64.div (f64.convert_i64_s (local.get \$a$a)) (local.get \$lf))))|(local.set \$f$a (f64.add (f64.sub (f64.const 1.0) (f64.div (f64.convert_i64_s (local.get \$a$a)) (local.get \$lf))) (f64.div (f64.const 1.0) (local.get \$lf))))|" "$P/d7_digitx.wat"
  done
  n=$(grep -c "(f64.div (f64.const 1.0) (local.get \$lf))))" "$P/d7_digitx.wat" || true)
  [ "$n" = 3 ] || { echo "G-MOVER-P: the planted line matched $n times, want 3"; exit 2; }
  bash "$K/build.sh" "$P" "$S/kernel_p_mover.wasm" > "$S/kernel_p_mover.build.log"
  KER="$S/kernel_p_mover.wasm"; PLANTOK=(--plant-ok)
fi
case "$PH" in
  p-h1|p-a1) "$B/ripples2_host" eval "$PH" none --out "$OUT/$PH.txt" "$@" || true; exit 0;;
esac
"$B/ripples2_host" prep "$PH" "$S/$PH.jobs" "$@"
"${SCHED[@]}" nice -n 19 node --max-old-space-size=6000 "$HERE/ripples_run.mjs" "$S/$PH.jobs" "$S/$PH.log" --kernel "$KER" "${PLANTOK[@]}" | tee "$S/$PH.run.txt"
case "$PH" in
  p-*) echo "plant run: not replayed (a plant is not a read)" > "$S/$PH.replay.txt";;
  *) "${SCHED[@]}" nice -n 19 "$B/ripples_ref" replay "$S/$PH.log" --threads 12 | tee "$S/$PH.replay.txt"; grep -q ": EQUAL" "$S/$PH.replay.txt" || { echo "REPLAY VOID: no row is formed"; exit 1; };;
esac
set +e
"$B/ripples2_host" eval "$PH" "$S/$PH.log" --out "$S/$PH.eval.txt" "$@" > /dev/null
rc=$?
set -e
{ cat "$S/$PH.run.txt"; cat "$S/$PH.replay.txt"; echo "log sha256 $(sha256sum "$S/$PH.log" | cut -c1-64), kernel sha256 $(sha256sum "$KER" | cut -c1-64)"; cat "$S/$PH.eval.txt"; } > "$OUT/$PH.txt"
echo "$PH: host exit $rc; $(grep -c ' GREEN' "$OUT/$PH.txt") GREEN, $(grep -c ' RED' "$OUT/$PH.txt") RED -> $OUT/$PH.txt"
