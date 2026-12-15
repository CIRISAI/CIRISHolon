# CROSS-RATE-1 amendment 1 (draft, for one review before it is frozen): G-ONE at strength 1/8, from the form

Stake: `CROSS_RATE1_STAKE.md`, frozen at `5190df62`. This amendment is committed alone, before any rerun and before any
host change.

## What was already seen when this was written

Everything in `CROSS_RATE1_RESULTS.md` (`0aa8cb13`), each item counting zero.

- **The form's crossing and laws** (`logs/formlaws.txt`): `C_form(chi_0) = 4.581` (X1) and `3.172` (X2), `kappa`
  `0.455` and `0.726`, `lambda` `-0.666` and `0.046`, the form's own zero cells, every per-cell `Gamma_x,form` and its
  bracketed counts.
- **Every gate up to `gcells`, green**, each with its plant convicted:
  - the digests, G-ZERO, G-HEAVY, G-EVEN, G-TURN, G-BITS on all three boxes;
  - G-CHI, G-FORM-PIN and G-REPLAY.
- **`logs/gcells.txt`:**
  - G-ONE red at the six strength-`1/8` cells of boxes 21 and 27. `e_2` is one rate at 0, 0, 0 of 108 on box 21 and
    36, 18, 0 of 108 on box 27.
  - G-SAME: `o_1` and `o_2` green with their laws and names. `e_2` has its law at 54 of 72, 90 of 108 and 72 of 108. Its
    names are `-` at the `1/8` cells of boxes 21 and 27, where no mode is one rate.
  - G-FORM: medians `1.00011` to `1.00106` for `o_1` and `o_2` at the red cells, and no `e_2` median there.
- **The form's `e_2` fidelity** (`logs/form_fid.txt`): at every mode of the seven `1/8` cells, the form gives the walk's
  two half-rates within `ln 1.125`. The gaps are `0.1859`, `0.1867`, `0.1755`, `0.2437`, `0.2468`, `0.2316` and
  `0.1121`, against the walk's `0.1859`, `0.1867`, `0.1749`, `0.2437`, `0.2468`, `0.2310` and `0.1119`. The one-rate
  counts are equal on every cell.
- **Not seen:** the kernel's crossing, G-BRACKET, G-CROSS-FORM, G-VAR, any line plant, any line, and the second read.

## The fault

G-ONE's premise is that each named start's fidelity over beats 64 to 512 is one rate, and the form says where it is not.
At strength `1/8` on boxes 21 and 27, the form's own `F(t)` for `e_2` carries two of its levels, with rates too close to
separate in 512 beats. The walk gives the same two half-rates. So a red G-ONE there says the instrument holds the form
exactly, and that the form at that cell has two levels in `e_2`'s start. It is not a fault of the walk.

## The change

1. **Which cells, decided by the form.** A cell is a *two-level cell* for a start when the form's own fidelity for that
   start (`form_fid.mjs`) is one rate at no more than half of the modes, by G-ONE's own reading (gap at most `0.125`).
   The form decides this with no kernel table read. On this stake's 45 cells, the two-level cells are the six named
   above, all for `e_2`.
2. **G-ONE at a two-level cell** reads the derived form of its condition, the walk's half-rates against the form's. At
   more than half of the modes, each of the walk's two half-rates lies within `ln 1.125` of the form's. `ln 1.125` is the
   one-rate width that G-ONE and G-CROSS-FORM use; it is not widened. Every other cell keeps G-ONE as staked.
3. **G-SAME's names** at a two-level cell are taken over the modes that pass item 2, by amendment 1 of RANK-RATIO-1's
   rule, unchanged. `e_2`'s law (`3.5 < p < 4.5` at strength `1/2`) is unchanged.
4. **G-FORM** at a two-level cell compares the form's fidelity with the walk's, half by half, in place of the nearest
   level's rate. Its medians are held in `[0.875, 1.125]` as staked.
5. **The lines.** At a two-level cell, `e_2`'s rate over 64 to 512 is not a level's rate, so that strength leaves the
   kernel's locator for that `(L, j)`:
   - the kernel's crossing is located between adjacent strengths among the remaining four;
   - a mode enters on its one rate at those four;
   - G-BRACKET for the kernel is read on `[1/4, 7/8]` at those `(L, j)`.

   The form's crossing is unchanged: the form's levels are computed at every `t`, and its bracket stays `[1/8, 7/8]`.
6. **Plants.** P-ONE (the heavy series in place of each light start) must convict the amended G-ONE: under the plant,
   the heavy start's half-rates are not the form's `e_2` half-rates. A new plant, P-TWO: the form's `e_2` half-rates
   from the cell one turn up, in place of the cell's own. It must turn the amended G-ONE red at the two-level cells.

## Order after the freeze

1. The host changes are committed alone.
2. The plants P-ONE and P-TWO are pre-checked.
3. The read runs from `gcells` in the stake's order: G-REPLAY, G-ONE, G-SAME, G-FORM, the plants with G-VAR and the
   P-BOX-CARRIER crossings, the lines X1 and X2, and the second read.
