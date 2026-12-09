#!/usr/bin/env bash
# RIPPLES-1's queue, second form: as ripples1_queue.sh, and a lane stopped by gpu_run.sh's thermal rule (83 C) is run again, up to
# 12 times; ripples_po.mjs resumes from its finished chunks, so a stop costs one chunk. Lanes run through ripples1_lane2.sh (the
# measured peaks declared). usage: ripples1_queue2.sh <scratch> <sub> <phase ...>
set -uo pipefail
S="$1"; SUB="$2"; shift 2
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
pids=()
for ph in "$@"; do
  ok=0
  for try in 1 2 3 4 5 6 7 8 9 10 11 12; do
    echo "$(date -Is) lane $ph (attempt $try)"
    if bash "$HERE/ripples1_lane2.sh" "$S" "$ph" "$SUB" --step lane > "$S/q_$ph.lane.$try.out" 2>&1; then ok=1; break; fi
    echo "$(date -Is) lane $ph stopped (see $S/q_$ph.lane.$try.out); again"
  done
  if [ $ok = 1 ]; then
    echo "$(date -Is) lane $ph done; replay started"
    bash "$HERE/ripples1_lane2.sh" "$S" "$ph" "$SUB" --step replay > "$S/q_$ph.replay.out" 2>&1 &
    pids+=($!)
  else
    echo "$(date -Is) lane $ph FAILED twelve times"
  fi
done
for p in "${pids[@]}"; do wait "$p"; done
echo "$(date -Is) queue done"
