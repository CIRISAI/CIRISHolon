/-
CIRISHolon.CornerHands: the hand of each corner, derived from the beat, and the one rule that makes the sixteen a family
with those hands.

Beside a corner of the zone the beat is its own sign there times a small turn. The rates at which the turn's three parts
grow with the momentum are a matrix of three by three, and the sign of its determinant is the hand of the thing there.
`NuLoop.corners` holds the signs typed in from a run: here they follow from the beat's own steps. `Forced.reading_forced_sm`
counts the readings of the sixteen with one hand for all: here the count is made with the corners' own hands.

PROVED.

  1. The beat beside a corner.
  * `frame_leaves`, `beat_leaves`  At a corner each frame and the beat are `+-1`, and along any step their three parts leave
                         zero at explicit rates. The beat's rates are the three frames' rates added.
  * `velocity_det`       The determinants are `27`, `-3`, `-1`, `1` at the corners with no, one, two and three `pi`s.
  * `hand_is_the_beats`  So the origin and the far corner have hand plus and the six coloured corners hand minus.
  * `corners_derived`    The list of `NuLoop.corners` is the sign of the determinant with the beat's own sign left in.
  * `frame_det`          One frame alone gives a corner the sign of one axis: a hand that differs from the beat's.

  2. The sixteen, counted with the hands.
  * `hand_reading`       **With the beat's hands exactly one of the 65,536 settings of the second weak bit gives a family of
                         the Standard Model, colours included**, and it is the hand rule: the product of a word's five
                         signs is the hand of its corner (`product_is_the_hand`).
  * `hand_reading_mirror`  Exactly one gives the family's mirror image: the hand rule with every bit turned.

  3. Which hands allow a family.
  * `hands_allow_iff`    **Hands allow a family exactly when the electric charge's own two sums vanish**, the sum of the
                         charge and the sum of its cube. The second weak bit enters neither (`charge_free`).
  * `one_setting`        Whatever the hands, never more than one setting gives a family.
  * `beat_passes`, `frame_no_family`, `parity_no_family`  The beat's hands pass. No single frame's hands do, nor the parity
                         taken for a hand: no setting gives a family there, nor its mirror image.
  * `hands_40`           40 of the 256 lists of hands pass. That the beat's list is one of them is a test met, with odds
                         of 40 in 256 for a list drawn blind.

  4. The two rules side by side.
  * `paper_rule_sums`, `paper_rule_no_family`  The paper's rule (`Forced.forcedBit`: the product of the five signs is `+1`)
                         with the beat's hands leaves two sums, `2592` and `-24`, and is no family.
  * `hand_rule_sums`     The hand rule meets all five sums.
  * `hand_rule_is_the_turning`  The paper's rule reads the beat bit against the beat's sign at the corner
                         (`Forced.forced_iff_phase`). The hand rule reads it against the sign of the beat's turning beside
                         the corner.
  * `hand_weak`, `rules_agree`  By the hand rule the weak force acts at the corners with at most one `pi`. The two rules agree
                         at the origin and at the far corner and part at the six coloured corners.
  * `written_once`       By the hand rule the sixteen states, a state of hand minus written as its antiparticle, are the
                         sixteen allowed words, each once.

  5. What the read has to see.
  * `value_does_not_tell`  No function of the beat bit and the beat's value at the corner gives the hand rule: a read that
                         takes it has to see how the beat turns beside the corner.
  * `read_today`         The read that this library has (`NuWeakRead.weakRead`) gives the paper's rule, so it meets the hand
                         rule at the origin and at the far corner alone.

DEFINITIONS, not results. That a word's first four signs are the three corner bits and the beat bit (`Forced.wordOf`); that
a state of hand minus is written as its antiparticle (`shown`); that `family` is the Standard Model's table.

OPEN. Which of the two rules the walk's read takes. `hand_reading` says which rule fits the corners' hands, and nothing of
what the walk does. Where a word is a label that a walker carries, and not a corner, all sixteen have one hand, and the
paper's rule stands as it is (`Forced.reading_forced_sm`).
-/
import CIRISHolon.NuWeakRead
import CIRISHolon.NuLoop
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv

namespace CIRISHolon.CornerHands

open CIRISHolon CIRISHolon.StraightLine CIRISHolon.Forced CIRISHolon.NuWeakRead

/-! ## 1. The beat beside a corner -/

/-- The cosine of a corner's momentum along one axis: `-1` where the momentum is `π`, `1` where it is `0`. -/
def u (n : Axis → Bool) (a : Axis) : ℝ := if n a then -1 else 1

theorem cos_corner (n : Axis → Bool) (a : Axis) : Real.cos (corner n a) = u n a := by
  simp only [corner, u]; split_ifs <;> simp

theorem sin_corner (n : Axis → Bool) (a : Axis) : Real.sin (corner n a) = 0 := by
  simp only [corner]; split_ifs <;> simp

/-- A corner with a step of size `t` along `d` added. -/
noncomputable def near (n : Axis → Bool) (d : Axis → ℝ) (t : ℝ) : Axis → ℝ := fun a => corner n a + t * d a

theorem near_zero (n : Axis → Bool) (d : Axis → ℝ) (a : Axis) : near n d 0 a = corner n a := by simp [near]

theorem near_rate (n : Axis → Bool) (d : Axis → ℝ) (a : Axis) : HasDerivAt (fun t => near n d t a) (d a) 0 := by
  have h := ((hasDerivAt_id (0 : ℝ)).mul_const (d a)).const_add (corner n a)
  simpa [near] using h

theorem sin_rate (n : Axis → Bool) (d : Axis → ℝ) (a : Axis) :
    HasDerivAt (fun t => Real.sin (near n d t a)) (u n a * d a) 0 := by
  have h := (near_rate n d a).sin
  rwa [near_zero, cos_corner] at h

theorem cos_rate (n : Axis → Bool) (d : Axis → ℝ) (a : Axis) :
    HasDerivAt (fun t => Real.cos (near n d t a)) 0 0 := by
  have h := (near_rate n d a).cos
  rw [near_zero, sin_corner] at h
  simpa using h

/-- **A turn that leaves `±1`**: at `t = 0` it is the number `s`, its cosine stands still there, and its three parts leave
    zero at the rates `r`. -/
structure Leaves (P : ℝ → Turn) (s : ℝ) (r : Fin 3 → ℝ) : Prop where
  at0 : P 0 = ⟨s, 0, 0, 0⟩
  re : HasDerivAt (fun t => (P t).re) 0 0
  i : HasDerivAt (fun t => (P t).i) (r 0) 0
  j : HasDerivAt (fun t => (P t).j) (r 1) 0
  k : HasDerivAt (fun t => (P t).k) (r 2) 0

/-- **One turn after another: the rates add**, each read against the other's sign. -/
theorem Leaves.mul {P Q : ℝ → Turn} {s s' : ℝ} {r r' : Fin 3 → ℝ} (hP : Leaves P s r) (hQ : Leaves Q s' r') :
    Leaves (fun t => tmul (P t) (Q t)) (s * s') (fun a => s * r' a + s' * r a) := by
  have p := hP.at0
  have q := hQ.at0
  constructor
  · simp [p, q, tmul]
  · have h := (((hP.re.fun_mul hQ.re).fun_sub (hP.i.fun_mul hQ.i)).fun_sub (hP.j.fun_mul hQ.j)).fun_sub (hP.k.fun_mul hQ.k)
    simp only [p, q] at h
    convert h using 1; · rfl
    ring
  · have h := (((hP.re.fun_mul hQ.i).fun_add (hP.i.fun_mul hQ.re)).fun_add (hP.j.fun_mul hQ.k)).fun_sub (hP.k.fun_mul hQ.j)
    simp only [p, q] at h
    convert h using 1; · rfl
    ring
  · have h := (((hP.re.fun_mul hQ.j).fun_sub (hP.i.fun_mul hQ.k)).fun_add (hP.j.fun_mul hQ.re)).fun_add (hP.k.fun_mul hQ.i)
    simp only [p, q] at h
    convert h using 1; · rfl
    ring
  · have h := (((hP.re.fun_mul hQ.k).fun_add (hP.i.fun_mul hQ.j)).fun_sub (hP.j.fun_mul hQ.i)).fun_add (hP.k.fun_mul hQ.re)
    simp only [p, q] at h
    convert h using 1; · rfl
    ring

/-- The sign of the frame, and of the beat, at a corner: `(-1)^|n|`. -/
def sign (n : Axis → Bool) : ℝ := u n 0 * u n 1 * u n 2

/-- The rates at which the three parts of frame `r` leave zero beside a corner, one for each axis. -/
def frameRate (n : Axis → Bool) : Fin 3 → Fin 3 → ℝ
  | ⟨0, _⟩ => ![sign n, u n 1 * u n 2, u n 2]
  | ⟨1, _⟩ => ![u n 0, sign n, u n 2 * u n 0]
  | ⟨2, _⟩ => ![u n 0 * u n 1, u n 1, sign n]

theorem frame_leaves (n : Axis → Bool) (d : Axis → ℝ) :
    ∀ r : Fin 3, Leaves (fun t => walkOf (near n d t) (frame r)) (sign n) (fun a => frameRate n r a * d a)
  | ⟨0, _⟩ => by
    show Leaves (fun t => walkOf (near n d t) (frame 0)) _ _
    have c0 := cos_rate n d 0; have c1 := cos_rate n d 1; have c2 := cos_rate n d 2
    have s0 := sin_rate n d 0; have s1 := sin_rate n d 1; have s2 := sin_rate n d 2
    simp only [frame0]
    constructor
    · ext <;> simp [near_zero, cos_corner, sin_corner, sign]
    · have h := (c0.fun_mul c1).fun_mul c2; simpa using h
    · have h := (s0.fun_mul c1).fun_mul c2
      simp only [near_zero, cos_corner, sin_corner] at h
      convert h using 1; simp [frameRate, sign]; ring
    · have h := s1.fun_mul c2
      simp only [near_zero, cos_corner, sin_corner] at h
      convert h using 1; simp [frameRate]; ring
    · convert s2 using 1; rfl
  | ⟨1, _⟩ => by
    show Leaves (fun t => walkOf (near n d t) (frame 1)) _ _
    have c0 := cos_rate n d 0; have c1 := cos_rate n d 1; have c2 := cos_rate n d 2
    have s0 := sin_rate n d 0; have s1 := sin_rate n d 1; have s2 := sin_rate n d 2
    simp only [frame1]
    constructor
    · ext <;> simp [near_zero, cos_corner, sin_corner, sign]
    · have h := (c0.fun_mul c1).fun_mul c2; simpa using h
    · convert s0 using 1; rfl
    · have h := (s1.fun_mul c2).fun_mul c0
      simp only [near_zero, cos_corner, sin_corner] at h
      convert h using 1; simp [frameRate, sign]; ring
    · have h := s2.fun_mul c0
      simp only [near_zero, cos_corner, sin_corner] at h
      convert h using 1; simp [frameRate]; ring
  | ⟨2, _⟩ => by
    show Leaves (fun t => walkOf (near n d t) (frame 2)) _ _
    have c0 := cos_rate n d 0; have c1 := cos_rate n d 1; have c2 := cos_rate n d 2
    have s0 := sin_rate n d 0; have s1 := sin_rate n d 1; have s2 := sin_rate n d 2
    simp only [frame2]
    constructor
    · ext <;> simp [near_zero, cos_corner, sin_corner, sign]
    · have h := (c0.fun_mul c1).fun_mul c2; simpa using h
    · have h := s0.fun_mul c1
      simp only [near_zero, cos_corner, sin_corner] at h
      convert h using 1; simp [frameRate]; ring
    · convert s1 using 1; rfl
    · have h := (s2.fun_mul c0).fun_mul c1
      simp only [near_zero, cos_corner, sin_corner] at h
      convert h using 1; simp [frameRate, sign]; ring

theorem u_sq (n : Axis → Bool) (a : Axis) : u n a * u n a = 1 := by simp only [u]; split_ifs <;> norm_num

theorem sign_sq (n : Axis → Bool) : sign n * sign n = 1 := by
  simp only [sign]; linear_combination (u n 1 * u n 1 * (u n 2 * u n 2)) * u_sq n 0 + (u n 2 * u n 2) * u_sq n 1 + u_sq n 2

/-- The rates of the whole beat beside a corner: the three frames' rates added. -/
def rate (n : Axis → Bool) (a : Fin 3) : ℝ := frameRate n 0 a + frameRate n 1 a + frameRate n 2 a

/-- **The beat beside a corner.** At the corner the beat is `±1`, and along any step `d` its three parts leave zero at the
    three frames' rates added. -/
theorem beat_leaves (n : Axis → Bool) (d : Axis → ℝ) :
    Leaves (fun t => walkOf (near n d t) beat) (sign n) (fun a => rate n a * d a) := by
  have h := (frame_leaves n d 2).mul ((frame_leaves n d 1).mul (frame_leaves n d 0))
  have g := sign_sq n
  simp only [beat_frames]
  have e1 : sign n * (sign n * sign n) = sign n := by rw [g, mul_one]
  have e2 : (fun a => sign n * (sign n * (frameRate n 0 a * d a) + sign n * (frameRate n 1 a * d a))
      + sign n * sign n * (frameRate n 2 a * d a)) = fun a => rate n a * d a := by
    funext a; simp only [rate]
    linear_combination (frameRate n 0 a * d a + frameRate n 1 a * d a + frameRate n 2 a * d a) * g
  rw [e1, e2] at h
  exact h

/-- The beat's velocity matrix at a corner: its rates, read against its own sign there. -/
noncomputable def velocity (n : Axis → Bool) : Matrix (Fin 3) (Fin 3) ℝ := sign n • Matrix.diagonal (rate n)

/-- One frame's velocity matrix at a corner. -/
noncomputable def frameVelocity (n : Axis → Bool) (r : Fin 3) : Matrix (Fin 3) (Fin 3) ℝ :=
  sign n • Matrix.diagonal (frameRate n r)

/-- **The four determinants**: `27`, `-3`, `-1`, `1` at the corners with no, one, two and three `π`s. -/
theorem velocity_det (n : Axis → Bool) :
    (velocity n).det = if pis n = 0 then 27 else if pis n = 1 then -3 else if pis n = 2 then -1 else 1 := by
  simp only [velocity, Matrix.det_smul, Matrix.det_diagonal, Fintype.card_fin, Fin.prod_univ_three, rate, frameRate, sign, u,
    pis, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons]
  rcases Bool.eq_false_or_eq_true (n 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (n 1) with h1 | h1 <;>
    rcases Bool.eq_false_or_eq_true (n 2) with h2 | h2 <;> simp [h0, h1, h2] <;> norm_num

/-- **One frame's determinant is the sign of one axis**: frame `r` reads the axis after its own. -/
theorem frame_det (n : Axis → Bool) : ∀ r : Fin 3, (frameVelocity n r).det = u n (r + 1)
  | ⟨0, _⟩ => by
    show (frameVelocity n 0).det = u n 1
    simp only [frameVelocity, Matrix.det_smul, Matrix.det_diagonal, Fintype.card_fin, Fin.prod_univ_three, frameRate, sign,
      u, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons]
    cases n 0 <;> cases n 1 <;> cases n 2 <;> norm_num
  | ⟨1, _⟩ => by
    show (frameVelocity n 1).det = u n 2
    simp only [frameVelocity, Matrix.det_smul, Matrix.det_diagonal, Fintype.card_fin, Fin.prod_univ_three, frameRate, sign,
      u, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons]
    cases n 0 <;> cases n 1 <;> cases n 2 <;> norm_num
  | ⟨2, _⟩ => by
    show (frameVelocity n 2).det = u n 0
    simp only [frameVelocity, Matrix.det_smul, Matrix.det_diagonal, Fintype.card_fin, Fin.prod_univ_three, frameRate, sign,
      u, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons]
    cases n 0 <;> cases n 1 <;> cases n 2 <;> norm_num

/-- **The hand of a corner**: plus at the origin and at the far corner, minus at the six coloured corners. -/
def hand (n : Axis → Bool) : Bool := decide (pis n = 0 ∨ pis n = 3)

/-- The hand one frame gives a corner. -/
def frameHand (r : Fin 3) (n : Axis → Bool) : Bool := !(n (r + 1))

/-- **The hand is the sign of the beat's determinant.** -/
theorem hand_is_the_beats (n : Axis → Bool) : 0 < (sg (hand n) : ℝ) * (velocity n).det := by
  rw [velocity_det]
  simp only [hand, pis]
  rcases Bool.eq_false_or_eq_true (n 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (n 1) with h1 | h1 <;>
    rcases Bool.eq_false_or_eq_true (n 2) with h2 | h2 <;> simp [h0, h1, h2, sg]

theorem frameHand_is_the_frames (r : Fin 3) (n : Axis → Bool) : 0 < (sg (frameHand r n) : ℝ) * (frameVelocity n r).det := by
  rw [frame_det]
  simp only [frameHand, u]
  cases n (r + 1) <;> norm_num [sg]

/-- **The beat's own turning, its sign at the corner left in**: the determinant of the rates is positive exactly where at most
    one momentum is `π`. -/
theorem rate_det_neg (n : Axis → Bool) : (Matrix.diagonal (rate n)).det < 0 ↔ 2 ≤ pis n := by
  simp only [Matrix.det_diagonal, Fin.prod_univ_three, rate, frameRate, sign, u, pis,
    Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons]
  cases n 0 <;> cases n 1 <;> cases n 2 <;> norm_num

/-- The corner of the state `i`, in the order of `Forced.stateAt`. -/
def cornerAt (i : ℕ) : Axis → Bool := stateCorner (stateAt i)

/-- **The list of `NuLoop.corners` is the beat's.** It was typed in from a run; here each entry is the number of `π`s and
    the sign of the determinant of the beat's rates. -/
theorem corners_derived :
    NuLoop.corners = (List.range 8).map (fun i => (pis (cornerAt i), if 2 ≤ pis (cornerAt i) then -1 else 1)) := by decide

/-! ## 2. The sixteen, counted with the hands -/

/-- The colour of a state: `1` for a colour (two `π`s), `-1` for an anticolour (one `π`), `0` for none. -/
def colour (s : State) : ℤ :=
  if pis (stateCorner s) = 1 then -1 else if pis (stateCorner s) = 2 then 1 else 0

/-- What a state shows when all sixteen are written with one hand: its weak isospin (`4 T3`), its hypercharge (`12 Y`) and
    its colour. A state of the other hand is written as its antiparticle, so all three change sign. -/
def shown (h : Bool) (s : State) (w2 : Bool) : ℤ × ℤ × ℤ :=
  (sg h * isospin4 (wordOf s w2), sg h * hyper12 (wordOf s w2), sg h * colour s)

/-- **One family of the Standard Model, written with one hand**: the table `Forced.smGen` with the colours added. The quark
    doublet in three colours, the up and the down antiquark in three anticolours, the lepton doublet, the positron, the
    antineutrino. -/
def family : List (ℤ × ℤ × ℤ) :=
  [(2, 2, 1), (2, 2, 1), (2, 2, 1), (-2, 2, 1), (-2, 2, 1), (-2, 2, 1),
   (0, -8, -1), (0, -8, -1), (0, -8, -1), (0, 4, -1), (0, 4, -1), (0, 4, -1),
   (2, -6, 0), (-2, -6, 0), (0, 12, 0), (0, 0, 0)]

/-- Its mirror image: the same family with the other hand. -/
def mirror : List (ℤ × ℤ × ℤ) := family.map fun p => (-p.1, -p.2.1, -p.2.2)

theorem family_is_smGen : ((family.map fun p => (p.1, p.2.1) : List (ℤ × ℤ)) : Multiset (ℤ × ℤ)) = smGen := by decide

/-- The sixteen states read with hands `H` on the corners and the second weak bits `bs`. -/
def reading (H : (Axis → Bool) → Bool) (bs : List Bool) : List (ℤ × ℤ × ℤ) :=
  ((List.range 16).zip bs).map fun ib => shown (H (cornerAt ib.1)) (stateAt ib.1) ib.2

/-- For each state in order, what it shows with its second weak bit on and with it off. -/
def choices (H : (Axis → Bool) → Bool) : List ((ℤ × ℤ × ℤ) × (ℤ × ℤ × ℤ)) :=
  (List.range 16).map fun i => (shown (H (cornerAt i)) (stateAt i) true, shown (H (cornerAt i)) (stateAt i) false)

/-- One pick at each place: the first entry for `true`, the second for `false`. -/
def pick {α : Type*} : List (α × α) → List Bool → List α
  | (t, f) :: ws, b :: bs => (if b then t else f) :: pick ws bs
  | _, _ => []

/-- Every way to pick one entry at each place so that the picks are the list `r` in some order. -/
def picks {α : Type*} [DecidableEq α] : List (α × α) → List α → List (List Bool)
  | [], r => if r = [] then [[]] else []
  | (t, f) :: ws, r =>
      (if t ∈ r then (picks ws (r.erase t)).map (true :: ·) else []) ++
      (if f ∈ r then (picks ws (r.erase f)).map (false :: ·) else [])

/-- **The search leaves nothing out.** -/
theorem mem_picks {α : Type*} [DecidableEq α] : ∀ (ws : List (α × α)) (r : List α) (bs : List Bool),
    bs ∈ picks ws r ↔ bs.length = ws.length ∧ (pick ws bs).Perm r
  | [], r, bs => by
    by_cases h : r = []
    · subst h; cases bs <;> simp [picks, pick]
    · cases bs with
      | nil => simp only [picks, h, if_false, pick, List.length_nil, true_and]
               constructor
               · intro hh; exact absurd hh (List.not_mem_nil)
               · intro hh; exact absurd (List.nil_perm.mp hh) h
      | cons b bs => simp [picks, h]
  | (t, f) :: ws, r, bs => by
    cases bs with
    | nil => simp [picks]
    | cons b bs =>
      have ih := mem_picks ws
      cases b with
      | true =>
        by_cases ht : t ∈ r
        · simp [picks, pick, ht, ih, List.cons_perm_iff_perm_erase]
        · simp [picks, pick, ht, List.cons_perm_iff_perm_erase]
      | false =>
        by_cases hf : f ∈ r
        · simp [picks, pick, hf, ih, List.cons_perm_iff_perm_erase]
        · simp [picks, pick, hf, List.cons_perm_iff_perm_erase]

theorem pick_map (g : ℕ → Bool → ℤ × ℤ × ℤ) (is : List ℕ) (bs : List Bool) :
    pick (is.map fun i => (g i true, g i false)) bs = (is.zip bs).map fun ib => g ib.1 ib.2 := by
  induction is generalizing bs with
  | nil => cases bs <;> rfl
  | cons i is ih =>
    cases bs with
    | nil => rfl
    | cons b bs => simp only [List.map_cons, List.zip_cons_cons, pick, ih]; cases b <;> rfl

theorem reading_pick (H : (Axis → Bool) → Bool) (bs : List Bool) : pick (choices H) bs = reading H bs :=
  pick_map (fun i b => shown (H (cornerAt i)) (stateAt i) b) (List.range 16) bs

/-- **A setting gives a table exactly when the search finds it.** -/
theorem reading_iff (H : (Axis → Bool) → Bool) (r : List (ℤ × ℤ × ℤ)) (bs : List Bool) (hl : bs.length = 16) :
    (reading H bs : Multiset (ℤ × ℤ × ℤ)) = r ↔ bs ∈ picks (choices H) r := by
  rw [mem_picks, reading_pick, Multiset.coe_eq_coe]
  simp [hl, choices]

/-- The second weak bit by the hand: the one that makes the product of the word's five signs the hand of its corner. -/
def handBit (s : State) : Bool :=
  decide (sg s.1 * sg s.2.1 * sg s.2.2.1 * sg s.2.2.2 = sg (hand (stateCorner s)))

/-- The hand rule's setting, state by state. -/
def handL : List Bool := (List.range 16).map fun i => handBit (stateAt i)

set_option maxRecDepth 100000 in
theorem search_hand : picks (choices hand) family = [handL] := by decide +kernel

set_option maxRecDepth 100000 in
theorem search_mirror : picks (choices hand) mirror = [handL.map not] := by decide +kernel

/-- **With the beat's hands exactly one setting of the second weak bit gives a family**, of the 65,536, and it is the hand
    rule. -/
theorem hand_reading (bs : List Bool) (hl : bs.length = 16) :
    (reading hand bs : Multiset (ℤ × ℤ × ℤ)) = family ↔ bs = handL := by
  rw [reading_iff _ _ _ hl, search_hand, List.mem_singleton]

/-- **And exactly one gives the family's mirror image**: the hand rule with every bit turned. -/
theorem hand_reading_mirror (bs : List Bool) (hl : bs.length = 16) :
    (reading hand bs : Multiset (ℤ × ℤ × ℤ)) = mirror ↔ bs = handL.map not := by
  rw [reading_iff _ _ _ hl, search_mirror, List.mem_singleton]

/-! ## 3. Which hands allow a family -/

/-- The sum of the electric charge over the sixteen states with hands `H`, in units of `1/6`. The second weak bit does not
    enter: a word's charge does not hold it. -/
def chargeSum (H : (Axis → Bool) → Bool) : ℤ :=
  ((List.range 16).map fun i => sg (H (cornerAt i)) * charge6 (wordOf (stateAt i) true)).sum

/-- The sum of the charge's cube with the hands. -/
def chargeCube (H : (Axis → Bool) → Bool) : ℤ :=
  ((List.range 16).map fun i => sg (H (cornerAt i)) * charge6 (wordOf (stateAt i) true) ^ 3).sum

/-- **The second weak bit does not touch the electric charge.** -/
theorem charge_free : ∀ (s : State) (b b' : Bool), charge6 (wordOf s b) = charge6 (wordOf s b') := by decide

/-- The hands listed by corner, in the order of `cornerAt`. -/
def listed (v : List Bool) (n : Axis → Bool) : Bool :=
  v.getD ((n 0).toNat + 2 * (n 1).toNat + 4 * (n 2).toNat) true

theorem listed_eq (H : (Axis → Bool) → Bool) :
    H = listed [H (cornerAt 0), H (cornerAt 1), H (cornerAt 2), H (cornerAt 3), H (cornerAt 4), H (cornerAt 5),
      H (cornerAt 6), H (cornerAt 7)] := by
  funext n
  have e : ∀ i : ℕ, i < 8 → n = cornerAt i → H n = H (cornerAt i) := fun i _ h => by rw [h]
  have hn : n = ![n 0, n 1, n 2] := by funext a; fin_cases a <;> rfl
  rcases h0 : n 0 with _ | _ <;> rcases h1 : n 1 with _ | _ <;> rcases h2 : n 2 with _ | _ <;>
    simp only [listed, h0, h1, h2] <;> rw [hn, h0, h1, h2] <;> rfl

/-- What the search says of one list of hands: a family has one setting when both sums are zero, and none otherwise. -/
def Told (v : List Bool) : Bool :=
  (picks (choices (listed v)) family).length ==
    (if chargeSum (listed v) = 0 ∧ chargeCube (listed v) = 0 then 1 else 0)

set_option maxRecDepth 1000000 in
set_option maxHeartbeats 4000000 in
/-- All 256 lists of hands, each searched to its end. -/
theorem told_all : ∀ a b c d e f g h : Bool, Told [a, b, c, d, e, f, g, h] = true := by decide +kernel

theorem told (H : (Axis → Bool) → Bool) : (picks (choices H) family).length =
    if chargeSum H = 0 ∧ chargeCube H = 0 then 1 else 0 := by
  have h := told_all (H (cornerAt 0)) (H (cornerAt 1)) (H (cornerAt 2)) (H (cornerAt 3)) (H (cornerAt 4)) (H (cornerAt 5))
    (H (cornerAt 6)) (H (cornerAt 7))
  rw [Told, ← listed_eq H] at h
  exact eq_of_beq h

/-- **The hands allow a family exactly when the electric charge's own two sums vanish**: the sum of the charge and the sum of
    its cube, each state with the hand of its corner. The second weak bit does not enter either sum. -/
theorem hands_allow_iff (H : (Axis → Bool) → Bool) :
    (∃ bs : List Bool, bs.length = 16 ∧ (reading H bs : Multiset (ℤ × ℤ × ℤ)) = family) ↔
      chargeSum H = 0 ∧ chargeCube H = 0 := by
  have h := told H
  constructor
  · rintro ⟨bs, hl, hr⟩
    by_contra hn
    rw [if_neg hn, List.length_eq_zero_iff] at h
    have := (reading_iff H family bs hl).mp hr
    rw [h] at this
    exact List.not_mem_nil this
  · intro hc
    rw [if_pos hc, List.length_eq_one_iff] at h
    obtain ⟨bs, hb⟩ := h
    have hm : bs ∈ picks (choices H) family := by rw [hb]; exact List.mem_singleton.mpr rfl
    have hl : bs.length = 16 := by have := ((mem_picks _ _ _).mp hm).1; simpa [choices] using this
    exact ⟨bs, hl, (reading_iff H family bs hl).mpr hm⟩

/-- **Whatever the hands, never more than one setting gives a family.** -/
theorem one_setting (H : (Axis → Bool) → Bool) (bs bs' : List Bool) (hl : bs.length = 16) (hl' : bs'.length = 16)
    (h : (reading H bs : Multiset (ℤ × ℤ × ℤ)) = family) (h' : (reading H bs' : Multiset (ℤ × ℤ × ℤ)) = family) :
    bs = bs' := by
  have m := (reading_iff H family bs hl).mp h
  have m' := (reading_iff H family bs' hl').mp h'
  have hk : (picks (choices H) family).length ≤ 1 := by rw [told H]; split_ifs <;> omega
  match hp : picks (choices H) family with
  | [] => rw [hp] at m; exact absurd m (List.not_mem_nil)
  | [x] => rw [hp, List.mem_singleton] at m m'; rw [m, m']
  | x :: y :: l => rw [hp] at hk; simp at hk

/-- **The mirror image goes with the other hands**: hands `H` give the mirror image where the opposite hands give the
    family. -/
theorem mirror_is_the_other_hand (H : (Axis → Bool) → Bool) (bs : List Bool) :
    (reading H bs : Multiset (ℤ × ℤ × ℤ)) = mirror ↔
      (reading (fun n => !(H n)) bs : Multiset (ℤ × ℤ × ℤ)) = family := by
  let neg : ℤ × ℤ × ℤ → ℤ × ℤ × ℤ := fun p => (-p.1, -p.2.1, -p.2.2)
  have hneg : ∀ p, neg (neg p) = p := fun p => by simp [neg]
  have hs : ∀ (h : Bool) (s : State) (b : Bool), shown (!h) s b = neg (shown h s b) := by
    intro h s b; cases h <;> simp [shown, neg, sg]
  have hr : reading (fun n => !(H n)) bs = (reading H bs).map neg := by
    simp only [reading, List.map_map]; exact List.map_congr_left fun ib _ => hs _ _ _
  have hf : family.map neg = mirror := rfl
  have hm : mirror.map neg = family := by decide
  rw [hr, Multiset.coe_eq_coe, Multiset.coe_eq_coe]
  constructor
  · intro h; have := h.map neg; rwa [hm] at this
  · intro h
    have := h.map neg
    rw [List.map_map, hf] at this
    have e : (reading H bs).map (neg ∘ neg) = reading H bs := by
      conv_rhs => rw [← List.map_id (reading H bs)]
      exact List.map_congr_left fun p _ => hneg p
    rwa [e] at this

/-- **The beat's hands pass both sums.** -/
theorem beat_passes : chargeSum hand = 0 ∧ chargeCube hand = 0 := by decide

/-- **No single frame's hands pass**: the charge sums to `-16` with each. -/
theorem frame_fails : ∀ r : Fin 3, chargeSum (frameHand r) = -16 := by decide

/-- **No setting gives a family with one frame's hands**, nor a family's mirror image. -/
theorem frame_no_family (r : Fin 3) (bs : List Bool) (hl : bs.length = 16) :
    (reading (frameHand r) bs : Multiset (ℤ × ℤ × ℤ)) ≠ family ∧
    (reading (frameHand r) bs : Multiset (ℤ × ℤ × ℤ)) ≠ mirror := by
  constructor
  · intro h
    have := ((hands_allow_iff _).mp ⟨bs, hl, h⟩).1
    rw [frame_fails r] at this; exact absurd this (by decide)
  · intro h
    have := ((hands_allow_iff _).mp ⟨bs, hl, (mirror_is_the_other_hand _ bs).mp h⟩).1
    have e : ∀ r : Fin 3, chargeSum (fun n => !(frameHand r n)) = 16 := by decide
    rw [e r] at this; exact absurd this (by decide)

/-- The parity of a corner taken for its hand: plus where the number of `π`s is even. -/
def parityHand (n : Axis → Bool) : Bool := decide (pis n % 2 = 0)

/-- **Nor with the parity for a hand**: the charge's cube sums to `-96`. -/
theorem parity_no_family (bs : List Bool) (hl : bs.length = 16) :
    (reading parityHand bs : Multiset (ℤ × ℤ × ℤ)) ≠ family ∧
    (reading parityHand bs : Multiset (ℤ × ℤ × ℤ)) ≠ mirror := by
  constructor
  · intro h
    have := ((hands_allow_iff _).mp ⟨bs, hl, h⟩).2
    rw [show chargeCube parityHand = -96 by decide] at this; exact absurd this (by decide)
  · intro h
    have := ((hands_allow_iff _).mp ⟨bs, hl, (mirror_is_the_other_hand _ bs).mp h⟩).2
    rw [show chargeCube (fun n => !(parityHand n)) = 96 by decide] at this; exact absurd this (by decide)

/-- Every list of eight hands. -/
def allHands : ℕ → List (List Bool)
  | 0 => [[]]
  | m + 1 => (allHands m).flatMap fun v => [true :: v, false :: v]

set_option maxRecDepth 1000000 in
/-- **How often hands pass**: 40 of the 256 lists of hands pass both sums. -/
theorem hands_40 : (allHands 8).length = 256 ∧
    ((allHands 8).filter fun v => chargeSum (listed v) = 0 ∧ chargeCube (listed v) = 0).length = 40 := by decide +kernel

/-! ## 4. The two rules side by side -/

/-- A sum over the sixteen states with the hands `H` and the second weak bit `b`. -/
def total (H : (Axis → Bool) → Bool) (b : State → Bool) (f : ℤ × ℤ × ℤ → ℤ) : ℤ :=
  ((List.range 16).map fun i => f (shown (H (cornerAt i)) (stateAt i) (b (stateAt i)))).sum

/-- **The paper's rule with the beat's hands misses two of the sums**: the hypercharge's cube sums to `2592` and the
    hypercharge over the doublets to `-24`, in units of `1/12`. The hypercharge's own sum, its sum over the coloured states
    and the colours' sum are zero. -/
theorem paper_rule_sums :
    total hand forcedBit (fun p => p.2.1 ^ 3) = 2592 ∧
    total hand forcedBit (fun p => if p.1 = 0 then 0 else p.2.1) = -24 ∧
    total hand forcedBit (fun p => p.2.1) = 0 ∧
    total hand forcedBit (fun p => if p.2.2 = 0 then 0 else p.2.1) = 0 ∧
    total hand forcedBit (fun p => p.2.2) = 0 := by decide

/-- **The hand rule meets all five.** -/
theorem hand_rule_sums :
    total hand handBit (fun p => p.2.1 ^ 3) = 0 ∧
    total hand handBit (fun p => if p.1 = 0 then 0 else p.2.1) = 0 ∧
    total hand handBit (fun p => p.2.1) = 0 ∧
    total hand handBit (fun p => if p.2.2 = 0 then 0 else p.2.1) = 0 ∧
    total hand handBit (fun p => p.2.2) = 0 := by decide

/-- **The paper's rule with the beat's hands is not a family.** -/
theorem paper_rule_no_family : (reading hand (forcedL table) : Multiset (ℤ × ℤ × ℤ)) ≠ family := by
  rw [Ne, hand_reading _ (by decide)]; decide

/-- **The hand rule in one line**: the product of a word's five signs is the hand of its corner. -/
theorem product_is_the_hand : ∀ (s : State) (w2 : Bool),
    sg s.1 * sg s.2.1 * sg s.2.2.1 * sg s.2.2.2 * sg w2 = sg (hand (stateCorner s)) ↔ w2 = handBit s := by decide

/-- **The same rule, read on the walk.** The paper's rule reads the beat bit against the beat's sign at the corner
    (`Forced.forced_iff_phase`). The hand rule reads it against the sign of the beat's turning beside the corner: the
    determinant of its rates. -/
theorem hand_rule_is_the_turning (s : State) (w2 : Bool) :
    w2 = handBit s ↔ w2 = !(xor s.2.2.2 (decide ((Matrix.diagonal (rate (stateCorner s))).det < 0))) := by
  have e : decide ((Matrix.diagonal (rate (stateCorner s))).det < 0) = decide (2 ≤ pis (stateCorner s)) :=
    decide_eq_decide.mpr (rate_det_neg _)
  rw [e]
  clear e
  revert s w2; decide

/-- **Who feels the weak force.** By the hand rule the states at the corners with at most one `π`; by the paper's rule
    those with an even number (`NuWeakRead.forced_weak`). -/
theorem hand_weak : ∀ s : State, isospin4 (wordOf s (handBit s)) ≠ 0 ↔ pis (stateCorner s) ≤ 1 := by decide

/-- **The two rules part at the six coloured corners** and agree at the origin and at the far corner. -/
theorem rules_agree : ∀ s : State, handBit s = forcedBit s ↔ hand (stateCorner s) = true := by decide

/-- The word of a state by the hand rule, written with hand plus: a state of hand minus is written as its antiparticle, all
    five signs turned. -/
def written (s : State) : Word := if hand (stateCorner s) then wordOf s (handBit s) else flipWord (wordOf s (handBit s))

/-- **Each of the sixteen allowed words once.** By the hand rule the sixteen states, written with hand plus, are the sixteen
    allowed words, and no two states are one word. -/
theorem written_once : (∀ s : State, Allowed (written s)) ∧ Function.Injective written := by
  refine ⟨by decide, ?_⟩
  have h : ∀ s s' : State, written s = written s' → s = s' := by decide
  exact fun s s' => h s s'

/-! ## 5. What the read has to see -/

/-- **The beat's value at the corner does not tell the hand rule's bit**: no function of the beat bit and that value gives
    it. The origin and a corner with two `π`s have one value and need different bits. -/
theorem value_does_not_tell (f : Bool → Turn → Bool) : ¬ ∀ s : State, handBit s = f s.2.2.2 (walkOf (kCorner s) beat) := by
  intro h
  have h1 := h (false, false, false, false)
  have h2 := h (true, true, false, false)
  rw [corner_beat] at h1 h2
  have c : cornerSign (false, false, false, false) = cornerSign (true, true, false, false) := by
    simp [cornerSign, kCorner, corner, stateCorner]
  rw [c] at h1
  have : handBit (false, false, false, false) = handBit (true, true, false, false) := h1.trans h2.symm
  exact absurd this (by decide)

/-- **The read that this library has today gives the paper's rule** (`NuWeakRead.weakRead_forced`), so it meets the hand rule
    at the origin and at the far corner alone. -/
theorem read_today (s : State) :
    (weakRead (kCorner s) = true ↔ isospin4 (wordOf s (handBit s)) ≠ 0) ↔ hand (stateCorner s) = true := by
  rw [weakRead_corner]
  revert s; decide

end CIRISHolon.CornerHands
