#!/bin/bash
# SO10-FORCED-1, gate G1-local and its plant P-G1. Written at the run, 2026-12-19.
# Usage (from the repository root):
#   SCRATCH=<dir> bash conformance/unify/so10_forced_runs/g1.sh run1        frozen file, olean to $SCRATCH/run1
#   SCRATCH=<dir> bash conformance/unify/so10_forced_runs/g1.sh draftfresh  rebuild the draft olean from source into $SCRATCH/fresh
#   SCRATCH=<dir> bash conformance/unify/so10_forced_runs/g1.sh run2        frozen file with $SCRATCH/fresh first on LEAN_PATH
#   SCRATCH=<dir> bash conformance/unify/so10_forced_runs/g1.sh links       (re)make the links in $SCRATCH/fresh
#   SCRATCH=<dir> bash conformance/unify/so10_forced_runs/g1.sh plant       P-G1: the draft-3 owed file (frozen commit) against $SCRATCH/fresh
# One Lean process at a time: waits while any `lean` runs. Prints errors, `sorry` warnings and the verdict.
set -u
: "${SCRATCH:?set SCRATCH to a scratch folder}"
FROZEN=7c4b7330d43687e7a51b32f2f1f8db4d73230e8e
ROOT=$(git rev-parse --show-toplevel)
export PATH="$HOME/.elan/bin:$PATH"
cd "$ROOT/lean"
LP=$(lake env printenv LEAN_PATH 2>/dev/null)
while pgrep -x lean >/dev/null; do sleep 15; done
mode=$1
root=.
# Lean finds a package in the first LEAN_PATH entry that holds its folder, so a scratch folder put first
# carries links to every other built CIRISHolon olean (as the stake's step-3 scratch folder did).
link_others() { for f in "$ROOT"/lean/.lake/build/lib/CIRISHolon/*.olean "$ROOT"/lean/.lake/build/lib/CIRISHolon/*.ilean; do
    b=$(basename "$f"); case "$b" in SO10Forced*) ;; *) [ -e "$1/CIRISHolon/$b" ] || ln -s "$f" "$1/CIRISHolon/$b" ;; esac; done; }
if [ "$mode" = links ]; then link_others "${SCRATCH:?}/fresh"; echo "links made in fresh/"; exit 0; fi
case "$mode" in
  run1) mkdir -p "${SCRATCH:?}/run1/CIRISHolon"; src=CIRISHolon/SO10Forced.lean; out="$SCRATCH/run1/CIRISHolon/SO10Forced.olean"; pre="" ;;
  run2) mkdir -p "${SCRATCH:?}/run2/CIRISHolon"; src=CIRISHolon/SO10Forced.lean; out="$SCRATCH/run2/CIRISHolon/SO10Forced.olean"; pre="$SCRATCH/fresh" ;;
  draftfresh) rm -rf "${SCRATCH:?}/fresh"; mkdir -p "$SCRATCH/fresh/CIRISHolon"; link_others "$SCRATCH/fresh"
     mkdir -p "$SCRATCH/fresh_src/CIRISHolon"
     git show "$FROZEN:lean/CIRISHolon/SO10ForcedDraft.lean" > "$SCRATCH/fresh_src/CIRISHolon/SO10ForcedDraft.lean"
     root="$SCRATCH/fresh_src"; src="$root/CIRISHolon/SO10ForcedDraft.lean"; out="$SCRATCH/fresh/CIRISHolon/SO10ForcedDraft.olean"; pre="" ;;
  plant) mkdir -p "${SCRATCH:?}/plantG1/CIRISHolon"
     mkdir -p "$SCRATCH/plantG1_src/CIRISHolon"
     git show "$FROZEN:lean/CIRISHolon/SO10ForcedOwed.lean" > "$SCRATCH/plantG1_src/CIRISHolon/SO10ForcedOwed.lean"
     root="$SCRATCH/plantG1_src"; src="$root/CIRISHolon/SO10ForcedOwed.lean"; out="$SCRATCH/plantG1/CIRISHolon/SO10ForcedOwed.olean"; pre="$SCRATCH/fresh" ;;
  *) echo "usage: g1.sh run1|draftfresh|run2|plant"; exit 2 ;;
esac
echo "# $(date '+%Y-%m-%d %H:%M:%S %z') g1.sh $mode"
echo "# source sha256 $(shasum -a 256 "$src" | cut -d' ' -f1)  ($src relative to lean/ when not a scratch copy)"
echo "# $(lean --version)"
if [ -n "$pre" ]; then L="$pre:$LP"; else L="$LP"; fi
t0=$(date +%s)
msgs=$(env LEAN_PATH="$L" nice -n 19 lean --root="$root" -o "$out" "$src" 2>&1); rc=$?
t1=$(date +%s)
echo "$msgs" | grep -v "depends on axioms"
nerr=$(echo "$msgs" | grep -c ": error")
nsorry=$(echo "$msgs" | grep -c "declaration uses 'sorry'")
echo "# exit $rc, wall $((t1 - t0)) s, errors $nerr, sorry warnings $nsorry"
echo "# olean sha256 $( [ -f "$out" ] && shasum -a 256 "$out" | cut -d' ' -f1 || echo none)"
case "$mode" in
  run1|run2) if [ "$rc" = 0 ] && [ "$nerr" = 0 ] && [ "$nsorry" = 0 ]; then echo "G1-local $mode: GREEN"; else echo "G1-local $mode: RED"; fi ;;
  plant) if [ "$nsorry" -gt 0 ]; then echo "P-G1: CONVICTED (G1-local reports $nsorry sorry on the draft-3 owed file)"; else echo "P-G1: NOT CONVICTED"; fi ;;
  draftfresh) if [ "$rc" = 0 ] && [ "$nerr" = 0 ]; then echo "draft olean rebuilt from source: ok"; else echo "draft olean rebuild: FAILED"; fi ;;
esac
