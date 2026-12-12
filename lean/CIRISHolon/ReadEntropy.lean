/-
CIRISHolon.ReadEntropy: what a read makes, counted.

A thing's flavour vector has a length `r` between zero and one. Length one is a
whole thing: nothing else holds any part of it. A read is one reversible step of
the thing with a fresh piece of the bath (`Read.read_mixture`,
`Antiparticle.dilatedRead_eq_kraus`), and what the thing loses across the read's
axis is what the bath now holds. The entropy of the thing is the size of that
holding, in nats: the thing's two levels are `(1 + r) / 2` and `(1 - r) / 2`
(`ReadEdges.bloch2`), and the entropy is Shannon's count on them.

PROVED:

  * `held_whole`, `held_none`   A whole thing holds no entropy; a thing worn to
                                nothing holds `log 2`, one bit.
  * `held_strictAnti`           The shorter the vector, the more entropy.
  * `held_eq_zero_iff`          The entropy is zero exactly at length one.
  * `beat_makes_entropy`        A beat (a turn, then the read) never lowers a
                                thing's entropy (`Contact.beat_contracts`).
  * `turned_axis_holds`         After a turn by `θ` and the read, the read's own
                                axis holds no entropy exactly when the turn closes.
  * `whole_iff_origin`          With the beat's turn `δ Φ(k)`: the entropy made is
                                zero exactly at the origin of the zone
                                (`ReadEdges.left_alone_iff_origin`). At every other
                                momentum the read makes entropy.

  Across a wall. Two cells, one on each side, joined by a link that keeps the
  weight `w`: each cell alone holds `log 2`, the pair's levels are `(1 + w) / 2`
  and `(1 - w) / 2` on each of its two modes, and what the two sides share with
  each other is half of `S(A) + S(B) - S(AB)`.

  * `pairHeld_eq`, `shared_eq`  The pair holds `2 held w`; the share is
                                `log 2 - held w`.
  * `shared_whole`              A whole link shares `log 2`: the share is the
                                side's own entropy, the count taken with the read
                                off.
  * `shared_none`               A link worn to nothing shares nothing.
  * `shared_strictMono`         The more a link keeps, the more it shares.
  * `beat_lowers_share`         A beat never raises the share.
  * `share_whole_iff_origin`    With the beat's turn `δ Φ(k)`: the share is whole
                                exactly at the origin. The read leaves the origin's
                                share alone and lowers every other.

NOT IN THIS FILE. The count for a cut of the walk, which is this share summed
over the modes of the cut on the grid of the box, and the weight each mode keeps
over the history (`conformance/omega/NODES_READ1_RESULTS.md` gives the rate): the
run reads those.
-/
import CIRISHolon.ReadEdges
import CIRISHolon.Contact
import Mathlib.Analysis.SpecialFunctions.BinaryEntropy

namespace CIRISHolon.ReadEntropy

open Real CIRISHolon.Read

/-- The entropy, in nats, of a thing whose flavour vector has length `r`. -/
noncomputable def held (r : ℝ) : ℝ := binEntropy ((1 + r) / 2)

/-- The length of a flavour vector. -/
noncomputable def len (v : Vec) : ℝ := Real.sqrt (dot v v)

theorem dot_self_nonneg (v : Vec) : 0 ≤ dot v v := by
  have h0 := mul_self_nonneg (v 0)
  have h1 := mul_self_nonneg (v 1)
  have h2 := mul_self_nonneg (v 2)
  simp only [dot]
  linarith

/-- **A whole thing holds no entropy.** -/
theorem held_whole : held 1 = 0 := by
  have h : ((1 : ℝ) + 1) / 2 = 1 := by norm_num
  unfold held
  rw [h, binEntropy_one]

/-- **A thing worn to nothing holds one bit.** -/
theorem held_none : held 0 = Real.log 2 := by
  have h : ((1 : ℝ) + 0) / 2 = 2⁻¹ := by norm_num
  unfold held
  rw [h, binEntropy_two_inv]

theorem held_le (r : ℝ) : held r ≤ Real.log 2 := binEntropy_le_log_two

theorem held_pos {r : ℝ} (h0 : 0 ≤ r) (h1 : r < 1) : 0 < held r :=
  binEntropy_pos (by linarith) (by linarith)

/-- **The entropy is zero exactly at length one.** -/
theorem held_eq_zero_iff (r : ℝ) (h0 : 0 ≤ r) : held r = 0 ↔ r = 1 := by
  unfold held
  rw [binEntropy_eq_zero]
  constructor
  · rintro (h | h) <;> linarith
  · intro h
    right
    rw [h]
    norm_num

/-- **The shorter the vector, the more entropy.** -/
theorem held_strictAnti : StrictAntiOn held (Set.Icc 0 1) := by
  intro a ha b hb hab
  have h2 : (2 : ℝ)⁻¹ = 1 / 2 := by norm_num
  have hA : (1 + a) / 2 ∈ Set.Icc (2 : ℝ)⁻¹ 1 := by
    rw [Set.mem_Icc, h2]
    constructor <;> linarith [ha.1, ha.2]
  have hB : (1 + b) / 2 ∈ Set.Icc (2 : ℝ)⁻¹ 1 := by
    rw [Set.mem_Icc, h2]
    constructor <;> linarith [hb.1, hb.2]
  have hlt : (1 + a) / 2 < (1 + b) / 2 := by linarith
  exact binEntropy_strictAntiOn hA hB hlt

/-- **A beat never lowers a thing's entropy.** -/
theorem beat_makes_entropy (n : Vec) (hn : dot n n = 1) (e : ℝ) (h0 : 0 ≤ e) (h1 : e ≤ 1)
    (φ : ℝ) (v : Vec) (hv : dot v v ≤ 1) :
    held (len v) ≤ held (len (Contact.beat n e φ v)) := by
  have hc := Contact.beat_contracts n hn e h0 h1 φ v
  have hle : len (Contact.beat n e φ v) ≤ len v := Real.sqrt_le_sqrt hc
  have hv1 : len v ≤ 1 := by
    calc len v ≤ Real.sqrt 1 := Real.sqrt_le_sqrt hv
      _ = 1 := Real.sqrt_one
  exact held_strictAnti.antitoneOn ⟨Real.sqrt_nonneg _, le_trans hle hv1⟩
    ⟨Real.sqrt_nonneg _, hv1⟩ hle

/-- **After a turn and the read, the read's axis holds no entropy exactly when
    the turn closes.** -/
theorem turned_axis_holds (n : Vec) (hn : dot n n = 1) (h2 : 0 < n 2 ^ 2) (h2' : n 2 ^ 2 < 1)
    (e θ : ℝ) (he : e ^ 2 < 1) :
    held (len (read n e (ReadEdges.rotZ θ n))) = 0 ↔ Real.cos θ = 1 := by
  rw [held_eq_zero_iff (len (read n e (ReadEdges.rotZ θ n))) (Real.sqrt_nonneg _)]
  constructor
  · intro h
    by_contra hc
    have hlt := ReadEdges.read_rot_shrinks n hn h2 h2' e θ he hc
    have h1 : len (read n e (ReadEdges.rotZ θ n)) < 1 := by
      calc len (read n e (ReadEdges.rotZ θ n)) < Real.sqrt 1 :=
            Real.sqrt_lt_sqrt (dot_self_nonneg _) hlt
        _ = 1 := Real.sqrt_one
    linarith
  · intro hc
    have hf : read n e (ReadEdges.rotZ θ n) = n :=
      (ReadEdges.read_rot_fixed_iff n hn h2' e θ).mpr ((Real.cos_eq_one_iff θ).mp hc)
    unfold len
    rw [hf, hn, Real.sqrt_one]

/-- **The read makes no entropy at the origin, and makes entropy everywhere else.**
    With the beat's turn `δ Φ(k)` and `30 δ < 2π`, the read's axis, turned and read,
    holds no entropy exactly at the momenta where every cosine is one. -/
theorem whole_iff_origin (n : Vec) (hn : dot n n = 1) (h2 : 0 < n 2 ^ 2) (h2' : n 2 ^ 2 < 1)
    (e δ : ℝ) (he : e ^ 2 < 1) (hδ : 0 < δ) (hδ' : δ * 30 < 2 * Real.pi)
    (k : StraightLine.Axis → ℝ) :
    held (len (read n e (ReadEdges.rotZ (δ * StraightLine.Phi k) n))) = 0
      ↔ ∀ a, Real.cos (k a) = 1 := by
  rw [turned_axis_holds n hn h2 h2' e _ he, Real.cos_eq_one_iff,
    ← ReadEdges.read_rot_fixed_iff n hn h2' e,
    ReadEdges.left_alone_iff_origin n hn h2' e δ hδ hδ' k]

/-! ## Across a wall -/

/-- What a pair of cells, one on each side of a wall, holds together when the link
    between them keeps the weight `w`: its two modes have the levels `(1 + w) / 2`
    and `(1 - w) / 2`. -/
noncomputable def pairHeld (w : ℝ) : ℝ := binEntropy ((1 + w) / 2) + binEntropy ((1 - w) / 2)

/-- What the two sides share with each other: half of `S(A) + S(B) - S(AB)`, each
    side alone holding `log 2`. -/
noncomputable def shared (w : ℝ) : ℝ := (Real.log 2 + Real.log 2 - pairHeld w) / 2

theorem pairHeld_eq (w : ℝ) : pairHeld w = 2 * held w := by
  have h : (1 - w) / 2 = 1 - (1 + w) / 2 := by ring
  unfold pairHeld held
  rw [h, binEntropy_one_sub]
  ring

theorem shared_eq (w : ℝ) : shared w = Real.log 2 - held w := by
  unfold shared
  rw [pairHeld_eq]
  ring

/-- **A whole link shares the side's own entropy.** -/
theorem shared_whole : shared 1 = Real.log 2 := by
  rw [shared_eq, held_whole]
  ring

/-- **A link worn to nothing shares nothing.** -/
theorem shared_none : shared 0 = 0 := by
  rw [shared_eq, held_none]
  ring

theorem shared_nonneg (w : ℝ) : 0 ≤ shared w := by
  rw [shared_eq]
  linarith [held_le w]

/-- **The more a link keeps, the more it shares.** -/
theorem shared_strictMono : StrictMonoOn shared (Set.Icc 0 1) := by
  intro a ha b hb hab
  rw [shared_eq, shared_eq]
  have h := held_strictAnti ha hb hab
  linarith

/-- **A worn link shares less than a whole one.** -/
theorem shared_lt_whole {w : ℝ} (h0 : 0 ≤ w) (h1 : w < 1) : shared w < Real.log 2 := by
  rw [shared_eq]
  linarith [held_pos h0 h1]

/-- **A beat never raises the share.** -/
theorem beat_lowers_share (n : Vec) (hn : dot n n = 1) (e : ℝ) (h0 : 0 ≤ e) (h1 : e ≤ 1)
    (φ : ℝ) (v : Vec) (hv : dot v v ≤ 1) :
    shared (len (Contact.beat n e φ v)) ≤ shared (len v) := by
  rw [shared_eq, shared_eq]
  linarith [beat_makes_entropy n hn e h0 h1 φ v hv]

/-- **The read leaves the origin's share whole and lowers every other.** -/
theorem share_whole_iff_origin (n : Vec) (hn : dot n n = 1) (h2 : 0 < n 2 ^ 2)
    (h2' : n 2 ^ 2 < 1) (e δ : ℝ) (he : e ^ 2 < 1) (hδ : 0 < δ) (hδ' : δ * 30 < 2 * Real.pi)
    (k : StraightLine.Axis → ℝ) :
    shared (len (read n e (ReadEdges.rotZ (δ * StraightLine.Phi k) n))) = Real.log 2
      ↔ ∀ a, Real.cos (k a) = 1 := by
  rw [shared_eq, ← whole_iff_origin n hn h2 h2' e δ he hδ hδ' k]
  constructor <;> intro h <;> linarith

end CIRISHolon.ReadEntropy
