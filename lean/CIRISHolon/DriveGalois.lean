/-
CIRISHolon.DriveGalois: a drive by a unit number of hops is a Galois conjugation.

`DriveProgram` says that a thing at mode `k` driven by whole hops `m` feels the undriven frame at the mode `m k`.
`GaloisDrive` says that, for `u` prime to `4 L`, going from the mode `t` of the `L`-grid to the mode `hand u * u t` is the
conjugation `ζ ↦ ζ^u` of the `4 L`-th roots of unity. This file joins them: make every hop of a walk `u` times as long,
and every rational polynomial relation among the numbers it gives is a relation of the plain walk, and the reverse.

The hand. The conjugation fixes the sign of a sine only up to `hand u`, which is `1` when `u ≡ 1 (mod 4)` and `-1` when
`u ≡ 3 (mod 4)`. So the plain walk that the drive at the mode `t` is conjugate to stands at `handMode L u t`: the mode `t`
itself in the first case, and its mirror `-t` (modulo `2 L`) in the second. A frame is a palindrome and its half-trace is
the same at a mode and at its mirror, so for a frame's half-trace the hand drops out. For the beat's it does not.

PROVED (every `L ≥ 1` and every `u` prime to `4 L`, unless said otherwise):

  * `wave_longHops`         hops `u` times as long are the same walk at `u` times the mode (every `u`, any list of
                            sub-steps, any real mode).
  * `longHops_eq_drivenMode`
                            the walk with long hops at the mode `t` is the walk of `GaloisDrive` at the mode
                            `hand u * u * handMode L u t` (every `u`).
  * `drive_relation`        every rational polynomial relation among the components of plain walks at the modes
                            `handMode L u t` holds exactly when it holds among those of the walks with long hops at `t`.
  * `driven_beat_trace_isConjRoot`
                            the beat's half-trace under the drive has the minimal polynomial over `ℚ` of the plain
                            beat's at `handMode L u t`.
  * `beat_hand_needed`      there the hand cannot be dropped: at `L = 4`, `u = 3`, `t = (1, 1, 1)` the plain beat's
                            half-trace is `1` and the driven beat's is `-1`.
  * `driven_frame_trace_isConjRoot`
                            a frame's half-trace under the drive has the minimal polynomial of the plain frame's at the
                            same mode `t`.
  * `frame_eq_wave`, `driven_eq_longHops`
                            `DriveProgram`'s undriven frame, on the turns of the `L`-grid, is the spine's frame 0, and its
                            driven frame, `u` hops on each axis, is the spine's frame 0 with long hops (every `L`, `u`).
  * `driven_trace_isConjRoot`, `driven_relation`
                            the two conjugations on `DriveProgram`'s own driven frame: its half-trace at the same mode,
                            and all four components with the hand.
  * `walk_driven_trace_isConjRoot`
                            on `DriveProgram`'s own walk, the 32-grid, for every odd `u`.

NOT HERE. `DriveProgram` allows three different hop numbers on the three axes. One conjugation is one number `u`, so these
theorems are for the same `u` on all three axes. "Galois conjugation" is stated as what it does, the same relations and the
same minimal polynomial over `ℚ`; no field automorphism is built as an object.

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.DriveProgram
import CIRISHolon.GaloisDrive

namespace CIRISHolon.DriveGalois

open Real Quaternion CIRISHolon.StraightLine CIRISHolon.GaloisDrive

noncomputable section

/-! ## The spine's walk with long hops -/

/-- The walk with every hop `u` times as long. -/
def longHops (u : ℕ) (l : List SubStep) : List SubStep := l.map fun s => ⟨s.axis, u * s.size⟩

/-- Hops `u` times as long are the same walk at `u` times the mode. -/
theorem wave_longHops (u : ℕ) (h : Axis → ℝ) (l : List SubStep) :
    wave h (longHops u l) = wave (fun a => (u : ℝ) * h a) l := by
  induction l with
  | nil => rfl
  | cons s l ih =>
    have e : waveSub h ⟨s.axis, u * s.size⟩ = waveSub (fun a => (u : ℝ) * h a) s := by
      simp only [waveSub]
      congr 1; push_cast; ring
    change tmul (wave h (longHops u l)) (waveSub h ⟨s.axis, u * s.size⟩) = _
    rw [ih, e]; rfl

/-- The mirror of a mode of the `L`-grid, `-t` modulo `2 L`. -/
def mirror (L : ℕ) (t : Fin 3 → ℕ) : Fin 3 → ℕ := fun j => (2 * L - 1) * t j

/-- The mode whose conjugate the drive by `u` reaches: `t` when `u ≡ 1 (mod 4)`, its mirror when `u ≡ 3 (mod 4)`.
    The case is the one of `GaloisDrive.hand`. -/
def handMode (L u : ℕ) (t : Fin 3 → ℕ) : Fin 3 → ℕ := if u % 4 = 1 then t else mirror L t

/-- A turn is unchanged by a whole number of full turns. -/
theorem rot_sub_full (a : Axis) (x : ℝ) (n : ℕ) : rot a (x - n * (2 * π)) = rot a x := by
  fin_cases a <;> simp [rot, Real.cos_sub_nat_mul_two_pi, Real.sin_sub_nat_mul_two_pi]

/-- The mirror's half-angle is the opposite one, up to whole full turns. -/
theorem halfMode_mirror {L : ℕ} (hL : 0 < L) (t : Fin 3 → ℕ) (j : Axis) :
    halfMode L (mirror L t) j = t j * (2 * π) - halfMode L t j := by
  have hL' : (L : ℝ) ≠ 0 := by exact_mod_cast hL.ne'
  have h1 : 1 ≤ 2 * L := by omega
  simp only [halfMode, mirror]
  push_cast [Nat.cast_sub h1]
  field_simp

/-- **The driven walk stands at the conjugate mode.** The identity holds for every `u`: it is the conjugation that asks
    for `u` prime to `4 L`. -/
theorem longHops_eq_drivenMode (L u : ℕ) (hL : 0 < L) (t : Fin 3 → ℕ) (l : List SubStep) :
    wave (halfMode L t) (longHops u l) = wave (drivenMode L u (handMode L u t)) l := by
  rw [wave_longHops]
  have hs : ∀ s : SubStep, waveSub (fun a => (u : ℝ) * halfMode L t a) s =
      waveSub (drivenMode L u (handMode L u t)) s := by
    intro s
    have e : ∀ t' : Fin 3 → ℕ, halfMode L (fun i => u * t' i) s.axis = u * halfMode L t' s.axis := by
      intro t'; simp only [halfMode]; push_cast; ring
    simp only [waveSub, drivenMode, e]
    by_cases h : u % 4 = 1
    · simp [hand, handMode, h]
    · simp only [hand, handMode, h, ite_false, halfMode_mirror hL]
      rw [← rot_sub_full s.axis _ (s.size * u * t s.axis)]
      congr 1; push_cast; ring
  induction l with
  | nil => rfl
  | cons s l ih => simp only [wave, ih, hs]

/-- **The drive is a Galois conjugation.** Every rational polynomial relation among the components of plain walks at the
    modes `handMode L u (t a)` holds exactly when it holds among the same components of the walks with hops `u` times as
    long at the modes `t a`. -/
theorem drive_relation {κ : Type*} (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (l : κ → List SubStep)
    (t : κ → Fin 3 → ℕ) (c : κ → Fin 4) (F : MvPolynomial κ ℚ) :
    MvPolynomial.aeval (fun a => part (wave (halfMode L (handMode L u (t a))) (l a)) (c a)) F = 0 ↔
      MvPolynomial.aeval (fun a => part (wave (halfMode L (t a)) (longHops u (l a))) (c a)) F = 0 := by
  simp only [longHops_eq_drivenMode L u hL]
  exact wave_relation_scale L u hL hu l (fun a => handMode L u (t a)) c F

/-- The beat's half-trace under the drive is a conjugate over `ℚ` of the plain beat's at `handMode L u t`. -/
theorem driven_beat_trace_isConjRoot (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (t : Fin 3 → ℕ) :
    IsConjRoot ℚ (wave (halfMode L (handMode L u t)) beat).re (wave (halfMode L t) (longHops u beat)).re := by
  rw [longHops_eq_drivenMode L u hL]
  exact beat_trace_isConjRoot L u hL hu _

/-- A frame's half-trace is the same at a mode and at its mirror. -/
theorem frame_trace_mirror {L : ℕ} (hL : 0 < L) (t : Fin 3 → ℕ) (r : Fin 3) :
    (wave (halfMode L (mirror L t)) (frame r)).re = (wave (halfMode L t) (frame r)).re := by
  have e : ∀ j : Axis, Real.cos (2 * halfMode L (mirror L t) j) = Real.cos (2 * halfMode L t j) := by
    intro j
    rw [halfMode_mirror hL, ← Real.cos_nat_mul_two_pi_sub (2 * halfMode L t j) (2 * t j)]
    congr 1; push_cast; ring
  simp only [wave_frame_re, frameCos, e]

/-- **A frame needs no hand.** A frame's half-trace under the drive is a conjugate over `ℚ` of the plain frame's at the
    same mode. -/
theorem driven_frame_trace_isConjRoot (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (t : Fin 3 → ℕ)
    (r : Fin 3) :
    IsConjRoot ℚ (wave (halfMode L t) (frame r)).re (wave (halfMode L t) (longHops u (frame r))).re := by
  have h := (carries_wave hL (odd_of_coprime hu) (handMode L u t) (frame r)).1.isConjRoot (by omega) hu
  rw [← longHops_eq_drivenMode L u hL] at h
  have e : (wave (halfMode L (handMode L u t)) (frame r)).re = (wave (halfMode L t) (frame r)).re := by
    unfold handMode
    split_ifs
    · rfl
    · exact frame_trace_mirror hL t r
  rwa [e] at h

/-! ## The beat needs the hand -/

/-- One walk after another: the later walk's turn stands on the left (`HeldPatterns.wave_append`, without its imports). -/
private theorem wave_append (h : Axis → ℝ) (l₁ l₂ : List SubStep) :
    wave h (l₁ ++ l₂) = tmul (wave h l₂) (wave h l₁) := by
  induction l₁ with
  | nil => ext <;> simp [wave, tmul]
  | cons s l ih =>
    rw [List.cons_append]
    simp only [wave, ih]
    ext <;> simp only [tmul] <;> ring

/-- The beat's half-trace at a mode alike on the three axes whose double hop is a quarter turn, either way. -/
theorem beat_trace_diag (θ : ℝ) (h : Real.cos (2 * θ) = 0) :
    (wave (fun _ => θ) beat).re = Real.sin (2 * θ) ^ 3 := by
  have p := Real.sin_sq_add_cos_sq θ
  have f0 : wave (fun _ => θ) (frame 0) = ⟨0, 0, 0, Real.sin (2 * θ)⟩ := by
    simp only [frame_zero, wave, waveSub, rot_zero, rot_one, rot_two, tmul, Nat.cast_one, one_mul, Nat.cast_ofNat, h]
    ext <;> simp only [] <;> try ring1
    linear_combination (Real.sin (2 * θ) * (Real.sin θ ^ 2 + Real.cos θ ^ 2 + 1)) * p
  have f1 : wave (fun _ => θ) (frame 1) = ⟨0, Real.sin (2 * θ), 0, 0⟩ := by
    simp only [frame_one, wave, waveSub, rot_zero, rot_one, rot_two, tmul, Nat.cast_one, one_mul, Nat.cast_ofNat, h]
    ext <;> simp only [] <;> try ring1
    linear_combination (Real.sin (2 * θ) * (Real.sin θ ^ 2 + Real.cos θ ^ 2 + 1)) * p
  have f2 : wave (fun _ => θ) (frame 2) = ⟨0, 0, Real.sin (2 * θ), 0⟩ := by
    simp only [frame_two, wave, waveSub, rot_zero, rot_one, rot_two, tmul, Nat.cast_one, one_mul, Nat.cast_ofNat, h]
    ext <;> simp only [] <;> try ring1
    linear_combination (Real.sin (2 * θ) * (Real.sin θ ^ 2 + Real.cos θ ^ 2 + 1)) * p
  rw [beat, wave_append, wave_append, f0, f1, f2]
  simp only [tmul]; ring

/-- **The beat's hand cannot be dropped.** At `L = 4`, `u = 3` and the mode `(1, 1, 1)` the plain beat's half-trace is `1`
    and the driven beat's is `-1`; `3` is prime to `4 L = 16`, and the two are not conjugate over `ℚ`. -/
theorem beat_hand_needed :
    Nat.Coprime 3 (4 * 4) ∧
      ¬ IsConjRoot ℚ (wave (halfMode 4 fun _ => 1) beat).re (wave (halfMode 4 fun _ => 1) (longHops 3 beat)).re := by
  refine ⟨by norm_num, ?_⟩
  have e1 : (2 : ℝ) * (π * (1 : ℕ) / (4 : ℕ)) = π / 2 := by push_cast; ring
  have e3 : (2 : ℝ) * ((3 : ℕ) * (π * (1 : ℕ) / (4 : ℕ))) = π / 2 + π := by push_cast; ring
  have a : (wave (halfMode 4 fun _ => 1) beat).re = 1 := by
    have := beat_trace_diag (π * (1 : ℕ) / (4 : ℕ)) (by rw [e1, Real.cos_pi_div_two])
    rw [e1, Real.sin_pi_div_two, one_pow] at this
    exact this
  have b : (wave (halfMode 4 fun _ => 1) (longHops 3 beat)).re = -1 := by
    have := beat_trace_diag ((3 : ℕ) * (π * (1 : ℕ) / (4 : ℕ)))
      (by rw [e3, Real.cos_add_pi, Real.cos_pi_div_two, neg_zero])
    rw [e3, Real.sin_add_pi, Real.sin_pi_div_two] at this
    rw [wave_longHops]
    exact this.trans (by norm_num)
  rw [a, b]
  intro h
  have h1 : minpoly ℚ (1 : ℝ) = minpoly ℚ (-1 : ℝ) := h
  have h2 := minpoly.aeval ℚ (-1 : ℝ)
  rw [← h1, minpoly.one] at h2
  norm_num at h2

/-! ## `DriveProgram`'s own driven frame -/

/-- A quaternion as a turn. -/
def toTurn (q : ℍ[ℝ]) : Turn := ⟨q.re, q.imI, q.imJ, q.imK⟩

theorem toTurn_mul (p q : ℍ[ℝ]) : toTurn (p * q) = tmul (toTurn p) (toTurn q) := by
  ext <;> simp [toTurn, tmul]

theorem toTurn_qrot (a : Fin 3) (θ : ℝ) : toTurn (Drive.qrot a θ) = rot a θ := by
  fin_cases a <;> rfl

/-- The turns of the `L`-grid: the turn on axis `a` by `j` steps of `π / L`. -/
def gridTurn (L : ℕ) (a : Fin 3) (j : ℤ) : (ℍ[ℝ])ˣ := Drive.qturn a (π * j / L)

theorem gridTurn_val (L : ℕ) (a : Fin 3) (j : ℤ) : (gridTurn L a j : ℍ[ℝ]) = Drive.qrot a (π * j / L) := rfl

/-- The grid's turns add their angles. -/
theorem gridTurn_adds (L : ℕ) : Drive.AddsAngles (gridTurn L) := by
  intro a i j
  apply Units.ext
  rw [Units.val_mul, gridTurn_val, gridTurn_val, gridTurn_val, Drive.qrot_add]
  congr 1
  push_cast
  ring

/-- `DriveProgram`'s walk is the 32-grid. -/
theorem gridTurn_32 : gridTurn 32 = Drive.walkTurn := by
  funext a j
  simp only [gridTurn, Drive.walkTurn, Nat.cast_ofNat]

/-- The undriven frame of `DriveProgram` is the spine's frame 0 at the same mode. -/
theorem frame_eq_wave (L : ℕ) (t : Fin 3 → ℕ) :
    toTurn ((Drive.frame (gridTurn L) (t 0) (t 1) (t 2) : (ℍ[ℝ])ˣ) : ℍ[ℝ]) = wave (halfMode L t) (frame 0) := by
  have one_tmul : ∀ q : Turn, tmul ⟨1, 0, 0, 0⟩ q = q := by intro q; ext <;> simp [tmul]
  have e : π * ((2 * (t 2 : ℤ) : ℤ) : ℝ) / L = 2 * (π * t 2 / L) := by push_cast; ring
  simp only [Drive.frame, Units.val_mul, gridTurn_val, toTurn_mul, toTurn_qrot, e, frame_zero, wave, waveSub,
    one_tmul, halfMode, Nat.cast_one, one_mul, Nat.cast_ofNat, Int.cast_natCast]

/-- The driven frame of `DriveProgram`, `u` hops on each axis, is the frame with hops `u` times as long. -/
theorem driven_eq_longHops (L u : ℕ) (t : Fin 3 → ℕ) :
    toTurn ((Drive.driven (gridTurn L) u u u (t 0) (t 1) (t 2) : (ℍ[ℝ])ˣ) : ℍ[ℝ])
      = wave (halfMode L t) (longHops u (frame 0)) := by
  have h := frame_eq_wave L (fun j => u * t j)
  simp only [Nat.cast_mul] at h
  rw [Drive.driven_frame_scaled_mode (gridTurn_adds L), h, wave_longHops]
  congr 1
  funext a
  simp only [halfMode]; push_cast; ring

/-- **A drive by a unit number of hops is a Galois conjugation.** For `u` prime to `4 L`, the half-trace of the frame a
    thing at mode `t` feels under the drive by `u` hops on each axis is a conjugate over `ℚ` of the half-trace of the
    undriven frame at the same mode. -/
theorem driven_trace_isConjRoot (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (t : Fin 3 → ℕ) :
    IsConjRoot ℚ ((Drive.frame (gridTurn L) (t 0) (t 1) (t 2) : (ℍ[ℝ])ˣ) : ℍ[ℝ]).re
      ((Drive.driven (gridTurn L) u u u (t 0) (t 1) (t 2) : (ℍ[ℝ])ˣ) : ℍ[ℝ]).re := by
  have h := driven_frame_trace_isConjRoot L u hL hu t 0
  rw [← frame_eq_wave, ← driven_eq_longHops] at h
  exact h

/-- **The same for all four components.** Every rational polynomial relation among the components of undriven frames at
    the modes `handMode L u (t a)` holds exactly when it holds among the same components of the frames driven by `u` hops
    on each axis at the modes `t a`. -/
theorem driven_relation {κ : Type*} (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (t : κ → Fin 3 → ℕ)
    (c : κ → Fin 4) (F : MvPolynomial κ ℚ) :
    MvPolynomial.aeval (fun a => part (toTurn ((Drive.frame (gridTurn L) (handMode L u (t a) 0)
        (handMode L u (t a) 1) (handMode L u (t a) 2) : (ℍ[ℝ])ˣ) : ℍ[ℝ])) (c a)) F = 0 ↔
      MvPolynomial.aeval (fun a => part (toTurn ((Drive.driven (gridTurn L) u u u (t a 0) (t a 1) (t a 2) :
        (ℍ[ℝ])ˣ) : ℍ[ℝ])) (c a)) F = 0 := by
  simp only [frame_eq_wave, driven_eq_longHops]
  exact drive_relation L u hL hu (fun _ => frame 0) t c F

/-- **On `DriveProgram`'s own walk**, the 32-grid: the drive by any odd number of hops on each axis is a Galois
    conjugation of the frame's half-trace. -/
theorem walk_driven_trace_isConjRoot (u : ℕ) (hu : Odd u) (t : Fin 3 → ℕ) :
    IsConjRoot ℚ ((Drive.frame Drive.walkTurn (t 0) (t 1) (t 2) : (ℍ[ℝ])ˣ) : ℍ[ℝ]).re
      ((Drive.driven Drive.walkTurn u u u (t 0) (t 1) (t 2) : (ℍ[ℝ])ˣ) : ℍ[ℝ]).re := by
  have h : u.Coprime (4 * 32) := (Nat.coprime_two_right.mpr hu).pow_right 7
  rw [← gridTurn_32]
  exact driven_trace_isConjRoot 32 u (by norm_num) h t

end

end CIRISHolon.DriveGalois
