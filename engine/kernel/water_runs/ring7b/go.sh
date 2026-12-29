#!/bin/bash
# go.sh LIST OUT [N]: the list's walks, N at a time (all cores unless said); a walk that has ended is not walked again.
# A line begins with its host: ring (ring7.mjs), press (press7.mjs), gap (gap7.mjs) or core (core7.mjs), then that host's own arguments.
cd "$(dirname "$0")"; export OUT="${2:?a folder for the results}"; mkdir -p "$OUT"
(cd kernel && sha256sum -c --quiet ../kernel.sha256) || exit 1
one() { set -- $1; h=$1; shift; grep -q '^ended' "$OUT/$1.txt" 2>/dev/null || nice -n 5 node ${h}7.mjs "$@" --out "$OUT" > "$OUT/$1.log" 2>&1 || echo "$1 failed"; }
export -f one
tr '\n' '\0' < "$1" | xargs -0 -P ${3:-$(nproc)} -I{} bash -c 'one "{}"'
echo "walks done"
