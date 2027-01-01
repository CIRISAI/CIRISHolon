#!/usr/bin/env bash
# The checks behind LIGHT_LINE_NOTE.md, in order; RUN.txt is what they print.
set -euo pipefail
cd "$(dirname "$0")"
planted() { local out; out=$(node "$@" || true); echo "   planted $2: $(grep -c MISS <<< "$out") lines miss"; grep MISS <<< "$out" | head -n 1; }
{
  node line.mjs
  echo; echo "planted faults"
  for p in spread weight places level slow room mass cells; do planted line.mjs "$p"; done
  echo; echo; node three_axes.mjs
  echo; echo "planted faults"
  for p in axis held hand point weight step last; do planted three_axes.mjs "$p"; done
} > RUN.txt
