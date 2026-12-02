# SPECTRUM1_RESULTS: the superpartner spectrum at the engine's unification point

Stake: `SPECTRUM1_STAKE.md` (commit `6945234a`) with two amendments committed before the scan (`ecac29fa`, `fbbca4ea`). Instrument: `engine/crates/holon-unify/src/spectrum.rs`; plants: `tests/spectrum.rs` (11 pass, `SPECTRUM1_PLANTS.txt`); scan: `examples/spectrum1.rs`, printed run `SPECTRUM1_RUN.txt` (`cargo run --release -p holon-unify --example spectrum1`, through `grace-sched`). Zero dependencies; `masses.rs` and `running.rs` reused for the gauge and Yukawa running, `M_U`, `alpha_U`, `y_U`.

## The finding

The unification point (`M_U = 1.4987e16` GeV, `1/alpha_U = 25.17`, unified Yukawa `y_U = 0.5666` at `tan beta = 48.9`) admits an SO(10)-like supersymmetric spectrum that satisfies all three conditions at once: electroweak symmetry breaking, the bottom threshold `Delta_b` in MASSES1's band `[0.14, 0.26]`, and the effective threshold `T_SUSY` in RUNNING1's window `[522, 1724]` GeV. Of `23 520` grid points, `18 859` break electroweak symmetry; `3 851` survive all three. The set is a heavy one: `mu` is positive and between `2.6` and `19` TeV, the first two families of squarks and sleptons sit at `3.8` TeV and up, the lightest partner is either a pure bino or a stau at `1` to `1.9` TeV, and the dimension-five proton decay `p -> K+ nu-bar` through the coloured Higgsino at `M_U` has a lifetime of `4.7e27` yr (median), `10^6` below Super-Kamiokande's `5.9e33` yr at every survivor.

The two conditions fix the shape. `T_SUSY` is `|mu| (M_2/M_3)^(28/19) (...)`: with `M_2/M_3 = 0.36` to `0.40` between 1 and 6 TeV the factor `(M_2/M_3)^(28/19)` is about `0.2` and forces `|mu|` into the multi-TeV range to reach `522` GeV, and electroweak symmetry breaking at tree level gives `mu^2 ~ -m_Hu^2(Q)`, which needs `m_0` of a few TeV or a large Higgs splitting. With `|mu|` that large `Delta_b` is carried by the gluino term (`(2 alpha_s/3 pi) M_3 mu tan beta I`) and lands in `[0.14, 0.26]` for `10 614` of the `18 859` points, only `4` of them with `mu < 0`.

## Staked and found

| stake | staked | found | verdict |
|---|---|---|---|
| S1 gaugino ratio at 1 TeV | `M_2/M_1` in `[1.80, 2.00]`, `M_3/M_1` in `[5.0, 5.8]` | `1 : 1.900 : 5.265` (and `1 : 1.872 : 4.925` at 3 TeV); `M_3 = 2.33 M_1/2` at 1 TeV | HIT; the "1 : 2 : 6" is `1 : 1.9 : 5.3` |
| S2 sign of `mu` | no survivor with `mu < 0` | `3850` survivors with `mu > 0`, `1` with `mu < 0` (`M_1/2 = 250`, `m_0 = 20000`, `A_0 = -3 m_0`, `mu = -19253`, gluino `528`, `Delta_b = +0.144` through the stop-chargino term) | MISS by the rule (one of `3851`); the sign is `mu > 0`, the one outlier has a `528` GeV gluino |
| S3 survivors exist | yes | `3851` (`3850` with `mu > 0`) | HIT |
| S4 `T_SUSY` window fraction of EWSB points | in `(0, 0.5)` | `6892 / 18859 = 0.365` | HIT |
| S5 lightest partner | the lightest neutralino in every survivor, bino fraction `>= 0.95` | neutralino `2263` (`58.8 %`), **stau `1588` (`41.2 %`)**; bino fraction `>= 0.9995` in every survivor; no chargino, sneutrino, squark, stop or gluino ever lightest | MISS: the stau is lightest in `1588` survivors |
| S6 LHC | at least one survivor passes the cut (gluino `>= 2300`, first and second family squarks `>= 1850`, stop `>= 1250` GeV); some survivors below it | `3440` of `3851` pass (`1852` neutralino-lightest, `1588` stau-lightest); `411` have a gluino under `2300` (minimum `528`); no survivor has a squark under `1850` or a stop under `1250` | HIT |
| S7 `p -> K+ nu-bar` | median in `[1e24, 1e31]` yr, below `5.9e33` | median `4.71e27` yr (min `1.43e27`, max `4.52e28`); `3851` of `3851` below `5.9e33` | HIT-BELOW: excluded by Super-Kamiokande by a factor `1.3e5` at the longest-lived survivor |

## The spectrum over the survivors

Masses in GeV, over the `3851` survivors (min, median, max); the unit is the running DR-bar value at the partner scale `Q = sqrt(m_t1 m_t2)` (`2.4` to `13.7` TeV), tree level, one-loop soft terms.

| particle | min | median | max |
|---|---|---|---|
| gluino | 528 | 6926 | 8797 |
| `u_L`, `d_R` (first two families) | 3762, 3778 | 7409, 7340 | 20031, 20057 |
| `t_1`, `t_2` | 2259, 2485 | 5874, 6109 | 13516, 13798 |
| `b_1` | 2089 | 5706 | 13594 |
| `stau_1`, `stau_2` | 963, 1782 | 1892, 2899 | 12531, 16471 |
| `e_L` (first two families), `nu_tau` | 1897, 1769 | 3021, 2892 | 19922, 16470 |
| `chi0_1` (bino, `99.95` to `100` %) | 111 | 1404 | 1877 |
| `chi0_2`, `chi+_1` (wino) | 210 | 2626 | 3418 |
| `chi0_3`, `chi0_4`, `chi+_2` (higgsino) | 2597 | 4402 | 19253 |
| `|mu|` (`mu > 0`) | 2596 | 4402 | 19253 |
| `m_A` = `m_H` (heavy Higgs) | 156 | 1611 | 17707 |
| `m_H+` | 175 | 1613 | 17707 |
| `A_t(Q)` | -19146 | -5464 | +2943 |
| `T_SUSY` | 522 | 721 | 1722 |
| `Delta_b` | 0.140 | 0.175 | 0.260 |
| `M_U` (at `m_S = T_SUSY`) | `1.27e16` | `1.66e16` | `1.86e16` |

Among the `3440` survivors the LHC cut leaves: gluino `2340` to `8797` (median `6938`), `u_L` `4267` to `16013`, stop `2963` to `13516`, stau_1 `963` to `12531`, `chi0_1` `505` to `1877`, `chi+_1` `955` to `3418`.

The stau-lightest survivors have `M_1/2 >= 2416`, `m_0 <= 1889`, `m_stau1` `963` to `1815` and `m_chi01` `1083` to `1835`; the neutralino-lightest ones range from `chi0_1 = 111` to `1877` (median `1106`). `T_SUSY` is between `574` and `1566` and `Delta_b` between `0.154` and `0.234` for `2522` of the `3851` survivors (each `10 %` inside its edges).

The upper end of every range is the edge of the staked grid: `1350` survivors sit at `M_1/2 = 4000` GeV, so the gluino maximum `8797` is `2.2` times that edge and not a bound of the physics; `m_0` reaches the grid edge `20000` in one survivor. The lower end of the gluino range, `528` GeV, is at `M_1/2 = 250`, the lower grid edge.

## The proton

`tau(p -> K+ nu-bar_tau)` with `M_HC = M_U` (`1.27e16` to `1.86e16` GeV), the Higgsino-dressed `RRRR` amplitude `C = (A_S/M_HC)(y_t^2 y_tau y_s |V_us V_td|/16 pi^2) f(mu, m_stop_R^2, m_stau_R^2)`, hadronic matrix element `W = <K+|(us)_R d_L|p> = 0.049` GeV^2 (RBC/UKQCD, Aoki-Izubuchi-Shintani-Soni, arXiv:1705.01338, Table 4), `A_S = 1.25`: `1.43e27` to `4.52e28` yr (median `4.71e27`). With `W = 0.139` GeV^2 (`<K+|(ud)_L s_L|p>`, the largest of that table's `K+` elements): `1.78e26` to `5.61e27` (median `5.85e26`). The rate carries `y_tau y_s`, both `~ 1/cos(beta)`: at `tan beta = 48.9` the product is `~600` times its value at `tan beta ~ 2`, which is why a `1.5e16` GeV colour Higgsino and multi-TeV sfermions still give `10^27` yr; with the Yukawa product halved the lifetime is `4` times longer and every survivor is still below the limit. The formula reproduces Murayama and Pierce's bound at their own point (P-MP).

## LHC numbers used

ATLAS (JHEP 02 (2021) 143, arXiv:2010.14293): gluino `> 2.30` TeV (massless neutralino), degenerate first and second family squarks `> 1.85` TeV. CMS (JHEP 10 (2019) 244, arXiv:1908.04722): gluino `2.00` to `2.31` TeV, light-flavour squark `1.63` TeV, stop `1.19` TeV. ATLAS (EPJC 80 (2020) 737, arXiv:2004.14060): stop `400` to `1250` GeV excluded. The abstracts were read; the cut used the strongest of each.

## Plants (`SPECTRUM1_PLANTS.txt`, all pass)

| plant | stake | reading |
|---|---|---|
| P-ratio | `M_a/alpha_a` constant to `1e-6`; `M_1:M_2:M_3 = alpha_1:alpha_2:alpha_3` | passes at `Q` = 91, 300, 1000, 5000 GeV; `1 : 1.901 : 5.334` at 1 TeV with the Yukawas off |
| P-Y0 | family-independent and equal to the analytic one-loop solution to `1e-6` | worst deviation `1.05e-13`, family spread `0` |
| P-fault `ScalarGaugino` | P-Y0 deviation above `1e-2` | `1.43` (caught) |
| P-fault `AtGluino` | `A_t` of the benchmark off by more than `20 %` | `A_t = +225.8` against `-565.1` (`140 %`; caught) |
| P-SPA (SPS1a', SPA convention, hep-ph/0511344 Tables 3, 5) | gauginos within `10 %`, soft sfermion masses within `20 %`, `A` terms `8 %`, physical masses `15 %` (the first `4 %` and `6 %` failed; Amendment 2) | `M_1, M_2, M_3` `+3.8, +7.8, +4.9 %`; soft masses `+2.9` to `+18.0 %` (`M_U3` `+18.0`, `M_E3` `+11.0`, `M_Q3` `+9.3`, `M_E1` `+7.9`, the rest under `+4.1`); `A_t` `-3.7 %`, `A_tau` `-1.8 %`; `chi0_1` `+5.8`, `chi+_1` `+5.6`, gluino `+1.9`, `stau_1` `+10.1`, `u_L` `-0.4`, `stop_1` `+13.9`, `m_A` `+2.3 %` |
| P-EW | `mu` within `8 %` of `396.0` | `375.0` (`-5.3 %`) |
| P-yuk | within `2e-3` of `masses::flow` | agree to the printed digits: `y(1 TeV) = 0.8513, 0.8111, 0.4988` in both |
| P-I | `I(a,a,a) = 1/(2a)`, `I > 0`, symmetric | passes |
| P-MP | within a factor `10` of `6.7e32` yr | `5.51e33` (`W = 0.049`, ratio `8.2`); `6.85e32` (`W = 0.139`, ratio `1.0`) |
| P-eig | `sum m^2 = Tr M^2` to `1e-9`; bino limit | passes; bino fraction `> 0.999` |

The first run of P-SPA, at the staked `4 %` and `6 %`, failed on `M_2` (`+7.8 %`); the soft equations are one loop and SPheno's are two loops, and Amendment 2 recorded the reading and widened the tolerances before the scan ran. The spectrum numbers above carry that bias: gaugino masses `4` to `8` % high, `m_U3` up to `18` % high, `m_E3` `11` % high, relative to the two-loop code.

## Notes on the table

- `y_U = 0.5666` at `tan beta = 48.9` (`solve_yu`, `m_S = 1` TeV); MASSES1's `0.601` is its `tan beta = 50` value. `M_U` and `alpha_U` come from the nine-knot table in `ln m_S` and agree with the exact `masses::gut` at 1 TeV to `1e-4`.
- `m_h` is not read: at tree level it is `M_Z` at this `tan beta`, and the stops are multi-TeV.
- `M_U` of the survivors reaches `1.86e16`, `0.5 %` above the epoch's `1.85e16`, from the linear interpolation at `T_SUSY = 522`.
- Credit: Hall-Rattazzi-Sarid and Carena-Olechowski-Pokorski-Wagner (`Delta_b`); Carena-Pokorski-Wagner (`T_SUSY`); Martin-Vaughn and Martin's primer (the equations); the SPA convention paper (the benchmark); Murayama-Pierce, Goto-Nihei (the dimension-five amplitude's structure); Aoki et al. (the matrix elements). The finding that Yukawa-unified SO(10) wants a heavy spectrum, a bino or stau lightest partner and a large Higgs splitting is the known one of Baer-Ferrandis and Blazek-Dermisek-Raby, reached here from the engine's own `M_U`, `alpha_U`, `y_U`, `tan beta` and window.
