#!/usr/bin/env bash
# run each gate on a scratch wasm; print summary lines only (no indented diff lines, no bit patterns)
set -uo pipefail
S="$(cd "$(dirname "$0")" && pwd)"; H=/home/emoore/CIRISHolon/.claude/wt-hand1d2/engine/kernel; K=/home/emoore/CIRISHolon/.claude/wt-hand1k/engine/kernel
W="$S/out/$1.wasm"; shift
run() { local name="$1"; shift; local t0=$(date +%s.%N); out=$("$@" 2>&1); rc=$?; local t1=$(date +%s.%N);
  echo "--- $name rc=$rc secs=$(echo "$t1 - $t0" | bc)"; echo "$out" | grep -vE '^\s' | grep -viE 're_bits|im_bits|got=|got \(' | tail -12; }
for g in "$@"; do case "$g" in
  s0) run gate.mjs node $H/gate.mjs "$W";;
  s2) run gate2.mjs node $H/gate2.mjs "$W";;
  s3) run gate3.mjs node $H/gate3.mjs "$W";;
  s3n) run gate3n.mjs node $H/gate3n.mjs "$W";;
  s4) run gate4.mjs node $H/gate4.mjs "$W";;
  l1) run gatel1.mjs node $H/gatel1.mjs "$W";;
  h1) run gate_hand1.mjs node $H/gate_hand1.mjs "$W";;
  h1r) run gate_hand1_read.mjs node $H/gate_hand1_read.mjs "$W";;
  h5) run gate_hand5.mjs node $H/gate_hand5.mjs "$W";;
  l2) run gatel2.mjs node $K/gatel2.mjs "$W";;
esac; done
