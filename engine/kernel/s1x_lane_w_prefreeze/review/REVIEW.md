# Blind review of SPEC_S1X_AMEND8.md (draft at 2df98691), lane W

Reviewer: a fresh agent (model opus), 2026-12-09, given only the document's path, its bound sources and templates, and the rule that
its numerical checks stay off every staked point. Its scratch is `par.mjs` (200,000 draws of section 2.4's restated orders against
Rust's left-to-right form: 0 differences) and `wp8.mjs` (the WP8 association check). Verdict and findings as returned:

**FREEZE AFTER FIXES**

Correct as drafted: all 12 bound digests and `frame_join.rs` at `2e497157`; the pages (`0x4B6` is page 1206, region `0x2420000` =
578 pages, ends at page 1784, no overlap); `edges_tau(256)` = 460,800 frames under `2^19`; sections 2.2 to 2.5's orders against
Rust; `$ts_walk_y`'s order codes (2 ER, 1 RE) and header offsets; the translator's slot row covers a table addressed through a leaf
parameter (`$ts_tab`'s address is untagged, `e = addr - slot_base` under the guard).

MUST-FIX
1. WP8 cannot fail: `(u*u)*u` and `u*(u*u)` are both `fl(fl(u u) u)` (multiplication commutes); 0 of 200,000 differ. Replace with
   `interp_cubic`'s first coefficient as `(2.0 * u3) - ((3.0 * u2) - 1.0)` (10.1 % of draws differ); read on w-rhs.
2. "No export returns a NaN" is false: `(scale d)/eta = inf` with `A[i] = +-0` gives `rhs = NaN` and `nmax = NaN`; nets `+inf` give
   `A = NaN`; `lo < hi` by a few ulps gives equal adjacent `LNK`, `der = inf`, `0 inf = NaN`. Add: GRID refuses unless `LNK` strictly
   increasing and every `A[i]` finite with `|A[i]| <= 1e100`; `sxw_aphys` refuses a non-finite `A`; SOLVE refuses unless `d/eta` and
   `(scale d)/eta` finite and `<= 1e300`; state that after these no internal `ln` refusal and no NaN is reachable.
3. The bisection midpoint leaves the `ln` domain: `sqrt(a b)` overflows or underflows for `nlo`, `nhi` near `1e+-300`. Restrict to
   `[1e-150, 1e150]`.
4. The state after the 64-root cap refusal is undefined (SOLVE has written `A`, `FSCAN`, the bound and the reader before it counts).
   Define it; confirm the count in kernel mode.
5. XW2 (0)'s filter: `frame_join` prints 10 blank lines the record does not hold; filter empty lines and lines beginning `===`.
6. XW2 (a) cannot run as written: `solve` hard-codes `fixed_points(&rhs, 1.0, 1.0e9, 1200)`, `ETA_OBS`, `hh(row.g)`; `rhs` is local;
   lines 89 to 91 are in `main`. Copy 89 to 90 as `upper`; add `solve_with`/`rhs_with` with only those tokens made arguments (token
   diff in `DIGESTS`); one reader per grid compared against the verbatim `solve` (`g` drawn, `h = hh(g)`, `eta = ETA_OBS`,
   `(1, 1e9, 1200)`).
7. `x_heat.rs` will not build: `n_eq` is crate 2's `lib.rs`; `Late` and `ticks_abs` are missing from the span list.
8. Outcome (a) can fail to fire when XW3 is red; define (a) as not (d), not (c).
9. FIRST-HEAT-3's G-A asks the kernel for the record's bits, which were made with glibc's `exp`; the kernel is bit for bit with the
   referee in kernel mode only. State what lane W gives; a stake gate asking the kernel for the record's bits is restated by that
   stake's binding amendment.
10. WP4 (and WP2, WP3, WP5) can go unobserved: require, checked in kernel mode before the pins freeze, a bisected root per drawn `K`
    and scan points in the first interval and below `KAP[0]`.

SHOULD-FIX
1. WP5's sure view is `FSCAN[0]` / `FSCAN[npts-1]` where `exp_k(ln_fdlibm(x)) != x`; require one such pair.
2. WP2's form is a forward difference, not central.
3. The witness line claims an XW5 row (same order in both sectors) that does not exist; drop it.
4. Write TS section 6's paragraph: XW2 (0) and (b) run in platform mode only at the banked points (`K = 2.8642`, `11.4312`, `2.0955`
   and FIRST-HEAT-2's cells at `2.864`), print only banked lines, and no kernel number at those points is computed.
5. WP7's gate is XW1, which needs step 3's kernel: move it.
6. XW4: "recorded state" contradicts the 950 to 1784 move; name the plant scripts that substitute the literal memory line
   (`plantsr.mjs`, `plants4.mjs`, `plantscd.mjs`, `plantsx.mjs`, `plantsts.mjs`, `gate_s1x/plantsk.mjs`).
7. Section 3: on the device `$w` is the kernel address `0x4B60000`; the thread's slot is the hidden `sl`.
8. `sxw_frames`: "negative" is `x < 0.0` (`-0.0` passes); "above" is `x > 1e300`.
9. WP1, WP3, WP6 name their scripts.
10. Rename `a_at`'s `lo`, `hi` (they shadow `sxw_grid`'s).

BUILDER GAPS
1. The header bytes each export writes, and `t` after `sxw_aphys` and `sxw_direct`.
2. The absolute table's `n_M`, label and `N_i` range.
3. The cap row's `(nlo, nhi, npts)` and reader (the peak `K 1e-3` must exceed `nhi`: `nhi < 8e4`).
4. Device pins with full tables come to about 2.8 GB: pin the header and `WS`, reference tables by sha256.
5. 256 slots of `0xC20000` is 3.1 GiB: give the device step's peak; keep `gatew.mjs` within `--peak 2`.
6. WP14 is planted in a copy of `d8_walkw.wat` before translation.
7. A trap in a kernel call is a red row and the gate continues.
8. `sxw_direct(p)` against the grid's `p`: refuse a different `p`.
