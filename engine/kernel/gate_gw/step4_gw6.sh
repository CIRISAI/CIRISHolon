#!/usr/bin/env bash
# Lane GW, step 4: GW6, GW3 on H-G and GW5 on H-G, one device run per (core, launch shape) so the device lock is given back
# between them; then the calls, the probes, the overflow core and the guard lines in one run. Every run through gpu_run.sh.
# usage: step4_gw6.sh <gw binary> <data dir> <work dir> <log>
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; K="$(cd "$HERE/.." && pwd)"
BIN="$1"; DATA="$2"; WORK="$3"; LOG="$4"
: > "$LOG"
for c in S32 S16 S64 S32P; do for i in 0 1 2 3 4 5; do
  bash "$K/gate_s1x/gpu_run.sh" bit "GOLDWORM lane step4 GW6 $c shape $i" 7200 -- node "$HERE/gw6.mjs" --bin "$BIN" --data "$DATA" --work "$WORK" --only seq --cores "$c" --shapes "$i" >> "$LOG" 2>&1
done; done
bash "$K/gate_s1x/gpu_run.sh" bit "GOLDWORM lane step4 GW6 calls probe" 7200 -- node "$HERE/gw6.mjs" --bin "$BIN" --data "$DATA" --work "$WORK" --only calls,probe,overflow,guard >> "$LOG" 2>&1
n=$(grep -cE " row: " "$LOG"); r=$(grep -cE "RED row|GPU_RUN STOP|GPU_RUN KILL" "$LOG")
echo "GW6 (H-G) over every run: $n rows, $r red or stopped" >> "$LOG"
[ "$r" = 0 ] && echo "GW6 EXACT" >> "$LOG" || { echo "GW6 RED" >> "$LOG"; exit 1; }
