#!/bin/bash
# the feeder: takes the first line of a list that no feeder has taken, runs it, and reads the list again, so that
# lines are added or moved while it runs. Two feeders share one list. A line is a walk's arguments, NAME first, or
# job_NAME, which runs job_NAME.sh of this folder. usage: feeder.sh LIST
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/kept
K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel
LIST=$1
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH
mkdir -p "$D/taken" "$D/logs"
while true; do
  next=""
  while IFS= read -r line; do
    [ -z "$line" ] && continue
    name=${line%% *}
    mkdir "$D/taken/$name" 2>/dev/null || continue
    next="$line"; break
  done < "$LIST"
  [ -z "$next" ] && break
  name=${next%% *}
  echo "$(date +%H:%M:%S) start $next"
  case "$name" in
    job_*) bash "$D/$name.sh" > "$D/logs/$name.out" 2>&1 ;;
    *) ( cd "$K" && node walk5g.mjs $next ) > "$D/logs/$name.out" 2>&1 ;;
  esac
  echo "$(date +%H:%M:%S) end $name, exit $?"
  echo "$name" >> "$D/walks.done"
done
echo "feeder ended"
