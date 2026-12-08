# WORLDS-CENSUS-1 stake

FROZEN 2026-12-04. Committed alone before any code for it is built and before any band integral is taken on a world other than the four of Part 1. Numbers marked (scratch) are
arithmetic done while drafting. Nothing here was built or run. Follows `conformance/unify/BEAT_SURVEY2_PART1_RESULTS.md`, `conformance/omega/HELD_READS1_RESULTS.md`, `HELD_READS1B_RESULTS.md`,
`PERIOD_SPEEDS1_RESULTS.md`. Built on `worlds_census_prefreeze/REVIEW_V2.md` (nine blockers, eleven fixables, all applied) and the research lead's rulings.

**Rule of the stake.** No condition, property or scan may single out the reading P at offset 0 by its label or by where a quantity is measured from. Every quantity is intrinsic to the
reading (its own list, its own places) or is computed for every reading alike. P at offset 0 is named only where the question asks about it (the remainder read) and in the controls.

## The question

Part 1 of BEAT-SURVEY-2 cut the one beat into more sub-steps. The one-frame map `U` stayed the same to `1.6e-15`. The band price moved: `X_0 = 0.0204696` (P, 5 sub-steps per frame), `0.0186185`
(d6), `0.0184027` (d7), `0.0181753` (d9), each alike on the three axes. The reading to test: these are different worlds on one braid, and ours is the five-sub-step cut. A second way to make
worlds is the offset.

The centre of this campaign is one question: **do the readings of one braid share a conserved total, so that our reading's price is what is left when the other readings are taken from the
total?** Around it: what the readings share (a state); what distinguishes one reading (a special state); how one reading moves into the next (maps and fixed points); and which worlds pass the
conditions that are reads. A descriptive table of every reading is kept whatever the branches say. The stake can fail each reading it tests, and it has a branch for a structure nobody listed.

## Definitional facts (not reads)

Every cut is the same mask in the three frames, so every world has three frames and a word of `3 + 2 = 5` bits whatever its cut: the condition "bits = frames + 2 = 5" (W3a) is true of every world
by construction. The condition "bits = sub-steps per frame = 5" (W3b) is true exactly when `m = 5`, by definition of `m`. Neither is a read, neither discriminates, and neither enters a pass set,
a prediction or a branch. **"Five bits" tests nothing in this census.** The record carries the column `m`, so a reader can apply the five-sub-step filter by eye. G-W3 checks only that the code
computes the two counts correctly.

## The carrier

**The braid.** Beat P in matrix order, 0-indexed axes: `F(2,0,1) F(1,2,0) F(0,1,2)`, `F(o) = (o0,.5)(o1,.5)(o2,1)(o1,.5)(o0,.5)` (`lorentz3::beat_list`). Fifteen steps, three frames (`N = 3`), hop
weight `J = 3` on every axis. A sub-step on axis `a` with hop weight `alpha` is `exp(-i alpha k_a sigma_a)` (the `lorentz3` convention). `U(k)` is the matrix product.

**A cut of the frame.** Put the frame on the weight line `[0, 3]`. Its five steps occupy `[0,.5] [.5,1] [1,2] [2,2.5] [2.5,3]`. The quarter grid (the finest the d family uses) has seven interior
points: `.25 .75 1.25 1.5 1.75 2.25 2.75`. A **cut** is a subset `S` of them, a 7-bit mask `b0..b6` in that order; each step is split at the points of `S` inside it; the same cut in each of the three
frames. Sub-steps per frame `m = 5 + |S|`, `m = 5 .. 12`. `beat_split_list` is three masks only: d6 `{1.5}` (`0x08`), d7 `{1.25, 1.75}` (`0x14`), d9 `{.25, 1.25, 1.75, 2.75}` (`0x55`); P is `0x00`.
It panics for any other kind, so the census needs a new constructor. A cut only adds boundaries: every boundary of P is a boundary of every cut.

**Why the same cut in every frame.** The beat is one frame done three times with the axes turned one place. A list with the same cut in each frame maps to itself under (relabel axes `a -> a+1`,
move the first frame to the end): the shift lemma, which makes the three directions alike. Lists with different cuts in different frames lack it; they are a small test (Family 8).

**Two kinds of offset.** Both rotate the matrix-order list left by `o` places, `o = 0 .. 3m-1`. The beat is then the same product up to conjugation, `U_o = V^-1 U V` (`V` the first `o` entries):
the same `s(k)`, `omega` and first band `F`. They differ in the photon's frame clock. The clock has **slots**, one scalar-potential slot per frame boundary, at list positions taken **mod `3m`**
(the slot at `3m` is the slot at `0`); there are three distinct slots in every world.
- **Kind C (clock moves with the partition).** Slots at `0, m, 2m`. The frame is begun at another place.
- **Kind R (only the read place moves).** Slots at `j, j+m, j+2m` with `j = (m - o) mod m`. The first and last runs of the list are two parts of one frame. No slot is at the matrix end unless `j = 0`.
  The electron is read at another place; the frame is not moved.
At `o = 0 mod m` the two kinds are the same list (`j = 0`). `o` and `o + m` are the same list with the axes relabelled (the shift lemma, both kinds), so the distinct offsets are the `m` classes
`o = 0 .. m-1`. A **world** is (kind, cut, offset class). Name `<kind>c<mask hex>o<offset>`: P is `Cc00o0` (`Rc00o0` is the same list). The place of an offset on the weight line is its
**position** `x`; P's five classes sit at `x = 0, .5, 1, 2, 2.5`. The **reflection** `x -> 3 - x` maps the positions of a palindromic cut to each other; a position fixed by it is a **fixed class**.

**Counts (scratch, by formula).** Cuts with `m` sub-steps: `C(7, m-5)`. Cuts with at most `N`: `sum_{j<=N-5} C(7,j)`. Kind C worlds: `sum_{m=5}^{N} m C(7,m-5)`. Kind R new worlds (`o != 0`): the same
minus the number of cuts. Raw offsets: `3x` the worlds of each kind. Palindromic cuts: 16 of 128; with `m <= 9`: 11 (`1, 1, 3, 3, 3` at `m = 5..9`); with `m <= 8`: 8. One-point refinements (a cut and a cut
with one more point), `m <= 9`: `7+42+105+140 = 294`; (edge, common position) pairs: `7x5 + 42x6 + 105x7 + 140x8 = 2,142`. Different-per-frame lists: `2^21`; with at most `3N` sub-steps `sum_{j<=3N-15} C(21,j)`.

| N | cuts | kind C worlds | kind R new worlds | both kinds | raw offsets per kind | different-per-frame lists |
|---|---|---|---|---|---|---|
| 5 | 1 | 5 | 4 | 9 | 15 | 1 |
| 6 | 8 | 47 | 39 | 86 | 141 | 1,562 |
| 7 | 29 | 194 | 165 | 359 | 582 | 82,160 |
| 8 | 64 | 474 | 410 | 884 | 1,422 | 695,860 |
| 9 | 99 | 789 | 690 | 1,479 | 2,367 | 1,695,222 |
| 10 | 120 | 999 | 879 | 1,878 | 2,997 | 2,069,256 |
| 11 | 127 | 1,076 | 949 | 2,025 | 3,228 | 2,096,920 |
| 12 (whole grid) | 128 | 1,088 | 960 | 2,048 | 3,264 | 2,097,152 |

**Staging by kind.** The cheap conditions run on the whole grid for both kinds (2,048 worlds, `N = 12`). The band integral runs first on kind C, `N = 9` (789 worlds, it holds d9). It then runs on the
kind R worlds that pass the cheap reads (at most 690 new worlds), once G-WRAP is green.

**Quantities.**
- `X_j`, `PV_j`, `j = 0,1,2`, as `lorentz3c_formula run <level> <name>` prints them: `X = -[(2 pi)^-3 PV + c0]`, `c0` P's, `(2 pi)^3 = 248.050`. All worlds keep P's `R_IN = 1.0` and P's first band
  `F`. The axis mean of `PV_j` is `PV`, of `X_j` is `X`.
- A **point** is one evaluation of the band integrand at one loop momentum for `j = 0,1,2`. Level 1 has `1,580,544` points, level 2 `11,400,000` (printed by Part 1), level 3 `60,450,624` (scratch from
  `level()` and `dir_rule`: `18,816 x 84`, `60,000 x 190`, `146,016 x 414`).
- `PV_in`, `PV_out`: the parts of `PV` from points with `r < R_IN` (`tag` 0, 1) and from the fold shell (`tag` 2). New print in `run`.
- `F(p) = D(p)/D(3m)`: the share of the turn done before a read at place `p`, on the flavour carrier of HELD-READS-1 (`held_reads::shares`, `16^3` half-offset lattice, `T = 256, 512, 1024`, three-point
  Richardson). `F` is strictly increasing (HELD-READS-1 C2). `w_o = 3 (F(o+1) - F(o))`, `o = 0 .. m-1`, the increment of the share across sub-step `o`: the **weight the reading holds**. It is a difference,
  so it does not depend on where `F` is measured from. `F(p+m) = F(p) + 1/3`, so `sum_o w_o = 1`. (The flavour carrier turns by `(axis, 2 alpha)`; that bridge is used only here, not in W5.)
- The **Bloch axis** `n(k)` of a list's `U(k)` (`vs_of`), defined when `|v| >= 1e-6`. Where `|v| < 1e-6` (`U` is `+I` or `-I`: the mode `k = 0`, and for example `k = (pi,0,0)`, where `U = exp(-i 3 pi sigma) = -I`)
  there is **no axis**: the mode is in the **class Z** of that world. Z is counted per world and is outside the shared-mode rule. `U_o` is conjugate to `U`, so `Z` is the same set for every world (derived; G-Z).
  The **angle between two readings at `k`** is `sin theta = |n_a x n_b|`, the angle between axis lines (the eigenvalue pair is unordered), defined when neither mode is in Z. Two readings **share** the mode when
  `sin theta <= 1e-9` (`FREE_BAR`).
- The free-mode survey of HELD-READS-1: 32-lattice (`32,768` modes), reads along `e_1, e_2, e_3`, `(1,1,1)/sqrt3`, and the two generic reads, `FREE_BAR = 1e-9`. A place `p` of a list is read by the survey as the start of
  the product `list[p..] list[..p]`.

## The conditions that are reads

"Exists" is code on `beats/survey2` (written, not built or run, per `BEAT_SURVEY2_CODE_NOTES.md`) or in `holon-closure`; "new" is Rust owed.

| cond | meaning | evaluator that exists | new code |
|---|---|---|---|
| W1a | the list treats the axes alike | `gate_u`, `gate_screw`, `gate_ward` | `shift_invariant(list, slots)` |
| W1b | the three axis prices agree | `run`, E2 | the bar below; offset lists via `list_by_name` |
| W2 | the price is one finite number | `gate_e1`; C3 (P's own, same `F`) | G-F same; census names in `keeps_p_constants` |
| W4a | reads at the world's words leave exact thirds | `shares` (`held_reads.rs`), `p_of` (`dial1.rs`), fixed to P's 15 | list-general `shares` |
| W4b | the diagonal read holds no free mode at the world's word places | `survey_free`, `free_along`, fixed to P's 15 | list-general survey |
| W5 | nothing outruns one cell per frame | `group_velocity_beat`, `speed_ranges`, P only | list-general speed |
| W6 | the conserved total | none | next section |

**The pass set.** `B` is the worlds passing W1a, W1b, W2 and W4a. W4b is reported beside it (the set `B & W4b`). W5 is a theorem with a numeric gate, not a discriminator: it is a column, and a red
gate is B0. Every pass-set table has the column `m`.

**W1.** W1a, list level: `max |U_world - U_P|` over 1000 `k` below `1e-14` at offset 0; at an offset `|| U_o - V^-1 U V || < 1e-14` and `|s_o - s_P| < 1e-13`; `gate_screw` and `gate_ward` below `1e-12`;
`shift_invariant`: the sub-step sequence and the slot positions equal themselves under relabel plus rotation by the length of frame 0. W1b, price level (staged): spread `max_j X_j - min_j X_j`. Part 1's
spreads at level 2, from its table (scratch): P `0.0204696000 - 0.0204695950 = 5.0e-9`; d6 `0.0186185419 - 0.0186185408 = 1.1e-9`; d7 `0.0184027358 - 0.0184027294 = 6.4e-9`; d9
`0.0181753168 - 0.0181752959 = 2.1e-8`. The largest is `2.1e-8`; five times it is `1.05e-7`; the bar is **`1e-7` at levels 2 and 3**. Level 1 has no banked number: its bar is the survey's covariant bar
**`1e-6`**, a screen only. A reading's level-1 spread must be below `3e-7` on the control P (G-L1), or the level-1 stage is skipped.

**W2.** `gate_e1` passes (`|D_j| <= 3e-5` at `r = 1e-5, 3e-5`; step between them `<= 3e-5`; dropped core `< 1e-5`) and G-F same passes (`max |s_world(l) - s_P(l)| < 1e-13` over 1000 `l`, so C3, G-F, G-test, G-sing
are P's own). `N = J = 3` for every world: the derived condition for no origin logarithm.

**W4a (thirds, relative).** The world's word places are its three slot positions. Measured from the reading's own first place (place 0 of its list `U_o`'s product), `F(m) = 1/3` and `F(2m) = 2/3` to **`5e-6`**
on three-point values, and `F(0) = 0`, `F(3m) = 1` to `1e-12`. The bar: P's record is `0.333334`, `0.666666`, off by `6.7e-7`; `7.5 x 6.7e-7 = 5.0e-6`, the factor allowing for a cut's different Richardson remainder.
For kind R the same form: `F(o + mj) - F(o) = j/3`, measured from the first word place `o`, so `F` of the base list is differenced, never read from the base list's place 0. (The absolute form is dropped: it selects the
base place 0 by the choice of origin.)

**W4b (empty words).** The number of free modes of the diagonal read `(1,1,1)/sqrt3` at the world's word places (positions of its slots in the base list: `o, o+m, o+2m`). The same for both kinds, since the
survey reads `U_o`. W4b passes when the count is zero. HELD-READS-1: none at places 0, 5, 10 of P; `12, 20, 20, 12` at places 1 to 4. It is its own condition.

**W5, a theorem.** Claim: for every list whose axis-`a` sub-steps (each `exp(-i alpha k_a sigma_a)`) have weights summing to `J_a`, the quasi-energy `omega` of `U(k)` has `|d omega / d k_a| <= J_a`, so the speed in cells per
frame, `v_a = (d omega / d k_a)/N`, is at most `1` when `J_a = N`. Sketch: `dU/dk_a` is a sum, over the sub-steps on axis `a`, of `U` with one factor `X_s` replaced by `-i alpha_s sigma_a X_s`. So
`-i U^+ dU/dk_a = sum_s alpha_s W_s^+ sigma_a W_s` with `W_s` unitary (a product of sub-step factors), whose operator norm is at most `sum_s alpha_s = J_a`. For a nondegenerate eigenphase, Hellmann-Feynman gives
`d(eigenphase)/dk_a = <psi| -i U^+ dU/dk_a |psi>`, bounded by that norm; `omega = atan2(|v|, s)` is the magnitude of the eigenphase and has the same bound wherever it is differentiable. A cut splits a step into steps of the
same total weight; an offset conjugates `U`; neither changes `J_a`, `N` or the spectrum. The bound is attained at `k = k_a e_a`, where every sub-step on axis `a` adds. So W5 holds for every world and cannot tell worlds
apart; the stake says so. **G-SPEED-ALL** verifies it numerically on every census world: `max |v_a| <= 1 + 1e-6` on the 32-lattice and on 1000 random `k` (central difference `h = 1e-5`), and `|max - 1| < 1e-6` at the axis waves.

## W6, the conserved total (the centre)

### (a) The candidates in the code, and whether each is the same however the braid is cut

A candidate is a number computed per world or per cut. "Conserved" means the same for every cut and offset it ranges over, to the tolerance stated with it. The tolerances come from arithmetic, not from the run.

**Derived candidates (no band integral; gates; failing one is B0).** What every reading shares by construction.

| id | total | why it splits over readings | tolerance and its arithmetic |
|---|---|---|---|
| K1 | `s(k) = tr U / 2` and `det U = 1` | `U_o = V^-1 U V`; a cut regroups one product | `1e-13` (Part 1's worst `U` difference `1.6e-15`, times 60) |
| K2 | the Ward sum `sum_s qhat_s (-V_s) = U(k+q) - U(k)` | it telescopes, whatever the cut | `1e-12` (`gate_ward` bar; Part 1 worst `1.8e-15`) |
| K3 | `sum_o w_o = 1`; `F(p+m) - F(p) = 1/3` | the shift lemma | `1e-12`; `5e-6` for the thirds (W4a bar) |
| K4 | the block-summed vertex at `q = 1e-6` | the cut's vertex difference vanishes with `q`; the gate relies on `O(q^2)`: Part 1 saw `0.144` at generic `q` and `3e-14` at `q = 1e-6` (`0.144 x 1e-12 = 1.4e-13`); an `O(q)` law would give `1.4e-7`, above the bar | `1e-9` (`gate_v` bar) |
| K5 | the local form near the origin (`D_j = 0`, `N = J`) | leading order in `k` sees only the total weight `J` | `3e-5` (E1 bar) |
| K6 | volume of `F` and the six boundary zeros `(pi/J) e_a` | `F` is set by `s`, a trace | `1e-12`; Part 1: `4.95968318` on all four lists |

**Price candidates (staked on the band integral).** For a cut `c` with `m` sub-steps and `PV^k(c,o)` the level-3 axis mean of kind `k` (C or R):

| id | total | meaning |
|---|---|---|
| T_w^k | `sum_{o=0}^{m-1} w_o PV^k(c,o)` | each reading weighted by the weight it holds (one candidate among those found, as ruled) |
| T_0^k | `(1/m) sum_o PV^k(c,o)` | the plain mean over offsets |
| T_S^k | `sum_o PV^k(c,o)` | the plain sum; a sum of `m` terms carries `m` times the level error, so its tolerance is scaled by `m` (below) |
| T_m | `PV(c,0)` | the reference row: Part 1 already reads it (below) |

**The test set** is `{P, d6, d7, d9}`: 27 kind C worlds (5, 6, 7, 9 offsets) and 23 new kind R worlds. **Tolerance (derived).** `dPV = -(2 pi)^3 dX`. P's level 2 to 3 change in `X` is `4.365e-5`
(`0.02046959693 -> 0.02051324617`). Twice it is `8.73e-5`, rounded up to the survey's fine window **`8.8e-5` in `X`**, which is **`2.18e-2` in `PV`** (`8.8e-5 x 248.050`). A candidate total is **conserved** when its
spread over the four cuts at level 3 is at most `2.18e-2` (for T_S: for each pair of cuts, `|T_S(c) - T_S(c')| <= 2.18e-2 max(m, m')`). It is **not conserved** at level 2 already when its spread there exceeds **`0.109`**
(five windows; for T_S, `0.109 max(m, m')`). Between the two, level 3 decides. Each cut's own level 2 to 3 change in `PV` is printed beside the spread; if one exceeds `2.18e-2` the verdict is also printed with a window of twice
that change, and the branch uses the fixed window.

**The reference row from Part 1 (scratch):** `PV(c,0)` is `-6.1246849596, -5.6655308358, -5.6119989650, -5.5555887622`, spread `0.569`, which is 26 windows. T_m is not conserved. No offset total can be conserved
unless the other offsets make up this `0.569`.

### (b) The remainder read (staked only if a price total is conserved)

Per kind, take the first conserved candidate in the order T_w, T_0, T_S, with offset weights `omega_o` (`w_o`, `1/m`, `1`). For each cut `c` of the four, `T*_c` is the mean of the totals of the other three cuts. For
**every reading** `(c, o)` of the test set the **remainder** is `PV_rem(c,o) = ( T*_c - sum_{o' != o} omega_{o'} PV^k(c,o') ) / omega_o`, and `X_rem(c,o) = -[(2 pi)^-3 PV_rem + c0]` with P's `c0`. It is compared with the
directly read `X(c,o)` at level 3. The question that was asked is the one for `(P, 0)`: `0.0204696` at level 2 (mean `0.02046959693`) and `0.0205132` at level 3 (mean `0.02051324617`); the closed form `0.0205144` and
level 4 `0.0205137979` are printed beside, not used. **Bar: `|X_rem - X| <= 8.8e-5`**, the fine window applied to the one reading. This is stricter than conservation by `1/omega_o`, so a total can be conserved and the
remainder can still miss. For `(P, o)` the total `T*_P` never contains P's own prices; `T*_c` of another cut contains `T_P`, which is correct for that cut's remainder.

### (c) If no price total is conserved

The readings are independent and share only the walk: K1 to K6 and what the next sections add. No remainder is read.

## Shared state (Family 3)

What do all readings of the braid have in common, bit for bit or to a derived tolerance, while the rest differs?

**How "common" is measured.** For every mode of the 32-lattice not in Z, the Bloch axis of each world; two readings share the mode when `sin theta <= 1e-9`. Principal angles between two eigenspaces of an `SU(2)`
element reduce to this one angle (each eigenspace is a line). Reported per pair: the fraction of shared modes among modes outside Z, the mean and the maximum of `sin theta`. The **shared set** of a family of worlds is the set of
modes outside Z shared by all pairs. `|Z|` is reported per world.

**Candidates the code offers.**
- **SH1, eigenvectors of `U` across cuts at one offset.** `U` is the same, so `sin theta = 0` on every mode outside Z (derived; G-OVERLAP, bar `1e-13`).
- **SH2, the axis lines.** `S90` is the set of modes with at most one nonzero momentum component, minus Z. Every sub-step on such a mode is a rotation about `e_a` or the identity, so every reading has `n` on the line of
  `e_a`: `S90` is shared by every world of both kinds (derived; reasoning: the `3 x 31 + 1 = 94` such modes include `k = 0` and the three `k_a = pi` waves, which are in Z, leaving 90). `S368` is the set of modes with two
  momentum components in `{0, pi}`, minus Z (`3 x 128 - 3 x 8 + 8 = 368` before removing Z; D8 of HELD-READS-1). For steps of weight `.5` and `1`, a transverse `0` or `pi` makes each step the identity, a half turn about a transverse axis
  or `-1`, so `n` stays on the line of `e_a`: `S368` is shared by every world whose steps have weight `.5` or `1` (P's offsets of both kinds). A quarter-weight step at `k = pi` is a quarter turn, so a cut with a quarter
  step can lose the modes with a transverse `pi` from the shared set. The sizes of `S90` and `S368` are not asserted: they follow from `|Z|`, which is computed.
- **SH3, held patterns at a boundary shared by all cuts.** A cut keeps every boundary of P, so the partial product at P's place `p` is the same prefix. The free modes of the diagonal read at P's places (`0, 12, 20, 20, 12` per
  frame, 108 distinct modes) are free at those places in every cut, bit for bit (derived; G-REFINE). A cut's new places hold their own modes; their counts are recorded.
- **SH4, the six boundary zeros.** Positions shared (K6). Their weight in the price is not derived.
- **SH5, the inner ball.** `PV_in(c,o)` at level 3; its spread `I` over the 27 kind C test worlds is asked; shared when `I <= 2.18e-2`.

**Branches (Family 3).** `A_P` is the shared set of P's five offsets (both kinds), `A_all` the shared set of all worlds with `m <= 9`.
- **SH-EXACT.** `A_all = S90` and `A_P = S368`, as sets, and `I > 2.18e-2` (the inner ball is not shared).
- **SH-EXACT-INNER.** The same sets, and `I <= 2.18e-2`.
- **SH-MORE.** `A_all` or `A_P` contains modes outside `S90` or `S368`, and `I > 2.18e-2`.
- **SH-MORE-INNER.** The same, and `I <= 2.18e-2`.
`A_all` missing a mode of `S90`, or `A_P` missing a mode of `S368`, is a derived fault: B0 (the sets are checked as sets, not as counts).

## Special state and the maps between readings (Family 4)

**The maps, stated.**
- **Offset map `S`:** (kind, c, o) to (kind, c, o+1 mod m): one cycle of length `m` on the classes (`S^m` is the shift lemma's relabel). No fixed class. The orbit table is recorded with the price at each step.
- **Kind map `K`:** (C, c, o) to (R, c, o). Fixed at `o = 0 mod m` (the same list); elsewhere the two kinds differ in the clock only.
- **Reflection `Rv`:** reverse the matrix order and mirror the links (the banked `rev` with `mirror`: STEELMAN, the reverse beat with mirrored links pays the same price on each direction to `5e-9`). On the weight
  line `x -> 3 - x`; the slots reflect with it. A palindromic cut goes to itself and a class at `x` to the class at `3 - x` (mod the frame). It has fixed classes; they are listed per cut (for P: `x = 0`; for a cut with the point `1.5`: also `x = 1.5`).
- **Refinement `Rf`:** add one point to a cut (294 edges for `m <= 9`). A partial order, not a cycle. Its fixed point on the grid is the full mask `0x7f` (`m = 12`).

**Reflection test (Family 4a).** **Rv-SYMMETRIC** if for every palindromic cut with `m <= 9` and every pair of classes `(o, Rv o)`, `|X(c,o) - X(c, Rv o)| <= 1e-6` at level 2; else **Rv-BROKEN**.
The bar is the survey's covariant bar (P's level-3 axis spread is `5.7e-9`, so the bar is 175 times it).

**Properties that are reads**, each computed for every class of every palindromic cut, with the thresholds below. The uniqueness count runs only over these.
- **p2, empty words:** W4b holds for the class.
- **p4, the price maximum:** the class has the largest axis-mean `X` of its cut's `m` classes, by more than `1e-7` over the next (level 2 for all cuts; level 3 for the test set).
- **p5, least sensitive to a change of cut (stationarity under refinement):** `max_x |X(c + x, pos) - X(c, pos)|` over the one-point refinements `c + x` is smallest at the class, by more than `1e-7` over the next.
  Read for palindromic cuts with `m <= 8` (their refinements have `m <= 9`): 8 cuts.
- **p6, stationary under the offset map:** `|X(c, o+1) - X(c, o)| <= 1e-7`.
The thresholds `1e-7` are `5 x 2.1e-8 = 1.05e-7` rounded down (Part 1's largest axis spread). Properties not used because they are not reads: "fixed by `Rv`" (true of the fixed classes by geometry) and the palindromic
held counts (a restatement of the banked counts of p2).
For each property and cut, the **holders** are the classes that hold it; the property has a **unique holder** in the cut when there is one. `n_u` is the number of properties with a unique holder in every cut where the property
is read. Where several properties have unique holders in every cut, they **coincide** when the holder is the same class in every cut and for every such property.

**Branches (Family 4b).**
- **SPECIAL-NONE:** `n_u = 0`.
- **SPECIAL-ONE:** `n_u = 1`.
- **SPECIAL-SEVERAL-COINCIDE-FIXED:** `n_u >= 2`, the holders coincide, and the coinciding class is a fixed class of `Rv` in every cut.
- **SPECIAL-SEVERAL-COINCIDE-OTHER:** `n_u >= 2`, the holders coincide, and the class is not a fixed class in some cut.
- **SPECIAL-SEVERAL-SCATTERED:** `n_u >= 2`, the holders do not coincide.
The class that holds is reported by position, so that whether it is the class at `x = 0` is visible; it is not a condition.

**Branches (Family 5, the refinement flow).** The 2,142 (edge, common position) pairs of kind C at level 2, `X(c + x, pos) - X(c, pos)`; and the full mask `0x7f` read at level 1 only, compared with the level-1 reading of
every cut at level 1 (screen bar `1e-6`). **MONOTONE:** every pair below `-1e-7` and the full mask has the lowest level-1 `X` at each of its positions among the cuts read. **NOT-MONOTONE:** some pair at or above `-1e-7`; the
exceptions are listed. (The same pairs for kind R are reported, not branched.)

## The descriptive record (kept whatever the branches say)

For every world that reaches level 2 (and the 50 of the test set at level 3): `m`, kind, position, `X_j`, `PV_j`, `PV_in`, `PV_out`, spread, each cut's level 2 to 3 change, every condition as read (W1a, W1b, W2, W4a, W4b, W5),
`F` at all `3m+1` places, the diagonal and axis reads' free-mode counts per place with the sorted list of free modes at each place, the word charges `Q = b - F(p)` at its words, the weight `w_o`, `|Z|`, and the overlap matrix.
Files `census_<name>.txt`, `census_overlap.txt`, `census_passsets.txt`.

**The pass sets.** For each kind, the sets `B` and `B & W4b`, listed by (cut, offset) with `m`, with the count of each by `m`.

**Family 6C, 6R, the pass set `B`.** **ALL-PASS:** every world of the kind with `m <= 9` is in `B`. **SOME-FAIL:** some world is not; the failing worlds and the failing condition of each are listed.
**Family 7C, 7R, empty words.** `e(c)` is the number of offset classes of cut `c` with W4b true. By SH3, `e(c) >= 1` for every cut (the class at the base boundary has an empty word set); `e(c) = 0` is a fault, B0.
**W4B-ONE-PER-CUT:** `e(c) = 1` for every cut with `m <= 9`. **W4B-VARIES:** `e(c) >= 2` for some cut; the distribution of `e` and the positions are reported.

**The scan for a structure not listed (Family 9).** Three scans, fixed now.
*Columns scanned* (the reads of the record, over the 50 test worlds; counts over all worlds with `m <= 9`): `X`, `PV`, `PV_in`, `PV_out`, the level-1 and level-2 spreads, each cut's level 2 to 3 change, `w_o`, `F` at the
off-word places, the free-mode counts per place and per read, the overlap fractions, `|Z|` is excluded as an input.
*Columns excluded* (inputs and derived identities, constant by construction): `J`, `N`, the frame count, the slot count, `R_IN`, `c0`, the volume of `F`, `F(0)`, `F(3m)`, `F` at the word places, `sum_o w_o`, K1 to K6 values,
the W5 maximum speed, `|Z|`, `m`, the position.
- **Scan A, constant column.** Let `spread = max - min`. A column is **constant** (reported as "constant", never divided) when `spread <= 1e-12`. Otherwise, if `|mean| > 1e-9` the relative spread `spread/|mean|` is
  computed, and the column is flagged when it is at most `1e-6`; if `|mean| <= 1e-9` the absolute `spread` is compared with `1e-9` and flagged when below it. A constant column that is not excluded is flagged.
- **Scan B, lone row.** Let `s_rest` be the spread of the column over all rows but one. A row is **lone** when it differs from the median of the other rows by more than `100 s_rest` if `s_rest > 1e-12`, and by more than `1e-6`
  if `s_rest <= 1e-12` (the rest constant: reported as "rest constant"). Not applied to columns named in Families 3, 4 and 5.
- **Scan C, constant row-sum.** A set of count columns whose per-world sum is the same for every world, other than `sum_o w_o` and the thirds of W4a.
**Branches.** **NONE-UNLISTED:** no scan flags anything. **UNLISTED:** some scan flags a column or a world. The flag is recorded verbatim and not interpreted. It opens a new stake, committed before any run on it. No reading of
it enters this campaign's results after the fact.

## Staging and cost (points of the band integrand)

| stage | what | worlds | cost |
|---|---|---|---|
| 0 | W1a, W2 (E1, G-F same), W4a, W4b, W5; K1 to K6; Z; `shift_invariant` on the `2^21` masks; the overlap matrix | 2,048 worlds (both kinds, `N = 12`); overlap and surveys on `m <= 9` | no band integral. W4a: `2.94e7 (3m+1)` mode-steps per world. E1: about `6.8e3` calls. Overlap: `1,479^2/2 x 32,768 = 3.6e10` pair evaluations (surveys and axes are shared by the kinds: `789` runs of `32,768 x (3m)^2` quaternion products) |
| 1C | level 1 on kind C, W1b screen, and the full mask | 789 and 1 | `790 x 1,580,544 = 1,248,629,760` points |
| 2C | level 2 on kind C, W1b, the 2,142 pairs, `PV_in`, `PV_out` | survivors of 1C | at most `789 x 11,400,000 = 8,994,600,000` points |
| 3C | level 3 on the kind C test set | 27 | `27 x 60,450,624 = 1,632,166,848` points |
| 1R | level 1 on kind R, after G-WRAP is green | new worlds passing the cheap reads, at most 690 | `690 x 1,580,544 = 1,090,575,360` points |
| 2R | level 2 on kind R | survivors of 1R | at most `690 x 11,400,000 = 7,866,000,000` points |
| 3R | level 3 on the kind R test set | 23 | `23 x 60,450,624 = 1,390,364,352` points |
| NU | level 1 on 7 different-per-frame lists | 7 | `7 x 1,580,544 = 11,063,808` points |

A point costs more as `m` grows: Part 1's level 2 took 4.9 times as long on d9 (27 sub-steps) as on P (15). Stage 0 predicts that stages 1 and 2 keep every world; they are all run. If (a) is decided as not conserved at level 2
(spread above `0.109`), the test set still goes to level 3 for p4 and the record, but (b) is not read.

## Gates (green before any read)

Every gate is run first and its numbers printed. A red gate is branch B0 and nothing is read.

- **G-COUNT.** Cuts `1, 8, 29, 64, 99, 120, 127, 128` for `N = 5..12`; kind C worlds `5, 47, 194, 474, 789, 999, 1076, 1088`; kind R new `4, 39, 165, 410, 690, 879, 949, 960`; 294 edges; 2,142 pairs; 16 palindromic (11 and 8 with `m <= 9`, `m <= 8`).
- **G-LIST.** Each cut has `m = 5 + |S|` entries per frame, weights `3` per frame, `J = N = 3`. `(0x00,0), (0x08,0), (0x14,0), (0x55,0)` equal `beat_list()`, `beat_split_list(6, 7, 9)` entry for entry.
- **G-U.** `max |U_cut - U_P|` below `1e-14` for all 128 cuts (K1). **G-OFF.** Both kinds: `|| U_o - V^-1 U V || < 1e-14`, `|s_o - s_P| < 1e-13`; `o` and `o+m` equal after relabel.
- **G-SLOTS.** Three distinct slot positions mod `3m` in every world; kind C at `0, m, 2m`; kind R at `j, j+m, j+2m`, `j = (m-o) mod m`; the two kinds equal at `o = 0 mod m`.
- **G-WRAP (kind R).** The frame-resolved Ward residual (`ward_residual_frames`, generalised to slots) is below `1e-12` at every position of every cut with `m <= 9`, including the wrapped frame. Until it is green, kind R
  integrals are not run and the kind R families read **R-PRICE-UNREAD**; the cheap conditions stand.
- **G-V.** For every cut other than P, the least block-summed vertex difference from P's at the 20 fixed points of `gv_points.txt` is above `1e-3`. Part 1 saw `0.103 .. 0.115` on three cuts; the floor is `1e-2` of the smallest
  seen. At `q = 1e-6` the difference is below `1e-9` (K4).
- **G-K.** K2, K3, K5, K6 at their tolerances for every cut. **G-b2.** The control `b2` (`N = 3`, `J = 1.5`) fails E1 with `D = 1.5`. **G-L1.** P's level-1 spread below `3e-7`.
- **G-Part1.** The census run reproduces Part 1 at level 2: `X_j` to `1e-9` of `0.0204695950, 0.0204696000, 0.0204695958` (P); `0.0186185419, 0.0186185408, 0.0186185414` (d6); `0.0184027312, 0.0184027358, 0.0184027294` (d7);
  `0.0181753168, 0.0181752959, 0.0181753049` (d9); `PV_0` to `1e-8` of `-6.1246849596, -5.6655308358, -5.6119989650, -5.5555887622`. P at level 3 reproduces `0.0205132497, 0.0205132448, 0.0205132440` to `1e-9`. Level 4 is banked, not rerun.
- **G-SHARE.** Generalised `shares` on P: `F(5), F(10) = 0.333334, 0.666666` to `2e-6`; `F(2), F(3), F(4) = 0.132209, 0.201126, 0.267230` to `2e-6`; `F(0) = 0`, `F(15) = 1` to `1e-12`; `|F(p) + F(15-p) - 1| < 2e-6`
  (the banked largest is `5.3e-7`); the old `SUBS` gives the old numbers bit for bit. **G-REL.** Kind R, P, `o = 2`: `F(7) - F(2) = 0.465541 - 0.132209` is `1/3` to `5e-6`, measured from the reading's own first place.
- **G-W.** `sum_o w_o = 1` to `1e-12`, all `w_o > 0`, and `w_o = 3 (F(o+1) - F(o))` recomputed from the cut's own `F` to `1e-12`. **G-W3.** The code computes the two definitional counts correctly: P (5, 5), d6 (5, 6 sub-steps), `PP` (`f = 6`: 8 bits; `m = 5`).
- **G-SPEED, G-SPEED-ALL.** On P: max `|v_a| = 1.000000000` to `1e-6`; period-3 `|v|` range `0.324082 .. 0.511443` to `1e-6` (PERIOD-SPEEDS-1). On every census world: the theorem's numeric check.
- **G-HELD.** Generalised survey on P: `0, 12, 20, 20, 12` per frame, 108 distinct modes. **G-HELD-OFF.** P at `o = 1`: 12 free modes at its first word place (HELD-READS-1's place 1).
- **G-Z.** `Z` is the set of modes of `U` with `|v| < 1e-6`; it is identical for every world; it contains `k = 0` and the three modes `k = (pi,0,0), (0,pi,0), (0,0,pi)`. **G-OVERLAP.** `sin theta = 0` to `1e-13` between any two cuts at
  offset 0 outside Z (SH1); the pair (P, P with every `n` negated) gives `0` (lines, not vectors); the pair (P, P with a fixed rotation `0.3` rad about `(1,2,3)/sqrt14` applied to every `n`) shares fewer than `1%` of modes (the
  measure can say no); modes in Z are never counted as shared.
- **G-REFINE.** For each cut, the free set at P's places (embedded by position) equals P's, mode for mode (SH3).
- **G-REV.** `rev` with mirror on P at level 2 reproduces the banked agreement with P's price to `5e-9`; without the mirror the price differs by more than `1e-6`.
- **G-REM.** `T*_P` is unchanged when P's `PV` values are replaced by `NaN`. **G-SCAN.** The three scans run on a synthetic record: a constant non-excluded column is flagged; a column whose rest is constant with one lone row is
  flagged as "rest constant" and no division by zero occurs; a zero-mean column is compared by absolute spread; the excluded columns are not scanned (the column list equals the list above).

## Predictions (blind; each can fail)

- **Q1 (counts).** G-COUNT's numbers and the table are exact.
- **Q2 (cheap reads).** All 2,048 worlds pass W1a and W5. Every world with `m <= 9` passes W2 and W4a. Of the `2^21` masks, exactly 128 pass `shift_invariant`.
- **Q3 (W1b).** Every world reaching level 2 has spread at most `1e-7`; at level 1 at most `1e-6`.
- **Q4 (the pass set).** ALL-PASS in both kinds: the conditions that are reads, W1a, W1b, W2, W4a, exclude no cut and no offset with `m <= 9`. Only W4b and the prices distinguish worlds.
- **Q5 (the offset moves the price).** For every cut with `m <= 9` the spread of the axis-mean `X` over its offset classes at level 2 exceeds `1e-5`; for kind R as well, and `|X^R(o) - X^C(o)| > 1e-5` for at least one `o` of some cut.
- **Q6 (the total).** No price total is conserved, in either kind: the spread of T_w, T_0 and T_S over the four cuts exceeds `0.109` at level 2 (`0.109 max(m,m')` for T_S). If one is conserved, Q7 applies.
- **Q7 (the remainder, only if Q6 fails).** `X_rem(P, 0)` is within `8.8e-5` of `0.0205132` at level 3.
- **Q8 (shared state).** SH-EXACT: `A_all = S90`, `A_P = S368` as sets, and `I > 2.18e-2`. Reasoning for the sets: the derived containments are `S90 subseteq A_all` and `S368 subseteq A_P`; a mode outside `S368` has a prefix that
  does not preserve its axis for some offset of P (not proved; this is the claim at risk). Reasoning for `I`: `R_IN = 1` is not small, the cut's vertex difference at generic `q` is `0.1` to `0.15` (Part 1), and `PV_in` carries it.
- **Q9 (reflection).** Rv-SYMMETRIC.
- **Q10 (special state).** The structure is staked, not a number: `n_u >= 2` and the holders coincide at a fixed class of `Rv` (SPECIAL-SEVERAL-COINCIDE-FIXED). Reasoning: by Rv-SYMMETRIC, a price symmetric about a fixed class
  has `X(o+1) = X(o-1)` there, so a price maximum (p4) at a fixed class is a symmetric extremum; p2 holds at the base boundary (SH3), which is fixed in every palindromic cut. What is not reasoned: that no other class holds p2 (the
  new places of a cut may be empty, W4B-VARIES), and whether p5 and p6 have unique holders. If this fails, the branch says how.
- **Q11 (refinement).** MONOTONE: all 2,142 pairs lower the price by more than `1e-7`. (Part 1 supports the position `x = 0` of one edge, P to d6, by `0.00185`; the other pairs are not reasoned.)
- **Q12 (the shift lemma is needed).** Each of seven different-per-frame lists (one cut point in frame 0 only; frames 1 and 2 as P) has a level-1 spread above `1e-6` and above ten times P's.
- **Q13 (nothing unlisted).** The three scans flag nothing: NONE-UNLISTED.
- **Q14 (empty words).** `e(c) >= 1` for every cut (derived, a gate). W4B-VARIES or W4B-ONE-PER-CUT is not predicted: the occupancy of new places is not reasoned.

## Branches (one is read in each family)

- **Family 0, instrument.** **B0:** a gate is red. Nothing is read.
- **Family 1C, 1R: the total (W6a).** **CONSERVED(T_w)**, **CONSERVED(T_0)**, **CONSERVED(T_S)** (the first conserved in that order; the others also reported), or **INDEPENDENT** (no price total of that kind is conserved: the readings
  share only the walk, K1 to K6). Kind R may read **R-PRICE-UNREAD**.
- **Family 2C, 2R: the remainder (W6b).** After CONSERVED(.): **REMAINDER-HOLDS-ALL** (every reading of the test set within `8.8e-5`), **REMAINDER-HOLDS-OURS** (`(P, 0)` within, another reading outside), **REMAINDER-MISSES-OURS**
  (`(P, 0)` outside). After INDEPENDENT: **NO-REMAINDER**.
- **Family 3, shared state:** SH-EXACT, SH-EXACT-INNER, SH-MORE, SH-MORE-INNER.
- **Family 4a:** Rv-SYMMETRIC, Rv-BROKEN. **Family 4b:** the five outcomes above.
- **Family 5, refinement:** MONOTONE, NOT-MONOTONE.
- **Family 6C, 6R:** ALL-PASS, SOME-FAIL. **Family 7C, 7R:** W4B-ONE-PER-CUT, W4B-VARIES.
- **Family 8, the shift lemma.** **UNIFORM-FORCED:** all seven different-per-frame lists have level-1 spread above `1e-6` and above ten times P's level-1 spread. **NU-OPEN:** at least one does not; different-per-frame cuts are then a
  census of their own (`1,695,222` lists at `N = 9`) and this one is not complete.
- **Family 9, a structure not listed here.** **NONE-UNLISTED** or **UNLISTED** (rule above).

## Plants (deliberate faults; each is run and must be convicted by the named check)

| # | plant | acts | convicted by |
|---|---|---|---|
| 1 | `cut_noop`: constructor ignores the mask, returns P | `beat_cut_list` | G-LIST (`m` stays 5) and G-V (difference `0`) |
| 2 | `cut_weight`: a split gets `.4` and `.5` for `.5 + .5` | `beat_cut_list` | G-U |
| 3 | `offset_noop`: rotation skipped | `beat_cut_list` | G-OFF |
| 4 | `C_with_R_slots`: kind C rotated, slots placed by the kind R rule `j, j+m, j+2m` | `beat_cut_list` | G-SLOTS (kind C slots must be `0, m, 2m`) |
| 5 | `offset_plus1`: rotation by `o + 1` | `beat_cut_list` | G-OFF |
| 6 | `enum_dup`: the empty mask emitted twice | enumerator | G-COUNT (129 cuts) |
| 7 | `enum_raw`: offsets counted `3m` per cut | enumerator | G-COUNT |
| 8 | `thirds_linear`: `shares` returns `p / 3m` | `shares` | G-SHARE (`F(2) = 0.133333`) |
| 9 | `speed_per_beat`: `v` not divided by `N` | speed code | G-SPEED and G-SPEED-ALL |
| 10 | `noncov_cut`: the cut is in frame 0 only | `beat_cut_list` | `shift_invariant` in G-OFF; Q2's count of 128 |
| 11 | `axis_bias`: `X_1` raised by `2e-7` | printed `X` | W1b on P at level 2 through G-Part1 |
| 12 | `e1_blind`: E1 returns zeros | `gate_e1` | G-b2 |
| 13 | `w_raw`: `w_o` without the factor 3 | weights | G-W (sum `1/3`) |
| 14 | `slots_four`: a fourth slot at `3m` counted as distinct | `beat_cut_list` | G-SLOTS (three distinct slots mod `3m`); G-W3 |
| 15 | `remainder_leak`: P's own `PV` enters `T*_P` | remainder | G-REM |
| 16 | `overlap_signed`: overlap uses `n . n'` not the line | overlap | G-OVERLAP (negated-axis pair must give `0`) |
| 17 | `overlap_all`: shared tolerance `1` | overlap | G-OVERLAP (rotated control must share under `1%`) |
| 18 | `rev_no_mirror`: `Rv` without mirrored links | map `Rv` | G-REV |
| 19 | `refine_off_by_one`: P's places embedded one place off | free sets | G-REFINE |
| 20 | `column_plant`: a constant non-excluded column injected into the record | the table | Scan A flags it; Family 9 reads UNLISTED in the plant run; G-SCAN |
| 21 | `w_from_wrong_cut`: `w_o` taken from another cut with the same `m` | totals | G-W (the recomputation from the cut's own `F`) |
| 22 | `R_slots_follow`: kind R with slots at `0, m, 2m` (it becomes kind C) | `beat_cut_list` | G-SLOTS |
| 23 | `R_end_slot`: kind R puts a slot at a matrix end | clock | G-WRAP |
| 24 | `rel_from_base_zero`: kind R W4a measured from the base list's place 0 | W4a | G-REL (`o = 2` must pass the relative form) |
| 25 | `w4b_base_words`: W4b read at the base words, not the world's | survey | G-HELD-OFF |
| 26 | `w3a_from_m`: the frame count computed from `m` | `word_bits` | G-W3 (d6 reads 5 bits) |
| 27 | `speed_cap_loose`: W5 bar `1.5` | speed gate | G-SPEED-ALL (the attained maximum is checked to `1e-6`) |
| 28 | `z_as_axis`: `n` set to a fixed vector where `|v| < 1e-6` | overlap | G-Z and G-OVERLAP (modes in Z counted as shared) |
| 29 | `scan_div0`: Scan B divides by the rest's spread | scans | G-SCAN (the synthetic rest-constant column) |
| 30 | `scan_inputs`: scans run on the excluded columns | scans | G-SCAN (column list) |

## Code owed (Rust, inside engine crates, no Python)

1. `holon-unify/src/lorentz3.rs`: `Cut(u8)`, `Kind`, `beat_cut_list(cut, o, kind)` returning the list and its slots, `cut_points`, `enumerate_cuts`, `offset_classes`, `shift_invariant`, `word_bits`, `speed_max`, the reflection `Rv`.
   `ward_residual_frames`, `vertex_phi_frame`, `frame_blocks`, `time_positions` generalised from maximal runs of labels to a slot list (a kind C list gives its old answer).
2. `holon-unify/examples/lorentz3c_formula.rs`: names `<kind>c<hex>o<n>` in `list_by_name`, `keeps_p_constants` (P's `R_IN = 1.0`), `make_ctx`; `PV_in`, `PV_out` printed by `run`; the gate modes above; `table` for the families.
3. `holon-closure/src/held_reads.rs`: `SUBS`, `gvec`, `cum`, `shares`, `beat_from`, `free_along`, `survey_free` take a sub-step list of any length; P's constants stay as wrappers (HELD-READS output unchanged bit for bit).
   The overlap matrix, the Z class, the pass sets and the three scans live here. The list to `(axis, 2 alpha)` bridge is a pure function.
4. A driver example `worlds_census1` that runs stage 0, prints the record and the branch of each family.
Every plant is a switch in these files.

## What is not claimed

- That the quarter grid holds every cut, or that the two kinds hold every offset of the braid. Another grid is another census.
- That "five bits" selects anything: it does not enter any condition (definitional facts).
- That a different-per-frame list has no price. Q12 reads seven of them at level 1 only.
- That a conserved total, if found, is a law, or that its remainder derives `0.0205`. It is a number the four cuts share to the bar, and a reading that agrees or does not.
- That INDEPENDENT means the readings are unrelated. It means no price total listed here is conserved; K1 to K6 are shared by construction.
- That the readings A, B, B', I, C of BEAT-SURVEY-2, or the origin constant `-2/3` at a cut, are tested. The census reads `PV`, spreads and the shared structures.
- That W5 separates worlds. It is a theorem for every list; its gate checks it.
- That a shared state or a special reading is matter. They are properties of a model of the protocol; no state here is claimed makeable on a bench.
- That a flag of Family 9 means anything. It means only that a new stake is owed.
