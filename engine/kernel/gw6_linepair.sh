#!/usr/bin/env bash
# G-W6 on one line pair, differences only: the CPU driver's line at lam = 1 on the forward carrier and on the reversed
# one (plants 0x10), the same field, axis, q and tolerance; prints the counts of each and |difference| of E2, no value.
# usage: gw6_linepair.sh <field> <axis> <q> <tol> [threads]
set -euo pipefail
cd "$(dirname "$0")"
F="$1"; A="$2"; Q="$3"; TOL="$4"; T="${5:-2}"
a=$(node hand5_drive.mjs 1 "$F" "$A" "$Q" "$TOL" 0 "$T" | grep '^OK')
b=$(node hand5_drive.mjs 1 "$F" "$A" "$Q" "$TOL" 16 "$T" | grep '^OK')
g() { echo "$1" | tr ' ' '\n' | grep "^$2=" | cut -d= -f2; }
node -e '
  const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
  const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
  const [ar, ai, br, bi] = process.argv.slice(1, 5).map(F);
  console.log(`|dE2| re ${Math.abs(ar - br).toExponential(3)} im ${Math.abs(ai - bi).toExponential(3)}; relative re ${(Math.abs(ar - br) / Math.abs(ar)).toExponential(3)}`);
' "$(g "$a" re_bits)" "$(g "$a" im_bits)" "$(g "$b" re_bits)" "$(g "$b" im_bits)"
for k in evals boxes capped ext_boxes cube_boxes shell_boxes; do echo "$k forward $(g "$a" $k) reversed $(g "$b" $k)"; done
