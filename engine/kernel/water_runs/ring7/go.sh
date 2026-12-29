#!/bin/bash
# go.sh LIST OUT [N]: the list's rings, N at a time (all cores unless said); a ring that has ended is not walked again
cd "$(dirname "$0")"; export OUT="${2:?a folder for the results}"; mkdir -p "$OUT"
(cd kernel && sha256sum -c ../kernel.sha256) || exit 1
one() { set -- $1; grep -q '"done":true' "$OUT/$1.json" 2>/dev/null || nice -n 5 node ring7.mjs "$@" --out "$OUT" > "$OUT/$1.log" 2>&1 || echo "$1 failed"; }
export -f one
tr '\n' '\0' < "$1" | xargs -0 -P ${3:-$(nproc)} -I{} bash -c 'one "{}"'
echo "walks done"
