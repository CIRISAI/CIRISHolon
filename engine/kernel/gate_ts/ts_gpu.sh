#!/usr/bin/env bash
# SPEC_TS step 8: every TS device run. Through gate_s1x/gpu_run.sh (the scheduler, the one device lock, no other compute process,
# start at or below 75 C, stop at 83 C, stop at 85 C); and the lead's CPU rule (2026-12-08): hold while the CPU package is above 95 C.
# A hold exits 75 inside the lock, so gpu_run.sh lets the lock go and queues the run again.
# usage: ts_gpu.sh <kind> <timeout_s> -- <cmd ...>
K="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
KIND="$1"; TO="$2"; shift 3
exec bash "$K/gate_s1x/gpu_run.sh" bit "$KIND" "$TO" -- bash -c '
  p=$(sensors 2>/dev/null | awk "/^Package id 0:/ {gsub(/[^0-9.]/, \"\", \$4); print int(\$4)}")
  echo "TS_GPU CPU package ${p:-?} C, card $(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader) C"
  if [ -n "$p" ] && [ "$p" -gt 95 ]; then echo "TS_GPU hold: the CPU package is above 95 C"; sleep 60; exit 75; fi
  exec "$@"' _ "$@"
