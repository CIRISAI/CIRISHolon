#!/bin/sh
# A9b-2 ENCOUNTER-2: the gates (conformance/unify/A9B_ENCOUNTER2_STAKE.md, section 7) and the runs (block line `rerun`).
# Usage: sh run_gates.sh [lean|runs|compare|all] [sector1]
#   lean:    G1, G2, G3 with plants P-G1 and P-G2, one Lean process at a time.
#   runs:    run 1 and run 2 of encounter2.mjs (the rows, and gates G4, G6, G7, G8, G9 in each).
#   compare: compare.mjs on the two runs and second/rows.csv (G10 and G5).
#   sector1: the same runs and comparison on the second sector (section 9), against second/sector1_rows.csv.
# Every log goes to logs/. Long jobs under nice -n 19. The rules are read by: node read_rules.mjs GATES_GREEN
set -u
D=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$D/../../.." && pwd)
L="$D/logs"
mkdir -p "$L"
WHAT="${1:-all}"
PRE=""; SEC=""
if [ "${2:-}" = sector1 ]; then PRE="sector1_"; SEC="--sector 1"; fi
export PATH="$HOME/.elan/bin:$PATH"

now() { date -u '+%Y-%m-%d %H:%M:%S UTC'; }
waitlean() { while pgrep -f 'bin/lean ' > /dev/null; do sleep 5; done; } # one Lean process at a time

if [ "$WHAT" = lean ] || [ "$WHAT" = all ]; then
  cd "$ROOT/lean" || exit 1
  T=$(mktemp -d)
  clean() { sed "s#$T/##g; s#$ROOT/##g"; }
  # ---- G1: the whole library, and the audit's count
  waitlean
  nice -n 19 lake build CIRISHolon > "$T/build.txt" 2>&1; BX=$?
  clean < "$T/build.txt" > "$L/g1_build.txt"
  BERR=$(grep -c -E '(^|: )error' "$L/g1_build.txt"); BSOR=$(grep -c "declaration uses .sorry" "$L/g1_build.txt")
  waitlean
  nice -n 19 lake env lean Audit/AxiomAudit.lean > "$T/audit.txt" 2>&1; AX=$?
  clean < "$T/audit.txt" > "$L/g1_audit.txt"
  AERR=$(grep -c -E ': error' "$L/g1_audit.txt"); ASOR=$(grep -c "declaration uses .sorry" "$L/g1_audit.txt")
  COUNT=$(grep -oE 'AUDIT: [0-9]+ declarations under CIRISHolon are sorry-free' "$L/g1_audit.txt" | grep -oE '[0-9]+' | head -n 1)
  # plant P-G1 (and P-G2): crewMeet_three's proof replaced, in a scratch copy
  F=CIRISHolon/CrewMeet.lean
  awk '/^theorem crewMeet_three /{p=1} p==1 && /:= by$/{print; print "  sorry"; p=2; next} p==2 && /^$/{p=0} p!=2{print}' "$F" > "$T/CrewMeetPlant.lean"
  echo '#print axioms CIRISHolon.CrewMeet.crewMeet_three' >> "$T/CrewMeetPlant.lean"
  waitlean
  nice -n 19 lake env lean "$T/CrewMeetPlant.lean" > "$T/plant.txt" 2>&1
  clean < "$T/plant.txt" > "$L/pg1_pg2_lean_output.txt"
  PSOR=$(grep -c "declaration uses .sorry" "$L/pg1_pg2_lean_output.txt")
  G1=RED
  [ "$BX" = 0 ] && [ "$AX" = 0 ] && [ "$BERR" = 0 ] && [ "$AERR" = 0 ] && [ "$BSOR" = 0 ] && [ "$ASOR" = 0 ] && [ "${COUNT:-0}" -ge 12927 ] && [ "$PSOR" -ge 1 ] && G1=GREEN
  {
    echo "G1 LEAN-BUILD ($(now)); $(lake env lean --version | head -n 1)"
    echo "lake build CIRISHolon: exit $BX; error lines $BERR; sorry warnings $BSOR; last line: $(tail -n 1 "$L/g1_build.txt")"
    echo "Audit/AxiomAudit.lean: exit $AX; error lines $AERR; sorry warnings $ASOR; declarations admitted ${COUNT:-none} (named 12927 or more)"
    echo "P-G1 (crewMeet_three's proof replaced by sorry in a scratch copy): sorry warnings $PSOR (named 1 or more)"
    echo "G1 $G1"
  } > "$L/g1.txt"
  # ---- G2: the axioms of every pinned theorem of the two files, and of every statement DECIDED.md lists as proved
  grep -oE '^assert_standard_axioms CIRISHolon\.(CrewMeet|ThreeAtSite)\.[A-Za-z_0-9]+' Audit/AxiomAudit.lean | awk '{print $2}' > "$T/names.txt"
  NPIN=$(grep -c . "$T/names.txt")
  grep -E '^\| `?O-[A-Z0-9-]+`? \| DECIDED: proved' "$D/DECIDED.md" | grep -oE '`CIRISHolon\.[A-Za-z_0-9.]+`' | tr -d '`' | sort -u > "$T/decided.txt"
  NDEC=$(grep -c . "$T/decided.txt")
  cat "$T/decided.txt" >> "$T/names.txt"
  { echo 'import CIRISHolon'; awk '{print "#print axioms " $1}' "$T/names.txt"; } > "$T/Axioms.lean"
  waitlean
  nice -n 19 lake env lean "$T/Axioms.lean" > "$T/axioms.txt" 2>&1
  tr '\n' ' ' < "$T/axioms.txt" | sed "s/' depends on axioms/' DEPENDS/g; s/info: //g" | sed "s/\] */]\n/g" | clean | sed "s#^[^']*'#'#" > "$L/g2_axioms.txt"
  NAX=$(grep -c 'DEPENDS' "$L/g2_axioms.txt"); NONE=$(grep -c 'does not depend on any axioms' "$T/axioms.txt")
  BAD=$(grep 'DEPENDS' "$L/g2_axioms.txt" | sed 's/.*\[//; s/\].*//' | tr ',' '\n' | tr -d ' ' | grep -v -E '^(propext|Classical\.choice|Quot\.sound)$' | grep -c .)
  ERRX=$(grep -c -E ': error' "$T/axioms.txt")
  PAX=$(tr '\n' ' ' < "$L/pg1_pg2_lean_output.txt" | grep -oE "crewMeet_three' depends on axioms: \[[^]]*\]" | grep -c sorryAx)
  WANT=$((NPIN + NDEC)); G2=RED
  [ "$NPIN" = 45 ] && [ $((NAX + NONE)) = "$WANT" ] && [ "$WANT" -ge 45 ] && [ "$BAD" = 0 ] && [ "$ERRX" = 0 ] && [ "$PAX" = 1 ] && G2=GREEN
  {
    echo "G2 AXIOM ($(now))"
    echo "named: $NPIN pinned theorems of CrewMeet.lean and ThreeAtSite.lean (45) and $NDEC that DECIDED.md lists as proved: $WANT"
    echo "printed: $((NAX + NONE)) ($NONE with no axiom); axioms outside propext, Classical.choice, Quot.sound: $BAD; error lines $ERRX"
    echo "P-G2 (the same scratch copy): crewMeet_three prints sorryAx: $PAX of 1"
    echo "G2 $G2"
  } > "$L/g2.txt"
  # ---- G3: the planted false forms, taken out of their comments on a scratch copy of each file (line numbers kept)
  : > "$T/g3.txt"; NP=0; NR=0; NSTRAY=0
  for f in CrewMeet ThreeAtSite AxisSign ReaderBit; do
    awk -v r="$T/$f.ranges" '
      /^\/- PLANTED FALSE \(must fail\)/ {c=1}
      c==1 && /^theorem / {c=2; split($2, n, /[^A-Za-z_0-9]/); name=n[1]; from=FNR}
      c==1 {print ""; next}
      c==2 && /^-\/$/ {print name, from, FNR - 1 >> r; c=0; print ""; next}
      {print}' "CIRISHolon/$f.lean" > "$T/$f.lean"
    waitlean
    nice -n 19 lake env lean "$T/$f.lean" > "$T/$f.out" 2>&1
    clean < "$T/$f.out" > "$L/g3_$f.txt"
    grep -oE '^[^:]+:[0-9]+:[0-9]+: error' "$T/$f.out" | cut -d: -f2 | sort -n > "$T/$f.err"
    while read -r name from to; do
      NP=$((NP + 1)); E=$(awk -v a="$from" -v b="$to" '$1 >= a && $1 <= b' "$T/$f.err" | grep -c .)
      if [ "$E" -ge 1 ]; then NR=$((NR + 1)); V=refused; else V="NOT REFUSED"; fi
      echo "  $f.$name (lines $from to $to): $V, $E error(s) in its lines" >> "$T/g3.txt"
    done < "$T/$f.ranges"
    S=$(awk 'NR==FNR {a[NR]=$2; b[NR]=$3; n=NR; next} {ok=0; for (i=1;i<=n;i++) if ($1>=a[i] && $1<=b[i]) ok=1; if (!ok) print}' "$T/$f.ranges" "$T/$f.err" | grep -c .)
    NSTRAY=$((NSTRAY + S))
  done
  G3=RED; [ "$NP" = 16 ] && [ "$NR" = 16 ] && [ "$NSTRAY" = 0 ] && G3=GREEN
  {
    echo "G3 LEAN-PLANTS ($(now)): each planted false form taken out of its comment on a scratch copy of its file"
    cat "$T/g3.txt"
    echo "refused by an error in their own lines: $NR of $NP (named 16); errors outside the planted forms: $NSTRAY"
    echo "G3 $G3"
  } > "$L/g3.txt"
  rm -rf "${T:?}"
  cat "$L/g1.txt" "$L/g2.txt" "$L/g3.txt"
  cd "$D" || exit 1
fi

if [ "$WHAT" = runs ] || [ "$WHAT" = all ]; then
  cd "$D" || exit 1
  nice -n 19 node encounter2.mjs --all $SEC > "$L/${PRE}run1.txt" 2>&1; echo "run 1 exit $?"
  nice -n 19 node encounter2.mjs --all --reverse $SEC > "$L/${PRE}run2.txt" 2>&1; echo "run 2 exit $?"
  for r in run1 run2; do echo "${PRE}$r: $(tr '\n' ' ' < "$D/${PRE}$r/gates.txt")"; done
fi

if [ "$WHAT" = compare ] || [ "$WHAT" = all ]; then
  cd "$D" || exit 1
  node compare.mjs "${PRE}run1" "${PRE}run2" "second/${PRE}rows.csv" > "$L/${PRE}compare.txt" 2>&1
  cat "$L/${PRE}compare.txt"
fi
