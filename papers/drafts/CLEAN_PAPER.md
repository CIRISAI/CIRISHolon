# One walk: the object, its constants, and what they are named

*Draft for the research lead, 2026-12-19. Not posted, not registered, no DOI. Branch `docs/clean-paper`.*

**Abstract.** We define one object: a reversible walk on a grid of cells, built from steps of half a cell, five steps to
a frame and three frames to a beat, with a two-state reader turned by each frame's read and kept across the beat, and
words of five bits under one parity. From the definitions alone Lean proves 24 links: a top speed of one cell a frame,
a frame that repeats every 32 cells, three copies of every word, thirds that make a whole bit only on one kept reader,
sixteen allowed words with squared charge `16/3`, 36 wells, 4 consistent gauge groups of 132, the locks `1`, `4` and
`12 + 6 sqrt 3`, the cell and its two portions, the factor 27 and the kept reader's leak. Beside the chain, Lean
proves the local state of a cell of up to three walkers: on a three-site ring model the kept reader is needed. One link is read on the kernel.
Three values are ruled. Twelve physical readings name these objects as light's speed, electric charge, antimatter, one
generation, the price's coefficient, the three families, the neutrino masses, the nodes, the unified coupling, the
forced reader, the lepton doublet and light's band. Five legs of the record are proved and identified today, on top
speed, one generation and antimatter's step order. SO(10) is checked: the sixteen is the known code, the charges
leave 2,592 matchings, and the parity is the frame's cosine sign. Every other reading is open, each with its test and
its owner task. The walk predicts: the ratio of the two neutrino mass gaps is `33.3610` with no input, frozen
before the measurement that decides it; the ordering is normal; the proton is stable at tree level; no primordial
B-modes are seen; charge off the thirds appears only in motion; `w = -1`. Sixteen predictions are open and twelve are
compared with a measurement. The words are
the record's words, and the philological backpass says what each meant before and what it names here.

**How to read the citations.** `File.name` is the declaration `name` in `lean/CIRISHolon/File.lean`. Every file cited
is in the root import list `lean/CIRISHolon.lean`, which CI builds. No Lean build was run for this draft: each name was
found in its file by text search on `78154b6f`. The short chain is `ShortChain2.chain_core` (no hypotheses),
`chain_measured` (the kernel's rows), `chain_ruled` (the rulings) and the structure `Identifications`, grouped on one
page in `conformance/unify/END_TO_END_SHORT_2.md`. "The tool" is `tools/evidence/graph.mjs` on branch
`tools/evidence-chains` at `272e792e`, run as

```
node tools/evidence/graph.mjs --chain2 --tree main=/Users/macmini/CIRISHolon-wt/clean-paper \
  --plan-tree /Users/macmini/CIRISHolon-wt/gantt-m4 --no-write
```

with `--milestones` or `--stage NAME` in place of `--chain2`.

## 1. Define: the object

**The grid.** A site is three integers, one per direction of space, in half-cells (`StraightLine.Site`,
`StraightLine.Axis`). A cell is two half-cells on a side (`CubeWalk.oddCount`: a site with no odd coordinate is a
corner of a cell).

**The spin rule.** On each direction every value splits into a part that rides forward and a part that rides back; the
two parts are complementary projections and sum to the value (`StraightLine.Spin`, fields `up`, `dn`, `whole`).

**The step.** A step along one direction by `n` half-cells brings the forward part from `n` behind and the back part
from `n` ahead (`StraightLine.hop`). Two steps along one direction are one step of the summed size
(`StraightLine.hop_hop`).

**The frame.** A frame is five steps along the directions in the mirror order `a b c b a`, of sizes 1, 1, 2, 1, 1
half-cells (`StraightLine.frame`). Frame `r` has the directions turned `r` places (`StraightLine.frame`,
`StraightLine.turn`). The mirror order is Fillion-Gourdeau, MacLean and Laflamme's; the splitting is Strang's
(`STEELMAN.md`, "What follows from the walk"; `PRIOR_ART.md`).

**The one rule.** Everything moves by these steps (`PHILOLOGY_BACKPASS.md`, WALK). A frame gives each direction two half-cells of steps, one cell
(`CubeWalk.frame_in_cell`, last conjunct). That no pattern moves more than one cell a frame, for every spin rule, is
the first theorem (`StraightLine.Step1`; section 2, link 1).

**The beat.** A beat is three frames, the directions turned one place each frame (`StraightLine.beat`). It is fifteen
steps (`StraightLine.beat_length`). The forward piece's place after `n` of them is `CubeWalk.pos n`, and its kind of
place, corner, edge middle, face middle or body centre, is `CubeWalk.oddCount`.

**The read and the reader.** A frame is a travel and a read (`STEELMAN.md`, "The claim"). The reader is a two-state
record (`ReadWidth.record`, `Fin 2 → ℂ`). A read of angle `θ` on a branch of eigenvalue `a = ±1` leaves it at `(cos θ, -i a sin θ)`
(`ReadWidth.record`), and a further read turns it further (`ReadStack.turnBy`, `ReadStack.turn_step`). Two branches
are told apart by the overlap of their records (`ReadWidth.overlap`).

**The kept reader.** On a cell of `N` walkers, one frame is the travel on the walkers' modes and then each occupant's
read on its own reader (`LocalState.frameW`, `LocalState.readOne`, `LocalState.frameRead`). The beat is three frames
(`LocalState.beat`). The kept reader starts at one state, is carried through the whole beat and is traced out only at
its end (`LocalState.keptW`). The fresh reader is a new reader each frame, traced out after each frame
(`LocalState.freshBeatW`). The state of the walkers with every reader traced out is the retained view
(`LocalState.traceW`). The site reader, shared by the occupants of a site, is `LocalState.keptS` and
`LocalState.freshBeatS`. The read operator comes in three classes, `spin`, `walkOn` and `walkAll` (`LocalState.AClass`,
`LocalState.classA`).

**HAND-9's reader.** The engine's reader is one reader kept across the beat and turned at every hop, `pi/60` a hop,
a third of the quarter turn a frame and one whole bit a beat (`STEELMAN.md` on `docs/steelman-2026-12-19`, "The read's
reader is ruled"). A9a's class `walkAll` matches it in generator, placement and total turn and takes `pi/12` once a
frame; the cadence is A9b's (the same passage). That the reader is this one is ruled and banked until HAND-9 reads
(the same passage; identification `readerIsForced`, section 3).

**The words.** A word is five bits (`StraightLine.Word`). Three say which of the beat's three steps come before the
read, two say which beat (`STEELMAN.md`, "The claim"). The number of frames before the read is
`StraightLine.stepCount`.

**The one parity.** A word is allowed when its five bits, read as signs, have an even number of minus signs
(`StraightLine.Allowed`). On a word, six times the charge is `StraightLine.charge6`, four times the weak isospin is
`StraightLine.isospin4`, and twelve times the hypercharge is `StraightLine.hyper12`. The charge formula is the charge of
Baez and Huerta's code with each colour bit complemented (`StraightLine.charge6`, docstring).

**The corners.** A corner of the walk's zone puts each momentum at `0` or `pi` by one bit
(`Forced.corner`). The frame's cosine product is `StraightLine.frameCos`.

## 2. Derive: the constants and the dynamics

The short chain's core takes no hypotheses: 37 conjuncts on 24 links (`ShortChain2.chain_core`, `CoreProp`). Its
proof term uses only terms the old chain used or projections of named theorems of the tree
(`lean/CIRISHolon/ShortChain2.lean`, header). Nothing was lost: `ShortChain2.short_chain_of_2` gives the old
`EndToEndShort.short_chain`'s statement word for word.

### 2.1 Proved, with no input

| # | the constant or the dynamics | theorem |
|---|---|---|
| 1 | No pattern moves more than one cell a frame, after `n` frames no more than `n`, for every spin rule; the mover moves exactly one. The top speed is one cell a frame. | `StraightLine.step1_one_cell_per_frame` |
| 2 | A frame carries the forward piece one cell, corner, edge middle, face middle, body centre, face middle, edge middle, corner. | `CubeWalk.frame_in_cell` |
| 3 | The beat is fifteen steps. Turning the directions one place carries each frame to the next and the beat to itself. On the beat each direction gets four unit hops and one double hop: the three directions are alike. | `StraightLine.step2_three_frames_one_beat`, `StraightLine.beat_axes_alike` |
| 4 | The walk's frame repeats every 32 along each axis, so a step of three cells gives three copies of every word. | `ForcedThree.three_copies` |
| 5 | On the dispersion `cos ω = c₁c₂c₃` the group speed is at most one in every direction. | `OffsetWalk.speed_bound` |
| 6 | A quarter turn of the reader writes one bit. Three turns of `pi/12` are the quarter turn, on one kept reader. On a fresh reader each frame three thirds leave `(cos (pi/6))³ = 3 sqrt 3/8 ≠ 0`, and `8/27` unwritten. Thirds make the whole only on one kept reader. | `ReadWidth.quarter_turn`, `ReadStack.kept_three_thirds`, `ReadStack.fresh_three_thirds` |
| 7 | A closed group of three, read together, holds `0, 1/3, 2/3, 1` of the beat, at every momentum where the turn is nonzero. | `StraightLine.step3_thirds` |
| 8 | The kept reader's leak is zero exactly when the turned hops lie along the read's axis. | `KeptLeak.leak_zero_iff` |
| 9 | The walk's CPT map turns "travel then read" into "read then travel". | `WalkCPT.antiparticle_frame_walk` |
| 10 | The eight corners of the zone are the frame's still points. | `NuWeakRead.corner_frame` |
| 11 | One parity allows sixteen of the 32 five-bit words, `1, 3, 3, 1` by step count on each beat, every anomaly sum zero. | `StraightLine.step6_sixteen` |
| 12 | The sixteen carry summed squared charge `192/36 = 16/3`. | `Forced.squared_charge`, `Forced.dark_ratio_and_neutron` |
| 13 | The ten orbits' node counts sum to 36: the beat's 36 wells. | `ConeCount.count_36` |
| 14 | Of 132 candidate groups, 4 are consistent (SO(10) on the 16 and its conjugate, E6 on the 27 and its conjugate), and each holds a generation. | `EndToEndGroup.link_gauge_group` |
| 15 | The seven corners' exact weight is `-32/9`; with `3/2` it gives `2/(9 pi²)`; and `2/(9 pi²) ln 3 - 1/(24 pi²) = (16 ln 3 - 3)/(72 pi²)`. | `KeptLeak.kept_W_one`, `EndToEndShort.coefficient`, `EndToEndShort.price_form` |
| 16 | The rule gives `1`, `4` and `12 + 6 sqrt 3`, and a gap ratio between `33.36` and `33.362`. | `Locks.rule_lightest`, `Locks.rule_second`, `Locks.rule_third`, `Locks.gapRatio_bounds` |
| 17 | A cell `2 sqrt k` Planck lengths wide holds `k` nats, a cell two wide holds one and only that width does, and a carried core and a closed portion read together are closed. | `StraightLine.step11_cell_and_two_portions` |
| 18 | A discarded state that returns witnesses non-closure (A1). The cyclic hull is the least invariant extension and is reversible (A2). Polar links are covariant (A3). The one-body no-gos hold (A4). | `RelationalEndToEnd.relational_closure_witness`, `cyclic_invariant`, `cyclic_minimal`, `cyclic_reversible`, `polar_link_covariant`, `frame_boundary_schedule_one_class`, `stationary_mixing_requires_distinct_reductions`, `rank_one_no_CP`, `heavyDoublet_comm_det` |
| 19 | Hops 1 and 4 sit at one odd coordinate, hops 2 and 3 at two: edge middles and face middles. | `RelationalEndToEnd.interior_strata` |
| 20 | On the walk, a kick proportional to the mode is a turn. | `ForcedThree.kick_proportional_is_turn` |
| 21 | `f/(3B) · (x/D) = 9/B · (x/D)` exactly when `f = 27`: the factor 27. | `OneSpeed.exchange_forces_27` |
| 22 | One strength cannot serve both the ripples and charm over top: the light families' turn is not the hand. | `EndToEnd.hand_two_rows` |
| 23 | The read's compounded leak is zero at the origin and nowhere else, at every strength in `(0, 1]`. | `CompoundKeep.Kb_zero_iff` |
| 24 | A longitudinal link keeps the beat's spectrum. | `LinkRead.spectrum_kept` |

Taken out of the core as restatements, and cited once in `short_chain_of_2`: the three turns' overlap, `pos 15 = 6`,
the bare count of sixteen, and the squared charge on the hand table (`END_TO_END_SHORT_2.md`, section 1).

**What each theorem states, and no more.** The record lists twelve places where a link's sentence reads more than its
theorem (`END_TO_END_SHORT_2.md`, "For the strengthening pass"). Six bear on the constants above. Link 5 is the bound
for the dispersion `cos ω = c₁c₂c₃`; that this is the 1, 2, 3, 2, 1 frame's dispersion is `StraightLine`'s step 7
(item 4). Link 6's fresh-reader values are arithmetic; that they are the fresh reader's overlaps is
`ReadStack.fresh_two` (item 5). Link 14 counts the list `GaugeGroup.candidates`; that the 132 are all candidates is the
list's construction (item 6). Link 11's "of 32" is `Word`'s definition, five bits (item 8). Link 21 is an algebraic
equivalence; which side holds is the claim's reading (item 10). Link 22 carries measured numbers as literals:
`0.5129`, `1.88e-4` and `3/16 · 0.0213699295377` (item 1). Link 13 sums `ConeCount.count`, the node counts of
`NODES.md`'s ten orbits, whose algebra is outside Lean (identification `orbitsAreNodes`).

### 2.2 The local state (A9a)

A cell holds a set of up to three walkers (`LocalState.CellIdx`, `LocalState.card_cell_oneWord`). Its statistics,
labelled, fermionic or bosonic, are defined and counted (`LocalState.IndexRule`, `card_labelled`, `card_multiset`,
`card_exclusion`). Under exclusion the count is `(card C) choose N`, zero past `card C` (`LocalState.card_exclusion`).

At each of the three classes of read operator, on the walk's cell with the walk's travel, at `N = 1, 2, 3`, the kept
beat leaves the retained view different from the fresh channel (`LocalState.walker_kept_not_divisible_walk`). The same
holds for site readers (`LocalState.site_kept_not_divisible_walk`). Readers shared at a site leave the set in a state
private readers do not (`LocalState.site_walk_not_lone`). Three occupants have two states with the same pairs whose
readers hold different records (`LocalState.walker_joint_triple_sees`, `LocalState.site_joint_triple_sees`). The
per-walker beat is the lone walker's, repeated, for every travel (`LocalState.walker_walk_is_lone`). All 31 owed
statements are proved as stated, every gate green and every plant convicted
(`conformance/unify/A9A_LOCAL_STATE_RESULTS.md`, "The result"). These are existence statements at `pi/12` on a
three-site ring model, each with one witness; nothing is measured on the engine (the same section).

The independent read found a staked reason contradicted per walker at `N = 2` in the minus sector: kept gives `0` and
fresh `-27/128` on the coherence (`A9A_LOCAL_STATE_RESULTS.md`, "Finding after the independent read"). Amendment 3 proves
the corrected statements (`LocalState.walker_kept_not_divisible_minus_two`, `walker_kept_not_divisible_minus_three`,
`walker_kept_not_divisible_le`, `walker_minus_two_fine_sizes`). No rule's answer changed (the same section).

### 2.3 Read

One link is read on the kernel. At a frame's third of the bit the walk takes the third pattern that moves with the
read: NU-DOSE-1 amendment 8, `Delta_3 = -1.5537e-6` and `-5.5790e-6` against bars near `1e-13`
(`ShortChain2.chain_measured`, `NuThirdRead.takes_with`; `END_TO_END_SHORT_2.md`, section 3). No Lean theorem grounds it
beyond the carried rows (the same section). The price, `0.0205139` per unit of coupling, is a read too, in no conjunct;
its closed form is owed to PRICE-FORM-2 (the same section; `conformance/unify/LORENTZ3C_ROUTE_R.md`).

### 2.4 Ruled

Three values are ruled by the research lead, and the chain uses them as fields of `EndToEnd.Ruled`
(`ShortChain2.chain_ruled`).

| value | field | ruling, and its file |
|---|---|---|
| `4 pi / g² = 8 pi`, the share of one act | `Ruled.actAngle` with `act_fills` | holonomics, ruled 2026-12-13: a record is written whole into its cell (`conformance/unify/FORCE_WHOLE.md`; `EndToEnd.Ruled`, docstring) |
| light's coupling `3/16` | `Ruled.lightCoupling` with `light_whole` | the same ruling, on light's act over the sixteen (`ForceWhole.light_whole`; `FORCE_WHOLE.md`) |
| the first frame's fill `1, 2/3, 1/3` | `Ruled.fillDeficit` with `fill_is_record` | holonomics extended to a state's occupation, ruled 2026-12-14, "Yes holonomics covers it" (`conformance/omega/FIRST_FILL_RATE_NOTE.md`; `EndToEnd.Ruled`, docstring) |

The fill's values are link 7's thirds (`EndToEnd.fill_ruled`). `Ruled`'s other nine fields enter none of the three
(`END_TO_END_SHORT_2.md`, section 4).

## 3. Identify: the twelve readings

Each reading is a field of `ShortChain2.Identifications`. The chain neither proves nor assumes it:
`ShortChain2.short_chain_read` takes the twelve as named hypotheses and returns them beside the chain.

| field | the mathematical object | named as | the test that would confirm it | owner |
|---|---|---|---|---|
| `topSpeedIsLight` | one cell a frame (`Step1`, `OffsetWalk.speed_bound`) | the speed of light | the common cone `Zx ZE = ZB Zt` on every species, the common speed against the causal bound | B13, B14, B15b, B16 (M4) |
| `thirdsAreCharge` | the orbit's shares `1/3, 2/3` (`Step3`) | electric charge in units of the proton's | the conserved current normalised to the word charges, and its charged pole | B17a, B5, B9; A12 |
| `readFirstIsAntimatter` | the frame read before its travel (`WalkCPT.antiparticle_frame_walk`) | antimatter | the CPT map and its discarded-state witness on the interacting walk | M1 (paper III, DISC-08); A12 |
| `sixteenIsGeneration` | the sixteen allowed words (`Step6`); the 4 of 132 | one generation; the unified group | the interacting rule's sectors, the map of observables | A10, A12 |
| `cornersArePriceCoefficient` | `-32/9` with `3/2` (`KeptLeak.kept_W_one`) | the coefficient of the electron's price | PRICE-FORM-2 at `1e-6` | F1 (campaign 128) |
| `copiesAreFamilies` | the three copies (`ForcedThree.three_copies`) | the three families | what breaks rank one, the second light scale | C lane (campaign 131) |
| `ruleIsNeutrinoMasses` | `1, 4, 12 + 6 sqrt 3` (`Locks.ruleMass`) | the neutrino masses over the lightest | the rule's rows on the beat, the link `m1 = rho_Lambda^(1/4)` | C1, C19 to C21 (campaign 118) |
| `orbitsAreNodes` | `NODES.md`'s ten orbits (`ConeCount.count`) | the beat's nodes, so 36 counts its wells | the node table's algebra in Lean | B12a |
| `shareIsUnifiedCoupling` | `4 pi / g² = 8 pi` at the cell | `1 / alpha_U` | the conversion from the cell to the meeting scale | B21, B22 |
| `readerIsForced` | one reader kept across the beat, turned at every hop | the read's reader | HAND-9's read on that carrier; the carriers as hypotheses | B2, B4a |
| `originWordsAreLeptons` | the two words of the sixteen at the origin | the lepton doublet's | the carriers' reads at the origin | B4a |
| `lightInFirstBand` | the first band of the beat | light's band; the price from the beat alone | the gapless transverse pole | B8 |

Source: `ShortChain2.Identifications`, field docstrings; `END_TO_END_SHORT_2.md`, section 2.

## 4. Prove: what is proved toward each reading

**Proved and identified.** The tool marks five legs proved and identified, each a checked theorem under a reading
(`--stage identify`):

- **Top speed is light** (legs l67, l235): `StraightLine.step1_one_cell_per_frame`, `OffsetWalk.speed_bound`.
- **One generation** (l23): the forced reading gives the sixteen exactly one Standard Model generation's weak isospins
  and hypercharges, with multiplicity (`Forced.forced_is_generation`).
- **The adjoint order is antimatter's step order** (l197): `(R T)' = T' R` for every travel (`Read.read_order_adj`),
  with `WalkCPT.cpt_travel` and `Locks.antiparticle_frame`.
- **Shares by step order** (l818): `Locks.antiparticle_frame`.

Two more rest on checked theorems and carry readings. The three directions are alike on the beat
(`StraightLine.beat_axes_alike`; leg l644, grey in the graph, class theory). Of 132 groups 4 are consistent and hold a
generation, and of 65,536 second weak bits the only one giving a Standard Model generation is the forced one
(`EndToEndGroup.link_gauge_group`, `Forced.reading_forced_sm`; leg l645, thick green).

**SO(10) (A12, SO10-FORCED-1).** Every rule reads its staked answer, and each of the 10 owed statements is proved as
stated in `SO10Forced.lean` (`conformance/unify/SO10_FORCED1_RESULTS.md`, "The result"). It is a proof check of
answers seen before the freeze, not forward evidence (the same section). Three things follow.

1. The sixteen is the known code's (`SO10_FORCED1_RESULTS.md`, "The answer to the research lead", item 1). The five-bit words, the one parity and the charges are inherited from Baez and
   Huerta's and Wilczek and Zee's code, and code alone fixes the fifth bit up to complement for every one-to-one
   matching of the walk's sixteen states to the code's first four bits (`SO10Forced.prefix_independent`,
   `SO10Forced.prefix_generation_one`; `SO10_FORCED1_RESULTS.md`, "The answer to the research lead", item 1).
2. The charges leave 2,592 matchings of the `16!`: every reshuffling of states of equal charge
   (`SO10Forced.all_maps_per_state`, `SO10Forced.orbit_iff_per_state`). Each puts the fifth bit at the walk's
   quasi-energy with the record's orientation (`SO10Forced.per_state_match_in_class`). The charges do not fix the
   matching (item 3).
3. Parity is the frame's cosine sign on the record's labelling (the same section, item 2). With the states at the corner momenta, a word is
   allowed exactly when its second weak bit is the beat read against whether the frame's cosine product at its corner
   is `-1` (`Forced.forced_iff_phase`, `Forced.odd_iff_phase`). This is an identity from the definitions of `corner` and
   `frameCos`; that the states sit at the corner momenta is GENERATIONS1 N1, taken as generated (item 2).

The walk's labels keep 6 of the 1,920 symmetries of SO(10)'s Weyl group (`SO10Forced.walk_compatible_six`). The final
file differs from the draft and owed files by an added import, 13 helpers and a namespace-scoped `maxHeartbeats 0`
(`SO10_FORCED1_RESULTS.md`, "The result"); the session lead accepted the three on 2026-12-19 under the research lead's
standing approval (session record, 2026-12-19). The plan row's map from physical observables is not met: 0 of 2
clauses covered (`--milestones`, A12).

**Toward the common cone (M4).** The cone theorem with residuals is proved as staked: bounds on each species' cross,
axis, symmetry, cyclic and reflection residuals put every species' matrix within `f_s` of one `c² I` with
`c² = Z_B/Z_E` (`ConeQuant.cone_within`; `conformance/unify/B16A_CONE_WITHIN_RESULTS.md`). Each of the five bounds is
needed, four are tight, and the reflection term's largest checked ratio is `7/10` (the same file, NEED and TIGHT). The
species set is declared with two members, the charged pole and the transverse pole (`Species.species_card`), and later
poles are added as a sum with the set unedited (`Species.cone_sum_iff`; `conformance/unify/B14A_SPECIES_RESULTS.md`).
Neither pole is identified on the walk: MEMBER reads NONE-FILLED (the same file). A contact that is the identity at
every place but one, or at every pair of places but the meeting places, applied once, does not put every mode it
reaches in the driven frame's fibre (`ContactTurn.meet_frame_turn_iff`, `ContactTurn.constant_kick_iff`;
`conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md`, amendment 2's sentence). The tool counts B16a and F3a met
(`--milestones`, M4).

**Toward the forced reader.** Thirds make the whole only on one kept reader (link 6). The kept reader is needed per
walker and per site at every class (section 2.2). On HAND-9's reader the walk takes the third pattern that moves with
the read by `1.12e-3` a beat against a bar of `2.9e-12` (`conformance/unify/HOP_READ1_RESULTS.md`). With one read a
frame the seven other corners stay massless at a third of light's speed; with the read inside the frame light is the
only massless thing (`KeptLeak.leak_zero_iff`; `STEELMAN.md`, "The read's reader is ruled"). The carriers' stake is not
frozen (`--milestones`, B4a).

**Toward the rest.** Charge: every group of three holds exact thirds and no lone word holds a third, 0 of 108
(`StraightLine.Step3`, docstring; `HeldPatterns.held_no_lone_third`). The lepton doublet: the compounded leak is zero at
the origin and nowhere else (link 23), and the origin does not turn (`Forced.origin_no_turn`). Light's band: with the
gauge action allowed its own electric and magnetic terms the cone leaves `Z_B/Z_E` free
(`ContactEndToEnd.independent_stiffness`), so the gauge measurement is needed unless B7b shows the action is induced
(`STEELMAN.md`, "What follows from the walk").

**The open programme.** Each remaining reading is open with its test (section 3). The owner tasks sit on the plan's
critical chain to M4: A9a, A9b, A10, A14, A11, A6, A13a, B7b, B8, B12b, B13, B14, B16, F10c, and the next three
neither met nor run are A9b, A10, A14 (`--milestones`).

**The milestones, as the tool prints them** (`--milestones`; plan `gantt-m4` at `782a9714`, tree at `78154b6f`):

| milestone | tasks | run | met | startable now | blocked | ledger rows (PROVED, NARROWER, RUN, ABSENT, OWED) | next three on the critical chain |
|---|---|---|---|---|---|---|---|
| M1 | 5 | 0 | 0 | 3 | 2 | 28: 21, 0, 1, 6, 0 | F10a, F10b |
| M2 | 6 | 2 | 0 | 1 | 3 | 14: 6, 0, 8, 0, 0 | A9b, A10, A14 |
| M3 | 14 | 2 | 0 | 3 | 9 | 10: 8, 0, 1, 0, 1 | A9b, A10, A14 |
| M4 | 29 | 3 | 2 | 2 | 24 | 10: 8, 0, 1, 0, 1 | A9b, A10, A14 |

**The stages, as the tool counts them** (`--stage NAME`, along the route to M4):

| stage | tasks at it | legs at it | forward experiments at it |
|---|---|---|---|
| define | 15 of 54 | 2 of 91 | 11 of 42 |
| derive | 36 of 54 | 9 of 91 | 15 of 42 |
| identify | 9 of 54 | 10 of 91 | 0 of 42 |
| prove | 24 of 54 | 40 of 91 | 10 of 42 |

**M1.** Every one of the 23 Lean names papers I to III cite resolves, builds and prints the standard axioms or fewer
(`conformance/m1/M1_STANDING.md`). Of 42 computations, 38 ran twice with every rerun equal to its first pass (the same
file). III-rate's default build reproduces its record byte for byte on Linux CI, sha256 `6a828143...`; the builds
with fused multiply-add and with `libm` do not (`conformance/m1/iii_rate/CI_RUN_50491004804.log`, on `forward/m4-base`
at `dddb1863`). On arm64 macOS it gives 1184 of 1296 modes, one ulp of the platform's sine at two arguments
(`conformance/m1/M1_STANDING.md`). Owed for M1: Lean statements for six rows (DISC-01, DISC-01-outer,
DISC-02, DISC-02-count, DISC-03, DISC-04-weight) and F8's first run, CONTACT-EQUIV-1 (`M1_STANDING.md`, "Still open for M1", items 2 and 4).

## 5. Predict: what the walk says before it is measured

A prediction here is a number the walk gives that no measurement has decided, or one frozen before its
measurement. Each row gives the number, its freedom (none, or the one measured value it takes), the measurement
that decides it and the result that kills it. Sources: the frozen stakes the tool lists as unread
(`--predictions`: 23 frozen and unread, of which 3 are about nature, 13 about the instrument and 7 are sealed), `STEELMAN.md` on `docs/steelman-2026-12-19` ("Where the frame and a
smooth universe disagree", "What would end the frame", "What the locks give"), paper VI's table of results
(`papers/VI.md`), and the chain's identified rows. A sealed stake stays sealed: it is listed by its question only.

### 5.1 Open: no measurement has decided it

| prediction | number | freedom | decided by | killed by | source |
|---|---|---|---|---|---|
| ratio of the two neutrino mass gaps, normal ordering | `Dm2_31 / Dm2_21 = ((12 + 6 sqrt 3)² - 1)/15 = 33.3610` | none | the first result stating the ratio at 0.5 % or better | that result more than three sigma from `33.3610`; or an established inverted ordering | `conformance/omega/NU_GAPS1_STAKE.md`, R1, branches K, H |
| the two gaps | `Dm2_21 = 15 m1² = 7.5291e-5 eV²`, `Dm2_31 = 500.415 m1² = 2.5118e-3 eV²` | given `m1 = 2.2404` meV | each gap at the same standard, read only after R1 survives | either gap beyond three sigma | `NU_GAPS1_STAKE.md`, R2 |
| the neutrino ordering | normal | none | the ordering established | inverted | `NU_GAPS1_STAKE.md`, "Ordering" |
| the three neutrino masses and their sum | `2.24`, `8.96`, `50.17` meV; sum `61.37` meV | given `m1 = rho_Lambda^(1/4)`, the measured horizon (identification `ruleIsNeutrinoMasses`) | a fit with the measured gaps held that resolves the `2.6` meV between `61.37` and `58.75` meV | the sum outside `60.6` to `62.1` meV at 5 sigma in each of two independent combinations of data | `STEELMAN.md`, "What would end the frame", the neutrino; `papers/VI.md`, results table |
| the neutrino is its own antiparticle | Majorana | none | a measurement that tells the neutrino from its antiparticle (the record names no experiment) | a neutrino shown to differ from its antiparticle | `STEELMAN.md`, "What would end the frame", the neutrino |
| the proton | stable at tree level behind the wall | none | Hyper-Kamiokande, DUNE | a sighting of proton decay | `STEELMAN.md`, "Where the frame and a smooth universe disagree" |
| primordial gravitational waves | `r` below `1e-6` (the prediction that can be staked); the first frame's computed value is `4.8e-73`: no primordial B-modes at any reachable level | none (a hot first frame, read on the kernel, FIRST-HEAT-3) | LiteBIRD, CMB-S4 (named in the record) | a detection, against the frame's start as written | the same table; `conformance/omega/FIRST_RIPPLES_NOTE.md`, "What separates it from a smooth universe" |
| thermal gravitons and extra radiation | `0.70` K; `Delta N_eff = 0.0194` | none | the record names no measurement | the record names no kill | `END_TO_END_SHORT_2.md`, leg `l660.early_universe_row` |
| charge off the thirds | only on things in motion, at one of 27 exact shares or the mean of two or three of them | none | fractional-charge searches | a fractional charge at rest; a free particle of one colour at rest; a charge off the thirds in motion not among the shares | `STEELMAN.md`, "What would end the frame", a fractional charge |
| dark energy | `w = -1` | none | the equation of state over redshift | an evolving `w` at 5 sigma in each of two independent combinations of data (today `2.7` to `3.2` sigma) | `STEELMAN.md`, "What would end the frame", dark energy |
| dark matter | the complete sixteen, `16/3` of the baryons at every epoch; no direct-detection signal at any mass | given `eta` | direct-detection searches; the ratio at other epochs | a direct-detection signal; a ratio that changes with epoch | `STEELMAN.md`, "What the locks give" |
| the tau coupling at unification | `0.5673` or above, at tan beta near 49 | given the engine's running | a measured tau coupling at unification | a measured value that excludes `0.5673` | `STEELMAN.md`, "What would end the frame", the reader |
| the lattice's orientation | `ω(rn) = r - (S/6) r³ + O(r⁵)`, direction-dependent, `S` from the direction's components | given the cell at the Planck length | gamma-ray time of flight; lab sidereal tests; ultra-high-energy cosmic-ray thresholds | the stake expects time of flight UNCONSTRAINED at the Planck length (`ℓ* = 5.2e7 ℓ_P`) and the cosmic-ray line, not read in it, EXCLUDED or CONSTRAINED when read | `conformance/omega/FRAME_ORIENT1_STAKE.md`, sections 1, 4 |
| the three families | three copies, one heavy; second light scale in the ratios `0.064813 : 0.52621 : 1` | none (identification `copiesAreFamilies`) | TURN-ONE-2's read (campaign 131); the record names no measurement of nature | nothing in the walk breaks rank one (two families stay massless) | `STEELMAN.md`, "What would end the frame", three families; `conformance/unify/TURN_ONE2_STAKE.md` (frozen, not read) |
| the price of light's speed, from the beat alone | `(16 ln 3 - 3)/(72 pi²) = 0.0205144`; read `0.0205139` | none (identification `lightInFirstBand`) | PRICE-FORM-2 at `1e-6` | NOT-32/9: the coefficient more than twice its error from `32/9` | `conformance/unify/PRICE_FORM2_STAKE.md`, branches 3, 4 |
| superpartners | near `0.8` to `2.8` TeV, tan beta near 49 | given `alpha_em` | collider searches (the record names none) | shared with a smooth SO(10); not a test between frames | `STEELMAN.md`, "Where the frame and a smooth universe disagree" |

Sealed, by question only (`--predictions`): BELL-1, how non-local is the walk, in correlation and in reach;
RIPPLES-1, which state at the walk's first frame carries the large-scale scalar spectrum, and with what slope;
RIPPLES-2, the ladder of ripples a tripling turn gives; RIPPLES-3, the ladder under the doubling history the walk can
carry; WORD-COST-1, -2, -3, the cost of a word and of a closed set.

The tool's other 12 unread frozen stakes (`--predictions`) are, besides the four in the table above (FRAME-ORIENT-1,
NU-GAPS-1, PRICE-FORM-2, TURN-ONE-2) and the 7 sealed, predictions about the walk and the kernel, each with its own
branches: HELD-READS-2, READ-1, BANDPRICE-DIAL-1, CELL1B, CELL-BEAT-3, HAND-3, JOIN-RATE-2, LORENTZ-3D, WEAK-1,
WEAK-1B, WORLDS-CENSUS-1 and KBENCH-1. Not frozen, so not counted: the tool lists nine stakes whose heads say draft or
not frozen with no act of freezing (A9a, A9b-1, CARRY-CONTENT-1, HAND-7, HAND-CARRIER-1 LINE-C2, HAND-LADDER-1,
LORENTZ-3B, RIPPLES-SIZE-1, TRACE-FRAME-1); they are drafts, not predictions.

### 5.2 Compared with a measurement

| prediction | number | freedom | measured | as the record scores it | source |
|---|---|---|---|---|---|
| ratio of the neutrino gaps | `33.3610` | none | `33.45 +- 0.64` (JUNO; earlier, NuFIT 6.1 `33.32 +- 0.90`) | branch C: consistent, earns nothing below 0.5 % precision | `NU_GAPS1_STAKE.md`, R1; `conformance/unify/COSMOLOGY_THRESHOLDS_RULINGS.md` line 58 |
| the two gaps | `7.529e-5`, `2.5118e-3 eV²` | given `m1` | `7.49 +- 0.19`, `2.513 +- 0.020` | found after the data: both fits count as zero | `NU_GAPS1_STAKE.md`, "What was already seen" |
| dark matter over baryons | `16/3 = 5.333` | none | `5.364 +- 0.065` | pull `-0.47` (run on the walk, `5.3333`) | `conformance/unify/WORD_COST_RESULTS.md`; `STEELMAN.md`, locks |
| the background universe from `eta` alone | baryons `0.02232`, dark `0.11905`, matter `0.14137`, equality `1 + z = 3379` | given `eta = 6.10e-10` | `0.02237(15)`, `0.1200(12)`, `0.1430(11)`, `3402(26)` | worked by hand after the measurement | `conformance/unify/TABLE_ROWS1_NOTE.md`; `STEELMAN.md`, locks |
| the frame's cosmology as one point | 13 survey distances | none | the survey's distances | `p = 0.153` | `conformance/unify/COSMO_POINT1_RESULTS.md` |
| one coupling | `sin² theta_W = 0.23165`, `alpha_s = 0.11793` | given `alpha_em` at the meeting scale | `0.2312`; `0.1180 +- 0.0009` | engine two-loop run, after the measurement | `conformance/unify/TABLE_ROWS2_RESULTS.md` |
| the Higgs | `111.6` to `128.5` GeV over 3,851 spectra; 772 within error | given the partner spectrum | `125.25` GeV | inside the range | `conformance/unify/HIGGS2_RESULTS.md` |
| the ripples' tilt | `n_s = 0.9688` (`0.9680` bare) | none | `0.9649 +- 0.0042` | inside the measured range | `RipplesTilt.window_ns`; `papers/VI.md`, results table |
| the cell | `4 sqrt(ln 2)/3 = 1.110` Planck lengths | none | `1.08` to `1.24` | inside the measured range (proved, `ClosedGroup.lean`) | `conformance/unify/CLOSED_GROUP.md` |
| dark energy's share today | `(n/N)² = 0.685` | given the horizon `N` in cells | `0.6849` | equal at the quoted digits | `StraightLine.Step11`, docstring; `conformance/omega/FRAME_DERIVE1_RESULTS.md` |
| the join at rank one | `104.6` GeV Dirac mass | none (staked) | the join, on the walk's fixed point | missed: RJ-MISS-HIGH; `181.0` GeV closes it, a factor `1.731`, paid as `sqrt 3` by ruling | `conformance/unify/RANK_JOIN1_RESULTS.md`; `STEELMAN.md`, three families |
| the top at the join | THIRD-JOIN-1's top line, `y_U = 1/sqrt 3` | given the ruled coupling | the top mass | T-MET; its join line read J-WIDE | `conformance/unify/THIRD_JOIN1_RESULTS.md` |

The neutrino ratio is the one prediction on the record frozen before the measurement that decides it
(`NU_GAPS1_STAKE.md`, title). Every other row of 5.2 was compared after the measurement was known.

## 6. Explain: why these words

The words are the record's. `PHILOLOGY_BACKPASS.md` gives each its old sense, what it names here, and a verdict: KEEP,
GLOSS or AMEND.

| word | what it meant before | what it names here | verdict |
|---|---|---|---|
| walk | Old English *wealcan*, to roll; by 1200, to go on foot; Pearson's random walk (1905); the quantum walk of Aharonov, Davidovich and Zagury (1993) | everything moves by steps, one cell at a time | KEEP |
| frame | Old English *framian*, to make headway; a structure that holds a thing together | one step forward of everything, a travel and a read | KEEP |
| beat | Old English *bēatan*, to strike; the stroke that marks time in music | three frames, the long step falling on each direction once | AMEND: the frame is the step, three steps make the beat |
| hop | Old English *hoppian*, to spring | one conditional shift of the walk | KEEP |
| step | Old English *stæpe*, a pace | a frame is five steps, a beat fifteen | AMEND: "sub-step" becomes "step" on plain pages |
| turn | Latin *tornare*, to round off on a lathe | the three directions moved one place | KEEP |
| mirror | Latin *mirari*, to look at | the frame's steps, 1, 2, 3, 2, 1, are their own mirror image | KEEP |
| speed | Old English *spēd*, success, getting on well | the top speed is one cell per frame | KEEP |
| bound | Old French *bodne*, a boundary stone | nothing passes one cell per frame | KEEP |
| read | Old English *rǣdan*, to counsel, to solve; Latin *legere*, to gather | a meeting between a thing and what it sits in | GLOSS: "things read each other" |
| keep | Late Old English *cēpan*, to seize, to hold; the innermost tower of a castle | what a read leaves whole along its axis | AMEND: `e` is the read's keep, not its strength |
| reader | Old English *rǣdere*, one who reads | the one that reads and the one being read: the kept two-state bit, turned by the same read that turns the thing it reads; kept across the beat | KEEP: things read each other |
| axis | Latin *axis*, the axle a wheel turns on | the one direction a read leaves alone | KEEP |
| travel | Old French *travailler*, to toil | the half of the frame in which a thing works its way outward | KEEP |
| third | Old English *þridda*, one part of three alike | one frame of the three before the read | KEEP |
| charge | Late Latin *carricare*, to load a cart | where in the beat a thing is read | KEEP, as the frame's reading |
| colour | Latin *color*, the surface a thing shows | which phase of the beat a quark rides | GLOSS |
| phase | Greek *phasis*, a showing; a face of the Moon | one of the three faces the beat shows in turn | GLOSS: "a phase of the beat" |
| sequence | Latin *sequi*, to follow | the order of the three phases; matter one order, antimatter the other | GLOSS: "the same three frames, read in the other order" |
| antimatter | Greek *anti*, against, and matter; Schuster (1898), Dirac (1928) | the frame read before its travel, `(R T)' = T' R` | GLOSS: the other order, never "negative matter" or "the mirror image" |
| parity | Latin *paritas*, equality; evenness of a number; Wigner's left-right exchange (1927) | an even number of minus signs among a word's five bits | GLOSS: the count's evenness, never the mirror |
| generation | Latin *generatio*, a begetting; one step of descent | the sixteen allowed words, one Standard Model set | GLOSS: "one set of sixteen" |
| copy | Latin *copia*, plenty; a transcript | the walk placed again on each of three classes of sites | KEEP |
| family | Latin *familia*, the household | the three copies, read as nature's three families | GLOSS: "the three copies" until the reading is read |
| gauge | Old North French *gauge*, a measuring rod; Weyl (1918) | the group of the rules: 4 of 132 candidates are consistent | GLOSS: say which sense |
| well | Old English *wella*, a spring; a hollow a thing falls into | a node: eight on a frame, 36 on the beat | GLOSS: "a well is a node" |
| word | five bits | three say which phases come before the read, two which beat; the code is Baez and Huerta's and Wilczek and Zee's | KEEP, with the credit |
| bit | a piece bitten off; Tukey's binary digit (1947), Shannon's unit (1948) | one difference | GLOSS: "a difference, not a thing stored" |
| cell | Latin *cella*, a small room; Hooke's rooms in cork (1665) | the smallest place | KEEP |
| node | Latin *nodus*, a knot | a momentum where the walk's gap closes: eight on a frame, 36 on the beat | KEEP, off the plain pages |
| price | Latin *pretium*, worth | what an interacting particle pays in speed, `0.0205` per unit of coupling | KEEP |
| return | Old French *retorner*, to turn back | a pattern again exactly what it was | KEEP |
| light, matter | *materia*, timber, building stuff | matter is what turns around and is read; light is what goes on unread | KEEP |
| record | Latin *recordari*, to bring back to the heart | what is kept and can be brought back | KEEP |
| adjoint | Latin *adiungere*, to join to | the read run backward | KEEP, in the papers |
| class | Latin *classis*, the divisions of the Roman people | every read over all axes and keeps, one kind of operation | GLOSS |
| holon | Koestler (1967), Greek *holos*, whole | a whole that is also a part | KEEP |

Source: `PHILOLOGY_BACKPASS.md`, "The words of the ground" (read, reader), "The words of the walk", "The words of the
beat" (antimatter, parity, generation, copy, family, gauge), "The standing words" (well). The three-phase picture is the backpass's: three phases a third of a turn apart are three frames with
the directions turned, a balanced load is one of each colour, and swapping two wires is the beat read backward
(`PHILOLOGY_BACKPASS.md`, "The picture at the centre: three phases"). The picture says nothing about the speed of light
(the same section).
