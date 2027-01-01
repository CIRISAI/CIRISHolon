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
  -- Each declaration is asked on its own, with Lean's `collectAxioms`, the one the named pins use. Since Lean 4.37
  -- that is a lookup for an imported declaration: each module's file carries the axioms of its declarations, worked
  -- out when the module was built, and only a declaration of this file has its term walked. So no walk is shared
  -- between declarations, and what one declaration reached is never counted against another.
  let mut checked : Nat := 0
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

/-- The constants a declaration's statement and proof term use, walked transitively.
    The walk descends only into constants of the `CIRISHolon` namespace: a Mathlib
    lemma is a leaf. Returns whether `forbidden` was met and how many `CIRISHolon`
    constants were walked. `collectAxioms` cannot answer this: it reports axioms,
    not which theorems a proof stands on. -/
partial def Audit.walkUses (env : Environment) (forbidden : Name) :
    List Name → NameSet → Nat → Bool × Nat
  | [], _, walked => (false, walked)
  | n :: rest, seen, walked =>
    if n == forbidden then (true, walked)
    else if seen.contains n then Audit.walkUses env forbidden rest seen walked
    else if !(`CIRISHolon).isPrefixOf n then Audit.walkUses env forbidden rest seen walked
    else
      let seen := seen.insert n
      match env.find? n with
      | none => Audit.walkUses env forbidden rest seen (walked + 1)
      | some ci =>
        let val := match ci with
          | .thmInfo v => v.value.getUsedConstants
          | .defnInfo v => v.value.getUsedConstants
          | .opaqueInfo v => v.value.getUsedConstants
          | _ => #[]
        Audit.walkUses env forbidden ((ci.type.getUsedConstants ++ val).toList ++ rest) seen
          (walked + 1)

/-- Fail if the proof of `n` reaches `forbidden` through any chain of `CIRISHolon`
    declarations. Reports the number of declarations walked, so a walk that looked at
    nothing is visible. (B16a CONE-WITHIN, gate G4b.) -/
elab "assert_not_uses " n:ident f:ident : command => do
  let name ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n
  let forb ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo f
  let (found, walked) := Audit.walkUses (← getEnv) forb [name] {} 0
  if found then
    throwError "AUDIT FAILURE: {name} reaches {forb} through its proof"
  logInfo m!"AUDIT: {name} does not reach {forb} ({walked} CIRISHolon declarations walked)"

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

-- M1 rows with no Lean statement before 2026-12-19 (DISC-01 to DISC-04-weight), the one rule, chain links 13 and 14.
assert_no_sorry CIRISHolon.ThirdsWeight.plus_z_minus_two_z
assert_standard_axioms CIRISHolon.ThirdsWeight.plus_z_minus_two_z
assert_no_sorry CIRISHolon.BeatTrace.beat_half_trace
assert_standard_axioms CIRISHolon.BeatTrace.beat_half_trace
assert_no_sorry CIRISHolon.BeatTrace.symmetry_iff_even
assert_standard_axioms CIRISHolon.BeatTrace.symmetry_iff_even
assert_no_sorry CIRISHolon.BeatTrace.symmetries_24
assert_standard_axioms CIRISHolon.BeatTrace.symmetries_24
assert_no_sorry CIRISHolon.OffsetRigidity.inner_offset_rigidity
assert_standard_axioms CIRISHolon.OffsetRigidity.inner_offset_rigidity
assert_no_sorry CIRISHolon.OffsetRigidity.innerFrame_re
assert_standard_axioms CIRISHolon.OffsetRigidity.innerFrame_re
assert_no_sorry CIRISHolon.OffsetRigidity.outerFrame_conj
assert_standard_axioms CIRISHolon.OffsetRigidity.outerFrame_conj
assert_no_sorry CIRISHolon.OffsetRigidity.outer_offset_conjugate
assert_standard_axioms CIRISHolon.OffsetRigidity.outer_offset_conjugate
assert_no_sorry CIRISHolon.PeriodsAllL.divisor_occurs
assert_standard_axioms CIRISHolon.PeriodsAllL.divisor_occurs
assert_no_sorry CIRISHolon.PeriodsAllL.three_six_occur
assert_standard_axioms CIRISHolon.PeriodsAllL.three_six_occur
assert_no_sorry CIRISHolon.PeriodsAllL.period_set_32
assert_standard_axioms CIRISHolon.PeriodsAllL.period_set_32
assert_no_sorry CIRISHolon.PeriodsAllL.table_32
assert_standard_axioms CIRISHolon.PeriodsAllL.table_32
assert_no_sorry CIRISHolon.frame_oneRule
assert_standard_axioms CIRISHolon.frame_oneRule
assert_no_sorry CIRISHolon.walkFrame_oneRule
assert_standard_axioms CIRISHolon.walkFrame_oneRule
assert_no_sorry CIRISHolon.step1_iff_oneRule
assert_standard_axioms CIRISHolon.step1_iff_oneRule
assert_no_sorry CIRISHolon.BeatNodes.node_value
assert_standard_axioms CIRISHolon.BeatNodes.node_value
assert_no_sorry CIRISHolon.BeatNodes.nodes_36
assert_standard_axioms CIRISHolon.BeatNodes.nodes_36
assert_no_sorry CIRISHolon.BeatNodes.nodes_are_nodes
assert_standard_axioms CIRISHolon.BeatNodes.nodes_are_nodes
assert_no_sorry CIRISHolon.BeatNodes.count_36_is_nodes
assert_standard_axioms CIRISHolon.BeatNodes.count_36_is_nodes
assert_no_sorry CIRISHolon.GaugeCandidates.candidates_exactly
assert_standard_axioms CIRISHolon.GaugeCandidates.candidates_exactly
assert_no_sorry CIRISHolon.GaugeCandidates.link_14_candidates
assert_standard_axioms CIRISHolon.GaugeCandidates.link_14_candidates
assert_no_sorry CIRISHolon.HandTwoRowsPremised.hand_two_rows_of_measured
assert_standard_axioms CIRISHolon.HandTwoRowsPremised.hand_two_rows_of_measured
assert_no_sorry CIRISHolon.HandTwoRowsPremised.hand_two_rows_recovered
assert_standard_axioms CIRISHolon.HandTwoRowsPremised.hand_two_rows_recovered
assert_no_sorry CIRISHolon.ChainPremised.read_of_measured
assert_standard_axioms CIRISHolon.ChainPremised.read_of_measured
assert_no_sorry CIRISHolon.ChainPremised.ruled_of_premises
assert_standard_axioms CIRISHolon.ChainPremised.ruled_of_premises
assert_no_sorry CIRISHolon.ChainPremised.short_chain_read_of_measured
assert_standard_axioms CIRISHolon.ChainPremised.short_chain_read_of_measured
assert_no_sorry CIRISHolon.ChainPremised.short_chain_read_recovered
assert_standard_axioms CIRISHolon.ChainPremised.short_chain_read_recovered
assert_no_sorry CIRISHolon.ChainPremised.short_chain_of_measured
assert_standard_axioms CIRISHolon.ChainPremised.short_chain_of_measured
assert_no_sorry CIRISHolon.ChainPremised.short_chain_of_2_recovered
assert_standard_axioms CIRISHolon.ChainPremised.short_chain_of_2_recovered
assert_no_sorry CIRISHolon.ChainPremised.short_chain_recovered
assert_standard_axioms CIRISHolon.ChainPremised.short_chain_recovered
assert_no_sorry CIRISHolon.BeatNodesComplete.pair_re
assert_standard_axioms CIRISHolon.BeatNodesComplete.pair_re
assert_no_sorry CIRISHolon.BeatNodesComplete.node_eqs
assert_standard_axioms CIRISHolon.BeatNodesComplete.node_eqs
assert_no_sorry CIRISHolon.BeatNodesComplete.csys_plus
assert_standard_axioms CIRISHolon.BeatNodesComplete.csys_plus
assert_no_sorry CIRISHolon.BeatNodesComplete.csys_minus
assert_standard_axioms CIRISHolon.BeatNodesComplete.csys_minus
assert_no_sorry CIRISHolon.BeatNodesComplete.nodes_complete
assert_standard_axioms CIRISHolon.BeatNodesComplete.nodes_complete
assert_no_sorry CIRISHolon.BeatNodesComplete.nodes_iff
assert_standard_axioms CIRISHolon.BeatNodesComplete.nodes_iff
assert_no_sorry CIRISHolon.PeriodsExclusion.conj_root
assert_standard_axioms CIRISHolon.PeriodsExclusion.conj_root
assert_no_sorry CIRISHolon.PeriodsExclusion.galois
assert_standard_axioms CIRISHolon.PeriodsExclusion.galois
assert_no_sorry CIRISHolon.PeriodsExclusion.exclusion_two_pow
assert_standard_axioms CIRISHolon.PeriodsExclusion.exclusion_two_pow
assert_no_sorry CIRISHolon.PeriodsExclusion.period_set_two_pow
assert_standard_axioms CIRISHolon.PeriodsExclusion.period_set_two_pow
assert_no_sorry CIRISHolon.PeriodsEveryL.trichotomy
assert_standard_axioms CIRISHolon.PeriodsEveryL.trichotomy
assert_no_sorry CIRISHolon.PeriodsEveryL.core
assert_standard_axioms CIRISHolon.PeriodsEveryL.core
assert_no_sorry CIRISHolon.PeriodsEveryL.cos_prod_period
assert_standard_axioms CIRISHolon.PeriodsEveryL.cos_prod_period
assert_no_sorry CIRISHolon.PeriodsEveryL.returns_iff
assert_standard_axioms CIRISHolon.PeriodsEveryL.returns_iff
assert_no_sorry CIRISHolon.PeriodsEveryL.exclusion
assert_standard_axioms CIRISHolon.PeriodsEveryL.exclusion
assert_no_sorry CIRISHolon.PeriodsEveryL.period_set
assert_standard_axioms CIRISHolon.PeriodsEveryL.period_set
assert_no_sorry CIRISHolon.PeriodsEveryL.period_four_iff
assert_standard_axioms CIRISHolon.PeriodsEveryL.period_four_iff
assert_no_sorry CIRISHolon.PeriodsEveryL.on_axis_of_period
assert_standard_axioms CIRISHolon.PeriodsEveryL.on_axis_of_period
assert_no_sorry CIRISHolon.PeriodsEveryL.box_periodic_iff
assert_standard_axioms CIRISHolon.PeriodsEveryL.box_periodic_iff
assert_no_sorry CIRISHolon.PeriodsEveryL.box_period
assert_standard_axioms CIRISHolon.PeriodsEveryL.box_period
assert_no_sorry CIRISHolon.PeriodsEveryL.period_one_or_two_iff
assert_standard_axioms CIRISHolon.PeriodsEveryL.period_one_or_two_iff
assert_no_sorry CIRISHolon.PeriodsEveryL.period_three_or_six_iff
assert_standard_axioms CIRISHolon.PeriodsEveryL.period_three_or_six_iff
assert_no_sorry CIRISHolon.PeriodsEveryL.period_two_pow_iff
assert_standard_axioms CIRISHolon.PeriodsEveryL.period_two_pow_iff
assert_no_sorry CIRISHolon.PeriodsEveryL.period_eq_orderOf
assert_standard_axioms CIRISHolon.PeriodsEveryL.period_eq_orderOf
assert_no_sorry CIRISHolon.PeriodsEveryL.axis_period
assert_standard_axioms CIRISHolon.PeriodsEveryL.axis_period
assert_no_sorry CIRISHolon.PeriodsEveryL.returns_odd_iff
assert_standard_axioms CIRISHolon.PeriodsEveryL.returns_odd_iff
assert_no_sorry CIRISHolon.PeriodsEveryL.vel_transverse
assert_standard_axioms CIRISHolon.PeriodsEveryL.vel_transverse
assert_no_sorry CIRISHolon.PeriodsEveryL.rest_iff
assert_standard_axioms CIRISHolon.PeriodsEveryL.rest_iff
assert_no_sorry CIRISHolon.PeriodsCount.table_every_L
assert_standard_axioms CIRISHolon.PeriodsCount.table_every_L
assert_no_sorry CIRISHolon.PeriodsCount.modesOn_32
assert_standard_axioms CIRISHolon.PeriodsCount.modesOn_32
assert_no_sorry CIRISHolon.PeriodsCount.returning_odd
assert_standard_axioms CIRISHolon.PeriodsCount.returning_odd
assert_no_sorry CIRISHolon.PeriodsCount.returning_even
assert_standard_axioms CIRISHolon.PeriodsCount.returning_even
assert_no_sorry CIRISHolon.PeriodsCount.dyadic_census
assert_standard_axioms CIRISHolon.PeriodsCount.dyadic_census
assert_no_sorry CIRISHolon.PeriodsCount.dyadic_census_small
assert_standard_axioms CIRISHolon.PeriodsCount.dyadic_census_small
assert_no_sorry CIRISHolon.PeriodsCount.rest_count
assert_standard_axioms CIRISHolon.PeriodsCount.rest_count
assert_no_sorry CIRISHolon.PeriodsCount.returning_eight
assert_standard_axioms CIRISHolon.PeriodsCount.returning_eight
assert_no_sorry CIRISHolon.PeriodsCount.dyadic_never
assert_standard_axioms CIRISHolon.PeriodsCount.dyadic_never
assert_no_sorry CIRISHolon.PeriodsCount.rest_phase
assert_standard_axioms CIRISHolon.PeriodsCount.rest_phase
assert_no_sorry CIRISHolon.PeriodsCount.dyadic_returns_iff
assert_standard_axioms CIRISHolon.PeriodsCount.dyadic_returns_iff
assert_no_sorry CIRISHolon.GaloisDrive.relation_scale
assert_standard_axioms CIRISHolon.GaloisDrive.relation_scale
assert_no_sorry CIRISHolon.GaloisDrive.relation_scale_iff
assert_standard_axioms CIRISHolon.GaloisDrive.relation_scale_iff
assert_no_sorry CIRISHolon.GaloisDrive.cos_relation_scale
assert_standard_axioms CIRISHolon.GaloisDrive.cos_relation_scale
assert_no_sorry CIRISHolon.GaloisDrive.cos_relation_scale_iff
assert_standard_axioms CIRISHolon.GaloisDrive.cos_relation_scale_iff
assert_no_sorry CIRISHolon.GaloisDrive.cos_relation_scale_of_coprime
assert_standard_axioms CIRISHolon.GaloisDrive.cos_relation_scale_of_coprime
assert_no_sorry CIRISHolon.GaloisDrive.returns_scale
assert_standard_axioms CIRISHolon.GaloisDrive.returns_scale
assert_no_sorry CIRISHolon.GaloisDrive.period_scale
assert_standard_axioms CIRISHolon.GaloisDrive.period_scale
assert_no_sorry CIRISHolon.GaloisDrive.period_scale_of_coprime
assert_standard_axioms CIRISHolon.GaloisDrive.period_scale_of_coprime
assert_no_sorry CIRISHolon.GaloisDrive.wave_relation_scale
assert_standard_axioms CIRISHolon.GaloisDrive.wave_relation_scale
assert_no_sorry CIRISHolon.GaloisDrive.beat_trace_scale
assert_standard_axioms CIRISHolon.GaloisDrive.beat_trace_scale
assert_no_sorry CIRISHolon.GaloisDrive.beat_trace_isConjRoot
assert_standard_axioms CIRISHolon.GaloisDrive.beat_trace_isConjRoot
assert_no_sorry CIRISHolon.DriveGalois.wave_longHops
assert_standard_axioms CIRISHolon.DriveGalois.wave_longHops
assert_no_sorry CIRISHolon.DriveGalois.longHops_eq_drivenMode
assert_standard_axioms CIRISHolon.DriveGalois.longHops_eq_drivenMode
assert_no_sorry CIRISHolon.DriveGalois.drive_relation
assert_standard_axioms CIRISHolon.DriveGalois.drive_relation
assert_no_sorry CIRISHolon.DriveGalois.driven_beat_trace_isConjRoot
assert_standard_axioms CIRISHolon.DriveGalois.driven_beat_trace_isConjRoot
assert_no_sorry CIRISHolon.DriveGalois.beat_hand_needed
assert_standard_axioms CIRISHolon.DriveGalois.beat_hand_needed
assert_no_sorry CIRISHolon.DriveGalois.frame_trace_mirror
assert_standard_axioms CIRISHolon.DriveGalois.frame_trace_mirror
assert_no_sorry CIRISHolon.DriveGalois.driven_frame_trace_isConjRoot
assert_standard_axioms CIRISHolon.DriveGalois.driven_frame_trace_isConjRoot
assert_no_sorry CIRISHolon.DriveGalois.toTurn_mul
assert_standard_axioms CIRISHolon.DriveGalois.toTurn_mul
assert_no_sorry CIRISHolon.DriveGalois.toTurn_qrot
assert_standard_axioms CIRISHolon.DriveGalois.toTurn_qrot
assert_no_sorry CIRISHolon.DriveGalois.gridTurn_adds
assert_standard_axioms CIRISHolon.DriveGalois.gridTurn_adds
assert_no_sorry CIRISHolon.DriveGalois.gridTurn_32
assert_standard_axioms CIRISHolon.DriveGalois.gridTurn_32
assert_no_sorry CIRISHolon.DriveGalois.frame_eq_wave
assert_standard_axioms CIRISHolon.DriveGalois.frame_eq_wave
assert_no_sorry CIRISHolon.DriveGalois.driven_eq_longHops
assert_standard_axioms CIRISHolon.DriveGalois.driven_eq_longHops
assert_no_sorry CIRISHolon.DriveGalois.driven_trace_isConjRoot
assert_standard_axioms CIRISHolon.DriveGalois.driven_trace_isConjRoot
assert_no_sorry CIRISHolon.DriveGalois.driven_relation
assert_standard_axioms CIRISHolon.DriveGalois.driven_relation
assert_no_sorry CIRISHolon.DriveGalois.walk_driven_trace_isConjRoot
assert_standard_axioms CIRISHolon.DriveGalois.walk_driven_trace_isConjRoot
assert_no_sorry CIRISHolon.SpeedEveryList.halfTrace_slope_sq_le
assert_standard_axioms CIRISHolon.SpeedEveryList.halfTrace_slope_sq_le
assert_no_sorry CIRISHolon.SpeedEveryList.speed_le
assert_standard_axioms CIRISHolon.SpeedEveryList.speed_le
assert_no_sorry CIRISHolon.SpeedEveryList.speed_le_of_hasDerivAt
assert_standard_axioms CIRISHolon.SpeedEveryList.speed_le_of_hasDerivAt
assert_no_sorry CIRISHolon.SpeedEveryList.speed_per_frame_le_one
assert_standard_axioms CIRISHolon.SpeedEveryList.speed_per_frame_le_one
assert_no_sorry CIRISHolon.SpeedEveryList.speed_attained
assert_standard_axioms CIRISHolon.SpeedEveryList.speed_attained
assert_no_sorry CIRISHolon.SpeedEveryList.cut_speed_le
assert_standard_axioms CIRISHolon.SpeedEveryList.cut_speed_le
assert_no_sorry CIRISHolon.SpeedEveryList.cut_speed_attained
assert_standard_axioms CIRISHolon.SpeedEveryList.cut_speed_attained
assert_no_sorry CIRISHolon.SpeedEveryList.frame_sizeOn
assert_standard_axioms CIRISHolon.SpeedEveryList.frame_sizeOn
assert_no_sorry CIRISHolon.SpeedEveryList.beat_sizeOn
assert_standard_axioms CIRISHolon.SpeedEveryList.beat_sizeOn
assert_no_sorry CIRISHolon.SpeedEveryList.axis_trace
assert_standard_axioms CIRISHolon.SpeedEveryList.axis_trace
assert_no_sorry CIRISHolon.SpeedEveryList.wturn_innerW
assert_standard_axioms CIRISHolon.SpeedEveryList.wturn_innerW
assert_no_sorry CIRISHolon.SpeedEveryList.component_bound
assert_standard_axioms CIRISHolon.SpeedEveryList.component_bound
assert_no_sorry CIRISHolon.SpeedEveryList.component_bound_one
assert_standard_axioms CIRISHolon.SpeedEveryList.component_bound_one
assert_no_sorry CIRISHolon.PalindromeCJWW.cjww_eq_palindrome
assert_standard_axioms CIRISHolon.PalindromeCJWW.cjww_eq_palindrome
assert_no_sorry CIRISHolon.PalindromeCJWW.cjww_eq_conj_frame
assert_standard_axioms CIRISHolon.PalindromeCJWW.cjww_eq_conj_frame
assert_no_sorry CIRISHolon.PalindromeCJWW.palindrome_is_cjww
assert_standard_axioms CIRISHolon.PalindromeCJWW.palindrome_is_cjww
assert_no_sorry CIRISHolon.PalindromeCJWW.E_eq_exp
assert_standard_axioms CIRISHolon.PalindromeCJWW.E_eq_exp
assert_no_sorry CIRISHolon.ShearedCone.cone_limit
assert_standard_axioms CIRISHolon.ShearedCone.cone_limit
assert_no_sorry CIRISHolon.ShearedCone.cone_nondegenerate
assert_standard_axioms CIRISHolon.ShearedCone.cone_nondegenerate
assert_no_sorry CIRISHolon.ShearedCone.coneM_eigen
assert_standard_axioms CIRISHolon.ShearedCone.coneM_eigen
assert_no_sorry CIRISHolon.ShearedCone.coneM_nonneg
assert_standard_axioms CIRISHolon.ShearedCone.coneM_nonneg
assert_no_sorry CIRISHolon.ShearedCone.cone_bound
assert_standard_axioms CIRISHolon.ShearedCone.cone_bound
assert_no_sorry CIRISHolon.ShearedCone.cone_bound_attained
assert_standard_axioms CIRISHolon.ShearedCone.cone_bound_attained
assert_no_sorry CIRISHolon.ShearedCone.speedSq_sup_ge
assert_standard_axioms CIRISHolon.ShearedCone.speedSq_sup_ge
assert_no_sorry CIRISHolon.ReadAdjointForm.adjoint_form
assert_standard_axioms CIRISHolon.ReadAdjointForm.adjoint_form
assert_no_sorry CIRISHolon.ReadAdjointForm.adj_a
assert_standard_axioms CIRISHolon.ReadAdjointForm.adj_a
assert_no_sorry CIRISHolon.ReadAdjointForm.adj_b
assert_standard_axioms CIRISHolon.ReadAdjointForm.adj_b
assert_no_sorry CIRISHolon.ReadAdjointForm.adj_c
assert_standard_axioms CIRISHolon.ReadAdjointForm.adj_c
assert_no_sorry CIRISHolon.ReadAdjointForm.adj_d
assert_standard_axioms CIRISHolon.ReadAdjointForm.adj_d
assert_no_sorry CIRISHolon.ReadAdjointForm.isGAdjoint_iff_form
assert_standard_axioms CIRISHolon.ReadAdjointForm.isGAdjoint_iff_form
assert_no_sorry CIRISHolon.ReadAdjointForm.bloch_adjR
assert_standard_axioms CIRISHolon.ReadAdjointForm.bloch_adjR
assert_no_sorry CIRISHolon.RentOffOrigin.rent_zero_where_left_alone
assert_standard_axioms CIRISHolon.RentOffOrigin.rent_zero_where_left_alone
assert_no_sorry CIRISHolon.RentOffOrigin.rent_pos_where_turned
assert_standard_axioms CIRISHolon.RentOffOrigin.rent_pos_where_turned
assert_no_sorry CIRISHolon.RentOffOrigin.rent_origin
assert_standard_axioms CIRISHolon.RentOffOrigin.rent_origin
assert_no_sorry CIRISHolon.RentOffOrigin.beat_shortens
assert_standard_axioms CIRISHolon.RentOffOrigin.beat_shortens
assert_no_sorry CIRISHolon.RentOffOrigin.held_rent
assert_standard_axioms CIRISHolon.RentOffOrigin.held_rent
assert_no_sorry CIRISHolon.ExcessFirstOrder.trRE_eq_F
assert_standard_axioms CIRISHolon.ExcessFirstOrder.trRE_eq_F
assert_no_sorry CIRISHolon.ExcessFirstOrder.trER_eq_F
assert_standard_axioms CIRISHolon.ExcessFirstOrder.trER_eq_F
assert_no_sorry CIRISHolon.ExcessFirstOrder.contDiff_F
assert_standard_axioms CIRISHolon.ExcessFirstOrder.contDiff_F
assert_no_sorry CIRISHolon.ExcessFirstOrder.taylor_two
assert_standard_axioms CIRISHolon.ExcessFirstOrder.taylor_two
assert_no_sorry CIRISHolon.ExcessFirstOrder.excess_first_order_smooth
assert_standard_axioms CIRISHolon.ExcessFirstOrder.excess_first_order_smooth
assert_no_sorry CIRISHolon.ExcessFirstOrder.excess_first_order
assert_standard_axioms CIRISHolon.ExcessFirstOrder.excess_first_order
assert_no_sorry CIRISHolon.ExcessFirstOrder.relative_excess
assert_standard_axioms CIRISHolon.ExcessFirstOrder.relative_excess
assert_no_sorry CIRISHolon.ExcessFirstOrder.excess_rate
assert_standard_axioms CIRISHolon.ExcessFirstOrder.excess_rate
assert_no_sorry CIRISHolon.ExcessFirstOrder.slow_change_leaves_excess
assert_standard_axioms CIRISHolon.ExcessFirstOrder.slow_change_leaves_excess
assert_no_sorry CIRISHolon.ExcessFirstOrder.last_change_excess
assert_standard_axioms CIRISHolon.ExcessFirstOrder.last_change_excess
assert_no_sorry CIRISHolon.ExcessFirstOrder.model_excess_iff
assert_standard_axioms CIRISHolon.ExcessFirstOrder.model_excess_iff
assert_no_sorry CIRISHolon.ExcessFirstOrder.two_frame_excess
assert_standard_axioms CIRISHolon.ExcessFirstOrder.two_frame_excess
assert_no_sorry CIRISHolon.ExcessFirstOrder.two_frame_excess_iff
assert_standard_axioms CIRISHolon.ExcessFirstOrder.two_frame_excess_iff
assert_no_sorry CIRISHolon.ExcessFirstOrder.explicit_excess
assert_standard_axioms CIRISHolon.ExcessFirstOrder.explicit_excess
assert_no_sorry CIRISHolon.KObs.kobs
assert_standard_axioms CIRISHolon.KObs.kobs
assert_no_sorry CIRISHolon.KObs.no_identification
assert_standard_axioms CIRISHolon.KObs.no_identification
assert_no_sorry CIRISHolon.KObs.invariant_iff
assert_standard_axioms CIRISHolon.KObs.invariant_iff
assert_no_sorry CIRISHolon.KObs.rho_jordan
assert_standard_axioms CIRISHolon.KObs.rho_jordan
assert_no_sorry CIRISHolon.KObs.subgroup_counts
assert_standard_axioms CIRISHolon.KObs.subgroup_counts
assert_no_sorry CIRISHolon.KObs.invariant_counts
assert_standard_axioms CIRISHolon.KObs.invariant_counts
assert_no_sorry CIRISHolon.KObs.order_nine_diagonal
assert_standard_axioms CIRISHolon.KObs.order_nine_diagonal
assert_no_sorry CIRISHolon.KObs.card_submodule
assert_standard_axioms CIRISHolon.KObs.card_submodule
assert_no_sorry CIRISHolon.KObs.misses_iff
assert_standard_axioms CIRISHolon.KObs.misses_iff
assert_no_sorry CIRISHolon.HeldValues.three_held_waves
assert_standard_axioms CIRISHolon.HeldValues.three_held_waves
assert_no_sorry CIRISHolon.HeldValues.share_five_irrational
assert_standard_axioms CIRISHolon.HeldValues.share_five_irrational
assert_no_sorry CIRISHolon.HeldValues.held_at_two_only
assert_standard_axioms CIRISHolon.HeldValues.held_at_two_only
assert_no_sorry CIRISHolon.HeldValues.modes_eq
assert_standard_axioms CIRISHolon.HeldValues.modes_eq
assert_no_sorry CIRISHolon.HeldValues.startedBeat_periodic
assert_standard_axioms CIRISHolon.HeldValues.startedBeat_periodic
assert_no_sorry CIRISHolon.KTNoMixing.commutesFine_iff
assert_standard_axioms CIRISHolon.KTNoMixing.commutesFine_iff
assert_no_sorry CIRISHolon.KTNoMixing.classDiagonal_of_commutesFine
assert_standard_axioms CIRISHolon.KTNoMixing.classDiagonal_of_commutesFine
assert_no_sorry CIRISHolon.KTNoMixing.atPlace_commutesFine
assert_standard_axioms CIRISHolon.KTNoMixing.atPlace_commutesFine
assert_no_sorry CIRISHolon.KTNoMixing.massMatrix_diagonal
assert_standard_axioms CIRISHolon.KTNoMixing.massMatrix_diagonal
assert_no_sorry CIRISHolon.KTNoMixing.commutes_classPhase_iff
assert_standard_axioms CIRISHolon.KTNoMixing.commutes_classPhase_iff
assert_no_sorry CIRISHolon.KTNoMixing.turn_in_classes
assert_standard_axioms CIRISHolon.KTNoMixing.turn_in_classes
assert_no_sorry CIRISHolon.KTNoMixing.commutes_iff_class_diagonal
assert_standard_axioms CIRISHolon.KTNoMixing.commutes_iff_class_diagonal
assert_no_sorry CIRISHolon.KTNoMixing.squares_commute
assert_standard_axioms CIRISHolon.KTNoMixing.squares_commute
assert_no_sorry CIRISHolon.KTNoMixing.kt_no_mixing
assert_standard_axioms CIRISHolon.KTNoMixing.kt_no_mixing
assert_no_sorry CIRISHolon.KTNoMixing.kt_no_mixing_distinct
assert_standard_axioms CIRISHolon.KTNoMixing.kt_no_mixing_distinct
assert_no_sorry CIRISHolon.KTNoMixing.rotation_is_free
assert_standard_axioms CIRISHolon.KTNoMixing.rotation_is_free
assert_no_sorry CIRISHolon.KTNoMixing.classFrame_diagonalises
assert_standard_axioms CIRISHolon.KTNoMixing.classFrame_diagonalises
assert_no_sorry CIRISHolon.KTNoMixing.kt_one_read
assert_standard_axioms CIRISHolon.KTNoMixing.kt_one_read
assert_no_sorry CIRISHolon.KTNoMixing.hop_classDiagonal_iff
assert_standard_axioms CIRISHolon.KTNoMixing.hop_classDiagonal_iff
assert_no_sorry CIRISHolon.KTNoMixing.hop_commutesFine_iff
assert_standard_axioms CIRISHolon.KTNoMixing.hop_commutesFine_iff
assert_no_sorry CIRISHolon.KTNoMixing.kt_from_sites
assert_standard_axioms CIRISHolon.KTNoMixing.kt_from_sites
assert_no_sorry CIRISHolon.KTNoMixing.kt_mixing_needs_hop
assert_standard_axioms CIRISHolon.KTNoMixing.kt_mixing_needs_hop
assert_no_sorry CIRISHolon.GenerationReps.hyper_eq
assert_standard_axioms CIRISHolon.GenerationReps.hyper_eq
assert_no_sorry CIRISHolon.GenerationReps.words_card
assert_standard_axioms CIRISHolon.GenerationReps.words_card
assert_no_sorry CIRISHolon.GenerationReps.generation_dims
assert_standard_axioms CIRISHolon.GenerationReps.generation_dims
assert_no_sorry CIRISHolon.GenerationReps.generation_reps
assert_standard_axioms CIRISHolon.GenerationReps.generation_reps
assert_no_sorry CIRISHolon.GenerationReps.each_multiplet_once
assert_standard_axioms CIRISHolon.GenerationReps.each_multiplet_once
assert_no_sorry CIRISHolon.GenerationReps.class_weights
assert_standard_axioms CIRISHolon.GenerationReps.class_weights
assert_no_sorry CIRISHolon.CopiesAreClasses.one_read_one_class
assert_standard_axioms CIRISHolon.CopiesAreClasses.one_read_one_class
assert_no_sorry CIRISHolon.CopiesAreClasses.never_touched
assert_standard_axioms CIRISHolon.CopiesAreClasses.never_touched
assert_no_sorry CIRISHolon.CopiesAreClasses.never_taken
assert_standard_axioms CIRISHolon.CopiesAreClasses.never_taken
assert_no_sorry CIRISHolon.CopiesAreClasses.take_part
assert_standard_axioms CIRISHolon.CopiesAreClasses.take_part
assert_no_sorry CIRISHolon.CopiesAreClasses.rateMatrix_eq
assert_standard_axioms CIRISHolon.CopiesAreClasses.rateMatrix_eq
assert_no_sorry CIRISHolon.CopiesAreClasses.rateMatrix_rank
assert_standard_axioms CIRISHolon.CopiesAreClasses.rateMatrix_rank
assert_no_sorry CIRISHolon.CopiesAreClasses.rateMatrix_class_vector
assert_standard_axioms CIRISHolon.CopiesAreClasses.rateMatrix_class_vector
assert_no_sorry CIRISHolon.CopiesAreClasses.rateMatrix_other_class
assert_standard_axioms CIRISHolon.CopiesAreClasses.rateMatrix_other_class
assert_no_sorry CIRISHolon.CopiesAreClasses.run_part
assert_standard_axioms CIRISHolon.CopiesAreClasses.run_part
assert_no_sorry CIRISHolon.CopiesAreClasses.run_longHops_part
assert_standard_axioms CIRISHolon.CopiesAreClasses.run_longHops_part
assert_no_sorry CIRISHolon.CopiesAreClasses.part_add_part_add_part
assert_standard_axioms CIRISHolon.CopiesAreClasses.part_add_part_add_part
assert_no_sorry CIRISHolon.CopiesAreClasses.part_unique
assert_standard_axioms CIRISHolon.CopiesAreClasses.part_unique
assert_no_sorry CIRISHolon.CopiesAreClasses.run_place
assert_standard_axioms CIRISHolon.CopiesAreClasses.run_place
assert_no_sorry CIRISHolon.CopiesAreClasses.existsUnique_place
assert_standard_axioms CIRISHolon.CopiesAreClasses.existsUnique_place
assert_no_sorry CIRISHolon.CopiesAreClasses.finePhase_sq
assert_standard_axioms CIRISHolon.CopiesAreClasses.finePhase_sq
assert_no_sorry CIRISHolon.CopiesAreClasses.finePhase_cube
assert_standard_axioms CIRISHolon.CopiesAreClasses.finePhase_cube
assert_no_sorry CIRISHolon.CopiesAreClasses.run_copy
assert_standard_axioms CIRISHolon.CopiesAreClasses.run_copy
assert_no_sorry CIRISHolon.CopiesAreClasses.part_eq_fourier
assert_standard_axioms CIRISHolon.CopiesAreClasses.part_eq_fourier
assert_no_sorry CIRISHolon.CopiesAreClasses.copy_eq_parts
assert_standard_axioms CIRISHolon.CopiesAreClasses.copy_eq_parts
assert_no_sorry CIRISHolon.CopiesAreClasses.span_copies_eq_span_parts
assert_standard_axioms CIRISHolon.CopiesAreClasses.span_copies_eq_span_parts
assert_no_sorry CIRISHolon.CopiesAreClasses.plane_cls
assert_standard_axioms CIRISHolon.CopiesAreClasses.plane_cls
assert_no_sorry CIRISHolon.CopiesAreClasses.plane_cls_of_frame
assert_standard_axioms CIRISHolon.CopiesAreClasses.plane_cls_of_frame
assert_no_sorry CIRISHolon.InteractingCurrent.stepRun_local_law
assert_standard_axioms CIRISHolon.InteractingCurrent.stepRun_local_law
assert_no_sorry CIRISHolon.InteractingCurrent.stepRun_total
assert_standard_axioms CIRISHolon.InteractingCurrent.stepRun_total
assert_no_sorry CIRISHolon.InteractingCurrent.linkStepRun_local_law
assert_standard_axioms CIRISHolon.InteractingCurrent.linkStepRun_local_law
assert_no_sorry CIRISHolon.InteractingCurrent.linkStepRun_total
assert_standard_axioms CIRISHolon.InteractingCurrent.linkStepRun_total
assert_no_sorry CIRISHolon.InteractingCurrent.splits_lift
assert_standard_axioms CIRISHolon.InteractingCurrent.splits_lift
assert_no_sorry CIRISHolon.InteractingCurrent.divergence_lift
assert_standard_axioms CIRISHolon.InteractingCurrent.divergence_lift
assert_no_sorry CIRISHolon.InteractingCurrent.readerRead_zero
assert_standard_axioms CIRISHolon.InteractingCurrent.readerRead_zero
assert_no_sorry CIRISHolon.InteractingCurrent.readerRead_add
assert_standard_axioms CIRISHolon.InteractingCurrent.readerRead_add
assert_no_sorry CIRISHolon.InteractingCurrent.readerRead_keeps_charge
assert_standard_axioms CIRISHolon.InteractingCurrent.readerRead_keeps_charge
assert_no_sorry CIRISHolon.InteractingCurrent.readerRead_keeps_normSq
assert_standard_axioms CIRISHolon.InteractingCurrent.readerRead_keeps_normSq
assert_no_sorry CIRISHolon.InteractingCurrent.kept_reader_local_law_normSq
assert_standard_axioms CIRISHolon.InteractingCurrent.kept_reader_local_law_normSq
assert_no_sorry CIRISHolon.InteractingCurrent.kept_reader_local_law_charge
assert_standard_axioms CIRISHolon.InteractingCurrent.kept_reader_local_law_charge
assert_no_sorry CIRISHolon.InteractingCurrent.kept_reader_total_normSq
assert_standard_axioms CIRISHolon.InteractingCurrent.kept_reader_total_normSq
assert_no_sorry CIRISHolon.InteractingCurrent.kept_reader_total_charge
assert_standard_axioms CIRISHolon.InteractingCurrent.kept_reader_total_charge
assert_no_sorry CIRISHolon.InteractingCurrent.readerRead_fresh
assert_standard_axioms CIRISHolon.InteractingCurrent.readerRead_fresh
assert_no_sorry CIRISHolon.InteractingCurrent.twoComp_kept_reader
assert_standard_axioms CIRISHolon.InteractingCurrent.twoComp_kept_reader
assert_no_sorry CIRISHolon.InteractingCurrent.ensRead_density
assert_standard_axioms CIRISHolon.InteractingCurrent.ensRead_density
assert_no_sorry CIRISHolon.InteractingCurrent.ensHop_local_law
assert_standard_axioms CIRISHolon.InteractingCurrent.ensHop_local_law
assert_no_sorry CIRISHolon.InteractingCurrent.ensRun_local_law
assert_standard_axioms CIRISHolon.InteractingCurrent.ensRun_local_law
assert_no_sorry CIRISHolon.InteractingCurrent.ensRun_total
assert_standard_axioms CIRISHolon.InteractingCurrent.ensRun_total
assert_no_sorry CIRISHolon.InteractingCurrent.readBranches_keepsSum_normSq
assert_standard_axioms CIRISHolon.InteractingCurrent.readBranches_keepsSum_normSq
assert_no_sorry CIRISHolon.InteractingCurrent.readBranches_keepsSum_charge
assert_standard_axioms CIRISHolon.InteractingCurrent.readBranches_keepsSum_charge
assert_no_sorry CIRISHolon.InteractingCurrent.fresh_reader_local_law_normSq
assert_standard_axioms CIRISHolon.InteractingCurrent.fresh_reader_local_law_normSq
assert_no_sorry CIRISHolon.InteractingCurrent.fresh_reader_local_law_charge
assert_standard_axioms CIRISHolon.InteractingCurrent.fresh_reader_local_law_charge
assert_no_sorry CIRISHolon.InteractingCurrent.pairLinkHop1_law
assert_standard_axioms CIRISHolon.InteractingCurrent.pairLinkHop1_law
assert_no_sorry CIRISHolon.InteractingCurrent.pairLinkHop1_other
assert_standard_axioms CIRISHolon.InteractingCurrent.pairLinkHop1_other
assert_no_sorry CIRISHolon.InteractingCurrent.pairLinkHop2_law
assert_standard_axioms CIRISHolon.InteractingCurrent.pairLinkHop2_law
assert_no_sorry CIRISHolon.InteractingCurrent.pairLinkHop2_other
assert_standard_axioms CIRISHolon.InteractingCurrent.pairLinkHop2_other
assert_no_sorry CIRISHolon.InteractingCurrent.pairOnSite_pairCharge
assert_standard_axioms CIRISHolon.InteractingCurrent.pairOnSite_pairCharge
assert_no_sorry CIRISHolon.InteractingCurrent.contact_pairCharge
assert_standard_axioms CIRISHolon.InteractingCurrent.contact_pairCharge
assert_no_sorry CIRISHolon.InteractingCurrent.pairKeeps_reads
assert_standard_axioms CIRISHolon.InteractingCurrent.pairKeeps_reads
assert_no_sorry CIRISHolon.InteractingCurrent.pairKeeps_contact
assert_standard_axioms CIRISHolon.InteractingCurrent.pairKeeps_contact
assert_no_sorry CIRISHolon.InteractingCurrent.pairKeeps_comp
assert_standard_axioms CIRISHolon.InteractingCurrent.pairKeeps_comp
assert_no_sorry CIRISHolon.InteractingCurrent.pairStep_local_law
assert_standard_axioms CIRISHolon.InteractingCurrent.pairStep_local_law
assert_no_sorry CIRISHolon.InteractingCurrent.pairRun_local_law
assert_standard_axioms CIRISHolon.InteractingCurrent.pairRun_local_law
assert_no_sorry CIRISHolon.InteractingCurrent.pairRun_total
assert_standard_axioms CIRISHolon.InteractingCurrent.pairRun_total
assert_no_sorry CIRISHolon.InteractingCurrent.exchange_keeps
assert_standard_axioms CIRISHolon.InteractingCurrent.exchange_keeps
assert_no_sorry CIRISHolon.InteractingCurrent.exchange_moves
assert_standard_axioms CIRISHolon.InteractingCurrent.exchange_moves
assert_no_sorry CIRISHolon.InteractingCurrent.word_pair_local_law
assert_standard_axioms CIRISHolon.InteractingCurrent.word_pair_local_law
assert_no_sorry CIRISHolon.InteractingCurrent.word_pair_total
assert_standard_axioms CIRISHolon.InteractingCurrent.word_pair_total
assert_no_sorry CIRISHolon.InteractingCurrent.sixteen_pair
assert_standard_axioms CIRISHolon.InteractingCurrent.sixteen_pair
assert_no_sorry CIRISHolon.EncounterCurrent.splits_walker1
assert_standard_axioms CIRISHolon.EncounterCurrent.splits_walker1
assert_no_sorry CIRISHolon.EncounterCurrent.splits_walker2
assert_standard_axioms CIRISHolon.EncounterCurrent.splits_walker2
assert_no_sorry CIRISHolon.EncounterCurrent.turn_density
assert_standard_axioms CIRISHolon.EncounterCurrent.turn_density
assert_no_sorry CIRISHolon.EncounterCurrent.meetAt_density
assert_standard_axioms CIRISHolon.EncounterCurrent.meetAt_density
assert_no_sorry CIRISHolon.EncounterCurrent.readAt1_density
assert_standard_axioms CIRISHolon.EncounterCurrent.readAt1_density
assert_no_sorry CIRISHolon.EncounterCurrent.readAt2_density
assert_standard_axioms CIRISHolon.EncounterCurrent.readAt2_density
assert_no_sorry CIRISHolon.EncounterCurrent.encounterAt_density
assert_standard_axioms CIRISHolon.EncounterCurrent.encounterAt_density
assert_no_sorry CIRISHolon.EncounterCurrent.invariant_number1
assert_standard_axioms CIRISHolon.EncounterCurrent.invariant_number1
assert_no_sorry CIRISHolon.EncounterCurrent.invariant_number2
assert_standard_axioms CIRISHolon.EncounterCurrent.invariant_number2
assert_no_sorry CIRISHolon.EncounterCurrent.phaseChar_unit
assert_standard_axioms CIRISHolon.EncounterCurrent.phaseChar_unit
assert_no_sorry CIRISHolon.EncounterCurrent.quarterChar_unit
assert_standard_axioms CIRISHolon.EncounterCurrent.quarterChar_unit
assert_no_sorry CIRISHolon.EncounterCurrent.encounter_keeps_each
assert_standard_axioms CIRISHolon.EncounterCurrent.encounter_keeps_each
assert_no_sorry CIRISHolon.EncounterCurrent.encounter_keeps
assert_standard_axioms CIRISHolon.EncounterCurrent.encounter_keeps
assert_no_sorry CIRISHolon.EncounterCurrent.encounter_local_law
assert_standard_axioms CIRISHolon.EncounterCurrent.encounter_local_law
assert_no_sorry CIRISHolon.EncounterCurrent.encounter_total
assert_standard_axioms CIRISHolon.EncounterCurrent.encounter_total
assert_no_sorry CIRISHolon.EncounterCurrent.pairRun_first_total
assert_standard_axioms CIRISHolon.EncounterCurrent.pairRun_first_total
assert_no_sorry CIRISHolon.EncounterCurrent.pairRun_second_total
assert_standard_axioms CIRISHolon.EncounterCurrent.pairRun_second_total
assert_no_sorry CIRISHolon.EncounterCurrent.encounter_first_total
assert_standard_axioms CIRISHolon.EncounterCurrent.encounter_first_total
assert_no_sorry CIRISHolon.EncounterCurrent.encounter_second_total
assert_standard_axioms CIRISHolon.EncounterCurrent.encounter_second_total
assert_no_sorry CIRISHolon.EncounterCurrent.sixteen_encounter
assert_standard_axioms CIRISHolon.EncounterCurrent.sixteen_encounter
assert_no_sorry CIRISHolon.EncounterCurrent.word_value_charge
assert_standard_axioms CIRISHolon.EncounterCurrent.word_value_charge
assert_no_sorry CIRISHolon.EncounterCurrent.unitValue_density
assert_standard_axioms CIRISHolon.EncounterCurrent.unitValue_density
assert_no_sorry CIRISHolon.EncounterCurrent.two_charges_carried
assert_standard_axioms CIRISHolon.EncounterCurrent.two_charges_carried
assert_no_sorry CIRISHolon.FreshEncounter.pairKeepsSum_single
assert_standard_axioms CIRISHolon.FreshEncounter.pairKeepsSum_single
assert_no_sorry CIRISHolon.FreshEncounter.pairKeepsSum_reads
assert_standard_axioms CIRISHolon.FreshEncounter.pairKeepsSum_reads
assert_no_sorry CIRISHolon.FreshEncounter.pairEnsRead_charge
assert_standard_axioms CIRISHolon.FreshEncounter.pairEnsRead_charge
assert_no_sorry CIRISHolon.FreshEncounter.pairEnsRun_local_law
assert_standard_axioms CIRISHolon.FreshEncounter.pairEnsRun_local_law
assert_no_sorry CIRISHolon.FreshEncounter.pairEnsRun_total
assert_standard_axioms CIRISHolon.FreshEncounter.pairEnsRun_total
assert_no_sorry CIRISHolon.FreshEncounter.pairEnsRun_single
assert_standard_axioms CIRISHolon.FreshEncounter.pairEnsRun_single
assert_no_sorry CIRISHolon.FreshEncounter.pairEnsDiv_single
assert_standard_axioms CIRISHolon.FreshEncounter.pairEnsDiv_single
assert_no_sorry CIRISHolon.FreshEncounter.reset1_density_sum
assert_standard_axioms CIRISHolon.FreshEncounter.reset1_density_sum
assert_no_sorry CIRISHolon.FreshEncounter.reset2_density_sum
assert_standard_axioms CIRISHolon.FreshEncounter.reset2_density_sum
assert_no_sorry CIRISHolon.FreshEncounter.freshEncounter_keepsSum
assert_standard_axioms CIRISHolon.FreshEncounter.freshEncounter_keepsSum
assert_no_sorry CIRISHolon.FreshEncounter.freshEncounter_zero
assert_standard_axioms CIRISHolon.FreshEncounter.freshEncounter_zero
assert_no_sorry CIRISHolon.FreshEncounter.fresh_encounter_local_law
assert_standard_axioms CIRISHolon.FreshEncounter.fresh_encounter_local_law
assert_no_sorry CIRISHolon.FreshEncounter.fresh_encounter_total
assert_standard_axioms CIRISHolon.FreshEncounter.fresh_encounter_total
assert_no_sorry CIRISHolon.FreshEncounter.sixteen_fresh_encounter
assert_standard_axioms CIRISHolon.FreshEncounter.sixteen_fresh_encounter
assert_no_sorry CIRISHolon.FreshEncounter.fresh_branch
assert_standard_axioms CIRISHolon.FreshEncounter.fresh_branch
assert_no_sorry CIRISHolon.FreshEncounter.reset_fresh
assert_standard_axioms CIRISHolon.FreshEncounter.reset_fresh
assert_no_sorry CIRISHolon.FreshEncounter.freshField_hop1
assert_standard_axioms CIRISHolon.FreshEncounter.freshField_hop1
assert_no_sorry CIRISHolon.FreshEncounter.freshField_hop2
assert_standard_axioms CIRISHolon.FreshEncounter.freshField_hop2
assert_no_sorry CIRISHolon.FreshEncounter.freshField_run
assert_standard_axioms CIRISHolon.FreshEncounter.freshField_run
assert_no_sorry CIRISHolon.FreshEncounter.colour_eq_pauli
assert_standard_axioms CIRISHolon.FreshEncounter.colour_eq_pauli
assert_no_sorry CIRISHolon.FreshEncounter.readBranches_dilatedRead
assert_standard_axioms CIRISHolon.FreshEncounter.readBranches_dilatedRead
assert_no_sorry CIRISHolon.FreshEncounter.colour_involutive
assert_standard_axioms CIRISHolon.FreshEncounter.colour_involutive
assert_no_sorry CIRISHolon.FreshEncounter.colour_selfAdjoint
assert_standard_axioms CIRISHolon.FreshEncounter.colour_selfAdjoint
assert_no_sorry CIRISHolon.FreshEncounter.colour_readBranches_keepsSum
assert_standard_axioms CIRISHolon.FreshEncounter.colour_readBranches_keepsSum
assert_no_sorry CIRISHolon.EncounterOwed.meet_commutes_read
assert_standard_axioms CIRISHolon.EncounterOwed.meet_commutes_read
assert_no_sorry CIRISHolon.EncounterOwed.box_kept_ne_fresh
assert_standard_axioms CIRISHolon.EncounterOwed.box_kept_ne_fresh
assert_no_sorry CIRISHolon.EncounterOwed.box_kept_ne_frame
assert_standard_axioms CIRISHolon.EncounterOwed.box_kept_ne_frame
assert_no_sorry CIRISHolon.EncounterOwed.blind_readers_apart_false
assert_standard_axioms CIRISHolon.EncounterOwed.blind_readers_apart_false
assert_no_sorry CIRISHolon.EncounterOwed.blind_readers_apart_unit
assert_standard_axioms CIRISHolon.EncounterOwed.blind_readers_apart_unit
assert_no_sorry CIRISHolon.EncounterOwed.blind_readers_weight
assert_standard_axioms CIRISHolon.EncounterOwed.blind_readers_weight
assert_no_sorry CIRISHolon.EncounterOwed.product_readers_apart
assert_standard_axioms CIRISHolon.EncounterOwed.product_readers_apart
assert_no_sorry CIRISHolon.EncounterOwed.kept_is_one_sign
assert_standard_axioms CIRISHolon.EncounterOwed.kept_is_one_sign
assert_no_sorry CIRISHolon.EncounterOwed.frame_is_one_sign
assert_standard_axioms CIRISHolon.EncounterOwed.frame_is_one_sign
assert_no_sorry CIRISHolon.EncounterOwed.fresh_is_a_sign_each_hop
assert_standard_axioms CIRISHolon.EncounterOwed.fresh_is_a_sign_each_hop
assert_no_sorry CIRISHolon.EncounterOwed.hop_pw
assert_standard_axioms CIRISHolon.EncounterOwed.hop_pw
assert_no_sorry CIRISHolon.EncounterOwed.colourM_pw
assert_standard_axioms CIRISHolon.EncounterOwed.colourM_pw
assert_no_sorry CIRISHolon.EncounterOwed.kept_waveState
assert_standard_axioms CIRISHolon.EncounterOwed.kept_waveState
assert_no_sorry CIRISHolon.EncounterOwed.frame_waveState
assert_standard_axioms CIRISHolon.EncounterOwed.frame_waveState
assert_no_sorry CIRISHolon.EncounterOwed.fresh_waveState
assert_standard_axioms CIRISHolon.EncounterOwed.fresh_waveState
assert_no_sorry CIRISHolon.EncounterOwed.fresh_floor
assert_standard_axioms CIRISHolon.EncounterOwed.fresh_floor
assert_no_sorry CIRISHolon.EncounterOwed.kept_entry_le
assert_standard_axioms CIRISHolon.EncounterOwed.kept_entry_le
assert_no_sorry CIRISHolon.EncounterOwed.fresh_entry_ge
assert_standard_axioms CIRISHolon.EncounterOwed.fresh_entry_ge
assert_no_sorry CIRISHolon.EncounterOwed.frame_entry_ge
assert_standard_axioms CIRISHolon.EncounterOwed.frame_entry_ge

-- The books of a fusion on the sixteen words (engine/kernel/briefs/FUSE.md): the charge from three books, B - L as the step sum, the atom's books, the pinned reactions, the weak step, the pair.
assert_no_sorry CIRISHolon.FusionBooks.charge_of_books
assert_standard_axioms CIRISHolon.FusionBooks.charge_of_books
assert_no_sorry CIRISHolon.FusionBooks.books_perm
assert_standard_axioms CIRISHolon.FusionBooks.books_perm
assert_no_sorry CIRISHolon.FusionBooks.books_append
assert_standard_axioms CIRISHolon.FusionBooks.books_append
assert_no_sorry CIRISHolon.FusionBooks.charge_append
assert_standard_axioms CIRISHolon.FusionBooks.charge_append
assert_no_sorry CIRISHolon.FusionBooks.smGenBL_smGen
assert_standard_axioms CIRISHolon.FusionBooks.smGenBL_smGen
assert_no_sorry CIRISHolon.FusionBooks.stateAt_all
assert_standard_axioms CIRISHolon.FusionBooks.stateAt_all
assert_no_sorry CIRISHolon.FusionBooks.generation_with_bl
assert_standard_axioms CIRISHolon.FusionBooks.generation_with_bl
assert_no_sorry CIRISHolon.FusionBooks.stepSum_state
assert_standard_axioms CIRISHolon.FusionBooks.stepSum_state
assert_no_sorry CIRISHolon.FusionBooks.bl_of_books
assert_standard_axioms CIRISHolon.FusionBooks.bl_of_books
assert_no_sorry CIRISHolon.FusionBooks.baryon_less_lepton
assert_standard_axioms CIRISHolon.FusionBooks.baryon_less_lepton
assert_no_sorry CIRISHolon.FusionBooks.counts_add
assert_standard_axioms CIRISHolon.FusionBooks.counts_add
assert_no_sorry CIRISHolon.FusionBooks.counts_of_books
assert_standard_axioms CIRISHolon.FusionBooks.counts_of_books
assert_no_sorry CIRISHolon.FusionBooks.books_give_all
assert_standard_axioms CIRISHolon.FusionBooks.books_give_all
assert_no_sorry CIRISHolon.FusionBooks.up_down_words
assert_standard_axioms CIRISHolon.FusionBooks.up_down_words
assert_no_sorry CIRISHolon.FusionBooks.books_times
assert_standard_axioms CIRISHolon.FusionBooks.books_times
assert_no_sorry CIRISHolon.FusionBooks.replicate_times
assert_standard_axioms CIRISHolon.FusionBooks.replicate_times
assert_no_sorry CIRISHolon.FusionBooks.books_atom
assert_standard_axioms CIRISHolon.FusionBooks.books_atom
assert_no_sorry CIRISHolon.FusionBooks.atom_books
assert_standard_axioms CIRISHolon.FusionBooks.atom_books
assert_no_sorry CIRISHolon.FusionBooks.hydrogen_to_helium
assert_standard_axioms CIRISHolon.FusionBooks.hydrogen_to_helium
assert_no_sorry CIRISHolon.FusionBooks.helium_to_carbon
assert_standard_axioms CIRISHolon.FusionBooks.helium_to_carbon
assert_no_sorry CIRISHolon.FusionBooks.carbon_to_oxygen
assert_standard_axioms CIRISHolon.FusionBooks.carbon_to_oxygen
assert_no_sorry CIRISHolon.FusionBooks.no_neutrinos_refused
assert_standard_axioms CIRISHolon.FusionBooks.no_neutrinos_refused
assert_no_sorry CIRISHolon.FusionBooks.electrons_refused
assert_standard_axioms CIRISHolon.FusionBooks.electrons_refused
assert_no_sorry CIRISHolon.FusionBooks.proton_to_light_refused
assert_standard_axioms CIRISHolon.FusionBooks.proton_to_light_refused
assert_no_sorry CIRISHolon.FusionBooks.proton_to_pairs_refused
assert_standard_axioms CIRISHolon.FusionBooks.proton_to_pairs_refused
assert_no_sorry CIRISHolon.FusionBooks.weak_step
assert_standard_axioms CIRISHolon.FusionBooks.weak_step
assert_no_sorry CIRISHolon.FusionBooks.pair_books
assert_standard_axioms CIRISHolon.FusionBooks.pair_books
assert_no_sorry CIRISHolon.FusionBooks.pair_added
assert_standard_axioms CIRISHolon.FusionBooks.pair_added

-- The reach (conformance/omega/BARRINGTON1_STAKE.md, BARRINGTON2_STAKE.md): the walk's three frames, the NAND tree of every depth, the word that never returns,
-- the directions from brackets, and the closures: all of SU(2) for one thing, all of SU(4) for two in contact. The rank theorem is vendor/gln's.
assert_no_sorry CIRISHolon.Reach.gridFrame_neg
assert_standard_axioms CIRISHolon.Reach.gridFrame_neg
assert_no_sorry CIRISHolon.Reach.gridFrame_mem_SU
assert_standard_axioms CIRISHolon.Reach.gridFrame_mem_SU
assert_no_sorry CIRISHolon.Reach.a_eq
assert_standard_axioms CIRISHolon.Reach.a_eq
assert_no_sorry CIRISHolon.Reach.x_eq
assert_standard_axioms CIRISHolon.Reach.x_eq
assert_no_sorry CIRISHolon.Reach.y_eq
assert_standard_axioms CIRISHolon.Reach.y_eq
assert_no_sorry CIRISHolon.Reach.c_eq
assert_standard_axioms CIRISHolon.Reach.c_eq
assert_no_sorry CIRISHolon.Reach.inverse_modes
assert_standard_axioms CIRISHolon.Reach.inverse_modes
assert_no_sorry CIRISHolon.Reach.b_eq
assert_standard_axioms CIRISHolon.Reach.b_eq
assert_no_sorry CIRISHolon.Reach.commutator_eq
assert_standard_axioms CIRISHolon.Reach.commutator_eq
assert_no_sorry CIRISHolon.Reach.ab_sq
assert_standard_axioms CIRISHolon.Reach.ab_sq
assert_no_sorry CIRISHolon.Reach.c_conj
assert_standard_axioms CIRISHolon.Reach.c_conj
assert_no_sorry CIRISHolon.Reach.c_sq
assert_standard_axioms CIRISHolon.Reach.c_sq
assert_no_sorry CIRISHolon.Reach.a_conj_c
assert_standard_axioms CIRISHolon.Reach.a_conj_c
assert_no_sorry CIRISHolon.Reach.run_inverse
assert_standard_axioms CIRISHolon.Reach.run_inverse
assert_no_sorry CIRISHolon.Reach.and_length
assert_standard_axioms CIRISHolon.Reach.and_length
assert_no_sorry CIRISHolon.Reach.not_length
assert_standard_axioms CIRISHolon.Reach.not_length
assert_no_sorry CIRISHolon.Reach.run_and
assert_standard_axioms CIRISHolon.Reach.run_and
assert_no_sorry CIRISHolon.Reach.run_not
assert_standard_axioms CIRISHolon.Reach.run_not
assert_no_sorry CIRISHolon.Reach.nandTree_length
assert_standard_axioms CIRISHolon.Reach.nandTree_length
assert_no_sorry CIRISHolon.Reach.nandTree_run
assert_standard_axioms CIRISHolon.Reach.nandTree_run
assert_no_sorry CIRISHolon.Reach.nandTree_decides
assert_standard_axioms CIRISHolon.Reach.nandTree_decides
assert_no_sorry CIRISHolon.Reach.w_trace
assert_standard_axioms CIRISHolon.Reach.w_trace
assert_no_sorry CIRISHolon.Reach.trace_integral_of_pow_eq_one
assert_standard_axioms CIRISHolon.Reach.trace_integral_of_pow_eq_one
assert_no_sorry CIRISHolon.Reach.w_trace_not_integral
assert_standard_axioms CIRISHolon.Reach.w_trace_not_integral
assert_no_sorry CIRISHolon.Reach.w_pow_ne_one
assert_standard_axioms CIRISHolon.Reach.w_pow_ne_one
assert_no_sorry CIRISHolon.Reach.orderOf_w
assert_standard_axioms CIRISHolon.Reach.orderOf_w
assert_no_sorry CIRISHolon.Reach.exp_smul_axis
assert_standard_axioms CIRISHolon.Reach.exp_smul_axis
assert_no_sorry CIRISHolon.Reach.exists_axis
assert_standard_axioms CIRISHolon.Reach.exists_axis
assert_no_sorry CIRISHolon.Reach.exp_mem_closure_powers
assert_standard_axioms CIRISHolon.Reach.exp_mem_closure_powers
assert_no_sorry CIRISHolon.Reach.w_axis_mem
assert_standard_axioms CIRISHolon.Reach.w_axis_mem
assert_no_sorry CIRISHolon.Reach.conj_mem_groupOne
assert_standard_axioms CIRISHolon.Reach.conj_mem_groupOne
assert_no_sorry CIRISHolon.Reach.axes_mem_groupOne
assert_standard_axioms CIRISHolon.Reach.axes_mem_groupOne
assert_no_sorry CIRISHolon.Reach.span_axes
assert_standard_axioms CIRISHolon.Reach.span_axes
assert_no_sorry CIRISHolon.Reach.K_eq_diagonal
assert_standard_axioms CIRISHolon.Reach.K_eq_diagonal
assert_no_sorry CIRISHolon.Reach.K_eq_Uread
assert_standard_axioms CIRISHolon.Reach.K_eq_Uread
assert_no_sorry CIRISHolon.Reach.K_conj
assert_standard_axioms CIRISHolon.Reach.K_conj
assert_no_sorry CIRISHolon.Reach.span_dirs
assert_standard_axioms CIRISHolon.Reach.span_dirs
assert_no_sorry CIRISHolon.Reach.dirs_mem_lieSpan
assert_standard_axioms CIRISHolon.Reach.dirs_mem_lieSpan
assert_no_sorry CIRISHolon.Reach.lieSpan_directions
assert_standard_axioms CIRISHolon.Reach.lieSpan_directions
assert_no_sorry CIRISHolon.Reach.lieAlgebraOf_SU
assert_standard_axioms CIRISHolon.Reach.lieAlgebraOf_SU
assert_no_sorry CIRISHolon.Reach.isPathConnected_SU
assert_standard_axioms CIRISHolon.Reach.isPathConnected_SU
assert_no_sorry CIRISHolon.Reach.isPreconnected_SU
assert_standard_axioms CIRISHolon.Reach.isPreconnected_SU
assert_no_sorry CIRISHolon.Reach.reachable_eq_SU
assert_standard_axioms CIRISHolon.Reach.reachable_eq_SU
assert_no_sorry CIRISHolon.Reach.reach_one
assert_standard_axioms CIRISHolon.Reach.reach_one
assert_no_sorry CIRISHolon.Reach.reach_two
assert_standard_axioms CIRISHolon.Reach.reach_two
assert_no_sorry CIRISHolon.Reach.reach_two_armE
assert_standard_axioms CIRISHolon.Reach.reach_two_armE
assert_no_sorry Science.QuantumControl.reachable_eq_of_rank
assert_standard_axioms Science.QuantumControl.reachable_eq_of_rank

-- The reader bit in the mode (conformance/unify/A9A_LOCAL_STATE_STAKE_2.md, Q1; A9B_ENCOUNTER1_STAKE.md's walkers): the kind gives the cap with the bit counted and keeps it,
-- and one read by each walker's own reader leaves the cap with the bit left out.
assert_no_sorry CIRISHolon.ReaderBit.signKind_capWithBit
assert_standard_axioms CIRISHolon.ReaderBit.signKind_capWithBit
assert_no_sorry CIRISHolon.ReaderBit.upDown_signKind
assert_standard_axioms CIRISHolon.ReaderBit.upDown_signKind
assert_no_sorry CIRISHolon.ReaderBit.upDown_capWithoutBit
assert_standard_axioms CIRISHolon.ReaderBit.upDown_capWithoutBit
assert_no_sorry CIRISHolon.ReaderBit.both_signKind
assert_standard_axioms CIRISHolon.ReaderBit.both_signKind
assert_no_sorry CIRISHolon.ReaderBit.shared_amplitude
assert_standard_axioms CIRISHolon.ReaderBit.shared_amplitude
assert_no_sorry CIRISHolon.ReaderBit.colour_01
assert_standard_axioms CIRISHolon.ReaderBit.colour_01
assert_no_sorry CIRISHolon.ReaderBit.capWithoutBit_not_kept
assert_standard_axioms CIRISHolon.ReaderBit.capWithoutBit_not_kept
assert_no_sorry CIRISHolon.ReaderBit.capWithoutBit_kept_at_zero
assert_standard_axioms CIRISHolon.ReaderBit.capWithoutBit_kept_at_zero
assert_no_sorry CIRISHolon.ReaderBit.reader_bit_in_mode
assert_standard_axioms CIRISHolon.ReaderBit.reader_bit_in_mode
assert_no_sorry CIRISHolon.ReaderBit.theHops_weights
assert_standard_axioms CIRISHolon.ReaderBit.theHops_weights
assert_no_sorry CIRISHolon.ReaderBit.hop_leaves_site
assert_standard_axioms CIRISHolon.ReaderBit.hop_leaves_site
assert_no_sorry CIRISHolon.ReaderBit.beat_hop_leaves_site
assert_standard_axioms CIRISHolon.ReaderBit.beat_hop_leaves_site
-- Colour's axis and its reverse (conformance/unify/A9B_ENCOUNTER1_STAKE.md section 12, QC): one walker, the pair and
-- the pairs' reading at three are the same on the line reversed; the set's reading is its own angle reversed.
assert_no_sorry CIRISHolon.AxisSign.blind_is_count_and_pairs
assert_standard_axioms CIRISHolon.AxisSign.blind_is_count_and_pairs
assert_no_sorry CIRISHolon.AxisSign.setOf_not_blind
assert_standard_axioms CIRISHolon.AxisSign.setOf_not_blind
assert_no_sorry CIRISHolon.AxisSign.readOn_neg
assert_standard_axioms CIRISHolon.AxisSign.readOn_neg
assert_no_sorry CIRISHolon.AxisSign.loneBeatOn_neg
assert_standard_axioms CIRISHolon.AxisSign.loneBeatOn_neg
assert_no_sorry CIRISHolon.AxisSign.chan_reversed
assert_standard_axioms CIRISHolon.AxisSign.chan_reversed
assert_no_sorry CIRISHolon.AxisSign.meetOn_neg
assert_standard_axioms CIRISHolon.AxisSign.meetOn_neg
assert_no_sorry CIRISHolon.AxisSign.pairBeatOn_neg
assert_standard_axioms CIRISHolon.AxisSign.pairBeatOn_neg
assert_no_sorry CIRISHolon.AxisSign.out_reversed
assert_standard_axioms CIRISHolon.AxisSign.out_reversed
assert_no_sorry CIRISHolon.AxisSign.pairsAt_neg
assert_standard_axioms CIRISHolon.AxisSign.pairsAt_neg
assert_no_sorry CIRISHolon.AxisSign.setAt_neg
assert_standard_axioms CIRISHolon.AxisSign.setAt_neg
assert_no_sorry CIRISHolon.AxisSign.setAt_reversed_ne
assert_standard_axioms CIRISHolon.AxisSign.setAt_reversed_ne
-- The meeting at every number of walkers (GANTT.md A9b; conformance/unify/A9B_ENCOUNTER1_STAKE.md section 12): the rule on the crew's own states, its restrictions,
-- its generator the record's pair sum, ENCOUNTER-1's pair at two walkers, alike, the transformation and Gauss at every number, and the line reversed.
assert_no_sorry CIRISHolon.CrewMeet.crewMeet_apart
assert_standard_axioms CIRISHolon.CrewMeet.crewMeet_apart
assert_no_sorry CIRISHolon.CrewMeet.crewRule_apart
assert_standard_axioms CIRISHolon.CrewMeet.crewRule_apart
assert_no_sorry CIRISHolon.CrewMeet.crewRule_lone
assert_standard_axioms CIRISHolon.CrewMeet.crewRule_lone
assert_no_sorry CIRISHolon.CrewMeet.generator_pairs
assert_standard_axioms CIRISHolon.CrewMeet.generator_pairs
assert_no_sorry CIRISHolon.CrewMeet.generator_relational
assert_standard_axioms CIRISHolon.CrewMeet.generator_relational
assert_no_sorry CIRISHolon.CrewMeet.generator_fixed_by_pairs
assert_standard_axioms CIRISHolon.CrewMeet.generator_fixed_by_pairs
assert_no_sorry CIRISHolon.CrewMeet.pairM_comm
assert_standard_axioms CIRISHolon.CrewMeet.pairM_comm
assert_no_sorry CIRISHolon.CrewMeet.pairs_prod
assert_standard_axioms CIRISHolon.CrewMeet.pairs_prod
assert_no_sorry CIRISHolon.CrewMeet.crewMeet_census
assert_standard_axioms CIRISHolon.CrewMeet.crewMeet_census
assert_no_sorry CIRISHolon.CrewMeet.crewMeet_one_pair
assert_standard_axioms CIRISHolon.CrewMeet.crewMeet_one_pair
assert_no_sorry CIRISHolon.CrewMeet.crewMeet_three
assert_standard_axioms CIRISHolon.CrewMeet.crewMeet_three
assert_no_sorry CIRISHolon.CrewMeet.crewMeet_add
assert_standard_axioms CIRISHolon.CrewMeet.crewMeet_add
assert_no_sorry CIRISHolon.CrewMeet.crewRule_order
assert_standard_axioms CIRISHolon.CrewMeet.crewRule_order
assert_no_sorry CIRISHolon.CrewMeet.crewRule_two
assert_standard_axioms CIRISHolon.CrewMeet.crewRule_two
assert_no_sorry CIRISHolon.CrewMeet.crew_two_is_encounter
assert_standard_axioms CIRISHolon.CrewMeet.crew_two_is_encounter
assert_no_sorry CIRISHolon.CrewMeet.crewRule_alike
assert_standard_axioms CIRISHolon.CrewMeet.crewRule_alike
assert_no_sorry CIRISHolon.CrewMeet.crew_kind_kept
assert_standard_axioms CIRISHolon.CrewMeet.crew_kind_kept
assert_no_sorry CIRISHolon.CrewMeet.crew_gauge
assert_standard_axioms CIRISHolon.CrewMeet.crew_gauge
assert_no_sorry CIRISHolon.CrewMeet.crew_commutes
assert_standard_axioms CIRISHolon.CrewMeet.crew_commutes
assert_no_sorry CIRISHolon.CrewMeet.crewMeet_neg
assert_standard_axioms CIRISHolon.CrewMeet.crewMeet_neg
assert_no_sorry CIRISHolon.CrewMeet.crewRule_neg
assert_standard_axioms CIRISHolon.CrewMeet.crewRule_neg
assert_no_sorry CIRISHolon.CrewMeet.crewSet_form
assert_standard_axioms CIRISHolon.CrewMeet.crewSet_form
assert_no_sorry CIRISHolon.CrewMeet.crewSet_neg_odd
assert_standard_axioms CIRISHolon.CrewMeet.crewSet_neg_odd
assert_no_sorry CIRISHolon.CrewMeet.crewSet_neg_even
assert_standard_axioms CIRISHolon.CrewMeet.crewSet_neg_even
assert_no_sorry CIRISHolon.CrewMeet.tens_single
assert_standard_axioms CIRISHolon.CrewMeet.tens_single
assert_no_sorry CIRISHolon.CrewMeet.tens_pairFam
assert_standard_axioms CIRISHolon.CrewMeet.tens_pairFam
assert_no_sorry CIRISHolon.CrewMeet.spec_mul
assert_standard_axioms CIRISHolon.CrewMeet.spec_mul
-- ThreeAtSite.lean: three at one site, what each reading makes of the rest (ENCOUNTER-2's owed statements)
assert_no_sorry CIRISHolon.ThreeAtSite.setAt_eq
assert_standard_axioms CIRISHolon.ThreeAtSite.setAt_eq
assert_no_sorry CIRISHolon.ThreeAtSite.pair12_eq
assert_standard_axioms CIRISHolon.ThreeAtSite.pair12_eq
assert_no_sorry CIRISHolon.ThreeAtSite.pair13_eq
assert_standard_axioms CIRISHolon.ThreeAtSite.pair13_eq
assert_no_sorry CIRISHolon.ThreeAtSite.pair23_eq
assert_standard_axioms CIRISHolon.ThreeAtSite.pair23_eq
assert_no_sorry CIRISHolon.ThreeAtSite.setGen_rest
assert_standard_axioms CIRISHolon.ThreeAtSite.setGen_rest
assert_no_sorry CIRISHolon.ThreeAtSite.rest_set_sq
assert_standard_axioms CIRISHolon.ThreeAtSite.rest_set_sq
assert_no_sorry CIRISHolon.ThreeAtSite.pairGen_rest
assert_standard_axioms CIRISHolon.ThreeAtSite.pairGen_rest
assert_no_sorry CIRISHolon.ThreeAtSite.rest_pairs_sq
assert_standard_axioms CIRISHolon.ThreeAtSite.rest_pairs_sq
assert_no_sorry CIRISHolon.ThreeAtSite.rest_pairs_sq_ne_one
assert_standard_axioms CIRISHolon.ThreeAtSite.rest_pairs_sq_ne_one
assert_no_sorry CIRISHolon.ThreeAtSite.rest_pairs_cube
assert_standard_axioms CIRISHolon.ThreeAtSite.rest_pairs_cube
assert_no_sorry CIRISHolon.ThreeAtSite.set_rest_changes
assert_standard_axioms CIRISHolon.ThreeAtSite.set_rest_changes
assert_no_sorry CIRISHolon.ThreeAtSite.setGen_ne_pairGen
assert_standard_axioms CIRISHolon.ThreeAtSite.setGen_ne_pairGen
assert_no_sorry CIRISHolon.ThreeAtSite.set_not_relational
assert_standard_axioms CIRISHolon.ThreeAtSite.set_not_relational
assert_no_sorry CIRISHolon.ThreeAtSite.colour_mul_self
assert_standard_axioms CIRISHolon.ThreeAtSite.colour_mul_self
assert_no_sorry CIRISHolon.ThreeAtSite.colour_ne_one
assert_standard_axioms CIRISHolon.ThreeAtSite.colour_ne_one
assert_no_sorry CIRISHolon.ThreeAtSite.colour_rest_pairs
assert_standard_axioms CIRISHolon.ThreeAtSite.colour_rest_pairs
assert_no_sorry CIRISHolon.ThreeAtSite.colour_set_changes
assert_standard_axioms CIRISHolon.ThreeAtSite.colour_set_changes
assert_no_sorry CIRISHolon.ThreeAtSite.colour_set_not_relational
assert_standard_axioms CIRISHolon.ThreeAtSite.colour_set_not_relational
-- The crew's beat: one, two and every number of walkers, both readings, and the space that holds them all (A9b-2, O-LONE to O-GRADED).
assert_no_sorry CIRISHolon.CrewBeat.one_is_lone
assert_standard_axioms CIRISHolon.CrewBeat.one_is_lone
assert_no_sorry CIRISHolon.CrewBeat.oneOf_bijective
assert_standard_axioms CIRISHolon.CrewBeat.oneOf_bijective
assert_no_sorry CIRISHolon.CrewBeat.two_is_pair
assert_standard_axioms CIRISHolon.CrewBeat.two_is_pair
assert_no_sorry CIRISHolon.CrewBeat.twoOf_bijective
assert_standard_axioms CIRISHolon.CrewBeat.twoOf_bijective
assert_no_sorry CIRISHolon.CrewBeat.free_beat
assert_standard_axioms CIRISHolon.CrewBeat.free_beat
assert_no_sorry CIRISHolon.CrewBeat.setMeet_together
assert_standard_axioms CIRISHolon.CrewBeat.setMeet_together
assert_no_sorry CIRISHolon.CrewBeat.setMeet_few
assert_standard_axioms CIRISHolon.CrewBeat.setMeet_few
assert_no_sorry CIRISHolon.CrewBeat.setRule_few
assert_standard_axioms CIRISHolon.CrewBeat.setRule_few
assert_no_sorry CIRISHolon.CrewBeat.setRule_order
assert_standard_axioms CIRISHolon.CrewBeat.setRule_order
assert_no_sorry CIRISHolon.CrewBeat.setRule_alike
assert_standard_axioms CIRISHolon.CrewBeat.setRule_alike
assert_no_sorry CIRISHolon.CrewBeat.renamed_setMeet
assert_standard_axioms CIRISHolon.CrewBeat.renamed_setMeet
assert_no_sorry CIRISHolon.CrewBeat.set_kind_kept
assert_standard_axioms CIRISHolon.CrewBeat.set_kind_kept
assert_no_sorry CIRISHolon.CrewBeat.renamed_walk
assert_standard_axioms CIRISHolon.CrewBeat.renamed_walk
assert_no_sorry CIRISHolon.CrewBeat.row_beat
assert_standard_axioms CIRISHolon.CrewBeat.row_beat
assert_no_sorry CIRISHolon.CrewBeat.readings_agree
assert_standard_axioms CIRISHolon.CrewBeat.readings_agree
assert_no_sorry CIRISHolon.CrewBeat.row_none
assert_standard_axioms CIRISHolon.CrewBeat.row_none
assert_no_sorry CIRISHolon.CrewBeat.row_free
assert_standard_axioms CIRISHolon.CrewBeat.row_free
assert_no_sorry CIRISHolon.CrewBeat.crowd_rows
assert_standard_axioms CIRISHolon.CrewBeat.crowd_rows
assert_no_sorry CIRISHolon.CrewBeat.readings_agree_unless_three
assert_standard_axioms CIRISHolon.CrewBeat.readings_agree_unless_three
assert_no_sorry CIRISHolon.CrewBeat.sets_together
assert_standard_axioms CIRISHolon.CrewBeat.sets_together
-- CrewCPT: the walk's CPT map keeps the pairs' meeting at every number of walkers, and the set's only at an even one
assert_no_sorry CIRISHolon.CrewCPT.mir_is_record
assert_standard_axioms CIRISHolon.CrewCPT.mir_is_record
assert_no_sorry CIRISHolon.CrewCPT.colour_turned
assert_standard_axioms CIRISHolon.CrewCPT.colour_turned
assert_no_sorry CIRISHolon.CrewCPT.image_readR
assert_standard_axioms CIRISHolon.CrewCPT.image_readR
assert_no_sorry CIRISHolon.CrewCPT.image_recordProj
assert_standard_axioms CIRISHolon.CrewCPT.image_recordProj
assert_no_sorry CIRISHolon.CrewCPT.image_pairs
assert_standard_axioms CIRISHolon.CrewCPT.image_pairs
assert_no_sorry CIRISHolon.CrewCPT.pairs_kept
assert_standard_axioms CIRISHolon.CrewCPT.pairs_kept
assert_no_sorry CIRISHolon.CrewCPT.rule_kept
assert_standard_axioms CIRISHolon.CrewCPT.rule_kept
assert_no_sorry CIRISHolon.CrewCPT.kept_iff
assert_standard_axioms CIRISHolon.CrewCPT.kept_iff
assert_no_sorry CIRISHolon.CrewCPT.image_set_odd
assert_standard_axioms CIRISHolon.CrewCPT.image_set_odd
assert_no_sorry CIRISHolon.CrewCPT.image_set_even
assert_standard_axioms CIRISHolon.CrewCPT.image_set_even
assert_no_sorry CIRISHolon.CrewCPT.set_kept_iff
assert_standard_axioms CIRISHolon.CrewCPT.set_kept_iff
assert_no_sorry CIRISHolon.CrewCPT.three_forced
assert_standard_axioms CIRISHolon.CrewCPT.three_forced
assert_no_sorry CIRISHolon.CrewCPT.set_three_apart
assert_standard_axioms CIRISHolon.CrewCPT.set_three_apart
assert_no_sorry CIRISHolon.CrewCPT.mirror_hop
assert_standard_axioms CIRISHolon.CrewCPT.mirror_hop
assert_no_sorry CIRISHolon.CrewCPT.phase_star
assert_standard_axioms CIRISHolon.CrewCPT.phase_star
assert_no_sorry CIRISHolon.CrewCPT.quarter_star
assert_standard_axioms CIRISHolon.CrewCPT.quarter_star
assert_no_sorry CIRISHolon.CrewCPT.walk_backward
assert_standard_axioms CIRISHolon.CrewCPT.walk_backward
assert_no_sorry CIRISHolon.CrewCPT.pairs_beat_backward
assert_standard_axioms CIRISHolon.CrewCPT.pairs_beat_backward
assert_no_sorry CIRISHolon.CrewCPT.step_backward_iff
assert_standard_axioms CIRISHolon.CrewCPT.step_backward_iff
assert_no_sorry CIRISHolon.CrewCPT.set_not_its_answer
assert_standard_axioms CIRISHolon.CrewCPT.set_not_its_answer
assert_no_sorry CIRISHolon.CrewCPT.set_answer_odd
assert_standard_axioms CIRISHolon.CrewCPT.set_answer_odd
-- CrewSectors: a meeting changes no word, charge or copy; what commutes on the words and on the copies; the kinds
assert_no_sorry CIRISHolon.CrewSectors.walk_mark
assert_standard_axioms CIRISHolon.CrewSectors.walk_mark
assert_no_sorry CIRISHolon.CrewSectors.meeting_keeps
assert_standard_axioms CIRISHolon.CrewSectors.meeting_keeps
assert_no_sorry CIRISHolon.CrewSectors.meeting_keeps_charge
assert_standard_axioms CIRISHolon.CrewSectors.meeting_keeps_charge
assert_no_sorry CIRISHolon.CrewSectors.meeting_keeps_total
assert_standard_axioms CIRISHolon.CrewSectors.meeting_keeps_total
assert_no_sorry CIRISHolon.CrewSectors.meeting_keeps_copy
assert_standard_axioms CIRISHolon.CrewSectors.meeting_keeps_copy
assert_no_sorry CIRISHolon.CrewSectors.sector_sector
assert_standard_axioms CIRISHolon.CrewSectors.sector_sector
assert_no_sorry CIRISHolon.CrewSectors.sector_sum
assert_standard_axioms CIRISHolon.CrewSectors.sector_sum
assert_no_sorry CIRISHolon.CrewSectors.answer_kept
assert_standard_axioms CIRISHolon.CrewSectors.answer_kept
assert_no_sorry CIRISHolon.CrewSectors.onWords_rule_iff
assert_standard_axioms CIRISHolon.CrewSectors.onWords_rule_iff
assert_no_sorry CIRISHolon.CrewSectors.charge_of_onWords_hop
assert_standard_axioms CIRISHolon.CrewSectors.charge_of_onWords_hop
assert_no_sorry CIRISHolon.CrewSectors.commutant_iff
assert_standard_axioms CIRISHolon.CrewSectors.commutant_iff
assert_no_sorry CIRISHolon.CrewSectors.record_forward
assert_standard_axioms CIRISHolon.CrewSectors.record_forward
assert_no_sorry CIRISHolon.CrewSectors.copies_stand_by
assert_standard_axioms CIRISHolon.CrewSectors.copies_stand_by
assert_no_sorry CIRISHolon.CrewSectors.onCopies_commutes
assert_standard_axioms CIRISHolon.CrewSectors.onCopies_commutes
assert_no_sorry CIRISHolon.CrewSectors.tcls_moves
assert_standard_axioms CIRISHolon.CrewSectors.tcls_moves
assert_no_sorry CIRISHolon.CrewSectors.class_kept
assert_standard_axioms CIRISHolon.CrewSectors.class_kept
assert_no_sorry CIRISHolon.CrewSectors.two_classes_never_meet
assert_standard_axioms CIRISHolon.CrewSectors.two_classes_never_meet
assert_no_sorry CIRISHolon.CrewSectors.crew_on_cosets
assert_standard_axioms CIRISHolon.CrewSectors.crew_on_cosets
assert_no_sorry CIRISHolon.CrewSectors.rule_on_cosets
assert_standard_axioms CIRISHolon.CrewSectors.rule_on_cosets
assert_no_sorry CIRISHolon.CrewSectors.gated_tells
assert_standard_axioms CIRISHolon.CrewSectors.gated_tells
assert_no_sorry CIRISHolon.CrewSectors.onCopies_gated_iff
assert_standard_axioms CIRISHolon.CrewSectors.onCopies_gated_iff
assert_no_sorry CIRISHolon.CrewSectors.onCopies_gated_walk
assert_standard_axioms CIRISHolon.CrewSectors.onCopies_gated_walk
assert_no_sorry CIRISHolon.CrewSectors.relabel_pattern
assert_standard_axioms CIRISHolon.CrewSectors.relabel_pattern
assert_no_sorry CIRISHolon.CrewSectors.agree_eq
assert_standard_axioms CIRISHolon.CrewSectors.agree_eq
assert_no_sorry CIRISHolon.CrewSectors.agreeM_sq
assert_standard_axioms CIRISHolon.CrewSectors.agreeM_sq
assert_no_sorry CIRISHolon.CrewSectors.agreeM_total
assert_standard_axioms CIRISHolon.CrewSectors.agreeM_total
assert_no_sorry CIRISHolon.CrewSectors.agreeM_rank
assert_standard_axioms CIRISHolon.CrewSectors.agreeM_rank
assert_no_sorry CIRISHolon.CrewSectors.copy_moves
assert_standard_axioms CIRISHolon.CrewSectors.copy_moves
assert_no_sorry CIRISHolon.CrewSectors.kindPart_kind
assert_standard_axioms CIRISHolon.CrewSectors.kindPart_kind
assert_no_sorry CIRISHolon.CrewSectors.kindPart_of_kind
assert_standard_axioms CIRISHolon.CrewSectors.kindPart_of_kind
assert_no_sorry CIRISHolon.CrewSectors.walk_kindPart
assert_standard_axioms CIRISHolon.CrewSectors.walk_kindPart
assert_no_sorry CIRISHolon.CrewSectors.kindPart_sector
assert_standard_axioms CIRISHolon.CrewSectors.kindPart_sector
assert_no_sorry CIRISHolon.CrewSectors.most_twelve_on_a_site
assert_standard_axioms CIRISHolon.CrewSectors.most_twelve_on_a_site
assert_no_sorry CIRISHolon.CrewSectors.six_moves_copy
assert_standard_axioms CIRISHolon.CrewSectors.six_moves_copy

-- CrewCharge: a table that leaves every balanced set unread is a form in the charges; the sixteen; one strength for all
assert_no_sorry CIRISHolon.CrewCharge.completes_of_balanced
assert_standard_axioms CIRISHolon.CrewCharge.completes_of_balanced
assert_no_sorry CIRISHolon.CrewCharge.sum_of_copies
assert_standard_axioms CIRISHolon.CrewCharge.sum_of_copies
assert_no_sorry CIRISHolon.CrewCharge.silent_relation
assert_standard_axioms CIRISHolon.CrewCharge.silent_relation
assert_no_sorry CIRISHolon.CrewCharge.silent_iff_form
assert_standard_axioms CIRISHolon.CrewCharge.silent_iff_form
assert_no_sorry CIRISHolon.CrewCharge.one_charge
assert_standard_axioms CIRISHolon.CrewCharge.one_charge
assert_no_sorry CIRISHolon.CrewCharge.form_reversed
assert_standard_axioms CIRISHolon.CrewCharge.form_reversed
assert_no_sorry CIRISHolon.CrewCharge.odd_strength_zero
assert_standard_axioms CIRISHolon.CrewCharge.odd_strength_zero
assert_no_sorry CIRISHolon.CrewCharge.equal_load
assert_standard_axioms CIRISHolon.CrewCharge.equal_load
assert_no_sorry CIRISHolon.CrewCharge.equal_table_silent_iff
assert_standard_axioms CIRISHolon.CrewCharge.equal_table_silent_iff
assert_no_sorry CIRISHolon.CrewCharge.form_brought
assert_standard_axioms CIRISHolon.CrewCharge.form_brought
assert_no_sorry CIRISHolon.CrewCharge.e2_whole
assert_standard_axioms CIRISHolon.CrewCharge.e2_whole
assert_no_sorry CIRISHolon.CrewCharge.form_whole
assert_standard_axioms CIRISHolon.CrewCharge.form_whole
assert_no_sorry CIRISHolon.CrewCharge.e2_sites
assert_standard_axioms CIRISHolon.CrewCharge.e2_sites
assert_no_sorry CIRISHolon.CrewCharge.balanced_part_unmet
assert_standard_axioms CIRISHolon.CrewCharge.balanced_part_unmet
assert_no_sorry CIRISHolon.CrewCharge.equal_table_counts
assert_standard_axioms CIRISHolon.CrewCharge.equal_table_counts
assert_no_sorry CIRISHolon.CrewCharge.sixteen_signs
assert_standard_axioms CIRISHolon.CrewCharge.sixteen_signs
assert_no_sorry CIRISHolon.CrewCharge.sixteen_charge
assert_standard_axioms CIRISHolon.CrewCharge.sixteen_charge
assert_no_sorry CIRISHolon.CrewCharge.five_balanced
assert_standard_axioms CIRISHolon.CrewCharge.five_balanced
assert_no_sorry CIRISHolon.CrewCharge.electric_balanced
assert_standard_axioms CIRISHolon.CrewCharge.electric_balanced
assert_no_sorry CIRISHolon.CrewCharge.sixteen_form
assert_standard_axioms CIRISHolon.CrewCharge.sixteen_form
assert_no_sorry CIRISHolon.CrewCharge.sixteen_one_charge
assert_standard_axioms CIRISHolon.CrewCharge.sixteen_one_charge
assert_no_sorry CIRISHolon.CrewCharge.equal_table_reads_sixteen
assert_standard_axioms CIRISHolon.CrewCharge.equal_table_reads_sixteen
assert_no_sorry CIRISHolon.CrewCharge.equal_table_on_sixteen
assert_standard_axioms CIRISHolon.CrewCharge.equal_table_on_sixteen
-- CrewReader: walkers that are alike share one reader; the readers in marks; the mean of two walks with no reader
assert_no_sorry CIRISHolon.CrewReader.bit_twice
assert_standard_axioms CIRISHolon.CrewReader.bit_twice
assert_no_sorry CIRISHolon.CrewReader.blind_block
assert_standard_axioms CIRISHolon.CrewReader.blind_block
assert_no_sorry CIRISHolon.CrewReader.blind_projOn
assert_standard_axioms CIRISHolon.CrewReader.blind_projOn
assert_no_sorry CIRISHolon.CrewReader.blind_flipR
assert_standard_axioms CIRISHolon.CrewReader.blind_flipR
assert_no_sorry CIRISHolon.CrewReader.blind_readR
assert_standard_axioms CIRISHolon.CrewReader.blind_readR
assert_no_sorry CIRISHolon.CrewReader.overAll_overAll
assert_standard_axioms CIRISHolon.CrewReader.overAll_overAll
assert_no_sorry CIRISHolon.CrewReader.tens_over
assert_standard_axioms CIRISHolon.CrewReader.tens_over
assert_no_sorry CIRISHolon.CrewReader.spec_over
assert_standard_axioms CIRISHolon.CrewReader.spec_over
assert_no_sorry CIRISHolon.CrewReader.rule_over
assert_standard_axioms CIRISHolon.CrewReader.rule_over
assert_no_sorry CIRISHolon.CrewReader.rule_mulVec_over
assert_standard_axioms CIRISHolon.CrewReader.rule_mulVec_over
assert_no_sorry CIRISHolon.CrewReader.own_over
assert_standard_axioms CIRISHolon.CrewReader.own_over
assert_no_sorry CIRISHolon.CrewReader.walk_map
assert_standard_axioms CIRISHolon.CrewReader.walk_map
assert_no_sorry CIRISHolon.CrewReader.parity_xor
assert_standard_axioms CIRISHolon.CrewReader.parity_xor
assert_no_sorry CIRISHolon.CrewReader.parity_moved
assert_standard_axioms CIRISHolon.CrewReader.parity_moved
assert_no_sorry CIRISHolon.CrewReader.walk_over
assert_standard_axioms CIRISHolon.CrewReader.walk_over
assert_no_sorry CIRISHolon.CrewReader.withReaders_over
assert_standard_axioms CIRISHolon.CrewReader.withReaders_over
assert_no_sorry CIRISHolon.CrewReader.as_one_keeps
assert_standard_axioms CIRISHolon.CrewReader.as_one_keeps
assert_no_sorry CIRISHolon.CrewReader.halfOf_tmove
assert_standard_axioms CIRISHolon.CrewReader.halfOf_tmove
assert_no_sorry CIRISHolon.CrewReader.halfOf_ahead
assert_standard_axioms CIRISHolon.CrewReader.halfOf_ahead
assert_no_sorry CIRISHolon.CrewReader.halfOf_back
assert_standard_axioms CIRISHolon.CrewReader.halfOf_back
assert_no_sorry CIRISHolon.CrewReader.byHalves_hop
assert_standard_axioms CIRISHolon.CrewReader.byHalves_hop
assert_no_sorry CIRISHolon.CrewReader.byHalves_hops
assert_standard_axioms CIRISHolon.CrewReader.byHalves_hops
assert_no_sorry CIRISHolon.CrewReader.byHalves_walk
assert_standard_axioms CIRISHolon.CrewReader.byHalves_walk
assert_no_sorry CIRISHolon.CrewReader.crossed_beat
assert_standard_axioms CIRISHolon.CrewReader.crossed_beat
assert_no_sorry CIRISHolon.CrewReader.flipR_sq
assert_standard_axioms CIRISHolon.CrewReader.flipR_sq
assert_no_sorry CIRISHolon.CrewReader.readR_add
assert_standard_axioms CIRISHolon.CrewReader.readR_add
assert_no_sorry CIRISHolon.CrewReader.reads_power
assert_standard_axioms CIRISHolon.CrewReader.reads_power
assert_no_sorry CIRISHolon.CrewReader.byHalves_beat
assert_standard_axioms CIRISHolon.CrewReader.byHalves_beat
assert_no_sorry CIRISHolon.CrewReader.perm_two
assert_standard_axioms CIRISHolon.CrewReader.perm_two
assert_no_sorry CIRISHolon.CrewReader.split_kind
assert_standard_axioms CIRISHolon.CrewReader.split_kind
assert_no_sorry CIRISHolon.CrewReader.split_reads
assert_standard_axioms CIRISHolon.CrewReader.split_reads
assert_no_sorry CIRISHolon.CrewReader.split_apart
assert_standard_axioms CIRISHolon.CrewReader.split_apart
assert_no_sorry CIRISHolon.CrewReader.split_left
assert_standard_axioms CIRISHolon.CrewReader.split_left
assert_no_sorry CIRISHolon.CrewReader.split_at
assert_standard_axioms CIRISHolon.CrewReader.split_at
assert_no_sorry CIRISHolon.CrewReader.two_alike_iff_as_one
assert_standard_axioms CIRISHolon.CrewReader.two_alike_iff_as_one
assert_no_sorry CIRISHolon.CrewReader.parity_lone
assert_standard_axioms CIRISHolon.CrewReader.parity_lone
assert_no_sorry CIRISHolon.CrewReader.lone_as_one
assert_standard_axioms CIRISHolon.CrewReader.lone_as_one
assert_no_sorry CIRISHolon.CrewReader.fresh_not_as_one
assert_standard_axioms CIRISHolon.CrewReader.fresh_not_as_one
assert_no_sorry CIRISHolon.CrewReader.even_as_one
assert_standard_axioms CIRISHolon.CrewReader.even_as_one
assert_no_sorry CIRISHolon.CrewReader.inMark_block
assert_standard_axioms CIRISHolon.CrewReader.inMark_block
assert_no_sorry CIRISHolon.CrewReader.inMark_one
assert_standard_axioms CIRISHolon.CrewReader.inMark_one
assert_no_sorry CIRISHolon.CrewReader.inMark_readR
assert_standard_axioms CIRISHolon.CrewReader.inMark_readR
assert_no_sorry CIRISHolon.CrewReader.tens_inMarks
assert_standard_axioms CIRISHolon.CrewReader.tens_inMarks
assert_no_sorry CIRISHolon.CrewReader.own_inMarks
assert_standard_axioms CIRISHolon.CrewReader.own_inMarks
assert_no_sorry CIRISHolon.CrewReader.rule_inMarks
assert_standard_axioms CIRISHolon.CrewReader.rule_inMarks
assert_no_sorry CIRISHolon.CrewReader.walk_inMarks
assert_standard_axioms CIRISHolon.CrewReader.walk_inMarks
assert_no_sorry CIRISHolon.CrewReader.up_sign_on
assert_standard_axioms CIRISHolon.CrewReader.up_sign_on
assert_no_sorry CIRISHolon.CrewReader.up_sign
assert_standard_axioms CIRISHolon.CrewReader.up_sign
assert_no_sorry CIRISHolon.CrewReader.down_sign
assert_standard_axioms CIRISHolon.CrewReader.down_sign
assert_no_sorry CIRISHolon.CrewReader.as_one_two_marks
assert_standard_axioms CIRISHolon.CrewReader.as_one_two_marks
assert_no_sorry CIRISHolon.CrewReader.as_one_mean
assert_standard_axioms CIRISHolon.CrewReader.as_one_mean
assert_no_sorry CIRISHolon.CrewReader.alone_keeps
assert_standard_axioms CIRISHolon.CrewReader.alone_keeps
assert_no_sorry CIRISHolon.CrewReader.markRead_turned
assert_standard_axioms CIRISHolon.CrewReader.markRead_turned
assert_no_sorry CIRISHolon.CrewReader.marks_by_word
assert_standard_axioms CIRISHolon.CrewReader.marks_by_word
assert_no_sorry CIRISHolon.CrewReader.by_word_keeps
assert_standard_axioms CIRISHolon.CrewReader.by_word_keeps
assert_no_sorry CIRISHolon.CrewReader.one_to_a_spin
assert_standard_axioms CIRISHolon.CrewReader.one_to_a_spin
assert_no_sorry CIRISHolon.CrewReader.most_two_of_a_word
assert_standard_axioms CIRISHolon.CrewReader.most_two_of_a_word
assert_no_sorry CIRISHolon.CrewReader.most_six_of_a_charge_word
assert_standard_axioms CIRISHolon.CrewReader.most_six_of_a_charge_word
assert_no_sorry CIRISHolon.CrewReader.colour_10
assert_standard_axioms CIRISHolon.CrewReader.colour_10
assert_no_sorry CIRISHolon.CrewReader.whole_turn
assert_standard_axioms CIRISHolon.CrewReader.whole_turn
assert_no_sorry CIRISHolon.CrewReader.record_two_as_one
assert_standard_axioms CIRISHolon.CrewReader.record_two_as_one
-- CrewRest: which state of the walkers rests on the beat with one reader read off, and that it answers no push
assert_no_sorry CIRISHolon.CrewRest.sizes_trace
assert_standard_axioms CIRISHolon.CrewRest.sizes_trace
assert_no_sorry CIRISHolon.CrewRest.sizes_nonneg
assert_standard_axioms CIRISHolon.CrewRest.sizes_nonneg
assert_no_sorry CIRISHolon.CrewRest.of_sizes_zero
assert_standard_axioms CIRISHolon.CrewRest.of_sizes_zero
assert_no_sorry CIRISHolon.CrewRest.step_trace
assert_standard_axioms CIRISHolon.CrewRest.step_trace
assert_no_sorry CIRISHolon.CrewRest.rests_iff
assert_standard_axioms CIRISHolon.CrewRest.rests_iff
assert_no_sorry CIRISHolon.CrewRest.kept_projector
assert_standard_axioms CIRISHolon.CrewRest.kept_projector
assert_no_sorry CIRISHolon.CrewRest.turn_star
assert_standard_axioms CIRISHolon.CrewRest.turn_star
assert_no_sorry CIRISHolon.CrewRest.half_herm
assert_standard_axioms CIRISHolon.CrewRest.half_herm
assert_no_sorry CIRISHolon.CrewRest.markRead_unit
assert_standard_axioms CIRISHolon.CrewRest.markRead_unit
assert_no_sorry CIRISHolon.CrewRest.tens_conj
assert_standard_axioms CIRISHolon.CrewRest.tens_conj
assert_no_sorry CIRISHolon.CrewRest.lineSum_one
assert_standard_axioms CIRISHolon.CrewRest.lineSum_one
assert_no_sorry CIRISHolon.CrewRest.lineSum_mul
assert_standard_axioms CIRISHolon.CrewRest.lineSum_mul
assert_no_sorry CIRISHolon.CrewRest.lineSum_herm
assert_standard_axioms CIRISHolon.CrewRest.lineSum_herm
assert_no_sorry CIRISHolon.CrewRest.markRule_unit
assert_standard_axioms CIRISHolon.CrewRest.markRule_unit
assert_no_sorry CIRISHolon.CrewRest.own_star
assert_standard_axioms CIRISHolon.CrewRest.own_star
assert_no_sorry CIRISHolon.CrewRest.parts_product
assert_standard_axioms CIRISHolon.CrewRest.parts_product
assert_no_sorry CIRISHolon.CrewRest.proj_herm
assert_standard_axioms CIRISHolon.CrewRest.proj_herm
assert_no_sorry CIRISHolon.CrewRest.tmove_back
assert_standard_axioms CIRISHolon.CrewRest.tmove_back
assert_no_sorry CIRISHolon.CrewRest.tmove_forth
assert_standard_axioms CIRISHolon.CrewRest.tmove_forth
assert_no_sorry CIRISHolon.CrewRest.hop_product
assert_standard_axioms CIRISHolon.CrewRest.hop_product
assert_no_sorry CIRISHolon.CrewRest.fold_product
assert_standard_axioms CIRISHolon.CrewRest.fold_product
assert_no_sorry CIRISHolon.CrewRest.walk_product
assert_standard_axioms CIRISHolon.CrewRest.walk_product
assert_no_sorry CIRISHolon.CrewRest.flat_unflat
assert_standard_axioms CIRISHolon.CrewRest.flat_unflat
assert_no_sorry CIRISHolon.CrewRest.walk_sum
assert_standard_axioms CIRISHolon.CrewRest.walk_sum
assert_no_sorry CIRISHolon.CrewRest.markWalk_linear
assert_standard_axioms CIRISHolon.CrewRest.markWalk_linear
assert_no_sorry CIRISHolon.CrewRest.matrixOf_mulVec
assert_standard_axioms CIRISHolon.CrewRest.matrixOf_mulVec
assert_no_sorry CIRISHolon.CrewRest.product_flat
assert_standard_axioms CIRISHolon.CrewRest.product_flat
assert_no_sorry CIRISHolon.CrewRest.matrixOf_unit
assert_standard_axioms CIRISHolon.CrewRest.matrixOf_unit
assert_no_sorry CIRISHolon.CrewRest.eq_of_mulVec
assert_standard_axioms CIRISHolon.CrewRest.eq_of_mulVec
assert_no_sorry CIRISHolon.CrewRest.kind_sq
assert_standard_axioms CIRISHolon.CrewRest.kind_sq
assert_no_sorry CIRISHolon.CrewRest.kind_inv
assert_standard_axioms CIRISHolon.CrewRest.kind_inv
assert_no_sorry CIRISHolon.CrewRest.kind_star
assert_standard_axioms CIRISHolon.CrewRest.kind_star
assert_no_sorry CIRISHolon.CrewRest.moved_mul
assert_standard_axioms CIRISHolon.CrewRest.moved_mul
assert_no_sorry CIRISHolon.CrewRest.moved_one
assert_standard_axioms CIRISHolon.CrewRest.moved_one
assert_no_sorry CIRISHolon.CrewRest.moved_iff
assert_standard_axioms CIRISHolon.CrewRest.moved_iff
assert_no_sorry CIRISHolon.CrewRest.even_mulVec
assert_standard_axioms CIRISHolon.CrewRest.even_mulVec
assert_no_sorry CIRISHolon.CrewRest.even_of_kind
assert_standard_axioms CIRISHolon.CrewRest.even_of_kind
assert_no_sorry CIRISHolon.CrewRest.even_kind
assert_standard_axioms CIRISHolon.CrewRest.even_kind
assert_no_sorry CIRISHolon.CrewRest.even_herm
assert_standard_axioms CIRISHolon.CrewRest.even_herm
assert_no_sorry CIRISHolon.CrewRest.even_sq
assert_standard_axioms CIRISHolon.CrewRest.even_sq
assert_no_sorry CIRISHolon.CrewRest.even_rests_step
assert_standard_axioms CIRISHolon.CrewRest.even_rests_step
assert_no_sorry CIRISHolon.CrewRest.even_ne_zero
assert_standard_axioms CIRISHolon.CrewRest.even_ne_zero
assert_no_sorry CIRISHolon.CrewRest.even_lone
assert_standard_axioms CIRISHolon.CrewRest.even_lone
assert_no_sorry CIRISHolon.CrewRest.lone_spread
assert_standard_axioms CIRISHolon.CrewRest.lone_spread
assert_no_sorry CIRISHolon.CrewRest.even_rests_walk
assert_standard_axioms CIRISHolon.CrewRest.even_rests_walk
assert_no_sorry CIRISHolon.CrewRest.turning_table
assert_standard_axioms CIRISHolon.CrewRest.turning_table
assert_no_sorry CIRISHolon.CrewRest.turning_unit
assert_standard_axioms CIRISHolon.CrewRest.turning_unit
assert_no_sorry CIRISHolon.CrewRest.even_rests_turning
assert_standard_axioms CIRISHolon.CrewRest.even_rests_turning
assert_no_sorry CIRISHolon.CrewRest.flag_sq
assert_standard_axioms CIRISHolon.CrewRest.flag_sq
assert_no_sorry CIRISHolon.CrewRest.flag_star
assert_standard_axioms CIRISHolon.CrewRest.flag_star
assert_no_sorry CIRISHolon.CrewRest.flag_sum
assert_standard_axioms CIRISHolon.CrewRest.flag_sum
assert_no_sorry CIRISHolon.CrewRest.readPart_turnings
assert_standard_axioms CIRISHolon.CrewRest.readPart_turnings
assert_no_sorry CIRISHolon.CrewRest.beat_is_mean
assert_standard_axioms CIRISHolon.CrewRest.beat_is_mean
assert_no_sorry CIRISHolon.CrewRest.as_one_form
assert_standard_axioms CIRISHolon.CrewRest.as_one_form
assert_no_sorry CIRISHolon.CrewRest.weights
assert_standard_axioms CIRISHolon.CrewRest.weights
assert_no_sorry CIRISHolon.CrewRest.even_rests
assert_standard_axioms CIRISHolon.CrewRest.even_rests
assert_no_sorry CIRISHolon.CrewRest.even_rests_run
assert_standard_axioms CIRISHolon.CrewRest.even_rests_run
assert_no_sorry CIRISHolon.CrewRest.no_answer
assert_standard_axioms CIRISHolon.CrewRest.no_answer
assert_no_sorry CIRISHolon.CrewRest.fresh_half
assert_standard_axioms CIRISHolon.CrewRest.fresh_half
assert_no_sorry CIRISHolon.CrewRest.rests_fresh_iff
assert_standard_axioms CIRISHolon.CrewRest.rests_fresh_iff
assert_no_sorry CIRISHolon.CrewRest.turningByWord_table
assert_standard_axioms CIRISHolon.CrewRest.turningByWord_table
assert_no_sorry CIRISHolon.CrewRest.even_rests_by_word
assert_standard_axioms CIRISHolon.CrewRest.even_rests_by_word
assert_no_sorry CIRISHolon.CrewRest.rests_kept_iff
assert_standard_axioms CIRISHolon.CrewRest.rests_kept_iff
assert_no_sorry CIRISHolon.CrewRest.even_on_a_mode
assert_standard_axioms CIRISHolon.CrewRest.even_on_a_mode
-- CrewSignal: how far what is done at one place can be felt: no signal outruns the walk, whatever the readers start as
assert_no_sorry CIRISHolon.CrewSignal.put_apply
assert_standard_axioms CIRISHolon.CrewSignal.put_apply
assert_no_sorry CIRISHolon.CrewSignal.put_mul
assert_standard_axioms CIRISHolon.CrewSignal.put_mul
assert_no_sorry CIRISHolon.CrewSignal.put_comm
assert_standard_axioms CIRISHolon.CrewSignal.put_comm
assert_no_sorry CIRISHolon.CrewSignal.put_one
assert_standard_axioms CIRISHolon.CrewSignal.put_one
assert_no_sorry CIRISHolon.CrewSignal.put_add
assert_standard_axioms CIRISHolon.CrewSignal.put_add
assert_no_sorry CIRISHolon.CrewSignal.put_smul
assert_standard_axioms CIRISHolon.CrewSignal.put_smul
assert_no_sorry CIRISHolon.CrewSignal.put_star
assert_standard_axioms CIRISHolon.CrewSignal.put_star
assert_no_sorry CIRISHolon.CrewSignal.inside_star
assert_standard_axioms CIRISHolon.CrewSignal.inside_star
assert_no_sorry CIRISHolon.CrewSignal.put_mem
assert_standard_axioms CIRISHolon.CrewSignal.put_mem
assert_no_sorry CIRISHolon.CrewSignal.doings_mono
assert_standard_axioms CIRISHolon.CrewSignal.doings_mono
assert_no_sorry CIRISHolon.CrewSignal.doings_star
assert_standard_axioms CIRISHolon.CrewSignal.doings_star
assert_no_sorry CIRISHolon.CrewSignal.doings_comm
assert_standard_axioms CIRISHolon.CrewSignal.doings_comm
assert_no_sorry CIRISHolon.CrewSignal.takes_after
assert_standard_axioms CIRISHolon.CrewSignal.takes_after
assert_no_sorry CIRISHolon.CrewSignal.takes_wider
assert_standard_axioms CIRISHolon.CrewSignal.takes_wider
assert_no_sorry CIRISHolon.CrewSignal.takes_of
assert_standard_axioms CIRISHolon.CrewSignal.takes_of
assert_no_sorry CIRISHolon.CrewSignal.hop_through
assert_standard_axioms CIRISHolon.CrewSignal.hop_through
assert_no_sorry CIRISHolon.CrewSignal.hop_unit
assert_standard_axioms CIRISHolon.CrewSignal.hop_unit
assert_no_sorry CIRISHolon.CrewSignal.inside_through
assert_standard_axioms CIRISHolon.CrewSignal.inside_through
assert_no_sorry CIRISHolon.CrewSignal.takes_hop
assert_standard_axioms CIRISHolon.CrewSignal.takes_hop
assert_no_sorry CIRISHolon.CrewSignal.hop_agree
assert_standard_axioms CIRISHolon.CrewSignal.hop_agree
assert_no_sorry CIRISHolon.CrewSignal.byLabel_ind
assert_standard_axioms CIRISHolon.CrewSignal.byLabel_ind
assert_no_sorry CIRISHolon.CrewSignal.byLabel_one
assert_standard_axioms CIRISHolon.CrewSignal.byLabel_one
assert_no_sorry CIRISHolon.CrewSignal.byLabel_mul
assert_standard_axioms CIRISHolon.CrewSignal.byLabel_mul
assert_no_sorry CIRISHolon.CrewSignal.byLabel_star
assert_standard_axioms CIRISHolon.CrewSignal.byLabel_star
assert_no_sorry CIRISHolon.CrewSignal.ind_mem
assert_standard_axioms CIRISHolon.CrewSignal.ind_mem
assert_no_sorry CIRISHolon.CrewSignal.lone_mem
assert_standard_axioms CIRISHolon.CrewSignal.lone_mem
assert_no_sorry CIRISHolon.CrewSignal.pair_mem
assert_standard_axioms CIRISHolon.CrewSignal.pair_mem
assert_no_sorry CIRISHolon.CrewSignal.byLabel_unit
assert_standard_axioms CIRISHolon.CrewSignal.byLabel_unit
assert_no_sorry CIRISHolon.CrewSignal.takes_parts
assert_standard_axioms CIRISHolon.CrewSignal.takes_parts
assert_no_sorry CIRISHolon.CrewSignal.rulePart_mem
assert_standard_axioms CIRISHolon.CrewSignal.rulePart_mem
assert_no_sorry CIRISHolon.CrewSignal.rulePart_unit
assert_standard_axioms CIRISHolon.CrewSignal.rulePart_unit
assert_no_sorry CIRISHolon.CrewSignal.rule_parts
assert_standard_axioms CIRISHolon.CrewSignal.rule_parts
assert_no_sorry CIRISHolon.CrewSignal.takes_rule
assert_standard_axioms CIRISHolon.CrewSignal.takes_rule
assert_no_sorry CIRISHolon.CrewSignal.is_after
assert_standard_axioms CIRISHolon.CrewSignal.is_after
assert_no_sorry CIRISHolon.CrewSignal.seated_update
assert_standard_axioms CIRISHolon.CrewSignal.seated_update
assert_no_sorry CIRISHolon.CrewSignal.own_jump
assert_standard_axioms CIRISHolon.CrewSignal.own_jump
assert_no_sorry CIRISHolon.CrewSignal.is_hop
assert_standard_axioms CIRISHolon.CrewSignal.is_hop
assert_no_sorry CIRISHolon.CrewSignal.is_hops
assert_standard_axioms CIRISHolon.CrewSignal.is_hops
assert_no_sorry CIRISHolon.CrewSignal.lab_apply
assert_standard_axioms CIRISHolon.CrewSignal.lab_apply
assert_no_sorry CIRISHolon.CrewSignal.lab_at
assert_standard_axioms CIRISHolon.CrewSignal.lab_at
assert_no_sorry CIRISHolon.CrewSignal.lab_labels
assert_standard_axioms CIRISHolon.CrewSignal.lab_labels
assert_no_sorry CIRISHolon.CrewSignal.turn_sum
assert_standard_axioms CIRISHolon.CrewSignal.turn_sum
assert_no_sorry CIRISHolon.CrewSignal.markRead_half
assert_standard_axioms CIRISHolon.CrewSignal.markRead_half
assert_no_sorry CIRISHolon.CrewSignal.markRule_sum
assert_standard_axioms CIRISHolon.CrewSignal.markRule_sum
assert_no_sorry CIRISHolon.CrewSignal.is_rule
assert_standard_axioms CIRISHolon.CrewSignal.is_rule
assert_no_sorry CIRISHolon.CrewSignal.takes_ruleM
assert_standard_axioms CIRISHolon.CrewSignal.takes_ruleM
assert_no_sorry CIRISHolon.CrewSignal.jump_star
assert_standard_axioms CIRISHolon.CrewSignal.jump_star
assert_no_sorry CIRISHolon.CrewSignal.hopOne_unit
assert_standard_axioms CIRISHolon.CrewSignal.hopOne_unit
assert_no_sorry CIRISHolon.CrewSignal.is_step
assert_standard_axioms CIRISHolon.CrewSignal.is_step
assert_no_sorry CIRISHolon.CrewSignal.is_walk
assert_standard_axioms CIRISHolon.CrewSignal.is_walk
assert_no_sorry CIRISHolon.CrewSignal.wide_self
assert_standard_axioms CIRISHolon.CrewSignal.wide_self
assert_no_sorry CIRISHolon.CrewSignal.wide_wide
assert_standard_axioms CIRISHolon.CrewSignal.wide_wide
assert_no_sorry CIRISHolon.CrewSignal.wide_mono
assert_standard_axioms CIRISHolon.CrewSignal.wide_mono
assert_no_sorry CIRISHolon.CrewSignal.moved_wide
assert_standard_axioms CIRISHolon.CrewSignal.moved_wide
assert_no_sorry CIRISHolon.CrewSignal.hopOne_reach
assert_standard_axioms CIRISHolon.CrewSignal.hopOne_reach
assert_no_sorry CIRISHolon.CrewSignal.hopOne_agree
assert_standard_axioms CIRISHolon.CrewSignal.hopOne_agree
assert_no_sorry CIRISHolon.CrewSignal.takes_step
assert_standard_axioms CIRISHolon.CrewSignal.takes_step
assert_no_sorry CIRISHolon.CrewSignal.takes_walk
assert_standard_axioms CIRISHolon.CrewSignal.takes_walk
assert_no_sorry CIRISHolon.CrewSignal.walk_agree
assert_standard_axioms CIRISHolon.CrewSignal.walk_agree
assert_no_sorry CIRISHolon.CrewSignal.within_mono
assert_standard_axioms CIRISHolon.CrewSignal.within_mono
assert_no_sorry CIRISHolon.CrewSignal.within_one
assert_standard_axioms CIRISHolon.CrewSignal.within_one
assert_no_sorry CIRISHolon.CrewSignal.within_add
assert_standard_axioms CIRISHolon.CrewSignal.within_add
assert_no_sorry CIRISHolon.CrewSignal.within_smul
assert_standard_axioms CIRISHolon.CrewSignal.within_smul
assert_no_sorry CIRISHolon.CrewSignal.within_mul
assert_standard_axioms CIRISHolon.CrewSignal.within_mul
assert_no_sorry CIRISHolon.CrewSignal.within_star
assert_standard_axioms CIRISHolon.CrewSignal.within_star
assert_no_sorry CIRISHolon.CrewSignal.within_comm
assert_standard_axioms CIRISHolon.CrewSignal.within_comm
assert_no_sorry CIRISHolon.CrewSignal.stands_within
assert_standard_axioms CIRISHolon.CrewSignal.stands_within
assert_no_sorry CIRISHolon.CrewSignal.turningBy_seat
assert_standard_axioms CIRISHolon.CrewSignal.turningBy_seat
assert_no_sorry CIRISHolon.CrewSignal.seated_through
assert_standard_axioms CIRISHolon.CrewSignal.seated_through
assert_no_sorry CIRISHolon.CrewSignal.within_walk
assert_standard_axioms CIRISHolon.CrewSignal.within_walk
assert_no_sorry CIRISHolon.CrewSignal.within_agree
assert_standard_axioms CIRISHolon.CrewSignal.within_agree
assert_no_sorry CIRISHolon.CrewSignal.signOf_swap
assert_standard_axioms CIRISHolon.CrewSignal.signOf_swap
assert_no_sorry CIRISHolon.CrewSignal.signOf_star
assert_standard_axioms CIRISHolon.CrewSignal.signOf_star
assert_no_sorry CIRISHolon.CrewSignal.signOf_pairs
assert_standard_axioms CIRISHolon.CrewSignal.signOf_pairs
assert_no_sorry CIRISHolon.CrewSignal.start_in_marks
assert_standard_axioms CIRISHolon.CrewSignal.start_in_marks
assert_no_sorry CIRISHolon.CrewSignal.readPart_marks
assert_standard_axioms CIRISHolon.CrewSignal.readPart_marks
assert_no_sorry CIRISHolon.CrewSignal.mixture_of
assert_standard_axioms CIRISHolon.CrewSignal.mixture_of
assert_no_sorry CIRISHolon.CrewSignal.beat_is_mixture
assert_standard_axioms CIRISHolon.CrewSignal.beat_is_mixture
assert_no_sorry CIRISHolon.CrewSignal.trace_back
assert_standard_axioms CIRISHolon.CrewSignal.trace_back
assert_no_sorry CIRISHolon.CrewSignal.no_signal_of
assert_standard_axioms CIRISHolon.CrewSignal.no_signal_of
assert_no_sorry CIRISHolon.CrewSignal.reaches_none
assert_standard_axioms CIRISHolon.CrewSignal.reaches_none
assert_no_sorry CIRISHolon.CrewSignal.reaches_after
assert_standard_axioms CIRISHolon.CrewSignal.reaches_after
assert_no_sorry CIRISHolon.CrewSignal.reaches_mix
assert_standard_axioms CIRISHolon.CrewSignal.reaches_mix
assert_no_sorry CIRISHolon.CrewSignal.reaches_turning
assert_standard_axioms CIRISHolon.CrewSignal.reaches_turning
assert_no_sorry CIRISHolon.CrewSignal.reaches_beat
assert_standard_axioms CIRISHolon.CrewSignal.reaches_beat
assert_no_sorry CIRISHolon.CrewSignal.reaches_run
assert_standard_axioms CIRISHolon.CrewSignal.reaches_run
assert_no_sorry CIRISHolon.CrewSignal.no_signal
assert_standard_axioms CIRISHolon.CrewSignal.no_signal
assert_no_sorry CIRISHolon.CrewSignal.reaches_by_word
assert_standard_axioms CIRISHolon.CrewSignal.reaches_by_word
assert_no_sorry CIRISHolon.CrewSignal.reaches_keptRun
assert_standard_axioms CIRISHolon.CrewSignal.reaches_keptRun
assert_no_sorry CIRISHolon.CrewSignal.reaches_kept
assert_standard_axioms CIRISHolon.CrewSignal.reaches_kept
assert_no_sorry CIRISHolon.CrewSignal.spans_beats
assert_standard_axioms CIRISHolon.CrewSignal.spans_beats
assert_no_sorry CIRISHolon.CrewSignal.colour_herm
assert_standard_axioms CIRISHolon.CrewSignal.colour_herm
assert_no_sorry CIRISHolon.CrewSignal.record_no_signal
assert_standard_axioms CIRISHolon.CrewSignal.record_no_signal
assert_no_sorry CIRISHolon.CrewSignal.beat_unfelt
assert_standard_axioms CIRISHolon.CrewSignal.beat_unfelt
assert_no_sorry CIRISHolon.CrewSignal.field_unfelt
assert_standard_axioms CIRISHolon.CrewSignal.field_unfelt
assert_no_sorry CIRISHolon.CrewSignal.flipR_up
assert_standard_axioms CIRISHolon.CrewSignal.flipR_up
assert_no_sorry CIRISHolon.CrewSignal.read_past_kick
assert_standard_axioms CIRISHolon.CrewSignal.read_past_kick
assert_no_sorry CIRISHolon.CrewSignal.reader_would_tell
assert_standard_axioms CIRISHolon.CrewSignal.reader_would_tell
-- CrewCurrent: what charge the crew's walk carries through each link, as its own response to the link's angle, none lost or made
assert_no_sorry CIRISHolon.CrewCurrent.leap_mul
assert_standard_axioms CIRISHolon.CrewCurrent.leap_mul
assert_no_sorry CIRISHolon.CrewCurrent.leap_star
assert_standard_axioms CIRISHolon.CrewCurrent.leap_star
assert_no_sorry CIRISHolon.CrewCurrent.leap_none
assert_standard_axioms CIRISHolon.CrewCurrent.leap_none
assert_no_sorry CIRISHolon.CrewCurrent.leap_add
assert_standard_axioms CIRISHolon.CrewCurrent.leap_add
assert_no_sorry CIRISHolon.CrewCurrent.leap_spins
assert_standard_axioms CIRISHolon.CrewCurrent.leap_spins
assert_no_sorry CIRISHolon.CrewCurrent.leap_smul
assert_standard_axioms CIRISHolon.CrewCurrent.leap_smul
assert_no_sorry CIRISHolon.CrewCurrent.leap_neg
assert_standard_axioms CIRISHolon.CrewCurrent.leap_neg
assert_no_sorry CIRISHolon.CrewCurrent.talong_grad
assert_standard_axioms CIRISHolon.CrewCurrent.talong_grad
assert_no_sorry CIRISHolon.CrewCurrent.hop_leaps
assert_standard_axioms CIRISHolon.CrewCurrent.hop_leaps
assert_no_sorry CIRISHolon.CrewCurrent.proj_true_false
assert_standard_axioms CIRISHolon.CrewCurrent.proj_true_false
assert_no_sorry CIRISHolon.CrewCurrent.proj_false_true
assert_standard_axioms CIRISHolon.CrewCurrent.proj_false_true
assert_no_sorry CIRISHolon.CrewCurrent.hop_charge
assert_standard_axioms CIRISHolon.CrewCurrent.hop_charge
assert_no_sorry CIRISHolon.CrewCurrent.hop_taken
assert_standard_axioms CIRISHolon.CrewCurrent.hop_taken
assert_no_sorry CIRISHolon.CrewCurrent.turns_still
assert_standard_axioms CIRISHolon.CrewCurrent.turns_still
assert_no_sorry CIRISHolon.CrewCurrent.turns_mul
assert_standard_axioms CIRISHolon.CrewCurrent.turns_mul
assert_no_sorry CIRISHolon.CrewCurrent.turns_left
assert_standard_axioms CIRISHolon.CrewCurrent.turns_left
assert_no_sorry CIRISHolon.CrewCurrent.turns_tens
assert_standard_axioms CIRISHolon.CrewCurrent.turns_tens
assert_no_sorry CIRISHolon.CrewCurrent.turns_add
assert_standard_axioms CIRISHolon.CrewCurrent.turns_add
assert_no_sorry CIRISHolon.CrewCurrent.phase_turns
assert_standard_axioms CIRISHolon.CrewCurrent.phase_turns
assert_no_sorry CIRISHolon.CrewCurrent.phase_back
assert_standard_axioms CIRISHolon.CrewCurrent.phase_back
assert_no_sorry CIRISHolon.CrewCurrent.leap_turns
assert_standard_axioms CIRISHolon.CrewCurrent.leap_turns
assert_no_sorry CIRISHolon.CrewCurrent.talong_line
assert_standard_axioms CIRISHolon.CrewCurrent.talong_line
assert_no_sorry CIRISHolon.CrewCurrent.hop_turns
assert_standard_axioms CIRISHolon.CrewCurrent.hop_turns
assert_no_sorry CIRISHolon.CrewCurrent.put_sum
assert_standard_axioms CIRISHolon.CrewCurrent.put_sum
assert_no_sorry CIRISHolon.CrewCurrent.weighed_diag
assert_standard_axioms CIRISHolon.CrewCurrent.weighed_diag
assert_no_sorry CIRISHolon.CrewCurrent.weighed_labels
assert_standard_axioms CIRISHolon.CrewCurrent.weighed_labels
assert_no_sorry CIRISHolon.CrewCurrent.load_labels
assert_standard_axioms CIRISHolon.CrewCurrent.load_labels
assert_no_sorry CIRISHolon.CrewCurrent.ruleM_unit
assert_standard_axioms CIRISHolon.CrewCurrent.ruleM_unit
assert_no_sorry CIRISHolon.CrewCurrent.rule_keeps_load
assert_standard_axioms CIRISHolon.CrewCurrent.rule_keeps_load
assert_no_sorry CIRISHolon.CrewCurrent.stepM_unit
assert_standard_axioms CIRISHolon.CrewCurrent.stepM_unit
assert_no_sorry CIRISHolon.CrewCurrent.walkM_unit
assert_standard_axioms CIRISHolon.CrewCurrent.walkM_unit
assert_no_sorry CIRISHolon.CrewCurrent.step_charge
assert_standard_axioms CIRISHolon.CrewCurrent.step_charge
assert_no_sorry CIRISHolon.CrewCurrent.walk_charge
assert_standard_axioms CIRISHolon.CrewCurrent.walk_charge
assert_no_sorry CIRISHolon.CrewCurrent.step_turns
assert_standard_axioms CIRISHolon.CrewCurrent.step_turns
assert_no_sorry CIRISHolon.CrewCurrent.phase_star
assert_standard_axioms CIRISHolon.CrewCurrent.phase_star
assert_no_sorry CIRISHolon.CrewCurrent.walk_turns
assert_standard_axioms CIRISHolon.CrewCurrent.walk_turns
assert_no_sorry CIRISHolon.CrewCurrent.taken_add
assert_standard_axioms CIRISHolon.CrewCurrent.taken_add
assert_no_sorry CIRISHolon.CrewCurrent.taken_smul
assert_standard_axioms CIRISHolon.CrewCurrent.taken_smul
assert_no_sorry CIRISHolon.CrewCurrent.flowMap_apply
assert_standard_axioms CIRISHolon.CrewCurrent.flowMap_apply
assert_no_sorry CIRISHolon.CrewCurrent.flow_links
assert_standard_axioms CIRISHolon.CrewCurrent.flow_links
assert_no_sorry CIRISHolon.CrewCurrent.grad_siteAt
assert_standard_axioms CIRISHolon.CrewCurrent.grad_siteAt
assert_no_sorry CIRISHolon.CrewCurrent.local_law
assert_standard_axioms CIRISHolon.CrewCurrent.local_law
assert_no_sorry CIRISHolon.CrewCurrent.whole_kept
assert_standard_axioms CIRISHolon.CrewCurrent.whole_kept
assert_no_sorry CIRISHolon.CrewCurrent.current_is_response
assert_standard_axioms CIRISHolon.CrewCurrent.current_is_response
assert_no_sorry CIRISHolon.CrewCurrent.current_unique
assert_standard_axioms CIRISHolon.CrewCurrent.current_unique
assert_no_sorry CIRISHolon.CrewCurrent.here_herm
assert_standard_axioms CIRISHolon.CrewCurrent.here_herm
assert_no_sorry CIRISHolon.CrewCurrent.taken_herm
assert_standard_axioms CIRISHolon.CrewCurrent.taken_herm
assert_no_sorry CIRISHolon.CrewCurrent.flow_herm
assert_standard_axioms CIRISHolon.CrewCurrent.flow_herm
assert_no_sorry CIRISHolon.CrewCurrent.turns_star
assert_standard_axioms CIRISHolon.CrewCurrent.turns_star
assert_no_sorry CIRISHolon.CrewCurrent.reading_turns
assert_standard_axioms CIRISHolon.CrewCurrent.reading_turns
assert_no_sorry CIRISHolon.CrewCurrent.taken_link
assert_standard_axioms CIRISHolon.CrewCurrent.taken_link
assert_no_sorry CIRISHolon.CrewCurrent.here_mean
assert_standard_axioms CIRISHolon.CrewCurrent.here_mean
assert_no_sorry CIRISHolon.CrewCurrent.count_sites
assert_standard_axioms CIRISHolon.CrewCurrent.count_sites
assert_no_sorry CIRISHolon.CrewCurrent.count_fwd
assert_standard_axioms CIRISHolon.CrewCurrent.count_fwd
assert_no_sorry CIRISHolon.CrewCurrent.count_bwd
assert_standard_axioms CIRISHolon.CrewCurrent.count_bwd
assert_no_sorry CIRISHolon.CrewCurrent.taken_mean
assert_standard_axioms CIRISHolon.CrewCurrent.taken_mean
assert_no_sorry CIRISHolon.CrewCurrent.taken_along
assert_standard_axioms CIRISHolon.CrewCurrent.taken_along
assert_no_sorry CIRISHolon.CrewCurrent.current_along
assert_standard_axioms CIRISHolon.CrewCurrent.current_along
assert_no_sorry CIRISHolon.CrewCurrent.taken_inside
assert_standard_axioms CIRISHolon.CrewCurrent.taken_inside
assert_no_sorry CIRISHolon.CrewCurrent.current_reach
assert_standard_axioms CIRISHolon.CrewCurrent.current_reach
assert_no_sorry CIRISHolon.CrewCurrent.phase_mirror
assert_standard_axioms CIRISHolon.CrewCurrent.phase_mirror
assert_no_sorry CIRISHolon.CrewCurrent.setOne_unit
assert_standard_axioms CIRISHolon.CrewCurrent.setOne_unit
assert_no_sorry CIRISHolon.CrewCurrent.reset_unit
assert_standard_axioms CIRISHolon.CrewCurrent.reset_unit
assert_no_sorry CIRISHolon.CrewCurrent.hop_reset
assert_standard_axioms CIRISHolon.CrewCurrent.hop_reset
assert_no_sorry CIRISHolon.CrewCurrent.tens_labels
assert_standard_axioms CIRISHolon.CrewCurrent.tens_labels
assert_no_sorry CIRISHolon.CrewCurrent.setOne_labels
assert_standard_axioms CIRISHolon.CrewCurrent.setOne_labels
assert_no_sorry CIRISHolon.CrewCurrent.rule_reset
assert_standard_axioms CIRISHolon.CrewCurrent.rule_reset
assert_no_sorry CIRISHolon.CrewCurrent.step_reset
assert_standard_axioms CIRISHolon.CrewCurrent.step_reset
assert_no_sorry CIRISHolon.CrewCurrent.set_after
assert_standard_axioms CIRISHolon.CrewCurrent.set_after
assert_no_sorry CIRISHolon.CrewCurrent.set_through
assert_standard_axioms CIRISHolon.CrewCurrent.set_through
assert_no_sorry CIRISHolon.CrewCurrent.walk_reset
assert_standard_axioms CIRISHolon.CrewCurrent.walk_reset
assert_no_sorry CIRISHolon.CrewCurrent.crewTaken_reset
assert_standard_axioms CIRISHolon.CrewCurrent.crewTaken_reset
assert_no_sorry CIRISHolon.CrewCurrent.flow_reset
assert_standard_axioms CIRISHolon.CrewCurrent.flow_reset
assert_no_sorry CIRISHolon.CrewCurrent.crewTaken_herm
assert_standard_axioms CIRISHolon.CrewCurrent.crewTaken_herm
assert_no_sorry CIRISHolon.CrewCurrent.answer_step
assert_standard_axioms CIRISHolon.CrewCurrent.answer_step
assert_no_sorry CIRISHolon.CrewCurrent.flow_turns
assert_standard_axioms CIRISHolon.CrewCurrent.flow_turns
assert_no_sorry CIRISHolon.CrewCurrent.response_law
assert_standard_axioms CIRISHolon.CrewCurrent.response_law
assert_no_sorry CIRISHolon.CrewCurrent.density_sum
assert_standard_axioms CIRISHolon.CrewCurrent.density_sum
assert_no_sorry CIRISHolon.CrewCurrent.whole_is_words
assert_standard_axioms CIRISHolon.CrewCurrent.whole_is_words
assert_no_sorry CIRISHolon.CrewCurrent.weights_whole
assert_standard_axioms CIRISHolon.CrewCurrent.weights_whole
assert_no_sorry CIRISHolon.CrewCurrent.beat_local_law
assert_standard_axioms CIRISHolon.CrewCurrent.beat_local_law
assert_no_sorry CIRISHolon.CrewCurrent.beatCurrent_reach
assert_standard_axioms CIRISHolon.CrewCurrent.beatCurrent_reach
assert_no_sorry CIRISHolon.CrewCurrent.record_local_law
assert_standard_axioms CIRISHolon.CrewCurrent.record_local_law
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
-- B14a PLUG (B14A_SPECIES_AMENDMENT_4.md item 1): the plug of S := Species into ConeQuant.
assert_no_sorry CIRISHolon.Species.Plug.species_cone_within
assert_standard_axioms CIRISHolon.Species.Plug.species_cone_within
assert_no_sorry CIRISHolon.Species.Plug.species_cone_within_uniform
assert_standard_axioms CIRISHolon.Species.Plug.species_cone_within_uniform

-- A9a clause "word" (A9A_LOCAL_STATE_STAKE_2.md row 3): the multi-word rows as type sizes and sector ranks.
assert_no_sorry CIRISHolon.LocalStateWords.card_words
assert_standard_axioms CIRISHolon.LocalStateWords.card_words
assert_no_sorry CIRISHolon.LocalStateWords.card_wordsNone
assert_standard_axioms CIRISHolon.LocalStateWords.card_wordsNone
assert_no_sorry CIRISHolon.LocalStateWords.table_words_typed
assert_standard_axioms CIRISHolon.LocalStateWords.table_words_typed
assert_no_sorry CIRISHolon.LocalStateWords.sector_rank_words2
assert_standard_axioms CIRISHolon.LocalStateWords.sector_rank_words2
assert_no_sorry CIRISHolon.LocalStateWords.sector_rank_words3
assert_standard_axioms CIRISHolon.LocalStateWords.sector_rank_words3
assert_no_sorry CIRISHolon.LocalStateWords.table_words_sector
assert_standard_axioms CIRISHolon.LocalStateWords.table_words_sector
assert_no_sorry CIRISHolon.LocalStateWords.table_words_sector_numbers
assert_standard_axioms CIRISHolon.LocalStateWords.table_words_sector_numbers

-- SO(10): the 2,592 per-state matches are the stabiliser of the charge levels, a product of symmetric groups.
assert_no_sorry CIRISHolon.SO10Stabiliser.readQ6_eq_iff
assert_standard_axioms CIRISHolon.SO10Stabiliser.readQ6_eq_iff
assert_no_sorry CIRISHolon.SO10Stabiliser.level_sizes
assert_standard_axioms CIRISHolon.SO10Stabiliser.level_sizes
assert_no_sorry CIRISHolon.SO10Stabiliser.matches_iff_mem_levelStab
assert_standard_axioms CIRISHolon.SO10Stabiliser.matches_iff_mem_levelStab
assert_no_sorry CIRISHolon.SO10Stabiliser.matches_finset_eq
assert_standard_axioms CIRISHolon.SO10Stabiliser.matches_finset_eq
assert_no_sorry CIRISHolon.SO10Stabiliser.levelStabEquiv
assert_standard_axioms CIRISHolon.SO10Stabiliser.levelStabEquiv
assert_no_sorry CIRISHolon.SO10Stabiliser.card_levelStab
assert_standard_axioms CIRISHolon.SO10Stabiliser.card_levelStab
assert_no_sorry CIRISHolon.SO10Stabiliser.all_maps_per_state_2592
assert_standard_axioms CIRISHolon.SO10Stabiliser.all_maps_per_state_2592

-- P38 (PAID_THEOREMS.md, third round): the 36 one-place held patterns' shares take 27 distinct values.
assert_no_sorry CIRISHolon.Paid7.qsqrt2_injective
assert_standard_axioms CIRISHolon.Paid7.qsqrt2_injective
assert_no_sorry CIRISHolon.Paid7.share_eq_qshare
assert_standard_axioms CIRISHolon.Paid7.share_eq_qshare
assert_no_sorry CIRISHolon.Paid7.heldPlace_heldAt
assert_standard_axioms CIRISHolon.Paid7.heldPlace_heldAt
assert_no_sorry CIRISHolon.Paid7.heldAt_eq_heldPlace
assert_standard_axioms CIRISHolon.Paid7.heldAt_eq_heldPlace
assert_no_sorry CIRISHolon.Paid7.onePlace_qshares_27
assert_standard_axioms CIRISHolon.Paid7.onePlace_qshares_27
assert_no_sorry CIRISHolon.Paid7.one_place_shares_27
assert_standard_axioms CIRISHolon.Paid7.one_place_shares_27

-- The cone theorem with residuals (CIRISHolon.ConeQuant; B16a CONE-WITHIN, gate G2): the 35
-- declarations the stake lists, by name.
assert_standard_axioms CIRISHolon.ConeQuant.cone_within
assert_standard_axioms CIRISHolon.ConeQuant.within_zero_iff
assert_standard_axioms CIRISHolon.ConeQuant.quad_eq_cyclicQuad
assert_standard_axioms CIRISHolon.ConeQuant.cross_gives_cone_again
assert_standard_axioms CIRISHolon.ConeQuant.within_gives_cross
assert_standard_axioms CIRISHolon.ConeQuant.quad_within
assert_standard_axioms CIRISHolon.ConeQuant.cross_from_parts
assert_standard_axioms CIRISHolon.ConeQuant.cone_within_uniform
assert_standard_axioms CIRISHolon.ConeQuant.cone_within_spread
assert_standard_axioms CIRISHolon.ConeQuant.dr_term_sharp
assert_standard_axioms CIRISHolon.ConeQuant.lone_cross_free
assert_standard_axioms CIRISHolon.ConeQuant.pair_common_iff
assert_standard_axioms CIRISHolon.ConeQuant.own_pair_cross_zero
assert_standard_axioms CIRISHolon.ConeQuant.fixed_pair_constrains
assert_standard_axioms CIRISHolon.ConeQuant.pair_within
assert_standard_axioms CIRISHolon.ConeQuant.pair_within_free
assert_standard_axioms CIRISHolon.ConeQuant.pair_least_eps_lower
assert_standard_axioms CIRISHolon.ConeQuant.pair_least_eps_attained
assert_standard_axioms CIRISHolon.ConeQuant.cross_pair_shift
assert_standard_axioms CIRISHolon.ConeQuant.slow_member
assert_standard_axioms CIRISHolon.ConeQuant.lone_pass_joint_fail
assert_standard_axioms CIRISHolon.ConeQuant.need_cross
assert_standard_axioms CIRISHolon.ConeQuant.need_axis
assert_standard_axioms CIRISHolon.ConeQuant.need_symm
assert_standard_axioms CIRISHolon.ConeQuant.need_cyc
assert_standard_axioms CIRISHolon.ConeQuant.need_refl
assert_standard_axioms CIRISHolon.ConeQuant.halved_bound_false
assert_standard_axioms CIRISHolon.ConeQuant.tight_eps
assert_standard_axioms CIRISHolon.ConeQuant.tight_da
assert_standard_axioms CIRISHolon.ConeQuant.tight_dc
assert_standard_axioms CIRISHolon.ConeQuant.tight_ds
assert_standard_axioms CIRISHolon.ConeQuant.tight_dr
assert_standard_axioms CIRISHolon.ConeQuant.tight_mix
assert_standard_axioms CIRISHolon.ConeQuant.work_all_positive
assert_standard_axioms CIRISHolon.ConeQuant.work_two_members

-- Gate G4b: neither the zero case nor the main theorem stands on the exact theorem.
assert_not_uses CIRISHolon.ConeQuant.cross_gives_cone_again CIRISHolon.ContactEndToEnd.cone_iff_cross
assert_not_uses CIRISHolon.ConeQuant.cross_gives_cone_again CIRISHolon.ContactEndToEnd.contact_end_to_end
assert_not_uses CIRISHolon.ConeQuant.cone_within CIRISHolon.ContactEndToEnd.cone_iff_cross
assert_not_uses CIRISHolon.ConeQuant.cone_within CIRISHolon.ContactEndToEnd.contact_end_to_end

-- F3a (G6) CONTACT-TURN (conformance/unify/F3A_G6_STAKE.md, G2 run 2): the 25 staked theorems, the 3 helpers,
-- the 14 moved from the draft and the 11 G5 instances of `CIRISHolon.ContactTurn`, 53 pins.
assert_standard_axioms CIRISHolon.ContactTurn.frame_walk_closed
assert_standard_axioms CIRISHolon.ContactTurn.kick_c1
assert_standard_axioms CIRISHolon.ContactTurn.kick_c2
assert_standard_axioms CIRISHolon.ContactTurn.kick_c3
assert_standard_axioms CIRISHolon.ContactTurn.frame_eq_one_iff
assert_standard_axioms CIRISHolon.ContactTurn.constant_kick_iff
assert_standard_axioms CIRISHolon.ContactTurn.affine_kick_iff
assert_standard_axioms CIRISHolon.ContactTurn.local_contact_frame_turn_iff
assert_standard_axioms CIRISHolon.ContactTurn.local_contact_frame_turn_spread_iff
assert_standard_axioms CIRISHolon.ContactTurn.pairing_zmod
assert_standard_axioms CIRISHolon.ContactTurn.pairing_exists
assert_standard_axioms CIRISHolon.ContactTurn.meetGen_kernel_eq
assert_standard_axioms CIRISHolon.ContactTurn.meetGen_one_to_one_iff
assert_standard_axioms CIRISHolon.ContactTurn.meet_kernel_eq
assert_standard_axioms CIRISHolon.ContactTurn.meet_one_to_one_iff
assert_standard_axioms CIRISHolon.ContactTurn.meet_transfer_only_identity
assert_standard_axioms CIRISHolon.ContactTurn.meet_frame_turn_iff
assert_standard_axioms CIRISHolon.ContactTurn.lone_kernel_eq
assert_standard_axioms CIRISHolon.ContactTurn.lone_frame_turn_iff
assert_standard_axioms CIRISHolon.ContactTurn.frameZ_axis1_re
assert_standard_axioms CIRISHolon.ContactTurn.frameZ_three_distinct
assert_standard_axioms CIRISHolon.ContactTurn.frame_undriven_iff
assert_standard_axioms CIRISHolon.ContactTurn.delocal_frame_turn_iff
assert_standard_axioms CIRISHolon.ContactTurn.lone_reach_dichotomy
assert_standard_axioms CIRISHolon.ContactTurn.meet_reach_dichotomy
assert_standard_axioms CIRISHolon.ContactTurn.pointKick_hone
assert_standard_axioms CIRISHolon.ContactTurn.pointKick_iff
assert_standard_axioms CIRISHolon.ContactTurn.signKicks_kick_unique
assert_standard_axioms CIRISHolon.ContactTurn.kick_turn_iff_same_frame
assert_standard_axioms CIRISHolon.ContactTurn.kick_turn_of_congr_32
assert_standard_axioms CIRISHolon.ContactTurn.kick_turn_iff_of_inj
assert_standard_axioms CIRISHolon.ContactTurn.walk_jKj
assert_standard_axioms CIRISHolon.ContactTurn.walk_turn2_32
assert_standard_axioms CIRISHolon.ContactTurn.palindrome_flip
assert_standard_axioms CIRISHolon.ContactTurn.walk_constant_kick_reverses
assert_standard_axioms CIRISHolon.ContactTurn.walk_not_inj
assert_standard_axioms CIRISHolon.ContactTurn.walk_kick_not_exactly_proportional
assert_standard_axioms CIRISHolon.ContactTurn.circulant_kick_constant
assert_standard_axioms CIRISHolon.ContactTurn.constant_kick_proportional_iff
assert_standard_axioms CIRISHolon.ContactTurn.local_contact_turns_only_undriven
assert_standard_axioms CIRISHolon.ContactTurn.meeting_contact_kick_iff
assert_standard_axioms CIRISHolon.ContactTurn.partner_pays_the_kick
assert_standard_axioms CIRISHolon.ContactTurn.g5_const
assert_standard_axioms CIRISHolon.ContactTurn.g5_member_hone
assert_standard_axioms CIRISHolon.ContactTurn.g5_member_turn
assert_standard_axioms CIRISHolon.ContactTurn.g5_meet_undriven
assert_standard_axioms CIRISHolon.ContactTurn.g5_meet_spreads
assert_standard_axioms CIRISHolon.ContactTurn.g5_meet_swap_two
assert_standard_axioms CIRISHolon.ContactTurn.g5_frame_undriven
assert_standard_axioms CIRISHolon.ContactTurn.g5_member_spread_supp
assert_standard_axioms CIRISHolon.ContactTurn.g5_lone_undriven
assert_standard_axioms CIRISHolon.ContactTurn.g5_deloc_both
assert_standard_axioms CIRISHolon.ContactTurn.g5_pairing_grid

end Gate

-- The paper's object (CLEAN_PAPER.md section 1, Definitions 1.1 to 1.12): one structure, its fields pinned to the
-- existing definitions (CIRISHolon.WalkObject).
assert_no_sorry CIRISHolon.WalkObject.the
assert_standard_axioms CIRISHolon.WalkObject.the
assert_no_sorry CIRISHolon.WalkObject.odd_eq
assert_standard_axioms CIRISHolon.WalkObject.odd_eq
assert_no_sorry CIRISHolon.WalkObject.step_eq
assert_standard_axioms CIRISHolon.WalkObject.step_eq
assert_no_sorry CIRISHolon.WalkObject.frame_eq
assert_standard_axioms CIRISHolon.WalkObject.frame_eq
assert_no_sorry CIRISHolon.WalkObject.beat_eq
assert_standard_axioms CIRISHolon.WalkObject.beat_eq
assert_no_sorry CIRISHolon.WalkObject.record_eq
assert_standard_axioms CIRISHolon.WalkObject.record_eq
assert_no_sorry CIRISHolon.WalkObject.turn_eq
assert_standard_axioms CIRISHolon.WalkObject.turn_eq
assert_no_sorry CIRISHolon.WalkObject.allowed_eq
assert_standard_axioms CIRISHolon.WalkObject.allowed_eq
assert_no_sorry CIRISHolon.WalkObject.stepCount_eq
assert_standard_axioms CIRISHolon.WalkObject.stepCount_eq
assert_no_sorry CIRISHolon.WalkObject.unique
assert_standard_axioms CIRISHolon.WalkObject.unique
assert_no_sorry CIRISHolon.WalkObject.fifteen_hops
assert_standard_axioms CIRISHolon.WalkObject.fifteen_hops
assert_no_sorry CIRISHolon.WalkObject.beat_turned
assert_standard_axioms CIRISHolon.WalkObject.beat_turned
assert_no_sorry CIRISHolon.WalkObject.steps_add
assert_standard_axioms CIRISHolon.WalkObject.steps_add
assert_no_sorry CIRISHolon.WalkObject.reads_stack
assert_standard_axioms CIRISHolon.WalkObject.reads_stack
assert_no_sorry CIRISHolon.WalkObject.sixteen
assert_standard_axioms CIRISHolon.WalkObject.sixteen

-- HAND-9's reader (HAND9_STAKE.md section 2; CLEAN_PAPER.md Definition 1.10): kept across the fifteen hops, pi/60 a hop
-- (CIRISHolon.HandNineReader; definitions copied from EncounterDraft sections 1 and 2).
assert_no_sorry CIRISHolon.HandNineReader.theHops_beat
assert_standard_axioms CIRISHolon.HandNineReader.theHops_beat
assert_no_sorry CIRISHolon.HandNineReader.colour_sq
assert_standard_axioms CIRISHolon.HandNineReader.colour_sq
assert_no_sorry CIRISHolon.HandNineReader.flip_sq
assert_standard_axioms CIRISHolon.HandNineReader.flip_sq
assert_no_sorry CIRISHolon.HandNineReader.read_eq
assert_standard_axioms CIRISHolon.HandNineReader.read_eq
assert_no_sorry CIRISHolon.HandNineReader.read_zero
assert_standard_axioms CIRISHolon.HandNineReader.read_zero
assert_no_sorry CIRISHolon.HandNineReader.read_add
assert_standard_axioms CIRISHolon.HandNineReader.read_add
assert_no_sorry CIRISHolon.HandNineReader.reads_pow
assert_standard_axioms CIRISHolon.HandNineReader.reads_pow
assert_no_sorry CIRISHolon.HandNineReader.reads_fifteen
assert_standard_axioms CIRISHolon.HandNineReader.reads_fifteen
assert_no_sorry CIRISHolon.HandNineReader.read_branch
assert_standard_axioms CIRISHolon.HandNineReader.read_branch
assert_no_sorry CIRISHolon.HandNineReader.kept_iter
assert_standard_axioms CIRISHolon.HandNineReader.kept_iter
assert_no_sorry CIRISHolon.HandNineReader.kept_fifteen
assert_standard_axioms CIRISHolon.HandNineReader.kept_fifteen
assert_no_sorry CIRISHolon.HandNineReader.overlapN_eq
assert_standard_axioms CIRISHolon.HandNineReader.overlapN_eq
assert_no_sorry CIRISHolon.HandNineReader.fresh_fifteen
assert_standard_axioms CIRISHolon.HandNineReader.fresh_fifteen

-- GAPS 4 (CLEAN_PAPER.md Definition 1.11): a word's step count is its read time; the record's j counts the frames
-- after the read (CIRISHolon.ReadTime).
assert_no_sorry CIRISHolon.ReadTime.stepCount_le
assert_standard_axioms CIRISHolon.ReadTime.stepCount_le
assert_no_sorry CIRISHolon.ReadTime.orbitShare_frames
assert_standard_axioms CIRISHolon.ReadTime.orbitShare_frames
assert_no_sorry CIRISHolon.ReadTime.readPlace_frames
assert_standard_axioms CIRISHolon.ReadTime.readPlace_frames
assert_no_sorry CIRISHolon.ReadTime.step_count_is_read_time
assert_standard_axioms CIRISHolon.ReadTime.step_count_is_read_time
assert_no_sorry CIRISHolon.ReadTime.record_j_after_read
assert_standard_axioms CIRISHolon.ReadTime.record_j_after_read

-- Identification 3.2's test, its mathematical part: the walk's exact local conserved current for its own step and
-- every charge commuting with the spin rule (CIRISHolon.WalkCurrent).
assert_no_sorry CIRISHolon.WalkCurrent.local_law
assert_standard_axioms CIRISHolon.WalkCurrent.local_law
assert_no_sorry CIRISHolon.WalkCurrent.run_local_law
assert_standard_axioms CIRISHolon.WalkCurrent.run_local_law
assert_no_sorry CIRISHolon.WalkCurrent.frame_local_law
assert_standard_axioms CIRISHolon.WalkCurrent.frame_local_law
assert_no_sorry CIRISHolon.WalkCurrent.beat_local_law
assert_standard_axioms CIRISHolon.WalkCurrent.beat_local_law
assert_no_sorry CIRISHolon.WalkCurrent.total_hop
assert_standard_axioms CIRISHolon.WalkCurrent.total_hop
assert_no_sorry CIRISHolon.WalkCurrent.total_run
assert_standard_axioms CIRISHolon.WalkCurrent.total_run
assert_no_sorry CIRISHolon.WalkCurrent.total_beat
assert_standard_axioms CIRISHolon.WalkCurrent.total_beat
assert_no_sorry CIRISHolon.WalkCurrent.normSq_local_law
assert_standard_axioms CIRISHolon.WalkCurrent.normSq_local_law
assert_no_sorry CIRISHolon.WalkCurrent.normSq_beat_local_law
assert_standard_axioms CIRISHolon.WalkCurrent.normSq_beat_local_law
assert_no_sorry CIRISHolon.WalkCurrent.normSq_total_beat
assert_standard_axioms CIRISHolon.WalkCurrent.normSq_total_beat
assert_no_sorry CIRISHolon.WalkCurrent.charge_local_law
assert_standard_axioms CIRISHolon.WalkCurrent.charge_local_law
assert_no_sorry CIRISHolon.WalkCurrent.charge_beat_local_law
assert_standard_axioms CIRISHolon.WalkCurrent.charge_beat_local_law
assert_no_sorry CIRISHolon.WalkCurrent.charge_total_beat
assert_standard_axioms CIRISHolon.WalkCurrent.charge_total_beat
assert_no_sorry CIRISHolon.WalkCurrent.keeps_charge
assert_standard_axioms CIRISHolon.WalkCurrent.keeps_charge
assert_no_sorry CIRISHolon.WalkCurrent.keeps_normSq
assert_standard_axioms CIRISHolon.WalkCurrent.keeps_normSq
assert_no_sorry CIRISHolon.WalkCurrent.matterRun_local_law
assert_standard_axioms CIRISHolon.WalkCurrent.matterRun_local_law
assert_no_sorry CIRISHolon.WalkCurrent.antiRun_local_law
assert_standard_axioms CIRISHolon.WalkCurrent.antiRun_local_law
assert_no_sorry CIRISHolon.WalkCurrent.matterRun_total
assert_standard_axioms CIRISHolon.WalkCurrent.matterRun_total
assert_no_sorry CIRISHolon.WalkCurrent.charge_matterRun_local_law
assert_standard_axioms CIRISHolon.WalkCurrent.charge_matterRun_local_law
assert_no_sorry CIRISHolon.WalkCurrent.orth_twoComp
assert_standard_axioms CIRISHolon.WalkCurrent.orth_twoComp
assert_no_sorry CIRISHolon.WalkCurrent.commutes_upCount
assert_standard_axioms CIRISHolon.WalkCurrent.commutes_upCount

-- The wires of the water cube (engine/kernel/DELTAS.md): the third, the space, the seat, the looks, the sheet, the count.
assert_no_sorry CIRISHolon.Bodies.law_exact
assert_standard_axioms CIRISHolon.Bodies.law_exact
assert_no_sorry CIRISHolon.Bodies.three_miss
assert_standard_axioms CIRISHolon.Bodies.three_miss
assert_no_sorry CIRISHolon.Bodies.bend_two
assert_standard_axioms CIRISHolon.Bodies.bend_two
assert_no_sorry CIRISHolon.Bodies.bend_three
assert_standard_axioms CIRISHolon.Bodies.bend_three
assert_no_sorry CIRISHolon.Bodies.bend_sums
assert_standard_axioms CIRISHolon.Bodies.bend_sums
assert_no_sorry CIRISHolon.Third.always_a_third
assert_standard_axioms CIRISHolon.Third.always_a_third
assert_no_sorry CIRISHolon.Third.no_rule
assert_standard_axioms CIRISHolon.Third.no_rule
assert_no_sorry CIRISHolon.Third.no_rule_of_pairs
assert_standard_axioms CIRISHolon.Third.no_rule_of_pairs
assert_no_sorry CIRISHolon.KeptSpace.bond_split
assert_standard_axioms CIRISHolon.KeptSpace.bond_split
assert_no_sorry CIRISHolon.KeptSpace.bond_le
assert_standard_axioms CIRISHolon.KeptSpace.bond_le
assert_no_sorry CIRISHolon.KeptSpace.gain_le_debt
assert_standard_axioms CIRISHolon.KeptSpace.gain_le_debt
assert_no_sorry CIRISHolon.KeptSpace.lowest_reaches
assert_standard_axioms CIRISHolon.KeptSpace.lowest_reaches
assert_no_sorry CIRISHolon.Squares.rest_nonneg
assert_standard_axioms CIRISHolon.Squares.rest_nonneg
assert_no_sorry CIRISHolon.Squares.rest_push
assert_standard_axioms CIRISHolon.Squares.rest_push
assert_no_sorry CIRISHolon.Squares.rest_small
assert_standard_axioms CIRISHolon.Squares.rest_small
assert_no_sorry CIRISHolon.Seat.kept
assert_standard_axioms CIRISHolon.Seat.kept
assert_no_sorry CIRISHolon.Seat.turning_kept
assert_standard_axioms CIRISHolon.Seat.turning_kept
assert_no_sorry CIRISHolon.Seat.work_kept
assert_standard_axioms CIRISHolon.Seat.work_kept
assert_no_sorry CIRISHolon.FieldCloud.force_near
assert_standard_axioms CIRISHolon.FieldCloud.force_near
assert_no_sorry CIRISHolon.FieldCloud.force_nonneg
assert_standard_axioms CIRISHolon.FieldCloud.force_nonneg
assert_no_sorry CIRISHolon.FieldCloud.cloud_sum
assert_standard_axioms CIRISHolon.FieldCloud.cloud_sum
assert_no_sorry CIRISHolon.Looks.dropped
assert_standard_axioms CIRISHolon.Looks.dropped
assert_no_sorry CIRISHolon.Looks.no_rule_of_two
assert_standard_axioms CIRISHolon.Looks.no_rule_of_two
assert_no_sorry CIRISHolon.Looks.by_parts
assert_standard_axioms CIRISHolon.Looks.by_parts
assert_no_sorry CIRISHolon.Fast.slow_never_negative
assert_standard_axioms CIRISHolon.Fast.slow_never_negative
assert_no_sorry CIRISHolon.Fast.length_moves_less
assert_standard_axioms CIRISHolon.Fast.length_moves_less
assert_no_sorry CIRISHolon.Fast.floor
assert_standard_axioms CIRISHolon.Fast.floor
assert_no_sorry CIRISHolon.Fast.held
assert_standard_axioms CIRISHolon.Fast.held
assert_no_sorry CIRISHolon.FarThird.root_third
assert_standard_axioms CIRISHolon.FarThird.root_third
assert_no_sorry CIRISHolon.FarThird.pair_has_none
assert_standard_axioms CIRISHolon.FarThird.pair_has_none
assert_no_sorry CIRISHolon.FarThird.flat
assert_standard_axioms CIRISHolon.FarThird.flat
assert_no_sorry CIRISHolon.FarThird.walk_home
assert_standard_axioms CIRISHolon.FarThird.walk_home
assert_no_sorry CIRISHolon.FarThird.c9_of_c6
assert_standard_axioms CIRISHolon.FarThird.c9_of_c6
assert_no_sorry CIRISHolon.WholeWater.two
assert_standard_axioms CIRISHolon.WholeWater.two
assert_no_sorry CIRISHolon.WholeWater.three
assert_standard_axioms CIRISHolon.WholeWater.three
assert_no_sorry CIRISHolon.WholeWater.whole
assert_standard_axioms CIRISHolon.WholeWater.whole
assert_no_sorry CIRISHolon.WholeWater.blind
assert_standard_axioms CIRISHolon.WholeWater.blind
assert_no_sorry CIRISHolon.Sheet.no_push_on_itself
assert_standard_axioms CIRISHolon.Sheet.no_push_on_itself
assert_no_sorry CIRISHolon.Sheet.spline_slope
assert_standard_axioms CIRISHolon.Sheet.spline_slope
assert_no_sorry CIRISHolon.Sheet.slopes_own
assert_standard_axioms CIRISHolon.Sheet.slopes_own
assert_no_sorry CIRISHolon.Count.free_pos
assert_standard_axioms CIRISHolon.Count.free_pos
assert_no_sorry CIRISHolon.Count.free_le
assert_standard_axioms CIRISHolon.Count.free_le
assert_no_sorry CIRISHolon.Count.free_slope
assert_standard_axioms CIRISHolon.Count.free_slope
assert_no_sorry CIRISHolon.Count.energy_ge_half
assert_standard_axioms CIRISHolon.Count.energy_ge_half
assert_no_sorry CIRISHolon.Count.energy_ge_one
assert_standard_axioms CIRISHolon.Count.energy_ge_one
assert_no_sorry CIRISHolon.Count.heat_pos
assert_standard_axioms CIRISHolon.Count.heat_pos
assert_no_sorry CIRISHolon.Count.heat_lt_one
assert_standard_axioms CIRISHolon.Count.heat_lt_one
assert_no_sorry CIRISHolon.Count.spectrum_free
assert_standard_axioms CIRISHolon.Count.spectrum_free
assert_no_sorry CIRISHolon.Count.spectrum_heat
assert_standard_axioms CIRISHolon.Count.spectrum_heat
assert_no_sorry CIRISHolon.Own.third_eq
assert_standard_axioms CIRISHolon.Own.third_eq
assert_no_sorry CIRISHolon.Own.one
assert_standard_axioms CIRISHolon.Own.one
assert_no_sorry CIRISHolon.Own.two
assert_standard_axioms CIRISHolon.Own.two
assert_no_sorry CIRISHolon.Own.three
assert_standard_axioms CIRISHolon.Own.three
assert_no_sorry CIRISHolon.Own.own_eq
assert_standard_axioms CIRISHolon.Own.own_eq
assert_no_sorry CIRISHolon.Own.own_one
assert_standard_axioms CIRISHolon.Own.own_one
assert_no_sorry CIRISHolon.Own.own_third
assert_standard_axioms CIRISHolon.Own.own_third

-- The kept spread: the road from the classical walk to the counted one and what the mean of its two ends misses
-- (CIRISHolon.Mean); the spread walk's lay-offs, the Gaussian's means of powers, the word and the count of summed
-- springs, and the ring's three (CIRISHolon.Spread). Their main theorems; the sweep above holds every name.
assert_no_sorry CIRISHolon.Mean.free_slope
assert_standard_axioms CIRISHolon.Mean.free_slope
assert_no_sorry CIRISHolon.Mean.free_concave
assert_standard_axioms CIRISHolon.Mean.free_concave
assert_no_sorry CIRISHolon.Mean.columns_miss
assert_standard_axioms CIRISHolon.Mean.columns_miss
assert_no_sorry CIRISHolon.Mean.mean_miss
assert_standard_axioms CIRISHolon.Mean.mean_miss
assert_no_sorry CIRISHolon.Mean.middle_miss
assert_standard_axioms CIRISHolon.Mean.middle_miss
assert_no_sorry CIRISHolon.Mean.gathered_all
assert_standard_axioms CIRISHolon.Mean.gathered_all
assert_no_sorry CIRISHolon.Mean.step_rings
assert_standard_axioms CIRISHolon.Mean.step_rings
assert_no_sorry CIRISHolon.Spread.spring_push
assert_standard_axioms CIRISHolon.Spread.spring_push
assert_no_sorry CIRISHolon.Spread.counted_width
assert_standard_axioms CIRISHolon.Spread.counted_width
assert_no_sorry CIRISHolon.Spread.gauss_fourth
assert_standard_axioms CIRISHolon.Spread.gauss_fourth
assert_no_sorry CIRISHolon.Spread.two_values
assert_standard_axioms CIRISHolon.Spread.two_values
assert_no_sorry CIRISHolon.Spread.three_gauss
assert_standard_axioms CIRISHolon.Spread.three_gauss
assert_no_sorry CIRISHolon.Spread.three_law
assert_standard_axioms CIRISHolon.Spread.three_law
assert_no_sorry CIRISHolon.Spread.spring_three_push
assert_standard_axioms CIRISHolon.Spread.spring_three_push
assert_no_sorry CIRISHolon.Spread.word_sum_lt
assert_standard_axioms CIRISHolon.Spread.word_sum_lt
assert_no_sorry CIRISHolon.Spread.no_table
assert_standard_axioms CIRISHolon.Spread.no_table
assert_no_sorry CIRISHolon.Spread.count_add_lt
assert_standard_axioms CIRISHolon.Spread.count_add_lt
assert_no_sorry CIRISHolon.Spread.count_sum_lt
assert_standard_axioms CIRISHolon.Spread.count_sum_lt
assert_no_sorry CIRISHolon.Spread.count_no_table
assert_standard_axioms CIRISHolon.Spread.count_no_table
assert_no_sorry CIRISHolon.Spread.ring_three
assert_standard_axioms CIRISHolon.Spread.ring_three

-- The bath's draw in the middle of the move: the moments of a spring's walker that a step keeps
-- with the draw there, and with the draw at the step's end (CIRISHolon.Bath). Its nine theorems;
-- the sweep above holds every name.
assert_no_sorry CIRISHolon.Bath.draw_keeps
assert_standard_axioms CIRISHolon.Bath.draw_keeps
assert_no_sorry CIRISHolon.Bath.mid_keeps
assert_standard_axioms CIRISHolon.Bath.mid_keeps
assert_no_sorry CIRISHolon.Bath.mid_place
assert_standard_axioms CIRISHolon.Bath.mid_place
assert_no_sorry CIRISHolon.Bath.mid_speed
assert_standard_axioms CIRISHolon.Bath.mid_speed
assert_no_sorry CIRISHolon.Bath.free_keeps
assert_standard_axioms CIRISHolon.Bath.free_keeps
assert_no_sorry CIRISHolon.Bath.end_moves
assert_standard_axioms CIRISHolon.Bath.end_moves
assert_no_sorry CIRISHolon.Bath.end_place
assert_standard_axioms CIRISHolon.Bath.end_place
assert_no_sorry CIRISHolon.Bath.end_place_iff
assert_standard_axioms CIRISHolon.Bath.end_place_iff
assert_no_sorry CIRISHolon.Bath.end_misses
assert_standard_axioms CIRISHolon.Bath.end_misses

-- One bit that several places hold together, counted once: the parity, the cuts, the counts by
-- pairs, by triples and by sets of up to n places, and the fourth, the whole's own word
-- (CIRISHolon.SharedBit). Its twenty-six theorems; the sweep above holds every name.
assert_no_sorry CIRISHolon.SharedBit.change
assert_standard_axioms CIRISHolon.SharedBit.change
assert_no_sorry CIRISHolon.SharedBit.change_sign
assert_standard_axioms CIRISHolon.SharedBit.change_sign
assert_no_sorry CIRISHolon.SharedBit.even_square
assert_standard_axioms CIRISHolon.SharedBit.even_square
assert_no_sorry CIRISHolon.SharedBit.odd_square
assert_standard_axioms CIRISHolon.SharedBit.odd_square
assert_no_sorry CIRISHolon.SharedBit.blind
assert_standard_axioms CIRISHolon.SharedBit.blind
assert_no_sorry CIRISHolon.SharedBit.whole_sees
assert_standard_axioms CIRISHolon.SharedBit.whole_sees
assert_no_sorry CIRISHolon.SharedBit.remainder_parted
assert_standard_axioms CIRISHolon.SharedBit.remainder_parted
assert_no_sorry CIRISHolon.SharedBit.remainder_shared
assert_standard_axioms CIRISHolon.SharedBit.remainder_shared
assert_no_sorry CIRISHolon.SharedBit.odd_fixed
assert_standard_axioms CIRISHolon.SharedBit.odd_fixed
assert_no_sorry CIRISHolon.SharedBit.three_half
assert_standard_axioms CIRISHolon.SharedBit.three_half
assert_no_sorry CIRISHolon.SharedBit.four_new
assert_standard_axioms CIRISHolon.SharedBit.four_new
assert_no_sorry CIRISHolon.SharedBit.pairs_count
assert_standard_axioms CIRISHolon.SharedBit.pairs_count
assert_no_sorry CIRISHolon.SharedBit.triples_count
assert_standard_axioms CIRISHolon.SharedBit.triples_count
assert_no_sorry CIRISHolon.SharedBit.four_nothing
assert_standard_axioms CIRISHolon.SharedBit.four_nothing
assert_no_sorry CIRISHolon.SharedBit.past_four
assert_standard_axioms CIRISHolon.SharedBit.past_four
assert_no_sorry CIRISHolon.SharedBit.one_against
assert_standard_axioms CIRISHolon.SharedBit.one_against
assert_no_sorry CIRISHolon.SharedBit.no_order_short
assert_standard_axioms CIRISHolon.SharedBit.no_order_short
assert_no_sorry CIRISHolon.SharedBit.whole_of_fourth
assert_standard_axioms CIRISHolon.SharedBit.whole_of_fourth
assert_no_sorry CIRISHolon.SharedBit.fourth_eq
assert_standard_axioms CIRISHolon.SharedBit.fourth_eq
assert_no_sorry CIRISHolon.SharedBit.fourth_none
assert_standard_axioms CIRISHolon.SharedBit.fourth_none
assert_no_sorry CIRISHolon.SharedBit.fourth_lent
assert_standard_axioms CIRISHolon.SharedBit.fourth_lent
assert_no_sorry CIRISHolon.SharedBit.lent_once
assert_standard_axioms CIRISHolon.SharedBit.lent_once
assert_no_sorry CIRISHolon.SharedBit.fourth_parted
assert_standard_axioms CIRISHolon.SharedBit.fourth_parted
assert_no_sorry CIRISHolon.SharedBit.levels_once
assert_standard_axioms CIRISHolon.SharedBit.levels_once
assert_no_sorry CIRISHolon.SharedBit.joint
assert_standard_axioms CIRISHolon.SharedBit.joint
assert_no_sorry CIRISHolon.SharedBit.line_three
assert_standard_axioms CIRISHolon.SharedBit.line_three

-- Theorem 2.30's two states and the walk's allowed words as that one bit
-- (CIRISHolon.SharedThree). Its six theorems.
assert_no_sorry CIRISHolon.SharedThree.even_mixture
assert_standard_axioms CIRISHolon.SharedThree.even_mixture
assert_no_sorry CIRISHolon.SharedThree.odd_mixture
assert_standard_axioms CIRISHolon.SharedThree.odd_mixture
assert_no_sorry CIRISHolon.SharedThree.one_label
assert_standard_axioms CIRISHolon.SharedThree.one_label
assert_no_sorry CIRISHolon.SharedThree.sign_at_one
assert_standard_axioms CIRISHolon.SharedThree.sign_at_one
assert_no_sorry CIRISHolon.SharedThree.allowed_iff
assert_standard_axioms CIRISHolon.SharedThree.allowed_iff
assert_no_sorry CIRISHolon.SharedThree.walk_is_fourth
assert_standard_axioms CIRISHolon.SharedThree.walk_is_fourth

-- Answers that pull on each other, taken all together: the one joint answer, how near each pass
-- stands to it, that no answers have a lower energy, and what a law of pairs and triples carries
-- of it (CIRISHolon.JointArms). Its seven theorems; the sweep above holds every name.
assert_no_sorry CIRISHolon.JointArms.one_answer
assert_standard_axioms CIRISHolon.JointArms.one_answer
assert_no_sorry CIRISHolon.JointArms.passes_close
assert_standard_axioms CIRISHolon.JointArms.passes_close
assert_no_sorry CIRISHolon.JointArms.rest_close
assert_standard_axioms CIRISHolon.JointArms.rest_close
assert_no_sorry CIRISHolon.JointArms.binds_more
assert_standard_axioms CIRISHolon.JointArms.binds_more
assert_no_sorry CIRISHolon.JointArms.binds_more_rest
assert_standard_axioms CIRISHolon.JointArms.binds_more_rest
assert_no_sorry CIRISHolon.JointArms.carried
assert_standard_axioms CIRISHolon.JointArms.carried
assert_no_sorry CIRISHolon.JointArms.carried_misses
assert_standard_axioms CIRISHolon.JointArms.carried_misses

-- The slope of a least value in a share of what joins it is the mean where the least stands
-- (CIRISHolon.FirstOrder). Every name of the file, definitions and theorems.
assert_no_sorry CIRISHolon.FirstOrder.shared
assert_standard_axioms CIRISHolon.FirstOrder.shared
assert_no_sorry CIRISHolon.FirstOrder.least
assert_standard_axioms CIRISHolon.FirstOrder.least
assert_no_sorry CIRISHolon.FirstOrder.StandsAt
assert_standard_axioms CIRISHolon.FirstOrder.StandsAt
assert_no_sorry CIRISHolon.FirstOrder.least_le
assert_standard_axioms CIRISHolon.FirstOrder.least_le
assert_no_sorry CIRISHolon.FirstOrder.least_zero
assert_standard_axioms CIRISHolon.FirstOrder.least_zero
assert_no_sorry CIRISHolon.FirstOrder.least_le_line
assert_standard_axioms CIRISHolon.FirstOrder.least_le_line
assert_no_sorry CIRISHolon.FirstOrder.slope_ahead_le_mean
assert_standard_axioms CIRISHolon.FirstOrder.slope_ahead_le_mean
assert_no_sorry CIRISHolon.FirstOrder.mean_le_slope_behind
assert_standard_axioms CIRISHolon.FirstOrder.mean_le_slope_behind
assert_no_sorry CIRISHolon.FirstOrder.least_bends_down
assert_standard_axioms CIRISHolon.FirstOrder.least_bends_down
assert_no_sorry CIRISHolon.FirstOrder.centred_slope_near_mean
assert_standard_axioms CIRISHolon.FirstOrder.centred_slope_near_mean
assert_no_sorry CIRISHolon.FirstOrder.deriv_eq_mean
assert_standard_axioms CIRISHolon.FirstOrder.deriv_eq_mean

-- The hand of each corner derived from the beat, the one setting of the second weak bit that makes the
-- sixteen a family with those hands, which hands allow one at all, and what a read has to see for it
-- (CIRISHolon.CornerHands). Its thirty-three main theorems; the sweep above holds every name.
assert_no_sorry CIRISHolon.CornerHands.frame_leaves
assert_standard_axioms CIRISHolon.CornerHands.frame_leaves
assert_no_sorry CIRISHolon.CornerHands.beat_leaves
assert_standard_axioms CIRISHolon.CornerHands.beat_leaves
assert_no_sorry CIRISHolon.CornerHands.velocity_det
assert_standard_axioms CIRISHolon.CornerHands.velocity_det
assert_no_sorry CIRISHolon.CornerHands.frame_det
assert_standard_axioms CIRISHolon.CornerHands.frame_det
assert_no_sorry CIRISHolon.CornerHands.hand_is_the_beats
assert_standard_axioms CIRISHolon.CornerHands.hand_is_the_beats
assert_no_sorry CIRISHolon.CornerHands.frameHand_is_the_frames
assert_standard_axioms CIRISHolon.CornerHands.frameHand_is_the_frames
assert_no_sorry CIRISHolon.CornerHands.rate_det_neg
assert_standard_axioms CIRISHolon.CornerHands.rate_det_neg
assert_no_sorry CIRISHolon.CornerHands.corners_derived
assert_standard_axioms CIRISHolon.CornerHands.corners_derived
assert_no_sorry CIRISHolon.CornerHands.family_is_smGen
assert_standard_axioms CIRISHolon.CornerHands.family_is_smGen
assert_no_sorry CIRISHolon.CornerHands.mem_picks
assert_standard_axioms CIRISHolon.CornerHands.mem_picks
assert_no_sorry CIRISHolon.CornerHands.reading_iff
assert_standard_axioms CIRISHolon.CornerHands.reading_iff
assert_no_sorry CIRISHolon.CornerHands.hand_reading
assert_standard_axioms CIRISHolon.CornerHands.hand_reading
assert_no_sorry CIRISHolon.CornerHands.hand_reading_mirror
assert_standard_axioms CIRISHolon.CornerHands.hand_reading_mirror
assert_no_sorry CIRISHolon.CornerHands.charge_free
assert_standard_axioms CIRISHolon.CornerHands.charge_free
assert_no_sorry CIRISHolon.CornerHands.told_all
assert_standard_axioms CIRISHolon.CornerHands.told_all
assert_no_sorry CIRISHolon.CornerHands.hands_allow_iff
assert_standard_axioms CIRISHolon.CornerHands.hands_allow_iff
assert_no_sorry CIRISHolon.CornerHands.one_setting
assert_standard_axioms CIRISHolon.CornerHands.one_setting
assert_no_sorry CIRISHolon.CornerHands.mirror_is_the_other_hand
assert_standard_axioms CIRISHolon.CornerHands.mirror_is_the_other_hand
assert_no_sorry CIRISHolon.CornerHands.beat_passes
assert_standard_axioms CIRISHolon.CornerHands.beat_passes
assert_no_sorry CIRISHolon.CornerHands.frame_fails
assert_standard_axioms CIRISHolon.CornerHands.frame_fails
assert_no_sorry CIRISHolon.CornerHands.frame_no_family
assert_standard_axioms CIRISHolon.CornerHands.frame_no_family
assert_no_sorry CIRISHolon.CornerHands.parity_no_family
assert_standard_axioms CIRISHolon.CornerHands.parity_no_family
assert_no_sorry CIRISHolon.CornerHands.hands_40
assert_standard_axioms CIRISHolon.CornerHands.hands_40
assert_no_sorry CIRISHolon.CornerHands.paper_rule_sums
assert_standard_axioms CIRISHolon.CornerHands.paper_rule_sums
assert_no_sorry CIRISHolon.CornerHands.hand_rule_sums
assert_standard_axioms CIRISHolon.CornerHands.hand_rule_sums
assert_no_sorry CIRISHolon.CornerHands.paper_rule_no_family
assert_standard_axioms CIRISHolon.CornerHands.paper_rule_no_family
assert_no_sorry CIRISHolon.CornerHands.product_is_the_hand
assert_standard_axioms CIRISHolon.CornerHands.product_is_the_hand
assert_no_sorry CIRISHolon.CornerHands.hand_rule_is_the_turning
assert_standard_axioms CIRISHolon.CornerHands.hand_rule_is_the_turning
assert_no_sorry CIRISHolon.CornerHands.hand_weak
assert_standard_axioms CIRISHolon.CornerHands.hand_weak
assert_no_sorry CIRISHolon.CornerHands.rules_agree
assert_standard_axioms CIRISHolon.CornerHands.rules_agree
assert_no_sorry CIRISHolon.CornerHands.written_once
assert_standard_axioms CIRISHolon.CornerHands.written_once
assert_no_sorry CIRISHolon.CornerHands.value_does_not_tell
assert_standard_axioms CIRISHolon.CornerHands.value_does_not_tell
assert_no_sorry CIRISHolon.CornerHands.read_today
assert_standard_axioms CIRISHolon.CornerHands.read_today

-- The walk in a field on the links: the step with a link phase and its local gauge transformation, the same
-- current in every link field, Gauss's law kept by the step with its deposit, the Ward identity with the twist's
-- period and its average, the links' own momentum with the Gauss constraint the beat commutes with, the pair with
-- its contact, and the current normalised to the sixteen's word charges with the counts hand by hand
-- (CIRISHolon.LinkField, CIRISHolon.LinkGauss, CIRISHolon.WordCurrent). Eighty-six of their names are pinned here and
-- twelve more of CIRISHolon.LinkField in the next block, every theorem of these files that a header names among them;
-- the sweep above holds every name.
assert_no_sorry CIRISHolon.LinkField.linkHopPerm
assert_standard_axioms CIRISHolon.LinkField.linkHopPerm
assert_no_sorry CIRISHolon.LinkField.linkHop_gauge
assert_standard_axioms CIRISHolon.LinkField.linkHop_gauge
assert_no_sorry CIRISHolon.LinkField.linkRun_gauge
assert_standard_axioms CIRISHolon.LinkField.linkRun_gauge
assert_no_sorry CIRISHolon.LinkField.covariant_list
assert_standard_axioms CIRISHolon.LinkField.covariant_list
assert_no_sorry CIRISHolon.LinkField.links_needed
assert_standard_axioms CIRISHolon.LinkField.links_needed
assert_no_sorry CIRISHolon.LinkField.pure_gauge_is_dress
assert_standard_axioms CIRISHolon.LinkField.pure_gauge_is_dress
assert_no_sorry CIRISHolon.LinkField.global_gauge_translate
assert_standard_axioms CIRISHolon.LinkField.global_gauge_translate
assert_no_sorry CIRISHolon.LinkField.linkHop_map
assert_standard_axioms CIRISHolon.LinkField.linkHop_map
assert_no_sorry CIRISHolon.LinkField.pairRun_gauge
assert_standard_axioms CIRISHolon.LinkField.pairRun_gauge
assert_no_sorry CIRISHolon.LinkField.contact_covariant_iff
assert_standard_axioms CIRISHolon.LinkField.contact_covariant_iff
assert_no_sorry CIRISHolon.LinkField.uniform_is_pure
assert_standard_axioms CIRISHolon.LinkField.uniform_is_pure
assert_no_sorry CIRISHolon.LinkField.ramp_period
assert_standard_axioms CIRISHolon.LinkField.ramp_period
assert_no_sorry CIRISHolon.LinkField.uniform_walk
assert_standard_axioms CIRISHolon.LinkField.uniform_walk
assert_no_sorry CIRISHolon.LinkField.twisted
assert_standard_axioms CIRISHolon.LinkField.twisted
assert_no_sorry CIRISHolon.LinkField.twist_period
assert_standard_axioms CIRISHolon.LinkField.twist_period
assert_no_sorry CIRISHolon.LinkField.twist_average_zero
assert_standard_axioms CIRISHolon.LinkField.twist_average_zero
assert_no_sorry CIRISHolon.LinkField.coupled_local_law
assert_standard_axioms CIRISHolon.LinkField.coupled_local_law
assert_no_sorry CIRISHolon.LinkField.linkRun_local_law
assert_standard_axioms CIRISHolon.LinkField.linkRun_local_law
assert_no_sorry CIRISHolon.LinkField.total_linkRun
assert_standard_axioms CIRISHolon.LinkField.total_linkRun
assert_no_sorry CIRISHolon.LinkField.ward_density
assert_standard_axioms CIRISHolon.LinkField.ward_density
assert_no_sorry CIRISHolon.LinkField.ward_pure
assert_standard_axioms CIRISHolon.LinkField.ward_pure
assert_no_sorry CIRISHolon.LinkField.current_gauge
assert_standard_axioms CIRISHolon.LinkField.current_gauge
assert_no_sorry CIRISHolon.LinkField.link_turns_what_current_counts
assert_standard_axioms CIRISHolon.LinkField.link_turns_what_current_counts
assert_no_sorry CIRISHolon.LinkField.gauss_kept
assert_standard_axioms CIRISHolon.LinkField.gauss_kept
assert_no_sorry CIRISHolon.LinkField.gauss_without_deposit
assert_standard_axioms CIRISHolon.LinkField.gauss_without_deposit
assert_no_sorry CIRISHolon.LinkField.divL_curl
assert_standard_axioms CIRISHolon.LinkField.divL_curl
assert_no_sorry CIRISHolon.LinkField.keepsGauss_travel
assert_standard_axioms CIRISHolon.LinkField.keepsGauss_travel
assert_no_sorry CIRISHolon.LinkField.keepsGauss_ampere
assert_standard_axioms CIRISHolon.LinkField.keepsGauss_ampere
assert_no_sorry CIRISHolon.LinkField.keepsGauss_faraday
assert_standard_axioms CIRISHolon.LinkField.keepsGauss_faraday
assert_no_sorry CIRISHolon.LinkField.keepsGauss_read
assert_standard_axioms CIRISHolon.LinkField.keepsGauss_read
assert_no_sorry CIRISHolon.LinkField.keepsGauss_list
assert_standard_axioms CIRISHolon.LinkField.keepsGauss_list
assert_no_sorry CIRISHolon.LinkField.travel_gauge
assert_standard_axioms CIRISHolon.LinkField.travel_gauge
assert_no_sorry CIRISHolon.LinkField.closed_is_neutral
assert_standard_axioms CIRISHolon.LinkField.closed_is_neutral
assert_no_sorry CIRISHolon.LinkField.phaseCharge
assert_standard_axioms CIRISHolon.LinkField.phaseCharge
assert_no_sorry CIRISHolon.LinkField.invariant_phase
assert_standard_axioms CIRISHolon.LinkField.invariant_phase
assert_no_sorry CIRISHolon.LinkField.twoComp_gauss_kept
assert_standard_axioms CIRISHolon.LinkField.twoComp_gauss_kept
assert_no_sorry CIRISHolon.LinkField.linkHop_noLinks
assert_standard_axioms CIRISHolon.LinkField.linkHop_noLinks
assert_no_sorry CIRISHolon.LinkField.uniform_add
assert_standard_axioms CIRISHolon.LinkField.uniform_add
assert_no_sorry CIRISHolon.LinkField.onSite_gauge
assert_standard_axioms CIRISHolon.LinkField.onSite_gauge
assert_no_sorry CIRISHolon.LinkField.along_append
assert_standard_axioms CIRISHolon.LinkField.along_append
assert_no_sorry CIRISHolon.LinkField.ramp_keeps_periodic
assert_standard_axioms CIRISHolon.LinkField.ramp_keeps_periodic
assert_no_sorry CIRISHolon.LinkField.density_linkHop
assert_standard_axioms CIRISHolon.LinkField.density_linkHop
assert_no_sorry CIRISHolon.LinkField.total_linkHop
assert_standard_axioms CIRISHolon.LinkField.total_linkHop
assert_no_sorry CIRISHolon.LinkField.turnFwd_add
assert_standard_axioms CIRISHolon.LinkField.turnFwd_add
assert_no_sorry CIRISHolon.LinkField.turnBack_add
assert_standard_axioms CIRISHolon.LinkField.turnBack_add
assert_no_sorry CIRISHolon.LinkField.twoComp_linear
assert_standard_axioms CIRISHolon.LinkField.twoComp_linear
assert_no_sorry CIRISHolon.LinkGauss.divL_fluxString
assert_standard_axioms CIRISHolon.LinkGauss.divL_fluxString
assert_no_sorry CIRISHolon.LinkGauss.sector_fwd
assert_standard_axioms CIRISHolon.LinkGauss.sector_fwd
assert_no_sorry CIRISHolon.LinkGauss.sector_back
assert_standard_axioms CIRISHolon.LinkGauss.sector_back
assert_no_sorry CIRISHolon.LinkGauss.fluxHopPerm
assert_standard_axioms CIRISHolon.LinkGauss.fluxHopPerm
assert_no_sorry CIRISHolon.LinkGauss.fluxHop_gaussMul
assert_standard_axioms CIRISHolon.LinkGauss.fluxHop_gaussMul
assert_no_sorry CIRISHolon.LinkGauss.fluxBeat_gaussMul
assert_standard_axioms CIRISHolon.LinkGauss.fluxBeat_gaussMul
assert_no_sorry CIRISHolon.LinkGauss.fluxHop_gauge
assert_standard_axioms CIRISHolon.LinkGauss.fluxHop_gauge
assert_no_sorry CIRISHolon.LinkGauss.sector_kept
assert_standard_axioms CIRISHolon.LinkGauss.sector_kept
assert_no_sorry CIRISHolon.LinkGauss.fluxRead_gaussMul
assert_standard_axioms CIRISHolon.LinkGauss.fluxRead_gaussMul
assert_no_sorry CIRISHolon.LinkGauss.bare_charge_sector
assert_standard_axioms CIRISHolon.LinkGauss.bare_charge_sector
assert_no_sorry CIRISHolon.LinkGauss.dressed_pair
assert_standard_axioms CIRISHolon.LinkGauss.dressed_pair
assert_no_sorry CIRISHolon.LinkGauss.pairBeat_commutes_gauss
assert_standard_axioms CIRISHolon.LinkGauss.pairBeat_commutes_gauss
assert_no_sorry CIRISHolon.LinkGauss.divL_bump
assert_standard_axioms CIRISHolon.LinkGauss.divL_bump
assert_no_sorry CIRISHolon.LinkGauss.fluxRun_gaussMul
assert_standard_axioms CIRISHolon.LinkGauss.fluxRun_gaussMul
assert_no_sorry CIRISHolon.LinkGauss.pairHop1_mul
assert_standard_axioms CIRISHolon.LinkGauss.pairHop1_mul
assert_no_sorry CIRISHolon.LinkGauss.pairHop2_mul
assert_standard_axioms CIRISHolon.LinkGauss.pairHop2_mul
assert_no_sorry CIRISHolon.LinkGauss.pairDiag_mul
assert_standard_axioms CIRISHolon.LinkGauss.pairDiag_mul
assert_no_sorry CIRISHolon.LinkGauss.contact_commutes
assert_standard_axioms CIRISHolon.LinkGauss.contact_commutes
assert_no_sorry CIRISHolon.WordCurrent.wordCharge
assert_standard_axioms CIRISHolon.WordCurrent.wordCharge
assert_no_sorry CIRISHolon.WordCurrent.linkHop_word
assert_standard_axioms CIRISHolon.WordCurrent.linkHop_word
assert_no_sorry CIRISHolon.WordCurrent.current_word
assert_standard_axioms CIRISHolon.WordCurrent.current_word
assert_no_sorry CIRISHolon.WordCurrent.word_local_law
assert_standard_axioms CIRISHolon.WordCurrent.word_local_law
assert_no_sorry CIRISHolon.WordCurrent.word_gauss_kept
assert_standard_axioms CIRISHolon.WordCurrent.word_gauss_kept
assert_no_sorry CIRISHolon.WordCurrent.wordDensity_single
assert_standard_axioms CIRISHolon.WordCurrent.wordDensity_single
assert_no_sorry CIRISHolon.WordCurrent.neutral_filling
assert_standard_axioms CIRISHolon.WordCurrent.neutral_filling
assert_no_sorry CIRISHolon.WordCurrent.q6_table
assert_standard_axioms CIRISHolon.WordCurrent.q6_table
assert_no_sorry CIRISHolon.WordCurrent.hand_table
assert_standard_axioms CIRISHolon.WordCurrent.hand_table
assert_no_sorry CIRISHolon.WordCurrent.charge_in_thirds
assert_standard_axioms CIRISHolon.WordCurrent.charge_in_thirds
assert_no_sorry CIRISHolon.WordCurrent.each_hand_neutral
assert_standard_axioms CIRISHolon.WordCurrent.each_hand_neutral
assert_no_sorry CIRISHolon.WordCurrent.each_hand_squares
assert_standard_axioms CIRISHolon.WordCurrent.each_hand_squares
assert_no_sorry CIRISHolon.WordCurrent.sixteen_neutral
assert_standard_axioms CIRISHolon.WordCurrent.sixteen_neutral
assert_no_sorry CIRISHolon.WordCurrent.sixteen_squares
assert_standard_axioms CIRISHolon.WordCurrent.sixteen_squares
assert_no_sorry CIRISHolon.WordCurrent.hand_charge_square
assert_standard_axioms CIRISHolon.WordCurrent.hand_charge_square
assert_no_sorry CIRISHolon.WordCurrent.hand_count
assert_standard_axioms CIRISHolon.WordCurrent.hand_count
assert_no_sorry CIRISHolon.WordCurrent.beat_passes_by_hand
assert_standard_axioms CIRISHolon.WordCurrent.beat_passes_by_hand
assert_no_sorry CIRISHolon.WordCurrent.sixteen_filling_neutral
assert_standard_axioms CIRISHolon.WordCurrent.sixteen_filling_neutral
assert_no_sorry CIRISHolon.WordCurrent.sixteen_local_law
assert_standard_axioms CIRISHolon.WordCurrent.sixteen_local_law
assert_no_sorry CIRISHolon.WordCurrent.splits_word
assert_standard_axioms CIRISHolon.WordCurrent.splits_word
assert_no_sorry CIRISHolon.WordCurrent.invariant_word
assert_standard_axioms CIRISHolon.WordCurrent.invariant_word
assert_no_sorry CIRISHolon.WordCurrent.divergence_word
assert_standard_axioms CIRISHolon.WordCurrent.divergence_word

-- The joins of the link files, the read's hops on the link, the kernel's ledger and its own spin rule, and the twist
-- on the torus: the Gauss constraint generates the transformation of sites and links on the waves of finitely many
-- links, for a site function on finitely many sites, and the step with the links' own field is the step in the link
-- field on every such wave; at a field on finitely many links both hold in every angles and for every site function;
-- the read built of hops is covariant in every field on the links, and the beat with a read that takes a share
-- commutes with the Gauss constraint; a linear contact over finitely many labels commutes with every number read off
-- the pair's Gauss constraint exactly when it keeps the total; a relabelling passes the turns the site functions read
-- off the constraint exactly when the action turns the new total as the old, and at quarter turns, on a space with a
-- value that is not zero, exactly when it moves the total by a multiple of four; the field at a corner of the zone
-- steps, in every link field, for a spin rule and an action that pass complex numbers, to the corner's wave on the
-- two parts of the field's own step; the current is the step's response to a link's angle, for the phase and a spin
-- rule whose two parts pass complex numbers and are orthogonal; quarter turns keep whole numbers, the scaled step
-- keeps Gauss's law with a ledger of whole numbers, a torus holds a neutral total where Gauss's law holds on it, and
-- the step keeps a torus's total; the kernel's rule (1 ± σ_a)/2 is a spin rule whose whole numbers stay whole; the
-- walks of the torus a period apart are conjugate with the period on the charge's action, and for an action that is
-- complex-linear each level's fields are in bijection with the same level's fields a period away; on side 6 one
-- quarter turn is told from none by a read blind to the dress, on one hop of the side and on three of the tier's own
-- steps for the gate's two fields, and for a real read blind to the dress, with its derivative in the twist
-- differentiable and the second derivative continuous, the second derivative integrates to zero over a period
-- (CIRISHolon.LinkTurn, CIRISHolon.LinkLedger, CIRISHolon.LinkTwist, CIRISHolon.LinkKernel, CIRISHolon.LinkJoin,
-- and twelve of CIRISHolon.LinkField). 282 names are pinned here, every theorem of these files that a header names
-- among them; the sweep above holds every name.
assert_no_sorry CIRISHolon.LinkField.ramp_dress_period
assert_standard_axioms CIRISHolon.LinkField.ramp_dress_period
assert_no_sorry CIRISHolon.LinkField.phase_period
assert_standard_axioms CIRISHolon.LinkField.phase_period
assert_no_sorry CIRISHolon.LinkField.phase_whole_turns
assert_standard_axioms CIRISHolon.LinkField.phase_whole_turns
assert_no_sorry CIRISHolon.LinkField.removes_uniform_ramp
assert_standard_axioms CIRISHolon.LinkField.removes_uniform_ramp
assert_no_sorry CIRISHolon.LinkField.uniform_removed_only
assert_standard_axioms CIRISHolon.LinkField.uniform_removed_only
assert_no_sorry CIRISHolon.LinkField.phase_period_ne_zero
assert_standard_axioms CIRISHolon.LinkField.phase_period_ne_zero
assert_no_sorry CIRISHolon.LinkField.phase_turns_nothing_only
assert_standard_axioms CIRISHolon.LinkField.phase_turns_nothing_only
assert_no_sorry CIRISHolon.LinkField.phase_period_turns
assert_standard_axioms CIRISHolon.LinkField.phase_period_turns
assert_no_sorry CIRISHolon.LinkField.linkHop_linkHop
assert_standard_axioms CIRISHolon.LinkField.linkHop_linkHop
assert_no_sorry CIRISHolon.LinkField.uniform_removed_only_act
assert_standard_axioms CIRISHolon.LinkField.uniform_removed_only_act
assert_no_sorry CIRISHolon.LinkField.phase_period_charge
assert_standard_axioms CIRISHolon.LinkField.phase_period_charge
assert_no_sorry CIRISHolon.LinkField.phase_period_charge_only
assert_standard_axioms CIRISHolon.LinkField.phase_period_charge_only
assert_no_sorry CIRISHolon.LinkTurn.linkHop_parts
assert_standard_axioms CIRISHolon.LinkTurn.linkHop_parts
assert_no_sorry CIRISHolon.LinkTurn.covariant_carryFwd
assert_standard_axioms CIRISHolon.LinkTurn.covariant_carryFwd
assert_no_sorry CIRISHolon.LinkTurn.covariant_carryBack
assert_standard_axioms CIRISHolon.LinkTurn.covariant_carryBack
assert_no_sorry CIRISHolon.LinkTurn.covariant_comp
assert_standard_axioms CIRISHolon.LinkTurn.covariant_comp
assert_no_sorry CIRISHolon.LinkTurn.covariant_add
assert_standard_axioms CIRISHolon.LinkTurn.covariant_add
assert_no_sorry CIRISHolon.LinkTurn.covariant_sub
assert_standard_axioms CIRISHolon.LinkTurn.covariant_sub
assert_no_sorry CIRISHolon.LinkTurn.covariant_onSite
assert_standard_axioms CIRISHolon.LinkTurn.covariant_onSite
assert_no_sorry CIRISHolon.LinkTurn.covariant_twiceTurn
assert_standard_axioms CIRISHolon.LinkTurn.covariant_twiceTurn
assert_no_sorry CIRISHolon.LinkTurn.turn_off_the_link
assert_standard_axioms CIRISHolon.LinkTurn.turn_off_the_link
assert_no_sorry CIRISHolon.LinkTurn.pure_gauge_beat
assert_standard_axioms CIRISHolon.LinkTurn.pure_gauge_beat
assert_no_sorry CIRISHolon.LinkTurn.covariant_turn
assert_standard_axioms CIRISHolon.LinkTurn.covariant_turn
assert_no_sorry CIRISHolon.LinkTurn.turn_noLinks
assert_standard_axioms CIRISHolon.LinkTurn.turn_noLinks
assert_no_sorry CIRISHolon.LinkTurn.dress_mulVec
assert_standard_axioms CIRISHolon.LinkTurn.dress_mulVec
assert_no_sorry CIRISHolon.LinkTurn.turn_is_gturn_at_twice
assert_standard_axioms CIRISHolon.LinkTurn.turn_is_gturn_at_twice
assert_no_sorry CIRISHolon.LinkTurn.turn_is_gturn_at_once
assert_standard_axioms CIRISHolon.LinkTurn.turn_is_gturn_at_once
assert_no_sorry CIRISHolon.LinkTurn.carryBack_carryFwd
assert_standard_axioms CIRISHolon.LinkTurn.carryBack_carryFwd
assert_no_sorry CIRISHolon.LinkTurn.carryFwd_carryBack
assert_standard_axioms CIRISHolon.LinkTurn.carryFwd_carryBack
assert_no_sorry CIRISHolon.LinkTurn.covariant_id
assert_standard_axioms CIRISHolon.LinkTurn.covariant_id
assert_no_sorry CIRISHolon.LinkTurn.covariant_neg
assert_standard_axioms CIRISHolon.LinkTurn.covariant_neg
assert_no_sorry CIRISHolon.LinkLedger.quarterCharge
assert_standard_axioms CIRISHolon.LinkLedger.quarterCharge
assert_no_sorry CIRISHolon.LinkLedger.quarter_values
assert_standard_axioms CIRISHolon.LinkLedger.quarter_values
assert_no_sorry CIRISHolon.LinkLedger.quarter_period
assert_standard_axioms CIRISHolon.LinkLedger.quarter_period
assert_no_sorry CIRISHolon.LinkLedger.invariant_quarter
assert_standard_axioms CIRISHolon.LinkLedger.invariant_quarter
assert_no_sorry CIRISHolon.LinkLedger.gauss_scale
assert_standard_axioms CIRISHolon.LinkLedger.gauss_scale
assert_no_sorry CIRISHolon.LinkLedger.gauss_kept_scaled
assert_standard_axioms CIRISHolon.LinkLedger.gauss_kept_scaled
assert_no_sorry CIRISHolon.LinkLedger.gauss_zero_kept_scaled
assert_standard_axioms CIRISHolon.LinkLedger.gauss_zero_kept_scaled
assert_no_sorry CIRISHolon.LinkLedger.flux_of_region
assert_standard_axioms CIRISHolon.LinkLedger.flux_of_region
assert_no_sorry CIRISHolon.LinkLedger.charge_of_region
assert_standard_axioms CIRISHolon.LinkLedger.charge_of_region
assert_no_sorry CIRISHolon.LinkLedger.flux_of_union
assert_standard_axioms CIRISHolon.LinkLedger.flux_of_union
assert_no_sorry CIRISHolon.LinkLedger.fluxOut_box
assert_standard_axioms CIRISHolon.LinkLedger.fluxOut_box
assert_no_sorry CIRISHolon.LinkLedger.torus_total_divL
assert_standard_axioms CIRISHolon.LinkLedger.torus_total_divL
assert_no_sorry CIRISHolon.LinkLedger.torus_neutral
assert_standard_axioms CIRISHolon.LinkLedger.torus_neutral
assert_no_sorry CIRISHolon.LinkLedger.mem_leaving
assert_standard_axioms CIRISHolon.LinkLedger.mem_leaving
assert_no_sorry CIRISHolon.LinkLedger.mem_entering
assert_standard_axioms CIRISHolon.LinkLedger.mem_entering
assert_no_sorry CIRISHolon.LinkTwist.torusRun_twist
assert_standard_axioms CIRISHolon.LinkTwist.torusRun_twist
assert_no_sorry CIRISHolon.LinkTwist.torusRun_conj
assert_standard_axioms CIRISHolon.LinkTwist.torusRun_conj
assert_no_sorry CIRISHolon.LinkTwist.twist_read_period
assert_standard_axioms CIRISHolon.LinkTwist.twist_read_period
assert_no_sorry CIRISHolon.LinkTwist.twist_sum_zero
assert_standard_axioms CIRISHolon.LinkTwist.twist_sum_zero
assert_no_sorry CIRISHolon.LinkTwist.conj_iterate_id
assert_standard_axioms CIRISHolon.LinkTwist.conj_iterate_id
assert_no_sorry CIRISHolon.LinkTwist.dressBlind_returns
assert_standard_axioms CIRISHolon.LinkTwist.dressBlind_returns
assert_no_sorry CIRISHolon.LinkTwist.torus_return_period
assert_standard_axioms CIRISHolon.LinkTwist.torus_return_period
assert_no_sorry CIRISHolon.LinkTwist.dressBlind_returnsAt
assert_standard_axioms CIRISHolon.LinkTwist.dressBlind_returnsAt
assert_no_sorry CIRISHolon.LinkTwist.returns_twist_sum_zero
assert_standard_axioms CIRISHolon.LinkTwist.returns_twist_sum_zero
assert_no_sorry CIRISHolon.LinkTwist.phase_twist_turns_nothing
assert_standard_axioms CIRISHolon.LinkTwist.phase_twist_turns_nothing
assert_no_sorry CIRISHolon.LinkTwist.phase_twist_period
assert_standard_axioms CIRISHolon.LinkTwist.phase_twist_period
assert_no_sorry CIRISHolon.LinkTwist.phase_twist_periodic
assert_standard_axioms CIRISHolon.LinkTwist.phase_twist_periodic
assert_no_sorry CIRISHolon.LinkTwist.curvature_average_zero
assert_standard_axioms CIRISHolon.LinkTwist.curvature_average_zero
assert_no_sorry CIRISHolon.LinkTwist.phase_curvature_average_zero
assert_standard_axioms CIRISHolon.LinkTwist.phase_curvature_average_zero
assert_no_sorry CIRISHolon.LinkTwist.twist_levels
assert_standard_axioms CIRISHolon.LinkTwist.twist_levels
assert_no_sorry CIRISHolon.LinkTwist.dressBlind_levels
assert_standard_axioms CIRISHolon.LinkTwist.dressBlind_levels
assert_no_sorry CIRISHolon.LinkTwist.levels_twist_period
assert_standard_axioms CIRISHolon.LinkTwist.levels_twist_period
assert_no_sorry CIRISHolon.LinkTwist.twistLevelEquiv
assert_standard_axioms CIRISHolon.LinkTwist.twistLevelEquiv
assert_no_sorry CIRISHolon.LinkTwist.twistLevelEquiv_apply
assert_standard_axioms CIRISHolon.LinkTwist.twistLevelEquiv_apply
assert_no_sorry CIRISHolon.LinkTwist.curvature_average_cos
assert_standard_axioms CIRISHolon.LinkTwist.curvature_average_cos
assert_no_sorry CIRISHolon.LinkTwist.torusDress_add_val
assert_standard_axioms CIRISHolon.LinkTwist.torusDress_add_val
assert_no_sorry CIRISHolon.LinkTwist.dressBlind_ofLevels
assert_standard_axioms CIRISHolon.LinkTwist.dressBlind_ofLevels
assert_no_sorry CIRISHolon.LinkKernel.pauli
assert_standard_axioms CIRISHolon.LinkKernel.pauli
assert_no_sorry CIRISHolon.LinkKernel.orth_pauli
assert_standard_axioms CIRISHolon.LinkKernel.orth_pauli
assert_no_sorry CIRISHolon.LinkKernel.pauli_splits
assert_standard_axioms CIRISHolon.LinkKernel.pauli_splits
assert_no_sorry CIRISHolon.LinkKernel.two_half_x
assert_standard_axioms CIRISHolon.LinkKernel.two_half_x
assert_no_sorry CIRISHolon.LinkKernel.two_half_y
assert_standard_axioms CIRISHolon.LinkKernel.two_half_y
assert_no_sorry CIRISHolon.LinkKernel.half_z
assert_standard_axioms CIRISHolon.LinkKernel.half_z
assert_no_sorry CIRISHolon.LinkKernel.deposit_x
assert_standard_axioms CIRISHolon.LinkKernel.deposit_x
assert_no_sorry CIRISHolon.LinkKernel.deposit_y
assert_standard_axioms CIRISHolon.LinkKernel.deposit_y
assert_no_sorry CIRISHolon.LinkKernel.deposit_z
assert_standard_axioms CIRISHolon.LinkKernel.deposit_z
assert_no_sorry CIRISHolon.LinkKernel.whole_step_xy
assert_standard_axioms CIRISHolon.LinkKernel.whole_step_xy
assert_no_sorry CIRISHolon.LinkKernel.whole_step_z
assert_standard_axioms CIRISHolon.LinkKernel.whole_step_z
assert_no_sorry CIRISHolon.LinkKernel.whole_words_xy
assert_standard_axioms CIRISHolon.LinkKernel.whole_words_xy
assert_no_sorry CIRISHolon.LinkKernel.whole_words_z
assert_standard_axioms CIRISHolon.LinkKernel.whole_words_z
assert_no_sorry CIRISHolon.LinkKernel.kernel_gauss_doubled
assert_standard_axioms CIRISHolon.LinkKernel.kernel_gauss_doubled
assert_no_sorry CIRISHolon.LinkKernel.kernel_gauss_plain
assert_standard_axioms CIRISHolon.LinkKernel.kernel_gauss_plain
assert_no_sorry CIRISHolon.LinkKernel.onTorus_linkHop_links
assert_standard_axioms CIRISHolon.LinkKernel.onTorus_linkHop_links
assert_no_sorry CIRISHolon.LinkKernel.onTorus_linkRun_links
assert_standard_axioms CIRISHolon.LinkKernel.onTorus_linkRun_links
assert_no_sorry CIRISHolon.LinkKernel.current_onTorus
assert_standard_axioms CIRISHolon.LinkKernel.current_onTorus
assert_no_sorry CIRISHolon.LinkKernel.ledger_onTorus
assert_standard_axioms CIRISHolon.LinkKernel.ledger_onTorus
assert_no_sorry CIRISHolon.LinkKernel.I_zpow_eq_one_iff
assert_standard_axioms CIRISHolon.LinkKernel.I_zpow_eq_one_iff
assert_no_sorry CIRISHolon.LinkKernel.quarter_ramp_onTorus
assert_standard_axioms CIRISHolon.LinkKernel.quarter_ramp_onTorus
assert_no_sorry CIRISHolon.LinkKernel.quarter_ramp_only
assert_standard_axioms CIRISHolon.LinkKernel.quarter_ramp_only
assert_no_sorry CIRISHolon.LinkKernel.quarter_turns_nothing
assert_standard_axioms CIRISHolon.LinkKernel.quarter_turns_nothing
assert_no_sorry CIRISHolon.LinkKernel.quarter_turns_nothing_only
assert_standard_axioms CIRISHolon.LinkKernel.quarter_turns_nothing_only
assert_no_sorry CIRISHolon.LinkKernel.kernel_twist_period
assert_standard_axioms CIRISHolon.LinkKernel.kernel_twist_period
assert_no_sorry CIRISHolon.LinkKernel.kernel_twist_sum_zero
assert_standard_axioms CIRISHolon.LinkKernel.kernel_twist_sum_zero
assert_no_sorry CIRISHolon.LinkKernel.twist_side_six
assert_standard_axioms CIRISHolon.LinkKernel.twist_side_six
assert_no_sorry CIRISHolon.LinkKernel.twist_side_four_n
assert_standard_axioms CIRISHolon.LinkKernel.twist_side_four_n
assert_no_sorry CIRISHolon.LinkKernel.words_turn_nothing_iff
assert_standard_axioms CIRISHolon.LinkKernel.words_turn_nothing_iff
assert_no_sorry CIRISHolon.LinkKernel.words_twist_period
assert_standard_axioms CIRISHolon.LinkKernel.words_twist_period
assert_no_sorry CIRISHolon.LinkKernel.twist_gate_side_six
assert_standard_axioms CIRISHolon.LinkKernel.twist_gate_side_six
assert_no_sorry CIRISHolon.LinkKernel.side_six_even_read
assert_standard_axioms CIRISHolon.LinkKernel.side_six_even_read
assert_no_sorry CIRISHolon.LinkKernel.side_six_two_passes
assert_standard_axioms CIRISHolon.LinkKernel.side_six_two_passes
assert_no_sorry CIRISHolon.LinkKernel.kernel_linear_is_number
assert_standard_axioms CIRISHolon.LinkKernel.kernel_linear_is_number
assert_no_sorry CIRISHolon.LinkKernel.kernel_additive_passes_I
assert_standard_axioms CIRISHolon.LinkKernel.kernel_additive_passes_I
assert_no_sorry CIRISHolon.LinkKernel.wholeR_deposit_xy
assert_standard_axioms CIRISHolon.LinkKernel.wholeR_deposit_xy
assert_no_sorry CIRISHolon.LinkKernel.wholeR_deposit_z
assert_standard_axioms CIRISHolon.LinkKernel.wholeR_deposit_z
assert_no_sorry CIRISHolon.LinkKernel.deposit_half
assert_standard_axioms CIRISHolon.LinkKernel.deposit_half
assert_no_sorry CIRISHolon.LinkKernel.whole_ledger_xy
assert_standard_axioms CIRISHolon.LinkKernel.whole_ledger_xy
assert_no_sorry CIRISHolon.LinkKernel.whole_ledger_z
assert_standard_axioms CIRISHolon.LinkKernel.whole_ledger_z
assert_no_sorry CIRISHolon.LinkKernel.kernel_torus_neutral
assert_standard_axioms CIRISHolon.LinkKernel.kernel_torus_neutral
assert_no_sorry CIRISHolon.LinkKernel.quarter_removed_only
assert_standard_axioms CIRISHolon.LinkKernel.quarter_removed_only
assert_no_sorry CIRISHolon.LinkKernel.torus_side_hop
assert_standard_axioms CIRISHolon.LinkKernel.torus_side_hop
assert_no_sorry CIRISHolon.LinkKernel.side_six_returns_zero
assert_standard_axioms CIRISHolon.LinkKernel.side_six_returns_zero
assert_no_sorry CIRISHolon.LinkKernel.side_six_returns_one
assert_standard_axioms CIRISHolon.LinkKernel.side_six_returns_one
assert_no_sorry CIRISHolon.LinkKernel.side_six_returns_two
assert_standard_axioms CIRISHolon.LinkKernel.side_six_returns_two
assert_no_sorry CIRISHolon.LinkKernel.twist_one_differs_side_six
assert_standard_axioms CIRISHolon.LinkKernel.twist_one_differs_side_six
assert_no_sorry CIRISHolon.LinkKernel.twist_gate_differs_side_six
assert_standard_axioms CIRISHolon.LinkKernel.twist_gate_differs_side_six
assert_no_sorry CIRISHolon.LinkKernel.gate_six_returns_two
assert_standard_axioms CIRISHolon.LinkKernel.gate_six_returns_two
assert_no_sorry CIRISHolon.LinkKernel.torusRun_three_twos
assert_standard_axioms CIRISHolon.LinkKernel.torusRun_three_twos
assert_no_sorry CIRISHolon.LinkKernel.gate_round_none
assert_standard_axioms CIRISHolon.LinkKernel.gate_round_none
assert_no_sorry CIRISHolon.LinkKernel.gate_round_one
assert_standard_axioms CIRISHolon.LinkKernel.gate_round_one
assert_no_sorry CIRISHolon.LinkKernel.gate_round_two
assert_standard_axioms CIRISHolon.LinkKernel.gate_round_two
assert_no_sorry CIRISHolon.LinkKernel.gate_round_three
assert_standard_axioms CIRISHolon.LinkKernel.gate_round_three
assert_no_sorry CIRISHolon.LinkKernel.gate_round_differs
assert_standard_axioms CIRISHolon.LinkKernel.gate_round_differs
assert_no_sorry CIRISHolon.LinkKernel.torus_total_linkHop
assert_standard_axioms CIRISHolon.LinkKernel.torus_total_linkHop
assert_no_sorry CIRISHolon.LinkKernel.torus_total_linkRun
assert_standard_axioms CIRISHolon.LinkKernel.torus_total_linkRun
assert_no_sorry CIRISHolon.LinkKernel.quarter_removed_only_act
assert_standard_axioms CIRISHolon.LinkKernel.quarter_removed_only_act
assert_no_sorry CIRISHolon.LinkKernel.four_turns_only
assert_standard_axioms CIRISHolon.LinkKernel.four_turns_only
assert_no_sorry CIRISHolon.LinkKernel.levelRead_blind
assert_standard_axioms CIRISHolon.LinkKernel.levelRead_blind
assert_no_sorry CIRISHolon.LinkKernel.levelRead_side_hop
assert_standard_axioms CIRISHolon.LinkKernel.levelRead_side_hop
assert_no_sorry CIRISHolon.LinkKernel.twist_curvature_at_levelRead
assert_standard_axioms CIRISHolon.LinkKernel.twist_curvature_at_levelRead
assert_no_sorry CIRISHolon.LinkKernel.side_six_returns_iff
assert_standard_axioms CIRISHolon.LinkKernel.side_six_returns_iff
assert_no_sorry CIRISHolon.LinkKernel.three_stored_steps
assert_standard_axioms CIRISHolon.LinkKernel.three_stored_steps
assert_no_sorry CIRISHolon.LinkKernel.gate_stored_none
assert_standard_axioms CIRISHolon.LinkKernel.gate_stored_none
assert_no_sorry CIRISHolon.LinkKernel.gate_stored_one
assert_standard_axioms CIRISHolon.LinkKernel.gate_stored_one
assert_no_sorry CIRISHolon.LinkKernel.gate_stored_two
assert_standard_axioms CIRISHolon.LinkKernel.gate_stored_two
assert_no_sorry CIRISHolon.LinkKernel.gate_stored_three
assert_standard_axioms CIRISHolon.LinkKernel.gate_stored_three
assert_no_sorry CIRISHolon.LinkKernel.conjC2_not_passes
assert_standard_axioms CIRISHolon.LinkKernel.conjC2_not_passes
assert_no_sorry CIRISHolon.LinkKernel.kernel_real_linear_is_number
assert_standard_axioms CIRISHolon.LinkKernel.kernel_real_linear_is_number
assert_no_sorry CIRISHolon.LinkKernel.bent_not_ramp
assert_standard_axioms CIRISHolon.LinkKernel.bent_not_ramp
assert_no_sorry CIRISHolon.LinkKernel.bent_onTorus
assert_standard_axioms CIRISHolon.LinkKernel.bent_onTorus
assert_no_sorry CIRISHolon.LinkKernel.bent_dress
assert_standard_axioms CIRISHolon.LinkKernel.bent_dress
assert_no_sorry CIRISHolon.LinkKernel.bent_only
assert_standard_axioms CIRISHolon.LinkKernel.bent_only
assert_no_sorry CIRISHolon.LinkKernel.word_returns_iff
assert_standard_axioms CIRISHolon.LinkKernel.word_returns_iff
assert_no_sorry CIRISHolon.LinkKernel.four_turns_not_off
assert_standard_axioms CIRISHolon.LinkKernel.four_turns_not_off
assert_no_sorry CIRISHolon.LinkKernel.four_turns_turn_nothing
assert_standard_axioms CIRISHolon.LinkKernel.four_turns_turn_nothing
assert_no_sorry CIRISHolon.LinkKernel.bent_turn_nothing
assert_standard_axioms CIRISHolon.LinkKernel.bent_turn_nothing
assert_no_sorry CIRISHolon.LinkKernel.bent_not_off
assert_standard_axioms CIRISHolon.LinkKernel.bent_not_off
assert_no_sorry CIRISHolon.LinkKernel.gate_six_returns_zero
assert_standard_axioms CIRISHolon.LinkKernel.gate_six_returns_zero
assert_no_sorry CIRISHolon.LinkKernel.gate_six_returns_one
assert_standard_axioms CIRISHolon.LinkKernel.gate_six_returns_one
assert_no_sorry CIRISHolon.LinkKernel.side_six_neg
assert_standard_axioms CIRISHolon.LinkKernel.side_six_neg
assert_no_sorry CIRISHolon.LinkKernel.torus_side_hop_id
assert_standard_axioms CIRISHolon.LinkKernel.torus_side_hop_id
assert_no_sorry CIRISHolon.LinkKernel.twistRead_eq
assert_standard_axioms CIRISHolon.LinkKernel.twistRead_eq
assert_no_sorry CIRISHolon.LinkKernel.pauliSig_xyz
assert_standard_axioms CIRISHolon.LinkKernel.pauliSig_xyz
assert_no_sorry CIRISHolon.LinkJoin.scaled
assert_standard_axioms CIRISHolon.LinkJoin.scaled
assert_no_sorry CIRISHolon.LinkJoin.pairing_bump
assert_standard_axioms CIRISHolon.LinkJoin.pairing_bump
assert_no_sorry CIRISHolon.LinkJoin.pairing_fluxString
assert_standard_axioms CIRISHolon.LinkJoin.pairing_fluxString
assert_no_sorry CIRISHolon.LinkJoin.pairing_gauge
assert_standard_axioms CIRISHolon.LinkJoin.pairing_gauge
assert_no_sorry CIRISHolon.LinkJoin.fluxHop_wave
assert_standard_axioms CIRISHolon.LinkJoin.fluxHop_wave
assert_no_sorry CIRISHolon.LinkJoin.fluxRun_wave
assert_standard_axioms CIRISHolon.LinkJoin.fluxRun_wave
assert_no_sorry CIRISHolon.LinkJoin.gauge_is_gaussMul
assert_standard_axioms CIRISHolon.LinkJoin.gauge_is_gaussMul
assert_no_sorry CIRISHolon.LinkJoin.gauss_generates_gauge
assert_standard_axioms CIRISHolon.LinkJoin.gauss_generates_gauge
assert_no_sorry CIRISHolon.LinkJoin.fluxCarryFwd_gaussMul
assert_standard_axioms CIRISHolon.LinkJoin.fluxCarryFwd_gaussMul
assert_no_sorry CIRISHolon.LinkJoin.fluxCarryBack_gaussMul
assert_standard_axioms CIRISHolon.LinkJoin.fluxCarryBack_gaussMul
assert_no_sorry CIRISHolon.LinkJoin.fluxTwiceTurn_gaussMul
assert_standard_axioms CIRISHolon.LinkJoin.fluxTwiceTurn_gaussMul
assert_no_sorry CIRISHolon.LinkJoin.fluxMoves_gaussMul
assert_standard_axioms CIRISHolon.LinkJoin.fluxMoves_gaussMul
assert_no_sorry CIRISHolon.LinkJoin.fluxBeatRead_gaussMul
assert_standard_axioms CIRISHolon.LinkJoin.fluxBeatRead_gaussMul
assert_no_sorry CIRISHolon.LinkJoin.fluxCarryFwd_wave
assert_standard_axioms CIRISHolon.LinkJoin.fluxCarryFwd_wave
assert_no_sorry CIRISHolon.LinkJoin.fluxCarryBack_wave
assert_standard_axioms CIRISHolon.LinkJoin.fluxCarryBack_wave
assert_no_sorry CIRISHolon.LinkJoin.fluxTwiceTurn_wave
assert_standard_axioms CIRISHolon.LinkJoin.fluxTwiceTurn_wave
assert_no_sorry CIRISHolon.LinkJoin.pairSector_shared
assert_standard_axioms CIRISHolon.LinkJoin.pairSector_shared
assert_no_sorry CIRISHolon.LinkJoin.labelHop1_mul
assert_standard_axioms CIRISHolon.LinkJoin.labelHop1_mul
assert_no_sorry CIRISHolon.LinkJoin.labelHop2_mul
assert_standard_axioms CIRISHolon.LinkJoin.labelHop2_mul
assert_no_sorry CIRISHolon.LinkJoin.labelContact_commutes_iff
assert_standard_axioms CIRISHolon.LinkJoin.labelContact_commutes_iff
assert_no_sorry CIRISHolon.LinkJoin.relabel_keepsTotal
assert_standard_axioms CIRISHolon.LinkJoin.relabel_keepsTotal
assert_no_sorry CIRISHolon.LinkJoin.relabel_keepsTotal_iff
assert_standard_axioms CIRISHolon.LinkJoin.relabel_keepsTotal_iff
assert_no_sorry CIRISHolon.LinkJoin.swap_keepsTotal
assert_standard_axioms CIRISHolon.LinkJoin.swap_keepsTotal
assert_no_sorry CIRISHolon.LinkJoin.labelBeat_commutes_gauss
assert_standard_axioms CIRISHolon.LinkJoin.labelBeat_commutes_gauss
assert_no_sorry CIRISHolon.LinkJoin.linkHop_corner
assert_standard_axioms CIRISHolon.LinkJoin.linkHop_corner
assert_no_sorry CIRISHolon.LinkJoin.gaugeField_corner
assert_standard_axioms CIRISHolon.LinkJoin.gaugeField_corner
assert_no_sorry CIRISHolon.LinkJoin.cornerSign_move
assert_standard_axioms CIRISHolon.LinkJoin.cornerSign_move
assert_no_sorry CIRISHolon.LinkJoin.corner_step
assert_standard_axioms CIRISHolon.LinkJoin.corner_step
assert_no_sorry CIRISHolon.LinkJoin.links_needed_back
assert_standard_axioms CIRISHolon.LinkJoin.links_needed_back
assert_no_sorry CIRISHolon.LinkJoin.links_needed_both
assert_standard_axioms CIRISHolon.LinkJoin.links_needed_both
assert_no_sorry CIRISHolon.LinkJoin.current_is_response
assert_standard_axioms CIRISHolon.LinkJoin.current_is_response
assert_no_sorry CIRISHolon.LinkJoin.pair_ward_density
assert_standard_axioms CIRISHolon.LinkJoin.pair_ward_density
assert_no_sorry CIRISHolon.LinkJoin.bare_pair_sector
assert_standard_axioms CIRISHolon.LinkJoin.bare_pair_sector
assert_no_sorry CIRISHolon.LinkJoin.ampere_gauge
assert_standard_axioms CIRISHolon.LinkJoin.ampere_gauge
assert_no_sorry CIRISHolon.LinkJoin.faraday_gauge
assert_standard_axioms CIRISHolon.LinkJoin.faraday_gauge
assert_no_sorry CIRISHolon.LinkJoin.reset_keeps_gauss
assert_standard_axioms CIRISHolon.LinkJoin.reset_keeps_gauss
assert_no_sorry CIRISHolon.LinkJoin.reset_not_covariant
assert_standard_axioms CIRISHolon.LinkJoin.reset_not_covariant
assert_no_sorry CIRISHolon.LinkJoin.relabel_passes_quarter_iff
assert_standard_axioms CIRISHolon.LinkJoin.relabel_passes_quarter_iff
assert_no_sorry CIRISHolon.LinkJoin.smul_I_commutes_kernel
assert_standard_axioms CIRISHolon.LinkJoin.smul_I_commutes_kernel
assert_no_sorry CIRISHolon.LinkJoin.relabel_keepsPair_iff
assert_standard_axioms CIRISHolon.LinkJoin.relabel_keepsPair_iff
assert_no_sorry CIRISHolon.LinkJoin.relabel_keepsPair_faithful
assert_standard_axioms CIRISHolon.LinkJoin.relabel_keepsPair_faithful
assert_no_sorry CIRISHolon.LinkJoin.relabel_keepsPair_phase
assert_standard_axioms CIRISHolon.LinkJoin.relabel_keepsPair_phase
assert_no_sorry CIRISHolon.LinkJoin.gaussTurn_period
assert_standard_axioms CIRISHolon.LinkJoin.gaussTurn_period
assert_no_sorry CIRISHolon.LinkJoin.relabel_passes_period
assert_standard_axioms CIRISHolon.LinkJoin.relabel_passes_period
assert_no_sorry CIRISHolon.LinkJoin.fourSwap_not_keepsTotal
assert_standard_axioms CIRISHolon.LinkJoin.fourSwap_not_keepsTotal
assert_no_sorry CIRISHolon.LinkJoin.fourSwap_passes_quarter
assert_standard_axioms CIRISHolon.LinkJoin.fourSwap_passes_quarter
assert_no_sorry CIRISHolon.LinkJoin.fourSwap_sector_ne
assert_standard_axioms CIRISHolon.LinkJoin.fourSwap_sector_ne
assert_no_sorry CIRISHolon.LinkJoin.fourSwap_keepsPair
assert_standard_axioms CIRISHolon.LinkJoin.fourSwap_keepsPair
assert_no_sorry CIRISHolon.LinkJoin.pairing_add_fin
assert_standard_axioms CIRISHolon.LinkJoin.pairing_add_fin
assert_no_sorry CIRISHolon.LinkJoin.gaussAngle_add
assert_standard_axioms CIRISHolon.LinkJoin.gaussAngle_add
assert_no_sorry CIRISHolon.LinkJoin.gaussMul_gaussAngle_add
assert_standard_axioms CIRISHolon.LinkJoin.gaussMul_gaussAngle_add
assert_no_sorry CIRISHolon.LinkJoin.fluxHop_gaussAngle
assert_standard_axioms CIRISHolon.LinkJoin.fluxHop_gaussAngle
assert_no_sorry CIRISHolon.LinkJoin.fluxTwiceTurn_const
assert_standard_axioms CIRISHolon.LinkJoin.fluxTwiceTurn_const
assert_no_sorry CIRISHolon.LinkJoin.fluxAdd_gaussMul
assert_standard_axioms CIRISHolon.LinkJoin.fluxAdd_gaussMul
assert_no_sorry CIRISHolon.LinkJoin.fluxSub_gaussMul
assert_standard_axioms CIRISHolon.LinkJoin.fluxSub_gaussMul
assert_no_sorry CIRISHolon.LinkJoin.fluxShare_gaussMul
assert_standard_axioms CIRISHolon.LinkJoin.fluxShare_gaussMul
assert_no_sorry CIRISHolon.LinkJoin.fluxRead_wave
assert_standard_axioms CIRISHolon.LinkJoin.fluxRead_wave
assert_no_sorry CIRISHolon.LinkJoin.fluxShare_wave
assert_standard_axioms CIRISHolon.LinkJoin.fluxShare_wave
assert_no_sorry CIRISHolon.LinkJoin.fluxStepRead_wave
assert_standard_axioms CIRISHolon.LinkJoin.fluxStepRead_wave
assert_no_sorry CIRISHolon.LinkJoin.fluxBeatRead_wave
assert_standard_axioms CIRISHolon.LinkJoin.fluxBeatRead_wave
assert_no_sorry CIRISHolon.LinkJoin.labelContact_commutes_of
assert_standard_axioms CIRISHolon.LinkJoin.labelContact_commutes_of
assert_no_sorry CIRISHolon.LinkJoin.commutesAt_of_labelContact
assert_standard_axioms CIRISHolon.LinkJoin.commutesAt_of_labelContact
assert_no_sorry CIRISHolon.LinkJoin.keepsTotal_of_commutes
assert_standard_axioms CIRISHolon.LinkJoin.keepsTotal_of_commutes
assert_no_sorry CIRISHolon.LinkJoin.commutes_of_keepsTotal
assert_standard_axioms CIRISHolon.LinkJoin.commutes_of_keepsTotal
assert_no_sorry CIRISHolon.LinkJoin.smul_keepsTotal
assert_standard_axioms CIRISHolon.LinkJoin.smul_keepsTotal
assert_no_sorry CIRISHolon.LinkJoin.add_keepsTotal
assert_standard_axioms CIRISHolon.LinkJoin.add_keepsTotal
assert_no_sorry CIRISHolon.LinkJoin.exchange_keepsTotal
assert_standard_axioms CIRISHolon.LinkJoin.exchange_keepsTotal
assert_no_sorry CIRISHolon.LinkJoin.exchange_commutesAt
assert_standard_axioms CIRISHolon.LinkJoin.exchange_commutesAt
assert_no_sorry CIRISHolon.LinkJoin.smul_I_not_commutes_conj
assert_standard_axioms CIRISHolon.LinkJoin.smul_I_not_commutes_conj
assert_no_sorry CIRISHolon.LinkJoin.labelBeat_commutes_scalar
assert_standard_axioms CIRISHolon.LinkJoin.labelBeat_commutes_scalar
assert_no_sorry CIRISHolon.LinkJoin.linkHop_pattern
assert_standard_axioms CIRISHolon.LinkJoin.linkHop_pattern
assert_no_sorry CIRISHolon.LinkJoin.gaugeField_pattern
assert_standard_axioms CIRISHolon.LinkJoin.gaugeField_pattern
assert_no_sorry CIRISHolon.LinkJoin.cornerWave_move
assert_standard_axioms CIRISHolon.LinkJoin.cornerWave_move
assert_no_sorry CIRISHolon.LinkJoin.cornerWave_step
assert_standard_axioms CIRISHolon.LinkJoin.cornerWave_step
assert_no_sorry CIRISHolon.LinkJoin.cornerWave_step_cell
assert_standard_axioms CIRISHolon.LinkJoin.cornerWave_step_cell
assert_no_sorry CIRISHolon.LinkJoin.cornerWave_step_half
assert_standard_axioms CIRISHolon.LinkJoin.cornerWave_step_half
assert_no_sorry CIRISHolon.LinkJoin.cornerWave_eq_exp
assert_standard_axioms CIRISHolon.LinkJoin.cornerWave_eq_exp
assert_no_sorry CIRISHolon.LinkJoin.cornerSign_cells
assert_standard_axioms CIRISHolon.LinkJoin.cornerSign_cells
assert_no_sorry CIRISHolon.LinkJoin.cornerSign_eq_sq
assert_standard_axioms CIRISHolon.LinkJoin.cornerSign_eq_sq
assert_no_sorry CIRISHolon.LinkJoin.current_counts_turns
assert_standard_axioms CIRISHolon.LinkJoin.current_counts_turns
assert_no_sorry CIRISHolon.LinkJoin.overlap_turns
assert_standard_axioms CIRISHolon.LinkJoin.overlap_turns
assert_no_sorry CIRISHolon.LinkJoin.overlap_im
assert_standard_axioms CIRISHolon.LinkJoin.overlap_im
assert_no_sorry CIRISHolon.LinkJoin.current_is_derivative
assert_standard_axioms CIRISHolon.LinkJoin.current_is_derivative
assert_no_sorry CIRISHolon.LinkJoin.ampere_gauge_iff
assert_standard_axioms CIRISHolon.LinkJoin.ampere_gauge_iff
assert_no_sorry CIRISHolon.LinkJoin.faraday_gauge_iff
assert_standard_axioms CIRISHolon.LinkJoin.faraday_gauge_iff
assert_no_sorry CIRISHolon.LinkJoin.reset_not_covariant_at
assert_standard_axioms CIRISHolon.LinkJoin.reset_not_covariant_at
assert_no_sorry CIRISHolon.LinkJoin.reset_orbit_only
assert_standard_axioms CIRISHolon.LinkJoin.reset_orbit_only
assert_no_sorry CIRISHolon.LinkJoin.exchange_keepsPair
assert_standard_axioms CIRISHolon.LinkJoin.exchange_keepsPair
assert_no_sorry CIRISHolon.LinkJoin.overlap_im_off
assert_standard_axioms CIRISHolon.LinkJoin.overlap_im_off
assert_no_sorry CIRISHolon.LinkJoin.ampere_symmetric_passes
assert_standard_axioms CIRISHolon.LinkJoin.ampere_symmetric_passes
assert_no_sorry CIRISHolon.LinkJoin.fluxHop_wave_fin
assert_standard_axioms CIRISHolon.LinkJoin.fluxHop_wave_fin
assert_no_sorry CIRISHolon.LinkJoin.fluxRun_wave_fin
assert_standard_axioms CIRISHolon.LinkJoin.fluxRun_wave_fin
assert_no_sorry CIRISHolon.LinkJoin.pairing_gauge_fin
assert_standard_axioms CIRISHolon.LinkJoin.pairing_gauge_fin
assert_no_sorry CIRISHolon.LinkJoin.gauge_is_gaussMul_fin
assert_standard_axioms CIRISHolon.LinkJoin.gauge_is_gaussMul_fin
assert_no_sorry CIRISHolon.LinkJoin.gauss_generates_gauge_fin
assert_standard_axioms CIRISHolon.LinkJoin.gauss_generates_gauge_fin
assert_no_sorry CIRISHolon.LinkJoin.labelContact_commutes_iff_commutesAt
assert_standard_axioms CIRISHolon.LinkJoin.labelContact_commutes_iff_commutesAt
assert_no_sorry CIRISHolon.LinkJoin.reset_no_mend
assert_standard_axioms CIRISHolon.LinkJoin.reset_no_mend
assert_no_sorry CIRISHolon.LinkJoin.cornerSign_eq_exp
assert_standard_axioms CIRISHolon.LinkJoin.cornerSign_eq_exp
assert_no_sorry CIRISHolon.LinkJoin.linkShare_turn
assert_standard_axioms CIRISHolon.LinkJoin.linkShare_turn
assert_no_sorry CIRISHolon.LinkJoin.reset_mend_iff
assert_standard_axioms CIRISHolon.LinkJoin.reset_mend_iff
assert_no_sorry CIRISHolon.LinkJoin.const_of_links
assert_standard_axioms CIRISHolon.LinkJoin.const_of_links
assert_no_sorry CIRISHolon.LinkJoin.relabel_keepsPair_quarter_iff
assert_standard_axioms CIRISHolon.LinkJoin.relabel_keepsPair_quarter_iff
assert_no_sorry CIRISHolon.LinkJoin.relabel_covariant_quarter_iff
assert_standard_axioms CIRISHolon.LinkJoin.relabel_covariant_quarter_iff
assert_no_sorry CIRISHolon.LinkJoin.pair_gauge_is_labelMul
assert_standard_axioms CIRISHolon.LinkJoin.pair_gauge_is_labelMul
assert_no_sorry CIRISHolon.LinkJoin.pair_gauge_is_labelMul_fin
assert_standard_axioms CIRISHolon.LinkJoin.pair_gauge_is_labelMul_fin
assert_no_sorry CIRISHolon.LinkJoin.relabel_passes_iff
assert_standard_axioms CIRISHolon.LinkJoin.relabel_passes_iff
assert_no_sorry CIRISHolon.LinkJoin.relabel_passes_fin_iff
assert_standard_axioms CIRISHolon.LinkJoin.relabel_passes_fin_iff
assert_no_sorry CIRISHolon.LinkJoin.relabel_passes_all_iff
assert_standard_axioms CIRISHolon.LinkJoin.relabel_passes_all_iff
assert_no_sorry CIRISHolon.LinkJoin.relabel_passes_quarter_fin_iff
assert_standard_axioms CIRISHolon.LinkJoin.relabel_passes_quarter_fin_iff
assert_no_sorry CIRISHolon.LinkJoin.relabel_passes_quarter_all_iff
assert_standard_axioms CIRISHolon.LinkJoin.relabel_passes_quarter_all_iff
assert_no_sorry CIRISHolon.LinkJoin.gaussTurn_congr
assert_standard_axioms CIRISHolon.LinkJoin.gaussTurn_congr
assert_no_sorry CIRISHolon.LinkJoin.sites_alone_fail
assert_standard_axioms CIRISHolon.LinkJoin.sites_alone_fail
assert_no_sorry CIRISHolon.LinkJoin.sites_alone_pass_four
assert_standard_axioms CIRISHolon.LinkJoin.sites_alone_pass_four
assert_no_sorry CIRISHolon.LinkJoin.ampere_symmetric_id
assert_standard_axioms CIRISHolon.LinkJoin.ampere_symmetric_id
assert_no_sorry CIRISHolon.LinkJoin.ampere_change_symmetric_passes
assert_standard_axioms CIRISHolon.LinkJoin.ampere_change_symmetric_passes
assert_no_sorry CIRISHolon.LinkJoin.faceRule_moves
assert_standard_axioms CIRISHolon.LinkJoin.faceRule_moves
assert_no_sorry CIRISHolon.LinkJoin.faceRule_passes
assert_standard_axioms CIRISHolon.LinkJoin.faceRule_passes
assert_no_sorry CIRISHolon.LinkJoin.seeRule_sees
assert_standard_axioms CIRISHolon.LinkJoin.seeRule_sees
assert_no_sorry CIRISHolon.LinkJoin.seeRule_moves
assert_standard_axioms CIRISHolon.LinkJoin.seeRule_moves
assert_no_sorry CIRISHolon.LinkJoin.seeRule_passes
assert_standard_axioms CIRISHolon.LinkJoin.seeRule_passes
assert_no_sorry CIRISHolon.LinkJoin.gaussMul_gaussAngle_add_fin
assert_standard_axioms CIRISHolon.LinkJoin.gaussMul_gaussAngle_add_fin
assert_no_sorry CIRISHolon.LinkJoin.covariant_share
assert_standard_axioms CIRISHolon.LinkJoin.covariant_share
assert_no_sorry CIRISHolon.LinkJoin.covariant_stepRead
assert_standard_axioms CIRISHolon.LinkJoin.covariant_stepRead
assert_no_sorry CIRISHolon.LinkJoin.beatRead_gauge
assert_standard_axioms CIRISHolon.LinkJoin.beatRead_gauge
assert_no_sorry CIRISHolon.LinkJoin.fluxShare_wave_fin
assert_standard_axioms CIRISHolon.LinkJoin.fluxShare_wave_fin
assert_no_sorry CIRISHolon.LinkJoin.fluxStepRead_wave_fin
assert_standard_axioms CIRISHolon.LinkJoin.fluxStepRead_wave_fin
assert_no_sorry CIRISHolon.LinkJoin.fluxBeatRead_wave_fin
assert_standard_axioms CIRISHolon.LinkJoin.fluxBeatRead_wave_fin
assert_no_sorry CIRISHolon.LinkJoin.phaseCharge_faithful
assert_standard_axioms CIRISHolon.LinkJoin.phaseCharge_faithful
assert_no_sorry CIRISHolon.LinkJoin.four_ramp_differs
assert_standard_axioms CIRISHolon.LinkJoin.four_ramp_differs
-- The filled sea in a field on the links (CIRISHolon.LinkSea): the torus's fields as a space, and a sum over the
-- levels that a linear change of the fields leaves alone; the beat with its on-site reads in any link field with the
-- torus's period, a linear map there; one wave number at a time; the sea's energy, its period in the twist and its
-- exact Ward identity, at every wave number of the torus and with the contact term in it; a field along its own axis
-- seen through its mean alone; a sea with a gap and one whose levels meet; the beat of RCA-GAUGE-CONE-1, its levels on
-- the unit circle and one of them on the cut at half the twist's period on side 6, and its rerun's beat; an encounter
-- that moves the charge, seen by both identities. 63 names are pinned here, every theorem of the file that its header
-- names among them; the sweep above holds every name.
assert_no_sorry CIRISHolon.LinkSea.passes_phase
assert_standard_axioms CIRISHolon.LinkSea.passes_phase
assert_no_sorry CIRISHolon.LinkSea.finrank_torus
assert_standard_axioms CIRISHolon.LinkSea.finrank_torus
assert_no_sorry CIRISHolon.LinkSea.mem_roots_iff
assert_standard_axioms CIRISHolon.LinkSea.mem_roots_iff
assert_no_sorry CIRISHolon.LinkSea.levelSum_linear
assert_standard_axioms CIRISHolon.LinkSea.levelSum_linear
assert_no_sorry CIRISHolon.LinkSea.levelSum_count
assert_standard_axioms CIRISHolon.LinkSea.levelSum_count
assert_no_sorry CIRISHolon.LinkSea.levelSum_trace
assert_standard_axioms CIRISHolon.LinkSea.levelSum_trace
assert_no_sorry CIRISHolon.LinkSea.mem_roots_iff_level
assert_standard_axioms CIRISHolon.LinkSea.mem_roots_iff_level
assert_no_sorry CIRISHolon.LinkSea.levelSum_conj
assert_standard_axioms CIRISHolon.LinkSea.levelSum_conj
assert_no_sorry CIRISHolon.LinkSea.dressBlind_levelSum
assert_standard_axioms CIRISHolon.LinkSea.dressBlind_levelSum
assert_no_sorry CIRISHolon.LinkSea.torusBeat_twist
assert_standard_axioms CIRISHolon.LinkSea.torusBeat_twist
assert_no_sorry CIRISHolon.LinkSea.torusBeat_twist_period
assert_standard_axioms CIRISHolon.LinkSea.torusBeat_twist_period
assert_no_sorry CIRISHolon.LinkSea.torusBeat_twist_sum_zero
assert_standard_axioms CIRISHolon.LinkSea.torusBeat_twist_sum_zero
assert_no_sorry CIRISHolon.LinkSea.beatIn_uniform
assert_standard_axioms CIRISHolon.LinkSea.beatIn_uniform
assert_no_sorry CIRISHolon.LinkSea.gaugeLinks_onTorus
assert_standard_axioms CIRISHolon.LinkSea.gaugeLinks_onTorus
assert_no_sorry CIRISHolon.LinkSea.beatIn_gauge
assert_standard_axioms CIRISHolon.LinkSea.beatIn_gauge
assert_no_sorry CIRISHolon.LinkSea.levelSum_gauge
assert_standard_axioms CIRISHolon.LinkSea.levelSum_gauge
assert_no_sorry CIRISHolon.LinkSea.charpoly_places
assert_standard_axioms CIRISHolon.LinkSea.charpoly_places
assert_no_sorry CIRISHolon.LinkSea.levelSum_places
assert_standard_axioms CIRISHolon.LinkSea.levelSum_places
assert_no_sorry CIRISHolon.LinkSea.waves_val
assert_standard_axioms CIRISHolon.LinkSea.waves_val
assert_no_sorry CIRISHolon.LinkSea.plane_move
assert_standard_axioms CIRISHolon.LinkSea.plane_move
assert_no_sorry CIRISHolon.LinkSea.moveT_waves
assert_standard_axioms CIRISHolon.LinkSea.moveT_waves
assert_no_sorry CIRISHolon.LinkSea.torusBeat_waves
assert_standard_axioms CIRISHolon.LinkSea.torusBeat_waves
assert_no_sorry CIRISHolon.LinkSea.levelSum_waves
assert_standard_axioms CIRISHolon.LinkSea.levelSum_waves
assert_no_sorry CIRISHolon.LinkSea.seaAt_period
assert_standard_axioms CIRISHolon.LinkSea.seaAt_period
assert_no_sorry CIRISHolon.LinkSea.sea_differences_sum_zero
assert_standard_axioms CIRISHolon.LinkSea.sea_differences_sum_zero
assert_no_sorry CIRISHolon.LinkSea.sea_curvature_average_zero
assert_standard_axioms CIRISHolon.LinkSea.sea_curvature_average_zero
assert_no_sorry CIRISHolon.LinkSea.seaAt_waves
assert_standard_axioms CIRISHolon.LinkSea.seaAt_waves
assert_no_sorry CIRISHolon.LinkSea.seaIn_uniform
assert_standard_axioms CIRISHolon.LinkSea.seaIn_uniform
assert_no_sorry CIRISHolon.LinkSea.sea_ward
assert_standard_axioms CIRISHolon.LinkSea.sea_ward
assert_no_sorry CIRISHolon.LinkSea.sea_ward_response
assert_standard_axioms CIRISHolon.LinkSea.sea_ward_response
assert_no_sorry CIRISHolon.LinkSea.sea_lengthwise
assert_standard_axioms CIRISHolon.LinkSea.sea_lengthwise
assert_no_sorry CIRISHolon.LinkSea.sea_lengthwise_wave
assert_standard_axioms CIRISHolon.LinkSea.sea_lengthwise_wave
assert_no_sorry CIRISHolon.LinkSea.twoTurns_sea
assert_standard_axioms CIRISHolon.LinkSea.twoTurns_sea
assert_no_sorry CIRISHolon.LinkSea.gapped_sea
assert_standard_axioms CIRISHolon.LinkSea.gapped_sea
assert_no_sorry CIRISHolon.LinkSea.gapped_sea_curvature
assert_standard_axioms CIRISHolon.LinkSea.gapped_sea_curvature
assert_no_sorry CIRISHolon.LinkSea.meeting_sea
assert_standard_axioms CIRISHolon.LinkSea.meeting_sea
assert_no_sorry CIRISHolon.LinkSea.meeting_sea_curvature
assert_standard_axioms CIRISHolon.LinkSea.meeting_sea_curvature
assert_no_sorry CIRISHolon.LinkSea.rcaBeat_hops
assert_standard_axioms CIRISHolon.LinkSea.rcaBeat_hops
assert_no_sorry CIRISHolon.LinkSea.rcaSea_waves
assert_standard_axioms CIRISHolon.LinkSea.rcaSea_waves
assert_no_sorry CIRISHolon.LinkSea.rcaSea_period
assert_standard_axioms CIRISHolon.LinkSea.rcaSea_period
assert_no_sorry CIRISHolon.LinkSea.rcaSea_differences
assert_standard_axioms CIRISHolon.LinkSea.rcaSea_differences
assert_no_sorry CIRISHolon.LinkSea.rcaSea_lengthwise
assert_standard_axioms CIRISHolon.LinkSea.rcaSea_lengthwise
assert_no_sorry CIRISHolon.LinkSea.rca_level_circle
assert_standard_axioms CIRISHolon.LinkSea.rca_level_circle
assert_no_sorry CIRISHolon.LinkSea.rcaBeat_on_the_cut
assert_standard_axioms CIRISHolon.LinkSea.rcaBeat_on_the_cut
assert_no_sorry CIRISHolon.LinkSea.rca_cut_at_half_period
assert_standard_axioms CIRISHolon.LinkSea.rca_cut_at_half_period
assert_no_sorry CIRISHolon.LinkSea.swap_not_passes
assert_standard_axioms CIRISHolon.LinkSea.swap_not_passes
assert_no_sorry CIRISHolon.LinkSea.moved_beat
assert_standard_axioms CIRISHolon.LinkSea.moved_beat
assert_no_sorry CIRISHolon.LinkSea.moved_no_period
assert_standard_axioms CIRISHolon.LinkSea.moved_no_period
assert_no_sorry CIRISHolon.LinkSea.alternate_hop
assert_standard_axioms CIRISHolon.LinkSea.alternate_hop
assert_no_sorry CIRISHolon.LinkSea.moved_lengthwise
assert_standard_axioms CIRISHolon.LinkSea.moved_lengthwise
assert_no_sorry CIRISHolon.LinkSea.beatIn_linear
assert_standard_axioms CIRISHolon.LinkSea.beatIn_linear
assert_no_sorry CIRISHolon.LinkSea.levelSum_lengthwise
assert_standard_axioms CIRISHolon.LinkSea.levelSum_lengthwise
assert_no_sorry CIRISHolon.LinkSea.seaShare_cut
assert_standard_axioms CIRISHolon.LinkSea.seaShare_cut
assert_no_sorry CIRISHolon.LinkSea.turnCos_mem
assert_standard_axioms CIRISHolon.LinkSea.turnCos_mem
assert_no_sorry CIRISHolon.LinkSea.twoTurns_levels
assert_standard_axioms CIRISHolon.LinkSea.twoTurns_levels
assert_no_sorry CIRISHolon.LinkSea.twoTurns_sea_cut
assert_standard_axioms CIRISHolon.LinkSea.twoTurns_sea_cut
assert_no_sorry CIRISHolon.LinkSea.gapped_off
assert_standard_axioms CIRISHolon.LinkSea.gapped_off
assert_no_sorry CIRISHolon.LinkSea.meeting_only_at_zero
assert_standard_axioms CIRISHolon.LinkSea.meeting_only_at_zero
assert_no_sorry CIRISHolon.LinkSea.meeting_corner
assert_standard_axioms CIRISHolon.LinkSea.meeting_corner
assert_no_sorry CIRISHolon.LinkSea.seaIn_levels
assert_standard_axioms CIRISHolon.LinkSea.seaIn_levels
assert_no_sorry CIRISHolon.LinkSea.sea_ward_wave
assert_standard_axioms CIRISHolon.LinkSea.sea_ward_wave
assert_no_sorry CIRISHolon.LinkSea.rcaPlaces_hops
assert_standard_axioms CIRISHolon.LinkSea.rcaPlaces_hops
assert_no_sorry CIRISHolon.LinkSea.rcaPlaces_sea
assert_standard_axioms CIRISHolon.LinkSea.rcaPlaces_sea
-- ENCOUNTER-1's two walkers in a field on the links (CIRISHolon.LinkMeet): its meeting and its reads are linear; the
-- local transformation passes the pair's walk, its meeting included, in every field on the links for every table of
-- the words' whole-number charges, on the grid and on the torus of every side; the beat commutes with every number
-- read off the pair's Gauss function, which on a finite torus sums to minus the pair's total charge; the walk with the
-- links' own field is, on the wave of given angles, the walk in those angles, on a finite torus in every angles and on
-- the grid for angles on finitely many links or at a field on finitely many links; on a finite torus the constraint
-- generates the transformation in every angles, and with finitely many words no site function moves a level of the
-- pair; the frozen beat of CIRISHolon.Encounter is this walk on the torus of side 3 with no field on the links. 30
-- names are pinned here, every theorem of the file that its header names among them; the sweep above holds every name.
assert_no_sorry CIRISHolon.LinkMeet.encounterAt_smul
assert_standard_axioms CIRISHolon.LinkMeet.encounterAt_smul
assert_no_sorry CIRISHolon.LinkMeet.encounterAt_add
assert_standard_axioms CIRISHolon.LinkMeet.encounterAt_add
assert_no_sorry CIRISHolon.LinkMeet.encounter_gauge
assert_standard_axioms CIRISHolon.LinkMeet.encounter_gauge
assert_no_sorry CIRISHolon.LinkMeet.number1_byNumbers
assert_standard_axioms CIRISHolon.LinkMeet.number1_byNumbers
assert_no_sorry CIRISHolon.LinkMeet.number2_byNumbers
assert_standard_axioms CIRISHolon.LinkMeet.number2_byNumbers
assert_no_sorry CIRISHolon.LinkMeet.encounter_gauge_words
assert_standard_axioms CIRISHolon.LinkMeet.encounter_gauge_words
assert_no_sorry CIRISHolon.LinkMeet.encounter_commutes_gauss
assert_standard_axioms CIRISHolon.LinkMeet.encounter_commutes_gauss
assert_no_sorry CIRISHolon.LinkMeet.encounterFlux_wave
assert_standard_axioms CIRISHolon.LinkMeet.encounterFlux_wave
assert_no_sorry CIRISHolon.LinkMeet.encounterFlux_wave_fin
assert_standard_axioms CIRISHolon.LinkMeet.encounterFlux_wave_fin
assert_no_sorry CIRISHolon.LinkMeet.gridWave_gauge_fin
assert_standard_axioms CIRISHolon.LinkMeet.gridWave_gauge_fin
assert_no_sorry CIRISHolon.LinkMeet.cell_surjective
assert_standard_axioms CIRISHolon.LinkMeet.cell_surjective
assert_no_sorry CIRISHolon.LinkMeet.unrolled_injective
assert_standard_axioms CIRISHolon.LinkMeet.unrolled_injective
assert_no_sorry CIRISHolon.LinkMeet.unrolled_encounter
assert_standard_axioms CIRISHolon.LinkMeet.unrolled_encounter
assert_no_sorry CIRISHolon.LinkMeet.torusEncounter_gauge
assert_standard_axioms CIRISHolon.LinkMeet.torusEncounter_gauge
assert_no_sorry CIRISHolon.LinkMeet.torusEncounter_linear
assert_standard_axioms CIRISHolon.LinkMeet.torusEncounter_linear
assert_no_sorry CIRISHolon.LinkMeet.pairMap_levels
assert_standard_axioms CIRISHolon.LinkMeet.pairMap_levels
assert_no_sorry CIRISHolon.LinkMeet.tdiv_tstring
assert_standard_axioms CIRISHolon.LinkMeet.tdiv_tstring
assert_no_sorry CIRISHolon.LinkMeet.tdiv_total
assert_standard_axioms CIRISHolon.LinkMeet.tdiv_total
assert_no_sorry CIRISHolon.LinkMeet.tsector_total
assert_standard_axioms CIRISHolon.LinkMeet.tsector_total
assert_no_sorry CIRISHolon.LinkMeet.torusFlux_commutes_gauss
assert_standard_axioms CIRISHolon.LinkMeet.torusFlux_commutes_gauss
assert_no_sorry CIRISHolon.LinkMeet.tpairing_tstring
assert_standard_axioms CIRISHolon.LinkMeet.tpairing_tstring
assert_no_sorry CIRISHolon.LinkMeet.tpairing_tgauge
assert_standard_axioms CIRISHolon.LinkMeet.tpairing_tgauge
assert_no_sorry CIRISHolon.LinkMeet.twave_gauge
assert_standard_axioms CIRISHolon.LinkMeet.twave_gauge
assert_no_sorry CIRISHolon.LinkMeet.torusFlux_wave
assert_standard_axioms CIRISHolon.LinkMeet.torusFlux_wave
assert_no_sorry CIRISHolon.LinkMeet.onSites_injective
assert_standard_axioms CIRISHolon.LinkMeet.onSites_injective
assert_no_sorry CIRISHolon.LinkMeet.onSites_pairStep
assert_standard_axioms CIRISHolon.LinkMeet.onSites_pairStep
assert_no_sorry CIRISHolon.LinkMeet.frozen_run
assert_standard_axioms CIRISHolon.LinkMeet.frozen_run
assert_no_sorry CIRISHolon.LinkMeet.frozen_beat
assert_standard_axioms CIRISHolon.LinkMeet.frozen_beat
assert_no_sorry CIRISHolon.LinkMeet.one_cell_two_sites
assert_standard_axioms CIRISHolon.LinkMeet.one_cell_two_sites
assert_no_sorry CIRISHolon.LinkMeet.frozen_on_grid
assert_standard_axioms CIRISHolon.LinkMeet.frozen_on_grid
-- Any number of walkers that meet, in a field on the links (CIRISHolon.LinkCrew), on the grid and on the torus of
-- every side: the local transformation passes their walk for every rule where they stand that passes the crew's turns,
-- and passes a rule exactly then; a rule that leaves the words as they are passes it and commutes with the Gauss
-- constraint, asked only to pass complex numbers, and so does every matrix on the record's walkers' spins and reader
-- bits; a linear rule over finitely many words commutes with the constraint exactly when it keeps the charge held at
-- every site, and then, for whole-number charges, passes the transformation too; on a finite torus the constraint
-- generates the transformation; for a rule that passes the crew's turns no site function moves a level, nor on a
-- finite torus does a field along its own axis that sums to zero, nor a whole period of the twist, and so for the
-- levels of each kind of state that an exchange of alike walkers with one table of charges multiplies by its number: a
-- site function takes the states of a kind at a level one to one onto those at that level, and the second response of
-- every number read off the set of a kind's levels to its change is zero; ENCOUNTER-1's pair is the crew of two, two
-- of the record's walkers are that pair, and with one table of charges its state stays of its kind; in the kind of the
-- exchange's sign no two of these walkers share a mode, so at most four of one word stand on a site with a reader bit
-- of each walker's own, and at most two with one bit at the site; the transformation passes every beat made of moves
-- that it passes, every beat made of moves that commute with the constraint commutes with it, and each walker's read
-- built of hops, with the links on its hops, passes both where its share does. 57 names are pinned here, every theorem
-- of the file that its header names among them; the sweep above holds every name.
assert_no_sorry CIRISHolon.LinkCrew.side_zero
assert_standard_axioms CIRISHolon.LinkCrew.side_zero
assert_no_sorry CIRISHolon.LinkCrew.talong_tgauge
assert_standard_axioms CIRISHolon.LinkCrew.talong_tgauge
assert_no_sorry CIRISHolon.LinkCrew.crewRule_covariant_iff
assert_standard_axioms CIRISHolon.LinkCrew.crewRule_covariant_iff
assert_no_sorry CIRISHolon.LinkCrew.crew_gauge
assert_standard_axioms CIRISHolon.LinkCrew.crew_gauge
assert_no_sorry CIRISHolon.LinkCrew.crewHop_comm
assert_standard_axioms CIRISHolon.LinkCrew.crewHop_comm
assert_no_sorry CIRISHolon.LinkCrew.crew_order
assert_standard_axioms CIRISHolon.LinkCrew.crew_order
assert_no_sorry CIRISHolon.LinkCrew.pair_is_crew
assert_standard_axioms CIRISHolon.LinkCrew.pair_is_crew
assert_no_sorry CIRISHolon.LinkCrew.table_commutes
assert_standard_axioms CIRISHolon.LinkCrew.table_commutes
assert_no_sorry CIRISHolon.LinkCrew.table_of_commutes
assert_standard_axioms CIRISHolon.LinkCrew.table_of_commutes
assert_no_sorry CIRISHolon.LinkCrew.wordwise_keepsCrew
assert_standard_axioms CIRISHolon.LinkCrew.wordwise_keepsCrew
assert_no_sorry CIRISHolon.LinkCrew.crew_gauge_words
assert_standard_axioms CIRISHolon.LinkCrew.crew_gauge_words
assert_no_sorry CIRISHolon.LinkCrew.held_moved
assert_standard_axioms CIRISHolon.LinkCrew.held_moved
assert_no_sorry CIRISHolon.LinkCrew.crewSector_total
assert_standard_axioms CIRISHolon.LinkCrew.crewSector_total
assert_no_sorry CIRISHolon.LinkCrew.crew_commutes_gauss
assert_standard_axioms CIRISHolon.LinkCrew.crew_commutes_gauss
assert_no_sorry CIRISHolon.LinkCrew.wordwise_commutes
assert_standard_axioms CIRISHolon.LinkCrew.wordwise_commutes
assert_no_sorry CIRISHolon.LinkCrew.crewFluxRule_commutes_iff
assert_standard_axioms CIRISHolon.LinkCrew.crewFluxRule_commutes_iff
assert_no_sorry CIRISHolon.LinkCrew.held_sum
assert_standard_axioms CIRISHolon.LinkCrew.held_sum
assert_no_sorry CIRISHolon.LinkCrew.keepsHeld_keepsCrew
assert_standard_axioms CIRISHolon.LinkCrew.keepsHeld_keepsCrew
assert_no_sorry CIRISHolon.LinkCrew.crewWave_gauge
assert_standard_axioms CIRISHolon.LinkCrew.crewWave_gauge
assert_no_sorry CIRISHolon.LinkCrew.crewFlux_wave
assert_standard_axioms CIRISHolon.LinkCrew.crewFlux_wave
assert_no_sorry CIRISHolon.LinkCrew.crew_level
assert_standard_axioms CIRISHolon.LinkCrew.crew_level
assert_no_sorry CIRISHolon.LinkCrew.ringHeap_step
assert_standard_axioms CIRISHolon.LinkCrew.ringHeap_step
assert_no_sorry CIRISHolon.LinkCrew.crew_lengthwise
assert_standard_axioms CIRISHolon.LinkCrew.crew_lengthwise
assert_no_sorry CIRISHolon.LinkCrew.seam_move
assert_standard_axioms CIRISHolon.LinkCrew.seam_move
assert_no_sorry CIRISHolon.LinkCrew.crew_twist_period
assert_standard_axioms CIRISHolon.LinkCrew.crew_twist_period
assert_no_sorry CIRISHolon.LinkCrew.phase_twist
assert_standard_axioms CIRISHolon.LinkCrew.phase_twist
assert_no_sorry CIRISHolon.LinkCrew.exchange_walk
assert_standard_axioms CIRISHolon.LinkCrew.exchange_walk
assert_no_sorry CIRISHolon.LinkCrew.kind_kept
assert_standard_axioms CIRISHolon.LinkCrew.kind_kept
assert_no_sorry CIRISHolon.LinkCrew.exchange_gauge
assert_standard_axioms CIRISHolon.LinkCrew.exchange_gauge
assert_no_sorry CIRISHolon.LinkCrew.held_exchanged
assert_standard_axioms CIRISHolon.LinkCrew.held_exchanged
assert_no_sorry CIRISHolon.LinkCrew.kindLevels_gauge
assert_standard_axioms CIRISHolon.LinkCrew.kindLevels_gauge
assert_no_sorry CIRISHolon.LinkCrew.kind_states_onto
assert_standard_axioms CIRISHolon.LinkCrew.kind_states_onto
assert_no_sorry CIRISHolon.LinkCrew.kindLevels_lengthwise
assert_standard_axioms CIRISHolon.LinkCrew.kindLevels_lengthwise
assert_no_sorry CIRISHolon.LinkCrew.kindLevels_twist
assert_standard_axioms CIRISHolon.LinkCrew.kindLevels_twist
assert_no_sorry CIRISHolon.LinkCrew.kindLevels_response
assert_standard_axioms CIRISHolon.LinkCrew.kindLevels_response
assert_no_sorry CIRISHolon.LinkCrew.handover_keepsHeld
assert_standard_axioms CIRISHolon.LinkCrew.handover_keepsHeld
assert_no_sorry CIRISHolon.LinkCrew.record_gauge
assert_standard_axioms CIRISHolon.LinkCrew.record_gauge
assert_no_sorry CIRISHolon.LinkCrew.record_commutes
assert_standard_axioms CIRISHolon.LinkCrew.record_commutes
assert_no_sorry CIRISHolon.LinkCrew.record_pair
assert_standard_axioms CIRISHolon.LinkCrew.record_pair
assert_no_sorry CIRISHolon.LinkCrew.pairRule_alike
assert_standard_axioms CIRISHolon.LinkCrew.pairRule_alike
assert_no_sorry CIRISHolon.LinkCrew.pair_kind_kept
assert_standard_axioms CIRISHolon.LinkCrew.pair_kind_kept
assert_no_sorry CIRISHolon.LinkCrew.one_to_a_mode
assert_standard_axioms CIRISHolon.LinkCrew.one_to_a_mode
assert_no_sorry CIRISHolon.LinkCrew.most_four_on_a_site
assert_standard_axioms CIRISHolon.LinkCrew.most_four_on_a_site
assert_no_sorry CIRISHolon.LinkCrew.site_passes
assert_standard_axioms CIRISHolon.LinkCrew.site_passes
assert_no_sorry CIRISHolon.LinkCrew.site_one_to_a_mode
assert_standard_axioms CIRISHolon.LinkCrew.site_one_to_a_mode
assert_no_sorry CIRISHolon.LinkCrew.most_two_on_a_site
assert_standard_axioms CIRISHolon.LinkCrew.most_two_on_a_site
assert_no_sorry CIRISHolon.LinkCrew.moves_gauge
assert_standard_axioms CIRISHolon.LinkCrew.moves_gauge
assert_no_sorry CIRISHolon.LinkCrew.step_passes
assert_standard_axioms CIRISHolon.LinkCrew.step_passes
assert_no_sorry CIRISHolon.LinkCrew.crewHop_parts
assert_standard_axioms CIRISHolon.LinkCrew.crewHop_parts
assert_no_sorry CIRISHolon.LinkCrew.fwd_passes
assert_standard_axioms CIRISHolon.LinkCrew.fwd_passes
assert_no_sorry CIRISHolon.LinkCrew.back_passes
assert_standard_axioms CIRISHolon.LinkCrew.back_passes
assert_no_sorry CIRISHolon.LinkCrew.twice_passes
assert_standard_axioms CIRISHolon.LinkCrew.twice_passes
assert_no_sorry CIRISHolon.LinkCrew.read_passes
assert_standard_axioms CIRISHolon.LinkCrew.read_passes
assert_no_sorry CIRISHolon.LinkCrew.moves_commute
assert_standard_axioms CIRISHolon.LinkCrew.moves_commute
assert_no_sorry CIRISHolon.LinkCrew.crewFluxRead_mul
assert_standard_axioms CIRISHolon.LinkCrew.crewFluxRead_mul
assert_no_sorry CIRISHolon.LinkCrew.crewFluxRead_wave
assert_standard_axioms CIRISHolon.LinkCrew.crewFluxRead_wave
assert_no_sorry CIRISHolon.LinkCrew.moves_wave
assert_standard_axioms CIRISHolon.LinkCrew.moves_wave
-- A field on the links that changes in time, with links in time at the sites (CIRISHolon.LinkTime), at any number of
-- walkers that meet, for every beat made of moves that the transformation passes: the transformation by a function of
-- the sites and the time passes the walk; no change of such a function moves a read that the transformation leaves as
-- it is, at any amplitude, from the start transformed with it; what its change along the links does to such a read from
-- that start, minus its change in time does from the start as it was, and at every wave number of the torus and every
-- frequency, a sub-step or a beat, the two waves' sizes stand as the sines of half the one angle and half the other; an
-- angle in time the same at every site turns each value of the crew by its words' total charge and does no more; only
-- the first links and the electric part act, and a field that stands still, with nothing on its links in time, has no
-- electric part; a state of alike walkers with one table of charges stays of its kind where every move keeps the kind,
-- and a function that comes back moves no level of any kind; one walker of CIRISHolon.LinkField on the grid is a crew
-- of one, twice the turn of its read built of hops is CIRISHolon.LinkTurn's, with a number for its share the read is
-- CIRISHolon.LinkJoin's, and a density that its charge keeps and that density's current are such reads; for a function
-- that is the same two links on, the links in time left as they were are not seen. 47 names are pinned here, every
-- theorem of the file that its header names among them; the sweep above holds every name.
assert_no_sorry CIRISHolon.LinkTime.uniform_time_level
assert_standard_axioms CIRISHolon.LinkTime.uniform_time_level
assert_no_sorry CIRISHolon.LinkTime.walk_equation
assert_standard_axioms CIRISHolon.LinkTime.walk_equation
assert_no_sorry CIRISHolon.LinkTime.still_electrics
assert_standard_axioms CIRISHolon.LinkTime.still_electrics
assert_no_sorry CIRISHolon.LinkTime.slope_face
assert_standard_axioms CIRISHolon.LinkTime.slope_face
assert_no_sorry CIRISHolon.LinkTime.solo_share
assert_standard_axioms CIRISHolon.LinkTime.solo_share
assert_no_sorry CIRISHolon.LinkTime.solo_passes
assert_standard_axioms CIRISHolon.LinkTime.solo_passes
assert_no_sorry CIRISHolon.LinkTime.time_local_law_read
assert_standard_axioms CIRISHolon.LinkTime.time_local_law_read
assert_no_sorry CIRISHolon.LinkTime.left_unseen
assert_standard_axioms CIRISHolon.LinkTime.left_unseen
assert_no_sorry CIRISHolon.LinkTime.wordwise_turns
assert_standard_axioms CIRISHolon.LinkTime.wordwise_turns
assert_no_sorry CIRISHolon.LinkTime.side_two
assert_standard_axioms CIRISHolon.LinkTime.side_two
assert_no_sorry CIRISHolon.LinkTime.half_side_wave
assert_standard_axioms CIRISHolon.LinkTime.half_side_wave
assert_no_sorry CIRISHolon.LinkTime.added_added
assert_standard_axioms CIRISHolon.LinkTime.added_added
assert_no_sorry CIRISHolon.LinkTime.added_moves
assert_standard_axioms CIRISHolon.LinkTime.added_moves
assert_no_sorry CIRISHolon.LinkTime.time_still
assert_standard_axioms CIRISHolon.LinkTime.time_still
assert_no_sorry CIRISHolon.LinkTime.time_still_walk
assert_standard_axioms CIRISHolon.LinkTime.time_still_walk
assert_no_sorry CIRISHolon.LinkTime.time_gauge
assert_standard_axioms CIRISHolon.LinkTime.time_gauge
assert_no_sorry CIRISHolon.LinkTime.Kept.map
assert_standard_axioms CIRISHolon.LinkTime.Kept.map
assert_no_sorry CIRISHolon.LinkTime.kept_parts
assert_standard_axioms CIRISHolon.LinkTime.kept_parts
assert_no_sorry CIRISHolon.LinkTime.time_ward
assert_standard_axioms CIRISHolon.LinkTime.time_ward
assert_no_sorry CIRISHolon.LinkTime.time_ward_started
assert_standard_axioms CIRISHolon.LinkTime.time_ward_started
assert_no_sorry CIRISHolon.LinkTime.time_ward_sum
assert_standard_axioms CIRISHolon.LinkTime.time_ward_sum
assert_no_sorry CIRISHolon.LinkTime.links_for_times
assert_standard_axioms CIRISHolon.LinkTime.links_for_times
assert_no_sorry CIRISHolon.LinkTime.ward_response
assert_standard_axioms CIRISHolon.LinkTime.ward_response
assert_no_sorry CIRISHolon.LinkTime.wave_slope
assert_standard_axioms CIRISHolon.LinkTime.wave_slope
assert_no_sorry CIRISHolon.LinkTime.wave_change
assert_standard_axioms CIRISHolon.LinkTime.wave_change
assert_no_sorry CIRISHolon.LinkTime.wave_course
assert_standard_axioms CIRISHolon.LinkTime.wave_course
assert_no_sorry CIRISHolon.LinkTime.wave_for_wave
assert_standard_axioms CIRISHolon.LinkTime.wave_for_wave
assert_no_sorry CIRISHolon.LinkTime.wave_by_beats
assert_standard_axioms CIRISHolon.LinkTime.wave_by_beats
assert_no_sorry CIRISHolon.LinkTime.uniform_time
assert_standard_axioms CIRISHolon.LinkTime.uniform_time
assert_no_sorry CIRISHolon.LinkTime.electrics_changed
assert_standard_axioms CIRISHolon.LinkTime.electrics_changed
assert_no_sorry CIRISHolon.LinkTime.same_electric_from
assert_standard_axioms CIRISHolon.LinkTime.same_electric_from
assert_no_sorry CIRISHolon.LinkTime.same_electric
assert_standard_axioms CIRISHolon.LinkTime.same_electric
assert_no_sorry CIRISHolon.LinkTime.no_time_links
assert_standard_axioms CIRISHolon.LinkTime.no_time_links
assert_no_sorry CIRISHolon.LinkTime.kept_at
assert_standard_axioms CIRISHolon.LinkTime.kept_at
assert_no_sorry CIRISHolon.LinkTime.uniform_time_words
assert_standard_axioms CIRISHolon.LinkTime.uniform_time_words
assert_no_sorry CIRISHolon.LinkTime.time_level
assert_standard_axioms CIRISHolon.LinkTime.time_level
assert_no_sorry CIRISHolon.LinkTime.gauge_kind
assert_standard_axioms CIRISHolon.LinkTime.gauge_kind
assert_no_sorry CIRISHolon.LinkTime.time_kind
assert_standard_axioms CIRISHolon.LinkTime.time_kind
assert_no_sorry CIRISHolon.LinkTime.step_kind
assert_standard_axioms CIRISHolon.LinkTime.step_kind
assert_no_sorry CIRISHolon.LinkTime.timeLevels_still
assert_standard_axioms CIRISHolon.LinkTime.timeLevels_still
assert_no_sorry CIRISHolon.LinkTime.timeLevels_changed
assert_standard_axioms CIRISHolon.LinkTime.timeLevels_changed
assert_no_sorry CIRISHolon.LinkTime.solo_step
assert_standard_axioms CIRISHolon.LinkTime.solo_step
assert_no_sorry CIRISHolon.LinkTime.solo_is_crew
assert_standard_axioms CIRISHolon.LinkTime.solo_is_crew
assert_no_sorry CIRISHolon.LinkTime.solo_twice
assert_standard_axioms CIRISHolon.LinkTime.solo_twice
assert_no_sorry CIRISHolon.LinkTime.solo_keeps
assert_standard_axioms CIRISHolon.LinkTime.solo_keeps
assert_no_sorry CIRISHolon.LinkTime.solo_reads_kept
assert_standard_axioms CIRISHolon.LinkTime.solo_reads_kept
assert_no_sorry CIRISHolon.LinkTime.time_local_law
assert_standard_axioms CIRISHolon.LinkTime.time_local_law
-- The engine's reader beside a corner: colour's axis carried back through the hops before each of the beat's fifteen
-- reads, the term the kept reader turns by, its rates 135, -45, -1 and 3 along colour's axis, the second weak bit it
-- gives each of the sixteen states below, above and at its own corner, the balance of a lepton with one quark of each
-- colour, and the reader turned once a frame (CIRISHolon.CornerRead). Its twenty-nine main theorems; the sweep above
-- holds every name.
assert_no_sorry CIRISHolon.CornerRead.axisAt_values
assert_standard_axioms CIRISHolon.CornerRead.axisAt_values
assert_no_sorry CIRISHolon.CornerRead.keptAxis_corner
assert_standard_axioms CIRISHolon.CornerRead.keptAxis_corner
assert_no_sorry CIRISHolon.CornerRead.keptTerm_corner
assert_standard_axioms CIRISHolon.CornerRead.keptTerm_corner
assert_no_sorry CIRISHolon.CornerRead.kept_leaves
assert_standard_axioms CIRISHolon.CornerRead.kept_leaves
assert_no_sorry CIRISHolon.CornerRead.keptRate_colour
assert_standard_axioms CIRISHolon.CornerRead.keptRate_colour
assert_no_sorry CIRISHolon.CornerRead.keptRate_closed
assert_standard_axioms CIRISHolon.CornerRead.keptRate_closed
assert_no_sorry CIRISHolon.CornerRead.rate_is_the_hand
assert_standard_axioms CIRISHolon.CornerRead.rate_is_the_hand
assert_no_sorry CIRISHolon.CornerRead.above_level_values
assert_standard_axioms CIRISHolon.CornerRead.above_level_values
assert_no_sorry CIRISHolon.CornerRead.above_level
assert_standard_axioms CIRISHolon.CornerRead.above_level
assert_no_sorry CIRISHolon.CornerRead.withKept_above
assert_standard_axioms CIRISHolon.CornerRead.withKept_above
assert_no_sorry CIRISHolon.CornerRead.withKept_below
assert_standard_axioms CIRISHolon.CornerRead.withKept_below
assert_no_sorry CIRISHolon.CornerRead.beatEven_beside
assert_standard_axioms CIRISHolon.CornerRead.beatEven_beside
assert_no_sorry CIRISHolon.CornerRead.weak_below
assert_standard_axioms CIRISHolon.CornerRead.weak_below
assert_no_sorry CIRISHolon.CornerRead.weak_above
assert_standard_axioms CIRISHolon.CornerRead.weak_above
assert_no_sorry CIRISHolon.CornerRead.weak_at
assert_standard_axioms CIRISHolon.CornerRead.weak_at
assert_no_sorry CIRISHolon.CornerRead.bit_below
assert_standard_axioms CIRISHolon.CornerRead.bit_below
assert_no_sorry CIRISHolon.CornerRead.bit_above
assert_standard_axioms CIRISHolon.CornerRead.bit_above
assert_no_sorry CIRISHolon.CornerRead.bit_at
assert_standard_axioms CIRISHolon.CornerRead.bit_at
assert_no_sorry CIRISHolon.CornerRead.sixteen_below
assert_standard_axioms CIRISHolon.CornerRead.sixteen_below
assert_no_sorry CIRISHolon.CornerRead.sixteen_above
assert_standard_axioms CIRISHolon.CornerRead.sixteen_above
assert_no_sorry CIRISHolon.CornerRead.sixteen_at
assert_standard_axioms CIRISHolon.CornerRead.sixteen_at
assert_no_sorry CIRISHolon.CornerRead.balance_near
assert_standard_axioms CIRISHolon.CornerRead.balance_near
assert_no_sorry CIRISHolon.CornerRead.balance_far
assert_standard_axioms CIRISHolon.CornerRead.balance_far
assert_no_sorry CIRISHolon.CornerRead.no_one_sign
assert_standard_axioms CIRISHolon.CornerRead.no_one_sign
assert_no_sorry CIRISHolon.CornerRead.frameAxis_corner
assert_standard_axioms CIRISHolon.CornerRead.frameAxis_corner
assert_no_sorry CIRISHolon.CornerRead.once_a_frame
assert_standard_axioms CIRISHolon.CornerRead.once_a_frame
assert_no_sorry CIRISHolon.CornerRead.toMat_tmul
assert_standard_axioms CIRISHolon.CornerRead.toMat_tmul
assert_no_sorry CIRISHolon.CornerRead.toMat_tconj
assert_standard_axioms CIRISHolon.CornerRead.toMat_tconj
assert_no_sorry CIRISHolon.CornerRead.carried_is_heisenberg
assert_standard_axioms CIRISHolon.CornerRead.carried_is_heisenberg

-- The engine's reader read against one frame's own phase: the three frames' one phase, the same at a momentum, at its
-- opposite and with the directions turned, where the beat's cosine at a momentum and at its opposite differ by
-- 2 sin k0 sin k1 sin k2 (1 - cos k0 cos k1 cos k2)^2; beside every corner the frame's parity is the beat's sign, so the
-- sixteen are a family below their corners and its mirror image above; at the neutrino rule's five rows the kept term
-- is 15 sin(3 pi/8), -15 sin(3 pi/8), -3, -3/4 and (9 - 6 sqrt 2)/4 and the read takes exactly fastAgainst, rest and
-- thirdWith; the kept term is the beat started after each of its fifteen hops, and the read is the same with the
-- directions turned (CIRISHolon.RowRead). Its twenty-three theorems, registered before their proofs; the sweep above
-- holds every name.
assert_no_sorry CIRISHolon.RowRead.frame_phase_one
assert_standard_axioms CIRISHolon.RowRead.frame_phase_one
assert_no_sorry CIRISHolon.RowRead.frameEven_corner
assert_standard_axioms CIRISHolon.RowRead.frameEven_corner
assert_no_sorry CIRISHolon.RowRead.frame_backward
assert_standard_axioms CIRISHolon.RowRead.frame_backward
assert_no_sorry CIRISHolon.RowRead.beat_backward
assert_standard_axioms CIRISHolon.RowRead.beat_backward
assert_no_sorry CIRISHolon.RowRead.frameEven_opposite
assert_standard_axioms CIRISHolon.RowRead.frameEven_opposite
assert_no_sorry CIRISHolon.RowRead.frameEven_turned
assert_standard_axioms CIRISHolon.RowRead.frameEven_turned
assert_no_sorry CIRISHolon.RowRead.beat_hand
assert_standard_axioms CIRISHolon.RowRead.beat_hand
assert_no_sorry CIRISHolon.RowRead.beat_sign_opposite
assert_standard_axioms CIRISHolon.RowRead.beat_sign_opposite
assert_no_sorry CIRISHolon.RowRead.frameEven_beside
assert_standard_axioms CIRISHolon.RowRead.frameEven_beside
assert_no_sorry CIRISHolon.RowRead.weakFrame_beside
assert_standard_axioms CIRISHolon.RowRead.weakFrame_beside
assert_no_sorry CIRISHolon.RowRead.weakFrame_at
assert_standard_axioms CIRISHolon.RowRead.weakFrame_at
assert_no_sorry CIRISHolon.RowRead.frameL_beside
assert_standard_axioms CIRISHolon.RowRead.frameL_beside
assert_no_sorry CIRISHolon.RowRead.frame_sixteen_below
assert_standard_axioms CIRISHolon.RowRead.frame_sixteen_below
assert_no_sorry CIRISHolon.RowRead.frame_sixteen_above
assert_standard_axioms CIRISHolon.RowRead.frame_sixteen_above
assert_no_sorry CIRISHolon.RowRead.keptTerm_rows
assert_standard_axioms CIRISHolon.RowRead.keptTerm_rows
assert_no_sorry CIRISHolon.RowRead.frameEven_rows
assert_standard_axioms CIRISHolon.RowRead.frameEven_rows
assert_no_sorry CIRISHolon.RowRead.weakFrame_table
assert_standard_axioms CIRISHolon.RowRead.weakFrame_table
assert_no_sorry CIRISHolon.RowRead.beat_sign_other_member
assert_standard_axioms CIRISHolon.RowRead.beat_sign_other_member
assert_no_sorry CIRISHolon.RowRead.keptTerm_rotations
assert_standard_axioms CIRISHolon.RowRead.keptTerm_rotations
assert_no_sorry CIRISHolon.RowRead.beat_re_turned
assert_standard_axioms CIRISHolon.RowRead.beat_re_turned
assert_no_sorry CIRISHolon.RowRead.keptTerm_turned
assert_standard_axioms CIRISHolon.RowRead.keptTerm_turned
assert_no_sorry CIRISHolon.RowRead.weakFrame_turned
assert_standard_axioms CIRISHolon.RowRead.weakFrame_turned
assert_no_sorry CIRISHolon.RowRead.weakRead_names_an_axis
assert_standard_axioms CIRISHolon.RowRead.weakRead_names_an_axis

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

/-- warning: declaration uses `sorry` -/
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

/-! ### The sweep, demonstrated FIRING

The sweep is a command of its own, so the refusals above do not cover it. In `Gap` and `Ax` a clean declaration shares
a theorem with the planted one, and the sweep must refuse the planted one by its own name and no other. These plants
are declarations of this file, whose terms Lean walks; a declaration of the library is looked up in its module's own
record of axioms, and the named pins above ask the same question of the library by the same route. The three asks do
not show that the sweep reads the whole library: the count it prints does. Each ask stands on the line of its
`#guard_msgs`, because
`tools/evidence/appendix.mjs` takes every line that begins with the sweep's command for a swept namespace and prints it
in the papers. Declared after the sweep of the library, as `planted_gap` is. -/

namespace CIRISHolon.AuditSweepTest

theorem Gap.base (n : Nat) : n + 0 = n := rfl
theorem Gap.clean : (5 : Nat) + 0 = 5 := Gap.base 5
/-- warning: declaration uses `sorry` -/
#guard_msgs in
theorem Gap.gap : (2 : Nat) + 0 = 3 := (Gap.base 2).trans (by sorry)

theorem Ax.shared (n : Nat) : n + 0 = n := rfl
theorem Ax.clean : (5 : Nat) + 0 = 5 := Ax.shared 5
theorem Ax.uses : (2 : Nat) + 0 = 3 := (Ax.shared 2).trans CIRISHolon.AuditSelfTest.planted.elim

theorem Clean.choice (p : Prop) : p ∨ ¬p := Classical.em p
theorem Clean.quot {α β : Type} (f g : α → β) (h : ∀ x, f x = g x) : f = g := funext h
theorem Clean.ext (p q : Prop) (h : p ↔ q) : p = q := propext h

end CIRISHolon.AuditSweepTest

/-- error: AUDIT FAILURE: CIRISHolon.AuditSweepTest.Gap.gap transitively depends on sorryAx -/
#guard_msgs in assert_namespace_clean CIRISHolon.AuditSweepTest.Gap

/--
error: AUDIT FAILURE: CIRISHolon.AuditSweepTest.Ax.uses depends on non-standard axiom CIRISHolon.AuditSelfTest.planted
-/
#guard_msgs in assert_namespace_clean CIRISHolon.AuditSweepTest.Ax

/--
info: AUDIT: 3 declarations under CIRISHolon.AuditSweepTest.Clean are sorry-free and use only propext / Classical.choice / Quot.sound
-/
#guard_msgs in assert_namespace_clean CIRISHolon.AuditSweepTest.Clean

/-! ### The dependency walk, demonstrated FIRING (B16a CONE-WITHIN, gate G4b)

A theorem with the binders of the zero case, proved by calling a helper that calls the
exact theorem. The walk must find the exact theorem two steps down. Declared after the
sweep, as `planted_gap` is. -/

namespace CIRISHolon.AuditSelfTest

open CIRISHolon.RelationalEndToEnd CIRISHolon.FinalThree Matrix

theorem via_exact_helper {S : Type*} (D : S → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : S → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k)
    (cross : ∀ s, x s * ZE = ZB * t s) :
    EffectiveCone D (Real.sqrt (ZB / ZE)) :=
  (CIRISHolon.ContactEndToEnd.cone_iff_cross D t x ZE ZB he hb ht axis symm cyc refl).2 cross

theorem cross_gives_cone_again_via_exact {S : Type*} (D : S → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : S → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k)
    (cross : ∀ s, x s * ZE = ZB * t s) :
    EffectiveCone D (Real.sqrt (ZB / ZE)) :=
  via_exact_helper D t x ZE ZB he hb ht axis symm cyc refl cross

end CIRISHolon.AuditSelfTest

/--
error: AUDIT FAILURE: CIRISHolon.AuditSelfTest.cross_gives_cone_again_via_exact reaches CIRISHolon.ContactEndToEnd.cone_iff_cross through its proof
-/
#guard_msgs in
assert_not_uses CIRISHolon.AuditSelfTest.cross_gives_cone_again_via_exact CIRISHolon.ContactEndToEnd.cone_iff_cross
