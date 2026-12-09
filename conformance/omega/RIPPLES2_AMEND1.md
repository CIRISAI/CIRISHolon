# RIPPLES-2 amendment 1: the carrier's readouts, `s_*` as C-7's input, and the production protocol, bound before any gate or read

Committed alone, 2026-12-09, on branch `omega/ripples-reads` (from `kernel/ripples-lanes` at `4978dce7`), after RIPPLES-2's freeze
(`f623eba8`), the lanes' rulings 1 to 4, and lane D's certification with the device, letter (a) (`SPEC_S1X_AMEND7.md`;
`S1X_RESULTS.md`). Before any gate of RIPPLES-2 is run and before any read. Its draft (`a3aec961`) had one blind review
(`RIPPLES2_AMEND1_REVIEW.md`, `f6ff2d81`, FREEZE AFTER FIXES); every must-fix and should-fix is applied here in one pass.
FROZEN 2026-12-09.

RIPPLES-2 prints a carrier table (its line L, "On the carrier", **[arithmetic, continuum forms]**) and holds the referee to it
within `2e-3` (G-LADDER) and `0.03` (G-ISO, W-SHARP's `g_4`), but it does not write the three readouts' formulas. Amendment 7
leaves them to the host ("the harmonics over the period, the field slope, `g_4` and every slope are host arithmetic"). This
amendment binds them as the formulas that reproduce the stake's own printed table, binds the host's procedures, and reads
G-LADDER's third clause as its bar is derived (item 1; the one reading this amendment makes of a gate). **No branch, edge, bar,
carrier, read set or prediction moves.**

## What was already seen

- The lanes' certification numbers (`S1X_RESULTS.md`): XD6 green on 13,897 records, 13,701 bit for bit and 196 refused by both;
  lane D's plants caught under ruling 4.
- The drafter's arithmetic in scratch (`python3`, outside the repository) on the stake's own carrier table: the continuum window
  forms (`2.7`), `N_W` as amendment 7 section 3.4 gives it, tiers `1 .. 5` of `J = 6`, the read period's 65 momenta, the `32 x 32`
  octant rule, at the stake's constant ladder (`q_j = 1`) and planted ladder (`q_j = 3^(-0.5 j)`). These are window shapes on
  planted ladders, the table's own inputs; no `p_j` of the walk enters them. The candidate formulas and what each gives:

  | window, ladder | field slope: endpoints / least squares (64 points) | carrier `A_1`: raw / detrended by the endpoint slope | printed |
  |---|---|---|---|
  | W-SHARP, `s = 0` | `0.0541` / `-0.5070` | `0.2783` / `0.2959` | `0.054`, `0.278` |
  | W-SHARP, `s = 0.5` | `0.5200` / `0.0976` | `0.1211` / `0.2500` | `0.520`, `0.121` |
  | W-GAUSS, `s = 0` | `-0.0030` / `-0.3245` | `0.1849` / `0.1839` | `-0.003`, `0.1849` |
  | W-GAUSS, `s = 0.5` | `0.4914` / `0.2653` | `0.0625` / `0.1366` | `0.491`, `0.062` |
  | W-POISSON, `s = 0` | `-0.0006` / `-0.0460` | `0.0266` / `0.0264` | `-0.001`, `0.0266` |
  | W-POISSON, `s = 0.5` | `0.4973` / `0.4771` | `0.1636` / `0.0157` | `0.497`, `0.164` |
  | W-ROOT, `s = 0` | `1.1732` / `1.1838` | `0.3970` / `0.0478` | `1.17`, `0.397` |
  | W-ROOT, `s = 0.5` | `1.2870` / `1.2937` | `0.4325` / `0.0405` | `1.29`, `0.43` |
  | W-TOPHAT, `s = 0` | `-0.0000` / `-0.3759` | `0.9294` / `0.9294` | `0.000`, `0.929` |
  | W-TOPHAT, `s = 0.5` | `0.4998` / `0.1866` | `0.7316` / `0.8014` | `0.500`, `0.732` |

  W-SHARP's `g_4` at `s = 0`: the mean over the 64 period points of the pointwise `(3/2) (Delta^2_(100) - Delta^2_(111)) /
  Delta^2_mean` gives `3.0448`; the ratio of the period means gives `2.8984`, a regression on `sum n_i^4 - 3/5` over the 1024
  directions `1.27`. The printed value is `3.04`, with G-ISO's bar `0.03`.
- The blind review's scratch recomputation on the continuum and lattice forms (`RIPPLES2_AMEND1_REVIEW.md`), which found that
  three W-ROOT entries, printed to two places, sit off the continuum readouts by more than `2e-3`: slope `s = 0` `1.17` against
  `1.17325`; slope `s = 0.5` `1.29` against `1.28705`; `A_1` `s = 0.5` `0.43` against `0.43246` (lattice `1.17384`, `1.28759`,
  `0.43262`). That is why item 1 reads G-LADDER's third clause as its bar is derived. It also found W-SHARP's `g_4` at the planted
  `s_pl = 0.5` ladder (`1.371`).
- The certified pins `engine/kernel/pinsd.json` (`6f7aa294...`, committed at lane D's certification) hold in hexadecimal the
  `j = 1` `d-sum` record (base 3, rule 0, a single block, from which `p_1 = 1 - O0`) and the `pctl` exports (`p_1^ctl`,
  `p_2^ctl`, `p_3^ctl`). The drafter did not decode them, and no binding here depends on them.
- No staked read of RIPPLES-2 was taken: no `p_j` of the walk or `p^ctl` was formed by this line, no draw, no lane spectrum, no lane
  `A_1` or `g_4`.

## 1. The carrier's readouts

On the read period `k_i = (1.0 / 27.0) * 3.0^(i / 64)` (the host's `f64`, `powf`), `i = 0 .. 64`, with `Delta^2_mean(k_i)` the
bound tree over the `32 x 32` octant rule's 1024 directions (`ripples_c::direction(Kernel, 32, 32, d)`, in index order) of lane
D's `spec` output, divided by `1024`, for every window and both forms (only on the continuum form is an isotropic window
independent of direction); `(111)` is `1.0 / sqrt(3.0)` on each axis:

- **The field slope** is `ln(Delta^2_mean(k_64) / Delta^2_mean(k_0)) / ln 3`, the endpoints of the period (the stake's "the end
  point is the next period's start, for the slope only").
- **The carrier's `A_1`** is `2 |sum_(i < 64) Delta^2_mean(k_i) e^(-2 pi i i / 64)| / sum_(i < 64) Delta^2_mean(k_i)`, the raw first
  harmonic over the period's 64 points.
- **`g_4`** is the mean over `i < 64` of `(3/2) (Delta^2_(100)(k_i) - Delta^2_(111)(k_i)) / Delta^2_mean(k_i)`, `(111)` the unit
  diagonal.

On the continuum forms these round to every printed figure of the table, and each listed alternative misses at least one figure
(W-SHARP: least-squares slope `-0.507`, detrended `A_1` `0.296`, ratio-of-means `g_4` `2.898`). **G-LADDER's third clause is read
in two parts, as its bar is derived** ("the lattice block against the continuum form"): (a) the referee's continuum readouts,
rounded to the printed figures, equal the table; (b) the referee's lattice readouts lie within `2e-3` of its continuum readouts.
Read literally against the two-place figures, the clause is red unplanted on W-ROOT by `2.4e-3` to `3.8e-3`, whatever the lane
does. G-LADDER-P still convicts: tier 3 at side `3^4` moves the readouts by at least `0.026` (`A_1`) and `0.08` (slope).
G-ISO's printed clause compares the referee's `g_4` with `3.04` within `0.03`. The sums over `i` are host arithmetic in `f64` in
index order. RIPPLES-1's `g_4` (amendment 7, 2.6) is the ratio of period sums and RIPPLES-2's the period mean of the pointwise
ratio; on this carrier they give `2.898` and `3.045`, and neither decides a branch. **The read's forms:** its field slope and
carrier `A_1` on the lattice form (amendment 7, 3.4), its `g_4` on the continuum form (as G-ISO); the other forms printed.

## 2. The transfer and C-7's slope

- **T-GEOMETRIC** (`|s_4| <= |s_3| / 2`): `s_*` is the forced bound, printed as `4.7e-27` (`a = 1`) and `8.7e-27` (`a = 3.53`).
  C-7 takes `s = +0.0`: for `|s_*| <= 8.7e-27`, `3.0 - s_*` rounds to `3.0` in `f64`, so the Mellin terms are those of `s_*`
  exactly.
- **Otherwise**: `s_* = 4 s_4 / j*` at each width (`j* = 56.86`, `56.28`), and C-7 takes that `s` at each width.
- **Line L(W)** is decided at both widths; its branch is the first row of the stake's table that applies at either width. With
  G-BOUND green, `|s_*| <= 5.7e-3` at both widths, no ripple branch flips within `|s| <= 0.169`, and BUILT-TILTED cannot fire, so
  both widths give one branch; the rule names the order only. `j*` is `ln K1 / ln 3` in `f64` from G-H1's `K1` at each width.

## 3. Gates, named

- **G-LADDER**: the lane's `spec` (lattice form) at the 65 period momenta, the 1024 directions, `J = 6`, `q_j = 3^(-s_pl j)` for
  `s_pl` in `{0, 0.5}`; "the referee's exact evaluation" is `ripples_d::spec` in platform mode (`walkc::Platform`, Rust's
  `sin`, `exp`) at the same inputs, `1e-10` relative per momentum and direction, an independent check (the kernel-mode replay of
  item 5 is the bit check); the readouts by item 1's two parts.
- **G-ISO**: lane D's `spec` in its continuum form only (ruling 1, item 3), every window, at the table's ladder `q_j = 1`, `g_4`
  by item 1; `ladpt` serves G-WIN. The read's `g_4` at the walk's `q_j` is printed, deciding nothing.
- **G-DRAW**: per tier `j` and `J` (`J = 5` and `6`), the `n_j = 64 x 3^(3 (J - j))` draws of `fn 4` (64 realisations, every block), the count of
  `o = 1` summed in integers, against `p_j` (the lane's bits) within `5 sqrt(p_j (1 - p_j) / n_j)`.
- **G-CAUSAL**: the lane's control call carries tiers `1` to `5` with the control's `q_j` (`q_3`, `q_4`, `q_5` read as `0`); its
  closed form is the referee's `spec` with tiers `1` and `2` only, at the period's two ends, `1e-10` relative.
- **`q_j`** for the read is `p_j (1 - p_j)` formed by the host in `f64` from the lane's `p_j` bits; the control's from `sxd_pctl`.
- **The plants** are the stake's and ruling 1's, each on lane D at the stake's carrier, each nonzero in its stated sector (G-BOUND-P
  at tiers 4 and 5, G-CAUSAL-P at tier 3, G-LADDER-P at tier 3, G-DRAW-P at tier 1); this amendment moves none.
- **`J = 5`** reads tiers `1 .. 4` on the same read period; it repeats the slope reads, and "checks the fields" is G-DRAW and
  G-CONE's key check at `J = 5`; its field readouts are printed.
- **The order of step 6** (amendment 7 section 10): (i) G-H1, G-A1, G-KERNEL, G-MOVER, G-WIN, G-ISO, G-LADDER and G-CONE's
  read-frame and key clauses, each with its plant (no walk `p_j` enters them); (ii) lane D's `dsum` outputs (rule 0, base 3,
  `j = 1 .. 5`) and `sxd_pctl(1, 3)`, `(4, 9)`, `(6, 27)` as raw bits, committed alone; (iii) G-BOUND, G-DRAW, G-CAUSAL, G-CONE's
  weight clause and G-BIT, each with its plant, on those committed bits; (iv) the remaining read outputs committed alone; (v) the
  host run once.

## 4. Line A-SIZE

A-SIZE takes A-RED if G-A1 or its plant fails. Otherwise it takes OWED whatever `p_5` reads, because three of SIZED's conditions
fail on the record whatever any run of this stake reads: no named size `u` stands on line A-TILT (P-CLOCK is killed there;
P-SIZE names `u`'s form, not its value); P-SURVIVE is owed; no turned history on the record gives the pivot tier's read frame
(P-TRIPLE is a premise; the local process is step 10's campaign). Printed: `p_5`; under P-SIZE, `u = sqrt(A_s ln 3 / (p_5 (1 -
p_5)))`; under P-CLOCK, `n_r = 1 / (2 u)` from that `u`; no `A_s` under P-CLOCK.

## 5. The production protocol

- **The lane.** Every staked read of RIPPLES-2 runs on lane D (and lane C's C-7 and `ladpt`) on the certified kernel
  (`60a46681...`): the largest, `fn 4`'s draws, is `64 x sum_j 3^(3 (6 - j)) = 953,650,368` keys at `J = 6`. The device enters
  through G-BIT and G-BIT-P as staked.
- **The replay.** Every kernel call is replayed on the Rust referee in kernel mode (`walkc::eval_d`, `eval_c`, and
  `ripples_d::coherent`, `p_ctl`), output for output, in bits, before any row is formed from it. **One difference voids the
  run** (amendment 7 section 5): no staked read is taken from it, every gate and line that uses it is RED, and the difference is
  recorded.
- **The record.** The lane's outputs for every staked read, as hexadecimal bits with the kernel's digest and a `SHA256SUMS`, are
  written under `conformance/omega/ripples2_runs/reads/` and committed alone before the host reads them (amendment 7 section 10).

## The record after this amendment

| item | frozen | after amendment 1 |
|---|---|---|
| field slope, carrier `A_1`, `g_4` | printed, unwritten | the formulas that round to the printed table; G-LADDER's third clause read in two parts, as its bar is derived |
| `s_*` into C-7 | "at `s_*`" | `+0.0` under T-GEOMETRIC; `4 s_4 / j*` otherwise; both widths |
| G-LADDER, G-ISO, G-DRAW, G-CAUSAL | as staked | the referee route and the counts named |
| A-SIZE | A-RED, SIZED or OWED | A-RED on a red G-A1; else OWED, three SIZED conditions failing on the record; `p_5` and `u` printed |
| step 6's order, production | amendment 7 | gates without `p_j`; raw `p_j`, `p^ctl` committed alone; the gates on them; the reads; the kernel, every call replayed in full; one difference voids the run |
| branches, edges, bars, read set, predictions | as frozen | as frozen |

witness: span_frame (the carrier's spectrum is the leak of the frame's move set, read per tier)
witness: beat_axes_alike (G-ISO's `g_4` reads the isotropy of the continuum forms)
witness: mixture_split (the ladder lives in the spread of the means, which the readouts sum)
witness: none (items 1 to 5 are host arithmetic and the run's protocol; no Lean statement names a readout or a replay)

misfits: M-REFEREE-FIT-FORM (the readouts are fixed here, from the stake's own printed table, before any read),
M-BAR-FROM-THE-READ (the bars are the stake's; the formulas are chosen by the printed table at the stake's planted ladders, never
by a read), M-PLANT-OBS (every plant of RIPPLES-2 fires on lane D, the carrier of record, unchanged), M-PLANT-SECTOR (each plant
keeps its stake's sector), M-CONTROL-CANNOT-FAIL (each plant's failing outcome is the stake's), M-DEVICE-CLASS (the device is held
to the kernel's bits by G-BIT), M-PROVENANCE-OVERREACH (the table above is scratch arithmetic on window shapes; no run of the walk
is cited), M-FIRST-VIOLATION-ONLY (every red row is printed), M-OPTIMUM-AS-VALUE (five windows and two widths are read, each line
reported with its count), M-VOLUME-SCALE (contacted by "lattice": the lattice forms are amendment 7's at the stake's boxes,
`J = 5` and `6`; no box is added or widened, and `p_j` does not depend on the box), M-HOMOG (contacted by "local process": that names step 10's campaign;
the tier grids' homogeneity is the stake's own M-HOMOG line, unchanged).
