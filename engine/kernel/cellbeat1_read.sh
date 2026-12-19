#!/bin/bash
# CELL-BEAT-1 (campaign 38): every row sum the frozen stake's read needs, cheapest first, resumable.
# usage: cellbeat1_read.sh <dir> <threads>
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
D="$1"; T="${2:-3}"
mkdir -p "$D"
{
  for a in 0 1 2; do
    for s in B0 B5 B10; do echo "$s $a 64 16 96"; done
    echo "B0 $a 64 16 12"; echo "B0 $a 64 16 48"; echo "P7 $a 64 16 96"
  done
  for t in 1 2 3 4 6 7 8 9 11 12 13 14; do for a in 0 1 2; do echo "B$t $a 64 16 96"; done; done
  for a in 0 1 2; do echo "B0 $a 64 16 192"; echo "B0 $a 64 32 192"; done
  for a in 0 1 2; do for s in B0 B5 B10; do echo "$s $a 128 16 96"; done; done
  for a in 0 1 2; do echo "B0 $a 128 16 192"; done
  for a in 0 1 2; do for s in B0 B5 B10; do echo "$s $a 256 16 96"; done; done
} > "$D/jobs.txt"
echo "jobs $(wc -l < "$D/jobs.txt"), threads $T, started $(date -Is)"
xargs -P "$T" -L 1 sh -c 'nice -n 19 node "$0/cellbeat1.mjs" sum $1 $2 $3 $4 $5 "$6" > /dev/null 2>>"$6/sum_errors.txt" && echo "done $1 a$2 g$3 f$4 c$5 $(date +%H:%M:%S)" || echo "FAILED $1 a$2 g$3 f$4 c$5"' "$HERE" < <(sed "s|\$| $D|" "$D/jobs.txt")
echo "SUMS-DONE $(date -Is)"
