#!/usr/bin/env bash
# back-to-back timings of the variants (round-robin, two rounds), each bit-compared with base.wasm on the same points
cd "$(dirname "$0")"
VS="${VS:-base v_inl v_ede v_skip0 v_tr v_all_noskip v_all}"
for round in 1 2; do
  for f in 0 2; do
    for v in $VS; do node bench.mjs "$v.wasm" --field $f --n "${N:-8000}" --reps 3 --ref base.wasm ${EXTRA:-}; done
  done
done
