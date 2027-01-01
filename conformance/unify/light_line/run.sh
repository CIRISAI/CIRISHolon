#!/usr/bin/env bash
# The checks behind LIGHT_LINE_NOTE.md, in order; RUN.txt is what they print. The planted faults run four at a time.
set -euo pipefail
cd "$(dirname "$0")"
OUT=$(mktemp -d); trap 'rm -rf "${OUT:?}"' EXIT
run() { node "$@" > "$OUT/$1.${2:-}" || true; }
export -f run; export OUT
LINE="spread weight places level slow room mass cells"; AXES="axis held hand point weight step last"; SEA="half sign stir far wave speed"; LEAST="twice near shape"
{ echo line.mjs; echo three_axes.mjs; echo sea.mjs; echo least.mjs; for p in $LINE; do echo "line.mjs $p"; done; for p in $AXES; do echo "three_axes.mjs $p"; done
  for p in $SEA; do echo "sea.mjs $p"; done; for p in $LEAST; do echo "least.mjs $p"; done; } | xargs -P 4 -I{} bash -c 'run {}'
show() { cat "$OUT/$1."; echo; echo "planted faults"; for p in $2; do echo "   planted $p: $(grep -c MISS "$OUT/$1.$p") lines miss"; grep MISS "$OUT/$1.$p" | head -n 1; done; }
{ show line.mjs "$LINE"; echo; echo; show three_axes.mjs "$AXES"; echo; echo; show sea.mjs "$SEA"; echo; echo; show least.mjs "$LEAST"; } > RUN.txt
