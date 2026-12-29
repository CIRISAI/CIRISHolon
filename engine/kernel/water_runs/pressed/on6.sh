#!/bin/bash
# on6.sh IN OUT PS [N]: every finished walk of ice VI beside its own melt in the folder IN, PS picoseconds further from its last
# places (front6.mjs --on), N at a time (all cores unless said), into the folder OUT; a walk that stands there is not walked again.
cd "$(dirname "$0")"; export OPENBLAS_NUM_THREADS=1 IN="${1:?a folder of finished walks}" OUT="${2:?a folder for the results}" PS="${3:?picoseconds}"; mkdir -p "$OUT"
one() { [ -f "$OUT/$1.json" ] || nice -n 5 node front6.mjs "$PS" --on "$IN/$1.json" --settle 0.3 --out "$OUT" > "$OUT/$1.log" 2>&1 || echo "$1 failed"; }
export -f one
for f in "$IN"/v*.json; do b=$(basename "$f" .json); printf '%s\0' "$b"; done | xargs -0 -P ${4:-$(nproc)} -I{} bash -c 'one "{}"'
echo "walks done"
