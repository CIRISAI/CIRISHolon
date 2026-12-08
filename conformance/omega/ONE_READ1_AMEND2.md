# ONE-READ-1, amendment 2: the origin row through a beat map; the operator form's bounds corrected; G1-op and G5-op on WC's kind 1; the rows read on WC's columns; G4 on lane R

Frozen 2026-12-07, committed alone on main before any tier read of ONE-READ-1. It
amends `ONE_READ1_STAKE.md` (frozen 2026-12-07, `3b9c1faa`) and its amendment 1 (`46ed5a3c`):
- (a) G5's "`Gamma = 0` at the origin" (NODES-READ-1's N2) on a beat map gets a bar derived from that map's rounding, with plants;
- (b) amendment 1's operator-form bounds are corrected for a missing term (section 2);
- (c) G1-op and G5-op are read on the kernel through WC's kind 1 (SPEC_WC amendment 2);
- (d) every stake row read on WC's beat-map columns is listed with whether the kernel's arithmetic carries its bar;
- (e) floor 4 on lane R: which form reads G4, G4-op with a derived bar, and the untouched classes' bar on the kernel.

Nothing else changes: no branch, no other bar, no grid point. G9 stays on the referee's walk.

## What was seen when this was written

Every number below was known before this amendment was drafted. All are the referee's, on the CPU, branch `omega/one-read1-run`
(records in `conformance/omega/one_read1/`). No tier has run.

- **REFEREE_G1_G5** (`8188d444`), at each record's own point: every row within its bar. Operator form against the banked value, worst
  per floor: floor 1 `4.7e-7` on `F(5)` (bar `2e-6`); floor 2 `0.020 %` from the offset line (bar `0.2 %`); floor 3 `1.6e-9` relative
  for the dilated walk (bar `1.6e-8`), A5 `7e-7` relative (bar `1e-6`); floor 4 `Gamma_1` `1.2e-8` (bar `5e-8`), the untouched classes
  `3.341e-13` (bar `3.543e-13`); floor 5 `9.6e-6` relative, within the record's fifth printed figure. Operator against carrier on every
  floor: at most `1.3e-4` of amendment 1's bound. AS1 through `kraus`: 1,296 of 1,296. NODES-READ-1 at `chi = 60°`, `delta = 3/512`,
  `h = 2/512`: the eight node rates `4.8895e-3` to `4.8830e-3` equal the exact cubic to 11 figures, operator against carrier `2.3e-16`;
  N1 `1`; N3 `3705.7`; N4 `15.9770`, `16.0020`, `16.0104`; N5 `6.94e-4`.
- **The origin's rate through a beat map** (`amend2_origin.txt`, commits `7453ce5d` and `4daab4f5`): at the record's point
  `3.290e-17` through the carrier order. The operator form printed `1.556e-60` there in REFEREE_G1_G5. That figure is not a zero: the
  kept eigenvalue of `D = M - I` through `bloch` is `mu = +1.111e-16`, and `slowest_rate`'s bracket for the real root ends at
  `+1e-300`, so a positive `mu` returns the bracket's end. Section 1's read `K` does not have that blind side.
- **Off the grid** (`amend2_origin.txt`; axes `7°, 22°, 37°, 52°, 67°, 83°, 89.5°`, `h` in `{3, 5}/512`, `delta = 1.5 h`, SPEC_WC
  amendment 1's script points): kind 0 `K` and `|Gamma|` at most `1.027e-16` (`0.154` of `6 u`); kind 1 at most `3.095e-16`
  (`0.0216` of `129 u`); the column entries against the exact map at most `1.34 u`. The plants' landings are in section 6.
- **G4 at AS1's point** (`amend2_g4.txt`, `4daab4f5`): through `Block::read` (Channel::A) and through `kraus`, both 1,296 of 1,296,
  `Gamma_1 = 1.194707120e-1` on every mode, `1.197e-8` from the banked value; the untouched classes at most `3.248e-13` (instrument,
  `0.917` of the zero bar) and `3.341e-13` (`kraus`, `0.943`); operator against instrument at most `8.976e-14` (read class) and
  `1.403e-13` (untouched).
- **The f64 dot `(n0 n0 + 0 0) + n2 n2`** is exactly `1.0` at the six grid angles (amendment 1 states the same).
- **SPEC_WC amendment 2's blind review** (kept with that amendment as `engine/kernel/wc_amend2_prefreeze/review/REVIEW.md` on `kernel/wc-build`, off the grid, a Node port with V8's libm as
  stand-in) found the term amendment 1's bounds omit (section 2), the kind 1 drift at the free corner, and the plants of section 6
  that its bars can see. Its numbers are quoted where used.

The bars below were set after these values were seen. Each is derived from the rounding of the quantities involved, not from the
values, and every plant is landed on the referee before this commit.

## 1. G5's origin row (N2) on a beat map

**As frozen:** G5 reads NODES-READ-1's N1 to N5 "at their staked bars", N2 being "`Gamma = 0` at the origin", which NODES-READ-1
printed from its closed form.

**Amended.** On a tier, N2 is read from the beat map `M` that the tier builds from three beats on the basis vectors (state 0 of
SPEC_WC amendment 1's NODES45, mask `{0}`, no pump), with `D = M - I` in f64. Two numbers are read, each against one bar, the same
in this amendment and in SPEC_WC amendment 2's WA4 (iii):
- **`K = 2 |n^T D n| / (n . n)`**, in double-double from `D`'s and `n`'s bits: twice the kept eigenvalue to first order, of either
  sign.
- **`Gamma = slowest_rate(D)`** (the copy text-pinned in SPEC_WC amendment 1, section 2), in magnitude.

**The bars: `6 u = 6.661e-16` in kind 0 (the carrier order); `129 u = 1.432e-14` in kind 1 (the operator form)**, `u = 2^-53`, on
`K` and on `|Gamma|` alike. Where `mu > 0`, `slowest_rate` returns its bracket's end (`1.556e-60`) and `K` carries the row.

**Derivation, kind 0** (for `h <= 5/512`). At the origin every `g_s = 0.0` (N1, on the table bits), so each turn is by
`(cos 0, sin 0) = (1.0, +0.0)`, and `x' = 1 x - 0 y`, `y' = 0 x + 1 y` are exact. The pump is off. So `M` is the read alone, applied
to `e_j` in `read_vec`'s order: `d = n_j` exactly (products by `1` and `0`, sums with zeros), and
`M_qj = fl(fl(n_q d) + fl(e fl(delta_qj - fl(n_q d))))`. With `p = n_q n_j`, to first order in `u`:
- **diagonal** (`q = j` in `{0, 2}`): the error is `p beta e_1 + e (1 - p)(e_2 + e_3) + M e_4` with each `|e_i| <= u`, so at most
  `u (p beta + 2 (1 - p) + 1)`;
- **off the diagonal** (`q != j` in `{0, 2}`): `delta_qj - fl(p) = -fl(p)` is exact, and the final sum adds two numbers of opposite
  sign whose ratio is `e(1 + e_3)`, in `[1/2, 2]`, so it is exact (Sterbenz); the error is `p (beta e_1 - e e_3)`, at most `u |p|`;
- **row and column 1** (`n_1 = +0.0`): `M_11 = 0 + e (1 - 0) = e` and the others `0`, exact.

`D = M - I` is exact (Sterbenz: every `M_qq` is in `[e, 1]`, within `[1/2, 2]`). Write `M = Mt + dM`, with `Mt = e I + beta n n^T` the
exact map of the bits; `Mt n = lambda n`, `lambda = 1 - beta (1 - n . n)`. Then, exactly, `n^T D n / (n . n) = (lambda - 1) +
v^T dM v` with `v = n / |n|`, so

`K <= 2 [(1 + 6 a b + beta (a^2 + b^2)) u + beta |1 - n . n|]`, `a = n_0^2`, `b = n_2^2`.

The first term is at most `(5 + beta) u`, at `a = b = 1/2`. For any axis `wc_axis` accepts, `|1 - n . n| <= 2^-51 + 2 u = 6 u`, so
the second is at most `12 beta u`. At `h <= 5/512`, `beta <= 9.72e-3`, so `K <= 5.13 u`, and **`6 u`** covers it. The `u^2` terms are
below `1e-31`. `Gamma = -2 ln(1 + mu)` differs from `K` by the second-order shift of the eigenvalue, `|dM|_F^2 / (beta - 2 |dM|_F)`,
below `1e-28` with `|dM|_F <= 4.4 u`. Per point, the derived bound is printed beside each value in `amend2_origin.txt`: at most
`0.809` of `6 u`.

**Derivation, kind 1.** Kind 1 applies one host-written matrix `B = bloch(n, e)` as `((B_q0 f_0) + (B_q1 f_1)) + B_q2 f_2`. On `e_j`
this returns column `j` of `B` exactly (each product by `1` or `0` exact, each sum with a zero exact), and the turns are exact as
above, so `M = B`. Amendment 1's one-application bound on the flavour carrier puts each column within `E = 32 u` of the exact read,
per entry, on a basis vector. `v^T dB v <= E (|v_0| + |v_2|)^2 <= 2 E` (the `y` entries carry the weight `v_1 = 0`), so
`K <= 2 (2 E + beta |1 - n . n|) <= 128.2 u`, and **`129 u`** covers it.

The plants of these rows are A2-P1, A2-P5 (kind 0) and A2-P4 (kind 1), section 6.

## 2. Amendment 1's operator-form bounds, corrected

**What amendment 1 says** (section 2b, "Propagation"): "Every other step of each walk is the same bits in both forms, and every step
is non-expansive." That holds before the first read and not after it. Once the two trajectories differ, the turns, the pump and the
travel act on different inputs, and each trajectory rounds on its own. The exact steps are non-expansive; the computed ones add their
own rounding to the difference. **Amended:** that sentence is replaced by this section, and every operator-form bound of amendment 1
is replaced by its corrected form below. `E` keeps amendment 1's meaning: one application of the operator form and one of the carrier
form, on the same state, differ by at most `E` per component (flavour `E = 32 u`, two-sector `E = 64 u`).

**The flavour carrier.** A computed `rotate_z` adds at most `3 u` per component to each trajectory, and the pump at most `2 u`. With
`r` reads and `r + 1` turns per beat, the difference grows per beat by at most `sqrt 3 E'_r` in the Euclidean norm,

`E'_r = E r + (6 (r + 1) + 4 pump) u`, `pump` = 1 with the pump on, 0 off,

which is the reviewer's `E r + (6 r + 10) u` with the pump on. After `N_on` beats with the pump on and `N_off` with it off,
`|f_op - f_car|_2 <= sqrt 3 E'_r (min(N_on, 1/a) + N_off)`. The counts at each record:
- RENT-CUT-1, HALF16, mask `{0}`, the pump on: `r = 1`, two turns, `E'_1 = 48 u`.
- HELD-READS-1's moving mode: one read between two turns, no pump: `E' = 44 u`.
- NODES-READ-1's node rates: a column is one beat from `e_j`; the read differs by `E`, and every turn after it adds `6 u`. The referee's
  harness turns fifteen times after the read (`E + 90 u = 122 u`); WC's stationary beat with mask `{0}` turns once after it, the turn
  before the read being by `delta x 0`, exact (`E + 6 u = 38 u`).

**The two-sector carrier.** The travel `A <- (eq + ((A - eq) E1)) + SV`, `X <- X E2` adds at most `6 u Y` to `A` and `u Y` to `X` on
each trajectory (`Y` the largest component), so at most `12 u Y` per component per travel to the difference. In the norm
`|dTr| + 2 |du|`, carried to the trace as amendment 1 carries it, a trace with `N_r` reads and `N_t` travels moves by at most

`6 Y (E N_r + 12 u N_t)`, in place of amendment 1's `6 E N_r Y`.

The sector walks and FRAME-WORDS-1 read once per travel (`N_t = N_r`: the bound is `1.1875` times amendment 1's); FRAME-SIXTEEN-1
reads once per group of three travels (`N_t <= 3 N_r`: at most `1.5625` times).

**Every operator-form bound of amendment 1, at each record's own counts, with the measured difference** (operator form against
carrier form, `records_flavour.txt`, `records_sector.txt`):

| row | amendment 1's bound | corrected bound | measured | measured / corrected |
|---|---|---|---|---|
| G1-op, RENT-CUT-1 `rho_ss` (`sqrt 3 E'_1 / a`) | `6.153e-13` | `9.230e-13` | `1.7e-16` | `1.8e-4` |
| G1-op, RENT-CUT-1 `rent/rho_ss` (`sqrt 3 E'_1 (1 + r/a) / rho_ss`) | `4.802e-13` | `7.203e-13` | `2.5e-16` | `3.5e-4` |
| G1-op, half, tenth, hundredth | the same integers while the crossing's margin exceeds the `rho` bound | unchanged rule, the corrected `rho` bound | `41`, `153`, `340`, equal | |
| G1-op, HELD-READS-1 `D` (`2 sqrt 3 E' (T_1^2/3 + 2 T_2^2 + 8 T_3^2/3)`) | `4.113e-8` | `5.655e-8` | | |
| G1-op, `F(5)` | `6.220e-7` | `8.553e-7` | `9.4e-12` | `1.1e-5` |
| G1-op, `F(10)` | `7.775e-7` | `1.069e-6` | `1.7e-13` | `1.6e-7` |
| G5-op, the eight node rates, the referee's harness (`2 sqrt 3 x 122 u`) | `1.231e-14` | `4.693e-14` | `2.3e-16` | `4.9e-3` |
| G5-op, the eight node rates, on WC (`2 sqrt 3 x 38 u`) | `1.231e-14` | `1.462e-14` | (tier) | |
| G2-op, FRAME-SIXTEEN-1's seven moments | `2.70e-3` to `6.07e-3` | `4.22e-3` to `9.48e-3` | `5.5e-10` to `1.3e-8` | at most `1.5e-6` |
| G2-op, FRAME-WORDS-1 `A_phys(10|01)` | `2.33e-6` | `2.77e-6` | `1e-12` | `3.6e-7` |
| G3-op, the 18 nets | largest `8.32e-5` relative | largest `9.88e-5` relative | | at most `1.11e-4` |
| G3-op, FRAME-DERIVE-1 forward, A4, A5 | `8.09e-9`, `8.13e-9`, `8.13e-9` | `9.61e-9`, `9.65e-9`, `9.65e-9` | `0`, `0`, `3e-15` | at most `3.1e-7` |
| G7-op, the `p` edges, per case | about `1.9e-10 / decays` | about `2.26e-10 / decays` | largest `8.0e-15` | |

Every measured difference sits within the corrected bound with the margin it had within the old one. The plants of amendment 1 move
their rows by more than the corrected bounds: A1-P3 moves `rho_ss` `5.39e-11` (`58` times `9.230e-13`), `rent/rho` `4.21e-11`
(`58` times), every node rate `4.9e-12` (`104` times `4.693e-14`); A1-P4 moves every one of the 18 nets by at least `12.2 / 1.1875 =
10.3` times its corrected bound, and A5's forward net by `3.2e-8` (`3.3` times `9.65e-9`).

## 3. G1-op and G5-op on the kernel: WC kind 1

**As amendment 1 left them:** G1-op and G5-op read `bloch(n, e)` on the flavour vector. WC carries only the instrument order, so
neither had a tier.

**Amended.** Both are read on WC, through **kind 1** of SPEC_WC amendment 2: the read applied as one `3 x 3` matrix
`B = one_read::bloch(n, e)`, its nine entries written by the host from the referee's bits, as the axis is.
- **G1-op, RENT-CUT-1** (`rho_ss`, `rent/rho_ss`, the half, tenth and hundredth beats): HALF16, stationary, mask `{0}`,
  `delta = h = 0.02`, `a = 0.01`, `B = bloch(n, e)` with `e` the kernel's `exp(-0.02)`.
- **G1-op, HELD-READS-1's `F(5)`, `F(10)`**: HALF16, moving mode, one read at place `p` in `{0, 5, 10, 15}`, `T = 256, 512, 1024`,
  `s = 1`; before beat `t` the host writes `B_t = bloch(n, e_t)` (for `b = 0` states) and `B_(t+1)` (for `b = 1` states), `e_t` the
  kernel's `exp(-h(t))`.
- **G5-op**: NODES45 at `chi = 60°`, `delta = 3/512`, `h = 2/512`, mask `{0}`, no pump; the eight node rates, and the origin's `K` and
  `Gamma` at `129 u` (section 1).

**The bars on the tier.**
- **Operator against carrier**, both on the kernel: section 2's corrected bounds at WC's counts. The kernel's own transcendentals
  (`l1_sincos`, `$a_exp`) give the same bits to both kinds for the same inputs; where the inputs differ, section 2's turn term carries
  them.
- **Operator against the banked value**, on the tier: section 2's bound plus the carrier-form row's own staked bar for that quantity
  (G1: `1e-12` on `rho_ss`, `5e-6` on the rent ratio, the integers equal, `2e-6` on `F(5)`, `F(10)`; G5: the record's lines, half a
  unit in the last printed figure), composed by the triangle inequality. On the referee the row stays as amendment 1 wrote it, with
  section 2's corrected bound.

## 4. The rows read on WC's beat-map columns, and whether the kernel carries each bar

WC builds `M` from three beats on the basis vectors (SPEC_WC amendment 1, `wc_fset`, `wc_flav`). Each entry carries the rounding of
one beat on a unit vector: per SPEC_WC amendment 1 WA4 (ii)'s derivation, a node rate carries about `2 sqrt 3 u = 3.5 u` absolute,
held there to `8 u = 8.9e-16` (measured off the grid `2.04 u`). The rows read on those columns, at `chi = 60°`, `delta = 3/512`,
`h = 2/512`:

| row | the bar | what the columns carry | carried |
|---|---|---|---|
| G5 N1: one node with `G < 1e-12`; smallest other `G = 3.5` at 6 nodes | as staked | the table's `g` bits (SPEC_WC amendment 1 WA4 (i)); no beat is read | yes, on the bits |
| G5 N2: the origin | **section 1**: `K` and `|Gamma|` at `6 u` (kind 0), `129 u` (kind 1) | `K <= 5.13 u` (kind 0), `128.2 u` (kind 1), derived | yes, as amended |
| G5: the eight node rates against the record's lines | half a unit in the fifth printed figure, `5e-8` absolute at `4.8895e-3` | `8 u = 8.9e-16` | yes, by `5.6e7` |
| G5 N3: smallest of the 35 over the `q = 0.05` mean, above `700` (read `3705.7`) | `> 700` | each rate `8 u`; the mean `1.3177e-6`, so `6.7e-10` relative | yes |
| G5 N4: `Gamma(0.1)/Gamma(0.05)` in `[15, 17]` per direction (read `15.977` to `16.010`) | `[15, 17]` | `6.7e-10` relative on each rate at `q = 0.05`, `4.2e-11` at `q = 0.1`; the ratio within `1.1e-8` absolute, against a margin of `0.977` | yes |
| G5 N5: spread over the three directions at `q = 0.05` below `2.1e-3` (read `6.94e-4`) | `< 2.1e-3` | `1.4e-9` absolute on the spread | yes |
| G5-op: the eight node rates against kind 0 | `2 sqrt 3 x 38 u = 1.462e-14` (section 2, WC's counts) | the two kinds' columns differ by the read and one turn after it | yes |
| G9: the nodes and N4 against the exact cubic | `max(1e-12 Gamma, 16 u beta)` (amendment 1) | `16 u beta` is about `1e-17` at these widths, below the columns' `2 u` (SPEC_WC amendment 1, section 11: above it at 70 of 616 off-grid state-points) | **no: G9 is read on the referee's walk**, as section 5 of the stake assigns it |

No other stake row is read on WC's beat-map columns. G1, G7's origin rows, R2, section 8's upkeep and campaign 139 are read from WC's
runs, not from columns. **G5's CORNERS rows** (states 0 and 1: rent below `1e-15`, `|rho_ss - 1| < 1e-14`) are **kind 0 runs**. At the
six grid angles the f64 dot `(n0 n0 + 0 0) + n2 n2` is exactly `1.0`, so in kind 0 a state at `f = n` stays at `n` in every bit through
`read_vec` and the pump, and the corner rows read `0` and `1` exactly. In kind 1, `B n` is not `n` in bits and the corner drifts (the
reviewer: `|rho - 1|` to `1.72e-14` off the grid); these rows are not read in kind 1.

## 5. G4 on lane R

**(d1) Which form is on the tier.** Lane R's `sxr_read(0, sigma2, h)` is the instrument's `Block::read` on Channel::A (SPEC_S1X
amendment 2, section 2's export table; `sxr_branch` is `kraus_period_vec`). It is not `one_read::kraus`. So, as on floors 1, 2, 3 and
5: **G4 on lane R through Channel::A is the instrument order, and reproducing MOVING-READ-1's record through it holds BY
CONSTRUCTION.** The evidence for one read on floor 4 is G0 (iii) (Channel::A on a plane site equals `kraus(P_on s_n, 2 e^-h - 1)`
within `1e-15`) and the operator-form row G4-op below.

**(d2) G4-op: `Gamma_1` and the three class rates through `one_read::kraus(P_on s_n, 2 e^-h - 1)`.** The bar is derived from
rounding, against the instrument's rates mode by mode, and against the banked value.
- **One application**, in the Frobenius norm, per unit `|rho|_F` (`|rho|_F <= 1` for a density matrix), at `n = 48`, `24` sites:
  - `kraus`'s `apply` is four `n x n` complex products and a sum. A product rounds by at most `gamma |A| |B|` entrywise,
    `gamma = sqrt 2 (n + 2) u = 70.7 u`, and `| |A| |B| |_F <= | |A| |_2 |B|_F`. With `|phi_i| = 24^(-1/2)`,
    `| |P| |_2 = (sum |phi_i|)^2 = 24`, and at `h = 2/512`, `| |K0| |_2 <= 1 + 24 c0 = 1.047`, `| |K1| |_2 <= s1 x 24 x 1.394 = 2.09`
    (`1.394` the norm of `|s_n|` for the diagonal axis). The `K0` term rounds by at most `2.09 gamma`, the `K1` term by `0.26 gamma`,
    the Kraus entries' own rounding adds `10 u` and the sum `u`: at most `177 u`.
  - `Block::read`'s Channel::A rounds by at most `4 u`: its contractions enter scaled by `c` (about `1/512`) and `2p` (about
    `1/256`), and the update `rho - c (P rho + rho P) + ...` rounds twice.
  - The walk, `rho_ij <- (B_i rho_ij) B_j^dag` with `B_q` unitary `2 x 2`, rounds by at most `16 u` per trajectory, `32 u` on the
    difference once the trajectories differ.

  So the two forms' states move apart by at most `E_R = 256 u = 2.84e-14` per period (`177 + 4 + 32 = 213`).
- **Propagation.** The exact walk is unitary and the exact read is a unital channel with Hermitian Kraus operators, so both are
  non-expansive in the Frobenius norm: `|rho_op(t) - rho_ins(t)|_F <= t E_R`, and `|dF_t| <= t E_R` (`|psi psi^dag|_F = 1`).
- **The fit and the Richardson combination** (`rate_fit` over `t = 64 .. 512`, `n = 449`, `w_t = (n t - sum t)/(n sum t^2 - (sum t)^2)`):
  `e_G = sum_t |w_t| t E_R / (F_t - t E_R)`, and `e_first = (4 e_G(h/2) + e_G(h)) / h`, computed per mode from the operator form's own
  series. Largest over the 1,296 modes: `7.751e-11` on the read class, `7.000e-11` on the untouched classes.
- **The rows.** G4-op `Gamma_1` against the instrument's, mode by mode, within `e_first` (measured at most `8.976e-14`, `1.16e-3` of
  it); against the banked `1.194707e-1`, within `e_first + 5e-8` (the stake's G4 bar; measured `1.197e-8`). The count `(Gamma, 0, 0)`
  on 1,296 of 1,296 through `kraus` reads the untouched classes against (d3)'s bar.
- **The tier.** Lane R, through `sxr_kread(sigma2, c0, s1)`, the read whose two Kraus weights the host writes from the referee's
  `kraus` expressions (SPEC_S1X amendment 5, in draft and in blind review when this was committed; `engine/kernel/SPEC_S1X_AMEND5.md` on `kernel/s1x-build` once frozen). Until it is certified,
  G4-op is read on the referee, and the stake's branch says which rows were read where.
- **Plant A2-P2**, the operator form's width `h (1 + 1e-6)`: `Gamma_1` moves at least `1.189e-7` on every mode, at least `1533.7`
  times its `e_first`, and above `5e-8 + e_first` against the banked value. A width off by `1e-9` moves `Gamma_1` about `1.2e-10`,
  `1.5` times `e_first`; `1e-6` is taken so that both rows convict.

**(d3) The two untouched classes, G4 and G6 (d).** The `3.543e-13` bar is `100 phi`, `phi = 3.543173e-15` the instrument's own G0
floor (`MOVING_READ1_STAKE.md`: "The floor `phi` is the largest residual of G0's reproductions. Every 'zero' bar is `100 phi`").
It is the campaign's bar, not derived from the arithmetic at `L = 12`: (d2)'s worst-case bound on the same rows is `7.000e-11`,
`198` times it. The record sits at `3.248e-13` (`0.917` of the bar) and the `kraus` read at `3.341e-13` (`0.943`).
- **On the referee** the row stays as frozen: `|Gamma| <= 3.543e-13`.
- **On the kernel** the row reads `|Gamma| <= 3.543e-13 + e_row`, with `e_row` the kernel-against-instrument bound of SPEC_S1X
  amendment 4 (`D_F(t) = 1.4e-14 t`, XR2 (b)'s bar, through `rate_fit`'s weights and the Richardson combination), computed per mode
  from the kernel's own series and printed beside the row with the bare ratio to `3.543e-13`. The lane's own record rows (class R)
  read the same way.
- **In plain words:** for the untouched classes `F_t` is about `1`, so `e_row = 5 x 1.4e-14 x sum_t |w_t| t / h = 3.448e-11`
  (`sum_t |w_t| t = 1.924`), **`97.3` times the campaign's bar**. On the kernel the row's power is set by `e_row`, not by
  `3.543e-13`.
- **Plant A2-P3**, an untouched class's rate lifted by twice the allowance. On the referee, twice the bare bar
  (`+7.086e-13`): the count `(Gamma, 0, 0)` reads 0 of 1,296, and the row reads at least `2 x 3.543e-13 - 3.248e-13 = 3.838e-13`,
  above the bar. On the kernel, twice `3.543e-13 + e_row` at the mode where `e_row` is largest (`2 x 3.484e-11 = 6.967e-11`): with
  the instrument's residues it lands at `1.99` times the allowance, and the count reads 0 of 1,296.

**The which-form table, as amended:**

| row of the stake | the form that reads it | on which tier |
|---|---|---|
| G1, G5 (floors 1 and 5's headline numbers), G5's N2 at `6 u`, G5's CORNERS rows | `apply_flavour` (instrument order) | WC kind 0 |
| G1-op, G5-op, G5-op's origin at `129 u` | `bloch` on the flavour vector | WC kind 1 (SPEC_WC amendment 2) |
| G2, G3, G7's `p` edges, G2's offset-1 identity, G3's A4 (EXACT) | `apply_sector` (instrument order) | TS kind 0 |
| G2-op, G3-op, G7-op | `bloch` around section 3's map | TS kind 1 |
| G9 (the nodes and N4) | `bloch_minus_identity` (`beta = 1.0 - e`) | the referee's walk |
| G3's CPT identity, G6 (c), the dilated walk | `one_read::dilation` and `reduce` | TS kind 4 |
| G4, G6 (d) (AS1 through the instrument) | `Block::read`, Channel::A (instrument order) | lane R, `sxr_read` |
| G4-op (`Gamma_1` and the class rates through `kraus`) | `kraus(P_on s_n, 2 e^-h - 1)`, `apply` | lane R, `sxr_kread` (SPEC_S1X amendment 5); the referee until certified |
| G0 | all of them against `bloch` and `read_matrix`; (iii) Channel::A against `kraus` | the referee |

## 6. Plants

A plant **fails** if its row stays green, and the run is then FAULT.

| plant | row | the failing outcome it must produce (landed on the referee) | nonzero in |
|---|---|---|---|
| A2-P1 the kept term `n_q d` of `read_vec` shrunk by `2^-48`: `n_q (d (1.0 - 2^-48))` | G5 N2, kind 0, `K` and `Gamma` | `K = 7.166e-15`, `10.76` times `6 u`, at the record's point; at least `10.51` times off the grid; `Gamma` the same | state 0 of NODES45 at every axis and width |
| A2-P5 the same term grown by `2^-48`: `n_q (d (1.0 + 2^-48))` | G5 N2, kind 0, through `K` | `K` at `10.36` to `10.87` times `6 u`; `Gamma` reads `1.556e-60` (the bracket's end) and stays green, which shows what `K` adds | the same |
| A2-P4 kind 1's `B` multiplied by `(1 + 2^-45)` entry by entry (largest planted entry `0.999999555`) | G5-op N2, kind 1, through `K` | `K` at `3.95` to `3.99` times `129 u`; `Gamma` reads the bracket's end | the same, in kind 1 |
| A2-P2 the operator form's width `h (1 + 1e-6)` | G4-op | `Gamma_1` moves at least `1.189e-7`, `1533.7` times its bound, and is red against the banked value | the read class on every mode |
| A2-P3 an untouched class lifted by twice the allowance | G4's and G6 (d)'s untouched-class row and the 1,296 count | referee (twice `3.543e-13`): 0 of 1,296; kernel (twice `3.543e-13 + e_row`): `1.99` times the allowance, 0 of 1,296 | the first untouched class of every mode |

The kind 1 rows of G1-op and the node rates of G5-op keep amendment 1's A1-P3 (a width off by `1e-9` in the operator form only),
whose landings exceed section 2's corrected bounds (section 2). A width leaves the origin's kept eigenvalue at `1`, so A1-P3 does not
reach N2; A2-P4 does.

## 7. Disclosure

- **Amendment 1's bounds were derived with a missing term**: the rounding of the turns, the pump and the travel on two trajectories
  that differ. The WC amendment 2 reviewer found it (review S1). Every measured difference was already known when it was found, at most
  `1.3e-4` of the old bound; section 2 gives the corrected bounds and the ratios.
- **SPEC_WC amendment 1's WA4 (iii)** reads the origin's rate through `slowest_rate` alone and has the same blind side where `mu > 0`.
  Its fix is carried in SPEC_WC amendment 2: WA4 (iii) reads `K` beside `slowest_rate` at section 1's bars, and its FLAV clause is read
  in kind 0 only.
- REFEREE_G1_G5's operator-form `1.556e-60` at the origin is the bracket's end at `mu = +1.111e-16`, not a zero.
- The G4 numbers of `amend2_g4.txt` were computed for this amendment at AS1's own point on the referee, as REFEREE_G1_G5's were. No
  tier has read floor 4 for ONE-READ-1.
- **A kernel value for floor 4's untouched classes was seen before this commit.** Lane R's own gate XR3 (1), under SPEC_S1X
  amendment 4 (`193f9142` on `kernel/s1x-build`, committed before that value existed), read MOVING-READ-1's AS1 at `L = 12` on the
  WebAssembly kernel through Channel::A (`2ff393f3`): `Gamma_1` in `[1.194707e-1, 1.194707e-1]` on 1,296 of 1,296 modes; the
  untouched classes at most `4.579e-13`, which is `1.292` times the bare `3.543e-13` (1,289 of 1,296 under the bare bar) and
  `0.0131` of the allowance `3.484e-11` (1,296 of 1,296), and `0.0336` of campaign 131's rounding model `z_R = 5 n eps / h =
  1.3642e-11` (`n = 48`). So (d3)'s kernel rule is adopted in this stake after that value was seen; the lane's rule, which it copies,
  was committed before it. The bare ratio is printed beside the row in every read.

misfits: M-PLANT-OBS (every plant's landing is computed on the referee, `one_read1/amend2_origin.txt` and `amend2_g4.txt`, on the
carrier of record, before this amendment's commit; A2-P3's kernel landing is arithmetic on those rates and the derived `e_row`),
M-PLANT-SECTOR (each plant's nonzero states named in its row), M-SPINE-UNREAD (contacted: no spine statement is read or tested here;
the rows amended are rounding bars on carrier arithmetic and the tier each form reads on).

witness: read_axis (Read: the kept axis is fixed by every member; N2's `K` is the kept eigenvalue's departure from `1`, a rounding of
that fixed vector)
witness: origin_no_turn (Forced: the origin does not turn; at `g = 0` every turn of the beat map is exact, and the read alone is left)
