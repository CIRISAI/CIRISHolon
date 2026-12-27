#!/bin/bash
# wait.sh PATTERN [SECS]: waits until PATTERN stands in the feeder's or the chain's log, SECS at most, then tells.
B=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/ring
t=${2:-110}; t0=$(date +%s)
until grep -qh -- "$1" "$B/logs/feeder.log" "$B/logs/chain.log" 2>/dev/null; do
  [ $(( $(date +%s) - t0 )) -ge "$t" ] && break; sleep 5
done
echo "$(date -u +%H:%M:%S) $(grep -ch -- "$1" "$B/logs/feeder.log" "$B/logs/chain.log" | paste -sd+ | bc) match"
tail -n 2 "$B/logs/feeder.log"; tail -n 2 "$B/logs/chain.log"
