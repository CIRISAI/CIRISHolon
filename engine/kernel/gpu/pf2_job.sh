#!/bin/sh
# PRICE-FORM-2's GPU job wrapper (run inside grace-sched, never detached).
# 1. Waits (outside the lock) until the card is at or below 75 C. 2. Takes the shared GPU lock
#    (flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock) and, holding it, exits 75 (resubmit) if any compute
#    process is on the card. 3. Runs the job, sampling temperature, SM clock, throttle reasons and power every 5 s into
#    <therm>. With PF2_PAUSE=<hi>:<lo> (82:72) the job's processes are stopped (SIGSTOP, each by its exact PID) at <hi>
#    C and continued at <lo> C; the arithmetic is untouched (a stopped host delays the device's next chunk). At 85 C
#    every process of the job is killed by its exact PID and the wrapper exits 86.
#    PF2_FORCEPAUSE=<after_s>:<for_s> stops the job once, for the pause gate.
# usage: pf2_job.sh <therm.txt> <cmd ...>
set -u
T=$1; shift
LOCK=/home/emoore/CIRISHolon/.claude/gpu.lock
q() { nvidia-smi --query-gpu=temperature.gpu,clocks.sm,clocks_throttle_reasons.active,power.draw --format=csv,noheader; }
temp() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader; }
if [ -z "${PF2_LOCKED:-}" ]; then
  while [ "$(temp)" -gt 75 ]; do sleep 20; done
  exec flock -w 86400 "$LOCK" env PF2_LOCKED=1 "$0" "$T" "$@"
fi
apps=$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)
[ -n "$apps" ] && { echo "pf2_job: card busy ($apps): resubmit" >&2; exit 75; }
[ "$(temp)" -gt 75 ] && { echo "pf2_job: card above 75 C after the lock: resubmit" >&2; exit 75; }
echo "start $(date -Is) $(q)" > "$T"
"$@" &
P=$!
tree() { echo $1; for c in $(ps -o pid= --ppid $1); do tree $c; done; }
PP=${PF2_PAUSE:-0:0}; HI=${PP%%:*}; LO=${PP##*:}; paused=0; npause=0; pstart=0
FP=${PF2_FORCEPAUSE:-}; t0=$(date +%s); forced=0
hot=0; max=0
while kill -0 $P 2>/dev/null; do
  s=$(q); now=$(date +%s); echo "$now $s" >> "$T"
  t=${s%%,*}; [ "$t" -gt "$max" ] 2>/dev/null && max=$t
  if [ "$t" -ge 85 ] 2>/dev/null; then
    pids=$(tree $P); echo "HOT $t C: killing $pids" >> "$T"; for p in $pids; do kill -CONT $p 2>/dev/null; kill $p 2>/dev/null; done; hot=1; break
  fi
  if [ -n "$FP" ] && [ $forced = 0 ] && [ $((now - t0)) -ge "${FP%%:*}" ]; then
    pids=$(tree $P); for p in $pids; do kill -STOP $p; done; forced=1; npause=$((npause+1)); echo "FORCED PAUSE $(date -Is) $s pids $(for p in $pids; do printf "%s:%s " $p "$(ps -o comm= -p $p)"; done)" >> "$T"
    end=$((now + ${FP##*:})); while [ "$(date +%s)" -lt $end ]; do echo "$(date +%s) $(q) stopped" >> "$T"; sleep 10; done
    for p in $pids; do kill -CONT $p; done; echo "RESUME $(date -Is) $(q)" >> "$T"
  fi
  if [ -n "${PF2_PAUSE:-}" ]; then
    if [ $paused = 0 ] && [ "$t" -ge "$HI" ] 2>/dev/null; then
      pids=$(tree $P); for p in $pids; do kill -STOP $p; done; paused=1; pstart=$now; npause=$((npause+1)); echo "PAUSE $(date -Is) $s pids $(for p in $pids; do printf "%s:%s " $p "$(ps -o comm= -p $p)"; done)" >> "$T"
    fi
    if [ $paused = 1 ]; then
      [ $((now - pstart)) -ge 600 ] && [ $((now - pstart)) -lt 606 ] && echo "PAUSE-SLOW: not at $LO C after 600 s ($t C)" >> "$T"
      if [ "$t" -le "$LO" ] 2>/dev/null; then for p in $pids; do kill -CONT $p; done; paused=0; echo "RESUME $(date -Is) $s after $((now - pstart)) s" >> "$T"; fi
    fi
  fi
  [ $paused = 1 ] && sleep 10 || sleep 5
done
wait $P; rc=$?
echo "end $(date -Is) rc $rc max_temp $max pauses $npause $(q)" >> "$T"
[ $hot = 1 ] && exit 86
exit $rc
