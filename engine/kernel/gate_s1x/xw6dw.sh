#!/usr/bin/env bash
# SPEC_S1X amendment 9 step 3: XW6 and XW-P5 on the device. The kernel's expectations are formed outside the device lock (xw6dw.mjs
# prep, run before this script); inside gpu_run.sh only the device binary runs; the comparisons run outside the lock.
# The lead's card rule (2026-12-09): start only when the lock tests free and the card reads under 60 C.
# usage: xw6dw.sh <sxdw binary> <planted XW-P5 binary> <workdir> <planted workdir>
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEV="$1"; P5="$2"; W="$3"; WP="$4"
wait_card() {
  while :; do
    t=$(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader | head -1)
    if flock -n /home/emoore/CIRISHolon/.claude/gpu.lock true && [ "$t" -lt 60 ]; then return; fi
    sleep 30
  done
}
wait_card
bash "$HERE/gpu_run.sh" bit "ripples3 D-W XW6" 7200 -- node "$HERE/xw6dw.mjs" dev "$DEV" "$W" || echo "XW6 device run failed rc $?"
echo "after XW6: compute apps of mine: $(nvidia-smi --query-compute-apps=pid --format=csv,noheader | wc -l)"
~/.local/bin/grace-sched run --owner holon --kind "ripples3 D-W XW6 cmp" --peak 2 --priority low --wait 86400 -- nice -n 19 node "$HERE/xw6dw.mjs" cmp "$DEV" "$W"
wait_card
bash "$HERE/gpu_run.sh" bit "ripples3 D-W XW-P5" 3600 -- node "$HERE/xw6dw.mjs" dev "$P5" "$WP" --runs mover,offpoint-r0 --shapes 1 || echo "XW-P5 device run failed rc $?"
echo "after XW-P5: compute apps of mine: $(nvidia-smi --query-compute-apps=pid --format=csv,noheader | wc -l)"
if ~/.local/bin/grace-sched run --owner holon --kind "ripples3 D-W XW-P5 cmp" --peak 2 --priority low --wait 86400 -- nice -n 19 node "$HERE/xw6dw.mjs" cmp "$P5" "$WP" --runs mover,offpoint-r0 --shapes 1; then
  echo "XW-P5: XW6 GREEN -- the plant FAILS"
else
  echo "XW-P5: XW6 RED -- caught"
fi
