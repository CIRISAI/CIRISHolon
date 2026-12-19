# PARTNER-SPEED-1, amendment 4 (committed alone, on the lead's word of 2026-12-15, before the kernel read)

Stake `PARTNER_SPEED1_STAKE.md`, frozen at `b7dc0d4c`; amendments 1 to 3. G-RES's text and bar do not change.

**P-RES is the coarsest level Route R defines against level 3, and it must exceed `b/6`.** The staked plant (level 2
against level 3) is mis-sized: the instrument converges faster than the stake assumed, so level 2 sits far under the bar.
Route R's coarsest level is level 1 (`Rule::level(1)`: 6 directions a panel edge, 4 points, panel 1.0). Read beside it,
every level's step against level 3: level 4 `5.3e-15`, level 2 `7.9e-9`, level 1 `3.80e-6`. The plant reads `3.80e-6`
against `b/6 = 3.33e-6`, a margin of `1.14` times the bar.

**What was already seen** (the referee, `cc8ddf19`, `partner_speed1_runs/READ_referee_L1.txt` to `_L4.txt`): G-RES green,
`e_R = 5.3e-15`; P-RES at level 2, `7.9e-9`, not convicting; the probe at level 1, `3.80e-6`. The referee's level-4 axis
mean `delta_f^Y = 1.389439193580e-2` (axes `1.388599706324e-2`, `1.390270905266e-2`, `1.389446969150e-2`), with the beside
lines, no branch, P1 `5.146e-4`, P3 `1.544e-3`, P9 `4.631e-3`. Line E's value is therefore seen on the referee before the
kernel reads it: the results say so in their first paragraph, and the kernel's read is reported as the tier reproducing
the referee, read under the amendments.
