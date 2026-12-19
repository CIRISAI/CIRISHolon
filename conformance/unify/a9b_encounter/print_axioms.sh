#!/bin/sh
# A9b-1 ENCOUNTER-1, gate G2 (AXIOM), on a file the root does not import: copy the Lean file to a temporary file,
# append `#print axioms` for every `theorem` declared in it, and elaborate the copy with `lake env lean`.
# Usage (from lean/): sh ../conformance/unify/a9b_encounter/print_axioms.sh CIRISHolon/Encounter.lean
# A declaration whose axioms include sorryAx is printed with it. Nothing in the tree is written.
set -e
SRC="$1"
NS=$(grep -m1 '^namespace ' "$SRC" | awk '{print $2}')
TMP=$(mktemp -t a9b_axioms).lean
cp "$SRC" "$TMP"
grep -oE '^theorem [A-Za-z_0-9]+' "$SRC" | awk -v ns="$NS" '{print "#print axioms " ns "." $2}' >> "$TMP"
lake env lean "$TMP" 2>&1 | grep -v "declaration uses 'sorry'" | grep -v "manifest" || true
rm -f "${TMP:?}"
