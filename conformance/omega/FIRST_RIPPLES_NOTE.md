# FIRST-RIPPLES note: the first frame's scalar ripples, decided by arithmetic

Campaign 117, with 122 and 58. Written 2026-12-13 on `omega/first-frame-ripples` after the survey
`conformance/kernel_spike/SURVEY_RIPPLES.md`, which holds the working. A note, not a stake: every line below is a
closed form on the record's numbers; no kernel read decides any of them, and no outcome here moves a row of the fair
table. Arithmetic by `node -e` on the record's numbers; no code is committed with it.

misfits: M-SCREEN-SCOPE-UNSTATED (the prior-art screen of line 5 is stated with its list), M-HOMOG (line 4's blocks
are an ensemble over offsets, homogeneous as RIPPLES-1 defines it).

## The regime

H0 (`FIRST_HEAT3_STAKE.md`): radiation from the first frame, `g* = g*s = 228.75`, `h = 25.1067`, `k*/T = 5.2855e-27`.
The cell at its own length `a = 4 sqrt(ln 2) / 3 = 1.11007` Planck lengths (`FIRST_HEAT3_AMEND5.md`): `T = 0.148685`
per cell, `K1 = 1/k* = 1.27247e27` cells, `ln K1 = 62.411`, the pivot's tier `56.809`. Measured: `A_s = 2.099e-9`,
`n_s - 1 = -0.0351 +- 0.0042`, running `-0.0045 +- 0.0067` (Planck 2018 VI); `f_NL^local = -0.9 +- 5.1`,
`g_NL^local = (-5.8 +- 6.5)e4` (Planck 2018 IX, arXiv:1905.05697).

## The spine, read

- **Step 1.** After `n` frames a site depends only on sites within `n` cells: every correlation at the pivot's scale
  is the first frame's state or a read inside a block's closed cone. Hypothesis: any spin rule; constructed here: the
  record's rule, as RIPPLES-1 and RIPPLES-2 build it.
  witness: step1_one_cell_per_frame
- **The cone over many frames.** `n` frames reach `n` cells; the tiers keep one tier-cell per tier-frame.
  witness: cone_frames
- **The closed view.** A tier's view is closed exactly when no witness pair separates it; the ladder nests.
  witness: nonfactoring_iff_not_closed
- **Step 11, the count.** A cell `2 sqrt k` wide holds `k` nats; line 2's counts use the record's capacity.
  witness: cell_holds

## The lines

1. **The bath's own scalar power.** `Delta^2_zeta(k) = (15 / (4 pi^4 g*)) (k/T)^3`, from `<delta E^2> = c_v V T^2`
   and `zeta = delta rho / (4 rho)`. At the pivot: **`2.485e-83`, slope `+3`**, `8.4e73` below `A_s`. The ripples are
   not the bath's, as the tensors are not (`Q(k*) = 7.1e-82`, `r = 4.8e-73`, FIRST-HEAT-3 B3).
2. **The Record's counting noise.** At the first frame, within the pivot's region: `1/S = 1.6e-55` for the boundary's
   `6.27e54` nats, `1.2e-82` for the volume's `8.6e81` cells, slopes `+2` and `+3`. At the horizon frame by frame,
   `S(n) = pi (2 n a)^2`: `1/S = A_s` at **`n = 5,547`**; `1/S(n) = u^2 / (pi a^2)` with P-CLOCK's `u = 1/(2n)`, a
   fixed ratio `0.2583`, so the count inherits P-CLOCK's tilt, **`+2 / ln K1 = +0.0320`, blue**.
3. **The tilt of each rule for a tier's record.** A per-tier variance growing as `j^p` gives `s = -p / ln(1/k)` and
   running `-p / ln^2(1/k)`. At `ln K1 = 62.411`:

   | rule | `p` | `n_s` | sigma from `0.9649` |
   |---|---|---|---|
   | P-SIZE, one shift per outcome on its own block | `0` | `1.0000` | `8.4` |
   | P-CLOCK, or the horizon count frame by frame | per read frame | `1.0320` | `16` |
   | CHAIN, each scale keeps its own outcome | `1` | `0.9840` | `4.5` |
   | WHOLE, one outcome written whole at every scale of its cell | `2` | **`0.9680`** (on tiers `0.9682`) | **`0.73`** (`0.79`) |

   WHOLE's running is `-5.1e-4`. A walker's own nested outcomes are CHAIN: the tripling's digits are unique (no
   interference, RIPPLES-2), the position contracts by `3` per tier, and the frame's spin channel with position traced
   out is `(-1/2, -1/4, +1/4)` on the Bloch vector per frame and `1/32` on every axis per beat, so the covariance of
   two scales' outcomes falls at least as `2^-(j - i)` and the variance of their sum grows as `j`. WHOLE is the
   research lead's ruling of 2026-12-13, a record written whole into its cell at every scale (`FORCE_WHOLE.md`), read
   on the ladder: a tier-`j` block's shift is `j u`. The pivot's tier, `56.809`, sits `0.3 %` from the measured
   `2 / 0.0351 = 56.98`; no rule on the record gives `2 / j*` in tiers (it needs `p = 2 ln 3`).
4. **Near-Gaussianity.** One two-outcome read per block per tier (RIPPLES-2's P-GRID with P-READ), over the
   `J = 5.96` tiers from the pivot to today's horizon, with `u^2 q = A_s ln 3` per tier:
   `S_3 = (1 - 2p) / (J sqrt(q) sqrt(A_s ln 3))` and `S_4 = (1 - 6q) / (J^2 u^2 q^2)`. At the raw `p_5 = 0.548675`,
   `S_3 = -683` (local `f_NL ~ -190`, `37` sigma) and `S_4 = -2.4e7` (`g_NL ~ -2.8e6`, `43` sigma); `S_3` runs from
   `+6.2e3` to `-7.9e3` over the forced range `[1/6, 7/8]`, zero only at `1/2`, where `S_4 = -2.4e7`. **One read per
   block is excluded by the sky.** With `M` independent reads per block, Planck's `f_NL` at two sigma asks
   **`M >= 346`** at `p_5` (its `g_NL` asks `M >= 22`).
5. **Prior art, credited.** WHOLE's `n_s = 1 - 2/N` with running `-2/N^2` and `Delta^2 proportional to N^2` is the
   large-`N` universality class of inflation: a CONVERGENT FINDING in form with Starobinsky (Phys. Lett. B 91, 99
   (1980)), Mukhanov ("Quantum cosmological perturbations: predictions and observations", arXiv:1303.3925) and Roest
   ("Universality classes of inflation", arXiv:1309.1285). Here `N` is the e-folds of scale from the cell to the pivot,
   `62.41`, with no inflation. Line 2's `1/sqrt(count)` is CONVERGENT in form with Ahmed, Dodelson, Greene and Sorkin,
   "Everpresent Lambda" (astro-ph/0209274). The screen: those four, abstracts read, and `PRIOR_ART.md`, which holds no
   entry on either; the entries go in with the next batch to `PRIOR_ART.md`.

## What the note states and owes

**States.** The first frame's bath and its count of words leave the scalar spectrum empty and blue; every clock or count
written frame by frame tilts it blue (`+0.0320`); the walker's own nested record tilts it red at half the measured
size (`0.9840`); a record written whole at every scale of its cell gives **`n_s = 0.9680`**, `0.73` sigma, from the
cell's length alone; a ladder of one read per block is excluded by Planck's non-Gaussianity, and a pivot block carries
at least `346` reads.

**Owes, as the row's gap, to campaign 117.** One principle in two parts: that the walk writes a tier's record whole at
each scale of its cell (WHOLE, read on the ladder; the walker's own reads give CHAIN), and the count of reads per
pivot block with the shift each makes, one number `M u^2 = 2.89e-12` at `p_5` with `M >= 346`. With them `A_s`
follows from `p_infinity`, which RIPPLES-2's line L reads on lane D. Owed beside them, as the record holds:
P-DELTA-N, P-SURVIVE and the `L = 4` bound.
