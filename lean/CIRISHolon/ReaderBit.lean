/-
# Inside a beat the reader bit is part of a walker's mode

ENCOUNTER-1's walkers each carry a reader bit of their own (`Encounter.LR`). A9a's first question to the research lead
(`conformance/unify/A9A_LOCAL_STATE_STAKE_2.md`, section 6, Q1) asks what "one to a mode" counts on such walkers: the
mode with the walker's reader bit in it, its reading (a), or the mode with the bit left out, its reading (b). This file
answers it inside a beat, while the bits are there, for two walkers of the kind that an exchange multiplies by its sign,
on ENCOUNTER-1's own read. `CrewReader.lean` answers it from one beat to the next, where the readers are read off.

## PROVED

1. `signKind_capWithBit`: THE KIND GIVES READING (a). Where the two walkers share a site, a spin and a reader bit the
   amplitude is zero. `LinkCrew.one_to_a_mode` has this for any number of walkers and words.
2. `both_signKind`: THE KIND IS KEPT by any one operator applied alike to the two walkers, each with its own reader bit:
   every hop and every read of ENCOUNTER-1's beat. `LinkCrew.pair_kind_kept` has it for the pair's whole walk, the
   meeting in it.
3. `capWithoutBit_not_kept`: READING (b) IS NOT KEPT. Two walkers at one site with spin up and spin down, both reader
   bits false, are of that kind and share no site and spin (`upDown_signKind`, `upDown_capWithoutBit`). One read of each
   by its own reader, at any angle `θ` with `sin θ ≠ 0` and `cos θ ≠ 0`, leaves the amplitude
   `-i cos θ sin θ (1 - i) / sqrt 3` on both walkers at that site with spin up, their bits false and true
   (`shared_amplitude`, `colour_01`).
4. `capWithoutBit_kept_at_zero`: at the angle of no read the state stays as it is and the cap of reading (b) stands, so
   3 asks for the angle's sine.
5. `reader_bit_in_mode`: at ENCOUNTER-1's angle `π/60`, all of it at once.
6. `beat_hop_leaves_site`: EVERY HOP OF THE BEAT MOVES THE WALKER OFF ITS SITE (`hop_leaves_site`; `theHops_weights`:
   no hop's weight is a multiple of three). So a reader bit that stays at a site takes no two of a walker's reads in a
   row. The read's reader is one reader, kept across the beat and turned at every hop (`ReadStack.lean`): it takes all
   fifteen.

So with a reader bit of each walker's own, the cap of reading (b) is no sector of the walk: a read leaves it. Reading
(b)'s count, at most two of one word on a site, is what the kind gives with the reader bit at the site
(`LinkCrew.most_two_on_a_site`). Q1 is the question of the reader's place, and no choice beside it. By 6, of the two
places `LinkCrew` counts, the walker's own and the site's, a reader turned at every hop has the walker's own. A third
place is between the walkers, one reader for them all.

## WHAT THIS DOES NOT GIVE

* That ENCOUNTER-1's read is the read's forced reader. 6 places a reader turned at every hop with the walker; whether
  the stake's read is that reader is its QA, the research lead's. With one bit at every site the count is reading
  (b)'s.
* The end of a beat. There the readers are read off and fresh ones start. Two walkers of one word with a reader each
  are then no longer of one kind, and with one reader between them they are (`CrewReader.two_alike_iff_as_one`). The
  kind that is kept counts no reader bit, so its count is reading (b)'s (`CrewReader.most_two_of_a_word`).
* The kind. Nothing here chooses between the sign and no sign.
* A whole step of the beat. 3 is one read at one site; that the hop, the meeting and the read together leave reading
  (b)'s cap is not stated.
* Three walkers or more, two words or more, or a size: no weight is read.

## RELATIONAL

The thing is the pair with both reader bits. The read that leaves reading (b)'s cap is each walker's by its own reader:
the two bits end different, and by them the two walkers are told apart at one site and spin. With the bits left out of
the state the statement cannot be written.

## CREDIT

The walkers, their reader bits and the read: ENCOUNTER-1 (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`), on HAND-9's
read. The two readings and their counts: A9a's LOCAL-STATE-2 (`LocalState.lean`, `table_fine`, `table_readingB`). One to
a state with every quantum number counted: Pauli (1925).
-/
import Mathlib
import CIRISHolon.Encounter

namespace CIRISHolon.ReaderBit

open Matrix Complex
open CIRISHolon.Encounter

noncomputable section

/-- The kind an exchange multiplies by its sign: the two walkers exchanged, each with its own reader bit. -/
def SignKind (Ψ : PR → ℂ) : Prop := ∀ p : PR, Ψ (p.2, p.1) = -Ψ p

/-- One to a mode with the reader bit counted in the mode: Q1's reading (a). -/
def CapWithBit (Ψ : PR → ℂ) : Prop := ∀ p : PR, p.1 = p.2 → Ψ p = 0

/-- One to a mode with the reader bit left out of the mode: Q1's reading (b). -/
def CapWithoutBit (Ψ : PR → ℂ) : Prop := ∀ p : PR, p.1.1 = p.2.1 → Ψ p = 0

/-- Each walker read once by its own reader. -/
def readBoth (θ : ℝ) : Matrix PR PR ℂ := lift1 (read θ) * lift2 (read θ)

/-- The origin of the box. -/
def origin : Site := fun _ => 0

/-- Spin up at the origin, reader bit false. -/
def upF : LR := ((origin, 0), false)

/-- Spin down at the origin, reader bit false. -/
def dnF : LR := ((origin, 1), false)

/-- Spin up at the origin, reader bit true. -/
def upT : LR := ((origin, 0), true)

/-- The amplitude one at `a`, zero elsewhere. -/
def at1 (a : LR) : LR → ℂ := fun x => if x = a then 1 else 0

/-- Spin up and spin down at one site, both reader bits false, in the sign kind. -/
def upDown : PR → ℂ := fun p => at1 upF p.1 * at1 dnF p.2 - at1 dnF p.1 * at1 upF p.2

theorem signKind_capWithBit (Ψ : PR → ℂ) (h : SignKind Ψ) : CapWithBit Ψ := by
  rintro ⟨a, b⟩ hp
  simp only at hp
  subst hp
  have h1 := h (a, a)
  simp only at h1
  linear_combination (1 / 2 : ℂ) * h1

theorem upDown_signKind : SignKind upDown := by
  intro p
  simp only [upDown]
  ring

theorem upDown_capWithoutBit : CapWithoutBit upDown := by
  intro p hp
  have t1 : at1 upF p.1 * at1 dnF p.2 = 0 := by
    unfold at1
    by_cases h1 : p.1 = upF
    · by_cases h2 : p.2 = dnF
      · exfalso
        rw [h1, h2] at hp
        simp [upF, dnF] at hp
      · simp [h2]
    · simp [h1]
  have t2 : at1 dnF p.1 * at1 upF p.2 = 0 := by
    unfold at1
    by_cases h1 : p.1 = dnF
    · by_cases h2 : p.2 = upF
      · exfalso
        rw [h1, h2] at hp
        simp [upF, dnF] at hp
      · simp [h2]
    · simp [h1]
  simp only [upDown, t1, t2, sub_zero]

theorem lift_apply (U V : Matrix LR LR ℂ) (p q : PR) : (lift1 U * lift2 V) p q = U p.1 q.1 * V p.2 q.2 := by
  have hr : ∀ r : PR, lift1 U p r * lift2 V r q =
      if r = (q.1, p.2) then U p.1 q.1 * V p.2 q.2 else 0 := by
    rintro ⟨r1, r2⟩
    simp only [lift1, lift2, Prod.mk.injEq]
    by_cases h1 : r1 = q.1 <;> by_cases h2 : r2 = p.2
    · subst h1; subst h2; simp
    · have h2' : ¬ p.2 = r2 := fun h => h2 h.symm
      simp [h1, h2, h2']
    · simp [h1, h2]
    · have h2' : ¬ p.2 = r2 := fun h => h2 h.symm
      simp [h1, h2, h2']
  rw [Matrix.mul_apply]
  simp_rw [hr]
  simp

theorem lift_mulVec_at (U V : Matrix LR LR ℂ) (a b : LR) (p : PR) :
    (lift1 U * lift2 V).mulVec (fun q : PR => at1 a q.1 * at1 b q.2) p = U p.1 a * V p.2 b := by
  show ∑ q : PR, (lift1 U * lift2 V) p q * (at1 a q.1 * at1 b q.2) = _
  simp_rw [lift_apply]
  rw [Fintype.sum_prod_type]
  simp [at1]

theorem readBoth_upDown (θ : ℝ) (p : PR) :
    (readBoth θ).mulVec upDown p = read θ p.1 upF * read θ p.2 dnF - read θ p.1 dnF * read θ p.2 upF := by
  have h : upDown = (fun q : PR => at1 upF q.1 * at1 dnF q.2) - (fun q : PR => at1 dnF q.1 * at1 upF q.2) := by
    funext q; rfl
  rw [h, readBoth, Matrix.mulVec_sub, Pi.sub_apply, lift_mulVec_at, lift_mulVec_at]

theorem read_upF_upF (θ : ℝ) : read θ upF upF = (Real.cos θ : ℂ) := by simp [Encounter.read, upF]
theorem read_upF_dnF (θ : ℝ) : read θ upF dnF = 0 := by simp [Encounter.read, upF, dnF]
theorem read_upT_dnF (θ : ℝ) : read θ upT dnF = -I * (Real.sin θ : ℂ) * colour 0 1 := by
  simp [Encounter.read, upT, dnF]

theorem colour_01 : colour 0 1 = (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) * (1 - I) := by
  simp [colour, pauli]
  ring

theorem colour_01_ne : colour 0 1 ≠ 0 := by
  rw [colour_01]
  have h3 : ((Real.sqrt 3)⁻¹ : ℝ) ≠ 0 := by positivity
  have h1 : (1 - I : ℂ) ≠ 0 := by
    intro h
    have := congrArg Complex.re h
    simp at this
  exact mul_ne_zero (by exact_mod_cast h3) h1

/-- **The amplitude on two walkers in one site and one spin** after one read: bits false and true. -/
theorem shared_amplitude (θ : ℝ) :
    (readBoth θ).mulVec upDown (upF, upT) = -I * (Real.cos θ : ℂ) * (Real.sin θ : ℂ) * colour 0 1 := by
  rw [readBoth_upDown]
  simp only []
  rw [read_upF_upF, read_upT_dnF, read_upF_dnF]
  ring

/-- **THE CAP WITHOUT THE BIT IS NOT KEPT** by one read of each walker by its own reader. -/
theorem capWithoutBit_not_kept (θ : ℝ) (hs : Real.sin θ ≠ 0) (hc : Real.cos θ ≠ 0) :
    ¬ CapWithoutBit ((readBoth θ).mulVec upDown) := by
  intro h
  have h0 := h (upF, upT) rfl
  rw [shared_amplitude] at h0
  have hne : (-I * (Real.cos θ : ℂ) * (Real.sin θ : ℂ) * colour 0 1) ≠ 0 := by
    refine mul_ne_zero (mul_ne_zero (mul_ne_zero ?_ ?_) ?_) colour_01_ne
    · simp
    · exact_mod_cast hc
    · exact_mod_cast hs
  exact hne h0

/-- **THE KIND IS KEPT** by any one operator applied to both walkers, each with its own reader bit. -/
theorem both_signKind (M : Matrix LR LR ℂ) (Ψ : PR → ℂ) (h : SignKind Ψ) :
    SignKind ((lift1 M * lift2 M).mulVec Ψ) := by
  intro p
  show ∑ q : PR, (lift1 M * lift2 M) (p.2, p.1) q * Ψ q = -∑ q : PR, (lift1 M * lift2 M) p q * Ψ q
  simp_rw [lift_apply]
  rw [← Finset.sum_neg_distrib]
  refine Fintype.sum_equiv (Equiv.prodComm LR LR) _ _ ?_
  intro q
  have hq : Ψ (q.2, q.1) = -Ψ q := h q
  simp only [Equiv.prodComm_apply, Prod.swap, hq]
  ring

/-- The read at no strength is the identity, entry by entry. -/
theorem read_zero_apply (p a : LR) : read 0 p a = at1 a p := by
  obtain ⟨⟨x, s⟩, b⟩ := p
  obtain ⟨⟨y, t⟩, c⟩ := a
  by_cases hx : x = y <;> by_cases hs : s = t <;> by_cases hb : b = c <;>
    simp [Encounter.read, at1, hx, hs, hb]

theorem readBoth_zero_upDown : (readBoth 0).mulVec upDown = upDown := by
  funext p
  rw [readBoth_upDown]
  simp only [read_zero_apply, upDown]

/-- **AT NO STRENGTH THE CAP STANDS**: the state stays as it is. -/
theorem capWithoutBit_kept_at_zero : CapWithoutBit ((readBoth 0).mulVec upDown) := by
  rw [readBoth_zero_upDown]
  exact upDown_capWithoutBit

/- PLANTED FALSE (must fail): the angle's sine not asked for, so the angle of no read among them.
theorem capWithoutBit_not_kept_planted (θ : ℝ) (hc : Real.cos θ ≠ 0) :
    ¬ CapWithoutBit ((readBoth θ).mulVec upDown) :=
  capWithoutBit_not_kept θ hc hc
-/

/- PLANTED FALSE (must fail): the cap with the bit counted, which the kind keeps.
theorem capWithBit_not_kept_planted (θ : ℝ) (hs : Real.sin θ ≠ 0) (hc : Real.cos θ ≠ 0) :
    ¬ CapWithBit ((readBoth θ).mulVec upDown) :=
  capWithoutBit_not_kept θ hs hc
-/

/-- **AT THE STAKED ANGLE**: at `π/60` one read keeps the kind, keeps the cap with the bit counted, and breaks the
    cap with the bit left out. -/
theorem reader_bit_in_mode :
    SignKind upDown ∧ CapWithoutBit upDown ∧
    SignKind ((readBoth (Real.pi / 60)).mulVec upDown) ∧
    CapWithBit ((readBoth (Real.pi / 60)).mulVec upDown) ∧
    ¬ CapWithoutBit ((readBoth (Real.pi / 60)).mulVec upDown) := by
  have hk : SignKind ((readBoth (Real.pi / 60)).mulVec upDown) := both_signKind _ _ upDown_signKind
  have hpos : 0 < Real.pi / 60 := by positivity
  have hlt : Real.pi / 60 < Real.pi / 2 := by linarith [Real.pi_pos]
  have hs : Real.sin (Real.pi / 60) ≠ 0 :=
    (Real.sin_pos_of_pos_of_lt_pi hpos (by linarith [Real.pi_pos])).ne'
  have hc : Real.cos (Real.pi / 60) ≠ 0 :=
    (Real.cos_pos_of_mem_Ioo ⟨by linarith [Real.pi_pos], hlt⟩).ne'
  exact ⟨upDown_signKind, upDown_capWithoutBit, hk, signKind_capWithBit _ hk, capWithoutBit_not_kept _ hs hc⟩

/-! ## 6. The walker leaves its site at every hop -/

/-- No hop of the beat has a weight that is a multiple of three. -/
theorem theHops_weights : ∀ s ∈ theHops, ((s.2 : ℕ) : ZMod 3) ≠ 0 := by
  decide

/-- **A hop moves the walker off its site**: between a mode and a mode at the same site the hop has no entry. -/
theorem hop_leaves_site (a : Fin 3) (w : ℕ) (hw : (w : ZMod 3) ≠ 0) (p q : Mode) (h : p.1 = q.1) :
    hop a w p q = 0 := by
  simp only [hop]
  refine Finset.sum_eq_zero (fun b _ => ?_)
  rw [ite_eq_right_iff]
  intro hp
  exfalso
  rw [h, shiftBy] at hp
  have h0 : q.1 + 0 = q.1 + Pi.single a (if b then (w : ZMod 3) else -(w : ZMod 3)) := by
    rw [add_zero]; exact hp
  have hd := congrFun (add_left_cancel h0) a
  rw [Pi.single_eq_same] at hd
  cases b
  · exact hw (neg_eq_zero.mp (by simpa using hd.symm))
  · exact hw (by simpa using hd.symm)

/-- **Every hop of the beat moves the walker off its site.** A reader bit that stays at a site takes no two of a
    walker's reads in a row. -/
theorem beat_hop_leaves_site (s : Fin 3 × ℕ) (hs : s ∈ theHops) (p q : Mode) (h : p.1 = q.1) :
    hop s.1 s.2 p q = 0 :=
  hop_leaves_site s.1 s.2 (theHops_weights s hs) p q h

/- PLANTED FALSE (must fail): a hop of weight three claimed to move the walker off its site.
theorem hop_leaves_site_planted (a : Fin 3) (p q : Mode) (h : p.1 = q.1) : hop a 3 p q = 0 :=
  hop_leaves_site a 3 (by decide) p q h
-/

end

end CIRISHolon.ReaderBit

#print axioms CIRISHolon.ReaderBit.reader_bit_in_mode
#print axioms CIRISHolon.ReaderBit.capWithoutBit_not_kept
#print axioms CIRISHolon.ReaderBit.both_signKind
#print axioms CIRISHolon.ReaderBit.capWithoutBit_kept_at_zero
#print axioms CIRISHolon.ReaderBit.signKind_capWithBit
#print axioms CIRISHolon.ReaderBit.beat_hop_leaves_site
