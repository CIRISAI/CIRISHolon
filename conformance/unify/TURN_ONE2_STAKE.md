# TURN-ONE-2: the six copies' ratios at the hand's size, each line reading one level's rate from a start on the form's own vector

**FROZEN 2026-12-15 on the lead's word for this stake ("stake first ... one adversarial review ... fixes in one pass, freeze committed alone"). Revised after one adversarial review (`turn_one2_prefreeze/REVIEW.md`, every finding answered in
`turn_one2_prefreeze/REVIEW_RESPONSE.md` and applied in this one pass); the draft as reviewed is `3a3c3707`.** Campaign 131, with 44 and 135 beside it. The stake is on branch `unify/turn-one2`, made from
`origin/main` at `d230efc8`. No code for this stake exists, and nothing has been built or run for it. Records will be
`conformance/unify/turn_one2_runs/`.

TURN-ONE-1 asked the kernel's starts to decay at one rate. At the hand's size they did not. This stake starts the kernel
on the form's own eigenvectors, so each start is one level by construction. That a start decays at one rate becomes a
statement the form derives, and the kernel tests it.

## Seen when this was written

Each number here counts zero.

- **TURN-ONE-1** (`TURN_ONE1_STAKE.md`, `TURN_ONE1_AMEND1.md`, `TURN_ONE1_RESULTS.md`; logs on
  `unify/turn-spread1-run` at `7dadd0bd`). All twelve lines were NOT-READ, on G-ONE, G-FORM and G-FORM-S.
  - The starts were `b` and the walk's own five light vectors (`br3ref mirror own=1`): the eigenvectors of
    `P diag(E_J) P` off `b`, taken with no read.
  - At the standing read `t_s = 3.8986e-3`, all five starts were one rate at 0 of 72, 0 of 108 and 0 of 108 modes on
    T-ONE, and at 2, 2 and 0 modes on T-FRAME.
  - At the holding strengths only T-ONE at `sigma = 1/2` passed, at 7 of its 9 cells. G-ONE was red at 47 of 54 cells and
    G-FORM at 40.
  - Every other gate was green with its plant convicted: G-COUNT, G-ZERO, G-HEAVY, G-REPLAY 9 of 9, G-FORM-PIN, G-TURN,
    G-BITS 192 of 192 a box, G-PLACE, G-CONV 96 of 96.
  - Lane R's certified kernel refuses `L > 32` (amendment 1). The boxes are 15, 21, 27.
- **The form's values at TURN-ONE-1's line cells.** The host's `lines` read the form's `.flev` files of TURN-ONE-1's
  data root. It was run for this draft, with the gates red, so the lines stayed NOT-READ. Values, with the boxes 15, 21,
  27:

  | line | form value | box values | crossed |
  |---|---|---|---|
  | P-ONE-1 | `3.9075` | `3.5087, 3.9075, 3.9090` | 9/72, 9/108, 0/108 |
  | H-ONE-1 | `0.99135` | `0.99465, 0.95992, 0.99135` | 18/72, 27/108, 9/108 |
  | N-ONE-1 | `0.25592` | `0.28501, 0.25592, 0.25582` | 9/72, 9/108, 0/108 |
  | P-ONE-star | `3.9047` | `3.4963, 3.9047, 3.9072` | 9/72, 9/108, 0/108 |
  | H-ONE-star | `0.99159` | `0.99453, 0.95885, 0.99159` | 27/72, 27/108, 27/108 |
  | N-ONE-star | `0.25610` | `0.28602, 0.25610, 0.25594` | 9/72, 9/108, 0/108 |
  | every T-FRAME line | — | — | 72/72, 107 to 108/108, 106 to 108/108 |

  N-ONE's form value stands at a factor `1.023` from the record's neutrino `m_1 / m_2 = 0.25014`. P-ONE's stands at a
  factor `1.024` from `4`. On T-FRAME the turn is alike on the three frames, the levels come in pairs, and their labels
  change across the octave at nearly every mode.
- **CROSS-RATE-1** (`CROSS_RATE1_STAKE.md`; `unify/cross-rate1-run` at `f271c15e`) stopped at the same gate. G-ONE was red
  at strength `1/8` on boxes 21 and 27: `e_2` was one rate at 0, 0, 0 of 108 (box 21) and 36, 18, 0 of 108 (box 27), its
  two half-rates `0.187` apart against the bar `0.125`. `o_1` and `o_2` were one rate at 54 to 72 of 108. G-SAME was red
  for `e_2` (fourth order, median `p` `3.695` to `3.845`). Its lane wrote `form_fid.mjs`, the form's fidelity of a start as
  `|sum_k a_k <s|x_k> z_k^t|^2`, committed alone and not run.
- **TURN-SPREAD-1** (`TURN_SPREAD1_RESULTS.md`). ONE-SCALE, `r` from `0.813` to `0.823` at 270 of 270 cells. In its hand's
  view the five light levels sit at the heavy level's size: on box 21 they run from `6.3e-3` to `1.64e-2` against a
  largest rate of `1.70e-2`.

## 0. The spine and the record, read first

witness: `CIRISHolon.StraightLine.step6_sixteen`
witness: `CIRISHolon.SixSpin.cluster_form`
witness: `CIRISHolon.CarrierSpectrum.W_levels`
witness: `CIRISHolon.LightFamilies.compressed_eigvec`
witness: `CIRISHolon.MirrorSpin.second_is_four_times_first`
witness: `CIRISHolon.ForcedThree.kick_proportional_is_turn`

- **Step 6** gives the sixteen. Three copies with one heavy are forced (`ForcedThree`), and the six copies with spin are
  the three by two (`SixCopies`). This stake reads the five light copies' levels at the hand's size.
- **`SixSpin.cluster_form`**: the small matrix is a regular part less the poles of a group of levels. The form is
  `H(z) = (1 - c G(z)) Z`, with `Z = diag z_J` the six copies' walk levels. It is a finite sum, because every momentum's
  two levels are closed (`CarrierSpectrum.W_levels`). A level is a root `z_k` of `det(z - H(z)) = 0`. Its right vector
  `x_k` solves `H(z_k) x_k = z_k x_k`, a vector on the six copies.
- **The derived statement this stake tests.** In the form, a start `s = sum_J x_kJ |J, u_J>` on level `k`'s right vector
  carries no-click amplitude `z_k^t` and nothing on the other five levels. Its no-click fidelity is `|z_k|^(2t)`: one
  rate, `g_k = -2 ln |z_k|`. The kernel's series also carries the read's click branch. A click leaves weight on `b`,
  which holds part of every level, so the click returns weight to `s_k` in proportion to the level's weight on `b`,
  `w_b`. The form's vector differs from the full eigenvector by a leak onto the regular part's other momenta, of order
  `c / sqrt(2L)`, which dephases. The review's model, off the staked point, gives the size: `G_k / g_k` from `0.9993`
  to `1.0000` on the light levels (`w_b` near 0); `0.973` to `0.993` at `w_b` near `1/6`; `0.959` to `0.976` at `w_b`
  near `1/3` (boxes 15 and 21); independent of `t` at fixed `t T`, shrinking as `1 / L`. So the statement read here is
  that each eigen-start is one rate and its rate is the form's within the one-rate width, the click's return included. `LightFamilies.compressed_eigvec` writes the same vector in closed form
  on the light block. Hypotheses constructed: `z_k` simple; `Gamma != 0`; the form's regular part and poles, mode by mode.
- **What no theorem fixes, and this stake reads:** the kernel's rate of each eigen-start against the form's level, and
  the three ratios of the six levels at the hand's size.

## 1. The question

Started on the form's own vector for each level, at the hand's size on T-ONE and T-FRAME, under the record's standing
read:

- Does each start decay at one rate?
- Is that rate the form's?
- What are the three ratios TURN-ONE-1 staked: the second pair over the first, the heaviest light over the heavy, and
  the lightest over the next?

## 2. Definitions, fixed before any run

TURN-ONE-1 section 2 stands for the following, each as written there, read on the boxes of 15, 21, 27 (its amendment
1):

- the hand's size `X_0(lambda)` at `lambda = 1` and `lambda* = 0.946455`;
- the turn scales `sigma = 1/2, 1, 2`;
- the turn vectors T-ONE and T-FRAME on branch C;
- the read of the lines (channel (a), place 0, read first and then walk, tokens `54 b mod 2L`, strength
  `t_s = 1 - e^(-2/512)`);
- the 4,096 beats with the rate over beats 512 to 4,096, split at 2,304;
- the one-rate test (the two halves' slopes within `0.125` of the larger, rate over `4L x 2^-52`);
- the form's levels `g_1 .. g_6` with their six content weights, labels and weight on `b`;
- the ratios `P`, `H`, `N`, the median rules and the width `phi = 9/7`;
- free of the box;
- crossed;
- the exponent;
- the measured ratios in readings A and B.

New here:

- **The eigen-starts.** At each mode and kernel cell, `six_spin/sixspin_one.mjs lev` with a new option `vec=1` also writes
  each level's right vector `x_k` (6 complex numbers, the inverse iteration it already performs) and the six copy spinors
  `u_J` it built (`up` of the copy's beat axis). `br3ref mirror` with a new option `xvec=<file>` reads them. For level
  `k` it builds the start `s_k = sum_J x_kJ <u_br,J | u_J> |J>_br`, the form's vector carried onto br3ref's band `+`
  spinor of each copy. It writes one request per level: start `s_k`, series `<s_k | rho | s_k>` (group `{s_k}`), six
  requests a mode. The start is normalised.
- **The kernel's level rate `G_k`.** Minus the least-squares slope of `ln F` over beats 512 to 4,096 for start `s_k`, the
  one-rate test applied to it.
- **A start's level.** Start `k` carries level `k`'s rank (by the form's rate), its label and its weight on `b`, `w_b`.
  At the turn the weight on `b` lies on four levels, near `1/6, 1/6, 1/3, 1/3`, and the top two (`g_5`, `g_6`) carry
  nearly equal `w_b`. So no single heavy start is picked: `H` reads the top pair.
- **The ratios on the kernel, at a mode.**
  - `P_K = G_(p2o) / G_(p1o)`, the starts whose levels are labelled pair 2 odd and pair 1 odd.
  - `H_K = G_(rank 5) / G_(rank 6)`, the top pair's splitting, the two levels that carry the heavy copy. For H, the
    crossed rule's heavy clause reads: a mode is crossed when a level of rank 1 to 4 carries more `w_b` than both `g_5` and
    `g_6` at one of the three scales (TURN-ONE-1's clause, "the heavy level is not `g_6`", taken on the pair).
  - `N_K = G_(rank 1) / G_(rank 2)`.

  A mode enters a ratio when both of its starts are one rate and the mode is not crossed (TURN-ONE-1's rule, read on the
  form's labels at `sigma = 1/2, 1, 2`). At a box the ratio is its median over the modes that enter. The line's value is
  the median of the three box values.
- **The form's ratios.** The same ratios of the form's `g_k` at the same modes, printed beside every line.

## 3. Instrument and kernel tier

- **Kernel tier: no change.** (Lane R is CPU only. The same read on a GPU-native tier is owed as that tier's own
  certification, as for TURN-ONE-1.) Lane R's certified kernel `kernel.wasm` `6e83934a..0481` and runner `mr1_run.mjs`
  `ce93adce..a5be`, bound by digest. Request `B` already takes any start vector `psi` (`2n` words), any vectors `v_i` and
  a group `g` whose fidelities it sums every beat (`mr1_run.mjs`, kind `B`). A start on the form's vector is a request it
  answers as written. The box limit `L <= 32` holds on 15, 21, 27. No tier and no fork are needed. CPU only, no device
  step.
- **The run branch** carries TURN-ONE-1's instrument, which is not on `origin/main`. Before any instrument code, it merges
  `unify/turn-spread1-run` at `72bd4a86` alone. That merge brings `br3ref.rs` and `br1ref.rs`, `one_host.mjs`, the
  driver and TURN-ONE-1's logs.
- **The referee stage.** `br3ref mirror` at `ae2e4cfc` (TURN-ONE-1's), extended by `xvec=<file>`. It also prints, at
  every mode, the largest `1 - |<u_br,J | u_J>|` over the six copies (gate G-RAY). With no `xvec` its output is
  TURN-ONE-1's byte for byte (G-REPLAY).
- **The form.** `six_spin/sixspin_one.mjs` at its `origin/main` digest, extended by `vec=1`. With no `vec` its `lev` rows
  are unchanged (G-FORM-PIN).
- **The host,** `turn_one2_runs/tools/two_host.mjs`, on TURN-ONE-1's `one_host.mjs` (at `55399a7f`). **The driver** is
  `turn_one2_runs/drive.sh`, on TURN-ONE-1's. A red gate stops it.
- **The run.** Every job goes through the scheduler, one at a time:

  ```
  ~/.local/bin/grace-sched run --owner holon --kind "c131 turn-one2 <stage>" --peak <GB> --priority low --wait 86400 --timeout <s> -- nice -n 19 <command>
  ```

  with `CARGO_BUILD_JOBS=4 RUSTC_WRAPPER= CARGO_INCREMENTAL=0` and the worktree's own target directory. The lane tables
  are made twice, in order, and compared on their canonical digests.
- **Kernel cells.** At the standing read, `sigma = 1`: 2 carriers by 2 `lambda` by 3 boxes, 12 cells. Each cell has 6
  eigen-starts on every mirror mode: 432, 648, 648 requests a cell. At no turn, the 9 G-ZERO tables of TURN-ONE-1 (3
  strengths by 3 boxes).
- **Form cells.** At `sigma = 1/2, 1, 2` by 2 carriers by 2 `lambda` by 3 boxes: 36 cells. The 12 at `sigma = 1` carry
  `vec=1`.

## 4. Gates (a red gate means no line is read)

- **G-COUNT.** The rule gives 72, 108, 108 mirror modes on 15, 21, 27. EXACT.
- **G-REPLAY.** The extended `br3ref`, with no `xvec`, writes TURN-ONE-1's standing-read requests `S/SO.req` and
  `S/SF.req` on the box of 21 with the same digests as TURN-ONE-1's data root. EXACT.
- **G-FORM-PIN.** The extended form with no `vec` reproduces `six_spin/sixspin.txt` (`340bcadb..0bd0e`) and
  `six_spin/kept_branch.txt` (`87171158..863fb`) byte for byte, as TURN-ONE-1 held it. With `vec=1`, the rows' leading
  columns (rates, convergence, weights) equal the rows without it, byte for byte, at the 12 kernel cells. EXACT.
- **G-ZERO, G-HEAVY.** As TURN-ONE-1, on 15, 21, 27.
- **G-TURN.** Every request's 15 sizes equal the turn vector's, as TURN-ONE-1. 0 requests differ. EXACT.
- **G-RAY.** At every mode of the 12 kernel cells, `max_J (1 - |<u_br,J | u_J>|) <= b_R = 256 x 2^-52 / min_J |v_J|`, with
  `|v_J|` the norm of copy `J`'s beat axis before normalising, printed per box. Both spinors are built from one beat
  quaternion: 15 rotations, about 30 sine and cosine calls each within 1 ulp, in different orders in Rust and V8, so the
  axis carries at most `64` ulp in each code. Normalising divides by `|v|` (off the cone, `min |v|` is `0.257` or more
  on these boxes), and the overlap's modulus adds the two codes' errors, twice. A fault in the convention gives an
  error near 1.
- **G-EMBED.** At every mode and level, br3ref's start in the copy basis is projected back with the form's spinors,
  `y_J = <J, u_J | s_k>`. It equals the normalised `x_kJ` within `2 b_R + 16 x 2^-52`, componentwise. This holds the vector to
  the form's, the phase included.
- **G-VEC.** At every mode and level of the 12 kernel cells, `||(H(z_k) - z_k) x_k|| / ||x_k|| <= 2 b_P`, with
  `b_P = 16 L x 2^-52 + 2 x 216 x 2^-52 x 10^-3 x 30` (TURN-ONE-1's G-PLACE bar: the rounding of a level from the block's
  `2L`-term sum, and the root search's bar at a root of magnitude `30`). A vector is an eigenvector to the rounding its
  level carries. The gap between each level and its nearest is printed beside.
- **G-BITS.** On each box, 96 T-ONE and 96 T-FRAME eigen-start requests at `lambda = 1` (6 starts on the first 16 mirror
  modes), answered by the referee in kernel mode, equal lane R's bit for bit: 192 of 192.
- **G-ONE-P.** At each of the 12 kernel cells, each of the six eigen-starts is one rate at more than half of the box's
  mirror modes. This holds the derived statement of section 0 on the kernel.
- **G-FORM-P.** At each of the 12 kernel cells and each level `k`, the median over the modes where start `k` is one rate
  of `G_k / g_k` lies in `[0.875, 1.125]`. A start is matched to its own level, not to a sorted rank. The band is the
  one-rate condition's width (TURN-SPREAD-1's ruling 3).
- **G-CONV.** Every form level at the 36 form cells has converged under TURN-SPREAD-1's amendment 1.
- **G-PLACE.** TURN-ONE-1's G-PLACE, on the box of 21 at `sigma = 1`, `lambda = 1`, the standing read: the form's six rates
  at place `p = 1, 2` against place 0 at the image mode, within `b_P`, for T-ONE and T-FRAME.
- **G-SECOND.** The lane tables of the 12 kernel cells, made a second time in order, equal the first on their canonical
  digests (rows sorted bytewise): 4 of 4 a box, 12 in all. EXACT.

## 5. Plants

Each plant is nonzero in the sector it acts on. A plant fails when its gate or line stays as it was with the fault
planted. None of them is left so. Line plants are read with the gates taken as green.

| plant | the fault | gate or line | the sector | it fails when |
|---|---|---|---|---|
| P-REPLAY | `eps` doubled in the replayed requests | G-REPLAY | the default path | a digest equals |
| P-FORM-PIN | the momentum count `2L + 1` | G-FORM-PIN | the form's sum | the output equals the record's |
| P-ZERO, P-HEAVY | as TURN-ONE-1 | G-ZERO, G-HEAVY | as TURN-ONE-1 | as TURN-ONE-1 |
| P-TURN | T-FRAME's factor at all 15 positions | G-TURN | the carrier | 1 request or more passes |
| P-RAY | the form's spinor of copy `J + 1` taken for copy `J` | G-RAY | the copy spinors | G-RAY passes at 1 mode or more, box 21 |
| P-COUNT | the cone exclusion dropped | G-COUNT | the mode set | box 27 gives 108 (it must give 144) |
| P-EMBED | `conj(x_k)` embedded in place of `x_k` | G-EMBED | the vector's phases | G-EMBED passes at more than half of the modes, box 21 |
| P-VEC | level `k + 1`'s vector taken for level `k` (level 1's for level 6) | G-VEC | the eigenvector | G-VEC passes at more than half of the modes, box 21 |
| P-PLACE | T-ONE at place 1 with the turn left on direction 0 | G-PLACE | the read's first direction | passes at more than half of the modes |
| P-SECOND | one hex digit of one row of one second table changed before the digest | G-SECOND | the comparison | the digests still equal |
| P-BITS | the turn moved by `1e-9` | G-BITS | the turn's bits | 1 series of 192 or more equal, on any box |
| P-ONE | each start's series replaced by `exp(-G t^2 / 2048)`, `G` its own rate (half-window slopes unequal by more than `0.125`) | G-ONE-P | the start's rate | G-ONE-P passes for one start at 1 cell or more |
| P-START | the starts built from TURN-ONE-1's own vectors (`own=1`) in place of the eigen-starts, box 21, T-ONE, `lambda = 1` | G-ONE-P | the start | G-ONE-P passes at that cell |
| P-FORM | a plus for the minus in `cluster_form` at one kernel cell, acting only on the `g_k` G-FORM-P compares against; the starts are the unplanted form's | G-FORM-P | the form's pole term | G-FORM-P passes at every cell |
| P-BOX | box 27's value set to (the mean of the other two) times `phi^3` on every line, the crossed counts held at the unplanted | every line not CROSSED | the box | a line fires other than BOX |
| P-HIT | H lines set to `m_s/m_b`, N lines to `m_d/m_s`, with their three box values; read from HIT down | every `H` and `N` line | the sector bands | down, reading A, is not among the sectors named |
| P-CROSS | at `sigma = 2` the labels of levels ranked 1 and 2, 3 and 4, 5 and 6 swapped at every mode | every line | the labels | a line fires other than CROSSED |

P-START is TURN-ONE-1's start at one cell. It convicts G-ONE-P when the gate tells a mixed start from an eigen-start. On
the record (TURN-ONE-1's `S/SO.tab`, box 21, read for this revision with the one-rate test), TURN-ONE-1's starts `b`, the
third and the fifth light vector were one rate at 0 of 108 modes, and the first, second and fourth at 108 of 108.

## 6. The lines (exactly one branch fires on each)

Twelve lines: `P`, `H`, `N` on T-ONE and T-FRAME at `lambda = 1` and `lambda* = 0.946455`, all at the standing read and
`sigma = 1`, each value from the kernel's `G_k`. The branches are taken in order; the first whose condition holds fires.

**Lines H and N:**

| branch | fires when | what it states |
|---|---|---|
| **NOT-READ** | a gate red; or a level at a line cell not finite or at or under `4L x 2^-52` | the line takes no read; the gate or cell is printed |
| **CROSSED** | the line's crossed modes exceed half of some box's modes | the levels the ratio names change identity as the turn halves or doubles; the boxes and counts are printed |
| **FEW** | at some box the modes that enter are not more than half of the box's modes less its crossed modes | the kernel's starts are one rate at too few of the modes the ratio reads; the box and counts are printed |
| **BOX** | the ratio is not free of the box | the ratio depends on the box at the hand's size; the box's scale is owed (MOVING-READ-1's T5) |
| **HIT** | the line's value lies within a factor `phi` of a measured ratio, reading A or B | the ratio stands on that sector's measured value; every sector and reading met is named |
| **ONE-SCALE** | the value is at or over `0.5` | the two levels are one scale |
| **ORDER** | the value lies within a factor `phi^2` of a measured ratio, reading A or B | the walk's ratio at twice the width the walk holds it to; the nearest sector and its factor are named |
| **AWAY** | none of the above | the value and its nearest measured ratio, with the factor, are printed |

**Lines P:**

| branch | fires when | what it states |
|---|---|---|
| **NOT-READ**, **CROSSED**, **FEW**, **BOX** | as for H and N | as for H and N |
| **FOUR** | the value lies within a factor `phi` of `4` | the second pair is worn at 4 times the first at the hand's size |
| **P-OFF** | none of the above | the value and its factor from `4` are printed |

A value falls in exactly one row: the rows are taken in order and the last row takes the rest.

**Printed beside every line, deciding nothing:**

- the three box values;
- the form's value and its box values;
- the exponents in the turn (from the form);
- the crossed and entering counts;
- `H` and `N` by content (pair 1 odd over the heavy, pair 2 odd over pair 1 odd);
- `G_k / g_k` by level;
- the measured ratios at `M_Z`;
- the share of `(1e-6, 0.5)` that the union of the HIT and ORDER windows covers.

The counts tried: 12 lines (8 of H and N against 8 targets in 2 readings, 4 of P against 1).

**What the run decides.** The form's values are seen above. With G-ONE-P and G-FORM-P green, each `G_k` lies within the
one-rate width of `g_k`. Then `N_K` lies near `[0.199, 0.329]` around the form's `0.2559`, inside the neutrino HIT window
`[0.1946, 0.3216]`, and `P_K` lies inside FOUR's window `[3.11, 5.14]`. So the run decides whether the kernel holds the
form level by level at the hand's size: G-ONE-P, G-FORM-P, G-VEC, FEW and BOX. A HIT read here puts on the kernel a value
the form gave before the stake. The HIT and ORDER windows together cover up to about 60 % of `(1e-6, 0.5)`, printed
beside. `H` reads the top pair's splitting, so its ONE-SCALE is the pair's structure.

**Forecast,** from the form's values seen above, the kernel holding the form:
- N-ONE at both `lambda`: HIT, neutrinos, reading A;
- P-ONE: FOUR;
- H-ONE: ONE-SCALE;
- all six T-FRAME lines: CROSSED;
- every gate green, with `G_k / g_k` below 1 on the levels that carry `b` by the click's return.

It counts zero.

## 7. Kills, what each outcome states, and what it owes

- **Kills of the eigen-start.** G-ONE-P red kills it: the form's own vectors do not decay at one rate on the walk at the
  hand's size, and the form's regular part feeds the other levels at the window's order. G-FORM-P red kills the form's
  hold there: the eigen-start decays at one rate, but not at the form's. Either is NOT-READ on every line, with the cells
  and levels printed. Owes: the form's next order at the hand's size (the regular part's poles near the light levels),
  staked.
- **HIT on `N` or `H`.** At the hand's own size and the record's standing read, the one turn the hand gives puts a ratio
  of the six copies, read on the kernel level by level, on a sector's measured value. Owes:
  - the other sectors (the word's spin across sectors, Candidate B);
  - the mixing (135);
  - the threshold corrections (136);
  - the contact that makes `X_0` a turn (44, 133).
- **FOUR on `P`.** `MirrorSpin.second_is_four_times_first` holds at the hand's size, level by level on the kernel.
- **ORDER.** Owes the coefficient, from the read's own rate (44, 38, 139, 130, 136; MOVING-READ-1's T5).
- **ONE-SCALE, AWAY, P-OFF.** The carrier, at this size and read, does not give that ratio. Owes the next carrier, staked.
- **CROSSED.** The named levels change identity across the turn's octave. Owes the read at a degenerate pair by the
  pair's sum, staked.
- **BOX.** Owes the box's scale before the ratio is set against a sector.
- No outcome moves a row of the fair table by itself. The lines go to the research lead with their numbers. A sector
  met is set beside the flavour-democracy programme's breakings (Harari, Haut and Weyers; Fritzsch and Xing), credited by
  name, and `PRIOR_ART.md` is read before any page calls it new.

misfits: M-SPINE-UNREAD, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BAR-FROM-THE-READ, M-VOLUME-SCALE, M-REGIME, M-BARE-CHARGE, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS, M-FIRST-VIOLATION-ONLY, M-OPTIMUM-AS-VALUE, M-LOOP-BLIND, M-HOMOG, M-PARITY-PROTECT

- **M-SPINE-UNREAD.** Section 0. The stake reads the kernel's rate of each level's own start, which no theorem fixes.
- **M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL.** Section 5. Each plant names its gate or line, its sector and
  the outcome that counts as it failing. P-START is the control that the gate can fail on TURN-ONE-1's start.
- **M-BAR-FROM-THE-READ.** `phi` comes from G-FORM's band. The rounding bars come from the spinors' and the vectors'
  arithmetic. None is taken from a read.
- **M-OPTIMUM-AS-VALUE.** No size is swept. The size is the hand's and the read is the record's.
- **M-VOLUME-SCALE.** Three boxes and the branch BOX.
- **M-REGIME.** Below.
- **M-BARE-CHARGE.** "Neutrinos" and the quark sectors name measured ratios. No charge is read.
- **M-PROVENANCE-OVERREACH.** Each digest names what it digests.
- **M-DEVICE-CLASS.** No device step.
- **M-FIRST-VIOLATION-ONLY.** Every crossed mode, every start and every box is counted.
- **M-LOOP-BLIND.** `X_0` and `lambda*` come from HAND-5's and HAND-6's one-loop prices. No loop marginal is read.
- **M-PARITY-PROTECT.** The odd and even members of a pair are named by content at each scale; CROSSED counts where
  they move.
- **M-HOMOG.** The carriers are uniform on the box. "local" appears only in the scheduler's path.

**The regime of every number read here.**
- The carrier: V-C on branch C, turned by `X_0(lambda)` as T-ONE (positions 0, 4, 7, 11, 13) or T-FRAME (0, 4, 5, 9,
  10, 14). The form also at `sigma = 1/2, 2`.
- The boxes of 15, 21, 27 and their 72, 108, 108 mirror modes.
- The read first and then the walk at place 0, channel (a), at the standing read `t_s = 3.8986e-3` over 4,096 beats.
  Each start is level `k`'s right vector of the six-spin form, carried onto the walk's band `+`.
- The rates are over beats 512 to 4,096, on lane R's certified kernel.
