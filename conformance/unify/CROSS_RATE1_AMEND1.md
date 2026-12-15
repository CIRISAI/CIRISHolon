# CROSS-RATE-1 amendment 1: "one rate" at the cells where the form holds two levels

Stake: `CROSS_RATE1_STAKE.md`, frozen at `5190df62`. This amendment is committed alone, before any rerun and before any
host change. It replaces the draft at `a4359453`, whose kernel-locator change it drops: every gate, bar, branch and line
other than the one definition below stays as frozen. A line read under this amendment is reported as "a hit under the
amendment", never as a blind read.

## What was already seen when this was written

Everything below counts zero.

- **The form's crossing and laws** (`logs/form_cross.txt`, `logs/formlaws.txt`):
  - `C_form(chi_0) = 4.581` (X1) and `3.172` (X2);
  - `kappa` `0.455` and `0.726`, `lambda` `-0.666` and `0.046`;
  - the form's own zero cells, `0.684` and `0.378` for `kappa`, `1.675` and `0.927` for `lambda`;
  - every per-cell `Gamma_x,form` with its bracketed counts.
- **Every gate up to `gcells`, green**, each with its plant convicted:
  - the digests, G-ZERO, G-HEAVY, G-EVEN, G-TURN, G-BITS on all three boxes;
  - G-CHI (largest `9.78e-11`), G-FORM-PIN and G-REPLAY (9 of 9).
- **`logs/gcells.txt`.** G-ONE red at the six strength-`1/8` cells of boxes 21 and 27, and green at the other 39 cells.
  One-rate counts at the red cells, as (`o_1`, `o_2`, `e_2`):

  | cell | box 21 | box 27 |
  |---|---|---|
  | C0x18 | 54, 54, 0 of 108 | 54, 54, 36 of 108 |
  | C18 | 54, 54, 0 of 108 | 54, 54, 18 of 108 |
  | C2x18 | 72, 72, 0 of 108 | 54, 54, 0 of 108 |

  `o_1` and `o_2` at exactly half fail "more than half".
- **G-SAME and G-FORM in the same log.** G-SAME: `o_1` and `o_2` green (laws 72 of 72, 108 of 108, 108 of 108; median
  `p` `1.997` to `1.999`). `e_2` is red: its law holds at 54 of 72, 90 of 108 and 72 of 108 (median `p` `3.695`,
  `3.837`, `3.845`), but its names are `-` at the `1/8` cells of boxes 21 and 27. G-FORM: `o_1` and `o_2` medians
  `1.00011` to `1.00106` at the red cells, and no `e_2` median there.
- **The form's `e_2` fidelity at strength `1/8`** (`logs/form_fid.txt`, `7a2d35de`; tool `form_fid.mjs`, `f271c15e`):

  | cell | form half-rates, median | form gap | walk half-rates, median | walk gap | within `ln 1.125` |
  |---|---|---|---|---|---|
  | box 21 C0x18 | `4.278e-7`, `5.242e-7` | `0.1859` | `4.277e-7`, `5.242e-7` | `0.1859` | 108 of 108 |
  | box 21 C18 | `6.746e-6`, `8.294e-6` | `0.1867` | `6.745e-6`, `8.293e-6` | `0.1867` | 108 of 108 |
  | box 21 C2x18 | `1.070e-4`, `1.297e-4` | `0.1755` | `1.069e-4`, `1.296e-4` | `0.1749` | 108 of 108 |
  | box 27 C0x18 | `3.522e-8`, `4.655e-8` | `0.2437` | `3.523e-8`, `4.655e-8` | `0.2437` | 108 of 108 |
  | box 27 C18 | `5.554e-7`, `7.374e-7` | `0.2468` | `5.555e-7`, `7.374e-7` | `0.2468` | 108 of 108 |
  | box 27 C2x18 | `8.794e-6`, `1.167e-5` | `0.2316` | `8.795e-6`, `1.167e-5` | `0.2310` | 108 of 108 |
  | box 15 C18 | `6.949e-7`, `7.810e-7` | `0.1121` | `6.949e-7`, `7.810e-7` | `0.1119` | 72 of 72 |
  | box 21 C1 (`1/2`) | `1.827e-6`, `1.828e-6` | `0.0014` | `1.827e-6`, `1.828e-6` | `0.0014` | 108 of 108 |

  The form's one-rate counts equal the walk's on every one of these cells.
- **Not seen:**
  - the form's fidelity for `o_1` and `o_2` at any cell;
  - the half-rates' standard errors of section 2, at any cell;
  - the kernel's crossing, G-BRACKET, G-CROSS-FORM, G-VAR, any line plant, any line, and the second read.

## 1. The fault

G-ONE, and the "one rate" that G-SAME, G-FORM and the lines' entry take from it, assume that a named start's fidelity
over beats 64 to 512 decays at one rate. Where the form's own fidelity for that start carries two of its levels, with
rates too close to separate in 512 beats, that assumption fails. It fails in the form as in the walk, and the walk gives
the form's two half-rates. A red G-ONE there is a property of the form at that cell. It is not a fault of the walk or of
the kernel.

## 2. The change: one definition

- **The form's fidelity of a start.** At a mode, the form's six levels `z_k` and right vectors `x_k` are those of
  `form_core.mjs` `levels` (CROSS-RATE-1's form). The start `s` is in the copy basis `|j, u_j>`, as `br3ref mirror` builds
  it:
  - `o_1 = 2^(-1/2) (|+1> - |-1>)` and `o_2 = 2^(-1/2) (|+2> - |-2>)`;
  - `e_2` is the second of the even three.

  The fidelity is `F_form(t) = |sum_k a_k <s|x_k> z_k^t|^2`, with `s = sum_k a_k x_k`, over `t = 1 .. 512`.
- **A two-level cell for a start.** A cell `(L, j, t)` is a two-level cell for start `i` (`o_1`, `o_2` or `e_2`) when the
  form's own `F_form` for that start is one rate, by the stake's test, at no more than half of the cell's modes. The
  stake's test is: `G` above the zero rate, and the half-rates over 64 to 288 and 288 to 512 within `0.125` of the
  larger. The form alone decides this, before any table of the kernel is read for it.
- **The half-rates' own error.** A half-rate `h` is minus the least-squares slope of `ln F` against `t` over its window of
  `n = 225` beats. Its standard error is `se(h) = sqrt( SSR / (n - 2) / S_tt )`, with `SSR` the residual sum of squares of
  that fit and `S_tt` the window's sum of squared deviations of `t`. Where `F` is two levels, `SSR` carries their
  curvature, so `se` is the measure of how far that window's single rate stands for it. It is computed the same way for
  the walk's series and for the form's.
- **"One rate" at a two-level cell.** At a two-level cell for start `i`, the start is *one rate at a mode* when, on each
  window, `|h_walk - h_form| <= se(h_walk) + se(h_form)`. The bar is the two half-rates' own errors added, as G-CROSS-FORM
  adds its two widths. It is not chosen.

  That definition, in place of the stake's test, is what G-ONE, G-SAME (names and law), G-FORM and the lines' entry use
  at that cell, for that start. At every other cell and start the stake's test stands as frozen.

  The rate `G` of a start, over 64 to 512, is unchanged everywhere, and so is everything the gates and lines compute from
  it.

## 3. The plant

**P-TWO.** At every two-level cell, for every start the cell is two-level for, the form's half-rates and their standard
errors are taken from the same mode and start one turn up (`j + 1`; at `j = 2`, `j = 1`), in place of the cell's own.
P-TWO convicts when the amended G-ONE is red at every two-level cell. Its sector is the form's side of the new
comparison, the side the amendment adds. The turn moves `e_2`'s rate by about 16 and the odd rates by about 4, so the
fault is nonzero in that sector.

P-ONE (the heavy series read in place of each light start's) stands as staked. Under the amendment it must convict
G-ONE as it does at the other cells.

## 4. Order after the freeze

1. **The host's new part, committed alone before it runs.** `form_fid.mjs` is extended, or followed by a second tool, to
   write the form's half-rates and standard errors for `o_1`, `o_2` and `e_2` at every mode of all 45 cells, and the
   two-level cells it decides. `cross_host.mjs` reads that file and applies section 2 at the two-level cells. Both
   changes are committed alone, with their digests.
2. **The form's computation**, through the scheduler; its log is committed.
3. **P-TWO and P-ONE**, pre-checked.
4. **The replay.** From `gcells`, in the stake's order, on the tables the kernel already answered: G-REPLAY, G-ONE,
   G-SAME, G-FORM; the plants with G-VAR and the P-BOX-CARRIER crossings; the lines X1 and X2.
5. **The lines read twice,** in order, and their outputs compared byte for byte. Then the stake's second read of the
   kernel's tables.
