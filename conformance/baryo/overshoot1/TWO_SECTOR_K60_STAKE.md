# TWO_SECTOR_K60_STAKE: where the two-sector walk's A_max reaches 3.02e-3

Written and committed BEFORE any run at washout K > 46. Checked first: no file on main (`OBJECT.md`, `STANCE.md`, `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`, the `holon-baryo` sources) and none in the first worktree holds a two-sector number at K > 46; the table stops at K = 46.

**The target.** `OBJECT.md` gives the joining relation's `n* = 4.76e4`. With `6.1e-10 = 0.0096 A_max / n`, the walk meets it where `A_max = 6.1e-10 x 4.76e4 / 0.0096 = 3.02e-3`.

**The prediction, from the table up to 46 only** (`A_max` by magnitude, rows K = 8, 12, 20, 30, 46):
p = 0.5: 2.529e-2, 1.614e-2, 9.139e-3, 5.854e-3, 3.683e-3; p = 0.3: 2.375e-2, 1.562e-2, 9.021e-3, 5.822e-3, 3.678e-3.
Fits of `ln A_max` on `ln K`, solved for `A_max = 3.02e-3`:

| fit | p = 0.5 | p = 0.3 |
|---|---|---|
| power law, last 2 points (30, 46), slope -1.084 / -1.075 | 55.24 | 55.26 |
| power law, last 3 points (20, 30, 46), slope -1.091 / -1.077 | 55.13 | 55.22 |
| power law, all 5 points, slope -1.103 / -1.069 | 54.83 | 55.48 |
| quadratic in ln K through the last 3 points | 55.34 | 55.30 |

**K\* = 55.2 (the mean of the eight), spread 54.8 to 55.5 (their minimum and maximum).** The local log slope is flattening (-1.098 between 20 and 30, -1.084 between 30 and 46), which the quadratic fit takes up; the K and p dependence of the crossing is within the same window.

**Stakes.**
- MET if the measured crossing of `A_max = 3.02e-3`, found by interpolating `ln A_max` on `ln K` through the measured rows K = 50, 55, 55.2, 60, lies inside 54.8 to 55.5 for BOTH p = 0.5 and p = 0.3. MISS otherwise (and the measured crossing and its direction from the window are then the finding).
- PLANT: with both sectors in the same order (ER-ER, RE-RE, Sym-Sym) the net excess is zero at every new K (50, 55, 55.2, 60), at n = 16, 32, ..., 512 and at kappa = 0.1, 0.2, 0.3, 1: `|net| <= 1e-12 x total`. Any failure kills the rows.
- CONVERGENCE: at each new K, at the kappa of the `|A|` peak, the measured order of the net in 1/n over the last three rungs of n = 16..512 is within 0.05 of 1 (the existing tolerance), and the Richardson error `|R(512) - R(256)|` is under 1e-3 of `A`.
- The method is the existing one: example `two_sector_walk`, the same 61-point kappa grid 0.05 to 50 with parabolic refinement of `|A|`, same ladder, same constants; nothing changes between the table up to 46 and these rows except K.

**Addendum (before any K > 46 run; the stake's numbers are unchanged).** `FRAME_COEFF.md` prints rows at washout K = 100 (its table 1 hard-codes K = 10, 30, 100). They are c of the one-sector order defect, not the two-sector A_max, and the fit above did not use them and was written without looking at them; it used only the two-sector table up to K = 46. Per the lead, the verdict here is a statement about the banked ladder's trend only, not about an epoch.
