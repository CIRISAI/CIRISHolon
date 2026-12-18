# SPEC_L2: rulings on the readings taken where the contract leaves a choice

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

Ruled by the session lead 2026-12-07: R1–R6 as written, before L2G1 runs.

Disclosure: the ruling reached the build after L2G1 had first run (commit cac5db99, green); R1–R6 are the readings that run
and every later one used. The dropped-core bar (R7 of the draft) is not a reading: it is amended in `SPEC_L2_AMEND_R7.md`.
