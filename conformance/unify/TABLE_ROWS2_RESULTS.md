# TABLE-ROWS-2: two of campaign 136's owed runs, on the engine

2026-12-07. Runs, not arithmetic: `engine/crates/holon-unify/examples/yu_scan.rs`, `one_coupling.rs`;
`engine/crates/holon-baryo/examples/join52.rs` (FRAME-CHECKS-1's closed loop, section D, at the masses engine's
couplings). Outputs in `table_rows2/`. Nothing here was staked before it was run; the numbers are reported as read.

## (c) The join at the tan beta where it closes

The closed loop (the lightest neutrino fed back until it stops moving; the measured horizon not an input) at the
masses engine's own unified coupling `y_U(tan beta)`, with the top pole mass the same coupling gives:

| tan beta | `y_U` | top pole (GeV) | `K` | `n*` | `T*` (GeV) | horizon predicted / measured | lightest (meV) | sum (meV) |
|---|---|---|---|---|---|---|---|---|
| 50.0 | 0.6006 | 174.8 | 2.375 | `2.235e4` | `1.630e16` | 1.455 | 1.858 | 60.87 |
| 51.0 | 0.6346 | 176.8 | 2.635 | `2.751e4` | `1.469e16` | 1.182 | 2.061 | 61.13 |
| 51.5 | 0.6528 | 177.7 | 2.762 | `3.022e4` | `1.402e16` | 1.076 | 2.160 | 61.26 |
| **52.0** | 0.6719 | 178.7 | **2.887** | `3.302e4` | `1.341e16` | **0.985** | **2.258** | **61.38** |
| 52.5 | 0.6920 | 179.6 | 3.010 | `3.589e4` | `1.286e16` | 0.906 | 2.354 | 61.51 |
| 53.0 | 0.7132 | 180.5 | 3.131 | `3.884e4` | `1.236e16` | 0.837 | 2.449 | 61.63 |

**The loop closes on the measured horizon at tan beta `51.9`** (interpolated between 51.5 and 52.0). There the washout is
`K = 2.86`, the heavy state's epoch `T* = 1.35e16` GeV, the lightest neutrino `2.24` meV and the sum `61.37` meV: the
frame's own stated values, now as the output of the closed loop and not as inputs. **The cost:** at tan beta `51.9` the
same coupling puts the top pole mass at `178.5` GeV against the measured `172.57`, `3.4 %` high, where tan beta `48.93`
fits the top. The excess, the horizon and the top do not close at one tan beta in this engine; the gap is about 3 in
tan beta.

## (b) One measured coupling

The engine's two-loop running started from a meeting scale `M_U` with `1/alpha_U` fixed so that `1/alpha_em(M_Z) =
127.951`, and nothing else measured among the gauge couplings (`m_S = 1` TeV, tan beta 50, `y_U` from `m_tau`):

| `M_U` (GeV) | `sin^2 theta_W(M_Z)` | `alpha_s(M_Z)` |
|---|---|---|
| `1.494e16` (the engine's own, from two measured couplings; the check) | 0.23123 | 0.11963 |
| **`1.353e16`** (from the horizon and the Higgs value) | **0.23165** | **0.11793** |
| `1.08e16` | 0.23261 | 0.11423 |
| `1.86e16` | 0.23030 | 0.12359 |

Measured: `0.23122` and `0.1180 +- 0.0009`. At the scale the horizon gives, `alpha_s` comes out at `0.1179` (within its
error) and `sin^2 theta_W` at `0.2317`, `0.2 %` high. The one-loop shift of TABLE-ROWS-1 is confirmed by the full run.
The scale `1.353e16` rests on a unit Dirac coupling in `rho_Lambda^(1/4) = v_u^2/M`; with the engine's coupling it moves
(campaign 130).

## The top at the closure: what the partner scale and the bottom threshold do

`top_closure.rs`, output `table_rows2/top_closure.txt`. For the partner scale `m_S` from 500 GeV to 5 TeV and the
down-type threshold `Delta_b` from 0 to 0.3, the tan beta at which the top pole mass is the measured `172.57` GeV and the
coupling `y_U` there:

| `m_S` (GeV) | tan beta at the measured top | `y_U` there | `m_b(m_b)` at `Delta_b` = 0, 0.2 |
|---|---|---|---|
| 500 | 48.52 | 0.5619 | 4.95, 4.25 |
| 1000 | 48.93 | 0.5674 | 4.90, 4.21 |
| 2000 | 49.33 | 0.5733 | 4.86, 4.16 |
| 5000 | 49.87 | 0.5816 | 4.81, 4.11 |

The loop closes on the measured horizon at `y = 0.6687` (interpolated in section (c)). Where the top fits, `y_U` is
`0.562` to `0.582` at every partner scale; `Delta_b` fixes the bottom (`4.18` near `Delta_b = 0.2`) and leaves `y_U`
unchanged to five figures. Neither closes the gap: at the coupling the top fixes, the closed loop's horizon is about
`1.9` times the measured one (section (c), and FRAME-CHECKS-1's `1.8899` at `y = 0.5673`). The gap is 15 % in the
coupling, and it is between the top and the joining relation, not inside either. What remains to move it lies in the
joining relation's own pieces: the cell width (one Planck length here), the reader's coefficient, and the unit Dirac
coupling in the seesaw (campaign 130).
