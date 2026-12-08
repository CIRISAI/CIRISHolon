# WORD-COST-3 stake: the cost of a closed set, read as one group

Frozen 2026-12-07 after two blind reviews, committed alone before any code. Campaign 136 (a), third reading. It runs on the kernel tier WC
(`engine/kernel/SPEC_WC.md`, frozen), which does not exist yet. No code exists, and no number below has been computed by machine.

**Disclosure, amendment grade.** This stake was written after the drafts of WORD-COST-1 (`WORD_COST1_STAKE.md`) and
WORD-COST-2 (`WORD_COST2_STAKE.md`) showed a flaw they share: each reads every word alone. The record says a word's
charge is carried by its closed set read together.
- `CLAUDE.md` step 9: "No single pattern holds exactly a third; the patterns come in groups of three, and each group
  read together holds exact thirds. Checked on 2,450 reads."
- Behind it: `conformance/omega/HELD_CHARGE1_RESULTS.md`, Part B, branch ORB-HOLDS ("Every one of the 36 groups,
  read together at a word, leaves exact thirds ... The thirds of the words are a property of the group, not of a
  member"); `HELD_CHARGE1_STAKE.md` COR-2 (line 61, the orbit share `F_O`) and G-W (b) (line 133, orbit sums
  reproduce the lattice-wide thirds); `HELD_READS1_STAKE.md` line 46 (`m = 3, s = 0` is "the three words in one
  beat").

The research lead named the flaw (2026-12-07). Reading (c), the frame count, was added on the research lead's word the same day,
as a forcing from the beat's geometry. It came after (a) and (b) were drafted, and before any run. This stake is staked **alongside** WORD-COST-1 and WORD-COST-2, not in
place of either. Their gates, branches and predictions do not change. All three go to the shared COMPARE section
below, which is word for word the same in all three (checked by diff). It was extended for this stake before any of
the three ran.

**Second review.** A second blind reviewer read this stake and worked off the staked point only (`delta = h = 0.03`,
`a = 0.015`). Its findings are applied. It showed that G11 cannot tell an origin paid at zero turn from a free one
on this carrier (the origin's `g` is exactly `0`), so C2's origin clause is decided before the run. It also showed
that `Fr` counts words, not frames: reading (c) is restated as the premise counted per word, beside paper 5's own
frame count. Its off-point approach rents along an axis were `3.41e-4, 3.83e-3, 8.80e-3, 1.14e-2`.

The drafter knew, before writing, the two earlier drafts' hand predictions (upkeep ratio about `14/3`; own-share
squared charge `138/25`), the hand derivation's `16/3`, and the corner shares worked out from `SUBS` (WORD-COST-2,
section 8).

## 1. The question

When each closed set is read as one group, as the record says charge is carried:
- **(a)** does the summed squared charge give the sixteen-to-proton ratio `16/3`, and what does it give the neutron?
- **(b)** does the group-held upkeep give it?
- **(c)** counted per word (`Fr`), does the walk's held group pay three units for the closed three and sixteen for
  the sixteen? Paper 5's frame count is reported beside it.

**The hypothesis of (c).** The research lead's reading: a closed set of three, one of each colour, covers the beat's
three frames once.
- **The 3 is the beat's frame count, forced by the geometry.** A beat is three frames (`CLAUDE.md` step 2). Colour
  is the frame a word's beat starts on (paper 5, `papers/5/sixteen.tex` line 39; FRAME-SIXTEEN-1). The walk's
  measure of the start phase is the cycle `sigma`: `set(sigma k) = set(k) + 5`, one frame, and `sigma^3` is the
  identity (`HELD_CHARGE1_STAKE.md` COR-2 and G-ORB). The 3 is the order of `sigma`, not a choice.
- **The 16** is the 8 Weyl nodes times the 2 beat sectors (SIXTEEN-FORCED-1, the pieces table).
- **`Fr` counts words.** It gives one unit to each word, so `Fr(16)/Fr(p) = 16/3` is the premise "equal cost per
  word" restated, not a frame count derived from the beat. Paper 5's own count is `m`, the frames before the read
  (line 39: "the number of frames before the read"). Summed, it gives `24` for the sixteen and `6` for the proton,
  a ratio of `4`; the neutron's `m` sum is also `6`. Both counts are reported.
- **The run's role** is the check that the walk's held group pays by `Fr`: one unit per word, the closed three
  at three, the sixteen at sixteen, and the neutron at the proton's cost.

## 2. The groups

The words are the 16 states of WC's CORNERS carrier: index `2 c + b`, corner `c` (bit `j` set means `k_j = pi`),
and `Q = b + |n|/3 - 1`. The record's group is the cyclic orbit
`sigma (k_1, k_2, k_3) = (k_3, k_1, k_2)` (`HELD_CHARGE1_STAKE.md` COR-2). On the corners there are four orbits:

| orbit | corners | words | read at | its group share |
|---|---|---|---|---|
| `O_0` (size 1) | `c = 0` | `e`, `nu` | `15` (or `0`) | `0/0`: section 4 |
| `O_1` (size 3) | `c = 1, 2, 4` | anti-up, anti-down | `10` | `F_O(10)`, staked `2/3` |
| `O_2` (size 3) | `c = 3, 5, 6` | `d`, `u` | `5` | `F_O(5)`, staked `1/3` |
| `O_3` (size 1) | `c = 7` | `Q = 0`, `Q = +1` | `0` | `F_7(0) = 0` |

A colour triplet is a size-3 orbit, its three colours read together. A lone corner is a size-1 orbit, its own set, as
HELD-CHARGE-1 has it ("their orbit read is the mode").

## 3. The observables

**(a) The group-read squared charge.**
- **The group read.** In WC's moving mode (no pump, S1R's schedule, `T = 256, 512, 1024`, three-point Richardson),
  each orbit's `b = 0` states are read at the orbit's place, and the read returns one number for the group:
  - `P_O(p)` is `wc_rho_set` over the orbit's states, the sum of `f . n` (the scale drops out of `F_O`);
  - `D_O(p) = T (P_O(p) - P_O(0))`;
  - `F_O(p) = D_O(p) / D_O(15)`.

  A group read gives no answer per member, so each word of the orbit carries the group's share:
  `Q_w = b_w - F_O(p_O)`, where `b_w` is the word's label under the sign map.
- **Does the record measure it as defined?** Yes, with one addition to the carrier.
  - HELD-CHARGE-1 computed `F_O` exactly (Part B), and G-W (b) showed on the walk that orbit sums reproduce the
    lattice thirds. The orbit's summed response is
    the group read by the carrier's linearity.
  - On the corners it has not been run. WC adds the set read `wc_rho_set` (SPEC_WC section 5) and nothing else.
- **The set's value.** `G_X = sum over w in X of Q_w^2`.
  - The proton is `u, u, d` on `O_2`.
  - The neutron is `u, d, d` on `O_2`.
  - The sixteen is all four orbits, both sectors.

**(b) The group-held upkeep.**
- **The group hold.** The set is held as one balanced load: every member under the shared read `{0, 5, 10}`, with
  the pump `Pump::Linear(0.01)`, RENT-CUT-1's protocol.
- **The cost.** `H_X` is `wc_rent_set` over the set's states at held beat 4,000 (also reported as the sum of
  `rent / rho_ss`): the absolute rent per beat of the
  group as one number.
- **Does the record measure it as defined?** Yes, with nothing added. It is WORD-COST-1's run S read as a group sum.
- **What that forces.** The carrier's modes do not couple, so the group's rent is the sum of its members' rents
  exactly (WC gates WCG2 and G7 below). In particular `H_X = C_X` of WORD-COST-1, bit for bit.
- **What the carrier would have to add.** For a group hold to be anything but the sum of its words, the record
  would have to supply an operator that mixes two corners. It has none (`MOVING_READ1_STAKE.md` Part 1).

**(c) The held group counted in frames.**
- **What the carrier measures directly, and why.** WC measures two things that bear on (c). It does not measure
  upkeep per frame: the pump acts once per beat, and the record has no per-frame pump.
  - **The frames, from the orbit, not from the read mask.** A word's start frame is its corner's place in its
    `sigma` orbit, read from the walk by G4 (`g_s(sigma k) = g_(s-5)(k)`, exact). The read mask is written by the
    host, so counting reads would count our own schedule. The cover is therefore read from the orbit.
  - **The payment, from the rent.** The group-held upkeep `H_X` of (b), per beat.
- **The word count of a set**, `Fr(X)`, is one unit per word. The 12 coloured words each have a start frame,
  measured by the orbit. The 4 words on the lone corners (`c = 0, 7`; `m = 0` or `3` in paper 5) carry no start
  frame: paper 5, line 63, says "for `m in {0,3}` all three start phases give the same set". They count one frame
  each, as a word.

  | set | words | start frames covered | `Fr` | paper 5's `sum m` |
  |---|---|---|---|---|
  | one word (`d` on `c = 6`) | 1 | one | 1 | 2 |
  | the proton (`u, u, d` on `{3, 5, 6}`) | 3 | the three, once each | 3 | 6 |
  | the neutron (`u, d, d` on `{3, 5, 6}`) | 3 | the three, once each | 3 | 6 |
  | the sixteen | 16 | each four times, plus 4 lone-corner words | 16 | 24 |

- **The payment check.** The walk pays by the count when the rent per word, `H_X / Fr(X)`, is one number over the
  four rows. `H_X` is also reported as the sum of `rent / rho_ss` over the set's states. The rows' payment ratios are `H_16 / H_p` against `16/3` and `H_n / H_p` against `1`.

## 4. The origin under a group read

`O_0` is a size-1 orbit, so its group read is the mode, and the walk gives the same answer as before. The corner
`(0,0,0)` has no turn, so `D_0(p) = 0` at every place and `F_0 = 0/0`.

**The convention.** `F_0 = 1`: the origin's words are read at place 15, and `F(15) = D(15)/D(15) = 1` defines the
unit.
- The justification is the record's own. FRAME-SIXTEEN-1 S1 found the sectors `(b, j) = (0, 0)` and `(1, 3)` "the
  same moment of the walk".
- Place 15 of one beat is place 0 of the next. So the origin's two readings in the record are `F_0 = 1` (place 15)
  and `F_0 = 0` (place 0).

**How the ratio moves.** With `F_0 = x`, the two origin words contribute `x^2 + (1 - x)^2`.
- At either record reading, `x = 1` or `x = 0`, they contribute `1`. The sum does not depend on which.
- Read at a half (`x = 1/2`, not a place the record gives the origin), they contribute `1/2`, and `R` is
  `29/6 = 4.833`.
- Leaving the origin out, `R` is `13/3 = 4.333`.

The proton and the neutron do not touch the origin.

Under (b) the origin is not `0/0`: its rent is `0`, measured (WC gate WCG5).

## 5. Gates

- **G1 the tier.** `SPEC_WC.md` reads outcome (a) or (b), with WCG2m green and `wc_rho_set` in the pins.
- **G2 RENT-CUT-1 on the uncoupled limit.** `rho_ss = 0.113704892949` within `1e-12`,
  `|rent/rho_ss - 0.07873| < 5e-6`, half at beat `41`.
- **G3 the thirds, lattice-wide.** HALF16, `F(5) = 0.333334` and `F(10) = 0.666666`, each within `2e-6`
  (three-point).
- **G4 the orbits.** On the corners, `sigma` maps `c` to `sigma c` with `sigma^3 = identity`. The orbits are
  `{0}`, `{1, 2, 4}`, `{3, 5, 6}`, `{7}`, and `g_s(sigma k) = g_(s-5)(k)` for all `s`. EXACT.
- **G5 the group thirds.** `|F_O2(5) - 1/3| <= bar_O` and `|F_O1(10) - 2/3| <= bar_O`. The bar is
  `bar_O = max(2e-6, 10 rem_O)`, with `rem_O` the orbit's own ladder disagreement (HELD-CHARGE-1's rule for orbit
  quantities).
- **G6 the group read is the summed response.** For `O_1` and `O_2`, `D_O(p)` from `wc_rho_set` equals the sum of
  the members' `D_c(p)` read one by one, within `1e-13` relative, at `p = 0, 5, 10, 15`.
- **G7 the group hold is the sum.** For the proton, the neutron and the sixteen, `wc_rent_set` equals the sum of the
  members' RENT one by one, bit for bit. EXACT.
- **G8 the lone corners.** `|F_7(0)| <= bar_O`, and `|D_0(p)| < 1e-12` at every place.
- **G9 the word map.** As WORD-COST-1's G6: `|n|` counted from the carried table, in integer ninths. EXACT.
- **G11 the origin, measured.** The origin's turn is `0`, so its share is `0/0`. The carrier measures three things
  there. It checks that the carrier's rent is continuous to `0` at zero turn. On a carrier built from the record's
  flavour turns this is fixed by construction (`g = 1 - cos 0 = 0` exactly, so the rent is exactly `0` and `rho_ss`
  exactly `1`), and the row is reported, not read as a finding:
  - (i) on CORNERS, states 0 and 1 under both schedules (`{0}` and `{0, 5, 10}`): the rent per beat and
    `rho_ss`. Bars: a free origin reads `r < 1e-15` and `|rho_ss - 1| < 1e-14` (WC's WCG5).
  - (ii) the approach, a reported row on WC's AXIS32 carrier (`SPEC_WC.md` section 2), which adds no constant.
    For each axis `a` and `m = 1 .. 4`, `k = (2 pi m/32) e_a`: the rent `r_a(m)`, `rho_ss`, the turn per beat
    `theta = delta sum_s g_s`, and the ratios `r_a(m)/r_a(1)`.
  - Expected by hand: near `k = 0` the turn goes as `k^2` and the unpaid part of the held value as `theta^2`, so
    `r_a(m)` falls toward `0` about as `k^4` (`r_a(2)/r_a(1)` approaches `16` only when `theta << a`; reported).
  - A carrier that did pay at zero turn would show `r` at the corner itself `>= 1e-12`, or an approach row whose
    rent does not fall toward `0` as `m` falls (`r_a(1) >= r_a(2)` on some axis). This one cannot, by construction.
- **G10 the cover.** The proton's and the neutron's corners form one `sigma` orbit, with start frames `0, 1, 2`,
  each once: `Fr = 3`. The sixteen counts `Fr = 16`: 12 coloured words over the three start frames, 4 to each, and
  4 lone-corner words. EXACT.

## 6. Plants

plants: each must turn its named gate red. It **fails** (instrument fault, B0) if that gate stays green. Each plant
was worked out on WC's CORNERS and HALF16 states, and each is nonzero in the states named in its row.

| plant | gate | the failing outcome | nonzero in |
|---|---|---|---|
| (i) **one member read alone**: `O_2`'s share taken from `c = 6` by itself | G5 | `F` reads `1/4`, not `1/3`, off by `0.083`, about `4e4` bars: red | state 12 (`c = 6`, `b = 0`) |
| (ii) the orbit built from a swap (`(k_2, k_1, k_3)`) in place of the cycle (HELD-CHARGE-1's plant (xiv)) | G4 | `sigma^3` is not the identity, and the triplets are not `{1,2,4}`, `{3,5,6}`: red | the six coloured corners |
| (iii) the group read as the mean of the members' shares weighted `1, 1, 2` | G6 | `D_O` from the set differs from the plain sum by `(2 D_3 - D_1 - D_2)/12`, nonzero at places 5 and 10: red | `O_1`, `O_2` |
| (iv) a set's hold read as its mean RENT | G7 | off by a factor 3 (proton) or 16 (sixteen): red | the three sets |
| (v) the history held still | G3, G5 | `D` reads rounding noise, and `F` a meaningless value far off `1/3`: red | every state |
| (vi) the complement corner map | G9 | the proton's states carry `|n| = 1` in the table, so its `sum Q` reads `0`: red | the word map |
| (vii) **a group counted as one frame**: the proton's `Fr` taken as `1` (one orbit, one frame) | G10 | `Fr(p)` reads `1`, not `3`: red | the proton's and the neutron's sets |
| (viii) a lone-corner word counted as the whole beat (3 frames), because all three starts give its set | G10 | `Fr(16)` reads `24`, not `16`: red | the 4 lone-corner words |
| (ix) the origin's table row replaced by corner `c = 1`'s (a turn at the origin) | G11 (i) | the origin's rent reads about `9e-3` per beat, not below `1e-15`: red | states 0 and 1 |
| (x) AXIS32 built with `m` reversed (`k = 2 pi (5 - m)/32`) | G11 (ii) | `r_a(1) > r_a(4)`: red | the 12 AXIS32 states |

## 7. Branches

There are three lines, one per observable. Exactly one branch fires in each line, taken in order.

**Line A, the group-read squared charge** (origin by the convention of section 4):
- **A0 fault.** Any of G1 to G9 red, or a plant not convicted.
- **A1 thirds, and `16/3`.** G5 within its bar, and `|R_A - 16/3| <= u_A`, where
  `u_A = R_A (u_G(16)/G_16 + u_G(p)/G_p)` and `u_G(X) = sum over w of 2 |Q_w| delta_O`. The group read gives
  `16/3`. As in WORD-COST-2 after review, `R_A` is read from the exact orbit shares once G5 is green. `delta_O` is the
  largest measured `|F_O - exact|`, and the ladder moves `T` up by factors of 4 until `delta_O <= 1e-4` (UNRESOLVED
  at `65536`).
- **A2 thirds, not `16/3`.** G5 within its bar, and `|R_A - 16/3| > u_A`. (The arithmetic of section 8 says this
  cannot happen once the thirds hold. Its firing would mean the word map or the sums are at fault, and it is listed
  so that every outcome has a branch.)

**Line B, the group-held upkeep:** WORD-COST-1's branches B1 to B4, word for word, read on `H_X` in place of `C_X`.

**Line C, the payment by frames** (needs G10 green; the paid frames are the states with `r >= 1e-12`):
- **C0 fault.** As A0, or G10 or G11 (i) red.
- **C1 the walk pays by the count.** `H_X / Fr(X)` has spread `<= 1.2 %` over the four rows of (c). Hence
  `|H_16 / H_p - 16/3| <= 0.064` and `|H_n / H_p - 1| <= 0.012`. The held group pays one beat for the closed three
  and sixteen frames for the sixteen.
- **C2 every frame but the origin's.** Not C1. The unpaid frames are exactly the two origin words (`r < 1e-12`),
  and G11 reads the origin free: its rent falls toward `0` along every axis (`r_a(1) < r_a(2) < r_a(3) < r_a(4)`
  for `a = 0, 1, 2`). `H_16 / H_p`, its distance from `14/3`, and the rent per frame over the other 14 frames are reported.
- **C3 neither.** The rent per frame, the unpaid frames, the two ratios and G11's rows are the finding. If G11 (ii)'s
  approach rent does not fall toward `0`, C3 names the origin as a
  break in the walk's rent at zero turn.
- **How the origin enters C1.** C1 needs every frame paid, the origin's included. If G11 (i) reads the origin free,
  C1 cannot fire, whatever the other 14 frames pay.

## 8. Prediction

**Line A, worked by hand before the run:**
- `F_O2(5) = (1/2 + 1/4 + 1/4)/3 = 1/3` and `F_O1(10) = (1/2 + 1 + 1/2)/3 = 2/3`, the corner shares of WORD-COST-2
  section 8 averaged over each orbit.
- Every word then carries its third, so:
  - `G_p = (2/3)^2 + (2/3)^2 + (1/3)^2 = 1`;
  - `G_n = (2/3)^2 + (1/3)^2 + (1/3)^2 = 2/3`;
  - `G_16 = 16/3`.
- So `R_A = 16/3 = 5.333` and `N_A = 2/3`.
- Staked: **A1**, with `R_A = 16/3` within `u_A`.

**Line B:** `H_X = C_X` exactly. Staked: **B3** of WORD-COST-1 (free leptons, `R_B` near `14/3`, about `4.6`), with
`N_B = 1`.

**Line C:**
- `Fr` gives the proton 3, the neutron 3 and the sixteen 16: the premise, counted per word. Paper 5's `m` count
  gives 6, 6 and 24, a ratio of 4.
- On WC the payment is the upkeep of (b). The origin's two words are free there, by construction (G11), so the walk
  pays 14 of the sixteen's 16 units.
- Staked: **C2**: the unpaid words are exactly the origin's two, `H_16 / H_p` is about `4.6`, and `H_n / H_p = 1`.
  C2's origin clause is decided before the run (second review, above).

**What it adds up to:**
- the group read reproduces `16/3` from the walk's measured shares;
- it gives the neutron `2/3`, not the measured `1.0014`;
- the group-held upkeep is the word-by-word upkeep, because the record couples no two words, and it gives the
  neutron and not the ratio;
- counted per word, `Fr` restates the premise. The walk pays it on every word but the origin's two, the same free
  corner that sets (a)'s convention. Paper 5's own frame count gives `4`, not `16/3`.

## 9. What the record cannot supply here

- **The origin's share.** The origin corner never turns, so its share is `0/0` under any read. The convention of
  section 4 rests on the record's two readings of its place, and both give the same sum.
- **A group hold that is more than its members.** No operator in the record mixes two corners, so upkeep is
  additive on every set.
- **A paid origin frame.** The count gives the `e` and `nu` words a frame each, but the corner that carries them
  never turns, so holding it costs nothing on any carrier built from the record's flavour turns. Whether the walk
  pays those two frames by another route is owed as a run.
- **A measured `b`.** The beat sector enters (a) as the sign map's label. Its moving-mode offset is reported in
  WORD-COST-2.

## 10. Staked alongside WORD-COST-1 and WORD-COST-2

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

misfits: M-VOLUME-SCALE (contacted: the carriers are lattices of 2, 16 and 32 per axis; orbit shares are per mode summed,
and G3 holds the lattice-wide thirds), M-PLANT-OBS (each plant worked out on WC's states, section 6), M-PLANT-SECTOR
(each plant's nonzero states named in its row), M-DEVICE-CLASS (contacted: the branch is read on the kernel; the lane
is held to its bits by WC's WCG7).

witness: none (the corner orbit shares are a computation on the engine's carrier; StraightLine.lean's step 9 states
the thirds of the frame's words, not of the corner orbits, and is not claimed as this stake's witness)
