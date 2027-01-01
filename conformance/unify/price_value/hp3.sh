#!/bin/bash
# A third pass on the boxes that carry the difference between the first two passes: more nodes in each.
cd "$(dirname "$0")" || exit 1
: > hp_hi3.log
while read -r id nt nu nv nd na; do
  [ -z "$id" ] && continue
  nice -n 19 ./m1r "$nt" "$nu" "$nv" "$nd" "$na" q 2 0.5 0.5 "$id" >> hp_hi3.log 2>&1 || { echo "FAILED box $id" >> hp_hi3.log; exit 1; }
done <<'ROWS'
5 90 40 40 8 8
6 90 40 40 8 8
13 70 40 40 8 8
14 70 40 40 8 8
7 90 40 40 8 8
15 70 40 40 8 8
ROWS
echo "== done outer $(date -u '+%H:%M:%S UTC')" >> hp_hi3.log
while read -r id nt nu nv nd na; do
  [ -z "$id" ] && continue
  nice -n 19 ./m1r "$nt" "$nu" "$nv" "$nd" "$na" q 2 0.5 0.5 "$id" >> hp_hi3.log 2>&1 || { echo "FAILED box $id" >> hp_hi3.log; exit 1; }
done <<'ROWS'
12 8 8 8 42 72
4 8 8 8 42 100
ROWS
echo "== done corner $(date -u '+%H:%M:%S UTC')" >> hp_hi3.log
