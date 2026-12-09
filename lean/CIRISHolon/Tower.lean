/-
CIRISHolon.Tower: the tower, a reader's spine.

What this file is. A short walk through what the computer has checked, floor by
floor, for the tower of one walk and one read (`papers/tower/NEW_TOWER.md`).
Every floor says in plain words what it holds, then states it, then points at
the longer proof it rests on. Nothing long is proved again here.

How to check it. From the `lean/` folder run `lake env lean CIRISHolon/Tower.lean`.
No errors means every statement below is proved, with no gaps and no new
assumptions.

The picture to keep in mind. Space is a grid of cells. Time is frames. In one
frame a thing takes five small steps, along the three directions in the order
first, second, third, second, first. Three frames, with the directions turned one
place each time, make one beat. That is the walk, the travel.

The other half is the read. A read is a meeting between a thing and the bath it
sits in. It picks a direction, its axis, keeps what lies along the axis, and
keeps only a share `e` of what lies across it:

    read n e v = e v + (1 - e) (n . v) n.

A frame is a travel and a read. Each floor of the tower is that one read taken
relative to one thing.
-/
import CIRISHolon.Read
import CIRISHolon.OneClass
import CIRISHolon.Locks
import CIRISHolon.StraightLine
import CIRISHolon.OffsetWalk
import CIRISHolon.Forced
import CIRISHolon.Ripples
import CIRISHolon.ReadEdges

namespace CIRISHolon.Tower

open CIRISHolon.StraightLine Real

noncomputable section

/-! ## The ground: the walk and the read

Picture: a dot of ink on squared paper. A small step smudges it both ways along
one direction, one part sliding forward and the other back. A frame smudges
east-west by half a cell, north-south by half, up-down by a whole cell,
north-south by half, east-west by half. Read that list backward and it is the
same list. However the ink is smudged, it never spreads further than one cell
per frame. That is the speed of light. -/

/-- **The walk: one cell per frame.** After one frame, what is at a cell came
    only from cells at most one cell away in each direction; after `n` frames, at
    most `n` cells away. A thing that only moves forward goes exactly one cell per
    frame. (The model counts in half-cells, so "one cell" is written `2` inside
    Step 1.) Proof: `StraightLine.step1_one_cell_per_frame`.
    Credit: the mirror order 1, 2, 3, 2, 1 is Fillion-Gourdeau, MacLean and
    Laflamme (2017); the symmetric splitting is Strang (1968). -/
theorem one_cell_per_frame : Step1 := step1_one_cell_per_frame

/-- **The read moves nothing.** Taken at every site, the read has reach zero: it
    changes what is at a cell using only what is at that cell. So the read never
    carries anything faster than the walk does.
    Proof: `StraightLine.siteRead_reach`. -/
theorem read_moves_nothing (n : Read.Vec) (e : ℝ) : Reach (siteRead n e) (fun _ => 0) :=
  siteRead_reach n e

/-! ## Floor 0. The read, relative to itself: the class and its algebra

Picture: a door that only lets through what is lined up with it, and lets a share
of everything else leak past. Every read in the tower is a door of this kind. What
is true of every such door, whatever way it faces and however much it leaks, is
proved once (`CIRISHolon/Read.lean`, twenty-two theorems). -/

/-- **Floor 0. What every read does.** It leaves its own axis alone. For a read
    that keeps less than all, those are the only vectors it leaves alone. Two reads
    about one axis are one read, with the keeps multiplied. No read with keep in
    `[0, 1]` is undone by another read, about the same axis or any other, unless
    both keep everything. Underneath, a read is a mixture of doing nothing and a
    half-turn, both reversible. Carried through a turn, a read is the read about
    the turned axis.
    Proofs: `Read.read_axis`, `read_fixes_iff`, `read_read`, `read_never_undone`,
    `read_mixture`, `read_moved`. -/
theorem the_read (n : Read.Vec) (hn : Read.dot n n = 1) :
    Read.read n 0 n = n ∧
    (∀ e : ℝ, e ≠ 1 → ∀ v, Read.read n e v = v ↔ ∀ i, v i = Read.dot n v * n i) ∧
    (∀ e e' : ℝ, ∀ v, Read.read n e (Read.read n e' v) = Read.read n (e * e') v) ∧
    (∀ (m : Read.Vec), Read.dot m m = 1 → ∀ e e' : ℝ, 0 ≤ e → e ≤ 1 → 0 ≤ e' → e' ≤ 1 →
      (∀ v, Read.read m e' (Read.read n e v) = v) → e = 1 ∧ e' = 1) ∧
    (∀ (θ : ℝ) v, Read.read n (Real.cos (2 * θ)) v
      = fun i => Real.cos θ ^ 2 * v i + Real.sin θ ^ 2 * Read.flip n v i) :=
  ⟨Read.read_axis n hn 0, fun e he v => Read.read_fixes_iff n e he v,
    fun e e' v => Read.read_read n hn e e' v,
    fun m hm e e' h0 h1 h0' h1' h => Read.read_never_undone n m hn hm e e' h0 h1 h0' h1' h,
    fun θ v => Read.read_mixture n v θ⟩

/-! ## Floor 1. The read relative to nothing: the travel alone

Picture: a hand on a dial that turns the same amount each frame. How fast a
pattern moves is set by how fast its hand turns as you change its wave. For most
patterns the hand never lands exactly on the start again; for a few it clicks
home. -/

/-- The speed, squared, of a wave whose three turns per cell are `k₁ k₂ k₃`. -/
def speedSquared (k₁ k₂ k₃ : ℝ) : ℝ :=
  ((sin k₁ * cos k₂ * cos k₃) ^ 2 + (cos k₁ * sin k₂ * cos k₃) ^ 2
    + (cos k₁ * cos k₂ * sin k₃) ^ 2) / (1 - (cos k₁ * cos k₂ * cos k₃) ^ 2)

/-- **Floor 1a. No wave is faster than one cell per frame, in any direction.**
    Proof: `OffsetWalk.speed_bound`.
    Credit: this walk, its clock and its speed bound are Cedzich, Joye, Werner
    and Werner (2024, their eq. 5.15). -/
theorem never_faster_than_one (k₁ k₂ k₃ : ℝ)
    (h : (cos k₁ * cos k₂ * cos k₃) ^ 2 ≠ 1) : speedSquared k₁ k₂ k₃ ≤ 1 :=
  OffsetWalk.speed_bound k₁ k₂ k₃ h

/-- **Floor 1b. Top speed is reached only straight along two still directions.**
    The speed is exactly one when the wave does not turn (or turns by whole
    half-turns) along two of the three directions. New here (paper 1, Thm 1).
    Proof: `OffsetWalk.speed_sq_cube`, `OffsetWalk.speed_eq_one_iff`. -/
theorem top_speed_exactly_when (k₁ k₂ k₃ : ℝ)
    (h : (cos k₁ * cos k₂ * cos k₃) ^ 2 ≠ 1) :
    speedSquared k₁ k₂ k₃ = 1 ↔
      (cos k₁ ^ 2 = 1 ∧ cos k₂ ^ 2 = 1) ∨ (cos k₁ ^ 2 = 1 ∧ cos k₃ ^ 2 = 1) ∨
        (cos k₂ ^ 2 = 1 ∧ cos k₃ ^ 2 = 1) := by
  unfold speedSquared
  rw [OffsetWalk.speed_sq_cube]
  exact OffsetWalk.speed_eq_one_iff k₁ k₂ k₃ h

/-- **Floor 1c. Eight return times, and each one happens.** For each of 1, 2, 3,
    4, 6, 8, 16 and 32 there is a wave that comes back to itself after exactly
    that many frames. (`lat m` is `m` thirty-seconds of a full turn per cell.)
    Proof: `StraightLine.period_one` to `period_thirty_two`.
    Credit: that 1, 2, 3, 4 and 6 are the turns a grid can repeat is the
    crystallographic restriction. -/
theorem eight_return_times :
    HasPeriod (phase (lat 0) (lat 0) (lat 0)) 1 ∧
    HasPeriod (phase (lat 16) (lat 0) (lat 0)) 2 ∧
    HasPeriod (phase (lat 4) (lat 12) (lat 0)) 3 ∧
    HasPeriod (phase (lat 8) (lat 0) (lat 0)) 4 ∧
    HasPeriod (phase (lat 4) (lat 4) (lat 0)) 6 ∧
    HasPeriod (phase (lat 4) (lat 0) (lat 0)) 8 ∧
    HasPeriod (phase (lat 2) (lat 0) (lat 0)) 16 ∧
    HasPeriod (phase (lat 1) (lat 0) (lat 0)) 32 :=
  ⟨period_one, period_two, period_three, period_four, period_six, period_eight,
    period_sixteen, period_thirty_two⟩

/-- **Floor 1d. What comes back, and how fast.** A pattern that comes back is its
    first frames and a counter (Step 7). The waves that come back after 3 or 6
    frames move at the square root of two thirds; a wave that turns along one
    direction only moves at light's speed (Step 8).
    Proofs: `StraightLine.step7_returns`, `step8_speeds`. -/
theorem what_comes_back : Step7 ∧ Step8 := ⟨step7_returns, step8_speeds⟩

/-- **Floor 1e. The walk's own velocity never beats light.** The three components of
    the velocity, each the slope of the frame's phase, have squares summing to at most
    one. Where one cosine vanishes the wave moves along that axis at `|c_a c_b|`; where
    two vanish it is at rest.
    Proofs: `StraightLine.walk_speed_le_one`, `StraightLine.period_four_speed`. -/
theorem walk_speed (k : Axis → ℝ)
    (h : (cos (k 0) * cos (k 1) * cos (k 2)) ^ 2 ≠ 1) :
    vel (k 0) (cos (k 1) * cos (k 2)) ^ 2 + vel (k 1) (cos (k 0) * cos (k 2)) ^ 2
      + vel (k 2) (cos (k 0) * cos (k 1)) ^ 2 ≤ 1 :=
  walk_speed_le_one k h

/-! ## Floor 2. The read relative to the beat: charge in thirds

Picture: three-phase power. Three wires, each a third of a turn behind the last.
Turn the directions one place, 1 to 2, 2 to 3, 3 to 1, and the beat comes back
with its first frame moved to the end. A thing read after one frame holds a third
of what a whole-beat read holds; after two frames, two thirds. -/

/-- **Floor 2a. Thirds.** Read the three turned copies of any wave that turns
    together: after one frame they hold exactly one third of a whole beat, after
    two frames exactly two thirds.
    Proof: `StraightLine.orbitShare_five`, `orbitShare_ten` (Step 3).
    Credit: changing the order of the directions from step to step is Strang
    (1968) and Ryu, Jones and Frank (1995); three orderings as three colours is
    Harari (1979) and Shupe (1979), with a braided form in Bilson-Thompson (2005). -/
theorem thirds (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    orbitShare k 5 = 1 / 3 ∧ orbitShare k 10 = 2 / 3 :=
  ⟨orbitShare_five k hk, orbitShare_ten k hk⟩

/-- **Floor 2b. The beat, and charge as when you are read.** Step 2 is the beat:
    fifteen small steps, the directions alike on it. Step 9: read between frames,
    the record's three waves hold `1/8`, `(4 - √2)/32` and `(4 + √2)/32`, and every
    group of three holds exact thirds.
    Proofs: `StraightLine.step2_three_frames_one_beat`, `step3_thirds`,
    `step9_charge_between_reads`. -/
theorem beat_and_thirds : Step2 ∧ Step3 ∧ Step9 :=
  ⟨step2_three_frames_one_beat, step3_thirds, step9_charge_between_reads⟩

/-- **Floor 2c. Charge is where in the beat a word is read.** For every momentum
    that turns, a word's charge is its beat bit plus the share its group holds at the
    word's read place, minus one beat.
    Proof: `StraightLine.charge_is_read_place`. -/
theorem charge_is_where_read (k : Axis → ℝ) (hk : Phi k ≠ 0) (w : Word) :
    (charge6 w : ℝ) = 6 * ((w.2.2.2.1.toNat : ℝ) + orbitShare k (5 * stepCount w) - 1) :=
  charge_is_read_place k hk w

/-! ## Floor 3. The read relative to the closed group: colour

Picture: three friends who each carry part of a load. Weigh the three together and
the load is exactly a third of the whole. For a held pattern on the walk's grid, or
at the six corners whose groups have three members, weighing one alone never gives a
third. -/

/-- **Floor 3. Thirds in the closed group.** At seven of the walk's eight corners
    the three colours read together hold exactly `1/3` and `2/3`. Read alone, the
    three one-`π` corners hold `1/2`, `1/2` and `0`. The closed group of three holds
    exact thirds at every momentum that turns (`orbitShare_five`). Over free modes,
    a lone word holds a third on the surface of `lone_third_iff`, which contains the
    diagonal the colour turn fixes and off-diagonal free modes such as `(0, 0, π/2)`
    (`lone_third_off_diagonal`), which is not held (`HeldPatterns.kHalf_not_held`).
    Over the 108 held patterns the diagonal read holds on the walk's grid, 0 of 108
    hold `1/3` at a word (`HeldPatterns.held_no_lone_third`), and every one of the
    36 groups of three holds exact thirds (`HeldPatterns.held_group_thirds`).
    Proofs: `Forced.corner_thirds`, `Forced.corner_alone`,
    `HeldPatterns.held_patterns_thirds`. -/
theorem colour :
    (∀ n : Axis → Bool, Forced.pis n ≠ 0 →
      orbitShare (Forced.corner n) 5 = 1 / 3 ∧ orbitShare (Forced.corner n) 10 = 2 / 3) ∧
    (share (Forced.corner (Forced.oneAt 0)) 5 = 1 / 2 ∧
      share (Forced.corner (Forced.oneAt 1)) 5 = 1 / 2 ∧
      share (Forced.corner (Forced.oneAt 2)) 5 = 0) :=
  ⟨Forced.corner_thirds, Forced.corner_alone⟩

/-- **Floor 3b. Where a lone word holds a third.** Over free modes, after one frame
    a lone word holds exactly a third on the surface
    `2a₀ + 2a₁ - 4a₂ + 2d₂ - d₀ - d₁ = 0` (`a_i = 1 - cos k_i`, `d_i = 1 - cos 2k_i`),
    which contains the diagonal the colour turn fixes (including the all-`π` corner)
    and off-diagonal free modes such as `(0, 0, π/2)` (`lone_third_off_diagonal`).
    The corners with one or two `π`s, whose groups have three members, lie off it,
    and none of the 108 held patterns on the walk's grid lies on it
    (`HeldPatterns.held_no_lone_third`).
    Proofs: `StraightLine.lone_third_iff`, `StraightLine.sigma_fixed_lone_third`,
    `StraightLine.lone_third_off_diagonal`, `Forced.all_pi_lone_third`,
    `Forced.corner_alone_two_pi`, `Forced.corner_alone_all`,
    `HeldPatterns.held_no_lone_third`. -/
theorem lone_word (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    (share k 5 = 1 / 3 ↔
      2 * (1 - cos (k 0)) + 2 * (1 - cos (k 1)) - 4 * (1 - cos (k 2))
        + 2 * (1 - cos (2 * k 2)) - (1 - cos (2 * k 0)) - (1 - cos (2 * k 1)) = 0) ∧
    (sigma k = k → share k 5 = 1 / 3) ∧
    share (Forced.corner fun _ => true) 5 = 1 / 3 ∧
    (∀ n : Axis → Bool, Forced.pis n = 1 ∨ Forced.pis n = 2 →
      share (Forced.corner n) 5 ≠ 1 / 3) :=
  ⟨lone_third_iff k hk, fun h => sigma_fixed_lone_third k h hk, Forced.all_pi_lone_third,
    Forced.corner_alone_all⟩

/-! ## Floor 4. The read relative to the node it meets: the sixteen

Picture: five light switches with one rule on them. Exactly sixteen settings pass.
Three switches are the corner of the walk's node, one is the beat, and the fifth is
the beat read against the node. -/

/-- **Floor 4a. Sixteen kinds of matter.** Write a kind of matter as five yes-or-no
    marks with one parity rule. Exactly sixteen words pass.
    Proof: `StraightLine.sixteen_words`.
    Credit: five signs for the spinor of SO(10), Wilczek and Zee, and Mohapatra
    and Sakita; one generation in it, Georgi, and Fritzsch and Minkowski; the
    five-bit code, Baez and Huerta; charge as a count over three, Furey, Harari
    and Shupe. -/
theorem sixteen : Fintype.card {w : Word // Allowed w} = 16 := sixteen_words

/-- **Floor 4b. The reading of the sixteen is forced by the walk.** A word passes
    the rule exactly when its fifth mark is the beat read against the corner's
    parity, which is the node's quasi-energy. Of the 65,536 ways to set the fifth
    mark on the sixteen states, exactly one gives a generation's weak isospin and
    hypercharge, and every one of them is walked.
    Proofs: `Forced.forced_iff`, `Forced.reading_forced`; grouped 1, 3, 3, 1 with
    charges that cancel, `StraightLine.step6_sixteen`. -/
theorem sixteen_reading_forced :
    Step6 ∧
    (∀ (s : Forced.State) (w2 : Bool),
      Allowed (Forced.wordOf s w2) ↔ w2 = Forced.forcedBit s) ∧
    (∀ bs : List Bool, bs.length = 16 → Forced.censusL Forced.table bs = Forced.target →
      bs = Forced.forcedL Forced.table) :=
  ⟨step6_sixteen, Forced.forced_iff, Forced.reading_forced⟩

/-- **Floor 4c. The sixteen is one Standard Model generation, and squared charge
    gives `16/3`.** The forced reading gives exactly a generation's weak isospins and
    hypercharges, written by hand from the textbook table, and it is the only reading
    that does. The three encodings of the sixteen (the allowed words, the forced
    states, the hand table of `Locks`) carry one multiset of charges. Summed squared
    charge, in units of `1/36`, is `192` for the sixteen and `36` for the proton: the
    sixteen is `16/3` of the proton, the dark ratio.
    Proofs: `Forced.forced_is_generation`, `Forced.reading_forced_sm`,
    `Forced.sixteen_encodings_agree`, `Forced.squared_charge`. -/
theorem sixteen_is_a_generation :
    (Forced.qnList (Forced.forcedL Forced.table) : Multiset (ℤ × ℤ)) = Forced.smGen ∧
    (∀ bs : List Bool, bs.length = 16 →
      (Forced.qnList bs : Multiset (ℤ × ℤ)) = Forced.smGen → bs = Forced.forcedL Forced.table) ∧
    ((Finset.univ.filter (fun w : Word => Allowed w)).val.map fun w => (charge6 w : ℚ) / 6)
      = (Forced.locksCharges : Multiset ℚ) ∧
    ((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), charge6 w ^ 2) = 192 ∧
      charge6 (Forced.up 0) ^ 2 + charge6 (Forced.up 1) ^ 2 + charge6 (Forced.down 2) ^ 2 = 36 ∧
      charge6 (Forced.up 0) ^ 2 + charge6 (Forced.down 1) ^ 2 + charge6 (Forced.down 2) ^ 2 = 24) ∧
    (192 : ℚ) / 36 = 16 / 3 :=
  ⟨Forced.forced_is_generation, Forced.reading_forced_sm, Forced.sixteen_encodings_agree,
    Forced.squared_charge, Forced.dark_ratio_and_neutron.1⟩

/-! ## Floor 5. The read relative to the travel's order: antimatter

Picture: film one frame and play it backward. Forward, the frame is a travel and
then a read. Backward, it is the same read and then the travel. -/

/-- **Floor 5a. The frame run backward is the mirror walk.** To undo travel then
    read, read backward and run the mirror image of the frame.
    Proof: `StraightLine.step4_frame_read_backward`.
    Credit: antiparticles as particles run backward in time, Stueckelberg and
    Feynman. -/
theorem backward_is_mirror : Step4 := step4_frame_read_backward

/-- **Floor 5b. Antimatter takes the other order, for every read of the class.**
    For every travel and its adjoint, the adjoint of travel-then-read is the
    adjoint travel after the same read. In a group with CPT's conjugation, the
    antiparticle's frame is the read then the travel. Run to `1.6e-9`
    (`conformance/omega/ANTIPARTICLE_FRAME1_RUN.md`).
    Proofs: `Read.read_order_adj`, `Locks.antiparticle_frame`. -/
theorem antimatter_order :
    (∀ (n : Read.Vec) (e : ℝ) (T T' : Read.Vec → Read.Vec),
      (∀ v w, Read.dot (T v) w = Read.dot v (T' w)) →
      ∀ v w, Read.dot (Read.read n e (T v)) w = Read.dot v (T' (Read.read n e w))) ∧
    (∀ {G : Type} [Group G] (theta : G →* G) (F U : G),
      theta F⁻¹ = F → theta U⁻¹ = U → theta (U * F)⁻¹ = F * U) :=
  ⟨fun n e T T' hT v w => Read.read_order_adj n e T T' hT v w,
    fun theta F U hF hU => Locks.antiparticle_frame theta F U hF hU⟩

/-- **Floor 5c. The antimatter order needs the axis in the real plane.** The axis's
    matrix `n · σ` is fixed by conjugation exactly when `n_y = 0`.
    Proof: `ReadEdges.conj_pauli_iff`. -/
theorem antimatter_axis (n : Read.Vec) :
    (ReadEdges.pauli n).map star = ReadEdges.pauli n ↔ n 1 = 0 :=
  ReadEdges.conj_pauli_iff n

/-! ## Floor 6. The read relative to the other sector: matter over antimatter

Picture: two runners on the same track, one reading the map before each step and
one after. If the map never changes, they stay side by side. If it changes, one
pulls ahead, and that lead is the matter left over. -/

/-- **Floor 6. No change, no excess; a change makes one.** Matter and antimatter
    are the same walk with the reads one frame apart. With a read that does not
    change, the excess is exactly zero at every frame, for every read of the
    class. So the excess exists because the read changes from frame to frame.
    Proofs: `StraightLine.step5_no_change_no_matter`, `no_change_no_matter_read`.
    Credit: the two orders, Lie and Trotter, Strang and Suzuki; the conditions for
    an excess, Sakharov; leptogenesis, Fukugita and Yanagida. -/
theorem matter_over_antimatter :
    Step5 ∧
    (∀ (S : Spin Read.Vec) (n : Read.Vec), Read.dot n n = 1 → ∀ (e : ℝ) (ψ0 : Site → Read.Vec),
      (∀ x i, ψ0 x i = Read.dot n (ψ0 x) * n i) → ∀ k : ℕ,
      alongAxis n (matterRun (walkFrame S) (fun _ => siteRead n e) ψ0 k)
        = alongAxis n (antiRun (walkFrame S) (fun _ => siteRead n e) ψ0 k)) :=
  ⟨step5_no_change_no_matter, fun S n hn e ψ0 h0 k => no_change_no_matter_read S n hn e ψ0 h0 k⟩

/-! ## Floor 7. The read relative to the three copies: three families

Picture: three copies of every word, side by side. One read sits on one class of
sites. It touches its own copy and leaves the other two exactly as they were. So
one copy gets a mass and two do not. -/

/-- **Floor 7. Three families, one heavy, for every read.** The read placed on
    sites of one class leaves every state on the other two classes alone, whatever
    its axis and keep. The plane of the read stays in one class at every place and
    every beat. On the three copies the read is the all-ones matrix, three times the
    read with keep `0` about the even axis, and that matrix is three times a
    projector: values `3, 0, 0`. Staked and read on 1,296 of 1,296 modes
    (campaign 129).
    Proofs: `OneClass.one_class_the_read`, `OneClass.plane_in_one_class`,
    `Locks.J_is_read`, `Locks.J_sq`.
    Credit: the democratic mass matrix is Harari, Haut and Weyers (1978), a
    convergent finding. -/
theorem three_families :
    (∀ {Site : Type} (cls : Site → Fin 3) (c0 : Fin 3) (S : Set Site),
      (∀ x, x ∈ S → cls x = c0) → ∀ (n : Read.Vec) (e : ℝ) (c : Fin 3), c ≠ c0 →
      ∀ ψ : Site → Read.Vec, (∀ x, cls x ≠ c → ψ x = 0) →
      OneClass.onSite (OneClass.placed S n e) ψ = ψ) ∧
    (∀ t ∈ ([0, 3, 6, 12, 15] : List ℕ), ∀ n : ℕ, (t + 18 * n) % 3 = 0) ∧
    (∀ (v : Fin 3 → ℚ) (i : Fin 3),
      ((Locks.J.mulVec v i : ℚ) : ℝ) = 3 * Read.read Locks.evenAxis 0 (fun j => (v j : ℝ)) i) ∧
    Locks.J * Locks.J = (3 : ℚ) • Locks.J :=
  ⟨fun cls c0 S hS n e c hc ψ hψ => OneClass.one_class_the_read cls c0 S hS n e c hc ψ hψ,
    OneClass.plane_in_one_class, Locks.J_is_read, Locks.J_sq⟩

/-- **Floor 7b. Rank one on every class.** On the read's class `l` the rate matrix
    on the three copies is `(Γ/3) ω^(l(a-b))`. For every `l` and every `Γ ≠ 0` it has
    rank exactly one, its one nonzero rate `Γ` on the class vector; on the read's own
    class it is `Γ/3` times the all-ones matrix. The plane's offsets are read off the
    walk's frame.
    Proofs: `Locks.rate_rank_one`, `Locks.rate_class_vector`, `Locks.rate_zero`,
    `OneClass.plane_in_one_class_from_frame`. -/
theorem rank_one_every_class (Γ : ℂ) (hΓ : Γ ≠ 0) (l : ℕ) :
    (Locks.rate Γ l).rank = 1 ∧
    (Locks.rate Γ l).mulVec (fun a => Locks.omega ^ (l * a.val))
      = (fun a => Γ * Locks.omega ^ (l * a.val)) ∧
    Locks.rate Γ 0 = (fun a b => Γ / 3 * ((Locks.J a b : ℚ) : ℂ)) ∧
    (∀ r : Fin 3, OneClass.planeOffsets r = [0, 3, 6, 12, 15]) :=
  ⟨Locks.rate_rank_one Γ hΓ l, Locks.rate_class_vector Γ l, Locks.rate_zero Γ,
    OneClass.plane_in_one_class_from_frame.1⟩

/-! ## Floor 8. The read relative to the cut it reads from: our world

Picture: the same dance, counted in more and smaller steps. Every way of cutting
the beat finer gives the same walk. Where the read is taken among the steps picks
the world. -/

/-- **Floor 8. Every cut is the same walk; five steps at least.** Each of the 128
    cuts of the beat gives the same walk, and cuts with their starting points number
    2,048. No frame can be written with fewer than five small steps. The price of
    light's speed in our world, `0.0205139`, is computed and converged over six
    resolutions on the kernel, the same on three axes; its closed form
    `(16 ln 3 - 3) / (72 π²) = 0.0205144` is decided at `1e-6` by PRICE-FORM-2
    (campaign 128).
    Proofs: `StraightLine.step12_cuts_one_walk`, `step12_five_is_least`.
    Credit: the problem and its size, Collins, Perez, Sudarsky, Urrutia and
    Vucetich (2004). -/
theorem our_world : Step12 ∧ Step12Least :=
  ⟨step12_cuts_one_walk, step12_five_is_least⟩

/-! ## Floor 9. The read relative to the momentum it leaves alone

Picture: a door that a thing lined up with it passes through untouched. A thing
that the read leaves alone costs nothing to hold. -/

/-- **Floor 9. What costs nothing to hold.** A read that keeps less than all leaves
    alone exactly what lies along its axis. The walk's origin does not turn at all,
    so the read there finds nothing to take: the leptons that sit there hold at zero
    cost. Read three ways on the walk.
    Proofs: `Read.read_fixes_iff`, `Forced.origin_no_turn`. -/
theorem costs_nothing (n : Read.Vec) (e : ℝ) (he : e ≠ 1) (v : Read.Vec) :
    (Read.read n e v = v ↔ ∀ i, v i = Read.dot n v * n i) ∧
    Phi (Forced.corner fun _ => false) = 0 :=
  ⟨Read.read_fixes_iff n e he v, Forced.origin_no_turn⟩

/-- **Floor 9b. The turn vanishes at the origin and nowhere else; a mode is left
    alone exactly when its turn closes.** The whole turn of a beat is zero exactly
    where every cosine is one. A read about an axis not along the turn's gives back
    its axis after a turn by `θ` exactly when `θ` is a whole number of turns.
    Proofs: `StraightLine.Phi_eq_zero_iff`, `ReadEdges.read_rot_fixed_iff`. -/
theorem left_alone_exactly (k : Axis → ℝ) (n : Read.Vec) (hn : Read.dot n n = 1)
    (h2 : n 2 ^ 2 < 1) (e θ : ℝ) :
    (Phi k = 0 ↔ ∀ a, cos (k a) = 1) ∧
    (Read.read n e (ReadEdges.rotZ θ n) = n ↔ ∃ m : ℤ, (m : ℝ) * (2 * π) = θ) :=
  ⟨Phi_eq_zero_iff k, ReadEdges.read_rot_fixed_iff n hn h2 e θ⟩

/-- **Floor 9c. Exactly one momentum left alone.** With the beat's turn `δ Φ(k)` and
    `30 δ < 2π`, the read about an inclined axis gives back its axis exactly at the
    origin of the zone; anywhere else, with `e² < 1`, it shrinks it.
    Proofs: `ReadEdges.left_alone_iff_origin`, `ReadEdges.read_rot_shrinks`. -/
theorem one_momentum_left_alone (n : Read.Vec) (hn : Read.dot n n = 1) (h2 : n 2 ^ 2 < 1)
    (e δ : ℝ) (hδ : 0 < δ) (hδ' : δ * 30 < 2 * π) (k : Axis → ℝ) :
    Read.read n e (ReadEdges.rotZ (δ * Phi k) n) = n ↔ ∀ a, cos (k a) = 1 :=
  ReadEdges.left_alone_iff_origin n hn h2 e δ hδ hδ' k

/-! ## The ripples: what the first frame owes the sky (campaign 122)

Picture: a crowd of people where no two can stand in the same spot. However they
are arranged, the crowd cannot bunch up more than a fixed amount at any scale. A
mix of different crowds adds the spread between them. -/

/-- **The ripples.** A mixture jitters by the jitter of its parts plus the spread
    between them. A state of fermions jitters by
    at most a fixed amount at every scale, because a mode holds at most one fermion.
    So the early universe's ripples are owed by the spread between the first frame's
    blocks: campaign 122 reads whether the first frame holds it.
    Proofs: `Ripples.mixture_split`, `Ripples.pauli_cap_every_k`. -/
theorem ripples :
    (∀ {ι : Type} (S : Finset ι) (p m s : ι → ℝ),
      (∑ a ∈ S, p a * s a) - (∑ a ∈ S, p a * m a) ^ 2
        = (∑ a ∈ S, p a * (s a - m a ^ 2))
          + ((∑ a ∈ S, p a * m a ^ 2) - (∑ a ∈ S, p a * m a) ^ 2)) ∧
    (∀ {κ ι : Type} (S : Finset ι) (c : ι → ℝ) (d w : κ → ι → ℝ) (W : ℝ),
      (∀ k, ∀ a ∈ S, 0 ≤ w k a) → (∀ k, ∑ a ∈ S, w k a ≤ W) → (∀ a ∈ S, c a ≤ 1) →
      (∀ k, ∀ a ∈ S, 0 ≤ d k a) → (∀ k, ∀ a ∈ S, d k a ≤ 1) →
      ∀ k, Ripples.power S c d w k ≤ W) :=
  ⟨fun S p m s => Ripples.mixture_split S p m s,
    fun S c d w W hw hW hc1 hd0 hd1 => Ripples.pauli_cap_every_k S c d w W hw hW hc1 hd0 hd1⟩

/-! ## The tower -/

/-- **The tower.** The ground and the ten forced floors, checked as one chain. -/
theorem tower :
    Step1 ∧
    (∀ k₁ k₂ k₃ : ℝ, (cos k₁ * cos k₂ * cos k₃) ^ 2 ≠ 1 → speedSquared k₁ k₂ k₃ ≤ 1) ∧
    (Step7 ∧ Step8) ∧
    (Step2 ∧ Step3 ∧ Step9) ∧
    Fintype.card {w : Word // Allowed w} = 16 ∧
    Step4 ∧
    Step5 ∧
    Locks.J * Locks.J = (3 : ℚ) • Locks.J ∧
    (Step12 ∧ Step12Least) ∧
    Phi (Forced.corner fun _ => false) = 0 :=
  ⟨one_cell_per_frame, never_faster_than_one, what_comes_back, beat_and_thirds, sixteen,
    backward_is_mirror, step5_no_change_no_matter, Locks.J_sq, our_world, Forced.origin_no_turn⟩

end

end CIRISHolon.Tower
