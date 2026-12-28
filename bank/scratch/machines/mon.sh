#!/bin/bash
# the lead's watch: a change of a local line's state, each new line of the noise walks, and the queue's length
S=/tmp/claude-0/s/584917408965/scratchpad
declare -A last
n=0
while true; do
  for l in kept count ring w15 pieces lean three zoom; do
    f=$S/tmp/gap/build/$l/REPORT.md
    [ -f "$f" ] || continue
    s=$(grep -m1 -i '^state\|^\*\*state\|State at\|State of this file\|^State:' "$f" 2>/dev/null | cut -c1-230)
    if [ "$s" != "${last[$l]}" ]; then
      [ -n "${last[$l]+x}" ] && echo "$(date -u +%H:%M) $l: $s"
      last[$l]="$s"
    fi
  done
  for f in "$S"/tmp/gap/why/noise/*.txt; do
    [ -f "$f" ] || continue
    c=$(wc -l < "$f"); k="n_$f"
    if [ "$c" != "${last[$k]}" ]; then
      [ -n "${last[$k]+x}" ] && echo "$(date -u +%H:%M) $(basename "$f"): $(tail -n 1 "$f" | cut -c1-150)"
      last[$k]="$c"
    fi
  done
  n=$((n+1))
  if [ $((n % 40)) = 0 ]; then
    w=$(ps -eo args= | grep "bin/slot" | grep -v grep | wc -l)
    echo "$(date -u +%H:%M) queue: $w jobs running or waiting"
  fi
  sleep 15
done
