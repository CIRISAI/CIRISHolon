# HAND-CARRIER-1, line C on the F carriers' reader, read without a window (LINE-C2)

DRAFT. Not frozen, not reviewed, no code written, no run made. Written 2026-12-19 by the forward study of GANTT task
B4a, from HAND-CARRIER-1's frozen stake, its amendment 1, read 1's committed logs and host, and the Lean on main. It
changes nothing frozen: read 1's MINUS stands as sealed under `HAND_CARRIER1_STAKE.md` and `HAND_CARRIER1_AMEND1.md`.
This is a second, separate comparison, and whether it may stand in for line C is the research lead's ruling.

## The stake block

```
task: B4a
experiment: unify.hand_carrier1.line_c2
campaign: 44
status: draft, not frozen, not reviewed
frozen_at: at freeze
rule.LEVEL.quantity: D_bar = Fbar(k1 = -pi/4) - Fbar(k1 = +pi/4) at lambda = 0.946455, Fbar the mean over all beats of the beat-end fidelity with the start
rule.LEVEL.answers: NOT-READ | MINUS-BAR (D_bar < -z_D) | PLUS-BAR (D_bar > z_D) | TIE-BAR (|D_bar| <= z_D)
rule.LEVEL.expected: none favoured
rule.LEVEL.chance: missing: the research lead rules no chances on this lane
rule.SOONER.quantity: D_X = X(k1 = -pi/4) - X(k1 = +pi/4) at lambda = 0.946455, X the sum over all beats of F(t) - Fbar
rule.SOONER.answers: NOT-READ | SOONER-MINUS (D_X < -z_X) | SOONER-PLUS (D_X > z_X) | TIE-X (|D_X| <= z_X)
rule.SOONER.expected: none favoured
rule.SOONER.chance: missing: the research lead rules no chances on this lane
rule.LAMBDA.quantity: W = the largest difference of Fbar between two of the strengths 1/3, 0.946455, 1, over the two members
rule.LAMBDA.answers: NOT-READ | LAMBDA-FREE (W <= z_W) | LAMBDA-MOVES (W > z_W)
rule.LAMBDA.expected: none favoured
rule.LAMBDA.chance: missing: the research lead rules no chances on this lane
rule.C2.quantity: the pair (LEVEL, SOONER) at lambda = 0.946455
rule.C2.answers: NOT-READ | C2-MINUS | C2-PLUS | C2-SPLIT | C2-TIE
rule.C2.expected: none favoured
rule.C2.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 2 another worker count (POOL=1 against POOL=3); run 3 a fresh worktree at the frozen commit, an empty build target, CARGO_BUILD_JOBS=1
rerun: cd conformance/unify/hand_carrier1_runs/linec2 && POOL=3 bash ./run_linec2.sh all <this directory>/logs <target>/release/examples/lc2ref <scratch directory>
cost: about 1 hour a run by estimate, between 0.5 and 3.5 hours; over one hour returns to the research lead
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

**What no proof says.** No Lean statement, on main or in a draft, speaks of the fidelity series `F(t)` of a member on
the fresh schedule: not its slope over a window, not its level at a beat, not its mean, not its sum. Every quantity this
stake reads is one the proofs do not speak about. What stands under them is three standard results, named in section 3,
whose hypotheses the instrument constructs and gates.

**What this run measures that the spine does not prove:** the part of the reader's effect on the pair that is odd under
the pair's map, on the frozen schedule, in two quantities that need no window, no stopping beat and no threshold.

## 1. The question

On the F carriers' reader (a fresh reader after every hop) at `lambda = 0.946455`, which of the third pair's two
members does the reader take more from, when the take is read with no window: in what is left of the start for good,
and in how soon it is taken?

## 2. The thing studied, and its edges

**The thing.** HAND-CARRIER-1 read 1's schedule, unchanged, as its host builds it
(`conformance/unify/hand_carrier1_runs/read1/hc1.mjs` at 36de5adbdcb16cbfe7422b8b27fb1a113d2ab0e6, lines 208 to 222):
the hop blocks at `L = 16`, a density of `n = 64` rows (32 half-cell momenta `m` along the middle axis, two components
each), the base momentum `k = (pi/4, 0, 0)`, the beat's fifteen hops, and after each hop a fresh reader: the turn
`theta_h = (1/2) arccos(1 - lambda)` at the hop's place applied with sign `+1` and with sign `-1`, and the average of
the two. Placement (F): after hop `h` of beat `t` the plane is at `(6 t + c_h) mod 32` half-cells,
`c = 0 1 1 2 2 3 3 3 3 4 4 4 6 6 6` (`hc1.mjs` lines 181 and 200; `HOP_READ1_STAKE.md` lines 28 to 31). The kernel is
`kept_read1/kernel/fork.wasm`, sha256 `3b92a917...bfdcdd`, the one read 1 ran, unchanged.

**The two members are two starts in one space.** `k1 = +pi/4` is `m = 2` and `k1 = -pi/4` is `m = 30`, at the same
base momentum (`hc1.mjs` lines 81 and 82). Each start is the band vector of its own `m`'s beat matrix (`startHop`,
lines 194 to 199). The hops and the reads are one map for both. So the members can differ only through their starts:
nothing that belongs to the map alone (its fixed set, its rates, its spectrum) can separate them.

**The beat's map.** One beat is a linear map on the 64 by 64 matrices. Its places advance six half-cells a beat, so it
is not the same map at every beat. Let `S` be the shift by six half-cells, a phase in `m`. The hops are diagonal in `m`
and each start has a single `m`, "so a common shift of every place leaves `F` unchanged" (`HOP_READ1_STAKE.md` lines
34 to 35). With `Phi_0` the first beat's map, let `Psi` be `Phi_0` followed by the shift back, `Psi(X) = S^-1 Phi_0(X) S`. Then

`F(t) = <rho_0, Psi^t rho_0>`, `rho_0 = |psi_0><psi_0|`, `t = 0, 1, 2, ...`

in the Hilbert-Schmidt product. Gate G-REPLAY-R1 holds this against read 1's kept numbers before anything is read.

**Edges.** One box, `L = 16`. One placement, (F). The third pair at `k1 = +-pi/4`; the first pair at `k1 = +-pi/8`
(`m = 1` and `m = 31`, base `k = 0`) is the control. The staked strength is the literal `0.946455`; rule LAMBDA reads
also at `1/3` and `1`. The fidelity is the kernel's `sxr_fid`, the overlap of the density with the start, read at each
beat's end. Not in this stake: any kept reader, the once-a-frame reader, any other box, any other pair, lines A and B.

## 3. The quantities, and what stands under them

Write `A = 1 - Psi` on the real space of Hermitian 64 by 64 matrices, `N^2 = 4,096` dimensions, in an orthonormal basis.

- **`Fbar(k1)`, the lasting level.** The mean of `F(t)` over all beats, `lim (1/T) sum_(t<T) F(t)`. It equals
  `<rho_0, E rho_0>`, `E` the orthogonal projection onto the matrices `Psi` leaves fixed. `1 - Fbar` is the share of the
  start the reader takes for good.
- **`X(k1)`, the excess.** The sum over all beats of `F(t) - Fbar`, taken as `lim_(r -> 1) sum_t r^t (F(t) - Fbar)`. It
  equals `<rho_0, A^+ rho_0>`, `A^+` the pseudo-inverse. It counts the fidelity-beats the member holds above its
  lasting level: a smaller `X` is a start taken sooner.

Neither has a window, a stopping beat or a threshold in its definition. Both exist for every strength. Both can differ
between the members, since they are read on the starts.

**The three results under them, none in Lean:**

1. A fresh read is the average of two unitary turns (`hc1.mjs` lines 219 to 220), so by the triangle inequality it does
   not expand the Hilbert-Schmidt norm; a hop and the shift keep it. So `||Psi|| <= 1`.
2. For a map with `||Psi|| <= 1` on a finite space, `Psi x = x` exactly when `Psi^T x = x` (Sz.-Nagy and Foias,
   *Harmonic Analysis of Operators on Hilbert Space*, chapter I, proposition 3.1). So `A` has the same null space on
   both sides, `E = 1 - A^+ A`, and `A^+` is `A`'s inverse off the fixed set.
3. The mean ergodic statement for such a map (von Neumann): `(1/T) sum_(t<T) Psi^t -> E`. The limits above follow, with
   the rates of section 5.

Results 2 and 3 are each a theorem with one hypothesis, `||Psi|| <= 1`, and the instrument constructs it: gate G-CONTR measures the
largest singular value of the built map. The first result is elementary; the stake still gates it.

**Why these two and not `G`.** `G` over beats 22 to 171 and `L` at `T = 171` are trajectory reads on a series that
levels off (`HAND_CARRIER1_AMEND1.md` lines 18 and 42 to 43; M-FIXED-POINT-TRAJECTORY). `Fbar` and `X` are read once
from the map, on no trajectory: the record's first remedy, a statement read over the whole map.

**What neither is.** Neither is "the take" by any proof. `Fbar` is how much is taken in the end; `X` is how soon. Which
of them, if either, is line C's take is not settled here.

## 4. The rules

Exactly one branch fires on each rule. The bars `z` are section 5's. `-pi/4` is the member that moves with the read on
the beat (read 1's log, `fread_0.946455_1.txt` line 5; `HAND_CARRIER1_STAKE.md` lines 92 to 94).

**LEVEL**, at `0.946455`: `D_bar = Fbar(-pi/4) - Fbar(+pi/4)`.

| order | branch | reading |
|---|---|---|
| 1 | **NOT-READ** | a gate red, a plant not convicted, two runs differing in a byte, or `sigma_g < 2 s_0` (the bar's own condition fails) |
| 2 | **MINUS-BAR** | `D_bar < -z_D`: the member moving with the read keeps less of its start for good |
| 3 | **PLUS-BAR** | `D_bar > z_D`: the member moving against the read keeps less |
| 4 | **TIE-BAR** | `|D_bar| <= z_D`: the lasting levels are equal within `z_D`, printed |

**SOONER**, at `0.946455`: `D_X = X(-pi/4) - X(+pi/4)`.

| order | branch | reading |
|---|---|---|
| 1 | **NOT-READ** | as LEVEL |
| 2 | **SOONER-MINUS** | `D_X < -z_X`: the member moving with the read is taken sooner |
| 3 | **SOONER-PLUS** | `D_X > z_X`: the member moving against the read is taken sooner |
| 4 | **TIE-X** | `|D_X| <= z_X` |

**LAMBDA**: `W = max` over the two members and over pairs of the strengths `1/3`, `0.946455`, `1` of
`|Fbar(lambda) - Fbar(lambda')|`. The three strengths are the record's: the third of the bit by weight
(`NuThirdRead.weight_third`), line B's zero on F0, and the whole bit.

| order | branch | reading |
|---|---|---|
| 1 | **NOT-READ** | as LEVEL, at any of the three strengths |
| 2 | **LAMBDA-FREE** | `W <= z_W`: the lasting level does not see the strength. LEVEL's branch is then one answer for every strength read and for F0, F3 and F5 alike, and is not a read of F0 at `0.946455` |
| 3 | **LAMBDA-MOVES** | `W > z_W`: the lasting level sees the strength, and LEVEL's branch is F0's own at `0.946455` |

**C2**, the two reads together at `0.946455`:

| order | branch | when |
|---|---|---|
| 1 | **NOT-READ** | LEVEL or SOONER reads NOT-READ |
| 2 | **C2-MINUS** | one of them reads its MINUS branch and the other its MINUS branch or its tie |
| 3 | **C2-PLUS** | one of them reads its PLUS branch and the other its PLUS branch or its tie |
| 4 | **C2-SPLIT** | one reads MINUS and the other PLUS |
| 5 | **C2-TIE** | TIE-BAR and TIE-X: neither window-free read separates the pair on this reader |

**The kill, restated (M-KILL-DISSOLVED).** The frozen line C's kill on F0 is PLUS at `lambda*`. Under C2 the outcome
that refutes "on F0's reader at `0.946455` the walk takes the member moving with the read" is C2-PLUS. C2-SPLIT and
C2-TIE do not support it and do not refute it. Under LAMBDA-FREE with TIE-X, nothing here reads F0 at its own strength,
and the kill at `lambda*` is LOST for the F carriers: it is reported as lost, not as held.

**The control C1bar.** The first pair at `0.946455`: `D_bar1 = Fbar(-pi/8) - Fbar(+pi/8)` and `D_X1`, with their bars.
C1bar fails when `|D_bar1| <= z_D1` and `|D_X1| <= z_X1`: the instrument then separates no pair. A failing C1bar is
printed beside the branches, voids none, and is a surprise that is run again (section 8).

**Beside, deciding nothing:** `Fbar` and `X` for each member at each of the three strengths; the number of fixed
directions `p`; `sigma_g`; read 1's `Delta` and `Delta_L` copied from its log.

## 5. The bars, each derived or listed as underived

`eps = 2^-52`, `n = 64`, `N^2 = 4,096`.

| bar | value | derivation |
|---|---|---|
| `b_w`, a word of the density after one beat | `(30 n + 30) eps = 4.330e-13` | the record's bound for thirty fresh reads, hops off (`HAND_CARRIER1_AMEND1.md` line 84; held at `5.551e-16` by G-RESET-F). **Underived with the hops on**: carried, and held by gate G-WORD against the referee |
| `e_M`, the built map against the exact one | `N^2 b_w = 1.774e-9` | 4,096 columns of 4,096 words, each within `b_w`: the Frobenius norm of the difference, which bounds its largest singular value |
| `s_0`, the zero class of `A`'s singular values | `e_M + r_A + 2 (r_U + r_V)` | Weyl's inequality for singular values; `r_A = ||A - U S V^T||_F`, `r_U = ||U^T U - 1||_F`, `r_V` likewise, measured on the decomposition and printed. A singular value at most `s_0` is zero; `p` counts them |
| `sigma_g` | the least singular value above `s_0` | read from the decomposition; it is no bar, it sets the next three |
| `z_F`, on `Fbar` | `2 s_0 / sigma_g`, needing `sigma_g >= 2 s_0` | Wedin's bound on a null space under a perturbation of norm `s_0` with gap `sigma_g - s_0 >= sigma_g / 2`; `||rho_0|| = 1` |
| `z_S`, on `X` | `4 s_0 / sigma_g^2 + z_F / sigma_g` | the pseudo-inverse off the fixed set has norm at most `2 / sigma_g`; a perturbation `s_0` moves it by at most `s_0 (2 / sigma_g)^2`, and the fixed set's own motion adds `z_F / sigma_g` |
| `z_D`, `z_X` | `2 z_F`, `2 z_S` | the two members' bars added; both members share one map and one decomposition |
| `z_W` | the sum of the two strengths' `z_F`, the largest such sum | as `z_D`, across two maps |
| G-REPLAY-R1's bar | `2 z_L = 5.8942e-10` | read 1's own, `z_L = (30 n + 15) eps T / F_min` at `T = 171` (`HAND_CARRIER1_AMEND1.md` line 117; `fread_0.946455_1.txt` line 4) |
| G-SECOND's bars | `4 / (T_2 sigma_g) + (30 n + 15) eps T_2` on the mean; `8 / (T_2 sigma_g^2) + (30 n + 15) eps T_2^2 / 2` on the sum | for `x` off the fixed set, `x = A y` with `||y|| <= 2 ||x|| / sigma_g`, and `(1/T) sum_(t<T) Psi^t A y = (1/T)(1 - Psi^T) y`, at most `2 ||y|| / T`; once more for the sum of sums; rounding as G-ZERO's `(30 n + 15) eps T` (`HAND_CARRIER1_AMEND1.md` line 60) |

No bar is taken from a number this stake reads. `sigma_g` is read from the map before any start is applied to it, and
the map is the same for both members, so it carries no sign.

**Underived, for the research lead:**
1. `b_w` with the hops on (above). If G-WORD is red the bar is wrong and nothing is read.
2. `T_2 = 2^20` beats for the second instrument. It is chosen by cost. It sets only how sharp G-SECOND is; its bar is
   derived at whatever `sigma_g` comes.
3. The strengths `1/3` and `1` of rule LAMBDA: they are the record's two named strengths, but nothing derives that
   two are enough to call the level free of the strength.
4. That a smaller `X` means "taken more". It means taken sooner. No proof ties either `Fbar` or `X` to line C's take.
5. C2's table: that a tie on one read and a sign on the other is counted as the sign.

## 6. Gates, each with its planted fault

A red gate, or a plant not convicted, makes every rule NOT-READ. Each gate fails when its number exceeds its bar; each
plant fails (is NOT CONVICTED) when the gate stays green with the fault in.

plants: each plant's carrier is the third pair's block at `k = (pi/4, 0, 0)`, `L = 16`, at `0.946455`, unless named
otherwise, and each is nonzero in the sector the plant acts on, which is the quantity its gate reads.

- **G-WORD**: one beat of the kernel on 8 drawn Hermitian matrices against the referee, every word within
  `b_w = 4.330e-13`. Plant: hops 0 and 1 swapped in the referee (HOP-READ-1's G-HOP plant read `0.25`); nonzero in the
  density's words after the beat.
- **G-REPLAY-R1**: `-ln <rho_0, Psi^171 rho_0>` for the two members against read 1's kept `L(T; +) = 1.355412769` and
  `L(T; -) = 1.355511017`, within `5.8942e-10`, and the least of `<rho_0, Psi^t rho_0>` over `t = 1..171` against
  `0.249302` to its six printed places. Plants: (a) the shift `S` left out, so the first beat's places repeat; (b) the
  strength `0.95` for `0.946455` (read 1 printed `1.355413685` there, `9.2e-7` away). Each is nonzero in `L(T)`.
- **G-CONTR**: the largest singular value of the built `Psi` is at most `1 + s_0`, so the one hypothesis of
  section 3 holds. Plant: one hop's read with its average weighted `2` and `-1` in place of `1/2` and `1/2`, which expands;
  nonzero in the largest singular value.
- **G-FIX0**: with the hops off and the plane held at place 6, the fixed set is known in closed form: the matrices
  block-diagonal in the read's three sectors (off the plane, and the plane's two signs), so
  `p = d_0^2 + d_+^2 + d_-^2` EXACT, with the sector sizes printed from the kernel's own turn (3,846 if they are 62, 1
  and 1), and `Fbar` equals the squared norm of the start's block-diagonal part within `z_F`. Plant: the read made at
  two places, 6 and 8, which lowers `p`; nonzero in `p`.
- **G-SHIFT**: every place moved by 2 half-cells: `Fbar` and `X` of both members unchanged within `z_F` and `z_S`.
  This is the measured floor of both quantities (M-FLOOR-UNSTAKED). Plant: hop 12's place alone moved by 2, which
  changes the spacing; nonzero in `Fbar` or `X` of a member.
- **G-SECOND**: section 7's second instrument, within its 2 bars. Plant: placement (H) for (F) in the second
  instrument; nonzero in its mean.
- **G-FORK**: the kernel's digest `3b92a917...` EXACT, and its plant `410c2a81...` convicted, as read 1's.

## 7. The second instrument, made separately

The first instrument builds the map as a matrix (the kernel's beat on each of 4,096 basis matrices, the shift, one
singular value decomposition in the referee `lc2ref`) and reads `Fbar` and `X` from it.

The second is the referee `kr1ref`'s own `hopseries` on the staked schedule, as read 1 ran it, carried to
`T_2 = 2^20` beats for each member: the plain mean of `F(t)`, and the mean of the partial sums of `F(t) - Fbar_2`, with
`Fbar_2` its own mean. It has no map, no shift, no basis change and no decomposition, and it is Rust written apart from
the kernel's WebAssembly. It shares the hop and turn definitions with the first (M-LEGS-SHARE-A-FOOT): it checks the
linear algebra and the shift, and it does not check the schedule's definition, which G-WORD and G-REPLAY-R1 hold.

It decides nothing. If its bar comes out wider than `|D_bar|` the results say the second instrument was too blunt to
confirm the sign, in those words.

## 8. Runs, surprises, cost

**Runs: 3.** The computation is deterministic. Run 1: `POOL=3`. Run 2: `POOL=1`. Run 3: a fresh worktree at the frozen
commit, an empty build target, `CARGO_BUILD_JOBS=1`. The three logs are compared byte for byte in every field but the
worker count and the seconds. A byte differing makes every rule NOT-READ until an amendment.

**A surprise large enough to run again, before anything is concluded:**
- LAMBDA-MOVES. Section 3 gives no reason for it or against it, but an unreviewed derivation argues the level is free
  of the strength; a moving level is checked on a second box (`L = 8`) before it is reported.
- C1bar failing.
- G-SECOND red, or its sign opposite to the first instrument's with both beyond their bars.
- `sigma_g < 2 s_0`, or `p` differing between two of the three strengths.
- `X` at `1/3` smaller than `X` at `1` for a member: a weaker read taking sooner.

**Cost, by estimate, nothing timed.** One run is five decompositions of a 4,096 by 4,096 real matrix (three strengths
on the third pair's block, the first pair's block, and G-SHIFT's), at 5 to 40 minutes each in plain Rust on this
machine, and the second instrument's four series of `2^20` beats, a few minutes each at read 1's pace. About 1 hour a
run, between 0.5 and 3.5; three runs, 1.5 to 10 hours. **A run is likely to pass one hour, so the run returns to the
research lead before it is made.** The instrument (the referee's new requests, the host, the driver) is new code.

## 9. Seen when this was written (every comparison here is sealed `after`)

- **Read 1's MINUS, 2026-12-18:** `Delta = +1.262097281e-4` at `0.946455`, and MINUS at `0.90`, `0.9457`, `0.95`.
  `G(+pi/4) = -7.352164758e-5` is negative: that member's fidelity rises over the window.
- **Read 1's level at one beat:** `Delta_L = L(171; -) - L(171; +) = +9.82e-5` at `0.946455`, the same sign at all
  four strengths: at beat 171 the `-pi/4` member holds less. It bears toward MINUS-BAR and is SPENT: it may bound this
  stake's claim and never support it (M-RETRODICTION-AS-PREDICTION).
- **Read 1's levels across strengths:** the third pair's `L(171; +)` moves by `1.3e-5` from `0.90` to `0.95`; the first
  pair's by `3e-11`. It bears on LAMBDA at one beat only.
- **Read 1's first pair:** `Delta_1L = 1.266` at beat 171. It bears on C1bar.
- **Development checks, in prose only, with no kept file:** at `0.5` the third pair's least `F` `0.257479` (`+`) and
  `0.257707` (`-`); at `0` a tie.
- **The logs do not keep `F(t)`,** only its least, `L(T)` and `G`. No mean and no sum has been computed by anyone.
- **An unreviewed derivation** (`DERIVED_BARS.md` section 12 on `lean/derived-bars`, read at
  af120c0793121225188435dfa45b134df17311a2) argues LAMBDA-FREE, and TIE-BAR under three conditions of which it says
  one is not evident. It was written by one author who also recorded its review. This stake does not stand on it.

No expected branch is named on any rule. A forecast written now would be written with these in view.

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
- Not that `Fbar` or `X` is line C. C2 is a new comparison; standing in for line C needs the research lead's ruling.
- Not that F0 holds or fails. No branch here settles a carrier.
- Not a sign for any other box, placement, pair, reader or strength than those of section 2.
- Not exact equality on a tie: a tie is "within the bar printed". Exact equality is a proof's to give.
- Not a prediction. No branch is favoured; the comparison is sealed `after` for what section 9 lists.
- Not that the member taken on this reader is the light state. That is `EndToEnd.Owed.weak_light`, still owed.

## 12. The seven things the read banks

1. **Sealed:** this stake frozen and committed alone before any instrument code; the results cite the freeze in full.
2. **Serves:** B4a.
3. **Rules:** LEVEL, SOONER, LAMBDA, C2, with every branch of section 4, and 3 runs.
4. **Answer:** the results open with one table, a row for each rule, C1bar and each gate.
5. **Numbers:** every number in a kept file under `conformance/unify/hand_carrier1_runs/linec2/`, with `SHA256SUMS`:
   the singular values, `p`, `sigma_g`, the residuals, `Fbar` and `X` for each member and strength with their bit
   patterns, and the second instrument's `F(t)` series whole.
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

- M-FIXED-POINT-TRAJECTORY: no trajectory quantity is read. `Fbar` and `X` are read from the map.
- M-SPINE-UNREAD: section 0 says what the spine proves (the take it models is one number on the pair) and what the run
  measures that it does not.
- M-REGIME: every number carries section 12's regime; no sign is carried in from another schedule or strength.
- M-RETRODICTION-AS-PREDICTION: section 9; no forecast; sealed `after`.
- M-KILL-DISSOLVED: section 4 restates the kill and says when it is lost.
- M-BAR-FROM-THE-READ: section 5; `sigma_g` is read from the map before any start.
- M-FLOOR-UNSTAKED: G-SHIFT.
- M-CONTROL-CANNOT-FAIL: C1bar and every plant state what failing is (sections 4 and 6).
- M-BOUND-HYPOTHESIS-UNMET: the one hypothesis, `||Psi|| <= 1`, is constructed and measured by G-CONTR; Wedin's
  `sigma_g >= 2 s_0` is a branch condition.
- M-INEQUALITY-READ-AS-EQUALITY: section 3's three results are named as not in Lean; no prose proof is cited as a
  Lean witness.
- M-INSTRUMENT-NOT-THE-STATEMENT: G-REPLAY-R1 ties the built map to read 1's schedule; section 11 says C2 is not the
  frozen line C.
- M-LEGS-SHARE-A-FOOT: section 7 says what the second instrument shares.
- M-PLANT-OBS, M-PLANT-SECTOR: section 6's plants line.
- M-STALE-INSTRUMENT: kernel, host and referee are cited by commit and digest; `lc2ref`, the host and the driver are
  declared new.
- M-PROVENANCE-OVERREACH: the results record the sha256 of the kernel, the referee binaries and the host for every run.
- M-VERDICT-DROPS-A-STAKE: section 12, item 4.

witness: `CIRISHolon.NuWeakRead.no_blind_read`, `CIRISHolon.NuWeakRead.pair_third`,
`CIRISHolon.CompoundKeep.keepOn_perm`, `CIRISHolon.ReadStack.fresh_two`, `CIRISHolon.ReadWidth.record_overlap`,
`CIRISHolon.NuThirdRead.takes_with`, `CIRISHolon.EndToEnd.diff_hand_numbers`,
`CIRISHolon.StraightLine.step2_three_frames_one_beat`
