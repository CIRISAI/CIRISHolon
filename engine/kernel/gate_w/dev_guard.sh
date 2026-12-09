#!/usr/bin/env bash
# Lane W's device guard, inside gpu_run.sh's: runs one device command, and every second reads the card's temperature.
# At 80 C it creates the pause file (sxw waits before its next sub-launch while the file exists); at 74 C it removes it (below
# gpu_run.sh's 75 C start rule; this card idles near 71 C); at 83 C it
# kills the command (the 83 C stop rule, applied to the device process itself); and it kills the command if its own parent (the
# harness) has gone, so no device process outlives the job that started it.
# usage: dev_guard.sh <pause_file> -- <cmd ...>
P="$1"; shift 2
rm -f "$P"
"$@" & c=$!
parent=$PPID
while kill -0 $c 2>/dev/null; do
  t=$(nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader 2>/dev/null || echo 0)
  if [ "$t" -ge 83 ]; then echo "DEV_GUARD stop at $t C: killed $c" >&2; kill $c; break; fi
  if [ "$t" -ge 80 ]; then touch "$P"; elif [ "$t" -le 74 ]; then rm -f "$P"; fi
  if ! kill -0 $parent 2>/dev/null; then echo "DEV_GUARD parent gone: killed $c" >&2; kill $c; break; fi
  sleep 1
done
wait $c; rc=$?
rm -f "$P"
exit $rc
