#!/bin/sh
# A9b-1 ENCOUNTER-1: the gates (conformance/unify/A9B_ENCOUNTER1_STAKE.md, section 7) and the runs (block line `rerun`).
# Usage (from the repository root): sh conformance/unify/a9b_encounter/run_gates.sh [lean|runs|all]
#   lean: G1, G2, G3 with plants P-G1, P-G2 and G3's three fault checks; one Lean process at a time.
#   runs: run 1 and run 2 of encounter1.mjs (G4, G6, G7, G8 and the rows), then compare.mjs run1 run2 [second].
# Every log goes to conformance/unify/a9b_encounter/logs/. Long jobs under nice -n 19.
set -u
ROOT=$(cd "$(dirname "$0")/../../.." && pwd)
D="$ROOT/conformance/unify/a9b_encounter"
L="$D/logs"
mkdir -p "$L"
WHAT="${1:-all}"
export PATH="$HOME/.elan/bin:$PATH"

waitlean() { # at most two Lean processes on the machine before ours starts
  while [ "$(pgrep -f 'bin/lean ' | wc -l | tr -d ' ')" -ge 2 ]; do sleep 20; done
}

if [ "$WHAT" = lean ] || [ "$WHAT" = all ]; then
  cd "$ROOT/lean" || exit 1
  F=CIRISHolon/Encounter.lean
  NDEC=$(grep -c '^| `[a-z_]*` | DECIDED' "$D/DECIDED.md")
  WANT=$((6 + NDEC))
  { echo "G1 LEAN-LOCAL: lake env lean $F ($(date '+%Y-%m-%d %H:%M:%S %z'))"; echo "sha256 $(shasum -a 256 $F | cut -d' ' -f1)"; } > "$L/g1.txt"
  waitlean
  nice -n 19 lake env lean "$F" > "$L/g1_lean_output.txt" 2>&1; EX=$?
  ERR=$(grep -c 'error' "$L/g1_lean_output.txt"); SOR=$(grep -c "declaration uses 'sorry'" "$L/g1_lean_output.txt")
  OTHER=$(grep -v 'manifest' "$L/g1_lean_output.txt" | grep -c . )
  THM=$(grep -oE '^theorem [A-Za-z_0-9]+' "$F" | awk '{print $2}')
  NTHM=$(echo "$THM" | grep -c .)
  {
    echo "exit $EX; error lines $ERR; 'declaration uses sorry' warnings $SOR; other output lines (Lake's manifest line excluded) $OTHER"
    echo "theorems ($NTHM; named 6 + decided $NDEC = $WANT):"; echo "$THM" | sed 's/^/  /'
    echo "owed statements left out as not decided:"; grep '^| `[a-z_]*` | NOT DECIDED' "$D/DECIDED.md" | cut -d'`' -f2 | sed 's/^/  /'
  } >> "$L/g1.txt"
  if [ "$EX" = 0 ] && [ "$ERR" = 0 ] && [ "$SOR" = 0 ] && [ "$OTHER" = 0 ] && [ "$NTHM" = "$WANT" ]; then G1=GREEN; else G1=RED; fi
  # Plant P-G1 / P-G2: a copy with plant_L1_false's proof replaced by sorry.
  TMPP=$(mktemp -t a9b_pg1).lean
  awk 'BEGIN{skip=0} /^theorem plant_L1_false/{print "theorem plant_L1_false : ¬ ∀ p : LR, read (Real.pi / 60) p p = 1 := by"; print "  sorry"; skip=1; next} skip==1 && /^theorem |^\/--/{skip=0} skip==0{print}' "$F" > "$TMPP"
  waitlean
  nice -n 19 lake env lean "$TMPP" > "$L/pg1_lean_output.txt" 2>&1
  PSOR=$(grep -c "declaration uses 'sorry'" "$L/pg1_lean_output.txt"); PERR=$(grep -c 'error' "$L/pg1_lean_output.txt")
  if [ "$PSOR" -ge 1 ] || [ "$PERR" -ge 1 ]; then PG1=CONVICTED; else PG1="NOT CONVICTED"; fi
  echo "P-G1 (plant_L1_false's proof replaced by sorry): sorry warnings $PSOR, errors $PERR: G1 red on the plant: $PG1" >> "$L/g1.txt"
  [ "$PG1" = CONVICTED ] || G1=RED
  echo "G1 $G1" >> "$L/g1.txt"
  # G2
  echo "G2 AXIOM: print_axioms.sh $F ($(date '+%Y-%m-%d %H:%M:%S %z'))" > "$L/g2.txt"
  waitlean
  nice -n 19 sh "$D/print_axioms.sh" "$F" > "$L/g2_axioms.txt" 2>&1
  NAX=$(grep -c 'depends on axioms\|does not depend on any axioms' "$L/g2_axioms.txt")
  BADAX=$(grep 'depends on axioms' "$L/g2_axioms.txt" | sed 's/.*\[//; s/\].*//' | tr ',' '\n' | tr -d ' ' | grep -v -E '^(propext|Classical.choice|Quot.sound)$' | grep -c .)
  HOPS=$(grep "theHops_length' depends on axioms" "$L/g2_axioms.txt" | sed 's/.*\[//; s/\].*//')
  cat "$L/g2_axioms.txt" >> "$L/g2.txt"
  echo "printed $NAX (named $WANT); axioms outside {propext, Classical.choice, Quot.sound}: $BADAX; theHops_length: [$HOPS]" >> "$L/g2.txt"
  if [ "$NAX" = "$WANT" ] && [ "$BADAX" = 0 ] && [ "$HOPS" = propext ]; then G2=GREEN; else G2=RED; fi
  cp "$TMPP" "$TMPP.copy.lean"
  waitlean
  nice -n 19 sh "$D/print_axioms.sh" "$TMPP.copy.lean" > "$L/pg2_axioms.txt" 2>&1
  if grep "plant_L1_false' depends on axioms" "$L/pg2_axioms.txt" | grep -q sorryAx; then PG2=CONVICTED; else PG2="NOT CONVICTED"; fi
  echo "P-G2 (the same copy): plant_L1_false prints: $(grep "plant_L1_false' depends" "$L/pg2_axioms.txt" | sed 's/.*depends/depends/'): $PG2" >> "$L/g2.txt"
  [ "$PG2" = CONVICTED ] || G2=RED
  echo "G2 $G2" >> "$L/g2.txt"
  rm -f "${TMPP:?}" "${TMPP:?}.copy.lean"
  # G3
  echo "G3 LEAN-PLANTS ($(date '+%Y-%m-%d %H:%M:%S %z'))" > "$L/g3.txt"
  NNEG=0; for n in plant_L1_false plant_L2_false plant_L3_false; do if echo "$THM" | grep -qx "$n"; then NNEG=$((NNEG+1)); fi; done
  NGM=$(grep -c '^#guard_msgs in' "$F")
  echo "negations among G1's theorems: $NNEG of 3; #guard_msgs blocks in the file: $NGM of 3; G1's error lines $ERR (the blocks pass when 0)" >> "$L/g3.txt"
  G3=GREEN; { [ "$NNEG" = 3 ] && [ "$NGM" = 3 ] && [ "$ERR" = 0 ]; } || G3=RED
  # Each block must fail by an error when its fault is taken out (checked again on scratch copies).
  for pair in "readP:def readP (_θ : ℝ) : Matrix LR LR ℂ := read _θ" "hopP:def hopP (_a : Fin 3) (_w : ℕ) : Matrix Mode Mode ℂ := hop _a _w" "meetP:def meetP (_κ : ℝ) : Matrix PR PR ℂ := meet _κ"; do
    NAME=${pair%%:*}; DEF=${pair#*:}
    TMPG=$(mktemp -t a9b_g3).lean
    awk -v name="$NAME" -v def="$DEF" '$0 ~ "^def " name " " {print def; next} {print}' "$F" > "$TMPG"
    waitlean
    nice -n 19 lake env lean "$TMPG" > "$L/g3_unfault_$NAME.txt" 2>&1
    if grep -q 'Docstring on `#guard_msgs` does not match generated message\|does not match generated message' "$L/g3_unfault_$NAME.txt"; then R="the block errors (#guard_msgs mismatch)"; else R="NO ERROR: the block does not convict"; G3=RED; fi
    echo "  $NAME with its fault taken out: $R" >> "$L/g3.txt"
    rm -f "${TMPG:?}"
  done
  echo "G3 $G3" >> "$L/g3.txt"
  cat "$L/g1.txt" "$L/g2.txt" "$L/g3.txt"
  cd "$ROOT" || exit 1
fi

if [ "$WHAT" = runs ] || [ "$WHAT" = all ]; then
  cd "$D" || exit 1
  nice -n 19 node encounter1.mjs --all > "$L/run1.txt" 2>&1
  nice -n 19 node encounter1.mjs --all --reverse > "$L/run2.txt" 2>&1
  if [ -f second/rows.csv ]; then node compare.mjs run1 run2 second > "$L/compare.txt" 2>&1; else node compare.mjs run1 run2 > "$L/compare.txt" 2>&1; fi
  cat "$L/compare.txt"
fi
