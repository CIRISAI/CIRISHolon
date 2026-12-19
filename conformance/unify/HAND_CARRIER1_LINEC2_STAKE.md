# HAND-CARRIER-1, line C on the F carriers' reader, read without a window (LINE-C2)

DRAFT 2. Not frozen, no code written, no run made. Written 2026-12-19 by the forward study of GANTT task B4a, from
HAND-CARRIER-1's frozen stake, its amendment 1, read 1's committed logs and host, and the Lean on main. Draft 1
(fc6a9da7) was attacked by two readers who had not seen it; both said "fix first". This draft mends their 28 holes in
one pass (section 13 lists each hole and what was done). The mended text has been read by no one but its author. It
changes nothing frozen: read 1's MINUS stands as sealed under `HAND_CARRIER1_STAKE.md` and `HAND_CARRIER1_AMEND1.md`.
This is a second, separate comparison, and whether it may stand in for line C is the research lead's ruling.

## The stake block

```
task: B4a
experiment: unify.hand_carrier1.line_c2
campaign: 44
status: draft 2, mended after two readers, not frozen
frozen_at: at freeze
rule.SOONER.quantity: D_tau = tau(k1 = -pi/4) - tau(k1 = +pi/4) at lambda = 0.946455, tau = X / (1 - Fbar), the centroid beat of the take
rule.SOONER.answers: NOT-READ | SOONER-MINUS (D_tau < -z_T) | SOONER-PLUS (D_tau > z_T) | TIE-TAU (|D_tau| <= z_T)
rule.SOONER.expected: none favoured
rule.SOONER.chance: missing: the research lead rules no chances on this lane
rule.SEES.quantity: W_tau = the largest difference of tau between two of the strengths 1/3, 0.946455, 1, over the two members
rule.SEES.answers: NOT-READ | TAU-SEES (W_tau > z_WT) | TAU-BLIND (W_tau <= z_WT)
rule.SEES.expected: TAU-SEES
rule.SEES.chance: missing: the research lead rules no chances on this lane
rule.LEVEL.quantity: D_bar = Fbar(k1 = -pi/4) - Fbar(k1 = +pi/4) at lambda = 0.946455, Fbar the mean over all beats of the beat-end fidelity with the start
rule.LEVEL.answers: NOT-READ | MINUS-BAR (D_bar < -z_D) | PLUS-BAR (D_bar > z_D) | BLUNT-BAR (|D_bar| <= z_D and z_D > 2.533e-5) | TIE-BAR (|D_bar| <= z_D <= 2.533e-5)
rule.LEVEL.expected: none favoured
rule.LEVEL.chance: missing: the research lead rules no chances on this lane
rule.LAMBDA.quantity: W = the largest difference of Fbar between two of the strengths 1/3, 0.946455, 1, over the two members, with the count p of fixed directions at each
rule.LAMBDA.answers: NOT-READ | LAMBDA-FREE (W <= z_W and p equal at the three) | LAMBDA-MOVES (otherwise)
rule.LAMBDA.expected: LAMBDA-FREE
rule.LAMBDA.chance: missing: the research lead rules no chances on this lane
rule.C2.quantity: the votes at lambda = 0.946455: SOONER votes under TAU-SEES, LEVEL votes under LAMBDA-MOVES
rule.C2.answers: NOT-READ | C2-LOST | C2-MINUS | C2-PLUS | C2-SPLIT | C2-TIE
rule.C2.expected: none favoured
rule.C2.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 2 another worker count (POOL=1 against POOL=3); run 3 a fresh worktree at the frozen commit, an empty build target, CARGO_BUILD_JOBS=1
rerun: cd conformance/unify/hand_carrier1_runs/linec2 && POOL=3 bash ./run_linec2.sh all <this directory>/logs <target>/release/examples/lc2ref <scratch directory>
cost: about 3 hours a run by estimate, between 1.2 and 8 hours, nothing of the new code timed; over one hour, so the run returns to the research lead before it is made
```

## 0. The spine and the record, read first

What the Lean on main says of the pair and of the read. Each file is on origin/main at
fd430a5648037040700b8c19ed79640cc2976e0a; its Lean job last passed on 2de214ec, an ancestor with the same `lean/`
tree. Nothing was rebuilt here.

- `NuWeakRead.pair_third` (line 118), `no_blind_read` (line 158): the bare walk at the pair's second member is the
  half-turn of the walk at the first, on every list of sub-steps, and no read unchanged by the half-turn gives the two
  members different bits. So a quantity that decides line C is odd under the pair's map. This is about the walk with
  no reader applied.
- `CompoundKeep.Kb` (line 144), `keepOn_perm` (line 273), with `ReadLeak.leak` (line 33): the spine's take on the F
  carriers is a product of per-hop factors in `sin^2(w k_a / 2)`. It is the same for any order of the hops, and by
  its definition it is even in each component of `k`: `0.78427088816952` on both members at `0.946455` (computed from
  the definition by the study's step 2). The spine's take gives the pair one number.
- `ReadStack.fresh_two` (line 66), `ReadWidth.record_overlap` (line 35): a fresh reader multiplies a coherence by its
  records' overlap, `cos 2 theta`, and two fresh readers multiply theirs. No `k` is in these factors.
- `NuThirdRead.takes_with` (line 62): arithmetic on two measured rows of NU-DOSE-1 (one frame repeated, `0.1339746`
  and `1/3`). It is not a statement about the take, and not at this schedule or strength.
- `EndToEnd.diff_hand_numbers` (line 437): `0.94645 < lamStar < 0.94646`, arithmetic on HAND-6's two measured rungs.
  The strength is a linear interpolate.
- `StraightLine.step2_three_frames_one_beat` (line 474): the beat is fifteen sub-steps. The schedule's fifteen hops,
  each followed by a read, are that beat's sub-steps.

**What no proof says.** No Lean statement, on main or in a draft, speaks of the fidelity series `F(t)` of a member on
the fresh schedule: not its slope over a window, not its level at a beat, not its mean, not its sum. Every quantity this
stake reads is one the proofs do not speak about. What stands under them is four standard results, named in section 3,
whose hypotheses the instrument constructs and gates.

**What this run measures that the spine does not prove:** the part of the reader's effect on the pair that is odd under
the pair's map, on the frozen schedule, in a quantity that needs no window, no stopping beat and no threshold, and that
sees the strength.

## 1. The question

On the F carriers' reader (a fresh reader after every hop) at `lambda = 0.946455`, which of the third pair's two
members does the reader take earlier, when the take is read with no window?

Draft 1 also asked which member keeps less for good. Section 3 result 4 derives that the lasting level is one number
for every strength from above `0` to `1`. It is read here (rule LEVEL) and the derivation is tested (rule LAMBDA), but
it is not F0's own read at `0.946455`, and under LAMBDA-FREE it has no vote. Only a quantity of the approach to the
level, a rate, can decide line C for F0 at its strength.

## 2. The thing studied, and its edges

**The thing.** HAND-CARRIER-1 read 1's schedule, unchanged, as its host builds it
(`conformance/unify/hand_carrier1_runs/read1/hc1.mjs` at 36de5adbdcb16cbfe7422b8b27fb1a113d2ab0e6, lines 208 to 222):
the hop blocks at `L = 16`, a density of `n = 64` rows (32 half-cell momenta `m` along the middle axis, two components
each), the base momentum `k = (pi/4, 0, 0)`, the beat's fifteen hops, and after each hop a fresh reader: the turn
`theta_h = (1/2) arccos(1 - lambda)` at the hop's place applied with sign `+1` and with sign `-1`, and the average of
the two. Placement (F): after hop `h` of beat `t` the plane is at `(6 t + c_h) mod 32` half-cells,
`c = 0 1 1 2 2 3 3 3 3 4 4 4 6 6 6` (`hc1.mjs` lines 181 and 200; `HOP_READ1_STAKE.md` lines 28 to 31). The kernel is
`kept_read1/kernel/fork.wasm`, sha256 `3b92a917...bfdcdd`, the one read 1 ran, unchanged.

**The turn.** At a place the turn with sign `+-1` is `T_+- = P_off + P_on (c +- i s s_n)`, `c = cos theta_h`,
`s = sin theta_h`: `P_on` the two components at the place, `s_n` the read's spin direction with eigenvalues `+1` and
`-1` (`HAND_CARRIER1_AMEND1.md` lines 82 to 84; `hc1.mjs` `closedFresh`, lines 284 to 298). So `T_+ T_-^-1` has three
eigenvalues, `1` on the 62 directions off the plane and `e^(+-2 i theta_h)` on the plane's two signs. For `lambda` in
`(0, 1]`, `2 theta_h` is in `(0, pi/2]` and the three are distinct. The instrument prints the three sector sizes and
the three eigen-phases from the kernel's own turn (gate G-TURN).

**The two members are two starts in one space.** `k1 = +pi/4` is `m = 2` and `k1 = -pi/4` is `m = 30`, at the same
base momentum (`hc1.mjs` lines 81 and 82). Each start is the band vector of its own `m`'s beat matrix (`startHop`,
lines 194 to 199). The hops and the reads are one map for both. So the members can differ only through their starts:
nothing that belongs to the map alone (its fixed set, its rates, its spectrum) can separate them. Gate G-PAIR holds
that the two starts are the pair: the same band, one the half-turn of the other.

**The beat's map.** One beat is a linear map on the 64 by 64 matrices. Its places advance six half-cells a beat, so it
is not the same map at every beat. Let `S` be the shift by six half-cells, a phase in `m`. The hops are diagonal in `m`
and each start has a single `m`, "so a common shift of every place leaves `F` unchanged" (`HOP_READ1_STAKE.md` lines
34 to 35). With `Phi_0` the first beat's map, let `Psi` be `Phi_0` followed by the shift back, `Psi(X) = S^-1 Phi_0(X) S`. Then

`F(t) = <rho_0, Psi^t rho_0>`, `rho_0 = |psi_0><psi_0|`, `t = 0, 1, 2, ...`

in the Hilbert-Schmidt product. Gate G-REPLAY-R1 holds this against read 1's kept numbers before anything is read.

**Edges.** One box, `L = 16`. One placement, (F). The third pair at `k1 = +-pi/4`; the first pair at `k1 = +-pi/8`
(`m = 1` and `m = 31`, base `k = 0`) is the positive control. The staked strength is the literal `0.946455`; rules
LAMBDA and SEES read also at `1/3` and `1`. The fidelity is the kernel's `sxr_fid`, the overlap of the density with
the start, read at each beat's end. Not in this stake: any kept reader, the once-a-frame reader, any other box, any
other pair, lines A and B, the strength `0`.

## 3. The quantities, and what stands under them

Write `A = 1 - Psi` on the real space of Hermitian 64 by 64 matrices, `N^2 = 4,096` dimensions, in an orthonormal
basis. `E` is the orthogonal projection onto the matrices `Psi` leaves fixed, `x = (1 - E) rho_0`, `y = A^+ rho_0`.

- **`Fbar(k1)`, the lasting level.** The mean of `F(t)` over all beats, `lim (1/T) sum_(t<T) F(t)`. It equals
  `<rho_0, E rho_0>`. `1 - Fbar = ||x||^2` is the share of the start the reader takes for good.
- **`X(k1)`, the excess.** `<rho_0, A^+ rho_0>`. When `F(t)` settles to `Fbar` it is the sum over all beats of
  `F(t) - Fbar`.
- **`tau(k1) = X / (1 - Fbar)`, the centroid beat of the take.** With `w(t) = (F(t) - F(t+1)) / (1 - Fbar)`, the share
  of the whole take made in beat `t + 1`, summation by parts gives `tau = sum_t (t + 1) w(t)` whenever `F(t)` settles
  to `Fbar`. The weights sum to `1`. `tau` does not scale with how much there is to take: a member that keeps less for
  good at the same rates has the same `tau`. **What it is not:** `F` is not monotone here (read 1's `+pi/4` member has
  least `F` `0.249302` below `F(171) = 0.257841`, and `G(+) < 0`), so some `w(t)` are negative: a beat in which the
  fidelity is regained counts against the centroid. `tau` is the centroid of the signed take, in beats. It is a time
  only where `F` falls throughout.

None has a window, a stopping beat or a threshold in its definition. All exist for every strength in `(0, 1]`.

**The four results under them, none in Lean:**

1. A fresh read is the average of two unitary turns (`hc1.mjs` lines 219 to 220), so by the triangle inequality it does
   not expand the Hilbert-Schmidt norm; a hop and the shift keep it. So `||Psi|| <= 1`. `Psi` is also unital: it is a
   mixture of the `2^15` unitary conjugations `X -> K X K^-1`, `K = S^-1 T_15 U_15 ... T_1 U_1`, one for each choice
   of the fifteen signs, `U_h` the hops.
2. For a map with `||Psi|| <= 1` on a finite space, `Psi x = mu x` with `|mu| = 1` exactly when `Psi^T x = conj(mu) x`
   (Sz.-Nagy and Foias, *Harmonic Analysis of Operators on Hilbert Space*, chapter I, proposition 3.1). So `A` has the
   same null space on both sides, `E = 1 - A^+ A`, and `A^+` is `A`'s inverse off the fixed set.
3. The mean ergodic statement for such a map (von Neumann): `(1/T) sum_(t<T) Psi^t -> E`.
4. **The fixed set and every lasting oscillation are the same for every strength in `(0, 1]`.** Let `Psi(X) = mu X`,
   `|mu| = 1`. By result 2 and unitality, `sum over the sign strings of ||K X - mu X K||^2 = 0` (expand the square;
   each cross term is `||X||^2`), so `K X K^-1 = mu X` for every sign string. Then `X` commutes with `K K'^-1` for
   every two strings. Take two that differ only at hop 15: `K K'^-1 = S^-1 T_+ T_-^-1 S` at hop 15's place. Its three
   eigenvalues are distinct (section 2), so `X` commutes with its three sector projections, and so with `S^-1 T_+- S`.
   Strip that factor and repeat at hop 14, and so down to hop 1. What is left is `W X W^-1 = mu X`, `W = S^-1 U_15 ...
   U_1`, the bare beat with the shift back. Conversely such an `X` satisfies `Psi(X) = mu X`. So:

   `Psi(X) = mu X` exactly when `X` commutes with the sector projections of each of the fifteen reads (each carried
   back through the hops after it and the shift) and `W X W^-1 = mu X`.

   No `lambda` is in that condition. So `E`, the count `p`, `Fbar` of each member, and the set of lasting oscillations
   are the same at `1/3`, `0.946455` and `1`, and the same for F0, F3 and F5 wherever they share this schedule.
   This is the multiplicative-domain argument for unital channels (the fixed set as the commutant of the Kraus
   operators), specialised to this reader. Its conditions: the same `theta_h` at all fifteen hops, a read after every
   hop, the three eigen-phases distinct. It was written for this draft and has been read by no one else.

**What result 4 settles.** `Fbar` is not a read of F0 at `0.946455`: it does not see the strength. Rule LAMBDA tests
the result on the instrument (expected LAMBDA-FREE). Only the approach to the level sees the strength, so only a
quantity of the approach can decide line C for F0 at its strength. This stake reads one, `tau`, and rule SEES tests
that it does see the strength.

**Whether `F(t)` settles.** A lasting oscillation is an `X` with `mu != 1`. Its space together with the fixed set is
`U`, and `F(t)` settles to `Fbar` exactly when the start has no weight in `U` beyond the fixed set:
`w_per = ||P_U rho_0||^2 - Fbar = 0`. The instrument computes `U` at `0.946455` (section 5, "the settling check") and
prints `w_per` for each member. Where `w_per > z_per`, `tau` is not a centroid and SOONER reads NOT-READ for that
reason, printed. By result 4, `U` is the same at the three strengths; it is computed at `0.946455` only and carried to
`1/3` and `1` by the derivation (a limit, listed in section 11).

**Why these and not `G`.** `G` over beats 22 to 171 and `L` at `T = 171` are trajectory reads on a series that the
brief behind amendment 1 says levels off (`HAND_CARRIER1_AMEND1.md` lines 15 to 18, the brief's statement as the
amendment relays it; read 1's `G` is nonzero over the window, `G(+) = -7.35e-5`, so by beat 171 the levelling is
not complete). `Fbar` and `tau` are read once from the map, on no trajectory: the record's first remedy, a statement
read over the whole map (M-FIXED-POINT-TRAJECTORY).

**What neither is.** Neither is "the take" by any proof. `Fbar` is how much is taken in the end; `tau` is where in
time the take sits. "Taken earlier" is not "taken more". Which of them, if either, is line C's take is not settled
here.

## 4. The rules

Exactly one branch fires on each rule. The bars `z` are section 5's. `-pi/4` is the member that moves with the read on
the beat (read 1's log, `fread_0.946455_1.txt` line 5; `HAND_CARRIER1_STAKE.md` lines 92 to 94).

NOT-READ, on every rule: a gate red, a plant not convicted, two runs differing in a byte, or `sigma_g < 2 s_0` (the
bars' own condition fails), at any map the rule reads.

**SOONER**, at `0.946455`: `D_tau = tau(-pi/4) - tau(+pi/4)`.

| order | branch | reading |
|---|---|---|
| 1 | **NOT-READ** | as above; or `w_per > z_per` for a member (its series does not settle); or `1 - Fbar <= 2 z_F` for a member (nothing taken that the bar can divide by) |
| 2 | **SOONER-MINUS** | `D_tau < -z_T`: the centroid of the take is earlier for the member moving with the read |
| 3 | **SOONER-PLUS** | `D_tau > z_T`: the centroid of the take is earlier for the member moving against the read |
| 4 | **TIE-TAU** | `|D_tau| <= z_T`: equal within `z_T`, printed. No scale for `D_tau` is on the record, so this is "within `z_T`" and nothing more |

**SEES**: `W_tau = max` over the two members and over pairs of the strengths `1/3`, `0.946455`, `1` of
`|tau(lambda) - tau(lambda')|`.

| order | branch | reading |
|---|---|---|
| 1 | **NOT-READ** | as SOONER, at any of the three strengths |
| 2 | **TAU-SEES** | `W_tau > z_WT`: the centroid sees the strength, and SOONER's branch is F0's own at `0.946455` |
| 3 | **TAU-BLIND** | `W_tau <= z_WT`: the centroid does not see the strength within the bar, and SOONER's branch is one answer for the three strengths, not a read of F0 at `0.946455` |

**LEVEL**, at `0.946455`: `D_bar = Fbar(-pi/4) - Fbar(+pi/4)`.

| order | branch | reading |
|---|---|---|
| 1 | **NOT-READ** | as above |
| 2 | **MINUS-BAR** | `D_bar < -z_D`: the member moving with the read keeps less of its start for good |
| 3 | **PLUS-BAR** | `D_bar > z_D`: the member moving against the read keeps less |
| 4 | **BLUNT-BAR** | `|D_bar| <= z_D` and `z_D > 2.533e-5`: the bar is wider than read 1's difference at beat 171 (`F(171; +) - F(171; -)`, from its kept `L`); no tie is reported |
| 5 | **TIE-BAR** | `|D_bar| <= z_D <= 2.533e-5`: the lasting levels are equal within `z_D`, printed; "structural" is added when the symmetry print of section 5 finds a map that forces it |

**LAMBDA**: `W = max` over the two members and over pairs of the strengths `1/3`, `0.946455`, `1` of
`|Fbar(lambda) - Fbar(lambda')|`. The three strengths are the record's: the third of the bit by weight
(`NuThirdRead.weight_third`), line B's zero on F0, and the whole bit.

| order | branch | reading |
|---|---|---|
| 1 | **NOT-READ** | as above, at any of the three strengths |
| 2 | **LAMBDA-FREE** | `W <= z_W` and `p` the same at the three: result 4 holds on the instrument. LEVEL's branch is one answer for every strength read and for F0, F3 and F5 alike, and is not a read of F0 at `0.946455` |
| 3 | **LAMBDA-MOVES** | `W > z_W`, or `p` differs: result 4 fails on the instrument. Either one of its conditions fails (G-TURN's print says which) or the instrument is at fault. It is run again on a second box (`L = 8`) before it is reported, and LEVEL's branch then is F0's own |

**C2**, the votes at `0.946455`. SOONER has a vote under TAU-SEES. LEVEL has a vote under LAMBDA-MOVES. A vote is
MINUS (SOONER-MINUS, MINUS-BAR), PLUS (SOONER-PLUS, PLUS-BAR) or a tie (TIE-TAU, TIE-BAR, BLUNT-BAR).

| order | branch | when |
|---|---|---|
| 1 | **NOT-READ** | any of SOONER, SEES, LEVEL, LAMBDA reads NOT-READ |
| 2 | **C2-LOST** | no vote: TAU-BLIND and LAMBDA-FREE. Nothing here reads F0 at its own strength |
| 3 | **C2-MINUS** | at least one vote is MINUS and none is PLUS |
| 4 | **C2-PLUS** | at least one vote is PLUS and none is MINUS |
| 5 | **C2-SPLIT** | one vote MINUS and one PLUS |
| 6 | **C2-TIE** | every vote is a tie |

Under the expected LAMBDA-FREE with TAU-SEES, SOONER is the only vote and C2 reads SOONER's branch: C2-MINUS says "on
this reader at `0.946455` the take of the member moving with the read sits earlier", and LEVEL's branch is printed
beside it as "the same for every strength, and for F0, F3 and F5 alike".

**The kill, restated (M-KILL-DISSOLVED).** The frozen line C's kill on F0 is PLUS at `lambda*`. Under C2 the outcome
that refutes "on F0's reader at `0.946455` the walk takes the member moving with the read" is C2-PLUS. C2-SPLIT and
C2-TIE do not support it and do not refute it. Under C2-LOST the kill at `lambda*` is LOST for the F carriers: it is
reported as lost, not as held.

**The positive control C1bar, sealed `after`.** The first pair at `0.946455`: `D_bar1 = Fbar(-pi/8) - Fbar(+pi/8)` and
`D_tau1`, with their bars. C1bar fails when `|D_bar1| <= z_D1` and `|D_tau1| <= z_T1`. Read 1 already showed this
pair's levels far apart at beat 171 (`F` `0.9385` against `0.2647`), so C1bar passes for any instrument that roughly
works. It shows the instrument separates a pair that is known to separate. It does not test resolution near the third
pair's scale; G-SHIFT's plant does that (section 6). A failing C1bar is printed beside the branches, voids none, and
is a surprise that is run again (section 8).

**Beside, deciding nothing:** `Fbar`, `X` and `tau` for each member at each of the three strengths; `X` split as
`tau` times `1 - Fbar`; `p`; `sigma_g`; the power line (section 5); `w_per` and `d(T_2)`; the undershoot ratio
`u = sum_(t<T_2) |F(t) - Fbar| / |sum_(t<T_2) (F(t) - Fbar)|` from the second instrument's series (`u = 1` is a
fidelity that never crosses its level); the symmetry print; read 1's `Delta` and `Delta_L` copied from its log.

## 5. The bars, each derived or listed as underived

`eps = 2^-52`, `n = 64`, `N^2 = 4,096`.

| bar | value | derivation |
|---|---|---|
| `b_w`, a word of the density after one beat, kernel against exact | `(30 n + 30) eps = 4.330e-13` | the record's bound for thirty fresh reads, hops off (`HAND_CARRIER1_AMEND1.md` line 84). **Underived with the hops on**: carried, and held by gate G-WORD on every column of every built map against a double-double evaluation |
| `e_dd`, the double-double map against the exact one | `2^-48 sqrt(2) N^2 b_w = 8.91e-24` | the same operation count at unit roundoff `2^-104`, with a factor 16 for double-double's own constants. **Underived** (the factor); it is `1e-10` of the smallest bar it enters |
| `e_M`, the built map against the exact one | **measured**: `||M - M_dd||_F + e_dd`, on the finished 4,096 by 4,096 matrix (after the shift and the basis change), at each built map | the triangle inequality. The Frobenius norm bounds the largest singular value. Its ceiling by count is `sqrt(2) N^2 b_w = 2.508e-9` (4,096 columns of 8,192 real words; an off-diagonal coordinate of the Hermitian basis carries `sqrt 2` of a word's error); G-WORD green implies `e_M` is under the ceiling up to the host's own rounding, which the measurement includes |
| `s_0`, the zero class of `A`'s singular values | `e_M + r_A + 2 (r_U + r_V)` | Weyl's inequality for singular values; `r_A = ||A - U S V^T||_F`, `r_U = ||U^T U - 1||_F`, `r_V` likewise, measured on the decomposition and printed. A singular value at most `s_0` is counted as zero; `p` counts them |
| `sigma_g` | the least singular value above `s_0` | read from the decomposition; it is no bar, it sets the next ones |
| `z_F`, on `Fbar` | `2 s_0 / sigma_g`, needing `sigma_g >= 2 s_0` | Wedin's bound on a null space under a perturbation of norm `s_0` with gap `sigma_g - s_0 >= sigma_g / 2`; `||rho_0|| = 1` |
| `z_S`, on `X` and on `||y_hat - y||` | `4 s_0 / sigma_g^2 + z_F / sigma_g = 6 s_0 / sigma_g^2` | the pseudo-inverse off the fixed set has norm at most `2 / sigma_g`; a perturbation `s_0` moves it by at most `s_0 (2 / sigma_g)^2`, and the fixed set's own motion adds `z_F / sigma_g` |
| `z_tau`, on `tau` | `(z_S + |tau_hat| z_F) / (1 - Fbar_hat - z_F)`, needing `1 - Fbar_hat > 2 z_F` | `|X_hat / d_hat - X / d| <= |X_hat - X| / d + |X_hat| |d_hat - d| / (d d_hat)`, `d = 1 - Fbar >= d_hat - z_F`. The bar scales with each member's own `|tau_hat|`, not with the difference read and not with its sign |
| `z_D`, `z_T` | `2 z_F`; `z_tau(-) + z_tau(+)` | the two members' bars added; both members share one map and one decomposition |
| `z_W`, `z_WT` | the sum of the two strengths' `z_F` (of their `z_tau`), the largest such sum | two maps, two decompositions |
| G-SHIFT's bars | `z_F(unmoved) + z_F(moved)` on `Fbar`; `z_tau(unmoved) + z_tau(moved)` on `tau` | two maps, two decompositions |
| `e_v`, one application of the built map to a vector | `2 eps = 4.44e-16` | each entry is a dot product accumulated in double-double and rounded once; `||Psi^t rho_0|| <= 1`. **Underived** (the 2) |
| `z_R`, G-REPLAY-R1's bar on `L(171)` | `171 (e_M + e_v) / F_min + z_L + 5e-10` | the map path: `||M^T - Psi^T|| <= T e_M` to first order for a contraction, divided by `F` for `-ln F`; `z_L = (30 n + 15) eps 171 / F_min` is read 1's own trajectory bound (`HAND_CARRIER1_AMEND1.md` line 117); `5e-10` is half a unit of read 1's last printed digit. Third pair, `F_min = 0.249302`: `7.947e-10 + 685.9 e_M`. First pair, `F_min = 0.264702`: `7.776e-10 + 646.0 e_M` |
| G-REPLAY-R1's bar on `Delta_L` | `2 (171 (e_M + e_v) / F_min + z_L)` | as `z_R` for two members; read 1 kept `Delta_L`'s bits, so no print term |
| G-RESID's bar | `2 z_F + (r_A + 2 r_U + 2 r_V)(1 + ||y_hat||)` | `A y = x` and `E y = 0` define `y`; the left and right null spaces of the built `A` agree within `2 z_F` (result 2 and Wedin), and the decomposition's residuals carry the rest |
| G-CONTR's bar `s_c` | `2 e_M + 3 N^4 eps = 2 e_M + 1.118e-8` | `||M|| <= 1 + e_M`; the product `M^T M` rounds by at most `N^2 eps ||M||_F^2 <= N^4 eps`, and a Cholesky factorisation runs to its end when the least eigenvalue exceeds about `2 N^4 eps` here (Higham, *Accuracy and Stability of Numerical Algorithms*, section 10.1). **Underived** (the constant 3: carried from the textbook's form, not recomputed) |
| G-SECOND's bar at `T` | `T z_F + 2 z_S + T (e_M + e_v) ||y_hat|| + (30 n + 30) eps T (T + 1) / 2` | the identity `sum_(t<T) F(t) = T Fbar + <rho_0, (1 - Psi^T) y>` is exact at every `T`; the terms are the level's bar, `y`'s bar twice, the map path's, and the series' own rounding at `b_w` a beat growing linearly (`2.27e-7` at `T = 1,024`). One per-beat constant, the larger, is used here and in `b_w`; with the hops on it is underived |
| the series' own estimates, beside | `4 / (T_2 sigma_g)` on the mean; `40 / (T_2 sigma_g^2)` on the sum, each plus its rounding term, printed | for `x` off the fixed set `sum_(t<T) Psi^t x = (1 - Psi^T) y`, norm at most `2 ||y||`; the sum's estimate is section 7's two-mean form, whose error is `2 r_T - r_2T` with `|r_T| <= 8 / (T sigma_g^2)` |
| `z_per`, on `w_per` | the first step: Weyl's `2 e_M + r_B` on the eigenvalues of `1 - M^T M` and Wedin's bound with the printed gap. **Later steps of the chain: underived**, their gaps printed | section 5, "the settling check" |
| `e_B`, G-PAIR's bar | `15 x 8 eps = 2.66e-14` on the 2 by 2 beat matrix; `4 e_B / g_b` on the start, `g_b` the band gap, printed | fifteen 2 by 2 complex products. **Underived** (the 8) |

No bar is taken from the sign or the size of a difference this stake reads. `e_M`, `s_0` and `sigma_g` are read from
the map before any start is applied to it, and the map is the same for both members.

**The power line, printed before any start is applied.** With `s_0` and `sigma_g` in hand the instrument prints `z_D`
and `6 s_0 / sigma_g^2` and compares `z_D` with `2.533e-5`. By the bars above: `z_D = 4 s_0 / sigma_g`. At
`s_0 = 1e-11`, `z_D` is under `2.533e-5` for `sigma_g > 1.6e-6`; at the ceiling `s_0 = 2.6e-9` it needs
`sigma_g > 4.1e-4`. `z_S` is `6e-7`, `6e-3` and `60` at `sigma_g = 1e-2`, `1e-4`, `1e-6` with `s_0 = 1e-11`. Read 1's
`G(+) = -7.35e-5` a beat over beats 22 to 171 says slow directions exist, so `sigma_g` is small; how small is not
known and cannot be measured before the instrument exists. If the power line says the bars are wider than
`2.533e-5`, LEVEL can only read BLUNT-BAR and the results say the instrument was too blunt, in those words.

**What `p`, `Fbar` and "for good" mean on the instrument.** `p` counts singular values at or below `s_0`, not exact
fixed directions. A direction that relaxes over more than about `1 / s_0` beats is counted as fixed. `Fbar` is the
level over horizons much shorter than `1 / s_0` beats, printed with `s_0`.

**The settling check.** `B = 1 - M^T M` is symmetric. Its null space `C_1` (eigenvalues at most `2 e_M + r_B` in size, `r_B` the eigen-decomposition's residual)
is the space one beat does not shrink. `C_(k+1)` is the part of `C_k` that `M` carries into `C_k`. The chain stops
when the dimension stops falling; what is left is `U`. On `U` the beat is a rotation; its fixed part must have
dimension `p` EXACT (a second count of `p`, by a route that uses no `lambda` and no decomposition of `A`), and
`w_per = ||P_U rho_0||^2 - Fbar`. Also printed, from the map path's trajectory: `d(T_2) = ||M^(T_2) rho_0||^2 -
Fbar`. `d(t)` never rises, and `|F(t) - Fbar| <= sqrt((1 - Fbar) d(t))`, so `d(T_2)` bounds how far `F` sits from its
level from beat `T_2` on.

**The symmetry print.** Read 1's `Delta_L` is nonzero beyond its bar, so no symmetry of `Psi` (or one carrying `Psi`
to `Psi^T`) carries one start to the other: such a map would make `F(t)` the same for both at every beat. So no such
symmetry forces `D_tau = 0`. A symmetry of `E` alone could still force `D_bar = 0`. Two candidates are tested, the
pair's map `R` of G-PAIR (the reflection `m -> -m` with the half-turn) with and without complex conjugation:
`||R E R^-1 - E||_F` against `2 sqrt(p) z_F`. If one is green the tie on `Fbar` is structural and is reported so.
The two candidates are not all the maps there are.

**Underived, for the research lead:**
1. `b_w` with the hops on. Held on every column by G-WORD against double-double; if G-WORD is red nothing is read.
2. The constants in `e_dd` (16), `e_v` (2), `s_c` (3) and `e_B` (8).
3. `z_per` past the first step of the chain.
4. `T_2 = 1,024` beats. Chosen by cost. G-SECOND's bar is derived at every `T` whatever `T_2` is.
5. The strengths `1/3` and `1` of rules LAMBDA and SEES: the record's two named strengths. Result 4 derives the level
   for all of `(0, 1]`; nothing derives that three strengths are enough to say `tau` sees the strength elsewhere.
6. That an earlier centroid is line C's "takes with". No proof ties `Fbar` or `tau` to line C's take.
7. Where `u` is far from `1`, whether the centroid of a signed take is "sooner" in any plain sense.
8. C2's vote: under LAMBDA-MOVES with TAU-SEES, a tie on one read and a sign on the other is counted as the sign.
9. `2.533e-5` as LEVEL's scale of bluntness: it is read 1's difference at beat 171, seen, not a derived scale of `D_bar`.

## 6. Gates, each with its planted fault

A red gate, or a plant not convicted, makes every rule NOT-READ. Each gate fails when its number exceeds its bar; each
plant fails (is NOT CONVICTED) when the gate stays green with the fault in.

plants: each plant's carrier is the third pair's block at `k = (pi/4, 0, 0)`, `L = 16`, at `0.946455`, unless named
otherwise, and each is nonzero in the sector the plant acts on, which is the quantity its gate reads.

- **G-FORK**: the kernel's digest `3b92a917...` EXACT, and its plant `410c2a81...` convicted, as read 1's.
- **G-TURN**: from the kernel's own turn at one place: the sector sizes 62, 1, 1 EXACT, and the eigen-phases of
  `T_+ T_-^-1` equal to `0` and `+-2 theta_h` within `64 eps`, pairwise distinct, at each of the three strengths.
  Plant: `theta_h = pi/2` (`T_+ T_-^-1` then has `-1` twice on the plane; the phases coincide); nonzero in the
  least gap between phases.
- **G-WORD**: (a) every word of every column of every built map, the kernel's beat against `lc2ref`'s double-double
  beat, within `b_w = 4.330e-13`: this holds `b_w` against a value `2^-48` from exact, with the hops on. (b) apart,
  as an equality check and no bound: one beat of the kernel on 8 drawn Hermitian matrices against `kr1ref`, within
  `b_w`. Plant: hops 0 and 1 swapped in the double-double beat (HOP-READ-1's G-HOP plant read `0.25`); nonzero in the
  density's words after the beat.
- **G-REPLAY-R1**: the map path against read 1's kept numbers, per member.
  Third pair: `-ln <rho_0, M^171 rho_0>` against `L(171; +) = 1.355412769` and `L(171; -) = 1.355511017` within
  `z_R`; their difference against `Delta_L = 9.824764270e-5` (`3f19c149a6328000`) within its bar; the least of
  `<rho_0, M^t rho_0>` over `t = 1..171` against `0.249302` (`k1 = +pi/4`) and `0.257419` (`k1 = -pi/4`), each to its
  six printed places. The control's map (base `k = 0`): `L(171; +pi/8) = 6.343618323e-2` and
  `L(171; -pi/8) = 1.329135931` within `z_R`, least `F` `0.938477` and `0.264702`
  (`fread_0.946455_1.txt` lines 3 to 7; `frange_0.946455.txt` line 1).
  Plants: (a) the shift `S` left out, so the first beat's places repeat; (b) the strength `0.90` for `0.946455`
  (read 1 kept `L(171; +) = 1.355400333` there, `1.2436e-5` away; at `e_M`'s ceiling `z_R` is `1.721e-6`, a margin of
  `7.2`); (c) the shift applied the wrong way, `S` for `S^-1`, which is placement `-6 t + c_h`. Each is nonzero in
  `L(171)`.
- **G-CONTR**: `(1 + s_c) - M^T M` has a Cholesky factor, at each of the five read maps: the built map does not expand
  beyond `sqrt(1 + s_c)`, so the one hypothesis of results 2 and 3 is met on the instrument. Plant: one hop's read
  with its average weighted `2` and `-1` in place of `1/2` and `1/2`, which stretches a coherence between the plane
  and the rest by `sqrt(1 + 4 lambda) = 2.188`; nonzero in the least eigenvalue of `1 - M^T M`.
- **G-RESID**: for each member at each read map, `||A y_hat - (rho_0 - E rho_0)||` and `||E y_hat||` within G-RESID's
  bar. This is the absolute check on `A^+` on the staked map. Plant: `A^+` built with `U` and `V` exchanged (its
  transpose); nonzero in the first residual, since the staked `A` is not symmetric.
- **G-FIX0**: with the hops off, the plane held at place 6, **the shift back not applied**, at `0.946455`, on the third
  pair's two starts. The map is then fifteen reads at one place and its fixed set is known in closed form: the
  matrices block-diagonal in the read's three sectors, so `p = 62^2 + 1 + 1 = 3,846` EXACT. `Fbar` equals the squared
  norm of the start's block-diagonal part within `z_F`. `X = w_1 / (1 - c^15) + w_2 / (1 - (1 - lambda)^15)` within
  `z_S`, with `w_1` the squared norm of the start's coherences between the plane and the rest, `w_2` between the
  plane's two signs, `c^15 = (1 - lambda/2)^7.5 = 8.169e-3`, `(1 - lambda)^15 = 8.5e-20` (the per-read factors of
  `closedFresh`). It gates the assembly of the columns, the basis change, the decomposition, `E` and `A^+` against
  absolute values. It does not gate the hops or the shift; G-REPLAY-R1 and G-SECOND do. Plants: (a) the read made at
  two places, 6 and 8, which lowers `p`; nonzero in `p`. (b) the zero class left out of `A^+` (singular values at
  most `s_0` inverted); nonzero in `X`.
- **G-SHIFT**: every place moved by 2 half-cells: `Fbar` and `tau` of both members unchanged within G-SHIFT's bars.
  This is the measured floor of both quantities (M-FLOOR-UNSTAKED). Plant: hop 12's place alone moved by 2, which
  changes the spacing; nonzero in `Fbar` or `tau` of a member. The plant's size is printed next to `z_D` and `z_T`:
  it is the instrument's test of resolution.
- **G-PAIR**: the host's 2 by 2 beat matrix at `m = 30` equals `NuWeakRead`'s `half` of the one at `m = 2` within
  `e_B`, and the `-pi/4` start is the half-turn's image of the `+pi/4` start, `1 - |<.,.>| <= 4 e_B / g_b`; likewise
  the first pair, `m = 31` against `m = 1` (`pair_fast`). Otherwise `D_bar` and `D_tau` carry the band choice and not
  the reader. Plant: the `-pi/4` start taken from the other band; nonzero in the overlap.
- **G-SECOND**: section 7's identity at `T = 1, 2, 22, 171, 1,024` for both members, each within its bar. Plant:
  placement (H) for (F) in the second instrument's series; nonzero in its partial sums.

## 7. The second instrument, made separately

The first instrument builds the map as a matrix (the kernel's beat on each of 4,096 basis matrices, the shift, one
singular value decomposition in the referee `lc2ref`) and reads `Fbar`, `X` and `tau` from it.

The second is the referee `kr1ref`'s own `hopseries` on the staked schedule, as read 1 ran it, for `T_2 = 1,024`
beats for each member at `0.946455`. It has no map, no shift, no basis change and no decomposition, and it is Rust
written apart from the kernel's WebAssembly.

**What it gates.** For every `T`, exactly,

`sum_(t<T) F(t) = T Fbar + X - <rho_0, Psi^T y>`.

The left side is the series' partial sum. The right side is the first instrument's `Fbar`, `X` and `y`, with
`Psi^T y` by `T` applications of the built map. G-SECOND compares them at five `T`, with a bar that needs no
convergence. It binds the first instrument's level and excess to a series made without it.

**What it prints beside, gating nothing.** Its own estimates, which converge to the quantities: the plain mean of
`F(t)` over `T_2` beats for `Fbar`; and for `X`, with `P_n = sum_(t<n) F(t)`, `M_a` the mean of `P_n` over `n < a`
and `T = T_2 / 2`,

`X_2 = ((2T - 1) M_T - (T - 1) M_2T) / T`,

which removes the level exactly and leaves `2 r_T - r_2T`. Draft 1's estimator (the mean of the partial sums of
`F - Fbar_2` with `Fbar_2` the series' own mean) tends to `X / 2` and is dropped. The bars on these two are wide by
their nature (`40 / (T_2 sigma_g^2)`); if wider than the differences read, the results say this leg was too blunt to
confirm the sign, in those words.

**What it shares** (M-LEGS-SHARE-A-FOOT): the hop and turn definitions. It checks the linear algebra, the shift and
the basis change; it does not check the schedule's definition, which G-WORD and G-REPLAY-R1 hold. It is run at
`0.946455` only; at `1/3` and `1` the first instrument's numbers have G-RESID, G-CONTR and G-WORD and no second
instrument.

## 8. Runs, surprises, cost

**Runs: 3.** The computation is deterministic, and the stake makes it so: `lc2ref` is single-threaded with a fixed
order of every reduction (decomposition, products, dot products); the host builds the 4,096 columns in index order,
and the worker count changes which worker computes a column, never the column or its place. Run 1: `POOL=3`. Run 2:
`POOL=1`. Run 3: a fresh worktree at the frozen commit, an empty build target, `CARGO_BUILD_JOBS=1`. The three logs
are compared byte for byte in every field but the worker count and the seconds. A byte differing makes every rule
NOT-READ until an amendment.

**A surprise large enough to run again, before anything is concluded:**
- LAMBDA-MOVES: result 4 failing on the instrument. Checked on a second box (`L = 8`) before it is reported.
- TAU-BLIND: the centroid not seeing the strength.
- `w_per > z_per` for a member, or the chain's count of fixed directions differing from `p`.
- The symmetry print green: a structural tie on the level.
- C1bar failing.
- G-SECOND red.
- `sigma_g < 2 s_0`.

**Cost, by estimate.** Timed: nothing of the new code. From read 1's `TIMES.txt`: a `fread` stage (four series of 171
beats on the kernel, two blocks set up, a process started) took at most 1 second, so a beat is at most about 1.5 ms on
the kernel, a 4,096-column map about 6 seconds, and a 1,024-beat series under 2 seconds. Unmeasured: `lc2ref`, which
is new hand-written code (`holon-kernel-ref` has no linear-algebra crate).

One run, counted:
- maps by the kernel: 5 read (third pair at three strengths, the first pair's block, the places moved) and G-FIX0's,
  and 6 for plants; the 6 that are not plants again in double-double, and one more for G-WORD's plant;
- 8 singular value decompositions of a 4,096 by 4,096 matrix (the 5 read maps, G-FIX0, G-FIX0's plant (a), G-SHIFT's
  plant);
- 2 symmetric eigen-decompositions for the settling check (third pair and first pair at `0.946455`);
- 6 products `M^T M` with a Cholesky factorisation each;
- about 8,000 applications of a map to a vector with double-double sums (the trajectories to `T_2` for four starts
  and their `y`, and 171 beats for each replay plant);
- 3 series of 1,024 beats in `kr1ref` (two members and plant (H)).

At 5 to 40 minutes a decomposition, 10 decompositions are 50 to 400 minutes, and the rest 20 to 60. About 3 hours a
run, between 1.2 and 8; three runs, 3.5 to 24 hours. **A run passes one hour, so the run returns to the research lead
before it is made.** The instrument's first job, before run 1, times one double-double map and one decomposition on
the third pair's block and reports the two times; they show singular values and no start, so no sign.

## 9. Seen when this was written (every comparison here is sealed `after`)

- **Read 1's MINUS, 2026-12-18:** `Delta = +1.262097281e-4` at `0.946455`, and MINUS at `0.90`, `0.9457`, `0.95`.
  `G(+pi/4) = -7.352164758e-5` is negative: that member's fidelity rises over the window.
- **Read 1's level at one beat:** `Delta_L = L(171; -) - L(171; +) = +9.82e-5` at `0.946455`, the same sign at all
  four strengths: at beat 171 the `-pi/4` member holds less. It bears toward MINUS-BAR and is SPENT: it may bound this
  stake's claim and never support it (M-RETRODICTION-AS-PREDICTION).
- **Read 1's levels across strengths:** the third pair's `L(171; +)` moves by `1.3e-5` from `0.90` to `0.95`; the first
  pair's by `3e-11`. With result 4 (a level that does not see the strength) this says the approach at beat 171 sees
  the strength: it bears toward TAU-SEES, which is why SEES names it as expected, sealed `after`.
- **Read 1's first pair:** `Delta_1L = 1.266` at beat 171. It bears on C1bar, which is a positive control for that
  reason.
- **Development checks, in prose only, with no kept file:** at `0.5` the third pair's least `F` `0.257479` (`+`) and
  `0.257707` (`-`); at `0` a tie.
- **The logs do not keep `F(t)`,** only its least, `L(T)` and `G`. No mean, no sum and no centroid has been computed
  by anyone.
- **An unreviewed derivation** (`DERIVED_BARS.md` section 12 on `lean/derived-bars`, read at
  af120c0793121225188435dfa45b134df17311a2) argues LAMBDA-FREE, and TIE-BAR under three conditions of which it says
  one is not evident. It was written by one author who also recorded its review. This stake does not stand on it;
  result 4 is derived here from section 3's own premises.
- **The two readers' attack on draft 1,** whole, before this draft was written.

LAMBDA's expected branch is derived (result 4). SEES's is named with read 1's levels in view. No expected branch is
named on SOONER, LEVEL or C2. A forecast written now would be written with these in view.

## 10. Not stood on, and what would have to be checked first

Nothing below is a premise of any rule. Each is named so that no branch is later read through it.

- `DERIVED_BARS.md` section 12 and `DerivedBars.lean` (unmerged, never compiled, changed since first read). Rule LAMBDA
  tests its central statement and rule LEVEL its tie; neither assumes them. To stand on it: `lake env lean
  CIRISHolon/DerivedBars.lean`, a second reader's review, and its checks K1 to K3 computed.
- NU-DOSE-1 amendment 4's AGAINST at `0.946455` on one frame, KEPT-READ-1's measured CPT distance, NU-PASS-2's take
  per frame of contact: each has a comparison refused twice and waiting for a person.
- NU-DOSE-1's WITH window and KEPT-READ-1's fresh-reader-a-frame PLUS: other schedules, other strengths (M-REGIME).
- That `0.946455` is line B's zero: a linear interpolate, finer location owed (`HAND6_AMEND6.md`).

## 11. Not claimed

- Not that read 1's MINUS is wrong, withdrawn or re-scored. It stands as sealed.
- Not that `Fbar` or `tau` is line C. C2 is a new comparison; standing in for line C needs the research lead's ruling.
- Not that F0 holds or fails. No branch here settles a carrier.
- Not that the lasting level reads F0 at `0.946455`. By result 4 it is one number for every strength in `(0, 1]`.
- Not that an earlier centroid is "taken more". `tau` says where in time the take sits, with a regained beat counted
  against it; it is a time only where `F` falls throughout.
- Not that `X` alone says how soon. It scales with how much there is to take; it is printed, split, and has no vote.
- Not exact fixed directions, and not the level "for ever": `p` counts singular values at or below `s_0`, and `Fbar`
  is the level over horizons much shorter than `1 / s_0` beats.
- Not that the series settles at `1/3` or `1` by measurement: the settling check is made at `0.946455` and carried by
  result 4.
- Not that `tau` sees or does not see the strength anywhere but at the three strengths read.
- Not that no symmetry forces a tie: two candidates are tested, not all.
- Not a test of resolution by C1bar. It is a positive control.
- Not a bound on the kernel against the exact map that is free of the hop and turn definitions: the double-double
  beat shares them.
- Not that result 4 is proved in Lean or reviewed. It is a derivation in this draft.
- Not a sign for any other box, placement, pair, reader or strength than those of section 2.
- Not exact equality on a tie: a tie is "within the bar printed". Exact equality is a proof's to give.
- Not a prediction on SOONER, LEVEL or C2. The comparison is sealed `after` for what section 9 lists.
- Not that the member taken on this reader is the light state. That is `EndToEnd.Owed.weak_light`, still owed.

## 12. The seven things the read banks

1. **Sealed:** this stake frozen and committed alone before any instrument code; the results cite the freeze in full.
2. **Serves:** B4a.
3. **Rules:** SOONER, SEES, LEVEL, LAMBDA, C2, with every branch of section 4, and 3 runs.
4. **Answer:** the results open with one table, a row for each rule, C1bar and each gate.
5. **Numbers:** every number in a kept file under `conformance/unify/hand_carrier1_runs/linec2/`, with `SHA256SUMS`:
   the singular values, `p`, `sigma_g`, `e_M`, the residuals, the chain's dimensions, `Fbar`, `X` and `tau` for each
   member and strength with their bit patterns, and the second instrument's `F(t)` series whole.
6. **Rerun:** the full commits of the stake and the instrument, the literal commands, the digests of kernel, referee
   and host.
7. **Times:** the start and end of every job.

The regime of every number: the beat of `beat_list()`, the hop blocks at `L = 16`, `n = 64`, base `k = (pi/4, 0, 0)`
(the first pair at `k = 0`), a fresh reader after every hop at `theta_h = (1/2) arccos(1 - lambda)`, placement (F),
starts `m = 2` and `m = 30`, the fidelity at each beat's end.

misfits: M-FIXED-POINT-TRAJECTORY, M-SPINE-UNREAD, M-REGIME, M-RETRODICTION-AS-PREDICTION, M-KILL-DISSOLVED,
M-BAR-FROM-THE-READ, M-FLOOR-UNSTAKED, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET,
M-INEQUALITY-READ-AS-EQUALITY, M-INSTRUMENT-NOT-THE-STATEMENT, M-LEGS-SHARE-A-FOOT, M-PLANT-OBS, M-PLANT-SECTOR,
M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-VERDICT-DROPS-A-STAKE

- M-FIXED-POINT-TRAJECTORY: no trajectory quantity is read. `Fbar` and `tau` are read from the map.
- M-SPINE-UNREAD: section 0 says what the spine proves (the take it models is one number on the pair) and what the run
  measures that it does not.
- M-REGIME: every number carries section 12's regime; no sign is carried in from another schedule or strength.
- M-RETRODICTION-AS-PREDICTION: section 9; sealed `after`.
- M-KILL-DISSOLVED: section 4 restates the kill and says when it is lost.
- M-BAR-FROM-THE-READ: section 5; `e_M`, `s_0` and `sigma_g` are read from the map before any start; `z_tau` scales
  with a member's own `|tau|` and is said to.
- M-FLOOR-UNSTAKED: G-SHIFT.
- M-CONTROL-CANNOT-FAIL: every plant states what failing is; C1bar is named a positive control that cannot test
  resolution, and G-SHIFT's plant is named as the test that can.
- M-BOUND-HYPOTHESIS-UNMET: `||Psi|| <= 1` is constructed and measured by G-CONTR; result 4's distinct phases by
  G-TURN; Wedin's `sigma_g >= 2 s_0` is a branch condition.
- M-INEQUALITY-READ-AS-EQUALITY: section 3's four results are named as not in Lean; no prose proof is cited as a
  Lean witness.
- M-INSTRUMENT-NOT-THE-STATEMENT: G-REPLAY-R1 ties the built map to read 1's schedule and G-PAIR the starts to the
  pair; section 11 says C2 is not the frozen line C.
- M-LEGS-SHARE-A-FOOT: section 7 says what the second instrument shares.
- M-PLANT-OBS, M-PLANT-SECTOR: section 6's plants line.
- M-STALE-INSTRUMENT: kernel, host and referee are cited by commit and digest; `lc2ref`, the host and the driver are
  declared new.
- M-PROVENANCE-OVERREACH: the results record the sha256 of the kernel, the referee binaries and the host for every
  run; section 3 cites the levelling-off as the brief's statement relayed by amendment 1.
- M-VERDICT-DROPS-A-STAKE: section 12, item 4.

witness: `CIRISHolon.NuWeakRead.no_blind_read`, `CIRISHolon.NuWeakRead.pair_third`,
`CIRISHolon.CompoundKeep.keepOn_perm`, `CIRISHolon.ReadStack.fresh_two`, `CIRISHolon.ReadWidth.record_overlap`,
`CIRISHolon.NuThirdRead.takes_with`, `CIRISHolon.EndToEnd.diff_hand_numbers`,
`CIRISHolon.StraightLine.step2_three_frames_one_beat`

## 13. The two readers' holes, and what was done with each

Reader 1 (14 holes), reader 2 (14 holes). "Kept" means the text stands, with the evidence.

| hole | done |
|---|---|
| 1.1, 2.1 the second instrument's sum tends to `X / 2` | mended: the gate is now an identity exact at every `T`; the series' own estimate is the two-mean form with its bar derived (sections 5, 7) |
| 1.2 `X` mixes how much with how soon; `F` not monotone | mended: SOONER reads `tau = X / (1 - Fbar)`; its meaning is the centroid of the signed take; `X` printed split, without a vote; `u` printed |
| 1.3, 2.4 C2 counted LEVEL under LAMBDA-FREE; the kill's two texts | mended: votes conditioned on LAMBDA and SEES; C2-LOST added; one kill sentence |
| 1.4 LAMBDA-MOVES all but unreachable by the stake's own premises | mended: result 4 derived; LAMBDA expects LAMBDA-FREE. Kept as a rule, not turned into a gate: a gate would void every read if the derivation were wrong, and a rule reports it |
| 1.5, 2.2 G-REPLAY-R1's bar not derived for the map path; plant (b) inside the derived bar; least `F` unnamed | mended: `z_R` derived with the print term; `Delta_L`'s kept bits as a target within a bar (bit equality is kept only for the same rounding path, which the map path is not); plant (b) at `0.90`; both members' least `F` and the control's |
| 2.3 `e_M` miscounted | mended: `e_M` is measured against double-double on the finished matrix; the ceiling is `sqrt(2) N^2 b_w = 2.508e-9` |
| 1.6 nothing checks `X` against an absolute value | mended: G-RESID on the staked map, `X` in G-FIX0's closed form, plants for each |
| 1.7, 2.5 G-FIX0 and the shift | mended: the shift is off in G-FIX0, at `0.946455`; what it gates is said |
| 2.6 G-SHIFT's bar for two decompositions | mended: sums of the two maps' bars |
| 1.8 G-WORD cannot fail for the reason its bar exists | mended: every column against double-double; the kernel against `kr1ref` kept apart as an equality check |
| 1.9 eigenvalues of modulus 1 other than 1 | mended: the settling check and `w_per`; SOONER NOT-READ where a member does not settle. Done through `1 - M^T M` and the chain, not through the eigenvalues of `Psi`: a non-symmetric eigen-solver of 4,096 is more new code, and the chain uses the symmetric one |
| 1.10 no plant for the shift's direction | mended: G-REPLAY-R1 plant (c) |
| 1.11, 2.12 the control's map not replay-gated; C1bar cannot fail | mended: the first pair's `L(171)` and least `F` in G-REPLAY-R1; C1bar named a positive control, G-SHIFT's plant the resolution test |
| 1.12 the starts not checked to be the pair | mended: G-PAIR |
| 1.13 determinism not staked | mended: section 8 |
| 1.14, 2.10 cost unmeasured and miscounted | mended in part: recounted, read 1's pace taken from `TIMES.txt`, `T_2` cut to 1,024. **Not timed:** `lc2ref` does not exist; its two times are the instrument's first job and go to the research lead |
| 2.7 slow modes, horizon, the instrument's power | mended in part: the horizon said, the power line printed before any start, BLUNT-BAR added. **Kept:** `sigma_g` is not measured before the freeze. Measuring it needs the map built, which is the instrument, and the stake is frozen before instrument code (CLAUDE.md, "Stake first") |
| 2.8 least `F` without a member | mended (with 1.5) |
| 2.9 two rounding constants | mended: one constant, the larger, in both places; the sum leg's rounding term printed |
| 2.11 the surprise on `X` across strengths | dropped |
| 2.13 provenance of "levels off" | mended: the brief's statement as amendment 1 relays it, with read 1's nonzero `G` |
| 2.14 the unexplained witness | mended: section 0 says what it witnesses |
| missing: a symmetry forcing a tie | mended in part: read 1's nonzero `Delta_L` rules out any symmetry of `Psi` carrying one start to the other, so none forces `D_tau = 0`; two candidates on `E` are printed; not exhaustive (section 11) |
| missing: which strengths the second instrument runs at | said: `0.946455` only (section 7, section 11) |
| the relayed request, "Isn't that inherent to the steps if done competently?" | Neither reader could say what "that" names. Reader 1's reading (such checks belong in the plan from the start) is acted on: each is mended in the draft, not listed as a limit. It asks for no other change |
