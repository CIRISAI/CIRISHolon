# What breaks rank one: the record, and the smallest decisive run next

2026-12-13. A read-only survey for campaigns 131, 135, 118 and 88. Main is at `8f2bb690` (worktree `wt-pa`). Every
claim below cites a file that was opened. Nothing was run except the arithmetic in section 5, done on numbers
printed in `MIRROR1_RESULTS.md`, and that arithmetic counts zero because it was done after the read.

Paths are relative to the repository root on main unless a worktree is named.

## 1. What is proved

**Three copies and one read (floor 7).**

- `ForcedThree.frame_spans_three_cells`: a frame's hops total six half-cells, three cells along colour's axis.
- `ForcedThree.tripled_is_driven`: the walk with every hop three times as long is the driven frame at setting three.
- `ForcedThree.three_copies`, `step_three_is_the_walk_on_a_class`, `classPlace_injective`,
  `every_site_in_a_class`: each of three classes of sites carries an exact copy of the walk, and the three cover
  every site once.
- `ForcedThree.kick_proportional_is_turn`: a contact turns the walk to setting `m` exactly when its kick is
  `d = (m - 1) k`, proportional to the mode.
- `OneClass.one_class_read`, `one_class_the_read`: a read on sites of one class leaves every state on the other two
  classes exactly as it was, for every axis and keep: rates `(Gamma, 0, 0)`.
- `OneClass.plane_in_one_class`, `plane_in_one_class_from_frame`: the read plane's doubled offsets are
  `0, 3, 6, 12, 15`, rising by `18` a frame, so the plane stays in one class at every place and beat.
- `Locks.rate_rank_one`: on the read's class `l` the rate matrix `(Gamma/3) omega^(l(a-b))` has rank exactly one
  for every `l` and every `Gamma != 0`. `Locks.rate_class_vector`: its one nonzero rate is `Gamma`, on the class
  vector. `Locks.rate_zero`: on the read's own class it is `Gamma/3` times the all-ones matrix.
- `Tower.three_families`, `Tower.rank_one_every_class`: floor 7 and 7b, assembled from the above.
- `ThirdShare.copy_holds_third`, `thirds_make_whole`, `entries_alike`: each copy alone gives `Gamma / 3`, the three
  thirds add to `Gamma`, every entry has squared size `|Gamma|^2 / 9`. `third_coupling`, `whole_over_copy`: one
  copy's coupling is the whole's over `sqrt 3` (`1.7320 < sqrt 3 < 1.7321`, `root_three_window`).

**Six copies (the parity).**

- `SixCopies.six_is_three_and_two`: keeping `s mod 6` is keeping the class and the parity.
- `SixCopies.class_is_two_sectors`, `two_sectors_opposite_parity`, `class_one_even_one_odd`: a class is two
  sectors of opposite parity.
- `SixCopies.half_step_keeps_class_flips_parity`: a half-step moves three half-cells, keeps the class, flips the
  parity.
- `SixCopies.odd_places`: the sum is odd after steps 1, 4, 6, 9, 11, 14; `word_places_even`: places 0, 5, 10 are
  even.
- `SixCopies.half_step_keeps_offset`, `on_front_stays_on_front`, `off_front_stays_off_front`: a site's sector
  counted from the front is kept through a half-step.
- `SixCopies.off_three_changes_class`: a hop that is not a multiple of three half-cells changes the class, the one
  thing that moves weight between classes.
- `SixCopies.class_half`, `plane_in_one_sector`, `unread_half_untouched`: a class vector has half its weight on
  each sector; a plane sits in one sector; a read on one sector leaves the other half alone.

**The mirror.**

- `MirrorKeeps.walk_keeps_odd`, `read_blind_to_odd`, `beats_keep_odd`, `read_never_reaches_odd`: with a beat that
  commutes with the mirror and a read whose class the mirror fixes, a mirror-odd vector is never worn, at any order.
- `MirrorKeeps.even_part_misses_odd`, `odd_part_misses_even`, `reach_splits`, `even_split_commutes`,
  `odd_split_anticommutes`: a breaking that keeps the mirror gives mass to the mirror-even light copies only; the
  mirror-odd copies take mass from the part that breaks the mirror.
- `MirrorSpin.odd_reach`, `odd_unreached_iff`: with spin, the read reaches the odd vector of copies `j, -j` by
  `psi (u - v)`, the difference of the two spin vectors; it is unread exactly when the plane reads them alike.
- `MirrorSpin.mirror_fixes_read_iff`: the mirror fixes the read's class exactly when `psi . sigma = psi`.
- `MirrorSpin.reach_of_copy`, `worn_of_copy`, `second_is_four_times_first`: when copy `c`'s spin vectors stand `c`
  times one difference apart, the worn weight is `c^2` times: the second pair at 4 times the first.
- `MirrorFamilies.mirror_swaps_light_classes`, `mirror_fixes_heavy_class_only`: the mirror keeps class 0 and
  exchanges classes 1 and 2. `odd_misses_heavy_class`, `odd_is_class_difference`, `odd_determined_by_two`,
  `even_is_class_sum`: the odd pair is the difference of the two light families, once at each parity (2
  dimensions); the even vectors are their sum and the heavy class.
- `TurnBranch` (11 theorems, cited by `conformance/unify/TURN_BRANCH.md`): `halfturn_keeps_turned_walk`,
  `centred_windows_odd`, `odd_window_is_centred`, `handed_window`, `edge_own_mirror`, `edge_two_images`,
  `windows_agree_off_edge`: a turn that keeps the walk's half-turns of space is built on a centred window
  (`-3 .. 2` or `-2 .. 3`); the window `0 .. 5` is not centred; the edge copy is its own mirror image.

**The six-spin form.**

- `SixSpin.kept_factor`, `secular_det`, `kept_root_iff`: the kept map `W (1 - c Phi Psi)` has its levels at the
  zeros of a determinant as large as the read's rank (2 by 2 for a plane holding both spin states).
- `SixSpin.cluster_form`, `cluster_root_iff`: next to the six copies the small determinant is zero exactly where
  `H = (1 - c G) diag(z_c)` has the level `z`: one 6 by 6 form from the six levels and `G`, the plane's read of the
  six spin vectors.
- `SixSpin.read_keeps_trace`: kept and marked maps keep the trace when `(1 - c)^2 = 1 - t`.
- `SixSpin.kept_le_fidelity`: the fidelity is at least the kept branch's.

**The angle and the phase (campaign 135).**

- `StrongCP.kept_of_pair`, `kept_of_many`, `beat_takes`, `taken_posSemidef`, `on_states`: what any number of beats
  take is Hermitian and non-negative, on any set of states.
- `StrongCP.form_det_arg`, `two_sectors`, `angle_kept`: `arg det (M_u M_d) = 0` for every walk, read that keeps the
  whole, two sets of states and number of beats.
- `StrongCP.commutator_det`, `triple_rephased`, `phase_stays`: the mixing's phase is the triple product's
  imaginary part, unchanged by rephasing, and a Hermitian non-negative form can hold one (the triple product
  `1 + i` on three states).

**The neutrino rule (`Locks.lean`, section 5).**

- `Locks.rule_lightest`, `rule_second`, `rule_third`: `ruleMass v = 4 / (1 - v)^2` gives `1`, `4` and
  `12 + 6 sqrt 3` at `v = -1, 0, 1/sqrt 3`; `three_plus_root_sq`: `(3 + sqrt 3)^2 = 12 + 6 sqrt 3`.
- `Locks.gapRatio_eq` and the bound beside it: the gap ratio `((12 + 6 sqrt 3)^2 - 1) / 15` lies in
  `(33.36, 33.362)`.

Not on this subject, though named in the brief: `Mixing.lean` is Dobrushin contraction of stochastic tiers,
`RingMixing.lean` is the scale-`sqrt 3` circulant dichotomy over `Z[omega]` (LOCAL-1), and `Break.lean` is
OMEGA-BREAK-1's gauge safety and blind intervention. None bears on the families.

## 2. What is read

| run | stake (file, freeze) | branch fired | numbers | met or missed |
|---|---|---|---|---|
| THREE-FAMILIES-1 | `conformance/unify/THREE_FAMILIES1_STAKE.md` | T | 27 identical cosets; the screw is colour; no second threefold with a constant matrix; the tripled walk holds three identical copies (`CAMPAIGNS.md` 129) | met |
| MOVING-READ-1 | `conformance/omega/MOVING_READ1_STAKE.md`, amendments 1 and 2 | class rates `(Gamma, 0, 0)`; bar X not met | 1,296 of 1,296 modes; no speed law (`CAMPAIGNS.md` 129) | read under two amendments |
| KEYSTONE-1 | `conformance/unify/KEYSTONE1_STAKE.md`, amendment 1 | K-RANK-ONE | `Gamma_1 = 1.194707e-1` on 1,296 of 1,296 modes (`STEELMAN.md`, floor 7) | a hit under amendment 1 (lead's ruling 2026-12-07) |
| BREAK-RANK-ONE-1, line D7 (B7) | `BREAK_RANK_ONE1_STAKE.md` (frozen 2026-12-07), amendment 1 | D7-DOSE | shares `0.333330, 0.333330, 0.333340` at `N = 1`; `0.393819, 0, 0.606181` at 256; `1, 0, 0` at 512; leakage `<= 2.711e-14` against `5.457e-12` (`BREAK_RANK_ONE1_RESULTS_D7.md`, `_N1.md`) | met, as predicted: no hierarchy |
| BREAK-RANK-ONE-1, line D8 (B8) | the same, amendment 3 | D8-TWO-EQUAL | `a_0 = a_1 = 1.194707e-1`, differing `<= 6.0e-14`; `a_2 <= 4.6e-13` (`BREAK_RANK_ONE1_RESULTS_D8.md`) | met, as predicted: two equal and one zero |
| BREAK-RANK-ONE-1, gate G-B2 (B2) | the same | closed by count | screw moves 0 of 3 classes, reversal 2 of 3, one-cell shift 3 of 3 (`_N1.md`) | met |
| BREAK-RANK-ONE-3 (B6 below the read's rate: a turn off three, window `0 .. 5`) | `BREAK_RANK_ONE3_STAKE.md` (`d90bde34`), amendments 1, 2 | Q-FROZEN, S-SECOND, F-FORM | light mass `p = 1.9762` in the turn, `q = -1.0820` in the read (378 of 378); five light copies within `0.791` (form `0.7843`; 1,674 of 1,674 within `3f`); 432 of 1,296 modes split on the box of 12 (`BREAK_RANK_ONE3_RESULTS.md`) | met on all three lines, as forecast: one heavy scale and one light scale |
| ODD-PLACE-1 (the parity, the half-step off the front) | `ODD_PLACE1_STAKE.md` (`7f1408f8`) | R-SAME (forecast R-FASTER) | the unread half keeps `0.500000000000` on 1,296 of 1,296; a read a half-step off wears it at the same rate to the bit; both read give `2.007228` times the keystone's class rate (`ODD_PLACE1_RESULTS.md`) | every gate green; line R fired against its forecast |
| MIRROR-1 (the turn on the centred branch) | `MIRROR1_STAKE.md` (`7c3a978c`) | O-PAIR (forecast, met), V-PART (forecast V-FOURTH), B-NONE (forecast, met) | odd pair `p = 1.998, 1.997`, `q = 1.093, 1.094`, second at `4.003, 4.011, 4.034` times the first; `e_2`, `e_3` at `p = 3.837, 3.906`, `q = -0.929, -0.999`; edge start `e_1` at `p = 2.629`; on branch Z 0 of 5 direct (`MIRROR1_RESULTS.md`) | two lines met, one fired against its forecast |
| SIX-SPIN form (derivation on MIRROR-1's tables, no stake) | none | none | kept branch alone gives the odd pair's rate at `1.000000` to `1.000083` of measured (216 of 216); the 6 by 6 form's levels give every light start at medians `0.98681` to `1.01509`, within `0.04 %` at the smallest turn (`SIX_SPIN_FORM.md`) | a derivation; fires no line |
| TURN-BRANCH (arithmetic, no stake) | none | none | the half-turned beat equals the conjugated beat to `0` on boxes 8, 15, 21; centred copies to `1.65e-14`; the edge copy and window `0 .. 5` off by medians `6.6e-2` to `3.7e-1` (`TURN_BRANCH.md`) | a derivation |
| RANK-JOIN-1 (the one massive copy against the join, campaign 130) | `RANK_JOIN1_STAKE.md`, amendments 1 to 3 | RJ-MISS-HIGH, by the grid | rank one's `104.6` GeV would have to be `181.0` GeV, a factor `1.731` (`CAMPAIGNS.md` 130) | the forecast branch; its `K_x`, `r_x`, `n*` did not come out |
| THIRD-JOIN-1 | `wt-third`, `THIRD_JOIN1_STAKE.md` (`13a8fe73`) | gates only | line T and line J gates green, every plant convicts (`wt-third` log, `728a59d0`) | reads owed |
| NU-GAPS-1 (the rule's gap ratio) | `conformance/omega/NU_GAPS1_STAKE.md` | waits on the reference result | R1 `33.3610`; today `33.32 +- 0.90` (NuFIT 6.1) | frozen ahead of its measurement |

## 3. Every candidate the record names

Twenty candidates. Nine are read or closed by count or record; two more are derived without a stake (the form and
the branch); nine are unread.

| candidate | what it gives the two light masses and the mixing | read? | outcome |
|---|---|---|---|
| **B1 at the front's speed** (the read's other places in the beat) | on `U(3k)` every place reads class 0: `(Gamma', 0, 0)` | closed by record (`gates.txt` G4, `BREAK_RANK_ONE1_STAKE.md`) | no breaking |
| **B1 at the fine step** | doses `1 : 2 : 2` at equal weights: two equal heavy and one lighter; no mixing (K-T) | no; BREAK-RANK-ONE-2, needs lane R's period split at several places | owed |
| **B2, the screw and the reversal** | nothing from the screw; the reversal swaps classes 1 and 2, so it can only equate their rates | closed by count, G-B2 | 0, 2, 3 of 3 classes moved |
| **B3, second-order terms** | nothing on the exact object at any order | closed on paper; the all-orders read printed in D7 and D8 at rounding | zero |
| **B4, the `0.0205` counterterm** | a common slowing; a mass for a massless class only if the interacting walk carries an additive (Wilson-type) mass term | no; "on the band-price lane" | owed |
| **B5, B6 at loop level** | second family one loop factor down, first two: `alpha_U/(4 pi) = 3.06e-3` per loop times a coefficient the walk fixes | no; after B6 below the rate | owed |
| **B6 at the cell scale** (carrier X) | a planted fault | control only (G-PIN's plant: 1,152 of 1,152 fail) | a control |
| **B6 below the read's rate: the turn off three, window `0 .. 5`** | five light copies at second order in the turn over the read, within `0.791` of one another: one light scale, no second | BREAK-RANK-ONE-3 | Q-FROZEN, S-SECOND, F-FORM, met |
| **B6 below the read's rate: the turn on the centred branch (the mirror)** | two laws: the odd pair at `Gamma eps^2`, second at 4 times the first; two of the even three at `eps^4 / Gamma`; the edge copy between | MIRROR-1 | O-PAIR, V-PART, B-NONE |
| **The branch** (which window the turn is built on) | the half-turns of space pick the centred window; the `0 .. 5` window gives the turn a hand of its own | derived (`TurnBranch.lean`, `TURN_BRANCH.md`) | the centred branch; that the hand keeps the half-turns is owed (44, 133) |
| **The six-spin form** | every light rate is a level of one 6 by 6 form; three sizes from one read and one turn: heavy at the read's rate, odd pair at read times turn squared, even three at turn to the fourth over the read | derived on MIRROR-1's tables (`SixSpin.lean`, `SIX_SPIN_FORM.md`) | medians within `0.04 %` at the smallest turn; off the mirror modes owed |
| **B7, a plane that drifts** | equal shares over a whole cycle at every drift period | D7 | D7-DOSE, met: no hierarchy |
| **B8, a second read** | two equal masses and one zero | D8 | D8-TWO-EQUAL, met |
| **B9, channel (b), a read that depends on spin** | rates that differ by word, which the spread of 16 between sectors needs; no mixing (K-T) | no; needs a box where `cos^2 theta_0` varies (not V-C at `L = 12`) | owed |
| **The half-step and the parity** (`SixCopies`; a read a half-step off the front) | the heavy class vector is half on the front's sector, half a half-step off; a second read there wears the other half at the same rate | ODD-PLACE-1 | R-SAME; both halves read give `2.007228` times; the other two classes stay at zero, so no light mass |
| **The contact of campaign 44** | a contact turns the walk exactly when its kick is proportional to the mode (`kick_proportional_is_turn`), so the contact is B6's turn and its size is the hand's | the mechanism proved; the size `h*` owed | owed (44, 133); one debt with 131's second light scale (`MIRROR1_RESULTS.md`) |
| **The Zeno periodic read** | a read that meets a pattern periodically and damps it weakly gives rates `1 : 2.0005 : 4.74`, the square roots of the measured masses, from the meeting interval alone; a seesaw then gives `1 : 4 : 22.39` | found in an attempt, not staked (`NU_DERIVE1_RESULTS.md`) | needs one turning rate for all three, the weak regime, and a decay read as a Dirac mass |
| **N-a, a lift** | lifts the eight nonzero transverse offsets at the cell scale, removing the ninefold | no | owed |
| **N-b, a different fine lattice** | a new walk with only the diagonal translation exact | no | owed |
| **N-c, the wall**; **N-d, background fields** (the orbifold remedy, Ibanez, Kim, Nilles and Quevedo 1987) | remove the ninefold by position or by Wilson lines | no | owed |
| **BREAK-RANK-ONE-4, the two uncoupled heavy copies** | what the first frame puts in them and what a breaking does to their lifetime | named at D7's freeze; stakes nothing | owed (117) |

Two statements on paper bound every candidate (`KEYSTONE1_STAKE.md`): hierarchy and mixing have different sources
(doses give masses and no quark mixing; only a breaking of `F_d` gives quark mixing, K-T), and a candidate that
treats every word alike is ended by the spread of 16 between sectors. The turn of BREAK-RANK-ONE-3 is a breaking of
`F_d` (`SixCopies.off_three_changes_class`; `BREAK_RANK_ONE3_STAKE.md` section 0), so it is the one candidate on the
record that reaches both masses and mixing. BREAK-RANK-ONE-3 printed the turn fractions at which its largest light
rate equals each sector's second family: `x = 0.0431` (up), `0.0990` (down), `0.1759` (charged leptons). One turn
of one size for every word gives one of the three; the spread needs word dependence (B9) in the form's spin
vectors.

Noticed by this survey, counting zero: MIRROR-1's odd pair stands `1 : 4.003` to `1 : 4.034`, and the neutrino
rule's first two masses stand `1 : 4` (`Locks.rule_lightest`, `rule_second`). With `ThirdShare`'s reading (a rate
is a squared coupling) a type-I seesaw's light masses go as the rates. The edge copy and the even three's levels
against `(3 + sqrt 3)^2 = 22.392` are not on the record.

## 4. The measured targets

**Charged mass ratios** (`KEYSTONE1_STAKE.md`, line Q; Antusch, Hinze and Saad, arXiv:2510.01312v2, Standard Model
running, PDG 2024 inputs):

| sector | `m_2/m_3` at `M_Z` | at `1e16` GeV | `m_1/m_3` at `M_Z` | at `1e16` GeV |
|---|---|---|---|---|
| up (`c/t`, `u/t`) | `3.68e-3` | `3.26e-3` | `7.28e-6` | `6.44e-6` |
| down (`s/b`, `d/b`) | `1.877e-2` | `2.13e-2` | `9.45e-4` | `1.07e-3` |
| charged leptons | `5.887e-2` | `5.887e-2` | `2.795e-4` | `2.794e-4` |

The record's own ratios at its point (partners at 1 to 3 TeV, tan beta near 49) are owed by amendment (line Q, "The
regime").

**Quark mixing** (`KEYSTONE1_STAKE.md`, line M; PDG 2024): `|V_us| = 0.22431 +- 0.00085`,
`|V_cb| = (41.1 +- 1.2)e-3`, `|V_ub| = (3.82 +- 0.20)e-3`, `|V_ts| = (41.5 +- 0.9)e-3`,
`|V_td| = (8.6 +- 0.2)e-3`. `CAMPAIGNS.md` 135 states the angles as `0.2250`, `0.0418`, `0.0037`. At rank one the
matrix is the identity.

**Lepton mixing** (`TABLE_ROWS1_NOTE.md`; NuFit-6.0): `sin^2 theta_23 = 0.45` to `0.56`, `sin^2 theta_12 = 0.307`,
`sin^2 theta_13 = 0.022`; the tau's row at three sigma `0.276` to `0.518`, `0.485` to `0.673`, `0.637` to `0.743`
(`KEYSTONE1_STAKE.md`, line N). Democratic mixing at this order gives `2/3`, `1/2`, `0` (Fritzsch and Xing,
convergent).

**Neutrino masses** (`NU_GAPS1_STAKE.md`, `Locks.lean` section 5): the rule `1 : 4 : (3 + sqrt 3)^2`, masses
`2.24`, `8.96`, `50.17` meV, sum `61.37` meV; the gap ratio `33.3610` frozen (R1; NuFIT 6.1 `33.32 +- 0.90`);
`Dm2_21 = 7.537e-5`, `Dm2_31 = 2.511e-3` eV^2 as the record uses them; normal ordering. R3: the rule assigns a
fourth state at `3.602` meV to a period-3-or-6 pattern against the read; whether it is the third's mirror is a run
(`TABLE_ROWS1_NOTE.md`).

**The Higgs** (campaign 88): bracketed `118.9` to `135.8` GeV, measured `125.25` (`CAMPAIGNS.md` 88).

## 5. The smallest decisive run next

**Candidate A: the second light scale on the centred branch, read as a ratio that the turn's size drops out of.**

On the centred branch one read and one turn give the odd pair at `Gamma eps^2` and the even three at
`eps^4 / Gamma` (`SIX_SPIN_FORM.md`). So for any pairing of a level as the second family and a level as the first,
`R = (m_1/m_3) / (m_2/m_3)^2` does not depend on the turn at leading order. The hand's size `h*` is the debt that
holds 131's line "the form's levels at the size of turn the hand gives" (`SIX_SPIN_FORM.md`). `R` is read without it.

Printed beside, from `MIRROR1_RESULTS.md`'s medians at strength `1/2` on the box of 21 (`Gamma_b = 8.178687e-2`),
counting zero:

| pairing (first / second) | turn `1/1024` | `1/512` | `1/256` |
|---|---|---|---|
| `e_3 / o_2` | `106.3` | `94.5` | `90.5` |
| `e_3 / o_1` | `1703` | `1521` | `1473` |
| `e_2 / o_2` | `972` | `794` | `736` |
| `e_2 / o_1` | `15570` | `12770` | `11980` |

The measured `R` at `1e16` GeV is `0.606` (up), `2.358` (down), `0.0806` (charged leptons). `R` moves by `15 %` over
a factor 4 in the turn, as the exponents `p = 3.906` against `2 x 1.998` give, and by `q` it goes as about
`Gamma^-2.2`, so it is set by the read's rate and the box, not by the turn.

- **Instrument, all certified:** lane R's kernel (`kernel.wasm` `6e83934a..`, turned axis `sxr_axis`, SPEC_S1X
  amendment 6, letter (a) with the device); referee stage `br3ref mirror` (`kernel/s1x-br3`, `800db5c0`);
  the form's arithmetic `conformance/unify/six_spin/sixspin.mjs` and `kept_branch.mjs` (Node, from the walk's
  quaternions alone).
- **What would be staked:** carrier V-C turned along direction 1 on the centred branch, the 108 mirror modes of the
  box of 21 and the next boxes the mirror modes allow; the read at strengths `3/4`, `1/2`, `1/4`; turns `1/1024`,
  `1/512`, `1/256`. Gates are MIRROR-1's (G-ZERO, G-EVEN, G-TURN, G-BITS, G-ONE) with their plants, plus one gate
  that the form's levels match the kernel's rates at every cell read (bar from `SIX_SPIN_FORM.md`'s spread). The
  pairing of the five light levels to two families is the research lead's ruling, made before the read
  (`SIX_SPIN_FORM.md`: "Which of the five light levels are the two light families is the research lead's to
  rule"). The bar is the measured `R` band, `0.0806` to `2.358`, with each sector's value as a cell edge.
- **What each outcome states:** R-BAND, `R` reaches a sector's value at a read strength and box on the grid: one
  turn and one read give both light families of that sector, and the read's rate is fixed by where. R-LIMIT, `R`
  has a box-free limit outside the band: the first family needs a second source (B5's loop or B9). R-SCALES, `R`
  follows the box with no limit: the read's absolute rate (MOVING-READ-1's T5, `Gamma` as `1/(2L)`) is the
  deciding debt, and it goes before the hand.

**Candidate B: B9, the word's spin in the form.** The spread of 16 in `m_2/m_3` between sectors needs the turn
sizes `0.0431`, `0.0990`, `0.1759` from one turn unless the word enters. The form's odd level is
`c |<v| u_j - u_-j>|^2 / (84 <v| A |v>)` (`SIX_SPIN_FORM.md`), which carries the word through its spin vectors. A
stake reads the odd level per word of the sixteen at one turn and asks whether the three sectors' second-family
ratios stand `1 : 5.1 : 16` (`3.68e-3 : 1.877e-2 : 5.887e-2`). It needs a box where `cos^2 theta_0` varies and
channel (b), which no lane carries (`BREAK_RANK_ONE1_STAKE.md`).

**What separates them.** A runs on instruments that are certified today and decides whether the centred branch's
two laws are one sector's two light families; B decides the spread between sectors and needs a new channel on a new
box. A comes first. Mixing (135) follows from either: with up and down on one form and one read the mixing is zero,
so the angles come from B's word dependence or from up and down taking different pairings.

## 6. What the survey could not find

- A number for the quark CP phase: `CAMPAIGNS.md` 135 names "the phase" against the measured angles, and none of
  `KEYSTONE1_STAKE.md`, `TABLE_ROWS1_NOTE.md`, `STRONG_CP_KEPT.md` or `GAPS_18.md` gives one.
- A stake for 131's next line after MIRROR-1: `ls conformance/unify` on main and in `wt-br3`, `wt-s1xbr3`,
  `wt-third`, `wt-lean3`, `wt-oneclass`, `wt-br1`; `git branch -a` for `rank`, `mirror`, `six`, `br[0-9]`, `light`,
  `second`, `odd`, `turn`, `famil`, `mix`. The newest files on the subject are `SIX_SPIN_FORM.md` (2026-12-12) and
  `STRONG_CP_KEPT.md`. `wt-br3` is merged (PR #375). The data directories `data-br3`, `data-mirror1`,
  `data-mirror1-off` hold MIRROR-1's and BREAK-RANK-ONE-3's tables, dated 2026-12-11.
- The record's own charged ratios at its point (tan beta near 49, partners at 1 to 3 TeV): owed by line Q's
  amendment, not found.
- `PRIOR_ART.md` rows C25 to C30 and C28b were read; C28b's status column predates KEYSTONE-1's read and
  calls it staked only; KEYSTONE-1 is read. C29 and C30 are the exact `Z[omega]` simulator and T-gate pricing, off this subject.
- `CIRISOntology`: `grep -rli "democratic\|koide\|hierarch"` and `"koide\|democratic mass\|flavour\|flavor"`. No
  democratic matrix or Koide record. `Core/FlavorBridge.lean` is a model family where the Jarlskog coordinate is the
  whole-only share; `scratchpad/DALITZ_RESULTS.md` reads the whole-only CP share of charmless `B` decays as null;
  `scratchpad/crystal/LEPTON_LADDER.md` lists flavour structure as a model only;
  `scratchpad/TRANSITION_MAP/PHYSICS_PREDICTION_LEDGER.md` names a Froggatt-Nielsen-like depth weighting as an
  enhancement. None stakes a family hierarchy on the walk.
- A staked read of the Zeno periodic read (`NU_DERIVE1_RESULTS.md`): not found.
- The edge copy's law and the form off the mirror modes: named as owed in `TURN_BRANCH.md` and `SIX_SPIN_FORM.md`;
  no file holds them.
