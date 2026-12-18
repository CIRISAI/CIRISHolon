#!/usr/bin/env bash
# cost-only lines (counts only, values HIDDEN) through the scheduler, one at a time, 4 threads, capped.
# usage: cost_run.sh <wasm> <outfile> then lines "lam field axis q tol [--i0]" on stdin
cd "$(dirname "$0")"
W="$1"; OUT="$2"
while read -r lam field axis q tol extra; do
  [ -z "$lam" ] && continue
  ~/.local/bin/grace-sched run --owner holon --kind "spike-h5-cost f$field q$q t$tol $extra" --peak 1 --priority low --wait 86400 --timeout 960 -- \
    nice -n 19 timeout 900 node ../../hand5_drive.mjs "$lam" "$field" "$axis" "$q" "$tol" 0 4 400000000 --cost-only --wasm "$PWD/$W" $extra \
    2>&1 | grep -E "^(OK|CAPPED)|rror|grace-sched: .* (done|killed|refused)" | tee -a "$OUT"
  echo "rc_end q=$q tol=$tol field=$field $extra" >> "$OUT"
done
