#!/bin/bash
# the units of units.list heard again, one after another, each claimed by the job that reaches it first
W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/count
while read -r u; do
  [ -z "$u" ] && continue; f=${u//:/_}
  [ -d $W/rehear/claim/$f ] && continue
  $W/rehear/unit.sh $u only >> $W/rehear/log/$f.log 2>&1
  echo "$(date -u +%H:%M:%S) the feeder: $u ended $?"
done < $W/rehear/units.list
echo "$(date -u +%H:%M:%S) the feeder ended"
