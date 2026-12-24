#!/bin/bash
# Runs every start of runs.list (name | the start | picoseconds | the window in picoseconds, 4 where none is given),
# three at a time: a log a start in runs/.
#   ./runs.sh [a list in place of runs.list]
cd "$(dirname "$0")" || exit 1
mkdir -p runs
run() { IFS='|' read -r name start ps win <<< "$1"; node run_start.mjs "$start" "$ps" "${win:-4}" > "runs/$name.txt" 2>&1; echo "done $name"; }
export -f run
grep -v '^$' "${1:-runs.list}" | xargs -d '\n' -P 3 -I{} bash -c 'run "$@"' _ {}
echo ALL
