/-
CIRISHolon.ClosedGroupTurned: the meeting along the hops' own lines, seen along colour's axis.

`ClosedGroup` (part 6) proves that a meeting along the read's line keeps the thing's part along
that line, so no meeting along it is the pump. In the walk the hops' lines are the three axes, and
colour's axis `n = (1, 1, 1) / sqrt 3` lies off each of them with `(n . e_a)² = 1/3`. This file
writes the meeting along each of the three axes and reads what it does along `n`.

PROVED.

  The pair in a turned frame (item 1).
  * `rot1`, `frameTo`, `frameBack`  Turning the pair's frame so that its `z` is the axis `e_a`: a
                             cyclic relabelling of the fifteen numbers, a turn of the frame
                             (orientation kept). `frame_back_to`, `frame_to_back`: the two undo each
                             other.
  * `meetAlong`              The meeting along `e_a`: turn the frame, `Meeting.meet`, turn back.
                             `meetAlong_two`: along `z` it is `Meeting.meet`.
  * `frame_meetAlong`        In the turned frame the meeting along `e_a` is `Meeting.meet`, so every
                             theorem of `Meeting.lean` holds for it there.
  * `whole_frameTo`, `whole_frameBack`, `meetAlong_whole`  The turn keeps the whole, and the meeting
                             along `e_a` keeps the pair's whole.
  * `meetAlong_along`        It keeps the thing's part along `e_a`.
  * `productV`, `fr`, `frameTo_product`  Two things holding nothing between them stay so in the
                             turned frame, with their vectors relabelled.
  * `meetAlong_taken_goes_to_joint`  What the thing loses across `e_a` goes to the pair's joint
                             numbers, exactly as `ClosedGroup.taken_goes_to_joint` has it for `z`.
  * `thingMeet`, `thingVec_meetAlong`  From two things holding nothing between them, the thing's
                             vector after the meeting along `e_a` is
                             `(t . m) m + c (t - (t . m) m) + s w (m x t)`, `m = e_a`, `w` the
                             partner's part along `m`. The formula is written for every line `m`.

  One meeting along a hop's axis, seen along colour's axis (item 2).
  * `along_n_meet`           For a thing along a unit `n`, after the meeting along `e_a` its part
                             along `n` is `1 - (1 - n_a²)(1 - c)`, whatever the partner holds.
  * `meeting_take_is_hop_take`  That is the hop's own: a meeting along `e_a` at `c = cos θ` takes from
                             the thing along `n` exactly what the hop about `e_a` by `θ` does
                             (`ClosedGroup.hop_axis_dot`).
  * `colour_meet_is_leak`    On colour's axis: `1 - 2 leak`, with `ReadLeak.leak`.
  * `meeting_on_line_is_hop`, `meet_on_line_stays_product`  With the partner on the meeting's line
                             (`w = 1`), the meeting is the hop itself, a turn of the thing; along `z`
                             the pair stays two things holding nothing between them. Nothing is
                             taken and nothing is held between them.
  * `meetAlong_meet`, `kept_angles_add`  With the partner kept, meetings along one line are one
                             meeting at the summed angle.
  * `kept_along_n`           So with the partner kept, the thing's part along `n` is
                             `1 - (1 - n_a²)(1 - cos Θ)` of the summed angle `Θ` alone.
  * `kept_returns_whole`, `kept_mirror`  It returns whole when `Θ` is a whole turn, and the put-back
                             mirrors the take: the value at `2 pi - Θ` is the value at `Θ`.
  * `quarter_turns`          Four quarter-turn meetings with the partner kept: the half turn, the
                             three-quarter turn, the whole turn.
  * `kept_partner_not_a_map` With the partner across the line, the thing's vectors after one and
                             after three quarter-turn meetings are equal, and after two and after four
                             they differ: no map of the thing's vector alone carries the sequence.
  * `kept_partner_not_contact`  So the kept partner's put-back is not `contactBeat`'s formula, at any
                             carriage, target or chance.

  The beat, partners let go (items 3 and 4).
  * `thingMeet_across`, `letGoReads`, `letGo_component`  With a fresh partner across each meeting's
                             line, each meeting along `e_a` is the read along `e_a` with keep `c`; over
                             a list of meetings, component `i` of the thing is multiplied by the
                             product of the keeps of the meetings off `i`.
  * `prod_ge_one_sub_sum`    For factors in `[0, 1]`, `prod y ≥ 1 - sum (1 - y)`.
  * `two_axes_off`           Each meeting lies off two of the three axes.
  * `letGo_beat_take_le`     **The lone thing's take over the beat.** With the beat's fifteen
                             meetings along the hops' lines at `c_t = cos (w_t k_{a_t})`, each in
                             `[0, 1]`, and every partner let go, the chance that a colour read after
                             the beat finds the thing gone is at most `G k / 3`, the beat's summed leak.
  * `kept_vs_let_go`         Four quarter-turn meetings along `z`: with the partner kept the thing
                             along colour's axis comes back whole, `1`; with each partner let go it
                             holds `1/3`.

  Item 5.
  * `one_function_stands`    `ClosedGroup.one_function` with its two hypotheses, `H_mass` and `H_pump`,
                             both still hypotheses.

WHAT THIS FILE GIVES `H_pump`. The meeting along a hop's line, seen along colour's axis, takes
exactly the hop's leak (`meeting_take_is_hop_take`, `colour_meet_is_leak`). With the partner kept,
the thing's colour part is a function of the summed angle alone and comes back whole at a whole
turn, mirroring the take step for step (`kept_along_n`, `kept_returns_whole`, `kept_mirror`); this
put-back is not a map of the thing alone, so it has no strength in `contactBeat`'s form
(`kept_partner_not_contact`). `H_pump` is neither discharged nor refuted: the pump of
`WordCost.pump_is_contact` is a map of the thing alone, and a closed group's put-back is not one.

NOT IN THIS FILE. The meeting along an arbitrary line `m` for the whole pair (only the thing's
vector from a product is written for every `m`, `thingMeet`); the meeting along colour's axis
itself; the beat with partners kept across the three lines, which needs the thing with three kept
partners at once (a state of four things) and is not defined.
-/
import CIRISHolon.ClosedGroup

namespace CIRISHolon.ClosedGroupTurned

open CIRISHolon CIRISHolon.Read CIRISHolon.Contact CIRISHolon.ClosedGroup

/-! ## Item 1. The pair in a turned frame. -/

/-- Turn the pair's frame one place: the new axes are the old `(y, z, x)`, so the new `z` is the old
    `x`. A cyclic relabelling, a turn of the frame. -/
def rot1 (q : Meeting.Pair) : Meeting.Pair :=
  { tx := q.ty, ty := q.tz, tz := q.tx, px := q.py, py := q.pz, pz := q.px,
    xx := q.yy, xy := q.yz, xz := q.yx, yx := q.zy, yy := q.zz, yz := q.zx,
    zx := q.xy, zy := q.xz, zz := q.xx }

/-- The frame whose `z` is the axis `e_a`. -/
def frameTo : Fin 3 → Meeting.Pair → Meeting.Pair
  | 0 => rot1
  | 1 => fun q => rot1 (rot1 q)
  | 2 => id

/-- Back from that frame. -/
def frameBack : Fin 3 → Meeting.Pair → Meeting.Pair
  | 0 => fun q => rot1 (rot1 q)
  | 1 => rot1
  | 2 => id

theorem frame_back_to (a : Fin 3) (q : Meeting.Pair) : frameBack a (frameTo a q) = q := by
  fin_cases a <;> rfl

theorem frame_to_back (a : Fin 3) (q : Meeting.Pair) : frameTo a (frameBack a q) = q := by
  fin_cases a <;> rfl

/-- **The meeting along `e_a`.** -/
def meetAlong (a : Fin 3) (c s : ℝ) (q : Meeting.Pair) : Meeting.Pair :=
  frameBack a (Meeting.meet c s (frameTo a q))

theorem meetAlong_two (c s : ℝ) (q : Meeting.Pair) : meetAlong 2 c s q = Meeting.meet c s q := rfl

/-- In the turned frame the meeting along `e_a` is `Meeting.meet`. -/
theorem frame_meetAlong (a : Fin 3) (c s : ℝ) (q : Meeting.Pair) :
    frameTo a (meetAlong a c s q) = Meeting.meet c s (frameTo a q) :=
  frame_to_back a _

theorem whole_frameTo (a : Fin 3) (q : Meeting.Pair) :
    Meeting.whole (frameTo a q) = Meeting.whole q := by
  fin_cases a <;> simp [frameTo, rot1, Meeting.whole] <;> ring

theorem whole_frameBack (a : Fin 3) (q : Meeting.Pair) :
    Meeting.whole (frameBack a q) = Meeting.whole q := by
  fin_cases a <;> simp [frameBack, rot1, Meeting.whole] <;> ring

/-- **The meeting along `e_a` keeps the pair's whole.** -/
theorem meetAlong_whole (a : Fin 3) (c s : ℝ) (h : c ^ 2 + s ^ 2 = 1) (q : Meeting.Pair) :
    Meeting.whole (meetAlong a c s q) = Meeting.whole q := by
  rw [meetAlong, whole_frameBack, Meeting.meet_whole c s h, whole_frameTo]

/-- **It keeps the thing's part along `e_a`.** -/
theorem meetAlong_along (a : Fin 3) (c s : ℝ) (q : Meeting.Pair) :
    thingVec (meetAlong a c s q) a = thingVec q a := by
  fin_cases a <;> simp [thingVec, meetAlong, frameBack, frameTo, rot1, Meeting.meet]

/-- Two things holding nothing between them, from their vectors. -/
def productV (t p : Vec) : Meeting.Pair :=
  Meeting.product (t 0) (t 1) (t 2) (p 0) (p 1) (p 2)

/-- A vector's components in the frame whose `z` is `e_a`. -/
def fr : Fin 3 → Vec → Vec
  | 0 => fun v => ![v 1, v 2, v 0]
  | 1 => fun v => ![v 2, v 0, v 1]
  | 2 => id

/-- Two things holding nothing between them stay so in the turned frame. -/
theorem frameTo_product (a : Fin 3) (t p : Vec) :
    frameTo a (productV t p) = productV (fr a t) (fr a p) := by
  fin_cases a <;> rfl

/-- **What the thing loses across `e_a` goes to the joint numbers.** In the turned frame this is
    `ClosedGroup.taken_goes_to_joint`: the loss is `|t_⊥|² s² (1 - w²)`, `w = p_a`, and the two joint
    numbers of the thing's across part with the partner's along part gain exactly that. -/
theorem meetAlong_taken_goes_to_joint (a : Fin 3) (c s : ℝ) (h : c ^ 2 + s ^ 2 = 1) (t p : Vec) :
    let r := frameTo a (meetAlong a c s (productV t p))
    let u := fr a t
    let w := fr a p 2
    (u 0 ^ 2 + u 1 ^ 2) - Meeting.acrossThing r
        = (r.xz ^ 2 + r.yz ^ 2) - ((u 0 * w) ^ 2 + (u 1 * w) ^ 2) ∧
      (u 0 ^ 2 + u 1 ^ 2) - Meeting.acrossThing r = (u 0 ^ 2 + u 1 ^ 2) * s ^ 2 * (1 - w ^ 2) := by
  intro r u w
  have hr : r = Meeting.meet c s (Meeting.product (u 0) (u 1) (u 2) (fr a p 0) (fr a p 1) w) := by
    simp only [r, frame_meetAlong, frameTo_product]
    rfl
  rw [hr]
  exact taken_goes_to_joint c s (u 0) (u 1) (u 2) (fr a p 0) (fr a p 1) w h

/-- The thing's vector after a meeting along the line `m` at `(c, s)`, from two things holding
    nothing between them, the partner holding `w` along `m`. -/
noncomputable def thingMeet (m : Vec) (w c s : ℝ) (t : Vec) : Vec :=
  fun i => dot t m * m i + c * (t i - dot t m * m i) + s * w * cr m t i

/-- **The formula is the meeting's,** along each of the three axes. -/
theorem thingVec_meetAlong (a : Fin 3) (c s : ℝ) (t p : Vec) :
    thingVec (meetAlong a c s (productV t p)) = thingMeet (unit a) (p a) c s t := by
  funext i
  fin_cases a <;> fin_cases i <;>
    simp [thingVec, meetAlong, frameBack, frameTo, rot1, productV, Meeting.meet, Meeting.product,
      thingMeet, dot, unit, cr] <;> ring

/-! ## Item 2. One meeting along a hop's axis, seen along colour's axis. -/

/-- **Along `n`, a meeting along `e_a` takes `(1 - n_a²)(1 - c)`, whatever the partner holds.** -/
theorem along_n_meet (n : Vec) (hn : dot n n = 1) (a : Fin 3) (w c s : ℝ) :
    dot n (thingMeet (unit a) w c s n) = 1 - (1 - n a ^ 2) * (1 - c) := by
  have e : dot n (thingMeet (unit a) w c s n) = c * dot n n + (1 - c) * n a ^ 2 := by
    fin_cases a <;> simp [dot, thingMeet, unit, cr] <;> ring
  rw [e, hn]
  ring

/-- **The meeting's take is the hop's.** A meeting along `e_a` at `c = cos θ` takes from the thing
    along `n` exactly what the hop about `e_a` by `θ` does. -/
theorem meeting_take_is_hop_take (n : Vec) (hn : dot n n = 1) (a : Fin 3) (w s θ : ℝ) :
    dot n (thingMeet (unit a) w (Real.cos θ) s n) = dot n (turnAbout a θ n) := by
  rw [along_n_meet n hn, hop_axis_dot n hn]

/-- **On colour's axis the meeting's take is the leak.** -/
theorem colour_meet_is_leak (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) (w s : ℝ) :
    dot colour (thingMeet (unit t.1) w (Real.cos ((t.2 : ℝ) * k t.1)) s colour)
      = 1 - 2 * ReadLeak.leak k t := by
  rw [along_n_meet colour colour_unit, colour_sq, ← colour_loss_is_leak, lossChance, colour_sq]
  ring

/-- **With the partner on the meeting's line, the meeting is the hop.** -/
theorem meeting_on_line_is_hop (a : Fin 3) (θ : ℝ) (t : Vec) :
    thingMeet (unit a) 1 (Real.cos θ) (Real.sin θ) t = turnAbout a θ t := by
  funext i
  fin_cases a <;> fin_cases i <;> simp [thingMeet, turnAbout, dot, unit, cr] <;> ring

/-- **And nothing is held between them.** Along `z`, with the partner on the line, the pair after
    the meeting is two things holding nothing between them: the thing turned by `θ`, the partner as
    it was. -/
theorem meet_on_line_stays_product (θ : ℝ) (t : Vec) :
    Meeting.meet (Real.cos θ) (Real.sin θ) (productV t (unit 2))
      = productV (turnZ θ t) (unit 2) := by
  ext <;> simp [Meeting.meet, Meeting.product, productV, unit, turnZ]
  ring

/-- With the partner kept, two meetings along one line are one at the summed angle. -/
theorem meetAlong_meet (a : Fin 3) (c s c' s' : ℝ) (q : Meeting.Pair) :
    meetAlong a c' s' (meetAlong a c s q) = meetAlong a (c' * c - s' * s) (s' * c + c' * s) q := by
  unfold meetAlong
  rw [frame_to_back, meet_meet]

/-- **The angles add.** -/
theorem kept_angles_add (a : Fin 3) (θ₁ θ₂ : ℝ) (q : Meeting.Pair) :
    meetAlong a (Real.cos θ₂) (Real.sin θ₂) (meetAlong a (Real.cos θ₁) (Real.sin θ₁) q)
      = meetAlong a (Real.cos (θ₁ + θ₂)) (Real.sin (θ₁ + θ₂)) q := by
  rw [meetAlong_meet, Real.cos_add, Real.sin_add,
    show Real.cos θ₂ * Real.cos θ₁ - Real.sin θ₂ * Real.sin θ₁
      = Real.cos θ₁ * Real.cos θ₂ - Real.sin θ₁ * Real.sin θ₂ by ring,
    show Real.sin θ₂ * Real.cos θ₁ + Real.cos θ₂ * Real.sin θ₁
      = Real.sin θ₁ * Real.cos θ₂ + Real.cos θ₁ * Real.sin θ₂ by ring]

/-- **With the partner kept, the colour part is a function of the summed angle alone.** -/
theorem kept_along_n (n : Vec) (hn : dot n n = 1) (a : Fin 3) (Θ : ℝ) (p : Vec) :
    dot n (thingVec (meetAlong a (Real.cos Θ) (Real.sin Θ) (productV n p)))
      = 1 - (1 - n a ^ 2) * (1 - Real.cos Θ) := by
  rw [thingVec_meetAlong, along_n_meet n hn]

/-- **It comes back whole at a whole turn.** -/
theorem kept_returns_whole (n : Vec) (hn : dot n n = 1) (a : Fin 3) (Θ : ℝ) (p : Vec)
    (h : Real.cos Θ = 1) :
    dot n (thingVec (meetAlong a (Real.cos Θ) (Real.sin Θ) (productV n p))) = 1 := by
  rw [kept_along_n n hn, h]
  ring

/-- **The put-back mirrors the take.** -/
theorem kept_mirror (n : Vec) (hn : dot n n = 1) (a : Fin 3) (Θ : ℝ) (p : Vec) :
    dot n (thingVec (meetAlong a (Real.cos (2 * Real.pi - Θ)) (Real.sin (2 * Real.pi - Θ))
        (productV n p)))
      = dot n (thingVec (meetAlong a (Real.cos Θ) (Real.sin Θ) (productV n p))) := by
  rw [kept_along_n n hn, kept_along_n n hn, Real.cos_two_pi_sub]

/-- **Four quarter turns with the partner kept.** -/
theorem quarter_turns (a : Fin 3) (q : Meeting.Pair) :
    meetAlong a 0 1 (meetAlong a 0 1 q) = meetAlong a (-1) 0 q ∧
    meetAlong a 0 1 (meetAlong a (-1) 0 q) = meetAlong a 0 (-1) q ∧
    meetAlong a 0 1 (meetAlong a 0 (-1) q) = meetAlong a 1 0 q := by
  refine ⟨?_, ?_, ?_⟩ <;> rw [meetAlong_meet] <;> norm_num

/-- **With the partner kept, the thing alone is no map.** With the partner across `z`
    (`p 2 = 0`), the thing along colour's axis is the same after one and after three quarter-turn
    meetings, and different after two and after four. -/
theorem kept_partner_not_a_map (p : Vec) (hp : p 2 = 0) :
    thingVec (meetAlong 2 0 1 (productV colour p)) = thingVec (meetAlong 2 0 (-1) (productV colour p)) ∧
    thingVec (meetAlong 2 (-1) 0 (productV colour p)) ≠ thingVec (meetAlong 2 1 0 (productV colour p)) ∧
    ¬ ∃ F : Vec → Vec,
      F (thingVec (meetAlong 2 0 1 (productV colour p))) = thingVec (meetAlong 2 (-1) 0 (productV colour p)) ∧
      F (thingVec (meetAlong 2 0 (-1) (productV colour p))) = thingVec (meetAlong 2 1 0 (productV colour p)) := by
  have h13 : thingVec (meetAlong 2 0 1 (productV colour p))
      = thingVec (meetAlong 2 0 (-1) (productV colour p)) := by
    rw [thingVec_meetAlong, thingVec_meetAlong, hp]
    funext i
    simp [thingMeet]
  have h24 : thingVec (meetAlong 2 (-1) 0 (productV colour p))
      ≠ thingVec (meetAlong 2 1 0 (productV colour p)) := by
    rw [thingVec_meetAlong, thingVec_meetAlong]
    intro h
    have h0 := congrFun h 0
    have hpos : 0 < colour 0 := by
      simp only [colour]
      positivity
    simp [thingMeet, dot, unit, cr] at h0
    linarith
  refine ⟨h13, h24, ?_⟩
  rintro ⟨F, hF1, hF3⟩
  rw [h13] at hF1
  exact h24 (hF1.symm.trans hF3)

/-- **So the kept partner's put-back is not `contactBeat`'s formula,** at any carriage `M`,
    target `t` or chance `c`. -/
theorem kept_partner_not_contact (p : Vec) (hp : p 2 = 0) (M : Vec → Vec) (t : Vec) (c : ℝ) :
    ¬ (contactVec M t c (thingVec (meetAlong 2 0 1 (productV colour p)))
          = thingVec (meetAlong 2 (-1) 0 (productV colour p)) ∧
        contactVec M t c (thingVec (meetAlong 2 0 (-1) (productV colour p)))
          = thingVec (meetAlong 2 1 0 (productV colour p))) := by
  intro h
  exact (kept_partner_not_a_map p hp).2.2 ⟨contactVec M t c, h⟩

/-! ## Items 3 and 4. The beat with partners let go. -/

/-- With a fresh partner across the line, a meeting along `e_a` is the read along `e_a` with keep
    `c`: it keeps component `a` and multiplies the other two by `c`. -/
theorem thingMeet_across (a : Fin 3) (c s : ℝ) (v : Vec) (i : Fin 3) :
    thingMeet (unit a) 0 c s v i = (if i = a then 1 else c) * v i := by
  fin_cases a <;> fin_cases i <;> simp [thingMeet, dot, unit, cr]

/-- Meetings along the listed axes with the listed keeps, each partner let go for a fresh one
    across the line. -/
noncomputable def letGoReads : List (Fin 3 × ℝ) → Vec → Vec
  | [], v => v
  | ac :: l, v => letGoReads l (thingMeet (unit ac.1) 0 ac.2 0 v)

/-- Component `i` is multiplied by the keeps of the meetings off `i`. -/
theorem letGo_component (l : List (Fin 3 × ℝ)) (v : Vec) (i : Fin 3) :
    letGoReads l v i = (l.map (fun ac => if i = ac.1 then 1 else ac.2)).prod * v i := by
  induction l generalizing v with
  | nil => simp [letGoReads]
  | cons ac l ih =>
    simp only [letGoReads, List.map_cons, List.prod_cons]
    rw [ih, thingMeet_across]
    ring

/-- For factors in `[0, 1]`: `prod y ≥ 1 - sum (1 - y)`. -/
theorem prod_ge_one_sub_sum (l : List ℝ) (h : ∀ y ∈ l, 0 ≤ y ∧ y ≤ 1) :
    1 - (l.map (fun y => 1 - y)).sum ≤ l.prod := by
  induction l with
  | nil => simp
  | cons y l ih =>
    simp only [List.map_cons, List.sum_cons, List.prod_cons]
    have hy := h y (List.mem_cons_self ..)
    have hl : ∀ z ∈ l, 0 ≤ z ∧ z ≤ 1 := fun z hz => h z (List.mem_cons_of_mem _ hz)
    have hP := ih hl
    have hS : 0 ≤ (l.map (fun y => 1 - y)).sum := by
      apply List.sum_nonneg
      intro x hx
      obtain ⟨z, hz, rfl⟩ := List.mem_map.mp hx
      linarith [(hl z hz).2]
    nlinarith [hy.1, hy.2]

/-- Each meeting lies off two of the three axes. -/
theorem two_axes_off (l : List (Fin 3 × ℝ)) :
    ∑ i : Fin 3, (l.map (fun ac => 1 - (if i = ac.1 then 1 else ac.2))).sum
      = 2 * (l.map (fun ac => 1 - ac.2)).sum := by
  induction l with
  | nil => simp
  | cons ac l ih =>
    simp only [List.map_cons, List.sum_cons, Finset.sum_add_distrib, ih]
    rw [Fin.sum_univ_three]
    obtain ⟨a, c⟩ := ac
    fin_cases a <;> simp <;> ring

/-- The beat's fifteen meetings along the hops' lines, at the hops' own cosines. -/
noncomputable def beatKeeps (k : Fin 3 → ℝ) : List (Fin 3 × ℝ) :=
  OrderBlind.subs.map (fun t => (t.1, Real.cos ((t.2 : ℝ) * k t.1)))

/-- **The lone thing's take over the beat is at most the beat's summed leak.** With every partner
    let go and every hop's cosine in `[0, 1]`, the chance that a colour read after the beat finds the
    thing gone, `(1 - n . v) / 2`, is at most `G k / 3`. -/
theorem letGo_beat_take_le (k : Fin 3 → ℝ)
    (hc : ∀ t ∈ OrderBlind.subs, 0 ≤ Real.cos ((t.2 : ℝ) * k t.1)) :
    (1 - dot colour (letGoReads (beatKeeps k) colour)) / 2 ≤ ReadLaw.G k / 3 := by
  have hcomp : ∀ i, letGoReads (beatKeeps k) colour i
      = ((beatKeeps k).map (fun ac => if i = ac.1 then 1 else ac.2)).prod * colour i :=
    fun i => letGo_component _ _ i
  have hdot : dot colour (letGoReads (beatKeeps k) colour)
      = (1 / 3) * ∑ i : Fin 3, ((beatKeeps k).map (fun ac => if i = ac.1 then 1 else ac.2)).prod := by
    simp only [dot, hcomp, Fin.sum_univ_three]
    have h0 := colour_sq 0
    have h1 := colour_sq 1
    have h2 := colour_sq 2
    linear_combination
      ((beatKeeps k).map (fun ac => if (0 : Fin 3) = ac.1 then 1 else ac.2)).prod * h0
      + ((beatKeeps k).map (fun ac => if (1 : Fin 3) = ac.1 then 1 else ac.2)).prod * h1
      + ((beatKeeps k).map (fun ac => if (2 : Fin 3) = ac.1 then 1 else ac.2)).prod * h2
  have hunit : ∀ ac ∈ beatKeeps k, 0 ≤ ac.2 ∧ ac.2 ≤ 1 := by
    intro ac hac
    obtain ⟨t, ht, rfl⟩ := List.mem_map.mp hac
    exact ⟨hc t ht, Real.cos_le_one _⟩
  have hbound : ∀ i : Fin 3,
      1 - ((beatKeeps k).map (fun ac => 1 - (if i = ac.1 then 1 else ac.2))).sum
        ≤ ((beatKeeps k).map (fun ac => if i = ac.1 then 1 else ac.2)).prod := by
    intro i
    have := prod_ge_one_sub_sum ((beatKeeps k).map (fun ac => if i = ac.1 then 1 else ac.2)) (by
      intro y hy
      obtain ⟨ac, hac, rfl⟩ := List.mem_map.mp hy
      split_ifs
      · exact ⟨zero_le_one, le_refl 1⟩
      · exact hunit ac hac)
    simpa [List.map_map, Function.comp_def] using this
  have hsum : ((beatKeeps k).map (fun ac => 1 - ac.2)).sum = ReadLaw.G k := by
    rw [← ReadLaw.law_is_subs, beatKeeps, List.map_map]
    rfl
  have h2 := two_axes_off (beatKeeps k)
  rw [hsum] at h2
  rw [hdot]
  have b0 := hbound 0
  have b1 := hbound 1
  have b2 := hbound 2
  rw [Fin.sum_univ_three] at h2 ⊢
  linarith

/-- **What a closed group gets back that a lone thing does not.** Four quarter-turn meetings along
    `z`, the thing along colour's axis, the partner across the line: with the partner kept the thing
    comes back whole; with each partner let go it holds `1/3` along colour's axis. -/
theorem kept_vs_let_go (p : Vec) :
    dot colour (thingVec (meetAlong 2 1 0 (productV colour p))) = 1 ∧
    dot colour (letGoReads [(2, 0), (2, 0), (2, 0), (2, 0)] colour) = 1 / 3 := by
  constructor
  · rw [thingVec_meetAlong, along_n_meet colour colour_unit]
    ring
  · have hc : ∀ i, letGoReads [(2, 0), (2, 0), (2, 0), (2, 0)] colour i
        = (if i = 2 then 1 else 0) * colour i := by
      intro i
      rw [letGo_component]
      fin_cases i <;> simp
    simp only [dot, hc]
    have h2 := colour_sq 2
    simp only [Fin.isValue, show ((0 : Fin 3) = 2) = False by decide,
      show ((1 : Fin 3) = 2) = False by decide, if_false, if_true, zero_mul, one_mul, zero_add]
    rw [← sq, h2]
    ring

/-! ## Item 5. -/

/-- **`one_function`, its two hypotheses still hypotheses.** Nothing in this file discharges
    `H_mass` or `H_pump`. -/
theorem one_function_stands {ι : Type*} [Fintype ι] [DecidableEq ι] (m a : (Fin 3 → ℝ) → ℝ)
    (H_mass : ∀ k, m k = ReadLaw.G k / 3)
    (H_pump : ∀ k,
      a k = (OrderBlind.subs.map (fun t => lossChance colour t.1 ((t.2 : ℝ) * k t.1))).sum)
    (s : ℂ) (k : Fin 3 → ℝ) :
    m k = a k ∧ a k = ReadLaw.G k / 3 ∧
      MirrorCarrier.carrier ((s • 1 : Matrix ι ι ℂ)) (s • 1) (m k / 2)
        = s • MirrorCarrier.mix (a k) := by
  obtain ⟨h1, -, h3, h4⟩ := one_function (ι := ι) m a H_mass H_pump s k
  exact ⟨h1, h3, h4⟩

end CIRISHolon.ClosedGroupTurned
