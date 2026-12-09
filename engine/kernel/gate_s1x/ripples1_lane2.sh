#!/usr/bin/env bash
# RIPPLES-1's two-point functions for one phase (RIPPLES1_AMEND3.md item 9): the specs (Rust host), the lane (ripples_po.mjs on the
# device unit inside gpu_run.sh, or on the kernel), the referee's replay of every block (ripples1_host replay), then the replayed
# rows copied to conformance/omega/ripples1_runs/<sub>/<phase>/. Nothing here reads a branch.
# usage: ripples1_lane2.sh <scratch dir> <phase> <gates|reads> [--kernel] [--step lane|replay]   (RIPPLES_BIN, RIPPLES_SXC set)
set -euo pipefail
S="${1:?scratch}"; PH="${2:?phase}"; SUB="${3:?gates or reads}"; shift 3
MODE=""; STEP=both
while [ $# -gt 0 ]; do case "$1" in --kernel) MODE=--kernel;; --step) STEP="$2"; shift;; esac; shift; done
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; REPO="$(cd "$HERE/../../.." && pwd)"
B="${RIPPLES_BIN:?}"; D="$S/$PH"; OUT="$REPO/conformance/omega/ripples1_runs/$SUB/$PH"
mkdir -p "$D" "$OUT"
if [ "$STEP" != replay ]; then
"$B/ripples1_host" specs "$PH" "$D/specs.tsv" | tee "$D/specs.txt"
if [ "$MODE" = --kernel ]; then
  ~/.local/bin/grace-sched run --owner holon --kind "ripples-reads r1 $PH kernel" --peak 2 --priority low --wait 86400 -- nice -n 19 node --max-old-space-size=8000 "$HERE/ripples_po.mjs" "$D/specs.tsv" "$D" --kernel | tee "$D/lane.txt"
else
  # the lock covers the device chunks only; the kernel audit and the combination run after it is released
  bash "$HERE/gpu_run.sh" bit "ripples-reads r1 $PH" 86000 -- nice -n 19 node --max-old-space-size=8000 "$HERE/ripples_po.mjs" "$D/specs.tsv" "$D" --device "${RIPPLES_SXC:?}" 2>&1 | grep -v "device chunk" | tee "$D/device.txt"
  grep -q "guard flags 0" "$D/device.txt" || { echo "DEVICE STEP STOPPED: see $D/device.txt (rerun resumes from the chunks)"; exit 1; }
  ~/.local/bin/grace-sched run --owner holon --kind "ripples-reads r1 $PH finish" --peak 2 --priority low --wait 86400 -- nice -n 19 node --max-old-space-size=8000 "$HERE/ripples_po.mjs" "$D/specs.tsv" "$D" --finish | tee "$D/lane.txt"
fi
grep -q "guard flags 0" "$D/lane.txt" || { echo "LANE FAILED: see $D/lane.txt"; exit 1; }
fi
[ "$STEP" = lane ] && exit 0
~/.local/bin/grace-sched run --owner holon --kind "ripples-reads r1 $PH replay" --peak 4 --priority low --wait 86400 -- nice -n 19 "$B/ripples1_host" replay "$D/specs.tsv" "$D" --threads 2 | tee "$D/replay.txt"
grep -q ": EQUAL" "$D/replay.txt" || { echo "REPLAY VOID: no row is formed"; cp "$D/replay.txt" "$OUT/"; exit 1; }
cp "$D/specs.tsv" "$D/rows.tsv" "$OUT/"
{ cat "$D/specs.txt" "$D/lane.txt" "$D/replay.txt"; echo "kernel sha256 $(sha256sum "$HERE/../kernel.wasm" | cut -c1-64)"; [ "$MODE" = --kernel ] || echo "device $(sha256sum "$RIPPLES_SXC" | cut -c1-64)"; } > "$OUT/run.txt"
rm -f "$D/blocks.bin"
echo "$PH: rows in $OUT"
