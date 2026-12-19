#!/bin/sh
# Gate G2 on a file the root does not import (plant P-G2): copy the Lean file to a temporary file, append
# `#print axioms` for every theorem and lemma declared in it, and elaborate the copy with `lake env lean`.
# Usage (from lean/): sh ../conformance/unify/a9a_local_state/print_axioms.sh CIRISHolon/LocalStateDraft.lean
# A declaration whose axioms include sorryAx is printed with it. Nothing in the tree is written.
set -e
SRC="$1"
NS=$(grep -m1 '^namespace ' "$SRC" | awk '{print $2}')
TMP=$(mktemp -t a9a_axioms).lean
cp "$SRC" "$TMP"
grep -oE '^(theorem|lemma) [A-Za-z_0-9]+' "$SRC" | awk -v ns="$NS" '{print "#print axioms " ns "." $2}' >> "$TMP"
lake env lean "$TMP" 2>&1 | grep -v "declaration uses 'sorry'"
rm -f "$TMP"
