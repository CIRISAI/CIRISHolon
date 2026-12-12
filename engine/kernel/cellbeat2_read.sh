#!/bin/bash
# CELL-BEAT-2 (campaign 38): every row sum the frozen stake's gates and read need, cheapest first, resumable.
# usage: cellbeat2_read.sh <dir> <threads>
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
D="$1"; T="${2:-3}"
mkdir -p "$D"
{
  for a in 0 1 2; do echo "sum ONE 0 $a 64 16 96"; echo "sum W99 0 $a 64 16 96"; done
  for X in H P; do
    for a in 0 1 2; do
      for c in 12 24 48 96; do echo "sum $X 0 $a 64 16 $c"; done
      echo "sum $X 0 $a 64 32 96"; echo "sum $X 5 $a 64 16 96"; echo "sum $X 10 $a 64 16 96"
      for t in 0 5 10; do echo "sum ${X}P7 $t $a 64 16 96"; done
    done
  done
  for X in H P; do for a in 0 1 2; do echo "sum $X 0 $a 128 16 48"; echo "sum $X 0 $a 128 16 96"; done; done
  for X in H P; do echo "wsum $X 256"; done
  for X in H P; do for a in 0 1 2; do echo "sum $X 0 $a 256 16 96"; done; done
  for X in H P; do for a in 0 1 2; do echo "sum ${X}W 0 $a 256 16 96"; done; done
} > "$D/jobs.txt"
echo "jobs $(wc -l < "$D/jobs.txt"), threads $T, started $(date -Is)"
xargs -P "$T" -L 1 bash -c 'nice -n 19 node "$0/cellbeat2.mjs" "$@" > /dev/null 2>>"${@: -1}/sum_errors.txt" && echo "done $* $(date +%H:%M:%S)" || echo "FAILED $*"' "$HERE" < <(sed "s|\$| $D|" "$D/jobs.txt") | sed "s| $D||"
echo "SUMS-DONE $(date -Is)"
