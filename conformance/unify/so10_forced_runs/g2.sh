#!/bin/bash
# SO10-FORCED-1, gate G2 (axioms) and its plant P-G2. Written at the run, 2026-12-19.
# Usage (from the repository root), after g1.sh run1, draftfresh and plant:
#   SCRATCH=<dir> bash conformance/unify/so10_forced_runs/g2.sh gate    the frozen file's olean (run 1)
#   SCRATCH=<dir> bash conformance/unify/so10_forced_runs/g2.sh plant   P-G2: SO10ForcedOwed (draft 3) on prefix_independent
# The check is a scratch copy of lean/Audit/AxiomAudit.lean's commands (everything before its
# `section Gate`), with `import CIRISHolon.SO10Forced` (or `.SO10ForcedOwed`) in place of
# `import CIRISHolon`, run with `lake env` and the scratch olean folder first on LEAN_PATH.
set -u
: "${SCRATCH:?set SCRATCH to a scratch folder}"
ROOT=$(git rev-parse --show-toplevel)
export PATH="$HOME/.elan/bin:$PATH"
cd "$ROOT/lean"
LP=$(lake env printenv LEAN_PATH 2>/dev/null)
mode=$1
link_others() { for f in "$ROOT"/lean/.lake/build/lib/CIRISHolon/*.olean; do
    b=$(basename "$f"); case "$b" in SO10Forced*) ;; *) [ -e "$1/CIRISHolon/$b" ] || ln -s "$f" "$1/CIRISHolon/$b" ;; esac; done; }
n=$(grep -n '^section Gate' Audit/AxiomAudit.lean | cut -d: -f1)
DRAFT="count_gen count_af count_af_chiral af_chiral_iff compare_target plant_no_reading plant_fails be_counts be_tables_distinct bn_counts bn_tables_distinct tables_not_injective weyl_count_and_keeps walk_compatible_six charge_preserving_six ty_preserving_six lone_word_hypercharge input_states input_parity_is_quasi_energy"
OWEDPROVED="forcedBit_is_parity_rule charge_ignores_w2 complement_other_parity parityL_is_quasi_energy wordVia_id hyper12_is_weight plant2_no_afc orbit_six_of_96 whole_sum_96 lone_word_not_afc singlet_sums parityBit_eq_forcedBit card_maps_perm card_maps identPrefix_injective ident_in_parity_class readQ6_is_code_charge charge_level_parity per_state_match_in_class map96_per_state_axis_orders"
OWED="prefix_independent prefix_generation_one parity_class_count all_maps_per_state parity_class_per_state orbit_iff_per_state af_two_sums code_plant_generic code_plant_weak plant2_count"
case "$mode" in
  gate)
    d="${SCRATCH:?}/g2frozen"; rm -rf "$d"; mkdir -p "$d/CIRISHolon"; link_others "$d"
    ln -s "$SCRATCH/run1/CIRISHolon/SO10Forced.olean" "$d/CIRISHolon/SO10Forced.olean"
    f="$SCRATCH/G2Audit.lean"
    { head -n $((n - 1)) Audit/AxiomAudit.lean | sed 's/^import CIRISHolon$/import CIRISHolon.SO10Forced/'
      echo "assert_namespace_clean CIRISHolon.SO10ForcedDraft"
      echo "assert_namespace_clean CIRISHolon.SO10ForcedOwed"
      for t in $DRAFT; do echo "assert_no_sorry CIRISHolon.SO10ForcedDraft.$t"; echo "assert_standard_axioms CIRISHolon.SO10ForcedDraft.$t"; done
      for t in $OWEDPROVED $OWED; do echo "assert_no_sorry CIRISHolon.SO10ForcedOwed.$t"; echo "assert_standard_axioms CIRISHolon.SO10ForcedOwed.$t"; done
      for t in $OWED; do echo "#print axioms CIRISHolon.SO10ForcedOwed.$t"; done
    } > "$f" ;;
  plant)
    d="${SCRATCH:?}/g2plant"; rm -rf "$d"; mkdir -p "$d/CIRISHolon"; link_others "$d"
    ln -s "$SCRATCH/fresh/CIRISHolon/SO10ForcedDraft.olean" "$d/CIRISHolon/SO10ForcedDraft.olean"
    ln -s "$SCRATCH/plantG1/CIRISHolon/SO10ForcedOwed.olean" "$d/CIRISHolon/SO10ForcedOwed.olean"
    f="$SCRATCH/G2Plant.lean"
    { head -n $((n - 1)) Audit/AxiomAudit.lean | sed 's/^import CIRISHolon$/import CIRISHolon.SO10ForcedOwed/'
      echo "#print axioms CIRISHolon.SO10ForcedOwed.prefix_independent"
      echo "assert_no_sorry CIRISHolon.SO10ForcedOwed.prefix_independent"
    } > "$f" ;;
  *) echo "usage: g2.sh gate|plant"; exit 2 ;;
esac
while pgrep -x lean >/dev/null; do sleep 15; done
echo "# $(date '+%Y-%m-%d %H:%M:%S %z') g2.sh $mode; check file sha256 $(shasum -a 256 "$f" | cut -d' ' -f1); AxiomAudit.lean lines 1-$((n - 1)) copied"
msgs=$(env LEAN_PATH="$d:$LP" nice -n 19 lean "$f" 2>&1); rc=$?
echo "$msgs"
nfail=$(echo "$msgs" | grep -c "AUDIT FAILURE")
nerr=$(echo "$msgs" | grep -c ": error")
nsorryax=$(echo "$msgs" | grep -c "sorryAx")
echo "# exit $rc, errors $nerr, AUDIT FAILURE lines $nfail, lines naming sorryAx $nsorryax"
case "$mode" in
  gate) if [ "$rc" = 0 ] && [ "$nerr" = 0 ]; then echo "G2: GREEN"; else echo "G2: RED"; fi ;;
  plant) if [ "$nsorryax" -gt 0 ]; then echo "P-G2: CONVICTED (sorryAx shown)"; else echo "P-G2: NOT CONVICTED"; fi ;;
esac
