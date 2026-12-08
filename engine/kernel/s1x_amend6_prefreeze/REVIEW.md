# Blind review of SPEC_S1X amendment 6 (`sxr_axis`), draft of 2026-12-08

Reviewed against `kernel/s1x-build` at `b360cf02` (wt-s1x, clean) and `omega/one-read1-run` at `7474adf9` (wt-oneread, clean),
read only. Scratch in this folder: `axis_sym.mjs` / `axis_sym.out` (Node, off the staked point: eps in {7.3e-3, 0.137, 1.9},
t = 0..199) and `axis6_rerun.txt` (the draft's own scratch `one_read1 axis6` rebuilt in `/home/emoore/CIRISHolon/.claude/target-review6`
and rerun through grace-sched; byte-identical to `amend6_scratch/axis6_landings.txt`). Nothing at eps = 1e-2, the staked turn
directions, T_b = 512 or the stake's grid was computed. No GPU, no commit.

Count: 3 MUST-FIX, 11 SHOULD-FIX.

## MUST-FIX

**1. Section 4's turn is symmetric in `n1`, `n2` in every bit, so XA-P6 cannot convict and outcome (a) is unreachable.**
With `n0 = (b, b, b)` and `w = (0, a, -a)`: `wxn[1] = (-a) b - 0 b = -ab` and `wxn[2] = 0 b - a b = -ab`, the same bits;
`wd = 0 b + a b + (-a) b = +0` exactly, so the third term is `±0` and `n_t[1] = n_t[2]` in every bit at every beat and every eps.
`axis_sym.out`: "draft (0,1,-1)/sqrt2 ...: wd = 0 (bits 0); n1 == n2 in every bit at 200 of 200 beats", at all three eps.
So the draft's row for XA-P6 ("the axis is not symmetric in `n1`, `n2` for `t > 0`") is false: storing `n1` at 56 and `n2` at 48
changes no bit anywhere, XA4 stays green, the plant is missed, and by section 7 a correct build lands at (b). The same blindness
holds on the kernel (a fragment confusing offsets 48 and 56 passes XA1), and because `wd = 0` the `w wd (1 - c)` term is never
exercised by any gate (a host or referee that drops or mis-orders it passes).
*Repair:* turn about a direction not symmetric in two components, e.g. `(1, 2, -3)/sqrt 14` (still across the diagonal; `wd` is
`+0` in bits, `n1 == n2` at 1 of 200 beats, i.e. only t = 0), and add one record set (or the refuse script's accepted axis) turned
about a direction off the diagonal's normal plane, e.g. `(2, 1, 0)/sqrt 5` (`wd = 0.7745966692414834`), so the `(1 - c)` term is
read. Add a kernel twin of XA-P6 (the fragment's `sxr_axis` swapping 48 and 56) under XA1. Recompute the landings.

**2. The referee named for the export cannot produce XA3's pins.** Section 2 names `Block::set_axis` (`n_axis`, `sn`) as the
referee "in both modes". But every pin comes from `pinr` through `ApiR` (`holon-kernel-ref/src/walkr/record.rs`, `run`, lines 432 to
470), which owns the refusals and `out_ok` (`record.rs` 32-35, 154-158); `Block` has neither. As written, the referee's
`sxr_deriv, sxr_axis, sxr_fid_out` line returns a fidelity (nothing clears `out_ok`), so a correct kernel (returns `-1.0`) is red
on XA3 and XA-P5 is green on it, i.e. the plant cannot convict. *Repair:* specify `ApiR::sxr_axis(n)`: refused (+1, return 0,
nothing changed) if `block` is `None` or any component not finite; else `block.set_axis(n)`, `out_ok = false`, return 1; and
`Call::Axis([f64; 3])` in `record.rs`, `pinr`'s JSON form and the host op maps.

**3. Two pins of section 4 have no route.** (i) `sxr_rho_digest` is not an export of the kernel (`d1_blockx.wat` exports, lines
310-318 and 822-828) and the draft adds only `sxr_axis`; the house digest is the host call `pinrho` (`xr6.mjs:116`,
`record.rs:458`, `sxr.cu:150`). (ii) "the header's axis bits ... unchanged" after a refused `sxr_axis`: `ApiR` has no header
(before `sxr_block` there is no axis at all), and the device has no op reading the header (`OP_PIN*` cover RHO, OUT, BQ, PHI, VEC
only, `sxr.cu:26`, `148-154`), yet XA4 requires "every pin of section 4" from the device. *Repair:* say `pinrho` for (i); for (ii)
add a host call `pinax` (kernel: the 24 bytes at `HEADR + 40`; referee: `n_axis`'s bits, `"0"` with no block, as `PinBq` does;
device: a host-side `W(s, 40, 3)` read, numbered inside the host-op range of `sxr.cu:157` or with that predicate extended), or
drop the axis-bits pin and rely on the next read's digest.

## SHOULD-FIX

**4. Plant bits P2 and P3 have no source.** "The host never forms an axis", so the Node gate cannot form `turned(-t)` (P2), and
P3 at `t = 63` needs `turned(64)`, which the clean schedule does not hold. *Repair:* `pinr` stage `a` writes the plant schedules'
bits (`-t` for t = 0..63, and t = 64) beside the clean ones, marked as plant inputs.

**5. The landings are platform mode; XA1 is kernel mode.** `axis6_scratch` runs `moving_read::Block` (instrument, platform), XA1
compares the kernel with `walkr` kernel mode. The class-0 and class-2 digests move by `|dRHO|_F` 4e-22 to 2e-18; that they move
in kernel mode too is not shown. Conviction stands on the class-1 records (|dF| 4.4e-9 to 9.1e-4), but the "9 of 9" counts are a
platform-mode statement. *Repair:* say "platform mode" in the table, or land the plants on `walkr` kernel mode.

**6. No plant reaches the refusals.** XA-P5 is XA3's only plant; nothing convicts an `sxr_axis` that accepts a non-finite
component, accepts before `sxr_block`, or stores the axis before refusing. *Repair:* XA-P8 (the `$r_fin` test removed: the NaN,
+inf, -inf lines return 1 and `refusals_r` does not move) and XA-P9 (stores before the checks: the next `pinrho` after a read
differs).

**7. "Every later read uses it" is gated only for `sxr_read`.** `sxr_deriv` (via `$r_sxs`, line 724), `sxr_branch` (line 782) and
the not-yet-built `sxr_kread` read the header live in the text, but no script calls them after an accepted `sxr_axis` with a
value pinned. *Repair:* at one period of the turn script, `sxr_deriv(0, sigma2)` + `pinout` and an `sxr_branch` on a VEC + `pinvec`
after a turned axis; `sxr_kread` + `pinrho` once amendment 5 is built.

**8. Build order against amendment 5.** XA0 names `pinsrk.json`, which does not exist on `b360cf02` (amendment 5 frozen, not
built), and section 1's `sxr_kread` claim rests on its step 2. Section 8 orders the step only after lane R's letter. *Repair:*
state "after amendment 5's build step" or make the `pinsrk` and `kread` items conditional on it.

**9. Op numbers on the device and hosts.** `OP_AXIS` (and amendment 5's `OP_KREAD`) carry no number. `sxr.cu:157` decides device
against host ops by the range `OP_PINRHO..OP_PINVEC`, and `xr6.mjs:64` / `dev_r6.mjs` hold numeric maps; an insertion shifts every
earlier device script. *Repair:* fix `OP_KREAD = 19`, `OP_AXIS = 20` appended after `OP_COS` (and a host-op number for `pinax`).

**10. Already-certified files the step changes.** (i) Every earlier `.sha256` lists `kernel.wasm` (`35fa0825...` in pins1r, pins2,
pins3, pins3p, pins4, pinsl1, pinsx); a new export changes it, so "none is edited in git" holds only if those lines are skipped as
`xr4.sh:16` does. Say so. (ii) `translate.mjs` takes explicit roots; adding `sxr_axis` regenerates `sxr_leaves.cuh`. XA4 should
show the other roots' leaves byte-identical or rerun lane R's earlier device pins.

**11. Outcomes miss two cases.** If lane R's device lane is not certified, XA4 is not run: neither "red" nor "P6 missed", so no
branch of section 7 fires. Section 8's composition (lane R at (c) or better) is not in section 7. *Repair:* (b) "XA4 red or not
run, or XA-P6 missed"; (d) also "lane R below (c)".

**12. Section 0's device sentence.** "the device returns only `RHO`'s digest, `OP_PINRHO`": the runner copies the whole `RHO`
region to the host and digests it there (`sxr.cu:115`, `150`), and `OP_RHOSET` writes a full `RHO` (`sxr.cu:126`). The argument
stands on `sxr_block` zeroing `RHO`/`VEC`/`OUT` (lines 176-178) and amendment 2's rule (line 45: every host-written `RHO` is the
referee's, platform mode); correct the sentence.

**13. Citations and operation order.** `$r_sn` is lines 347 to 351 (346 is its comment). In section 2 spell `dot3` as
`(w0 n0 + w1 n1) + w2 n2` (`held_reads.rs:59`) and the third product as `(w[i] wd) (1.0 - c)`, since `pinr` re-implements
`turned` in another crate. State that campaign 131's own kernel runner takes the axis bits from the Rust host (amendment 2,
ruling 2), never from Node's `Math.sin`/`Math.cos`.

**14. Disclosure.** Name the commit that holds the scratch (`7474adf9`, `one_read1 axis6`). Note that the draft's direction
`(0, 1, -1)/sqrt 2` is the cyclic image of the staked `(1, -1, 0)/sqrt 2`; the point is off by `L`, place, `d`, `h`, eps and
periods, and finding 1's repair removes the question.

## Checked and sound

- `$sxr_block_s` is lines 141 to 182 and does what section 0 says: T1 then BQ, header 8/12/16/24/40/48/56, zeroes RHO, VEC, OUT,
  `block_ok 1`, `state_ok 0`, `out_ok 0`. `$r_fin` is `x - x == 0`; no norm check in `sxr_block`.
- `sxr_read` clears `out_ok` (line 566), `sxr_deriv` sets it (748), `sxr_fid_out` gates on it (751-755); `sxr_axis` clearing it
  matches the house rule for every setter.
- `$r_sn` reads offsets 40/48/56 from the header at each call; `walkr::Block::read` reads the cached `sn` (mod.rs 274, 298, 362,
  408), so `set_axis` must set both, as written. `pauli_dot` is exact, so no mode difference in the axis.
- Section 2's `turned` matches `lane4_point` (one_read1.rs 1530-1537) term for term; `turned(0) = n0` in bits; `lane4_point`
  writes `n0` at eps = 0, as the draft's host does.
- The landings: `axis6_rerun.txt` is byte-identical to `axis6_landings.txt`; every range in section 6's table matches it.
- XA bars EXACT are justified: the kernel never forms sin or cos, the axis arrives as bits, every later op is already certified.
- No gate computes a ONE-READ-1 row at a staked point; memory unchanged; outcomes otherwise one-of-three.

## Not checked

The device (no GPU; whether a translated `OP_AXIS` compiles); `walkr` kernel-mode landings; whether V8's `Math.sin` differs
from Rust's on the campaign's arguments; the stake beyond ONE-READ-1 amendment 4 sections 1 and 2.
