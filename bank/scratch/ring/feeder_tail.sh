#!/bin/bash
# feeder_tail.sh: as feeder.sh, from the list's end: the second slot takes the work that would wait longest.
B=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/ring
L=$B/work.list
while :; do
  line=$(flock "$B/work.lock" bash -c 'tail -n 1 "$0"; sed -i "\$d" "$0"' "$L")
  [ -z "$line" ] && { echo "$(date -u +%H:%M:%S) $$ tail: the list is empty" >> "$B/logs/feeder.log"; exit 0; }
  name=${line%%|*}; cmd=${line#*|}
  echo "$(date -u +%H:%M:%S) $$ tail start $name" >> "$B/logs/feeder.log"
  bash -c "$cmd" > "$B/logs/$name.log" 2>&1 < /dev/null
  echo "$(date -u +%H:%M:%S) $$ tail end $name rc=$?" >> "$B/logs/feeder.log"
done
