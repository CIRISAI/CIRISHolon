/-
CIRISHolon.CadenceForm: where the read sits in a frame, and what the read law gives of the carrier's mass.

A frame is a travel and then a read (`StraightLine.travelThenRead`, step 4). This file reads the two questions the
carrier's mass leaves after `CompoundKeep.lean` (campaigns 44 and 100b, `HAND8_STAKE.md`): how often the read comes in a
frame, and which function of the read's leak is the mass.

(A) THE CADENCE. The leak's fifteen hops (`OrderBlind.subs`) are the spine's three frames, hop for hop
(`subs_is_spine_beat`, `subs_three_frames`), and the spine reads once a frame, after the frame's five hops
(`spine_one_read`). At every point of `{0, π}^3` the frame's five hops turn every vector back to itself
(`frame_turns_corner`): the middle hop is doubled and turns by `2 k_c`, a whole turn, and the palindrome `a b c b a`
undoes the rest. So the frame's one width-zero read along colour takes nothing at those eight points, in each of the
three frames (`frame_read_corner`, `frameLeak_corner`), and every mass made from the three frames' leaks that is zero at
zero leak is zero there, with a zero level in the four-band step (`every_form_zero_at_corners`, through
`WilsonRead.gap_iff`). A read after every hop is another frame: at `π e_0` the five reads of frame 0 keep `1/9` of the
colour axis where the frame's one read keeps all of it (`five_reads_colour`, `frame_read_corner`), and the five reads
together are no read of the class after the frame's travel, since a read is its own adjoint and they are not
(`five_reads_not_a_read`). On the beat with a read after every hop the same point carries `K_b = 80/81`
(`per_hop_corner`).

(B) THE FORM. The read after every hop multiplies the thing's mean state by `Π_s (1 - 2 p_s)`
(`ClosedGroup.reads_after_hops`); the chance that no read of the beat takes the thing is `Π_s (1 - p_s)`
(`CompoundKeep.beatKeep`). They are two functions of the leaks: at the node `(2π/3) e_0` every hop on axis 0 leaks
`1/2`, the mean state is erased (`mean_state_node`) and the no-take chance is `1/32` (`notake_node`, so
`K_b = 31/32`). The carrier takes its mass as the free angle of `MirrorCarrier.carrier`; no theorem of the record maps
either function of the leaks to that angle.

PROVED:

  * `framePairs`, `framePairs_zero`, `framePairs_one`, `framePairs_two`
                               The spine's frames as `(axis, size)` pairs.
  * `subs_is_spine_beat`       The leak's fifteen hops are `StraightLine.beat`, hop for hop.
  * `subs_three_frames`        In three blocks of five, they are the spine's frames 0, 1, 2.
  * `spine_one_read`           The spine's frame of matter is the frame's travel and then one read, and its matter
                               sector reads once after each frame's travel.
  * `turns`, `turns_nil`, `turns_cons`
                               A list of hops in time order, with no read between them.
  * `turnAbout_add`            Two turns about one axis are one turn by the summed angle.
  * `turnAbout_whole`          A turn whose cosine is one and sine zero does nothing.
  * `turnAbout_twice`, `turnAbout_double`
                               With `sin φ = 0`, the turn by `φ` taken twice, and the turn by `2 φ`, do nothing.
  * `ZoneCorner`               A point of `{0, π}^3`: every `sin k_a = 0`.
  * `frame_turns_corner`       At such a point each frame's five hops turn every vector back to itself.
  * `frameRead`, `frame_read_corner`
                               The frame's one width-zero read along colour, after its five hops, keeps the colour
                               axis whole at those points.
  * `frameLeak`, `frameLeak_corner`
                               The frame's leak `(1 - n · R_f n) / 2` is zero there, in each frame.
  * `every_form_zero_at_corners`
                               Every mass `F (L_1, L_2, L_3)` of the three frames' leaks with `F (0, 0, 0) = 0` is
                               zero at those points, and the four-band step there has a zero level.
  * `kx`, `kx_corner`          The point `π e_0`, one of them.
  * `leak_kx_unit`, `leak_kx_double`, `leak_kx_off`
                               Its hops' leaks: `2/3` for the unit hops on axis 0, `0` for the rest.
  * `readsAfterHops_cons`      One hop and its read, then the rest.
  * `five_reads_colour`, `five_reads_unit`
                               At `π e_0` the five reads of frame 0 send the colour axis to `1/9` of itself, and the
                               first axis to `-1/3` of its colour part along colour.
  * `five_reads_not_one`       There the five reads and the frame's one read differ.
  * `five_reads_not_a_read`    There the five reads are no read of the class after the frame's travel.
  * `per_hop_corner`           On the beat with a read after every hop, `π e_0` carries `K_b = 80/81`.
  * `cadence`                  (A) in one statement, with `CompoundKeep.frame_read_count_log`'s share `-35556`.
  * `k3`, `leak_k3_unit`, `leak_k3_double`, `leak_k3_off`
                               The node `(2π/3) e_0`: each hop on axis 0 leaks `1/2`, the rest nothing.
  * `mean_state_node`          There the read after every hop erases the mean state.
  * `notake_node`, `Kb_node`   There the no-take chance is `1/32` and `K_b = 31/32`.
  * `form_two_functions`       (B) in one statement.

Hypotheses. `ZoneCorner k` marks the eight points the statements are about; every other hypothesis is a value
(`F (0, 0, 0) = 0`: the form gives no mass at no leak, as every form of HAND-8 and its amendment 1 does).
-/
import CIRISHolon.ClosedGroup
import CIRISHolon.CompoundKeep
import CIRISHolon.WilsonRead

namespace CIRISHolon.CadenceForm

open Real CIRISHolon.Read CIRISHolon.ClosedGroup

/-! ## Part A. The spine's frame and the leak's hops -/

/-- The spine's frame `r` as the leak's `(axis, size)` pairs. -/
def framePairs (r : Fin 3) : List (Fin 3 × ℕ) := (StraightLine.frame r).map (fun s => (s.axis, s.size))

theorem framePairs_zero : framePairs 0 = [(0, 1), (1, 1), (2, 2), (1, 1), (0, 1)] := rfl

theorem framePairs_one : framePairs 1 = [(1, 1), (2, 1), (0, 2), (2, 1), (1, 1)] := rfl

theorem framePairs_two : framePairs 2 = [(2, 1), (0, 1), (1, 2), (0, 1), (2, 1)] := rfl

/-- **The leak's fifteen hops are the spine's beat.** -/
theorem subs_is_spine_beat : StraightLine.beat.map (fun s => (s.axis, s.size)) = OrderBlind.subs := rfl

/-- **In three blocks of five, the spine's three frames.** -/
theorem subs_three_frames : OrderBlind.subs = framePairs 0 ++ framePairs 1 ++ framePairs 2 := rfl

/-- **The spine reads once a frame.** The frame of matter is the frame's five hops and then one read
(`StraightLine.travelThenRead`), and the matter sector applies one read after each frame's travel
(`StraightLine.matterRun`). -/
theorem spine_one_read {V : Type} [AddCommGroup V] (S : StraightLine.Spin V) (r : Fin 3)
    (R : (StraightLine.Site → V) → (StraightLine.Site → V)) (ψ : StraightLine.Site → V)
    {Y : Type} (E Rd : ℕ → Y → Y) (y0 : Y) (n : ℕ) :
    StraightLine.travelThenRead S r R ψ = R (StraightLine.run S (StraightLine.frame r) ψ) ∧
      StraightLine.matterRun E Rd y0 (n + 1) = Rd n (E n (StraightLine.matterRun E Rd y0 n)) :=
  ⟨rfl, rfl⟩

/-! ## The frame's travel at a mode, with no read inside -/

/-- The hops of a list in time order, with no read between them. -/
noncomputable def turns (k : Fin 3 → ℝ) : List (Fin 3 × ℕ) → Vec → Vec
  | [], v => v
  | t :: l, v => turns k l (turnAbout t.1 ((t.2 : ℝ) * k t.1) v)

theorem turns_nil (k : Fin 3 → ℝ) (v : Vec) : turns k [] v = v := rfl

theorem turns_cons (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) (l : List (Fin 3 × ℕ)) (v : Vec) :
    turns k (t :: l) v = turns k l (turnAbout t.1 ((t.2 : ℝ) * k t.1) v) := rfl

/-- **Two turns about one axis are one turn by the summed angle.** -/
theorem turnAbout_add (a : Fin 3) (φ ψ : ℝ) (v : Vec) :
    turnAbout a φ (turnAbout a ψ v) = turnAbout a (φ + ψ) v := by
  funext i
  fin_cases a <;> fin_cases i <;> simp [turnAbout, unit, cr, cos_add, sin_add] <;> ring

/-- A turn whose cosine is one and whose sine is zero does nothing. -/
theorem turnAbout_whole (a : Fin 3) (φ : ℝ) (hc : cos φ = 1) (hs : sin φ = 0) (v : Vec) :
    turnAbout a φ v = v := by
  funext i
  simp only [turnAbout, hc, hs]
  ring

theorem cos_sq_of_sin_zero (φ : ℝ) (hs : sin φ = 0) : cos φ ^ 2 = 1 := by
  have := sin_sq_add_cos_sq φ
  rw [hs] at this
  linarith

/-- **The turn by `2 φ` does nothing when `sin φ = 0`.** -/
theorem turnAbout_double (a : Fin 3) (φ : ℝ) (hs : sin φ = 0) (v : Vec) :
    turnAbout a (2 * φ) v = v := by
  apply turnAbout_whole
  · rw [cos_two_mul, cos_sq_of_sin_zero φ hs]; ring
  · rw [sin_two_mul, hs]; ring

/-- **The turn by `φ` taken twice does nothing when `sin φ = 0`.** -/
theorem turnAbout_twice (a : Fin 3) (φ : ℝ) (hs : sin φ = 0) (v : Vec) :
    turnAbout a φ (turnAbout a φ v) = v := by
  rw [turnAbout_add, ← two_mul]
  exact turnAbout_double a φ hs v

/-- A point of `{0, π}^3` (modulo `2 π`): every `k_a` a whole number of half-turns. -/
def ZoneCorner (k : Fin 3 → ℝ) : Prop := ∀ a, sin (k a) = 0

theorem cast_one_mul (x : ℝ) : ((1 : ℕ) : ℝ) * x = x := by norm_num

theorem cast_two_mul (x : ℝ) : ((2 : ℕ) : ℝ) * x = 2 * x := by norm_num

/-- Hops in two runs are the second run after the first. -/
theorem turns_append (k : Fin 3 → ℝ) (l₁ l₂ : List (Fin 3 × ℕ)) (v : Vec) :
    turns k (l₁ ++ l₂) v = turns k l₂ (turns k l₁ v) := by
  induction l₁ generalizing v with
  | nil => rfl
  | cons t l ih => exact ih _

/-- With `sin k_a = 0`, a unit hop on axis `a` taken twice does nothing. -/
theorem turns_unit_twice (k : Fin 3 → ℝ) (a : Fin 3) (ha : sin (k a) = 0) (v : Vec) :
    turns k [(a, 1)] (turns k [(a, 1)] v) = v := by
  simp only [turns_cons, turns_nil, cast_one_mul]
  exact turnAbout_twice a (k a) ha v

/-- With `sin k_a = 0`, the double hop on axis `a` does nothing. -/
theorem turns_double (k : Fin 3 → ℝ) (a : Fin 3) (ha : sin (k a) = 0) (v : Vec) :
    turns k [(a, 2)] v = v := by
  simp only [turns_cons, turns_nil, cast_two_mul]
  exact turnAbout_double a (k a) ha v

/-- **At every point of `{0, π}^3` each frame's five hops turn every vector back to itself.** -/
theorem frame_turns_corner (k : Fin 3 → ℝ) (hk : ZoneCorner k) (r : Fin 3) (v : Vec) :
    turns k (framePairs r) v = v := by
  match r with
  | ⟨0, _⟩ =>
    show turns k ([(0, 1)] ++ [(1, 1)] ++ [(2, 2)] ++ [(1, 1)] ++ [(0, 1)]) v = v
    rw [turns_append, turns_append, turns_append, turns_append, turns_double k 2 (hk 2),
      turns_unit_twice k 1 (hk 1), turns_unit_twice k 0 (hk 0)]
  | ⟨1, _⟩ =>
    show turns k ([(1, 1)] ++ [(2, 1)] ++ [(0, 2)] ++ [(2, 1)] ++ [(1, 1)]) v = v
    rw [turns_append, turns_append, turns_append, turns_append, turns_double k 0 (hk 0),
      turns_unit_twice k 2 (hk 2), turns_unit_twice k 1 (hk 1)]
  | ⟨2, _⟩ =>
    show turns k ([(2, 1)] ++ [(0, 1)] ++ [(1, 2)] ++ [(0, 1)] ++ [(2, 1)]) v = v
    rw [turns_append, turns_append, turns_append, turns_append, turns_double k 1 (hk 1),
      turns_unit_twice k 0 (hk 0), turns_unit_twice k 2 (hk 2)]

/-- **The frame's one read**: the frame's five hops, then the width-zero read along colour. -/
noncomputable def frameRead (k : Fin 3 → ℝ) (r : Fin 3) (v : Vec) : Vec :=
  Read.read colour 0 (turns k (framePairs r) v)

/-- The frame's leak: the weight of its read's other outcome, `(1 - n · R_f n) / 2`, the rule
`ClosedGroup.lossChance_eq` states for one hop, here for the frame's five. -/
noncomputable def frameLeak (k : Fin 3 → ℝ) (r : Fin 3) : ℝ :=
  (1 - dot colour (turns k (framePairs r) colour)) / 2

/-- **At every point of `{0, π}^3` the frame's one read keeps the colour axis whole.** -/
theorem frame_read_corner (k : Fin 3 → ℝ) (hk : ZoneCorner k) (r : Fin 3) : frameRead k r colour = colour := by
  unfold frameRead
  rw [frame_turns_corner k hk r]
  exact read_axis colour colour_unit 0

/-- **The frame's leak is zero there, in each of the three frames.** -/
theorem frameLeak_corner (k : Fin 3 → ℝ) (hk : ZoneCorner k) (r : Fin 3) : frameLeak k r = 0 := by
  unfold frameLeak
  rw [frame_turns_corner k hk r, colour_unit]
  norm_num

/-- **Every form of the frames' leaks is zero there.** A mass made from the three frames' leaks that is zero at zero
leak is zero at every point of `{0, π}^3`, and the four-band step of a thing and its mirror at such a node has a zero
level (`WilsonRead.gap_iff`). -/
theorem every_form_zero_at_corners (F : ℝ → ℝ → ℝ → ℝ) (hF : F 0 0 0 = 0) (k : Fin 3 → ℝ)
    (hk : ZoneCorner k) :
    F (frameLeak k 0) (frameLeak k 1) (frameLeak k 2) = 0 ∧
      WilsonRead.dirac 0 (F (frameLeak k 0) (frameLeak k 1) (frameLeak k 2)) *
        WilsonRead.dirac 0 (F (frameLeak k 0) (frameLeak k 1) (frameLeak k 2)) = 0 := by
  have h : F (frameLeak k 0) (frameLeak k 1) (frameLeak k 2) = 0 := by
    rw [frameLeak_corner k hk 0, frameLeak_corner k hk 1, frameLeak_corner k hk 2, hF]
  exact ⟨h, (WilsonRead.gap_iff _).mpr h⟩

/-! ## The read after every hop, at `π e_0` -/

/-- The point `π e_0`. -/
noncomputable def kx : Fin 3 → ℝ := fun a => if a = 0 then π else 0

theorem kx_corner : ZoneCorner kx := by
  intro a
  fin_cases a <;> simp [kx]

theorem leak_kx_unit : ReadLeak.leak kx (0, 1) = 2 / 3 := by
  unfold ReadLeak.leak kx
  simp only [if_pos rfl, cast_one_mul, sin_pi_div_two]
  norm_num

theorem leak_kx_double : ReadLeak.leak kx (0, 2) = 0 := by
  unfold ReadLeak.leak kx
  simp only [if_pos rfl, cast_two_mul, show 2 * π / 2 = π by ring, sin_pi]
  norm_num

theorem leak_kx_off (a : Fin 3) (ha : a ≠ 0) (w : ℕ) : ReadLeak.leak kx (a, w) = 0 := by
  unfold ReadLeak.leak kx
  simp [ha]

theorem readsAfterHops_cons (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) (l : List (Fin 3 × ℕ)) (v : Vec) :
    readsAfterHops k (t :: l) v = readsAfterHops k l (Read.read colour 0 (turnAbout t.1 ((t.2 : ℝ) * k t.1) v)) :=
  rfl

/-- **The five reads of frame 0 at `π e_0` keep `1/9` of the colour axis.** -/
theorem five_reads_colour : readsAfterHops kx (framePairs 0) colour = (1 / 9 : ℝ) • colour := by
  have h := reads_after_hops kx (framePairs 0) 1
  rw [one_smul] at h
  rw [h, framePairs_zero]
  congr 1
  simp only [List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, leak_kx_unit,
    leak_kx_off 1 (by decide), leak_kx_off 2 (by decide)]
  norm_num

/-- A turn about the first axis leaves the first axis alone. -/
theorem turnAbout_zero_unit (φ : ℝ) : turnAbout 0 φ (unit 0) = unit 0 := by
  funext i
  fin_cases i <;> simp [turnAbout, unit, cr]

theorem read_colour_unit : Read.read colour 0 (unit 0) = colour 0 • colour := by
  funext i
  simp [Read.read, dot, unit]

/-- **The five reads of frame 0 at `π e_0` send the first axis to `-1/3` of its colour part, along colour.** -/
theorem five_reads_unit : readsAfterHops kx (framePairs 0) (unit 0) = (colour 0 * (-1 / 3)) • colour := by
  rw [framePairs_zero, readsAfterHops_cons, turnAbout_zero_unit, read_colour_unit,
    reads_after_hops kx [(1, 1), (2, 2), (1, 1), (0, 1)] (colour 0)]
  congr 1
  simp only [List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, leak_kx_unit,
    leak_kx_off 1 (by decide), leak_kx_off 2 (by decide)]
  norm_num

theorem colour_zero_pos : 0 < colour 0 := by
  simp only [colour]
  positivity

/-- **The five reads and the frame's one read differ at `π e_0`.** -/
theorem five_reads_not_one : readsAfterHops kx (framePairs 0) colour ≠ frameRead kx 0 colour := by
  rw [five_reads_colour, frame_read_corner kx kx_corner 0]
  intro h
  have h0 := congrFun h 0
  simp only [Pi.smul_apply, smul_eq_mul] at h0
  have := colour_zero_pos
  linarith

/-- **The five reads at `π e_0` are no read of the class after the frame's travel.** A read is its own adjoint
(`Read.read_symm`); the five reads give `(1/9) n_0` against `-(1/3) n_0` on the colour axis and the first axis. -/
theorem five_reads_not_a_read :
    ¬ ∃ (m : Vec) (e : ℝ), ∀ v,
      readsAfterHops kx (framePairs 0) v = Read.read m e (turns kx (framePairs 0) v) := by
  rintro ⟨m, e, h⟩
  have h' : ∀ v, readsAfterHops kx (framePairs 0) v = Read.read m e v := fun v => by
    rw [h v, frame_turns_corner kx kx_corner 0 v]
  have hs := read_symm m e colour (unit 0)
  rw [← h' colour, ← h' (unit 0), five_reads_colour, five_reads_unit] at hs
  have hu := colour_unit
  simp only [dot, Pi.smul_apply, smul_eq_mul, unit] at hs hu
  simp only [Fin.isValue, if_true, show ((1 : Fin 3) = 0) = False by decide,
    show ((2 : Fin 3) = 0) = False by decide, if_false] at hs
  have hc := colour_zero_pos
  nlinarith [hu, hc]

/-- **On the beat with a read after every hop, `π e_0` carries `K_b = 80/81`.** -/
theorem per_hop_corner : CompoundKeep.Kb 1 kx = 80 / 81 := by
  unfold CompoundKeep.Kb CompoundKeep.beatKeep CompoundKeep.keepOn
  simp only [OrderBlind.subs, List.map_cons, List.map_nil, List.prod_cons, List.prod_nil,
    CompoundKeep.hopFactor, leak_kx_unit, leak_kx_double, leak_kx_off 1 (by decide), leak_kx_off 2 (by decide)]
  norm_num

/-- **(A) The cadence.** The leak's hops are the spine's beat; the frame's one read takes nothing at every point of
`{0, π}^3`, and every form of the frames' leaks that is zero at zero leak is zero there; at `π e_0` the read after
every hop keeps `1/9` of the colour axis over frame 0 where the frame's one read keeps it whole, the five reads are no
read of the class, and the beat with a read after every hop carries `80/81` there; the cones counted massless with the
origin at `π e_a`, `(π, π, 0)` and `(π, π, π)` give light the share `-35556` (`CompoundKeep.frame_read_count_log`). -/
theorem cadence :
    StraightLine.beat.map (fun s => (s.axis, s.size)) = OrderBlind.subs ∧
    (∀ k, ZoneCorner k → ∀ r, frameLeak k r = 0) ∧
    (∀ F : ℝ → ℝ → ℝ → ℝ, F 0 0 0 = 0 → ∀ k, ZoneCorner k →
      F (frameLeak k 0) (frameLeak k 1) (frameLeak k 2) = 0) ∧
    readsAfterHops kx (framePairs 0) colour = (1 / 9 : ℝ) • colour ∧
    frameRead kx 0 colour = colour ∧
    (¬ ∃ (m : Vec) (e : ℝ), ∀ v,
      readsAfterHops kx (framePairs 0) v = Read.read m e (turns kx (framePairs 0) v)) ∧
    CompoundKeep.Kb 1 kx = 80 / 81 ∧
    ConeCount.share 57 = -35556 :=
  ⟨subs_is_spine_beat, fun k hk r => frameLeak_corner k hk r,
    fun F hF k hk => (every_form_zero_at_corners F hF k hk).1, five_reads_colour,
    frame_read_corner kx kx_corner 0, five_reads_not_a_read, per_hop_corner,
    CompoundKeep.frame_read_count_log.2.1⟩

/-! ## Part B. Two functions of the leaks at the node `(2π/3) e_0` -/

/-- The node `(2π/3) e_0`. -/
noncomputable def k3 : Fin 3 → ℝ := fun a => if a = 0 then 2 * π / 3 else 0

theorem sin_pi_div_three_sq : sin (π / 3) ^ 2 = 3 / 4 := by
  rw [sin_pi_div_three, div_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]
  norm_num

theorem k3_zero : k3 0 = 2 * π / 3 := by simp [k3]

theorem leak_k3_unit : ReadLeak.leak k3 (0, 1) = 1 / 2 := by
  have h : ((1 : ℕ) : ℝ) * k3 0 / 2 = π / 3 := by rw [k3_zero]; push_cast; ring
  show (1 - 1 / 3) * sin (((1 : ℕ) : ℝ) * k3 0 / 2) ^ 2 = 1 / 2
  rw [h, sin_pi_div_three_sq]
  norm_num

theorem leak_k3_double : ReadLeak.leak k3 (0, 2) = 1 / 2 := by
  have h : ((2 : ℕ) : ℝ) * k3 0 / 2 = π - π / 3 := by rw [k3_zero]; push_cast; ring
  show (1 - 1 / 3) * sin (((2 : ℕ) : ℝ) * k3 0 / 2) ^ 2 = 1 / 2
  rw [h, sin_pi_sub, sin_pi_div_three_sq]
  norm_num

theorem leak_k3_off (a : Fin 3) (ha : a ≠ 0) (w : ℕ) : ReadLeak.leak k3 (a, w) = 0 := by
  unfold ReadLeak.leak k3
  simp [ha]

/-- **At `(2π/3) e_0` the read after every hop erases the mean state.** The first hop leaks `1/2`, so its factor
`1 - 2 p` is zero (`ClosedGroup.reads_after_hops`). -/
theorem mean_state_node : readsAfterHops k3 OrderBlind.subs colour = 0 := by
  have h := reads_after_hops k3 OrderBlind.subs 1
  rw [one_smul] at h
  rw [h]
  simp only [OrderBlind.subs, List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, leak_k3_unit,
    leak_k3_double, leak_k3_off 1 (by decide), leak_k3_off 2 (by decide)]
  norm_num

/-- **At `(2π/3) e_0` the chance that no read of the beat takes the thing is `1/32`.** -/
theorem notake_node : CompoundKeep.beatKeep 1 k3 = 1 / 32 := by
  unfold CompoundKeep.beatKeep CompoundKeep.keepOn
  simp only [OrderBlind.subs, List.map_cons, List.map_nil, List.prod_cons, List.prod_nil,
    CompoundKeep.hopFactor, leak_k3_unit, leak_k3_double, leak_k3_off 1 (by decide), leak_k3_off 2 (by decide)]
  norm_num

theorem Kb_node : CompoundKeep.Kb 1 k3 = 31 / 32 := by
  unfold CompoundKeep.Kb
  rw [notake_node]
  norm_num

/-- **(B) Two functions of the leaks.** At the node `(2π/3) e_0` the read after every hop erases the mean state,
while the chance that no read of the beat takes the thing is `1/32` and `K_b = 31/32`. -/
theorem form_two_functions :
    readsAfterHops k3 OrderBlind.subs colour = 0 ∧ CompoundKeep.beatKeep 1 k3 = 1 / 32 ∧
      CompoundKeep.Kb 1 k3 = 31 / 32 :=
  ⟨mean_state_node, notake_node, Kb_node⟩

end CIRISHolon.CadenceForm
