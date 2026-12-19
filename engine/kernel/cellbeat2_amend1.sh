#!/bin/bash
# CELL-BEAT-2 amendment 1 (campaign 38): the row sums at chains of 192 sites, on the fork of the read-on tier
# (SPEC_CELL_ON_AMEND1.md), cheapest first, resumable. Each file is taken by two processes on halves of its rows.
# usage: cellbeat2_amend1.sh <dir> <threads> [axis]
# The sums at G = 64 come first. The sums at G = 128 are taken on one axis, the one whose step from 96 to 192
# sites is largest at G = 64 (amendment 1, section 3): give it as the third argument once the G = 64 sums are in.
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
D="$1"; T="${2:-3}"; AX="${3:-}"
mkdir -p "$D"
{
  for f in 16 32; do for X in H P; do for a in 0 1 2; do echo "0:32 sum $X 0 $a 64 $f 192"; echo "32:64 sum $X 0 $a 64 $f 192"; done; done; done
  if [ -n "$AX" ]; then for X in H P; do for i in $(seq 0 8 120); do echo "$i:$((i + 8)) sum $X 0 $AX 128 16 192"; done; done; fi
} > "$D/jobs_amend1.txt"
echo "jobs $(wc -l < "$D/jobs_amend1.txt"), threads $T, started $(date -Is)"
xargs -P "$T" -L 1 bash -c 'r="$1"; shift; CELL2_FORK=192 CELL2_ROWS="$r" nice -n 19 node "$0/cellbeat2.mjs" "$@" > /dev/null 2>>"${@: -1}/sum_errors_amend1.txt" && echo "done $r $* $(date +%H:%M:%S)" || echo "FAILED $r $*"' "$HERE" < <(sed "s|\$| $D|" "$D/jobs_amend1.txt") | sed "s| $D||"
echo "AMEND1-SUMS-DONE $(date -Is)"
