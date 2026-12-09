#!/usr/bin/env bash
# RIPPLES-1's queue of two-point-function phases: the lanes one after another on the device, each phase's referee replay started
# in the background as soon as its lane is done (the next lane runs meanwhile). usage: ripples1_queue.sh <scratch> <sub> <phase ...>
set -uo pipefail
S="$1"; SUB="$2"; shift 2
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
pids=()
for ph in "$@"; do
  echo "$(date -Is) lane $ph"
  if bash "$HERE/ripples1_lane.sh" "$S" "$ph" "$SUB" --step lane > "$S/q_$ph.lane.out" 2>&1; then
    echo "$(date -Is) lane $ph done; replay started"
    bash "$HERE/ripples1_lane.sh" "$S" "$ph" "$SUB" --step replay > "$S/q_$ph.replay.out" 2>&1 &
    pids+=($!)
  else
    echo "$(date -Is) lane $ph FAILED (see $S/q_$ph.lane.out)"
  fi
done
for p in "${pids[@]}"; do wait "$p"; done
echo "$(date -Is) queue done"
