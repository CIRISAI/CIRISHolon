/-
Theorems that close holes a reader found in LinkField, LinkGauss and LinkLedger on 2026-12-29, for the session that
edits those files: each names no library file and is checked alone. Not a library file.
-/
import CIRISHolon.WordCurrent
import CIRISHolon.LinkGauss
open CIRISHolon CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField CIRISHolon.LinkGauss CIRISHolon.WordCurrent
noncomputable section
namespace Add
variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]
/- links_needed for whole values -/
theorem links_needed_whole (S : Spin V) (c : Charge S G) (g : Site → G) (u : Links G) (a : Axis) (n : ℕ) (hn : 0 < n)
    (h : ∀ ψ : Site → V, linkHop S c u a n (gaugeField c g ψ) = gaugeField c g (linkHop S c u a n ψ))
    (x : Site) (v : V) : S.dn a (c.act (g (move a (n : ℤ) x)) v) = S.dn a (c.act (g x) v) := by
  have hne : move a (-(n : ℤ)) x ≠ move a (n : ℤ) x := by
    intro hh
    have h' := congrFun hh a
    simp only [move, if_true] at h'
    omega
  have key := congrFun (h (fun y => if y = move a (n : ℤ) x then c.act (along u a n x) v else 0)) x
  have hcomm : c.act (-(along u a n x)) (c.act (g (move a (n : ℤ) x)) (c.act (along u a n x) v))
      = c.act (g (move a (n : ℤ) x)) v := by
    rw [← c.act_add, ← c.act_add]
    have e : -(along u a n x) + g (move a (n : ℤ) x) + along u a n x = g (move a (n : ℤ) x) := by abel
    rw [e]
  simp only [linkHop, gaugeField, if_true, if_neg hne, c.act_at_zero, up_zero, zero_add, c.act_neg_act] at key
  rw [hcomm, c.act_dn] at key
  exact key

/- a site phase that varies does not commute with a translation -/
example : ∃ (g : Site → ℤ), ∃ x : Site, g (move 0 1 x) ≠ g x := ⟨fun x => x 0, fun _ => 0, by simp [move]⟩
/- the corners, in every link field: a sign that a move multiplies by ε passes the step as ε -/
theorem linkHop_corner (S : Spin V) (c : Charge S G) (χ : Site → ℤ) (a : Axis) (n : ℕ) (ε : ℤ)
    (h₁ : ∀ x, χ (move a (-(n : ℤ)) x) = ε * χ x) (h₂ : ∀ x, χ (move a (n : ℤ) x) = ε * χ x)
    (u : Links G) (ψ : Site → V) (x : Site) :
    linkHop S c u a n (fun y => χ y • ψ y) x = (ε * χ x) • linkHop S c u a n ψ x := by
  have hz : ∀ (T : V → V), (∀ v w, T (v + w) = T v + T w) → ∀ (k : ℤ) v, T (k • v) = k • T v := by
    intro T hT k v
    exact map_zsmul (AddMonoidHom.mk' T hT) k v
  simp only [linkHop, h₁, h₂]
  rw [hz _ (c.act_map_add _), hz _ (c.act_map_add _), hz _ (S.up_add a), hz _ (S.dn_add a), smul_add]
theorem gaugeField_corner {S : Spin V} (c : Charge S G) (g : Site → G) (χ : Site → ℤ) (ψ : Site → V) :
    gaugeField c g (fun y => χ y • ψ y) = fun y => χ y • gaugeField c g ψ y := by
  funext y
  exact map_zsmul (AddMonoidHom.mk' (c.act (g y)) (c.act_map_add (g y))) (χ y) (ψ y)
/- the join of the turns to the current -/
theorem current_is_response {M : Type} [AddCommGroup M] (S : Spin V) (f : V → M) (a : Axis) (n : ℕ) (ψ : Site → V) (y : Site) :
    current S f a n ψ y = ∑ k ∈ Finset.range n,
      (turnFwd (bump a y (1 : ℤ)) a n (move a (-(k : ℤ)) y) • f (S.up a (ψ (move a (-(k : ℤ)) y)))
        + turnBack (bump a y (1 : ℤ)) a n (move a ((k : ℤ) + 1) y) • f (S.dn a (ψ (move a ((k : ℤ) + 1) y)))) := by
  unfold current
  refine Finset.sum_congr rfl fun k hk => ?_
  have h := link_turns_what_current_counts a y (1 : ℤ) n
  rw [h.1 k (Finset.mem_range.mp hk), h.2.1 k (Finset.mem_range.mp hk), one_smul, neg_smul, one_smul, sub_eq_add_neg]
/- a read's hop with the links' own field commutes with the constraint -/
def fluxCarryFwd (q : G) (a : Axis) (n : ℕ) (Ψ : Site → Flux G → V) : Site → Flux G → V :=
  fun x E => Ψ (move a (-(n : ℤ)) x) (E + fluxString q a n (move a (-(n : ℤ)) x))
theorem fluxCarryFwd_gaussMul (q : G) (φ : (Site → G) → V → V) (a : Axis) (n : ℕ) (Ψ : Site → Flux G → V) :
    fluxCarryFwd q a n (gaussMul q φ Ψ) = gaussMul q φ (fluxCarryFwd q a n Ψ) := by
  funext x E
  simp only [fluxCarryFwd, gaussMul]
  rw [sector_fwd]
def fluxCarryBack (q : G) (a : Axis) (n : ℕ) (Ψ : Site → Flux G → V) : Site → Flux G → V :=
  fun x E => Ψ (move a (n : ℤ) x) (E - fluxString q a n x)
theorem fluxCarryBack_gaussMul (q : G) (φ : (Site → G) → V → V) (a : Axis) (n : ℕ) (Ψ : Site → Flux G → V) :
    fluxCarryBack q a n (gaussMul q φ Ψ) = gaussMul q φ (fluxCarryBack q a n Ψ) := by
  funext x E
  simp only [fluxCarryBack, gaussMul]
  rw [sector_back]
/- a change of the angles that breaks the transformation keeps Gauss's law all the same -/
example (f : V → ℤ) : KeepsGauss f (faraday (fun _ => noLinks) : LState V G ℤ → LState V G ℤ) := keepsGauss_faraday f _
/- the dressed pair's planted statement is TRUE at n = 0 -/
example (q : G) (a : Axis) (s : Site) : pairSector q (-q) s (move a ((0:ℕ) : ℤ) s) (0 : Flux G) = 0 := by
  have h := dressed_pair q a 0 s
  rwa [fluxString_zero] at h
/- step in periodic links keeps the torus -/
theorem onTorus_linkHop_periodic (S : Spin V) (c : Charge S G) (u : Links G) (L : ℤ) (hu : ∀ b, OnTorus L (u b))
    (a : Axis) (n : ℕ) (ψ : Site → V) (hψ : OnTorus L ψ) : OnTorus L (linkHop S c u a n ψ) := by
  intro b x
  have hal : ∀ y, along u a n (move b L y) = along u a n y := by
    intro y; unfold along
    refine Finset.sum_congr rfl fun k _ => ?_
    rw [move_comm a b, hu a b]
  simp only [linkHop]
  rw [move_comm a b, move_comm a b, hal, hal, hψ, hψ]
section S
abbrev W := Fin 2 × Fin 2
def q1 (w : W) : ℤ := w.1.val
def q2 (w : W) : ℤ := w.2.val
def swapK (v : W → V) : W → V := fun w => v (w.2, w.1)
theorem swap_keeps_total {G : Type} [AddCommGroup G] (S : Spin V) (c : Charge S G) (g : G) (v : W → V) :
    swapK ((wordCharge S c q1).act g ((wordCharge S c q2).act g v))
      = (wordCharge S c q1).act g ((wordCharge S c q2).act g (swapK v)) := by
  funext w
  show c.act (q1 (w.2, w.1) • g) (c.act (q2 (w.2, w.1) • g) (v (w.2, w.1))) = c.act (q1 w • g) (c.act (q2 w • g) (v (w.2, w.1)))
  rw [← c.act_add, ← c.act_add]
  congr 1
  simp only [q1, q2]; abel
/- the torus: a total divergence over a box is zero for a field of period L -/
theorem torus_axis_zero {M : Type} [AddCommGroup M] (F : ℤ → M) (L : ℕ) (h : ∀ j, F (j + L) = F j) :
    ∑ j ∈ Finset.range L, (F (j : ℤ) - F ((j : ℤ) - 1)) = 0 := by
  have h0 := Finset.sum_range_sub (fun j : ℕ => F ((j : ℤ) - 1)) L
  simp only [Nat.cast_add, Nat.cast_one, Nat.cast_zero, add_sub_cancel_right, zero_sub] at h0
  rw [h0]
  have := h (-1)
  rw [show (-1 : ℤ) + (L : ℤ) = (L : ℤ) - 1 by ring] at this
  rw [this, sub_self]
end S

theorem links_needed_both (S : Spin V) (c : Charge S G) (g : Site → G) (u : Links G) (a : Axis) (n : ℕ) (hn : 0 < n)
    (h : ∀ ψ : Site → V, linkHop S c u a n (gaugeField c g ψ) = gaugeField c g (linkHop S c u a n ψ))
    (x : Site) (v : V) : c.act (g (move a (-(n : ℤ)) x)) v = c.act (g x) v := by
  have h1 := links_needed S c g u a n hn h x v
  have h2 := links_needed_whole S c g u a n hn h (move a (-(n : ℤ)) x) v
  rw [move_back] at h2
  rw [← S.whole a (c.act (g (move a (-(n : ℤ)) x)) v), ← S.whole a (c.act (g x) v), h1, h2]

theorem bare_pair_sector {A : Type} [AddCommGroup A] (q : A) (a : Axis) (n : ℕ) (hn : 0 < n) (s : Site) :
    pairSector q (-q) s (move a (n : ℤ) s) (0 : Flux A) s = -q := by
  have hne : s ≠ move a (n : ℤ) s := by
    intro hh
    have h' := congrFun hh a
    simp only [move, if_true] at h'
    omega
  show divL (0 : Flux A) s - (if s = s then q else 0) - (if s = move a (n : ℤ) s then -q else 0) = -q
  rw [divL_zero, if_pos rfl, if_neg hne]
  abel

theorem ampere_gauge {M : Type} [AddCommGroup M] {S : Spin V} (c : Charge S G) (g : Site → G)
    (P : LState V G M → Axis → Axis → Site → M) (hP : ∀ σ, P (gaugeState c g σ) = P σ) (σ : LState V G M) :
    ampere P (gaugeState c g σ) = gaugeState c g (ampere P σ) := by
  simp only [ampere, hP]
  rfl

theorem faraday_gauge {M : Type} [AddCommGroup M] {S : Spin V} (c : Charge S G) (g : Site → G)
    (Φ : LState V G M → Links G) (hΦ : ∀ σ, Φ (gaugeState c g σ) = gaugeLinks g (Φ σ)) (σ : LState V G M) :
    faraday Φ (gaugeState c g σ) = gaugeState c g (faraday Φ σ) := by
  simp only [faraday, hΦ]
  rfl

theorem pair_ward_density {M : Type} [AddCommGroup M] (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G)
    (K : Site → Site → V → V)
    (hup₁ : ∀ g a v, c₂.act g (S₁.up a v) = S₁.up a (c₂.act g v))
    (hdn₁ : ∀ g a v, c₂.act g (S₁.dn a v) = S₁.dn a (c₂.act g v))
    (hup₂ : ∀ g a v, c₁.act g (S₂.up a v) = S₂.up a (c₁.act g v))
    (hdn₂ : ∀ g a v, c₁.act g (S₂.dn a v) = S₂.dn a (c₁.act g v))
    (hcomm : ∀ g h v, c₂.act g (c₁.act h v) = c₁.act h (c₂.act g v))
    (hK : KeepsPair c₁ c₂ K) (g : Site → G) (u : Links G) (l : List SubStep) (Ψ : Site → Site → V)
    (f : V → M) (hf₁ : Invariant c₁ f) (hf₂ : Invariant c₂ f) (x₁ x₂ : Site) :
    f (pairRun S₁ S₂ c₁ c₂ K (gaugeLinks g u) l (pairGauge c₁ c₂ g Ψ) x₁ x₂)
      = f (pairRun S₁ S₂ c₁ c₂ K u l Ψ x₁ x₂) := by
  rw [pairRun_gauge S₁ S₂ c₁ c₂ K hup₁ hdn₁ hup₂ hdn₂ hcomm hK g u l Ψ]
  show f (c₁.act (g x₁) (c₂.act (g x₂) _)) = _
  rw [hf₁, hf₂]

section Q
variable [Module ℂ V]
/-- **The quarter turns.** The angle is a whole number of quarter turns: `k` turns a value by `i^k`. -/
def quarterCharge (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) : Charge S ℤ where
  act := fun k v => (Complex.I ^ k) • v
  act_zero := fun v => by
    simp only [zpow_zero, one_smul]
  act_add := fun g h v => by
    simp only [zpow_add₀ Complex.I_ne_zero, mul_smul]
  act_map_add := fun g v w => smul_add _ v w
  act_up := fun g a v => (hup a _ v).symm
  act_dn := fun g a v => (hdn a _ v).symm


theorem quarter_period (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (k : ℤ) (v : V) :
    (quarterCharge S hup hdn).act (k + 4) v = (quarterCharge S hup hdn).act k v := by
  have h4 : Complex.I ^ (4 : ℤ) = 1 := by
    have : Complex.I ^ (4 : ℕ) = 1 := Complex.I_pow_four
    exact_mod_cast this
  show (Complex.I ^ (k + 4)) • v = (Complex.I ^ k) • v
  rw [zpow_add₀ Complex.I_ne_zero, h4, mul_one]

theorem quarter_dress_period (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (L k : ℤ) (h : 4 ∣ L * k) (v : V) :
    (quarterCharge S hup hdn).act (L • k) v = v := by
  obtain ⟨m, hm⟩ := h
  have h4 : Complex.I ^ (4 : ℤ) = 1 := by
    have : Complex.I ^ (4 : ℕ) = 1 := Complex.I_pow_four
    exact_mod_cast this
  show (Complex.I ^ (L • k)) • v = v
  rw [smul_eq_mul, hm, zpow_mul, h4, one_zpow, one_smul]
end Q
#print axioms links_needed_both
#print axioms bare_pair_sector
#print axioms ampere_gauge
#print axioms faraday_gauge
#print axioms pair_ward_density
#print axioms quarter_dress_period
end Add
end
