# RIPPLES-1 amendment 3: the host's procedures and the production protocol, bound before any gate or read

Committed alone, 2026-12-09, on branch `omega/ripples-reads` (from `kernel/ripples-lanes` at `4978dce7`), after RIPPLES-1's freeze
(`0eaaf168`), its amendments 1 (`24a51c74`) and 2 (`2a15538a`), the lanes' rulings 1 to 4, and lane C's certification with the
device, letter (a) (`SPEC_S1X_AMEND7.md`; `S1X_RESULTS.md`). Before any gate of RIPPLES-1 is run and before any read. Its draft
(`81a43050`) had one blind review (`RIPPLES1_AMEND3_REVIEW.md`, `67dca8e1`, FREEZE AFTER FIXES); every must-fix and should-fix
is applied here in one pass. FROZEN 2026-12-09.

RIPPLES-1 and `SPEC_S1X_AMEND7.md` bind the lane, the read set, every gate's bar and every branch. They leave the host a set
of procedures: which box and window carry a decided slope, how line T's form is fitted, which reads a line decides on, the
estimator of `alpha_s`, three gate edges, the input of one gate route, and how the lane's production runs are checked. This
amendment binds each one, from the stake's own text, before any number it governs exists. **No branch, edge, bar, carrier, read
set or prediction moves.**

## What was already seen

- The lanes' certification numbers (`S1X_RESULTS.md`, `engine/kernel/ripples_runs/`): XC6 green on 144,052 records with 0
  differing; XD6 green on 13,897 records; every contract plant caught.
- Timings at a point off every staked read (scratch, through the scheduler and the device lock): lane C's `bsum` on C1's
  quasi-energy summand on the beat at `L = 2046`, `Delta = (9, 0, 0)`, `b = 10`. The device ran `6.7e7` summands in `2.67 s`
  (`2.5e7` per second); the kernel `1.65e6` per second on one thread; the Rust referee in kernel mode `3.0e6` per second on
  one thread (the timing tool, `engine/crates/holon-kernel-ref/examples/ripples_reftime.rs`, was scratch, never committed, and is
  removed). Two block sums were printed in passing (`4.82` and `1.08e-3`, blocks 0 and 199 of that off-point carrier). No
  `P_O(k)` was formed at any `L`, `k` or state RIPPLES-1 stakes.
- The device unit `sxc` rebuilt from the certified kernel (`60a46681...`) in this line's scratch: leaves `5b5faeb1...` equal to
  the certified; PTX `a4979682...` against the certified `364f20c5...`, equal line for line once nvcc's internal-linkage name hash
  (`_INTERNAL_<8 hex>_`, a hash of the build directory) is normalised (`5f322d18...` on both).
- The blind review of this amendment, with its off-point checks of line T's form at `k_lo = 0.02, 0.1, 0.2, 0.3`.
- RIPPLES-2's carrier table reproduced from the continuum forms at its constant and planted ladders (RIPPLES-2 amendment 1).
- No staked read of RIPPLES-1: no `P_O(k)` of any candidate, no `eps_j` of the walk, no slab variance, no capacity, no `A_1`
  or `g_4` from the lane.

## 1. The decided slope of a density read

A density read is one candidate on one density, one carrier and, for C2, one width: C1 on `n` and on `E`, on the frame and on
the beat; C2 on `n` and on `E`, on the frame and on the beat, at `a = 1` (`T = 0.14112`) and at `a = 3.53` (`T = 0.26514`).
For each:

- `s_d = log2(Delta^2(2 m d) / Delta^2(m d))`, `Delta^2 = k^3 P_O(k) / (2 pi^2)`, `k = |k|` of the lattice momentum
  `(2 pi / L) m d`; `s` is the mean of `s_d` over the three `d`; the spread over `d` is printed.
- **The decided slope is `s` in `W_R` (`m = L/256`) at `L = 2048`.** `e_L = |s_(W_R)(2048) - s_(W_R)(1024)|` and
  `e_W = |s_(W_S)(2048) - s_(W_R)(2048)|`, as the stake writes them; every window's `s` at `L = 512` and `1024` is printed.
- The host's arithmetic is Rust's `f64` (`log2`, `ln`, `sqrt` of the platform), on the lane's `P_O` bits.

## 2. Line T on a density: the fit

The four windows are `W_R`, `W_S`, `m = L/64`, `m = L/32`, at `L = 2048`, each with its slope `s_i` (item 1). A two-point
slope `s_d = log2(Delta^2(2k) / Delta^2(k))` is exactly the mean of the local slope `s(k')` over `ln k'` from `k` to `2k`. So the
staked form `s(k) = s_0 + p / ln(1/k) + r k^2` is evaluated as the slope is, its exact mean across each two-point slope, averaged
over `d`: with `k_(i,d) = (2 pi / L) m_i |d|` the lower momentum of `s_d` and `U_(i,d) = ln(1 / k_(i,d))`,

`s_i = s_0 + p x_i + r y_i`, `x_i = mean_d ln(U_(i,d) / (U_(i,d) - ln 2)) / ln 2`, `y_i = mean_d 3 k_(i,d)^2 / (2 ln 2)`.

- **The fit:** the unweighted least-squares solution of these four equations in `(s_0, p, r)`, by Householder QR in `f64`.
- **The residual:** `max_i |s_i - (s_0 + p x_i + r y_i)|`, against the stake's bar `e_L + e_W` (item 1). T-READ or T-UNREAD as
  staked.
- **The transfer:** `s_* = s_0 + p / ln(1/k*) + r k*^2` at amendment 1's `k* = 7.459e-28` per cell (`a = 1`) and `1.401e-27`
  (`a = 3.53`). C2 is transferred at its own width's `k*`; C1, which has no width, at both, each its own read.
- **The horizon term's sign** printed is the sign of `p`.
- **Under T-UNREAD** the read has no transferred slope, and it decides no branch of lines F and P: it is NOT READ there, as the
  stake's "the tilt is owed to a staked form by amendment" leaves it. Its untransferred `s` (`W_R`, `L = 2048`; minus `4` on
  line P) is printed beside it, deciding nothing.

## 3. Which reads decide lines F and P

- **Line P's reads** are the density reads of item 1 (C1 at both pivots, C2 at its own), each with the Poisson map applied to
  its transferred slope, **`s_zeta = s_* - 4`** (the stake's `s_P = s_rho - 4`; `s_*` from item 2), its `e_L + e_W`, and the hit
  band `w = 0.0084 + e_L + e_W`. NOT READ is decided on that `s_zeta` against the edges `|s| = 0.50` and the hit band's two
  edges `-0.0351 +- w`.
- **Line F's reads** are C6's (item 4) and C7's (`s = +1` exactly, a closed form with no read error).
- **The stake's seven reads, each decided over its sub-reads.** The stake counts seven reads ("C1 and C2 on two densities on
  line P, C3 as theirs, C6 and C7 on line F"). The sub-reads of a read are: for a density, the frame and the beat, and the two
  widths (C2's temperature; C1's pivot); for C6, its 48 series (item 4); C7 has one. Each sub-read that is not NOT READ takes the
  first of HIT, HIT-EXCLUDED, ZERO, NONE whose condition it meets. **The read takes the row, of those its sub-reads took, that
  comes last in that order** (its least favourable sub-read decides); it is UNREAD if every sub-read is NOT READ. So a read hits
  only when every one of its sub-reads hits, and the trials counted stay the stake's seven.
- **The line's branch** is the first row of the stake's table that applies: **RED** if a gate of the line is red, or a call it
  uses is void (item 9); else HIT if one of its uncapped reads took HIT; else HIT-EXCLUDED if one took it; else ZERO if one took
  it; else UNREAD if every uncapped read is UNREAD; else NONE. A HIT, HIT-EXCLUDED or ZERO is printed with the count of reads on
  its line, seven across both lines (M-OPTIMUM-AS-VALUE), and every sub-read's row is printed.
- C0 to C3 on line F and C3's sharp-window reading on line P decide no branch, as staked; their values are printed.

## 4. C6: line T in tiers, G-R6-FIX, and line F

`eps_j` is read at `j = 1 .. 6`, both `kappa`, the three `d` and the four windows of line R (W-SHARP, W-GAUSS, W-POISSON,
W-ROOT), on the beat: 24 series. With `g` LIN (`eps`) and KRAUS (`eps (2 - eps)`), 48 series of `s_j`, `j = 1 .. 5`.

- **G-R6-FIX** holds on every one of the 24 series (both contraction clauses); a red series turns the gate red.
- **Line T for C6 is decided once:** **T-GEOMETRIC** when `|s_5| <= |s_4| / 2` on every one of the 48 series; otherwise
  **T-HARMONIC**, and then every series transfers as `5 s_5 / j*` at both widths (`j* = 56.86`, `56.28`), all printed. A series
  with some `eps_j <= 0` or a non-finite `s_j` is printed and is NOT READ.
- **Line F for C6:** each of the 48 series is a sub-read (item 3). Under T-GEOMETRIC its transferred slope is the forced bound,
  printed as `1.9e-27`; under T-HARMONIC it is `5 s_5 / j*` at each width. **Under either branch its `e`, in place of
  `e_L + e_W` as the stake's bars state, is its own `|s_5|`.** A C6 series meets HIT only with R-ALLOWED for its window at factor
  3 and line I ADIABATIC; it meets HIT-EXCLUDED, as staked, with line I EXCLUDED or with R-EXCLUDED at factor 3 for every staked
  window.

## 5. Line R

`A_1` per window at factors 3 and 9 from C-7 (amendment 2's grid), against `0.0034` and `0.0037`, decides R-ALLOWED or
R-EXCLUDED; `A_2` (at `2 omega`) is printed; factor 6's `A_1` is printed against `0.0029`. W-SHARP's `A_1` that decides is the `2e4`-direction rule's (`100 x 200`); the `8e4` rule's and the difference
are printed. **A-CUBIC(W)** fires when `|g_4| > 1e-12` at any of `J - j* = 1 .. 5`; **A-ISOTROPIC(W)** when every one is at most
`1e-12`.

## 6. `alpha_s` and G0-P3

`alpha_s` is the least-squares slope of `ln Var(R)` on `ln R` over `R` in `{4, 8, 16, 32, 64}` at `L = 512`; `L = 256` is
printed. G0-P3 reads C1's count density on the frame: the sharp window's `alpha_s` against the smooth window's; the plant FAILS
if the two agree within `0.5`.

## 7. Three gate edges and one gate's input

- **G-PAULI:** every `P_O(k)` the lane computes for a state `0` to `5` (state `6` is G-PAULI-P) lies in
  `[-1e-12 (2 ||V||^2), 2 ||V||^2 (1 + 1e-12)]`, `||V||^2 = 1` for `n` and `pi^2` for `E`.
- **G-SUM:** the filled band (state 2, cone rule 0) on the frame and on the beat, at `L = 64`; `C_00 = (1/L^3)` times the bound
  tree over `q` of `P- = I - P+` from fn 1 (cone rule 0); the two sides `(1/L^3) sum_k P_n(k)` (the bound tree over `k` of the
  lane's `P_n` bits) and `Tr C_00 - Tr C_00^2` agree within `1e-12` absolute (both are of order `1`). G-SUM-P on the frame, its
`skip0` on the `P_n` side only (not on `C_00`).
- **G-C0's** EXACT clause (`P_n = 0.42` within `1e-12` relative) is read at every momentum the gate computes. **G-PAULI** on the
  read set is evaluated on the committed read bits (item 9), before any slope is formed.
- **G-C0:** state 0 on the frame (the summand reads no band: `C = p I`), the count vertex, every `L` in `{512, 1024, 2048}`, `m`
  in `{L/256, L/128}` and their doubles, three `d`. **G-AN-SUM:** state 5 on the frame, at every momentum of line P's read set
  (`m` in `{L/256, L/128, L/64, L/32, L/16}`, three `d`), every `L`. **G-AN:** fn 4 at the same momenta.
- **G-C6's smooth-window input:** the cube `A_j(k) = b^3 W(b |q~(k)|)`, `W = sqrt(|W|^2)`, `|q~|^2 = sum_a 4 sin^2(k_a / 2)`, at
  every lattice `k` of `L = 729`, is formed as bits by the referee in kernel mode (`ripples_c::w2_iso`, `walkc::Kernel`), whose
  smooth-window leaf equals the lane's in bits on XC1's c-r6 pins. Amendment 7 section 0's list of constants handed as bits
  holds no cube; this binds it. G-C6's smooth clause then tests the lane's transform, as section 2.5 states. The lane takes the inverse transform and the forward one
  (`sxc_line` over the cube's lines, axis 0, then 1, then 2, as `fft3_cube`), and `P(k) = sum_j sigma_j^2 |T_j(k)|^2 / b^3` is host
  arithmetic on the lane's bits.

## 8. Where each plant is run

Each plant keeps its stake's carrier and sector, and the carrier is nonzero in that sector at the box named here (G0-P1's
`|s - 3| = 0.370` and `0.401` hold at every `L`). A plant whose gate sweeps `L` is run over its gate's rows at `L = 512`, the
smallest read box: G0-P1, G-AN-P, G-AN-SUM-P, G-PAULI-P (state 6 at `m = L/256`, three `d`). G-SUM-P runs at G-SUM's `L = 64` on
the frame. G-FS-P at G-FS's `L = 256`. G-R6-FIX-P runs carrier 3 at both `kappa`, every window, `j = 1 .. 6`; it convicts when
G-R6-FIX is red on any series. Every red row of a planted gate is printed.

## 9. The production protocol

- **The lane for each sum.** Lane C's `bsum` records with `b = 10` run on the device unit `sxc` built from the certified kernel
  (leaves `5b5faeb1...`, PTX equal to the certified one up to nvcc's path hash, as above). Before G-BIT, XC6 is re-run on that
  rebuilt unit and must be green (its PTX digest moved with the build path); G-BIT green with G-BIT-P caught before any device
  output is a read. The block sums are combined by the kernel's `sxc_pairsum` over aligned groups (amendment 7
  section 1's split). Calls too small for the device (the exports, `fn 1`, `fn 4`, C-7, `nest`, `bvar`, the cube's lines) run on
  the kernel.
- **The replay.** Every call is replayed on the Rust referee in kernel mode (`walkc::eval_c` and the export functions) before any
  row is formed from it: every record of every device and kernel call, output for output, in bits. **One difference voids the
  run** (SPEC_S1X section 9): no staked read is taken from it, every gate and line that uses it is RED, and the difference is
  recorded.
- **The audit** of amendment 7 section 5 stands beside the replay: every device record `r = s0 + 1009 i` is recomputed on the
  kernel, with `s0` the FNV-1a digest of the call's base record modulo `1009`, fixed by the inputs before the run.
- **The record.** For every staked raw output (each `P_O`; the walk's `eps_j` of amendment 7's step 5; C-7's `M(n omega)`;
  `g_4`'s ladder sums; the slab variances and the chain records): the lane's bits, the record count, the FNV-1a digest of the
  block sums in record order, the replay's and the audit's counts, the kernel, PTX and leaves digests. These are written under
  `conformance/omega/ripples1_runs/reads/` with a `SHA256SUMS` and committed alone before the host reads them (amendment 7
  section 10 (ii)).

## The record after this amendment

| item | frozen | after amendment 3 |
|---|---|---|
| the decided slope | `s`, `e_L`, `e_W` named | `W_R` at `L = 2048`; `e_L`, `e_W` as staked |
| line T on a density | the form staked | its exact mean across each two-point slope, averaged over `d`; least squares by QR; residual the largest; transfer at amendment 1's `k*`; T-UNREAD gives NOT READ |
| lines F and P | candidates named | the stake's seven reads, each decided by its least favourable sub-read; RED restored; `s_zeta = s_* - 4` on line P |
| C6 on line T, G-R6-FIX | "every window, both `kappa`" | every one of 24 series (and 48 with the two P-PRICE forms) |
| `alpha_s` | named | least squares over `R` = 4 to 64 at `L = 512` |
| G-PAULI, G-SUM, G-C0, G-AN-SUM, G-AN | as staked | edges, carriers and momenta named |
| G-C6's smooth input | unnamed | formed by the referee in kernel mode, handed as bits |
| plants | as staked | each over its gate's rows at `L = 512` where the gate sweeps `L` |
| production | the audit | XC6 re-run on the rebuilt unit; the audit, and every call replayed in full on the referee; one difference voids the run |
| branches, edges, bars, read set, predictions | as frozen | as frozen |

witness: frameCos (the density reads are two-point functions on the band's own momenta, the walk's phase at a fixed momentum)
witness: step2_three_frames_one_beat (every density read is taken on the frame and on the beat; each is its own read)
witness: pauli_cap_every_k (G-PAULI's edges are the cap's interval with the gate's rounding)
witness: mixture_split (C6's reads live in the spread of the means; item 4 only names which series decide)
witness: cone_frames (C-3's slab and `alpha_s` read a slab of the walk's own lattice)
witness: none (items 1, 2 (the fit), 3, 5 and 9 are host arithmetic and the run's protocol; no Lean statement names a fit, a box or a replay)

misfits: M-REFEREE-FIT-FORM (line T's fit, its residual and `alpha_s`'s estimator are fixed here before any read; the form is the
stake's), M-OPTIMUM-AS-VALUE (several reads per line: a hit is reported with the count of reads and the read that fired it),
M-BAR-FROM-THE-READ (no bar is set from a read: every bar is the stake's, and the edges named in item 7 are the stake's intervals
with its own rounding), M-PLANT-OBS (every plant fires on lane C, the carrier of record, at the box item 8 names), M-PLANT-SECTOR
(each plant keeps its stake's sector, nonzero at `L = 512`: G0-P1's `0.370` and `0.401` hold at every `L`; G-AN-P's `0.66` at
`W_R`'s lower edge; G-AN-SUM-P and G-SUM-P drop a nonzero `q = 0` summand; G-PAULI-P gives `-1.5`), M-CONTROL-CANNOT-FAIL (each
plant's failing outcome is the stake's), M-DEVICE-CLASS (the device is held to the kernel's bits and the referee's, never a
tolerance), M-VOLUME-SCALE (the boxes are the stake's `L`; the decided slope is read in the largest, and `e_L` measures the
box), M-PROVENANCE-OVERREACH (the timings and digests above name scratch runs off every staked point; none is a read),
M-FIRST-VIOLATION-ONLY (every red row of every gate and plant is printed), M-INSTRUMENT-NOT-THE-STATEMENT (the referee's kernel
mode forms G-C6's input as the lane's own window table would; the gate then tests the transform, as amendment 7 states), M-HOMOG (contacted by "local slope": the slope is a
derivative in `ln k` of a translation-invariant state's spectrum; no read is taken over a structurally inhomogeneous region).
