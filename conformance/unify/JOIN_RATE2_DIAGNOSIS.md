# JOIN-RATE-2: where the three red gates depart, term by term

Sources opened: GGS arXiv:1303.5498 (Eqs. 43, 44, 53, 56-60, 80, 91; Fig. 4; Table 1), Besak and Bödeker
arXiv:1202.1288 (section 5, Table 2), Anisimov, Besak and Bödeker arXiv:1012.3784 (section 4). Seen since amendment 1:
the three red gate values (`JOIN_RATE2_GATES_NOTE.md`) and `fe_full` at `G = 1e-3`, `1e-4` (`join_rate2_runs/PROBES.txt`).

| gate | departure | whose fault |
|---|---|---|
| G-FE | Fit (60) is GGS's two-parameter fit over `G` in `[0.01, 0.6]` to their own direct evaluation of Eq. (44). The hermitian self-energy they used at hard `k` is not stated, and the fit carries higher-order content: its log coefficient `8.31e-4` is not the analytic leading-order `3 / (2^10 pi) = 9.3254e-4` (Eq. 59). The instrument's integral has that analytic coefficient. With `fe = a G + b G ln(1/G)` read at `G = 1e-3` and `1e-4`, `b = 9.3254e-4` gives `a = 3.5448e-3` and `3.5385e-3`, constant to `0.18 %`, so `b` is right to `0.3 %`. Over `[0.05, 0.6]` the integral is fitted by `3.77e-3 G + 8.77e-4 G ln(1/G)` to `0.3 %`. | **The gate compares unlike things.** No instrument fault found. |
| G-PHI | The fermionic coefficient, `1.315938e-3` against `1.32e-3`, lies inside its window (`0.0041e-3 < 0.005e-3`). The bosonic one, `7.717033e-4` against `7.71e-4 +- 0.005e-4`, is `0.002e-4` outside. GGS state no numerical error. They print `7.71e-4` for this phase-space integral and `7.72e-4` for the vertex's (Eq. 69), and the two cancel in Eq. (97). The instrument's value lies between them and is stable to `5e-6` across two quadrature rules. | **The window assumes an exactness the source does not state.** The tolerance is the gate's definition. |
| G-LPM | Besak and Bödeker evaluate the couplings at `mu = 2 pi T` (section 5). GGS's Table 1 row "`10^9` GeV" is the RG scale, so `T = 10^9 / (2 pi) = 1.59e8` GeV. The gate read Table 2 at `T = 10^9`, interpolating to `5.16e-4`. At `T = 1.59e8` Table 2 interpolates to `5.354e-4`. With GGS's Eq. (91) at Table 1 (`5.08e-4`), each widened by `0.06e-4`, the window is `[5.02e-4, 5.414e-4]`, and the read `5.2525e-4` lies inside. | **The gate's reference was misderived** (the scale). |

## Proposed gate definitions (for the lead's ruling before the amendment is frozen)

- **G-FE.** Replace "within `0.5 %` of fit (60)" with the analytic leading-order check: `b` from `fe_full` at `G = 1e-3`
  and `1e-4` equals `3 / (2^10 pi)` within the drift of `a` between the two points (`|a(1e-3) - a(1e-4)| /
  (ln 10 x 9.3254e-4)`, about `0.3 %`). Fit (60) and (58) are printed beside.
- **G-PHI.** Keep the fermionic window. Take the bosonic window as the paper's own spread between its two printed values
  of the phase-space integral, `[7.70e-4, 7.72e-4]`.
- **G-LPM.** Use the window at the scale GGS's Table 1 is given at: `[5.02e-4, 5.414e-4]`.

The plants stay as frozen. P-I0 and P-SH move `b` by more than the window, and their numbers are printed. No read has
been taken.

## The split, term by term (tool `30cc61df`; log `join_rate2_runs/SPLIT.txt`)

Measured, per unit `G` at `G = 1e-3` and `1e-4`. `a` is the linear coefficient once the log term `b G ln(1/G)` is taken
out, with `b = 3 / (2^10 pi) = 9.3255e-4`.

| piece | instrument, `G = 1e-3` | instrument, `G = 1e-4` | paper | agree? |
|---|---|---|---|---|
| log coefficient `b` | `9.3255e-4`, to `0.3 %` | the same | `9.33e-4`, Eq. (59), analytic | **yes** |
| `C~`, the HTL part fully resummed (exact kinematics) | `9.1595e-6` | `1.12994e-6` | GGS's own semi-analytic method, Eqs. (50), (54), computed here: `9.18e-6` to `9.29e-6` and `1.1282e-6` to `1.1321e-6` across `k*` and the `p` cut | **yes**, to `0.2 %` at `1e-4` |
| `a` of `C~` | `2.7176e-3` | `2.7103e-3` | not printed separately | |
| non-HTL part, resummed (direct minus HTL-only) | `+0.827e-3` | `+0.828e-3` | `+1.69e-3`, implied by `4.40e-3 - 2.71e-3` | **no** |
| of which `I0` (direct minus `I0 = 0`) | `+1.753e-3` | `+1.759e-3` | not printed | |
| of which `I1 - I1~` (`I0 = 0` minus HTL-only) | `-0.925e-3` | `-0.931e-3` | not printed | |
| `C-bar` by Eq. (48) taken literally | `-0.0746e-3` | `-0.0746e-3` | the paper's `C-bar` | Eq. (48) has `1/k^4` on the light cone; its value depends on a prescription the paper does not state |
| hermitian part (direct minus `Sigma^H = 0`) | `+0.110e-3` | `+0.107e-3` | inside `C~` | |
| total `a` | `3.5448e-3` | `3.5385e-3` | `4.40e-3`, Eq. (58) | `-0.86e-3`, the 20 % |

**Where the gap arises.**
- The HTL part `C~` agrees with the paper's own method to `0.2 %`, and the log coefficient agrees with the analytic one.
- The whole difference, `0.86e-3 G`, sits in the non-HTL part, GGS's `C-bar`, which they evaluate by the linearisation
  of Eq. (48).
- Resummed, the instrument's non-HTL part is a finite, `G`-stable `+0.828e-3`. Linearised by Eq. (48), the same
  self-energies give `-0.075e-3`, with the light cone carrying `1/k^4`.
- The paper's `+1.69e-3` is neither. It lies at the `I0` piece alone, `+1.76e-3`.
- The gap is the paper's Eq. (48) approximation, with its unstated light-cone prescription, at a size of `0.86e-3 G`
  (`20 %` of `a`). GGS attribute the `15 %` between their Eqs. (58) and (60) to higher orders. At `G = 1e-4` this
  `0.86e-3 G` does not fall away, so it is a leading-order difference in `C-bar`.
- No instrument fault was found. No earlier number of this campaign moves.

**G-PHI.** This comparison does not reach it: Eq. (43) has no fermion self-energy. Its `0.09 %` offset is unexplained
by these terms.
