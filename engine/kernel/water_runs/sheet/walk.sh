#!/usr/bin/env bash
# Walk the units of pass.list whose records do not stand, a process a unit (briefs/KEPT.md, task 5).
# usage: bash water_runs/sheet/walk.sh [AT_ONCE [SHARE OF [FOLDER]]]   (from engine/kernel)
#   AT_ONCE  the units side by side, 4
#   SHARE OF this machine takes the lines whose number, from 0, leaves SHARE when divided by OF; all of them where
#            none is named
#   FOLDER   pass, or pass3b: the records go to water_runs/sheet/FOLDER and the lines are FOLDER.list's
# A unit's lines go to water_runs/sheet/FOLDER/<unit>.log. A unit is read when <unit>.done stands beside its .json, or,
# for a unit of row5e.mjs, when its .json stands: press5v.mjs writes a unit's file after each of its readings, and
# only .done says that the last is in it. A unit that is read is passed over, so a walk that stops goes on from
# there. A unit that another process of this machine walks holds <unit>.lock.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
AT_ONCE="${1:-4}"; SHARE="${2:-0}"; OF="${3:-1}"; FOLDER="${4:-pass}"
PASS="water_runs/sheet/$FOLDER"
mkdir -p "$PASS"
one() {
  local line="$1" unit file
  unit="$(printf '%s\n' "$line" | awk '{print $6}')"
  file="$PASS/${unit//:/_}"
  [ -e "$file.done" ] && return 0
  case "$unit" in W*) ;; *) [ -e "$file.json" ] && return 0;; esac
  mkdir "$file.lock" 2>/dev/null || return 0
  echo "$(date -u +%H:%M:%S) $unit begins"
  if bash -c "$line" > "$file.log" 2>&1; then date -u +%FT%TZ > "$file.done"; echo "$(date -u +%H:%M:%S) $unit is read"
  else echo "$(date -u +%H:%M:%S) $unit ended with $?: $(tail -n 2 "$file.log" | tr '\n' ' ')"; fi
  rmdir "$file.lock"
}
export -f one; export PASS
awk -v s="$SHARE" -v n="$OF" '(NR - 1) % n == s' "water_runs/sheet/$FOLDER.list" |
  xargs -d '\n' -P "$AT_ONCE" -I{} bash -c 'one "$1"' _ {}
