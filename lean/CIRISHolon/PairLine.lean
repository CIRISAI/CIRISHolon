/-
CIRISHolon.PairLine: a pair is one line, and its weight is the first power.

A contact makes a hole at `k` and a particle at `k ± q`. They are not two things: the particle is the line
going forward and the hole is the same line coming back (`HAND2_NOTE.md`). A thing is a count and a charge
carrier (`Read.State`); the read acts on the carrier and keeps the count (`Read.count_kept`).

One beat of the line, with the forward turn `φ + Δ` and the backward turn `φ - Δ`:
the carrier turned about `z` by the mean `φ`; then the count and the carrier's `z` part mixed by `Δ`, a turn
between them; then the read.

PROVED:

  * `mix_keeps`         The mixing by `Δ` keeps the length of the count and the carrier's `z` part together.
  * `mix_zero`          At `Δ = 0` it does nothing.
  * `lineBeat_zero`     At `Δ = 0`, which is `q = 0`, the line's beat keeps the count and gives the carrier one
                        beat of `Contact.beat`.
  * `lineBeat_iter`     Over `t` beats: the count kept, the carrier `t` beats of `Contact.beat`.
  * `weight_is_first_power`
                        So the pair's weight at beat `t`, the carrier along `n` that comes back from a start along
                        `n`, is `c t = n · M^t n`: the first power of one thing's share.
  * `two_apart_differs` Two things read apart weigh `c t ^ 2`, which is not `c t`: at one beat with a half turn
                        and the read along `x`, `c 1 = -1` and `c 1 ^ 2 = 1`.
-/
import CIRISHolon.Contact

namespace CIRISHolon.PairLine

open CIRISHolon.Read CIRISHolon.Contact

/-- The mixing of the count `a + i b` and the carrier's `z` part `c + i d` by `Δ`:
`x₀ ↦ x₀ cos Δ - i y_z sin Δ`, `y_z ↦ y_z cos Δ - i x₀ sin Δ`, written in real parts. -/
noncomputable def mix (Δ : ℝ) (a b c d : ℝ) : ℝ × ℝ × ℝ × ℝ :=
  (a * Real.cos Δ + d * Real.sin Δ, b * Real.cos Δ - c * Real.sin Δ,
   c * Real.cos Δ + b * Real.sin Δ, d * Real.cos Δ - a * Real.sin Δ)

/-- **The mixing keeps the length.** -/
theorem mix_keeps (Δ a b c d : ℝ) :
    let r := mix Δ a b c d
    r.1 ^ 2 + r.2.1 ^ 2 + r.2.2.1 ^ 2 + r.2.2.2 ^ 2 = a ^ 2 + b ^ 2 + c ^ 2 + d ^ 2 := by
  have h := Real.sin_sq_add_cos_sq Δ
  simp only [mix]
  have e : (a * Real.cos Δ + d * Real.sin Δ) ^ 2 + (b * Real.cos Δ - c * Real.sin Δ) ^ 2
      + (c * Real.cos Δ + b * Real.sin Δ) ^ 2 + (d * Real.cos Δ - a * Real.sin Δ) ^ 2
      = (a ^ 2 + b ^ 2 + c ^ 2 + d ^ 2) * (Real.sin Δ ^ 2 + Real.cos Δ ^ 2) := by ring
  rw [e, h, mul_one]

/-- **At `Δ = 0` the mixing does nothing.** -/
theorem mix_zero (a b c d : ℝ) : mix 0 a b c d = (a, b, c, d) := by
  simp [mix]

/-- The line's state at `q = 0`: a count and a carrier. -/
abbrev Line := ℝ × Vec

/-- One beat of the line at `Δ = 0`: the carrier turned by `φ`, nothing mixed, then the read. -/
noncomputable def lineBeat (n : Vec) (e φ : ℝ) (s : Line) : Line :=
  readState n e (s.1, turnZ φ s.2)

/-- **At `q = 0` the line keeps its count and its carrier takes one beat.** -/
theorem lineBeat_zero (n : Vec) (e φ : ℝ) (s : Line) :
    lineBeat n e φ s = (s.1, Contact.beat n e φ s.2) := rfl

/-- **Over `t` beats.** -/
theorem lineBeat_iter (n : Vec) (e φ : ℝ) (t : ℕ) (s : Line) :
    (lineBeat n e φ)^[t] s = (s.1, (Contact.beat n e φ)^[t] s.2) := by
  induction t generalizing s with
  | zero => rfl
  | succ t ih =>
    rw [Function.iterate_succ_apply, ih, lineBeat_zero, Function.iterate_succ_apply]

/-- One thing's share along `n` after `t` beats. -/
noncomputable def share (n : Vec) (e φ : ℝ) (t : ℕ) : ℝ := dot n ((Contact.beat n e φ)^[t] n)

/-- The pair's weight as one line: the carrier along `n` that comes back from a start along `n`. -/
noncomputable def lineWeight (n : Vec) (e φ : ℝ) (t : ℕ) : ℝ := dot n ((lineBeat n e φ)^[t] (0, n)).2

/-- **The pair's weight is the first power.** -/
theorem weight_is_first_power (n : Vec) (e φ : ℝ) (t : ℕ) : lineWeight n e φ t = share n e φ t := by
  unfold lineWeight share
  rw [lineBeat_iter]

/-- **Two things read apart weigh the square, and the square is not the line.** -/
theorem two_apart_differs : share ![1, 0, 0] (1 / 2) Real.pi 1 ≠ share ![1, 0, 0] (1 / 2) Real.pi 1 ^ 2 := by
  have h : share ![1, 0, 0] (1 / 2) Real.pi 1 = -1 := by
    simp [share, Contact.beat, turnZ, Read.read, dot]
    norm_num
  rw [h]
  norm_num

end CIRISHolon.PairLine
