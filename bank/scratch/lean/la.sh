#!/bin/bash
# la.sh FILE [ROOT]: runs an audit file by hand against the compiled files of ROOT (this line's own folder if none).
# The run is over a minute of a processor, so it goes through the queue.
S=/tmp/claude-0/s/584917408965/scratchpad; B=$S/tmp/gap/build/lean; R=${2:-$B/olean}
cd $S/lean/work; export PATH=$S/lean/tool/bin:$PATH; P=$(lake env printenv LEAN_PATH 2>/dev/null)
export LEAN_PATH=$R:$P
( time $S/bin/slot $S/lean/tool/bin/lean $B/$1.lean ) > $B/$1.log 2>&1
echo "exit $? $(date -u +%H:%M:%S)" >> $B/$1.log
