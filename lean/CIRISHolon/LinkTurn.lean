/-
CIRISHolon.LinkTurn: the read built of hops carries the link.

`LinkRead` holds, on finite matrices, that a read built of the walk's hops is dressed with them when the link stands
on the read's hops too (`turnOp_dress`, `beat_dress`), and that a link left off the read's hops shows
(`read_off_the_link_shows`). Both are for a longitudinal link: the phases of a site function. `LinkField` puts any
field on the links of the grid `Z^3` and proves the step covariant under the local transformation of sites and links.
This file states the read's hops with the walk's on the grid, in every link field. No theorem takes the finite matrices
to the walk there.

THE READ'S HOP. `m` is the read's hop in half-cells, and every statement here is for every `m`. The spine reads the turn
at the momentum a cell: the frame turns a wave of `h` a half-cell by the phase at `2h` (`StraightLine.wave_frame_re`),
`Forced` takes one corner into that phase and into `StraightLine.gturn` (`Forced.corner_phase`, `Forced.Phi_corner`),
and the engine's read takes `1 - cos (c k)` at the momentum `k` a cell for a travel of `c` half-cells
(`engine/crates/holon-closure/examples/colour1.rs` for the form; `engine/kernel/SPEC_S1.md`, "One frame", and `coef`
in `engine/crates/holon-closure/src/drift.rs` for the unit). On this grid of half-cells that read is the hop
`m = 2c`, twice the travel's. `turn_is_gturn_at_twice` carries it to the grid: on a wave of `h` a half-cell the turn
with the hop `2n` is `gturn` at `2h` on the sub-step of size `n`. The identity does not tell twice from once: with
the hop `n` the turn is `gturn` at `h` (`turn_is_gturn_at_once`), and the unit is the spine's. Two comments upstream
word it otherwise: `StraightLine.gturn`'s says `k` per half-cell, and `LinkRead.turnOp`'s `m` is the travel's size,
with `T` the hop of a cell. This file's `m` is twice that `m`.

PROVED (no sorry, no new axiom, no native_decide):
  * `linkHop_parts`         the step in a link field is the spin rule on two carried fields: the field carried
                            forward over `n` links with their angles (`carryFwd`), and carried back (`carryBack`).
                            The two are inverse (`carryBack_carryFwd`, `carryFwd_carryBack`).
  * `covariant_carryFwd`, `covariant_carryBack`: each carried field is covariant under the local transformation of
                            sites and links, in every link field.
  * `covariant_id`, `covariant_comp`, `covariant_add`, `covariant_sub`, `covariant_neg`, `covariant_onSite`:
                            covariant maps are closed under the identity, composition, sums, differences, and an
                            on-site additive map that commutes with the charge's action.
  * `covariant_twiceTurn`   THE READ BUILT OF HOPS IS COVARIANT IN EVERY LINK FIELD. Twice the read's turn with the
                            read's hop `m` half-cells, `2 ψ - (carryFwd ψ + carryBack ψ)`, with the link on its
                            hops. `covariant_turn`: the turn itself, `ψ - (1/2)(carryFwd ψ + carryBack ψ)`, on a
                            complex space whose charge is complex-linear. With no field on the links it is
                            `1 - (T^m + T^-m)/2` (`turn_noLinks`), the form of `LinkRead.turnOp`; here it is in
                            every link field and not in a longitudinal one alone.
  * `turn_is_gturn_at_twice` THE READ'S TURN ON THE GRID IS THE SPINE'S `gturn`. On a wave of momentum `h` a
                            half-cell along the axis, the turn with the hop `2n` half-cells and no field on the
                            links is `StraightLine.gturn` on the sub-step of size `n`, at `2h`. With the hop `n`
                            it is `gturn` at `h` (`turn_is_gturn_at_once`): the identity carries the spine's unit
                            to the grid and does not fix it.
  * `pure_gauge_beat`       THE BEAT WITH ITS READS, IN A PURE GAUGE, IS THE FREE BEAT DRESSED. Any list of
                            covariant moves (steps, reads built of hops with the link on them, on-site reads that
                            commute with the charge) in the links of a site function alone is the same list with
                            no links, dressed by the site phases. This is the form of `LinkRead.beat_dress`, the
                            dressed walk with the dressed read, on the grid.
  * `turn_off_the_link`     a planted fault, as a theorem: the read's hops left bare. The transformation of the
                            sites passes such a read only if the site angles at the two ends of its hop act alike.
  * `dress_mulVec`          `LinkRead.dress` on a vector is the site phases, the matrix, and the site phases
                            undone: the same form `LinkField.pure_gauge_is_dress` and `pure_gauge_beat` give on
                            the grid. It unfolds a matrix product and joins no carrier: `LinkSea.sites` takes the
                            functions on a finite torus's index type to the grid's fields of that period, and no
                            theorem takes `LinkRead`'s matrices to the walk there.

WHAT THIS DOES NOT GIVE. A read built of hops does not keep the density: it takes (`LinkRead.taken`). Where what it
takes is booked is not stated here; `LinkField`'s current and Gauss's law are for a read that keeps the density
(`WalkCurrent.Keeps`). The reader's own state is in no state space of this file.

RELATIONAL (`conformance/gravity/MISFITS.md`). One thing or the set: the set. The transformation acts on the sites
and on the links together, and on the read's hops with the walk's; `turn_off_the_link` and `LinkField.links_needed`
say what fails when one is left out. Reader: the read is a map built of the walk's own hops and carries the link on
them; whether the reader is kept or fresh does not enter, because the statement is for one application of the read.
Joint: covariance is a property of the pair (field, links); no part holds it.

CREDIT. Hops that carry the link in a term of the form `1 - cos`: Wilson (1974; the Erice lectures of 1975, printed
1977), as `LinkRead` credits and `PRIOR_ART.md` row C65 cites.
-/
import CIRISHolon.LinkField
import CIRISHolon.LinkRead

namespace CIRISHolon.LinkTurn

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField

noncomputable section

/-! ## 1. The carried fields, and the closure of covariance -/

section Carry

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]

/-- The field carried forward over `n` links along `a`, turned by the angle of the links it crossed. -/
def carryFwd {S : Spin V} (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) : Site → V :=
  fun x => c.act (along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x))

/-- The field carried back over `n` links along `a`, turned by minus the angle of the links it crossed. -/
def carryBack {S : Spin V} (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) : Site → V :=
  fun x => c.act (-(along u a n x)) (ψ (move a (n : ℤ) x))

/-- **The step is the spin rule on the two carried fields.** -/
theorem linkHop_parts (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    linkHop S c u a n ψ x = S.up a (carryFwd c u a n ψ x) + S.dn a (carryBack c u a n ψ x) := rfl

/-- Carried forward and then back is the field. -/
theorem carryBack_carryFwd {S : Spin V} (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) :
    carryBack c u a n (carryFwd c u a n ψ) = ψ := by
  funext x
  simp only [carryBack, carryFwd]
  rw [move_fwd, c.act_neg_act]

/-- Carried back and then forward is the field. -/
theorem carryFwd_carryBack {S : Spin V} (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) :
    carryFwd c u a n (carryBack c u a n ψ) = ψ := by
  funext x
  simp only [carryBack, carryFwd]
  rw [move_back, c.act_act_neg]

/-- **The field carried forward is covariant**, in every link field. -/
theorem covariant_carryFwd {S : Spin V} (c : Charge S G) (a : Axis) (n : ℕ) :
    Covariant c (fun u => carryFwd c u a n) := by
  intro g u ψ
  funext x
  have h1 : along (gaugeLinks g u) a n (move a (-(n : ℤ)) x) + g (move a (-(n : ℤ)) x)
      = g x + along u a n (move a (-(n : ℤ)) x) := by
    rw [along_gauge, move_back]
    abel
  simp only [carryFwd, gaugeField]
  rw [← c.act_add, h1, c.act_add]

/-- **The field carried back is covariant**, in every link field. -/
theorem covariant_carryBack {S : Spin V} (c : Charge S G) (a : Axis) (n : ℕ) :
    Covariant c (fun u => carryBack c u a n) := by
  intro g u ψ
  funext x
  have h2 : -(along (gaugeLinks g u) a n x) + g (move a (n : ℤ) x) = g x + -(along u a n x) := by
    rw [along_gauge]
    abel
  simp only [carryBack, gaugeField]
  rw [← c.act_add, h2, c.act_add]

/-- The identity is covariant. -/
theorem covariant_id {S : Spin V} (c : Charge S G) : Covariant c (fun _ ψ => ψ) := fun _ _ _ => rfl

/-- **Covariant maps compose.** -/
theorem covariant_comp {S : Spin V} (c : Charge S G) (T₁ T₂ : Links G → (Site → V) → (Site → V))
    (h₁ : Covariant c T₁) (h₂ : Covariant c T₂) : Covariant c (fun u ψ => T₂ u (T₁ u ψ)) := by
  intro g u ψ
  show T₂ (gaugeLinks g u) (T₁ (gaugeLinks g u) (gaugeField c g ψ)) = gaugeField c g (T₂ u (T₁ u ψ))
  rw [h₁ g u ψ, h₂ g u (T₁ u ψ)]

/-- **Covariant maps add.** -/
theorem covariant_add {S : Spin V} (c : Charge S G) (T₁ T₂ : Links G → (Site → V) → (Site → V))
    (h₁ : Covariant c T₁) (h₂ : Covariant c T₂) : Covariant c (fun u ψ x => T₁ u ψ x + T₂ u ψ x) := by
  intro g u ψ
  funext x
  show T₁ (gaugeLinks g u) (gaugeField c g ψ) x + T₂ (gaugeLinks g u) (gaugeField c g ψ) x
      = c.act (g x) (T₁ u ψ x + T₂ u ψ x)
  rw [h₁ g u ψ, h₂ g u ψ, c.act_map_add]
  rfl

/-- The charge's action takes zero to zero. -/
theorem act_zero_value {S : Spin V} (c : Charge S G) (g : G) : c.act g (0 : V) = 0 := by
  have h := c.act_map_add g 0 0
  rw [add_zero] at h
  exact add_left_cancel (a := c.act g 0) (by rw [← h, add_zero])

/-- The charge's action takes a negative to the negative. -/
theorem act_neg_value {S : Spin V} (c : Charge S G) (g : G) (v : V) : c.act g (-v) = -(c.act g v) := by
  have h := c.act_map_add g v (-v)
  rw [add_neg_cancel, act_zero_value] at h
  exact eq_neg_of_add_eq_zero_right h.symm

/-- **The negative of a covariant map is covariant.** -/
theorem covariant_neg {S : Spin V} (c : Charge S G) (T : Links G → (Site → V) → (Site → V))
    (h : Covariant c T) : Covariant c (fun u ψ x => -(T u ψ x)) := by
  intro g u ψ
  funext x
  show -(T (gaugeLinks g u) (gaugeField c g ψ) x) = c.act (g x) (-(T u ψ x))
  rw [h g u ψ, act_neg_value]
  rfl

/-- **Covariant maps subtract.** -/
theorem covariant_sub {S : Spin V} (c : Charge S G) (T₁ T₂ : Links G → (Site → V) → (Site → V))
    (h₁ : Covariant c T₁) (h₂ : Covariant c T₂) : Covariant c (fun u ψ x => T₁ u ψ x - T₂ u ψ x) := by
  intro g u ψ
  funext x
  show T₁ (gaugeLinks g u) (gaugeField c g ψ) x - T₂ (gaugeLinks g u) (gaugeField c g ψ) x
      = c.act (g x) (T₁ u ψ x - T₂ u ψ x)
  rw [h₁ g u ψ, h₂ g u ψ, sub_eq_add_neg, sub_eq_add_neg, c.act_map_add, act_neg_value]
  rfl

/-- **An on-site map that commutes with the charge's action, applied after a covariant map, is covariant.** -/
theorem covariant_onSite {S : Spin V} (c : Charge S G) (R : Site → V → V)
    (hR : ∀ x g v, R x (c.act g v) = c.act g (R x v)) (T : Links G → (Site → V) → (Site → V))
    (h : Covariant c T) : Covariant c (fun u ψ => onSite R (T u ψ)) := by
  intro g u ψ
  show onSite R (T (gaugeLinks g u) (gaugeField c g ψ)) = gaugeField c g (onSite R (T u ψ))
  rw [h g u ψ]
  exact onSite_gauge c R hR g (T u ψ)

/-! ## 2. The read built of hops -/

/-- Twice the read's turn with the read's hop `m` half-cells, the link on its hops:
    `2 ψ - (the field carried forward + the field carried back)`. -/
def twiceTurn {S : Spin V} (c : Charge S G) (u : Links G) (a : Axis) (m : ℕ) (ψ : Site → V) : Site → V :=
  fun x => (ψ x + ψ x) - (carryFwd c u a m ψ x + carryBack c u a m ψ x)

/-- **The read built of hops is covariant in every link field.** -/
theorem covariant_twiceTurn {S : Spin V} (c : Charge S G) (a : Axis) (m : ℕ) :
    Covariant c (fun u => twiceTurn c u a m) :=
  covariant_sub c (fun _ ψ x => ψ x + ψ x) (fun u ψ x => carryFwd c u a m ψ x + carryBack c u a m ψ x)
    (covariant_add c (fun _ ψ => ψ) (fun _ ψ => ψ) (covariant_id c) (covariant_id c))
    (covariant_add c (fun u => carryFwd c u a m) (fun u => carryBack c u a m)
      (covariant_carryFwd c a m) (covariant_carryBack c a m))

/-- Twice the read's turn with its hops left bare: the link is on the walk's hops and not on the read's. -/
def twiceTurnBare {S : Spin V} (c : Charge S G) (a : Axis) (m : ℕ) (ψ : Site → V) : Site → V :=
  twiceTurn c noLinks a m ψ

/-- **A read whose hops are left bare passes the transformation of the sites only where the site angles at the two
    ends of its hop act alike.** If the transformation of the sites alone passes through twice the turn with bare
    hops, on every field, then the site angle `m` half-cells behind acts as the site angle here, on every value. So a
    site function whose angles at the two ends of the read's hop act differently is seen. -/
theorem turn_off_the_link {S : Spin V} (c : Charge S G) (g : Site → G) (a : Axis) (m : ℕ) (hm : 0 < m)
    (h : ∀ ψ : Site → V, twiceTurnBare c a m (gaugeField c g ψ) = gaugeField c g (twiceTurnBare c a m ψ))
    (x : Site) (v : V) : c.act (g (move a (-(m : ℤ)) x)) v = c.act (g x) v := by
  classical
  have hne : move a (-(m : ℤ)) x ≠ x := by
    intro e
    have h1 := congrFun e a
    simp only [move, if_true] at h1
    omega
  have hne2 : move a (m : ℤ) x ≠ move a (-(m : ℤ)) x := by
    intro e
    have h1 := congrFun e a
    simp only [move, if_true] at h1
    omega
  have key := congrFun (h (fun y => if y = move a (-(m : ℤ)) x then v else 0)) x
  simp only [twiceTurnBare, twiceTurn, carryFwd, carryBack, gaugeField, along_noLinks, c.act_zero, neg_zero,
    if_true, if_neg hne.symm, if_neg hne2, act_zero_value, add_zero, zero_sub] at key
  rw [act_neg_value] at key
  exact neg_injective key

/-- **The beat with its reads, in a pure gauge, is the free beat dressed.** Any list of covariant moves in the
    links of the site function `g` alone, on the dressed field, is the dress of the same list with no links. -/
theorem pure_gauge_beat {S : Spin V} (c : Charge S G) (l : List (Links G → (Site → V) → (Site → V)))
    (hl : ∀ T ∈ l, Covariant c T) (g : Site → G) (ψ : Site → V) :
    l.foldl (fun φ T => T (pureGauge g) φ) (gaugeField c g ψ)
      = gaugeField c g (l.foldl (fun φ T => T noLinks φ) ψ) :=
  covariant_list c l hl g noLinks ψ

end Carry

/-! ## 3. The turn itself, on a complex space -/

section Turn

variable {V : Type} [AddCommGroup V] [Module ℂ V] {G : Type} [AddCommGroup G]

/-- The read's turn with the read's hop `m` half-cells and the link on its hops: `ψ - (1/2)(carried forward +
    carried back)`. With no field on the links it is `LinkRead.turnOp`'s form, `1 - (T^m + T^-m) / 2`. -/
def turn {S : Spin V} (c : Charge S G) (u : Links G) (a : Axis) (m : ℕ) (ψ : Site → V) : Site → V :=
  fun x => ψ x - (1 / 2 : ℂ) • (carryFwd c u a m ψ x + carryBack c u a m ψ x)

/-- **The read's turn is covariant in every link field**, for a charge whose action is complex-linear. -/
theorem covariant_turn {S : Spin V} (c : Charge S G) (hc : ∀ (g : G) (z : ℂ) (v : V), c.act g (z • v) = z • c.act g v)
    (a : Axis) (m : ℕ) : Covariant c (fun u => turn c u a m) := by
  intro g u ψ
  funext x
  have hf : carryFwd c (gaugeLinks g u) a m (gaugeField c g ψ) x = gaugeField c g (carryFwd c u a m ψ) x :=
    congrFun (covariant_carryFwd c a m g u ψ) x
  have hb : carryBack c (gaugeLinks g u) a m (gaugeField c g ψ) x = gaugeField c g (carryBack c u a m ψ) x :=
    congrFun (covariant_carryBack c a m g u ψ) x
  show gaugeField c g ψ x - (1 / 2 : ℂ) • (carryFwd c (gaugeLinks g u) a m (gaugeField c g ψ) x
      + carryBack c (gaugeLinks g u) a m (gaugeField c g ψ) x)
      = c.act (g x) (ψ x - (1 / 2 : ℂ) • (carryFwd c u a m ψ x + carryBack c u a m ψ x))
  rw [hf, hb]
  simp only [gaugeField]
  rw [sub_eq_add_neg, sub_eq_add_neg, c.act_map_add, act_neg_value, hc, c.act_map_add]

/-- **With no field on the links the turn is `1 - (T^m + T^-m)/2`**: the field less half the sum of the field `m`
    half-cells behind and the field `m` ahead. That is the form of `LinkRead.turnOp`. -/
theorem turn_noLinks {S : Spin V} (c : Charge S G) (a : Axis) (m : ℕ) (ψ : Site → V) (x : Site) :
    turn c noLinks a m ψ x = ψ x - (1 / 2 : ℂ) • (ψ (move a (-(m : ℤ)) x) + ψ (move a (m : ℤ) x)) := by
  simp only [turn, carryFwd, carryBack, along_noLinks, neg_zero, c.act_zero]

/-- The sum of a phase and its conjugate is twice the cosine. -/
theorem exp_pair (t : ℝ) :
    Complex.exp (-(t : ℂ) * Complex.I) + Complex.exp ((t : ℂ) * Complex.I) = 2 * ((Real.cos t : ℝ) : ℂ) := by
  rw [Complex.ofReal_cos, Complex.two_cos]
  exact add_comm _ _

/-- **The turn with the hop `2n`, on a wave of `h` a half-cell, is `gturn` at `2h` on the sub-step of size `n`.**
    With no field on the links. `2h` is the momentum a cell, which the spine takes into `StraightLine.gturn`: the
    frame turns a wave of `h` a half-cell by the phase at `2h` (`StraightLine.wave_frame_re`), and `Forced` takes
    one corner into that phase and into `gturn` (`Forced.corner_phase`, `Forced.Phi_corner`). So the read's hop
    on this grid is twice the travel's; this identity carries that to the grid and does not prove it
    (`turn_is_gturn_at_once`). -/
theorem turn_is_gturn_at_twice {S : Spin V} (c : Charge S G) (a : Axis) (n : ℕ) (h : ℝ) (ψ : Site → V)
    (x : Site)
    (hb : ψ (move a (-((2 * n : ℕ) : ℤ)) x)
      = Complex.exp (-(((n : ℝ) * (2 * h) : ℝ) : ℂ) * Complex.I) • ψ x)
    (hf : ψ (move a ((2 * n : ℕ) : ℤ) x)
      = Complex.exp ((((n : ℝ) * (2 * h) : ℝ) : ℂ) * Complex.I) • ψ x) :
    turn c noLinks a (2 * n) ψ x = ((gturn (fun _ => 2 * h) ⟨a, n⟩ : ℝ) : ℂ) • ψ x := by
  rw [turn_noLinks, hb, hf, ← add_smul, exp_pair, smul_smul]
  have e : (1 / 2 : ℂ) * (2 * ((Real.cos ((n : ℝ) * (2 * h)) : ℝ) : ℂ))
      = ((Real.cos ((n : ℝ) * (2 * h)) : ℝ) : ℂ) := by ring
  rw [e]
  show ψ x - ((Real.cos ((n : ℝ) * (2 * h)) : ℝ) : ℂ) • ψ x
    = (((1 - Real.cos ((n : ℝ) * (2 * h)) : ℝ)) : ℂ) • ψ x
  rw [Complex.ofReal_sub, Complex.ofReal_one, sub_smul, one_smul]

/-- **The same identity with the hop `n`.** On a wave that turns by `n h` over the hop, the turn with the hop `n`
    half-cells and no field on the links is `StraightLine.gturn` at `h` on the sub-step of size `n`. This and
    `turn_is_gturn_at_twice` are one line at two units of the momentum, so neither tells twice from once: the
    unit is the spine's (`StraightLine.wave_frame_re`, `Forced.corner_phase`, `Forced.Phi_corner`). -/
theorem turn_is_gturn_at_once {S : Spin V} (c : Charge S G) (a : Axis) (n : ℕ) (h : ℝ) (ψ : Site → V)
    (x : Site)
    (hb : ψ (move a (-(n : ℤ)) x) = Complex.exp (-(((n : ℝ) * h : ℝ) : ℂ) * Complex.I) • ψ x)
    (hf : ψ (move a (n : ℤ) x) = Complex.exp ((((n : ℝ) * h : ℝ) : ℂ) * Complex.I) • ψ x) :
    turn c noLinks a n ψ x = ((gturn (fun _ => h) ⟨a, n⟩ : ℝ) : ℂ) • ψ x := by
  rw [turn_noLinks, hb, hf, ← add_smul, exp_pair, smul_smul]
  have e : (1 / 2 : ℂ) * (2 * ((Real.cos ((n : ℝ) * h) : ℝ) : ℂ)) = ((Real.cos ((n : ℝ) * h) : ℝ) : ℂ) := by
    ring
  rw [e]
  show ψ x - ((Real.cos ((n : ℝ) * h) : ℝ) : ℂ) • ψ x = (((1 - Real.cos ((n : ℝ) * h) : ℝ)) : ℂ) • ψ x
  rw [Complex.ofReal_sub, Complex.ofReal_one, sub_smul, one_smul]

/- PLANTED FALSE (must fail): the hop `n` claimed to give `gturn` at `2h`.
theorem turn_once_planted {S : Spin V} (c : Charge S G) (a : Axis) (n : ℕ) (h : ℝ) (ψ : Site → V) (x : Site)
    (hb : ψ (move a (-(n : ℤ)) x) = Complex.exp (-(((n : ℝ) * h : ℝ) : ℂ) * Complex.I) • ψ x)
    (hf : ψ (move a (n : ℤ) x) = Complex.exp ((((n : ℝ) * h : ℝ) : ℂ) * Complex.I) • ψ x) :
    turn c noLinks a n ψ x = ((gturn (fun _ => 2 * h) ⟨a, n⟩ : ℝ) : ℂ) • ψ x :=
  turn_is_gturn_at_once c a n h ψ x hb hf
-/

end Turn

/-! ## 4. `LinkRead.dress` has the form of the same conjugation -/

section Dress

open Matrix

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- **`LinkRead.dress` on a vector**: the site phases undone, the matrix, the site phases. This is the form
    `LinkField.pure_gauge_is_dress` gives the walk on the grid. -/
theorem dress_mulVec (g : n → ℂ) (M : Matrix n n ℂ) (v : n → ℂ) :
    (LinkRead.dress g M) *ᵥ v = fun x => g x * (M *ᵥ fun y => (g y)⁻¹ * v y) x := by
  funext x
  simp only [mulVec, dotProduct, LinkRead.dress_apply]
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl ?_
  intro y _
  ring

end Dress

/- PLANTED FALSE (must fail): the read's hops left bare, claimed covariant.
theorem covariant_twiceTurn_planted {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {S : Spin V}
    (c : Charge S G) (a : Axis) (m : ℕ) : Covariant c (fun _ => twiceTurnBare c a m) :=
  covariant_sub c (fun _ ψ x => ψ x + ψ x) (fun _ ψ x => carryFwd c noLinks a m ψ x + carryBack c noLinks a m ψ x)
    (covariant_add c (fun _ ψ => ψ) (fun _ ψ => ψ) (covariant_id c) (covariant_id c))
    (covariant_add c (fun _ => carryFwd c noLinks a m) (fun _ => carryBack c noLinks a m)
      (covariant_carryFwd c a m) (covariant_carryBack c a m))
-/

end

end CIRISHolon.LinkTurn
