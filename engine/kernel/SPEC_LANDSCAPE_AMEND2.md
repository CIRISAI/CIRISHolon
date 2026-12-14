# SPEC_LANDSCAPE amendment 2: the angle's branch for a huge ratio with x below zero

Committed alone, before the gates are rerun.

**What was already seen.** The first run of `gate_landscape.mjs` on the kernel built from `src_landscape/` as written:

| gate | result |
|---|---|
| G-LS-B | GREEN |
| G-LS1 | RED: 130 of 443 calls differ |
| G-LS2 to G-LS6 | GREEN, their numbers read |

The first G-LS1 difference is at script 1, call 5 (`ls_frame` at `lam = 0.19414`). Cells `(0, 15)` and `(0, 45)` hold
the same `H`, `1.5707963267948963`, but a different `DEPTH`: the kernel's is 1 and 16, the referee's 0 and 0.
The referee's and the gates' code was not changed after that run. The G-LS0 and G-LS7 tests were not run.

**The fault.** Section 2 names one routine twice, and the two names are two different routines:

- **`bk_trig::atan2_k`**, which is SPEC_L2 section 1's definition. When `k > 60` it sets `z = PIO2 + 0.5 PI_LO` and
  then returns `PI - (z - PI_LO)` for `x < 0`.
- **`d0_hand1.wat`'s `$h1_atan2`**, which is fdlibm's `e_atan2.c`. It cuts the quadrant to `y`'s sign there
  (`m &= 1`) and returns `z`.

For `x < 0` and `k > 60` they differ by one unit in the last place:
- `atan2_k` gives `PIO2 + 2^-52`;
- `$h1_atan2` gives `PIO2`;
- the gap is then `PIO2 - 2^-52` or `PIO2`.

The branch is reached where `cs = S cm` is a negative number below `2^-60` of `sn`. That happens where the table's
`S` is a rounding residue next to zero, as on the line behind cell `(0, 15)`. There, ties between the line's points
decide `DEPTH`.

**The ruling this amendment makes.** The referee stays `bk_trig::atan2_k`, so G-LS7 is unchanged. The fragment's
`$ls_atan2` follows SPEC_L2 section 1 on this branch: when `k > 60` it sets `z` and keeps the quadrant `m`. The one
departure from `$h1_atan2`'s tokens is the line `(local.set $m (i32.and (local.get $m) (i32.const 1)))`, which is
removed. On every other branch the fragment is `$h1_atan2` token for token.

**For the record, outside this tier.** On this one branch `$h1_atan2` and its referee `bk_trig::atan2_k` are not
the same function. HAND-1's gates pass every point they read. Whether any of HAND-1's or HAND-5's points reaches
`k > 60` with `s < 0` is for those tiers' owners to read.
