/-
CIRISHolon.CornerRead: the engine's reader beside a corner of the zone.

`CornerHands` derives the hand of each corner from the beat's turning there and proves that with those hands one setting
of the second weak bit in 65,536 gives a family of the Standard Model: the hand rule. It leaves open which rule the
walk's read takes (issue #559; `study/forward/words.hands`, `read_owed`). The library's weak read,
`NuWeakRead.weakRead`, reads the beat's sign against one frame's middle part, `withRead`. That part is zero at a corner,
so the read gives the paper's rule there (`CornerHands.read_today`).

This file puts the engine's reader in that place (the paper's Definition 1.11): one reader kept across the beat and
turned after every one of its fifteen hops about colour's axis `(1, 1, 1)`.

DEFINED
  * `carried x P`     an axis `x` carried back through the hops `P` made before a read: `P⁻¹ · x · P`.
  * `keptAxis k`      colour's axis carried back through the hops before each of the fifteen reads, the fifteen added.
  * `keptTerm k`      the beat's three parts along that axis. At first order in the read's angle `θ` the kept reader is
                      turned by `2 θ / √3` times this over the sine of the beat's own angle: the fifteen reads, moved
                      to the right of the hops, are fifteen turns of the one reader, each by the spin along the carried
                      axis (`carried_is_heisenberg`).
  * `withKept k`      `0 < keptTerm k`: `NuWeakRead.withRead` with the kept reader in place of one frame's middle part.
  * `weakKept k`      `xor (beatEven k) (withKept k)`: `NuWeakRead.weakRead`, its form kept.
  * `readBit s k`     the second weak bit that read gives a state: the beat's bit, turned where the weak force acts.

THE GOAL (`study/forward/words.read`, `goal`; the statements below were written before their proofs)
  * `keptAxis_corner` at a corner the kept axis is `15`, `3` or `-1` along each axis, by how many of the other two
                      momenta are `π`.
  * `keptTerm_corner`, `kept_leaves`   the term is zero at a corner and leaves it, along a step `d`, at the rate
                      `keptRate n d`.
  * `keptRate_colour` along colour's axis the rate is `135`, `-45`, `-1`, `3` at the corners with no, one, two and
                      three `π`s.
  * `rate_is_the_hand`   its sign is the hand of the corner.
  * `above_level`     read against the beat's own sign at the corner it is `135`, `45`, `-1`, `-3`: positive exactly at
                      the corners with at most one `π`, where the hand rule's weak force acts (`CornerHands.hand_weak`).
  * `weak_below`, `weak_above`, `weak_at`   beside a state's corner along colour's axis the weak read is the hand
                      rule's on the side below, the mirror image's on the side above, and the paper's rule at the corner.
  * `sixteen_below`, `sixteen_above`, `sixteen_at`   the sixteen states, each read beside its own corner and given the
                      hand of that corner, are a family of the Standard Model on the side below and its mirror image on
                      the side above. Read at the corners themselves they are neither.
  * `balance_near`, `balance_far`, `no_one_sign`   for every step the rates at the origin and at the three corners with
                      one `π` add to zero, and so do those at the far corner and the three with two. For no step does
                      the reader turn one way at all eight corners.
  * `once_a_frame`    a reader turned once a frame reads the beat's sign at the corner and no hand.

NOT HERE
  * The reader's record at the engine's own angle `π / 60`, past first order. It is a run owed.
  * The neutrino rule's rows. On the fast rows and the rest row the kept term has the sign of `withRead`'s part; on the
    third rows it has the other sign. That is campaign 118's.
-/
import CIRISHolon.CornerHands

namespace CIRISHolon.CornerRead

open CIRISHolon CIRISHolon.StraightLine CIRISHolon.Forced CIRISHolon.NuWeakRead CIRISHolon.CornerHands
open Filter Topology

/-! ## 1. The reader -/

/-- A turn run backward. -/
def tconj (p : Turn) : Turn := ⟨p.re, -p.i, -p.j, -p.k⟩

/-- Colour's axis `(1, 1, 1)`: the axis of the engine's read (the paper's Definition 1.11), whose `A` is this over
    `√3`. -/
def colourAxis : Turn := ⟨0, 1, 1, 1⟩

/-- An axis carried back through the hops `P` made before a read: `P⁻¹ · x · P`. -/
def carried (x P : Turn) : Turn := tmul (tconj P) (tmul x P)

/-- One of a turn's three parts. -/
def part (b : Axis) (p : Turn) : ℝ := ![p.i, p.j, p.k] b

/-- **The kept reader's axis** on a thing of momentum `k`: colour's axis carried back through the hops before each of
    the beat's fifteen reads, the fifteen added. One reader is kept across the beat and turned after every hop. -/
noncomputable def keptAxis (k : Axis → ℝ) (b : Axis) : ℝ :=
  ∑ j ∈ Finset.range 15, part b (carried colourAxis (walkOf k (beat.take (j + 1))))

/-- **The kept reader's term**: the beat's three parts along the kept reader's axis. -/
noncomputable def keptTerm (k : Axis → ℝ) : ℝ := ∑ b : Axis, keptAxis k b * part b (walkOf k beat)

/-- Moving with the kept read: `NuWeakRead.withRead` with the engine's reader in place of one frame's middle part. -/
noncomputable def withKept (k : Axis → ℝ) : Bool := decide (0 < keptTerm k)

/-- The weak read with the engine's reader: `NuWeakRead.weakRead`, its form kept. -/
noncomputable def weakKept (k : Axis → ℝ) : Bool := xor (beatEven k) (withKept k)

/-- The second weak bit a read gives a state: the beat's bit, turned where the weak force acts. -/
noncomputable def readBit (s : State) (k : Axis → ℝ) : Bool := xor s.2.2.2 (weakKept k)

/-- A step along colour's axis. -/
def colourStep : Axis → ℝ := fun _ => 1

/-! ## 2. The kept axis and the kept term at a corner -/

/-- The kept reader's axis at a corner, along axis `b`: `15` where neither of the other two momenta is `π`, `3` where
    one is, `-1` where both are. -/
def axisAt (n : Axis → Bool) (b : Axis) : ℝ := 5 + 4 * (u n (b + 1) + u n (b + 2)) + 2 * (u n (b + 1) * u n (b + 2))

theorem axisAt_values (n : Axis → Bool) (b : Axis) :
    axisAt n b = if n (b + 1) then (if n (b + 2) then -1 else 3) else (if n (b + 2) then 3 else 15) := by
  sorry

/-- **The kept axis at a corner.** -/
theorem keptAxis_corner (n : Axis → Bool) (b : Axis) : keptAxis (corner n) b = axisAt n b := by
  sorry

/-- **At a corner the kept term is zero**: the beat is `±1` there and has no part to read. -/
theorem keptTerm_corner (n : Axis → Bool) : keptTerm (corner n) = 0 := by
  sorry

/-- The rate at which the kept term leaves zero beside a corner, along a step `d`. -/
def keptRate (n : Axis → Bool) (d : Axis → ℝ) : ℝ := ∑ b : Axis, axisAt n b * rate n b * d b

/-- **The kept term beside a corner.** -/
theorem kept_leaves (n : Axis → Bool) (d : Axis → ℝ) :
    HasDerivAt (fun t => keptTerm (near n d t)) (keptRate n d) 0 := by
  sorry

/-- **Along colour's axis: `135`, `-45`, `-1`, `3`** at the corners with no, one, two and three `π`s. -/
theorem keptRate_colour (n : Axis → Bool) :
    keptRate n colourStep = if pis n = 0 then 135 else if pis n = 1 then -45 else if pis n = 2 then -1 else 3 := by
  sorry

/-- The same in one line. -/
theorem keptRate_closed (n : Axis → Bool) :
    keptRate n colourStep =
      33 * sign n + 23 * (u n 0 * u n 1 + u n 1 * u n 2 + u n 2 * u n 0) + 11 * (u n 0 + u n 1 + u n 2) := by
  sorry

/-- **The reader takes the hand.** Along colour's axis the kept term leaves a corner upward exactly where the corner's
    hand is plus. -/
theorem rate_is_the_hand (n : Axis → Bool) : 0 < keptRate n colourStep ↔ hand n = true := by
  sorry

/-- **Read against the beat's own sign at the corner**, the rate is `135`, `45`, `-1`, `-3`. -/
theorem above_level_values (n : Axis → Bool) :
    sign n * keptRate n colourStep =
      if pis n = 0 then 135 else if pis n = 1 then 45 else if pis n = 2 then -1 else -3 := by
  sorry

/-- **It is positive exactly at the corners with at most one `π`**: the corners where the hand rule's weak force acts
    (`CornerHands.hand_weak`), and not those of even parity, where the paper's rule has it act. -/
theorem above_level (n : Axis → Bool) : 0 < sign n * keptRate n colourStep ↔ pis n ≤ 1 := by
  sorry

/-! ## 3. The weak read beside a corner -/

/-- Above a corner along colour's axis the thing moves with the kept read exactly where the hand is plus. -/
theorem withKept_above (n : Axis → Bool) : ∀ᶠ t in 𝓝[>] (0 : ℝ), withKept (near n colourStep t) = hand n := by
  sorry

/-- Below it, exactly where the hand is minus. -/
theorem withKept_below (n : Axis → Bool) : ∀ᶠ t in 𝓝[<] (0 : ℝ), withKept (near n colourStep t) = !hand n := by
  sorry

/-- Beside a corner the beat keeps the sign it has there. -/
theorem beatEven_beside (n : Axis → Bool) (d : Axis → ℝ) :
    ∀ᶠ t in 𝓝 (0 : ℝ), beatEven (near n d t) = decide (pis n % 2 = 0) := by
  sorry

/-- **Below a state's corner the weak read is the hand rule's.** -/
theorem weak_below (s : State) :
    ∀ᶠ t in 𝓝[<] (0 : ℝ),
      (weakKept (near (stateCorner s) colourStep t) = true ↔ isospin4 (wordOf s (handBit s)) ≠ 0) := by
  sorry

/-- **Above it the weak read is the mirror image's**: the hand rule with the second weak bit turned. -/
theorem weak_above (s : State) :
    ∀ᶠ t in 𝓝[>] (0 : ℝ),
      (weakKept (near (stateCorner s) colourStep t) = true ↔ isospin4 (wordOf s (!handBit s)) ≠ 0) := by
  sorry

/-- **At the corner itself it is the paper's rule**, as `NuWeakRead.weakRead_corner`: the kept term is zero there. -/
theorem weak_at (s : State) : weakKept (kCorner s) = !(odd s) := by
  sorry

theorem bit_below (s : State) :
    ∀ᶠ t in 𝓝[<] (0 : ℝ), readBit s (near (stateCorner s) colourStep t) = handBit s := by
  sorry

theorem bit_above (s : State) :
    ∀ᶠ t in 𝓝[>] (0 : ℝ), readBit s (near (stateCorner s) colourStep t) = !handBit s := by
  sorry

theorem bit_at (s : State) : readBit s (kCorner s) = forcedBit s := by
  sorry

/-! ## 4. The sixteen, read -/

/-- The sixteen second weak bits, each state read at a step `t` along colour's axis from its own corner. -/
noncomputable def readL (t : ℝ) : List Bool :=
  (List.range 16).map fun i => readBit (stateAt i) (near (cornerAt i) colourStep t)

/-- **Read below their corners, the sixteen are a family of the Standard Model**, colours and hands included: each
    state with the hand of its corner and the second weak bit that the kept reader gives it. -/
theorem sixteen_below : ∀ᶠ t in 𝓝[<] (0 : ℝ), (reading hand (readL t) : Multiset (ℤ × ℤ × ℤ)) = family := by
  sorry

/-- **Read above their corners they are the family's mirror image.** -/
theorem sixteen_above : ∀ᶠ t in 𝓝[>] (0 : ℝ), (reading hand (readL t) : Multiset (ℤ × ℤ × ℤ)) = CornerHands.mirror := by
  sorry

/-- **Read at the corners themselves they are neither.** -/
theorem sixteen_at :
    (reading hand (readL 0) : Multiset (ℤ × ℤ × ℤ)) ≠ family ∧
    (reading hand (readL 0) : Multiset (ℤ × ℤ × ℤ)) ≠ CornerHands.mirror := by
  sorry

/-! ## 5. A lepton and one of each colour balance -/

/-- **For every step the rates at the origin and at the three corners with one `π` add to zero.** -/
theorem balance_near (d : Axis → ℝ) :
    keptRate ![false, false, false] d + keptRate ![true, false, false] d + keptRate ![false, true, false] d +
      keptRate ![false, false, true] d = 0 := by
  sorry

/-- **And so do those at the far corner and at the three corners with two `π`s.** -/
theorem balance_far (d : Axis → ℝ) :
    keptRate ![true, true, true] d + keptRate ![false, true, true] d + keptRate ![true, false, true] d +
      keptRate ![true, true, false] d = 0 := by
  sorry

/-- **For no step does the kept reader turn one way at all eight corners.** -/
theorem no_one_sign (d : Axis → ℝ) : ¬ (∀ n : Axis → Bool, 0 < keptRate n d) ∧ ¬ (∀ n : Axis → Bool, keptRate n d < 0) := by
  sorry

/-! ## 6. A reader turned once a frame -/

/-- The axis of a reader kept across the beat and turned once a frame, after each frame's five hops. -/
noncomputable def frameAxis (k : Axis → ℝ) (b : Axis) : ℝ :=
  part b (carried colourAxis (walkOf k (beat.take 5))) + part b (carried colourAxis (walkOf k (beat.take 10))) +
    part b (carried colourAxis (walkOf k (beat.take 15)))

/-- At a corner each frame returns colour's axis as it was. -/
theorem frameAxis_corner (n : Axis → Bool) (b : Axis) : frameAxis (corner n) b = 3 := by
  sorry

/-- **Turned once a frame, the reader reads the beat's sign and no hand**: along colour's axis its rate is `27`, `-9`,
    `3`, `-9`, positive exactly at the corners of even parity. -/
theorem once_a_frame (n : Axis → Bool) :
    (∑ b : Axis, 3 * rate n b * colourStep b = if pis n = 0 then 27 else if pis n = 1 then -9 else if pis n = 2 then 3 else -9) ∧
    (0 < ∑ b : Axis, 3 * rate n b * colourStep b ↔ pis n % 2 = 0) := by
  sorry

/-! ## 7. The read as an operator -/

/-- A turn as a matrix on the spin: `re - i (i σ_x + j σ_y + k σ_z)`. A hop `rot a θ` is `cos θ - i sin θ σ_a`. -/
noncomputable def toMat (p : Turn) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(p.re : ℂ) - Complex.I * p.k, -(Complex.I * p.i) - p.j; -(Complex.I * p.i) + p.j, (p.re : ℂ) + Complex.I * p.k]

/-- The spin along an axis: `i σ_x + j σ_y + k σ_z`. The read's `A` is `spin colourAxis` over `√3`. -/
noncomputable def spin (p : Turn) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(p.k : ℂ), (p.i : ℂ) - Complex.I * p.j; (p.i : ℂ) + Complex.I * p.j, -(p.k : ℂ)]

theorem toMat_tmul (p q : Turn) : toMat (tmul p q) = toMat p * toMat q := by
  sorry

theorem toMat_tconj (p : Turn) : toMat (tconj p) = (toMat p).conjTranspose := by
  sorry

/-- **A read made after the hops `P` is the read of the carried axis made before them.** -/
theorem carried_is_heisenberg (x P : Turn) (hx : x.re = 0) :
    (toMat P).conjTranspose * spin x * toMat P = spin (carried x P) := by
  sorry

end CIRISHolon.CornerRead
