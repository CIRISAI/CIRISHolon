<!-- Recovered 2026-12-09 from the transcript of subagent ar-l1-745eb290febe3e56 (session 4066a70d): the heredoc write of scratchpad/reviewl1/REPORT2.md (2026-12-03T15:14:32Z). Text verbatim. -->
# Round 2: SPEC_L1.md draft 2 (commit d179f81c)

Checked with my port (`spec.py`, `vec.py`, `cap.py`, `cap2.py`, `zsign.py`) at the script points and mu = 0.025 only.
No BLOCKING finding. Three MINOR.

## 1. Round-1 findings, closed as written?

| # | closed | note |
|---|---|---|
| 1 LP4 | yes | `S1` +1 ulp changes 83 of 4096 sin and 64 cos values (round 1). The closing paragraph of section 8 about S3..S6, C3..C6, PIO2_1T, INVPIO2 is right. |
| 2 near-point inputs | yes | `exp` of the kernel, bit order, draw order, re-seed, and pins feeding bits are all stated. One gap left: finding R2-2 below (test-functions script). |
| 3 coverage | yes | `special` and `base2` below; `q < 0` clamp removed, correctly: it is unreachable (4e6 points). |
| 4 LG2 | yes | (b) names the new `sig_diff_point`, `rho = 1.0`, wrapped `l`; (c) is reported with no bar, cause stated correctly. |
| 5 LG3 | yes | section 3 below. |
| 6 stack record | yes | 112 + 4 + 12 = 128. |
| 7 p-only caching, `l1_init` | yes | |
| 8 NaN in `err` | yes | |
| 9 LG5 | see R2-3 | |
| 10 boxes | yes | `585 * 192 * nslab = 2,583,360 / 2,808,000 / 2,920,320`, matches 2.58, 2.81, 2.92e6. |
| 11 signed zero | see R2-1 | the two sentences disagree for negative cosines |
| 12 refusals | yes | section 2 below |
| 13 section 0 facts | yes | the table now says what BENCH measured; 33 pairs, 73 / 66 products, 5900 flops agree with my count. |

Nothing new broken that I can find: modes 2 and 3 are in the header (`mode 0 to 3`) and the refusal; `m = p_0` passes `|p_a| < 8`;
LG7's `t0` for k = 0..9 is `ln(1e-8 m)`, between -27 and -20, inside `t0 >= -34`; `t1 = ln(pi/2) <= 1`; `maxd = 24 <= 32`.

## 2. The scripts

* **base2**: every combination gives `capped > 0`. Grid `(ln 1e-10, ln(pi/2), 24, 1e-13, 1, 3)`: mode 0 ids 575, 2303, 4607:
  584 boxes, capped 64 each; mode 1: 575 -> 44, 2303 -> 49, 4607 -> 34 (all 584 boxes). Grid `(.., 1e-9, 2, 2)`: mode 0 ids 575,
  2303: 72 boxes, capped 8 and 8; mode 1: 575 -> 1, 2303 -> 2 (72 boxes). The maxd branch (accept with `err > tol * share`) and
  the capped counter are therefore pinned in both modes. The sentence "the referee's pins must show capped > 0 on one or more" is
  satisfied by all twelve; it could say "on every id of the first grid", which is true here, but "one or more" is safe.
* **special**: both points take `vn <= 1e-14` (counted 2 of 2), the outputs are finite (mode 0, one image, first point
  `c_0.re = 7499.83`, `c_3.im = -9999.76`, `c_1.im = -59.94`, `c_2.im = -39.999`). Bits of `l = 0.008 + 1e-15` are in the pins.
* **refuse**: all fourteen refuse, in this order: `l1_set` 0 (z), 1.5 (z), NaN (z), 8 (`|p| < 8` fails), images 3, mode 4;
  `l1_grid` `t0 < t1` fails (1, 0), `t0 >= -34` fails (-35), `tol > 0` fails (0), NaN tol, `mind > maxd`, `nslab >= 1` fails (0);
  then, after the accepted `l1_grid(0, 1, 2, ..)`, `l1_base(-1)` and `l1_base(384)` (`192 * 2`). Expected: returns 0 x 12, -1 x 2;
  `refusals = 14`. Every call that is meant to be accepted anywhere in section 8 is accepted: the base grid has `t0 = -23.03`, `t1 = 0.4516`,
  LG3 `t0 = -22.1`, LG7 down to `-26.3`.

## 3. LG3 computable from the SPEC alone?

Yes. Present: `mu`, `t0`, `t1`, `nslab = 23` (the instrument's ceil: 22.561 -> 23), `mind`, `maxd`, the box tolerance with 23, `z` for A
(`exp(-mu)`) and B_0 (`exp(-0.6 mu)`), `p = +-(0.8 mu, 0, 0)`, which modes, which outputs are `c_1` (`OUT[2]`, `OUT[3]`), `v_0` from `Up`
at `+p`, normalisation `1/(8 pi^3)` (e = 1, the instrument default), stored values with their records (`0.15623363692`, `0.17846153937` are
in `lorentz1p_runs` and `LORENTZ1Q_STAKE.md`; `0.0855141933` is the 3e-6 table value). I recomputed A at mind 1 with these settings earlier
(0.1562336022, within 3.5e-8 of the stored value), so the formula chain and the signs are right.

## FINDINGS

### R2-1. MINOR. Signed zero: the two sentences of section 1 disagree for a negative cosine.
SPEC: "`x (c, d) = (x c, x d)` for a real `x`" and "`cos(a c) 1` is `(cos, 0)` on the diagonal and `(0, 0)` off it".
With `x = cos < 0` the first gives `(-0, -0)` off the diagonal, the second `(+0, +0)`; the difference reaches `X` as `-0` against `+0`
(`(-0) - (+0) = -0`). I built both readings (`zsign.py`, 4 x 512 script points, 16384 outputs): not one bit differs, because the zeros
are washed out by later sums, so this cannot move a pin on the script as it stands. Replacement (one clause): "`cos(a c) 1` is formed
as `(cos, 0)` on the diagonal and `(+0.0, +0.0)` off it (not by the rule for `x (c, d)`)." The same for `i sin sigma`: write
"`(0, sin)` times each entry of `sigma` by the complex product rule".

### R2-2. MINOR. The test-functions script does not say where its "first 64 near points" come from.
SPEC: "the first 64 uniform points of the point script and the first 64 near points". Near points follow the 256 uniform draws in the
point script's stream; in a script that starts from the seed and draws 64 uniform points, the next draws are different numbers.
Since `pinl1.rs` writes the bits and the gate feeds them, the two sides cannot disagree, only the referee author and the reader of the
pins can. Replacement: "...: the point script's draws, 256 uniform points then the near points, from the seed; the first 64 of each
are fed."

### R2-3. MINOR. LG5: the derivation sentence is arithmetically right and the stake is steep.
"about 5900 floating-point operations and the instrument does 2.5 of them a nanosecond": 5900 / 2332 = 2.53, right. "staked at 2.3 times
the instrument per image": 2332 / 1000 = 2.33, right. But the stake means 5.9 operations a nanosecond, or about 5.1 with the p-only part
kept (it saves 10 matrix products and 5 sincos, about 800 operations). Scalar f64 without fma and without SIMD has two ports, 7 a
nanosecond at 3.5 GHz, with every matrix entry loaded from linear memory (operands do not stay in registers across 73 matrix products
in WebAssembly): 5 a nanosecond is 70 % of peak. Section 1 now forbids skipping the structural zeros, the one lever I
counted on in round 1 for another factor of 1.5 to 2. I expect LG5 to be red unless the fragment keeps the matrices in locals. A stake may
fail, so this is not a blocker; if you want it to be a fair stake, say "at most 1500 ns" or add "(a structural zero may be skipped
where the product's value is the same bits, signed zero included)", which costs nothing since I showed above that the script outputs do not
depend on the zero signs. Pick one; the sentence as it stands is internally consistent.

## Freeze

Freeze: yes. No blocking finding; R2-1 and R2-2 are one-clause edits that can ride in the freeze commit, and R2-3 is the lead's choice of stake.
