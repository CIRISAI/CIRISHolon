# FIRST-RIPPLES note: the whole on the ladder gives the ripples' tilt

Campaign 117, with 122 and 58. Written 2026-12-13, restated 2026-12-14 on `omega/first-frame-ripples` on the research
lead's word and with the review answered (`first_ripples_prefreeze/REVIEW.md`, `RESPONSE.md`). The working is
`conformance/kernel_spike/SURVEY_RIPPLES.md`; the derivation is proved in Lean, `lean/CIRISHolon/RipplesTilt.lean`;
the arithmetic of the walk's channel and the window has the referee
`engine/crates/holon-closure/tests/ripples_channel.rs`.

**A record written whole at every scale between the cell and the sky gives the ripples' tilt: `n_s = 0.9688`
under the window of the read of a cube (W-SHARP), `0.9680` at the convention `k = 1/b`, against the measured
`0.9649 +- 0.0042`, with running `-4.9e-4`, no skewness, and no primordial B-modes (`r = 4.8e-73` from the first
frame, FIRST-HEAT-3).** Derived from holonomics, the research lead's ruled principle, read on the ladder; set by the
count of scales between the first frame's cell and the pivot, `ln K1 = 62.41`; `0.92` sigma (`0.73` at `k = 1/b`)
from the measured tilt; the running inside Planck's `-0.0045 +- 0.0067`.

misfits: M-SCREEN-SCOPE-UNSTATED (the prior-art screen of the credits is stated with its list), M-HOMOG (the blocks
are an ensemble over offsets, homogeneous as RIPPLES-1 defines it).

## The rule

**The whole on the ladder: a tier-`j` outcome shifts its block's curvature by `u` at each of the `j` nested scales the
block holds.** (`RipplesTilt.wholeOnLadder`.)

## The regime

H0 (`FIRST_HEAT3_STAKE.md`): radiation from the first frame, `g* = g*s = 228.75`, `h = 25.1067`, `k*/T = 5.2855e-27`.
The cell at its own length `a = 4 sqrt(ln 2) / 3 = 1.11007` Planck lengths (`FIRST_HEAT3_AMEND5.md`): the first
frame's `T = 0.148685` per cell, the pivot `K1 = 1/k* = 1.27247e27` cells out. **`ln K1 = 62.411` is the count of
scales between the first frame's cell and the pivot, which the record gives from `k*/T` (today's temperature and the
pivot) and the first frame's temperature per cell: `60.505 + 1.906`**, of which the cell's length is `0.052`. The
pivot's tier is `j* = ln K1 / ln 3 = 56.809`. The pivot `0.05` per Mpc is where Planck quotes the tilt. Measured:
`A_s = 2.099e-9`, `n_s = 0.9649 +- 0.0042`, running `-0.0045 +- 0.0067` (Planck 2018 VI); `f_NL^equil = -26 +- 47`
(Planck 2018 IX, arXiv:1905.05697).

## The spine, read

- **Step 1.** After `n` frames a site depends only on sites within `n` cells: every correlation at the pivot's scale
  is the first frame's state or a read inside a block's closed cone. Hypothesis: any spin rule; constructed here: the
  record's rule, as RIPPLES-1 and RIPPLES-2 build it.
  witness: step1_one_cell_per_frame
- **The cone over many frames.** `n` frames reach `n` cells; the tiers keep one tier-cell per tier-frame.
  witness: cone_frames
- **The closed view.** A tier's view is closed exactly when no witness pair separates it; the ladder nests, so a
  tier-`j` block holds the `j` scales below it.
  witness: nonfactoring_iff_not_closed
- **One bit written whole.** A read of width zero writes one bit, with weights a half each. Hypothesis: width `e = 0`;
  constructed: the read that writes its record whole into one cell.
  witness: weights_half
- **The derivation, under the whole on the ladder.** The block's shift and variance, the tilt, its running, the exact
  tier form, the window's tilt, the windows on `n_s` and the third cumulant. Hypotheses: `0 < x` for the slope;
  `62.40 <= x <= 62.42` and `64.02 <= N + mu <= 64.05`, constructed from the record's `ln K1 = 62.411` and W-SHARP's
  `mu = 1.6255`.
  witness: wholeOnLadder_variance
  witness: log_slope
  witness: window_tilt
  witness: window_ns
  witness: no_skew
- **The closed group.** Three alike members at a third of a turn each, carried through the beat together and read
  once, keep the read's axis; a lone member keeps `-1/2` of it. Hypotheses: a unit read axis off `z`; constructed:
  the group as `ClosedGroup` builds it.
  witness: thirds_group_kept
  witness: group_record_every_beat
  witness: group_gives_whole

## The derivation, in plain steps

1. **A block holds every scale inside it.** The ladder's blocks nest: a block at tier `j` is made of blocks at tier
   `j - 1`, down to the cell. So it holds `j` scales.
2. **The whole on the ladder.** A tier-`j` outcome shifts its block's curvature by `u` at each of those `j` scales, so
   the block's shift is `j u` (`wholeOnLadder_eq`).
3. **The variance grows as `j^2`.** One read of variance `q`, scaled by `j u`, has variance `j^2 u^2 q`
   (`wholeOnLadder_variance`).
4. **The spectrum goes as `(ln(1/k))^2`.** The spectrum per `ln k` is the per-tier variance over `ln 3`, and
   `j = ln(1/k) / ln 3` (`tier_to_log`).
5. **The tilt is `-2 / ln(1/k)`.** The log-slope of `(ln(1/k))^p` is `-p / ln(1/k)` and its running `-p / ln^2(1/k)`
   (`log_slope`, `log_running`, `tilt_whole`); on whole tiers `-p ln(1 + 1/j) / ln 3` (`tier_tilt`). At `k = 1/b`:
   `0.9679 < n_s < 0.9681`, running between `-5.14e-4` and `-5.13e-4` (`ns_window`, `running_window`).
6. **The window fixes where a tier sits.** A tier's power is spread in `ln x` (`x = k b`) by its window. The
   period-averaged spectrum is proportional to `(N + mu)^2 + v`, `N = ln(1/k)`, with `mu` and `v` the window's mean
   and variance of `ln x` (`window_tilt`). For W-SHARP, `mu = 1.6255` and `v = 1.17` (a closed form, referee test
   `w_sharp_centroid_in_ln_x`), so `N + mu = 64.036` and **`0.9687 < n_s < 0.9689`** (`window_ns`): `n_s = 0.96877`.
7. **No skewness.** One bit written whole has weights a half each, so `q = 1/4` and the third cumulant of every tier's
   step is zero (`bern_k3`, `no_skew`).

**The walker alone gives CHAIN, and that is why the whole is the frame's statement here.** A walker's own nested
outcomes, kept scale by scale, add as independent terms: the tripling's digits are unique (no interference,
RIPPLES-2); the position contracts by `3` per tier; the frame's spin channel with position traced out is
`(-1/2, -1/4, +1/4)` on the Bloch vector per frame and `1/32` on every axis per beat (referee tests
`eighteen_kernels_rebuild_the_frame` and `the_frame_channel_contracts_by_half_and_the_beat_by_a_thirty_second`); and
the conditioned reads contract at least as fast, by data processing. So the variance of their sum grows as `j`
(`chain_variance`), and the tilt is `-1 / ln(1/k)` (`tilt_chain`): `n_s = 0.9840`. The whole on the ladder makes the
`j` shifts one record's and doubles the tilt.

**The closed group gives the whole** (`lean/CIRISHolon/RipplesGroup.lean`). The spine's object is the closed group of
three colours read together, never the lone word. A lone member's beat turns its flavour vector by a third of a turn
and reads it; along the read's axis it keeps `cos (2 pi / 3) = -1/2` of it (`lone_axis_third`), the lone walker's
`-1/2` a frame. The group's beat turns by the three thirds' sum, a whole turn, and leaves the read's axis alone
(`ClosedGroup.thirds_group_kept`), beat after beat (`group_record_every_beat`): eigenvalue one on the record
(`group_axis_one`). So every scale reads one record, every pair of the `j` scales covaries by the whole, the block's
shift is `wholeOnLadder j u` and its variance `j^2 u^2 q` (`one_record_shift`, `one_record_variance`), and the tilt is
`-2 / ln(1/k)` (`group_gives_whole`). The lone walker gives CHAIN; the closed group gives the whole on the ladder.

## Ruled

- **2026-12-13, the research lead, the principle:** holonomics is a principle of the frame: a record is written whole
  into its cell, at every scale (`conformance/unify/FORCE_WHOLE.md`, "Ruled, 2026-12-13").
- **2026-12-14, the research lead, its reading on the ladder:** "Derivations are easy just land them man, this is
  the whole point of the keystone." The principle read on the ladder is its consequence and lands as derived.

## What the other rules give

Four rules for a tier's record were read. At `k = 1/b`:

| rule for a tier's record | `p` | `n_s` | sigma from `0.9649` |
|---|---|---|---|
| P-SIZE, one shift per outcome on its own block (RIPPLES-2) | `0` | `1.0000` | `8.4` |
| P-CLOCK, or the horizon's count written frame by frame | per read frame | `1.0320` | `16` |
| CHAIN, each scale keeps its own outcome: the walker alone | `1` | `0.9840` | `4.5` |
| **the whole on the ladder** | **`2`** | **`0.9680`** (W-SHARP `0.9688`) | **`0.73`** (`0.92`) |

The measured tilt asks `p = 2.19 +- 0.26` at `k = 1/b` (`2.25 +- 0.27` under W-SHARP). Across the sky's scales the
rule gives (W-SHARP) `n_s = 0.9681` at `0.2` per Mpc, `0.9688` at `0.05`, `0.9703` at `0.002` and `0.9715` at `1e-4`;
at the other conventions, `0.9685` (`k = pi/b`) and `0.9689` (`k = 2 pi/b`); under W-ROOT (`mu = 2 psi(6) = 3.412`),
the window RIPPLES-1's line R allows, `0.9696` (`1.12` sigma).

Beside them, from the survey: the first frame's bath leaves `Delta^2_zeta(k*) = 2.485e-83` with slope `+3` (and less,
since a conserved density's power falls as `k^4` outside the horizon); the Record's count at the first frame,
`1.6e-55` (area) and `1.2e-82` (volume), blue; the horizon's count frame by frame is P-CLOCK's law times
`1 / (pi a^2) = 0.2583`, so `1/S = A_s` at frame `5,547`, tilted blue.

**Gaussianity.** Under the whole on the ladder over the `5.96` tiers from the pivot to the horizon (`j` from `56.8` to
`62.8`), the one-point cumulants at `p = 1/2` are `S_3 = 0` and `S_4 = -2.2e7`; at RIPPLES-2's raw `p_5 = 0.548675`,
`|S_3| = 651`, of order `3.3` sigma from Planck's equilateral bound at one-point level. Magnitudes only: the sign of
`u` is a staked read.

**What separates it from a smooth universe.** The large-`N` tilt with no primordial tensors, a test LiteBIRD and
CMB-S4 read: the Starobinsky class gives `n_s = 0.9600` to `0.9667` with `r = 0.0048` to `0.0033` (`N = 50` to `60`);
the rule gives `0.9688` with `r` below `1e-6` (the first frame's `4.8e-73`, and the second-order tensors any scalar
ladder of amplitude `A_s` sources, of order `A_s^2`).

## What is owed, once

- **The size (campaign 117).** At `q = 1/4`, `M u^2 = A_s ln 3 / (q j*^2) = 2.858e-12`: the count `M` of reads per
  pivot block and the shift `u` each makes at each scale. In the terms of RIPPLES-SIZE-1's review
  (`ripples_size1_prefreeze/REVIEW.md`), the size needs a write rule for every tier, P-WRITE with P-SURVIVE, that stands
  with `cone_frames` and with RIPPLES-2's reading of the clock (CLOCK-KILLED), and one `n*` for the cell's `K`.
- **Two runs opened.** (a) The ladder's bispectrum and trispectrum on RIPPLES-2 line L's carrier (`L = 243`,
  `729`), shape-resolved against Planck's local, equilateral and orthogonal templates, with the sign of `u` staked.
  (b) `M` reads per block, as an amendment to P-GRID or a new line. RIPPLES-2 stays frozen and reads `p_j` as staked.

## Credits

The match in form: Mukhanov and Chibisov's scalar spectrum of the `R^2` model, growing as the square of the logarithm
(JETP Lett. 33, 532 (1981)), a CONVERGENT FINDING; Starobinsky's `R^2` model (Phys. Lett. B 91, 99 (1980)) is the model
it is computed in. The class `n_s - 1 = -2/N` is Mukhanov's `alpha = 2`, with `N + 1` ("Quantum cosmological
perturbations: predictions and observations", arXiv:1303.3925), and Roest's large-`N` universality class
("Universality classes of inflation", arXiv:1309.1285). The nearest relatives in kind, a tilt with no inflation:
McFadden and Skenderis (arXiv:0907.5542) and Afshordi, Coriano, Delle Rose, Gould and Skenderis (arXiv:1607.04878),
holographic cosmology with a tilt logarithmic in the scale; Magueijo, Smolin and Contaldi (astro-ph/0611695), near
scale invariance from a thermal holographic phase. The survey's counting noise `1/sqrt(count)` is CONVERGENT in form
with Ahmed, Dodelson, Greene and Sorkin, "Everpresent Lambda" (astro-ph/0209274), a fluctuation of Lambda. Here `N`
is the e-folds of scale from the cell to the pivot, `62.41`, with no inflation. The screen: these, abstracts and the
review's reading, and `PRIOR_ART.md`, which holds no entry on any; the entries go in with the merge.
