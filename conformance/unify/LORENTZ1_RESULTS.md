# LORENTZ1 results: one limiting speed at one loop?

Stake: `LORENTZ1_STAKE.md`, with its four amendments (all committed before the runs they cover). Pieces:
`lorentz1_runs/` (one file per integral, each under 600 s on the scheduler). Summaries were written by the
`#[ignore]`d tests `analyse_runs`, `analyse_cayley` and `analyse_scan` in `engine/crates/holon-unify/tests/lorentz.rs`:
`SUMMARY_rho1.txt`, `SUMMARY_cayley.txt` and `SUMMARY_scan.txt`.

## The finding

For the split walk `A B C B A` with its own lower-band vacuum, the photon's speed is not renormalised at all. The fermion is
slowed by `kappa_f = 4 pi^2 delta_f = 3.063` (per `e^2`), so `kappa = -3.063`: at one loop the electron's limiting speed
falls below the photon's. At `alpha = 1/105` this gives `c_e - c_gamma = -9.3e-3`.

| quantity | split walk, rho = 1 | axis-symmetric Cayley walk |
|---|---|---|
| `delta_f(mu -> 0)`, axis average (4-term fit) | 0.0775832 | 0.1184977 |
| `kappa_f = 4 pi^2 delta_f` | 3.063 | 4.678 |
| `kappa_gamma` | 0 exactly (theorem T1) | -0.0123 |
| `kappa = kappa_gamma - kappa_f` | **-3.063** | **-4.690** |
| anisotropy of `delta_f,j`, (max - min)/mean | 0.243 (j = 0, 1, 2: 0.0708, 0.0896, 0.0723) | 0 (all three axes agree to every printed digit) |
| `c_e - c_gamma` at `alpha = 1/105` | -9.3e-3 | -1.4e-2 |

## Grades

- **L1 (band `kappa in [0.11, 0.30]`, positive): MISS.** The split walk gives `kappa = -3.063`, with the opposite sign and about ten times
  the size. Amendment 1 had already named the cause: the polarisation vanishes identically, so `kappa_gamma = 0` and the sign of
  `kappa` is the sign of `-delta_f`, and `delta_f > 0`. Against the bounds the stake named, `|c_e - c_gamma| = 9.3e-3` is
  far above the supported bounds, `1.2e-11` (LEP and Tevatron, Hohensee et al., arXiv:0809.3442) down to `3e-20` (astrophysics, Kostelecky and Russell data tables, arXiv:0801.0287). The walk is the result's carrier,
  and the result says that this walk at this coupling does not keep one limiting speed at one loop.
- **L2 (does any member of the photon family `P(rho)` cancel it?): MISS of the cancellation. The result: no zero on the stable interval.**
  The stable interval is `rho in [1, 2]` (amendment 3). The scan at `mu = 0.05`, shifted to `mu -> 0` by the `rho = 1` offset
  `0.003322`, gives:

  | rho | est `delta_f(0)` | `kappa` |
  |---|---|---|
  | 1 | 0.077583 | -3.063 |
  | 1.25 | 0.070883 | **-2.798** (smallest `abs(kappa)`) |
  | 1.5 | 0.081527 | -3.219 |
  | 1.75 | 0.098700 | -3.897 |
  | 2 | 0.243320 | -9.606 |

  `kappa` stays negative across the interval and never crosses zero. The smallest `|kappa|` is 2.80, at `rho = 1.25`. No member of
  this family cancels the difference at one loop. At `rho = 2` the photon reaches `w = pi` at a zone corner, and `B_1` and `B_2` turn
  negative (`-0.0245`, `-0.0747`, against about `+0.05` at `rho = 1.75`), so `kappa` steepens at the edge of stability. `B_2` there is at
  tolerance `1e-4` (amendment 4). Its error is at most `4e-4` in `kappa`, which does not change the reading.
- **Theorem T1 (amendment 1): HIT, and stronger than staked (G2 staked `N_eff = 0` for the log).** For the split walk
  `U(k + pi e3) = -U(k)`, so every static response integral is odd under the shift and vanishes. `Z_E`, `Z_B` and `Pi_L` came out
  `1e-17`. The pointwise oddness is a test (`1e-13`).
- **Gauge invariance (amendments 1 and 2; W1, W2, W3): HIT.** The Ward identity of the vertex holds below `1e-14` at eight transfers.
  The two plants fail it by more than `1e-2`. The pure-gauge part of the photon factorises, and its contribution to `A - B_j`
  vanishes, so `kappa_f` does not depend on the gauge parameter.
- **Axis symmetrisation (amendment 2b): HIT as a construction.** Averaging over orderings removes the 24% single-ordering spread. The
  reported `kappa` is the axis average.
- **Cayley arm: NEW.** The amendment named the symmetric Cayley step `U = (1 - iX)/(1 + iX)` of GENERATIONS1 as the follow-up. It was run
  on the same instrument (`Walk::Cayley` in `src/lorentz.rs`), with no band staked. Its anisotropy is exactly zero, and its photon is
  renormalised slightly (`kappa_gamma = -0.012`). The fermion is slowed more (`kappa_f = 4.68`), so `kappa = -4.69`. Like the split walk,
  it has the electron slower than light.

## Plants

- **P1** (broken vertex) became W2: a vertex with one insertion dropped. It fails the Ward identity by more than `1e-2`; the correct vertex passes.
- **P2** (free walk gives `kappa = 0` exactly) passes.
- **P3** (inverted sea) was dropped in amendment 1. A shift-odd weight breaks the Ward identity, so there is no gauge-invariant locally normal sea
  on this walk to flip.

## What it means for the frame

At one loop, neither one-frame walk (split or Cayley) nor any member of the photon family on its stable interval gives the electron and the
photon one limiting speed. Their difference is `O(alpha)` and has a definite sign: the electron is slower. Equal speeds need a mechanism beyond
the free choice of the photon's dispersion inside this family. The next campaign is to stake that mechanism: a counterterm the frame's own
rules allow, or a coupling of the fermion's hop to the record.

## Tests

`cargo test --release -p holon-unify --test lorentz`: 17 passed, 0 failed, 4 ignored (the ignored four are the production pieces and the three summarisers; `analyse_scan` was run and wrote the table above).
