#!/usr/bin/env bash
# Run a device command through the scheduler once nvidia-smi shows no other compute process (polled every 30 s); resubmit on 75.
# usage: when_gpu_free.sh <kind> <timeout_s> -- <cmd ...>
KIND="$1"; TO="$2"; shift 3
while :; do
  while [ -n "$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)" ]; do sleep 30; done
  ~/.local/bin/grace-sched run --owner holon --kind "$KIND" --peak 6 --priority low --timeout "$TO" --wait 86400 -- "$@"
  rc=$?
  [ $rc = 75 ] || exit $rc
  sleep 30
done
