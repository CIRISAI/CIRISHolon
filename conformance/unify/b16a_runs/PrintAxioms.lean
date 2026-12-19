import CIRISHolon.ConeQuant

/-! Gate G2 of B16a CONE-WITHIN: `#print axioms` for each of the 35 declarations the stake lists, and the
number of declarations the file adds under its namespace, counted with the audit sweep's own filter.
From `lean/`: `lake env lean ../conformance/unify/b16a_runs/PrintAxioms.lean`. -/
open Lean Elab Command

elab "#count_decls " root:ident : command => do
  let env ← getEnv
  let mut c := 0
  for (n, _) in env.constants.toList do
    if root.getId.isPrefixOf n && !n.isInternal then c := c + 1
  logInfo m!"COUNT: {c} declarations under {root.getId} (not internal)"

#count_decls CIRISHolon.ConeQuant

open CIRISHolon.ConeQuant
-- 21 theorems
#print axioms cone_within
#print axioms within_zero_iff
#print axioms quad_eq_cyclicQuad
#print axioms cross_gives_cone_again
#print axioms within_gives_cross
#print axioms quad_within
#print axioms cross_from_parts
#print axioms cone_within_uniform
#print axioms cone_within_spread
#print axioms dr_term_sharp
#print axioms lone_cross_free
#print axioms pair_common_iff
#print axioms own_pair_cross_zero
#print axioms fixed_pair_constrains
#print axioms pair_within
#print axioms pair_within_free
#print axioms pair_least_eps_lower
#print axioms pair_least_eps_attained
#print axioms cross_pair_shift
#print axioms slow_member
#print axioms lone_pass_joint_fail
-- 6 refutations
#print axioms need_cross
#print axioms need_axis
#print axioms need_symm
#print axioms need_cyc
#print axioms need_refl
#print axioms halved_bound_false
-- 6 tightness instances
#print axioms tight_eps
#print axioms tight_da
#print axioms tight_dc
#print axioms tight_ds
#print axioms tight_dr
#print axioms tight_mix
-- 2 work instances
#print axioms work_all_positive
#print axioms work_two_members
-- gate G7's refutation (in the file, not one of the 35)
#print axioms doubled_g_false
