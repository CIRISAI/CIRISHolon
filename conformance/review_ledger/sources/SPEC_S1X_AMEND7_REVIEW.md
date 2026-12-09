# Blind review of SPEC_S1X amendment 7 (lanes C and D), draft of 2026-12-08, 746 lines

Read: the draft in full; `RIPPLES1_STAKE.md`, `RIPPLES1_AMEND1.md` and `RIPPLES2_STAKE.md` in full from `origin/main`;
`SPEC_S1X_AMEND2.md` (memory, slot row), the heads of amendments 3, 5 and 6; `00_memory.wat`, `d0_modex.wat` and `d1_blockx.wat`
(heads); `translate.mjs` (header and op table); `holon-unify/src/cell.rs` (`nhat`, `eig_herm`, `entropy_nu`, `s_cut`);
`CELL1_RESULTS.md`; `holon-closure/src/walk3.rs` (`sub`, `step`); `SPEC_TS.md` section 4 and `translate.mjs` on
`origin/kernel/ts-build`; `00_memory.wat` on `origin/kernel/wc-build`.

Side arithmetic (pure `python3 -I`, scripts in this folder), every check off the staked points: no `P_O(k)`, `eps_j`, `p_j` or
walk spectrum was computed. `gr_tail.py` (G-R at `omega` = 4.0 and 7.5), `slab.py` (`L` = 40 and 30), `gc6_sharp.py` (`L` = 243
and 2187), `reduce.py`, `kern.py` (the one-frame kernel in exact Gaussian rationals: G-KERNEL's own object, nothing built from
it), `xc2t.py`, `iso.py` (one tier, `k` = 0.3 and 0.05), `jac.py` (a drawn 10 x 10 matrix).

## MUST-FIX

**M1. Lanes C and D sit on TS's frozen region** (lines 332, 443-444, 623). `SPEC_TS.md` (frozen 2026-12-07, built on
`kernel/ts-build`, `e0_two_sector.wat` line 16) puts `$HEADTS = 0x20D0000`, pages 525 to 909, and `(memory 910 910)`. `HEADC =
0x20D0000` is the same address, and "`(memory 565 565)`, the largest any joined SPEC asks for" is false. Fix: put lane C at
`0x38E0000` (pages 910 to 941) and lane D at `0x3AE0000` (pages 942 to 949), `(memory 950 950)`, and say the join with TS (and
WC, pages 499 to 508) in one line.

**M2. G-C6's W-SHARP route cannot reach `1e-12` relative** (lines 234-239). `F_(j,a)` is the autocorrelation sum
`sum_r ((b - |r|)/b) cos(...)`. Where the closed form is exactly zero (`m_a b = 0 mod L`), that sum leaves a residue of about
`b u`, and the other two axes at `k = 0` multiply it by `b^2`. Off the staked size:
- `L = 243`: the worst error against `P >= max(1, term)` is `5.6e-11` (top tier, `b = 81`).
- `L = 2187`: the residue at `k = (2 pi/3, 0, 0)`, where the closed form gives `P = sigma_0^2 = 1`, is `5.5e-10`.

`L = 729` lies between them, so G-C6 goes red from rounding alone.

Fix: take `F_(j,a) = |sum_(z < b) e^(-i k z)|^2 / b`, the transform of the block's own cells, squared. It is still a real-space
sum over the block and independent of the `sin^2` closed form, and its error enters squared at the zeros:
- the residue at the zeros is `1e-30`;
- the worst error is `4.4e-14` at `L = 243`.

Have the host reduce `m b mod 2L` in integers too.

**M3. G-ISO's `1e-12` isotropic clause fails on the lattice forms bound for lane D's carrier** (lines 407-409, 603). The form
`|W(b |q~|)|^2`, with `q~_a = 2 sin(k n_a / 2)`, is cubic at `O(k^2)`. Off-point, one tier, (100) against (111):
- W-GAUSS: `3.8e-2` at `b = 9`, `k = 0.3`; `3.1e-6` at `b = 3`, `k = 0.05`;
- W-POISSON: `6.8e-3` and `1.0e-5` at the same points.

The stake's carrier table is "continuum forms", with `g_4` "0 exactly". Fix: read G-ISO's four isotropic windows with `spec`'s
`lattice` flag off (or on `ladpt`), and say so in the G-ISO row.

**M4. G-WIN's W-SHARP ladder route has no direction rule** (lines 415-416, 602). It is compared with C-7's value to `1e-4`
absolute. The stake's own figures are `0.281` (2e4 directions) and `0.285` (48 x 48), a `4e-3` spread, and the only rule this
draft binds for lane D is `32 x 32`. Fix: bind the ladder's angle average to C-7's `100 x 200` midpoint rule, the same
directions in the same order.

**M5. G-BIT-P, in both stakes, is defined as a "reordered" pair** (lines 583, 611). IEEE addition is commutative, so swapping
one pair's operands changes no bit, and the plant fails. Fix: define it as a re-association, for example summands 1 and 2
combined before 0 in the first block, nonzero wherever that rounding differs.

**M6. XC-P2 cannot convict** (line 631). At a lattice cone, `|v|` is about `1e-16`. The nearest non-cone at `L = 96` has
`|v| = sin(2 pi/96) = 0.065` (`w = k` on an axis). A `1e-12` test therefore classifies every pinned momentum exactly as the
integer test does, and XC1 stays green: outcome (d). Fix: plant the test as `|v| < 0.1`, which calls `L = 96`'s axis
neighbours cones.

**M7. XC2 (T)'s bar leaves out the naive sum's own error** (line 622). Off-point, `2^20` uniform terms (`bsum` allows
`b = 20`):
- `|tree - naive| = 1.4e-14 sum|a|`;
- the bar `gamma_20 = 2.2e-15` is exceeded, so the gate is red.

Fix: compare the tree with an exactly rounded sum (a Shewchuk or Neumaier expansion) within `gamma_ceil(log2 n)`, or derive the
bar as `gamma_ceil(log2 n) + gamma_(n-1)`.

**M8. G-KERNEL's EXACT "the kernel has 18 displacements" is red if it counts nonzero entries** (lines 360-361, 596,
710-711). Built from `walk3.rs`'s projectors in exact arithmetic, four of the 18 entries vanish by interference:
- frame 0 at `(+-1, 0, +-1)`, where `P0+ (sigma_z/2) P0+ = 0`;
- likewise in frames 1 and 2;
- 14 entries are nonzero.

Item 4 also overstates: `sum_d |A_ij(d)| = 2` holds for frames 0 and 1. Frame 2's diagonal is `1`. The bound `<= 2` still
carries the `87 u`. Fix: bind the clause as the strings' support (18 slots, 14 nonzero printed), or report it with faults 1
and 2 as the research lead's to rule on. Correct item 4.

**M9. The slot table leaves out memory the leaves read** (lines 493-500):
- `dsum` and `ucheck` read `KTAB` at `HEADD + 0x11000`, outside their `0x1000` slots;
- `KTAB` is built at run time by `sxd_kernel`, so the translator's read-only table row, which takes bytes from the static
  image, would read zeros;
- `pairsum`, a device launch (section 5), reads `PAIR` at `HEADC + 0x11000` and has no row.

Fix: bind `KTAB` as a named device table loaded from the kernel's `KTAB` bits after `sxd_kernel`, and give `pairsum` (and
`slab`, if it runs on the device) their slot rows.

## SHOULD-FIX

- **S1** (line 556, with 116). The stake's G-CAP reads C1 "with `cell.rs`'s own band at the cones". The row binds state 2
  with `C = I/2`. Fix: add a cone-rule input for `cell.rs`'s `nhat` band, or name the substitution in section 12.
- **S2** (lines 176, 581). G-CAP-P's `drop` removes a whole layer, `1/R` relative. The stake's plant drops one site,
  `1/(R L^2)`, which the per-momentum chain cannot hold. Fix: name it as a choice in section 12, with its size.
- **S3** (lines 630, 521-523). XC-P1 changes bits only for lengths with three or more set bits; with two, both orders are the
  one addition. The named sector (c-term at `L = 48`, `96`) pins only power-of-two blocks. Fix: state "three or more set bits"
  and name a pin that holds such a tree (`absum` on carrier 1 at `j = 3`, 27 terms; or a whole `P_O` at `L = 48`, where
  `48^3 = 2^12 x 27`).
- **S4** (lines 196-198, 622, 524). XC2 (J)'s `64 n u max|nu|` is stated, not derived, and the c-chain pins reach `n = 16`
  only. Fix: derive it from the backward errors of Jacobi (with the printed sweep count) and of Householder-QL on the `2n`
  real embedding. Pair the sorted, de-doubled eigenvalues. Add `R = 64` (`n = 128`) at an unstaked `L >= 130`.
- **S5** (line 82). "`x > PI`" and "`r > N/2` in integers" disagree at `r = N/2` for 268 even `N <= 8192` (the first is
  `N = 26`), and c-band draws `L`. Fix: bind the integer test alone.
- **S6** (line 288). "`3^i` an exact f64 for `|i| <= 40`" is false. It is exact only for `0 <= i <= 33`, and never for
  `i < 0`. Fix: bind how `3^i` is formed (for example a host table of correctly rounded bits).
- **S7** (lines 241-243). The transform route needs the amplitude `W`; the table (2.7) gives `|W|^2`. Fix: bind `W` (for
  example `sqrt` of the table entry).
- **S8** (lines 270-281, 317-318). `mel`'s inputs do not say where W-SHARP's profile comes from: inline with a rule and
  nested stacks, or the host's `prof` bits in `PAIR`. Fix: bind it, with `prof`'s direction ranges as aligned blocks.
- **S9** (lines 259-266). Reading the increment clause on W-SHARP only narrows a staked gate. Fix: send it to the research
  lead as a ruling beside faults 1 and 2. Replace "by `N_W` by construction": RIPPLES-1's closed form has no `N_W`.
- **S10** (missing from section 7 and 3.4). RIPPLES-2 says "the lane prints the control's slab variances at
  `R = 27, 81, 243`". Fix: map it to `sxc_slab` (or a lane D call) on the control's spectrum.
- **S11** (lines 487-491). Fix: state that `--slot-base` and `--slot-bytes` default to `HEADR` and `0x110000`, and add a
  before/after translator equality gate on lane M's and lane R's output, as TS amendment 1's TSG0t does. `--ts` on
  `kernel/ts-build` changes the same file.
- **S12** (lines 678, 681-683). G-R6-FIX's data, the walk's `eps_j`, are also line T's read. Fix: commit them alone, as raw
  bits, before G-R6-FIX's host reads them.
- **S13** (lines 327-328, 343, 536). `CHAIN` holds `L <= 512`. Fix: `sxc_chain` refuses `L > 512`, `R > L/2` and a `drop`
  outside `[0, R)`.
- **S14** (lines 76, 188-190). A positive subnormal `nu` is refused rather than skipped. Fix: bind "adds nothing" below
  `2^-1022`, the referee likewise.

## NOTE

- **N1. Fault 1 confirmed** (lines 16-19, 695-698). The error comes from the **lower** end, `ln x = -6`. Off-point:
  - W-GAUSS `1.2e-8` (`omega` = 4) and `1.0e-8` (7.5); W-POISSON `5.6e-9` and `4.3e-7`; W-ROOT `1.2e-9` and `1.1e-6`.
  - Moving the top to 14 changes nothing; the integrand at `t = 10` is `4e-52`.
  - `t0 = -12` gives at most `7e-12` (a rounding floor), so `i0 = -1200` is enough for a ruling.
- **N2. Fault 2 confirmed** (lines 20-22, 699-700). At `L = 40`, `R = 5`, `p = 0.2` on C0, the direct variance is
  `2560 = L S`, while the staked `S/L = 1.6`, a factor of `L^2`. The staked form is the variance per transverse column.
- **N3. G-KERNEL's `87 u` is correct arithmetic** (lines 701-709). Its premise, sincos within `1.5 u`, is L1's measured
  maximum, not a proof, and the margin is 4 %. At `2 u` the bound would be `94 u`. The exposure is a false red, never a
  false green.
- **N4. Jacobi's rotation is verified** (`jac.py`): trace and Frobenius norm are kept to 0 ulp, and it stops at `2^-106` in
  6 sweeps.
- **N5. Bit contract, otherwise sound.**
  - `f64.nearest` translates to `rint`; reinterpret, `wrap` and the i64 operations are in the table.
  - `f64.convert_i64_u` is not in the table. Bind `f64.convert_i64_s` for `z >> 11 < 2^53` (line 422).
  - The split over launches is exact: `H / 2^b` is the largest power of two below `ceil(n / 2^b)`.
  - Rust neither contracts nor reassociates. The PTX gate holds the hand-written loops.
- **N6. Small corrections.**
  - Line 86: "three operations" lists four.
  - Lines 68-69: the pins' `T = 0.05` gives `x/T = 62.8`, not "below 40" (still far from 709).
  - Line 96: "while the count has a trailing zero bit" should read "once per trailing zero bit".
  - Line 633: the conjugate sits in `A_kp`'s update, not `A_kq`'s.
  - Line 306: bind fn 1's `P+` outputs at a cone.
- **N7. SplitMix64's finaliser on stride-1 keys** (lines 420-423) is its weak use. Feed `key x 0x9E3779B97F4A7C15`, as
  SplitMix64 does. It is harmless for G-DRAW's 5 standard errors.
- **N8. G-CAP's second clause** compares two different discretisations: CELL1's `G = 256` midpoint transverse grid with
  segments up to 96, and the lane's `L = 512` lattice, which includes the lines `q_b in {0, pi}`. That is the stake's
  choice, flagged only.

## Section 12, the choices

- **G-C6's smooth windows by a round trip.** Sound. The window's shape is held by G-R's and G-WIN's Gamma closed forms on
  the same table (2.7), and the transform by XC2 (F)'s direct sum, so no shape goes ungated. Say so. W-SHARP is the
  independent route once M2 is applied.
- **The increment clause on nested-grid block averages.** The reading is exact and sound. It narrows the gate, so it goes
  to the lead (S9).
- **Jacobi as the bit route.** Sound: simple, deterministic and transcribable. The cross-check's bar and pin sizes need S4.
- **The split referee.** Sound. It keeps `holon-unify` at zero dependencies, and the platform-mode `Tx` gives a second
  evaluation.
- **G-FS at `L = 256`.** Sound. `m in {1, 2, 4, 8, 16}` are the read momenta in `k`, and the code path is the same at
  every `L` (XC1 and XC6 hold the non-power trees).
- **`h = -pi I` at the `pi` cones.** Sound. It is the stake's principal branch, and `||V|| <= pi` holds there. Whichever
  branch is taken, one of the two summands touching a `pi` cone is `O(pi^2 / 2)`, an `O(L^-3)` term per cone, which the
  stake's `e_L` carries. No gate passes for the wrong reason.
- **The smooth slab window's normalisation.** Sound. `alpha_s` does not depend on it, and G0-P3's derived gap holds for
  this form (`V ~ R^(1 - beta)`).
- **`sigma_min = |V|`.** Sound and exact: a real combination of `Q0 - i Q_v . sigma` matrices is again of that form, and
  `M^dagger M = |v|^2 I`.
- **The lifted momenta, the generator and key, and the direction rules.** Sound. M4 binds the rule G-WIN needs.
- **Lattice forms on lane D's carrier.** Sound for G-LADDER (its `2e-3` bar allows them). It breaks G-ISO (M3).

## Faults for the research lead

Confirmed: fault 1 (G-R's lower range end) and fault 2 (C-3's `/L`). New: the reading of G-KERNEL's "18 displacements" (M8),
and the narrowed increment clause (S9).

## Order

- Raw outputs are committed alone before the host reads them, and each read is taken once.
- Six build steps, each with its gate and plants.
- S12 is the one gap.

## Verdict

**COMMIT AFTER FIXES.** The structure binds what the stakes stake, gate by gate and plant by plant. Every gate and plant of
both stakes is mapped. Nothing changes a bar or a branch, apart from the scope items sent to the lead. The must-fixes are
local:
- a memory move;
- one route (G-C6's sharp factor);
- one flag (G-ISO);
- one rule (G-WIN);
- three contract plant and gate definitions (G-BIT-P, XC-P2, XC2 (T));
- one reading reported (M8);
- the slot table.

Each can be applied in one pass.
