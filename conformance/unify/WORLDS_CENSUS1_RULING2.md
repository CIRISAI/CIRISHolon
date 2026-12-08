# WORLDS-CENSUS-1, ruling 2: the bars of K3, G-W and W4a for a measured F

Dated 2026-12-04. Written after the first gate run (8 of 10 green; G-OFF and G-K red) and before stage 0, stage 1, the families or the plants: no staked read has been taken. The gate run showed the numbers in the table below, so this ruling is made with them in view; it is recorded as such.

## What the gate run showed

`F` is measured: the flavour carrier at T = 256, 512, 1024 with the three-point Richardson. The shift lemma `F(p+m) = F(p) + 1/3` is exact in the limit; the measured `F` carries the Richardson remainder, which differs per cut. Largest `|F(p+m) - F(p) - 1/3|` over the places, by `m`, over the 128 cuts:

| m | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|
| thirds | 8.2e-7 | 6.0e-6 | 1.3e-6 | 4.4e-6 | 2.2e-6 | 1.0e-5 | 9.1e-6 | 5.7e-5 |
| `abs(sum w - 1)` | 5.8e-7 | 5.9e-7 | 1.1e-6 | 1.9e-6 | 2.5e-6 | 1.3e-5 | 1.6e-5 | 8.0e-5 |

The stake set `1e-12` on `sum_o w_o = 1` (K3, G-W). `sum_o w_o = 3 F(m)`, a measured number, so `1e-12` holds only for the exact limit: P itself reads `5.8e-7`. The stake set `5e-6` on the thirds (K3, W4a) from P alone.

## Rulings

- **R1, the thirds.** The bar of a cut is `max(5e-6, 10 rem)`, where `rem` is the disagreement of the two two-point Richardson values (T = 256, 512 and T = 512, 1024) of `F(p+m) - F(p)` at the worst place of that cut. This is the form of HELD-CHARGE-1's G-THM bar. A converged cut keeps `5e-6`. K3 and W4a both use it; the printed line carries the read, `rem` and the bar for every cut.
- **R2, the sum of weights.** `sum_o w_o = 1` is read at 3 times the R1 bar of that cut. `1e-12` stays on what is exact: `w_o = 3 (F(o+1) - F(o))` recomputed from the same `F`, `F(0) = 0`, `F(3m) = 1`. K3 and G-W both use it.
- **R3, K5.** K5's `3e-5` is E1's bar on `D_j` and on the step between the two radii. The dropped-core bar `1e-5` belongs to W2 alone. The gate had folded the core into K5; that is a coding fault, fixed before the run.
- **R4, G-OFF.** "Equal after relabel" means the axis relabel `axis -> axis + 1 mod 3`, the one `shift_invariant` uses. The gate compared literal axes; fixed before the run.

No bar of W2 is touched. The diagnostic print made for K5 showed E1's dropped-core estimate on the four test cuts: P `7.4e-6`, d6 `4.0e-6`, d7 `8.5e-6`, d9 `1.06e-5`. W2's bar is `1e-5`; stage 0 reads d9 against it as staked.
