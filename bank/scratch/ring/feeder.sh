#!/bin/bash
# feeder.sh: takes the lines of work.list one at a time until none is left. A line is NAME|COMMAND; its output
# goes to logs/NAME.log. Started through the queue, so one feeder is one job of one thread.
B=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/ring
L=$B/work.list
while :; do
  line=$(flock "$B/work.lock" bash -c 'head -n 1 "$0"; sed -i 1d "$0"' "$L")
  [ -z "$line" ] && { echo "$(date -u +%H:%M:%S) $$ the list is empty" >> "$B/logs/feeder.log"; exit 0; }
  name=${line%%|*}; cmd=${line#*|}
  echo "$(date -u +%H:%M:%S) $$ start $name" >> "$B/logs/feeder.log"
  bash -c "$cmd" > "$B/logs/$name.log" 2>&1 < /dev/null
  echo "$(date -u +%H:%M:%S) $$ end $name rc=$?" >> "$B/logs/feeder.log"
done
