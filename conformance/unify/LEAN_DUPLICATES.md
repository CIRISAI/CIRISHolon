# The Lean tree's duplicates, for a short chain that states each thing once

At the research lead's word, "Neat duplicates should consolidate into evidence on the DRY proof." A proposal: it edits no
Lean file. Tree read: `land-all-a` at `4b5c2042`, `lean/CIRISHolon/*.lean`, 163 files. Script:
`conformance/unify/lean_duplicates/dups.mjs` (node), its full output `lean_duplicates/dups.json`. Run:
`node dups.mjs <lean/CIRISHolon> dups.json`.

## Summary

| count | what |
|---|---|
| 2,923 | theorems and lemmas |
| 36 clusters, 73 theorems | the same statement after normalisation (namespaces opened, whitespace, binder and bound-variable names) |
| 14 clusters | the same conclusion under different hypotheses (look alike, differ) |
| 102 | theorems whose whole proof is one other theorem, applied, projected or `simpa`'d (restatements and one-step corollaries) |
| 32 | conjuncts of `short_chain`; 13 of them are proved by another of its own conjuncts plus arithmetic or a ruled field, or stated in 5 or more other theorems |
| 2 of 15 | `Ruled` principles each carried twice, at the cell and at every scale |
| 9 | measured numbers that enter as bare literals in theorems while a structure field holds the same number |

**Method.** The script extracts each declaration's binders and statement, and strips comments. It strips any
namespace prefix that names a `CIRISHolon` namespace or `Real`, and writes `π` as `Real.pi`. It renames binders and
bound variables `v0, v1, ...` in order of appearance, then groups:

- (a) equal normalised `binders ⊢ statement`;
- (b) equal conclusions with different hypotheses;
- (c) proofs that are a single other theorem;
- (d) each top-level conjunct of each conclusion, with structure variables written by their type (`#Ruled.lightCoupling`),
  to find which theorems state each conjunct of `short_chain`;
- (e) hypotheses whose statement, variables as wildcards, is another theorem's conclusion;
- (f) structure fields.

(e) is a candidate list (65), noisy on generic forms like `s = 1 ∨ s = -1`. The chain's cases below were read by
hand.

## 1. The clusters, by code

**Same statement (36).** Most are copies between parallel files:
- `CarrierSpectrum` and `NormalGap`: 12 pairs (`d1_*`, `level_norm`, `denom_eq`, `rot0_add`, `node_rep1`, `mass_rep`,
  `respGen_bounded_ball`, `fromBlocks_sub'`), plus `rot_zero` also in `AxisCopies`.
- `EndToEnd` and `WalkCPT`: 4 pairs (`travelA/B/C_unit`, `travel_unit`).
- `StraightLine` and `Tower`: 7 pairs (`step1_one_cell_per_frame` / `one_cell_per_frame`, `step4_frame_read_backward` /
  `backward_is_mirror`, `sixteen_words` / `sixteen`, `walk_speed_le_one` / `walk_speed`, `charge_is_read_place` /
  `charge_is_where_read`, `siteRead_reach` / `read_moves_nothing`), plus `ReadEdges` and `Tower` (2 pairs).
- `HeldPatterns` and `OrderBlind` / `NuWeakRead`: 3 pairs (`f2_apply`, `cs2_lt8`/`cs2_nat`, `wave_append`/`wave_app`).
- Single pairs:
  - `ClosedGroup.colour_sq` / `EndToEnd.colour_third_from_turn`;
  - `ClosedGroup.hop_read_is_contact` / `ForceWhole.read_take_is_chance`;
  - `ForceWhole.pair_whole_every_strength` / `Meeting.meet_whole`;
  - `ForceWholeJoin.link_is_pure_gauge` / `LinkRead.spectrum_kept`;
  - `NuCount.image_same_turn` / `NuOrbits.fromTrace_even`;
  - `NuMember.fast_with_heavy` / `NuOrbits.heavy_g_zero`;
  - `NuThirdRead.both_in_window` / `ReadStack.thirds_in_window`;
  - `ClosedGroupBeat.one_function_left` / `ClosedGroupTurned.one_function_stands`;
  - `Boundaries.magic_wall` / `Object.pullback_not_pauli`.

The full list with lines is in `dups.json` (`sameStatement`).

**Same conclusion, different hypotheses (14): these look alike and differ.**
- `CarrierSpectrum.node_gap_closed` against `NormalGap.node_gap_4x4`, and the `floquet_denominator_ge` and `node_no_log`
  pairs: the same bound from a level hypothesis (`IsLevel`) against a cluster-distance hypothesis.
- `EndToEnd.carry_paid_above` against `GaugeCarryPaid.carry_paid`: the whole holds at and above the breaking, against
  at every scale. The first is the weaker hypothesis and the general one.
- `Forced.corner_thirds` (`pis n ≠ 0`) against `corner_thirds_seven` (`n ≠ 0`), which reduces to it.
- `HeldPatterns.grid8_share_quadratic` against `held_share_quadratic`, which reduces to it.
- The `Drive.slab_*` and `uNeg_iter_*` left/right pairs are genuinely different cases.

**Restatements (102)** (`dups.json`, `restatements`). The ones that matter to the chain:
- `Tower.one_cell_per_frame`, `Tower.sixteen`, `Tower.backward_is_mirror`, `Tower.walk_speed`,
  `Tower.never_faster_than_one`, `Tower.charge_is_where_read` and `Tower.antimatter_axis` each restate one theorem
  (`StraightLine.*`, `OffsetWalk.speed_bound`, `ReadEdges.conj_pauli_iff`).
- `ReadStack.kept_stack` is `ReadWidth.record_overlap` at `n θ`.
- `ReadStack.thirds_in_window` is `NuThirdRead.both_in_window`.
- `NuMember.third_with` is `Locks.rule_third`; `NuMember.rule_against_third` is `NuOrbits.rule_image_third`.
- `EndToEnd.light_coupling` is `ForceWhole.light_whole` on `Ruled.light_whole`.
- `EndToEnd.charge_is_written` is `StraightLine.charge_is_read_place`.
- `ForcedThree.three_copies` is `Drive.frame_period_32_mul`.
- `WalkCPT.antiparticle_frame_walk` is `Locks.antiparticle_frame` at the walk's travel and read.
- `NuThirdRead.weight_third` is `NuShareStrength.share_of_weight` at `1/3`.

**The entry points.** Conjuncts shared:
- `EndToEnd.end_to_end_forced` (59 conjuncts), `end_to_end_ruled` (31) and `end_to_end` (50) each contain all 13 of
  `StraightLine.straight_line`'s steps.
- `Tower.tower` (14) restates 10 to 12 of them.
- `short_chain` (32) shares 6, 9 and 8 with the three `end_to_end*` and 4 with `straight_line` and `tower`.
- `ContactEndToEnd.contact_end_to_end` (7) shares 3 with `RelationalEndToEnd.rca_end_to_end` (13).
- The thirteen `StraightLine.step*` theorems are each stated once in their own file and again inside every aggregate
  above: each step is stated 6 to 9 times.

## 2. `short_chain`, conjunct by conjunct (EndToEndShort.lean:65-110)

"Proved by" is the term in `short_chain`'s proof. "Also stated in" counts the other theorems whose conclusion, or one
of its conjuncts, is the same statement (by code, `dups.json` `shortChain`; aggregates included).

| # | conjunct | proved by | also stated in | standing |
|---|---|---|---|---|
| 1 | `Step1` | `StraightLine.step1_one_cell_per_frame` :417 | 8 (`Tower.one_cell_per_frame`, a copy; 7 aggregates) | canonical |
| 2 | `pos (5r+5) = pos (5r) + 2` | `CubeWalk.frame_in_cell r .2.2.2` | 0 | canonical |
| 3 | `pos 15 = 2·3` | `CubeWalk.beat_three_cells.1` | 0 | follows from 2 by three frames |
| 4 | `Step2` | `StraightLine.step2_three_frames_one_beat` :474 | 7 | canonical |
| 5 | three copies | `ForcedThree.three_copies`, a restatement of `Drive.frame_period_32_mul` | 1 (`EndToEnd.link_matter`) | cite `Drive.frame_period_32_mul` |
| 6 | quarter turn, overlap 0 | `ReadWidth.quarter_turn` :54 | 0 | corollary of `ReadWidth.record_overlap` :35 |
| 7 | `3 (π/12) = π/4` | `ReadStack.kept_three_thirds.1` | 1 (`NuThirdRead.three_turns`, ascription differs) | arithmetic |
| 8 | three turns, overlap 0 | `ReadStack.kept_three_thirds.2` | 0 | **restatement of 6 by 7** |
| 9 | `Step3` | `StraightLine.step3_thirds` :681 | 7 | canonical |
| 10 | the kept leak zero iff along the axis | `KeptLeak.leak_zero_iff` | 0 | canonical |
| 11 | CPT of the walk's frame | `WalkCPT.antiparticle_frame_walk`, restating `Locks.antiparticle_frame` | 2 | cite `Locks.antiparticle_frame` at the walk |
| 12 | the corners' frame | `NuWeakRead.corner_frame` | 0 | canonical |
| 13 | sixteen words | `Tower.sixteen`, a copy of `StraightLine.sixteen_words` :1133 | 6 | cite `StraightLine.sixteen_words` |
| 14 | `Σ q² = 16/3` | `Whole.charge_sq` :79, **on a hand table** | 0 by code; `Locks.sixteen_charge_sq`, `Forced.squared_charge.1` with `dark_ratio_and_neutron` on two other encodings | see 3.2 |
| 15 | 36 wells | `ConeCount.count_36` | 0 | canonical |
| 16 | `-4 + 4/9 = -32/9` | `KeptLeak.kept_W_one` :132 | `coefficient`'s first conjunct (`-80/9 + 8 - 8/3`), `Locks.price_coefficient` (`2^5/3^2`) | three arithmetic routes to `32/9` |
| 17, 18 | `(3/2)(32/9) = 16/3`; `/(24π²) = 2/(9π²)` | `EndToEndShort.coefficient` | 0 | arithmetic |
| 19 | the price's form | `EndToEndShort.price_form` | 0 | arithmetic |
| 20-22 | the rule's three masses | `Locks.rule_lightest`, `rule_second`, `rule_third` | 3, 3, 4 (`EndToEnd.link_nu_rows`, `NuCount.four_light`, `NuPass.both_members_massive`, `NuMember.third_with`) | evaluations of `Locks.ruleMass`; `ReadTurnRule.rule_turn` is the general form |
| 23, 24 | gap ratio bounds | `Locks.gapRatio_bounds` :213 | 6 each | canonical |
| 25, 26 | the kernel's read | `NuThirdRead.takes_with rows` | 0 | `Rows` input |
| 27 | `4π / g² = 8π` | `EndToEnd.force_coupling ruled .2.1` | 2 | **from `Ruled.act_fills` by `ForceWholeJoin.chain_first_order`** |
| 28 | `e² = 3/16` | `EndToEnd.light_coupling ruled .1` | 2 | **from `Ruled.light_whole` and conjunct 14 by `ForceWhole.light_whole`** |
| 29 | `Step11` | `StraightLine.step11_cell_and_two_portions` :2025 | 5 | canonical |
| 30-32 | fill deficit `1, 2/3, 1/3` | `EndToEnd.fill_ruled ruled` | 1 | **from `Ruled.fill_is_record` and conjunct 9 (`Step3`) by `EndToEnd.write_rule`** |

**Conjuncts that restate others of the chain:**
- 8 restates 6 through 7;
- 3 follows from 2;
- 28 is 14 plus a ruled field;
- 30 to 32 are 9 plus a ruled field.

**Conjuncts stated in five or more other theorems:** 1, 4, 9, 13, 23, 24 and 29.

## 3. The clusters that matter to the chain, by reading

### 3.1 The thirds
- **Most general:** `StraightLine.Step3` / `step3_thirds` :681. For every `k` with `Phi k ≠ 0`, the orbit's shares are
  `0, 1/3, 2/3, 1` at places `0, 5, 10, 15`, and the three colours make a whole.
- **Corollaries:**
  - `Forced.corner_thirds` :110 (at `corner n`), and `corner_thirds_seven` :130 (restates it);
  - `EndToEnd.write_rule` :508 (`written k t` is `orbitShare k (5 t)`), `massive_writes_thirds` :899 and
    `write_rule_at_corners` :522;
  - `fill_ruled` (through the ruled `fill_is_record`).
- **Look alike, differ:**
  - `RipplesWrite.thirds_make_beat` :42 is `1/3 + 1/3 + 1/3 = 1`, arithmetic with no walk in it.
  - `ReadStack.kept_three_thirds` :55 is the reader's turn (`3 · π/12 = π/4`, overlap `0`), a different object. Its
    general form is `ReadWidth.record_overlap` :35 with `ReadStack.turn_step` :37 / `kept_stack` :50.
  - `ThirdShare.copy_holds_third` is the copies' share.
  - `NuThirdRead.three_turns` :29 is `kept_three_thirds.1`.
- **DRY:**
  - The charge thirds: cite `step3_thirds` once; `write_rule`, `corner_thirds` and the fill are its evidence.
  - The read's thirds: cite `record_overlap` and `turn_step`; `quarter_turn`, `kept_three_thirds` and `kept_stack`
    are corollaries.
  - `thirds_make_beat` is arithmetic.

### 3.2 The sixteen and `16/3`
- **Three encodings:**
  - the walk's words, `Forced` (`Word`, `Allowed`, `charge6`): `squared_charge.1` (`Σ charge6² = 192`, so `192/36`)
    and `dark_ratio_and_neutron` (`192/36 = 16/3`);
  - the hand table `Locks.sixteen`: `sixteen_charge_sq` :156;
  - the hand table with isospin `Whole.sixteenIso`: `charge_sq` :79.
- **Links:**
  - `Whole.same_words` (`sixteenIso` is `Locks.sixteen` row for row);
  - `Forced.locks_table_is_the_walks` :392 and `sixteen_encodings_agree` :488 (`Locks.sixteen` is the walk's words).
- **Most general:** `Forced.squared_charge` on the walk's own words. `Forced.squared_charge_group_read` :404 gives the
  same `192` read as groups at every momentum that turns.
- **The chain cites the hand table** (`Whole.charge_sq`), whose tie to the walk is two link theorems away.
- **Count:** `StraightLine.sixteen_words` :1133 (`card {w // Allowed w} = 16`) is canonical. `Locks.sixteen_words`
  :153 counts the hand table, and `Tower.sixteen` is a copy.
- **DRY:** one theorem on the walk's words, `card = 16` and `Σ q² = 16/3`, with `Whole.charge_sq` and
  `Locks.sixteen_charge_sq` as its evidence through `same_words` and `locks_table_is_the_walks`. `light_whole` needs
  `Whole.sumOver`, so that link is cited once there.

### 3.3 The speed bound
Two different facts, which look alike:
- **`Step1`** (:410): the light cone of the walk's run. Any spin rule moves values at most one cell a frame, and the
  mover is carried exactly one. It is exact and holds for every rule.
- **`OffsetWalk.speed_bound`** :139: the group velocity of `cos ω = Π cos k_a` is at most one where
  `(Π cos k)² ≠ 1`. It holds for the walk's dispersion, with a hypothesis.

The corollaries:
- `StraightLine.walk_speed_le_one` :1586 restates `speed_bound` in `vel` form;
- `Tower.walk_speed` and `Tower.never_faster_than_one` restate those two.

Neither fact implies the other in Lean. **DRY:** two canonical theorems, `step1_one_cell_per_frame` (the top speed) and
`OffsetWalk.speed_bound` (nothing outruns it), with the `StraightLine` and `Tower` statements as copies.

### 3.4 The price's arithmetic
- **Three routes to `-32/9`:**
  - `KeptLeak.kept_W_one` (`-4 + 4/9`, from `kept_sums`' two sums);
  - `EndToEndShort.coefficient.1` (`-80/9 + 8 - 8/3`, the seven corners);
  - `Locks.price_coefficient` (`2^5 / 3^2 = 32/9`).
- **Then:** `coefficient.2`, `.3` and `price_form` are arithmetic on it.
- **Most general:** `KeptLeak.kept_sums` :126, the carrier's sums from the node table; `kept_W_one` is `W(1)` from them.
- **DRY:**
  - one theorem, `W(1) = -32/9`, from `kept_sums`;
  - `coefficient.1` and `price_coefficient` as its evidence (same number, other groupings);
  - the coefficient and form as one arithmetic lemma.
- **Look alike:** `KeptLeak.kept_fixed` (`W(c) = 0 iff c = 1/3`) is a different statement.

### 3.5 The rule's masses
- **Most general:** `Locks.ruleMass v = 4/(1 - v)^2`, with `ReadTurnRule.rule_turn` :34
  (`ruleMass (tan (π/4 - θ)) = turnRule θ` for every `θ`) and `NuPass.rule_is_dwell_sq` (`= (2 dwell v)^2`).
- **Evaluations:**
  - `Locks.rule_lightest/second/third`;
  - `NuMember.rule_against_third` (`12 - 6√3`);
  - `ReadTurnRule.turn_values` (the same at `θ = π/2, π/4, π/12`);
  - `EndToEndShort.rule_at_turns` (both, beside the chain).
- **Restatements:** `NuCount.four_light` (the fullest: all four, distinct), `NuPass.both_members_massive`,
  `NuMember.third_with`, `EndToEnd.link_nu_rows`.
- **Gap ratio:** `Locks.gapRatio_bounds` :213, restated in `EndToEnd.neutrino_gaps`, `end_to_end`, `NuOrder.with_table`,
  `NuThirdRead.third_read_table` and `ReadStack.stack_table`.
- **DRY:** `NuCount.four_light` as the one evaluation theorem (it contains `rule_lightest/second/third` and
  `rule_against_third`), `gapRatio_bounds` once, and the others as citations.

### 3.6 `8π` and `3/16`
- **Most general:**
  - `ForceWhole.light_whole` :214 (any `e2` whose act on the sixteen takes one whole is `3/16`);
  - `ForceWholeJoin.chain_first_order` :192 (an act that fills `log 16` has `g² = 1/2`, so `4π/g² = 8π`);
  - `ForceWhole.force_whole` :185, the isospin route to `g² = 1/2`, under a different hypothesis (the whole on `Σ t²`).
- **Corollaries:** `EndToEnd.force_coupling` and `light_coupling` (each on a `Ruled` field).
- **Look alike:** `chain_first_order` and `force_whole` reach `g² = 1/2` from different wholes. That is two derivations,
  not one restated.
- **DRY:** cite `chain_first_order` and `light_whole` with the ruled field as hypothesis.

### 3.7 The colour third, `colour a ^ 2 = 1/3`
`ClosedGroup.colour_sq` :510 and `EndToEnd.colour_third_from_turn` :636 are the same statement, proved two ways (by the
definition, and from the keystone). Keep `colour_sq`, with `colour_third_from_turn` as the evidence that the keystone
forces the axis.

## 4. A fact as a hypothesis in one theorem and proved in another

- **The ruled whole and the proved sum.** `Ruled.light_whole` (`Σ e² q² = 1`) is a ruled field, and `Whole.charge_sq`
  proves `Σ q² = 16/3`. Together they force `e² = 3/16`, so the field is equivalent to `lightCoupling = 3/16`.
  `Ruled.light_whole_every_scale` is the same form at every scale above the breaking; with `lightAt v μ` it carries the
  same principle a second time. Likewise `act_fills` and `force_whole_every_scale`, the cell's form and the every-scale
  form of one principle. **Two `Ruled` principles carried twice.**
- **The fill.** `Ruled.fill_is_record` asks `∃ k, Phi k ≠ 0 ∧ fillDeficit t = 1 - orbitShare k (5 t)`. The values come
  from `step3_thirds`. Ruled is only the identification "the deficit is what the group wrote". The thirds are proved.
- **`Phi k ≠ 0`** enters as a hypothesis in `Step3`, `write_rule`, `charge_is_read_place` and `squared_charge_group_read`.
  At the corners it is discharged by `Forced.corner_turns` with `pis_ne_zero_of_ne`, which `corner_thirds_seven`,
  `write_rule_at_corners` and `corners_massive` already do.
- **`hP : Phi (grid8 j) ≠ 0`** in `HeldPatterns.grid8_share_quadratic` is discharged by `held_Phi_ne_zero` (done in
  `held_share_quadratic`).
- **`hg : ∀ i, g i ≠ 0`** in eleven `LinkRead` and `ForceWholeJoin` theorems is discharged by `LinkRead.ne_zero_of_unit`
  for unit `g`.
- **Measured numbers entered twice**, as a structure field and as a bare literal in a theorem:

| number | field | literal in |
|---|---|---|
| `2.099e-9` | `Measured.amplitude` | `RipplesEpoch.epoch_window`'s hypothesis `hA`; `DerivedBars` |
| `0.5129` | `EngineRead.nu` | `RipplesEpoch.hand_at_epoch_number`, `EndToEnd.hand_two_rows`, `HandEpoch.fails_below_meeting`, `DerivedBars.nu` |
| `127.95` | `Measured.alphaInvMZ` | `HandEpoch.fails_below_meeting` and its neighbours, `EndToEnd` :1465, :1487, :1647 |
| HAND-6's six prices | `EngineRead.dGamma*`, `dF*` | `EndToEnd.dLo`, `dHi`, `dOne` (:407-409) |
| `0.0213699295377` | `EngineRead.x0`, `dF1` | `EndToEnd.x0LightShare` :1324, `HandEpoch` |
| `2.2404` | `Measured.rhoQ` | `NuMember.m1`, `GaugeCarryPaid.meeting_scale` |
| `174.10`, `1.22089e19` | `Measured.vu`, `planck` | `GaugeCarryPaid.meeting_scale` |
| `796.62`, `7.83e15` | `EngineRead.partnerScale`, `wallScale` | `PartnerBreak.wall_twist`, `ProtonWall` |
| `1.88e-4` | `EngineRead.ctTurn` | `EndToEnd.hand_two_rows` |

Each literal theorem is the field's statement with the field substituted. Stated on the structure, each becomes one
statement about the field.

## 5. The input structures, and which conclusions of `short_chain` need which field

| structure (file:line) | fields | used by `short_chain` |
|---|---|---|
| `EndToEnd.Ruled` (EndToEnd.lean:277) | `actAngle`, `act_fills` | 27 |
| | `lightCoupling`, `light_whole` | 28 |
| | `fillDeficit`, `fill_is_record` | 30-32 |
| | `holderAcross`, `holder_span`, `forceAt`, `brokenAt`, `force_whole_every_scale`, `lightAt`, `light_whole_every_scale`, `legYukawa`, `soft_hold` | none |
| `NuThirdRead.Rows` (NuThirdRead.lean:51) | `deltaT`, `barT`, `deltaW`, `barW` and their four `_value` fields | 25, 26 |
| `EndToEnd.Measured` (:321) | `lnK1`, `rhoQ`, `vu`, `planck`, `pivotY`, `amplitude`, `epoch`, `alphaInvMZ`, each with its value or window | none |
| `EndToEnd.EngineRead` (:357) | `x0`, HAND-6's six prices, `nu`, `hH0`, `ctTurn`, `partnerScale`, `wallScale`, each with `_value` | none |
| `EndToEnd.Owed m e` (:464) | `weakRead`, `weak_light`, `m1`, `m1_link`, `strength`, `share`, `share_range`, `last_write_whole` | none |

The other 26 conjuncts need no input.

## 6. Proposed shape (a proposal for the research lead, not written into `EndToEndShort.lean`)

**In words.**
- The chain is restated once, with three inputs. Every conclusion names which inputs it needs.
- **What the walk's definition gives with no input** is a `Prop` structure, `WalkGives`. It carries one field per forced
  fact, each the canonical theorem of section 3:
  - `Step1`, the corner line, `Step2`, the three copies;
  - `record_overlap` with `turn_step`, `Step3`, the kept leak and CPT;
  - the corners' frame, the walk's sixteen with `Σ q² = 16/3`, the 36 wells;
  - `W(1) = -32/9`, the rule's evaluations, the gap ratio, `Step11`.
- **`Identifications`** names each physical reading the chain uses: "one cell a frame is the top speed", "the walk's
  allowed words are one generation", "a word's charge is `charge6 / 6`", "light's coupling is the chance per squared
  charge of its act", "the fill deficit is what the group wrote". Each is a named field whose body is a definitional
  equation. The chain's conclusions are stated about the named physical quantities, and the walk's theorems are
  transported through them.
- **`Measured`** carries each read with its record: `Rows` (link 6), and, for the long chain, `EndToEnd.Measured` and
  `EngineRead` merged with each bare literal above replaced by its field.
- **`Ruled`** carries each principle once. In the short chain that is the cell's forms (`act_fills`, `light_whole`).
  In the long chain it is the every-scale forms alone, and the cell's forms become their instance at the cell, a
  theorem. `fill_is_record` moves to `Identifications`: it names a reading ("the deficit is what the group wrote"),
  and its values are proved by `Step3`.

**As a Lean signature. UNCHECKED: no proofs, not compiled; a shape for the lead.**

```lean
namespace CIRISHolon.Chain

/-- What the walk's definition gives, with no input. Each field is a canonical theorem (section 3). -/
structure WalkGives : Prop where
  top_speed      : StraightLine.Step1
  corner_line    : ∀ r : Fin 3, CubeWalk.pos (5 * r.val + 5) = CubeWalk.pos (5 * r.val) + fun _ => 2
  beat           : StraightLine.Step2
  three_copies   : ∀ (q₁ q₂ q₃ : ℤ) (j : Fin 3), Drive.frame Drive.walkTurn (q₁ + j * 32) (q₂ + j * 32) (q₃ + j * 32)
                     = Drive.frame Drive.walkTurn q₁ q₂ q₃
  read_overlap   : ∀ θ : ℝ, ReadWidth.overlap (ReadWidth.record θ 1) (ReadWidth.record θ (-1)) = Real.cos (2 * θ)
  read_stacks    : ∀ (θ θ' a : ℝ), a ^ 2 = 1 → ReadStack.turnBy θ a (ReadWidth.record θ' a) = ReadWidth.record (θ + θ') a
  thirds         : StraightLine.Step3
  kept_leak      : ∀ (n x : Fin 3 → ℝ), KeptLeak.dot n n = 1 →
                     (KeptLeak.dot x x - KeptLeak.dot n x ^ 2 = 0 ↔ x = fun i => KeptLeak.dot n x * n i)
  cpt            : ∀ θ : ℝ, WalkCPT.cpt (WalkCPT.readOp ClosedGroup.colour ClosedGroup.colour_unit θ * WalkCPT.travelOp)⁻¹
                     = WalkCPT.travelOp * WalkCPT.readOp ClosedGroup.colour ClosedGroup.colour_unit θ
  corners        : ∀ s : Forced.State, NuWeakRead.walkOf (NuWeakRead.kCorner s) (StraightLine.frame 0)
                     = ⟨NuWeakRead.cornerSign s, 0, 0, 0⟩
  sixteen        : Fintype.card {w : StraightLine.Word // StraightLine.Allowed w} = 16
  sixteen_sq     : (∑ w ∈ Finset.univ.filter (fun w => StraightLine.Allowed w), Forced.charge6 w ^ 2 : ℚ) / 36 = 16 / 3
  wells          : ∑ i : Fin 10, ConeCount.count i = 36
  kept_weight    : (-4 * 1 + 4 / (9 * 1) : ℚ) = -32 / 9
  rule           : Locks.ruleMass (-1) = 1 ∧ Locks.ruleMass 0 = 4 ∧ Locks.ruleMass (1 / Real.sqrt 3) = 12 + 6 * Real.sqrt 3
  gap_ratio      : 33.36 < Locks.gapRatio ∧ Locks.gapRatio < 33.362
  cell           : StraightLine.Step11

/-- Each physical reading the chain uses, named. -/
structure Identifications where
  charge         : StraightLine.Word → ℚ
  charge_is      : ∀ w, charge w = (Forced.charge6 w : ℚ) / 6
  generation     : Finset StraightLine.Word
  generation_is  : generation = Finset.univ.filter (fun w => StraightLine.Allowed w)
  lightCoupling  : ℚ               -- light's act takes each word with chance `lightCoupling * q^2`
  fillDeficit    : ℕ → ℝ
  fill_is_written : ∃ k : StraightLine.Axis → ℝ, StraightLine.Phi k ≠ 0 ∧ ∀ t, fillDeficit t = 1 - StraightLine.orbitShare k (5 * t)

/-- Each read, with its record. -/
structure Measured where
  rows           : NuThirdRead.Rows

/-- Each ruled principle, once. -/
structure Ruled (I : Identifications) where
  actAngle       : ℝ
  act_fills      : (8 * (ForceWhole.coupling ClosedGroup.colour 0 actAngle / 4)) * Real.log 16 = Real.log 16
                   -- the cell's instance of the whole at every scale; the long chain carries the every-scale form instead
  light_whole    : Whole.sumOver (fun q _ => I.lightCoupling * (q * q)) = 1

/-- The chain, each thing once. Conclusions by input:
    `WalkGives` needs none; `8π` needs `Ruled.act_fills`; `3/16` needs `Ruled.light_whole` and `sixteen_sq`;
    the fill needs `Identifications.fill_is_written` and `thirds`; the kernel's read needs `Measured.rows`. -/
theorem chain (I : Identifications) (M : Measured) (R : Ruled I) :
    WalkGives ∧
    (4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 R.actAngle = 8 * Real.pi) ∧
    I.lightCoupling = 3 / 16 ∧
    (I.fillDeficit 0 = 1 ∧ I.fillDeficit 1 = 2 / 3 ∧ I.fillDeficit 2 = 1 / 3) ∧
    (M.rows.deltaT < -M.rows.barT ∧ M.rows.deltaW < -M.rows.barW)

end CIRISHolon.Chain
```

Light's identification (its act's chance per squared charge is `lightCoupling`) enters only through
`Ruled.light_whole`'s form, as in the record; stating it as its own field is the lead's choice. In this shape the arithmetic beside
link 5 (`coefficient`, `price_form`) and `rule_at_turns` stay beside the chain as they are now.
