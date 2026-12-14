#!/usr/bin/env bash
# Run one device job under the machine's GPU rules (HAND-5 electron brief): wait for the card at or below 75 C, hold the
# GPU lock for the job alone, run it in its own process group, poll every 10 s: pause it at 83 C (resume at 78 C), kill it
# at 85 C. Sleep is inhibited while it runs. usage: gpurun.sh <command...>   exit: the job's, or 86 killed hot
set -uo pipefail
LOCK=/home/emoore/CIRISHolon/.claude/gpu.lock
temp() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader | head -1 | tr -d ' '; }
until [ "$(temp)" -le 75 ]; do sleep 10; done
exec 9>"$LOCK"
flock 9
until [ "$(temp)" -le 75 ]; do sleep 10; done
echo "gpurun: lock held, card $(temp) C, start $(date +%T)" >&2
setsid systemd-inhibit --what=sleep:idle --why="HAND-5 device run" "$@" 9>&- &
PID=$!
PAUSED=0; HOT=0
while kill -0 "$PID" 2>/dev/null; do
  sleep 10
  T=$(temp)
  PG=$(ps -o pgid= -p "$PID" 2>/dev/null | tr -d ' ')
  if [ "$T" -ge 85 ]; then
    echo "gpurun: card $T C, killing the job" >&2
    [ -n "$PG" ] && kill -KILL -- "-$PG" 2>/dev/null; kill -KILL "$PID" 2>/dev/null; HOT=1; break
  elif [ "$T" -ge 83 ] && [ $PAUSED -eq 0 ]; then
    echo "gpurun: card $T C, pausing" >&2; [ -n "$PG" ] && kill -STOP -- "-$PG" 2>/dev/null; PAUSED=1
  elif [ $PAUSED -eq 1 ] && [ "$T" -le 78 ]; then
    echo "gpurun: card $T C, resuming" >&2; [ -n "$PG" ] && kill -CONT -- "-$PG" 2>/dev/null; PAUSED=0
  fi
done
wait "$PID"; RC=$?
echo "gpurun: done rc $RC, card $(temp) C, $(date +%T)" >&2
[ $HOT -eq 1 ] && exit 86
exit $RC
