/-
The twist with its hypothesis on the charge's action: a form for LinkField.lean 595 and 650 and for LinkTwist.lean.
Those files assume `L • θ₀ a = 0` in the angle group. `phaseCharge` has angles in ℝ and `quarterCharge` in ℤ, where
that leaves θ₀ = 0 only. Here the assumption is that the angle `L • θ₀ a` turns nothing. Not a library file.
-/
import CIRISHolon.LinkGauss
namespace CIRISHolon.Mend
open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField

theorem act_neg_period {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {S : Spin V} (c : Charge S G) (g : G)
    (h : ∀ v, c.act g v = v) (v : V) : c.act (-g) v = v := by
  have e := c.act_neg_act g v
  rwa [h v] at e

theorem ramp_keeps_periodic {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {S : Spin V} (c : Charge S G)
    (θ : Axis → G) (L : ℤ) (hθ : ∀ a v, c.act (L • θ a) v = v)
    (ψ : Site → V) (hψ : ∀ a x, ψ (move a L x) = ψ x) (a : Axis) (x : Site) :
    gaugeField c (ramp θ) ψ (move a L x) = gaugeField c (ramp θ) ψ x := by
  show c.act (ramp θ (move a L x)) (ψ (move a L x)) = c.act (ramp θ x) (ψ x)
  rw [hψ, ramp_move, c.act_add, hθ]

theorem twist_period {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] (S : Spin V) (c : Charge S G) (L : ℤ)
    (θ θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) :
    (∀ ψ : Site → V, OnTorus L ψ → OnTorus L (gaugeField c (ramp θ₀) ψ)) ∧
    (∀ ψ : Site → V, OnTorus L ψ → OnTorus L (gaugeField c (fun x => -(ramp θ₀ x)) ψ)) ∧
    (∀ ψ : Site → V, gaugeField c (fun x => -(ramp θ₀ x)) (gaugeField c (ramp θ₀) ψ) = ψ) ∧
    (∀ ψ : Site → V, gaugeField c (ramp θ₀) (gaugeField c (fun x => -(ramp θ₀ x)) ψ) = ψ) ∧
    (∀ ψ : Site → V, OnTorus L ψ → OnTorus L (linkRun S c (uniform θ) l ψ)) ∧
    (∀ ψ : Site → V, linkRun S c (uniform fun a => θ a + θ₀ a) l (gaugeField c (ramp θ₀) ψ)
        = gaugeField c (ramp θ₀) (linkRun S c (uniform θ) l ψ)) := by
  refine ⟨fun ψ hψ a x => ramp_keeps_periodic c θ₀ L hθ₀ ψ hψ a x, ?_, gaugeField_neg c (ramp θ₀),
    gaugeField_neg' c (ramp θ₀), fun ψ hψ => onTorus_linkRun S c θ L l ψ hψ, uniform_shift S c θ θ₀ l⟩
  intro ψ hψ a x
  show c.act (-(ramp θ₀ (move a L x))) (ψ (move a L x)) = c.act (-(ramp θ₀ x)) (ψ x)
  rw [hψ, ramp_move, neg_add, c.act_add, act_neg_period c _ (hθ₀ a)]

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]

/-! ### The torus's fields, its walk and the ramp's dress -/

/-- The fields of the torus of side `L`: the fields of the grid with period `L` along every axis. -/
def Torus (L : ℤ) (V : Type) [AddCommGroup V] : Type := {ψ : Site → V // OnTorus L ψ}

/-- The walk of the torus in the uniform link angle `θ`. -/
def torusRun (S : Spin V) (c : Charge S G) (L : ℤ) (θ : Axis → G) (l : List SubStep) (ψ : Torus L V) :
    Torus L V :=
  ⟨linkRun S c (uniform θ) l ψ.1, onTorus_linkRun S c θ L l ψ.1 ψ.2⟩

/-- The dress of the torus's fields by the ramp of `θ₀`, at an angle with `L θ₀ = 0`: a bijection. -/
def torusDress {S : Spin V} (c : Charge S G) (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) :
    Equiv.Perm (Torus L V) where
  toFun ψ := ⟨gaugeField c (ramp θ₀) ψ.1, (twist_period S c L θ₀ θ₀ hθ₀ []).1 ψ.1 ψ.2⟩
  invFun ψ := ⟨gaugeField c (fun x => -(ramp θ₀ x)) ψ.1, (twist_period S c L θ₀ θ₀ hθ₀ []).2.1 ψ.1 ψ.2⟩
  left_inv ψ := Subtype.ext (gaugeField_neg c (ramp θ₀) ψ.1)
  right_inv ψ := Subtype.ext (gaugeField_neg' c (ramp θ₀) ψ.1)

/-- **The walk of the torus in `θ + θ₀` is the walk in `θ`, dressed.** -/
theorem torusRun_twist (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v)
    (l : List SubStep) (ψ : Torus L V) :
    torusRun S c L (fun a => θ a + θ₀ a) l (torusDress c L θ₀ hθ₀ ψ)
      = torusDress c L θ₀ hθ₀ (torusRun S c L θ l ψ) :=
  Subtype.ext (uniform_shift S c θ θ₀ l ψ.1)

/-- **The two walks are conjugate**, as maps of the torus's fields. -/
theorem torusRun_conj (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v)
    (l : List SubStep) :
    torusRun S c L (fun a => θ a + θ₀ a) l
      = fun ψ => torusDress c L θ₀ hθ₀ (torusRun S c L θ l ((torusDress c L θ₀ hθ₀).symm ψ)) := by
  funext ψ
  have h := torusRun_twist S c L θ θ₀ hθ₀ l ((torusDress c L θ₀ hθ₀).symm ψ)
  rw [Equiv.apply_symm_apply] at h
  exact h

/-! ### A read that is blind to the dress has the twist's period -/

/-- A read of a map of the torus's fields that the dress, as a conjugation, leaves unchanged. -/
def DressBlind {S : Spin V} (c : Charge S G) (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) {M : Type}
    (Φ : (Torus L V → Torus L V) → M) : Prop :=
  ∀ T : Torus L V → Torus L V,
    Φ (fun ψ => torusDress c L θ₀ hθ₀ (T ((torusDress c L θ₀ hθ₀).symm ψ))) = Φ T

/-- **The period.** A read blind to the dress takes the same value on the walk in `θ + θ₀` as on the walk in `θ`. -/
theorem twist_read_period (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v)
    (l : List SubStep) {M : Type} (Φ : (Torus L V → Torus L V) → M) (hΦ : DressBlind c L θ₀ hθ₀ Φ) :
    Φ (torusRun S c L (fun a => θ a + θ₀ a) l) = Φ (torusRun S c L θ l) := by
  rw [torusRun_conj S c L θ θ₀ hθ₀ l]
  exact hΦ _

/- PLANTED FALSE (must fail): the period claimed for every read, blind to the dress or not.
theorem twist_read_period_planted (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) {M : Type} (Φ : (Torus L V → Torus L V) → M) :
    Φ (torusRun S c L (fun a => θ a + θ₀ a) l) = Φ (torusRun S c L θ l) := by
  rw [torusRun_conj S c L θ θ₀ hθ₀ l]
  rfl
-/

/-- **The twist average, on the torus.** With `N` steps of `δ` making one period, `L (N δ) = 0`, the second
    difference in the twist of a read blind to that period's dress, summed over the `N` twists, is zero. -/
theorem twist_sum_zero {M : Type} [AddCommGroup M] (S : Spin V) (c : Charge S G) (L : ℤ) (θ δ : Axis → G) (N : ℕ)
    (hδ : ∀ a v, c.act (L • ((N : ℤ) • δ a)) v = v) (l : List SubStep) (Φ : (Torus L V → Torus L V) → M)
    (hΦ : DressBlind c L (fun a => (N : ℤ) • δ a) hδ Φ) :
    ∑ j ∈ Finset.range N,
      ((Φ (torusRun S c L (fun a => θ a + ((j : ℤ) + 1) • δ a) l)
          - Φ (torusRun S c L (fun a => θ a + (j : ℤ) • δ a) l))
        - (Φ (torusRun S c L (fun a => θ a + (j : ℤ) • δ a) l)
          - Φ (torusRun S c L (fun a => θ a + ((j : ℤ) - 1) • δ a) l))) = 0 := by
  refine twist_average_zero (fun j : ℤ => Φ (torusRun S c L (fun a => θ a + j • δ a) l)) N ?_
  intro j
  show Φ (torusRun S c L (fun a => θ a + (j + (N : ℤ)) • δ a) l)
    = Φ (torusRun S c L (fun a => θ a + j • δ a) l)
  have e : (fun a => θ a + (j + (N : ℤ)) • δ a) = fun a => (θ a + j • δ a) + (N : ℤ) • δ a := by
    funext a
    rw [add_zsmul, add_assoc]
  rw [e]
  exact twist_read_period S c L (fun a => θ a + j • δ a) (fun a => (N : ℤ) • δ a) hδ l Φ hΦ

/-! ### One read that is blind to the dress: the return -/

/-- A map and its conjugate by a bijection return together. -/
theorem conj_iterate_id {X : Type} (e : Equiv.Perm X) (T : X → X) (p : ℕ) :
    (fun x => e (T (e.symm x)))^[p] = id ↔ T^[p] = id := by
  have hs : Function.Semiconj e T (fun x => e (T (e.symm x))) := by
    intro x
    show e (T x) = e (T (e.symm (e x)))
    rw [Equiv.symm_apply_apply]
  have h := hs.iterate_right p
  constructor
  · intro hp
    funext x
    have hx := h x
    rw [hp] at hx
    exact e.injective hx
  · intro hp
    funext y
    have hy := h (e.symm y)
    rw [hp] at hy
    simp only [id_eq, Equiv.apply_symm_apply] at hy
    exact hy.symm

/-- Whether a map of the torus's fields is back at its start after `p` passes is blind to the dress. -/
theorem dressBlind_returns {S : Spin V} (c : Charge S G) (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v)
    (p : ℕ) : DressBlind c L θ₀ hθ₀ (fun T : Torus L V → Torus L V => T^[p] = id) := by
  intro T
  exact propext (conj_iterate_id (torusDress c L θ₀ hθ₀) T p)

/-- **The return has the twist's period.** The walk of the torus in `θ + θ₀` is back at its start after `p` passes
    exactly when the walk in `θ` is. -/
theorem torus_return_period (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v)
    (l : List SubStep) (p : ℕ) :
    (torusRun S c L (fun a => θ a + θ₀ a) l)^[p] = id ↔ (torusRun S c L θ l)^[p] = id :=
  Iff.of_eq (twist_read_period S c L θ θ₀ hθ₀ l (fun T : Torus L V → Torus L V => T^[p] = id)
    (dressBlind_returns c L θ₀ hθ₀ p))

open Classical in
/-- A number that is blind to the dress: `1` where a map of the torus's fields is back at its start after `p`
    passes, `0` where it is not. -/
noncomputable def returnsAt (L : ℤ) (V : Type) [AddCommGroup V] (p : ℕ) (T : Torus L V → Torus L V) : ℤ :=
  if T^[p] = id then 1 else 0

open Classical in
theorem dressBlind_returnsAt {S : Spin V} (c : Charge S G) (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v)
    (p : ℕ) : DressBlind c L θ₀ hθ₀ (returnsAt L V p) := by
  intro T
  unfold returnsAt
  exact if_congr (conj_iterate_id (torusDress c L θ₀ hθ₀) T p) rfl rfl

/-- **The twist average of the return's second difference is zero**: `twist_sum_zero` at a read that takes numbers. -/
theorem returns_twist_sum_zero (S : Spin V) (c : Charge S G) (L : ℤ) (θ δ : Axis → G) (N : ℕ)
    (hδ : ∀ a v, c.act (L • ((N : ℤ) • δ a)) v = v) (l : List SubStep) (p : ℕ) :
    ∑ j ∈ Finset.range N,
      ((returnsAt L V p (torusRun S c L (fun a => θ a + ((j : ℤ) + 1) • δ a) l)
          - returnsAt L V p (torusRun S c L (fun a => θ a + (j : ℤ) • δ a) l))
        - (returnsAt L V p (torusRun S c L (fun a => θ a + (j : ℤ) • δ a) l)
          - returnsAt L V p (torusRun S c L (fun a => θ a + ((j : ℤ) - 1) • δ a) l))) = 0 :=
  twist_sum_zero S c L θ δ N hδ l (returnsAt L V p) (dressBlind_returnsAt c L (fun a => (N : ℤ) • δ a) hδ p)



/- when the dress is one of the torus, on fields: both directions -/
theorem ramp_dress_period {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {S : Spin V} (c : Charge S G) (θ : Axis → G) (L : ℤ) :
    (∀ ψ : Site → V, OnTorus L ψ → OnTorus L (gaugeField c (ramp θ) ψ))
      ↔ ∀ a v, c.act (L • θ a) v = v := by
  constructor
  · intro h a v
    have h1 := h (fun _ => v) (fun _ _ => rfl) a (fun _ => 0)
    have h2 : c.act (ramp θ (move a L (fun _ => 0))) v = c.act (ramp θ (fun _ => 0)) v := h1
    rw [ramp_move, c.act_add] at h2
    have h3 := congrArg (c.act (-(ramp θ (fun _ => 0)))) h2
    rwa [c.act_neg_act, c.act_neg_act] at h3
  · intro h ψ hψ a x
    show c.act (ramp θ (move a L x)) (ψ (move a L x)) = c.act (ramp θ x) (ψ x)
    rw [hψ, ramp_move, c.act_add, h]
/- an instance with a nonzero period: the phase at θ₀ = 2π/L -/
noncomputable section
theorem phase_period {V : Type} [AddCommGroup V] (S : Spin V) [Module ℂ V] (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (L : ℤ) (hL : L ≠ 0) (v : V) :
    (phaseCharge S hup hdn).act (L • (2 * Real.pi / L)) v = v := by
  show Complex.exp (((L • (2 * Real.pi / L) : ℝ) : ℂ) * Complex.I) • v = v
  have e : (L • (2 * Real.pi / L) : ℝ) = 2 * Real.pi := by
    rw [zsmul_eq_mul]; field_simp
  rw [e]; push_cast; rw [Complex.exp_two_pi_mul_I, one_smul]
end
#print axioms twist_period
#print axioms twist_sum_zero
#print axioms returns_twist_sum_zero
#print axioms ramp_dress_period
#print axioms phase_period
end CIRISHolon.Mend
