# FIRST-RIPPLES note: a record written whole at every scale gives the ripples' tilt

Campaign 117, with 122 and 58. Written 2026-12-13, restated 2026-12-14 on `omega/first-frame-ripples` on the research
lead's word. The working is `conformance/kernel_spike/SURVEY_RIPPLES.md`; the derivation is proved in Lean,
`lean/CIRISHolon/RipplesTilt.lean` (committed alone, `4d047644`).

**A record written whole at every scale between the cell and the sky gives the ripples' tilt, `n_s = 1 - 2/62.41 =
0.9680`, against the measured `0.9649 +- 0.0042`, with running `-5.1e-4`, no skewness, and no primordial B-modes
(`r = 4.8e-73`, FIRST-HEAT-3).** Derived from holonomics, the research lead's ruled principle, and the cell's own
length; `0.73` sigma from the measured tilt; the running inside Planck's `-0.0045 +- 0.0067`.

misfits: M-SCREEN-SCOPE-UNSTATED (the prior-art screen of the credits is stated with its list), M-HOMOG (the blocks
are an ensemble over offsets, homogeneous as RIPPLES-1 defines it).

## The regime

H0 (`FIRST_HEAT3_STAKE.md`): radiation from the first frame, `g* = g*s = 228.75`, `h = 25.1067`, `k*/T = 5.2855e-27`.
The cell at its own length `a = 4 sqrt(ln 2) / 3 = 1.11007` Planck lengths (`FIRST_HEAT3_AMEND5.md`): the first
frame's `T = 0.148685` per cell, the pivot `K1 = 1/k* = 1.27247e27` cells out, **`ln K1 = 62.411` e-folds of scale from
the cell to the pivot**, the pivot's tier `j* = ln K1 / ln 3 = 56.809`. Measured: `A_s = 2.099e-9`, `n_s = 0.9649 +-
0.0042`, running `-0.0045 +- 0.0067` (Planck 2018 VI); `f_NL^local = -0.9 +- 5.1`, `g_NL^local = (-5.8 +- 6.5)e4`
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
- **The derivation.** The tilt, its running, the exact tier form, the window on `n_s` and the third cumulant.
  Hypotheses: `0 < x` for the slope; `62.40 <= x <= 62.42` for the windows, constructed from the record's
  `ln K1 = 62.411`.
  witness: log_slope
  witness: ns_window
  witness: no_skew

## The derivation, in plain steps

1. **A block holds every scale inside it.** The ladder's blocks nest: a block at tier `j` is made of blocks at tier
   `j - 1`, down to the cell. So it holds `j` scales.
2. **The whole at every scale.** A record is written whole into its cell, at every scale. So the block's record is
   written whole at each of its `j` scales, and its shift is `j` equal shifts, `j u` (`whole_shift`).
3. **The variance grows as `j^2`.** One read of variance `q`, scaled by `j u`, has variance `j^2 u^2 q`
   (`whole_variance`).
4. **The spectrum goes as `(ln(1/k))^2`.** The spectrum per `ln k` is the per-tier variance over `ln 3`, and
   `j = ln(1/k) / ln 3` (`tier_to_log`).
5. **The tilt is `-2 / ln(1/k)`.** The log-slope of `(ln(1/k))^p` is `-p / ln(1/k)` and its running is
   `-p / ln^2(1/k)` (`log_slope`, `log_running`). At `p = 2` these are `-2 / ln(1/k)` and `-2 / ln^2(1/k)`
   (`tilt_whole`). On whole tiers the tilt is `-p ln(1 + 1/j) / ln 3` (`tier_tilt`), `-0.03177` at `j* = 56.809`.
6. **The number.** At `ln K1 = 62.411`, `0.9679 < n_s < 0.9681` and `-5.14e-4 < running < -5.13e-4` (`ns_window`,
   `running_window`). On whole tiers, `n_s = 0.9682`, `0.79` sigma.
7. **No skewness.** One bit written whole has weights a half each, so `q = 1/4` and the third cumulant of every
   tier's step is zero (`bern_k3`, `no_skew`).

**The walker alone gives CHAIN, and that is why the whole is the frame's statement here.** A walker's own nested
outcomes, kept scale by scale, add as independent terms: the tripling's digits are unique (no interference,
RIPPLES-2), the position contracts by `3` per tier, and the frame's spin channel with position traced out is
`(-1/2, -1/4, +1/4)` on the Bloch vector per frame and `1/32` on every axis per beat. So the covariance of two scales'
outcomes falls at least as `2^-(j - i)`, the variance grows as `j` (`chain_variance`), and the tilt is `-1 / ln(1/k)`
(`tilt_chain`): `n_s = 0.9840`. The whole doubles it.

## Ruled

- **2026-12-13, the research lead:** holonomics is a principle of the frame: a record is written whole into its cell,
  at every scale (`conformance/unify/FORCE_WHOLE.md`, "Ruled, 2026-12-13").
- **2026-12-14, the research lead, on this note:** "Derivations are easy just land them man, this is the whole point
  of the keystone."

## What the other rules give

| rule for a tier's record | `p` | `n_s` | sigma from `0.9649` |
|---|---|---|---|
| P-SIZE, one shift per outcome on its own block (RIPPLES-2) | `0` | `1.0000` | `8.4` |
| P-CLOCK, or the horizon's count written frame by frame | per read frame | `1.0320` | `16` |
| CHAIN, each scale keeps its own outcome: the walker alone | `1` | `0.9840` | `4.5` |
| **WHOLE, one record written whole at every scale of its cell** | **`2`** | **`0.9680`** (on tiers `0.9682`) | **`0.73`** (`0.79`) |

Beside them, from the survey: the first frame's bath leaves `Delta^2_zeta(k*) = 2.485e-83` with slope `+3`; the
Record's count at the first frame, `1.6e-55` (area) and `1.2e-82` (volume), blue; the horizon's count frame by frame
is P-CLOCK's law times `1 / (pi a^2) = 0.2583`, so `1/S = A_s` at frame `5,547`, tilted blue.

## What is owed, once: the size (campaign 117)

At `q = 1/4`, the measured amplitude asks **`M u^2 = A_s ln 3 / (q j*^2) = 2.858e-12`**: `M` independent reads per
pivot block, each shifting `u` e-folds at each scale of its block; `u = 1.691e-6` at `M = 1`. At `q = 1/4` the
fourth cumulant of one read per block is `S_4 = -2.4e7` over the `5.96` tiers from the pivot to the horizon, a local
`g_NL ~ -2.8e6` against `(-5.8 +- 6.5)e4`; Planck's `g_NL` at two sigma asks `M >= 22`, and then `u <= 3.6e-7`. The
size is the count `M` and the shift `u`, from the whole and the record's counts.

## Credits

WHOLE's `n_s = 1 - 2/N` with running `-2/N^2` and `Delta^2 proportional to N^2` is the large-`N` universality class
of inflation: a CONVERGENT FINDING in form with Starobinsky (Phys. Lett. B 91, 99 (1980)), Mukhanov ("Quantum
cosmological perturbations: predictions and observations", arXiv:1303.3925) and Roest ("Universality classes of
inflation", arXiv:1309.1285). Here `N` is the e-folds of scale from the cell to the pivot, `62.41`, with no
inflation. The counting noise `1/sqrt(count)` of the survey is CONVERGENT in form with Ahmed, Dodelson, Greene and
Sorkin, "Everpresent Lambda" (astro-ph/0209274). The screen: those four, abstracts read, and `PRIOR_ART.md`, which
holds no entry on either; the entries go in with the merge.
