# CROSS-RATE-1 amendment 1: "one rate" at the cells where the form holds two levels

**FROZEN 2026-12-15, after one adversarial review.** The amendment as reviewed is `dcdeb76e`. The review is
`cross_rate1_amend1_prefreeze/REVIEW.md`, verbatim, and its nine findings are applied in this one pass (section 5).

Stake: `CROSS_RATE1_STAKE.md`, frozen at `5190df62`. This amendment is committed alone, before any rerun and before any
host change. It replaces the draft at `a4359453`, whose kernel-locator change it drops. Every gate, bar, branch and line
other than the one definition below, its pin gate and its plants stays as frozen. A line read under this amendment is
reported as "a hit under the amendment", never as a blind read.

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
- **Nothing else.** No number beyond those listed here was computed while drafting `a4359453` or `dcdeb76e`.
- **What the form's laws already imply.** `|kappa - 1|` is `0.545` against the form's own zero cell `0.684` (X1) and
  `0.274` against `0.378` (X2), and `|lambda|` is inside its cell on both lines. So the form alone sits in X-ONE on both
  lines. With G-ONE green, what stands between the read and X-ONE is G-BRACKET, G-CROSS-FORM and the kernel's added
  width. That is why a line read under this amendment is "a hit under the amendment".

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
  form's own `F_form` for that start is one rate, by the stake's test, at no more than half of the cell's modes. A tie at
  exactly half counts as two-level, the complement of G-ONE's "more than half". The stake's test is: `G` above the zero
  rate `4L x 2^-52`, and the half-rates over 64 to 288 and 288 to 512 within `0.125` of the larger. The form alone decides
  this, before any table of the kernel is read for it. The form's count is printed beside the walk's for every start and
  cell.
- **The half-rates' own error.** A half-rate `h` is minus the least-squares slope of `ln F` against `t` over its window of
  `n = 225` beats. Its standard error is `se(h) = sqrt( SSR / (n - 2) / S_tt )`, with `SSR` the residual sum of squares of
  that fit and `S_tt` the window's sum of squared deviations of `t`. Where `F` is two levels, `SSR` carries their
  curvature, so `se` bounds how far the window's single rate can stand for the curved series. It is computed the same way
  for the walk's series and for the form's. The test is the per-mode match of the walk's series to the form's sum of
  levels; `se` sets how close that match is required to be. It is one construction from the fit itself, with no number
  set by hand.
- **"One rate" at a two-level cell.** At a two-level cell for start `i`, the start is *one rate at a mode* when either of
  these holds:
  - the stake's test holds;
  - `G` is above the zero rate, and on each window `|h_walk - h_form| <= se(h_walk) + se(h_form)`.

  So a mode that is one rate by the stake's test stays one rate.

  That definition is what G-ONE, G-SAME's names, G-FORM and the lines' entry use at that cell, for that start. G-SAME's
  law and the `e_2` mode filter read strength `1/2` only, which is no two-level cell, so they do not move. At every other
  cell and start the stake's test stands as frozen.
- **What a two-level cell supplies.** The rate `G` of a start, over 64 to 512, is used unchanged everywhere. That covers
  G-SAME's name (the form level nearest `G`), G-FORM (the nearest form level against `G`), the kernel's flip search, the
  two-point locator and the five-point locator. At a two-level cell `G` is the walk's fit of one rate to a two-level
  series. The departure that blend makes from a level's rate enters the kernel's width through the gap between the
  two-point and five-point locators and through G-CROSS-FORM's `ln 1.125`, as the stake's widths are built. "Nothing else
  moves" holds in that sense. A G-SAME name read `-`, or a G-FORM median outside `[0.875, 1.125]`, at a two-level cell is
  read under the stake's rule unchanged. It is not a second fault to amend.

## 3. The pin gate

**G-START.** The form's start is the walk's start. At every one of the 45 cells, for each of `o_1`, `o_2` and `e_2`, the
form's total decay `-ln F_form(512)` lies within `ln 1.125` of the walk's `-ln F(512)` at more than half of the modes.
The bar is the stake's one-rate width.

The total decay is read at beat 512, not beat 1. At beat 1 every light start keeps nearly all its weight, so a swapped
start would not show. **P-START:** the form's `o_1` and `o_2` swapped. It must turn G-START red at every cell, since
their rates differ by a factor near 4. A red G-START stops the read.

## 4. The plants

- **P-TWO** (wiring). At every two-level cell, for every start the cell is two-level for, the form's half-rates and
  their standard errors are taken from the same mode and start one turn up (`j + 1`; at `j = 2`, `j = 1`), in place of
  the cell's own. P-TWO convicts when the amended G-ONE is red at every two-level cell.
- **P-ONELEVEL** (power, at the hypothesis the amendment rejects). At every two-level cell, `F_form` is replaced by its
  single dominant level, `|a_k <s|x_k>|^2 |z_k|^(2t)`, with `k` the level of largest `|a_k <s|x_k>|`. It convicts when
  the amended G-ONE is red at every two-level cell. If it cannot convict, the amended test has no power, and the read
  stops.
- **P-ONE** (as staked, counted per cell). The heavy series is read in place of `o_1`'s. At every cell that is two-level
  for `o_1`, the planted `o_1` must fail the amended test at more than half of the modes, counted cell by cell, beside
  the stake's whole-gate verdict. If no cell is two-level for `o_1`, the log says this sector is empty.

## 5. The review's findings, applied

1. The amended test is OR'd with the stake's test, and the zero-rate condition is kept (section 2).
2. What a two-level cell supplies to G-SAME's names, G-FORM and the crossing is stated: `G` unchanged, with the blend
   inside the stake's widths (section 2).
3. The bar's wording no longer claims more than it is (section 2).
4. P-ONELEVEL is added (section 4).
5. P-ONE is counted per cell at the two-level cells for `o_1` (section 4).
6. G-START and P-START pin the start (section 3). They use total decay at beat 512, since `F(1)` cannot tell the starts
   apart.
7. A tie counts as two-level, the zero rate is applied, and the counts are printed side by side (section 2).
8. The seen section states that nothing else was computed, and what the form's laws already imply.
9. A red name or G-FORM median at a two-level cell is read under the stake's rule (section 2).

## 6. Order after the freeze

1. **The host's new part, committed alone before it runs.** A form tool writes the form's half-rates, their standard
   errors and `-ln F_form(512)` for `o_1`, `o_2` and `e_2`, at every mode of all 45 cells, with the P-TWO, P-ONELEVEL and
   P-START variants, and the two-level cells it decides. `cross_host.mjs` reads that file and applies sections 2 to 4.
   Both changes are committed alone, with their digests.
2. **The form's computation**, through the scheduler; its log is committed.
3. **G-START with P-START**, then the plants P-TWO, P-ONELEVEL and P-ONE.
4. **The replay.** From `gcells`, in the stake's order, on the tables the kernel already answered: G-REPLAY, G-ONE,
   G-SAME, G-FORM; the plants with G-VAR and the P-BOX-CARRIER crossings; the lines X1 and X2.
5. **The lines read twice,** in order, and their outputs compared byte for byte. Then the stake's second read of the
   kernel's tables.
