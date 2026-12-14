# The new tower: one walk, one read

2026-12-07, state of 2026-12-13. The plan for recasting the seven papers as one argument, with its task list. The
opening paper of the new tower is `papers/0`; `papers/1` to `papers/7` are recast as floors 1 to 8, and `papers/8`
is floor 9.

## The claim

The world is one walk and one operation on it. The walk is the travel: cells, frames, one cell per frame, three
frames to a beat. The operation is the read: a meeting between a thing and the bath it sits in, a damping about an
axis, reversible underneath. What a thing is, is how it stands to the read.

## The shape

**The ground.** The walk; the first frame, the bath the walk starts in; the read, where the two meet.

**The ground's reach.** The walk and the read together compute what quantum mechanics computes, and no more: `BQP`, or
`BQP/poly` with a cut chosen per step. One thing with its frames chosen from outside computes `NC^1`: Barrington's theorem,
on the walk's own frames. Two things meeting through the read's reversible form compute `BQP`: the read's dilation at
`pi/4` is a perfect entangler, and with one thing's frames the set is dense in `SU(4)` (Brylinski and Brylinski). On the
certified kernel the read reaches `g <= 0.297` rad, `0.488` rad short of `pi/4` in one beat, and two-thing computation on
the tiers `S0` to `S4` names the extensions `{E-SHIFT, E-BATH, E-COUP}` (`B2-BRIDGE`). The read is Born measurement, not
postselection, so the walk does not reach `PostBQP = PP` (Aaronson). The speed limit bounds any function of `n` cells at
`T >= (n^(1/D) - 1)/2` frames.
Record: `conformance/omega/BARRINGTON_LINE_SUMMARY.md`.

**The forced floors.** They hold for every read of the class, whatever its axis or strength.

| floor | the read, relative to | what falls out | paper today | how it stands |
|---|---|---|---|---|
| 0 | itself | the class and its algebra | 0, new | proved (`lean/CIRISHolon/Read.lean`) |
| 1 | nothing: the travel alone | the speed of light; what comes back, and how fast | 1, 2 | proved (`StraightLine.lean` steps 1, 7, 8; `OffsetWalk.lean`; `Periods.periods_32`, the census on the 32-lattice) |
| 2 | the beat | charge in thirds; charge is when you are read | 3 | proved (steps 3, 9), read on the walk |
| 3 | the closed group | colour; thirds are never seen alone | 3 | proved (`Forced.corner_thirds`, `corner_alone`; `HeldPatterns.held_patterns_thirds`, the 108 held patterns), read on the kernel |
| 4 | the node it meets | the sixteen, its weak charge and its parity | 5 | proved (`Forced.reading_forced`, 1 of 65,536) |
| 5 | the travel's order | antimatter | 6 | proved (`Read.read_order`, `Locks.antiparticle_frame`; `Antiparticle.cpt_readUnitary_iff`, `antiparticle_frame_channel`), run to `1.6e-9` |
| 6 | the other sector | matter over antimatter exists | 6 | proved (step 5), read |
| 7 | the three copies | three families, one heavy | 7 | the three copies forced (`ForcedThree.lean`: a frame spans three cells, a step of three cells is a lattice three times finer); proved for every read on one class of sites (`OneClass.one_class_read`, `plane_in_one_class`; the all-ones algebra `Locks.J_sq`); read on 1,296 of 1,296 modes, a hit under amendment 1 |
| 8 | the cut it reads from | our world among 2,048; the price of light's speed | 4 | proved (step 12); the price computed to six resolutions |
| 9 | the momentum it leaves alone | the one momentum that costs nothing to hold | 8, new | proved (`Read.read_fixes_iff`, `Forced.origin_no_turn`), read three ways |

**The sized floors.** What exists is forced; how much is set by the first frame, through the read's axis and
strength, the pump's strength and the turn's scale.

| floor | the size | campaign |
|---|---|---|
| 10 | how much matter over antimatter | 117, 119 to 122 |
| 11 | the masses, the mixing, and what breaks rank one | 131, 135, 136 (d), (e) |
| 12 | a closed set's mass past first order in the contact; one sixteen for each baryon | 139, 44, 136 |
| 13 | the early universe's ripples | 117 |
| 14 | the horizon and dark energy | 12, 38 |

## Task list

**A. The read, defined once**
- [x] A1. `Read.lean`: the class algebra, twenty-two theorems, no `sorry` (2026-12-07; `read_order_adj` and
  `read_never_undone` added 2026-12-08 on paper 0's blind review).
- [x] A2. ONE-READ-1 (campaign 75): frozen 2026-12-07 after one blind review (`conformance/omega/ONE_READ1_STAKE.md`),
  four amendments committed alone. Run on the referee: every floor's banked number reproduces through the one shared
  function, every referee gate green and every plant convicted. The three hosts that print its rows on the tiers are
  written and dry-run off every staked point (WC: 1,403,810 calls replayed on the referee, 0 differing; lane R:
  249,363, 0 differing; TS: on its referee). Amendment 5 (each tier's rows on its own certified kernel, bound by
  digest; the order of the read, tier by tier) is committed. Lane R's rows are read (2026-12-08, `tier_R.txt`,
  `08204c7e` on `omega/one-read1-hosts`): 263,315,448 calls, 0 differing from the referee; G4, G4-op and G6 (d)
  pass; floor 4 rank one on three copies at 16 of 16 points. WC's rows are read (2026-12-09, `tier_WC_kind0.txt`,
  `tier_WC_op.txt`): 40,722,592 and 1,611,966 calls, 0 differing; 24 of 24 and 7 of 7 rows pass; 108 of 108 modes
  shareable at 18 of 18 points; the upkeep at the record's point `0.07873430594`. Lane R's row 8 (ii) is read
  (`tier_R_a6.txt`): 47,850,588 calls, 0 differing; a turned axis keeps rank one on 1,296 of 1,296 modes. Amendment 7
  (2026-12-09) reads TS's rows on its certified kernel once its six kernel gates and nineteen kernel plants are
  bound, and the branches once no tier can be "not certified"; TS's letter is reported when its device steps end.
  TS's rows are read on kernel `06805289` (12 of 12; the read moments on their offsets at 18 of 18 points within
  `0.0200 %`). **Branch ONE fires** (2026-12-09, `ONE_READ1_RESULTS.md`): 353,508,704 calls on five certified kernels,
  none differing from its referee in any bit; every gate G0 to G9 green. TS's read was made before amendment 7's
  binding and stands by a ruling, with the order disclosed in the results.
  What it establishes: one
  operation on every floor, by one shared function. What it measures: the read moments at large strength, and how far
  across the class every held mode can be shared. What it does not: one axis and strength for every floor, which is C1.
- [x] A6. Rank one for every member, in Lean: `OneClass.lean` (T1 and T2: a read on one class of sites leaves the
  other two alone; the plane stays in one class), 2026-12-07.
- [x] A3. Paper 0, "The read" (`papers/0`): blind-reviewed 2026-12-08 (5 must-fix, 15 should-fix), every item applied in
  one pass; its mark is filled from A2's read (2026-12-09): branch ONE, 353,508,704 calls on five kernels, none differing.
- [x] A4. The read on the bare walk: place and axis are one coordinate (`Read.read_moved`); KERNEL-READ-1 and -2
  written into floors 2 to 4, each naming its carrier (papers 3 and 5, 2026-12-08).
- [x] A5. The family floor's read stated in the class with its width (`2 exp(-h) - 1` on the plane), in paper 7
  (2026-12-08).

**B. The kernel under each floor**
- [x] B1. The mode lane, lane M: certified with the device (`kernel/s1x-build`).
- [x] B2. The tier WC: certified (`kernel/wc-build`).
- [x] B3. The block lane, lane R: certified with the device, outcome (a) (15,904 records bit for bit; the keystone's
  record reproduced on the kernel), and its amendment 5, the read through the shared Kraus form, certified with the
  device (13,312 device calls bit for bit, nine of nine plants). Amendment 6 (the read's axis set each beat, for
  campaign 131's order line) is frozen after blind review; its kernel half is green and its device gate is running.
  It carries floor 7 and campaign 131 (`kernel/s1x-build`).
- [ ] B4. WC's axis setter, table carrier (the 36 nodes, the 108 held modes) and width scale: amendment 1 certified
  with the device. Amendment 2 (the operator-form read kind) is built with every gate green and 14 of 15 plants
  caught; amendment 3 restakes the fifteenth on full matrices (its landing: the two groupings differ in 54.78 % of
  held applications, the planted pins in 42 of 42 runs), reviewed once, then frozen, built, and amendment 2's letter
  (floors 2, 3 and 9 across the class; `kernel/wc-build`).
- [ ] B5. A tier for the two-sector walk, TS: frozen after blind review (`SPEC_TS.md` on `kernel/ts-build`), five
  read kinds; certified, kernel `06805289`, letter (c), on which ONE-READ-1's TS rows were read and read again in order
  (`one_read1/TS_REREAD.md`) (floors 4 to 6). Owed: the replacement of device plant TP17, which reaches no returned bit
  (`ONE_READ1_RESULTS.md`), the research lead's ruling.
- [ ] B6. The kernel tiers joined on one branch and merged (L2, the joint rule, WC, S1X, TS each sit on their own).
  The read does not wait on it: each tier's rows are read on that tier's own certified kernel.

**C. The sized floors**
- [ ] C1. What the first frame fixes: the read's axis and strength, the pump, the turn's scale (campaign 117).
- [ ] C2. The mass of a closed set (campaign 139): at first order in the contact a closed set's mass is its count of words
  (`WordCost.lean`, `CLOSED_SET_MASS.md`, WORD-COST-4); owed, the next order, `0.072` under the count at a contact rate of
  half the read's turn, one debt with the hand (44).
- [ ] C3. What breaks rank one, then the mixing and the neutrino patterns (campaigns 131, 135, 136 (d), (e)).
  Campaign 131's line D7 is read and its stake met: a read whose plane drifts gives each copy the single read's mass
  times its share of the window, on 1,296 of 1,296 modes in ten runs, so the drifting read is closed as the breaker
  (four candidates closed). Line D8, the order of two reads, is read and its stake met (D8-TWO-EQUAL: two reads of one
  strength give two equal masses and one zero). At `L = 12` the order of the reads is blind by theorem
  (`OrderBlind.lean`: every mode a half-turn or on the cone; F(s) = F(-s) by the copy reflection, `N_L12`).
- [ ] C4. One tan beta for the join and the top (campaign 136).
- [ ] C5. `32/9`: PRICE-FORM-2's grid, running (campaign 128).
- [ ] C6. The first heat's five runs (campaigns 119 to 122).

**D. The tower rewritten**
- [x] D1. Papers 1 to 7 recast as floors 1 to 8, each citing paper 0 for its read, their mathematics unchanged; floor 9
  written as `papers/8` (2026-12-08).
- [x] D2. The introduction and the fair table on the new shape (`papers/tower/intro.tex`; `STEELMAN.md` written fresh in
  floor order, the old one in `archive/2026-12-08/`), 2026-12-08. The unified PDF is built by `papers/tower/build.sh`.
- [x] D3. Blind review of the whole tower, made 2026-12-09 by a fresh referee (`TOWER_REVIEW_2026-12-09.md`): 24 must-fix,
  25 should-fix.
- [ ] D4. The review's items, each answered under the table's own rubric: applied where a sentence goes beyond its
  record, answered by a run where it names one, ruled by the research lead where it asks for a choice. The fair
  table, scored under its own rubric, is 15 of 18, each owed edge named with its campaign (`STEELMAN.md`, "The owed
  edges"); the forced three is derived (`conformance/unify/FORCED_THREE.md`), and one derivation moves it to 15.5
  (campaign 44). The ledger is `REVIEW_ANSWERS_2026-12-09.md`: the nine papers and the introduction brought to the
  record of 2026-12-13 with the claims ledger, the tower rebuilt; the items for the research lead's ruling are listed
  there.

**E. The tests that separate**
- [ ] E1. The bench drive (campaigns 110, 133): the hardware is the research lead's.
  On a graphics card (campaign 133, 2026-12-09, discovery under the stake's amendment 2): a switched load moves the
  one clock of the whole chip `25` to `29 %` while its mean power holds, and the clock's answer carries a cadence of
  `19.99 ms`; that is the card's power limit at work, and the stake forecast it
  (`conformance/omega/array_drive1/discover/PUMP_FIRST.md`). On the same card the walk's chain carries a change in one
  block's tick to the rest in order at `1.03` to `1.11` ticks a site (`MEDIUM_FRONT.md`), and drive and skip run
  forward and backward bit for bit against a referee written from the Lean (`DRIVE_SKIP_BACK.md`). The arithmetic is
  in `lean/CIRISHolon/ChipClosure.lean`. The restake on 30 fresh blocks a finding is the run owed.
- [ ] E2. The ratio of the neutrino mass gaps, `33.361`, ahead of JUNO.
- [ ] E3. The neutrino sum, `61.37` meV, against cosmology.

**F. Drafts**

Drafts live under `papers/drafts/`, each with its own source and built PDF; the tower keeps its papers until the research
lead adopts a draft, and the main claims ledger is unchanged until then.
- [ ] F1. Paper 8 regrown as the carrier paper (`papers/drafts/8_carrier/`, branch `papers/carrier-draft`): floor 9's
  theorem and its three staked reads kept, and the same fact read through the mass. The read's turn is the walk's
  sub-steps and its leak along colour's axis is `G / 3` (`ReadLaw.lean`, `ReadLeak.lean`, `ReadWidth.lean`); the carrier
  `W = E diag(U, U†) E` has its spectrum in closed form (`CarrierSpectrum.lean`, convergent with D'Ariano and
  Perinotti's Dirac automaton); at the walk's strength the origin is its one massless node, every closing in closed form
  (`NoLogAtOne.lean`); light's logarithm on the massless beat derived and read, and none at a gapped node
  (`ConeCount.lean`, `GappedNoLog.lean`, `NodeGap.lean`, `NodeVertex.lean`, `NormalGap.lean`). Its claims table is
  `CLAIMS_DRAFT.tsv`. Owed before adoption: light's price at the walk's strength, HAND-6's read (campaign 44), filled
  into the section's marked line.
- [ ] F2. The tenth paper, "The whole" (`papers/drafts/9_whole/`), drafted by its own session.
