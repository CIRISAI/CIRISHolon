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

## 1. Proved, with no input (`chain_core`, 31 conjuncts)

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

**Taken out as restatements:**
- the three turns' overlap: link 6's quarter turn at `3 (pi/12) = pi/4`;
- `pos 15 = 6`: three frames of link 2;
- the bare count of sixteen: `Step6`'s first conjunct;
- the squared charge on the hand table `Whole.sixteenIso`: link 12 states it on the walk's own words.

`short_chain_of_2` cites each of them once, to rebuild the old statement.

## 2. Identified (`Identifications`, nine named propositions)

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
