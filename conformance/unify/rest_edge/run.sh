#!/usr/bin/env bash
# The checks behind REST_EDGE_NOTE.md; RUN.txt is what they print, then the planted faults, each of which must be seen.
set -euo pipefail
cd "$(dirname "$0")"
{ node rest.mjs; echo; echo "planted faults"
  for p in half order ball theta axis count pair; do
    r=$(node rest.mjs "$p" || true); echo "   planted $p: $(grep -c MISS <<< "$r") lines miss"; grep MISS <<< "$r" | head -n 1
  done; } > RUN.txt
