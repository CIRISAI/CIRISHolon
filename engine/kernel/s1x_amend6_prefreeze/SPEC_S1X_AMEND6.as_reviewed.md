# SPEC_S1X amendment 6: lane R takes the read's axis per beat, `sxr_axis(n0, n1, n2)`

Draft of 2026-12-08, for one blind review; after it, frozen and committed alone on `kernel/s1x-build` before its build step.
`SPEC_S1X.md` and amendments 1 to 5 stand in every line this file does not replace. This file adds one export, `sxr_axis`. Nothing
in it has been written, built or run on the kernel or the device; the landings below are the referee's (scratch beside this file).

**Who uses it.** ONE-READ-1, stake section 8, campaign 131 (ii): "a spin axis turned off the diagonal by `epsilon t` per beat",
fixed by ONE-READ-1 amendment 4 (`c9ae9055`) as `n_t = R_w(epsilon t) (1, 1, 1)/sqrt 3` about `w = (1, -1, 0)/sqrt 2`, `T_b = 512`,
with a reported control about `(1, 1, -2)/sqrt 6`. The referee does it by changing the block's axis in place between beats, with
`B_q` untouched (`one_read1.rs`, `lane4_point`: `blk.n_axis = nb; blk.sn = pauli_dot(nb)`). The contract has no export for that.
**No gate here computes a row of ONE-READ-1 at a staked point** (section 4).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-IDLE-CALIBRATED-TIMEOUT, M-LOOP-BLIND, M-HOMOG.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant of section 6 is read on section 4's script, and its row names the records and periods
  in which it is nonzero, from the referee's landing.
- **M-DEVICE-CLASS.** The device is held to the kernel's bits (XA4), never to a tolerance.
- **M-PROVENANCE-OVERREACH.** File and line citations name bytes at a commit, not which build ran.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's timeout is a per-job limit, not a sensor (section 8).
- **M-LOOP-BLIND, M-HOMOG.** Contacted only by "loop" (a program loop over indices; no holonomy or closed path is read) and by the
  scheduler's path `~/.local/bin`; nothing in the tier is placed in space.

witness: none (a kernel contract; its gates compare bits made by the kernel, the referee and the device lane; it states no Lean
claim)

## 0. Why a new export, and not `sxr_block` again

The preferred mechanism was no new export: per beat the host calls `sxr_block` again with the same `(L, k, place)` and the turned
axis, then `sxr_rho_set()`, then `sxr_read`, `sxr_walk`, `sxr_fid`. It stands only if `sxr_block` leaves `RHO`'s and `VEC`'s bytes
untouched and rebuilds `B_q` to the same bits. **The fragment does not support it.** `$sxr_block_s` (`engine/kernel/src/d1_blockx.wat`
on `kernel/s1x-build` at `b360cf02`, lines 141 to 182), on acceptance:
- builds every `B_q` into `T1` (`0x90000`, through `$r_bq_one`) and copies it to `BQ` (`0x1000`);
- stores `L`, `nq`, `n` (header 8, 12, 16), `place` (24) and the axis `n0, n1, n2` (40, 48, 56);
- **zeroes `RHO`** (`0x10000`, `n^2 x 16` bytes), **`VEC`** (`0x3000`, `n x 16`) and **`OUT`** (`0x50000`, `n^2 x 16`);
- sets `block_ok <- 1`, `state_ok <- 0`, `out_ok <- 0`.

So a second `sxr_block` destroys the state. Re-entering it would need the host to read `RHO` out and write it back each beat,
which breaks amendment 2's rule that every `RHO` the host writes is the referee's (section 0 there), and on the device it would
need a full `RHO` copy to the host each beat (the device returns only `RHO`'s digest, `OP_PINRHO`). `B_q` would also be rebuilt
`2L` times a beat for nothing. The smallest export that does what the referee does is one that writes only what `sxr_block` stores
for the axis.

## 1. The export, `sxr_axis(n0: f64, n1: f64, n2: f64) -> i32`

**Instrument:** `Block`'s fields `n_axis` and `sn` set in place (`moving_read.rs`; `s_n` has no buffer on lane R, it is
`pauli_dot(n)` formed where it is used from the header, amendment 2, section 3).

**On acceptance it writes exactly:** the header's f64 at 40, 48, 56 (`n0`, `n1`, `n2`, the bits handed in), and `out_ok <- 0`
(`OUT` was formed under the previous axis; `sxr_fid_out` is then refused until the next `sxr_deriv`, as after `sxr_read`). It
writes nothing else: not `RHO`, `VEC`, `BQ`, `PHI`, `OUT`, `SUBS`, `T1`, `T2`, `L`, `nq`, `n`, `place`, `block_ok` or `state_ok`.
Returns `1`.

**Refused**, in this order: `block_ok = 0` (before an `sxr_block`); any of `n0`, `n1`, `n2` not finite (the same test `sxr_block`
applies to the axis, `$r_fin`; like `sxr_block`, no norm is checked). A refused call writes nothing, adds 1 to `refusals_r` and
returns `0`.

**Every later read uses it.** `sxr_read`, `sxr_deriv`, `sxr_branch` and `sxr_kread` read the axis from the header at each call
(`$r_sn`, lines 346 to 350, and amendment 5, step 2), so the read after an `sxr_axis` is the read with the new axis, and the walk
(`BQ`) is untouched.

## 2. The host's turned axis, as bits from the referee

The host never forms an axis. `pinr` stage `a` writes, per beat `t = 0, 1, ..., T - 1`, the three f64 bits of
`n_t = turned(t)`, in the referee's own operation order (`one_read1.rs`, `lane4_point`'s `turned`, Rodrigues):
`th = eps * (t as f64)`; `(sn, c) = th.sin_cos()` (Rust, platform); `wxn = [w1 n2 - w2 n1, w2 n0 - w0 n2, w0 n1 - w1 n0]` (each
component two products and one difference, in that order, with `n = n0` the base axis); `wd = dot3(w, n0)`;
`n_t[i] = n0[i] * c + wxn[i] * sn + w[i] * wd * (1.0 - c)`, summed left to right. The same bits go to the kernel through `sxr_axis`
and to the referee's block in both modes (`pauli_dot` is exact, so the axis has no mode difference). At `eps = 0` the host writes
`n0` itself.

**The beat's order:** `sxr_axis(n_t)`, then `sxr_read(0, sigma2_t, h)`, `sxr_walk()`, `sxr_fid()`; the axis is written before the
read of the beat it belongs to, as `lane4_point` writes it.

**The referee.** `holon-kernel-ref/src/walkr/`: `Block::set_axis(n)` sets `n_axis <- n` and `sn <- pauli_dot(n)`, in both modes.

**The device.** `sxr_axis` is translated from the fragment's text (amendment 2, ruling 5). A new `OP_AXIS` carries `f[0..2] =
(n0, n1, n2)`; it is one launch phase in which the block's own thread stores three f64 and one i32 in its slot's header. Every
instruction is a certified row of the translator (`f64.store`, `i32.store`, `i32.load` at slot offsets, `f64` comparisons for
`$r_fin`).

## 3. Memory

No new page; `(memory 525 525)` unchanged; no scratch. The header layout of amendment 2, section 3, is unchanged.

## 4. Scripts (`engine/kernel/gate_s1x/gatea.mjs`; `pinr.rs` stage `"a"`; pins `pinsra.json`, `pinsra.sha256`)

**Off every ONE-READ-1 staked point** (campaign 131 (ii): `L = 12`, V-C, place 0, `d = +3`, `h = 2/512`, `epsilon` in
`{1e-3, 1e-2}`, the turn about `(1, -1, 0)/sqrt 2`, the control about `(1, 1, -2)/sqrt 6` at `1e-2`, `T_b = 512`): `L = 9`, V-C,
place 1, plane `d = +1` (`sigma2 = 2 sigma` computed by the host in integers and checked against `Plane::sigma` at every call, as
amendment 5, section 4); `h = 3/512`; `T = 64` periods; the turn about `(0, 1, -1)/sqrt 2`, a third direction across the diagonal,
at `eps = 3e-3`; base axis `(1, 1, 1)/sqrt 3`. Modes: the first three off the cone at `L = 9`, place 1, in index order. States:
the three class states `psi_lc` (G4's, `qi = r (2L/3)`), entered by `block_vec` and `sxr_pure`.

- **turn:** per record, 64 beats as in section 2; `RHO`'s digest (`sxr_rho_digest`) and `sxr_fid` after every period.
- **eps = 0, two paths:** the same records with `sxr_axis(n0)` written every beat, and with no `sxr_axis` call at all.
- **refuse:** `sxr_axis` before `sxr_block`; with `n1 = NaN`, `n2 = +inf`, `n0 = -inf`; then `sxr_deriv(0, sigma2)`, `sxr_axis(n)`,
  `sxr_fid_out()`: the last returns `-1.0` and adds 1 to `refusals_r`; after each refused `sxr_axis`, the header's axis bits and
  `RHO`'s digest are unchanged. Returns, `refusals_r` and the digests pinned.
- **record:** every earlier lane R script, unedited.

## 5. Gates (every bar EXACT, derived: the kernel, the referee and the device perform the same operations on the same bits)

- **XA0 the earlier pins.** Every earlier pin and table file (XR4's 17, `pinsr.json`, `pinsrk.json`, `d5_table_s1x_r.wat`)
  regenerates byte-identical and none is edited in git. Stage `a` runs only when named and writes `pinsra.json` and `pinsra.sha256`
  (`pinsra.json`, `kernel.wasm`). EXACT.
- **XA1 bits over the periods.** Every `RHO` digest and every fidelity of the turn script, at every period, from the kernel equals
  the referee's in kernel mode; the axis bits are the referee's `turned`. EXACT.
- **XA2 the identity at `eps = 0`.** On the kernel, the path with `sxr_axis(n0)` every beat equals the path with no `sxr_axis`, in
  every `RHO` digest and fidelity at every period. EXACT. (The axis written is the axis already held, and `sxr_axis` writes nothing
  else that a read, walk or fidelity uses.)
- **XA3 refusals.** Every line of the refuse script equals its pin; the earlier refuse scripts unchanged. EXACT.
- **XA4 the device.** Every pin of section 4 from the device equals the kernel's, bit for bit; and the PTX build gate (amendment 3):
  every f64 operation `.rn`, no `fma` or `mad`, the count printed. GPU runs through `engine/kernel/gate_s1x/gpu_run.sh bit`, within
  `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`, refused to start if `nvidia-smi` lists another compute process or the
  card is above 75 C, stopped at 83 C.
- **XA5 regime.** No import, no `memory.grow`, `(memory 525 525)` before and after.

## 6. Plants (each a one-line change to a copy), with the referee's landing

The landing is from the referee (platform mode, `moving_read::Block` changed in place as `lane4_point` changes it) on section 4's
nine records (3 modes x 3 class states), `axis6_landings.txt` beside this file. A plant **fails** if its gate stays green; then
the outcome is (d). On these records the read's class is class 1; the other two classes' fidelities do not move in any bit under
any axis plant, and their `RHO` digests do, so XA1 reads every record through the digest.

| # | plant | must turn red | nonzero in (referee's landing) |
|---|---|---|---|
| XA-P1 | the host skipping `sxr_axis` at beat 32 (the axis of beat 31 kept) | XA1 | `RHO` differs from period 32 on, in 9 of 9 records; `|dF|` up to `3.1e-7` on the read class; `|dRHO|_F` at period 63 `5.1e-22` to `3.2e-6` |
| XA-P2 | the turn's sign reversed (`turned(-t)`) | XA1 | `RHO` differs from period 1 on (period 0's axis is `n0` either way), 9 of 9; `|dF|` up to `9.1e-4`; `|dRHO|_F` `4.3e-19` to `8.9e-3` |
| XA-P3 | the beat index off by one (`turned(t + 1)` at beat `t`) | XA1 | `RHO` differs from period 0 on, 9 of 9; `|dF|` up to `1.8e-5`; `|dRHO|_F` `4.2e-21` to `1.5e-4` |
| XA-P4 | a copy of the fragment whose `sxr_axis` zeroes `RHO` | XA2 and XA1 | period 0 on, 9 of 9; `|dF|` `0.999` to `1.0` |
| XA-P5 | a copy of the fragment whose `sxr_axis` does not clear `out_ok` | XA3 | the line `sxr_deriv, sxr_axis, sxr_fid_out`: a fidelity is returned in place of `-1.0`, and `refusals_r` does not move |
| XA-P6 | the device's `OP_AXIS` storing `n1` at 56 and `n2` at 48 | XA4 | every period of every record of the turn script (the axis is not symmetric in `n1`, `n2` for `t > 0`) |
| XA-P7 | an import; a `memory.grow` in a dead function | XA5 | the module |

XA0 is its own plant: any earlier pin byte changed turns it red.

## 7. Outcomes (exactly one, read in this order, after the build step)

- **(d) not certified.** Any of XA0 to XA3 or XA5 red, or a plant of XA-P1 to XA-P5 or XA-P7 missed. Campaign 131 (ii) is not read
  on lane R; ONE-READ-1's branch says so.
- **(b) certified, the device not.** Not (d), and XA4 red or XA-P6 missed. Campaign 131 (ii) is read on the kernel.
- **(a) certified with the device.** Every gate green and every plant caught.

## 8. The build

One certified step, after lane R's letter, so its outcome composes with the lane's: (b) or (a) here needs lane R at (c) or better,
and (a) here needs lane R's device lane certified. In order: the referee's `set_axis`; the fragment's `sxr_axis`; `pinr` stage `a`
and `gatea.mjs`; XA0 to XA3, XA5; the device's `OP_AXIS` and XA4; the plants' run; the letter. Every job through
`~/.local/bin/grace-sched run --owner holon --kind "S1X-A6 <what>" --peak <GB> --priority low --timeout 3600 --wait 86400 -- <cmd>`,
one at a time, never detached; `--peak 2` for the Node gates, `--peak 4` for `pinr` stage `a`; `CARGO_TARGET_DIR` under
`/home/emoore/CIRISHolon/.claude/`.

## 9. Disclosure

Read while drafting, on `kernel/s1x-build` at `b360cf02` (read only): `engine/kernel/src/d1_blockx.wat` (`$sxr_block_s`,
`$sxr_pure_s`, `$sxr_rho_set_s`, `$r_sn`, the header comment), `engine/crates/holon-gpu/s1x/sxr.cu` (the host round and its
opcodes), `holon-kernel-ref/src/walkr/mod.rs` (`Block`), `SPEC_S1X_AMEND2.md` (sections 0, 2, 3, 5), `SPEC_S1X_AMEND5.md`. On
`omega/one-read1-run`: `one_read1.rs` `lane4_point`. Computed for this draft, on the referee only, off every staked point:
`axis6_landings.txt` (`one_read1 axis6`, the section 4 records with each axis plant and the two `eps = 0` paths; the two `eps = 0`
paths are equal in every bit on 9 of 9 records). Nothing was built or run on the kernel or the device.
