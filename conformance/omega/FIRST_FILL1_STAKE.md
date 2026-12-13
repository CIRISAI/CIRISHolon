# FIRST-FILL-1: the heaviest state filled by the walk's own rates, frame by frame from the first frame

Campaign 119, with 117. Draft for one adversarial review, committed alone before any code. No instrument for this stake
exists, and no walk value of it has been computed. Records will be `conformance/omega/first_fill1_runs/`.

## Seen when this was written

- **The survey** `conformance/kernel_spike/SURVEY_FIRST_FRAME.md` (worktree `wt-spike`, read-only), all of it; its row P3
  scopes this stake: "carrier a per-frame rate table (gauge `alpha^2 T`, Yukawa `0.7` to `2`, inverse decays); views
  `Gamma/H` per frame, `N_N(z)`, the excess; gate: A2 in the fast-rate limit; plant: rates times zero gives the empty start
  (`-0.0165`, `-0.519`)".
- **The record read**: `FIRST_HEAT1_STAKE.md` (lines 1 to 300), `FIRST_HEAT1_RESULTS.md`, `FIRST_HEAT1_AMEND1_RESULTS.md`,
  `FIRST_HEAT2_RESULTS.md`, `FIRST_HEAT2_RESULTS_PART2.md`, `FIRST_HEAT3_STAKE.md`, `FIRST_HEAT3_B3_RESULTS.md` (lines 1 to
  40), `first_heat2_prefreeze/REVIEW.md` (item M4 and M6), `first_heat_prefreeze/NOTES.md` (lines 125 to 145),
  `ERRATA_2026-12-07.md` rows 1 to 6, `FRAME_JOIN1_STAKE.md` R1 to R3, `CELL_WIDTH1_RESULTS.md` (lines 14 to 22),
  `conformance/unify/JOIN_RATE1_STAKE.md` and `JOIN_RATE1_RESULTS.md` (lines 1 to 40), `CAMPAIGNS.md` 117 to 122,
  `STEELMAN.md` (floors 5 and 6, the fair table's row, "The owed edges", lines 55 to 90), `PRIOR_ART.md` lines 155 to 175
  and 397; `engine/crates/holon-baryo/src/walk.rs` (`source`, `tick_data`, `walk`), `src/two_sector.rs` lines 1 to 140,
  `examples/first_heat.rs` (the late builder) and `examples/first_heat2_a2.rs` (`ext_grid`, `late_on`, `a_on`, `z_first`);
  `holon-closure/src/frame.rs` (`frames_per_hubble_time_at`, `epoch_temperature_gev`, `washout_k`); on `kernel/lane-w`
  `SPEC_S1X_AMEND8.md` sections 0 to 2 and `LANE_W_LOG.md`; on `kernel/ts-build` the output layout of `SPEC_TS.md`.
- **Lane W's G-A**, green (`LANE_W_LOG.md`, 2026-12-09): `A_th = +1.1526611e-3`, `+2.7844839e-3`; the plant `N_i = 0` at
  `Z0` gives `-2.7193110e-3`, `-6.4239781e-3`; the late empty start reproduces `A_late = -1.8988103e-5`, `-1.4450308e-3`.
- **The rate's source, opened at its PDF while drafting** (arXiv:1202.1288v2, Besak and Bödeker, "Thermal production of
  ultrarelativistic right-handed neutrinos: complete leading-order results"): section 2's definition of `Gamma` ("the number
  of right-handed neutrinos which are thermally produced per unit time and unit volume, at leading order in the Yukawa
  interaction"), the regime ("the high-temperature regime where `M_N << T`", the plasma "fully equilibrated, except for the
  right-handed Majorana neutrinos, which are assumed to have negligible number density", the Standard Model's couplings at
  `mu = 2 pi T`), Eq. (29) with `c_Q = 2.52` (30) and `c_V = 3.17` (31), Table 2 (1 to 2 rate, `m_H = 125` GeV, `T` from
  `1.00e2` to `6.71e9` GeV, `Gamma / (h^2 T^4)` from `9.5e-4` to `5.0e-4`), and the text of section 5 on the region near
  `z = 1` ("we cannot expect our 2 to 2 results to be valid in this region since they were obtained by neglecting `M_N`").
- **The drafter's arithmetic, done in drafting, deciding nothing.** Marked (arith); the instrument recomputes each.
  - (arith) The heavy state's Yukawa from the record's `K`: `y^2 = 4 pi h K M / M_Pl` (from `FRAME_JOIN1_STAKE.md` line 29,
    `K = m~ M_Pl / (4 pi h v^2 sin^2 beta)`, and `y^2 = m~ M / (v^2 sin^2 beta)`) gives `y^2 = 1.389` at `a = 1`
    (`M = 1.8767e16` GeV) and `0.476` at `a = 3.53` (`6.4268e15` GeV); `FIRST_HEAT1_STAKE.md` line 259 prints `y` about
    `1.2` at the first.
  - (arith) The identity `D_X = G / z_first` (section 2) for a rate that grows as `T`, with `G` its `Gamma / H` at the first
    frame; `sqrt(2a/h) = 0.2822` at `a = 1`.
  - (arith, at the staked point, from the paper's numbers) Eq. (29) at the unified coupling held flat (`g^2 = 0.499`,
    `g'^2 = 0.2995`, `h_t^2 = 1/3`) is about `1.1e-3 h^2 T^4`; with Table 2's `5.0e-4` the total is about `1.6e-3`;
    per heavy state about `9e-3 h^2 T`; times `y^2` and `sqrt(2a/h)`, `G_Y` about `3.5e-3` at `a = 1`. Done in the head while
    reading the paper, written down here because it was done. No threshold below is placed from it: every edge is `0`,
    `1`, the record's band `1/1.15`, the record's Richardson errors or the record's `Gamma = H`.
- **The forecast, stated.** With `G_Y` near `3.5e-3`, the identity gives about `0.3` e-folds of filling between the first
  frame and `z = 1`, so line Y is forecast below the band (Y-SHORT or Y-FLIPS; FIRST-HEAT-1's empty start at `z0 = 0.01` was
  `-2.36` of the thermal), and line G is forecast G-SLOW. Either outcome is the read.

## 0. The spine and the record, read first

- **The spine.** `CIRISHolon.StraightLine.step5_no_change_no_matter` (`lean/CIRISHolon/StraightLine.lean`, step 5) proves two
  things: a read that keeps the count and does not change from frame to frame leaves the two sectors with the same count at
  every frame; with changing reads, the two sectors are the same walk with the reads one frame apart (`one_frame_apart`).
  - The theorem's hypotheses are about the read: it keeps the count (`htr`), it keeps the start (`h0`), and the two sectors'
    reads are shifted by one frame (`hs`). The travel `E` is any map.
  - This stake constructs none of these hypotheses and changes no read. Everything it changes sits in the travel: the
    heavy state's number, and with it the source each frame puts into both sectors. The read is the record's (`kappa`,
    unchanged). The case the run looks at is the theorem's second clause with a source that starts empty.
- **The record's mechanism and its start.** The excess is made by the heaviest state (FIRST-HEAT-2 E1: the lighter two fall
  short by `580` and `10.8`). With the heavy states filled at the start the walk gives the record's excess; with them empty
  it gives the wrong sign (FIRST-HEAT-1 FH2, `R_A = -0.0165` at `a = 1`, `-0.519` at `a = 3.53`; at `z0 = 0.01`, `-2.36`).
  The walk started at its own first frame with the heavy states filled gives the record's excess (FIRST-HEAT-2 A2,
  `+1.15264e-3` against `+1.15266e-3`, `+2.78459e-3` against `+2.78448e-3`).
- **What 119 asks.** `CAMPAIGNS.md` 119: "the walk's own rates against the expansion, frame by frame from the first, and the
  heavy abundance and read rate they give with no equilibrium assumed; the heavy states' Yukawa at these masses (`0.7` to
  `2`) carried through". This stake starts the heaviest state empty at the first frame, in a bath of every other state, and
  lets the rates fill it.
- **The instrument and the statement are kept apart (M-INSTRUMENT-NOT-THE-STATEMENT).** The walk runs on the record's
  fixed-duration ladder `edges_tau(n_M, z_s, Z1)` at the rungs `n_M = 32, 64, 128` with Richardson, as every FIRST-HEAT cell
  does. The physical frames are H0's: frame `n` from `t = 0`, `T(n) = M_Pl / sqrt(2 h a n)`, `z(n) = sqrt(2 a n / n')`
  (`FIRST_HEAT3_STAKE.md` H0). The views "per frame" print each rate at H0's frame `n`; the walk's rungs are not H0's frames.

## 1. The question

From the first frame, with the heaviest state empty and every other state in the bath, do the walk's own rates fill the
heaviest state before it decays, so that the excess comes out as the record's filled start gives it?

## 2. The carrier: the rate table and the heavy state's equation

**The heavy state's equation.** In the record's units (`N_eq(z -> 0) = 1`, `x = N_N - N_eq`), the record's equation
(`walk.rs` `source`, `first_heat2_a2.rs` `late_on`) with one added linear rate:

```
dx/dz = -(D(z) + D_X(z)) x + (1/2) z^2 K1(z),      D = K z K1/K2,      x(z_s) = -N_eq(z_s)  (empty)
```

The source into each sector stays the record's `g = D x`, and the washout stays the record's `W = (K/4) z^3 K1(z)`. The
added rates fill the heavy state; they enter nothing else in the primary (row F). The record's exponential integrator is
kept line for line, with `dm = D(zm) + D_X(zm)` in place of `dm = D(zm)`.

**A rate that grows as `T`.** For any rate `Gamma_X = gamma_X T` (every rate among relativistic states, by dimension),
`D_X = Gamma_X / (H z) = gamma_X M_Pl / (h M) = gamma_X sqrt(n'/h)`, constant in `z`, with the record's `M = M_Pl /
sqrt(h n')`. Its value against the expansion at H0's frame `n` is `Gamma_X / H = gamma_X sqrt(2 a n / h)`. Write
`G = gamma_X sqrt(2a/h)`, the rate against the expansion at the first frame. Then (arith, identity)

```
D_X = G / z_first,      Gamma_X / H at frame n  =  G sqrt(n),      z_first = sqrt(2a/n')
```

A rate slower than the expansion at the first frame (`G < 1`) grows past it after `1/G^2` frames.

**The rate table, each rate with its source and its regime (M-REGIME).**

| class | rate | source | its regime | here |
|---|---|---|---|---|
| decays and inverse decays | `D = K z K1/K2`, `K = 2.864` | the record (`walk.rs`; Buchmüller, Di Bari and Plümacher, hep-ph/0401240) | zero-temperature kinematics, the record's model | carried unchanged at every `z` |
| Yukawa production, 1 to 2 with soft gauge interactions and 2 to 2 with gauge bosons and the top | `Gamma_Y = gamma_Y y^2 T` for `z <= z_Y` | Besak and Bödeker, arXiv:1202.1288, Eq. (29) and Table 2 | the Standard Model's plasma at leading order, `M_N << T`, couplings run in the Standard Model to `mu = 2 pi T`, `T <= 6.71e9` GeV in Table 2 | line Y |
| any relativistic rate | `Gamma_fill = gamma T`, `G` on a grid | none: the rate the walk asks for | the walk's own equation | line G |
| the unified gauge interactions of the heavy state above `M_U`, `alpha_U^2 T` | | owed (below) | | not carried |

**Line Y's rate, as transcribed.** Per unit volume, from the paper:

```
Gamma_Y / (h^2 T^4) = (1 / (1536 pi)) [ h_t^2 c_Q + (3 g^2 + g'^2) ( ln(1 / (3 g^2 + g'^2)) + c_V ) ] + Gamma_12 / (h^2 T^4),
c_Q = 2.52,  c_V = 3.17,  Gamma_12 / (h^2 T^4) = 5.0e-4
```

- `h^2 = sum_j |h_1j|^2` (Eq. 3) is the heavy state's Yukawa squared, `y^2 = 4 pi h K M / M_Pl` (section "Seen"), at each
  width's `M`.
- The couplings are held flat at the unified value, as JOIN-RATE-1's primary: `1/alpha_U = 25.179` (`RUNNING1_RESULTS.md`
  line 17), `g = g_U = sqrt(4 pi / 25.179)`, `g' = sqrt(3/5) g_U`, `h_t = y_H = 1/sqrt 3` (`THIRD_JOIN1_STAKE.md` line 58).
- `Gamma_12`, which has no closed form (section 5 of the paper), is held at Table 2's last entry, `5.0e-4` at `T = 6.71e9`
  GeV. A ruling, named.
- **Per heavy state**, the rate the equation carries is the paper's `Gamma` over the heavy state's equilibrium number
  density, two helicities in Fermi-Dirac occupation, `n_eq = 3 zeta(3) T^3 / (2 pi^2)`. A ruling, named. With it
  `gamma_Y = (Gamma_Y / (h^2 T^4)) y^2 / (3 zeta(3) / (2 pi^2))` and `G_Y = gamma_Y sqrt(2a/h)`.
- **Where it acts.** `z <= z_Y` with `z_Y = 1` in the primary: `M_N << T` is the paper's condition, and `z = 1` is where the
  heavy state stops being relativistic. Above `z_Y` the record's `D` alone. The switch is taken at the integrator's
  midpoint `zm`. A ruling, named; rows at `z_Y = 0.1` and `z_Y = g_U` are printed beside.
- **The regime, stated with the number.** Line Y is the paper's Standard Model diagrams at leading order, at the unified
  coupling held flat, carried to `T` from `9.2e17` to `1.7e18` GeV at the first frame. It is a price in a regime the paper
  does not cover, as JOIN-RATE-1 found `4.83e-3` to be (`F_coup = 1.534` at the join's couplings, and the reader at half the
  record's rate). Owed beside it, each one number against line G's `G*`:
  - `F_susy`: the MSSM's production rate over the Standard Model's (the slepton and higgsino channels, the heavy
    sneutrino, the doubled width the record's `K` already carries);
  - `F_U`: the rate in the unified theory's plasma above `M_U` over the MSSM's at the unified coupling held flat;
  - the gauge class: the heavy state is in the sixteen, so above `M_U` the unified vectors couple it to the bath (pair
    production of the heavy state at order `alpha_U^2 T`, with the sixteen's charges under the vectors). Owed as its
    `G_A`, set against `G*`.

**The start.** The first frame of H0 (`FIRST_HEAT3_STAKE.md`): `z_s = z_first = sqrt(2a/n')`, `n' =
frames_per_hubble_time_at(M, 228.75)`, on the grid `first_heat2_a2.rs` `ext_grid(z_first, 1)` (FIRST-HEAT-2's RULING2-1:
the record's grid with points prepended at its own step below `Z0`). Every other state is in the bath at `T_1`; the heaviest
state and its partner are empty, `N_i = 0`.

**The cells.** `K = 2.864`, `p = 0.5`, `d = 8.92e-3`, the record's reader `kappa` per width, as A2:

| width | `M` | `n'` | `kappa` | `z_first` |
|---|---|---|---|---|
| `a = 1` | `1.8767e16` GeV | `1.68561e4` | `0.03582` | `0.010893` |
| `a = 3.53` | `6.4268e15` GeV | `1.43741e5` | `0.10460` | `0.007008` |

(`CELL_WIDTH1_RESULTS.md` lines 19 and 22; `first_heat2_a2.rs` `A2_CELLS`; FIRST-HEAT-2 A1.) At `a = 3.53` H0's first frame
overfills the record's capacity (FIRST-HEAT-3 B-OVERFULL, `4.987`); every statement of this stake at that width says "on
H0's first frame, which at this width overfills the record's capacity".

## 3. The views

- **Per frame** (H0's `n = 1, 2, 4, ...` to the frame where `z = 1`, `n = n'/(2a)`): `T(n)`, `z(n)`, `Gamma_D / H = D z`,
  `Gamma_Y / H`, `Gamma_fill / H` at `G*`, and the reader's `Gamma_tau / H = kappa z`. Printed, deciding nothing.
- **The heavy state's occupation**, `N_N(z) / N_eq(z)` at `z = z_first 2^j` and at `z = 0.1`, `z_Y`, `1`, `3`. Printed.
- **The excess.** `A_X` = the Richardson value of the absolute net (FIRST-HEAT-1's unit, `decays = 1.0`) on the rungs
  `32, 64, 128`, at the cell's `kappa`; `A2` = the same with the heavy state filled at `z_first` (`x0 = 0`, FIRST-HEAT-2's
  A2). The read is `R = A_X / A2`, with `tol = e(A_X) + e(A2)`, each the measured Richardson error `|f(128) - f(64)| / |A|`
  (FIRST-HEAT-2's bar form).

## 4. Gates (a red gate means no staked read is taken)

`u = 2^-53`. Every gate prints every red row (M-FIRST-VIOLATION-ONLY).

| gate | what it reads | green when |
|---|---|---|
| G-ZERO | the builder with `D_X = 0` and the start at FIRST-HEAT-1's `z0` (`3.910` at `a = 1`, `1.339` at `a = 3.53`, the values its run used), `N_i = 0`, on the record's grid | its `g`, `w`, `wc` are equal in every bit to `first_heat2_a2.rs` `late_on` at the same arguments, and `A_X` equals the record's `A_late`, `-1.8988103e-5` and `-1.4450308e-3`, in every printed figure. EXACT |
| G-A2 | the builder with `x0 = 0` at `z_first` | `A2` equals FIRST-HEAT-2's printed `+1.15264e-3` and `+2.78459e-3` within half a unit of the last printed figure, and its Richardson order lies in `[0.98, 1.05]` (FIRST-HEAT-3 G-A's range) |
| G-FAST | the builder empty at `z_first` with `G = 2^16`, the top of line G's grid | `|A_X / A2 - 1| <= e(A_X) + e(A2)`: the fast-rate limit recovers A2. Derivation of why it must: the lag of a relaxation at rate `D_X` is `x = -(dN_eq/dz)/D_X` to first order, and `|dN_eq/dz| <= z/2` at small `z`, so `|x| <= z z_first / (2 G)`: at `G = 2^16` and `z <= 1` at most `8.3e-8` (`a = 1`) and `5.3e-8` (`a = 3.53`) of `N_eq` (arith), far below the record's Richardson errors |
| G-INT | the builder's integrator with `K = 0` (no record rate), the forcing `(1/2) z^2 K1` set to zero, a constant `D_X = 1`, from `x0 = 1` at `z_first` | `x(z_i) = exp(-(z_i - z_first))` within `(3 i + 3) u` relative at grid point `i` from the start, to `z = 60`. Derivation: the grid's differences `z[i+1] - z[i]` are exact (Sterbenz), each step is one `exp` within `2u` and one multiply within `u`, and the reference adds one `exp` and one subtraction |
| G-RICH | every cell read | Richardson order in `[0.98, 1.05]` and `tol <= 0.02`, the sum of the record's two G6 ceilings (`1 %` each, FIRST-HEAT-1). A cell outside is NOT READ |
| G-K | lane W's certified kernel `488faa8a` on every table of the read | the kernel's `OUT` records equal the referee's (`holon-kernel-ref` `Ts`, kernel mode) in every bit, as lane W's XW1 reads them |
| G-ARITH | the host's closed forms against the Rust referee: `y^2`, Eq. (29), `gamma_Y`, `G_Y`, `D_X`, `z_first`, `T(n)`, every per-frame view | each agrees to relative `64 x 2^-52` (under 40 rounded operations and two library calls per form, the same order in both) |
| G-REC | each record string this stake uses, read from its file and line | equal to the stake's string: `2.864`, `0.5`, `8.92e-3`, `1.8767e16`, `6.4268e15`, `1.68561e4`, `1.43741e5`, `0.03582`, `0.10460`, `0.010893`, `0.007008`, `3.910`, `1.339`, `-1.8988103e-5`, `-1.4450308e-3`, `+1.15264e-3`, `+2.78459e-3`, `25.179`, `228.75`, `4.987`; and the paper's `2.52`, `3.17`, `1536`, `5.0e-4`, `6.71e9` against the transcription file `first_fill1_runs/SOURCE.txt`, written from the PDF before the build |

**Plants.** Each is nonzero in the sector the plant acts on, and its gate fails if the plant passes (M-PLANT-SECTOR,
M-PLANT-OBS).

| plant | fault | gate | failing number |
|---|---|---|---|
| P-ZERO-ON | `D_X` left at `G = 2^-16` in G-ZERO's run | G-ZERO | the `g` table differs in bits from `late_on` at every grid point from `i_s + 1` |
| P-A2-STEP | the extended grid built at twice the record's step (`ext_grid(z, 2)`) | G-A2 | FIRST-HEAT-2's G-A2x plant: the step deviation `1.0`, and `A2` moves off the printed figures |
| P-FAST-OFF | the fast run with `D_X = 0`, labelled `G = 2^16` | G-FAST | the empty start at `z_first`, of the sign opposite to `A2` (the record's empty start at `Z0` is `-2.72e-3` against `+1.15e-3`), off by more than `2` against a `tol` of order `1e-3` |
| P-INT-EULER | one explicit Euler step `x (1 - dm h)` in place of `x e` | G-INT | the error per step is `(dm h)^2 / 2` relative; at `z = 1` the record's step is `h = 1.0876e-3` (`ln(6000)/7999`, arith), so `5.9e-7` per step, against `(3 i + 3) u`, below `2e-12` there |
| P-RICH | rungs labelled `32, 64, 128`, built at `32, 64, 256` | G-RICH | FIRST-HEAT-3 G-A's plant: order `1.5011` against `[0.98, 1.05]` |
| P-K | the kernel's last `OUT` word replaced by its next `f64` in the comparison | G-K | one word differs |
| P-LOG | `ln(3 g^2 + g'^2)` in place of `ln(1 / (3 g^2 + g'^2))` in the host's Eq. (29) | G-ARITH | the host differs from the referee by `2 (3 g^2 + g'^2) ln(3 g^2 + g'^2) / 1536 pi`, far above `64 x 2^-52` |
| P-REC | `2.865` in place of `2.864` | G-REC | the strings differ |

If a plant passes its gate, the gate is not admitted, and the amendment that answers it is committed alone before any read.

## 5. Line Y: the walk's Yukawa rates, as the paper gives them

Per width, with `R_Y = A_X / A2` at `D_X = G_Y / z_first` for `z <= 1`, and `tol` its cell's. Tested in order; the first
that holds fires.

| branch | condition | what it states |
|---|---|---|
| Y-NOT-READ | a gate red, or G-RICH fails at the cell | no read |
| Y-FILLS | `|R_Y - 1| <= tol` | the walk's Yukawa rates, by the paper's leading-order formula carried to the first frame, fill the heaviest state before it decays: the record's filled start follows from the empty one, and the filling link is run |
| Y-ABOVE | `R_Y > 1 + tol` | the empty start with the rates leaves more excess than the filled start |
| Y-BAND | `R_Y >= 1/1.15` | the excess falls short of the filled start's by less than the record's `15 %` band on `d` (`FRAME_JOIN1_STAKE.md`, "The band") |
| Y-SHORT | `R_Y > 0` | the excess keeps its sign and falls short by more than the band: the filling at these rates is partial |
| Y-FLIPS | otherwise (`R_Y <= 0`) | the rates leave the wrong sign, as the empty start does: at the paper's rates the filling is the first frame's state, campaign 122's |

**Exactly one fires**: the tests are ordered, and the last is the complement of all the others.

## 6. Line G: the rate the walk asks for

Per width. `G_k = 2^k`, `k = -16, ..., 16`, with `D_X = G_k / z_first` for `z <= 1`; at each `G_k` the cell's `R(G_k)` and
`tol(G_k)`. `G*` is the smallest `G_k` such that `|R(G_j) - 1| <= tol(G_j)` at every `j` from `k` to `16`. G-FAST makes
`k = 16` hold, so `G*` exists whenever the gates are green.

| branch | condition | what it states |
|---|---|---|
| G-NOT-READ | a gate red, or G-RICH fails at any `G_k` | no read |
| G-SLOW | `G* <= 1` | a rate slower than the expansion at the first frame fills the heaviest state, because `Gamma/H` grows as `sqrt(n)` frame by frame; the walk asks for `G*` (to a factor 2) |
| G-FAST | `G* > 1` | the filling asks for a rate faster than the expansion at the first frame itself |

The edge `1` is `Gamma = H` at the first frame, the record's own statement of the gauge rates ("slower than the expansion
above about `1e15` GeV", `CAMPAIGNS.md` 119).

**Printed beside, deciding no branch:** `R(G_k)` at all 33 points; `G_Y` and `G* / G_Y`; line Y at `z_Y = 0.1` and
`z_Y = g_U`; **row S**, the Yukawa rate also in each sector's source (`g = (D + D_Y) x` for `z <= z_Y`, the washout the
record's), with its `R`; the overlap `integral of D dz` over `[z_first, z_Y]`, the part of the record's inverse decays that
the paper's 1 to 2 rate also counts; `Gamma_12` at Table 2's first entry (`9.5e-4`) in place of its last.

## 7. Instrument, named here and built only after the freeze

- **The builder** is a Rust example, `engine/crates/holon-baryo/examples/first_fill1.rs`, built from public functions and
  `first_heat2_a2.rs`'s spans (`ext_grid`, `late_on`, `ticks_abs`, `rich_on`), with the added rate in the integrator's `dm`.
  The pinned files (`walk.rs`, `two_sector.rs`, `lib.rs`, `standard/registry/cosmos.frame.json`,
  `cosmos.frame_join.json`) are not edited.
- **The kernel tier** is lane W, certified `488faa8a` (`kernel/lane-w`, `SPEC_S1X_AMEND8.md`), which walks TS's certified
  `$ts_walk_y` (`e0_two_sector.wat`). The heavy state's equation is source arithmetic, which lane W's section 0 and TS's
  section 0 keep on the host in platform mode and write as the same bits to the referee and the kernel. An amendment to
  `SPEC_S1X_AMEND8.md`, committed alone before the build, adds `first_fill1.rs`'s builder spans to frozen crate 4 with a
  `wframes` mode for its tables (the same amendment FIRST-HEAT-3's A2 owes for `late_on` and `ext_grid`; whichever is
  written first carries both).
- **The host** is `engine/kernel/first_fill1.mjs`: G-ARITH, G-REC, the per-frame views and the branches.
- **The run.** Every build and run goes through the scheduler:
  `~/.local/bin/grace-sched run --owner holon --kind "<what>" --peak <GB> --priority low --wait 86400 --timeout <s> -- nice
  -n 19 <cmd>`, its measured peak declared, at most two threads, one job at a time. The scheduler's `--timeout` is a per-job
  limit and never a sensor (M-IDLE-CALIBRATED-TIMEOUT). The read is made twice, in order, on the certified kernel, and the
  bytes are compared. No graphics card.
- **The processor cost, from the record.** One cell is 3 rungs and 2 sectors on `edges_tau(n_M, z_s, 60)`, about `n_M x
  1800` frames a rung (`n(z) = n_M z^2` frames per e-fold): `806,400` frame-steps a cell. The read is `2 x (1 + 33 + 4)`
  cells with the beside rows, and the gates about 10 more: about `6.9e7` frame-steps, at lane W's `22.78` ns a frame-step on
  the kernel (XW7, `LANE_W_LOG.md`). The tables are the record's `tick_data` on about `8,000` grid points, three a cell,
  single-threaded as FIRST-HEAT-1 and -2 ran them.

## 8. What each outcome states, and what is owed beside it

- **Y-FILLS.** The filling link is run: the walk's own Yukawa rates, at the paper's leading order carried to the first
  frame, fill the heaviest state from empty, and the excess the record's loop uses follows from the first frame with no
  equilibrium assumed. The row "matter over antimatter" carries the run.
- **Y-ABOVE, Y-BAND, Y-SHORT, Y-FLIPS.** The excess from the empty first frame at the paper's rates, as the branch says,
  with line G's `G*` the rate the filling asks for; the gauge class and `F_susy`, `F_U` are owed as one number each against
  `G*`. Under Y-FLIPS the filling is the first frame's own state, which campaign 122 writes down.
- **Line G, either branch.** G-SLOW or G-FAST states the rate the walk asks for, against the expansion at the first frame, frame by frame.
- **Owed beside every outcome (campaigns 117, 119, 122).** The gauge class above `M_U` (the sixteen's charges under the
  unified vectors); `F_susy`; `F_U`; the rate across `T ~ M`, where the paper's condition ends; the `Delta L = 1` scatterings
  in the washout (row S prints their source half only); campaign 121's `Delta L = 2` term; JOIN-RATE-1's H-HALF carried to
  the reader (an amendment of its own, never a quiet change of `c`).

## 9. Prior art

- The production rate of the heavy state from a plasma at `M_N << T`: Besak and Bödeker, arXiv:1202.1288, and its 1 to 2
  predecessor; Garbrecht, Glowna and Schwaller, arXiv:1303.5498. Reproducing their rate is a convergent finding, credited
  to them.
- The empty start and its early negative phase: Buchmüller, Di Bari and Plümacher, hep-ph/0401240; Giudice, Notari, Raidal,
  Riotto and Strumia, hep-ph/0310123, section 4.1; Nardi, Nir, Roulet and Racker, hep-ph/0601084 (`PRIOR_ART.md` C16).
- Thermalisation of the bath after a hot start at order `alpha^2 T`: the record's statement (`CAMPAIGNS.md` 119).
  `PRIOR_ART.md` is searched for it before any page calls line G's number new.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-REGIME,
M-INSTRUMENT-NOT-THE-STATEMENT, M-FIRST-VIOLATION-ONLY, M-IDLE-CALIBRATED-TIMEOUT, M-LOOP-BLIND, M-COND-PROBE,
M-JOINT-PASS-REGION, M-HUGE-TIMES-TINY, M-HOMOG

- **M-SOLVED-THEN-PREDICTED.** A2 and the empty starts were read before this stake; it predicts neither. It reads a new
  object, the empty first frame under the rates, against A2. The forecast and the drafter's arithmetic at the staked
  point are stated at the top.
- **M-BAR-FROM-THE-READ.** The edges are `0`, `1`, the record's `1/1.15` band, the record's Richardson errors and G6
  ceilings, and `Gamma = H` at the first frame. None comes from a value of this stake.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.** Every gate has a plant with its failing number (section 4), each
  in the sector its gate reads: P-ZERO-ON and P-INT-EULER in the heavy state's table, P-A2-STEP in the grid, P-FAST-OFF in
  the added rate, P-RICH in the rungs, P-K in the kernel's records, P-LOG in the host's closed form, P-REC in the strings.
  Each line can fail: line Y has five read branches, line G two.
- **M-REGIME.** Every rate carries its regime in section 2's table; line Y's is a paper's Standard Model rate carried past
  its range, stated with each branch, and its owed factors are named.
- **M-INSTRUMENT-NOT-THE-STATEMENT.** The rungs and H0's frames are kept apart (section 0).
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` bounds a job and senses nothing.
- **M-LOOP-BLIND.** "Loop" names the record's closed iteration of the join and program loops over cells; no holonomy is read.
- **M-COND-PROBE.** "Inside" names an interval or a factor's contents. Line G is read on the same cells as line Y and is
  conditioned on no read.
- **M-JOINT-PASS-REGION.** The two lines read different objects (one rate, and the rate asked for), and every finite `R`
  falls in exactly one branch of each, so there is no joint pass region to exhibit.
- **M-HOMOG.** Contacted only by the scheduler's path (`~/.local/bin`); nothing is placed in space.
- **M-HUGE-TIMES-TINY.** The source's `exp(-(wc_end - wc))` and the integrator's `exp(-dm h)` are the record's forms;
  at `G = 2^16`, `dm h` reaches about `6e6 x 1e-5`, `exp` stays in range, and `fm (1 - e)/dm` is formed as the record forms
  it, with no product of a huge and a tiny number.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
