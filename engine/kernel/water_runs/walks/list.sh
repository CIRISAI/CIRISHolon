#!/usr/bin/env bash
# The list of walks of machine 10: bash list.sh [jobs at once, 4]. Each line of list.txt is NAME|COMMAND, run from
# ../trial under nice -n 19, one thread a job. A walk whose name stands in out/done.txt is not run again. Every ten
# minutes what the hosts wrote under TRIAL_ROOT is copied to out/, committed and pushed to this machine's own branch.
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export TRIAL_ROOT="${TRIAL_ROOT:-/root/trial}" PATH="/root/bin:$PATH"
OUT="$HERE/out"; mkdir -p "$OUT/logs"; touch "$OUT/done.txt"
keep() {
  for d in ring gap/walk gap/critic; do
    mkdir -p "$OUT/$d"
    find "$TRIAL_ROOT/tmp/$d" -maxdepth 1 -type f \( -name '*.txt' -o -name '*.jsonl' -o -name '*.json' \) \
      -exec cp -u {} "$OUT/$d/" \;
  done
  ( cd "$HERE" && git add out && git commit -q -m "water runs 10: the walks' records as they stand" -- out \
    && git push -q -u origin claude/water-runs-10 ) > /dev/null 2>&1
}
one() {
  name="${1%%|*}"; cmd="${1#*|}"
  grep -qx "$name" "$OUT/done.txt" && exit 0
  cd "$HERE/../trial" && nice -n 19 bash -c "$cmd" > "$OUT/logs/$name.log" 2>&1 && echo "$name" >> "$OUT/done.txt"
}
export -f one; export HERE OUT
if [ "${1:-}" = keep ]; then keep; exit 0; fi
( while sleep 600; do keep; done ) & SAVER=$!
while :; do
  todo="$(grep -v '^#' "$HERE/list.txt" | grep '|' | while IFS= read -r l; do
    grep -qx "${l%%|*}" "$OUT/done.txt" || printf '%s\n' "$l"; done)"
  [ -z "$todo" ] && break
  printf '%s\n' "$todo" | xargs -d '\n' -P "${1:-4}" -I{} bash -c 'one "$1"' _ {}
  sleep 5
  # a walk that failed is not run again in the same pass of the list: its name goes to out/failed.txt
  printf '%s\n' "$todo" | while IFS= read -r l; do n="${l%%|*}"; grep -qx "$n" "$OUT/done.txt" \
    || { echo "$n" >> "$OUT/failed.txt"; echo "$n" >> "$OUT/done.txt"; }; done
done
kill "$SAVER" 2> /dev/null; keep
