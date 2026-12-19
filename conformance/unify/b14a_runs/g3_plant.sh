#!/usr/bin/env bash
# B14a gate G3 plant (B14A_SPECIES_STAKE.md section 8): on a scratch branch, a commit c1'
# after c0 that changes one byte of lean/CIRISHolon/Species.lean (a space in a comment).
# Made with git plumbing in a private index, so the shared worktree and index are untouched.
# Usage from the repository root: bash conformance/unify/b14a_runs/g3_plant.sh <c0>
# Prints c1', then runs blob_check on (c0, c1') and on (c0, c0).
set -eu
C0=$(git rev-parse --verify "$1^{commit}")
F=lean/CIRISHolon/Species.lean
TMPIDX=$(mktemp)
trap 'rm -f "${TMPIDX:?}"' EXIT
# one byte: the comment header "/-! ## 1." gains a second space after "/-!"
NEWBLOB=$(git show "$C0:$F" | awk 'BEGIN{d=0} { if (!d && index($0, "/-! ## 1.")) { sub("/-! ## 1.", "/-!  ## 1."); d=1 } print }' | git hash-object -w --stdin)
GIT_INDEX_FILE="$TMPIDX" git read-tree "$C0"
GIT_INDEX_FILE="$TMPIDX" git update-index --cacheinfo 100644,"$NEWBLOB","$F"
TREE=$(GIT_INDEX_FILE="$TMPIDX" git write-tree)
C1P=$(git commit-tree "$TREE" -p "$C0" -m "B14a G3 plant: one space added in a comment of Species.lean (scratch branch, never merged)")
git update-ref refs/heads/scratch/b14a-g3-plant "$C1P"
echo "c1' $C1P (refs/heads/scratch/b14a-g3-plant)"
echo "bytes changed: $(git diff --numstat "$C0" "$C1P" -- "$F")"
set +e
echo "== blob_check c0 c1'"
node conformance/unify/b14a_runs/blob_check.mjs "$C0" "$C1P"; echo "-- exit $?"
echo "== blob_check c0 c0"
node conformance/unify/b14a_runs/blob_check.mjs "$C0" "$C0"; echo "-- exit $?"
