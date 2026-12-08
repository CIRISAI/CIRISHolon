# WORD-COST-1 stake: does a closed set of words cost the same per word to hold?

Frozen 2026-12-07 after two blind reviews, committed alone before any code; second version. Campaign 136 (a). It runs on the kernel tier WC
(`engine/kernel/SPEC_WC.md`, frozen), which does not exist yet. No code for either exists, and no number below has been computed by
machine at the staked point. The first version, on the flavour carrier as built, is kept beside this file as
`WORD_COST1_STAKE.v1_flavour_carrier.md`. Section 2 lists everything known before the run.

## 1. The question

The frame says dark matter is the complete sixteen, and dark-to-baryon is `16/3 = 5.333` (measured `5.364 +- 0.065`,
Planck 2018). The hand derivation (`conformance/unify/TABLE_ROWS1_NOTE.md` section 5, `table_rows1/dark.mjs`) rests on
one premise: **every word of a closed set costs the same to hold.** A proton is 3 words, one of each colour. A complete
sixteen is 16 words. A second route, summed squared charge, gives `1` and `16/3`, the same ratio. The two routes part
on the neutron (3 words, squared charge `2/3`; measured n/p mass `1.0014`).

The cost is the walk's own upkeep, the rent RENT-CUT-1 measured. The observable is the absolute rent per beat, the
rent fraction times the held population, chosen over the rent fraction (`7.873 %` per beat on RENT-CUT-1's carrier),
because a set's cost must add over its words.

## 2. Known before the run

1. **The derivation and the neutron**, as in section 1.
2. **On the flavour carrier as built** (first version):
   - the modes do not couple, so a set's cost is the sum of its words' costs, exactly;
   - the beat sector `b` is not held, so the neutron's set is the proton's;
   - the origin corner is free (HELD-READS-1, D3), and it carries `e` and `nu`.
3. **The drafter's hand estimate on that carrier** (rough, single read at place 0):
   - every paid corner holds `rho_ss` about `0.10` to `0.11`;
   - its rent `a (1 - rho_ss)/(1 - a)` is about `0.0090`;
   - the paid corner classes come within about `1 %` of one another;
   - so `R = C_16 / C_p` is about `14/3 = 4.67`, not `16/3`.
4. **The coupling the record supports** (`SPEC_WC.md` section 0, each candidate cited by file):
   - **No record object couples two words.** Every read, drive and dynamics in the record acts on each momentum
     mode separately (`MOVING_READ1_STAKE.md`, Part 1, from `nu_derive1/ATTEMPT_2.md`, E1), and the words are
     momentum corners.
   - **The keystone's placed read** couples the copies of one word, not two words. It rests on an assumption (A1),
     choices C1 to C4, a read width, and the box size (`KEYSTONE1_STAKE.md`, "What K rests on").
   - **The price `0.0205`** is one line's slowing per unit of coupling. It is not an upkeep and not an exchange.
   - **The shared read of a closed set** (`CLAUDE.md` line 17; `HELD_READS1_STAKE.md` line 46) is the one
     set-dependent object, and it has no new constant. It makes a word's rent depend on its set. It adds no term
     coupling two states.

   So this campaign's "cross term" is the shared read's term: what a word costs inside its set, minus what it costs
   alone. It is not an exchange between words, because the record has none.
5. **The beat sector at rest.** By FRAME-SIXTEEN-1 S1, `b` sets the read's width from the beat `b` ahead. In a held
   state the width does not change, so the `b = 0` and `b = 1` states run identical arithmetic (WC's gate WCG4).
   - The neutron's set is distinct from the proton's as states, but costs the same, bit for bit.
   - `N = C_n / C_p = 1` is forced. The neutron row cannot separate the two routes on a held carrier.
6. **The origin under any read.** A state at `f = n` with no turn is left at `n` by every read and by the pump.
   Under any schedule, the `e` and `nu` words cost nothing (WC's gate WCG5).
7. **Result H of HELD-READS-1** (`HELD_READS1_RUN.txt` line 188), on the half-offset carrier:
   - the shared read `{0, 5, 10}` holds `rho_ss = 0.070255828` against `0.113704892949` for one read;
   - in absolute rent per mode that is `a (1 - rho)/(1 - a)`: `0.009391` against `0.008952`, a ratio of `1.049`.
8. **What the reviewer saw.** The blind reviewer of this draft ran its first sanity script at the staked point
   (`delta = h = 0.02`, `a = 0.01`) and saw `R1` there. The value was withheld from the drafter. The reviewer's
   off-point values, `4.602` and `4.566`, were reported to the drafter and moved the B3 rule (section 7).

## 3. The words, the sets and their reads (on WC's CORNERS carrier)

**States.** Index `i = 2 c + b`. `c` is `corner_index` (bit `j` set means `k_j = pi`), `b` is the beat sector, and
`Q = b + |n|/3 - 1` (`SIXTEEN_FORCED1_RESULTS.md`).

| `c` | corner | `|n|` | colour axis | own place | `b = 0`: word, `Q` | `b = 1`: word, `Q` |
|---|---|---|---|---|---|---|
| 0 | `(0,0,0)` | 0 | none | 0 | `e`, `-1` | `nu`, `0` |
| 1, 2, 4 | one `pi` | 1 | the `pi` axis | `0, 5, 10` | anti-up, `-2/3` | anti-down, `+1/3` |
| 3, 5, 6 | two `pi` | 2 | the `0` axis (`2, 1, 0`) | `10, 5, 0` | `d`, `-1/3` | `u`, `+2/3` |
| 7 | `(pi,pi,pi)` | 3 | none | 0 | `0` | `+1` |

A word's own place is `5 x` its colour axis, by `CLAUDE.md` line 17 ("Colour is which turn of the beat a thing
rides"). A colourless word reads at place 0, the frame's own start. The record does not pin the colour-to-turn
assignment for a word alone. By HELD-READS-1's A-flat, one read costs the same at every place to `3.8e-4`, and no
branch below rests on that choice.

**Sets** (state indices):
- the proton is `u` on `c = 3` and `c = 5`, and `d` on `c = 6`: states `{7, 11, 12}`;
- the neutron is `u` on `c = 3`, and `d` on `c = 5` and `c = 6`: states `{7, 10, 12}`;
- the sixteen is states `0 .. 15`.

**Reads.**
- In **run A, words alone,** each state read once at its own place.
- In **run S, words in their set,** every member of a set read at the union of its members' own places. The proton,
  the neutron and the sixteen all hold one word of each colour, so the union is `{0, 5, 10}` for each. In run S every
  state carries `{0, 5, 10}`. This is HELD-READS-1's comb `m = 3, s = 0`, "the three words in one beat".

Both runs use `delta = h = 0.02`, `a = 0.01`, stationary, with RENT-CUT-1's protocol: 4,000 held beats, the push, the
prediction, the cut and the restore.

## 4. The cost

- `r_w^A` and `r_w^S` are a state's RENT at held beat 4,000 in run A and in run S: absolute rent per beat. Each word
  is one state, so this is the rent fraction times the held population.
- A set's cost is `C_X = sum over w in X of r_w^S`, read with `wc_rent_set`.
- **The cross term** is `X_X = C_X - sum over w in X of r_w^A`: what closing the set adds to what its words cost
  alone.
- `R = C_16 / C_p`; `N = C_n / C_p`.
- A word is **free** when `r_w^S < 1e-12`. The **spread** of a set of words is
  `s = (max r - min r) / mean r`, taken over `r_w^S`.
- **The bar** is `0.012`, the measured ratio's relative error `0.065 / 5.364`. The table prints `s` in percent to
  three decimals, so the edge is `1.200 %`, and `R` to four decimals.

## 5. Gates

- **G1 the tier.** `SPEC_WC.md` reads outcome (a) or (b): WCG1 to WCG6 and WCG2m green, and WP1 to WP6, WP8, WP9
  and WP10 caught.
- **G2 RENT-CUT-1 on the uncoupled limit.** WC's HALF16 carrier, mask `{0}`, run by this campaign's own driver:
  - `rho_ss = 0.113704892949` within `1e-12`;
  - `|rent / rho_ss - 0.07873| < 5e-6`;
  - H1 `< 1e-12`, H2 `< 1e-12`, H3 `< 1e-10`, H4 `< 1e-12`;
  - half at beat `41`.
- **G3 the books per state.** In runs A and S, for each of the 14 paid states: H2 `< 1e-12` and H3 `< 1e-10`.
- **G4 the beat sector at rest.** In runs A and S, `r_(2c)` and `r_(2c+1)` are equal in every bit, for each `c`.
  EXACT.
- **G5 the free corner.** States 0 and 1: `r < 1e-15` and `|rho - 1| < 1e-14`, in both runs.
- **G6 the word map, from the carried table**, in integer ninths. Each state's `|n|` is counted from WC's carried
  `g` table, not from `c`: it is the number of axes `a` with `g = 2` at a size-1 sub-step of axis `a`. Then, from
  `Q = b + |n|/3 - 1`:
  - `sum Q = 0` and `sum Q^2 = 48/9` over the 16 states;
  - the proton (the states the host's corner map selects): `sum Q = 1`, `sum Q^2 = 9/9`;
  - the neutron: `sum Q = 0`, `sum Q^2 = 6/9`;
  - each set holds one `|n| = 2` corner of each colour axis.

  EXACT.
- **G7 the sum.** For each set, `wc_rent_set` equals the sum of its states' RENT taken one by one in rising index.
  EXACT.
- **G8 the schedule.** Each state's mask, read back from WC's META, is its own place in run A and `{0, 5, 10}` in
  run S. EXACT.

## 6. Plants

plants: each must turn its named gate red. It **fails** (instrument fault, B0) if that gate stays green. Each plant
was worked out for WC's CORNERS states, not carried over from another carrier. Each is nonzero in the states named in
its row.

| plant | gate | the failing outcome | nonzero in |
|---|---|---|---|
| (i) the complement corner map, bit set when `k_j = 0` | G6 | the host selects the proton's states on corners whose carried table gives `|n| = 1`, so its `sum Q` reads `0`, not `1`: red by 9 ninths | the word map |
| (ii) `b = 1` states read with width `2 h` | G4 | `r_(2c+1) != r_(2c)` at the paid corners: red | the 7 paid `b = 1` states |
| (iii) the cut predicted with `a_pred = 0.011` | G3 (H3) | H3 above `1e-10` (RENT-CUT-1's plant (ii) read `1.1e-2`): red | the 14 paid states |
| (iv) a set's cost read as its mean RENT | G7 | the proton's sum against its mean differs by a factor 3, about `1.9e-2` absolute: red | the three sets |
| (v) in run S, the proton's `d` state left at its own place `{0}` | G8 | its mask reads `{0}`, not `{0, 5, 10}`: red | state 12 |
| (vi) the half-offset table at the corners (`k = pi/2, 3 pi/2`) | G5 | the origin is no longer free: `r_0` above `1e-3`: red | every state, the origin included |

## 7. Branches

The branch is read from run S on the WC kernel. Run A, the lane's values, and `held_reads.rs`'s values for the same
schedules are reported beside it. Exactly one fires, taken in this order. The free-word counts make the first three
exclusive.

- **B0 fault.** Any of G1 to G8 is red, or a plant is not convicted. Nothing is read.
- **B1 per squared charge.** The free words are exactly the two `Q = 0` words (states 1 and 14), and `r_w^S / Q_w^2`
  has spread `<= 1.2 %` over the other 14. The cost of a word goes with its squared charge; `R` is about `16/3`
  and `N` is `2/3`.
- **B2 per word.** No word is free, and `s <= 1.2 %` over all 16. The premise holds: `R` lies within the bar of
  `16/3`.
- **B3 free leptons.** The free words are exactly `e` and `nu` (states 0 and 1). `R`, its distance from `14/3`,
  and the spread of the 14 paid words are reported. (A window on `R` was dropped after review: off the staked
  point the ratio moved to `4.602` and `4.566`, so a window would decide on the parameters, not on the free words.)
- **B4 neither.** None of B1 to B3: the free words are some other set. The table of `r_w^S`, `R`, `N` and the cross terms is the finding.

## 8. Prediction

**Forced before the run.**
- B1 cannot fire: state 14 (`Q = 0`, corner `(pi,pi,pi)`) turns `0.48` rad per beat and is paid, and state 0
  (`e`, `Q = -1`) is free.
- B2 cannot fire: states 0 and 1 are free (section 2, item 6).
- `N = 1` exactly (item 5).

**Staked.**
- Branch B3: exactly states 0 and 1 free.
- `R` near `14/3` and below it, about `4.6`; reported, not windowed.
- `X_p > 0`, `X_n > 0` and `X_16 > 0`: closing a set raises its cost per word. Result H gives about `5 %` per paid
  word.

**Reported.** `r_w^A` and `r_w^S` per state, `rho_ss`, the rent fractions, the half-life after the cut per state,
`R` in run A beside `R` in run S, its distance from `14/3`, and the spread of the 14 paid words.

## 9. What the walk's record cannot supply here

- **A coupling between two words.** None is in the record (section 2, item 4). The cross term measured here is
  the shared read's, and it is mode by mode. Whether two words' states pull on each other needs an operator that
  mixes momentum modes. The only one in the record is the keystone's placed read, which rests on A1 and couples
  copies of one word.
- **A beat sector that costs something at rest.** `b` changes arithmetic only under a history that moves, where a
  held state has no steady state. The neutron can be held as distinct states but not priced apart from the proton.
- **A paid origin.** The flavour turn is zero at `k = 0` under every schedule, so the `e` and `nu` words cost
  nothing on any held carrier built from the record's flavour turns.

## 10. Staked alongside WORD-COST-2 and WORD-COST-3

The research lead chose to run more than one reading and compare them (2026-12-07). Two campaigns are staked
alongside this one, not in place of it, and none changes another's branches:
- WORD-COST-2 (`WORD_COST2_STAKE.md`) reads each word's own squared charge on the same carrier;
- WORD-COST-3 (`WORD_COST3_STAKE.md`) reads each closed set as one group.

The section below is shared by all three, word for word.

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

misfits: M-VOLUME-SCALE (contacted: the carriers are lattices of 2 and 16 per axis; the modes do not couple, so no
per-state value depends on the lattice's size, and WC's WCG2 holds the corners to the instrument's Full32 corners),
M-PLANT-OBS (each plant worked out on the CORNERS states, section 6), M-PLANT-SECTOR (each plant's nonzero states
named in its row), M-DEVICE-CLASS (contacted: the branch is read on the kernel; the lane is held to its bits by
WC's WCG7).

witness: none (the per-word rent table is a computation on the engine's carrier; no Lean statement of it exists, and
none is claimed)
