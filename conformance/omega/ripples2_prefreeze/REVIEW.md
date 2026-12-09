# Blind review: RIPPLES-2 stake (draft, uncommitted, `stake/ripples2`)

Reviewed file: `/home/emoore/CIRISHolon/.claude/wt-ripples2/conformance/omega/RIPPLES2_STAKE.md`, 614 lines, read end to end.
Context read: `CLAUDE.md` (campaign rules, the maximal); the frozen `RIPPLES1_STAKE.md` on `origin/main` (C4, C6, line T,
line R); `Ripples.lean`; `StraightLine.lean` (`span_frame`, `cone_frames`, `run_mover`, `step1_one_cell_per_frame`,
`frame_turn`, `frame_axes_differ`, `frameCos`, `Step10`); `Drive.lean` (`whole_hop_front`, `m_tick_slab_perm`,
`m_tick_slab_bulk`); `OffsetWalk.lean` theorem names; `FIRST_HEAT3_STAKE.md` on `frame/first-heat2-instrument`;
`FIRST_HEAT2_RESULTS_PART2.md` at `8717065d`; `DRIFT2_RESULTS_LINE.md` on `omega/drift2-run`. Barrow and
Albrecht-Magueijo read in full text on ar5iv (astro-ph/9811022, astro-ph/9811018).

Numerical checks stayed off the staked point: no `p_j`, no `eps_j`, no `A_1` at `omega = 5.719` for a staked window, no
carrier read. Scripts: `check.py`, `mellin.py` in this directory.

## What checks out

- **Line H arithmetic, all of it.** `K1 = 1.3407e27` (`a = 1`), `7.1357e26` (`a = 3.53`); `ln`, `log2`, `log3` as printed;
  unturned cover frame `4.494e53`, `1.273e53`; the `lambda` table for `M = 1, 3, 91, 5206, 1e10, 1e40` to four figures;
  `2(m + 2) = 2.68e27`; `91`/`90`/`100`/`99` frames (`2^90 - 1 < K1 <= 2^91 - 1` at `a = 1`); `lambda(91) = 6.39e27`;
  top speed `3` covers at `4.99e52`; `3 X_0(91) = 53.01`; `chi_* / (1/k*) = 693.6`, `K_sky = 9.300e29`, `4.950e29`.
  The record's `k*/T_g,0 = 5.2855e-27` and `h = 25.1067` are as cited; `1/k* = 1.34e27` Planck lengths is right, and the
  record's "wavelength `1.3e27`" is `1/k*`.
- **Line L's derivations.** Tier `j` closes at frame `j` from the block centre (reach `(3^j - 1)/2`). `p_j` is an exact
  sum over `18^j` strings (see S3 for the step the stake leaves out). `|p_j - p_inf| <= (3/2) 3^-j` holds by the coupling
  of top digits (unitality plus the axis turn), with `prod (1 - |x_i|)` 1-Lipschitz in each coordinate. `p_j >= 1/6`
  (top digit's double hop, `|X| >= (3^(j-1) + 1)/(2 3^j)`) and `p_j < 7/8` hold; `min q = 7/64` on `[1/6, 7/8]`;
  `96/7 = 13.714`; the slope bound gives `0.6455` (`j = 3`), `0.1688` (`j = 4`), `7.95e-27` (`j = 57`).
- **The windows' closed forms**, checked against direct quadrature at `omega = 3` and `8`, `s = 0, 0.3, -0.2`: W-GAUSS,
  W-POISSON, W-ROOT (`(1/beta) Gamma((3 - s + i omega)/beta)`) and W-TOPHAT (`2(3 - s)/sqrt((3 - s)^2 + omega^2)`) agree
  to every printed digit. `A_1` falls monotonically with `s` for W-ROOT at both test frequencies, so "W-POISSON stays above
  the bar for every built `s`" and "W-ROOT reaches the bar only at large red `s`" have the right sense. The G-WIN plant
  formula `2 sqrt((pi omega/2)/sinh(pi omega/2))` matches quadrature at `omega = 3, 8`. Curvature widths `1/sqrt(3 beta)`
  = `0.408, 0.577, 0.816`; `w = 0.624` and `0.507` thresholds are right. W-ROOT's profile peaks at `x = 36`, so the carrier
  (top-tier `x` from `9` to `27` over the period) does not resolve it: deciding the ripple on the long ladder is correct.
  The 64-point DFT error for a top-hat ladder is `4.02e-4`, independent of the jump's phase on the grid (checked at
  factors `2`, `4`, `e^(2 pi/8)`), so G-WIN's `1e-3` for W-TOPHAT is derived.
- **Line A arithmetic.** `A_s ln 3 = 2.306e-9`; `c_P` `2.64e-9` to `1.38e-8`; `u` `9.604e-5` to `1.452e-4` (ratio
  `1.512`); `n_r` `3,444` to `5,206`; at `n_r = 90.1`, `A_s` `3.07e-6` to `7.01e-6`, `1,461` to `3,339` times measured;
  the doubling history's P-CLOCK tilt `+0.0317`.
- **Gates.** G-MOVER's `19/27, 0.828532, 0.860590, 0.870313, 0.873450` are exact. G-DRAW: `n_1 = 3.40e7` at `J = 5`,
  five standard errors `4.3e-4 < 5e-4`. Every gate has a plant with a named sector.
- **Splitting line L by window keeps exactly one branch per line:** L-RED and NOT-BUILT are shared and checked first;
  RIPPLED, FLAT and TILTED partition the built case.
- **Writing.** No em dashes, no hedge words, no "input", "fitted" or "counterterm" of the frame ("setting" appears only in
  the theorem name `step10_speed_limit_is_a_setting`).

## MUST-FIX

**M1 (lines 237-243, 255-258, 20-22, 96-97, 529; against 159-168). Line L's turn is one that line H rules out for a local
process.** Line H item 3 says a turn set uniformly over a region at frame 1 is a correlation across that region, which
step 1 forbids; item 4 (P-SPREAD) bounds a turn carried by the walk to at most doubling its reach each frame. Line L's
carrier turns the whole box uniformly from frame 1, with front `3^(n-1)`, so its reach triples each frame
(`R_(n+1) = 3 R_n + 1 > 2 R_n` from `n = 2`). Under line H's own premise the tripling turn is not available to a local
process. Line A then reads the pivot tier at frame `90.1` on the doubling history, a different history from the one line
L's bounds are proved on. The two histories are not interchangeable. Under a doubling turn with blocks of `3^j`, the
ratio `3^j / 2^(f_j)` wanders with the fractional part of `j log2 3`, so `p_j` has no fixed point. The digits are no
longer a unique representation, so interference returns, and the `(3/2) 3^-j` bound does not carry over.
*Fix:* name the tripling turn as a premise (P-TRIPLE: a turn of factor `3` per frame, set uniformly from frame 1,
which is the setting line H item 3 calls the horizon problem moved into the turn). Retitle and restate line L as "the
ladder the tripling turn gives", not "built causally". Say in line A that the doubling history of line H is not the
history on which line L's flatness is derived.

**M2 (lines 96-97, 237-243, 594). P-READ moves P-LADDER's tier grid into the first frame; it does not remove it.** In
each realisation the tier-`j` grid has one offset shared by every block in the universe. Exactly one tier-`j` walker sits
in each tier-`j` block: a count that is exactly `1` across `3^j` cells at frame 1 is a correlation across the block. The
read projects onto a block that only this grid defines. Offset averaging (M-HOMOG) homogenises the ensemble, not a
realisation. Independence between blocks and tiers is exact, but it is built in by giving each block its own walker; it
is not read. What is causal is the outcomes' randomness and their read frames.
*Fix:* name P-GRID (the tier grids and one walker per block, laid at the first frame) as the residue of P-LADDER. Change
"causal by construction" (lines 96-97) and "independent ... because each is a separate read" (241-243) to say that
independence is P-GRID's and the timing is causal.

**M3 (lines 448-449, 466-467, 363-365, 459). The FLAT/TILTED split compares numbers from two different regimes.** `s_top
= s_4` is a slope at tiers `4` and `5` (blocks of `81` to `243` cells). The FLAT edge `0.0435` is the measured tilt at the
pivot, tier `~57`. The stake itself forces the pivot slope to `8e-27`. A finite-tier transient can fire BUILT-TILTED
with no bearing on the pivot, and BUILT-FLAT confirms nothing the bound has not already forced. `A_1(W)` is likewise
computed "with the read `s_top`" for a ripple at the pivot, where `s = 0` is forced. (No ripple branch flips within
`|s| <= 0.169`.)
*Fix:* decide FLAT/TILTED on the slope transferred to the pivot's tier, which is the forced `0` plus any `1/j` term
read as in RIPPLES-1 line T. Print `s_4` as the carrier's transient against its derived bound. Compute `A_1` at the
pivot's `s`.

**M4 (lines 484-497, 527-528, against 244-247). P-CLOCK contradicts P-SIZE, and its tilt has the wrong sign against
the measured value.**
(a) P-SIZE gives every tier the same `u` (line 244). P-CLOCK gives `u_j = 1/(2 f_j)`, which depends on the tier's read
frame. On line L's own carrier (tier `j` read at frame `j`), P-CLOCK gives `s_j = (2/ln 3) ln((j+1)/j)` = `1.26, 0.74,
0.52, 0.41` for `j = 1..4` **[checked]**: under P-CLOCK, `s_top = 0.41` and every line reads BUILT-TILTED.
(b) For any history whose cone grows exponentially, P-CLOCK's tilt at the pivot is `+(2/ln 3) ln(f_(j+1)/f_j) ~ +2/ln(3^j*)
= +0.032`, whatever the rate: `+0.0317` (doubling), `+0.0321` (rate `0.0156` per frame, the `n_r ~ 4,000` history),
`+0.0321` (rate `1e-3`) **[checked]**. The measured `s = -0.0351 +- 0.0042` is red, `16` sigma from `+0.032`. The stake's
own line 496 ("a red tilt read against P-CLOCK is a kill of P-CLOCK as the outcome's size") applies to the measured
tilt as it stands.
*Fix:* state that P-CLOCK replaces P-SIZE wherever it is used, and give line L's slope under each. Add a line A
branch, decided by arithmetic before any run, that sets P-CLOCK's forced blue tilt against the measured red one. Name
what line T or `c_P`'s run (campaign 122) owes for the difference, about `-0.067` at the pivot, before printing `A_s`
under P-CLOCK.

## SHOULD-FIX

**S1 (lines 164-168, 224-225). `m_n <= W_n` is not derived from `m_tick_slab_bulk`.** The theorem gives a sufficient
condition for a bulk site to move exactly `m` steps. `m_tick_slab_perm` holds for every integer `m` at any width
`>= z`, so nothing forbids a larger `m` in a narrow slab. The doubling bound is therefore entirely P-SPREAD.
*Fix:* fold "a region carries a front no larger than its half-width" into P-SPREAD's statement, and write "the edge
`M_P` is derived under P-SPREAD" at line 224.

**S2 (line 166). Units.** `W_n` is comoving and `m_n` is physical.
*Fix:* write `m_n / sqrt(n) <= W_n`, so that `W_(n+1) <= W_n + m_n/sqrt(n) <= 2 W_n`. The bound then stays consistent
with `lambda(91) = 6.4e27` physical, which is below `2^90 sqrt(91) = 1.18e28`.

**S3 (lines 259-266). The exactness of the string sum needs one more sentence.** `p_j = sum Tr[E ... (I/2)]` with no
cross terms holds because a balanced-ternary representation with digits in `{-1, 0, 1}` is unique, so each
displacement `D_j` has exactly one string and no two strings interfere.
*Fix:* state the uniqueness, and that the tripling removes interference in position. Also state that the axis turn
acts on the spin by a unitary, which leaves `Tr[.. I/2]` unchanged. G-KERNEL can check `A_(r+1)(turn d) = V A_r(d)
V^dagger` EXACT.

**S4 (lines 346-358, 408-414). The control's `sigma_1`, `sigma_2` are not specified, and the digit lane cannot give the
unturned `p_2`.** Unturned tier 2 is read at frame `4`. With unit hops, distinct strings reach the same `D`, so the
coherent amplitude sum is needed, and lane D's decoherent formula is not the walk's. G-CAUSAL's "closed form from tiers
1 and 2 alone to `1e-10`" and its plant's factors (`11.7` to `27.0`) depend on a `sigma_3/sigma_2` that is not stated.
*Fix:* stake the control's `sigma_j` (either the coherent unturned leak computed in its own task, or fixed planted
values) and the `sigma_3` the plant uses.

**S5 (line 389). The G-BOUND plant's sector.** With multiplier `1`, `p_j <= 1 - (1 - j/3^j)^3`: `0.298` at `j = 3`, so
"`p_3` falls far below `1/6`" is not guaranteed. The bound is `0.141` at `j = 4` and `0.060` at `j = 5`.
*Fix:* name the sector as tiers `4` and `5`, where the plant is convicted whatever the kernel.

**S6 (line 387, line 523). A tighter bound is available.** Coupling `X_(j+1)` with `X_j` on the shared top `j` digits
gives `|p_(j+1) - p_j| <= 3^-j`, half of G-BOUND's `2 x 3^-j`, and a slope bound of `0.0805` at `j = 4` (`0.0261` at
`j = 5`). Even so, `0.0805 > 0.0435`: the prediction that `s_top` falls inside the FLAT edge "by the size of the bound's
terms" is not derived.
*Fix:* use `3^-j` in G-BOUND and state the FLAT prediction for `s_4` as a prediction without a forced bound (or apply M3
and the question goes away).

**S7 (line 402). G-WIN's W-SHARP to `1e-10` against C-7 compares two different quadratures.** C-7 is a trapezoid with
spacing `0.01` over `ln x` from `-6` to `10`. G-WIN is a 64-point ladder over tiers `-40..40`. W-SHARP's angle-averaged
integrand falls as about `e^(-t)`, so C-7's truncation at `t = 10` is of order `1e-5`, not `1e-10`.
*Fix:* make it one code path (then the check is EXACT), or derive the tolerance from the truncation.

**S8 (lines 109-126, 283). The pivot tier contradicts frozen RIPPLES-1.** RIPPLES-1 used `k* = 2 pi a / 1.3e27`
(`ln(1/k*) = 60.59`, pivot tier `55.2`). This stake uses `1/k* = 1.34e27` (tier `56.86`), a factor of `2 pi`.
RIPPLES-2 is right on the record, but the frozen stake's numbers now disagree with it.
*Fix:* record the correction in a ruling or amendment to RIPPLES-1, committed alone (a price in a regime), and cite it
here.

**S9 (lines 195-200, 545-547). Barrow states the horizon condition himself.** Section 4.2 of astro-ph/9811022 gives
the horizon condition `2 >= 2n + 3 gamma`, "identical to that for the solution of the flatness problem". Eq. (18) gives
`n <= -1` in radiation (non-strict; eq. (19) gives `n <= -1/2` for dust). The convergence is with Barrow's horizon
condition itself, not "there for flatness, here for the horizon".
*Fix:* credit Section 4.2 and eq. (18) and use `n <= -1`. At `n = -1` the reach is shared equally per e-fold rather
than carried by the earliest frames.

**S10 (lines 191-204, 541-544). Albrecht and Magueijo give the size, and a result the stake has to face.** Their Sect.
III eq. (2): `log10(c-/c+) >> 32 - (1/2) log10 z_eq + ...`, which is "more than 30 orders of magnitude" for the
horizon. This converges with the stake's sky row (`K_sky = 9.3e29`): credit it, and remove the line-544 disclosure.
Their Sect. VII eq. (21): a sharp drop in light's speed suppresses fluctuations by `c+/c-`. Their abstract says their
scenario "most easily produce[s] extreme homogeneity", and that perturbations in the earlier epoch need "a rather careful
design of `c(t)`".
*Fix:* credit both, and state whether the ladder's `zeta` survives the switch-off as an owed premise (P-SURVIVE) of
line A. Line 171's "reflects nothing" is about wave reflection, not about perturbation amplitude.

**S11 (lines 353-354, 554). The Abbott-Traschen point needs to be stated in both directions.** The outcome escapes the
conserving tail because P-SIZE lays it on its own block and deposits nothing where the walker lands. If the outcome's
`zeta` is tied to energy the walker carries (P-CLOCK's lagging clock), conservation inside the turned cone gives a
compensated window (`W(0) = 0`). That window keeps the ladder flat but changes its ripple and the control's tail. Lyth,
Malik and Sasaki's conservation, cited for `delta N`, assumes separate universes beyond the Hubble radius, which a cone
turned past the Hubble radius breaks.
*Fix:* say this in one place. Name a compensated window as a sixth line, or state that P-SIZE excludes compensation.

**S12 (lines 469-471, 520-522). The read's own window is W-SHARP.** P-READ reads "inside the block", a cube, so the
window P-READ names is W-SHARP: RIPPLED at `0.281` and A-CUBIC. The other four windows are premises.
*Fix:* lead the line L prediction with L(W-SHARP) as the read's own line, and label the other four P-WINDOW.

**S13 (lines 503-504). The G-A1 plant's sector is wrong.** `H t_frame = 1/n` moves only `n_r` and `A_s` at fixed
`n_r`. The `c_P` range, the `u` range and the tilt are unchanged.
*Fix:* name the sector as the `n_r` and `A_s` rows.

**S14 (lines 544, 559-560). Disclosures of what was not read**, which `CLAUDE.md` forbids.
*Fix:* replace them with what the papers say (see S10 for AM). For Abbott-Traschen, read the abstract and state its
claim.

## NOTE

- **N1 (lines 215-231).** Line H's branch is settled by arithmetic already on the page: REACHABLE-BY-THE-RECORD cannot
  fire (`53` cells against `1.34e27`), and REACHABLE is existential under P-SPREAD. Say that line H is a derivation
  recorded as a branch, and have G-H1 exhibit the history (per-frame `lambda(n)` and `W_n`, wall distance checked).
- **N2 (lines 464, 447).** NOT-BUILT cannot fire: the bounds give `|s_4| <= 0.169` and `q_j >= 7/64`, and a violation
  turns G-BOUND red first. The edge `1.5` is one-sided, so a strongly red `s_top` would count as built. Say so. As
  written, line L's open read is only FLAT against TILTED for the windows under the bar.
- **N3 (line 488).** `log2` of the pivot tier's half-side is `log2(K1/2) = 89.1`. The `90.1` is `log2 K1`. At `89.1`,
  `A_s` is `3.1e-6` to `7.2e-6` (`1,490` to `3,410` times measured).
- **N4 (line 491).** "about forty" is `38.2`.
- **N5 (line 511).** `p_5` within `6.2e-3` of `p_inf` comes from the bound `(3/2) 3^-5`, not from `s_infinity`'s form.
  With two pairs and two unknowns the form has no residual, and its `s_infinity` is forced to `0`.
- **N6 (lines 253, 362-365).** `p_j` does not depend on the box, so `J = 5` repeats `J = 6` for every slope read. Say
  that `J = 6` decides.
- **N7 (line 140).** The unturned cover frame `4.49e53` is H0's held-`g*` regime. FIRST-HEAT-3's re-entry temperature
  `5.444` eV, with real `g*`, gives `1.0e53` through `T(n)`. One clause naming the regime is enough.
- **N8 (Question 5).** The causality control is decided by the read-frame rule. It cannot read flat unless that rule
  is bypassed, which G-CONE plant (a) and G-CAUSAL's EXACT zero convict. It tests the instrument, not the walk.

## Verdict

**FREEZE AFTER FIXES.** The arithmetic, the closed forms, the bounds, the branch structure and the plants are sound,
and every check off the staked point agrees.

The four MUST-FIXes are framing and premise faults, not wrong numbers:
- The tripling turn is a uniform first-frame setting that line H's own P-SPREAD excludes for a local process (M1).
- P-READ's grid is P-LADDER's residue (M2).
- FLAT/TILTED reads a tier-4 transient against the pivot's measured tilt (M3).
- P-CLOCK contradicts P-SIZE, and its forced blue tilt (`+0.032` for any exponential cone) meets the measured red tilt
  (M4).

Each can be fixed in text in one pass: name P-TRIPLE and P-GRID, restate "built causally" as "the ladder the tripling
turn gives, read at causal frames", move the FLAT edge to the pivot, and add a P-CLOCK tilt branch. No instrument
changes. If the drafter wants line L to keep the claim "causal", that is a REWORK: it needs a carrier on a history that
obeys P-SPREAD, where the tripling's exact fixed point does not hold.
