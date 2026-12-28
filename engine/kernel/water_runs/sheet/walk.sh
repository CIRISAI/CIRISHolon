#!/usr/bin/env bash
# Walk the units of a folder's list whose records do not stand, a process a unit (briefs/KEPT.md, part 8).
# usage: bash water_runs/sheet/walk.sh [AT_ONCE [SHARE OF [FOLDER [LIST]]]]   (from engine/kernel)
#   AT_ONCE  the units side by side, 4
#   SHARE OF this machine's share, from 0, of OF machines; the whole list where none is named. The lines are dealt by
#            their minutes, so that shares of the same length fall (pass5e.mjs, shareOf); every machine finds the same
#   FOLDER   pass: the records go to water_runs/sheet/FOLDER and the lines are FOLDER/pass.list's
#   LIST     another list of the folder, such as again.list
# The folder's module is laid from the folder's record where it does not stand, and its sha256 is law.json's or
# nothing walks. A unit's lines go to FOLDER/<unit>.log. A unit is read when <unit>.done stands beside its .json, and
# is passed over; a record of the liquid that did not settle first (pass5e.mjs, settled) does not stand. A unit that was stopped has no .done: it begins again, whoever stopped it. A unit that a living
# process of this machine walks holds <unit>.lock with that process's number; the lock of a dead one is taken over.
# At the end the share's units that are not read are named, and the exit is 1 where there are any.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
AT_ONCE="${1:-4}"; SHARE="${2:-0}"; OF="${3:-1}"; FOLDER="${4:-pass}"; LIST="${5:-pass.list}"
PASS="water_runs/sheet/$FOLDER"
node law5e.mjs stand "$PASS"
fileof() { local unit; unit="$(printf '%s\n' "$1" | awk '{print $6}')"; printf '%s' "$PASS/${unit//:/_}"; }
one() {
  local line="$1" unit file
  unit="$(printf '%s\n' "$line" | awk '{print $6}')"; file="$(fileof "$line")"
  node pass5e.mjs stands "$file.json" && return 0
  if ! mkdir "$file.lock" 2>/dev/null; then
    [ -s "$file.lock/pid" ] || sleep 3
    if [ -s "$file.lock/pid" ] && kill -0 "$(cat "$file.lock/pid")" 2>/dev/null; then return 0; fi
    echo "$(date -u +%H:%M:%S) $unit was stopped and begins again"
  fi
  rm -f "$file.done" "$file.json"
  echo "$(date -u +%H:%M:%S) $unit begins"
  # the number kept is the walk's own, not this shell's: the line is one command, and bash hands its place to it
  bash -c "$line" > "$file.log" 2>&1 & echo "$!" > "$file.lock/pid"
  if wait "$!"; then date -u +%FT%TZ > "$file.done"; echo "$(date -u +%H:%M:%S) $unit is read"
  else local code=$?; echo "$(date -u +%H:%M:%S) $unit ended with $code: $(grep -m1 'Error' "$file.log" || tail -n 1 "$file.log")"; fi
  rm -f "$file.lock/pid"; rmdir "$file.lock"
}
export -f one fileof; export PASS
lines="$(node pass5e.mjs share "$PASS/$LIST" "$SHARE" "$OF")"
printf '%s\n' "$lines" | xargs -d '\n' -P "$AT_ONCE" -I{} bash -c 'one "$1"' _ {}
left="$(printf '%s\n' "$lines" | while IFS= read -r l; do node pass5e.mjs stands "$(fileof "$l").json" || printf '%s\n' "$l" | awk '{print $6}'; done)"
if [ -n "$left" ]; then echo "not read: $(echo $left)"; exit 1; fi
echo "every unit of share $SHARE of $OF is read"
