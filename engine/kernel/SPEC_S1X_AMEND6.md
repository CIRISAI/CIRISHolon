# SPEC_S1X amendment 6: lane R takes the read's axis per beat, `sxr_axis(n0, n1, n2)`

Frozen 2026-12-08, committed alone on `kernel/s1x-build` before its build step. One blind review was applied in full
(`engine/kernel/s1x_amend6_prefreeze/`: `REVIEW.md`, the draft as reviewed `SPEC_S1X_AMEND6.as_reviewed.md`, the review's
off-point scratch and the landings). `SPEC_S1X.md` and
amendments 1 to 5 stand in every line this file does not replace. This file adds one export, `sxr_axis`, one host call, `pinax`,
and two script calls, `Call::Axis` and `Call::PinAx`. **It builds after amendment 5's build step is certified** (section 8), and its
pins depend on amendment 5's (section 5, XA0). Nothing in it has been written, built or run on the kernel or the device; the
landings below are the referee's, in kernel mode (`engine/kernel/s1x_amend6_prefreeze/`).

**Who uses it.** ONE-READ-1, stake section 8, campaign 131 (ii): "a spin axis turned off the diagonal by `epsilon t` per beat",
fixed by ONE-READ-1 amendment 4 (`c9ae9055`) as `n_t = R_w(epsilon t) (1, 1, 1)/sqrt 3` about `w = (1, -1, 0)/sqrt 2`, `T_b = 512`,
with a reported control about `(1, 1, -2)/sqrt 6`. The referee does it by changing the block's axis in place between beats, with
`B_q` untouched (`one_read1.rs`, `lane4_point`: `blk.n_axis = nb; blk.sn = pauli_dot(nb)`). The contract has no export for that.
**No gate here computes a row of ONE-READ-1 at a staked point** (section 4).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-IDLE-CALIBRATED-TIMEOUT, M-LOOP-BLIND, M-HOMOG.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant of section 6 is read on section 4's scripts, and its row names the records, pins and
  periods in which it is nonzero, from the referee's kernel-mode landing, or names the build step at which it is landed.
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
- **zeroes `RHO`** (`0x10000`, `n^2 x 16` bytes), **`VEC`** (`0x3000`, `n x 16`) and **`OUT`** (`0x50000`, `n^2 x 16`)
  (lines 176 to 178);
- sets `block_ok <- 1`, `state_ok <- 0`, `out_ok <- 0`.

So a second `sxr_block` destroys the state. Re-entering it would need the host to carry the kernel's own `RHO` back in after each
`sxr_block`. The device runner can move the bytes (it copies the whole `RHO` region to the host to digest it, `sxr.cu` lines 115
and 150, and `OP_RHOSET` writes a full `RHO`, line 126), but amendment 2's rule forbids it: every `RHO` the host writes is the
referee's, made in platform mode (`SPEC_S1X_AMEND2.md`, line 45), and a `RHO` carried back from the kernel is not. `B_q` would
also be rebuilt `2L` times a beat for nothing. The smallest export that does what the referee does is one that writes only what
`sxr_block` stores for the axis.

## 1. The export, `sxr_axis(n0: f64, n1: f64, n2: f64) -> i32`

**Instrument:** `Block`'s fields `n_axis` and `sn` set in place (`moving_read.rs`; `s_n` has no buffer on lane R, it is
`pauli_dot(n)` formed where it is used from the header, amendment 2, section 3).

**On acceptance it writes exactly:** the header's f64 at 40, 48, 56 (`n0`, `n1`, `n2`, the bits handed in), and `out_ok <- 0`
(`OUT` was formed under the previous axis; `sxr_fid_out` is then refused until the next `sxr_deriv`, as after `sxr_read`). It
writes nothing else: not `RHO`, `VEC`, `BQ`, `PHI`, `OUT`, `SUBS`, `T1`, `T2`, `L`, `nq`, `n`, `place`, `block_ok` or `state_ok`.
Returns `1`.

**Refused**, in this order, before anything is written: `block_ok = 0` (before an `sxr_block`); any of `n0`, `n1`, `n2` not
finite (the same test `sxr_block` applies to the axis, `$r_fin`, `x - x == 0`; like `sxr_block`, no norm is checked). A refused
call writes nothing, adds 1 to `refusals_r` and returns `0`.

**Every later read uses it.** `sxr_read`, `sxr_deriv` (through `$r_sxs`, line 724), `sxr_branch` (line 782) and amendment 5's
`sxr_kread` (its step 2) read the axis from the header at each call through `$r_sn` (lines 347 to 351; line 346 is its comment),
so the read after an `sxr_axis` is the read with the new axis, and the walk (`BQ`) is untouched. XA1 gates `sxr_read`, XA6 gates
the other three (section 5).

## 2. The host's turned axis, as bits from the referee

The host never forms an axis. `pinr` stage `a` writes, per beat `t = 0, 1, ..., T - 1`, the three f64 bits of `n_t = turned(t)`,
in the referee's own operation order (`one_read1.rs`, `lane4_point`'s `turned`, Rodrigues; `pinr` re-implements it in
`holon-kernel-ref` term for term):
- `th = eps * (t as f64)`; `(sn, c) = th.sin_cos()` (Rust, platform);
- `wxn = [w1 n2 - w2 n1, w2 n0 - w0 n2, w0 n1 - w1 n0]` (each component two products and one difference, in that order, with
  `n = n0` the base axis);
- `wd = (w0 n0 + w1 n1) + w2 n2` (`dot3`, `held_reads.rs` line 59);
- `n_t[i] = (n0[i] * c + wxn[i] * sn) + (w[i] * wd) * (1.0 - c)`, summed left to right.

The same bits go to the kernel through `sxr_axis` and to the referee through `ApiR::sxr_axis` in both modes (`pauli_dot` is exact,
so the axis has no mode difference). At `eps = 0` the host writes `n0` itself.

**The plants' bits come from the same place.** `pinr` stage `a` also writes, marked as plant inputs and never read by a gate's
clean line, the bits of `turned(-t)` for `t = 0, ..., 63` (XA-P2) and of `turned(64)` (XA-P3, whose schedule is `turned(t + 1)`
and so needs one beat past the clean schedule).

**Campaign 131's own kernel runner** takes its axis bits from the Rust host in the same way (amendment 2, ruling 2), never from
Node's `Math.sin` or `Math.cos`.

**The beat's order:** `sxr_axis(n_t)`, then `sxr_read(0, sigma2_t, h)`, `sxr_walk()`, `sxr_fid()`; the axis is written before the
read of the beat it belongs to, as `lane4_point` writes it.

**The referee.** `holon-kernel-ref/src/walkr/`:
- `Block::set_axis(n)` sets `n_axis <- n` and `sn <- pauli_dot(n)`, in both modes (`Block::read` uses the cached `sn`, mod.rs
  lines 274, 298, 362, 408, so both are set).
- `ApiR::sxr_axis(n: [f64; 3]) -> i32` (`record.rs`): refused (`refusals += 1`, return `0`, nothing changed) if `block` is `None`
  or any component is not finite; else `block.set_axis(n)`, `out_ok <- false`, return `1`. `ApiR` owns the refusals and
  `out_ok` (`record.rs` lines 23 to 35, 154 to 158), so XA3's pins come from it, never from `Block`.
- `Call::Axis([f64; 3])` and `Call::PinAx` join `record.rs`'s `Call`, `run` (lines 432 to 470), `pinr`'s JSON form
  (`["axis", b0, b1, b2]` with each f64 as its 16 hex digits, and `["pinax"]`) and the host op maps.
- `pinax` on the referee: `"0"` when `block` is `None` (as `PinBq`), else `n_axis`'s three f64 as 16 hex digits each.

**The kernel's host** (`gatea.mjs`): `pinax` is `"0"` when the header's `block_ok` (offset 28) is 0, else the 24 bytes at header
offset 40 as three f64 in hex.

**The device.** `sxr_axis` is translated from the fragment's text (amendment 2, ruling 5). Op numbers, appended after `OP_COS`
(18) so that no earlier device script moves: amendment 5's `OP_KREAD = 19` (its section 3 names the op and carries no number;
this file fixes it), `OP_AXIS = 20`, and the host op `OP_PINAX = 21`. `OP_AXIS` carries `f[0..2] = (n0, n1, n2)`; it is one
launch phase in which the block's own thread stores three f64 and one i32 in its slot's header. Every instruction is a certified
row of the translator (`f64.store`, `i32.store`, `i32.load` at slot offsets, `f64` comparisons for `$r_fin`). `OP_PINAX` is a
host op: `sxr.cu`'s predicate at line 157 becomes `dev = !(c.op == OP_VEC || (c.op >= OP_PINRHO && c.op <= OP_PINVEC) ||
c.op == OP_PINAX)`, and its case reads `H32(s, 28)` and `W(s, 40, 3)` as `OP_PINBQ` does. The numeric maps (`xr6.mjs` line 64,
`dev_r6.mjs`) take `kread: 19, axis: 20, pinax: 21`.

## 3. Memory

No new page; `(memory 525 525)` unchanged; no scratch. The header layout of amendment 2, section 3, is unchanged.

## 4. Scripts (`engine/kernel/gate_s1x/gatea.mjs`; `pinr.rs` stage `"a"`; pins `pinsra.json`, `pinsra.sha256`)

**Off every ONE-READ-1 staked point** (campaign 131 (ii): `L = 12`, V-C, place 0, `d = +3`, `h = 2/512`, `epsilon` in
`{1e-3, 1e-2}`, the turn about `(1, -1, 0)/sqrt 2`, the control about `(1, 1, -2)/sqrt 6` at `1e-2`, `T_b = 512`): `L = 9`, V-C,
place 1, plane `d = +1` (`sigma2 = 2 sigma` computed by the host in integers and checked against `Plane::sigma` at every call, as
amendment 5, section 4); `h = 3/512`; `T = 64` periods; `eps = 3e-3`; base axis `(1, 1, 1)/sqrt 3`. Two turn directions, neither
staked:
- `w_A = (1, 2, -3)/sqrt 14`, across the diagonal and symmetric in no two components (`wd` is `+0` in bits; `n1 = n2` in every bit
  at 1 of 64 beats, `t = 0` only);
- `w_B = (2, 1, 0)/sqrt 5`, off the diagonal's normal plane (`wd = 0.7745966692414834`), so the term `(w[i] wd)(1 - c)` is read.

Modes: the first three off the cone at `L = 9`, place 1, in index order. States: the three class states `psi_lc` (G4's,
`qi = r (2L/3)`), made by the referee in platform mode and entered by `sxr_vec` and `sxr_pure`. Records: 2 directions x 3 modes x
3 states = 18.

- **turn:** per record, 64 beats as in section 2; `pinrho` and `sxr_fid` after every period.
- **after the turn (XA6):** at period 40 of every turn record, after its `sxr_fid`: `sxr_deriv(0, sigma2_40)`, `pinout`; then
  `sxr_branch(1, sigma2_40, h)` on `VEC = psi_lc`, `pinvec`; then `VEC <- psi_lc` again by the host before period 41. Once per
  direction, at period 40 of the first record, `sxr_kread` (amendment 5's arguments, at `sigma2_40`) and `pinrho`, on a copy of the
  record's state that the rest of the record does not read.
- **eps = 0, two paths:** the same records with `sxr_axis(n0)` written every beat, and with no `sxr_axis` call at all; the period
  40 calls above on both.
- **refuse:** `sxr_axis(0, 0, 1)` before `sxr_subs` and `sxr_block`, then `pinax`; then V-C, `sxr_block(9, (0.7, 1.9, 2.3), 1,
  (0, 0.6, 0.8))`, a block vector by `sxr_pure`; `sxr_axis` with `n1 = NaN`, with `n2 = +inf`, with `n0 = -inf` (the other two
  components from `(0.6, 0, 0.8)`), each followed by `pinax`; `sxr_read(0, 6, h)`, `pinrho`; `sxr_deriv(0, 6)`, `sxr_axis(0.6, 0,
  0.8)`, `sxr_fid_out()`. Every return, `refusals_r` after each call, and every pin is pinned.
- **record:** every earlier lane R script, unedited.

## 5. Gates (every bar EXACT, derived: the kernel, the referee and the device perform the same operations on the same bits)

- **XA0 the earlier pins.** Every earlier pin and table file (XR4's 17, `pinsr.json`, amendment 5's `pinsrk.json`,
  `d5_table_s1x_r.wat`) regenerates byte-identical and none is edited in git. Every earlier `.sha256` (`pins1r`, `pins2`, `pins3`,
  `pins3p`, `pins4`, `pinsl1`, `pinsx`, `pinsrk`) lists `kernel.wasm`, which a new export changes; those `kernel.wasm` lines are
  skipped, as `xr4.sh` line 16 skips them, and every other line holds. Stage `a` runs only when named and writes `pinsra.json` and
  `pinsra.sha256` (`pinsra.json`, `kernel.wasm`). **The pins of this file depend on amendment 5's:** `pinsra.json` is made by the
  `pinr` and `kernel.wasm` of amendment 5's certified step with this file's additions, and its `sxr_kread` line exists only there.
  XA0 fails if any earlier file differs in one byte.
- **XA1 bits over the periods.** Every `pinrho` and every fidelity of the turn script, at every period of all 18 records, from the
  kernel equals the referee's in kernel mode; the axis bits are the referee's `turned`. EXACT.
- **XA2 the identity at `eps = 0`.** On the kernel, the path with `sxr_axis(n0)` every beat equals the path with no `sxr_axis`, in
  every `pinrho`, fidelity and period-40 pin. EXACT. (The axis written is the axis already held, and `sxr_axis` writes nothing else
  that a read, walk, derivative, branch or fidelity uses.)
- **XA3 refusals.** Every line of the refuse script equals its pin from `ApiR`: the four refused `sxr_axis` return `0` and add 1
  each to `refusals_r`; `pinax` is `"0"` before the block and `(0, 0.6, 0.8)`'s bits after each refused call; the `pinrho` after
  the read equals the referee's; `sxr_fid_out` after `sxr_deriv, sxr_axis` returns `-1.0` and adds 1. The earlier refuse scripts
  unchanged. EXACT.
- **XA4 the device.** Every pin of section 4 from the device equals the kernel's, bit for bit, `pinax` included; lane R's earlier
  device scripts (`xr6.mjs`, `dev_r6.mjs`) rerun on the new `sxr_leaves.cuh` (`translate.mjs` regenerates it with the root
  `sxr_axis` added) and equal their pins; and the PTX build gate (amendment 3): every f64 operation `.rn`, no `fma` or `mad`, the
  count printed. GPU runs through `engine/kernel/gate_s1x/gpu_run.sh bit`, within
  `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`, refused to start if `nvidia-smi` lists another compute process or the
  card is above 75 C, stopped at 83 C.
- **XA5 regime.** No import, no `memory.grow`, `(memory 525 525)` before and after.
- **XA6 every later read takes the axis.** At period 40 of every turn record, the kernel's `pinout` after `sxr_deriv` and `pinvec`
  after `sxr_branch(1, ...)` equal the referee's in kernel mode; the `sxr_kread` line's `pinrho` equals the referee's. EXACT.

## 6. Plants (each a one-line change to a copy), with the landing

**Where the landings come from.** The referee in **kernel mode** (`walkr`, `ApiR`, the mode XA1, XA3 and XA6 compare in), on
`kernel/s1x-build` at `b360cf02` with `ApiR::sxr_axis` as section 2 specifies it, on section 4's 18 records and its refuse script
(`engine/kernel/s1x_amend6_prefreeze/a6_landings.rs`, output `a6_landings_kernel.txt`). A fragment plant is landed by the referee doing what the
planted copy does; a host plant by the referee taking the planted schedule. Each row's landing is the same on both directions
unless it says otherwise. A plant **fails** if its gate stays green; then the outcome is (d) (or (b) for XA-P6d). Three plants can
only be landed after the build; each row names the step of section 8 at which it is landed, before any gate is read.

| # | plant | must turn red | nonzero in (landing) |
|---|---|---|---|
| XA-P1 | the host skipping `sxr_axis` at beat 32 (the axis of beat 31 kept) | XA1 | `pinrho` from period 32 on, 9 of 9 records per direction; the fidelity in 3 of 9 |
| XA-P2 | the turn's sign reversed (`turned(-t)`, section 2's plant bits) | XA1 | `pinrho` from period 1 on (period 0's axis is `n0` either way), 9 of 9; the fidelity in 4 of 9 |
| XA-P3 | the beat index off by one (`turned(t + 1)` at beat `t`, section 2's plant bits) | XA1 | `pinrho` from period 0 on, 9 of 9; the fidelity in 3 of 9 |
| XA-P4 | a copy of the fragment whose `sxr_axis` zeroes `RHO` | XA2 and XA1 | `pinrho` from period 0 on, 9 of 9; the fidelity in 9 of 9 |
| XA-P5 | a copy of the fragment whose `sxr_axis` does not clear `out_ok` | XA3 | the refuse line `sxr_deriv, sxr_axis, sxr_fid_out`: `-5.341377093489437e-2` returned in place of `-1.0`, `refusals_r` 4 in place of 5 |
| XA-P6k | a copy of the fragment whose `sxr_axis` stores `n1` at 56 and `n2` at 48 | XA1 | `pinrho` from period 1 on (`n1 = n2` at `t = 0` only), 9 of 9 on each direction; the fidelity in 3 of 9 (`w_A`), 4 of 9 (`w_B`) |
| XA-P6d | the device's `OP_AXIS` storing `n1` at 56 and `n2` at 48 | XA4 | the same bits as XA-P6k (the device is compared with the kernel's pins); landed on the device at section 8's step 8 |
| XA-P7 | an import; a `memory.grow` in a dead function | XA5 | the module; landed at section 8's step 5 |
| XA-P8 | a copy of the fragment whose `sxr_axis` has the `$r_fin` test removed | XA3 | the NaN, `+inf`, `-inf` lines return `1` and `refusals_r` stays at 1 (in place of 2, 3, 4); `pinax` holds the non-finite bits; the next `pinrho` is `0d9a9b4efe6a2a25` in place of `f43b5338507f72e7` |
| XA-P9 | a copy of the fragment whose `sxr_axis` stores the axis before its checks | XA3 | returns and `refusals_r` unchanged; `pinax` after each refused line holds the refused bits; the next `pinrho` is `0d9a9b4efe6a2a25` in place of `f43b5338507f72e7` |
| XA-P10 | a copy of the fragment whose `sxr_deriv` forms `s_n` from the base axis `(1, 1, 1)/sqrt 3` in place of the header | XA6 | `pinout` at period 40 in 9 of 9 records per direction (`pinrho`, the fidelity and `pinvec` unchanged) |
| XA-P11 | a copy of the fragment whose `sxr_branch` forms `s_n` from the base axis | XA6 | `pinvec` at period 40 in 9 of 9 per direction (`pinout`, `pinrho` unchanged). `sxr_branch(0, ...)` does not move under this plant (0 of 9 on the first landing), so the script reads branch 1 |
| XA-P12 | a copy of the fragment whose `sxr_kread` forms `s_n` from the base axis | XA6 | landed on the referee in kernel mode at section 8's step 5, once amendment 5's `ApiR::sxr_kread` exists, off the staked point on section 4's `sxr_kread` line |

The `eps = 0` identity on the referee, kernel mode: the two paths are equal in every `pinrho`, fidelity, `pinout` and `pinvec` on
18 of 18 records. XA0 is its own plant: any earlier pin byte changed turns it red.

## 7. Outcomes (exactly one, read in this order, after the build step)

- **(d) not certified.** Any of XA0 to XA3, XA5 or XA6 red; or a plant of XA-P1 to XA-P5, XA-P6k or XA-P7 to XA-P12 missed; or
  lane R below (c). Campaign 131 (ii) is not read on lane R; ONE-READ-1's branch says so.
- **(b) certified, the device not.** Not (d); and XA4 red or not run (lane R's device lane not certified), or XA-P6d missed.
  Campaign 131 (ii) is read on the kernel.
- **(a) certified with the device.** Not (d) and not (b): XA4 run and green, and XA-P6d caught.

## 8. The build

One certified step, after amendment 5's build step is certified and after lane R's letter, so its outcome composes with both. In
order:
1. the referee: `Block::set_axis`, `ApiR::sxr_axis`, `Call::Axis`, `Call::PinAx`, `pinax`;
2. the fragment's `sxr_axis`;
3. `pinr` stage `a` (with section 2's plant bits) and `gatea.mjs`;
4. the plant copies: XA-P4, XA-P5, XA-P6k, XA-P7 to XA-P12 as fragment copies, XA-P1 to XA-P3 as host schedules;
5. the plants' run on the kernel and the referee, with XA-P7's module and XA-P12's referee landing taken here, before any gate
   is read;
6. XA0 to XA3, XA5, XA6 read;
7. the device's `OP_AXIS`, `OP_PINAX`, the regenerated `sxr_leaves.cuh`;
8. XA-P6d's run on the device, then XA4 read;
9. the letter.

Every job through
`~/.local/bin/grace-sched run --owner holon --kind "S1X-A6 <what>" --peak <GB> --priority low --timeout 3600 --wait 86400 -- <cmd>`,
one at a time, never detached; `--peak 2` for the Node gates, `--peak 4` for `pinr` stage `a`; `CARGO_TARGET_DIR` under
`/home/emoore/CIRISHolon/.claude/`.

## 9. Disclosure

Read while drafting, on `kernel/s1x-build` at `b360cf02` (read only): `engine/kernel/src/d1_blockx.wat` (`$sxr_block_s`,
`$sxr_pure_s`, `$sxr_rho_set_s`, `$r_sn`, the header comment), `engine/crates/holon-gpu/s1x/sxr.cu` (the host round, its opcodes
and the device-op predicate), `engine/kernel/gate_s1x/xr6.mjs` (the op map), `xr4.sh`, `holon-kernel-ref/src/walkr/mod.rs`
(`Block`) and `record.rs` (`ApiR`, `Call`, `run`), `SPEC_S1X_AMEND2.md` (sections 0, 2, 3, 5), `SPEC_S1X_AMEND5.md`. On
`omega/one-read1-run`: `one_read1.rs` `lane4_point`.

Computed for this amendment, on the referee only, off every staked point:
- the first draft's landings, platform mode, `one_read1 axis6`, committed at `7474adf9` on `omega/one-read1-run`
  (`axis6_landings.txt`), about `(0, 1, -1)/sqrt 2`. The review showed that direction gives `n1 = n2` in every bit at every beat,
  so its swap plant could not convict; it is replaced here. That direction was also the cyclic image of the staked `(1, -1, 0)/sqrt
  2`, at a point off by `L`, place, `d`, `h`, eps and periods; the new directions remove the question.
- this amendment's landings, kernel mode, `a6_landings.rs` (a scratch example built in a detached worktree of `b360cf02` into its own
  target directory, not committed), output `a6_landings_kernel.txt`: section 4's 18 records under every plant of section 6 that
  can be landed before the build, the `eps = 0` paths, and the refuse script with XA-P5, XA-P8 and XA-P9.

Nothing was built or run on the kernel or the device.
