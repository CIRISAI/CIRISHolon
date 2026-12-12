#!/bin/bash
# CELL-BEAT-2 amendment 1 (campaign 38): the row sums at chains of 192 sites, on the fork of the read-on tier
# (SPEC_CELL_ON_AMEND1.md), cheapest first, resumable. Each file is taken by two processes on halves of its rows.
# usage: cellbeat2_amend1.sh <dir> <threads>
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
D="$1"; T="${2:-3}"
mkdir -p "$D"
{
  for f in 16 32; do for X in H P; do for a in 0 1 2; do echo "0:32 sum $X 0 $a 64 $f 192"; echo "32:64 sum $X 0 $a 64 $f 192"; done; done; done
  for X in H P; do for a in 0 1 2; do echo "0:64 sum $X 0 $a 128 16 192"; echo "64:128 sum $X 0 $a 128 16 192"; done; done
} > "$D/jobs_amend1.txt"
echo "jobs $(wc -l < "$D/jobs_amend1.txt"), threads $T, started $(date -Is)"
xargs -P "$T" -L 1 bash -c 'r="$1"; shift; CELL2_FORK=192 CELL2_ROWS="$r" nice -n 19 node "$0/cellbeat2.mjs" "$@" > /dev/null 2>>"${@: -1}/sum_errors_amend1.txt" && echo "done $r $* $(date +%H:%M:%S)" || echo "FAILED $r $*"' "$HERE" < <(sed "s|\$| $D|" "$D/jobs_amend1.txt") | sed "s| $D||"
echo "AMEND1-SUMS-DONE $(date -Is)"
