# SPEC_L2 amendment 3: the joint rule. Eight settings, the stencil factor, the inner cutoff, and a calibration pass

Committed alone 2026-12-07, with the session lead's rulings (section 9) and the adversarial review's item 9
(`open2/price_review/PRICE_FORM2_REVIEW.md`) written in; the draft before the review is
`open2/SPEC_L2_AMEND_JOINT_DRAFT.pre_review.md`. Nothing here was written, built or run when it was committed. Its precondition holds: L2 read under amendment 2 (`L2_RESULTS.md`, `L2GPU_NATIVE_RESULTS.md`; every bit gate green, the native layout the lane). Committed after `SPEC_L2.md` read outcome (a) or
(b) and before any PRICE-FORM-2 cell is computed. It adds to L2 and changes no bit of anything L2 already pins.
Names, offsets and operation order here are binding: the gates compare bits.

Read: `engine/kernel/SPEC_L2.md` on `origin/main`; the referee `engine/crates/holon-kernel-ref/src/beat2.rs` on
`kernel/l2-build` (0cbbf396, L2G1 green); the instrument `engine/crates/holon-unify/examples/lorentz3c_formula.rs` on
`unify/price-form1-run` (db68ef3e), which already has the rule's six settings apart (`Spec`, `spec_dec`, `inner_rule`,
`ray_points`, `stream_sum`) and the stencil factor (`steps(ctx, l, fac)`, `derivative(ctx, l, fac)`); the stake
`open2/PRICE_FORM2_STAKE_DRAFT.md`.

## 0. Why

`SPEC_L2.md` section 3 gives the rule six settings and `l2_rule` to set them, and says no gate certifies them apart.
PRICE-FORM-2 needs them certified, three Gauss orders the table lacks, and two parts of the rule that L2 holds fixed:
the factor on the two stencil steps (`fac`, fixed at 1) and the inner cutoff (`RMIN`, fixed at `1e-6`). It also needs test
integrands with exact values summed over the kernel's own points. The new paths are written in the referee, `holon-kernel-ref` (`beat2.rs`), in platform mode and kernel mode, by the L2
builder. **No change goes into the standalone example `lorentz3c_formula.rs`.** At the old settings the referee still
reproduces the instrument and every existing pin bit for bit; that is the gate (LJ2, LJ3).

## 1. The rule: eight settings

`(m_dir, ng_dir, panel, ng_in, m_w, ng_w, rmin, fac)`. The first six are `SPEC_L2.md` section 3's, unchanged.

- **`rmin`** is one of `1e-3, 1e-4, 1e-5, 1e-6`, chosen by `rmin_k = 3, 4, 5, 6`. Everywhere section 3 writes `RMIN`
  the rule's `rmin` is used: `u0 = ln(rmin)` is a table constant holding the platform's bits of `(1e-k).ln()` for the
  decimal literal `1e-k`; `npan = ceil((u1 - u0) / panel)` as before (`28, 37, 47, 56` at panel `0.25`; `56, 74, 93, 111`
  at `0.125`). The tag: 1 where `r < 8.0 * rmin` (the product formed once per rule), else 0. At `rmin_k = 6` the
  product `8.0 * 1e-6` is the same f64 as the literal `8e-6` (a power-of-two multiple), so every bit is L2's.
- **`fac`** is `2^-fac_k`, `fac_k = 0, 1, 2, 3`. `$l2_steps(l)` becomes the instrument's `steps(ctx, l, fac)`:
  `hz = clamp(0.01 rho, 1e-13, 0.02) * fac`, `hp = clamp(0.01 min(vn, rho), 1e-12, 0.02) * fac`, the product after the
  clamp. At `fac_k = 0` the product by `1.0` returns its operand's bits, so every bit is L2's. `$l2_deriv` and `$l2_g`
  are the instrument's `derivative(ctx, l, fac)` and its sum `A + B_j`.
- **Gauss orders.** `ng_dir`, `ng_in`, `ng_w` each in `{4, 5, 6, 8, 10, 12, 16}`. The table gains the instrument's own
  bits of `gauss_legendre(n)` for `n = 10, 12, 16`, written by `pinl2.rs` as the others are. Neither side recomputes them.
- **Bounds, unchanged:** `1 <= m <= 24`; `panel` in `{1.0, 0.5, 0.25, 0.125}`; `L = 2 (m_dir + 1) ng_dir <= 512`;
  `npan x ng_in <= 1024`. Every PRICE-FORM-2 cell fits: the largest `L` is `440` (depth 21, order 10), the largest inner
  table `93 x 10 = 930`.

**Exports.**
- `l2_rule2(m_dir i32, ng_dir i32, panel f64, ng_in i32, m_w i32, ng_w i32, rmin_k i32, fac_k i32) -> i32`: sets the
  eight, fills UW, RIN, ED, ED_W; refuses as `l2_rule` does (changes nothing, adds 1 to `refusals`, returns 0).
- `l2_rule(...)` is `l2_rule2(..., 6, 0)` and `l2_level(k)` is unchanged; both leave `rmin_k = 6`, `fac_k = 0`.
- `l2_init()` also sets `rmin_k = 6`, `fac_k = 0`.
- `l2_point`, `l2_dir`, `l2_vol_dir`, `l2_fold_dir` act under the rule in force. `l2_sigma` does not read the rule.

**Header fields added** (from `HEADL2`; the header ends below `0x100`): `104` f64 `rmin`; `112` f64 `fac`; `120` f64
`u0`; `128` f64 `tag_r` (`8.0 * rmin`); `136` i32 `rmin_k`; `140` i32 `fac_k`. The host reads the eight settings back from
the header after a run; PRICE-FORM-2's G-COUNT compares them with the cell's.

**The lane.** By `SPEC_L2.md` amendment 1 (being drafted) the lane is the kernel itself on the GPU: the card filled with
batched instances, the directions' partials reduced in mesh order, and its gate bit equality with the referee. Every path
above runs there unchanged and is held to the same pins bit for bit; this amendment adds pins and adds no tolerance, and
where its wording and amendment 1's ever differ on the lane, amendment 1 binds and this text is corrected. If amendment 1
is not certified, the WASM kernel through `l2run.mjs` is the only certified source.

**Where bit equality is taken, and how totals are formed (review 9 (b)).** Bit equality between the kernel on the GPU and
the referee is taken **per direction**: the 24 values of PART and the count from `l2_dir(d)`, the 8 values of CAL and the
count from `l2_cal_dir(d)`, and `l2_vol_dir(d)`. However the lane spreads directions over its batched instances, each
direction's values are those bits. A run's totals are then formed from the per-direction values by **one named host
rule**: `SPEC_L2.md` section 3's (rising `d`, each value by Neumaier's compensated sum from zero), or the mesh-order rule
amendment 1 names in its place. The same rule applied to the referee's per-direction values gives the same totals in
bits. No total is formed on the device in any other order.

## 2. Where the rule is written: the referee, not the example

The standalone example is not touched. It already holds what the referee is compared with at the old settings: the six
settings apart (`spec_dec`, `gen_points_spec`, `stream_sum`), the constant `RMIN = 1e-6`, and the stencil factor as an
argument (`steps(ctx, l, fac)`, `derivative(ctx, l, fac)`).

The L2 builder extends `beat2.rs`: `Rule` gains `rmin_k` and `fac_k`; `Beat2::rule2(..)`; the inner rule from the rule's
`u0`; the tag from `8.0 * rmin`; `steps` with `fac`; the Gauss table for `n = 10, 12, 16` (in platform mode by calling
`holon_unify::lorentz::gauss_legendre`, in kernel mode from the table those bits were written to); and `cal_dir`. Both
modes, as in L2: platform mode calls Rust's transcendentals, kernel mode the kernel's.

What has an instrument counterpart is held to it bit for bit (LJ3 (a)): every rule at `rmin_k = 6`, any `fac_k`. What has
none (`rmin_k = 3, 4, 5`, and the calibration pass) is the referee's own, held by the referee's two modes against each
other, by the kernel against the referee, and by what it must reproduce: the exact integrals (PRICE-FORM-2's G-CAL2) and
the record (LJ4).

## 3. The calibration pass

`l2_cal_dir(d i32) -> i32` sums eight test integrands over direction `d`'s points, in the order and with the weights of
`l2_dir`, into `CAL` (8 f64 at `HEADL2 + 0x2C0`, the gap between PART and LIST). It evaluates no `Sigma`; the fold search
is its only shared work. It returns the points summed and refuses as `l2_dir` does. The host sums directions by section
3's rule (rising `d`, Neumaier).

Per point: `axis`, `sg`, `u`, `v`, `nn`, `w_o` and `rf` are the direction's; `r` and the weight `w` are the point's.
`t = r / rf`. `x = 1.0 - t` at an inner point; at a wedge point `x = xa / rf`, with `xa` the generated offset from the
fold (section 3's `x`), so that `x` keeps its relative precision at the fold.
`jac = ((nn nn) nn) / ((((rf rf) rf) t) t)`. `au = |u|`, `av = |v|`. `pj = PI / 3.0`.

| channel | value added, times `w` |
|---|---|
| 0 (C1) | `(1 / (y y) - 1 / (z z)) jac`, `y = (x + au) + av`, `z = (1.0 + au) + av` |
| 1 (C2) | `kd jac`, `kd = ((3.0 (t t)) x) / (lam rho) - ((t t) t) dq`; `s2 = (u u + v v)`; `e = sqrt(9.0 (x x) + s2)`; `lam = e + 2.0 x`; `rho = sqrt(x x + s2)`; `dq = 1 / (lam rho) - (x (((9.0 x) / e + 2.0) rho + lam (x / rho))) / ((lam rho) (lam rho))` |
| 2 (C3) | `(1 / (x x + s2) - 1 / (1.0 + s2)) jac` |
| 3 (C1 with a slow mode) | channel 0's value plus `1e-3 (1 / ((y y) sqrt(y)) - 1 / ((z z) sqrt(z))) jac` |
| 4 | `1.0` |
| 5 | `1 / (r2 + 0.01)`, `r2 = (l_0 l_0 + l_1 l_1) + l_2 l_2` |
| 6 | `1 / d2`, `d2 = ((l_0 - pj) (l_0 - pj) + l_1 l_1) + l_2 l_2` (the instrument's `pf_gcal`) |
| 7 | `0` |

`kd` is `d Psi / dt` for `Psi = t^3 x / (lam rho)` (with `d/dt = -d/dx`); `dq = d/dx [x / (lam rho)]`. Exact integrals
over `F`: channel 0 `48 ln(4/3)`; channel 1 `0`; channel 2 `48 J`, `J = Int_0^(pi/4) ln(1 + sec^2 phi) d phi`; channel 3
`48 ln(4/3) + 24e-3 [(8/3)(sqrt 3 - 3 sqrt 2 + 3) - (4/3)(1/sqrt 3 - sqrt 2 + 1)]`. The pass is written in the referee
(`Beat2::cal_dir(d) -> ([f64; 8], i64)`); the example gains nothing. Channels 4, 5, 6 are the example's existing test
functions (`routeR_test.txt`, `pf_gcal`), in its operation order. Where this table and the referee's source ever disagree
in operation order, the source binds and the table is corrected.

## 4. Scripts added (`gatel2j.mjs` and `pinl2.rs` run the same; seed `0x4C32_2028`)

- **rule2**: for each of the 48 rules PRICE-FORM-2 names (rows A, B, C, row C from depth 12; the arm base; the CORE
  cells at inner `(0.125, 10)` and `(0.25, 16)`; the ST, IN, DIR, W and SPLIT cells; PRICE-FORM-1's three arm rules): `ndir`, `nrad`, `npan`, the header, and a digest of UW, RIN, ED, ED_W. The
  three new Gauss rules in full.
- **old**: `l2_rule2` at each level's six settings with `(6, 0)` equals `l2_level(k)`, `k = 1 .. 6`, in every header,
  UW, RIN, ED and ED_W byte.
- **point2**: P, d6, d7, d9 at the point script's 64 points and special points, at `fac_k = 1, 2, 3`: `OUT[0..10]` in full.
- **dir2**: P at every one of the 48 rules, and d6, d7, d9 at rows A, B, C: `l2_dir(d)` and `l2_vol_dir(d)` at the dir
  script's 38 directions; PART and the count in full.
- **cal**: P at rows A, B, C, depths 9 and 15: `l2_cal_dir(d)` at the same 38 directions; CAL in full.
- **refuse2**: `l2_rule2` with `rmin_k = 2`, `rmin_k = 7`, `fac_k = -1`, `fac_k = 4`, `ng_in = 7`, `ng_dir = 16` at
  `m = 21` (`L = 704`), `(panel, ng_in, rmin_k) = (0.125, 12, 5)` (`1116` inner points): returns and `refusals` pinned.

## 5. Gates

- **LJ1 bits.** Every pin of section 4 from the kernel equals the referee's in kernel mode; and from the GPU-native
  kernel, where amendment 1 is certified, per direction. The totals check: on P at level 2 and at rule
  `(9, 10, 0.125, 10, 9, 10, 5, 2)`, the lane's 24 totals and 8 calibration totals equal, bit for bit, the host rule
  applied to the referee's per-direction values.
- **LJ2 the old rule, bit for bit.** (a) The old script. (b) Every pin of `SPEC_L2.md` section 8, regenerated on the
  amended kernel, is byte-identical (only the `kernel.wasm` line of `pinsl2.sha256` changes). (c) On P, the 24 totals of
  levels 2, 3 and 4 made through `l2_rule2(.., 6, 0)` equal those made through `l2_level(k)` bit for bit, summed by the
  host's rule in the same build.
- **LJ3 the referee, platform mode.** (a) *Against the instrument, bits, wherever the instrument has the path.* At each
  of the 48 rules with its `rmin_k` set to 6 (and, where that makes the inner table exceed 1024, its `panel` set to `0.25`), on P, at depth reduced to `m_dir = m_w = 6` where the rule's own depth is
  larger: the referee's `dir_points` equal the instrument's `gen_points_spec(spec_dec(..))` entry for entry (position,
  weight, tag). At the point2 script's points the referee's `point` under `fac` equals the instrument's
  `derivative(ctx, l, fac)` and its sums `A + B_j`, bit for bit, for `fac = 1, 1/2, 1/4, 1/8`. Channels 4, 5, 6 of
  `cal_dir` equal the instrument's `stream_sum` of the same three functions over one direction's points, bit for bit.
  (b) *Where the instrument has no path.* For `rmin_k = 3, 4, 5`: the wedge points and every inner point with
  `r >= 1e-6 x (1 + 1e-9)` are not expected to coincide with the `rmin_k = 6` rule's (the panels differ), so the check
  is structural: `npan`, the panel edges `u0 + (u1 - u0) ip / npan` recomputed independently in the gate, the wedge
  points bit-equal to the `rmin_k = 6` rule's wedge points (the wedge does not read `rmin`), and channel 4 summed over
  all directions at depth 6 equal to the `rmin_k = 6` volume plus `(4 pi / 3)(1e-18 - rmin^3)` within `1e-12`.
  Channels 0 to 3: the referee's kernel mode against its platform mode within `1e-13 max(1, |value|)` per direction at
  the cal script's directions (they call no transcendental but `sqrt`, so the two are expected equal in bits; reported).
- **LJ4 the record.** By the certified source, on P: levels 2, 3, 4 within L2G3's bars; and PRICE-FORM-1's arms
  within `1e-8` on each axis of `PV`: `(9, 5, 0.25, 6, 15, 6)` `-6.1368170089, -6.1368169530, -6.1368165756`;
  `(9, 5, 0.125, 8, 15, 8)` `-6.1369249016, -6.1369240452, -6.1369237415`; `(12, 8, 0.25, 6, 12, 6)`
  `-6.1354771591, -6.1354771637, -6.1354768253`. Channel 6 of the calibration pass at `(m, 6, 0.25, 6, m, 6, 6, 0)`,
  `m = 9, 12, 15, 18`, within `1e-10` of `6.719864131756`, `6.719985124956`, `6.720000248328`, `6.720002138725`
  (`price_form1/gates/gcal.txt`), and channel 4 within `1e-9` of `4.9596831808`.
- **LJ5 the audit.** L2G7 holds under any rule: `l2_vol_dir(d)` equals PART's `tot_3` of `l2_dir(d)` and CAL's channel 4
  of `l2_cal_dir(d)` bit for bit at the dir2 directions.
- **LJ6 regime.** L2G4 as written: no import, no `memory.grow`, `(memory 499 499)`, every earlier tier's pins
  byte-identical.
- **LJ7 exact values, at certification (review 9 (a)).** A fault the kernel and the referee share is invisible to LJ1.
  On P at row C's rule `(m, 10, 0.125, 10, m, 10, 5, 2)`, `m = 15` and `18`, with totals by the host rule: the `1/8`
  Richardson `T(18) + [T(18) - T(15)] / 7` of channel 0 is within `1e-8 x 48 ln(4/3)` of `48 ln(4/3) = 13.808739477685`;
  of channel 2 within `1e-8 x 48 J` of `48 J = 30.69649688977` (`J` recomputed by the gate to `1e-15`); of channel 1
  within `1e-8` of zero. The pass evaluates no `Sigma`.

There is no speed gate: the amendment adds no work to a point (one product per stencil step).

## 6. Plants (each a one-line change to a copy)

| # | plant | must turn red |
|---|---|---|
| JP1 | `fac` multiplied before the clamp | LJ1 and LJ3 (point2, at the points where a clamp binds; the script counts them and must find some) |
| JP2 | the tag threshold left at the literal `8e-6` for every `rmin` | LJ1 (dir2: the `inn` partials at `rmin_k = 5`) |
| JP3 | `u0` for `rmin_k = 5` holding `ln(1e-6)` | LJ1 (rule2: `npan`), LJ3 |
| JP4 | the referee's table weight `wg[0]` for `n = 10` raised by one ulp | LJ3 (a) (`dir_points` at an order-10 rule) |
| JP5 | `ng_w` taken from `ng_dir` (PRICE-FORM-1's M6) | LJ1 (rule2 counts) |
| JP6 | `l2_rule` leaving `fac_k` as the last `l2_rule2` set it | LJ2 (c), after a `fac_k = 2` rule |
| JP7 | the wedge point's `x` in the calibration pass formed as `1.0 - t`, in the kernel only | LJ1 (cal) |
| JP12 | the referee's inner rule reading the constant `1e-6` for every `rmin_k` | LJ3 (b) (`npan`, the edges, channel 4) |
| JP13 | the referee's `rule2` path at the old settings with the inner weight formed `(0.5 (b - a)) (wg_q ((r r) r))` | LJ2 (b) and LJ3 (a): the old pins and the instrument, bits |
| JP8 | channel 0 without its second term, in the kernel and the referee alike | LJ7 (channel 0 off by `24 ln(4/3)`) |
| JP9 | channel 1's `dq` with the factor `9.0` written `3.0`, in the kernel and the referee alike | LJ7 (channel 1 no longer integrates to 0) |
| JP10 | the order-12 nodes written into the order-10 slot | LJ1 (rule2: the Gauss rules in full) |
| JP14 | `CAL` based 8 bytes high, at `HEADL2 + 0x2C8`, so its last value overlaps LIST's first entry | LJ2 (b) (a `SPEC_L2.md` pin taken after a calibration pass changes) and LJ1 (cal, then list) |
| JP15 | the lane's totals summed on the device in arrival order | LJ1's totals check: per-direction bits equal, the device's totals not equal to the host rule's |
| JP11 | a direction's partials zeroed under an order-10 rule (the named `d*` of section 10, `L = 440`) | LJ5 and L2G7 (ii) |

## 7. Outcomes: exactly one, read in this order

- **(n) not certified.** LJ1, LJ2, LJ3, LJ4, LJ5, LJ6 or LJ7 red, or a plant missed. PRICE-FORM-2 does not run.
- **(k) certified on the kernel only.** Not (n), and the GPU-native kernel does not meet LJ1. PRICE-FORM-2 does not run
  as staked; a kernel-only run needs its own amendment.
- **(g) certified with the GPU-native kernel.** Every gate green on both. PRICE-FORM-2 may run.

## 8. Running it

As `SPEC_L2.md` section 12: every build, gate and run through
`~/.local/bin/grace-sched run --owner holon --kind "L2J <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`,
one at a time, never detached; GPU jobs never while a LOCK-ENTROPY or ARRAY-DRIVE GPU or timing phase runs or is reserved.

## 9. Rulings written in (session lead, 2026-12-06)

- **The rule is written in the referee, not in the standalone example** (section 2). The gate is that at the old settings
  it reproduces the instrument and the existing pins bit for bit (LJ2, LJ3 (a)).
- **The lane is the kernel itself on the GPU** (section 1): batched instances filling the card, mesh-order reduction,
  bit equality with the referee, as `SPEC_L2.md` amendment 1 will state it. This amendment must stay consistent with
  amendment 1 and yields to it on the lane.
- **Row A at depths 18 and 21** (rule `(m, 6, 0.25, 6, m, 6, 6, 0)`, `m = 18, 21`) is PRICE-FORM-1's levels 5 and 6. It
  is run once. PRICE-FORM-1 reads it first, under its own frozen rule and its L2 amendment; PRICE-FORM-2 reads the same
  record afterwards. The run's record carries both stakes' names. **The order (PRICE-FORM-2's G-ORDER):** PRICE-FORM-1's
  L2 amendment committed alone on `origin/main` (it is not there today); PRICE-FORM-2 frozen; then the two cells;
  PRICE-FORM-1's branch read and banked; only then any PRICE-FORM-2 cell beyond row A. The lane refuses a row-A cell at
  depth 18 or 21 whose job does not name the commit of PRICE-FORM-1's L2 amendment.
- **`R_IN` stays `1.0`.** "`R_IN` as a setting" (a ninth setting, with `ln(R_IN)` and `scan_steps` as table entries) is a
  named follow-on and is not part of this amendment.
- **Cost.** PRICE-FORM-2's grid on P is `9.00e9` points and each control `4.23e9` (`1.27e10` for the three). No measured operation count per point
  exists for the kernel yet; the lane's points a second await L2's measured floor (PRICE-FORM-2, "The GPU cost").

## 10. Misfit registry, discharged at commit

misfits: contacts M-PLANT-SECTOR, M-PLANT-OBS, M-DEVICE-CLASS, M-HOMOG, M-PROVENANCE-OVERREACH, M-IDLE-CALIBRATED-TIMEOUT, M-BARE-CHARGE (each discharged below).

- **M-PLANT-SECTOR, M-PLANT-OBS.** The sector the plant acts on is the carrier the gate reads, and each plant is nonzero in it: the point rule's tables, the stencil step, the
  calibration pass and the lane's reduction, each in the code path its gate compares (section 6's third column). None
  sits in the gate scripts or the host's summation outside JP15, whose sector is the lane's reduction by design.
- **M-DEVICE-CLASS.** The GPU-native lane is bit-equal per direction to the referee (LJ1); no gate reads a
  device-dependent quantity, and there is no speed gate.
- **M-HOMOG.** "Local" here means a direction's own points; nothing assumes a homogeneous load.
- **M-PROVENANCE-OVERREACH.** The digests pin the kernel's bytes and the pins; they certify identity, not correctness,
  which LJ3, LJ4 and LJ7 read.
- **M-IDLE-CALIBRATED-TIMEOUT.** Timeouts bound runaway jobs only; no outcome reads a time.
- **M-BARE-CHARGE.** "Charged" is not used of a physical charge here; the amendment computes no coupling.

witness: none (a bit-certification of a point rule: LJ1 to LJ6 compare bytes and LJ7 exact integrals; nothing mechanized in Lean)
