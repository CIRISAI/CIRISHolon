<!-- Recovered 2026-12-09 from the transcript of subagent l2-review-2 (session 4066a70d, agent-al2-review-2-d236d8225416ec38.jsonl): the Write to open2/l2_review/SPEC_L2_REVIEW.md at 2026-12-07T01:48:04Z, then its `cat >>` append "Last check" at 01:53:12Z. Text verbatim. -->
# SPEC_L2 adversarial review (draft of 2026-12-06, with the two amendment drafts)

Sources: the three drafts; `l2src/` copies of `lorentz3c_formula.rs`, `lorentz3.rs`, `lorentz.rs`, `routeR_L2/L3/L4.txt`, the
PRICE-FORM-1 stake and amendments 1 and 2; `SPEC_L1.md` and `L1_RESULTS.md` on origin/main. No census output was opened.
Scratch: `l2_review/zs.py` (signs of zero in `step`), `wdir.py` (direction weights per level), `resid.py` (rounding left in the printed X).

## Verdict

**Not ready to freeze. Three blocking findings.** Each one can give outcome (d), or let a real fault through, on an
instrument that is otherwise correct. All three have small fixes. Answers to questions 1, 3 and 4 are mostly PASS, with the
corrections listed below. The contract binds the operation order well; the gaps are in a bar, a plant and the audit.

## Blocking

**B1. L2G2(b)'s bar of `1e-11` per point is not derived, and the honest kernel will probably fail it (Q2).**
The spec's own chain is `1e-13` (Sigma) times `100` (the stencil) = `1e-11`. That equals the bar; it does not leave the
"factor ten" the text claims. `st5` also carries the coefficient `(1 + 1 + 8 + 8)/12 = 1.5` over `h = 0.01 rho`, which gives
`150`, not `100`. L1 measured the Sigma agreement between the kernel-mode referee and the instrument at `8.5e-14`
(`L1_RESULTS.md`, LG2). So the expected worst case over `22 x 4096` points is about `1.3e-11`, above the bar.
Two effects make it worse:
- (i) The p-stencil evaluations have different sine and cosine arguments, so their transcendental differences do not
  cancel in the stencil (the Z-stencil's mostly do). Also `h_p = 0.01 min(vn, rho)`, so where `vn < rho` the
  amplification exceeds `150`.
- (ii) The error scales with `|Sigma| / h`, not with `|g|`. Where the Z-independent contact term dominates Sigma, the
  bar `max(1, |g|)` understates the error.

The campaigns do not need anything this tight. PRICE-FORM-1's `E` terms are about `1e-5` in `I`, and the census bars are
`1e-7` in `X`. Point errors of `1e-9` integrate to far below either.
**Fix:** bar each point on the stencil's own scale:
`|g_kernel - g_instrument|_j <= 1e-12 (S_A / hz + S_B,j / (J hp))`. Here `S_A` is the largest `|half_tr Sigma|` over the
Z-stencil and `S_B,j` the largest `|comp_j Sigma|` over the p_j-stencil. Derivation: `1e-13` (L1's `8.5e-14`, rounded up)
times `1.5`, times about 7 for margin. Report the distribution (median, 99.9th percentile, maximum). Add a Sigma-level bar
in kernel mode at the sigma script's points: `1e-12 max(1, |value|)`, which is L1's measured value times 10.
L2G2(c), the integral, stays as the consequence bar. Fallback if a scaled bar is not wanted: `1e-9 max(1, |g|)`, with the
distribution reported.

**B2. LP8 may be a no-op, and a missed plant is outcome (d).**
`gauss_legendre` uses `cos` only for Newton's starting guess `cos(pi (i + 0.75)/(n + 0.5))`. L1's sine and cosine agree
with the platform's to `1.1e-16` (LG2(a)), so they are bit-equal at most arguments. Across the 23 starting arguments
(`n = 4, 5, 6, 8`), the kernel's cosine may equal the platform's at every one. Even where it differs by one ulp, Newton
usually converges to the same `z`. The weight's `dp` comes from the last iteration and may also come out equal. So the
plant can leave every bit unchanged, and L2G2(a) stays green.
**Fix:** replace LP8 with a plant that must change bits: "the referee's table weight `wg[0]` for `n = 5` raised by one ulp"
must turn L2G2(a) (`dir_points` at level 2) red. Alternatively, run the plant's generator once before freezing and record
that it changes at least one bit.

**B3. L2G7's volume audit cannot see a single dropped direction at levels 5 and 6, and its reference volume is not
defined there (Q4, Q6).**
From `wdir.py`, using the per-direction volume `w_o rf^3/3` with `rf >= 1`:

| level | directions whose volume share is below `1e-12` | below `1e-8` (G-F5's bar) |
|---|---|---|
| 5 | `4.6 %` | `53 %` |
| 6 | `14.7 %` | `65 %` |

(At levels 1 to 3 every share is above `1.5e-10`, so the census's plant L2a is safe there.) This has three consequences:
- LP15, M12 and L2a name "one direction", not a particular one. At level 5 or 6, a direction picked near the axes is a
  missed plant: (d) for LP15, or a plant that fails in the PRICE amendment.
- An undetected fault that drops or duplicates a direction near the axes is exactly where 35 % of the integral sits.
- "The kernel's P volume at the same rule" does not exist at levels 5 and 6 unless the kernel makes the whole P run that
  the lane is replacing. For other worlds, the world-to-P volume difference at the `1e-12` bar has never been measured;
  the fold bisection stops at `1e-14`.

**Fix:**
- (a) Add the export `l2_vol_dir(d) -> f64`: channel 3 of section 3's direction sum, with no integrand evaluated. It costs
  one fold search per direction, about 0.3 % of a direction's integrand work.
- (b) L2G7 checks every direction: the lane's `tot[3]` against `l2_vol_dir(d)` of the same world to `1e-13` relative.
  It also checks coverage: every `d` in `[0, ndir)` returned exactly once, each with `nrad` points. G-COUNT5 and the census
  counts read these returned counts, not `l2_ndir()`.
- (c) Name the planted direction in LP15, M12 and L2a, and state its volume share; for example, the first direction of the
  panel pair `u, v in [1/2, 1]` on pyramid `+e_0`. With (b) in place, any direction is caught.

## Moderate

**M1. The wedge weight's restatement associates differently from the instrument (Q1).**
`gen_points` computes `wo * 0.5 * (b - a) * wg[q] * r * r`, which is `((((wo 0.5)(b-a)) wg) r) r`. Section 3 writes
`w_o ((((0.5 (b - a)) wg_q) r) r)`. These are not bit-equal. The source binds, but fix the line now so that no fragment is
written against it. The inner weight is correct as `w_o w_r`; its parentheses are unbalanced, so fix those too.

**M2. The PRICE-FORM-1 amendment is internally inconsistent in four places.**
- (a) "One source for the sequence" (I3 to I6 from L2) conflicts with "a level already printed by the instrument is not
  recomputed for the branch". If the instrument has printed I5, the two clauses disagree.
  Fix: I3 to I6 always come from L2. Any instrument-printed level is printed beside it, with the check `|diff| < 1e-8` in PV.
- (b) M4 is installed "in the kernel's generator", but G-SUB reads the referee's `dir_points`, so G-SUB cannot convict it.
  Fix: install M4 in the referee's generator, or run G-SUB on the producing generator. Compute the level-4 to level-5 index
  map from the dyadic definition, not from the ED arrays the plant edits.
- (c) M1 (36 directions dropped) convicts G-COUNT5 only if G-COUNT5 reads the counts actually summed (B3(b)).
- (d) M5 is said to be convicted by "G-L2(ii) (level 4's count)", but G-L2(ii) reads no counts.
  Fix: add the counts `11,400,000`, `60,450,624`, `95,551,488` to G-L2(ii).

Otherwise PASS on Q4. G-COUNT5, G-F5 and G-AX5 keep their meaning; G-FP, G-OLD, G-CAL, FP and FP-dir stay on the
instrument. `E` mixes sources only through differences taken within one source. Moving levels 5 and 6 earlier than census
stage 2 changes no blindness, because that ordering clause existed only for memory. Outcomes (c) and (d) leave the stake as
frozen. Note that G-CAL's `m = 18` run stays on the instrument, so the memory clause with its 11.2 GB peak still governs
that run.

**M3. No plant tests L2G2(b) to (d) (Q6).**
L2G1 compares the kernel with the kernel-mode referee. An error shared by both (a wrong `PI_LO`, a wrong `asin` identity,
a perturbed coefficient) is invisible to L2G1, and the only gates that can catch it have no plant.
Fix: add **LP16**, "the referee's kernel-mode `asin` written `atan2(x, sqrt(1 - x))`". It must turn L2G2(d) and L2G2(b) red.
Optionally add LP17, "the referee's L1 coefficient `S1` moved by `1e-12` relative", which must turn L2G2(b) and (c) red.

**M4. L2G2(b)'s points are not the same `l` on both sides.**
"Drawn as the point script draws" sets `r = g l2_fold_dir(d)`. In kernel mode the fold radius differs from the
instrument's at the `1e-14` bisection level, so the two sides are compared at different `l`. Near the fold that adds
`|grad g| delta l` to the measured difference.
Fix: form the 4096 `l` once (on the instrument's side) and feed the same bits to both.

**M5. The speed derivation counts the structural-zero saving twice (Q5).**
L1's `3.15` (`2332 ns` to `740 ns`) already includes leaving out structural zeros and the heap; LG5's stake text says so.
The `0.39` also includes them: about 300 of 400 products at about 24/56 of their cost. The L2 instrument also allocates
less per operation than L1's did (about 25 vectors per Sigma over 54k operations, against L1's 12 over 5.9k), so L1's
scalar gain overstates L2's.
A fairer estimate is `3.15 / (0.5 to 0.8)`, which is about **4 to 6**, not 8. The bar of 4 fits the research lead's rule
("clearly outperform"), so keep it. But section 0 should state the corrected expectation, with outcome (c) a live
possibility. Also bind "the same core" (`taskset -c <k>` for both sides), and run no lane slice during an L2G5 job.

**M6. L2G3 is valid but ten times looser than the record allows, and LP11's "stays green" is not guaranteed.**
PV is printed to `1e-10`, which is `4e-13` in X. From `resid.py`, the residual `X(from printed PV) - X(printed)` is already
known: P L2 `-1.7e-12, -4.5e-11, +4.0e-11`; P L4 `-6.1e-12, +4.25e-11, -2.9e-11`; d6/d7/d9 `j = 0` from `-4.2e-11` to
`+4.7e-11`. So the honest kernel passes `1e-10` with at least `5e-11` of margin.
LP11's `+5e-11` on `X_1`, however, leaves only `7.5e-12` at P L4, and the residual of `X_1` on the d rows is not stated.
Fix (either):
- compare `PV_j` on all three axes with the printed `PV_j` at bar `2e-9` (or with the census B lines' full-precision `pv`
  for P, d6, d7, d9), and restate LP11 in PV units (`+5e-8` red, `+1e-9` green); or
- keep the X bar and set LP11's green amount to `2e-11`.
The PV bar's derivation in the text (it adds X's half print unit into PV) is muddled whichever fix is chosen.

## Minor

- **m1. `atan2` against fdlibm.**
  - At `y = 0`: `x = -0` must give `PI`, not `+0`. The spec's "`x >= 0` or `x = +0`" lets `-0` satisfy `x >= 0`.
    Write it as "`x > 0` or `x = +0`: `+0`; `x < 0` or `x = -0`: `PI`".
  - fdlibm forms `k` as `(iy - ix) >> 20` on the masked high words, not as a difference of exponent fields; the two differ
    by one near the `±60` edges. Say "fdlibm's `(iy - ix) >> 20`".
  - Add `(0, -0)` to the trig script.
- **m2. `min`, `max` and `clamp`.** `steps` and `photon_w_band` use Rust's `min`, `max` and `clamp` (maxNum: a NaN operand
  returns the other operand). WebAssembly's `f64.min` and `f64.max` propagate NaN and order `-0 < +0`. Bind Rust's
  semantics: written with compares, or argued NaN-free in one line.
- **m3. Two sign-of-zero slips to add to "where a slip is easiest".**
  - `sp` and the contraction start from `ZERO` and subtract: `0 - T` is not `-T` on a zero entry.
  - In `steps`, `walk(-l)` is not the same operand as `band_l`'s `k = 0 - l` where a component of `l` is 0 (`-0` against
    `+0`). It is not reusable at the axis points the script pins.
  - `zs.py` confirms the instrument's `id.sc(cos) + sigma.sc(-i sin)` gives the same signs of zero as L1's entry-by-entry
    `X`.
- **m4. Memory section.** HEADL2's region is pages 497 and 498, the last page of a 499-page memory; "to the end of page 499"
  is off by one. LIST holds 48 entries (`0x300 / 16`), not 40.
- **m5. GPU sharing.** grace-sched's reservations are per owner, and LOCK-ENTROPY and ARRAY-DRIVE-1 also run as `holon`,
  so "no reservation held for either" cannot be checked. The status/`nvidia-smi` check before opening the context is racy.
  The worst case is a voided ARRAY-DRIVE-1 block (its G-GPU-IDLE), not a wrong lane result. State that, or add a shared
  `flock` taken by every GPU phase (an amendment on their side).
- **m6. The host's conversion is not bit-bound.** The `(2 pi)^3` in X uses the instrument's `powi`; the host's
  `(2 pi)^3` may differ in the last bit. This is harmless at L2G3's precision, but say that the host's conversion is not
  bit-bound.
- **m7. Census amendment.** PASS. The bars are at least 1000 times L2G3's. One source per stage, and Family 8 on the same
  source, are right. Plant L2a is safe at levels 1 to 3 once B3(b)'s same-world volume replaces "P's volume".

## Answers by question

1. **Operation order: PASS with M1 and m2 to m3.**
   - Reuse at equal operand bits is bit-neutral.
   - Unread values (`Ph.z`, `Ph.g`) are bit-neutral.
   - Leaving out structural zeros changes only the sign of an exactly zero result, which L2G1 polices.
   - Platform mode equals the instrument bit for bit, the on-the-fly point set included: `gen_points` is a pure function
     of `(d, i)`, and `ln(RMIN)` and the Gauss–Legendre values are the instrument's bits.
2. **Transcendentals.**
   - `atan2` and `asin` at `1e-15` absolute are achievable (fdlibm, within an ulp or two of `pi/2`).
   - The per-point bar is the problem: B1.
   - `1e-11` is far tighter than the campaigns need.
3. **Summation: PASS.**
   - Each run of the instrument sums about 6e6 points per thread naively. The expected error is about `1e-12` in PV,
     about `4e-15` in X. That is consistent with the `9e-13` the quadrupole moved between thread counts.
   - The lane's in-direction order differs from the kernel's by about `1e-16` relative.
   - Neumaier over directions is harmless but not required; plain summation over 4e5 partials gives about `4e-13` in PV.
   - Order alone cannot reach the bar.
4. **Amendments.** M2, and B3 for G-L2(iii). Otherwise nothing frozen changes. (c) and (d) are handled correctly.
5. **Speed.** M5.
6. **Plants.** Plants 1 to 7 and 9 to 14 can turn their gates red. LP8 may not (B2). LP15, M12 and L2a depend on the
   direction chosen (B3). Gates L2G2(b) to (d) have no plant (M3). LP11's green half is fragile (M6). GPU sharing: m5.

## Last check (revised drafts, against the pre-review copy)

**Verdict: freeze after two small text fixes (F1, F2). Neither changes a bar or an outcome.**

Each finding against the revision:
- B1: fixed. The scaled `g` bar, the Sigma bar `1e-12`, the reported distribution, and (c) named as the bar that matters.
- B2: fixed. LP8 is now a one-ulp change to `wg[0]` for `n = 5`, which changes bits for certain.
- B3: fixed. `l2_vol_dir`, L2G7 (i) coverage and (ii) a volume check on every direction, the named `d*`, and returned
  counts in G-COUNT5, L2G3 and the census `npts`. One gap remains, F1.
- M1: fixed. Wedge weight `((((w_o 0.5)(b-a)) wg) r) r`; inner parentheses balanced.
- M2: fixed.
  - (a) I3 to I6 always come from L2, with any printed level shown beside it under the `1e-8` check.
  - (b) G-SUB runs on the producing generator, and its index map does not read the ED arrays.
  - (c) M1 is convicted by the returned counts.
  - (d) The counts are added to G-L2(ii).
- M3: LP16 fixed. LP17 needs F2.
- M4: fixed. The same `l` bits go to both sides.
- M5: section 0's expectation was not in the diff, so it is unchanged. The bar is kept, and `taskset` plus "no lane
  slice during L2G5" were added. I accept this as the author's call; outcome (c) stays an honest possibility.
- M6: the author's call is accepted.
  - LP11's green amount: the worst case is `5e-11` (half unit) + `2e-11` (the plant) + the transcendental share, at most
    `2e-11` staked and about `1e-15` expected. That is `<= 9e-11 < 1e-10`, so the plant stays green as required.
  - PV: `5e-11 + 1e-12 + 5.0e-9 = 5.05e-9 < 1e-8`. Correct.
- m1 to m7: fixed. atan2 at `(+0, -0)` and fdlibm's `k`; min, max and clamp, with the argument that a ±0 tie is
  erased; the sign-of-zero slips; pages 497 and 498 and 48 entries; the GPU limits stated; the host conversion not
  bit-bound; the same-world volume.
- G-CAL's memory clause: stated.

**The named direction `d*`.**
- The indices check out:
  - `iu* = L/2 + m ng` gives 95, 222 and 258 at levels 2, 5 and 6;
  - `d* = (L + iu*) L + iu*` gives `19,595`, `102,822`, `138,066`;
  - the direction is axis 0, positive sign, so pyramid `+e_0`.
- First node of the panel `[1/2, 1]`:
  - `ng = 6`: `u = v = 0.517`, `w_u = 0.25 x 0.1713 = 0.0428`, `w_o = 0.0428^2 / 1.535^1.5 = 9.6e-4`, share about
    `9e-5` at `rf = 1.1`;
  - `ng = 5` (level 2): `w_o` is about `1.8e-3`, share about `1.6e-4`.
- Caught at levels 5 and 6:
  - L2G7 (ii) compares a zeroed `tot_3 = 0` with `l2_vol_dir(d*)`, about `4e-4` in absolute terms, against a tolerance
    of `1e-13` relative: caught.
  - G-F5's total moves by about `4e-4`, against a bar of `1e-8`: caught.
  - "Not returned" is caught by (i).
- Correct.

**F1 (required): the audit's reference has no pin.** `l2_vol_dir` is now the reference for every L2G7 (ii) check, but no
script exercises it. A wrong `l2_vol_dir` would void honest lane runs or let zeroed directions through.
Fix, in section 8's **dir** line: "and `l2_vol_dir(d)` at the same 38 `d`, equal bit for bit to PART's `tot_3`;
pinned". L2G1 then holds it against the referee's `vol_dir`.

**F2 (required wording): LP17 cannot be expected to turn L2G2(b) red, and its table row says it must.**
- Moving `S1` by `1e-12` relative changes the sine by `y0^3 x 1e-12/6`, at most about `8e-14` absolute.
- That error is a smooth function of the argument. It is common to the four Z-stencil evaluations, and smooth across
  the p-stencil.
- A smooth error `e S` reaches `g` as about `e S / rho`, not as `e S / h`. Against the scaled bar
  `1e-12 S / h = 1e-10 S / rho`, a perturbation of about `1e-13 S` gives about `1e-13 S / rho`, a thousand times below
  the bar.
- Only stencils that straddle a quadrant switch of the reduction would see a jump, and those are rare.
- L2G2(c) cannot see it either: about `1e-13` relative in `g` integrates to about `1e-15` in X, against a bar of `2e-11`.
- So LP17 is reliably not convicted. The research lead's ruling (reported, not an outcome condition) is right.
- Fix: the row's third column should read "reported: L2G2(b)'s ratio distribution and Sigma differences, and
  L2G2(c); no gate is expected to turn red (a smooth error is not amplified by the stencil)". Remove "must turn red".

**Note, not required.** When the kernel produces a run (outcome (b)), L2G7 (ii) compares the kernel with its own
`l2_vol_dir`. That still checks coverage and the zeroed-partial case (`tot_3 = 0`), but it is not an independent
check. That is acceptable because the kernel is the certified source.
