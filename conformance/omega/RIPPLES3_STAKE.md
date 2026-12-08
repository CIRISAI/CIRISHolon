# RIPPLES-3 stake: the ladder under the doubling history the walk can carry

FROZEN 2026-12-08, after one blind review (FREEZE AFTER FIXES; 6 must-fix, 12 should-fix, 8 notes, applied in one pass). The Fig. 28 raster re-read under the exact-colour rule moved no bar a frozen stake printed.

Campaigns 122 and 117 (with 55, 134 and step 10's own campaign). This is the stake RIPPLES-2 names as owed. It
follows RIPPLES-2 (`conformance/omega/RIPPLES2_STAKE.md`, on main in #314), RIPPLES-1, and RIPPLES-1's amendments 1
and 2 (amendment 2 on main in #320).

Drafted 2026-12-08 on branch `stake/ripples3`. Reviewed once, blind, by a fresh agent (FREEZE AFTER FIXES), with
every item applied in this one pass. It is committed alone, with `RIPPLES3_FIG28_COLUMNS.tsv`, before any code.

No walk has been run for this stake and no staked read has been computed. In particular, no amplitude of the doubling
walk, no moment `E_k` and no leak `p_j` has been computed. Numbers marked **[arithmetic]** come from seconds of
`python3` in the drafter's scratch space, on:

- closed forms;
- window shapes;
- planted ladders;
- numbers the record prints;
- Fig. 28 of Planck 2018 X, read column by column under the rule G-FIG stakes.

The instrument recomputes each one before any read.

## The question

RIPPLES-2 reads the ladder under P-TRIPLE: a turn of factor `3` per frame, set uniformly over the box from frame 1. Its
line H shows that a turn the walk carries (P-SPREAD) at most doubles its reach each frame. Its blind review found that
under doubling with factor-`3` blocks the leak `p_j` has no fixed point: it wanders with `frac(j log2 3)`.

**One question.** Drop P-TRIPLE and keep the walk's own history, P-SPREAD's doubling. Then answer three things:

- What ladder does P-READ's read give at the pivot: flat, wandering or tilted?
- What does it ring at, for each window?
- What does it ask of the amplitude?

**The measured values.** These are as RIPPLES-2 carries them:

- `n_s = 0.9649 +- 0.0042`, so `s_zeta = -0.0351 +- 0.0042`;
- `A_s = 2.099e-9` at `k* = 0.05 Mpc^-1` (Planck 2018 VI, arXiv:1807.06209);
- the log-oscillation bar from Planck 2018 X (arXiv:1807.06211v2), Fig. 28 left panel (TT,TE,EE): the top of its
  95 % region.

The bar is read column by column into `RIPPLES3_FIG28_COLUMNS.tsv`, committed with this stake, under G-FIG's rule. The
table reproduces RIPPLES-1's `0.0034` at `log10 omega = 0.757` and `0.0037` at `0.456`.

## The spine, read first (rule 0)

- **Step 1, the cone.** `step1_one_cell_per_frame`, `cone_frames`: after `n` frames a site depends only on sites within
  `n` cells, for every spin rule. Constructed here: the doubling walk on the comoving lattice (P-COMOVE). A tier block
  is read only once the turned cone's reach covers its half-side.
  witness: step1_one_cell_per_frame
  witness: cone_frames
- **The frame's span and its kernel.** `span_frame`: one frame spends two half-cells on every axis.
  `frame_axes_differ`: on one frame, two axes get two unit hops and the third gets one double hop. Constructed here:
  - the frame kernel `A_r(d)`, with 18 displacements `d` in `{-1, 0, 1}^2 x {-1, +1}` (RIPPLES-2, D-1);
  - the bound `||U_r(q + epsilon) - U_r(q)|| <= |epsilon|_1`. Each sub-step is a phase `n q_a / 2` on its axis, so the
    derivative along axis `a` is at most the axis's span over two, which is one.
  witness: span_frame
  witness: frame_axes_differ
- **Step 2, the beat.** `frame_turn`, `beat_turn`, `beat_axes_alike`, `span_beat`. Constructed here: the reach of the
  beat argument against P-READ (below). `frame_turn` is a statement on the hop lists. The spin unitary `V` that carries
  the turn to the kernel is an instrument check, G-KERNEL, not a spine theorem.
  witness: frame_turn
  witness: beat_turn
  witness: beat_axes_alike
  witness: span_beat
- **Step 10, the turn.** `step10_speed_limit_is_a_setting`; `whole_hop_front`, for any list of whole hops;
  `m_tick_slab_bulk` and `m_tick_slab_perm`. Constructed here: frame `n` with every hop multiplied by `2^(n-1)`. That
  is a whole-hop turn on the comoving lattice, and its front is `2^(n-1)` cells.
  witness: step10_speed_limit_is_a_setting
  witness: whole_hop_front
  witness: m_tick_slab_bulk
  witness: m_tick_slab_perm
- **The mover.** `run_mover`: under the mover rule every value rides its total hop. Constructed here: G-MOVER's known
  answer under doubling.
  witness: run_mover
- **The band.** `frameCos`, `speed_bound`: the momentum form `U(q)` that G-KERNEL checks.
  witness: frameCos
  witness: speed_bound
- **The ripple's bounds** (`Ripples.lean`). `mixture_split` and `spread_nonneg`: the ladder lives in the spread of the
  means. `pauli_cap_every_k`: that is the term the Pauli cap does not reach. Hypotheses: as in RIPPLES-2. Constructed
  here: the mixture over the read's outcomes.
  witness: mixture_split
  witness: spread_nonneg
  witness: pauli_cap_every_k

## The premises, named, with P-TRIPLE dropped

- **P-SPREAD, now the history itself.** The turned region's comoving half-width doubles each frame, `W_n = 2^(n-1)`.
  The front is no larger than the half-width, and RIPPLES-2 line H takes it saturated. So frame `n` moves the walker
  by `2^(n-1) d_n` comoving first-frame cells, with `d_n` one of the frame's 18 displacements. The reach after `f`
  frames is `2^f - 1`.
- **P-COMOVE (new).** The turn and the read are taken on the comoving lattice of first-frame cells, and the hops are
  whole there. The physical front is `m_n = 2^(n-1) sqrt(n)` (H0's scale factor `sqrt(n)`, D-TAU). That is a whole
  number of physical cells only to within one cell. RIPPLES-2's carrier made the same choice without naming it; it is
  named here.
- **P-GRID(b).** At the first frame there is one tier grid per tier, with factor `b`. Its offset is drawn uniformly
  per realisation and shared by every block, and each block holds exactly one walker. Two factors are read: `b = 2`,
  the smallest factor with a fixed point under P-SPREAD and P-READ (below), and `b = 3`, the factor of RIPPLES-1 and
  RIPPLES-2.
- **P-READ.** Each walker is loaded uniformly over its block, with its spin unpolarised. It is read once, inside or
  not, at the frame its tier's cone closes.
- **P-SIZE.** One outcome shifts `zeta` by one size `u` at every tier, laid on its own block. It deposits nothing where
  the walker lands, so it excludes compensation. That is also the clause that makes the read blind to mid-beat
  closure: the mid-beat anisotropy is in where a leaked walker goes, and P-SIZE lays nothing there (RIPPLES-2, "Per
  frame, not per beat").
- **P-WINDOW.** W-GAUSS, W-POISSON and W-ROOT lay the outcome through a shape other than the cube. W-SHARP is P-READ's
  own window.
- **P-TAIL (new).** Beyond the carrier's last frame, `f = 7`, the moment differences stay under the envelope the
  carrier's own differences set at `f = 3` and `4`, with the derived rate's shape `f 2^(-f)` (stated under "The
  digits"). G-CONV tests it on `f = 5` and `6`, and the read's error `e` is set from it.
- **P-SURVIVE, owed.** `zeta` survives the turn's switch-off with its size (Albrecht and Magueijo's eq. (21); Lyth,
  Malik and Sasaki's separate universes).

**What leaves:**

- P-TRIPLE.
- P-FACTOR as a premise. Each ladder's factor is derived under P-SPREAD and P-READ below.
- P-CLOCK, killed on RIPPLES-2's line A-TILT and not used.

**What remains:** P-SPREAD (saturated), P-COMOVE, P-GRID(b), P-READ, P-SIZE, P-WINDOW, P-TAIL and P-SURVIVE.

## The carrier: the doubling history, frame by frame

The history is RIPPLES-2 line H's, printed as G-H prints it. In H0, at `a = 1`, with `K1 = 1.3407e27` first-frame
cells:

| frame `n` | `W_n` (comoving) | front `m_n = 2^(n-1) sqrt(n)` (physical) | reach `2^n - 1` (comoving) |
|---|---|---|---|
| `1` | `1` | `1` | `1` |
| `2` | `2` | `2.83` | `3` |
| `3` | `4` | `6.93` | `7` |
| `10` | `512` | `1,619` | `1,023` |
| `89` | `3.10e26` | `2.92e27` | `6.19e26` |
| `90` | `6.19e26` | `5.87e27` | `1.24e27` |
| `91` | `1.24e27` | `1.18e28` | `2.48e27` |

The pivot (`1/k* = K1`) is inside the cone at frame `91` (`a = 1`) and frame `90` (`a = 3.53`, `K1 = 7.136e26`)
**[arithmetic]**. The front at each frame is checked against `m_tick_slab_bulk`'s wall distance `|m| z + 2 z`.

## The tiers: when each closes under doubling

A tier-`j` block of factor `b` has side `b^j` and half-side `(b^j - 1)/2`. It closes at the first frame `f` with
`2^f - 1 >= (b^j - 1)/2`, that is, `2^(f+1) >= b^j + 1`. At that frame `2^f <= b^j`, and the walker's displacement
`D = sum_(n <= f) 2^(n-1) d_n` has `|D_i| <= 2^f - 1 < b^j` on every axis. So the overlap `X_i = D_i / b^j` satisfies
`|X_i| < 1`, and nothing clips.

- **Factor 3.** For `j >= 1`, `f_j = ceil(j log2 3) - 1`, exactly. No power of `2` lies in `(3^j, 3^j + 1]` except at
  `j = 1`, where both sides give `2`. The walker's scale against the block is `s_j = 2^(f_j) / 3^j = 2^(-phi_j)`, with
  `phi_j = frac(j log2 3)`, and `s_j` lies in `(1/2, 1)` **[derived]**. **Each time `j log2 3` rises through a whole
  number, the closing frame steps up by one and the scale jumps up from near `1/2` to near `1`.**

| tier `j` | `1` | `2` | `3` | `4` | `5` | `6` | `7` | `56` | `57` |
|---|---|---|---|---|---|---|---|---|---|
| `f_j` | `1` | `3` | `4` | `6` | `7` | `9` | `11` | `88` | `90` |
| `phi_j` | `0.585` | `0.170` | `0.755` | `0.340` | `0.925` | `0.510` | `0.095` | `0.758` | `0.343` |
| `s_j` | `0.667` | `0.889` | `0.593` | `0.790` | `0.527` | `0.702` | `0.936` | `0.591` | `0.789` |

- **Factor 2.** Tier `j` closes at frame `f_j = j`. The frame before reaches `2^(j-1) - 1 < 2^(j-1) - 1/2`. The scale
  is `s_j = 2^j / 2^j = 1` at every tier **[derived]**.
- **Any whole factor `b`.** `s_j = 2^(-frac(j log2 b))`. It is the same at every tier exactly when `log2 b` is a whole
  number, that is, `b = 2^k`. For any other whole `b`, `log2 b` is irrational, and the scale wanders with
  `frac(j log2 b)`, equidistributed by Weyl's theorem. **Under P-SPREAD and P-READ, the doubling forces the factor
  into the powers of `2` for a fixed scale, and `2` is the smallest.**
- **The pivot's tiers.**
  - Factor 3: `log_3 K1 = 56.86` (`a = 1`) and `56.28` (`a = 3.53`).
  - Factor 2: `log2 K1 = 90.12` and `89.21`, read at those frames.
  - The wander's phase at the pivot's scale is `frac(log2 K1) = 0.115` (`a = 1`) and `0.205` (`a = 3.53`).

**The beat, against factor 2.** RIPPLES-1's amendment 1 derives the factor `3` for C6's tier step, `U^(f^j)` read at a
momentum: `f^j` frames of the walk give the three axes the same hops only on whole beats (`frame_axes_differ` against
`beat_axes_alike`). P-READ's read is a different object, and RIPPLES-2, frozen after amendment 1, already rules it per
frame, not per beat.

- What is derived here: the read `1 - prod_i (1 - |X_i|)`, averaged, is symmetric in the three axes. The frame-`r` hop
  list is the frame-`0` list turned (`frame_turn`), and G-KERNEL checks that the kernel turns by `V`, which leaves
  `Tr[ ... (I/2)]` unchanged. So `Q_j` does not depend on the orientation of the tier's closing frame. That is what
  the fixed point needs.
- What carries the blindness is P-SIZE's clause, as RIPPLES-2 states it: the mid-beat anisotropy is in where a leaked
  walker goes, and P-SIZE lays nothing there.
- The factor-2 walker's law does not treat the axes alike at any `j`: on the top frame the double-hop axis has `|d| = 1`
  forced. The read is symmetric, and the ladder carries only `Q_j`.

**So the beat does not forbid factor 2 for P-READ; it binds C6's tier step.** The per-beat power of `2` is printed as
a read. Factor `8` is the smallest power of `2` that closes every tier on a whole beat (`f_j = 3j`). At factor `8`:
`omega = 3.0216` (`log10 0.480`), bar `0.00381`, W-ROOT `0.116` (`30` times over) and W-POISSON `0.436`
**[arithmetic]**. The sky excludes it.

**Three carriers, three factors, side by side.** Each statement holds on its own carrier, and none reverses another:

- the walk at its ordinary speed, C6's tier step (RIPPLES-1 amendment 1): the beat gives `3`;
- the tripling turn, P-TRIPLE (RIPPLES-2): the frame's three digit values per axis give `3`;
- the doubling history, P-SPREAD with P-READ (this stake): the doubling gives `2`.

Each is allowed by the sky only with a window broad enough: W-ROOT for `3` (RIPPLES-1 line R), W-POISSON or W-ROOT
for `2` (line R2 below).

## The digits: interference returns, and what the leak becomes

**Interference.** Frame `n` moves by `2^(n-1) d_n` with `d_n` in `{-1, 0, 1}` per axis. Base `2` with three digit
values is redundant, so distinct strings reach the same `D`, and the amplitude is the coherent sum:

`A_f(D) = sum_d A_(r_f)(d) A_(f-1)(D - 2^(f-1) d)`, `P_f(D) = Tr[A_f(D) (I/2) A_f(D)^dagger]`

The decoherent digit formula of RIPPLES-2 does not hold here. It holds under the tripling, where balanced ternary is
unique; G-TRIPLE checks that the coherent recursion reproduces it there.

**The leak is a cubic in the scale, exactly.** With `Y = D / 2^f` (`|Y_i| < 1`) and `X = s Y`, `|s Y_i| < 1`, so
nothing clips. A uniform start in a block of side `L` stays inside on axis `i` with probability `(L - |D_i|)/L`, so

`P_f(s) = 1 - E[prod_i (1 - s |Y_i|)] = s E_1 - s^2 E_2 + s^3 E_3`

with three moments of the walk:

- `E_1 = E[sum_i |Y_i|]`;
- `E_2 = E[sum_(i<k) |Y_i| |Y_k|]`;
- `E_3 = E[|Y_1 Y_2 Y_3|]`.

**The read is these three numbers at each `f`.** Every tier of both ladders is an evaluation:

- factor 2: `p_j = P_j(1)`;
- factor 3: `p_j = P_(f_j)(2^(-phi_j))`.

Per realisation `1 - prod_i (1 - s a_i)` is concave in `s` and zero at `s = 0`, and all three axes saturated gives
`1 - 1/8`. So **`P(1/2)` lies in `[P(1)/2, 7 P(1)/8]`** **[derived]**.

**The fixed point is in the scale, derived.** The steps:

1. The characteristic function of `Y_f` is `chi_f(t) = integral dq/(2 pi)^3 Tr[(I/2) U_f(q)^dagger U_f(q + 2^(-f) t)]`,
   where `U_f(q) = U_(r_f)(2^(f-1) q) ... U_(r_1)(q)`.
2. The top `K` frames' arguments are `2^(f-K) q`, doubled `K - 1` times, with shifts `2^(m-K) t`. For `q` uniform on
   the torus, `2^(f-K) q` is uniform. So the top `K` frames' joint law does not depend on `f`, up to the axis turn,
   which the symmetric read does not see. The lower frames drop out of the top frames' law because
   `Tr[(I/2) U_low^dagger M U_low] = Tr[(I/2) M]`: P-READ's spin is unpolarised. With a polarised spin this step fails.
3. For `f' >= f`, each of `f'`'s lower frames `n` contributes `U^dagger(theta) U(theta + epsilon)` with
   `|epsilon|_1 <= |t|_1 2^(n-1-f')`. By the span bound each is within that of the identity, and their sum over the
   lower frames is below `|t|_1 2^(-f)`.
4. So `|chi_(f')(t) - chi_f(t)| <= |t|_1 2^(-f)` for `f' >= f`, in the turned frame.
5. The moments are expectations of Lipschitz functions on `[-1, 1]^3`. Cut the frequency integral where the bound
   saturates, `|t|_1 2^(-f) = 2`. Then `|E_k(f') - E_k(f)| <= C_k f 2^(-f)` uniformly in `f'`. The triangle-wave
   expansion of `|y|` gives `2 ln 2 / pi = 0.44` per axis (`0.50` at `f = 20`), so `C_1 = 1.5`, `C_2 = 3.3` and
   `C_3 = 1.5`, and `|P_(f')(s) - P_f(s)| <= 6.3 f 2^(-f)` for `|s| <= 1`.

**So `P_f(s) -> P_inf(s)`, a fixed function of the scale.**

- Factor 2 (fixed scale `s = 1`): **a fixed point, `p_j -> P_inf(1)` at the rate `6.3 j 2^(-j)`**, below `5e-25` at
  the pivot's tier (`j = 90`, `a = 1`) and below `1e-24` at `a = 3.53` (`j = 89`).
- Factor 3: `p_j = P_inf(2^(-phi_j)) + O(f_j 2^(-f_j))`. **There is no fixed point in `j`.** The leak wanders with
  `frac(j log2 3)`, which is equidistributed. This is the review's finding, now with its form.

`P_inf` rises with `s`, since each factor `1 - s |Y_i|` falls. As `phi` falls through `0`, the scale jumps from `1/2`
to `1`; across that jump `P` changes by at least `P(1)/8`, and `Q = P (1 - P)` jumps unless the two values sit
symmetrically about `1/2`.

**The envelope P-TAIL names.** Write `dE_k(f) = E_k(f + 1) - E_k(f)` for `f = 1 .. 6`. The carrier's anchor is
`A_k = max(|dE_k(3)| 2^3 / 3, |dE_k(4)| 2^4 / 4)`, and the envelope is `B_k(f) = A_k f 2^(-f)`. P-TAIL: `|dE_k(f)| <=
B_k(f)` for every `f >= 5`. Then the tail beyond the carrier is at most `A_k sum_(f >= 7) f 2^(-f) = A_k / 8`, and the
read's error on `P`, `Q` and each `c_m` is

`e = (A_1 + A_2 + A_3) / 8`.

The derived bound, `(C_1 + C_2 + C_3) 7 2^(-7) = 0.34`, is printed beside it.

**What the wander does to the spectrum, derived.**

- `Q_j = Q(phi_j)` is a function of `log2 b_j` mod `1`, periodic in the tier's log-scale with period `ln 2`, sampled at
  tiers spaced `ln 3`.
- Expand `Q(phi) = sum_m c_m e^(2 pi i m phi)` and apply Poisson summation over the tiers. The ensemble spectrum then
  carries log-oscillations at every frequency `Omega_(n,m) = n (2 pi / ln 3) - m (2 pi / ln 2) = 5.7192 n - 9.0647 m`,
  for integers `n` and `m`.
- Each has relative amplitude `(|c_m| / c_0) A_W(|Omega_(n,m)|)`, with `A_W` the window's own first harmonic at that
  frequency (RIPPLES-1 line R's `2 |M_W(omega)| / M_W(0)`).
- The factor-3 ring and its harmonics are `m = 0`. The wander adds a quasi-periodic module of tones. With
  `1 <= m <= 512`, `22,362` tones lie in Planck's prior `1 <= |Omega| <= 125.9` **[arithmetic]**. Among them are
  `(2, 1)` at `Omega = 2.374` (`log10 0.375`), `(6, 4)` at `1.944`, `(5, 3)` at `1.402`, `(22, 14)` at `1.084` and
  `(43, 27)` at `1.178`.
- The slowest tones are the continued-fraction convergents of `log2 3`: `(2, 1)`, `(3, 2)` at `0.972`, `(8, 5)` at
  `0.430` and `(19, 12)` at `0.112`. The last three lie below `Omega = 1`, with periods longer than the CMB's lever arm
  of `7.131` e-folds, so they act on the spectrum as tilt and running. The slope line reads them.

## Lines

Each table below is one line, or one line per window. **Exactly one branch fires per line: the first that applies, in
the order listed.** The conditions are written so that no two can both be first.

### Line S2: the factor-2 ladder's slope at the pivot

`s_*` is the least-squares slope of `ln Delta^2` against `ln k`, taken over `ln(k/k*)` from `-5.849` to `+1.282`. That
is `ell = 2` to `2500` at `chi_* = 13,873` Mpc, `k = ell / chi_*`, a lever arm of `ln 1250 = 7.131`. The fit uses 400
points, the tiers `j >= 1` of the ensemble spectrum, and `k* = 1/K1` per first-frame cell, at both widths.

At the fixed point `Q` is one number and cancels, so `s_*` is window arithmetic **[arithmetic]**:

| window | `a = 1` | `a = 3.53` |
|---|---|---|
| W-SHARP | `1.04e-3` | `1.97e-3` |
| W-GAUSS | `-2.2e-5` | `-1.7e-4` |
| W-POISSON | `5.6e-6` | `5.3e-6` |
| W-ROOT | `-1.6e-9` | `-2.2e-9` |

Once the fixed point holds, which the derivation gives, S2 and R2 are fixed by this arithmetic. Their only live
outcome is RED.

| branch | condition |
|---|---|
| **S2-RED** | a gate of lines S2 or R2 (G-H, G-TIERS, G-KERNEL, G-UNITAL, G-CONE, G-MOVER, G-TRIPLE, G-SYM, G-FIG, G-SLOPE, G-BIT) or its plant fails |
| **S2-TILTED** | W-SHARP's `|s_*| > 0.0435` at either width |
| **S2-FLAT** | W-SHARP's `|s_*| <= 0.0435` at both widths |

### Line S3: the factor-3 ladder's slope at the pivot, flat, wandering or tilted

The slope is `s_*` as for S2, with `Q(phi_j)` from the read's `P_inf`. The wander statistic is
`V = (max_phi Q - min_phi Q) / Q-bar` over `phi` in `[0, 1)`. Its edge is `2 e / Q-bar`: the maximum and the minimum
are each read to within `e`, so `V` above `2 e / Q-bar` is a wander the read resolves.

| branch | condition |
|---|---|
| **S3-RED** | a gate of line S3, G-CONV among them, or its plant fails |
| **S3-TILTED** | W-SHARP's `|s_*| > 0.0435` at either width |
| **S3-MEASURED** | `V > 2 e / Q-bar`, and W-SHARP's `s_*` lies in `[-0.0435, -0.0267]`, the measured tilt's two-sigma band, at both widths: the wander gives the measured red tilt |
| **S3-WANDERING** | `V > 2 e / Q-bar`, and W-SHARP's `s_*` lies outside `[-0.0435, -0.0267]` at one width or both: the leak has no fixed point in `j`, and the pivot slope is inside the FLAT edge |
| **S3-FLAT** | `V <= 2 e / Q-bar` |

### Lines R2(W) and R3(W): the ripple, one line per window and ladder

The windows are W-SHARP (P-READ's own), W-GAUSS, W-POISSON and W-ROOT, with RIPPLES-1's definitions.

**The bar at a frequency `Omega`.** It is the larger of the two 95 % tops in the table's columns that bracket
`x = 290.5 + 352 log10 Omega`. Where a bracketing column falls on the panel's frame (`Omega < 1.0165` or
`Omega > 122.9`), the bar is the panel's top, `0.035`: every region of the figure lies inside the panel, whose
highest 99 % stroke top is `0.0338`.

The comparison is one tone at a time against the 95 % top of the joint region at that frequency, as RIPPLES-1's line
R makes it.

`A_W` falls strictly as `omega` rises for the Gamma windows, derived (RIPPLES-1 amendment 1, from
`|Gamma(x + i y)|^2 = Gamma(x)^2 prod_(n >= 0) (1 + y^2/(x + n)^2)^(-1)`). For W-SHARP that is checked on
`1 <= omega <= 5.72` **[arithmetic]**.

**R2(W), factor 2, the fixed point.** Its ring is at `omega = 2 pi / ln 2 = 9.0647` (`log10 0.957`), where the bar
is `0.0133`. The values **[arithmetic]**:

| window | `A_W(9.0647)` | against the bar |
|---|---|---|
| W-SHARP | `0.167` | `12.6` times over |
| W-GAUSS | `0.0209` | `1.57` times over |
| W-POISSON | `4.18e-4` | `32` times under |
| W-ROOT | `1.6e-7` | `8e4` times under |

The second harmonic, `18.13` (`log10 1.258`, bar `0.0255`), is printed: W-SHARP `0.046`.

| branch | condition |
|---|---|
| **R2-RED** | S2-RED |
| **R2-EXCLUDED(W)** | `A_W(9.0647) > 0.0133` |
| **R2-ALLOWED(W)** | `A_W(9.0647) <= 0.0133` |

**The other powers of 2, for the record.**

- Every power of 2 from `4` to `256` is excluded for every Gamma window. Factor `4` (`log10 0.656`, bar `0.00152`)
  has W-ROOT at `0.0068` and W-POISSON at `0.099`. Factor `8` is printed above.
- Factor `512` (`Omega = 1.0072`) falls on the frame's columns, so its bar is the panel top. Every `A_W >= 1.40`
  exceeds `0.035`.
- Factors above `535` put their period below Planck's prior; their read is owed.

**Under P-SPREAD and P-READ, the doubling forces the factor into the powers of `2` for a flat ladder; `2` is the
smallest; the sky allows only `2`, with a window as broad as W-POISSON.**

**R3(W), factor 3, the wander.** The error `e` is P-TAIL's. The tones are read in three groups:

- `m = 0`: the factor-3 ring and its harmonics, `A_W(5.7192 n)` for `n = 1 .. 22`, each against its bar.
- `1 <= m <= 512`, `n` any integer: every tone with `1 <= |Omega_(n,m)| <= 125.9`, the `22,362` above. The amplitude
  lies between `(|c_m| - e)/(c_0 + e) A_W` and `(|c_m| + e)/(c_0 - e) A_W`.
- `m > 512`: bounded by `|c_m| <= V_tot / (2 pi m)`, with `V_tot` the total variation of `Q` over the circle, against
  `max_Omega A_W / bar` over the prior. That maximum is `115` for W-ROOT (at `log10 0.246`), `208` for W-POISSON
  (`0.368`), `461` for W-GAUSS (`0.666`) and `471` for W-SHARP (`0.666`), read from the table **[arithmetic]**.

| branch | condition |
|---|---|
| **R3-RED** | a gate of line R3, G-CONV among them, or its plant fails |
| **R3-EXCLUDED-OWN(W)** | `A_W(5.7192 n)` exceeds its bar for some `n = 1 .. 22` |
| **R3-EXCLUDED-WANDER(W)** | every `m = 0` harmonic is at or under its bar, and some tone with `1 <= m <= 512` has its amplitude's lower edge above the bar at its frequency: reported with `(n, m)`, `Omega` and the ratio |
| **R3-ALLOWED(W)** | every `m = 0` harmonic is at or under its bar, every tone's upper edge is at or below its bar, and the tail bound for `m > 512` is below `1` |
| **R3-UNRESOLVED(W)** | every `m = 0` harmonic is at or under its bar, no tone's lower edge is above its bar, and some tone's upper edge or the tail bound is above: reported with the tone and `e`; a carrier at `f = 8` is owed |

**The thresholds W-ROOT faces, each on its own `|c_m| / c_0`** **[arithmetic, from the table]**:

| tone `(n, m)` | `Omega` | `log10` | bar | `A_ROOT` | threshold on `|c_m| / c_0` | sawtooth `D / Q-bar` |
|---|---|---|---|---|---|---|
| `(2, 1)` | `2.374` | `0.375` | `0.00387` | `0.316` | `0.0123` | `0.077` |
| `(6, 4)` | `1.944` | `0.289` | `0.00559` | `0.559` | `0.0100` | `0.25` |
| `(5, 3)` | `1.402` | `0.147` | `0.01435` | `1.008` | `0.0142` | `0.27` |
| `(13, 8)` | `1.832` | `0.263` | `0.00667` | `0.639` | `0.0104` | `0.52` |
| `(1, 1)` | `3.346` | `0.525` | `0.00337` | `0.066` | `0.0506` | `0.32` |

A sawtooth `Q` with peak-to-peak drop `D` over a period has `|c_m| / c_0 = (D / Q-bar) / (2 pi m)`, which gives the last
column.

### Line A-SIZE: the amplitude on this history

The measured `A_s` asks a per-tier variance of `A_s ln b`: `1.455e-9` for factor 2 and `2.306e-9` for factor 3. So
`u = sqrt(A_s ln b / Q_inf)`, printed from the read:

- factor 2: `Q_inf = Q(P_inf(1))`;
- factor 3: `Q_inf = Q-bar`.

The read frame is `log2(K1/2) = 89.1` (`a = 1`; `88.2` at `a = 3.53`), from RIPPLES-2. The factor-2 pivot tier's own
closing frame, `log2 K1 = 90.1` (`89.2`), is printed beside it.

| branch | condition |
|---|---|
| **A-RED** | G-A or its plant fails |
| **SIZED** | a named size premise stands on RIPPLES-2's line A-TILT, P-SURVIVE stands, and the read gives `Q_inf`: `A_s` is printed with its number |
| **OWED** | no named size premise stands: P-CLOCK is killed (RIPPLES-2, CLOCK-KILLED), so what sets `u` is owed to campaign 122, with P-SURVIVE |

## Readouts

- `E_1`, `E_2`, `E_3` at `f = 1 .. 7`, their differences `dE_k`, the anchors `A_k`, the envelope `B_k`, `e`, and the
  derived bound `0.34` beside it; and the sums `sum_D P_f(D)`.
- `P_f(s)` on its cubic.
- The tiers:
  - factor 2: `p_j = P_j(1)` for `j = 1 .. 7`;
  - factor 3: `p_j = P_(f_j)(2^(-phi_j))` for `j = 1 .. 5` (`f_j = 1, 3, 4, 6, 7`).
- `P_inf(s) = P_7(s)` with its error `e`.
- `Q(phi)`, `Q-bar`, `V`, `V_tot`, and `c_m` for `m <= 512`, by Gauss-Legendre quadrature on `(0, 1)` with 64 nodes
  per period of `e^(-2 pi i m phi)`.
- Per window: every tone's amplitude and its bar; `s_*` at both widths for both ladders; and W-SHARP's `g_4` (A-CUBIC,
  printed against no outside bound).

## Gates (run before any read; a red gate means no staked read is taken)

- **G-H, the history.** The table above, to the printed figures (`91` frames at `a = 1`):
  - `2^90 - 1 < K1 <= 2^91 - 1` at `a = 1`; `90` frames at `a = 3.53`;
  - `m_n` against `m_tick_slab_bulk`'s wall distance at every frame, to the printed figures.

  *Plant:* `K1` with `sqrt(a)` in the numerator. Sector: the `a = 3.53` frame count, nonzero there. The plant FAILS if
  G-H stays green.
- **G-TIERS, the closing frames.** In whole numbers, `2^(f_j + 1) >= b^j + 1 > 2^(f_j)` for `j <= 60`, `b = 2, 3`, and
  `phi_j` to `1e-12`. EXACT on the inequalities. *Plant:* `f_j = ceil(j log2 3)`, off by one. Sector: every factor-3
  tier, nonzero there. The plant FAILS if G-TIERS stays green.
- **G-KERNEL.** As RIPPLES-2: `A_r(d)` reproduces `U(q)` at 64 momenta to `1e-14`, and turns as
  `A_(r+1)(turn d) = V A_r(d) V^dagger` to `1e-14`. *Plant:* one sub-step's hop sign flipped. Sector: that axis,
  nonzero in `U`'s off-diagonal part. The plant FAILS if G-KERNEL stays green.
- **G-UNITAL.** `sum_D P_f(D) = 1` to `1e-12` at `f = 1 .. 7`. *Plant:* one sub-step's spin rule scaled by `0.999`.
  Sector: every `f`, nonzero there. The plant FAILS if G-UNITAL stays green.
- **G-CONE.** `A_f(D) = 0` exactly for `max_i |D_i| > 2^f - 1`, EXACT. *Plant:* frame 3's multiplier `8` in place of
  `4`, past P-SPREAD's doubling. Sector: `f >= 3`, nonzero beyond the reach. The plant FAILS if G-CONE stays green.
- **G-MOVER, a known answer.** Under the mover rule `Y_i = 1 - 2^(-f)` on every axis, so `E_1 = 3(1 - 2^(-f))`,
  `E_2 = 3(1 - 2^(-f))^2` and `E_3 = (1 - 2^(-f))^3`, each to `1e-12`. *Plant:* frame 3's multiplier `5`. Sector:
  `f >= 3`, nonzero there. The plant FAILS if G-MOVER stays green.
- **G-TRIPLE, the link to RIPPLES-2.** The same recursion with multiplier `3^(n-1)` equals lane D's decoherent digit
  sum `p_j` for `j = 1 .. 4` to `1e-12`; balanced ternary is unique, so there is no interference. *Plant:* frame 2's
  multiplier `2`. Then `d_1 + 2 d_2` repeats a displacement and the coherent sum departs. Sector: `j = 2 .. 4`,
  nonzero at the repeated displacements. The plant FAILS if G-TRIPLE stays green.
- **G-SYM, the turn.** The moments with the frame sequence started at `r = 1` and `r = 2` equal those at `r = 0` to
  `1e-12`. *Plant:* the read weighted `1.1 |Y_1|` in `E_1`. Sector: every `f`, nonzero there. The plant FAILS if G-SYM
  stays green.
- **G-CONV, P-TAIL's envelope.** For `k = 1, 2, 3` and `f = 5, 6`: `|dE_k(f)| <= B_k(f) + 1e-12`, with `A_k` and
  `B_k` as staked under "The digits". The derived bound `C_k f 2^(-f)` is printed beside each. *Plant:* `E_k(7)`
  replaced by `E_k(6) + 2 B_k(6) + 1e-9`, so that `|dE_k(6)| = 2 B_k(6) + 1e-9`, above the envelope for every value of
  the moments. Sector: `dE_k(6)` for every `k`, nonzero there by construction. The plant FAILS if G-CONV stays green.
- **G-FIG, the bar.** EXACT: the committed TSV is regenerated from the raster under the staked rule.
  - **The raster.** Planck 2018 X, arXiv:1807.06211v2, PDF sha256
    `fa728dc0198ccfddd7132c0e0a29cca586a1431a045568a33d7a197a0427427d`. Page 37, rendered by `pdftoppm` 24.02.0 at
    `-r 600`, cropped to `x = 336 .. 1404`, `y = 4887 .. 5711` (1069 x 825 px), sha256
    `e718b8f70888665fea2ee8c71c71fe95e99e9f304223e3d15ac0e7c693f97a5d`.
  - **The calibration.** `log10 omega = (x - 290.5) / 352`; `A_log = (611.5 - (y - 0.5)) / 15750`; one pixel is
    `6.35e-5`. Columns inside the frame, `x = 293 .. 1026`.
  - **The rule.** `a95` is the first run of 4 pixels, top down from `y = 64`, of exactly the 95 % fill colour
    `(153, 197, 248)`. `a99` is the first non-white pixel, the top of the 99 % outline stroke. The exact colour
    excludes the stroke's anti-aliased blends, such as `(144, 192, 247)`, which a colour range admits on near-vertical
    stroke segments.
  - **Nesting.** `a95 <= a99` in every column.
  - **Spikes.** No column's `a95` departs from both neighbours in the same direction by more than `14` pixels, the
    largest one-column departure the 99 % outline makes on the panel.
  - **The frozen bars.** The table reproduces `0.0034` at `log10 omega = 0.757` and `0.0037` at `0.456` (`0.00343` and
    `0.00368`) to one pixel.

  *Plants:*
  - The colour-range reader of the first draft (`r` in `[140, 165]`, `g` in `[185, 210]`, `b >= 240`). Sector:
    columns `316`, `319`, `364` and `365`, where it reads the stroke at `0.0254`, `0.0286`, `0.0136` and `0.0126`,
    departures up to `179` pixels, nonzero there. The plant FAILS if the spike check stays green.
  - `a99` read as the first run of 4 pixels of the 99 % fill colour `(214, 232, 252)`. Sector: the 24 columns from
    `x = 718` where the 95 % fill meets the stroke, and that reader drops below `a95`, nonzero there. The plant FAILS
    if the nesting check stays green.
  - The `A_log` origin shifted by 10 pixels. Sector: every column, nonzero there. The plant FAILS if the frozen-bar
    check stays green.
- **G-FOURIER.** For the planted sawtooth `Q = 1 + D(1/2 - phi)` with `D = 0.7`, `c_m = D / (2 pi i m)` for
  `1 <= m <= 512`, to `1e-12` relative. *Plant:* the jump placed at `phi = 1/2`, which flips the sign of odd `c_m`.
  Sector: odd `m`, nonzero there. The plant FAILS if G-FOURIER stays green.
- **G-TONE.** On the planted ladder `Q_j = 1 + 0.1 cos(2 pi phi_j)` (`c_1 = 0.05`), a direct projection of the tier sum
  onto `Omega_(2,1)` over `200` e-folds gives `0.05 A_W(2.374)` to `1e-2` relative. Those values are W-SHARP `0.0350`,
  W-GAUSS `0.0564`, W-POISSON `0.0371` and W-ROOT `0.0158` **[arithmetic]**. *Plant:* `phi_j = frac(j log3 2)`.
  Sector: the `(2, 1)` tone, nonzero there. The plant FAILS if G-TONE stays green.
- **G-SLOPE.** The fit, over `ln(k/k*)` from `-5.849` to `+1.282`, reproduces the slopes below to `1e-6` absolute, at
  `a = 1` and `a = 3.53` **[arithmetic]**:

  | ladder | W-SHARP | W-GAUSS | W-POISSON | W-ROOT |
  |---|---|---|---|---|
  | factor 2, constant `Q` | `1.035e-3`, `1.968e-3` | `-2.18e-5`, `-1.716e-4` | `5.6e-6`, `5.3e-6` | `-1.6e-9`, `-2.2e-9` |
  | factor 3, constant `Q` | `-1.257e-3`, `-2.659e-3` | `2.785e-4`, `-5.772e-4` | `6.03e-5`, `-4.01e-5` | `-1.53e-6`, `1.25e-6` |
  | factor 3, sawtooth `D = 0.7` | `-0.0062`, `-0.0213` | `-0.0301`, `-0.0164` | `-0.0103`, `-0.0224` | `-0.0033`, `-0.0037` |

  *Plant:* the fit centred on `2 pi / k*` in place of `1/k*`. Sector: every window, nonzero there. The plant FAILS if
  G-SLOPE stays green.
- **G-A, the arithmetic.** `A_s ln 2 = 1.455e-9`, `A_s ln 3 = 2.306e-9`, `89.1`, `88.2`, `90.1`, `89.2`. *Plant:*
  `ln 3` used for the factor-2 ladder. Sector: the factor-2 row, nonzero there. The plant FAILS if G-A stays green.
- **G-BIT, the device.** EXACT: the lane on the GPU equals the referee in every bit on the pins:
  - `A_f` in full for `f <= 6`, and the first `2^20` sites at `f = 7`;
  - the moments' fixed-order sums.

  *Plant:* one pair of the fixed-order sum at `f = 5` reordered. Sector: the pins. The plant FAILS if G-BIT stays
  green.

## The kernel tier: lane D's doubling extension

The lane is S1X lane D's doubling extension, D-W. It is bound by an amendment to `SPEC_S1X` committed alone after
`SPEC_S1X_AMEND7`, which binds lanes C and D, and before D-W's first build step.

- **Tiers.** Hand-written WebAssembly computes `f <= 6` (`127^3` sites, `131` MB). The same lane runs native on the
  GPU for `f <= 7` (`255^3` sites, two buffers of `1.06` GB in fp64), bit for bit with the Rust referee in
  `holon-unify`.
- **W-1.** The recursion `A_f(D) = sum_d A_(r_f)(d) A_(f-1)(D - 2^(f-1) d)`, in a fixed order over `d`. It runs with
  multipliers `2^(n-1)`, `3^(n-1)` (G-TRIPLE) and the mover's (G-MOVER).
- **W-2.** `P_f(D)`, `sum_D P_f(D)` and the three moments, as fixed-order pairwise sums.
- **W-3, host, in Rust.**
  - `P(s)`, `Q(phi)`, `c_m`, `V`, `V_tot`, `A_k`, `B_k`, `e`, the tones, the table lookup with the panel-top rule, the
    `s_*` fits and `A_W`;
  - the Gamma closed forms for W-GAUSS, W-POISSON and W-ROOT;
  - W-SHARP through RIPPLES-1's task C-7, on amendment 2's range;
  - G-FIG's regeneration of the TSV from the raster.
- **W-4.** The device lane, the referee and the pins, through the scheduler:
  `grace-sched run --owner holon --kind "ripples3 <task>" --priority low -- cargo run --release -p holon-unify --example <name> -- <arg>`,
  with the device through the same scheduler, one at a time.

## The prediction, written once, before any run

- **S2-FLAT.** The doubling gives `p_j -> P_inf(1)` at the rate `6.3 j 2^(-j)`, and `|s_*| <= 2.0e-3` at both widths
  for every window. W-SHARP gives `1.04e-3` and `1.97e-3`.
- **S3-WANDERING.** `p_j = P_inf(2^(-phi_j))` has no fixed point in `j`, and `V > 2 e / Q-bar`. Across the jump `P`
  changes by at least `P(1)/8`, and `Q = P (1 - P)` is strictly concave, so `Q` is not constant on
  `[P(1/2), P(1)]`. Even with that interval centred on `1/2`, `V >= (P(1)/16)^2 / Q-bar`, while `e` is set by
  differences that fall as `f 2^(-f)`. `|s_*| <= 0.0435`: the planted sawtooth with `D / Q-bar = 0.7` gives at most
  `0.0301`. The slope's sign is set by the slow tones' phase at `k*`, which is read, not predicted, so the branch is
  WANDERING rather than MEASURED.
- **R2:**
  - **R2-EXCLUDED(W-SHARP)**, `0.167`, `12.6` times the bar: the read's own window;
  - **R2-EXCLUDED(W-GAUSS)**, `0.0209`, `1.57` times;
  - **R2-ALLOWED(W-POISSON)**, `4.2e-4`, `32` times under;
  - **R2-ALLOWED(W-ROOT)**, `1.6e-7`, `8e4` times under.
- **R3:**
  - **R3-EXCLUDED-OWN** for W-SHARP (`0.281`, `83` times its bar), W-GAUSS (`0.184`, `54` times) and W-POISSON
    (`0.0265`, `7.8` times);
  - **R3-EXCLUDED-WANDER(W-ROOT)**, at `(2, 1)`, `Omega = 2.374`.
- **A-SIZE: OWED.**

**The reason, stated.** The doubling closes a factor-2 tier at frame `j` with the same scale every time, so the leak
has a fixed point and the ladder is flat. It rings at `2 pi / ln 2 = 9.06`, where Planck's bar is high and a window as
broad as W-POISSON passes.

A factor-3 tier closes a frame later each time `j log2 3` rises through a whole number, and its scale jumps from near
`1/2` to near `1`. `P(1/2)` lies in `[P(1)/2, 7 P(1)/8]`, so `P` moves by at least an eighth of `P(1)` across the jump.
The prediction at `(2, 1)` is that this gives `|c_1| / c_0 > 0.0123`, W-ROOT's threshold there.

That holds unless `[P(1/2), P(1)]` straddles `1/2` so that `Q`'s jump nearly cancels. On off-point families of leak
curves:

- `P = 1 - (1 - a s)^3` has its least `|c_1| / c_0`, `0.0146`, at `a = 0.285`, still above the threshold;
- `P = p (1 - (1 - s)^3)`, which sits on the derived edge `P(1/2) = 7 P(1)/8`, reaches `0.0022` at `p = 0.5`, which
  is ALLOWED.

So the prediction R3-EXCLUDED-WANDER(W-ROOT) rests on this stated reason, not on a derivation. `(6, 4)` and `(13, 8)`
are read against their own thresholds, `0.0100` and `0.0104`, and are not predicted.

## Prior art, credited, with how each was verified

Each was checked on 2026-12-08 by a web search on its title and authors (no private detail sent).

- Sornette, "Discrete scale invariance and complex dimensions", Phys. Rep. 297, 239 (1998), cond-mat/9707012:
  log-periodic oscillations from discrete scale invariance. Verified for RIPPLES-2. CONVERGENT with both ladders'
  rings.
- Derrida, Itzykson and Luck, "Oscillatory critical amplitudes in hierarchical models", Commun. Math. Phys. 94, 115
  (1984): title, authors, journal and abstract. Oscillations tied to the discreteness of the renormalisation
  transformation. CONVERGENT with the ring of a ladder of discrete scale factor, credited to them.
- Luck, "Revisiting log-periodic oscillations", Physica A 643, 129821 (2024), arXiv:2403.00432: title, author,
  journal. Log-periodic oscillations from an approximate discrete scale invariance across fields.
- Weyl, "Über die Gleichverteilung von Zahlen mod. Eins", Math. Ann. 77, 313 (1916): title, author, journal. The
  equidistribution of `frac(j log2 3)`, which makes the factor-3 wander quasi-periodic.
- Neunhäuserer, "Random walks on Z with exponentially increasing step length and Bernoulli convolutions", Rocky
  Mountain J. Math. 49(6), 1993 (2019), DOI 10.1216/RMJ-2019-49-6-1993: title, author, journal, abstract. The limit law
  of a walk whose steps grow geometrically is a Bernoulli convolution. CONVERGENT FINDING with the scale fixed point's
  classical limit: `Y = sum_n d_n 2^(n-1-f)`, digits `{-1, 0, 1}`, is a self-similar measure with overlaps
  (Hutchinson, "Fractals and self-similarity", Indiana Univ. Math. J. 30, 713 (1981), credited in RIPPLES-2).
- Lapidus and van Frankenhuijsen, *Fractal Geometry, Complex Dimensions and Zeta Functions*, Springer Monographs in
  Mathematics (2nd ed., 2012): the chapter on nonlattice self-similar strings, whose complex dimensions form a
  quasiperiodic pattern found by Diophantine approximation through lattice strings. Lapidus, van Frankenhuijsen and
  Voskanian, "Quasiperiodic patterns of the complex dimensions of nonlattice self-similar strings, via the LLL
  algorithm", arXiv:2009.03493, Mathematics 9(6), 591 (2021): title, authors, abstract. CONVERGENT FINDING with the
  tone module: the factor-3 ladder under doubling is a two-scale (`ln 2`, `ln 3`) nonlattice structure, and its slow
  tones are the continued-fraction convergents of `log2 3`.
- Barrow, Phys. Rev. D 59, 043515 (1999), astro-ph/9811022, and Albrecht and Magueijo, Phys. Rev. D 59, 043516
  (1999), astro-ph/9811018: verified for RIPPLES-2, with the full text read on ar5iv by its blind review. CONVERGENT
  FINDINGS on the horizon condition and its size, as RIPPLES-2 credits them. Albrecht and Magueijo's eq. (21) is
  faced as P-SURVIVE.
- Lyth, Malik and Sasaki, "A general proof of the conservation of the curvature perturbation", JCAP 0505, 004
  (2005), astro-ph/0411220: verified for RIPPLES-2. The separate-universe assumption in P-SURVIVE.
- Planck 2018 X, A&A 641, A10 (2020), arXiv:1807.06211v2: Fig. 28 ("Marginalized joint 68 %, 95 %, and 99 % CL
  regions"), read as G-FIG stakes. Planck 2018 VI, arXiv:1807.06209.

**What `PRIOR_ART.md` holds**, searched for each name on 2026-12-08: none of Derrida, Itzykson, Luck, Weyl (as
equidistribution), Sornette, Neunhäuserer, Lapidus, van Frankenhuijsen, Voskanian or Hutchinson. Nothing is added by
this draft.

**The screen** (`M-SCREEN-SCOPE-UNSTATED`):

- quantum walks with step lengths that double each frame: a search returned walks with long-range and time-dependent
  steps, none doubling;
- classical walks with geometrically growing steps: Neunhäuserer's, credited above;
- log-periodic tones at `2 pi n / ln 3 - 2 pi m / ln 2`: a search returned two-scale fractal spectra and the nonlattice
  strings credited above.

## What was already seen (disclosure)

- `CLAUDE.md`.
- RIPPLES-1, its amendments 1 and 2, RIPPLES-2 and RIPPLES-2's blind review.
- This stake's blind review, with its off-point models: a 1D spin-1/2 doubling walk with Haar-random coins, which is
  not the staked kernel, and two families of leak curves.
- `StraightLine.lean` steps 1, 2 and 10.
- `Drive.lean`'s whole-hop and slab theorems.
- `Ripples.lean`'s theorem names.
- `PRIOR_ART.md` by name.
- Fig. 28's left panel, rastered at 600 dpi by RIPPLES-1's review and read column by column here.

The drafter's arithmetic covers:

- the history table;
- the closing frames and scales;
- the powers-of-2 scan;
- the tones, their count, their bars and W-ROOT's thresholds;
- the windows' `A_W`;
- the `s_*` fits at constant `Q` and for the planted sawtooth;
- the planted tone values;
- line A's constants;
- the two off-point families' `|c_1| / c_0`, recomputed;
- the re-read of Fig. 28 under the exact-colour rule, and the re-check of every bar the frozen stakes took from it.

No amplitude of the doubling walk was computed, and no moment `E_k` and no leak `p_j`.

misfits: M-SPINE-UNREAD (the spine is read first; the read is of a block's walker inside its closed cone),
M-PLANT-OBS (every plant fires on lane D-W, the carrier of record), M-PLANT-SECTOR (each plant's sector named, nonzero
there), M-CONTROL-CANNOT-FAIL (each plant states its failing outcome; G-TRIPLE and G-MOVER are known answers the
coherent recursion must meet; G-CONV's plant lies above the envelope for every value of the moments), M-PROVENANCE-OVERREACH (the two sha256 values name the
source PDF and the raster G-FIG regenerates from; they claim nothing about any run), M-HOMOG (the tier
grid's offset is averaged over the ensemble; within a realisation it is P-GRID's), M-VOLUME-SCALE (the support is the
reach, `2^f - 1`, exactly; no box), M-DEVICE-CLASS (G-BIT), M-REFEREE-FIT-FORM (the fit range, P-TAIL's envelope, the
bar rule and the tone sets are staked before any read), M-SCREEN-SCOPE-UNSTATED (each absence scoped to what was
searched), M-RETRODICTION-AS-PREDICTION (`n_s`, `A_s` and Fig. 28 were measured before this draft; the predictions are
written before any walk value), M-NAMED-POINT-SHIFTED (the history is RIPPLES-2 line H's, unshifted),
M-INSTRUMENT-NOT-THE-STATEMENT (the outcome reaches `zeta` only through the named premises), M-OPTIMUM-AS-VALUE (four
windows on two ladders, one line each; an ALLOWED is reported with the count of lines read), M-COND-PROBE (contacted by
"inside the cone" and "inside the block": no operator acts after a read; each read is taken once, at its tier's closing
frame).

## Order of work (tasks)

1. Commit this file and `RIPPLES3_FIG28_COLUMNS.tsv` alone.
2. Commit the amendment binding lane D-W alone, after `SPEC_S1X_AMEND7` and before D-W's first build step.
3. Build the referee in `holon-unify`, then the WebAssembly fragments, then the device lane; run G-BIT.
4. Run the gates G-H, G-TIERS, G-KERNEL, G-UNITAL, G-CONE, G-MOVER, G-TRIPLE, G-SYM, G-CONV, G-FIG, G-FOURIER,
   G-TONE, G-SLOPE, G-A and G-BIT, each with its plant. A red gate stops the read.
5. Take the reads: the moments at `f = 1 .. 7`, then the lines. Record every branch that fires, met or not, in
   `RIPPLES3_RESULTS.md`, and change `CAMPAIGNS.md` rows 117 and 122 in the same batch.
