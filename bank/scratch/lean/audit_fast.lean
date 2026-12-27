import Lean
import CIRISHolon.Mean
import CIRISHolon.Spread

/-!
One walk for the new names of `Audit/AxiomAudit.lean`. A scratch file, outside the tree.

Each name is resolved as the audit's own lines resolve it. The axioms of all of them are collected in one walk
with one shared set of visited constants. The names pass together exactly when each of them passes
`assert_no_sorry` and `assert_standard_axioms` alone: the walk's axioms are the union of each name's own.
-/

open Lean Elab Command

elab "assert_all_standard " ns:ident* : command => do
  let mut names : Array Name := #[]
  for n in ns do
    names := names.push (← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n)
  let env ← getEnv
  let walk : CollectAxioms.M Unit := names.forM CollectAxioms.collect
  let (_, s) := (walk.run env).run {}
  let bad := s.axioms.filter fun a => !(a == ``propext || a == ``Classical.choice || a == ``Quot.sound)
  unless bad.isEmpty do
    throwError "AUDIT FAILURE: the names depend on {bad}"
  logInfo m!"AUDIT: {names.size} names resolve; together they depend on {s.axioms} and on no other axiom"

assert_all_standard
  CIRISHolon.Mean.weight
  CIRISHolon.Mean.total
  CIRISHolon.Mean.mean
  CIRISHolon.Mean.free
  CIRISHolon.Mean.scatter
  CIRISHolon.Mean.weight_pos
  CIRISHolon.Mean.total_pos
  CIRISHolon.Mean.weight_slope
  CIRISHolon.Mean.total_slope
  CIRISHolon.Mean.free_slope
  CIRISHolon.Mean.any_slope
  CIRISHolon.Mean.mean_add
  CIRISHolon.Mean.mean_mul
  CIRISHolon.Mean.mean_const
  CIRISHolon.Mean.mean_mono
  CIRISHolon.Mean.scatter_eq
  CIRISHolon.Mean.scatter_nonneg
  CIRISHolon.Mean.mean_slope
  CIRISHolon.Mean.mean_falls
  CIRISHolon.Mean.slope_is_mean
  CIRISHolon.Mean.free_concave
  CIRISHolon.Mean.between
  CIRISHolon.Mean.le_start
  CIRISHolon.Mean.end_le
  CIRISHolon.Mean.mean_miss_ends
  CIRISHolon.Mean.columns_miss
  CIRISHolon.Mean.grows
  CIRISHolon.Mean.lean
  CIRISHolon.Mean.lean_eq
  CIRISHolon.Mean.scatter_slope
  CIRISHolon.Mean.mean_mem
  CIRISHolon.Mean.scatter_le
  CIRISHolon.Mean.lean_le
  CIRISHolon.Mean.start_miss
  CIRISHolon.Mean.mean_miss
  CIRISHolon.Mean.middle_miss
  CIRISHolon.Mean.fourth_mean
  CIRISHolon.Mean.wider
  CIRISHolon.Mean.wider_slope
  CIRISHolon.Mean.gathered
  CIRISHolon.Mean.gathered_all
  CIRISHolon.Mean.step_rings
  CIRISHolon.Mean.heard_high
  CIRISHolon.Spread.spring
  CIRISHolon.Spread.sides
  CIRISHolon.Spread.spring_sides
  CIRISHolon.Spread.spring_push
  CIRISHolon.Spread.springs_sides
  CIRISHolon.Spread.springs_push
  CIRISHolon.Spread.laid_width
  CIRISHolon.Spread.counted_width
  CIRISHolon.Spread.gauss
  CIRISHolon.Spread.bell_integrable
  CIRISHolon.Spread.bell_step
  CIRISHolon.Spread.bell_first
  CIRISHolon.Spread.var_ne
  CIRISHolon.Spread.density
  CIRISHolon.Spread.gauss_density
  CIRISHolon.Spread.gauss_bell
  CIRISHolon.Spread.gauss_zero
  CIRISHolon.Spread.gauss_integrable
  CIRISHolon.Spread.gauss_step
  CIRISHolon.Spread.gauss_zeroth
  CIRISHolon.Spread.gauss_first
  CIRISHolon.Spread.gauss_second
  CIRISHolon.Spread.gauss_third
  CIRISHolon.Spread.gauss_fourth
  CIRISHolon.Spread.gauss_fifth
  CIRISHolon.Spread.gauss_sixth
  CIRISHolon.Spread.three
  CIRISHolon.Spread.root_three
  CIRISHolon.Spread.coin_gauss
  CIRISHolon.Spread.coin_fourth
  CIRISHolon.Spread.coin_short
  CIRISHolon.Spread.two_fourth
  CIRISHolon.Spread.two_values
  CIRISHolon.Spread.three_gauss
  CIRISHolon.Spread.three_sixth
  CIRISHolon.Spread.coin_law
  CIRISHolon.Spread.three_law
  CIRISHolon.Spread.spring_three
  CIRISHolon.Spread.spring_three_push
  CIRISHolon.Spread.root_add_le
  CIRISHolon.Spread.root_add_lt
  CIRISHolon.Spread.root_sum_le
  CIRISHolon.Spread.word
  CIRISHolon.Spread.word_add_lt
  CIRISHolon.Spread.word_equal
  CIRISHolon.Spread.word_four
  CIRISHolon.Spread.word_sum_lt
  CIRISHolon.Spread.no_table
  CIRISHolon.Spread.climbs
  CIRISHolon.Spread.sinh_lt_mul_cosh
  CIRISHolon.Spread.bend_second
  CIRISHolon.Spread.bend_first
  CIRISHolon.Spread.mul_cosh_le
  CIRISHolon.Spread.wider_le
  CIRISHolon.Spread.bend_grows
  CIRISHolon.Spread.wider_lt_free
  CIRISHolon.Spread.ratio_falls
  CIRISHolon.Spread.count_add_lt
  CIRISHolon.Spread.count_add_le
  CIRISHolon.Spread.count_sum_le
  CIRISHolon.Spread.count_sum_lt
  CIRISHolon.Spread.count_no_table
  CIRISHolon.Spread.free_stiff
  CIRISHolon.Spread.free_lt_stiff
  CIRISHolon.Spread.ring_three
