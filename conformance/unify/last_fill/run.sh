#!/usr/bin/env bash
# The checks behind LAST_FILL_NOTE.md; RUN.txt is what they print, then the planted faults, each of which must be seen.
set -euo pipefail
cd "$(dirname "$0")"
{ node fill.mjs; echo; echo "planted faults"
  for p in power gap turn cell; do
    r=$(node fill.mjs "$p" || true); echo "   planted $p: $(grep -c MISS <<< "$r") lines miss"; grep MISS <<< "$r" | head -n 1
  done; } > RUN.txt
