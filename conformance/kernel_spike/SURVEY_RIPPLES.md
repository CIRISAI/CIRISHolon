# SURVEY-RIPPLES: the shortest road from the first frame to the scalar ripples' size and tilt

Campaign 117, with 122 and 58. Written 2026-12-13 on branch `omega/first-frame-ripples` from `origin/main` at
`3f395ecd`; corrected 2026-12-14 by the review (`conformance/omega/first_ripples_prefreeze/REVIEW.md`, answered in
`RESPONSE.md` beside it) and the research lead's rulings. Reading and arithmetic only: nothing built, nothing run, nothing on the card. Every number marked
**[arithmetic]** is a `node -e` line on the record's own numbers; the spin channel's numbers are from a 2 x 2 product
of the frame's projectors (`walk3.rs` `frame_matrix`, `U = A B C B A`), committed as the referee test
`engine/crates/holon-closure/tests/ripples_channel.rs` (three tests green, with W-SHARP's centroid).

**The measured values.** `A_s = 2.099e-9`, `n_s = 0.9649 +- 0.0042`, so the tilt `s = n_s - 1 = -0.0351 +- 0.0042`
(Planck 2018 VI, as RIPPLES-1 cites it); `f_NL^local = -0.9 +- 5.1`, `f_NL^equil = -26 +- 47`, `g_NL^local =
(-5.8 +- 6.5)e4` (Planck 2018 IX, arXiv:1905.05697, 68 %).

**The regime.** H0 (`FIRST_HEAT3_STAKE.md`): the radiation era from the first frame, `g* = g*s = 228.75`, `h = 25.1067`,
`k*/T = 5.2855e-27` at every frame while `g*s` holds. The cell at its own length, `a = 4 sqrt(ln 2) / 3 = 1.11007`
Planck lengths (amendment 5, `FIRST_HEAT3_CELL_RESULTS.md`), where the first frame's bath fits the record's capacity
(`0.8794`). At that width the first frame's temperature is `T = sqrt(a / 2h) = 0.148685` per cell, the pivot sits
`K1 = 1/k* = 1.27247e27` cells out, `ln K1 = 62.411` e-folds of scale from the cell to the pivot, and the pivot's tier
is `ln K1 / ln 3 = 56.809` **[arithmetic]** (`a = 1`: `62.463`, `56.856`; `a = 3.53`: `61.832`, `56.282`, RIPPLES-1
amendment 1). `ln K1 = 60.505 + 1.906`: the first term is `ln(1/(k*/T))`, the pivot counted in today's thermal
wavelengths (today's temperature, the pivot `0.05` per Mpc, `g*s`); the second is the first frame's temperature per
cell, of which the cell's length is `0.052`. The pivot `0.05` per Mpc is where Planck quotes the tilt.

## What the record already holds

Read before this survey: RIPPLES-1 (frozen, amendments 1 and 2), RIPPLES-2 (frozen), RIPPLES-3 (frozen), the lanes
rulings 1 to 4, `RIPPLES_READS_LOG.md` on `omega/ripples-reads`, FIRST-HEAT-3 with B3, A2 and the cell's read,
FIRST-FILL-1, `CAMPAIGNS.md` 117, 122, 134, `STEELMAN.md` row 13, `FORCE_WHOLE.md`'s ruling of 2026-12-13. The
sibling repository `CIRISOntology` holds no work on `n_s`, `A_s` or the scalar tilt (searched: "spectral index",
"n_s =", "A_s", "scalar tilt", "primordial spectrum", "Harrison"; the hits are sky-survey stakes on late-time data).

- **Derived:** every Gaussian fermion state of the walk is capped at white noise by Pauli, at most `2.5e-77` of
  curvature power at the pivot (RIPPLES-1, `Ripples.lean`); only the spread between blocks escapes the cap.
- **Derived:** the ladder of closed views has a fixed point: the closure price, and the per-block leak `p_j` of
  RIPPLES-2, reach their limit as `3^-j`, so the ladder is flat at the pivot to `4.7e-27` (RIPPLES-2, item 4).
- **Derived:** the ladder starts adiabatic, `S_B = 0` exactly (RIPPLES-1, I-ADIABATIC).
- **Derived:** the log-ripple of period `ln 3` passes Planck's search only for a window as broad in `ln k` as W-ROOT
  (`5.3e-4` against `0.0034`).
- **Derived:** P-CLOCK, a read that costs its block one frame at read frame `f`, gives `u = 1/(2f)` and the tilt
  `+2 / ln K1 = +0.0320`: blue, 16 sigma from the measured red (RIPPLES-2, line A).
- **Derived:** a carried turn needs at least `91` frames of doubling (RIPPLES-2 line H; CONVERGENT with Barrow and
  with Albrecht and Magueijo).
- **Owed, named on the record:** the size, as one shift `u = 9.60e-5` to `1.452e-4` e-folds per outcome (`9.65e-5`
  at the raw `p_5 = 0.548675`); the tilt, as about `-0.067` of difference from P-CLOCK.

This survey adds four results of arithmetic: the bath's own scalar power (section 1), the counting noise of the
Record (section 2a), the rule that gives a red tilt and its number (2b), and the non-Gaussianity of a ladder of
two-outcome reads (2c).

## 1. The bath's own scalar fluctuations: 74 orders short, and blue

A thermal bath at the first frame carries thermal scalar fluctuations as it carried thermal gravitons. Its energy in a
region fluctuates as `<delta E^2> = c_v V T^2` with `c_v = 4 rho / T`, so the density power is white, `P_E = 4 rho T`.
Outside the horizon in the radiation era `zeta = delta rho / (4 rho)`, so

`Delta^2_zeta(k) = k^3 T / (8 pi^2 rho) = (15 / (4 pi^4 g*)) (k / T)^3`,

with `rho = pi^2 g* T^4 / 30`. The ratio `k/T` is fixed from the first frame to decoupling while `g*s` holds, so the
width drops out. At the pivot, `k*/T = 5.2855e-27`, `g* = 228.75`:

**`Delta^2_zeta(k*) = 2.485e-83`, slope `+3` [arithmetic].** The measured `2.099e-9` is `8.4e73` times larger, and
the measured tilt is red. This is B3's tensor result read on the scalar: there `Q(k*) = 7.1e-82`, here `2.5e-83`. It
holds for the whole bath, bosons included, so it reaches past RIPPLES-1's Pauli cap (which covers the walk's own
fermion states, at most `2.5e-77`) and past C7's bosonic clock mode (`+1`, Rayleigh-Jeans, with the factor `k*`).

White noise is the most the bath gives: a conserved energy density's power falls as `k^4` far outside the horizon,
so the bath's true number at the pivot is smaller still.

**The ripples are not the bath's.** A thermal start, of any species, leaves the scalar sector empty at the pivot, as it
leaves the tensor sector empty (`r = 4.8e-73`). The ripples are carried by a structure in the first frame's state
across scales, which is what RIPPLES-1's C6 and RIPPLES-2's ladder stake.

## 2. What the frame has that a smooth universe lacks

### 2a. Counting noise of the Record: the right size at frame `5,547`, the wrong sign

The record's capacity of an area `A` is `A / 4` Planck areas (`OBJECT.md` item 7; `FRAME_SUMMARY.txt`: the horizon's
`3.307262e122` nats is `pi (N a)^2` with `N = 9.242892e60` and `a = 1.110`). A count `S` with Poisson noise has a
relative fluctuation `1 / sqrt(S)`.

- **Counted at the first frame, inside the pivot's region:** the boundary of a region `K1` cells across holds
  `S = pi (K1 a)^2 = 6.27e54` nats, `1/S = 1.6e-55`; its volume holds `(4 pi / 3) K1^3 = 8.6e81` cells, `1/N = 1.2e-82`
  **[arithmetic]**. A count laid at the first frame is short by 46 orders (area) or 73 (volume), and its spectrum is
  blue: `+2` for an area count, `+3` for a volume count.
- **Counted at the horizon, frame by frame.** Under H0 the Hubble radius at frame `n` is `2n` cells, so the horizon
  holds `S(n) = pi (2 n a)^2` nats. `1 / S(n) = A_s` at **`n = 5,547` frames** (`S = 4.76e8`, a radius of `1.23e4`
  Planck lengths) **[arithmetic]**. RIPPLES-2's P-CLOCK sizes `A_s` at `n_r = 3,444` to `5,206`: the same order,
  because the two are one law. `1 / S(n) = u^2 / (pi a^2)` with `u = 1/(2n)`, a fixed ratio `0.2583`. So the Record's
  horizon count, written frame by frame, inherits P-CLOCK's tilt: **`+2 / ln K1 = +0.0320`, blue.** At the minimum
  history's read frame `89.1`, `1/S = 8.1e-6`, beside P-CLOCK's `3.1e-6` to `7.2e-6`.

The size `1/S ~ A_s` at a few thousand frames is the frame's form of the textbook statement that the scalar power is
the inverse horizon entropy at horizon exit divided by a slow-roll factor. CONVERGENT in form with Sorkin's
everpresent Lambda, a fluctuation `1/sqrt(V)` from counting a discrete spacetime (Ahmed, Dodelson, Greene and Sorkin,
"Everpresent Lambda", astro-ph/0209274, abstract read; theirs is a fluctuation of Lambda, not of the ripples), which
the frame also meets in its dark energy (`3 / N^2`).
Every per-frame count falls with the frame (`1/n^2`), and later frames read larger tiers, so **every count or clock
written frame by frame gives a blue tilt.** The measured red tilt asks the opposite: a per-tier variance that grows
with the tier.

### 2b. The tilt: a count of scales, `n_s = 0.9688` under the whole on the ladder

`Delta^2_zeta` per `ln k` is the per-tier variance over `ln 3` (RIPPLES-1, "The slope, derived"). If the variance a
tier-`j` block lays down grows as `j^p`, then

`s = -log_3 ((1 + 1/j)^p) -> -p / ln(1/k)`, with running `ds / d ln k = -p / ln^2(1/k)`.

Four rules for a tier's record were read; with the block-to-wavenumber convention `k = 1/b`, `ln(1/k*) = ln K1 =
62.411` **[arithmetic]**:

| rule for a tier's record | `p` | `s` at the pivot | `n_s` | against `-0.0351 +- 0.0042` |
|---|---|---|---|---|
| P-SIZE: one outcome, one shift `u`, laid on its own block (RIPPLES-2) | `0` | `0` to `4.7e-27` | `1.0000` | `8.4` sigma |
| P-CLOCK, or the horizon count frame by frame (2a) | `-2` (per read frame) | `+0.0320` | `1.0320` | `16` sigma |
| CHAIN: each scale inside the block keeps its own outcome, and the region's shift is their sum | `1` | `-0.0160` | `0.9840` | `4.5` sigma |
| WHOLE: the whole on the ladder | `2` | `-0.0320` (on tiers, exact: `-0.03177`) | `0.9680` (`0.9682`) | `0.73` sigma (`0.79`) |

The measured tilt asks `p = 2.19 +- 0.26` at `k = 1/b`, and `2.25 +- 0.27` under the W-SHARP convention below.

**The rule.** *The whole on the ladder: a tier-`j` outcome shifts its block's curvature by `u` at each of the `j`
nested scales the block holds.* It is holonomics, ruled by the research lead on 2026-12-13 (a record is written whole
into its cell, at every scale; `FORCE_WHOLE.md`), read on the ladder of closed views; the research lead ruled on
2026-12-14 that this reading is the principle's consequence and lands as derived ("Derivations are easy just land
them man, this is the whole point of the keystone"). Under it the block's shift is `j u`, its variance
`j^2 u^2 p_j (1 - p_j)`, and `p = 2` (`lean/CIRISHolon/RipplesTilt.lean`, `wholeOnLadder`).

**The convention, fixed by the window.** A tier's power sits at `x = k b` spread by the window, weight `x^3 |W(x)|^2`
per `d ln x`. With the per-tier variance `j^2` and `j = (ln x + ln(1/k)) / ln 3`, the period-averaged spectrum is
proportional to `(N + mu)^2 + v` with `N = ln(1/k)`, `mu` and `v` the window's mean and variance of `ln x`
(`RipplesTilt.window_tilt`). So the tilt is `-2 (N + mu) / ((N + mu)^2 + v)`, and the window, not a convention, fixes
where a tier sits. For W-SHARP, RIPPLES-2's window of the read of a cube, `mu = E[ln |x|]` with the three coordinates
independent of density `sinc^2(x/2) / (2 pi)`, which the closed form `phi(t) = E[exp(-t x^2)] = (2/pi) [sqrt(pi t)
(exp(-1/(4t)) - 1) + (pi/2) erf(1/(2 sqrt t))]` gives as `mu = int (exp(-t) - phi(t)^3) / (2t) dt = 1.6255`, `v = 1.17`
**[arithmetic; referee test `w_sharp_centroid_in_ln_x`]**. **So `N + mu = 64.036` and `n_s = 0.96877`, `0.92` sigma**
(`RipplesTilt.window_ns`: `0.9687 < n_s < 0.9689`); the spread moves it by under `1e-5`. Beside it: `k = 1/b` gives
`0.9680`, `k = pi/b` `0.9685`, `k = 2 pi/b` `0.9689`, and W-ROOT, the window line R allows (`mu = 2 psi(6) = 3.412`),
`0.9696` (`1.12` sigma).

**Across the sky's scales** (W-SHARP): `n_s = 0.9681` at `0.2` per Mpc, `0.9688` at `0.05`, `0.9703` at `0.002`,
`0.9715` at `1e-4`. Running `-2 / (N + mu)^2 = -4.9e-4` at the pivot, inside Planck's `-0.0045 +- 0.0067`.

**The count it reads.** `N = ln K1 = 62.41` is the count of scales between the first frame's cell and the pivot,
which the record gives from `k*/T` (today's temperature and the pivot) and the first frame's temperature per cell:
`60.505 + 1.906`. It is, to within two, the pivot's wavelength in today's thermal wavelengths, a conserved entropy
count.

**The walker alone gives CHAIN.** A walker's nested outcomes `o_1 .. o_j` (inside or outside its tier-`i` block at
the frame the cone closes over it, RIPPLES-2's P-READ on every scale of one block) are a classical chain: the
tripling's balanced-ternary digits are unique, so no two strings interfere (RIPPLES-2, "The digits"). Two things carry
memory from scale to scale, and both contract:
- the position: `X_(i+1) = X_i / 3 + d_(i+1) / 3`, a contraction by `3` per tier;
- the spin: the frame's channel with position traced out is diagonal on the Bloch vector, `(-1/2, -1/4, +1/4)` on
  frame 0 and the same turned on frames 1 and 2; on the beat it is `1/32` on every axis (referee tests
  `eighteen_kernels_rebuild_the_frame`, which rebuilds `frame_matrix` from the eighteen kernels, and
  `the_frame_channel_contracts_by_half_and_the_beat_by_a_thirty_second`).

The outcomes are conditioned reads, not the traced-out evolution; conditioning on an earlier read and then forgetting
it is a channel, and by data processing no read's dependence on an earlier scale exceeds the channel's contraction. So
`cov(o_i, o_j)` falls at least as `2^-(j - i)`, the variance of the region's count of outcomes grows as
`V_j = j q (1 + 2c) + O(1)`, and `p = 1`. The whole on the ladder is what makes the `j` shifts one record's, and the closed group gives it: the spine's object
is the closed group of three colours, whose beat turns by a whole turn and keeps its record with eigenvalue one
(`ClosedGroup.thirds_group_kept`; `RipplesGroup.group_record_every_beat`), where a lone member keeps
`cos (2 pi / 3) = -1/2` (`RipplesGroup.lone_axis_third`), the lone walker's `-1/2` a frame.

**Credits.** The match in form is Mukhanov and Chibisov's spectrum of the `R^2` model, `Delta^2` growing as the square
of the logarithm (JETP Lett. 33, 532 (1981)), a CONVERGENT FINDING; Starobinsky's `R^2` model (Phys. Lett. B 91, 99
(1980)) is the model it is computed in. The class `n_s - 1 = -2/N` is Mukhanov's `alpha = 2` with `N + 1`
("Quantum cosmological perturbations: predictions and observations", arXiv:1303.3925) and Roest's large-`N`
universality class ("Universality classes of inflation", arXiv:1309.1285). The nearest relatives in kind, a tilt with
no inflation: holographic cosmology (McFadden and Skenderis, arXiv:0907.5542; Afshordi, Coriano, Delle Rose, Gould and
Skenderis, arXiv:1607.04878), whose tilt is logarithmic in the scale in another form, and Magueijo, Smolin and Contaldi
(astro-ph/0611695), near scale invariance from a thermal holographic phase. Here `N` is the e-folds of scale from the
cell to the pivot, with no inflation.

**What separates it from a smooth universe.** The large-`N` tilt with no primordial tensors, a test LiteBIRD and
CMB-S4 read: the Starobinsky class gives `n_s = 0.9600` to `0.9667` and `r = 12/N^2 = 0.0048` to `0.0033` at `N = 50`
to `60`; the rule gives `0.9688` and `r` below `1e-6` (the first frame's own `4.8e-73`, and the tensors any scalar
ladder of amplitude `A_s` sources at second order, of order `A_s^2`).

### 2c. Gaussianity: one-point cumulants, and no skewness under the whole

The ladder of RIPPLES-2 lays one two-outcome read per block per tier (P-GRID, P-READ). Under the whole on the ladder a
tier-`j` block's step is `j u (o - p)`; at the pivot's scale the tiers from the pivot to today's horizon carry the field,
`j` from `56.8` to `62.8` (`5.96` tiers); finer tiers average over many blocks. With `j*^2 u^2 q = A_s ln 3`, the
one-point cumulants over those six tiers are **[arithmetic]**: at RIPPLES-2's raw `p_5 = 0.548675`, `S_3 = -651` and
`S_4 = -2.2e7`; at `p = 1/2`, `S_3 = 0` and `S_4 = -2.2e7`. Magnitudes only: the sign of `u`, whether "not inside"
raises or lowers the curvature, is a staked read.

The tiers are independent, so a tier's bispectrum sits where all three wavenumbers are near `1/b_j`: no squeezed
coupling, an equilateral-like shape. Carried over as an order of magnitude through `S_3 = (18/5) f_NL`, `p_5` reads as
`|f_NL| ~ 181` against Planck's `f_NL^equil = -26 +- 47`, about `3.3` sigma at one-point level.

**Under the whole there is no skewness.** One bit written whole has weights a half each (`ReadWidth.weights_half`), so
`p = 1/2`, `q = 1/4`, and the third cumulant of every tier's step is zero (`RipplesTilt.no_skew`). The fourth cumulant,
`S_4 = -2.2e7`, is the trispectrum's, a read owed against Planck's non-local trispectrum bounds.

### 2d. The wall and the heavy spectrum

Searched: `STEELMAN.md` row 13 and floor 13, `OBJECT.md`, `CAMPAIGNS.md` 117 to 122 and 134, FIRST-FILL-1. The record
ties the wall across the fifth direction to the proton and the horizon, and the heavy spectrum to the excess and the
neutrino masses; neither is tied to the scalar ripples. The heavy states' one contact with the ripples is the baryon
isocurvature, `14` and `58` times under the limit and zero for an equilibrium start (RIPPLES-1, line I); FIRST-FILL-1
shows the heaviest state fills at a rate equal to the expansion at the first frame, which is the equilibrium start
line I's zero uses.

## 3. Arithmetic or run

| question | decided by | where |
|---|---|---|
| the bath's scalar power | arithmetic: `2.5e-83`, `+3` | section 1 |
| counting noise at the first frame | arithmetic: `1.6e-55` (area), `1.2e-82` (volume), blue | 2a |
| counting noise frame by frame | arithmetic: P-CLOCK's law times `0.2583`, `+0.0320` | 2a |
| the tilt of each rule | arithmetic and Lean: `0`, `+0.0320`, `-0.0160`, `-0.0320`; the whole on the ladder `0.9688` under W-SHARP | 2b |
| which rule the walker's own nested reads give | arithmetic, with the referee: CHAIN, by the contractions `1/3` per tier and `1/2` per frame (`1/32` per beat) | 2b |
| the one-point cumulants | arithmetic: `S_3 = 0` under the whole, `S_4 = -2.2e7` | 2c |
| `p_infinity`, the flat ladder's fall, the ripple | runs already staked: RIPPLES-2 line L and RIPPLES-3 on lanes D and D-W | the reads log |

Two runs are opened, each named once in the note's "Owes": the ladder's bispectrum and trispectrum on line L's
carrier, shape-resolved, with the sign of `u` staked; `M` reads per block, as an amendment to P-GRID or a new line.
The whole on the ladder on the walk itself is proved for the closed group: its beat keeps its record with eigenvalue
one, where a lone member keeps `-1/2` (`lean/CIRISHolon/RipplesGroup.lean`). RIPPLES-2 stays frozen and reads `p_j` as
staked.

## 4. The verdict

**The tilt is derived.** The ripples are not the first frame's bath (`2.5e-83`, blue) and not its count of words
(`1.6e-55`, blue). They are the ladder of closed views read whole: under the whole on the ladder, the tilt is set by
the count of scales between the first frame's cell and the pivot, `ln K1 = 62.41`, which the record gives from `k*/T`
(today's temperature and the pivot) and the first frame's temperature per cell. With W-SHARP's window, **`n_s =
0.9688`** (`0.92` sigma), running `-4.9e-4`, no skewness, adiabatic (`S_B = 0`), and `r` below `1e-6`. The walker's own
reads, kept scale by scale, give half that tilt (`0.9840`, `4.5` sigma), and every clock or count written frame by
frame gives it blue (`1.0320`).

**The size is owed (campaign 117).** At `q = 1/4`, `M u^2 = A_s ln 3 / (q j*^2) = 2.86e-12`: the count of reads per
pivot block and the shift each makes, from the whole and the record's counts.
