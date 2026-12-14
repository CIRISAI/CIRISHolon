# SURVEY-RIPPLES: the shortest road from the first frame to the scalar ripples' size and tilt

Campaign 117, with 122 and 58. Written 2026-12-13 on branch `omega/first-frame-ripples` from `origin/main` at
`3f395ecd`. Reading and arithmetic only: nothing built, nothing run, nothing on the card. Every number marked
**[arithmetic]** is a `node -e` line on the record's own numbers; the spin channel's numbers are from a 2 x 2 product
of the frame's projectors (`walk3.rs` `frame_matrix`, `U = A B C B A`), done in scratch space.

**The measured values.** `A_s = 2.099e-9`, `n_s = 0.9649 +- 0.0042`, so the tilt `s = n_s - 1 = -0.0351 +- 0.0042`
(Planck 2018 VI, as RIPPLES-1 cites it); `f_NL^local = -0.9 +- 5.1`, `f_NL^equil = -26 +- 47`, `g_NL^local =
(-5.8 +- 6.5)e4` (Planck 2018 IX, arXiv:1905.05697, 68 %).

**The regime.** H0 (`FIRST_HEAT3_STAKE.md`): the radiation era from the first frame, `g* = g*s = 228.75`, `h = 25.1067`,
`k*/T = 5.2855e-27` at every frame while `g*s` holds. The cell at its own length, `a = 4 sqrt(ln 2) / 3 = 1.11007`
Planck lengths (amendment 5, `FIRST_HEAT3_CELL_RESULTS.md`), where the first frame's bath fits the record's capacity
(`0.8794`). At that width the first frame's temperature is `T = sqrt(a / 2h) = 0.148685` per cell, the pivot sits
`K1 = 1/k* = 1.27247e27` cells out, `ln K1 = 62.411` e-folds of scale from the cell to the pivot, and the pivot's tier
is `ln K1 / ln 3 = 56.809` **[arithmetic]** (`a = 1`: `62.463`, `56.856`; `a = 3.53`: `61.832`, `56.282`, RIPPLES-1
amendment 1).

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
"Everpresent Lambda", astro-ph/0209274, abstract read), which the frame also meets in its dark energy (`3 / N^2`).
Every per-frame count falls with the frame (`1/n^2`), and later frames read larger tiers, so **every count or clock
written frame by frame gives a blue tilt.** The measured red tilt asks the opposite: a per-tier variance that grows
with the tier.

### 2b. The tilt: a count of scales, `n_s = 1 - 2 / ln K1 = 0.9680`

`Delta^2_zeta` per `ln k` is the per-tier variance over `ln 3` (RIPPLES-1, "The slope, derived"). If the variance a
tier-`j` block lays down grows as `j^p`, then

`s = -log_3 ((1 + 1/j)^p) -> -p / ln(1/k)`, with running `ds / d ln k = -p / ln^2(1/k)`.

At the pivot `ln(1/k*) = ln K1 = 62.411` **[arithmetic]**:

| rule for a tier's record | `p` | `s` at the pivot | `n_s` | against `-0.0351 +- 0.0042` |
|---|---|---|---|---|
| P-SIZE: one outcome, one shift `u`, laid on its own block (RIPPLES-2) | `0` | `0` to `4.7e-27` | `1.0000` | `8.4` sigma |
| P-CLOCK, or the horizon count frame by frame (2a) | `-2` (per read frame) | `+0.0320` | `1.0320` | `16` sigma |
| CHAIN: each scale inside the block keeps its own outcome, and the region's shift is their sum | `1` | `-0.0160` | `0.9840` | `4.5` sigma |
| WHOLE: one outcome written whole at every scale of its cell | `2` | `-0.0320` (on tiers, exact: `-0.03177`) | `0.9680` (`0.9682`) | `0.73` sigma (`0.79`) |

The WHOLE rule's running is `-2 / ln^2 K1 = -5.1e-4`, inside Planck's `-0.0045 +- 0.0067`, and its tensors stay the
first frame's (`r = 4.8e-73`).

**Which rule the walker's own reads give, decided by arithmetic: CHAIN.** A walker's nested outcomes `o_1 .. o_j`
(inside or outside its tier-`i` block at the frame the cone closes over it, RIPPLES-2's P-READ on every scale of one
block) are a classical chain: the tripling's balanced-ternary digits are unique, so no two strings interfere (RIPPLES-2,
"The digits"). Two things carry memory from scale to scale, and both contract:
- the position: `X_(i+1) = X_i / 3 + d_(i+1) / 3`, a contraction by `3` per tier;
- the spin: the frame's channel with position traced out is diagonal on the Bloch vector, `(-1/2, -1/4, +1/4)` on
  frame 0 and the same turned on frames 1 and 2; on the beat it is `1/32` on every axis **[arithmetic: the `18`
  digit kernels of `U = A B C B A`, summed]**.

So `cov(o_i, o_j)` falls at least as `2^-(j - i)`, the variance of the region's count of outcomes grows as
`V_j = j q (1 + 2c) + O(1)`, and `p = 1`. The walker's own nested record is CHAIN: red, half the measured tilt,
`4.5` sigma short. The factor `2` is the step from CHAIN to WHOLE.

**WHOLE is holonomics read on the ladder.** The research lead ruled on 2026-12-13 that a record is written whole into
its cell, at every scale (`FORCE_WHOLE.md`). Read on a tier-`j` block, one record written whole at every scale of its
cell shifts the region's count of cells at each of the `j` scales it holds, so the block's shift is `j u` and its
variance `j^2 u^2 p_j (1 - p_j)`: `p = 2`. The tilt is then the count of scales between the cell and the pivot,
`62.41` e-folds of scale, which the record derives from `k*/T`, `h` and the cell's length: **`n_s = 1 - 2 / 62.41 =
0.9680`.**

CONVERGENT in form with the large-`N` universality class of inflation, `n_s = 1 - 2/N` and running `-2/N^2` with
`Delta^2 proportional to N^2` (Starobinsky, Phys. Lett. B 91, 99 (1980); Mukhanov, "Quantum cosmological
perturbations: predictions and observations", arXiv:1303.3925; Roest, "Universality classes of inflation",
arXiv:1309.1285; abstracts read). There `N` is the e-folds from horizon exit to the end of inflation, about 55; here it
is the e-folds of scale from the cell to the pivot, `62.41`, with no inflation. `PRIOR_ART.md` holds no entry on
either; the credits go in with the note.

**The count near 57.** The record's derived counts near 57 to 63: the pivot's tier `56.809` and `ln K1 = 62.411`
(both from `k*/T`, `h`, `a`); the doubling history's `91` frames is the next. The measured tilt asks
`2 / 0.0351 = 56.98`, within `0.3 %` of the pivot's tier. No rule on the record gives `1 - n_s = 2 / j*` in tiers:
per-tier variance `j^p` gives `p / (j ln 3)`, which is `2 / j` only at `p = 2 ln 3 = 2.197`. The number is printed
here; the rule that reads it is WHOLE's `2 / ln K1`.

### 2c. Near-Gaussianity: one outcome per block is excluded; a block carries at least 350 reads

The ladder of RIPPLES-2 lays one two-outcome read per block per tier (P-GRID, P-READ). Its field at a point is a sum
over tiers of independent Bernoulli outcomes, each of variance `u^2 q`, `q = p (1 - p)`, third cumulant
`u^3 q (1 - 2p)` and fourth `u^4 q (1 - 6q)`. At the pivot's scale the tiers from the pivot to today's horizon
carry the field, `J = ln(0.05 x 14000) / ln 3 = 5.96` tiers; finer tiers average over many blocks and are Gaussian.
With `u^2 q = A_s ln 3` per tier (RIPPLES-1, RIPPLES-2):

`S_3 = <zeta^3> / <zeta^2>^2 = (1 - 2p) / (J sqrt(q) sqrt(A_s ln 3))`, `S_4 = (1 - 6q) / (J^2 u^2 q^2)`.

| `p_infinity` | `S_3` | `S_4` |
|---|---|---|
| `1/6` (the forced floor) | `+6.2e3` | `+1.5e7` |
| `0.548675` (RIPPLES-2's raw `p_5`) | `-683` | `-2.4e7` |
| `1/2` | `0` | `-2.4e7` |
| `7/8` (the forced ceiling) | `-7.9e3` | `+3.8e7` |

**[arithmetic]** Against the local templates (`S_3 = (18/5) f_NL`, `S_4 = (216/25) g_NL` at leading order; the
window changes these by factors of order one), `p_5` is `f_NL ~ -190`, `37` sigma from Planck's `-0.9 +- 5.1`, and at
`p = 1/2` the kurtosis alone is `g_NL ~ -2.8e6`, `43` sigma from `(-5.8 +- 6.5)e4`. Every `p` in the forced range
`[1/6, 7/8]` is excluded. **A ladder of one read per block is far from Gaussian, and the sky excludes it.**

With `M` independent reads per block at the pivot's tiers, `S_3` falls as `1/sqrt(M)` and `S_4` as `1/M`. Planck's
`f_NL` at two sigma asks **`M >= 346`** at `p_5`, and its `g_NL` at two sigma asks `M >= 22` at `p_5` and `M >= 34` at
`p = 7/8` **[arithmetic]**.
So near-Gaussianity is itself a count the first frame owes: each pivot block carries at least `346` independent reads,
and the per-read shift is `u / sqrt(M)`.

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
| the tilt of each rule | arithmetic: `0`, `+0.0320`, `-0.0160`, `-0.0320` | 2b |
| which rule the walker's own nested reads give | arithmetic: CHAIN, by the contractions `1/3` per tier and `1/2` per frame (`1/32` per beat) | 2b |
| near-Gaussianity of a one-read ladder | arithmetic: excluded, `M >= 346` | 2c |
| `p_infinity`, the flat ladder's fall, the ripple | runs already staked: RIPPLES-2 line L and RIPPLES-3 on lanes D and D-W | the reads log |

No question this survey raises waits on a kernel read: each is a closed form on the record's numbers, and the one
read of the walk it uses (the spin channel's contraction) is a product of eighteen `2 x 2` kernels. The runs that
remain are the ones the record already stakes: `p_infinity` on lane D (which sets `u` and the sign of `S_3`), and
RIPPLES-3's doubling ladder on lane D-W. So this survey ends in a note, `conformance/omega/FIRST_RIPPLES_NOTE.md`,
and no new stake.

## 4. The verdict

**The shortest road.** The ripples are not the first frame's bath (`2.5e-83`, blue) and not its count of words
(`1.6e-55`, blue). They are the ladder of closed views read whole: under holonomics, one record written whole at every
scale of its cell, the tilt is the count of scales from the cell to the pivot, **`n_s = 1 - 2 / 62.41 = 0.9680`**
(`0.73` sigma), with running `-5.1e-4`, adiabatic (`S_B = 0`), and `r = 4.8e-73`. The walker's own reads, kept
scale by scale, give half that tilt (`0.9840`, `4.5` sigma), and every clock or count written frame by frame gives it
blue (`1.0320`).

**What it reads.** The size and the Gaussianity reduce to one product at the pivot:
`M u^2 = A_s ln 3 / (q j*^2) = 2.89e-12` (at `p_5`, `j* = 56.81`), with `M >= 346` reads per block; per read, a shift
of at most `u = 9.1e-8` e-folds **[arithmetic]**.

**What it leaves owed, as the row's gap.** Two things the walk has to give, one principle: (i) that holonomics writes a
tier's record whole at each scale of its cell, read on the ladder (WHOLE), which the walker's own nested reads do not
give by themselves (they give CHAIN); (ii) the count of independent reads a pivot block carries and the shift each
makes, `M u^2 = 2.89e-12` with `M >= 346`. Without a principle that gives (i) and (ii), no road on the record gives
`A_s` and `n_s`; with WHOLE, `n_s` is derived from the cell's length and `A_s` is one number owed. Owed with them, as
the record already holds: P-DELTA-N (the missing metric), P-SURVIVE, and the `L = 4` anisotropy bound.
