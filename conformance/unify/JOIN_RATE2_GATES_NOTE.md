# JOIN-RATE-2: the gates under amendment 1 are red; no line of the read is taken

Gates `join_rate2_runs/GATES2.txt` (job `070009-873724`, `6546` s); plants `join_rate2_runs/PLANTS2.txt` (job
`084822-02f23b`). Stake frozen `e6d41eee`, amendment 1 `524501f3`. A red gate means no read: line P is not read.

| gate | read | verdict |
|---|---|---|
| G-FE | `fe_full` over fit (60): `+2.97 %` at `G = 0.05`, `+2.47 %` at `0.1`, `+1.85 %` at `0.3`, `+1.68 %` at `0.6`, against `0.5 %` | RED |
| G-PHI | `7.717033e-4` per unit `a_B` against `7.71e-4 +- 0.005e-4`; `1.315938e-3` per unit `h_t^2` against `1.32e-3 +- 0.005e-3` | RED |
| G-LPM | `5.252469e-4` against `[5.02e-4, 5.22e-4]`; the start at `b |sqrt Q| <= 40` moves it `1.2e-9`; no start at the ceiling | RED |
| G-JP1 | `y_J = 0.255593988`, `X_B = 7.822926`, string equal | GREEN |
| G-MONO | `y_u` rises `0.371770` to `0.935164` | GREEN |
| G-MT | `m_t` rises `151.201` to `186.911` GeV | GREEN |
| G-CM | `m(y) y^2` rises `1.4923e-2` to `2.7637e1` on 30 points | GREEN |
| G-END | `y_J = y_H`, tan beta `49.2588`, top `173.266` | GREEN |

All ten plants convict (P-CM on the gate run's own values). The three G-FE plants convict a gate already red without
them. Printed beside: with `Sigma^H := 0` (P-SH) `fe_full` sits `+0.81 %`, `-0.10 %`, `-1.72 %` from fit (60) at
`G = 0.05, 0.1, 0.3`.

**The slow gate in the first run** was G-FE: NaN at light-cone nodes kept the nested adaptive rule from meeting its
tolerance, and it split to depth `40` (amendment 1). Under amendment 1, G-CM is the costly gate (30 rates, most of the
`6546` s).

**Owed, as one amendment and one rerun:** what in the integrals of GGS's Eqs. (44), (43) and the LPM rate differs from
the published fit (60), the coefficients `7.71e-4`, `1.32e-3` and Besak and Bödeker's Table 2, at the
`0.3` to `3 %` level. It is to be found and stated before any read.
