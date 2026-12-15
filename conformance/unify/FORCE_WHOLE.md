# FORCE-WHOLE: the share sentence for a force, split into the chance's form and the whole

witness: `ForceWhole.force_whole` (`lean/CIRISHolon/ForceWhole.lean`: 20 theorems, zero errors, no `sorry`, no axiom;
seven planted false statements refused, one error each; `#print axioms` shows only `propext`, `Classical.choice`, `Quot.sound`). Spine: `Whole.whole_of_sixteen`, `Whole.isospin_sq`, `Whole.charge_sq`, `Whole.forces_alike`,
`Whole.colour_sq`, `Whole.whole_of_three` (the sixteen's sums and the three copies); `ThirdShare.copy_holds_third` and
`ThirdShare.thirds_make_whole` (one read on three copies); `OneClass.one_class_read` (the read gives a rate to its own
class only); `ClosedGroup.turnAbout`, `lossChance`, `hop_read_is_contact`, `colour_sq`, `taken_goes_to_joint`,
`kept_partner_puts_back` (the hop, the read's take, the meeting's take and its return); `Meeting.meet_whole` and
`Meeting.product` (the pair's whole, and two things that hold nothing between them); `ClosedGroup.lossChance_eq` and
`SixSpin.read_keeps_trace` (the branch weight as the chance, and the two branches keeping the whole). The act's
outcomes: `ForceWholeAct.act_whole` (`lean/CIRISHolon/ForceWholeAct.lean`: 19 theorems, zero errors, no `sorry`,
`#print axioms` only the standard three; eight planted false statements refused). The act's angle beside the hand:
`ForceWholeHand.independent` (`lean/CIRISHolon/ForceWholeHand.lean`: 8 theorems, zero errors, no `sorry`, the standard
axioms only; six planted false statements refused), with `ClosedGroupHand.branch_setting`, `ClosedGroupHand.kept_is_not_drive`,
`ForcedThree.kick_proportional_is_turn`, `ClosedGroup.colour_loss_is_leak`, `ClosedGroup.beat_loss_sum`, `ReadLeak.leak`.
The join from the link and what fixes the act's angle: `ForceWholeJoin.chain_first_order`
(`lean/CIRISHolon/ForceWholeJoin.lean`: 14 theorems, zero errors, no `sorry`, the standard axioms only; seven planted
false statements refused), with `LinkRead.dress`, `turnOp_on_mode`, `inv_cancel`, `spectrum_kept` and
`ReadWidth.one_bit_iff`, `quarter_turn` (both byte for byte from `hand1/drive-amend2`), and
`ClosedGroup.cell_of_sixteen`. Steps 3, 6 and 11 of the straight line: a closed set holds one whole, read as the group, never as the
lone word. Campaigns 136 and 130, the gauge-couplings row of the fair table. No stake: nothing here is a read.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-COND-PROBE. The sector the plant acts on is the Lean statement
itself: each planted statement is false, and the checker refuses each. M-BARE-CHARGE: "squared charge" is the sum of
`Q^2`, or of the squared weak isospin, over the sixteen words of `Whole.sixteenIso`; "dressed" names `LinkRead.dress`, the link's phase on a hop; no bare charge is read.
M-COND-PROBE: nothing here is a read, and no number is conditioned on a run.

## The finding

**`Whole.whole_of_sixteen` rests on one hypothesis, and it has two parts. The first, the chance's form, is proved: a
turn by an angle proportional to the charge, then the read, takes a word with chance `(1 - n_a^2) sin^2 (theta t / 2)`,
which is `g2 t^2` at first order, `g2 = (1 - n_a^2) theta^2 / 4`, with the next order fourth in the angle. The second,
the whole, is not given by the meeting: the meeting keeps the pair's whole at every strength, so conservation fixes
that what is taken is held and returned, and it does not fix the sum of the chances. With both parts, each force's
coupling squared is `1/2` and light's `3/16`.**

The row's derivation therefore stands on one named statement, `hone`: one act on the complete sixteen takes, in total,
one whole.

**The act as one event, under the record's own rule (the branch weight as the chance, products for words that hold
nothing between them): its outcomes make one whole on every closed set; it can miss, and it can take more than one
word, so it never lands on exactly one word with certainty. `hone` is the act's expected count of words taken, set to
one: each of the eight words with isospin taken with `1/8`. At `hone` the act misses with `(7/8)^8 = 0.34361`, lands
on exactly one word with `(7/8)^7 = 0.39270` and on two or more with `0.26370` (arith). `hone` is a statement about the
act's strength: on colour's axis it fixes the act's angle, `theta^2 = 3` at first order and `sin^2 (theta / 4) = 3/16`
exactly.**

The remaining statement is a theorem fixing the act's angle.

**The act's angle and the hand's strength are not the same object, and in the record's definitions neither is a
function of the other. All three of the act's angle `theta`, HAND-5's strength `lambda` and the drive's setting `m` are
read off one function, the read's chance after a hop on colour's axis: `theta` sets the angle inside it, `lambda`
multiplies its sum over the beat's fifteen hops, and `m` multiplies the mode and is `1` or `-1` on the kept beat. The
definition that joins `theta` to `lambda`: the act's chance on a word is the hand's chance at strength `lambda` on one
hop `(a, w)` at mode `k`. Under it `sin^2 (theta t / 2) = lambda sin^2 (w k_a / 2)`, and at `lambda = 1` the act's turn
is the hop's.**

**The join follows from the record's link. The link is a phase on every hop from a function on the sites
(`LinkRead.dress`). On a mode it carries the hop's number to the dressed state unchanged, so with a plane site phase
the dressed hop at mode `k'` is the undressed hop at `k' - c`: minimal coupling, the mode shifted by charge times
field. A word at the origin mode is then taken with the hop's leak at mode `t A`, which is `ForceWhole`'s chance at
`theta = w A`. The record's link is pure gauge: the dressed walk keeps the undressed spectrum, so the shift relabels
the word, and the field's size `A` is fixed by nothing on the record.**

**What fixes the angle: the step's capacity gives the act's expected count at most one. Equality, `hone`, is the one
remaining premise, `hfill`: the act writes the step whole. That is the same kind of statement as the read writing its
record whole into one cell, which `ReadWidth` also takes as a premise, and the record proves neither. The read's
quarter turn does not fix the act's angle in either reading. With `hfill` the chain closes: the link's angle
`theta = w A`, then `g^2 = 1/2` and `1/alpha_U = 8 pi` at first order with `(w A)^2 = 3`, or `sin^2 (w A / 4) = 3/16`
exactly.**

## Proved

Smallest piece first.

1. **What the read takes is a chance.** A hop and then the width-zero read, on a thing along the read's line, is a
   contact whose chance is the hop's loss chance (`read_take_is_chance`, from `ClosedGroup.hop_read_is_contact`). The
   share the read takes of a thing and the thing's chance under the read are one number.
2. **Three copies.** One read of unit rate on three copies takes each with `1/3` (`copy_share`) and the three make the
   whole (`copies_whole`), from `ThirdShare`. Three alike chances of `1/3` make one whole (`copies_make_whole`), and
   three alike chances that make one whole are `1/3` each (`alike_copies_third`). The read gives a rate to its own
   class of sites and to no other (`OneClass.one_class_read`), so the three copies of one class are the whole of what
   it reads.
3. **The chance's form, exact.** The hop about axis `a` by the angle `theta t`, then the width-zero read along `n`, takes
   the thing with chance `(1 - n_a^2) sin^2 (theta t / 2)` (`chance_exact`). It is even in the charge (`chance_even`).
4. **First order.** It never exceeds `g2 t^2` with `g2 = (1 - n_a^2) theta^2 / 4` (`chance_le_first`), and for
   `|theta t| <= 1` it lies within `(1 - n_a^2) (5/192) (theta t)^4` of it (`chance_first_order`, through Mathlib's
   `Real.cos_bound`): the next order is fourth in the angle. On colour's axis `1 - n_a^2 = 2/3` and `g2 = theta^2 / 6`
   (`colour_coupling`).
5. **The sixteen, the hypothesis split.** A chance of the form `g2 f` sums over the sixteen to `g2` times `f`'s sum
   (`sumOver_form`). With the form `g2 t^2` (`hform`) and the whole (`hone`): the weak isospin gives `g2 = 1/2`
   (`force_whole`); the hypercharge in the unified measure, `1/2` (`hyper_whole`); one colour generator, `1/2`
   (`colour_whole`); the three are one value (`forces_one_value`). Light, with the form `e2 q^2`, gives `e2 = 3/16`, and
   `3/16 = (1/2)(3/8)` (`light_whole`).
6. **What the meeting gives of the whole.** The pair's whole is kept at every strength (`pair_whole_every_strength`).
   What the meeting takes from the thing is `(tx^2 + ty^2) s^2 (1 - pz^2)`, which moves with the strength `s`
   (`taken_at_strength`). With the thing across the line and the partner holding nothing, the strengths `s = 0` and
   `s = 1` both keep the whole, and they take `0` and `1` (`whole_fixes_no_strength`). With the partner kept, the next
   quarter-turn meeting returns the take (`kept_returns`).

7. **The rule, one level up** (`ForceWholeAct`). One read keeps the whole between its two branches: the taken chance
   `(1 - n . R n) / 2` and the kept chance `(1 + n . R n) / 2` add to one (`branches_whole`). A pair's four joint
   outcome weights `(1 + a tz + b pz + a b zz) / 4` add to one for every pair (`pair_weights_whole`); on two things that
   hold nothing between them (`Meeting.product`) each is the product of the single weights (`product_pair_weights`).
8. **The act is one event.** On a finite closed set read once a word, an outcome is the set of words taken, with chance
   the product of the words' branch weights (`outcomeWeight`), and the outcomes' chances add to one (`act_whole`). The
   act misses with `prod_i (1 - p_i)` (`miss_weight`) and takes word `i` alone with `p_i prod_{j != i} (1 - p_j)`
   (`only_weight`). With every chance below one, the miss has chance above zero (`miss_pos`).
9. **The sixteen.** Under the weak isospin, eight words have `t^2 = 1/4` and eight have `t = 0` (`eight_carry`). With
   the form, `hone` holds exactly when each of the eight is taken with `1/8` (`hone_iff_eighth`). On eight words of equal
   chance `p` the act misses with `(1 - p)^8` (`eight_miss`) and lands on exactly one with `8 p (1 - p)^7`
   (`eight_only`); none, exactly one and two or more add to one, the third a sum of non-negative terms
   (`eight_split`); and `8 p (1 - p)^7 != 1` for every `p` in `[0, 1]` (`never_exactly_one`). At `p = 1/8` the miss
   is `5764801/16777216` and exactly one `823543/2097152` (`at_hone`).
10. **`hone` is the count.** A word's chance of being taken is its marginal over the act's outcomes, `p`
    (`hone_is_count`), so the sum of the chances is the act's expected count of words taken, and `hone` sets it to one.
11. **What `hone` fixes.** On colour's axis, the first-order whole `g2 = 1/2` holds exactly when `theta^2 = 3`
    (`first_order_angle`); the exact chances over the sixteen add to `(16/3) sin^2 (theta / 4)`, one exactly when
    `sin^2 (theta / 4) = 3/16` (`exact_whole_iff`). The two angles are `sqrt 3 = 1.73205` and
    `4 arcsin (sqrt 3 / 4) = 1.79133` (arith); read through the first-order coefficient `g2 = theta^2 / 6`, the second gives `g2 = 0.53481` and
    `1/alpha_U = 4 pi / g2 = 23.497` (arith), beside the first's `8 pi = 25.1327`. Printed, deciding nothing.

12. **The act and a hop are one chance** (`ForceWholeHand`). When the act's turn on a word, `theta t`, equals the hop
    `(a, w)`'s turn at mode `k`, `w k_a`, the act's chance is that hop's leak (`act_is_hop_leak`).
13. **The hand multiplies the sum.** HAND-5's mass at strength `lambda`, `lambda G(k) / 3`, is `lambda` times the
    fifteen hops' chances added (`hand_scales_sum`).
14. **No shared variable.** For every `lambda` the hand's mass is defined, and the act's first-order whole fixes
    `theta^2 = 3` whatever `lambda` is (`independent`).
15. **The setting is whole.** The kept beat's setting is `1` or `-1` on each line (`setting_whole`), and no whole
    number squared is `3` (`angle_not_setting`): the act's first-order angle is not a whole-hop setting.
16. **The join and its map.** With the joining definition as the hypothesis `hjoin`,
    `sin^2 (theta t / 2) = lambda sin^2 (w k_a / 2)` (`join_map`); at `lambda = 1`, `cos (theta t) = cos (w k_a)`
    (`join_at_one`); on the eight words of charge `1/2`, `hone`'s exact form `sin^2 (theta / 4) = 3/16` becomes
    `lambda sin^2 (w k_a / 2) = 3/16` (`join_whole`).

17. **The link on a mode** (`ForceWholeJoin`). If the hop multiplies `v` by `lam`, the dressed hop multiplies the
    dressed state `diag g v` by the same `lam` (`dressed_mode`), and so does the read's turn built of dressed hops
    with its undressed number (`dressed_turn_mode`). With `g x = e^{i c x}`, `diag g` carries the plane wave at `k`
    to the plane wave at `k + c` (`plane_link_shifts`), so on the plane wave at `k'` the dressed hop is the
    undressed hop at `k' - c` (`dressed_at_shifted`).
18. **The join, derived.** A word of charge `t` at the origin mode, under the link `c = t A` on axis `a`: the read
    after the dressed hop `(a, w)` takes it with the hop's leak at mode `t A`, and that is `ForceWhole`'s chance at
    `theta = w A` (`join_derived`). On colour's axis the first-order coupling is `(w A)^2 / 6` (`join_coupling`).
19. **The link is pure gauge.** The dressed walk keeps `det (z - W R)` for every `z` (`link_is_pure_gauge`, from
    `LinkRead.spectrum_kept`).
20. **The step's capacity.** If each word taken writes `log 16` into one step and one act writes at most the step's
    `log 16`, the expected count is at most one (`capacity_bound`); if the act writes the step whole, it is one
    (`capacity_fill`).
21. **The read's quarter turn, refused.** At `theta = pi / 4`, `theta^2 < 3` and the exact count
    `(16/3) sin^2 (pi/16)` is below one (`quarter_refused`). The act writing one bit on a word of charge `1/2`,
    `theta (1/2) / 2 = pi / 4`, has `theta = pi`: `pi^2 > 3`, and the exact count is `8/3` (`one_bit_act_refused`).
22. **The chain.** With `hfill` at the link's angle: `g^2 = 1/2`, `4 pi / g^2 = 8 pi` and `(w A)^2 = 3` at first
    order (`chain_first_order`); `sin^2 (w A / 4) = 3/16` exactly (`chain_exact`).

### The two parts of the hypothesis

| part | state |
|---|---|
| the form: the act takes a word with chance `g2` times its squared charge under the force | proved at first order for a turn by an angle proportional to the charge followed by the read (`chance_exact`, `chance_first_order`); the next order is fourth in the angle |
| the whole: the chances over the complete sixteen add to one | the named hypothesis `hone`; the meeting's conservation holds at every strength (`whole_fixes_no_strength`), so it does not give it; under the record's rule the act's outcomes make one whole (`act_whole`) and `hone` is the act's expected count set to one (`hone_is_count`), a statement of the act's angle (`first_order_angle`, `exact_whole_iff`) |

### What discharges `hone`

The definition is made (`ForceWholeAct.outcomeWeight`, on the rule the record's reads use). The theorem it was to carry,
that the act takes one word with certainty, is false under that rule (`never_exactly_one`, `miss_pos`). What remains is
one theorem, not a run:
- **A theorem fixing the act's angle:** `theta^2 = 3` on colour's axis for the first-order whole, or
  `sin^2 (theta / 4) = 3/16` for the exact one. With it, `force_whole` gives `g2 = 1/2` and `Whole.inverse_couplings`
  gives `1/alpha_U = 8 pi = 25.1327`. The record holds no statement of the act's angle; the strength of the contact is
  the question campaign 44 carries for the hand.
- Which of the two wholes is the coupling's statement, the first-order one or the exact one, is the same theorem's
  business: the record's coupling, `Whole.inverse_couplings` and HALF-1's `8 pi`, is the first-order coefficient.
- **The join** is derived from the link at `lambda = 1` (`ForceWholeJoin.join_derived`), with `theta = w A`, the link's
  angle per hop. The price `0.0205` is the slowing per unit of the coupling: it multiplies a coupling that is given
  and fixes none, so no value of `theta`, and no `1/alpha_U`, follows from it.
- **What remains, two statements:**
  - `hfill`, the act writes the step whole. The step's capacity (`ClosedGroup.cell_of_sixteen`, ruled 2026-12-13)
    bounds the count; filling it is a premise of the same kind as the read writing one bit
    (`ReadWidth.one_bit_iff`), and the record proves neither.
  - A link that is not a site function. The record's link is pure gauge (`link_is_pure_gauge`), so its size `A`
    relabels the word's mode. A link whose phases are not of the form `g x / g y`, a field the spectrum feels,
    is the definition the record does not make.
- **The scale.** The step's capacity is stated at the cell, `4 sqrt (log 2) / 3 = 1.110` Planck lengths; `M* =
  1.3529e16` GeV is HALF-1's regime for `8 pi`. What carries one to the other is the running through the unified
  theory's states above the meeting scale (campaign 136).
- The meeting step of tier LADDER (`engine/kernel/SPEC_LADDER.md`, section 4, frozen, unbuilt) runs `Meeting`'s step at
  a strength the host sends. A run of it reads the take at that strength, so it cannot give `hone`.

## The scale: two places the sentence can hold

A remark, ruling nothing.

| place | value | regime on the record |
|---|---|---|
| the meeting scale | `M* = v_u^2 / m1 = 1.3529e16` GeV | the horizon through `m1 = 2.2404` meV, `v_u = 174.10` GeV, a unit Dirac coupling (`TABLE_ROWS1_NOTE.md`, section 1); HALF-1's regime, `1/alpha_U = 8 pi` there in the engine's DR-bar scheme: ME-BELOW, W-MET, S-MET (`HALF1_RESULTS.md`) |
| the cell | `4 sqrt(ln 2) / 3 = 1.110` Planck lengths | `ClosedGroup.cell_sixteen_third`; `CLOSED_GROUP.md`, ruled 2026-12-13 |

A read with the sentence at the cell needs, on the record, the running of the couplings from the cell's scale down to
`M*`, and so the content of the unified theory above the meeting scale. That content is one of the three factors
JOIN-RATE-1 leaves owed ("the unified theory's states above the meeting scale", `CAMPAIGNS.md`, campaign 136), inside
the heavy-spectrum edge (campaigns 131, 130, 136). No stake carries it.

## A ruling the research lead owns

Whether the gauge-couplings row moves. It stands today as "partly: 1 measured, two derived". This record proves the
form and names the whole; it moves nothing.

**Ruled, 2026-12-13.** The research lead ruled holonomics a principle of the frame: a record is written whole into
its cell, at every scale. The read writes one bit whole into one cell (`ReadWidth.one_bit_iff`, the read's width);
the step holds one word counted whole (`ClosedGroup.cell_of_sixteen`, the cell's length); the horizon holds a quarter
nat per Planck area, one word for every square of the step (Jacobson's route, the expansion law and dark energy,
`OBJECT.md` item 3). So `hfill` holds: the act writes the step whole, and the chain gives `g^2 = 1/2`, light's
`3/16` and `1 / alpha_U = 8 pi` at the cell (`ForceWholeJoin.chain_first_order`), with `(w A)^2 = 3` the field's
turn per hop. The row stays partly: carrying the coupling from the cell to the meeting scale is owed (campaign 136),
and so is the field the spectrum feels whose turn is `w A`.

**Extended, 2026-12-14.** The research lead ruled that holonomics covers a state's occupation, in his words: "Yes
holonomics covers it". The heaviest state's occupation is a record, written by the first frame in thirds and whole at
frame 9 (`conformance/omega/FIRST_FILL_RATE_NOTE.md`, ledger (a); `lean/CIRISHolon/FirstFillRate.lean`). The same day
the carry was derived: the sixteen are one multiplet from the cell down to the meeting scale, so `1 / alpha_U = 8 pi`
holds there and `b_U = 0` on the interval (`lean/CIRISHolon/GaugeCarryPaid.lean`, `conformance/unify/GAUGE_CARRY_PAID.md`).

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, with the namespace renamed, and checked with
`lake env lean`. None is committed.

| plant | statement | errors |
|---|---|---|
| 1 | the weak force's form and whole give `g2 = 1/3` | 1 (`linarith failed`) |
| 2 | light's form and whole give `e2 = 1/4` | 1 (`linarith failed`) |
| 3 | the exact chance with the whole angle in the sine, `(1 - n_a^2) sin^2 (theta t)` | 1 (`unsolved goals`) |
| 4 | on colour's axis the coupling is `theta^2 / 4` | 1 (`unsolved goals`) |
| 5 | conservation fixes the strength: the quarter-turn meeting takes nothing | 1 (`unsolved goals`) |
| 6 | three alike chances that make one whole are each `1/2` | 1 (`linarith failed`) |
| 7 | the chance is strictly above its first order | 1 (`linarith failed`) |

`ForceWholeAct.lean`:

| plant | statement | errors |
|---|---|---|
| 1 | eight words at chance `1/2`: the act never misses | 1 (`unsolved goals`) |
| 2 | at `hone` the act lands on exactly one word with certainty | 1 (`unsolved goals`) |
| 3 | at `hone` the miss is `(7/8)^7` | 1 (`unsolved goals`) |
| 4 | `hone` holds exactly when each of the eight is taken with `1/4` | 3 (`linarith failed`) |
| 5 | the first-order whole holds exactly when `theta^2 = 2` | 3 (`linarith failed`) |
| 6 | the exact whole holds exactly when `sin^2 (theta / 4) = 1/4` | 3 (`linarith failed`) |
| 7 | a pair's four joint weights add to two | 1 (`unsolved goals`) |
| 8 | six words of the sixteen carry isospin | 1 (`unsolved goals`) |

`ForceWholeHand.lean`:

| plant | statement | errors |
|---|---|---|
| 1 | the act's first-order whole fixes `theta^2 = 3 lambda` | 3 (`linarith failed`) |
| 2 | the kept beat's setting is `3` | 2 (`simp made no progress`) |
| 3 | some whole number squared is `3` | 1 (`unsolved goals`) |
| 4 | the join's map carries `lambda^2` | 1 (`linarith failed`) |
| 5 | at `lambda = 1` the act's turn is the hop's reversed, `cos (theta t) = -cos (w k_a)` | 1 (`linarith failed`) |
| 6 | the act's chance is the leak of the hop one half-cell longer | 1 (`type mismatch`) |

`ForceWholeJoin.lean`:

| plant | statement | errors |
|---|---|---|
| 1 | the plane site phase shifts the mode to `k - c` | 1 (`unsolved goals`) |
| 2 | on colour's axis the link's coupling is `(w A)^2 / 4` | 1 (`unsolved goals`) |
| 3 | the step's capacity bounds the count by `1/2` | 1 (`linarith failed`) |
| 4 | the quarter turn's square exceeds `3` | 1 (`linarith failed`) |
| 5 | the one-bit act's exact count is one | 1 (`unsolved goals`) |
| 6 | the chain gives `(w A)^2 = 2` | 1 (`linarith failed`) |
| 7 | the dressed hop at `k'` is the undressed hop at `k' + c` | 1 (`type mismatch`) |

## Prior art

- **Convergent finding:** couplings fixed in the ratio of the carriers' sums of squared charges, with
  `sin^2 theta_W = 3/8`, from gauge bosons composite of fermion pairs. Terazawa, Chikashige and Akama, "Unified model
  of the Nambu-Jona-Lasinio type for all elementary-particle forces", Phys. Rev. D 15, 480 (1977), abstract (INSPIRE
  record 109630, read 2026-12-13): "imposing the massless conditions of Bjorken on vector fields ... the Weinberg angle
  is determined to be sin^2 theta_W = 3/8 for fractionally charged quarks ... The gluon coupling constant is also
  determined to be 8/3 times the fine-structure constant." The condition they impose is Bjorken's, "A dynamical origin
  for the electromagnetic field", Ann. Phys. 24, 174 (1963) (INSPIRE record 3272). Their abstract states the ratios,
  the same ratios as `Whole.shares` and `Whole.weak_angle`; this record's `hone` is the statement of the absolute
  value.
- `3/8` from the same sums over a generation: Georgi, Quinn and Weinberg (1974), `PRIOR_ART.md` C9, with GROUP-1.
- The meeting of the couplings at two orders with a common threshold: `PRIOR_ART.md` C23.
- A unified coupling fixed by a count over the sixteen and a whole of one is searched for in `PRIOR_ART.md` and the
  literature before any page calls it new.
