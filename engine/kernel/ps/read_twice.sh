#!/usr/bin/env bash
# Line E's kernel read made twice at levels 3 and 4 (SPEC_PARTNER_SPEED section 3): for each level, reads a and b side by
# side (two threads each), then their bytes compared. Writes <dir>/L<k><a|b>.json and .log, and READ_DONE or READ_FAILED
# to <dir>/read.marker. usage: read_twice.sh <dir>
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
D="${1:?dir}"
mkdir -p "$D"
W="$HERE/kernel_ps.wasm"
for k in 3 4; do
  node "$HERE/ps_read.mjs" "$W" "$k" "$D/L${k}a.json" 2 > "$D/L${k}a.log" 2>&1 &
  pa=$!
  node "$HERE/ps_read.mjs" "$W" "$k" "$D/L${k}b.json" 2 > "$D/L${k}b.log" 2>&1 &
  pb=$!
  wait $pa; ra=$?
  wait $pb; rb=$?
  if [ $ra -ne 0 ] || [ $rb -ne 0 ]; then echo "READ_FAILED level $k rc $ra $rb" >> "$D/read.marker"; exit 1; fi
  ta="$(node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log(r.tot.join(","))' "$D/L${k}a.json")"
  tb="$(node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log(r.tot.join(","))' "$D/L${k}b.json")"
  if [ "$ta" = "$tb" ]; then echo "level $k: a and b bit-equal on all 24 sums" >> "$D/read.marker"; else echo "level $k: a and b DIFFER" >> "$D/read.marker"; fi
done
echo "READ_DONE" >> "$D/read.marker"
