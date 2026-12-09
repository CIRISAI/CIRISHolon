#!/usr/bin/env bash
# Every S1X device run (the lead's rules, 2026-12-07): through the scheduler; inside it the one device lock
# (flock /home/emoore/CIRISHolon/.claude/gpu.lock); refuse to start if another compute process is present once the lock is held; do
# not start above 75 C (bit runs) or 70 C (timed runs), wait for the card; stop at 85 C. A timed run samples temperature and throttle
# reasons every 200 ms; a run with a thermal or power flag set during it (0x4 sw power cap, 0x8 hw slowdown, 0x20 sw thermal, 0x40 hw
# thermal, 0x80 hw power brake) does not count: the card settles and the run is made again, up to 8 times; the attempts are printed.
# usage: gpu_run.sh bit|timed <kind> <timeout_s> -- <cmd ...>
MODE="$1"; KIND="$2"; TO="$3"; shift 4
LOCK=/home/emoore/CIRISHolon/.claude/gpu.lock
LIM=75; { [ "$MODE" = timed ] || [ "$MODE" = timed1 ]; } && LIM=70
# timed1: a timed run started at or below 70 C, made once; its throttle flags are reported (the figure is then a lower bound,
# amendment 1), not retried
inner() {
  local tries=0
  while :; do
    tries=$((tries+1))
    while [ -n "$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)" ] || [ "$(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader)" -gt $LIM ]; do sleep 15; done
    local smp; smp=$(mktemp)
    nvidia-smi --query-gpu=timestamp,temperature.gpu,clocks_throttle_reasons.active --format=csv,noheader -lms 200 > "$smp" &
    local spid=$!
    # the run gets its own session, so its process group id is its PID and a stop reaches every process it started
    # (2026-12-09: a stop that killed only the direct child left a harness and its device child running at 82 to 83 C)
    setsid "$@" & local cpid=$!
    # the 83 C rule: the whole run is stopped (its process group, by its exact id) if the card reaches 83 C during it;
    # the 85 C rule: it is killed outright
    ( while kill -0 -- -$cpid 2>/dev/null; do t=$(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader); if [ "$t" -ge 85 ]; then echo "GPU_RUN KILL at $t C: the run is killed"; kill -KILL -- -$cpid 2>/dev/null; elif [ "$t" -ge 83 ]; then echo "GPU_RUN STOP at $t C: the run is stopped"; kill -TERM -- -$cpid 2>/dev/null; fi; sleep 1; done ) & local wpid=$!
    wait $cpid; local rc=$?
    # nothing of the run outlives it: any process still in its group is ended before the lock is released
    if kill -0 -- -$cpid 2>/dev/null; then kill -TERM -- -$cpid 2>/dev/null; sleep 5; kill -KILL -- -$cpid 2>/dev/null; echo "GPU_RUN: processes left by the run were ended"; fi
    kill $wpid 2>/dev/null; wait $wpid 2>/dev/null
    kill "$spid"; wait "$spid" 2>/dev/null
    local tmax flags
    tmax=$(awk -F', ' '{if ($2+0>m) m=$2+0} END {print m+0}' "$smp")
    flags=0; while IFS=", " read -r _ts _t f; do flags=$(( flags | (f & 0xEC) )); done < <(awk -F', ' '{print $1", "$2", "$3}' "$smp" | sed "s/^[^,]*, //;s/ //g;s/,/ /" | awk '{print "x", $1, $2}'); flags=$(printf "0x%x" $flags)
    echo "GPU_RUN mode $MODE attempt $tries: rc $rc, samples $(wc -l < "$smp"), max temperature $tmax C, thermal/power throttle flags during the run $flags"
    rm -f "$smp"
    [ "$tmax" -ge 85 ] && { echo "GPU_RUN STOP: the card reached $tmax C"; return 99; }
    if [ "$MODE" = timed ] && [ "$flags" != 0x0 ] && [ $tries -lt 8 ]; then echo "GPU_RUN timed run does not count (flags $flags); settling and running again"; continue; fi
    return $rc
  done
}
export -f inner; export MODE LIM
while :; do
  ~/.local/bin/grace-sched run --owner holon --kind "$KIND" --peak 6 --priority low --timeout "$TO" --wait 86400 -- \
    flock -w 86400 "$LOCK" bash -c 'inner "$@"' _ "$@"
  rc=$?
  [ $rc = 75 ] || exit $rc
  sleep 30
done
