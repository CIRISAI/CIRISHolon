# PRICE-FORM-2 stake (REVIEWED TEXT, final; frozen at G-ORDER step 2): does the frame's own cut pay 32/9 to `1e-6`, read on a ladder that takes every setting of the point rule to its limit except `R_IN`, the stencil's order, the fold search and the photon's `1 - s s` formula

REVIEWED TEXT, final as of 2026-12-07 (the reviewer's last check passed with one wording fix in D7, applied; reviewed draft sha256 96a9ea0c…). By its own gate G-ORDER it is frozen only once PRICE-FORM-1's L2 amendment is on main; this commit fixes the text before any kernel run of either stake exists. Drafted 2026-12-06, with the session lead's rulings and the adversarial review (`open2/price_review/PRICE_FORM2_REVIEW.md`:
blockers 1 to 4, fixables 5 to 12) written in; the draft before the review is `open2/PRICE_FORM2_STAKE_DRAFT.pre_review.md`. Not frozen. Nothing here was built or run. Arithmetic marked (scratch) was done while
drafting (point counts, constants); the campaign's Rust code recomputes every one. Owed before a freeze: the reviewer's
last check, the prereg audit, PRICE-FORM-1's L2 amendment on `origin/main` (G-ORDER), and the kernel amendment
`open2/SPEC_L2_AMEND_JOINT_DRAFT.md` committed and certified.

Reads, on `origin/main`: `conformance/unify/PRICE_FORM1_STAKE.md`, `PRICE_FORM1_AMEND1.md`, `PRICE_FORM1_AMEND2.md`,
`LORENTZ3C_ROUTE_R.md`, `lorentz3c_runs/route_r/routeR_L2.txt`, `routeR_L3.txt`, `routeR_L4.txt`, `routeR_test.txt`,
`lorentz3c_runs/geometry/RESIDUE1.md`, `RESIDUE2.md`, `REGION.md`, `engine/kernel/SPEC_L2.md`. On branch
`unify/price-form1-run` (db68ef3e): `PRICE_FORM1_STATUS.md`, `price_form1/runs/fp.txt`, `fpdir.txt`,
`price_form1/gates/gcal.txt`, `engine/crates/holon-unify/examples/lorentz3c_formula.rs`. On branch `kernel/l2-build`
(0cbbf396): the referee `engine/crates/holon-kernel-ref/src/beat2.rs`. No census output file was opened.

## Rulings (session lead, 2026-12-06; written in before the review)

1. **The grid stands** in place of a single joint line. A derived estimator is the point.
2. **Row A at depths 18 and 21 is run once and read by both stakes.** Those two cells are PRICE-FORM-1's levels 5 and 6.
   PRICE-FORM-1 reads first, under its own frozen rule (its stake, amendments 1 and 2, and its L2 amendment); PRICE-FORM-2
   reads the same numbers afterwards. Neither read alters the other. The order is fixed by gate G-ORDER (review blocker 4):
   - (i) **the commit that must exist first: PRICE-FORM-1's L2 amendment, committed alone on `origin/main`** (today the
     draft `open2/PRICE_FORM1_AMEND_L2_DRAFT.md`; `PRICE_FORM1_STATUS.md` at db68ef3e requires it "committed alone before
     use"), saying whether `D_FP` and `D_dir`, measured on the Rust instrument, carry over to the kernel's levels 5 and 6;
   - (ii) this stake frozen (committed alone) before any row-A cell at depth 18 or 21 is computed, whatever else happens;
   - (iii) the two cells computed once, their record carrying both stakes' names;
   - (iv) PRICE-FORM-1's branch read and banked on `origin/main`;
   - (v) only then is any PRICE-FORM-2 cell beyond row A computed or read.
   So neither stake can be written after the shared numbers are seen.
3. **`R_IN` stays `1.0`.** "`R_IN` as a setting" is a named follow-on, not part of this stake.
4. **The calibration on the band's class of singularity stands for the freeze.** The band's exact leading form at a face
   point, derived and integrated in closed form, is owed as a derivation campaign. The reviewer is asked to say whether
   the class (C1, C2, C3) is enough.
5. **The controls are controls.** Their looser `E` and row C at two depths are enough; they feed no branch of the main test.
6. **The lane is the kernel itself on the GPU** (`SPEC_L2.md` amendment 1, being drafted): the card filled with batched
   instances, mesh-order reduction, and its gate bit equality with the referee. This stake and the joint-rule amendment
   must stay consistent with it.
7. **No change goes into the standalone example** (`lorentz3c_formula.rs`). The parameterised rule is written in the
   referee, `holon-kernel-ref` (`beat2.rs`), platform mode and kernel mode, by the L2 builder. Its gate: at the old
   settings it reproduces the instrument and the existing pins bit for bit.
8. **The review runs on these files** as they stand after these rulings.

## The GPU cost, stated plainly

| | points |
|---|---|
| whole grid on P | `9.00e9` (`9,000,459,840`) |
| G-OLD's cells | `3.7e8` |
| each control (d6, d7, d9) | `4.23e9` (`4,227,969,024`), at 18, 21 and 27 sub-steps a point against P's 15 |
| the three controls together | `1.27e10` (`12,683,907,072`), more than P's grid |
| the top cell (C, 21) | `1.34e9` |

**No measured floating-point count per point exists yet for the kernel; the rate awaits L2's measured floor.** What can be
said now comes from `SPEC_L2.md` section 0's counted figures (counted, not measured): one point of the instrument on P is
about `870,000` operations, and the kernel's work is about `0.39` of that, `340,000`. At the `0.41` TFLOPS this laptop
4090 measures, used in full, that is between `4.7e5` points a second (the instrument's count) and `1.2e6` (the kernel's)
(scratch). No hours are stated until the lane's measured points a second exist; the cost is the points above. All of it
runs in slices through grace-sched, never beside a LOCK-ENTROPY or ARRAY-DRIVE phase.

## The question

On the frame's own cut P (five sub-steps per frame, offset 0) the band integral `I = PV Int_F g d^3 l` gives the
coefficient `A = -2 I / (pi ln 3)`. The research lead's hypothesis is a count: five places per frame, one per bit, three
frames, so `A = 2^5 / 3^2 = 32/9` exactly, that is

    I* = -(16/9) pi ln 3 = -6.1358085248,    A* = 3.5555556.

`A = 0.5794762893 x (-I)` (scratch), so `1e-6` in `A` is `1.7257e-6` in `I`.

PRICE-FORM-1 refines one setting of route R's point rule (the dyadic depth) and adds every other setting's error to its
bound whole. Those wholes are already measured at `1.07e-4` and `3.6e-5` in `I` against a gap of `1.6e-4`, so it cannot
separate `32/9` from its neighbours. PRICE-FORM-2 is the test that can: every setting of the rule but `R_IN`, the
stencil's order, the fold search and the photon's `1 - s s` formula is taken to its limit, by a derived law where one
exists and by a tested law or a measured contraction where it does not, and the estimator is first held to integrals of
the model's class whose exact values are known.

## Seen before freezing (all of it)

**Route R on P, levels 2, 3, 4** (`routeR_L2.txt`, `routeR_L3.txt`, `routeR_L4.txt`; per axis):

| | level 2 | level 3 | level 4 |
|---|---|---|---|
| settings `(m, ng, panel)` | `(9, 5, 0.5)` | `(12, 6, 0.25)` | `(15, 6, 0.25)` |
| points | `11,400,000` | `60,450,624` | `95,551,488` |
| `PV_0` | `-6.1246849596` | `-6.1355135115` | `-6.1356494973` |
| `PV_1` | `-6.1246861892` | `-6.1355123082` | `-6.1356482939` |
| `PV_2` | `-6.1246851683` | `-6.1355120920` | `-6.1356480778` |
| axis mean `I` | `-6.12468544` | `-6.13551264` | `-6.13564862` |
| coefficient `A` | `3.549110` | `3.555380` | `3.555463` |
| dropped-core estimate, per axis | `-2.95e-7, -5.29e-7, -3.54e-7` | `-8.03e-7, -6.54e-7, -5.98e-7` | `-8.03e-7, -6.54e-7, -5.98e-7` |

The level-4 gap: `9.3e-5` in `A`, `I4 - I* = +1.599e-4` in `I`. The step `I4 - I3 = -1.359858e-4`.

**PRICE-FORM-1's run on the Rust instrument** (`PRICE_FORM1_STATUS.md`, `runs/fp.txt`, `runs/fpdir.txt`, `gates/gcal.txt`):

| arm | settings `(m_dir, ng_dir, panel, ng_in, m_w, ng_w)` | `PV_0, PV_1, PV_2` | axis mean |
|---|---|---|---|
| FP coarse | `(9, 5, 0.25, 6, 15, 6)` | `-6.1368170089, -6.1368169530, -6.1368165756` | `-6.13681685` |
| FP refined | `(9, 5, 0.125, 8, 15, 8)` | `-6.1369249016, -6.1369240452, -6.1369237415` | `-6.13692423` |
| FP-dir `ng 8` | `(12, 8, 0.25, 6, 12, 6)` | `-6.1354771591, -6.1354771637, -6.1354768253` | `-6.13547705` |
| FP-dir `ng 6` | `(12, 6, 0.25, 6, 12, 6)` | level 3 again | `-6.13551264` |

`D_FP = -1.0738e-4` (refined minus coarse). `D_dir = +3.5588e-5` (`ng 8` minus `ng 6`). G-CAL's test function
`1/|l - (pi/3) e_0|^2` at `m = 9, 12, 15, 18` (all `ng 6`, panel `0.25`): `6.719864131756`, `6.719985124956`,
`6.720000248328`, `6.720002138725`; ratio of successive steps `q = 0.124994`. The arms' dropped-core estimates (axis
means): `-7.65e-7`, `-3.66e-7`, `-4.90e-7`, `-6.85e-7`. **No level-5 or level-6 value exists.**

**The second instrument's quoted values** (`LORENTZ3C_ROUTE_R.md`: `-6.14191, -6.13887, -6.13734`; run record not on main)
are not used anywhere in this stake.

**The drafter's own projection from the seen numbers (earns nothing; it is not a prediction).** If the depth error is
geometric with ratio `1/8` (the law derived below), row A's limit is `I4 + (I4 - I3)/7 = -6.13566805`
(`A = 3.5554742`), `1.405e-4` above `I*`. Adding `D_FP` whole gives about `-6.13578`, `3e-5` above `I*` (`2e-5` in `A`).
`D_FP` was measured once, at level 2's directions; the stencil and core terms below are unmeasured and could be of the
same size. So the seen numbers leave the answer open at the `1e-5` level in `A`, in either direction. **The projection is a named
comparator: `A_proj = 3.55553`.** Every branch prints `A_hat - A_proj` beside `A_hat - 32/9`.

## What the record shows about the rule's fixed parts

Four findings from reading the code and the seen numbers. Each is an inference, and each is tested by an arm of this stake.

1. **The inner ball stops `0.047` short of a singular point.** The inner log panels end at `R_IN = 1.0`; the face points
   `+-(pi/3) e_a`, where the integrand is singular of degree `-2` (`RESIDUE2.md` section 1), sit at `r = 1.0472`. Along an
   axis direction the last inner panel (`0.245` wide in `ln r`) sees a double pole `0.046` beyond its end. Gauss–Legendre
   of order `ng` on that panel converges like `rho^(-2 ng)` with `rho = 2.32` (panel `0.25`) or `3.18` (panel `0.125`)
   (scratch, Bernstein ellipse through the pole). At `ng 6`, panel `0.25` that is `4e-5` relative. `D_FP`'s size fits.
2. **The integrand is a five-point stencil, and its step is fixed.** `g_j = A + B_j` is two fourth-order central
   differences with steps `h = 0.01 x` (the distance to the resonance). The record's own self-check at ten points
   (`routeR_L2.txt`) gives a relative change of `B` between `h` and `h/2` of `1e-7` to `1.4e-5`, typically `1e-6`. No
   level, and neither of PRICE-FORM-1's arms, refines `h`. That change is far above the truncation of a fourth-order
   stencil at `h = 0.01` of the distance (about `3e-10`), so what dominates it is not known; the `fac^4` law below is a
   hypothesis for it, tested by M-ST, not a derivation. Near the origin the integrand is `1/r^3` with zero angular
   mean; a stencil error with a nonzero angular mean would be multiplied by `ln(R_IN / RMIN) = 13.8`.
3. **The smallest radii are rounding noise, and the axis spread is that noise.** The photon's phase is computed as
   `2 asin(sqrt(1 - s s))`. Near the origin `1 - s s = 2.25 r^2`, so at `r = 1e-6` it is `2e-12` formed from two numbers
   near 1: a relative error of about `1e-4` in the phase, different at every point. Identity D (`RESIDUE2.md` section 3)
   makes the three axes equal on any point set invariant under cycling the axes, which the rule's is. The seen axis
   differences are not zero and follow the point set, not the level:

   | run | `PV_0 - PV_1` | `PV_1 - PV_2` |
   |---|---|---|
   | level 2 | `+1.230e-6` | `-1.021e-6` |
   | level 3 | `-1.2033e-6` | `-2.162e-7` |
   | level 4 (shares level 3's points away from the axes) | `-1.2034e-6` | `-2.161e-7` |
   | FP coarse (level 2's directions, another radial rule) | `-5.6e-8` | `-3.77e-7` |
   | FP refined | `-8.56e-7` | `-3.04e-7` |
   | FP-dir `ng 8` | `+5e-9` | `-3.38e-7` |

   The dropped-core estimate moves the same way (`-3.66e-7` to `-7.65e-7` with the rule). So the present rule carries a
   pseudo-random error near `1e-6` in `I` per axis, the size of this stake's target. Identity D holds in exact
   arithmetic only, and rounding breaks the symmetry at every point, not only at small radii: the table fits the
   small-radius reading and does not single it out. If it is the small radii, lowering `RMIN` makes it worse (it grows
   like `RMIN^-2`) and raising `RMIN` removes it; the CORE cells show which. **Whatever its source, the axis spread
   `s_ax` stays in `E` whole.**
4. **The depth error is one geometric mode.** Derived below; the peak test function already shows `q = 0.124994`.

## The convergence model, derived before the run

Write the rule's settings as `(m_dir, ng_dir, panel, ng_in, m_w, ng_w, rmin, fac)`: dyadic depth of the direction
panels, their Gauss order, the inner log panel and its order, the wedge's dyadic depth and order, the inner cutoff, and the
factor on both stencil steps. Depth `m` means `m_dir = m_w = m`.

- **D1, depth: error `c1 2^-m + c2 4^-m + ...`, exactly geometric.** Near a face point the integrand is a sum of
  homogeneous terms of degree `-2, -1, ...` in the distance, smooth in direction away from the point (`RESIDUE2.md`
  section 1; no logarithm, since nothing has been integrated). In the rule's coordinates (`u`, `v` across the axis, the
  distance to the fold along the ray) the panels are dyadic toward the point in all three. Every cell away from the
  innermost ones is no wider than its distance to the point, so Gauss–Legendre is exponentially accurate there. The
  innermost cells are the same picture at every depth, scaled by `2^-m`: a term of degree `-2` integrates to an error
  exactly proportional to `2^-m` (three powers from the volume, minus two), one of degree `-1` to `4^-m`. Raising `m` by 3
  multiplies the leading error by exactly `1/8`. The coefficient `c1` depends on the Gauss orders `ng_dir`, `ng_w` (the
  rule on the innermost cells) and on nothing else. From the seen step, at orders `(6, 6)`: `c1 = 0.6366` (scratch).
- **D2, orders in direction and wedge: exponential, apart from `c1`.** Outside the innermost cells the error falls like
  `rho^(-2 ng)` with `rho >= 3 + sqrt 8 = 5.83` for a pole at the singular point; the conical terms' rate is measured.
  So changing `ng_dir` or `ng_w` at fixed depth moves the value by `(change of c1) 2^-m + b`, with `b` independent of depth.
  `D_dir = +3.6e-5` at `m = 12` is read as mostly the first term; the stake measures `b` by running the arm at two depths.
- **D3, inner panel and order: exponential, independent of depth.** Finding 1. Predicted floors relative to the `(0.25, 6)`
  one: `(0.25, 8)` `0.035`, `(0.25, 12)` `4e-5`, `(0.125, 6)` `0.023`, `(0.125, 10)` `2e-6` (scratch, on-axis pole only).
- **D4, stencil: error proportional to `fac^4` (a hypothesis, tested by M-ST)**, independent of depth and of the orders.
  Halving `fac` divides it by 16 wherever the stencil is in its asymptotic range; `fac` multiplies both steps after their
  clamps.
- **D5, dropped core: a polynomial in `rmin`.** At exact derivatives the integrand near the origin is the quadrupole
  (angular mean zero on every shell, cancelled by the rule to rounding) plus terms of degree `-2, -1, ...`; the content of
  `r < rmin` is `a1 rmin + a2 rmin^2 + ...`. Any `ln rmin` term is a stencil artifact and scales with `fac^4`.
- **D6, rounding noise: proportional to `rmin^-2` if it comes from the small radii** (finding 3): about `1e-6` at
  `rmin = 1e-6`, so about `1e-8` at `1e-5`. Reported, not gated; `s_ax` is in `E` either way.
- **D7, the inner panels move with `rmin`.** The inner panels are equal divisions of `[ln rmin, 0]`, so the last panel
  beside the pole is `0.24671`, `0.24893`, `0.24496` wide at `rmin = 1e-3, 1e-4, 1e-5` (review blocker 1). At order 6 the
  inner error (D3) then moves by several `1e-6` between cutoffs and would pass into the core extrapolation as about
  `1e-6` in `I`. So the CORE arm runs at a high-order inner rule, where that movement is about `2e-11` at `(0.125, 10)` and `1e-12` at `(0.25, 16)`, far below `nu = 2e-8`, and at two such
  rules that must agree.
- **Depth is capped at 21.** The same `1 - s s` loses the photon's distance to the fold where `s < 1e-8`; at depth 21 the
  innermost wedge panel is `2e-8` from the fold, and the cells it spoils hold about `c1 2^-21 x 0.05 = 1.5e-8` (scratch).
  Depth 24 would not be cleaner.

**Why the ladder is a grid and not a single line.** If depth and orders rise together along one line, `c1` changes from
level to level and the sequence is not geometric: no extrapolation rule can be derived for it. So the joint ladder has
two indices. Each joint rung is extrapolated in depth by D1 (which holds at any fixed orders), and the rungs' depth limits
are then compared. Nothing is held fixed: every setting takes at least two values on the rungs, and each has its own arm.

## The ladder

**Joint rungs.** Every non-depth setting steps from rung to rung; each rung is run at several depths.

| rung | `ng_dir` | `ng_w` | inner `(panel, ng_in)` | `rmin` | `fac` | depths |
|---|---|---|---|---|---|---|
| A (PRICE-FORM-1's rule) | 6 | 6 | `(0.25, 6)` | `1e-6` | 1 | 9, 12, 15, 18, 21 |
| B | 8 | 8 | `(0.25, 12)` | `1e-5` | 1/2 | 9, 12, 15, 18, 21 |
| C | 10 | 10 | `(0.125, 10)` | `1e-5` | 1/4 | 12, 15, 18, 21 |

Row A at depths 12, 15, 18, 21 is route R's levels 3, 4 and PRICE-FORM-1's levels 5, 6, point for point.

**Points (scratch).** Directions `6 L^2`, `L = 2 (m + 1) ng_dir`; radial points `npan x ng_in + (m_w + 1) ng_w`, with
`npan = 56` (`rmin 1e-6`, panel `0.25`), `47`, `37`, `28` (`1e-5`, `1e-4`, `1e-3` at `0.25`), `93`, `74`, `56` (the same at `0.125`).

| cell | directions | radial | points |
|---|---|---|---|
| A, 9 | 86,400 | 336 + 60 = 396 | 34,214,400 |
| A, 12 (level 3) | 146,016 | 414 | 60,450,624 |
| A, 15 (level 4) | 221,184 | 432 | 95,551,488 |
| A, 18 (level 5) | 311,904 | 450 | 140,356,800 |
| A, 21 (level 6) | 418,176 | 468 | 195,706,368 |
| **row A** | | | **526,279,680** |
| B, 9 | 153,600 | 564 + 80 = 644 | 98,918,400 |
| B, 12 | 259,584 | 668 | 173,402,112 |
| B, 15 | 393,216 | 692 | 272,105,472 |
| B, 18 | 554,496 | 716 | 397,019,136 |
| B, 21 | 743,424 | 740 | 550,133,760 |
| **row B** | | | **1,491,578,880** |
| C, 12 | 405,600 | 930 + 130 = 1,060 | 429,936,000 |
| C, 15 | 614,400 | 1,090 | 669,696,000 |
| C, 18 | 866,400 | 1,120 | 970,368,000 |
| C, 21 (the top cell) | 1,161,600 | 1,150 | 1,335,840,000 |
| **row C** | | | **3,405,840,000** |

The top cell is `1.34e9` points; its cost on the card is in "The GPU cost" above.

**Single-axis arms.** One setting moves; the others stay at the arm base `A*` = rung A's orders with `rmin = 1e-5`
(`(6, 6, (0.25, 6), 1e-5, 1)`). Depth 12 unless stated.

| arm | cells | points |
|---|---|---|
| base | `A*` at depths 12, 15, 18 | 52,565,760 + 83,607,552 + 123,513,984 |
| CORE at `fac 1`, inner `(0.125, 10)` | `rmin = 1e-3`, `1e-4` (with IN's `(0.125, 10)` cell at `1e-5`) | 93,158,208 + 119,441,088 |
| CORE at `fac 1/4`, inner `(0.125, 10)` | `rmin = 1e-3`, `1e-4`, `1e-5` | 93,158,208 + 119,441,088 + 147,184,128 |
| CORE at `fac 1/4`, inner `(0.25, 16)` | `rmin = 1e-3`, `1e-4`, `1e-5` | 76,804,416 + 97,830,720 + 121,193,280 |
| ST | `fac = 1/2, 1/4, 1/8` | 3 x 52,565,760 |
| IN | `(panel, ng_in)` = `(0.25, 8)`, `(0.25, 12)`, `(0.25, 16)`, `(0.125, 6)`, `(0.125, 10)` | 66,291,264 + 93,742,272 + 121,193,280 + 92,866,176 + 147,184,128 |
| DIR | `ng_dir 8` at depths 12, 15, 18; `ng_dir 10` at 15, 18 | 461,666,304 + 575,337,600 |
| W | `ng_w 8` at depths 12, 15, 18; `ng_w 10` at 15, 18 | 282,413,952 + 244,982,016 |
| SPLIT (reported only) | `(m_dir, m_w) = (18, 15)` and `(15, 18)` | 117,899,712 + 87,588,864 |
| **all arms** | | **3,576,761,280** |

DIR and W run at two depths because by D2 the change at one depth mixes `c1` with the floor `b`; the depth-Richardson of
each arm removes `c1`. The CORE cells keep the base's direction and wedge rules and change only the inner rule, `rmin`
and `fac` (D7). **Whole grid on P: `9,000,459,840` points**, plus G-OLD's cells (`373,149,888`: levels 2, 3, 4 by both paths and PRICE-FORM-1's three arm rules).

## The estimator and its error, fixed before the run

All values are axis means of `PV_j` in `I` units unless stated. For a row or arm `r` with cells at depths `m` and `m + 3`:

- **Depth-Richardson** (ratio `1/8`, derived): `R_r(m, m+3) = I_r(m+3) + [I_r(m+3) - I_r(m)] / 7`.
- **Aitken** (ratio measured, the comparison): from three depths, `Ait_r = I_3 + d q / (1 - q)`, `d = I_3 - I_2`, `q = d / (I_2 - I_1)`.
- **Rung limits:** `L_A = R_A(18, 21)`, `L_B = R_B(18, 21)`, `L_C = R_C(18, 21)`.
- **Source steps** (arm cells at depth 12; `b`-terms from depths 15 and 18):
  - stencil: `st_AB = ST(1/2) - A*`, `st_BC = ST(1/4) - ST(1/2)`, `st_8 = ST(1/8) - ST(1/4)`;
  - inner: `in_AB = IN(0.25, 12) - A*`, `in_BC = IN(0.125, 10) - IN(0.25, 12)`;
  - direction: `b_dir(k) = R_DIR,k(15, 18) - R_A*(15, 18)`; `dir_AB = b_dir(8)`, `dir_BC = b_dir(10) - b_dir(8)`;
  - wedge: the same with W: `w_AB`, `w_BC`;
  - core: `core_AB = A*(12) - A(12)`. Both are at inner order 6, so this step also carries the panel-width change of
    D7 (about `+3.6e-6` by the review's model); it is reported as such and enters nothing but M-ADD's screen.
- **Core correction** (D5, D7): on a CORE arm, through `I(1e-3)`, `I(1e-4)`, `I(1e-5)` the quadratic in `rmin` gives
  `P2(0)`; through the last two the line gives `P1(0)`; `K = P2(0) - I(1e-5)`. **`K` is the `fac 1/4`, `(0.125, 10)` arm's.**
  `K'` is the `fac 1/4`, `(0.25, 16)` arm's, and `K_1` the `fac 1`, `(0.125, 10)` arm's.
- **The estimate:** `I_hat = L_C + K`, `A_hat = -2 I_hat / (pi ln 3)`, `delta = |A_hat - 32/9|`.

**The error, a sum of terms each derived from a law the run itself checks:**

    E_I = E_T + E_st + E_in + E_dir + E_w + E_core + E_ln + E_add + s_ax,      E_A = 0.5794762893 E_I

| term | definition | why it bounds that source |
|---|---|---|
| `E_T` | `max(|R_C(18,21) - R_C(15,18)|, |Ait_C(15,18,21) - R_C(18,21)|, 2e-8)` | Under D1 the error of `R_C(18,21)` is `8 |c2| 4^-21`, which is `1/63` of the first difference; the difference bounds it for any second mode that contracts by at least `1/2` per depth step (M-MODE checks that on row B). `2e-8` is D1's rounding cap |
| `E_st` | `|st_BC| / 15` | D4: what is left at `fac 1/4` is `1/15` of the last step (M-ST checks the law) |
| `E_in`, `E_dir`, `E_w` | `|in_BC|`, `|dir_BC|`, `|w_BC|` | D2, D3: a sequence contracting by at least `1/2` per step has a remainder no larger than its last step (M-ROW checks the contraction) |
| `E_core` | `|P2(0) - P1(0)|` | D5: the change made by the next term of the polynomial (M-CORE checks the law, and that two inner rules give the same `K`) |
| `E_ln` | `|K_1 - K| / 255` | D5: a `ln rmin` part is a stencil artifact proportional to `fac^4`; the polynomial does not see it. What is left of it at `fac 1/4` is `1/255` of its change from `fac 1` (review item 6) |
| `E_add` | `|(L_C - L_B) - (st_BC + in_BC + dir_BC + w_BC)|` | the joint step against the sum of the single steps: whatever the arms do not explain is added whole |
| `s_ax` | largest minus smallest of the three axes' `I_hat` | D6: the axes are equal by identity D, so their spread is rounding and whatever else breaks the symmetry |

**What `E` the ladder can reach (scratch, from the model; the run decides).** `E_T` at its cap `2e-8`; `E_in` about `5e-9`;
`E_dir`, `E_w` at or below `1e-8`; `E_core`, `E_ln` and `s_ax` about `1e-8` each; `E_st` between `1e-9` and `1.2e-7`, according to
whether the stencil's whole effect on `I` is `1e-6` or `3e-5`. **Expected `E_A` between `4e-8` and `2e-7`**, reached at
rung C, depths 18 and 21, provided the stencil term is small. The target `E_A <= 1e-6` is met with room. Rungs A and B alone cannot meet it: with two rungs no
contraction can be checked. If the axis spread is not rounding from the origin and stays at `1.4e-6`, `E_A` is about
`9e-7` and the target is met narrowly or missed.

## Calibration on known integrals, with the same rule and the same estimator

The kernel's calibration pass (`l2_cal_dir`, the amendment's section 3) sums test integrands over the same points with
the same weights. Write `t = r / rf(n)`, `x = 1 - t` (the distance to the fold as a fraction of the ray), and `(u, v)` for
the direction's pyramid coordinates. A test integrand `T(l) = K(x, u, v) (1 + u^2 + v^2)^(3/2) / (rf^3 t^2)` integrates
over `F` to the sum over the six pyramids of `Int K dx du dv` on `[0, 1] x [-1, 1]^2`, whatever the fold's shape. Each `K`
below is singular of degree `-2` at `x = u = v = 0`, the six face points, and vanishes at the origin.

| | `K` | exact value | what it tests |
|---|---|---|---|
| C1 | `1/(x + |u| + |v|)^2 - 1/(1 + |u| + |v|)^2` | `48 ln(4/3) = 13.808739477685` | a degree `-2` point, analytic inside each panel; elementary |
| C2 | `d Psi / dt`, `Psi = t^3 x / (Lam rho)`, `Lam = sqrt(9 x^2 + u^2 + v^2) + 2 x`, `rho = sqrt(x^2 + u^2 + v^2)` | `0` exactly (`Psi` vanishes at both ends of every ray) | the band's own kind of denominator, a cone plus a term linear in the distance to the fold; changes sign |
| C3 | `1/(x^2 + u^2 + v^2) - 1/(1 + u^2 + v^2)` | `48 J = 30.69649688977`, `J = Int_0^(pi/4) ln(1 + sec^2 phi) d phi = 0.6395103518703` | a degree `-2` point smooth across the panel planes |
| R1 to R3 | route R's volume, `1/(r^2 + 0.01)`, `1/|l - (pi/3) e_0|^2` | not known in closed form | held-out check only: the limit from depths up to 18 against the depth-21 value |

(scratch: C1 from `Int_[0,1]^3 (x+u+v)^-2 = 6 ln 2 - 3 ln 3` and `Int_[0,1]^2 (1+u+v)^-2 = ln(4/3)`; C3 from
`Int_[0,1]^3 |y|^-2 = 3 J`; `J` by Simpson's rule at two step sizes, agreeing to `4e-15`. The referee computes `J`
again in Rust to `1e-15` before the freeze.) The band's exact leading form at a face point is not on the record in
closed form; C2 has its class, not its constants. By ruling 4 the class stands for the freeze, the exact leading form
is owed as a derivation campaign, and the reviewer is asked whether the class is enough.

**G-CAL2 tests the estimator on integrands of the model's class, not the model's fit to the band.** C1 and C3 are
homogeneous of degree `-2` in the rule's own coordinates and satisfy D1 by construction; whether D1 holds for the band is
read on the band itself, by M-ORDER, M-MODE and M-TRIPLE on rows A, B and C.

**G-CAL2.** For C1, C2, C3 the estimator is run exactly as for the band (rows A, B, C and the IN, DIR, W arms; no stencil, core or axis terms; `c1^cal` from row A's depths 12 and 15), giving `L_C^cal` and `E^cal`. Each must satisfy `|L_C^cal - exact| <= E^cal` **and**
`|L_C^cal - exact| <= 1.7257e-6 x max(1, |c1^cal| / 0.6366)`, with `c1^cal` the calibrator's own measured depth
coefficient: the estimator is as accurate on a known singular integral as the band's target asks. For R1 to R3,
`R(15, 18)` must lie within `E_T` (formed from depths up to 18) of the depth-21 value. **If G-CAL2 is red the run is NOT READ.**

## Branches (exactly one fires, read in this order)

`E_dec = 1e-6` (in `A`). Every comparison is on the inequality as written.

1. **NOT READ.** Any instrument gate below is red (G-ORDER, G-TIER, G-OLD, G-COUNT, G-AUDIT, G-VOL, G-CAL2, G-PLANTS).
2. **NOT-PINNED.** Not 1, and one of: a model gate is red (M-ORDER, M-MODE, M-TRIPLE, M-ROW, M-ST, M-CORE, M-ADD);
   `delta <= E_A` and `E_A > E_dec`; `E_A < delta <= 2 E_A`. The value, `E_A`, `delta / E_A` and the red gate are reported.
3. **IS-32/9.** Not 1 or 2, and `delta <= E_A` (so `E_A <= E_dec`).
4. **NOT-32/9.** Not 1 or 2, and `delta > 2 E_A`. `A_hat`, `E_A` and `delta / E_A` are reported.

With every model gate green: `delta <= E_A <= E_dec` is 3; `delta <= E_A` with `E_A > E_dec` is 2; `E_A < delta <= 2 E_A`
is 2; `delta > 2 E_A` is 4.

**Why NOT needs twice the bound (review blocker 3).** `E` is a sum of last steps and corrections taken whole. Bounds of
that kind have understated before (PRICE-FORM-1's review: by 2.5 to 6.5 times under a hidden mode). An understated `E`
turns a true `32/9` into a false NOT, while a false IS needs the estimate to land within `E` of `32/9` by chance. So the
risk falls on NOT, and NOT-32/9 is required to hold even if `E` is short by a factor of two.

**What IS-32/9 excludes.** At `E_A <= 1e-6`: the level-4 value `3.555463` (`93 E` away or more); row A's own depth
limit `3.5554742` (`81 E`); every rational `p/q` other than `32/9` with `q < 1/(9 E_A)`, which is `q < 111,111` (two
rationals differ by at least `1/(9 q)`). The nearest rationals with `q <= 12` are `39/11` (`0.0101` away), `25/7`
(`0.0159`), `43/12` (`0.0278`): none is a competitor at any `E` this stake can return. IS-32/9 does not exclude a
non-rational closed form lying within `1e-6` of `32/9`.

**The look-elsewhere cost.** PRICE-FORM-1's review: the 46 rationals with `q <= 12` in `[3, 4)` cover about `0.9 %` of the
interval at the level-4 resolution of `9.3e-5`. At `E_A = 1e-6` they cover `9.2e-5` of it. That is the odds against a
number drawn blind from `[3, 4)`. The honest odds are against a number placed where the seen numbers place ours. The
drafter's projection puts it about `2e-5` below `32/9`, with unknowns of `1e-5` to `3e-5`; under a normal spread of that
centre and width the chance of landing within `1e-6` of `32/9` is `1.1 %` to `2.4 %` (the review's computation). So
**a match at `E_A = 1e-6` is about a one-in-forty to one-in-ninety coincidence, given the projection**, and ten times
rarer at `1e-7`. `E_dec` is set where a match is at least that strong; a match at a larger `E_A` is NOT-PINNED.

## The controls: d6, d7, d9

The hypothesis says the count belongs to P alone. The three banked finer cuts (`Cc08o0`, `Cc14o0`, `Cc55o0`) are run as
controls: rows A and B in full, row C at depths 15 and 18, `A*` at depth 12, the CORE arm at `fac 1/4` with inner `(0.125, 10)`, and the ST arm. That is
`4,227,969,024` points per world, `12,683,907,072` for the three, more than P's grid (scratch), each point dearer than P's (18, 21 and 27 sub-steps against 15). For each,
`I_hat = R_C(15, 18) + K`, and `E^ctrl = |R_B(18,21) - R_B(15,18)| + |R_C(15,18) - R_B(15,18) - st_BC| + |st_BC|/15 + E_core + s_ax`:
the joint step B to C is taken whole apart from its measured stencil part. It carries no `E_ln` and no second inner rule. This bound is looser than P's. **The three are controls: they feed no
branch of the main test** (ruling 5).

Seen: level 3 gives `A = 3.28890`, `3.25783`, `3.22506`, each still carrying the fixed parts' error (about `+1.6e-4` on P).

**Stated before the run: what a competing "every cut pays a simple rational" reading needs.** All three of `A_hat(d6)`,
`A_hat(d7)`, `A_hat(d9)` within their `E^ctrl` of a rational `p/q` with `q <= 100`. There are 3,044 such rationals in
`[3, 4)` (scratch); at `E^ctrl = 1.2e-6` in `A` one cut meets one by chance with probability `0.7 %`, all three with
`4e-7`. With `q <= 12` the reading is already dead on the seen values: the nearest are `23/7`, `13/4`, `29/9`, which are
`3.2e-3`, `7.8e-3` and `2.8e-3` away. The hypothesis expects no control within its `E^ctrl` of any `p/q` with `q <= 100`.
The controls' row, reported beside P's branch and never altering it: **CUTS-RATIONAL** (all three within), **CUTS-MIXED**
(one or two), **CUTS-NOT-RATIONAL** (none); with each control's `A_hat`, `E^ctrl`, nearest `p/q` and chance.

## Gates

**Instrument gates (red is NOT READ).**
- **G-ORDER (the order of the shared run; ruling 2, review blocker 4).** PRICE-FORM-1's L2 amendment is on `origin/main`,
  committed alone, before any row-A cell at depth 18 or 21 is computed; this stake's freeze commit precedes those two
  cells; their record carries both stakes' names; and PRICE-FORM-1's branch is read and banked on `origin/main` before
  any PRICE-FORM-2 cell beyond row A is computed or read. The run record lists the four commits in that order.
- **G-TIER.** The kernel tier named below is certified with the amendment, and every run names its digests.
- **G-OLD.** The new rule at the old settings is the old rule: `l2_rule2` at levels 2, 3, 4 with `rmin 1e-6`, `fac 1`
  gives P's 24 totals equal **bit for bit** to `l2_level(k)`'s in the same build; and both lie within `SPEC_L2.md` L2G3's
  bars of the banked record (`X_j` to `1e-10`, `PV_j` to `1e-8`, volume to `1e-8`). The four PRICE-FORM-1 arm values
  above are reproduced on each axis to `1e-8`.
- **G-COUNT.** Every cell's direction and point counts, read as the sums of the counts the directions return, equal the
  tables above; and the eight settings read back from the kernel's header after the cell's last direction equal the cell's.
- **G-AUDIT.** `SPEC_L2.md` L2G7 on every cell: each direction once, each direction's volume against the kernel's, the
  quadrupole integrals below `1e-10`, the sampled directions recomputed.
- **G-VOL.** Volume of `F` within `1e-8` of `4.95968318` on every cell.
- **G-CAL2.** Above.
- **G-PLANTS.** Every plant below reads as stated.

**Model gates (red is NOT-PINNED).** `nu = 2e-8` is the floor below which a difference is rounding and a ratio is not formed.
- **M-ORDER.** On rows A, B **and C**, `q = [I(21) - I(18)] / [I(18) - I(15)]` and the same from (12, 15, 18):
  `|q - 1/8| <= 0.0125` for both, on each row. (By D1, `q - 1/8 = -(63/512)(c2/c1) 2^-m`; the peak function showed
  `-6e-6`.) **The window is a screen, not a derived bound.** What it implies: Aitken and the `1/8` Richardson then differ
  by at most `(64/49) x 0.0125 = 1.6 %` of the last depth step, about `3.5e-8` in `I`, `2 %` of `E_dec`.
- **M-MODE.** On row B: `|R(18,21) - R(15,18)| <= (1/2) |R(15,18) - R(12,15)| <= (1/4) |R(12,15) - R(9,12)|`; on row C:
  `|R_C(18,21) - R_C(15,18)| <= (1/2) |R_C(15,18) - R_C(12,15)|`; each inequality waived where its left side is below
  `nu`. This is the condition under which `E_T` is a bound: the difference of successive Richardson values bounds the
  remainder exactly when the second mode's ratio is at most `1/2`.
- **M-TRIPLE.** On row B the five extrapolations `Ait(12,15,18)`, `Ait(15,18,21)`, `R(15,18)`, `R(18,21)` and the
  two-mode `R(18,21) + [R(18,21) - R(15,18)]/63` agree within `5e-7`; on row C the same five, and in particular
  `Ait_C(15,18,21)` against `R_C(18,21)`, within `5e-7`. **`5e-7` is a screen** (`0.29` of `E_dec` in `I`); the bound is
  `E_T`, which already holds the row-C Aitken comparison.
- **M-ROW.** `|in_BC| <= |in_AB| / 2`, `|dir_BC| <= |dir_AB| / 2`, `|w_BC| <= |w_AB| / 2`, each waived where both sides are
  below `nu`; `IN(0.25, 16)` and `IN(0.125, 10)` agree within `max(|in_BC|, nu)`; `R_DIR,8(12, 15)` and `R_DIR,8(15, 18)`
  agree within `max(|dir_AB| / 2, nu)`, and the same for W.
- **M-ST.** `st_BC / st_AB` and `st_8 / st_BC` both in `[1/24, 1/12]` (D4 gives `1/16`), waived where `|st_AB| < nu`.
- **M-CORE.** At `fac 1/4`, on each of the two inner rules: `[I(1e-4) - I(1e-3)] / [I(1e-5) - I(1e-4)]` in `[8, 12.5]`
  (D5 gives 10), waived below `nu`; **and the two rules' `K` agree: `|K - K'| <= max(E_core, nu)`** (review blocker 1).
- **M-ADD.** `|(L_B - L_A) - (st_AB + in_AB + dir_AB + w_AB + core_AB)| <= max(0.05 |L_B - L_A|, 5e-7)`. A screen, not a
  bound: it catches a decomposition that fails outright. The joint step that enters `E` is `E_add`, on B to C.

**Reported, not gates.** The axis spread at `rmin 1e-6` against `1e-5` and across the CORE cells (D6 predicts a fall of
ten times or more per decade of `rmin` if the small radii are the source); `core_AB` with its panel-width part (D7); the
SPLIT cells; `c1` per rung; `A_hat - A_proj`.

## Plants (each must read as stated)

| # | plant | must read |
|---|---|---|
| P1 | a cell with one direction dropped (the named direction `d*` of `SPEC_L2.md` section 10) | G-AUDIT red (coverage and that direction's volume), G-COUNT red |
| P2 | the referee's Gauss weight `wg[0]` for `n = 10` raised by one ulp | the amendment's bit gate red; G-TIER red |
| P3 | cell (B, 18) run with `ng_w = 6` | G-COUNT red (`564 + 114` radial points) |
| P4 | cell (C, 21) run at `fac 1/2` (no count changes) | G-COUNT red on the header read back; and with the read-back spoofed, G-AUDIT red: the sampled directions recomputed by the kernel at the cell's stated rule (`fac 1/4`) do not match the run's partials |
| P5 | the calibrator with a hidden slow mode: C1 plus `1e-3 x [(x+|u|+|v|)^(-5/2) - (1+|u|+|v|)^(-5/2)]`, exact value known (`(8/3)(sqrt 3 - 3 sqrt 2 + 3)` and `(4/3)(1/sqrt 3 - sqrt 2 + 1)` per unit cube and square) | M-ORDER red (ratio near `0.354`); and with M-ORDER switched off, `|L_C - exact| > E`: the gate is what protects |
| P6 | the estimator fed synthetic cells on D1 to D5 whose limit is `A = 3.555463` | NOT-32/9 |
| P7 | synthetic cells whose limit is `32/9`, floors as the model's | IS-32/9, `I_hat = I*` to `1e-12` |
| P8 | P7 with the stencil arm's steps scaled so `E_A = 2e-6` | NOT-PINNED |
| P9 | P7 with a second depth mode of ratio `0.8` and tail `4e-6` at depth 15 (PRICE-FORM-1's M11) | M-MODE or M-TRIPLE red: NOT-PINNED |
| P10 | P7 with the inner arm not contracting (`in_BC = in_AB`) | M-ROW red: NOT-PINNED |
| P11 | C1's subtraction term left out of the kernel's calibrator | G-CAL2 red (off by `24 ln(4/3)`) |
| P12 | `rmin 1e-5` cells built with the table's `ln(1e-6)` | G-COUNT red (`56` inner panels) |
| P13 | one axis of `L_C` raised by `2e-6` | `s_ax` carries it; a P7 match turns NOT-PINNED |
| P15 | synthetic cells with `delta = 1.5 E_A`, every gate green | NOT-PINNED, `delta / E_A` printed; and with `delta = 2.5 E_A`, NOT-32/9 |
| P16 | the CORE arm built at inner order 6 (the pre-review design), on synthetic cells carrying D7's panel-width error | M-CORE red on `|K - K'|` |
| P17 | a row-A depth-18 record dated before PRICE-FORM-1's L2 amendment commit | G-ORDER red |
| P18 | synthetic row C with `q_C = 0.2` while rows A and B sit at `1/8` | M-ORDER red on row C: NOT-PINNED |
| P14 | G-OLD's level 3 run with the wedge order from the direction rule's neighbour (`ng_w 8`) | G-OLD red on bits and on counts |

## Prediction

The research lead's: **IS-32/9**. The drafter makes none (the projection above leaves it open).

## What is and is not claimed

- IS-32/9 says: route R's band integral on P, with the settings named in the title taken to their limits and the
  estimator held to exact integrals of the model's class, agrees with `-(16/9) pi ln 3` within `E_A <= 1e-6`, on one
  instrument, under the model gates. It is agreement to `1e-6`, not exactness, and it does not derive the count.
- Not refined, and outside `E` except as `s_ax` sees them: `R_IN`, the stencil's order (five points), the fold search
  (scan `0.01`, bisection to `1e-14`), and the photon's `1 - s s` formula.
- NOT-32/9 says the same integral excludes `32/9` by more than twice the stated `E_A`, and reports the number our cut pays.
- Neither says anything about why finer cuts pay less; the controls only test whether they sit on simple rationals.
- The band's arithmetic is the instrument's as certified (the stencil, the photon's phase by `1 - s s`); this stake
  takes its settings to their limits and does not rewrite it.
- `R_IN = 1.0` is not varied (ruling 3). Its effect is the inner arm's, measured and contracted. The named follow-on
  "`R_IN` as a setting" would remove the cause.
- The controls d6, d7, d9 feed no branch of the main test (ruling 5).
- Row A at depths 18 and 21 is run once and read by both stakes: PRICE-FORM-1 first, under its own frozen rule (its
  stake, amendments 1 and 2, and its L2 amendment, which must be on `origin/main` first), PRICE-FORM-2 afterwards
  (ruling 2, G-ORDER). This stake changes nothing in PRICE-FORM-1's text.

## The tier and the box

**Kernel tier: L2 with the joint-rule amendment (`open2/SPEC_L2_AMEND_JOINT_DRAFT.md`), on the GPU-native kernel of
`SPEC_L2.md` amendment 1** (the kernel itself on the GPU, the card filled with batched instances, mesh-order reduction),
certified bit for bit against the referee `holon-kernel-ref/src/beat2.rs`. The WASM kernel runs the audit directions; it
is not the production path. The parameterised rule lives in the referee, not in the standalone example (ruling 7). The estimator, the branch code and the
synthetic plants are Rust, `engine/crates/holon-unify/src/price_form2.rs`.

Every job goes through the scheduler, one at a time, never detached:

    ~/.local/bin/grace-sched run --owner holon --kind "l2gpu PRICE-FORM-2 <world> <cell> slice <i>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>

Exit 75 means resubmit. `SPEC_L2.md` section 12 binds: a slice checks `grace-sched status` and `nvidia-smi` before it
opens the device, and **no slice runs while a LOCK-ENTROPY or ARRAY-DRIVE GPU or timing phase is running or reserved.**

**Order of work.** Fixed by G-ORDER at the start: PRICE-FORM-1's L2 amendment on `origin/main`; this stake frozen; row A
(depths 9 to 21, with G-OLD's cells) computed; PRICE-FORM-1's branch read and banked. Then, smallest first: the
calibration pass; the depth-12 arms (CORE, ST, IN); row B; the DIR and W arms; row C. Last, the controls: `1.27e10` points
together, more than P's grid. Values print as they are made; the branch code refuses to print a branch until every cell
of P's grid and every gate is present.
