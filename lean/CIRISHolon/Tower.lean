/-
CIRISHolon.Tower: the tower, a reader's spine.

What this file is. A short walk through what the computer has checked, in seven
floors, one for each paper of a planned series. Every floor says in plain words
what it holds, then states it, then points at the longer proof it rests on
(mostly `CIRISHolon/StraightLine.lean`). Nothing long is proved again here. Where
a floor's number comes from a run of the engine and not from a proof, the floor
says so.

How to check it. From the `lean/` folder run `lake env lean CIRISHolon/Tower.lean`.
No errors means every statement below is proved, with no gaps (`sorry`) and no
new assumptions (`axiom`).

The picture to keep in mind. Space is a grid of cells. Time is frames. In one
frame a thing takes five small steps, along the three directions in the order
first, second, third, second, first. Three frames, with the directions turned one
place each time, make one beat. A read is a look at the pattern.

AI-assisted research by a non-physicist, stated openly.
-/
import CIRISHolon.StraightLine
import CIRISHolon.OffsetWalk
import CIRISHolon.Forced

namespace CIRISHolon.Tower

open CIRISHolon.StraightLine Real

noncomputable section

/-! ## Floor 1. The walk and its top speed

Picture: a step is a smudge. A dot of ink is smeared both ways along one
direction, one part sliding forward and the other back. A frame smudges
east-west by half a cell, north-south by half, up-down by a whole cell,
north-south by half, east-west by half: directions 1, 2, 3, 2, 1. Read that list
backward and it is the same list: the frame is its own mirror image. However the
ink is smudged, it never spreads further than one cell per frame. -/

/-- **Floor 1a. Nothing moves more than one cell per frame.** After one frame, what
    is at a cell came only from cells at most one cell away in each direction;
    after `n` frames, at most `n` cells away. A thing that only moves forward goes
    exactly one cell per frame. (The model counts in half-cells, so "one cell" is
    written `2` inside Step 1.)
    Credit: the mirror order 1, 2, 3, 2, 1 is Fillion-Gourdeau, MacLean and
    Laflamme (2017); the symmetric splitting is Strang (1968). -/
theorem one_cell_per_frame : Step1 := step1_one_cell_per_frame

/-- The speed, squared, of a wave whose three turns per cell are `k₁ k₂ k₃`. -/
def speedSquared (k₁ k₂ k₃ : ℝ) : ℝ :=
  ((sin k₁ * cos k₂ * cos k₃) ^ 2 + (cos k₁ * sin k₂ * cos k₃) ^ 2
    + (cos k₁ * cos k₂ * sin k₃) ^ 2) / (1 - (cos k₁ * cos k₂ * cos k₃) ^ 2)

/-- **Floor 1b. No wave is faster than one cell per frame, in any direction.** The
    frame turns a wave by an amount set by the three cosines multiplied together.
    From that, the wave's speed squared is never more than one.
    Credit: this walk, its clock and its speed bound are Cedzich, Joye, Werner
    and Werner (2024, their eq. 5.15); so is the contrast with the one-pass
    walk, which runs faster along a diagonal (their eqs. 5.12 to 5.14). -/
theorem never_faster_than_one (k₁ k₂ k₃ : ℝ)
    (h : (cos k₁ * cos k₂ * cos k₃) ^ 2 ≠ 1) : speedSquared k₁ k₂ k₃ ≤ 1 :=
  OffsetWalk.speed_bound k₁ k₂ k₃ h

/-- **Floor 1c. Top speed is reached only straight along two still directions.**
    The speed is exactly one when, for two of the three directions, the cosine
    squared is one, that is, the wave does not turn at all (or turns by whole
    half-turns) along those two. Cedzich and coauthors give the points where all
    three are still; this full equality set is new here (paper 1, Thm 1). -/
theorem top_speed_exactly_when (k₁ k₂ k₃ : ℝ)
    (h : (cos k₁ * cos k₂ * cos k₃) ^ 2 ≠ 1) :
    speedSquared k₁ k₂ k₃ = 1 ↔
      (cos k₁ ^ 2 = 1 ∧ cos k₂ ^ 2 = 1) ∨ (cos k₁ ^ 2 = 1 ∧ cos k₃ ^ 2 = 1) ∨
        (cos k₂ ^ 2 = 1 ∧ cos k₃ ^ 2 = 1) := by
  have e1 : sin k₁ ^ 2 = 1 - cos k₁ ^ 2 := by linarith [sin_sq_add_cos_sq k₁]
  have e2 : sin k₂ ^ 2 = 1 - cos k₂ ^ 2 := by linarith [sin_sq_add_cos_sq k₂]
  have e3 : sin k₃ ^ 2 = 1 - cos k₃ ^ 2 := by linarith [sin_sq_add_cos_sq k₃]
  have same : speedSquared k₁ k₂ k₃ =
      OffsetWalk.num (cos k₁ ^ 2) (cos k₂ ^ 2) (cos k₃ ^ 2)
        / (1 - cos k₁ ^ 2 * cos k₂ ^ 2 * cos k₃ ^ 2) := by
    unfold speedSquared OffsetWalk.num
    have hn : (sin k₁ * cos k₂ * cos k₃) ^ 2 + (cos k₁ * sin k₂ * cos k₃) ^ 2
        + (cos k₁ * cos k₂ * sin k₃) ^ 2
        = sin k₁ ^ 2 * cos k₂ ^ 2 * cos k₃ ^ 2 + cos k₁ ^ 2 * sin k₂ ^ 2 * cos k₃ ^ 2
          + cos k₁ ^ 2 * cos k₂ ^ 2 * sin k₃ ^ 2 := by ring
    have hd : (cos k₁ * cos k₂ * cos k₃) ^ 2 = cos k₁ ^ 2 * cos k₂ ^ 2 * cos k₃ ^ 2 := by
      ring
    rw [hn, hd, e1, e2, e3]
  rw [same]
  exact OffsetWalk.speed_eq_one_iff k₁ k₂ k₃ h

/-! ## Floor 2. What comes back

Picture: a hand on a dial that turns the same amount each frame. For most
patterns the hand never lands exactly on the start again. For a few it clicks
home. On a grid 32 cells a side that happens after 1, 2, 3, 4, 6, 8, 16 or 32
frames. On a grid `L` cells a side the return times are the numbers that divide
`L`, with 3 and 6 added when 8 divides `L` (paper 2, Thm 2). Lean checks that
each of the eight on the 32-grid happens; that there are no others is paper 2's
proof by hand. -/

/-- **Floor 2a. Eight return times, and each one happens.** For each of the
    numbers 1, 2, 3, 4, 6, 8, 16 and 32 there is a wave that comes back to itself
    after exactly that many frames, and not sooner. (`lat m` is `m` thirty-seconds
    of a full turn per cell.)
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

/-- **Floor 2b. A pattern that comes back is its first frames and a counter.** All
    of Step 7: the frame turns a wave by the three cosines multiplied together,
    and once a pattern has come back, the rest of its story is a counter. -/
theorem what_comes_back : Step7 := step7_returns

/-- **Floor 2c. Speeds of what comes back.** A wave that turns along only one
    direction moves at speed one. The waves that come back after 3 or 6 frames
    move at the square root of two thirds, never more than the square root of one
    third along any one direction. (Step 8.) -/
theorem returning_speeds : Step8 := step8_speeds

/-! ## Floor 3. The beat and the thirds

Picture: hold a cube by two opposite corners and rotate it a third of a turn.
The three directions swap places, 1 to 2, 2 to 3, 3 to 1. Do the frame, rotate,
do it again, rotate, do it again: that is a beat. It is like three-phase power:
three wires, each a third of a turn behind the last. -/

/-- **Floor 3a. Turning the directions one place turns the beat.** A beat is
    fifteen small steps. Turn every direction one place and the beat comes back
    with its first frame moved to the end. One frame alone already moves waves
    the same way in the three directions (its turn is the three cosines
    multiplied, which does not care about their order); what the beat adds is
    that turning the directions carries it to itself, so the bookkeeping of
    floor 3b treats the three directions alike (paper 3, after Lemma 1). -/
theorem beat_treats_directions_alike :
    beat.length = 15 ∧ beat.map turn = frame 1 ++ frame 2 ++ frame 0 :=
  ⟨beat_length, beat_turn⟩

/-- **Floor 3b. Thirds.** Read the three turned copies of any wave together: after
    one frame they hold exactly one third of a whole beat, after two frames
    exactly two thirds. The thirds come from the count alone: three frames that
    are alike up to renaming the directions give them for any score per small
    step that depends only on the step's size and the wave's turn along its
    direction. Score every step 1 and each single wave already holds a third.
    What the walk decides is how the third is shared among the three copies
    (paper 3, Thm 2 and the paragraph after it). Lean checks the case stated
    here, the turn score read at the fifth and tenth small steps; the general
    identity is paper 3's proof by hand.
    Credit: changing the order of the directions from step to step is Strang
    (1968) and Ryu, Jones and Frank (1995); the frame is Fillion-Gourdeau,
    MacLean and Laflamme (2017); three orderings as three colours is Harari
    (1979) and Shupe (1979), with a braided form in Bilson-Thompson (2005). -/
theorem thirds (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    orbitShare k 5 = 1 / 3 ∧ orbitShare k 10 = 2 / 3 :=
  ⟨orbitShare_five k hk, orbitShare_ten k hk⟩

/-- **Floor 3c. The whole of Steps 2, 3 and 9.** Step 2 is the beat, Step 3 the
    thirds, Step 9 the shares read between frames: at the second small step the
    three named waves hold 1/8, (4 - √2)/32 and (4 + √2)/32, none holds a third
    alone after one frame, and every group of three holds exact thirds. -/
theorem beat_and_thirds : Step2 ∧ Step3 ∧ Step9 :=
  ⟨step2_three_frames_one_beat, step3_thirds, step9_charge_between_reads⟩

/-! ## Floor 4. The interacting walk

Picture: a walker in a crowd is jostled and slows a little; here the slowing is
the same whichever way they walk (that part comes from a run, not a proof here).
Cutting the beat finer is the same dance counted in more, smaller steps. -/

/-- **Floor 4. The same beat, however finely it is cut; five steps at least.** This
    floor's number comes from a run, not a proof here. An electron that feels
    light slows by about 0.0205 per unit of the coupling. That is the frame's one
    counterterm, and the walk computes its size with nothing fitted: 0.0204696,
    0.0205132 and 0.0205138 at the second, third and fourth resolutions. Its
    closed form, `X_F = [(32/9) ln 3 - 2/3] / (16 π²) = (16 ln 3 - 3) / (72 π²)
    = 0.0205144`, is derived except the coefficient 32/9: `ln 3` is the
    electron's cone, three times as wide as light's, and 2/3 is the origin's
    share. That the slowing is the same in the three directions is derived too:
    the three turned copies cancel point by point (`geometry/RESIDUE3.md`).
    What is proved here is the ground it stands on. Every way of cutting the
    beat into smaller steps gives the same walk. And no frame can be written with
    fewer than five small steps.
    Credit: the problem and its size, Collins, Perez, Sudarsky, Urrutia and
    Vucetich (2004). -/
theorem every_cut_same_walk (V : Type) [AddCommGroup V] (S : Spin V) (c : Cut) :
    run S (cutBeat c) = run S (fine beat) :=
  cut_same_walk S c

theorem five_steps_at_least (r : Fin 3) (l : List (Axis × ℝ))
    (same : ∀ h : Axis → ℝ, rwave h l = wave h (frame r)) : 5 ≤ l.length :=
  frame_five_least r l same

theorem cuts_and_five : Step12 ∧ Step12Least :=
  ⟨step12_cuts_one_walk, step12_five_is_least⟩

/-! ## Floor 5. The sixteen

Picture: five light switches. Add one rule: an even number of them must be off.
That leaves exactly sixteen settings out of thirty-two. -/

/-- **Floor 5. Sixteen kinds of matter, grouped 1, 3, 3, 1, with charges that
    cancel.** Write a kind of matter as five yes-or-no marks with one rule on
    them. Exactly sixteen words pass. By how many of three marks are "yes" they
    group as 1, 3, 3, 1. (Step 6.)
    How to read the marks (paper 5). The three marks are a start phase and a
    count: the frame the thing's beat starts on, and how many frames come before
    the read (`stepCount`). Colour is the one frame after the read, anticolour
    the one frame before it, and the start phase matches each (shifted by one
    for the colour); the word records it
    exactly when the count is 1 or 2, which is why those come in threes. The
    fourth mark is the beat. The fifth is the beat read against the quasi-energy
    of the walk's node, and it carries the weak isospin with the fourth: the
    rule is the walk's own (`sixteen_reading_forced` below). The record (`FRAME_SIXTEEN1_RESULTS.md`) counts
    `j = 3 - stepCount`: it calls the opposite marks "before the read", and the
    charges come out the same.
    What Lean checks of the charges: the sum of the charges and four anomaly
    sums vanish (the hypercharge, its cube, the hypercharge over the doublets
    and over the coloured words). The SU(3)-cubed and Witten conditions are
    paper 5's by hand. The zero is a choice, not a result: the charge is the
    read time plus a constant, and the constant, minus one, is a centring,
    minus the mean read time (paper 5, Prop. 5).
    Credit: five signs for the spinor of SO(10), Wilczek and Zee, and Mohapatra
    and Sakita; one generation in it, Georgi, and Fritzsch and Minkowski; the
    five-bit code, Baez and Huerta; the charge formula in bits, Hamilton and
    McMaken (it follows from Baez and Huerta's table); charge as a count over
    three, Furey, Harari and Shupe, whose table is the half with the beat bit
    on. -/
theorem sixteen : Fintype.card {w : Word // Allowed w} = 16 := sixteen_words

theorem sixteen_grouped_and_cancelling : Step6 := step6_sixteen

/-- **The reading of the sixteen is forced by the walk.** The three marks are
    the corner bits of the walk's eight nodes and the fourth is the beat. A word
    passes the rule exactly when its fifth mark is the beat read against the
    corner's parity, which is the node's quasi-energy; and of the 65,536 ways to
    set the fifth mark on the sixteen states, exactly one gives a generation's
    weak isospin and hypercharge (campaign 137,
    `conformance/omega/SIXTEEN_FORCED1_RESULTS.md`). -/
theorem sixteen_reading_forced :
    (∀ (s : Forced.State) (w2 : Bool),
      Allowed (Forced.wordOf s w2) ↔ w2 = Forced.forcedBit s) ∧
    (∀ bs : List Bool, bs.length = 16 → Forced.censusL Forced.table bs = Forced.target →
      bs = Forced.forcedL Forced.table) :=
  ⟨Forced.forced_iff, Forced.reading_forced⟩

/-- **Thirds at every corner that turns, and never in a lone word.** At seven of
    the walk's eight corners the three colours read together hold exactly `1/3`
    and `2/3`; the origin does not turn. Summed squared charge makes the sixteen
    `16/3` of the proton and the neutron `2/3` of it (campaign 136 (a),
    `conformance/unify/WORD_COST_RESULTS.md`). -/
theorem corner_thirds_and_squared_charge :
    (∀ n : Axis → Bool, Forced.pis n ≠ 0 →
      orbitShare (Forced.corner n) 5 = 1 / 3 ∧ orbitShare (Forced.corner n) 10 = 2 / 3) ∧
    Phi (Forced.corner fun _ => false) = 0 ∧
    ((192 : ℚ) / 36 = 16 / 3 ∧ (24 : ℚ) / 36 = 2 / 3) :=
  ⟨Forced.corner_thirds, Forced.origin_no_turn, Forced.dark_ratio_and_neutron⟩

/-! ## Floor 6. Matter over antimatter

Picture: film one frame of the walk and play the film backward: what you see is
the mirror walk. If the scene is changing while it is filmed, forward and
backward no longer match, and the difference is where an excess of matter can
come from. What is proved here is the still case: if nothing changes, they match
and there is no excess.

Which order antimatter takes is in Lean: `CIRISHolon.Locks.antiparticle_frame`
(campaign 138), from CPT within a frame, and run to `1.6e-9`.

What the runs add (not in Lean; paper 6 and its records). The premise: frames
are physical, one per cell time, so the difference between the two orders, the
first-order error of a Lie-Trotter splitting, is a real excess and not a
numerical error. The frame's own ladder is fixed in proper time (ruling D-TAU).
An empty start reverses the sign of the excess (FH2). A bath alone does not make
it (FH1, read under amendment 1 as B3). At CELL1's estimate of the cell,
3.53 Planck lengths, filling the heavy states with 1.17 to 1.77 times their
equilibrium number makes it (FH4, N1); at one Planck length the fill needed is
outside the model's regime (N2). The two lighter heavy states of a one-Dirac-mass
spectrum fall short even when filled (E1). The start the excess runs from is the
walk's first frame (campaign 117). -/

/-- **Floor 6. The frame run backward is the mirror walk; no change, no excess.**
    Step 4: run a frame, then read; to undo it, read backward and run the mirror
    image of the frame. Step 5: matter and antimatter differ only by when the
    reads happen, one frame apart. If the read never changes, the excess is zero
    at every frame. So, for reads that keep the count and leave the empty start
    alone (the hypotheses of Step 5), any excess of matter must come from a read
    that changes.
    Credit: antiparticles as particles run backward in time, Stueckelberg and
    Feynman; the two orders, Lie and Trotter, Strang and Suzuki; the conditions
    for an excess, Sakharov; leptogenesis, Fukugita and Yanagida; an excess with
    no CP phase in the decays, Cohen and Kaplan. Convergent finding:
    a start kept through a direction the washout does not touch is Engelhard,
    Grossman, Nardi and Nir, and Bertuzzo, Di Bari and Marzola. -/
theorem backward_is_mirror : Step4 := step4_frame_read_backward

theorem no_change_no_excess : Step5 := step5_no_change_no_matter

/-! ## Floor 7. Unification, the heavy spectrum and the edge

Picture: a long hallway with a wall at its far end. The wall is the sky's edge.
A cell is the smallest room you can have. -/

/-- **Floor 7. The cell, the edge and the two portions.** Most of this floor is
    not proved in Lean; only Step 11 is. A cell two Planck lengths wide holds
    exactly one unit, and only that width does. The energy inside the sky's edge
    equals that edge's heat. A part that never changes, read together with a
    part that is carried along, is still carried along.
    Also on this floor: the heavy spectrum (campaign 118), whose keystone is
    read (campaign 129: three identical copies and one read, rank one, in Lean
    as `CIRISHolon.Locks.J_sq`); run on the engine, the excess, the horizon and
    the neutrinos close together at tan beta `51.9`
    (`conformance/unify/TABLE_ROWS2_RESULTS.md`); the frozen neutrino prediction
    NU-GAPS-1, a ratio of the mass gaps of 33.3610; and the derivation of the
    light masses from the walk (NU-DERIVE-1), an open campaign.
    Credit: the boundary in place of the triplet, Kawamura, and Hall and Nomura;
    the `Z_4^R` symmetry, Lee, Raby, Ratz and coauthors; energy equals
    temperature times entropy on the horizon, Cai and Kim, and Jacobson. -/
theorem cell_of_width_two : cellWidth 1 = 2 := cell_of_one

theorem cell_edge_and_portions : Step11 := step11_cell_and_two_portions

/-! ## The tower -/

/-- **The tower.** The seven floors, checked as one chain. -/
theorem tower :
    Step1 ∧ (∀ k₁ k₂ k₃ : ℝ, (cos k₁ * cos k₂ * cos k₃) ^ 2 ≠ 1 →
      speedSquared k₁ k₂ k₃ ≤ 1) ∧
    Step7 ∧ Step8 ∧
    (Step2 ∧ Step3 ∧ Step9) ∧
    (Step12 ∧ Step12Least) ∧
    Step6 ∧
    (Step4 ∧ Step5) ∧
    Step11 :=
  ⟨one_cell_per_frame, never_faster_than_one, what_comes_back, returning_speeds,
    beat_and_thirds, cuts_and_five, sixteen_grouped_and_cancelling,
    ⟨backward_is_mirror, no_change_no_excess⟩, cell_edge_and_portions⟩

end

end CIRISHolon.Tower
