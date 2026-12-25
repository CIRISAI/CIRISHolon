#!/usr/bin/env bash
# kh_bar2.mjs's planted faults: each must turn its selftest red. The unmutated copy runs first and must be green. One
# mutation a fault, an exact string that occurs once, in a scratch copy under $TMPDIR (removed at the end).
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
W="$(mktemp -d)"
trap 'rm -rf "${W:?}"' EXIT
node "$HERE/kh_bar2.mjs" selftest > /dev/null || { echo "the unmutated copy is red"; exit 2; }
echo "unmutated copy: green"
N=0; C=0
plant() {
  local name="$1" old="$2" new="$3"
  N=$((N + 1))
  local n
  n=$(grep -cF -- "$old" "$HERE/kh_bar2.mjs")
  [ "$n" = 1 ] || { echo "plant $name: matches $n lines, not one"; exit 2; }
  awk -v s="$old" -v r="$new" '{ i = index($0, s); if (i > 0) { $0 = substr($0, 1, i - 1) r substr($0, i + length(s)) } print }' "$HERE/kh_bar2.mjs" > "$W/kh_bar2.mjs"
  if node "$W/kh_bar2.mjs" selftest > "$W/$name.log" 2>&1; then echo "plant $name: NOT caught"; else C=$((C + 1)); echo "plant $name: caught ($(grep -m1 -o 'Error: .*' "$W/$name.log"))"; fi
}
plant n-for-n-minus-1 'const v = q / (n - 1);' 'const v = q / n;'
plant difference-reversed 'const d = table.map((t, i) => t - sum[i]);' 'const d = table.map((t, i) => sum[i] - t);'
plant three-is-over-three 'met: m > 0 && r > 3' 'met: m > 0 && r >= 3'
# the lines with no bar on KR's own per-window files (nobar)
plant kr-value-from-start-column 'const x = Number(f[1]);' 'const x = Number(f[0]);'
plant kr-starts-unchecked 'if (a[i] !== b[i]) throw' 'if (false) throw'
plant kr-pair-reversed 'return { ...bar(k.v, sum), table: avg(k.v) };' 'return { ...bar(sum, k.v), table: avg(k.v) };'
echo "$C of $N caught"
[ "$C" = "$N" ]
