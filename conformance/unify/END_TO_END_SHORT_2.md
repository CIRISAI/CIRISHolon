DRAFT, for the research lead. It replaces nothing: `END_TO_END_SHORT.md` and `EndToEndShort.short_chain` stand as they are.

# End to end, short, stated once

The same chain as `END_TO_END_SHORT.md`, regrouped by what each link needs. The Lean file is
`lean/CIRISHolon/ShortChain2.lean`:
- `chain_core` takes no hypotheses;
- `chain_measured` takes the kernel's rows alone;
- `chain_ruled` takes the rulings alone;
- `short_chain_2` is the three together;
- `short_chain_of_2` gives the old `short_chain`'s statement, word for word, from them: nothing was lost.

The duplicates come out as `LEAN_DUPLICATES.md` found them. One word per link:
- **proved**: a theorem in Lean;
- **identified**: a physical reading the chain uses and does not prove, named with what would test it;
- **read**: a run on the kernel;
- **ruled**: a principle the research lead ruled.

Lean is not installed on the machine this was written on. CI checks the file.

## 1. Proved, with no input (`chain_core`, 37 conjuncts)

1. A pattern moves at most one cell each frame (`Step1`). **proved**
2. A frame carries a pattern one cell, corner to corner (`CubeWalk.frame_in_cell`). **proved**
3. Three frames, the directions turned, make the beat, and the three directions are alike (`Step2`). **proved**
4. The walk's frame repeats every 32 along each axis, so a step of three cells gives three copies of every word
   (`ForcedThree.three_copies`). **proved**
5. On the frame that steps 1, 2, 3, 2, 1, nothing moves faster than one cell a frame in any direction
   (`OffsetWalk.speed_bound`). **proved**
6. A quarter turn of the reader writes one bit (`ReadWidth.quarter_turn`). Three turns of `pi/12` are the quarter turn.
   A fresh reader each frame leaves `8/27` unwritten (`ReadStack.kept_three_thirds.1`, `fresh_three_thirds`). So three
   thirds make the whole only on one kept reader. **proved**
7. A closed group of three colours, read together, holds `0, 1/3, 2/3, 1` of the beat (`Step3`). **proved**
8. The kept reader's leak drops the quarter turn's own read and is zero exactly along the read's axis
   (`KeptLeak.leak_zero_iff`). **proved**
9. The walk's CPT map turns the frame "travel then read" into "read then travel" (`WalkCPT.antiparticle_frame_walk`).
   **proved**
10. The eight corners of the zone are the frame's still points (`NuWeakRead.corner_frame`). **proved**
11. One parity allows sixteen of the 32 five-bit words: one and three by step count, every anomaly sum zero (`Step6`).
    **proved**
12. The walk's own sixteen words carry squared charge `192/36 = 16/3` of the proton's (`Forced.squared_charge`,
    `dark_ratio_and_neutron`). **proved**
13. The beat has 36 wells (`ConeCount.count_36`). **proved**
14. Of 132 candidate groups, 4 are consistent and hold a generation (`EndToEndGroup.link_gauge_group`). **proved**
15. Beside the price, as arithmetic:
    - the seven corners' exact weight, `-32/9` (`KeptLeak.kept_W_one`);
    - with the partners' `3/2`, the coefficient `2/(9 pi^2)`;
    - and the form `(16 ln 3 - 3)/(72 pi^2)` (`EndToEndShort.coefficient`, `price_form`).

    **proved**
16. The rule gives `1`, `4`, `12 + 6 sqrt 3` and the gap ratio between `33.36` and `33.362` (`Locks`). **proved**
17. A width of two Planck lengths holds one unit; the cell and the two portions (`Step11`). **proved**
18. Relational closure (`RelationalEndToEnd`):
    - A1: a discarded state that returns witnesses non-closure (`relational_closure_witness`);
    - A2: the cyclic hull is the least invariant closed view, and it is reversible (`cyclic_invariant`, `cyclic_minimal`,
      `cyclic_reversible`);
    - A3: polar links are covariant (`polar_link_covariant`);
    - A4: the one-body no-gos (`frame_boundary_schedule_one_class`, `stationary_mixing_requires_distinct_reductions`,
      `rank_one_no_CP`, `heavyDoublet_comm_det`).

    **proved**
19. The interior strata: hops 1 and 4 sit at edge middles, hops 2 and 3 at face middles
    (`RelationalEndToEnd.interior_strata`). **proved**
20. On the walk, a kick proportional to the mode is a turn (`ForcedThree.kick_proportional_is_turn`). This is the
    graph's one medium-green leg. **proved**
21. Of the partner's placements exactly one gives the factor 27 (`OneSpeed.exchange_forces_27`). **proved**
22. The light families' turn is not the hand: one strength cannot serve both the ripples and charm over top
    (`EndToEnd.hand_two_rows`). **proved**
23. The carrier's mass, the read's compounded leak, is zero at the origin and nowhere else, so light is the only
    massless thing at every strength (`CompoundKeep.Kb_zero_iff`). **proved**
24. A longitudinal link keeps the beat's spectrum at every order (`LinkRead.spectrum_kept`). **proved**

**Taken out as restatements:**
- the three turns' overlap: link 6's quarter turn at `3 (pi/12) = pi/4`;
- `pos 15 = 6`: three frames of link 2;
- the bare count of sixteen: `Step6`'s first conjunct;
- the squared charge on the hand table `Whole.sixteenIso`: link 12 states it on the walk's own words.

`short_chain_of_2` cites each of them once, to rebuild the old statement.

## 2. Identified (`Identifications`, twelve named propositions)

Each is a field of `ShortChain2.Identifications`. `short_chain_read` takes them as named hypotheses and returns them
beside the chain. None is proved or assumed by the chain itself.

| field | the reading | what would test it | GANTT |
|---|---|---|---|
| `topSpeedIsLight` | one cell a frame is the speed of light | the common cone `Zx ZE = ZB Zt` and the common speed against the causal bound | B13, B14, B15b, B16 (M4) |
| `thirdsAreCharge` | the orbit's thirds are electric charge | the conserved current normalised to the word charges, its charged pole | B17a, B5, B9; A12 |
| `readFirstIsAntimatter` | the frame read first is antimatter | the CPT map and its witness on the interacting walk | M1 (paper III, DISC-08); A12 |
| `sixteenIsGeneration` | the sixteen are one generation, the 4 of 132 the unified group | the interacting rule's sectors, the map of observables | A10, A12 |
| `cornersArePriceCoefficient` | the corners' weight with `3/2` is the price's coefficient | PRICE-FORM-2 at `1e-6` | F1 (128) |
| `copiesAreFamilies` | the three copies are the three families | what breaks rank one, the second light scale | C lane (131) |
| `ruleIsNeutrinoMasses` | the rule's masses are the neutrinos' | the rows on the beat, the link `m1 = rho_Lambda^(1/4)` | C1, C19 to C21 (118) |
| `orbitsAreNodes` | `NODES.md`'s ten orbits are the beat's nodes | the node table's algebra in Lean | B12a |
| `shareIsUnifiedCoupling` | `4 pi / g^2 = 8 pi` at the cell is `1 / alpha_U` | the conversion to the meeting scale | B21, B22 |
| `readerIsForced` | the reader is one, kept across the beat and turned at every hop | HAND-9 on that carrier; the carriers as hypotheses | B2, B4a |
| `originWordsAreLeptons` | the two words at the origin are the lepton doublet's | the carriers' reads at the origin | B4a |
| `lightInFirstBand` | light lives in its first band; the price comes from the beat alone | the gapless transverse pole | B8 |

## 3. Read (`chain_measured`, one conjunct, on `NuThirdRead.Rows`)

**At a frame's third of the bit the walk takes the third pattern that moves with the read.** **read**

- **The record:** NU-DOSE-1 amendment 8, WITH at both measures, `Delta_3 = -1.5537e-6` and `-5.5790e-6`
  against bars near `1e-13` (`NuThirdRead.takes_with`).
- **What the graph holds** (claim `steelman.l72.third_pattern_with_read`): class measured, tentative; load-bearing;
  tasks B4a, C19. It rests on three records:
  - `nu_dose1_a8.s0`: 11 rules sealed before, 11 met at most, 0 missed;
  - `kept_read1.s1`: 1 rule sealed before, 1 missed (M3K, forecast PLUS, read MINUS);
  - `hop_read1.s1`: 2 sealed before, 2 met.
- **No Lean theorem grounds the claim beyond the carried rows.**
- **The price.** The interacting particle's slowing, `0.0205139`, is a read too. The chain carries no hypothesis for
  it, so it is in no conjunct. The graph (`steelman.l71.price_0_0205139`) holds it measured, tentative, task F1, and
  its closed form is owed (F1, 128).

Measured numbers held as bare literals elsewhere in the tree (`LEAN_DUPLICATES.md` section 4) enter no conjunct of the
chain. Moving them onto `EndToEnd.Measured` and `EngineRead` is a change to those files (`HandEpoch`, `GaugeCarryPaid`,
`PartnerBreak`, `RipplesEpoch`, `EndToEnd`), not to the chain. It is left for its own commit.

## 4. Ruled (`chain_ruled`, three conjuncts, on `EndToEnd.Ruled`)

- **`8 pi` as the share of one act:** `Ruled.actAngle` with `act_fills`, by `ForceWholeJoin.chain_first_order`.
  **ruled**
- **Light's coupling `3/16`:** `Ruled.lightCoupling` with `light_whole`, by `ForceWhole.light_whole` on the sixteen's
  squared charge. **ruled**
- **The first frame's fill, `1, 2/3, 1/3`:** `Ruled.fillDeficit` with `fill_is_record`, whose values are link 7's
  thirds (`EndToEnd.fill_ruled`). **ruled**

`Ruled`'s other nine fields enter none of the three.

## The legs on the route to M4 that are not green

From the evidence graph (`graph.mjs --weak --all`, tree `gantt-m4` at 782a9714): 83 legs; 9 thick green and 1 medium
green, all cited in section 1. The rest are named here in place, with the tasks that discharge them. Each green leg in
section 1 is taken as its theorem states, under the research lead's ruling: build the green chain from the statements
as generated, and strengthen afterwards.

**Red** (owed, or nothing on record under it):
- `l83.finite_density_owed` (A11, A9b): Owed: the finite-density read on kernel_relational_simd.wasm (44), the finite-density CP read (131, 135), the finite-den… [class owed]
- `l643.speed_row_owed` (B1, B2, B3, B4): Owed on the speed row: the difference of the two prices at full strength on the forced reader's carrier (HAND-9), line D… [class owed]
- `l751.origin_constants` (B3): Light's two origin constants sum to zero to 2.3e-6, and the electron's partner loop cancels the gauge loop with residual… [nothing on record under it]
- `l753.partner_lines_owed` (B3): The partners' lines are owed to PARTNER-SPEED-1, whose stake is in redraft. [class owed]
- `l915.reader_forced` (B2, B4a): The read's reader is forced: one reader, kept across the beat and turned at every hop; it ends if HAND-9 reads the two p… [class owed]
- `l108.remainder_c1_c12` (A14, B7b, B13, B14, B16): The exact remainder from 15 of 18 to 18 of 18 is C1 to C12: the unified operator, the gauge Hessian with c_gamma = c_e a… [class owed]
- `l85.hypotheses_counted` (F10a): Every hypothesis of the chain is counted in conformance/unify/END_TO_END.md. [class owed]
- `l795.hypothesis_count` (F10a, F10b): The chain's theorems carry 104 named hypotheses: 36 discharged, 20 carried (10 ruled, 7 measured, 3 owed), 42 for every … [nothing on record under it]
- `l805.compounded_leak` (F3a): The carrier's mass is the read's compounded leak over fifteen hops: below one, zero only at the origin, so light is the … [nothing on record under it]
- `l805.link_read` (F3a): The read is built of the walk's own hops, so a longitudinal link keeps the beat's spectrum at every order, and a pair is… [nothing on record under it]
- `l516.one_term.one_speed` (F3a, F3b, B4): One term of that size gives the electron and light one speed, and the walk fixes the term's size. [class owed]
- `l158.holds_strength` (B4, F3): Owed: what holds the read's strength at the one-price strength from the last move on, where the ripples ask a hand under… [class owed]
- `l875.cancelling_term_owed` (B4, F3): One term cancels the slowing; without it the electron would trail light by 2.5e-3 at the record's coupling, which measur… [class owed]
- `l807.excess_owed` (F10b, B4): The sign and size of the excess, its flavour walk, thermalisation and what holds the strength are owed. [nothing on record under it]
- `l656.matter_excess` (F10b): Matter over antimatter, in part: a mechanism with no CP phase; the loop closes on the measured horizon at tan beta 51.9 … [class owed]
**Amber** (one experiment, a rule sealed after, an unchecked derivation, a disagreeing near duplicate, or something against):
- `l805.hand6_prices` (B1, B1b, B4a, F3b): On the first-order carrier light's price and the electron's are 0.034147230 and 0.0213699295, meeting at strength 0.9464… [3 rules sealed after; a near duplicate that disagrees; class measured, tentative; 4 against]
- `l643.hand_numbers` (B4a, B12a): HAND-5 axis mean 0.0213699 (amendment 3); the hand +0.0127773, zero at 0.946455 (HAND-6); light's share 2.3957e-3 (EndTo… [5 rules sealed after; a near duplicate that disagrees; class measured, tentative; 4 against]
- `l72.third_pattern_with_read` (B4a): At a frame's third of the bit the walk takes the third pattern that moves with the read, on one frame with a fresh reade… [a near duplicate that disagrees; class measured, tentative; 3 against]
- `l805.hand_strength` (B4, B4a): Where the whole holds the hand is (3/16) d, 2.3957e-3 at full strength; the ripples ask under 1.21e-5, putting the stren… [2 rules sealed after; a near duplicate that disagrees; 2 against]
- `l375.sixteen_one_generation` (B17a): Five yes-or-no marks under one rule of evenness give exactly sixteen words, and the forced sixteen carry exactly one Sta… [3 against]
- `l383.second_weak_bit` (B17a): Of all 65,536 ways to assign the second weak bit, exactly one gives a generation's weak isospin and hypercharge, and it … [an input with no rule; waits for a person; 5 against]
- `l390.forced_charge` (B17a): The forced word's charge is the walk's read-moment charge b + |n|/3 - 1, and summed squared charge makes the sixteen 16/… [an input with no rule; 1 against]
- `l59.independent_stiffness` (B7b, B10): Independent transverse stiffnesses make the gauge measurement essential (the equivalence does not fix the speed). [waits for a person; 1 against]
- `l647.charge_thirds` (A12, B17a): Charge in thirds: exact thirds at every turning corner (proved) and read at 0.333334, 0.666666. [a near duplicate that disagrees; 2 against]
- `l930.first_fill_write` (B4): Derived and run: the first frame's write fills the heaviest state, 0.99838 of the filled excess, 0.99832 on the kernel (… [a theorem named that the tree's Lean files lack; a near duplicate that disagrees; class measured; 2 against]
- `l354.drive_follows_share` (A12): A swinging drive along one direction moves each pattern's share in step with the share itself, for every pattern read. [one experiment; an input with no rule; waits for a person; class measured; 1 against]
- `l150.walk_states_start` (F10b): The walk states its own initial condition: the first frame writes the heaviest state a third at each of tier one's frame… [a theorem named that the tree's Lean files lack; a near duplicate that disagrees; 2 against]
- `l202.floors_reads_in_class` (F9): Every floor's read is a member of the class: the flavour carrier's read_matrix (axis at 60 degrees, keep exp(-h), once a… [1 rule sealed after; a near duplicate that disagrees; waits for a person; class measured, tentative; 1 against]
- `l210.one_read1_referee` (F9): ONE-READ-1 on the referee: every floor's inline copy equals the shared function within 4.4e-16, each banked number repro… [1 rule sealed after; a near duplicate that disagrees; waits for a person; class measured, tentative; 1 against]
- `l214.one_read1_kernel_tiers` (F8, F9): ONE-READ-1 on the certified kernel tiers, 2026-12-09: branch ONE fires; 4,307 sessions and 353,508,704 calls on five ker… [2 rules sealed after; a near duplicate that disagrees; class measured, tentative; 5 against]
- `l805.light_logarithm` (B1): Light's one-loop response on the beat carries a logarithm of -1.845477 from 35 of 36 slower cones; the read removes it, … [one experiment; a derivation no machine checked]
- `l119.keystone_read` (A10): The keystone is read (campaign 129): three identical copies read at (Gamma, 0, 0), a Dirac mass of rank one. [1 derivation document, no checked theorem; class measured, tentative]
- `l175.kernel_s0_s4` (F9, B1): The kernel, tiers S0 to S4, is a hand-written WebAssembly module refereed bit for bit. [an input with no rule; waits for a person; class measured, tentative]
- `l805.instrument_silicon` (B1, F8): The instrument is on the silicon: light's integrand bit for bit on kernel and GPU at 65,536 points, driver bit for bit w… [one experiment; an input with no rule; class measured, tentative]
- `l107.rra1_branch` (A14): RELATIONAL-RETURN-ALGEBRA-1 reads PASS-MIX-NO-CP on PAIR_A. [one experiment; class measured]
- `l75.light_only_massless` (B4a, B2): Light's price and the electron's can be one only if every massless thing moves at light's speed; with the read inside th… [a derivation no machine checked]
- `l83.return_algebra_pass` (A14): The two-walker return-algebra gate reads PASS-MIX-NO-CP at L = 6. [one experiment; waits for a person; class measured, tentative]
- `l794.one_lean_file` (F10a): The chain from the walk to the end theorems is one Lean file, EndToEnd.lean, with 125 theorems and zero errors. [1 measured Lean input with no record]
- `l105.final_three` (F10a, F10b): FinalThree proves finite_density_scale, cp_witness_nonzero, isotropic_cone_iff, cyclic_reflection_forces_isotropy and wi… [a theorem named that the tree's Lean files lack]
- `l105.short_chain` (F10a, F10b): EndToEndShort.short_chain proves the chain in seven links. [1 measured Lean input with no record]
- `l85.chain_one_theorem` (F10a, F10b, F10c): The chain is one theorem, EndToEndShort.short_chain, with its relational assembly RelationalEndToEnd.rca_end_to_end. [1 measured Lean input with no record]
- `l75.hop_read_1_12e3` (B4a): On the kept, every-hop reader the walk takes the third pattern that moves with the read by 1.12e-3 a beat. [class measured]
- `l77.screen_141_lift` (B4a): The interior screen lifted the (pi, pi, pi) near-gap 141 times, from 3.60e-5 to 5.08e-3, with zero extra zeros on 48^3. [1 derivation document, no checked theorem; class measured, tentative]
- `l927.light_log_slow_cones` (B4a): Light's own one-loop response on the beat carries a logarithm of -1.845 from 35 slow cones, and the read that leaves the… [one experiment; a derivation no machine checked]
- `l56.larger_against_smaller` (A6, A4, A5): Causal folding, symmetric occupations and pair returns let larger systems be checked against smaller exact calculations. [an input with no rule; waits for a person; class measured, tentative]
- `l107.cone2_drift` (A13a, B5, B12b): EFFECTIVE-CONE-2 reads the neutral pole 0.056% from spherical at L = 12, with the branch FINITE-VOLUME-DRIFT. [an input with no rule; class measured, tentative]
- `l83.effective_cone_reads` (A13a, B12b, B5): The effective-cone reads: PAIR_B at L = 6 has diagonal deviation 0.107% neutral and 0.059% charged with c_eff 0.7545 aga… [an input with no rule; class measured, tentative]
- `l107.cone1_amend2` (B12b, B13): EFFECTIVE-CONE-1 under Amendment 2 reads PAIR-B-ROUNDER: the cone is 0.059% from spherical and two poles' speeds agree t… [an input with no rule; class measured, tentative]
- `l941.held_charge_derived` (A12): The charge of a word is exact, and between the words the charge is derived (HELD_CHARGE1_RESULTS.md). [one experiment; a theorem named that the tree's Lean files lack; class measured]
- `l122.fill_derived_run` (F10b): The first frame's fill is derived and run (campaign 117). [one experiment; an input with no rule; a theorem named that the tree's Lean files lack]
- `l739.stop_mixing` (F10b): The stop mixing is derived: above the meeting scale nothing runs, so A = -M with the sum rule, giving X_t / M_SUSY = 1.0… [a theorem named that the tree's Lean files lack]
- `l807.last_write` (F10b): The write the sky keeps is the last move's, at frame 2.140e4, after the unified group breaks. [2 measured Lean inputs with no record]
**Grey** (an identification or a ruling; those the chain uses are fields of `Identifications` or `Ruled`):
- `l467.democratic.origin` (A10): That is the democratic mass matrix of Harari, Haut and Weyers with its origin supplied: the copies are the walk's and th… [class theory]
- `l67.top_speed_is_light` (B15b, B14, B2): One cell a frame is the top speed of the world, the speed of light. [class theory]
- `l75.reader_forced` (B2, B4a): The read's reader is forced: one reader kept across the beat and turned at every hop. [class theory]
- `l197.adjoint_order_antimatter` (F10a, F10b): That adjoint order, (R T)' = T' R, is the step order of antimatter. [class theory]
- `l789.four_edges` (F10a, F10b): Everything in the tower is derived, forced or owed, and what is owed comes to four edges. [class theory]
- `l564.origin_words_leptons` (B4a): Two words of the sixteen sit at the origin and they are the lepton doublet's two words, charges -1 and 0; which family i… [class theory]
- `l564.turn_zero_only_origin` (B4a): The turn is zero at one momentum, the origin, and nowhere else; a state held there costs nothing and a state anywhere el… [class theory]
- `l23.one_generation` (A12, B17a): The sixteen allowed words are one generation of matter. [class theory]
- `l69.thirds_are_charge` (B17a, A12): The thirds of the read are charge in thirds, and a frame run as a read and then a travel is antimatter. [class theory]
- `l512.first_band.nothing_fitted` (B8): Light lives in its first band, and the price is computed from the beat alone with nothing fitted. [class theory]
- `l644.three_alike` (B12a, B12b): Three directions alike: derived (the beat; proved in Lean). [class theory]
- `l284.charge_read_place` (A12): Floor 2: a particle's electric charge is where in the beat it is read (Q = b - k/3, b the beat bit, k the number of the … [class theory]
- `l818.shares_step_order` (A12): A charge off the thirds appears only on things in motion, at one of 27 exact shares; matter was made by step order with … [class theory]
- `l235.top_speed_is_light` (B15b): That top speed, one cell per frame, is the speed of light. [class theory]
- `l650.eight_pi_couplings` (F10b): Gauge couplings: 1/alpha_U = 8 pi is derived at the cell from the act written whole and carried without running to the m… [class theory]
- `l660.early_universe_row` (F10b): The early universe, in part: no primordial B-modes, r = 4.8e-73, thermal gravitons at 0.70 K, Delta N_eff = 0.0194 (FIRS… [class theory]
- `l662.score_15_of_18` (F10b): The score over the 18 rows: frame 15 of 18 (12 derived, 6 partly, none open), smooth GUT 7, Standard Model 2; the frame … [class theory]
- `l673.no_free_parameter` (F10b): The frame assumes nothing in this table and has no free parameter: every constant is a price measured in a regime; every… [class theory]
- `l73.rest_counted_from_cell` (F10b): The rest is counted from the same cell: 8 pi as the share of one act, the horizon, dark energy as a count of frames, the… [class theory]
- `l907.rank_join_root3` (F10b): RANK-JOIN-1: the one massive copy at 104.6 GeV leaves the join open and 181.0 GeV closes it at the band's edge; the thre… [class theory]
- `l935.cell_size_derived` (F10b): The size of a cell is derived, with nothing owed: the step holds one word counted whole, 4 sqrt(ln 2) = 3.330 Planck len… [class theory]

## Where the proved core stops short of M4

M4's claim is `Zx(s) ZE = ZB Zt(s)` for every relevant species in the physical limit, on a common cone, with the common
speed related to the causal bound (GANTT M4). The core gives the causal bound: links 1 and 5, one cell a frame and no
direction faster, which B15a extends to `U_RCA`. It gives the relational closure, link 18. It holds no `Z`. The legs
between, by task:

- **The state and the rule:**
  - A9a, A9b: the local state space and the encounter at every occupancy;
  - A10: the sectors;
  - A14: one `U_RCA` by digest, every read a restriction of it;
  - A11: the stationary state;
  - A12: the map from physical observables, which carries `thirdsAreCharge`, `readFirstIsAntimatter` and
    `sixteenIsGeneration`.
- **The charged pole:**
  - B17a: the current, normalised to the word charges;
  - B6: gapped or nodal;
  - B5 → B9: the pole, and `Z_t,s`, `Z_x,s`.
- **The transverse pole:**
  - B7a: the gauge transformation and Gauss constraint in Lean;
  - B7b: the link's quadratic action;
  - B17b: the normalisation;
  - B11: Ward identities;
  - B8, B10: the gapless pole and `Z_E`, `Z_B`.
- **The comparison:**
  - B12a, B12b: the axis cycle and reflection, and `D_s` on the axes and diagonals;
  - B14a: the species set;
  - B13 → B14: the residual `R_s`, extrapolated to zero;
  - B15a, B15b: common units and `sqrt(Z_B/Z_E) <= v_max`, which carries `topSpeedIsLight`;
  - B16a, B16: the quantitative cone theorem, and `ContactEndToEnd.cone_iff_cross` instantiated from the walk.
- **The hand that gives light and the electron one speed:**
  - B1, B1b, B2, B3: HAND-8, its ladder, HAND-9, PARTNER-SPEED-1 line D;
  - B4a, B4: the carrier and its strength;
  - F3a, F3b: the contact.
- **Certification:** F9, every M4 number as an enclosure, replayed twice from a pinned kernel.

## For the strengthening pass

Each green leg is cited as its theorem states. The mismatches noticed while citing, between the theorem and the
steelman's sentence or the graph's colour:

1. **`EndToEnd.hand_two_rows`** (line 759, thick green) is in the core with no hypothesis. It carries measured numbers
   as literals: `0.5129` (PLACE-MOVE-1), `1.88e-4` (charm over top's turn), and `x0LightShare`, which is
   `3/16 · 0.0213699295377` (HAND-5). Its statement rests on reads.
2. **`ForcedThree.kick_proportional_is_turn`** (line 805, medium green) is the walk's identity. The leg's input,
   DRIVE-PROGRAM-1's run, enters no conjunct.
3. **`CompoundKeep.Kb_zero_iff` and `LinkRead.spectrum_kept`** are cited for the legs `l805.compounded_leak` and
   `l805.link_read`, which the graph colours red ("nothing on record under it"). The graph names no theorem for them.
4. **`OffsetWalk.speed_bound`** (line 235) is the group-velocity bound for the dispersion `cos ω = c₁c₂c₃`. That this is
   the 1, 2, 3, 2, 1 frame's dispersion is `StraightLine`'s step 7, not part of the theorem.
5. **`ReadStack.fresh_three_thirds`** (line 75) states the arithmetic of `(cos (pi/6))^3` and `(2/3)^3`. That these are
   the fresh reader's overlaps is `fresh_two`'s, not part of the theorem.
6. **`link_gauge_group`** (line 645) counts the candidates in `GaugeGroup.candidates`. That the 132 are all the
   candidates is the list's construction.
7. **A3** (line 105): `polar_link_covariant` is cited for A3, and `rca_end_to_end` itself does not conclude it. A1, A2
   and A4 are its conjuncts or their components; the leg names all four in `rca_end_to_end`.
8. **"Sixteen of 32"** (line 23): no theorem states the 32; it is `Word`'s definition, five bits.
9. **`RelationalEndToEnd.interior_strata`** (line 77) states the odd-coordinate counts `[1, 1]` and `[2, 2]`. "Edge
   middles" and "face middles" are their reading.
10. **`OneSpeed.exchange_forces_27`** (line 753) is an algebraic equivalence. "Forced by the record's continuity" is the
    claim's reading of which side holds.
11. **The squared charge:** link 12 states `16/3` on the walk's own words. `chain_ruled`'s `3/16` still runs through
    `Whole.sumOver`, the hand table, by `ForceWhole.light_whole`. The link is `Whole.same_words` with
    `Forced.locks_table_is_the_walks`.
12. **The rule's values** (line 72, thick green) are evaluations of `Locks.ruleMass`. That the rule gives the neutrinos'
    masses is `ruleIsNeutrinoMasses`.

