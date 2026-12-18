#!/usr/bin/env bash
# The RIPPLES lines' card queue (the lead's rules, 2026-12-09): one device job at a time, each started only when the device lock
# tests free and the card reads under 60 C; the kernel's side is formed before and compared after, outside the lock.
# Order: RIPPLES-2 and RIPPLES-1 first (they keep priority): ruling 5's G-BIT and G-BIT-P reruns; then lane D-W's XW6 and XW-P5.
# usage: ripples_card_queue.sh <scratch root>
set -uo pipefail
R="${1:?scratch root}"; HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCHED=(~/.local/bin/grace-sched run --owner holon --priority low --wait 86400 --peak 2)
wait_card() {
  while :; do
    t=$(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader | head -1)
    if flock -n /home/emoore/CIRISHolon/.claude/gpu.lock true && [ "$t" -lt 60 ]; then return; fi
    sleep 30
  done
}
mine() { echo "compute apps on the card after $1: $(nvidia-smi --query-compute-apps=pid --format=csv,noheader | wc -l)"; }
bit() { # <name> <jobs> <device> <C|D> <work>
  local name="$1" jobs="$2" dev="$3" lane="$4" w="$5"
  "${SCHED[@]}" --kind "ripples card $name prep" -- nice -n 19 node "$HERE/ripples_dev.mjs" "$jobs" "$dev" "$lane" "$w" --prep
  wait_card
  bash "$HERE/gpu_run.sh" bit "ripples card $name" 3600 -- "$dev" rec "$w/in.bin" "$w/out.bin" 256 0 1 1 || echo "$name: device run failed rc $?"
  mine "$name"
  "${SCHED[@]}" --kind "ripples card $name cmp" -- nice -n 19 node "$HERE/ripples_dev.mjs" "$jobs" "$dev" "$lane" "$w" --cmp --differ-out "$w/differ.txt"
}
echo "== $(date -Is) RIPPLES-2 ruling 5: G-BIT on the certified lane D"
bit r2-gbit5 "$R/r2/bit5.jobs" "$R/dev_sxd/sxd" D "$R/r2/bit5work"
echo "== $(date -Is) RIPPLES-2 ruling 5: G-BIT-P (the planted lane D)"
bit r2-gbit5-p "$R/r2/bit5.jobs" "$R/dev_sxd_pbit/sxd" D "$R/r2/bit5work_p"
echo "== $(date -Is) RIPPLES-1 ruling 5: G-BIT on the certified lane C"
bit r1-gbit5 "$R/r1bit5.jobs" "$R/xc6_rerun/dev/sxc" C "$R/r1bit5work"
echo "== $(date -Is) RIPPLES-1 ruling 5: G-BIT-P (the planted lane C)"
bit r1-gbit5-p "$R/r1bit5.jobs" "$R/dev_sxc_pbit/sxc" C "$R/r1bit5work_p"
echo "== $(date -Is) lane D-W: XW6 and XW-P5"
bash "$HERE/xw6dw.sh" "$R/dw/dev_sxdw/sxdw" "$R/dw/dev_sxdw_p5/sxdw" "$R/dw/xw6" "$R/dw/xw6p5"
echo "== $(date -Is) card queue done"
