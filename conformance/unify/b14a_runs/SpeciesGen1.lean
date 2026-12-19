import CIRISHolon.Species

/-! # B14a generation 1, the example (rule EXTEND)

Run of the frozen stake `conformance/unify/B14A_SPECIES_STAKE.md` (frozen at 19c80c22),
section 3.2. OUTSIDE the library, so that its placeholder is never read as a species.
`Probe` is a one-constructor type standing for "a pole identified later"; it is not a
pole. Committed in the generation-1 commit, after the generation-0 commit. -/

open CIRISHolon.Species
open CIRISHolon.RelationalEndToEnd CIRISHolon.FinalThree CIRISHolon.ContactEndToEnd Matrix

inductive Probe where | p deriving DecidableEq, Fintype
abbrev Species1 := Species ⊕ Probe
-- E1
theorem gen1_to_gen0 {D : Species1 → Fin 3 → Fin 3 → ℝ} {c : ℝ} (h : EffectiveCone D c) :
    EffectiveCone (fun s => D (Sum.inl s)) c :=
  cone_restrict Sum.inl h
-- E2
theorem gen1_iff (D : Species1 → Fin 3 → Fin 3 → ℝ) (c : ℝ) :
    EffectiveCone D c ↔ EffectiveCone (fun s => D (Sum.inl s)) c ∧ EffectiveCone (fun p => D (Sum.inr p)) c :=
  cone_sum_iff D c
-- E3
theorem gen1_cone_iff_cross (D : Species1 → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species1 → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k) :
    EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
      (x (Sum.inl Species.charged) * ZE = ZB * t (Sum.inl Species.charged) ∧
       x (Sum.inl Species.transverse) * ZE = ZB * t (Sum.inl Species.transverse) ∧
       x (Sum.inr Probe.p) * ZE = ZB * t (Sum.inr Probe.p)) := by
  rw [cone_iff_cross D t x ZE ZB he hb ht axis symm cyc refl]
  constructor
  · intro h; exact ⟨h _, h _, h _⟩
  · rintro ⟨h1, h2, h3⟩ (s | p)
    · cases s; exacts [h1, h2]
    · cases p; exact h3
-- E4
theorem gen1_card : Fintype.card Species1 = 3 := rfl
-- E5: the new generation carries the same reader
def Species1.reader : Species1 → Reader
  | .inl s => s.reader
  | .inr _ => Reader.forcedFixedStart
theorem gen1_reader : ∀ s : Species1, Species1.reader s = Reader.forcedFixedStart := by
  rintro (s | p) <;> rfl
