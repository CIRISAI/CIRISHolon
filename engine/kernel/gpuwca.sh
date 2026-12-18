#!/usr/bin/env bash
# Every WC amendment 1 device run (SPEC_WC_AMEND1.md, WA5; modelled on gate_s1x/gpu_run.sh's bit mode): through the scheduler;
# inside it the one device lock (flock /home/emoore/CIRISHolon/.claude/gpu.lock); not started while another compute process is
# listed or the card is above 75 C (it waits for the card); paused (SIGSTOP, by its exact PID) at 82 C and resumed (SIGCONT) at
# 72 C, the lead's rule of 2026-12-08; stopped at 83 C, the contracts' rule; a run that reached 85 C does not count.
# usage: gpuwca.sh <kind> <timeout_s> -- <cmd ...>
KIND="$1"; TO="$2"; shift 3
LOCK=/home/emoore/CIRISHolon/.claude/gpu.lock
inner() {
  while [ -n "$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)" ] || [ "$(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader)" -gt 75 ]; do sleep 15; done
  echo "GPU_RUN start at $(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader) C"
  "$@" & local cpid=$!
  local tmax=0 paused=0 npause=0
  while kill -0 $cpid 2>/dev/null; do
    t=$(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader); [ "$t" -gt "$tmax" ] && tmax=$t
    if [ "$t" -ge 83 ]; then echo "GPU_RUN STOP at $t C: the run is stopped"; kill -CONT $cpid 2>/dev/null; kill $cpid; break; fi
    if [ $paused = 0 ] && [ "$t" -ge 82 ]; then kill -STOP $cpid; paused=1; npause=$((npause+1)); echo "GPU_RUN pause at $t C"; fi
    if [ $paused = 1 ] && [ "$t" -le 72 ]; then kill -CONT $cpid; paused=0; echo "GPU_RUN resume at $t C"; fi
    sleep 1
  done
  wait $cpid; local rc=$?
  echo "GPU_RUN rc $rc, max temperature $tmax C, pauses $npause"
  [ "$tmax" -ge 85 ] && { echo "GPU_RUN STOP: the card reached $tmax C"; return 99; }
  return $rc
}
export -f inner
while :; do
  ~/.local/bin/grace-sched run --owner holon --kind "$KIND" --peak 6 --priority low --timeout "$TO" --wait 86400 -- \
    flock -w 86400 "$LOCK" bash -c 'inner "$@"' _ "$@"
  rc=$?
  [ $rc = 75 ] || exit $rc
  sleep 30
done
