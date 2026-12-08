#!/bin/sh
# PRICE-FORM-2's GPU job wrapper (run inside grace-sched, never detached). Exit 75 (resubmit) when another compute
# process holds the card. Samples temperature, SM clock and throttle reasons every 5 s into <therm>; kills the job by its
# exact PID and exits 86 if the card reaches 85 C. With PF2_PAUSE=<hi>:<lo> (e.g. 83:75) the job's processes are
# stopped (SIGSTOP, each by its exact PID) at <hi> C and continued at <lo> C; the arithmetic is untouched (a stopped
# host only delays the device's next launch). usage: pf2_job.sh <therm.txt> <cmd ...>
set -u
T=$1; shift
apps=$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)
[ -n "$apps" ] && { echo "pf2_job: card busy ($apps): resubmit" >&2; exit 75; }
q() { nvidia-smi --query-gpu=temperature.gpu,clocks.sm,clocks_throttle_reasons.active,power.draw --format=csv,noheader; }
echo "start $(date -Is) $(q)" > "$T"
"$@" &
P=$!
tree() { echo $1; for c in $(ps -o pid= --ppid $1); do tree $c; done; }
PP=${PF2_PAUSE:-0:0}; HI=${PP%%:*}; LO=${PP##*:}; paused=0; npause=0
hot=0; max=0
while kill -0 $P 2>/dev/null; do
  s=$(q); echo "$(date +%s) $s" >> "$T"
  t=${s%%,*}; [ "$t" -gt "$max" ] 2>/dev/null && max=$t
  if [ "$t" -ge 85 ] 2>/dev/null; then
    pids=$(tree $P); echo "HOT $t C: killing $pids" >> "$T"; for p in $pids; do kill -CONT $p 2>/dev/null; kill $p 2>/dev/null; done; hot=1; break
  fi
  if [ -n "${PF2_PAUSE:-}" ]; then
    if [ $paused = 0 ] && [ "$t" -ge "$HI" ] 2>/dev/null; then pids=$(tree $P); for p in $pids; do kill -STOP $p; done; paused=1; npause=$((npause+1)); echo "PAUSE at $t C: $pids" >> "$T"; fi
    if [ $paused = 1 ] && [ "$t" -le "$LO" ] 2>/dev/null; then for p in $pids; do kill -CONT $p; done; paused=0; echo "RESUME at $t C" >> "$T"; fi
  fi
  sleep 5
done
wait $P; rc=$?
echo "end $(date -Is) rc $rc max_temp $max pauses $npause $(q)" >> "$T"
[ $hot = 1 ] && exit 86
exit $rc
