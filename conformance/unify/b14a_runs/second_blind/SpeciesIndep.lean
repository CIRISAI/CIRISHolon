import CIRISHolon.ContactEndToEnd

namespace B14aSecond

open CIRISHolon.RelationalEndToEnd CIRISHolon.FinalThree CIRISHolon.ContactEndToEnd Matrix

inductive Species where | charged | transverse deriving DecidableEq, Fintype
instance : Nonempty Species := ⟨Species.charged⟩
inductive Reader where | forcedFixedStart deriving DecidableEq
def Species.reader : Species → Reader := fun _ => Reader.forcedFixedStart
noncomputable def crossResidual (x t ZE ZB : ℝ) : ℝ := (x * ZE - ZB * t) / (ZB * t)
structure EffectiveConeWithin {S : Type*} (D : S → Fin 3 → Fin 3 → ℝ) (c : ℝ) (f : S → ℝ) : Prop where
  positive : 0 < c
  common : ∀ s i j, |D s i j - (if i = j then c^2 else 0)| ≤ f s

theorem L1 : Fintype.card Species = 2 := by decide

theorem L2 : ∀ (p : Species → Prop), (∀ s, p s) ↔ p Species.charged ∧ p Species.transverse := by
  intro p
  constructor
  · intro h; exact ⟨h _, h _⟩
  · rintro ⟨a, b⟩ s; cases s <;> assumption

theorem L3 : ∀ (D : Empty → Fin 3 → Fin 3 → ℝ) (c : ℝ), 0 < c → EffectiveCone D c :=
  fun _ _ hc => ⟨hc, fun s => s.elim⟩

theorem L4 : ∃ (D : Species → Fin 3 → Fin 3 → ℝ), ¬ EffectiveCone D 1 := by
  refine ⟨fun _ _ _ => 0, fun h => ?_⟩
  have := h.common Species.charged 0 0
  norm_num at this

theorem L5 : ∃ (D : Species → Fin 3 → Fin 3 → ℝ),
    (∀ i j, D Species.charged i j = if i = j then (1:ℝ)^2 else 0) ∧ ¬ EffectiveCone D 1 := by
  refine ⟨fun s i j => if s = Species.charged then (if i = j then (1:ℝ)^2 else 0) else 0,
    fun i j => by simp, fun h => ?_⟩
  have := h.common Species.transverse 0 0
  simp at this

theorem L6 (D : Species → Matrix (Fin 3) (Fin 3) ℝ) (t x : Species → ℝ) (ZE ZB : ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s) (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k) :
    EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
      (x Species.charged * ZE = ZB * t Species.charged ∧
        x Species.transverse * ZE = ZB * t Species.transverse) := by
  rw [cone_iff_cross D t x ZE ZB he hb ht axis symm cyc refl]
  exact L2 (fun s => x s * ZE = ZB * t s)

theorem L7 {S T : Type*} (ι : S → T) {D : T → Fin 3 → Fin 3 → ℝ} {c : ℝ}
    (h : EffectiveCone D c) : EffectiveCone (fun s => D (ι s)) c :=
  ⟨h.positive, fun s => h.common (ι s)⟩

theorem L8 {S P : Type*} (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ) :
    EffectiveCone D c ↔ EffectiveCone (fun s => D (Sum.inl s)) c ∧
      EffectiveCone (fun p => D (Sum.inr p)) c := by
  constructor
  · intro h; exact ⟨⟨h.positive, fun s => h.common (Sum.inl s)⟩, ⟨h.positive, fun s => h.common (Sum.inr s)⟩⟩
  · rintro ⟨a, b⟩
    refine ⟨a.positive, fun s => ?_⟩
    cases s with
    | inl s => exact a.common s
    | inr s => exact b.common s

theorem L9 {S P : Type*} (t x : S ⊕ P → ℝ) (ZE ZB : ℝ) :
    (∀ s, x s * ZE = ZB * t s) ↔
      (∀ s, x (Sum.inl s) * ZE = ZB * t (Sum.inl s)) ∧
      (∀ p, x (Sum.inr p) * ZE = ZB * t (Sum.inr p)) := by
  constructor
  · intro h; exact ⟨fun s => h _, fun p => h _⟩
  · rintro ⟨a, b⟩ s
    cases s with
    | inl s => exact a s
    | inr s => exact b s

theorem L10 {S : Type*} [Fintype S] (g : S → ℝ) : ∃ F : ℝ, ∀ s, g s ≤ F :=
  ⟨∑ s, |g s|, fun s =>
    (le_abs_self _).trans (Finset.single_le_sum (f := fun s => |g s|) (fun i _ => abs_nonneg _) (Finset.mem_univ s))⟩

theorem L11 {S T : Type*} (ι : S → T) {D : T → Fin 3 → Fin 3 → ℝ} {c : ℝ} {f : T → ℝ}
    (h : EffectiveConeWithin D c f) :
    EffectiveConeWithin (fun s => D (ι s)) c (fun s => f (ι s)) :=
  ⟨h.positive, fun s => h.common (ι s)⟩

theorem L12 {S P : Type*} (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ) (f : S ⊕ P → ℝ) :
    EffectiveConeWithin D c f ↔
      EffectiveConeWithin (fun s => D (Sum.inl s)) c (fun s => f (Sum.inl s)) ∧
      EffectiveConeWithin (fun p => D (Sum.inr p)) c (fun p => f (Sum.inr p)) := by
  constructor
  · intro h; exact ⟨⟨h.positive, fun s => h.common (Sum.inl s)⟩, ⟨h.positive, fun s => h.common (Sum.inr s)⟩⟩
  · rintro ⟨a, b⟩
    refine ⟨a.positive, fun s => ?_⟩
    cases s with
    | inl s => exact a.common s
    | inr s => exact b.common s

theorem L13 (x t ZE ZB eps : ℝ) (he : 0 < ZE) (hb : 0 < ZB) (ht : 0 < t)
    (h : x / t = ZB / ZE / 9) (hc : |crossResidual x t ZE ZB| ≤ eps) : 8 / 9 ≤ eps := by
  have hx : x = t * ZB / ZE / 9 := by
    field_simp at h ⊢; linarith
  have : crossResidual x t ZE ZB = -(8/9) := by
    unfold crossResidual
    rw [hx]; field_simp; ring
  rw [this] at hc
  have h2 : |(-(8/9) : ℝ)| = 8/9 := by norm_num [abs_neg]
  linarith

/-! Generation 1 -/

inductive Probe where | p deriving DecidableEq, Fintype
abbrev Species1 := Species ⊕ Probe

theorem E1 {D : Species1 → Fin 3 → Fin 3 → ℝ} {c : ℝ} (h : EffectiveCone D c) :
    EffectiveCone (fun s => D (Sum.inl s)) c :=
  L7 Sum.inl h

theorem E2 (D : Species1 → Fin 3 → Fin 3 → ℝ) (c : ℝ) :
    EffectiveCone D c ↔ EffectiveCone (fun s => D (Sum.inl s)) c ∧
      EffectiveCone (fun p => D (Sum.inr p)) c :=
  L8 D c

theorem E3 (D : Species1 → Matrix (Fin 3) (Fin 3) ℝ) (t x : Species1 → ℝ) (ZE ZB : ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s) (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k) :
    EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
      (x (Sum.inl Species.charged) * ZE = ZB * t (Sum.inl Species.charged) ∧
        x (Sum.inl Species.transverse) * ZE = ZB * t (Sum.inl Species.transverse) ∧
        x (Sum.inr Probe.p) * ZE = ZB * t (Sum.inr Probe.p)) := by
  rw [cone_iff_cross D t x ZE ZB he hb ht axis symm cyc refl, L9 t x ZE ZB]
  constructor
  · rintro ⟨a, b⟩
    exact ⟨a Species.charged, a Species.transverse, b Probe.p⟩
  · rintro ⟨a, b, c⟩
    exact ⟨fun s => by cases s <;> assumption, fun p => by cases p; exact c⟩

theorem E4 : Fintype.card Species1 = 3 := by
  rw [Fintype.card_sum]
  have : Fintype.card Probe = 1 := by decide
  rw [L1, this]

def Species1.reader : Species1 → Reader
  | .inl s => s.reader
  | .inr _ => Reader.forcedFixedStart

theorem E5 : ∀ s : Species1, Species1.reader s = Reader.forcedFixedStart := by
  intro s; cases s <;> rfl

/-! G0's plant: refuted. -/

theorem G0_plant_refuted :
    ∃ (D : Species → Matrix (Fin 3) (Fin 3) ℝ) (t x : Species → ℝ) (ZE ZB : ℝ),
      0 < ZE ∧ 0 < ZB ∧ (∀ s, 0 < t s) ∧ (∀ s, D s 0 0 = x s / t s) ∧
      (∀ s, (D s)ᵀ = D s) ∧ (∀ s i j, D s (i+1) (j+1) = D s i j) ∧
      (∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
        cyclicQuad (D s 0 0) (D s 0 1) k) ∧
      ¬ (EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
          (x Species.charged * ZE = ZB * t Species.charged)) := by
  refine ⟨fun s => if s = Species.charged then 1 else 0, fun _ => 1,
    fun s => if s = Species.charged then 1 else 0, 1, 1, one_pos, one_pos, fun _ => one_pos,
    ?_, ?_, ?_, ?_, ?_⟩
  · intro s; by_cases h : s = Species.charged <;> simp [h]
  · intro s; by_cases h : s = Species.charged <;> simp [h]
  · intro s i j; by_cases h : s = Species.charged <;> simp [h, Matrix.one_apply]
  · intro s k; by_cases h : s = Species.charged <;> simp [h, cyclicQuad]
  · intro hiff
    have h1 : (if Species.charged = Species.charged then (1:ℝ) else 0) * 1 = 1 * 1 := by simp
    have := hiff.mpr (by simp)
    have h2 := this.common Species.transverse 0 0
    simp at h2

#print axioms L1
#print axioms L2
#print axioms L3
#print axioms L4
#print axioms L5
#print axioms L6
#print axioms L7
#print axioms L8
#print axioms L9
#print axioms L10
#print axioms L11
#print axioms L12
#print axioms L13
#print axioms E1
#print axioms E2
#print axioms E3
#print axioms E4
#print axioms E5
#print axioms G0_plant_refuted

end B14aSecond
