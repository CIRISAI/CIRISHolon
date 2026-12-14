# FIRST-FILL-1, the pre-freeze review

Stake: `conformance/omega/FIRST_FILL1_STAKE.md`, branch `omega/first-frame-rates`, commit `0fa5211f`. One adversarial
review, by a fresh agent, before the freeze. I read the stake twice, and I read the records it cites at the lines it cites:
`walk.rs` (`source`, `tick_data`), `first_heat2_a2.rs` (`ext_grid`, `late_on`, `rich_on`, `a_on`, `z_first`, `A2_CELLS`),
`holon-closure/src/frame.rs` (`frames_per_hubble_time_at`, `washout_k`), `FIRST_HEAT1_STAKE.md` and `_RESULTS.md`,
`FIRST_HEAT3_STAKE.md` (H0, G-A, B-OVERFULL), `FRAME_JOIN1_STAKE.md` (line 29 and "The band"), `JOIN_RATE1_RESULTS.md`,
`CAMPAIGNS.md` 117 to 122, lane W's `LANE_W_LOG.md` and `SPEC_S1X_AMEND8_A1.md` on `kernel/lane-w`, `StraightLine.lean`
step 5 (`step5_no_change_no_matter`, `one_frame_apart`), and `CLOSED_GROUP.md` at `bcf8b04c`. I opened the paper
(arXiv:1202.1288v2) from its PDF. I opened no sealed record, and the stake depends on none.

Every number I computed is off the staked point. My Bessel integrations use `K = 1` and `K = 10`, not `2.864`, and an
overlap per unit `K`. Nothing I computed is a value of `A_X`, `R`, `G_Y` or `G*`.

## B: blocking (the read cannot be trusted as staked)

**B1. The fast-rate limit is not A2, so G-FAST and every `R = A_X / A2` compare two different objects.**
The stake says (G-FAST): "the fast-rate limit recovers A2", with the derivation "the lag of a relaxation at rate `D_X` is
`x = -(dN_eq/dz)/D_X` ... at most `8.3e-8` ... of `N_eq`".
*Evidence.* The derivation bounds the fast run's `x` against **zero**. A2's `x` is not zero below `z = 1`. A2 starts filled
(`x0 = 0`) and evolves under the record's `D` alone. That `D` is small at small `z` (`D ~ K z^2 / 2`), so `N_N` lags behind
the falling `N_eq` and `x` grows positive: the standard over-abundance of a thermal start. Off the staked point I
integrated the record's own equation from `z = 0.02`. It gives `x(1) / N_eq(1) = 0.212` at `K = 1` and `0.108` at
`K = 10`. At `G = 2^16`, by contrast, `x` is pinned to about `0` up to `z_Y = 1`, and then the run is released. So the
fast limit is a third object: the heavy state held at equilibrium up to `z = 1`. A2's source `g = D x` is positive on
`z < 1` and stays that way into the decay era, and the fast limit removes that. The two excesses differ by an amount of
order the over-abundance, against a `tol` of order `1e-3` to `2e-2`. G-FAST then goes red, and the line takes no read.
If it goes green, that is a coincidence of the size of the over-abundance, not a gate. The same mismatch sits inside
every branch of lines Y and G. At large `G`, `R` tends to `A_eq / A2`, not to `1`, and the approach is algebraic (see B3).
*Fix.* Take the reference from the same equation: `A2_X(G)`, the filled start (`x0 = 0` at `z_first`) under the **same**
`D + D_X`. Then `R_fill(G) = A_X(G) / A2_X(G)`. The difference of two solutions of one linear equation decays as
`exp(-integral of (D + D_X) dz)`, so the fast limit gives `R_fill -> 1` exponentially. G-FAST becomes a true gate, and
its derivation is that exponential. Stake the record's comparison separately, as its own view or line:
`A2_X(G) / A2` says what the rates do to the record's filled excess (it carries M1 and M2).

**B2. G-RICH "at any `G_k`" makes line G unreadable by construction.**
*Evidence.* As `G` runs from `2^-16` to `2^16`, `A_X` goes from the empty start's sign to the filled start's sign
(FIRST-HEAT-1: `R_A = -0.0165` and `-0.519`, against A2 positive). So it crosses zero on the grid. Near that crossing,
the record's error `err = |r_top - r_mid| / |r_top|` (`rich_on`) diverges, and the order fit on `ln |net|` breaks. Any
`G_k` within a small factor of the crossing fails `tol <= 0.02` or the order band `[0.98, 1.05]`. Then G-NOT-READ fires
("G-RICH fails at any `G_k`"). Line Y can land on the same crossing at `G_Y`.
*Fix.* Require G-RICH only at the `G_k` that enter `G*` (from `k*` to `16`). Bound the error on an absolute scale,
`e(A_X) |A_X| / |A2_X| <= 0.02`. Print every other point with its order and its error, and let those points decide
nothing.

**B3. `G*` is set by the instrument's Richardson error, not by the physics.**
*Evidence.* `G*` is "the smallest `G_k` such that `|R(G_j) - 1| <= tol(G_j)`", with `tol` the measured Richardson error.
Under the stake's reference (B1), the residual `R - R(infinity)` from the lag falls as `1/G`, so `G*` scales as
`1/tol`. A factor of 10 in the rung error moves `G*` by a factor of 10 and can carry it across the edge `1`. The branch
G-SLOW against G-FAST is then decided by the precision of the rungs.
*Fix.* B1's reference makes the approach exponential, `G* ~ z_first ln(1/tol)`, so `tol` enters only through a
logarithm. Also put the bar for `G*` on a fixed edge that comes from the record and not from the run, for example the
G6 ceiling `0.01`, and print `G*` at the measured `tol` beside it.

**B4. Two plants cannot convict their gates, so by the stake's own rule two gates cannot be admitted.**
- *P-ZERO-ON.* G-ZERO starts at `z0 = 3.910` and `1.339`. The added rate acts only "for `z <= z_Y`", with `z_Y = 1`, so
  `D_X` never acts in G-ZERO's run. The `g` table is equal in every bit with the plant on, and the plant passes. *Fix:*
  start the plant's run at or below `z_Y` (for example at `Z0` with `N_i = 0`, against `late_on` at `Z0`). Or set
  `z_Y = infinity` in G-ZERO and print that.
- *P-A2-STEP at `a = 1`.* `z_first = 0.010893 > Z0 = 0.01`, and `ext_grid` then returns the record's grid unchanged
  (`if z_min >= Z0 { return (base, 0) }`), whatever `step_mult` is. The plant does nothing at `a = 1`. *Fix:* convict
  G-A2 at `a = 1` with a plant that acts on that cell's grid or start, for example the start index moved by one point.
  Or state that G-A2's step plant is staked at `a = 3.53` only, with a second plant at `a = 1`.
- In the same place: at `a = 1` the run starts at the first record grid point at or above `z_first` (`start_index`),
  not at `z_first`. Say so in section 2.

**B5. "No equilibrium assumed" is false as staked, and Y-FILLS's statement claims more than the read gives.**
*Evidence.* Section 2 puts "every other state in the bath at `T_1`". Line Y's rate holds only in "a hot electroweak
plasma that is fully equilibrated" (paper, section 2, verified). Campaign 119's own premise is that this bath is not in
equilibrium at the first frame: "the gauge rates, of order `alpha^2 T`, are slower than the expansion" (`CAMPAIGNS.md`
119). By the stake's own identity, a gauge rate `alpha_U^2 T` has `G = alpha_U^2 sqrt(2a/h)`, which is about `1e-3`
times `sqrt(2a/h)` (below `1e-3` for any width of order one). It reaches `Gamma = H` only at `z = z_first / G`, far past
`z = 1`. Section 8 nonetheless says, under Y-FILLS, that "the excess the record's loop uses follows from the first frame
with no equilibrium assumed". H0 also takes a radiation bath with `g* = 228.75` from the first frame.
*Fix.* Name the thermal bath as a ruling with its regime (R-BATH), and drop "no equilibrium assumed" from the title and
from section 8. Then do one of two things. Either stake the bath's thermalisation as a line, using the identity
(`G_A` against the `G*` the filling asks for). Or restate what the read covers: the heavy state filled from a bath held
thermal. Name the bath's own thermalisation as the part of campaign 119 that is owed.

## M: major

**M1. The primary counts the inverse decays twice.** Table 2 is "Production rate Γ of massless right-handed neutrinos
from 1 ↔ 2 scattering including gauge interactions", and its processes include "the inverse decay φℓ→N" (paper,
section 2). Section 5 says that near `z = 1` "our result for the complete 1 ↔ 2 rate is approximately equal to the
inverse decay rate". The primary adds `Gamma_12` on top of the record's `D`, which already holds the inverse decays.
Off the staked point, the record's own filling `integral of D dz` over `[0.02, 1]` is `0.135` per unit `K`. That is
the same order as the forecast's `0.3` e-folds from `D_X`. Row S's "overlap" is printed, but it decides nothing.
*Fix:* in the primary take `D_X` from the 2 → 2 part alone (Eq. 29), with the record's `D` standing for the 1 ↔ 2
part. Print the version that also carries `Gamma_12` beside it. Or replace `D` by the 1 ↔ 2 rate for `z <= z_Y` and say
which one the record's `K` stands for.

**M2. Where the scatterings enter the source decides the branch, and the choice is not named as a ruling.** The primary
lets `D_X` fill `N` but keeps the source `g = D x`. The literature's treatment puts CP violation from the `Delta L = 1`
scatterings into the source and the washout at about the same `epsilon`: Pilaftsis and Underwood, hep-ph/0309342;
Giudice et al., hep-ph/0310123; Nardi, Racker and Roulet, arXiv:0707.0378. I cite all three from memory; verify each
before citing. That treatment is row S's form. Leaving the scatterings out of the source removes the wrong-sign
production during filling, and that pushes `R` toward `1`, so the choice decides the branch. *Fix:* state the primary's
form as a ruling with its source and its direction of bias. Or stake row S as a second line with its own branches,
exactly one firing per line, and say which line section 8's statements rest on.

**M3. The derived cell is neither read nor named.** The cell was derived today as a third of `4 sqrt(ln 2)`, which is
`1.110` Planck lengths (`CLOSED_GROUP.md` item 7, at `bcf8b04c`). The stake reads at `a = 1` and `a = 3.53` and does not
mention `1.110`. Which length `a` is also goes unsaid. `T(n) = M_Pl / sqrt(2 h a n)` makes `a` the frame's duration in
Planck times. If that is the cell, the derived point is `1.110`. If it is the step of three cells, it is `3.330`. The
old `3.53` was "the measured cell width" (FIRST-HEAT-1) and is now read as the step (`CLAUDE.md`, "1.08 to 1.24 Planck
lengths from the measured step over three"). *Fix:* state what `a` is. Add the cell at the derived width, with its `M`,
`n'`, `kappa` and `z_first` from the record's rule (CELL_WIDTH-1), or name that cell as owed. Say whether the two
widths read bracket it.

**M4. The new equation runs only in the referee's language.** The filling integrator, the one thing this stake adds,
lives in `examples/first_fill1.rs`. G-K certifies lane W's walk of the tables, and G-ARITH checks closed forms. Nothing
implements the `D_X` integrator a second time. G-ZERO and G-INT exercise it, but only against itself and a closed form
(with B4, G-ZERO does not exercise it at all). Rule 3 says Rust is the referee, not the instrument. Lane W also has a
certified device unit (`sxw.cu`, XW6 green), yet the stake says "No graphics card" without giving the reason. *Fix:*
add a gate G-X. Have the host (`first_fill1.mjs`) or a WAT unit compute the heavy state's `x` table, and compare it bit
for bit with the builder's at two `G` values and both widths, with a plant (one `dm` term dropped). Or cite lane W
section 0's platform mode as covering this table explicitly, with the line of the spec that says so. Give the reason
for staying off the device.

**M5. Line G's edge `1` is decided by the stake's own identity, so G-SLOW fires by construction.** With
`D_X = G / z_first` and `z_first` near `0.01`, any `G` of order `0.05` already gives about 5 e-folds of filling before
`z = 1`. Once B1 is fixed, `G* ~ z_first ln(1/tol)` sits far below `1` at both widths. G-FAST cannot be reached by any
plausible outcome, so the edge carries no information. *Fix:* put line G's edge on the walk's own rate, `G* / G_Y <= 1`
against `> 1` ("the paper's rate is enough" against "the filling asks for more than the paper's rate"). Print `G*`
against `1` beside it.

**M6. Line Y mixes two regimes inside one sum.** Eq. (29) is evaluated at the unified coupling held flat, while
`Gamma_12 = 5.0e-4` is the Standard Model's 1 ↔ 2 rate at its couplings run to `mu = 2 pi T` at `T = 6.71e9` GeV.
The paper says gauge interactions "enhance the rate by almost a factor 3", so the 1 ↔ 2 rate rises with the gauge
coupling. The beside row at Table 2's first entry (`9.5e-4`, at `T = 100` GeV) does not bracket the unified coupling in
any stated direction. *Fix:* name the ruling with that regime, and print the row with the 2 → 2 part only (with M1).

## S: should fix

**S1. The tolerance's definition does not match the record's code.** The stake defines `e = |f(128) - f(64)| / |A|`
("FIRST-HEAT-2's bar form"). `rich_on` computes `err = |r_top - r_mid| / |r_top|`, the relative difference of the two
Richardson extrapolants. Quote the code's form.

**S2. The band `1/1.15` is on `d`, not on `R`.** `FRAME_JOIN1_STAKE.md`'s band is the `+-15 %` on the conversion `d`,
which scales both excesses alike and cancels in `R`. Keep the edge if you want it, but state its derivation as "a shift
of the excess smaller than the record's uncertainty on `d`". As written it is cited as if it were a band on `R`.

**S3. G-REC names no file and line for each string.** `0.010893` and `0.007008` are not the strings in `A2_CELLS`
(`0.0109`, `0.0070`). Give each string its file and line, or mark it as computed and move it to G-ARITH.

**S4. `z_Y` in G-INT and G-FAST.** G-INT runs a constant `D_X = 1` "to `z = 60`", but the builder applies `D_X` only for
`z <= z_Y`. State `z_Y = infinity` for G-INT, and state G-FAST's `z_Y`.

**S5. The two widths together, and the look-elsewhere count.** Say what the stake states when `a = 1` and `a = 3.53`
fire different Y branches, and which width section 8's "the row carries the run" needs. Print the count of what is read
and what is shown: 2 widths in line Y, 2 times 33 points in line G, and the 4 beside rows.

**S6. The partner.** The stake says "the heaviest state and its partner are empty", but carries one equation. Say that
one `N` equation stands for the pair (the doubled width in `K`), and that `F_susy` carries the sneutrino's own filling.

## N: notes

- **N1. The transcription checks out against the PDF (v2).** I checked the section 2 definition of `Gamma` and the
  regime quotes, Eq. (3) for `h^2`, Eq. (29)'s form and its prefactor `1/(1536 pi)`, `c_Q = 2.52` (30), `c_V = 3.17`
  (31), `mu = 2 pi T` with one-loop running, Table 2's first and last rows with `m_H = 125` GeV, and section 5's "we
  cannot expect our 2 → 2 results to be valid in this region since they were obtained by neglecting `M_N`". Each one
  matches. v2 corrected `c_V` (arXiv comment), so `SOURCE.txt` should name v2. Dividing by `n_eq` with two helicities is
  the standard per-particle relaxation rate.
- **N2. The other arithmetic checks out.** `y^2 = 4 pi h K M / M_Pl` agrees with `FRAME_JOIN1_STAKE.md` line 29 and its
  doubled width. The identity `D_X = G / z_first` holds, and so do `T(n)`, `z(n)` and `n = n'/(2a)` at `z = 1`.
  `frames_per_hubble_time_at` counts Planck times per Hubble time, so `n'` is "frames" only at `a = 1`. The formulas are
  consistent, and the wording should say what `n'` counts.
- **N3. M-HUGE-TIMES-TINY's number is low by about `1e2`.** Near `z = 1` the grid step is `1.09e-3`, so at `G = 2^16`
  the product `dm h` is about `6.5e3` there, not 60. `exp(-dm h)` then underflows to exactly `0`, and the step returns
  `x = fm / dm`. That is harmless. Correct the stated number.
- **N4. The spine reading is right.** `step5_no_change_no_matter` and `one_frame_apart` exist, the stake changes only the
  travel, and the witness line is correct.
- **N5. The wording is clean.** The stake has no hedge words and none of the forbidden words. Its forecast and the
  drafter's arithmetic at the staked point are stated openly, which is what the rules ask.
- **N6. Section 8 moves no row by itself.** It correctly lists the gauge class, `F_susy`, `F_U` and the `T ~ M` rate as
  owed. With B5 and M1 to M2 fixed, Y-FILLS states the filling under named rulings.

## Verdict

The stake needs line G and its reference restated, then the remaining fixes, then the freeze. The reference is the
centre of it. A2 has no added rate, so it is not the limit of the empty start under fast rates (B1). That one fault
spoils G-FAST and the bar of every branch, and it makes `G*` a measure of the Richardson error (B3). The fix is
`A2_X(G)`, the filled start under the same rates. It turns the fast limit into an exponential, so the gate is a real
check, and it separates the filling question (`A_X / A2_X`) from what the scatterings do to the record's excess
(`A2_X / A2`, which carries M1 and M2). B2 and B4 are mechanical: one gate taken at the sign crossing, two plants that
do nothing. B5 is about what the stake claims: as written it assumes the bath that campaign 119 questions. After B1 to
B5 and M1 to M6, freeze it.
