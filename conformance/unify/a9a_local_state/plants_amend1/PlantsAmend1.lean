/-
A9a LOCAL-STATE-2, amendment 1 (`conformance/unify/A9A_LOCAL_STATE_AMEND1.md`): the plants that have a closed form.

The stake (`conformance/unify/A9A_LOCAL_STATE_STAKE_2.md`, frozen at 2082dcf2) has no closed form in the walk regime
for the classes `walkOn` and `walkAll`; their plants are numeric, for the second instrument, and their values are in
`plant_values_amend1.mjs` beside this file. At the class `spin` (`A` the spin sign, diagonal, commuting with the
walk's travel) three of the added plants do have a closed form at the staked turn `θ = π/12`, because every mode
visits every site once a beat (`walk_orbit_covers`) and every read is then a turn of a reader by `θ a`:

* P-HSW-SPIN (`site_kept_not_divisible_walk`, class `spin`, N = 1, witness `|(0,0)><(0,1)|`): the kept site readers
  give the coherence `cos (2θ) ^ 3`, the fresh channel `cos θ ^ 4 * cos (2θ)` (the branches are at different sites in
  frames 1 and 2 and at one site in frame 3). The plant claims them equal.
* P-SWL-SPIN (`site_walk_not_lone`, class `spin`, N = 2, both sectors, witness `P |(0,0),(1,0)><(0,1),(1,1)| P`): the
  shared site readers give `cos (4θ) ^ 3`, the lone walker carried with private readers `cos (2θ) ^ 6`. The plant
  claims them equal.
* P-JTS-SPIN (`site_joint_triple_sees`, class `spin`, N = 3, both sectors, the parity witnesses with occupant `i` at
  site `i`): every site reader turns by `θ S`, `S` the sum of the three spin signs; the entry `<000| . |111>` of the
  record is `-i X` for the even mixture and `+i X` for the odd, `X = (1/4) (cos 3θ sin 3θ) ^ 3 - (3/4) (cos θ sin θ) ^ 3`.
  The plant (the record fixed by the pair marginals) claims them equal.

Each is convicted here on the arithmetic at `π/12`, in the form the stake's G3 uses for P-H, P-H2, P-HS: a negation
theorem, and the false claim failing in its own `#guard_msgs` block. No statement of the stake links this arithmetic
to the operator (the stake stakes no such link for the walk regime, and an amendment that only adds plants adds no
statement); the link is checked numerically instead: `plant_values_amend1.mjs` computes the operators of
`LocalState.lean` exactly at the stake's rational turn `(4/5, 3/5)` and finds them equal to these closed forms there
(its lines "closed form, ..."). The plants are convicted on the operator by the second instrument (G5).

Imports: `CIRISHolon.LocalStateDraft`, read-only. `LocalState.lean` has no compiled module here (the house rule forbids
`lake build`, and another agent is proving statements in it), so it cannot be imported; the draft carries every
definition and statement with the same bodies (G4, `sigcheck.mjs`: 0 differences). Nothing here edits either file.

Check (from `lean/`): `lake env lean ../conformance/unify/a9a_local_state/plants_amend1/PlantsAmend1.lean`.
-/
import CIRISHolon.LocalStateDraft

namespace CIRISHolon.LocalStateAmend1

open CIRISHolon.LocalStateDraft Matrix

/-- The class `spin` is the spin sign (diagonal): the class the closed forms below are written at. -/
theorem amend1_spin_class : classA .spin = diagonal (fun m => (spinSign m : ℂ)) := rfl

/-- The fact the closed forms rest on: every mode's orbit visits every site once a beat and returns. -/
theorem amend1_visits :
    (∀ m : WalkMode, walkTravel (walkTravel (walkTravel m)) = m) ∧
    (∀ m : WalkMode, ∀ v : Fin 3, (walkTravel m).1 = v ∨ (walkTravel (walkTravel m)).1 = v ∨
      (walkTravel (walkTravel (walkTravel m))).1 = v) :=
  walk_orbit_covers

lemma sqrt3_sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)

/-- P-HSW-SPIN: kept `cos (2θ) ^ 3 = (sqrt 3 / 2) ^ 3` against fresh `cos θ ^ 4 cos (2θ) = (7/16 + sqrt 3 / 4) (sqrt 3 / 2)`
    at `θ = π/12`; equal would need `sqrt 3 = 12/5`. -/
theorem plant_HSW_spin_convicted :
    Real.cos (2 * (Real.pi / 12)) ^ 3 ≠ Real.cos (Real.pi / 12) ^ 4 * Real.cos (2 * (Real.pi / 12)) := by
  have hc : Real.cos (Real.pi / 12) ^ 2 = 1 / 2 + Real.cos (2 * (Real.pi / 12)) / 2 := Real.cos_sq _
  rw [show Real.cos (Real.pi / 12) ^ 4 = (Real.cos (Real.pi / 12) ^ 2) ^ 2 by ring, hc,
    show 2 * (Real.pi / 12) = Real.pi / 6 by ring, Real.cos_pi_div_six]
  intro h
  have hs := sqrt3_sq
  have h3 : Real.sqrt 3 ^ 3 = 3 * Real.sqrt 3 := by rw [pow_succ, hs]
  have hv : Real.sqrt 3 = 12 / 5 := by nlinarith [h, hs, h3]
  rw [hv] at hs
  norm_num at hs

/-- P-SWL-SPIN: shared `cos (4θ) ^ 3 = 1/8` against private `cos (2θ) ^ 6 = 27/64` at `θ = π/12`, both sectors. -/
theorem plant_SWL_spin_convicted :
    Real.cos (4 * (Real.pi / 12)) ^ 3 ≠ Real.cos (2 * (Real.pi / 12)) ^ 6 := by
  rw [show 4 * (Real.pi / 12) = Real.pi / 3 by ring, show 2 * (Real.pi / 12) = Real.pi / 6 by ring,
    Real.cos_pi_div_three, Real.cos_pi_div_six,
    show (Real.sqrt 3 / 2) ^ 6 = (Real.sqrt 3 ^ 2) ^ 3 / 64 by ring, sqrt3_sq]
  norm_num

/-- The record's entry `<000| . |111>` for the parity witnesses at the class `spin`, per site: `X` at the turn `θ`. -/
noncomputable def jointX (θ : ℝ) : ℝ :=
  1 / 4 * (Real.cos (3 * θ) * Real.sin (3 * θ)) ^ 3 - 3 / 4 * (Real.cos θ * Real.sin θ) ^ 3

/-- `X = 5/256` at `θ = π/12` (`cos (π/4) sin (π/4) = 1/2`, `cos (π/12) sin (π/12) = 1/4`). -/
theorem jointX_pi_div_twelve : jointX (Real.pi / 12) = 5 / 256 := by
  have h1 : Real.cos (3 * (Real.pi / 12)) * Real.sin (3 * (Real.pi / 12)) = 1 / 2 := by
    rw [show 3 * (Real.pi / 12) = Real.pi / 4 by ring, Real.cos_pi_div_four, Real.sin_pi_div_four]
    rw [show Real.sqrt 2 / 2 * (Real.sqrt 2 / 2) = Real.sqrt 2 ^ 2 / 4 by ring, Real.sq_sqrt (by norm_num)]
    norm_num
  have h2 : Real.cos (Real.pi / 12) * Real.sin (Real.pi / 12) = 1 / 4 := by
    have := Real.sin_two_mul (Real.pi / 12)
    rw [show 2 * (Real.pi / 12) = Real.pi / 6 by ring, Real.sin_pi_div_six] at this
    linarith
  rw [jointX, h1, h2]
  norm_num

/-- P-JTS-SPIN: the even record's entry `-i X` against the odd record's `+i X` (the plant claims them equal);
    `X = 5/256 ≠ 0` at `θ = π/12`, both sectors. -/
theorem plant_JTS_spin_convicted : -jointX (Real.pi / 12) ≠ jointX (Real.pi / 12) := by
  rw [jointX_pi_div_twelve]
  norm_num

-- The same three plants in the block form: each false claim fails to check. P-SWL-SPIN and P-JTS-SPIN reduce to
-- `False` (both sides rational at `π/12`); P-HSW-SPIN reduces to a linear claim in `sqrt 3` that does not close
-- (`3 sqrt 3 / 8 = 15 sqrt 3 / 32 + 3/8`, which would need `sqrt 3 = 12/5`; its negation is the theorem above).

/--
error: unsolved goals
hc : Real.cos (Real.pi / 12) ^ 2 = 1 / 2 + Real.cos (2 * (Real.pi / 12)) / 2
hs : √3 ^ 2 = 3
h3 : √3 ^ 3 = 3 * √3
⊢ 3 * √3 * (1 / 8) = √3 * (1 / 8) + 3 / 8 + 3 * √3 * (1 / 32)
-/
#guard_msgs in
example : Real.cos (2 * (Real.pi / 12)) ^ 3 = Real.cos (Real.pi / 12) ^ 4 * Real.cos (2 * (Real.pi / 12)) := by
  have hc : Real.cos (Real.pi / 12) ^ 2 = 1 / 2 + Real.cos (2 * (Real.pi / 12)) / 2 := Real.cos_sq _
  rw [show Real.cos (Real.pi / 12) ^ 4 = (Real.cos (Real.pi / 12) ^ 2) ^ 2 by ring, hc,
    show 2 * (Real.pi / 12) = Real.pi / 6 by ring, Real.cos_pi_div_six]
  have hs := sqrt3_sq
  have h3 : Real.sqrt 3 ^ 3 = 3 * Real.sqrt 3 := by rw [pow_succ, hs]
  ring_nf
  rw [h3, hs]
  norm_num

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : Real.cos (4 * (Real.pi / 12)) ^ 3 = Real.cos (2 * (Real.pi / 12)) ^ 6 := by
  rw [show 4 * (Real.pi / 12) = Real.pi / 3 by ring, show 2 * (Real.pi / 12) = Real.pi / 6 by ring,
    Real.cos_pi_div_three, Real.cos_pi_div_six,
    show (Real.sqrt 3 / 2) ^ 6 = (Real.sqrt 3 ^ 2) ^ 3 / 64 by ring, sqrt3_sq]
  norm_num

/--
error: unsolved goals
⊢ False
-/
#guard_msgs in
example : -jointX (Real.pi / 12) = jointX (Real.pi / 12) := by
  rw [jointX_pi_div_twelve]
  norm_num

end CIRISHolon.LocalStateAmend1
