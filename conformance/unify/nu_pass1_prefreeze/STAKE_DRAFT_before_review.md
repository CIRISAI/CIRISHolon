# NU-PASS-1 stake (DRAFT, not frozen): the take of one pass of the moving read, at the derived strength, and the dose law

Campaign 118. Written 2026-12-14 after NU-DOSE-1 and its amendment 4 were read (`NU_DOSE1_RESULTS.md`,
`NU_DOSE1_RESULTS_A4.md`), with every number of both in view: on the periodic block, at the derived strength `lambda = 1`
the rate of the third orbit's member against the read is the larger; at `lambda = 0.0078` the member with it. No
instrument exists for this stake's observable and nothing has been run at its parameter point.

witness: `ReadWidth.one_bit_iff` (the read writes one bit whole: width zero, `lambda = 1`), `Locks.antiparticle_frame`
(step 4: the read is its own CPT image), `TravelCPT.travel_transpose`, `StraightLine.step8_speeds`, `NuOrbits.three_orbits`.
The object read is the pair of members of an orbit under one read, never a lone pattern.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-VOLUME-SCALE, M-CONTROL-CANNOT-FAIL, M-PROVENANCE-OVERREACH. The sector
the plant acts on is the quantity its gate reads, and each plant's fault is nonzero in that sector (listed with each gate).
M-HOMOG: one plane of sites, the carrier uniform across it. M-VOLUME-SCALE: one box, `L = 32`; nothing is extrapolated in
`L`. M-CONTROL-CANNOT-FAIL: C1 fails if its stated inequality fails. M-PROVENANCE-OVERREACH: the results record the
sha256 of the kernel, the driver and the host, and claim nothing about a file not hashed.

## The question

The record's dose law (`TABLE_ROWS1_NOTE.md`, section 2) is one pass: a read plane at light's speed passes a pattern moving
at `v` along its line in a time `1 / (1 - v)`, so the dose goes as `1 / g`. On a periodic block a plane wave is read at its
share `f` every frame whatever its speed (NU-DOSE-1, line D). A packet meets the moving plane once per relative lap. This
stake reads the take of one pass on the walk: does it go as `1 / g` (line PD, weak read), and at the derived strength which
member of the third orbit does the read take more from (line P3)?

**The reading, fixed before the run** (as NU-DOSE-1): the member the read takes more from is the member whose mass the
orbit carries.

## The carrier

- **Walk, block, read, plane:** NU-DOSE-1's (frame `[(0,1),(1,1),(2,2),(1,1),(0,1)]`; lane R's block with the plane across
  the middle axis, the fork `sxr_blockm` at `a = (0,1,0)`, certified by NU-DOSE-1's gates; channel A, `n = (1,0,1)/2^(1/2)`;
  the plane at `sigma2_b = 2b mod 2L`, read first, then the frame) at `L = 32`, dimension `n = 128`.
- **The members** at `L = 32`, base `k1 = 0`: first orbit block `(0,0)`, with `m = 2` (`k1 = pi/8`, `v1 = +1`), against
  `m = 62`; third orbit block `(pi/4, 0)`, with `m = 4` (`k1 = pi/4`, `v1 = +3^(-1/2)`), against `m = 60`; rest block
  `(pi/2, pi/2)`, `m = 2`.
- **The packet:** `psi = sum_j c_j e_(m*+j) (x) u_(m*+j)`, `j = -6 .. 6`, `u_m` the band `e^(-i omega)` of `B_m`,
  `c_j = exp(-j^2 / 8) e^(-i q_j x0)`, `q_j = 2 pi j / L`, normalised; centre `x0 = 16` cells ahead of the plane's start
  (half the box); momentum width two grid steps. **This stake's choices**, named.
- **One pass:** the frames `t = 0 .. T1 - 1`, `T1 = ceil(L / (1 - v1))`: the plane's relative travel is one box, and it
  crosses the packet's centre once, at relative travel `L/2`. `T1`: third with `76`, third against `21`, first against
  `16`, rest `32`. The first orbit's with member has `1 - v1 = 0`: it is read for `T = 512` frames (control C1).
- **The take** of a series: `Q = sum_t 2p Tr(P_on(sigma_t) rho_t)` over its frames, `rho_t` the state before frame `t`'s
  read, `P_on(sigma) = |phi_sigma><phi_sigma| (x) 1`, `phi_sigma(q_m) = f^(1/2) e^(-i q_m sigma)`: the expected number of
  `K1` outcomes, the read's own count. The host reads `rho_t` back from the kernel every frame.
- **Strengths:** P3 at the derived `h = ln 2` (`lambda = 1`); PD at `h = 2/512`.

## Bars, derived

`Tr(P_on rho)` sums `n^2` products of entries each within `n eps t` of exact after `t` frames (NU-DOSE-1's model): within
`n^3 eps t f`; over `T1 <= 76` frames the take is within `z_Q = 2p n^3 eps T1^2 f / 2`, at `2p = 1/2`:
`z_Q = 0.5 x 128^3 x 2^-52 x 76^2 / 64 / 2 = 1.051e-8` (the larger member's `T1`); a difference of two takes `2 z_Q = 2.101e-8`.
**PD's band:** the first-order take of a packet is `2p` times its weight on the plane summed over the pass; for a packet
whose momenta span `k1* +- 2` grid steps the speeds span `v1(k)` over that range, so the ratio `Q_with / Q_against` lies in
`[min g_against / max g_with, max g_against / min g_with]` over the packet's momenta, computed by the host from paper 2's
formula before the read and printed (at the centres: `g_against / g_with = 2 + 3^(1/2) = 3.732`).

## Lines (exactly one branch each)

- **P3, the third orbit, one pass, at `h = ln 2`.** DOSE-WITH: `Q_with - Q_against > 2 z_Q`. DOSE-AGAINST:
  `Q_with - Q_against < -2 z_Q`. TIE: otherwise.
- **PD, the dose law, one pass, at `h = 2/512`.** G-LAW: `Q_with / Q_against` inside PD's band. NOT-G-LAW: outside it.

**Controls (printed, not staked).** C1: the first orbit at `h = ln 2`, the with member over 512 frames and the against
member over its pass; C1 fails if `Q_with <= Q_against` (forecast `Q_with > Q_against`: the read rides with it). The rest
row's take over its pass; P3 and PD at the other strength each.

**Forecast (counts zero).** PD: G-LAW (the plane's time on a packet moving at `v` is `1 / (1 - v)`). P3: DOSE-WITH (the same
time, at full strength). C1: holds.

## Gates, each with its plant (a red gate stops the run; no staked read is taken)

- **G-CERT.** NU-DOSE-1's seven gates rerun green with their plants convicted (the fork, its replay, its reference, the
  transpose, the returns, the null read, the range), plus G-REF and G-MODE on the three `L = 32` blocks. Plants: theirs.
- **G-TRACE.** `|Tr rho_t - 1| <= n eps t` for every staked series and frame. Plant: the host's trace taken over one
  half-cell sublattice only: convicted.
- **G-ONE-PASS.** At `h = 0` the plane-weight series `w_t = Tr(P_on(sigma_t) rho_t)` over each pass has its largest value
  at least `100` times its values at `t = 0` and `t = T1 - 1` (one crossing, the packet's tails at the ends). Plant: the
  third with member's window doubled to `2 T1` frames: its end value is within `100` of the peak (a second crossing):
  convicted.
- **G-SPEED.** At `h = 0` the packet's centre (the weighted mean of `x1` from `rho_t`'s position-space diagonal over the
  window's first 8 frames) moves at `v1` within `0.05`. Plant: the third with member's packet built at `m* + 1`: its speed
  differs from the tabled `v1` by more than `0.05`: convicted.

## Prior art

As in `NU_DOSE1_RESULTS.md`; the results note searches the single-pass dose of a moving detector before calling it new.
