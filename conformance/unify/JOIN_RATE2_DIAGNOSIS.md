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
