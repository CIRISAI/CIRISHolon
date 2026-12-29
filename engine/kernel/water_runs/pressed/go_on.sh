#!/bin/bash
# go_on.sh FROM OUT [N]: every thick liquid that stands in FROM taken 6 ps further with the gentler steering (go_on.mjs),
# N at a time (all cores unless said); one that stands in OUT is not walked again.
cd "$(dirname "$0")"; export OPENBLAS_NUM_THREADS=1 FROM="${1:?the folder of the finished walks}" OUT="${2:?a folder for the results}"; mkdir -p "$OUT"
one() { b=$(basename "$1" .json); [ -f "$OUT/$b.json" ] || nice -n 5 node go_on.mjs "$1" 6 --settle 0.7 --out "$OUT" > "$OUT/$b.log" 2>&1 || echo "$b failed"; }
export -f one
printf '%s\0' "$FROM"/l*_2.json | xargs -0 -P ${3:-$(nproc)} -I{} bash -c 'one "{}"'
echo "walks done"
