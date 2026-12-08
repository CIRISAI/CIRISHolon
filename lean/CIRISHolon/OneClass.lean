/-
CIRISHolon.OneClass: a read that sits on one class of sites touches that class
and no other.

This is the locality argument behind "three families, one heavy" (paper 7, T1
and T2; `conformance/omega/MOVING_READ1_STAKE.md`). A read has a place. Written
with its two operators, `K0` does nothing off the read's sites and `K1`
vanishes off them, and both act site by site. Nothing here depends on the
read's axis or strength: it holds for every member of the class of
`CIRISHolon.Read`.

PROVED.

  * `untouched_off`       A site-by-site operator that is the identity off a set
                          `S` leaves alone every state that vanishes on `S`.
  * `killed_off`          A site-by-site operator that vanishes off `S` sends
                          every such state to zero.
  * `phase_covariant`     A site-by-site linear operator commutes with every
                          phase that depends on position alone (T1): the read
                          keeps every translation of momentum exact.
  * `one_class_read`      Sites in three classes, the read on sites of one
                          class: a state on either other class is left exactly
                          as it was by `K0` and sent to zero by `K1`. Its rate
                          is zero. Of the three classes the read's own is the
                          only one it can give a rate: rates `(Γ, 0, 0)`.
  * `one_class_the_read`  The class read of `CIRISHolon.Read`, placed on the
                          sites of one class, leaves every state of the other
                          two classes exactly as it was, for every axis and keep.
  * `plane_in_one_class_from_frame`
                          The same offsets read off the walk's frame: three
                          times the hops already taken, `18` a frame.
  * `plane_in_one_class`  On the tripled lattice the read plane's offsets,
                          doubled, are `0, 3, 6, 12, 15` and rise by `18` a
                          frame: always a multiple of three, so the plane stays
                          in one class at every place and every beat (T2).
-/
import Mathlib.Tactic
import CIRISHolon.Read
import CIRISHolon.StraightLine

namespace CIRISHolon.OneClass

variable {Site V : Type}

/-- An operator that acts site by site. -/
def onSite (k : Site → V → V) (ψ : Site → V) : Site → V := fun x => k x (ψ x)

/-- **Left alone.** If a site-by-site operator is the identity off `S`, it
    leaves alone every state that vanishes on `S`. -/
theorem untouched_off [Zero V] (k : Site → V → V) (S : Set Site)
    (hoff : ∀ x, x ∉ S → ∀ v, k x v = v) (h0 : ∀ x, k x 0 = 0)
    (ψ : Site → V) (hψ : ∀ x, x ∈ S → ψ x = 0) : onSite k ψ = ψ := by
  funext x
  by_cases hx : x ∈ S
  · simp only [onSite, hψ x hx, h0]
  · simp only [onSite, hoff x hx]

/-- **Sent to zero.** If a site-by-site operator vanishes off `S`, it sends every
    state that vanishes on `S` to zero. -/
theorem killed_off [Zero V] (k : Site → V → V) (S : Set Site)
    (hoff : ∀ x, x ∉ S → ∀ v, k x v = 0) (h0 : ∀ x, k x 0 = 0)
    (ψ : Site → V) (hψ : ∀ x, x ∈ S → ψ x = 0) : onSite k ψ = fun _ => 0 := by
  funext x
  by_cases hx : x ∈ S
  · simp only [onSite, hψ x hx, h0]
  · simp only [onSite, hoff x hx]

/-- **T1, covariance.** A site-by-site operator that commutes with scalars
    commutes with every phase that depends on position alone. -/
theorem phase_covariant {R : Type} [SMul R V] (k : Site → V → V)
    (hlin : ∀ x (c : R) (v : V), k x (c • v) = c • k x v)
    (φ : Site → R) (ψ : Site → V) :
    onSite k (fun x => φ x • ψ x) = fun x => φ x • onSite k ψ x := by
  funext x
  simp only [onSite, hlin]

/-- **One class.** Sites fall in three classes and the read sits on sites of the
    class `c0`. A state on any other class is left exactly as it was by the
    read's first operator and sent to zero by its second: the read gives it no
    rate, whatever the read's axis or strength. -/
theorem one_class_read [Zero V] (cls : Site → Fin 3) (c0 : Fin 3) (S : Set Site)
    (hS : ∀ x, x ∈ S → cls x = c0)
    (k0 k1 : Site → V → V)
    (h0off : ∀ x, x ∉ S → ∀ v, k0 x v = v) (h1off : ∀ x, x ∉ S → ∀ v, k1 x v = 0)
    (h00 : ∀ x, k0 x 0 = 0) (h10 : ∀ x, k1 x 0 = 0)
    (c : Fin 3) (hc : c ≠ c0) (ψ : Site → V) (hψ : ∀ x, cls x ≠ c → ψ x = 0) :
    onSite k0 ψ = ψ ∧ onSite k1 ψ = fun _ => 0 := by
  have hz : ∀ x, x ∈ S → ψ x = 0 := fun x hx => hψ x (by rw [hS x hx]; exact fun h => hc h.symm)
  exact ⟨untouched_off k0 S h0off h00 ψ hz, killed_off k1 S h1off h10 ψ hz⟩

/-- The class read placed on the sites of `S`: the read there, nothing elsewhere. -/
noncomputable def placed (S : Set Site) (n : Read.Vec) (e : ℝ) : Site → Read.Vec → Read.Vec := by
  classical exact fun x v => if x ∈ S then Read.read n e v else v

/-- **One class, for the class read.** The read of `CIRISHolon.Read`, placed on
    sites of the class `c0`, leaves every state on another class exactly as it
    was, whatever its axis `n` and keep `e`. -/
theorem one_class_the_read (cls : Site → Fin 3) (c0 : Fin 3) (S : Set Site)
    (hS : ∀ x, x ∈ S → cls x = c0) (n : Read.Vec) (e : ℝ)
    (c : Fin 3) (hc : c ≠ c0) (ψ : Site → Read.Vec) (hψ : ∀ x, cls x ≠ c → ψ x = 0) :
    onSite (placed S n e) ψ = ψ := by
  classical
  have hz : ∀ x, x ∈ S → ψ x = 0 := fun x hx => hψ x (by rw [hS x hx]; exact fun h => hc h.symm)
  refine untouched_off (placed S n e) S ?_ ?_ ψ hz
  · intro x hx v
    simp [placed, hx]
  · intro x
    funext i
    by_cases hx : x ∈ S <;> simp [placed, hx, Read.read, Read.dot]

/-- **T2, the plane stays in one class.** On the tripled lattice the plane's
    offsets after the sub-steps of a frame are `0, 1.5, 3, 6, 7.5` and rise by `9`
    a frame. Doubled, every one is a multiple of three, at every frame. -/
theorem plane_in_one_class :
    ∀ t ∈ ([0, 3, 6, 12, 15] : List ℕ), ∀ n : ℕ, (t + 18 * n) % 3 = 0 := by
  intro t ht n
  simp only [List.mem_cons, List.mem_singleton, List.not_mem_nil, or_false] at ht
  rcases ht with rfl | rfl | rfl | rfl | rfl <;> omega

/-- The plane's offsets on the tripled lattice, doubled, at the five sub-steps of
    frame `r`, taken from the frame itself. The plane `x₁ + x₂ + x₃ = σ` moves by every
    hop, along whichever axis, so before sub-step `i` it has moved by the sizes of the
    hops already taken; a hop of `s` half-cells is `3 s / 2` fine cells, `3 s` doubled. -/
def planeOffsets (r : Fin 3) : List ℕ :=
  (List.range 5).map fun i =>
    3 * (((StraightLine.frame r).take i).map StraightLine.SubStep.size).sum

/-- **T2, from the frame.** The plane's offsets are `0, 3, 6, 12, 15` in every frame
    of the beat, they rise by `3 × 6 = 18` a frame, and every offset at every frame
    is a multiple of three: the plane stays in one class, read off the walk's own
    frame and not from a hand list. -/
theorem plane_in_one_class_from_frame :
    (∀ r : Fin 3, planeOffsets r = [0, 3, 6, 12, 15]) ∧
    (∀ r : Fin 3, 3 * ((StraightLine.frame r).map StraightLine.SubStep.size).sum = 18) ∧
    (∀ r : Fin 3, ∀ t ∈ planeOffsets r, ∀ n : ℕ, (t + 18 * n) % 3 = 0) := by
  refine ⟨by decide, by decide, ?_⟩
  intro r t ht n
  simp only [planeOffsets, List.mem_map] at ht
  obtain ⟨i, _, rfl⟩ := ht
  omega

end CIRISHolon.OneClass
