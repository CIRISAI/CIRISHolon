#!/bin/bash
# go6.sh LIST OUT [N]: the list's walks of ice VI beside its own melt (front6.mjs), N at a time (all cores unless said); a walk
# that stands is not walked again.
cd "$(dirname "$0")"; export OPENBLAS_NUM_THREADS=1 OUT="${2:?a folder for the results}"; mkdir -p "$OUT"
one() { set -- $1; [ -f "$OUT/$1.json" ] || nice -n 5 node front6.mjs "$@" --out "$OUT" > "$OUT/$1.log" 2>&1 || echo "$1 failed"; }
export -f one
tr '\n' '\0' < "$1" | xargs -0 -P ${3:-$(nproc)} -I{} bash -c 'one "{}"'
echo "walks done"
