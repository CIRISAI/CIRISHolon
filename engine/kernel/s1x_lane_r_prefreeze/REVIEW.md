# Blind review of SPEC_S1X_AMEND_R_DRAFT.md (lane R), 2026-12-07

Sources read: `0c74eddc` (moving_read.rs, held_reads.rs, bin/moving_read1.rs), `origin/kernel/s1x-build:engine/kernel/SPEC_S1X.md`
(appendix A), `origin/main:conformance/unify/BREAK_RANK_ONE1_STAKE.md`. Nothing was run.

## What checks out

- Digests: the three bound files and `lib.rs`, `Cargo.toml`, `engine/Cargo.lock`, `rust-toolchain.toml` at `0c74eddc` hash to the draft's values.
- `0c74eddc` is reachable from `origin/omega/moving-read1-run`. Between `dea7ff8d` and `0c74eddc` only `bin/moving_read1.rs` changed, by
  `2e0f1ba4`, `54d98f99`, `8c3b34b3`, as the draft says; its digest at `dea7ff8d` is `e9320fbe…`. The stated reason is correct.
- Formulas against the source: `walk` (`(B_i blk) B_j^dag`, `i` then `j` rising), `read` channel A (A, BM, M sums in rising `q`;
  `rho - (pr + rp).scale(c) + ppp` with `ppp = (phi_i core) conj(phi_j)`), `read_deriv` (`psrsp - (prho + rhop).scale(0.5)`, `mm` with the
  `xv == 0` skip), `fidelity_vec` (skip on `psi[i] == 0`), `kraus_period_vec` agree with the draft's restatements.
- Phase reduction: `q sigma = 2 pi m sigma2 / (2L)`, so `(m sigma2) mod 2L` is the right integer reduction; XR-P3 (mod `L`) flips the
  sign whenever the residue is `>= L` and so fires.
- Memory: `HEADR = 0x1FC0000` = page 508 = the end of lane M (`0x1F30000 + 0x90000`). Regions do not overlap (SUBS `0x100..0x3D0`, BQ
  `0x1000..0x2000`, PHI `0x2000..0x2400`, VEC `0x3000..0x3800`, A `0x4000..0x5000`, BM `0x5000..0x6000`, RHO/OUT/T1/T2 `0x40000` each to
  `0x110000`). `0x110000` = 17 pages; `508 + 17 = 525`.
- Sine arguments of `rot` for `k` in `[0, 2 pi)`: `(k + q) size / 2 < 6 pi x 3 = 56.5 < 64`. Correct as stated, for that `k` range.
- Speed (XR5) is reported and decides no letter, per amendment 1.
- Plants XR-P1, P2, P4 to P9, P12, P13, P16 each reach their named gate on the scripts as written.

## Must-fix

1. **Split place unreachable.** "places 0 and 7 and 7.5 (a split place)" (section 6) and "or a fraction of it at a split place"
   (section 1). `Block::new` takes `place: usize`. Replace: "`place` is an integer in `[0, nsubs)`; split places are not reachable
   through `Block::new` and are not scripted." Also name kernel counterparts for `split_place_n`'s `rem_euclid` and `floor` (and the
   `as usize` cast), which `beat_from_n` reaches and section 1 does not list.

2. **`sigma2` range refuses campaign 131's planes.** "Refused where `sigma2` is not an integer in `[0, 2L)`". D7a/D7b add `floor(b/N)`
   after `Plane::sigma`'s `mod L`; D8's plane B is `sigma_A + 2`. Both reach `>= L`. Replace: "`sigma2` any integer (i32); the kernel
   reduces `(m sigma2) mod 2L` in integers. The referee stage of campaign 131 hands in `sigma2 = (2 sigma) rem_euclid 2L`, so platform
   mode sees the same `sigma`." Keep the refusal for non-integers.

3. **Reduced phase: f64 operation order not given.** "the kernel takes `cis(-2 pi ((m sigma2) mod 2L) / (2L))`". Replace with the exact
   expression, e.g. "`r = (m * sigma2) rem 2L` in i32; `x = -((TWO_PI * f64(r)) / f64(2L))`, `TWO_PI` the bits of `2.0 * PI`;
   `(cos x, sin x)` by one `l1_sincos`". Without it the builder chooses.

4. **XR3(1) names rows no lane R export computes.** "Its rows are G0 to G5's printed lines". G0's `phi` needs `rho` set to a Pauli
   matrix (not `VEC VEC^dag`), `rot_matrix_quat`, `omega_of` (atan2), `det3`, `powi`; G5 is the box (appendix A (c): built by the host
   from `sxb_` calls, lane B); G1's `first_order_loss` uses `Block::pure` and `Block::fidelity`, whose bits differ from `pure_vec` and
   `fidelity_vec` (signed zeros of `0 * conj(x)`; different association and summation). Replace: "Its rows are those the exports
   compute: AS1 at `L = 12` (i) to (iii), line B's summaries and items 4 to 5, line C's inputs. G0, G1, G5 stay on the referee." Drop
   `phi = 3.543173e-15` and G5's `1.505e-14` from the anchors, or add the exports they need. (Lane M's third gap, repeated.)

5. **G-OCT's `ell` has no export.** `ell = -<psi| D(psi psi^dag) |psi>` needs the fidelity of `OUT`; `sxr_fid` reads `RHO` only. Add
   "`sxr_fid_out() -> f64`: `fidelity_vec` on `OUT`" (or "`sxr_out_to_rho()`, a bit copy"), with a pin and a plant.

6. **Class vectors and `u_r` bits.** "the class vectors `psi_l`" are host arithmetic; campaign 131's host is Node. `band_plus`
   (`beat_from_n`, `up_along`), the phases `cis(-2 pi/3 lc r)` and `vnorm` in Node use `Math.sin/cos`, not Rust's bits, so G-PIN's "bit
   for bit on 32 drawn modes" can fail on input bits alone. Add: "Every `VEC` (block vectors, class vectors, `u_r` for `W`, drawn states)
   is produced by the referee in platform mode and written as the same bits to the referee and the kernel. The Node host never forms a
   state."

7. **`$a_exp` is not certified on the device.** "`exp(-h)` in `two_p` and the placeless channels: the kernel's S4 `$a_exp`". Appendix
   A's build step 1 excluded it ("it reads a table; it returns with the lane that needs it"). Add to section 10 step 4: "`$a_exp`
   through the translator, its table a read-only load, at `2^22` arguments over `[-h_max, 0]` and its own pins, device bits equal to
   the kernel's, before any device `sxr_read`; plant: one table entry moved one ulp must turn it red." State `$a_exp`'s domain covers
   every scripted and campaign `h`.

## Should-fix

- **read_deriv's schedule.** "The kernel keeps the same sums in `T1`, `T2`, `OUT`" does not say where `P`, `S`, `PS`, `SP`, `PS rho`
  live. One schedule that keeps the bits: `T1 = P rho`, `T2 = rho P` (`P` entries formed from `PHI`, off-spin entries exactly `+0`
  and skipped as in `mm`); `T1 = T1 + T2` elementwise; `T2 = (PS) rho`, each `PS` entry its own sum `sum_kk p[i][kk] sfull[kk][j]` in
  rising `kk` with the skip; `OUT = T2 (SP)`, each `SP` entry its own sum likewise, skip on `T2`'s entry; `OUT = OUT - T1.scale(0.5)`.
  State it, and that `SP` recomputed per row costs `n^4`, or give it a buffer.
- **`s_n` has no home.** Not in section 3's table. State "recomputed by `pauli_dot` from the header's read axis (exact)" or give it 64 bytes.
- **Device read launches.** "is two launches": `A`, `BM` before `M`, and `M` (core) before the entries: three launches, or each entry
  thread recomputes `M` in the instrument's order. Say which.
- **XR2 (b) "1.4e-14 T".** Say absolute or relative, and on which norm.
- **XR-P15** (`round` for `nearest`) needs half-way arguments (`x * INVPIO2` a half-integer, as XP26 and appendix step 1). Lane R's trig
  script draws only `phi`'s angles, which need not hit them. Add those arguments to the trig script.
- **FG2's `k` range.** "`k` is on the `L` grid in `[0, 2 pi)`" holds for `mode_k`, not for G4/G-COPY's grid `[0, 4 pi)` plus `2 pi/3`
  (arguments to about 81). State "G-COPY runs on the referee", or "the host reduces each `k_a` mod `4 pi / size_min` in integers".
  The driver's G1 (iii) `ks` include negative `k`; say the check is on `|x|`.
- **XR3 (0)** is close to true by construction (the crate is the file that wrote the record); its content is the toolchain and the
  deterministic order of `par_map` output in `read-b.txt.gz`. Say so.

## Gaps a builder would face

- Types of every export argument (`L`, `place`, `sigma2`, `ch`, `i`: i32 or f64); the refuse script's "a non-integer `sigma2`" implies f64.
- Header field widths: eight fields plus three f64 fit 64 bytes only if the fields are i32.
- What `sxr_fid` (and `sxr_fid_out`) return when refused or not ready: no status channel. State "NaN by class, refusal counted".
- Whether `sxr_block` with a new `L` clears `RHO`, `VEC`, `OUT` (stride `n` changes) or marks them stale; whether `sxr_read`/`sxr_fid`
  before `sxr_pure` is refused.
- Whether the host may write `RHO` directly (G0's Bloch matrix needs it) or only `VEC`.
- Whether `sxr_deriv` and `sxr_read` check `sigma2` for `Global`/`Diluted`, which ignore it.
- `sxr_branch` in place on `VEC`: state that `a` is formed before any write (it is safe, but say so).
- Device slot `0x110000` bytes per block in flight: XR5's `2^12` blocks need 4.5 GB; state the limit and the split.
- Where `up_along` is reached: it is bound but no export calls it (`band_plus` is not exported). Either export `sxr_band_plus(qi)`
  (recoverable exactly from `BQ` through `su2`) or drop it from the bound list and from section 1's branch list.
- G-OCT's histogram (`cos^2 theta_0`, rotation angle) needs `quat0`/`cos_theta`: not lane R. Say it is referee arithmetic.

## Corrections to section 11 and section 1

- "campaign 131's stake `13ffec5b` is on the local branch `unify/keystone1-read`. It reaches the remote only through ... `unify/keystone1-read`
  itself is not pushed." Wrong: `origin/unify/keystone1-read` exists at `13ffec5b`, and `13ffec5b` is on `origin/main`. Replace:
  "Committed and pushed: `origin/unify/keystone1-read`, `origin/main`."
- Section 1: "commit `0c74eddc`, the tip of `origin/omega/moving-read1-run`". The tip is now `06285766`; `0c74eddc` is its ancestor
  with no change under `engine/`. Replace: "`0c74eddc`, an ancestor of `origin/omega/moving-read1-run` (tip `06285766`, no `engine/`
  change since)".
- The papers bank `e1cf541b` is on no remote branch (local `papers/drafts-2026-12-07` only); say so where it is cited.
