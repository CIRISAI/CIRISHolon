#!/usr/bin/env bash
# B14a SPECIES, the local route (B14A_SPECIES_STAKE.md, frozen at 19c80c22; block "rerun",
# section 8 G0 and G1; amendment 1 for SpeciesStatementsGen1.lean).
# Run from lean/: export PATH=/Users/macmini/.elan/bin:$PATH; bash ../conformance/unify/b14a_runs/local_route.sh
# Elaborates, one at a time, every file of the run and every Lean plant, printing each exit
# code. Only Lean's own messages count; lake's "manifest out of date" line is printed apart.
set -u
cd "$(dirname "$0")/../../../lean" || exit 2
R=../conformance/unify/b14a_runs
LIB=.lake/build/lib
NICE="nice -n 19"
J="-j 4"
echo "# b14a local_route  date: $(date '+%F %T %z')  commit: $(git rev-parse HEAD)  dirty paths under lean/ and b14a_runs/: $(git status --porcelain -- . $R | wc -l | tr -d ' ')"
echo "# lean: $(lean --version)"
echo "# mathlib loaded: $(git -C .lake/packages/mathlib rev-parse HEAD)  (lake-manifest.json pins $(grep -B5 '"name": "mathlib"' lake-manifest.json 2>/dev/null | grep '"rev"' | head -1 | tr -d ' ,'))"

run() { # label, then the lean arguments
  local label=$1; shift
  local out; out=$($NICE lake env lean $J "$@" 2>&1); local code=$?
  local lake_lines; lake_lines=$(printf '%s\n' "$out" | grep -c 'manifest out of date' || true)
  echo "== $label"
  printf '%s\n' "$out" | grep -v 'manifest out of date'
  echo "-- $label exit $code  (lake manifest lines not counted: $lake_lines)"
}

mkdir -p "$LIB/CIRISHolon" "$LIB/b14a_runs"
run B14aCheck --root=../conformance/unify -o "$LIB/b14a_runs/B14aCheck.olean" "$R/B14aCheck.lean"
run Species -o "$LIB/CIRISHolon/Species.olean" CIRISHolon/Species.lean
run SpeciesCopies -o "$LIB/CIRISHolon/SpeciesCopies.olean" CIRISHolon/SpeciesCopies.lean
# amendment 4 item 5: with ConeQuant built, SpeciesPlug is compiled to its module BEFORE the root (which imports it)
if [ -f CIRISHolon/ConeQuant.lean ] && [ -f "$LIB/CIRISHolon/ConeQuant.olean" ] && [ -f CIRISHolon/SpeciesPlug.lean ]; then
  run SpeciesPlug -o "$LIB/CIRISHolon/SpeciesPlug.olean" CIRISHolon/SpeciesPlug.lean
  PLUG_BUILT=1
else
  PLUG_BUILT=0
fi
run root -o "$LIB/CIRISHolon.olean" CIRISHolon.lean
if [ -f "$R/SpeciesGen1.lean" ]; then
  run SpeciesGen1 --root=../conformance/unify -o "$LIB/b14a_runs/SpeciesGen1.olean" "$R/SpeciesGen1.lean"
else
  rm -f "$LIB/b14a_runs/SpeciesGen1.olean"
  echo "== SpeciesGen1"; echo "-- SpeciesGen1 ABSENT at this commit (no file)"
fi
if [ "$PLUG_BUILT" = 1 ]; then
  echo "== SpeciesPlug (compiled above, before the root; amendment 4 item 5)"
elif [ -f CIRISHolon/ConeQuant.lean ] && [ -f CIRISHolon/SpeciesPlug.lean ]; then
  run SpeciesPlug CIRISHolon/SpeciesPlug.lean
else
  echo "== SpeciesPlug"; echo "-- SpeciesPlug NOT WRITTEN: ConeQuant.lean is not in lean/CIRISHolon at this commit (PLUG branch NOT-DECIDED)"
fi
run SpeciesStatements "$R/SpeciesStatements.lean"
if [ -f "$R/SpeciesGen1.lean" ]; then
  run SpeciesStatementsGen1 "$R/SpeciesStatementsGen1.lean"
else
  echo "== SpeciesStatementsGen1"; echo "-- SpeciesStatementsGen1 not run: its import b14a_runs.SpeciesGen1 is absent at this commit (E1 to E5 ABSENT)"
fi
if [ "$PLUG_BUILT" = 1 ]; then
  run SpeciesStatementsPlug "$R/SpeciesStatementsPlug.lean"
else
  echo "== SpeciesStatementsPlug"; echo "-- SpeciesStatementsPlug not run: SpeciesPlug is not built at this commit (PLUG pair ABSENT)"
fi
run BinderCheck "$R/BinderCheck.lean"
run AxiomAudit Audit/AxiomAudit.lean
for p in SpeciesLoneCross EmptyCanFail StatementsNonempty BinderNonempty; do
  run "plant:$p" "$R/plants/$p.lean"
done
echo "# done $(date '+%F %T %z')"
