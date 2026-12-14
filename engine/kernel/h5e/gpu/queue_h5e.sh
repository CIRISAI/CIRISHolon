#!/usr/bin/env bash
# One device run, slice by slice, each slice its own scheduler job taken only once the card is at or below 75 C (the
# scheduler slot is not held while waiting), host peak declared 0.5 GB; then the combination and the audit as a CPU job.
# The plan is printed on the host first, so a script error costs no card turn. Exits 1 with a FAILED line at the first
# failure; prints "combined" only when record.json exists. A slice killed hot (rc 86) waits for 75 C and is run again, each
# retry logged as a RETRY line with the running count.
# usage: queue_h5e.sh <lam> <plants> <level> <run dir> <slices> [extra h5egpu_run.mjs options]
set -uo pipefail
H="$(cd "$(dirname "$0")" && pwd)"
LAM="$1"; PL="$2"; LV="$3"; DIR="$4"; NS="$5"; shift 5
temp() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader | head -1 | tr -d ' '; }
mkdir -p "$DIR"
nice -n 19 node "$H/h5egpu_run.mjs" "$LAM" "$PL" "$LV" --dir "$DIR" --slices "$NS" --plan "$@" > "$DIR/plan.json"
rc=$?
if [ $rc -ne 0 ] || [ ! -s "$DIR/plan.json" ]; then echo "FAILED: plan rc $rc"; exit 1; fi
RETRIES=0
for ((s = 0; s < NS; s++)); do
  [ -s "$DIR/slice$s.json" ] && continue
  while :; do
    until [ "$(temp)" -le 75 ]; do sleep 10; done
    ~/.local/bin/grace-sched run --owner holon --kind "h5e device lam $LAM pl $PL L$LV slice $s" --peak 0.5 --priority low --wait 86400 --timeout 7200 -- \
      nice -n 19 node "$H/h5egpu_run.mjs" "$LAM" "$PL" "$LV" --dir "$DIR" --slices "$NS" --slice "$s" "$@"
    rc=$?
    # a heat kill (gpurun.sh rc 86, the card at 85 C) waits for 75 C and runs the slice again; every other failure stops
    if [ $rc -eq 86 ]; then RETRIES=$((RETRIES + 1)); echo "RETRY: slice $s killed hot (rc 86), retry $RETRIES of this run"; continue; fi
    break
  done
  if [ $rc -ne 0 ] || [ ! -s "$DIR/slice$s.json" ]; then echo "FAILED: slice $s rc $rc"; exit 1; fi
done
echo "heat retries in this run: $RETRIES"
~/.local/bin/grace-sched run --owner holon --kind "h5e combine lam $LAM pl $PL L$LV" --peak 0.5 --priority low --wait 86400 --timeout 14400 -- \
  nice -n 19 node "$H/h5egpu_run.mjs" "$LAM" "$PL" "$LV" --dir "$DIR" --slices "$NS" --combine "$@" > "$DIR/combine.out" 2>&1
rc=$?
if [ $rc -ne 0 ] || [ ! -s "$DIR/record.json" ]; then echo "FAILED: combine rc $rc"; exit 1; fi
echo "combined"
