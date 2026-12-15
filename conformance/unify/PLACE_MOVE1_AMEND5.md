# PLACE-MOVE-1 amendment 5: G-STILL (iii)'s whole-hop control struck as a finding; G-COPIES in its place

Committed alone, before the rerun from G-STILL, on the lead's ruling of 2026-12-14. No other bar moves; the deciding view, its
branch rule, its `n` and its `c` stand as frozen, on the object `PlaceMove` names: the contract's `w_l` is the weight on
the span of `Locks.rate_class_vector`'s `v_l` and its odd-parity partner (`SixCopies.class_is_two_sectors`), AS1's class
vector on copies 0, 2, 4 being `(B_l + B_{l+3}) / sqrt 2`.

## 1. What was seen

Amendment 4's rerun stopped at G-STILL (iii) (`logs/run2_gstill_red/gstill_amend4.txt`). The site-class check off the deciding
view (referee in kernel mode, read off, 64 beats; `site_check/SITE_CHECK.txt`, f8a901a7), verbatim:

```
SITE CHECK SW1 (sw1.tab, h = 0, 64 beats): 1080 modes; sector weight moved (off class 0 over z_W) on 972, still on 108
  on the 972 that moved: largest sector weight off class 0 2.222e-1; largest SITE weight off class 0 2.222e-1
  on the 108 that stayed: largest sector weight off class 0 6.095e-17; largest SITE weight off class 0 6.589e-17
  sector weight moved, in ninths (9 x largest, rounded to 1e-4): 2: 612, 1: 360
  total weight on the three site classes, smallest over modes and beats: 0.500000000000
  first beat with class 0 under 1/2: site classes on 612 modes (median 1), sector classes on 612 modes (median 1); same beat on 612
SITE CHECK SWP (swp.tab, h = 0, 64 beats): 1296 modes; sector weight moved (off class 0 over z_W) on 1224, still on 72
  on the 1224 that moved: largest sector weight off class 0 7.917e-1; largest SITE weight off class 0 7.917e-1
  on the 72 that stayed: largest sector weight off class 0 1.511e-15; largest SITE weight off class 0 5.264e-5
  sector weight moved, in ninths (9 x largest, rounded to 1e-4): 2: 504, 1: 288, 2.9567: 126, 2.6127: 126, 2.3063: 90, 3.3008: 36
  total weight on the three site classes, smallest over modes and beats: 0.500000000000
  first beat with class 0 under 1/2: site classes on 774 modes (median 1), sector classes on 774 modes (median 1); same beat on 774
SITE CHECK SX0 (sx0.tab, h = 0, 64 beats): 432 modes; sector weight moved (off class 0 over z_W) on 432, still on 0
  on the 432 that moved: largest sector weight off class 0 1.000e+0; largest SITE weight off class 0 1.000e+0
  on the 0 that stayed: largest sector weight off class 0 0.000e+0; largest SITE weight off class 0 0.000e+0
  sector weight moved, in ninths (9 x largest, rounded to 1e-4): 9: 378, 8: 18, 8.9997: 9, 8.953: 9, 7.9998: 9, 7.9995: 9
  total weight on the three site classes, smallest over modes and beats: 1.000000000000
  first beat with class 0 under 1/2: site classes on 432 modes (median 4), sector classes on 432 modes (median 4); same beat on 378
```

Two facts beside it: (1) at `X_0`, read off, on the 432 split modes, the largest beat-by-beat |site-class weight - sector weight|
over the three classes and 64 beats is `4.257e-1` on the 378 modes at `2 π eps` and `4.326e-1` on the 54 (the band-+ spinors
differ copy to copy at `eps > 0`, and the site class sums both spins at each copy); (2) the read sits on one plane of sites, a
single value of the diagonal coordinate, and couples every `q` of the block, so with the read on, weight leaves the six copies
by construction.

## 2. The change

- **(a) Struck: G-STILL (iii)'s control at `eps = 1` and `1 + 1e-3`, recorded as a finding.** The whole hop of six half-cells
  carries half the weight off the six copies (`0.500000000000`); site and sector weights move alike, in ninths, on 972 modes
  (2/9 on 612, 1/9 on 360); 108 modes stay still. No class weight on the six copies speaks there. P-THREE's conviction stands
  as recorded.
- **(b) G-COPIES** (read off, `h = 0`): at each staked strength, on every mode, the weight on the six copies (the three site
  classes together) stays `1` within `z_W` at every beat to `T`. **Its plant:** the `eps = 1` carrier, which must turn it
  red (`0.5`).
- **(c) Reported, deciding nothing:** on the 378, the count of modes whose class-0 half-crossing beat is the same for site and
  sector classes; beside it the beat-by-beat site weights of all 432 split modes.
- **(d) The deciding read runs with the read on, `h = 2/512`, as frozen.** Beside it, deciding nothing, at each strength at the
  move frame: the band-+ copies' total weight `w_0 + w_1 + w_2` and the class weights both raw and divided by that total. The
  frozen definition decides.

misfits: M-PARITY-PROTECT (the odd-parity partner sector enters the class weight, as the stake defines it; no observable is read inside a protected sector alone), M-BAR-FROM-THE-READ (no bar moves; the failures are quoted above, before the change), M-PLANT-OBS, M-PLANT-SECTOR
(G-COPIES's plant: carrier the `eps = 1` walk, nonzero in the weight off the copies, the sector the plant acts on),
M-CONTROL-CANNOT-FAIL (the `eps = 1` carrier turns G-COPIES red), M-VERDICT-DROPS-A-STAKE (the struck control is recorded as a
finding with its numbers)

witness: `CIRISHolon.SixCopies.class_is_two_sectors`, `CIRISHolon.Locks.rate_class_vector`, `CIRISHolon.PlaceMove.real_class_axes`
