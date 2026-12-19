<!-- Recovered 2026-12-09 from the transcript of subagent ar-l1-745eb290febe3e56 (session 4066a70d): the heredoc write of scratchpad/reviewl1/REPORT.md (2026-12-03T14:58:28Z). Text verbatim. -->
# Adversarial review of engine/kernel/SPEC_L1.md (draft)

Scratch scripts, all in this directory: `spec.py` (section 2 from the SPEC text, scalar), `vec.py` (the same, vectorised;
bit-identical to `spec.py` on 200 points), `rust.py` (faithful port of the general integrand for `frame_list()`: `point_data_w`,
`loop_from`, `band_from`, `photon_omega`), `mpv.py` (50-digit reference), `cmp.py`, `near2.py`, `lg2.py`, `lg2b.py`, `scan.py`,
`cov.py`, `lp3.py`, `lp4*.py`, `elem*.py`, `afull*.py`, `cap.py`. Nothing under `release/` was run; no repo file was edited.
The earlier port in `review1p/` imports `../review3b/chk.py`; I did not use it and ported the Rust afresh.

## Result in one paragraph

Section 2 is mathematically correct: it agrees with the general Rust integrand to `2.3e-12` at worst (mode 0, four images, one of
200 random points where the loop cancels by about 1e4), `1.4e-13` mode 0 one image, `8.5e-14` mode 1, `1.2e-14` at a generic `p`.
The eight-image Rust mean equals the SPEC's four-image mean (checked directly). The faults are in the gates, the plants, the
near-point script, LG3 and section 0, not in the maths. Five BLOCKING, the rest MINOR.

## 1. MATH (item 1)

| config | z, p | images | largest abs difference, 200 uniform points |
|---|---|---|---|
| mode 0 | exp(-0.006), (0.008,0,0) | 1 | 1.4e-13 |
| mode 0 | same | 4 vs Rust 8 | 2.3e-12 |
| mode 0 | same z, p=(0.3,-0.2,0.5) | 1 / 4 | 1.0e-14 / 1.2e-14 |
| mode 1 | exp(-0.01), p=0 | 1 / 4 | 4.9e-14 / 8.5e-14 |
| mode 1 | 0.7, p=0 | 1 / 4 | 2.7e-14 / 3.9e-14 |

Largest pointwise difference: 2.3e-12 (all values below the 1e-10 bar of LG2(b); with the script's own 256 uniform points the worst
`|diff| / (1e-10 max(1,|v|))` is 8.5e-4, 1.9e-5 in mode 1).
Why periodicity matters and is right: `f` is NOT 2 pi periodic on axes 0 and 1 (`k_a + 0.5 l_a` moves by pi, so `X'` with `al = 0.5`
shifts by pi/2), which is why 1 and 4 images differ; on axis 2 the shift flips `so_2` and `si_2` together, so the 8-image mean is the
4-image mean. The claim "four counted twice" is supported.

### Near the eight points of {0,pi}^3 (distance 1e-3 down to 1e-12)

* Only corner 0 has photon phase w = 0. The other seven have `q = 1 - prod cos^2(l_a/2) -> 1`, w = pi. Section 0 of the SPEC does
  not say so; LG2(c)'s text blames `sin(w/2)`. That is wrong: the SPEC's `sqrt(q)` and the Rust's `sin(asin(sqrt v))` agree to
  `2.2e-16` relative everywhere I looked (table in `ew.py` output).
* The real defect is shared by both routes: near w = pi, `1 - q` is a difference of order-one numbers (`q = 1 - 1e-20` rounds to 1 or
  `1 - 1.1e-16`), so `2 sqrt(q (1-q))` is noise of size `2e-8`. Error of `ew` against 60-digit truth, worst of 30 directions:
  corner 1 at 1e-3: SPEC 3.9e-11, Rust 3.3e-11; at 1e-6: 1.1e-8 both; corners 3, 7 at 1e-3 / 1e-6: 3.7e-8 / 3.0e-8 (SPEC),
  4.2e-8 / 3.0e-8 (Rust). Below 1e-8 the SPEC is better than the Rust (clamp gives exactly (-1, 0), error 1e-25; the Rust's `sin(pi)`
  leaves 1.22e-16). Corner 0: both exact to 5e-17 at every distance.
* Consequence in mode 1 (z = 1 pole where `an - lu = 0` at all seven w = pi corners, Uk = -1 there, om = pi): both routes are off
  the truth by up to 5e-3 relative at distance 1e-7 to 1e-12, and they disagree with each other by that much (LG2(c), finding 4).
  At corner 0, mode 1, the real part of `an - lu` is `cos w - cos om`, true size 1e-28, noise 1e-16 in the SPEC (`1 - 2q` against
  `s/r`) but exactly 0 in the Rust (`cos(w)` and `cos(om)` round to the same number): SPEC 2e-3 relative error at |v| = 5e8, Rust
  3e-9. These points carry weight `s^3`, so LG3 is unaffected (measured below), but the two do not agree there.
* Exact fix, if wanted (not needed for the bit contract): form `omq = (c0 c0)(c1 c1)(c2 c2)` from the second output of each
  `l1_sincos(0.5 l_a)` and set `ew = (omq - q, 2 sqrt(q omq))`. That is accurate to 1e-16 relative at every corner and makes the
  SPEC more accurate than the instrument, so LG2(c) cannot then be a tight gate either. I recommend leaving the formula and fixing
  LG2(c)'s wording.
* NaN / overflow / division by zero at Gauss points the integral visits: none. 4.0e6 points (5 configurations, mode 0 and 1, z = 1,
  p = 0, p = 0.8 mu, six faces, t from ln(4e-14), u and v at the Gauss values, within 1e-12 of 0 and of +-1, and below the ulp of c):
  zero non-finite outputs, zero `an - lu == 0`, `max |out| = 1.45` after the `s^3` factor. `q > 1` before the clamp happens at 1 in
  30 points near the corners; `q < 0` never happens (the lower clamp is dead code); `vn <= 1e-14` never happens (needs `k = 0`
  exactly, i.e. `l = p`).
* At z = 1 in mode 1 `an - lu` vanishes only at the seven corners themselves. A sample reaches one only when `s` is below half an ulp
  of pi (about `2e-16`, `t < -36`): then `l_a = c_a` for the axis too. `l1_grid` accepts any `t1 > t0`. MINOR, finding 12.

## 2. ELEMENTARY FUNCTIONS (item 2)

* Constants of section 7 against fdlibm: all fourteen match digit for digit (S1..S6, C1..C6, invpio2, pio2_1, pio2_1t).
* The SPEC's `kc` is the FreeBSD/musl `__kernel_cos` (`w + (((1-w) - hz) + (z q - x y))`), not fdlibm's `qx` version; its `ks` always
  uses the `y != 0` branch, and neither has the `|x| < 2^-27` shortcut. Both are fine (for tiny x the formula returns x and 1).
  Do not call it "fdlibm" in the fragment comments.
* `f64.nearest` is ties-to-even, one instruction. `n` rounds `x * INVPIO2`; `|y0|` can exceed pi/4 by 1e-16, harmless.
* `m = i64(n) & 3`: correct for negative n (two's complement: -1,-2,-3,-4,-5 give 3,2,1,0,3; checked against `math.sin/cos`).
* Two-part reduction, `|x| < 64` (`n <= 41`, `n * PIO2_1` exact): against `math.sin/cos`, 1e5 uniform arguments in [-20,20]:
  max abs 1.11e-16, max 1.000 ulp, both functions; [-64,64]: same. Against 60-digit truth, 20000 arguments in [-64,64]: 8.4e-17 abs,
  0.75 ulp. 1539 arguments within 1e-12 of multiples of pi/2: max abs 5.5e-17. So the bar `4e-16` of LG2(a) holds with a factor 3.6
  to spare and the 4e-16 is an absolute bar, as it must be: near the zeros the *relative* error is large (abs error up to 5e-19 where
  the value is 1e-9 or less; the dropped `pio2_1tt` term is `n * 2.02e-21`), up to 6.6e8 ulp. Say "absolute" in LG2(a) (it is).
* Trap on `|x| >= 64`: write the test `!(|x| < 64)` so NaN traps. Reachable arguments are below `1 * (3 pi + |p|)`; a `p` of 60 or more
  in `l1_set` is accepted and traps later (MINOR, finding 12).
* Bit gate blindness (matters for finding 1): changing any of S3, S4, S5, S6, C3, C4, C5, C6, PIO2_1T, INVPIO2 by 1 ulp changes
  nothing in 4096 sin/cos values; S3 changes none even at 16 ulp; S4..S6, C4..C6 not even at 4096 ulp.

## 3. AMBIGUITY (item 3), the ones that can change a bit

I built two readings of `X`, `X'` (matrix-formula "cos 1 - i sin sigma" with every product against structural zeros formed, versus an
entry table with literal +0.0) and ran both over the 4 x 512 script points: 0 differing bits, 0 negative zeros in 16384 outputs, though
a third to a half of the outputs are exact zeros (mode 0 outputs 1, 2, 4, 6: 69 to 242 of 512 each). So the signed-zero ambiguity does
not bite on the script, but it is one sentence to close (finding 11). Everything else in section 2 is pinned by "product first,
then the sum" and the explicit parentheses; I could not find a second reading of steps 1 to 7 that changes a non-zero bit.
Section 4 and the tree: findings 6, 7, 8, 10.

## 4. THE TREE (item 4)

Same rule as `expand_p`/`dfs_p`/`cubature_box_par`: children order (first axis slowest), `LIFO` stack, accept
`(err <= tol*share and d+1 >= mind) or d+1 >= maxd`, capped counted when accepted with `err > tol*share`, share exactly `8^-d` (the Rust
forms `prod(h)/prod(h0)`, a power of two, equal bits). The Rust's `h0` IS the base box (`cubature_box_par` is called once per base
box with `share = tol / (8*6*4*nslab)`), so `share = 1/8^d` with the base box as root is right. Id order is the Rust's loop nest
(`ci`, axis, sign, q, k) with `f = 2*axis + sg`. The rule weights, point formula, map, `s*s*s` Jacobian agree. Differences, all allowed:
the SPEC accumulates `total` in DFS pop order (the Rust sums level 0, 1, 2 first), the SPEC's root centre is `t_lo + 0.5 dt` where the
Rust's is `(lo + hi)/2`, and the Rust counts the root's rule in `boxes` (starts at 1) where the SPEC starts at 0 (finding 10).

`mind = 1`: yes, a base box is accepted on root-versus-children alone, and in the base script 16 of 16 (id, mode) runs at `tol 1e-9`
are accepted at depth 1 (8 boxes) or at depth 2 to 4. Is that sound for a narrow peak? No guarantee: if a feature lies between
Gauss points of both the root rule (4 points an axis) and the eight children (8 an axis), the two estimates agree and the box is
accepted. That is what the Rust's forced three levels (`d+1 >= 3`, 584 rule boxes = 8 + 64 + 512, 32 points an axis) guards against.
The instrument's own record shows the failure with the guard on: `A(0.025)` moved by `2.03e-4` between tol `1e-5` and `3e-6`
(`LORENTZ1P_RESULTS.md`), "one feature the integration misses". Measured here for `A(0.025)` (mode 1, z = exp(-0.025), p = 0, four
images, `rmin = 1e-8 mu`, box tolerance `3e-6 (2 pi)^3 / (192 nslab)`, `maxd = 24`, my vectorised port of section 2 and 3, all
boxes): `mind = 1` gives `A = 0.15623360222` with `nslab = 23` and `0.15623359372` with `nslab = 22`, against stored `0.15623363692`
(3e-6) and `0.15623363701` (1e-6): differences `3.5e-8` and `7.7e-8`, `boxes = 35,328` and `33,792` (every base box accepted at depth 1,
`capped = 0`), 73 times fewer than the floor. So at this regulator `mind = 1` is fine; it says nothing about the narrower features
of 0.004 and 0.0011 and LG6 reports exactly that. The gate should say "reported".

## 5. GATES AND PLANTS (item 5)

LG1 can fail (any pin differs). LG2(a): can fail (margin 3.6). LG2(b): can fail but only above 1e-10 (worst measured ratio 8.5e-4).
LG2(c): see finding 4. LG3: can fail. LG4 and LG6 are fine. LG5: finding 9.

Branch coverage of LG1's scripts, measured with the generator as I read it: all four quadrants of `sincos` (trig script: yes);
both modes and both image counts (yes); refusals (yes, but `l1_set` with NaN is not refused, finding 12); `q > 1` clamp: 13 points
(one image) / 52 (four) in the near points, yes; `q < 0` clamp: unreachable; `vn <= 1e-14` branch: 0 of 512 points in every
configuration; a capped node: 0 of 16 base runs (`capped = 0` everywhere); a node at `maxd`: 0 of 16 (deepest accepted node 4 of 12).
Plants, tested with my port: LP1, LP2, LP5, LP6 change pins for certain. LP3 (reversed push): changes 8, 1, 1, 7 of 8 bits on the ids
that go deeper than depth 1 (575, 2303, 4607) and nothing on ids accepted at depth 1 (0, 23, 24, 100, 1000, 100% of the others): it is
caught only by luck of the sum order, keep ids 575, 2303 and 4607 (and add the capped grid). LP4: finding 1.

## FINDINGS

### 1. BLOCKING. LP4 cannot turn LG1 red.
SPEC: "LP4 `S3` moved by one unit in the last place." Evidence: S3 + 1 ulp and S3 - 1 ulp change 0 of 4096 sin values and 0 of 4096 cos
values of the trig script, and 0 of 4096 outputs in each of the four point-script configurations (8 runs). S3 needs +1024 ulp to move 9
sin values. (S4, S5, S6, C3 to C6, PIO2_1T and INVPIO2 are invisible to LG1 at any plausible plant size.) Replacement:
"**LP4** `S1` moved by one unit in the last place." (+1 ulp changes 83 of 4096 sin and 64 cos values; `C1` changes 10 and 6.)
Add one line to section 9: the constants S3..S6, C3..C6, PIO2_1T, INVPIO2 are held by the decimals in section 7 and by LG2(a) only,
not by LG1's bits; the pins must say so.

### 2. BLOCKING. The near-point inputs of the point script are not reproducible between `gatel1.mjs` and `pinl1.rs`.
SPEC: "then 256 points `l = c + 10^(-12 g) * (g - 0.5, g - 0.5, g - 0.5)` with `c` the point of `{0, pi}^3` of index `i mod 8`."
Three gaps. (a) `10^x` is `Math.pow` in JS and `powf` in Rust; they differ in the last bit, so the inputs differ and the digests
cannot agree. (b) "index `i mod 8`" does not say which bit is which axis (section 3 does it for `ci`; this line does not). (c) the
generator: it does not say whether `s` is updated before the first output, whether one generator runs through the four configurations
or is re-seeded per `(mode, images)`, or the draw order inside a near point (the scale first, or the components). Replacement:
"A generator `g`: `s` starts at the seed; each call sets `s <- s * 6364136223846793005 + 1442695040888963407` (mod 2^64) and returns
`f64(s >> 11) / 2^53` (as `SPEC_S4.md` §4's `lcg`). For each `(mode, images)` the generator is re-seeded. **point**: 256 points
`l_a = (g - 0.5) * TWO_PI`, a drawn in the order 0, 1, 2; then for `i = 0 .. 255`: `e = g`, `d_0 = g`, `d_1 = g`, `d_2 = g` in that
order, `sc = $a_exp(((-12.0) * e) * 2.302585092994046)` (the kernel's, and the referee's `atom4` exp), `c_a = PI` where bit `a` of
`(i & 7)` is set else `0.0`, `l_a = c_a + sc * (d_a - 0.5)`." Also say in the §8 preamble that `gatel1.mjs` takes the inputs it feeds
from the pins (bits), as already done for the two logarithms of the base script; that closes this class of fault for good.
(For the record, under the reading "re-seed per configuration, scale first" the measured counts above hold.)

### 3. BLOCKING. LG1's scripts leave four branches of the tier unexercised.
SPEC (§8 base): "`l1_grid(ln(1e-10), ln(pi / 2), 24, 1e-9, 1, 12)` ... ids 0, 23, 24, 100, 575, 1000, 2303, 4607". Measured on all
16 (id, mode) runs: `capped = 0`, deepest accepted node 4 (maxd 12), 8 of the 16 are accepted at depth 1 with 8 boxes. So: no capped
node, no node accepted at maxd, `capped` header never non-zero, and `mind` never binds. `vn <= 1e-14` never occurs in the point script
(0 of 512 points in each of 8 passes). A fragment that omitted `capped <- capped + 1`, or used `d >= maxd`, or dropped the branch
passes LG1. Replacement (add to §8): "**base2**: `l1_grid(ln(1e-10), ln(pi/2), 24, 1e-13, 1, 3)`, then ids 575, 2303 and 4607 in each
mode; and `l1_grid(.., 24, 1e-9, 2, 2)` with ids 575 and 2303. Pinned: OUT, boxes, capped." (Measured with my port: mode 0 id 575:
`584 boxes, capped 64` at `(1e-13, 1, 3)` and `capped 8` at `(1e-9, 2, 2)`; mode 1 id 2303: `584, 49` and `72, 2`; mode 1 id 4607:
`584, 34`; mode 0 id 1000 stays at 8 boxes, capped 0, which is why the choice of ids matters.) **special**: after the point script, with
`mode 0`, `p = (0.008, 0, 0)`: the two points `l = p` and `l = p + (1e-15, 0, 0)` (both give `vn <= 1e-14` and `n = (0, 0, 1)`; finite:
`c_0.re = 7499.8` at one image); pin OUT in full. Delete "the clamp of q" from any coverage claim for `q < 0`: it is dead code, so
write `q <- min(q, 1)` or say it is kept for symmetry; the `q > 1` side is hit (13 to 52 points).

### 4. BLOCKING. LG2(b) mode 1 cannot be built from the public instrument, and LG2(c) as written fails by 3 to 4 orders of magnitude.
SPEC: "(b) ... for mode 1 the integrand of `sig_diff_img`" and "(c) At the 256 near points the same with `1e-6 * max(1, |value|)`,
reported; the photon's `sin(w / 2)` there is formed differently by the two."
(b): the integrand of `sig_diff_img` is a closure around the private `point_data` and `loop_from`; the only public per-point
function is `sig_diff_point_abs`, which returns `|D|` and hides re and im. Say "adds `pub fn sig_diff_point(list, mu, rho, l, shifts) -> (f64, f64)`
to `lorentz3.rs` (the closure's body)". And `sigma_point_img` must be called at `wrap(l)`: the integrand is not periodic, and the
near points around `pi` wrap to `-pi + ..` (the instrument's own `wrap` divides by `2 pi`; the SPEC's multiplies by `INV_TWO_PI`; I
checked the 4000 doubles around pi: the floors agree), and with `rho = 1.0`.
(c): with the 256 near points as read above, the worst `|diff| / (1e-6 max(1,|v|))` is 1.4 (mode 0, one image), 3.1e3 (mode 0, four
images, |v| = 1.4e14 at distance 2e-12 from corner 0), 8.6e3 (mode 1, one and four images, distance 2e-8 from corner 1), with 2, 14,
20, 38 of 256 points above 1; both the SPEC and the Rust are far from the 60-digit truth at those points (section 1), so no tolerance
of this kind can hold. The stated cause (`sin(w/2)`) is wrong (they agree to 2e-16). Replacement: "(c) At the 256 near points the
largest `|difference| / max(1, |value|)` per mode and image count is reported, with no bar. The two forms differ at the seven corners
with `w = pi`, where `1 - q` is a difference of order-one numbers in both, and at corner 0 in mode 1, where the real part of
`an - lu` is `cos w - cos om`; the points carry the weight `s^3`." Measured relative differences to report: 1.4e-6, 3.1e-3, 8.6e-3, 8.6e-3.

### 5. BLOCKING. LG3 cannot be computed from the SPEC alone, and two of its numbers do not match the instrument.
SPEC: "`rmin = 1e-8 * 0.025`, `nslab = 22`, `mind = 3`, `maxd = 24` ... `A(0.025)` with four images is within `1e-6` of the stored
`0.15623363697` ... `A = -D / (z - 1)`, `B_0 = i (c_1(p) - c_1(-p)) (0.5 / v_0)`".
(a) `integrate_logsph_par_n` takes `nslab = ceil(t1 - t0)`; for `rmin = 2.5e-10`, `t1 - t0 = 22.561`, so **23**, not 22
(26.70 -> 27 for mu = 4e-4). With 22 the slabs are 1.0255 wide, the ids are `192 * 22`, and the pass is a different integral (A moves
by 8.5e-9 at mind 1; harmless to the bar, but the SPEC must match the instrument it claims to certify). (b) The same arithmetic
corrects section 0: the floor of `584 * 192 * nslab` rule boxes is `2.58e6, 2.80e6, 2.92e6` at `nslab = 23, 25, 26` (mu = 0.025, 0.004,
0.0011), not `2.47e6`; the quoted `2.58e6, 2.81e6, 2.92e6` are the floor to within 0.4%, so "nine tenths" is "all but 0.4%". (c)
Not stated: `z = exp(-mu)` for A (nb = 1) and `z = exp(-0.6 mu)` for B_0; `p = (0.8 mu, 0, 0)` and `-p`; that A uses mode 1 with `p = 0`
and B_0 uses mode 0; which output is `c_1` (outputs 2, 3, the sigma_0 half trace) ; that `v_0` is §2 step 3's `v_0` of `Up`
(the product of the five `xp`); the normalisation `1/(8 pi^3)` and `e = 1` (the instrument's `Opts` default; it multiplies by
`e^2`). (d) "stored `0.15623363697`" is no record I can find: `lorentz1p_runs/` has `...692` (3e-6) and `...701` (1e-6) for eight images
(the Cartesian path), and `0.17846153937` (3e-6) / `...954` (1e-6) for one image; `0.0855141933` is the 3e-6 table value. With the
1e-6 bar all pass; cite the records. Replacement: "`mu = 0.025`, `rmin = 1e-8 mu`, `nslab = 23` (the instrument's `ceil`), `mind = 3`,
`maxd = 24`, box tolerance `3e-6 (2 pi)^3 / (192 * 23)`. `A`: mode 1, `z = exp(-mu)` (the kernel's `exp`), `p = 0`, `D = (1/(8 pi^3))`
times the sum over ids of OUT[0] (re), `A = -D / (z - 1)`; stored `0.15623363692` (eight images, tol 3e-6) and, for one image,
`0.17846153937`. `B_0`: mode 0, `z = exp(-0.6 mu)`, `p = (0.8 mu, 0, 0)` then `(-0.8 mu, 0, 0)`; `c_1(.)` is the sum over ids of
OUT[2], OUT[3] times `1/(8 pi^3)`; `v_0` is §2 step 3's `v_0` computed from `Up` at `+p`; `B_0 = i (c_1(p) - c_1(-p)) * (0.5 / v_0)`;
stored `0.0855141933`. Bar `1e-6` each." (LG3 then needs ~2.6e6 rule boxes each; the referee does it.)

### 6. MINOR. §4 stack record is 120 bytes, not 128.
SPEC: "records of 128 bytes: `x` 3 f64, `h` 3 f64, `val` 8 f64, `d` i32, 4 bytes zero". 24 + 24 + 64 + 4 + 4 = 120. Replacement:
"`d` i32 at byte 112, then 12 bytes zero." Capacity is enough: `(0x10000 - 0x2000) / 128 = 448` records; the deepest stack is
`1 + 7 * 31 = 218` (a node at depth 31 is accepted by `d + 1 >= maxd` and pushes nothing), 226 with the eight children staged before
the accept test.

### 7. MINOR. WORK's layout may be the fragment's own; say what must hold.
Safe for a bit gate, since no pin reads WORK. Add: "no state outlives a call except in the header; a quantity that depends on
`p` alone (`xp`, `Pp`, `Sp`, `Up`, `phi_in`) may be cached from `l1_set` with identical bits, and must be recomputed or invalidated
by every `l1_set` and `l1_init`." Without it the 466 ns of LG5 is not reachable (finding 9). `l1_init` must also be called before any
`l1_point` (the memory is zero at instantiation, `z = 0` there); say who calls it (the gate, first).

### 8. MINOR. `err = max_n |sum_n - val_n|` with NaN.
The Rust referee's `fold(0.0, f64::max)` drops NaNs; `f64.max` in WebAssembly returns NaN. No NaN reached in 4e6 points, but write:
"`err` is formed by `f64.max` from `0.0` over n = 0..7 in order; a NaN makes `err` NaN, `err <= tol*share` false, and the node is
accepted only by `d + 1 >= maxd` (the referee must not use `f64::max`)."

### 9. MINOR (a staked gate that I expect to fail as written). LG5's bar is arbitrary.
"at most `2332 / 5 = 466 ns`": `5` is a round number. Count from §2 for mode 0, one image: about 73 2x2 complex matrix products
(20 prefix and suffix, 15 for `sigma X'`, 20 vertex, 8 loop, 10 contact), 56 flops each = 4100 flops, plus 33 `l1_sincos` (the SPEC
calls it 33 times: `xk` 5, `xp` 5, photon 3, `X'` 10 + 5, `xq` 5) at about 45 flops = 1500, plus 300 = about 5900 flops. The Rust
measured 2332 ns = 2.5 flops/ns, i.e. already near scalar peak; 466 ns needs 12.7 flops/ns, which scalar WebAssembly (no SIMD, no
fma) does not give; with caching of the `p`-only part (finding 7: 5 sincos, 10 matrix products, 20 % of the work) and skipping the
structural zeros (permitted by the bits, apart from signed zero) a factor 2 to 3 is the honest estimate. Replacement: keep it staked
if you want a stake, but write the bar from this count, or say "reported, with a stake of 1000 ns".

### 10. MINOR. `boxes` is off by one per base box against the instrument.
`cubature_box_par` starts `boxes: 1` (the root's rule); the SPEC starts at 0, so LG6's "box count" and any comparison with
`LORENTZ1P` counts differ by `192 * nslab`. Say "the SPEC's `boxes` excludes the root's rule; add `192 * nslab` to compare with the instrument".
With `mind = 3`, no refinement, it is `584` per base box (SPEC) or `585` (instrument).

### 11. MINOR. Signed zero.
Add to §1: "Every product in §1 is formed, including products with a structural zero; `X`, `X'`, `sigma` are built as matrices of complex
numbers by those rules (`cos(a c) 1` is `(cos, 0)` on the diagonal and `(0, 0)` off it; `i sin sigma` is formed as `(0, sin)` times the
entries of `sigma`). The referee and the fragment may not skip products." Measured: no difference in the 16384 script outputs
between that reading and a table with literal zeros, but half the mode-0 outputs 1, 2, 4, 6 are zero, so one sign slip would show.

### 12. MINOR. Refusals and arguments.
`z <= 0`, `z > 1`, `t1 <= t0`, `tol <= 0` all let NaN through. Write "refuses unless `0 < z` and `z <= 1`", "unless `t0 < t1`",
"unless `tol > 0`" (every test written so NaN fails). `l1_set` should refuse `|p_a| >= 8` (else `l1_sincos` traps inside `l1_point`).
`l1_grid` should refuse `t0 < -34.0` (below it `s` is under the ulp of `pi`, so a Gauss point can land exactly on a corner and
`an - lu = 0`, a division by zero at z = 1). The "refuse" script gives `..` for the other arguments; give them.

### 13. MINOR. Section 0's facts that I could not support.
* "the twelve sines and cosines a point needs": `lorentz1p BENCH` prints the time of 12 trig calls (3 axes times 4), not what a point
  needs; a point needs 33 `l1_sincos` (66 libm calls) in the SPEC, about 40 pairs in the Rust.
* "about forty products of 2 by 2 complex matrices": about 73 (mode 0), 66 (mode 1).
* The table (2332, 2878, 7 to 13 ns) is in no committed record; `BENCH` prints ns per `l` (all images at once), so "2878 ns each" for
  eight images needs the division stated.
* "floor of 2.47e6": finding 5b. "`A` at mu = ... used 2.58e6, ...": no record found; consistent with the floor at `nslab` 23, 25, 26.
* "`images`: the eight are four counted twice": supported (section 1).

### 14. MINOR. Accuracy remarks for the fragment's comment (no change to the contract).
`l1_sincos` is absolutely accurate to 1.1e-16 but not relatively near its zeros (finding in section 2); the points `l_a = c + s u` with
`s u` below an ulp of `c` have `k_a` equal to a multiple of pi exactly, where `cos(0.5 k_a)` is `6.1e-17`, correct in both.

## Would I freeze it?

No, not as drafted. Section 2 through 3 are right and unambiguous enough that two authors will agree bit for bit (I found no second
reading that changes a non-zero bit), so the byte contract itself is close; what blocks the freeze is five things in the gate and
plant text that a freeze would lock in: the plant LP4 that cannot fail (finding 1), the near-point inputs that two languages will
compute differently (2), the capped, maxd and `vn` branches no pin touches (3), LG2(b)/(c) that cannot be built or cannot pass (4),
and LG3, whose slab count disagrees with the instrument and whose formulas leave out `z`, `p` and `v_0` (5). Each has replacement
text above; with them, the nine minors can ride in the same amendment. After that I would freeze it.
