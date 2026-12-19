/-
lean/Audit/AxiomAudit.lean — the load-bearing verification gate for this lake.

Run as `lake env lean Audit/AxiomAudit.lean` from `lean/`. This file's
ELABORATION is the gate: anything that fails below is a build error, not a
warning. Ported from CIRISOntology/Audit/AxiomAudit.lean, with one change made
on purpose and stated here.

WHY THIS FILE RATHER THAN A GREP. Three weaker gates are commonly used and each
is defeatable: a textual search for the admitted-gap keyword flags prose that
merely MENTIONS it and misses gaps introduced by a tactic rather than by the
literal keyword; `lake build --wfail` relies on Lean's own warning, which
`#guard_msgs` swallows; and neither sees a gap inherited transitively from an
imported declaration. Asking the proof assistant what a theorem actually depends
on is the check that cannot be talked around — check the artifact, not the text
describing the artifact.

THE CHANGE FROM THE PREDECESSOR. CIRISOntology pins theorems BY NAME, one
`assert_no_sorry` line each. A name list has a defect this lake would feel
immediately: a new theorem is clean until someone forgets to add its line, and
nothing says so. `assert_namespace_clean` instead SWEEPS — every declaration in
the `CIRISHolon` namespace, whether or not anyone remembered it — and prints the
count it checked, so the coverage is visible rather than assumed. The named pins
below are kept anyway, for the load-bearing claims: they are what a reader greps
for, and they fail with a specific name instead of a count.
-/
import CIRISHolon

open Lean Elab Command

/-- Fail if `n` transitively depends on the admitted-gap axiom. Mathlib ships
    the same eight lines as `assert_no_sorry`; inlined here so the gate has no
    dependency that could be relaxed elsewhere. -/
elab "assert_no_sorry " n:ident : command => do
  let name ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n
  let axs ← liftCoreM <| collectAxioms name
  if axs.contains ``sorryAx then
    throwError "AUDIT FAILURE: {n} transitively depends on sorryAx"

/-- Fail if `n` depends on any axiom outside the standard three. Catches
    `Lean.ofReduceBool` / `native_decide` creep, which a sorry-only check
    cannot see. -/
elab "assert_standard_axioms " n:ident : command => do
  let name ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n
  let axs ← liftCoreM <| collectAxioms name
  for a in axs do
    unless a == ``propext || a == ``Classical.choice || a == ``Quot.sound do
      throwError "AUDIT FAILURE: {n} depends on non-standard axiom {a}"

/-- Sweep an entire namespace: no declaration under `root` may carry an admitted
    gap or a non-standard axiom. Reports the number of declarations actually
    checked, because a gate whose coverage is invisible drifts behind the thing
    it gates. -/
elab "assert_namespace_clean " root:ident : command => do
  let env ← getEnv
  let rootName := root.getId
  let mut checked := 0
  for (n, _) in env.constants.toList do
    unless rootName.isPrefixOf n do continue
    -- Internal names (`_cstage1`/`_cstage2` compiler stages, `_elambda_*`
    -- lambda-liftings, `_proof_*` extracted subproofs) are skipped. This is a
    -- SCOPE statement, not a relaxation: the compiler's output has no logical
    -- content, and an extracted subproof carrying a gap puts `sorryAx` into its
    -- PARENT's closure, which this sweep checks under the parent's own name.
    if n.isInternal then continue
    let axs ← liftCoreM <| collectAxioms n
    if axs.contains ``sorryAx then
      throwError "AUDIT FAILURE: {n} transitively depends on sorryAx"
    for a in axs do
      unless a == ``propext || a == ``Classical.choice || a == ``Quot.sound do
        throwError "AUDIT FAILURE: {n} depends on non-standard axiom {a}"
    checked := checked + 1
  logInfo m!"AUDIT: {checked} declarations under {rootName} are sorry-free and \
use only propext / Classical.choice / Quot.sound"

section Gate

-- (0) THE SWEEP. Everything in the lake, named or not.
assert_namespace_clean CIRISHolon

-- (1) The object contract — the vertical axis (`Object.lean`).
assert_no_sorry CIRISHolon.Object.closed_iff_fiber_invariant
assert_no_sorry CIRISHolon.Object.nonfactoring_iff_not_closed
assert_no_sorry CIRISHolon.Object.rent_closed_form
assert_no_sorry CIRISHolon.Object.Ginf_at_Wstar
assert_no_sorry CIRISHolon.Object.diag_view_closed_of_classical
assert_no_sorry CIRISHolon.Object.diag_not_closed_under_coherence
assert_standard_axioms CIRISHolon.Object.diag_not_closed_under_coherence

-- (2) The collision theorem — no memoryless map, not merely a worse one.
assert_no_sorry CIRISHolon.Closure.collision_refutes_memoryless
assert_no_sorry CIRISHolon.Closure.minimax_error_at_least_half

-- (3) The carrier tower — the horizontal axis (`Carrier.lean`, WB-8.1).
--     The fiber, the certificate, the composition, and the price.
assert_no_sorry CIRISHolon.Carrier.eval_total
assert_no_sorry CIRISHolon.Transport.picture_total
assert_no_sorry CIRISHolon.Transport.refl_comp
assert_no_sorry CIRISHolon.Transport.comp_refl
assert_no_sorry CIRISHolon.Transport.comp_assoc
assert_no_sorry CIRISHolon.Transport.closed_transports
assert_no_sorry CIRISHolon.Tower.climb_square
assert_no_sorry CIRISHolon.Tower.climb_total
assert_no_sorry CIRISHolon.select_admissible
assert_no_sorry CIRISHolon.select_min
assert_no_sorry CIRISHolon.select_eq_none_iff
assert_no_sorry CIRISHolon.cheap_but_over_budget_not_selected
assert_standard_axioms CIRISHolon.Tower.climb_total
assert_standard_axioms CIRISHolon.Transport.comp_assoc

-- The drive (CIRISHolon.Drive)
assert_no_sorry CIRISHolon.Drive.shift_perm
assert_no_sorry CIRISHolon.Drive.front_le_reach
assert_no_sorry CIRISHolon.Drive.onsite_front_zero
assert_no_sorry CIRISHolon.Drive.front_attained
assert_no_sorry CIRISHolon.Drive.whole_hop_front
assert_no_sorry CIRISHolon.Drive.undriven_extra_doubled
assert_no_sorry CIRISHolon.Drive.front_in_sixths
assert_no_sorry CIRISHolon.Drive.naive_slab_not_injective
assert_no_sorry CIRISHolon.Drive.naive_slab_not_surjective
assert_no_sorry CIRISHolon.Drive.slab_perm
assert_no_sorry CIRISHolon.Drive.slab_front_inside
assert_no_sorry CIRISHolon.Drive.slab_front_twice
assert_no_sorry CIRISHolon.Drive.net_flux_const
assert_no_sorry CIRISHolon.Drive.shift_flux_zero
assert_no_sorry CIRISHolon.Drive.slab_sector_flux_outside
assert_no_sorry CIRISHolon.Drive.slab_sector_flux_inside
assert_no_sorry CIRISHolon.Drive.slab_flux_zero
assert_no_sorry CIRISHolon.Drive.two_tick_slab
assert_no_sorry CIRISHolon.Drive.bulk_translation_invariant
assert_no_sorry CIRISHolon.Drive.wall_breaks_translation
assert_no_sorry CIRISHolon.Drive.m_tick_slab_perm
assert_no_sorry CIRISHolon.Drive.m_tick_slab_bulk
assert_no_sorry CIRISHolon.Drive.reverse_slab_undoes
assert_standard_axioms CIRISHolon.Drive.slab_perm
assert_standard_axioms CIRISHolon.Drive.net_flux_const
assert_standard_axioms CIRISHolon.Drive.slab_flux_zero
assert_standard_axioms CIRISHolon.Drive.two_tick_slab
assert_standard_axioms CIRISHolon.Drive.reverse_slab_undoes
assert_standard_axioms CIRISHolon.Drive.bulk_translation_invariant
assert_no_sorry CIRISHolon.StraightLine.step1_one_cell_per_frame
assert_no_sorry CIRISHolon.StraightLine.step2_three_frames_one_beat
assert_no_sorry CIRISHolon.StraightLine.step3_thirds
assert_no_sorry CIRISHolon.StraightLine.step4_frame_read_backward
assert_no_sorry CIRISHolon.StraightLine.step5_no_change_no_matter
assert_no_sorry CIRISHolon.StraightLine.step6_sixteen
assert_no_sorry CIRISHolon.StraightLine.step7_returns
assert_no_sorry CIRISHolon.StraightLine.step8_speeds
assert_no_sorry CIRISHolon.StraightLine.step9_charge_between_reads
assert_no_sorry CIRISHolon.StraightLine.step10_speed_limit_is_a_setting
assert_no_sorry CIRISHolon.StraightLine.step11_cell_and_two_portions
assert_no_sorry CIRISHolon.StraightLine.step12_cuts_one_walk
assert_no_sorry CIRISHolon.StraightLine.step12_five_is_least
assert_no_sorry CIRISHolon.StraightLine.straight_line
assert_standard_axioms CIRISHolon.StraightLine.straight_line

-- The tower: the reader's spine, seven floors, and the speed bound of the mirror-order walk.
assert_no_sorry CIRISHolon.OffsetWalk.speed_bound
assert_no_sorry CIRISHolon.OffsetWalk.speed_eq_one_iff
assert_standard_axioms CIRISHolon.OffsetWalk.speed_bound
assert_no_sorry CIRISHolon.Tower.top_speed_exactly_when
assert_no_sorry CIRISHolon.Tower.tower
assert_standard_axioms CIRISHolon.Tower.tower
assert_no_sorry CIRISHolon.HeldPatterns.held_patterns_thirds
assert_standard_axioms CIRISHolon.HeldPatterns.held_patterns_thirds
assert_no_sorry CIRISHolon.Periods.periods_32
assert_standard_axioms CIRISHolon.Periods.periods_32
assert_no_sorry CIRISHolon.Antiparticle.cpt_readUnitary_iff
assert_no_sorry CIRISHolon.Antiparticle.dilatedRead_bloch
assert_no_sorry CIRISHolon.Antiparticle.antiparticle_frame_dilated
assert_no_sorry CIRISHolon.Antiparticle.antiparticle_frame_channel
assert_standard_axioms CIRISHolon.Antiparticle.antiparticle_frame_channel

-- A5 (A5_OMITTED_BOUND_STAKE.md): the Schur step, the count majorant, the depth product's monotonicity, the release over r, the ordering against the first trial.
assert_no_sorry CIRISHolon.A5OmittedBound.row_col_norm
assert_standard_axioms CIRISHolon.A5OmittedBound.row_col_norm
assert_no_sorry CIRISHolon.A5OmittedBound.dominate
assert_standard_axioms CIRISHolon.A5OmittedBound.dominate
assert_no_sorry CIRISHolon.A5OmittedBound.product_mono
assert_standard_axioms CIRISHolon.A5OmittedBound.product_mono
assert_no_sorry CIRISHolon.A5OmittedBound.return_bound_mono
assert_standard_axioms CIRISHolon.A5OmittedBound.return_bound_mono
assert_no_sorry CIRISHolon.A5OmittedBound.nine_from_one
assert_standard_axioms CIRISHolon.A5OmittedBound.nine_from_one
assert_no_sorry CIRISHolon.A5OmittedBound.first_trial_le
assert_standard_axioms CIRISHolon.A5OmittedBound.first_trial_le
assert_no_sorry CIRISHolon.OrderBlind.N_L12
assert_standard_axioms CIRISHolon.OrderBlind.N_L12

-- B14a (B14A_SPECIES_STAKE.md, frozen at 19c80c22): the thirteen statements L1 to L13 of the species set S.
assert_no_sorry CIRISHolon.Species.species_card
assert_standard_axioms CIRISHolon.Species.species_card
assert_no_sorry CIRISHolon.Species.Species.forall_iff
assert_standard_axioms CIRISHolon.Species.Species.forall_iff
assert_no_sorry CIRISHolon.Species.empty_cone_vacuous
assert_standard_axioms CIRISHolon.Species.empty_cone_vacuous
assert_no_sorry CIRISHolon.Species.species_cone_can_fail
assert_standard_axioms CIRISHolon.Species.species_cone_can_fail
assert_no_sorry CIRISHolon.Species.charged_alone_not_cone
assert_standard_axioms CIRISHolon.Species.charged_alone_not_cone
assert_no_sorry CIRISHolon.Species.species_cone_iff_cross
assert_standard_axioms CIRISHolon.Species.species_cone_iff_cross
assert_no_sorry CIRISHolon.Species.cone_restrict
assert_standard_axioms CIRISHolon.Species.cone_restrict
assert_no_sorry CIRISHolon.Species.cone_sum_iff
assert_standard_axioms CIRISHolon.Species.cone_sum_iff
assert_no_sorry CIRISHolon.Species.cross_sum_iff
assert_standard_axioms CIRISHolon.Species.cross_sum_iff
assert_no_sorry CIRISHolon.Species.finite_uniform
assert_standard_axioms CIRISHolon.Species.finite_uniform
assert_no_sorry CIRISHolon.Species.Copies.within_restrict
assert_standard_axioms CIRISHolon.Species.Copies.within_restrict
assert_no_sorry CIRISHolon.Species.Copies.within_sum_iff
assert_standard_axioms CIRISHolon.Species.Copies.within_sum_iff
assert_no_sorry CIRISHolon.Species.Copies.slow_member_eps
assert_standard_axioms CIRISHolon.Species.Copies.slow_member_eps

end Gate

/-! ### The gate, demonstrated FIRING

A gate that has never failed has never gated — the same standard `tower.rs`'s
`compile_fail` doctest and `Carrier.lean`'s `#guard_msgs` fiber refusal are held
to. Below, a declaration carrying an admitted gap is planted UNDER the swept
namespace and the gate is asked about it; the refusal is captured, so this file
fails if the gate ever stops refusing.

Placement is load-bearing: the plant is declared AFTER `assert_namespace_clean`
above, so the sweep never sees it. Nothing here is imported by `CIRISHolon.lean`
— `lake build` does not compile this file, only `lake env lean` does. -/

namespace CIRISHolon.AuditSelfTest

/-- warning: declaration uses 'sorry' -/
#guard_msgs in
theorem planted_gap : False := by sorry

end CIRISHolon.AuditSelfTest

/-- error: AUDIT FAILURE: CIRISHolon.AuditSelfTest.planted_gap transitively depends on sorryAx -/
#guard_msgs in
assert_no_sorry CIRISHolon.AuditSelfTest.planted_gap

/-- error: AUDIT FAILURE: CIRISHolon.AuditSelfTest.planted_gap depends on non-standard axiom sorryAx -/
#guard_msgs in
assert_standard_axioms CIRISHolon.AuditSelfTest.planted_gap

/-! B14a gate G1 plant (B14A_SPECIES_STAKE.md section 8): a non-standard axiom under the
self-test namespace, after the sweep, and the audit asked about a theorem that uses it.
This file fails if the audit ever stops refusing it by name. -/

namespace CIRISHolon.AuditSelfTest

axiom planted : False

theorem species_card_planted : Fintype.card CIRISHolon.Species.Species = 2 := planted.elim

end CIRISHolon.AuditSelfTest

/-- error: AUDIT FAILURE: CIRISHolon.AuditSelfTest.species_card_planted depends on non-standard axiom CIRISHolon.AuditSelfTest.planted -/
#guard_msgs in
assert_standard_axioms CIRISHolon.AuditSelfTest.species_card_planted
