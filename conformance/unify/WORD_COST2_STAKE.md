# WORD-COST-2 stake: the cost of a word as its held squared charge, on the same carrier

Frozen 2026-12-07 after two blind reviews, committed alone before any code. Campaign 136 (a), second reading. It runs on the kernel tier WC
(`engine/kernel/SPEC_WC.md`, frozen, in its moving mode), which does not exist yet. No code exists, and no number below has been
computed by machine.

**Disclosure, amendment grade.** This stake was drafted after WORD-COST-1's draft (`WORD_COST1_STAKE.md`) showed what
the upkeep observable does to the question. On any held carrier built from the record's flavour turns:
- the origin corner is free, so the `e` and `nu` words cost nothing;
- the record holds no coupling between two words;
- so the upkeep ratio is forced to about `14/3`, not `16/3`.

The research lead then chose "both, and compare" (2026-12-07). This stake is staked **alongside** WORD-COST-1, not in
place of it. Neither changes the other's gates, branches or prediction. The COMPARE section below is shared with
WORD-COST-1 and WORD-COST-3, word for word, and is fixed before any of them runs.

The drafter knew the hand derivation's second route before writing (`TABLE_ROWS1_NOTE.md` section 5): summed squared
charge gives `1` for the proton and `16/3` for the sixteen. Every closed-form value in section 8 was worked out by
hand from `SUBS` while drafting.

## 1. The question

Does the walk's own held charge, squared and summed over a set, give the sixteen-to-proton ratio `16/3`? Here the
cost of holding a word is read as its squared charge.

## 2. The held charge, from the record

- **The definition** (`HELD_CHARGE1_STAKE.md` Def A; `CLAUDE.md` step 9, "A pattern held between two reads answers
  with the share of its own turn it has finished"). For a mode `k` read once per beat at place `p`, under the record's
  moving history:
  - `D_k(p) = lim T (P_k(p) - P_k(0))`, where `P_k` is `f . n` after `T` beats from `f = n`;
  - `F_k(p) = D_k(p) / D_k(15)`.
- **The record's result** (HELD-CHARGE-1, Part A, run on 2,450 reads to `6.1e-6`):
  `F_k(p) = cum_k(p) / Phi_k`, where `Phi_k = cum_k(15)`.
  - Hypotheses: every turn is about one axis; the read width does not depend on the place; there is no pump; and
    `J(Phi_k) != 0`.
  - WC's moving mode constructs the first three: flavour-z turns, S1R's width schedule, the pump off. The fourth is
    checked per corner (gate G5).
- **The charge.** `Q_w = b_w - F_(c_w)(p_w)`, by HELD-READS-1's sign map.
  - `b_w` is the state's beat sector, taken as the word's label. On this carrier `b` is not measured as a charge
    offset, and HELD-CHARGE-1 says it too: "`Q = b - F` is a relabelling of `F` by the sign map; it is not measured".
  - `p_w = 15 - 5 |n|` is the place whose group share is the word's third (`F = 1 - |n|/3`).
- **The held squared charge of a set** is `S_X = sum over w in X of Q_w^2`. Each word's own share is used. The record
  says the thirds are "a property of the group, not of a member" (HELD-CHARGE-1, Part B, ORB-HOLDS). So a word's own
  held charge is its pattern's share, and a third only on the group average.
- **What the record cannot define: the origin.** The `e` and `nu` words sit on the corner `(0,0,0)`, where
  `Phi = 0`. That corner never turns, so `D_0(p) = 0` at every place and `F_0` is `0/0`. Their held charge cannot be
  read on this carrier.
  - They are entered at `F = 1`, with `Q_e = -1` and `Q_nu = 0`. The ground is the walk's own: for every turning
    mode `cum_k(15)/Phi_k = 1`, so the limit `k -> 0` of the origin's place-15 share is `1`; and `F(15) = D(15)/D(15)`
    defines the unit. It is a limit and a definition, not a read.
  - The pair's `Q_e^2 + Q_nu^2 = F^2 + (1 - F)^2` is symmetric under `F <-> 1 - F`. So place 0 (`F = 0`), the same
    moment of the walk (FRAME-SIXTEEN-1 S1), gives the same sum.
  - `S_16` without them is reported beside.
- **The proton's colour.** The three `|n| = 2` corners have different own shares at place 5 (`1/2`, `1/4`, `1/4`).
  So `S_p` depends on which corner carries the `d`.
  - The record's colour relabellings are a symmetry of the words (`SIXTEEN_FORCED1_RESULTS.md`: 6 of 96, the axis
    permutations) and pick none.
  - The colour-free value is the mean over the three placements of the `d` (for the neutron, of the `u`). That mean
    is staked. Each placement is reported.

## 3. The run (WC, moving mode, no pump)

- **Schedule.** S1R's `delta(t) = (2/T)(1 + t/T)` and `h(t) = (2/T)(1.5 - t/T)`, which are DIAL-1's `dial_sched`
  with no drive. `T` takes the values `256, 512, 1024`, and the three-point Richardson is HELD-READS-1's G1.
- **States and reads.** CORNERS, `b = 0` states, one read per state. The run is made with every state at `p = 0`,
  then at `p = 5`, at `p = 10` and at `p = 15`.
- **The share.** `F_c(p) = D_c(p) / D_c(15)` per corner.
- **The beat sector in motion** (reported, deciding nothing). The `b = 1` states read with the width one beat ahead
  (SPEC_WC section 1). The difference `T (P_(2c+1)(p) - P_(2c)(p)) / D_c(15)` is reported. If it reads `1`, the
  sign map's `b` is the walk's.
- **The uncoupled limit.** HALF16, `b = 0`, the same schedule, for the lattice-wide `F`.

## 4. Precision and bars, from the instrument

- **The bar on a share.** `bar_F = max(2e-6, 10 rem)`, where `rem` is the disagreement between the two-point and
  three-point ladders at that corner and place. This is HELD-CHARGE-1's rule ("Bars").
- **The bar on a set.** Each `Q_w^2` carries at most `2 |Q_w| bar_F`, so `S_X` carries at most
  `u_S(X) = sum over w of 2 |Q_w| bar_F`.
- **The bar on R2.** `u_2 = R2 (u_S(16)/S_16 + u_S(p)/S_p)`, used in COMPARE.
- **How R2 is read (changed after review).** At the corners the ladder converges slowly: at `c = 3`, `p = 5` the
  reviewer found `rem` near `1e-3`, so `bar_F` near `1e-2` and `u_2` near `0.20`, enough to make a `5.52` read
  consistent with `5.364`. So:
  - `R2` is read from the exact `cum_c(p)/Phi_c` once G4 is green (the shares the record's result gives, held to the
    measured ones by G4);
  - `u_2` is propagated from `delta_F`, the largest measured `|F_c(p) - cum_c(p)/Phi_c|` over the corners and
    places used: `u_2 = 27.4 delta_F` (from `sum |Q_w| = 6` over the sixteen and the colour-mean proton);
  - the ladder moves `T` up by factors of 4 (`4096`, `16384`, `65536`; HELD-CHARGE-1's resolution rule) until
    `delta_F <= 1e-4`, or the read is UNRESOLVED at `65536`. At `delta_F = 1e-4`, `u_2 <= 2.7e-3`, and the
    instrument cannot decide COMPARE. (`z_2 <= 2` would need `delta_F >= 1.57e-3`.)

## 5. Gates

- **G1 the tier.** `SPEC_WC.md` reads outcome (a) or (b), with WCG2m green.
- **G2 RENT-CUT-1 on the uncoupled limit.** As WORD-COST-1's G2: `rho_ss = 0.113704892949` within `1e-12`,
  `|rent/rho_ss - 0.07873| < 5e-6`, half at beat `41`.
- **G3 the thirds, lattice-wide.** HALF16, Richardson on `T = 256, 512, 1024`: `F(5) = 0.333334` and
  `F(10) = 0.666666`, each within `2e-6` (HELD-READS-1's G1, three-point).
- **G4 the share at the corners.** For each corner but the origin, at `p = 0, 5, 10, 15`:
  `|F_c(p) - cum_c(p)/Phi_c| <= bar_F`.
- **G5 shareable.** For each corner but the origin, `J(Phi_c)` is nonzero: `|D_c(15)| > 1e-6`. For the origin, `|D_0(p)| < 1e-12` at every place (no turn, no share).
- **G6 the word map.** As WORD-COST-1's G6: `|n|` counted from the carried table, in integer ninths. EXACT.
- **G7 the group thirds.** The mean of the three `|n| = 2` corners' shares at place 5 is `1/3`, and of the three
  `|n| = 1` corners' at place 10 is `2/3`, each within `bar_F`.

## 6. Plants

plants: each must turn its named gate red. It **fails** (instrument fault, B0) if that gate stays green. Each plant
was worked out on WC's CORNERS and HALF16 states, and each is nonzero in the states named in its row.

| plant | gate | the failing outcome | nonzero in |
|---|---|---|---|
| (i) the read placed before sub-step `p + 1` (HELD-READS-1's plant (i)) | G3 | `F(6)` near `0.4` stands in for `F(5)`, against `0.333334`: red | every state with a turn at sub-step `p` |
| (ii) the history held still (`delta`, `h` fixed at their first-beat values) | G3, G5 | `D` reads rounding noise, and `F` reads a meaningless value (about `-1e12` in the reviewer's check), far off `1/3`: red | every state |
| (iii) Richardson two-point labelled three-point (HELD-CHARGE-1's plant (iii)) | G3 | `0.333129` against `0.333334`, `2.05e-4`, about 100 bars: red | HALF16 |
| (iv) `Phi_c` taken over the first frame only | G4 | at `c = 3`, `F(5)` reads `1`, not `1/2`: red | the 7 turning corners |
| (v) the complement corner map | G6 | the proton's states carry `|n| = 1` in the table, so its `sum Q` reads `0`: red | the word map |
| (vi) the moving mode's `after` taken as `pre_15 - pre_(p+1)` (WC's WP10) | G4 | the shares move off `cum/Phi` by the dropped turn: red at `c = 3`, `p = 5`, where sub-step 5 turns | the corners whose sub-step `p` turns |

## 7. Branches

The branch is read on the WC kernel, with the origin entered by the unit's definition. Exactly one fires, taken in
this order.

- **B0 fault.** Any of G1 to G7 is red, or a plant is not convicted. Nothing is read.
- **B1 the thirds per word.** For every turning corner, `F_c(p_w)` is within `bar_F` of `1 - |n|/3`. Each word holds
  its third alone, and `S_16 / S_p` is `16/3` within `u_2`.
- **B2 squared charge gives `16/3`.** Not B1, and `|R2 - 16/3| <= u_2 + 0.064`. The `0.064` is `1.2 %` of `16/3`.
- **B3 squared charge, not `16/3`.** Not B1 or B2. `R2`, the three placements, `S_16` with and without the origin,
  and `N2` are the finding.

## 8. Prediction

**From HELD-CHARGE-1's result, worked by hand before the run** (corner `c` with bit `j` set when `k_j = pi`; the
sub-steps that turn at a corner are the size-1 sub-steps of its `pi` axes):

| words | corner | own share at `p_w` | the group's third |
|---|---|---|---|
| `|n| = 1`, `p_w = 10` | `c = 1, 2, 4` | `1/2, 1, 1/2` | `2/3` |
| `|n| = 2`, `p_w = 5` | `c = 3, 5, 6` | `1/2, 1/4, 1/4` | `1/3` |
| `|n| = 3`, `p_w = 0` | `c = 7` | `0` | `0` |
| `|n| = 0` | `c = 0` | `0/0`; entered as `1` | `1` |

- **The sixteen.** `S_16 = 23/4 = 5.75`, against `16/3` with each word at its third. The excess `5/12` is the
  spread of the own shares about their thirds. Without the origin, `S_16 = 19/4`.
- **The proton.**
  - `S_p = 7/8` with the `d` on `c = 5` or `c = 6`, and `11/8` with the `d` on `c = 3`;
  - the colour mean is `25/24`.
- **The neutron.**
  - `S_n = 3/8` with the `u` on `c = 3`, and `7/8` with it on `c = 5` or `c = 6`;
  - the colour mean is `17/24`.
- **The ratios.**
  - `R2 = (23/4)/(25/24) = 138/25 = 5.52`;
  - by placement: `46/7 = 6.571` (twice) and `46/11 = 4.182`;
  - without the origin: `114/25 = 4.56`;
  - `N2 = 17/25 = 0.68`.

**Staked.** Branch B3, with `R2 = 5.52` within `u_2`, and `N2 = 0.68`. B1 cannot fire if HELD-CHARGE-1's result
holds at the corners: none of the six coloured corners holds its third alone at its word's place (HELD-CHARGE-1
found 0 of 108 patterns with a third at a word).

## 9. What this carrier cannot supply

- **The origin's charge.** It has no turn, so no share. The `e` word's `Q = -1` enters by definition.
- **The beat sector as a measured charge.** On this carrier `b` is the sign map's label. Its motion-mode offset is
  reported, not used.
- **A held squared charge that equals `16/3`.** The record's held charge is the pattern's own share, and only the
  group of three holds thirds. Giving every word its group's third reproduces `16/3` by arithmetic, and that is the
  hand derivation's own second route, not a read of the walk.

## 10. Staked alongside WORD-COST-1 and WORD-COST-3

WORD-COST-1 (`WORD_COST1_STAKE.md`) reads the upkeep on the same carrier. WORD-COST-3 (`WORD_COST3_STAKE.md`)
reads each closed set as one group. The section below is shared by all three, word for word.

## COMPARE (shared by WORD-COST-1, WORD-COST-2 and WORD-COST-3; fixed before any of them runs, word for word the same in all three)

This section was extended twice while WORD-COST-3 was drafted (its readings (a) and (b), then (c)), and revised
after each of the two blind reviews (the first of WORD-COST-1, WORD-COST-2 and SPEC_WC; the second of WORD-COST-3). All of this happened before any of the three
campaigns ran. Each earlier version is replaced by this one in all three stakes. No run of these campaigns had been
made. The reviewer's sanity values are disclosed in WORD-COST-1, section 2, item 8.

**The readings.** Each gives a ratio `R` (the sixteen's cost over the proton's) and a neutron row `N` (the neutron's
cost over the proton's).

| id | campaign | observable | `R` | `N` |
|---|---|---|---|---|
| U1 | WORD-COST-1 | upkeep, each word under its set's shared read (run S) | `C_16 / C_p` | `C_n / C_p` |
| Q2 | WORD-COST-2 | squared charge, each word's own share, proton as the colour mean | `S_16 / S_p` | `S_n / S_p` |
| Q3 | WORD-COST-3 (a) | squared charge, each closed set read as one group | `G_16 / G_p` | `G_n / G_p` |
| U3 | WORD-COST-3 (b) | upkeep, each set held as one group under the shared read | `H_16 / H_p` | `H_n / H_p` |
| F3 | WORD-COST-3 (c) | the held group counted per word (`Fr`) | `16/3` if line C reads C1, else `H_16 / H_p` | `1` if line C reads C1, else `H_n / H_p` |

**The readings do not share a schedule.**
- U1 reads each word under the shared read `{0, 5, 10}`, with a word's own place `5 x` its colour axis.
- Q2 and Q3 read each word at its charge place `p_w = 15 - 5 |n|`.
- The rows compare observables, not one run.

**Q2's proton** is the colour mean taken as a ratio of means, `S_16 / mean(S_p) = 138/25 = 5.52`. The mean of the
three placements' ratios, `(46/7 + 46/7 + 46/11)/3 = 5.775`, is reported beside it and does not enter the rule.

**F3's row.** The word count `Fr` is fixed before any run. It enters COMPARE as a count only if the walk's held
groups pay by it (WORD-COST-3 line C, branch C1). Otherwise F3 enters with what the walk pays, so that a count
nobody pays is not scored as a measured cost.

**Rows that are one observable.** U3 equals U1 by WORD-COST-3's G7: a group's rent is the sum of its members'.
F3 equals U3 whenever line C reads C2. Rows that are one observable are counted once in the outcome: a ratio or a
neutron carried by U1, U3 and F3 together counts as one reading.

**One rule for all five.**
- **The pull.** `z = (R - 5.364) / sqrt(0.065^2 + u^2)` against the measured dark-to-baryon ratio `5.364 +- 0.065`
  (Planck 2018), where `u` is the reading's own instrument error:
  - for U1, U3 and F3, `u = R x max over paid states of |r_kernel - r_instrument| / r`;
  - for Q2 and Q3, the propagated share bar of the stake (WORD-COST-2, section 4; WORD-COST-3, line A).
- **The ratio** reads consistent when `|z| <= 2`; the edge belongs to consistent.
- **The neutron.** `|N - 1.0014|` is reported, against the measured neutron-to-proton mass ratio. It reads
  consistent when it is below `1/6`. The edge is derived, not chosen: it is half the separation of the two
  routes' neutron values, `1` (per word) and `2/3` (per squared charge), so it assigns a measured neutron to the
  nearer route.

**The compare outcome.** Exactly one, in order:
- **CMP-FULL:** at least one reading is consistent on both its ratio and its neutron. The record supports that
  reading. Every such reading is named, and none is preferred.
- **CMP-SPLIT:** no reading is consistent on both, but some reading has a consistent ratio and some other reading
  has a consistent neutron. The ratio and the neutron are carried by different observables, which are named.
- **CMP-RATIO:** some ratio is consistent, and no neutron is.
- **CMP-NEUTRON:** some neutron is consistent, and no ratio is.
- **CMP-NEITHER:** none of the five is consistent on either.

**Written before any run, the five predictions:**

| reading | `R` | `z` | `N` |
|---|---|---|---|
| U1 | about `4.6`, below `14/3` | about `-12` | `1`, forced at rest: consistent |
| Q2 | `138/25 = 5.52` | about `+2.4` (with `delta_F <= 1e-4`) | `17/25`: not consistent |
| Q3 | `16/3` | about `-0.48` | `2/3`: not consistent |
| U3 | equal to U1, by the same additivity | about `-12` | `1`: consistent |
| F3 | line C predicted C2, so `H_16 / H_p`, equal to U3 | about `-12` | `1`: consistent |

So the outcome is **CMP-SPLIT**: the ratio is carried by the group-read squared charge (Q3), and the neutron by the
upkeep (U1, U3, F3). Were line C to read C1, F3 would be consistent on both, and the outcome would be CMP-FULL.

misfits: M-VOLUME-SCALE (contacted: the carriers are lattices of 2 and 16 per axis; the shares are per mode and do
not depend on the lattice's size, and G3 holds the lattice-wide thirds), M-PLANT-OBS (each plant worked out on WC's
states, section 6), M-PLANT-SECTOR (each plant's nonzero states named in its row), M-DEVICE-CLASS (contacted: the
branch is read on the kernel; the lane is held to its bits by WC's WCG7).

witness: none (the per-corner shares are a computation on the engine's carrier; StraightLine.lean's step 9 is not
cited as this stake's witness, because no Lean statement covers the corners' squared sums)
