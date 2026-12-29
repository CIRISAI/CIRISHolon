#!/bin/bash
# go.sh LIST OUT [N]: the list's walks, N at a time (all cores unless said); a walk that stands is not walked again.
# A line that names vi or vii goes to ice.mjs, the others to press7.mjs. The ices' module is made first and its digest read.
cd "$(dirname "$0")"; export OPENBLAS_NUM_THREADS=1 OUT="${2:?a folder for the results}"; mkdir -p "$OUT"
[ -f kernel_ice.wasm ] || (cd ../.. && node law5e.mjs lay kernel_s5a.wasm --out water_runs/pressed/kernel_ice.wasm)
echo "78f55aabf1a8106720aff1aef6fe1f361145e42d80b8b43edbccbf3484ed6c18  kernel_ice.wasm" | sha256sum -c || exit 1
one() { set -- $1; case $2 in vi|vii) h=ice.mjs;; *) h=press7.mjs;; esac; [ -f "$OUT/$1.json" ] || nice -n 5 node $h "$@" --out "$OUT" > "$OUT/$1.log" 2>&1 || echo "$1 failed"; }
export -f one
tr '\n' '\0' < "$1" | xargs -0 -P ${3:-$(nproc)} -I{} bash -c 'one "{}"'
echo "walks done"
