#!/usr/bin/env bash
# Every S1X device run (the lead's rules, 2026-12-07): through the scheduler; inside it the one device lock
# (flock on the file named by ARRAY_DRIVE1_LOCK); refuse to start if another compute process is present once the lock is held; do
# not start above 75 C (bit runs) or 70 C (timed runs), wait for the card; stop at 85 C. A timed run samples temperature and throttle
# reasons every 200 ms; a run with a thermal or power flag set during it (0x4 sw power cap, 0x8 hw slowdown, 0x20 sw thermal, 0x40 hw
# thermal, 0x80 hw power brake) does not count: the card settles and the run is made again, up to 8 times; the attempts are printed.
# usage: gpu_run.sh bit|timed <kind> <timeout_s> -- <cmd ...>
MODE="$1"; KIND="$2"; TO="$3"; shift 4
LOCK="${ARRAY_DRIVE1_LOCK:?set ARRAY_DRIVE1_LOCK to the GPU lock file}"
LIM=75; { [ "$MODE" = timed ] || [ "$MODE" = timed1 ]; } && LIM=70
# timed1: a timed run started at or below 70 C, made once; its throttle flags are reported (the figure is then a lower bound,
# amendment 1), not retried
# ready: no other compute process on the card and the card at or below the start limit
ready() { [ -z "$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)" ] && [ "$(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader)" -le $LIM ]; }
inner() {
  local tries; tries=$(cat "$TRIES_FILE" 2>/dev/null || echo 0)
  while :; do
    # the lock is held for device work only (2026-12-09: a job waiting for the card to cool held the lock for 20 minutes and
    # kept every other device run out): inside the lock the card gets 60 s to be ready, then the lock is given back (rc 76)
    local w=0; until ready; do w=$((w+1)); [ $w -gt 4 ] && return 76; sleep 15; done
    tries=$((tries+1)); echo $tries > "$TRIES_FILE"
    local smp; smp=$(mktemp)
    nvidia-smi --query-gpu=timestamp,temperature.gpu,clocks_throttle_reasons.active --format=csv,noheader -lms 200 > "$smp" &
    local spid=$!
    # the run gets its own session, so its process group id is its PID and a stop reaches every process it started
    # (2026-12-09: a stop that killed only the direct child left a harness and its device child running at 82 to 83 C)
    setsid "$@" & local cpid=$!
    # the 83 C rule: the whole run is stopped (its process group, by its exact id) if the card reaches 83 C during it;
    # the 85 C rule: it is killed outright
    # the watcher follows the run's own PID (the group does not exist until setsid has run) and signals the group, or the PID
    # alone if the group is not there yet
    ( while kill -0 $cpid 2>/dev/null; do t=$(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader); if [ "$t" -ge 85 ]; then echo "GPU_RUN KILL at $t C: the run is killed"; kill -KILL -- -$cpid 2>/dev/null || kill -KILL $cpid 2>/dev/null; elif [ "$t" -ge 83 ]; then echo "GPU_RUN STOP at $t C: the run is stopped"; kill -TERM -- -$cpid 2>/dev/null || kill -TERM $cpid 2>/dev/null; fi; sleep 1; done ) & local wpid=$!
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
TRIES_FILE=$(mktemp); export TRIES_FILE; trap 'rm -f "$TRIES_FILE"' EXIT
export -f inner ready; export MODE LIM
while :; do
  # wait for the card outside the lock and outside the scheduler
  until ready; do sleep 15; done
  ${GPU_RUN_SCHED:-$HOME/.local/bin/grace-sched} run --owner holon --kind "$KIND" --peak 6 --priority low --timeout "$TO" --wait 86400 -- \
    flock -w 86400 "$LOCK" bash -c 'inner "$@"' _ "$@"
  rc=$?
  [ $rc = 75 ] || [ $rc = 76 ] || exit $rc
  sleep 30
done
