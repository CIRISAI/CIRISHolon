#!/bin/bash
# The band integral in quadruple precision, box by box, at two sets of node counts (lo, hi).
# Columns: id nt nu nv nd na. Inner boxes 0-3, 8-11; corner boxes 4, 12; outer plain boxes 5-7, 13-15.
cd "$(dirname "$0")" || exit 1
run() { # name, then rows
  local name=$1; shift
  : > "hp_$name.log"
  while read -r id nt nu nv nd na; do
    [ -z "$id" ] && continue
    nice -n 19 ./m1r "$nt" "$nu" "$nv" "$nd" "$na" q 2 0.5 0.5 "$id" >> "hp_$name.log" 2>&1 || { echo "FAILED box $id" >> "hp_$name.log"; return 1; }
  done
  echo "== done $name $(date -u '+%H:%M:%S UTC')" >> "hp_$name.log"
}
run lo <<'ROWS'
0 20 20 20 8 8
1 20 20 20 8 8
2 20 20 20 8 8
3 20 20 20 8 8
8 20 20 20 8 8
9 20 20 20 8 8
10 20 20 20 8 8
11 20 20 20 8 8
5 70 28 28 8 8
6 70 28 28 8 8
7 70 28 28 8 8
13 50 28 28 8 8
14 50 28 28 8 8
15 50 28 28 8 8
12 8 8 8 30 56
4 8 8 8 30 82
ROWS
run hi <<'ROWS'
0 24 24 24 8 8
1 24 24 24 8 8
2 24 24 24 8 8
3 24 24 24 8 8
8 24 24 24 8 8
9 24 24 24 8 8
10 24 24 24 8 8
11 24 24 24 8 8
5 78 34 34 8 8
6 78 34 34 8 8
7 78 34 34 8 8
13 58 34 34 8 8
14 58 34 34 8 8
15 58 34 34 8 8
12 8 8 8 36 64
4 8 8 8 36 90
ROWS
