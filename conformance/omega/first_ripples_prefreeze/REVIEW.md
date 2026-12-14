# Pre-freeze review: FIRST-RIPPLES note (94975fda) and SURVEY-RIPPLES (b38766e5)

Reviewer: a fresh adversarial agent, 2026-12-13. Reading and `node -e` arithmetic only; nothing built, run, edited or
committed. Records read: `CLAUDE.md` (the maximal, writing, how a campaign runs), `FORCE_WHOLE.md` (the ruling of
2026-12-13, commit 24fb99e6), `FIRST_HEAT3_STAKE.md`, `FIRST_HEAT3_CELL_RESULTS.md`, `FIRST_HEAT3_B3_RESULTS.md`,
`FIRST_HEAT3_AMEND5.md`, `RIPPLES1_STAKE.md` ("The slope, derived"), `RIPPLES2_STAKE.md` (line L: P-TRIPLE, P-GRID,
P-READ, P-SIZE), `PRIOR_ART.md`. Outside sources opened by arXiv number or title only.

Counts: **B 3, M 6, S 5, N 1.**

## The arithmetic, recomputed

| quantity | note | recomputed |
|---|---|---|
| `ln K1 = ln(1/((k*/T) T))` | `62.411` | `62.4108` = `60.5048` (`ln(1/(k*/T))`) + `1.9059` (`ln(1/T)`, T per cell) |
| pivot tier `ln K1 / ln 3` | `56.809` | `56.8087` |
| `n_s = 1 - 2/ln K1`, sigma | `0.9680`, `0.73` | `0.96795`, `0.73` |
| tier-exact `1 - 2 log_3(1 + 1/j*)` | `0.9682`, `0.79` | `0.96823`, `0.79` |
| running `-2 / ln^2 K1` | `-5.1e-4` | `-5.13e-4` |
| `p` the measured tilt asks, `0.0351 ln K1` | (not printed) | `2.19 +- 0.26` |
| bath `(15/(4 pi^4 g*)) (k/T)^3` | `2.485e-83` | `2.4850e-83` |
| `S` area, volume; `n` with `1/S = A_s`; `1/(pi a^2)` | `6.27e54`, `8.6e81`, `5,547`, `0.2583` | `6.268e54`, `8.630e81`, `5546.7`, `0.25831` |
| `J = ln(0.05 x 14000) / ln 3` | `5.96` | `5.963` |
| `S_3`, `S_4` at `p_5`; local `f_NL`, `g_NL` | `-683`, `-2.4e7`; `-190`, `-2.8e6` | `-683.2`, `-2.392e7`; `-189.8`, `-2.77e6` |
| `S_3` at `1/6`, `7/8` | `+6.2e3`, `-7.9e3` | `+6247`, `-7920` |
| `M` from `f_NL` at two sigma (symmetric `|f|/sqrt M <= 10.2`) | `346` | `346.2`; with Planck's central `-0.9` kept, `292` |
| `M` from `g_NL` at two sigma | `22` | `21.3` (symmetric); `14.7` with the central value kept |
| `M u^2 = A_s ln 3 / (q j*^2)`, `u` at `M = 346` | `2.89e-12`, `9.1e-8` | `2.886e-12`, `9.13e-8` |

Every printed number reproduces from the note's own formulas. The findings below are about what the formulas mean,
what they rest on, and what the text claims.

## B: blocking (the note cannot go on main as written)

**B1. "from the cell's length alone" is false.** Note, "States": *"a record written whole at every scale of its cell
gives `n_s = 0.9680`, `0.73` sigma, from the cell's length alone"*; survey 2b: *"which the record derives from `k*/T`,
`h` and the cell's length"*, and section 4: *"with WHOLE, `n_s` is derived from the cell's length"*.
Evidence: `ln K1 = 60.505 + 1.906`. The `60.505` is `ln(1/(k*/T))` with `k*/T = 5.2855e-27` (`FIRST_HEAT3_STAKE.md`
line 144: `k* = 0.05 Mpc^-1` over today's graviton temperature `T_g,0`), so it carries the measured CMB temperature, the
pivot `0.05 Mpc^-1` (a convention of where Planck quotes `n_s`), and `g*s = 228.75` through `T_g,0 = T_0 (3.91/g*s)^(1/3)`.
The `1.906` is the first frame's temperature per cell, `T = sqrt(a/2h)`, of which the cell's length is `0.5 ln a = 0.052`.
The cell moves `ln K1` by `0.05` of `62.41` (the note's own `62.463` at `a = 1`, `61.832` at `a = 3.53`); `g*` moves it
by `(1/3) ln(g*/g*')` (`+0.25` for 106.75). `N` is, to within `2`, `ln(T_0 / k*)`: the pivot's wavelength counted in
today's thermal wavelengths, a conserved entropy count, `N ~ (1/3) ln S_pivot`.
Fix: "from the count of scales between the first frame's cell and the pivot, `ln K1 = 62.41`, which the record gives from
`k*/T` (today's temperature and the pivot) and the first frame's temperature per cell". That is a stronger and true
sentence: the tilt is then a count of entropy, not a free number.

**B2. WHOLE's `p = 2` is not given by the ruling; it is a premise chosen with the measured tilt in view.** Note line 3:
*"WHOLE is the research lead's ruling of 2026-12-13, a record written whole into its cell at every scale
(`FORCE_WHOLE.md`), read on the ladder: a tier-`j` block's shift is `j u`."* Survey 2b: *"one record written whole at
every scale of its cell shifts the region's count of cells at each of the `j` scales it holds, so the block's shift is
`j u`"*. The ruling (`FORCE_WHOLE.md` line 208): *"a record is written whole into its cell, at every scale. The read
writes one bit whole into one cell (`ReadWidth.one_bit_iff`); the step holds one word counted whole
(`ClosedGroup.cell_of_sixteen`); the horizon holds a quarter nat per Planck area ... So `hfill` holds"*.
Evidence: (i) the ruling's "at every scale" names the scales at which the principle holds (the read, the step, the
horizon); each instance is a capacity statement at one scale: a record is not split across cells. It says nothing of
one record replicated across nested scales, of tiers, or of a curvature shift. The note's "at every scale *of its cell*"
is a different sentence. (ii) Read literally on the ladder, a tier-`j` outcome's cell is the tier-`j` block, and
"written whole into its cell" gives one shift `u` on that block: P-SIZE, `p = 0`, which RIPPLES-2 already stakes, 8.4
sigma off. (iii) The replicated reading counts one outcome `j` times, `j` bits for one two-outcome read, which sits
against the ruling's own first instance, one bit whole into one cell. (iv) The ruling was committed at 20:04 on
2026-12-13 for the coupling's chain (`hfill`, `1/alpha_U = 8 pi`); the survey that reads it on the ladder was written
after it, with the four rules and the measured tilt in one table; no stake fixed `p = 2` before the comparison.
Fix: name the rule as a premise of its own (for example P-WHOLE-LADDER: "a tier-`j` outcome shifts the block's
curvature by `u` at each of the `j` nested scales of the block"), say it is motivated by the ruling, not given by it,
and label `n_s = 0.9680` a candidate under that premise (the rubric's *partly*). Remove "derived" from survey section 4.
The note's "Owes ... one principle" paragraph already states this correctly; "States" and survey 2b/4 contradict it.

**B3. The non-Gaussianity exclusion and `M >= 346` use the wrong template.** Note line 4: *"One read per block is
excluded by the sky. With `M` independent reads per block, Planck's `f_NL` at two sigma asks `M >= 346`"*.
Evidence: (i) `S_3 = (18/5) f_NL` and `S_4 = (216/25) g_NL` hold for the local template, `zeta = g + (3/5) f_NL g^2 +
(9/25) g_NL g^3`, where a long mode modulates short modes. The ladder's tiers are independent (P-GRID), so a tier's
bispectrum lives where all three wavenumbers sit near `1/b_j`: no squeezed coupling, an equilateral-like shape with the
window's form. Planck's local `-0.9 +- 5.1` is the wrong bound; the shape-matched one is near `f_NL^equil = -26 +- 47`
(the note's survey quotes it). (ii) With the one-point conversion carried over as an order-of-magnitude, `p_5` gives
`-190` against `-26 +- 47`: about `3.5` sigma, and two sigma asks `M >= 2.5`, not `346`. The conversion for an
equilateral-like shape differs from `18/5` by a factor of order one, so both numbers are order-of-magnitude. (iii) At
`p = 1/2`, `S_3 = 0` and the exclusion rests on the kurtosis read through local `g_NL`; the trispectrum bounds for
non-local shapes are of order `1e6` wide, so `g_NL ~ -2.8e6` at `p = 1/2` is not excluded at the stated `43` sigma.
"Every `p` in the forced range is excluded" does not survive. (iv) `M u^2 = 2.89e-12` is right; `M >= 346` and
`u <= 9.1e-8` are not.
Fix: state the one-point cumulants (`S_3 = -683`, `S_4 = -2.4e7` at `p_5`) as the result; state that a one-read ladder
at `p_5` is several sigma from Planck's equilateral bound at one-point level; drop `M >= 346` from "States" and "Owes";
open the run below (M6).

## M: major

**M1. The look-elsewhere count.** Four rules were tried (`p = 0`, the clock, `p = 1`, `p = 2`), and the measured tilt
asks `p = 2.19 +- 0.26`. Integer `p` sets `1 - n_s` on a grid of spacing `1/62.41 = 0.016` per unit `p`; any measured value lies within `0.008` (`1.9` sigma) of some integer `p`, and the chance that the nearest
integer lands within `0.73` sigma is `2 x 0.73 x 0.0042 / 0.016 = 0.38`. So the `0.73` sigma, by itself, carries about
one bit; its weight rests on whether `p = 2` is fixed by an argument made before the comparison (B2). In addition, the
note prints *"The pivot's tier, `56.809`, sits `0.3 %` from the measured `2 / 0.0351 = 56.98`; no rule on the record
gives `2 / j*` in tiers (it needs `p = 2 ln 3`)"*: a second number compared to the measurement with no rule behind
it. Fix: state the count (four rules, one integer family, chance `0.38`), and drop the `56.98` coincidence or mark it
as a number with no rule.

**M2. The convention between a block and a wavenumber moves `N` by up to `1.84`.** `ln K1` uses `k = 1/b`, RIPPLES-1's
"within one factor of `3` of `1/b_j`". With `k = pi/b`, `N = 63.56`, `n_s = 0.9685`, `0.86` sigma; with `k = 2 pi/b`,
`N = 64.25`, `n_s = 0.9689`, `0.95` sigma. The rule's `n_s` is a band `0.9680` to `0.9689`, all inside one sigma. Fix:
state the convention and the band; the window's Mellin weight (RIPPLES-2's W-SHARP) fixes it and is a closed form on the
record.

**M3. CHAIN rests on a computation that is not on the record.** Survey 2b: *"`(-1/2, -1/4, +1/4)` on frame 0 ... `1/32`
on every axis [arithmetic: the `18` digit kernels of `U = A B C B A`, summed]"*, done "in scratch space". The beat value
is consistent with the frame values (`(-1/2)(-1/4)(1/4) = 1/32` per axis when the three frames turn the axes), and the
conclusion follows: under P-TRIPLE one tier closes per frame, the largest per-frame eigenvalue is `1/2` and the position
contracts by `3` per tier, so covariances are summable and the variance of `j` outcomes grows as `j`, `p = 1`. Two
points: the frame values are not reproducible from anything committed (`walk3.rs` `frame_matrix` exists; the product
does not); and the trace-out channel is the unconditioned evolution, while the outcomes are conditioned reads; the bound
carries over by data processing, which the text should say. Fix: commit the eighteen-kernel product as a referee test
(Rust, `holon-closure`) or cite it, and add the one line on conditioning.

**M4. The credits.** (i) Starobinsky, Phys. Lett. B 91, 99 (1980) is the `R^2` model; it does not compute the tilt. The
scalar spectrum with its logarithm, `Delta^2 ~ (1 + (1/2) ln(aH/k))^2`, is Mukhanov and Chibisov, JETP Lett. 33, 532
(1981); that is the closest match to WHOLE's `Delta^2 proportional to N^2` and must be credited by name.
(ii) Mukhanov arXiv:1303.3925 gives `n_s - 1 = -3 beta/(N+1)^alpha - alpha/(N+1)` and `r = 24 beta/(N+1)^alpha`; the
`1 - 2/N` class is its `alpha = 2`, with `N + 1`, not `N`. Quote it that way. (iii) Roest arXiv:1309.1285 is fairly
credited for the `1 - 2/N` universality class. (iv) Ahmed, Dodelson, Greene and Sorkin astro-ph/0209274 is fair for
`1/sqrt(count)` fluctuations from a discrete spacetime (theirs is for Lambda, not for the ripples; say so). (v) Screen
for a closer match (no inflation, tilt from a count of scales): holographic cosmology (McFadden and Skenderis
arXiv:0907.5542; Afshordi, Coriano, Delle Rose, Gould and Skenderis arXiv:1607.04878) gives a tilt logarithmic in the
scale with no inflation, of the form `Delta^2 = Delta_0^2 / (1 + (g q*/q) ln|q / beta g q*|)`, not `1 - 2/N`; Magueijo,
Smolin and Contaldi astro-ph/0611695 (a thermal holographic phase) gives near scale invariance with no inflation. No
published `n_s = 1 - 2/N` with `N` a count of scales of a discrete structure turned up in this screen. Credit the
holographic-cosmology line as the nearest relative in kind and Mukhanov-Chibisov as the match in form.

**M5. Mixed premises between lines 3 and 4.** The tilt uses WHOLE (shift `j u`); the non-Gaussianity uses P-SIZE
(`u^2 q = A_s ln 3` per tier, the same `u` at every tier). Under WHOLE the tiers from the pivot to the horizon have `j`
from `56.8` to `62.8`, so the numbers move by about `10 %`, and the note's own `M u^2` uses `j*^2`. Fix: write line 4
under the rule the note states, or say which rule it uses.

**M6. A frozen stake is not withdrawn by a note; the finding opens runs.** Line 4 says *"One read per block is excluded
by the sky"*, which bears on RIPPLES-2's P-GRID ("each tier-`j` block holds exactly one walker"). RIPPLES-2 line L
stays frozen and reads `p_j` as staked. Runs owed: (a) a staked read of the ladder's bispectrum and trispectrum on line
L's carrier (`L = 243`, `729`), shape-resolved against Planck's local, equilateral and orthogonal templates, with the
sign of `u` staked (S3); (b) a stake for P-WHOLE-LADDER (B2) with its tilt fixed in advance at `1 - 2/N`, `N` by the
convention of M2, before any further comparison; (c) a stake for `M` reads per block, as an amendment to P-GRID or a
new line.

## S: minor

**S1.** Survey header 2c says *"at least 350 reads"*; the body says `346`. With Planck's central value kept the `f_NL`
bound is `292`, the `g_NL` bound `15`. Moot under B3, but make them agree.

**S2. The pivot.** `n_s(k)` under WHOLE runs from `0.9672` at `0.2 Mpc^-1` to `0.9695` at `0.002` and `0.9709` at
`1e-4`. Comparing at `0.05 Mpc^-1` is right, since Planck quotes `n_s` there; say so in the regime.

**S3. The sign of `S_3`.** Whether "not inside" raises or lowers the curvature, the sign of `u`, is not staked, so the
sign of `S_3` and of the implied `f_NL` is open; the magnitude is what the note can state.

**S4. The bath's spectrum on superhorizon scales.** White noise for `delta rho` from `c_v V T^2` is not causal on
scales far outside the horizon (a conserved energy density's power falls as `k^4` there), so the true bath number is
smaller still; the conclusion, the ripples are not the bath's, only strengthens. One clause.

**S5. Tensors under WHOLE.** `r = 4.8e-73` is the first frame's bath. Any scalar ladder of amplitude `A_s` sources
tensors at second order, at a level set by `A_s^2`; the frame's `r` floor is that, not `4.8e-73`. Both are far below
any reach; state the floor as `r` below `1e-6` with its reason.

## N: notes

**N1. Item 8: what separates this from a smooth universe.** "The same tilt with no tensors" overstates the first half.
The Starobinsky class gives `n_s = 1 - 2/N` with `N` the e-folds left, `50` to `60`: `0.9600` to `0.9667`, and
`r = 12/N^2 = 0.0033` to `0.0048`; WHOLE gives `0.9680` to `0.9689` and `r` below `1e-6`. Running is the same to
`1e-4` and separates nothing. The separating read is `r`: LiteBIRD (`sigma(r)` near `1e-3`), the Simons Observatory and
CMB-S4 (`r < 1e-3` at 95 %) reach the Starobinsky value at about three sigma. The tilt separates weakly (`0.001` to
`0.008`, against a future `sigma(n_s)` near `0.002`). The note may state "the large-`N` tilt with no primordial tensors,
a test LiteBIRD and CMB-S4 read" once P-WHOLE-LADDER is staked; until then the frame's `r` prediction (already on the
record from FIRST-HEAT-3) is the test, independent of WHOLE.

## Verdict

The arithmetic is clean: every number reproduces, the tilt rule `s = -p / ln(1/k)` with running `-p / ln^2(1/k)` is
derived correctly (sign, factor, and the tier conversion `j = ln K / ln 3`, whose `ln 3` cancels in `p / (j ln 3)`;
the tier-exact `0.9682` is right), `j^2 u^2 q` follows from a shift `j u` at constant `q`, the bath and count lines are
right and their conclusion (the ripples are not the bath's, and every frame-by-frame count tilts blue) stands, and
CHAIN's `p = 1` follows from the stated contractions. Three things block: the tilt is not "from the cell's length
alone" (the cell carries `0.05` of `62.41`; the rest is `T_0`, the pivot and `g*`); `p = 2` is not given by the ruling
of 2026-12-13, which states capacity at the read, the step and the horizon, and whose literal reading on the ladder
gives P-SIZE's `p = 0`, so WHOLE on the ladder is a new premise chosen with the tilt in view (four rules tried, a 38 %
chance for the nearest integer to land this close); and the `f_NL` exclusion uses the local template for a bispectrum
that has no squeezed coupling, so `M >= 346` falls to order `M >= 3` against the equilateral bound and the kurtosis
exclusion at `p = 1/2` does not hold. With B1 to B3 fixed, the note is a good record: `n_s = 0.9680` (band to `0.9689`)
as a candidate under a named premise, convergent in form with Mukhanov and Chibisov's `R^2` spectrum and Roest's
`1 - 2/N` class, with `r` the separating read, and three runs opened.
