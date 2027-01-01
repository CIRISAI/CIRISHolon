#!/usr/bin/env bash
# The checks behind SLOW_CONES_RULED_NOTE.md, in order; RUN.txt is what they print.
set -euo pipefail
cd "$(dirname "$0")"
planted() { local out; out=$(node "$@" || true); echo "   planted $2: $(grep -c MISS <<< "$out") lines miss"; grep MISS <<< "$out" | head -n 1; }
{
  node cones.mjs
  echo; echo "planted faults"
  for p in scale sign turn corner; do planted cones.mjs "$p"; done
  echo; node forgood.mjs
  echo; echo "planted faults"
  for p in sheet sea; do planted forgood.mjs "$p"; done
} > RUN.txt
