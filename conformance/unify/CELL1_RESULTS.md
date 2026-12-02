# CELL1 results: the entropy per boundary cell of the walk

Stake: `CELL1_STAKE.md` (commit dd5de891). Instrument: `engine/crates/holon-unify/src/cell.rs`, tests `tests/cell.rs`. Runs 2026-11-30 through grace-sched, one job at a time, each under 110 s, so no resumable split was needed (`k_cell_rows` is the resumable unit).

## The result

**The walk's filled band has k1 = 0.4343 nat per boundary cell** (mean of the three axis cuts 0.19387, 0.38874, 0.72030; precision 2e-5 absolute, 4e-5 relative, from the last grid doubling). The naive two-component fermion has **k = 0.39328** (all three axes identical, doubling change 5e-5 relative).

**Cell length under the staked species rule: `l = 3.25 to 3.71 Planck lengths`, central 3.53** (k_total = 2.63 to 3.45, central 3.11; fermions 79% to 93% of it).

| verdict | outcome |
|---|---|
| O1 k1 | **0.4343** (naive row 0.39328) |
| O2 the mapping | **FAILS.** The corner-transfer-matrix series of ENTROPY.md 2 disagrees with the correlation matrix (below); the correlation matrix is the record. The hand value 0.0944 is replaced by 0.3933 for the naive row, 4.2 times larger. |
| O3 H2 (k = 1, l = 2) | **Excluded from below**: 1 < k_lo = 2.63 |
| O4 H-bit (k = ln 2, l = 1.665) | **Excluded from below**: ln 2 < k_lo |
| O5 plants | P1, P2, P4, P5 pass; P3 fails (that is O2) |

Per cone: w_F = k1/8 = 0.05429 nat. One Weyl cone alone gives a cell of 2 sqrt(0.0543) = 0.466 Planck lengths; 45 of them already give k = 2.44 (l = 3.12). The doubler reading (every Weyl field carries all 8 cones, k = 45 k1 = 19.5, l = 8.84) is outside the staked band.

Two findings the stake did not predict:
- **The walk's entropy depends on the axis cut: 0.1939, 0.3887, 0.7203** (ratios 1 : 2.005 : 3.715), although the naive row is isotropic. The palindrome puts axis 3 in the middle; the filled band depends on where in the step the state is read (a conjugation by a momentum-dependent rotation does not leave a spatial cut's entropy unchanged). k1 is the mean as staked.
- **The time-reversal-broken walk (plant P4) gives exactly ln 2 per cell** (0.693147 at G = 128, against 0.19385 for the same axis of the symmetric walk: +257.6%).

## Convergence (nats per cell, midpoint grid G x G over [0, 2 pi)^2, Lfac = 16, Lcap = 96)

| row, axis | G=64 | G=128 | G=256 | last change (rel) |
|---|---|---|---|---|
| naive, 1 | 0.393179 | 0.393263 | 0.393283 | 5e-5 |
| walk, 1 | 0.193770 | 0.193851 | 0.193870 | 1e-4 |
| walk, 2 | 0.388640 | 0.388720 | 0.388739 | 5e-5 |
| walk, 3 | 0.720196 | 0.720281 | 0.720300 | 3e-5 |
| walk mean | 0.434202 | 0.434284 | 0.434303 | 4e-5 |
| naive 2, 3 (G=64) | 0.393179 | | | equal to axis 1 to 3e-15 |

Chain length (G = 64): Lcap 48, 96, 192 gives naive 0.3931787, 0.3931792, 0.3931792 (walk 0.193769, 0.193770, 0.193770). Lfac 16 against 32 at Lcap 192: change 1e-12. Rule (1e-3 per doubling) met at G = 64 already; the number is quoted at G = 256. Cost: 98 s at G = 256 per axis, memory under 5 MB.

## Plants

- **P1** critical chain, c = 1: `S(2L) - S(L) = (1/3) ln 2` within 1e-2 at L = 32, 64, 128 (passes; the test asserts it). The massless naive chain (two cones) gives `(2/3) ln 2` within 2e-2 at L = 16, 32, 64 (passes).
- **P2** dimer: singlet across the cell boundary gives `S_cut = ln 2` to 1e-10, singlet inside gives 0 to 1e-10 (passes, L = 4 and 9).
- **P3** CTM against correlation matrix, naive chain, one cut, converged in L to 1e-9:

| m | correlation matrix | CTM series | ratio |
|---|---|---|---|
| 0.1 | 1.222523 | 0.969099 | 1.26 |
| 0.5 | 0.622249 | 0.219623 | 2.83 |
| 1.0 | 0.346574 = (1/2) ln 2 | 0.054310 | 6.38 |
| 1.4 | 0.234929 | 0.022038 | 10.7 |

The staked agreement of 1e-6 fails by five orders. The mapping `lam = e^{-2 asinh m}` is the failed piece; the lam that would reproduce the correlation value is 0.934, 0.890, 0.822, 0.671, 0.493 at m = 0.05, 0.1, 0.2, 0.5, 1.0 against the mapping's 0.905, 0.819, 0.672, 0.382, 0.172. The correlation route is the one with plants P1 and P2 behind it. The test `p3_ctm_mapping_fails_against_the_correlation_matrix` holds the disagreement.
- **P4** wrong sign: k changes by +257.6% (stake: at least 1%); `a0` differs from the cosine product by more than 1e-3 at a generic point (passes).
- **P5** the naive cut entropy is invariant under qy <-> qz and the sign flips to 1e-9 (passes). No fold was used in any run.
- The walk identities: `a0 = cos q1 cos q2 cos q3` to 1e-12 (200 random points); 2 pi periodicity in each momentum; 8 cones for the walk and for the naive row (all tests pass; the full holon-unify suite passes).

## The species rule as staked

`k_total = N_W w_F + N_S w_S + N_V w_V`, w_F = k1/8 = 0.054288, w_S = 0.30/(4 pi) = 0.023873 (Srednicki, sphere value from memory, not read).

| term | low | central | high |
|---|---|---|---|
| fermions (45 / 45 / 48 Weyl) | 2.443 | 2.443 | 2.606 |
| scalars (4 real, x0.75 / 1 / 1.25) | 0.072 | 0.095 | 0.119 |
| vectors (24 helicities at 0.005 / w_S / 0.03) | 0.120 | 0.573 | 0.720 |
| **k_total** | **2.635** | **3.111** | **3.445** |
| l = 2 sqrt(k) (Planck lengths) | 3.246 | 3.528 | 3.712 |

Only the fermion term is computed. With the naive fermion in its place (w_F = 0.04916) the band is 2.40 to 3.20 (l = 3.10 to 3.58), the same verdicts.

## Every frame count at that cell

Rescaling with lambda = l/l_P = 2 sqrt(k) (Planck-cell values from ENTROPY.md 5: N_P = 1.0240e61, n_0 = 8.492e60, proton reversal amplitude 7.685e-20; the age in frames is `t = (2N/3) atanh(n/N)`, 8.096e60 frames at lambda = 1):

| quantity | lambda = 1 | k = 2.635 (l = 3.246) | k = 3.111 (l = 3.528) | k = 3.445 (l = 3.712) |
|---|---|---|---|---|
| N (horizon radius, cells) | 1.024e61 | 3.154e60 | 2.903e60 | 2.758e60 |
| n (frames elapsed) | 8.492e60 | 2.616e60 | 2.407e60 | 2.288e60 |
| age t in frames | 8.096e60 | 2.494e60 | 2.295e60 | 2.181e60 |
| horizon area in cells, 4 pi N^2 | 1.32e123 | 1.250e122 | 1.059e122 | 9.56e121 |
| Lambda l^2 = 3/N^2 | 2.86e-122 | 3.02e-121 | 3.56e-121 | 3.94e-121 |
| proton reversal amplitude | 7.685e-20 | 2.495e-19 | 2.711e-19 | 2.853e-19 |

Invariants: n/N = 0.8293 (dark energy's share Omega_Lambda = (n/N)^2 = 0.6877); the tanh form `n = N tanh(3t/2N)`, and `dn/dt = (3/2)(1 - (n/N)^2)`; the capacity in nats `S = pi N_P^2 = 3.294e122`, the horizon entropy A/4G, which depends on G only. Not invariant: every absolute frame count (they scale as 1/lambda; cell counts of area as 1/lambda^2), the form "capacity = pi N^2" (it becomes pi N^2 lambda^2: pi (3.154e60)^2 = 3.126e61 times 10.54 = 3.294e122 at the low end), and the coefficient 8 pi/3 of GRAVITY.md (A), which becomes (8 pi/3)/lambda^2.
