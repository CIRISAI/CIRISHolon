#!/bin/sh
# PRICE-FORM-2's GPU job wrapper (run inside grace-sched, never detached). Exit 75 (resubmit) when another compute
# process holds the card. Samples temperature, SM clock and throttle reasons every 5 s into <therm>; kills the job by its
# exact PID and exits 86 if the card reaches 85 C. usage: pf2_job.sh <therm.txt> <cmd ...>
set -u
T=$1; shift
apps=$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)
[ -n "$apps" ] && { echo "pf2_job: card busy ($apps): resubmit" >&2; exit 75; }
q() { nvidia-smi --query-gpu=temperature.gpu,clocks.sm,clocks_throttle_reasons.active,power.draw --format=csv,noheader; }
echo "start $(date -Is) $(q)" > "$T"
"$@" &
P=$!
hot=0; max=0
while kill -0 $P 2>/dev/null; do
  s=$(q); echo "$(date +%s) $s" >> "$T"
  t=${s%%,*}; [ "$t" -gt "$max" ] 2>/dev/null && max=$t
  if [ "$t" -ge 85 ] 2>/dev/null; then echo "HOT $t C: killing $P" >> "$T"; kill $P; hot=1; break; fi
  sleep 5
done
wait $P; rc=$?
echo "end $(date -Is) rc $rc max_temp $max $(q)" >> "$T"
[ $hot = 1 ] && exit 86
exit $rc
