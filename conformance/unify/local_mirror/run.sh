#!/usr/bin/env bash
# The checks behind LOCAL_MIRROR_NOTE.md, in order; RUN.txt is what they print. The planted faults run four at a time.
set -euo pipefail
cd "$(dirname "$0")"
OUT=$(mktemp -d); trap 'rm -rf "${OUT:?}"' EXIT
run() { node "$@" > "$OUT/$1.${2:-}" || true; }
export -f run; export OUT
EVEN="place give strength sign spread mean"; ZONE="free blind little back bound"; BLIND="sign way"
{ echo zone.mjs; echo even.mjs; echo blind.mjs; for p in $ZONE; do echo "zone.mjs $p"; done; for p in $EVEN; do echo "even.mjs $p"; done; for p in $BLIND; do echo "blind.mjs $p"; done; } | xargs -P 4 -I{} bash -c 'run {}'
show() { cat "$OUT/$1."; echo; echo "planted faults"; for p in $2; do echo "   planted $p: $(grep -c MISS "$OUT/$1.$p") lines miss"; grep MISS "$OUT/$1.$p" | head -n 1; done; }
{ show even.mjs "$EVEN"; echo; echo; show zone.mjs "$ZONE"; echo; echo; show blind.mjs "$BLIND"; } > RUN.txt
