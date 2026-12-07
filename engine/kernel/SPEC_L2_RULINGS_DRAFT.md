# SPEC_L2: readings taken where the contract leaves a choice (draft, for the lead before the gate each affects runs)

Each reading below is how the build reads `SPEC_L2.md` where it is silent or open. None changes a bar, a gate or an
outcome. The gate each one touches is named.

- **R1 (L2G1, sigma script): the order of the draws.** Section 8 names the values, not their order. Per point: `l_0`,
  `l_1`, `l_2` (three draws), then the `z` draw (`floor(5 g)` into `{1, 1 + 1e-3, 1 - 1e-3, 1 + 2e-3, 1 - 2e-3}`), then
  the branch draw (`p = 0` where `g < 0.5`), and only where `p` is not zero the value draw `(g - 0.5) 0.04` and then the
  axis draw `j = floor(3 g)`. The pin writer and the gates share one function (`beat2::scripts::sigma_points`).
- **R2 (L2G1, fold script): `l2_fold_dir` where no fold is found returns `-1.0`.** Section 5 says what `l2_dir` returns
  there (`-2`) but not `l2_fold_dir`; S0's regime forbids returning a NaN. `-1.0` cannot be a fold radius (`R_IN = 1`).
  In scope no ray fails, so no pin shows it.
- **R3 (L2G1, trig script): every value pinned.** Section 8 pins an FNV-1a digest over the 8192 results; the pins
  carry each result's bits instead, which is the digest's content and states where a difference sits. The edge values
  are pinned value by value as written.
- **R4 (`l2_init`): no world is set.** Section 5: `l2_init` zeroes the header and sets level 1; it names no world. The
  host calls `l2_world` before any point (every script does). The referee's constructor starts at P, which no pin reads.
- **R5 (L2G1, point script): "inside F" uses each side's own fold radius.** For the kernel's pins the point script's
  `r = g l2_fold_dir(d)` is formed by the referee in kernel mode (the kernel then gets the same bits as input). For
  L2G2(b) the 4096 points are formed on the instrument's side (`fold_radius`), as section 9 says (review M4).
- **R6 (the plant LP17): the sine's `S1` is moved by multiplying it by `1 + 1e-12`** (the f64 nearest), in the referee's
  kernel mode and in the copied fragment alike.

## Needs an amendment, not a reading

- **R7 (L2G3, the dropped core).** Section 9 bars the dropped core at `1e-9` of "its printed three digits", a bar written
  as the half unit of the third digit of P's values (`-2.95e-7`: half unit `5e-10`). Where the printed value is above
  `1e-6` the half unit of its third digit is `5e-9`, so the record cannot hold the kernel to `1e-9` there: d7 level 2
  prints `-1.08e-6, -1.31e-6, -1.03e-6` and d9 level 2 `-2.75e-6, -1.97e-6, -2.30e-6`. The kernel's values,
  `-1.0848e-6, -1.3069e-6, -1.0314e-6` and `-2.7464e-6, -1.9749e-6, -2.2997e-6`, lie inside the printed values' own
  rounding intervals (largest distance `4.9e-9`, against a half unit of `5e-9`), and L2G3 reads them red at `1e-9`
  (`4.86e-9`). Every `X_j`, every `PV_j`, the volume, the quadrupole and the counts pass on those rows. A bar derived
  from the printed precision, as section 9 says the bar is, would be half a unit of the printed third digit plus the
  same allowance as `X`'s: `0.5 x 10^(e - 2) + 5e-10` for a value printed as `d.dd x 10^e`. Under the frozen text L2G3 is
  red on d7 and d9 and the outcome is (d); the lead decides whether an amendment, committed alone, replaces the bar
  before the rows are read again.
