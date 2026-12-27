#!/bin/bash
# chain.sh: takes the lines of work.list one at a time and runs each through the queue, so that a slot is given back
# between two jobs. A line is NAME|COMMAND; its output goes to logs/NAME.log. It waits while the list is empty and
# ends when the file `stop` stands. Two chains make at most two jobs of this line in the queue at once.
S=/tmp/claude-0/s/584917408965/scratchpad
B=$S/tmp/gap/build/ring
L=$B/work.list
while [ ! -f "$B/stop" ]; do
  line=$(flock "$B/work.lock" bash -c 'head -n 1 "$0"; sed -i 1d "$0"' "$L")
  if [ -z "$line" ]; then sleep 20; continue; fi
  name=${line%%|*}; cmd=${line#*|}
  echo "$(date -u +%H:%M:%S) $$ queued $name" >> "$B/logs/chain.log"
  "$S/bin/slot" bash -c "echo \"\$(date -u +%H:%M:%S) $$ start $name\" >> $B/logs/chain.log; $cmd" > "$B/logs/$name.log" 2>&1 < /dev/null
  echo "$(date -u +%H:%M:%S) $$ end $name rc=$?" >> "$B/logs/chain.log"
done
