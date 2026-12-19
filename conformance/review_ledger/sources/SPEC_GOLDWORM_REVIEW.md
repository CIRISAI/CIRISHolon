<!-- Recovered 2026-12-09 from the transcript of subagent agoldworm-review-fcf11d34423d6250 (session 4066a70d): its final report at 2026-12-08T18:37:16Z. Text verbatim. -->
**Verdict: FREEZE AFTER FIXES.** Every fix below is a change to the text and fits in one pass. Nothing in the spec's design has to be undone.

## What I checked and found correct

I recomputed these and they hold:
- **Hash numbers:** the published vector `0xE220A8397B1DCDAF`, `0x6E789E6AA1B965F4`. The three units of section 19 (atoms and signs). GWP1 changes 36,782 of 36,864 terms (82 unchanged). GWP4 has 18,374 negative terms.
- **Constants:** all 15 f32 bit patterns, including `SC` = `0x3E13CD3A`. The f32 values of `floor(XLO·LOG2E + 0.5)` and `floor(XHI·LOG2E + 0.5)` are −126 and 128.
- **Memory:**
  - Every offset in section 5 fits. The SCRATCH sub-layout ends at 0x2400. STATES takes 0x2700 of its 0x2800. KC and VC are 0x120000 each. The largest core is 0x574E00, inside the 0x580000 slot.
  - The core's end, 0x4B24E00, is below 0x4B60000. `$HEADGW` = 1078 × 65,536 = 0x4360000.
  - Core sizes are 1,430,400, 1,209,216, 1,098,624 and 1,158,912 floats, and the five-part breakdown sums correctly. The cache is 36 pages; 125 of the 128 pages are used.
  - The joined module is 75.4 MiB with 64,330 pages spare. The standalone build is 8.26 MB. 1,024 device slots take 2.3 GiB.
  - The Qwen line: 45,917, 289, 1,536 and 47,742 pages, 48,948 beside the kernel; and 3,440,640 floats, 30,002, 31,827 and 33,033 pages.
- **Provenance:** the diff from `ab9fe183` to `d60123e7` is exactly the six `fn` → `pub fn` lines. The sha256 and blob of `lib.rs` and of `ABG1_AMENDMENT_1.md` match section 2.
- **Layer norm as the read:** it gives lib.rs's bits.
  - `1·f_i` is exact (subnormals, ±0 and inf included), and the sum starts from `+0.0` as `m += a` does.
  - `a·a` comes to exactly 192.0, and `1·m = m`. `across_i` is lib.rs's `x_i − m`, and both the variance and the output use those same bits.
- **Order:** the forward pass of section 4 follows `Engine::step` line by line. K and V are appended before the scores, `z` accumulates inside the exp loop, the weighted sum is `(e_t/z)·V`, the first code term is taken as it stands, and GELU and tanh associate as lib.rs does.

## Must-fix

**M1. Section 3 (EXP) and section 6: inside a step, `$exp_f32` must not "refuse" a NaN.**
- **Defect.** Section 6's refusal returns `+0.0`. Inside `gw_step` that stops a NaN from spreading where lib.rs's `exp_(NaN)` spreads it.
- **Example.** A finite core whose K row overflows gives one `K_p` entry equal to `inf + (−inf)` = NaN, while V stays finite. lib.rs then has `s_p` NaN, `z` NaN, and every logit NaN, so it refuses at step p. The kernel gives `e_p = 0`, a finite `z`, and finite logits, so it does not refuse. GW5's "every producer refuses at the same step" breaks.
- **Conflict with SPEC.md.** SPEC.md section 2 says "No routine may return or store a NaN". GW stores NaN in KC, VC and SCRATCH during a step that ends refused.
- **Fix.**
  - The primitive returns `x` when `x != x`, before `i32.trunc_f32_s`. Refusing NaN belongs only to the `gw_exp`, `gw_tanh` and `gw_gelu` exports.
  - Add one sentence for the SPEC.md rule: "Within a step that ends refused (why 5), non-finite values may be held in SCRATCH, KC, VC and STATES. They are zeroed before the export returns, and no export returns or keeps one."

**M2. Section 6: "No export returns a NaN" is false for finite inputs.**
- **Defect.** `gw_gelu(−inf)` = `(0.5·−inf)·(1 + tanh(−inf))` = `−inf·0` = NaN. I computed this in an f32 emulation, and `−inf` is on the `gw-leaf` pin list. `gw_dot` on finite operands whose products overflow to `+inf` and `−inf` returns NaN. `gw_read` can write NaN in the same way.
- **Fix.** Each f32 export tests its result for NaN (and `gw_read` tests its `RD` outputs) and refuses with `why` 9. The referee's wrappers do the same. Move the `gw_gelu(−inf)` row from `gw-leaf` to `gw-refuse`.

**M3. Section 3 (the read) and section 5: the read has nowhere to put its axis or its output.**
- **Defect.** `$read_axis_f32(f, a, e, n)` takes `a` as a vector, but no region holds 192 floats of 1.0. The signature has no output pointers, and the norm's `out` has no buffer.
- **Fix.**
  - Change the signature to `$read_axis_f32(f, a, e, n, out, across)`.
  - Add `ONES` at `0xA800` (`0x300`, 192 × 1.0), written by `gw_core`.
  - Add `ROUT` at SCRATCH `0x2400` (192 floats) for the norm's `out`.
  - Add `ONES` to section 10's list of what the device launch writes. Otherwise `a·a = 0` on the device.

**M4. Section 15: the HSL entry fails `holonc`; it does not come out pending.**
These are blob reasons, so `holonc` answers fails:
- `regime_missing`: every `bound` certificate needs a `regime`.
- `check_unbacked`: `case_checked`, but no evidence item is a `run`.
- `view_without_consumer`: no reader reads `states`.

Fix:
- Add a `regime`: f32 under SPEC.md section 2, the named toolchains, and the cores S32, S16, S64, S32P on T1 to T4.
- Add a top-level `evidence` run item: `{run, inputs:[{digest,name}], printed}` for `gategw.mjs` and the GW3 line.
- Give `states` a verifier reader against `Gw::step_states` (evidence GW1), or drop the view.
- Use the exact-budget form `{quantity, agrees_with: "RATCHET trace_engine at d60123e7", over: "..."}`.
- Scope the codes reader to "on S32 and S32P".
- Add `plants: [{what, planted: 15, caught}]`.

**M5. Section 12: two gates have no plant that convicts them (GW-RD and GW0t).**
- **GW-RD.** GWP12 plants into the kernel's `$read_axis_f32`, but GW-RD runs only the referee (`read_axis` against `ln`, and `read_axis` against `read_vec`). GW-RD cannot turn red on it.
  - Fix: GWP12 is caught by GW1 (`gw-read`, `gw-logits`).
  - Add GWP12r, the same normalisation in a copy of the referee's `read_axis`, caught by GW-RD (against `ln`).
- **GW0t.** It has no plant at all. Add GWP14: a copy of the amended translator whose default mode emits one changed row (for example `f64.add` as `__dadd_rz`). GW0t then shows a `.cuh` whose sha256 differs.

**M6. Section 13: outcome (a) cannot be reached as written.**
- **Defect.** GW3 includes `gw-fit`, which waits on GEN-1, and RATCHET's posted `S32`/`T2` digest, which Holon does not control. Yet (a) needs "every gate green", and the letter is given at step 4.
- **Fix.** Split GW3 into three lines:
  - GW3: the six producers on the four synthetic cores. This line carries the letter.
  - GW3f: `gw-fit`, read at step 5.
  - GW3x: RATCHET's posted digest, read at step 7.

  For each later line, state the one consequence if it is red; for example, the letter drops to (d) and nothing more ships.

**M7. The header (M-CONTROL-CANNOT-FAIL) and GWP3 and GWP12: "before the freeze" cannot happen.**
- **Defect.** The referee that prints the plant counts is written at step 1, after the freeze at step 0. "Kernel mode" is SPEC_S1X's term for the referee's second mode, and GW's referee has only one mode, because lib.rs's leaves are the kernel's.
- **Fix.** Write "printed and committed with step 1's referee, before the gate that reads it first runs". Drop "kernel mode".

**M8. Section 14, opening sentence: it overclaims.**
- **Defect.** "The kernel's primitives that the walk is measured with are the ones the hosted model runs on" is false by section 3's own table. GW runs new f32 primitives at width 192. The walk's primitives are `$ts_read`, `$sxr_kread_s` and `$a_exp`, all f64, and section 3 says `$a_exp`'s bits are not lib.rs's.
- **Fix.** "The hosted model runs on the same read formula (`Read.lean`'s `read`), the same ordered-sum rule and the same numerics regime, at f32 and width 192. The walk's instances are f64, at width 3 and on density matrices."

**M9. Section 1 ("where it does not fit"): calling the centring "the read" is wrong as mathematics.**
- **Defect.** "The centring is the read (`R_1(0)`, exactly)" does not hold. `R_n(0) f = n(n·f)` is the mean vector. The centring, `I − nnᵀ`, is not equal to `e I + (1−e) nnᵀ` for any `e`.
- **Fix.** "The mean is the read `R_{1/√192}(0)`, exactly. The centring is what that read takes off, its across part (section 3)."
  - Write the axis as the unit vector `1/√192` wherever `R_1` appears, or define `R_1` once as "the read about the axis along `1`".

## Should-fix

**S1. Sections 5 and 17, step 3: the join.**
- The tip `61b5b149` still has `(memory 525 525)`, and `kernel/ts-build` is not an ancestor of it. Memory 950 exists only after amendment 7's step 2 merges TS. Require GW's step-3 merge to come from a `ripples-lanes` commit after that join.
- Name GW4's lanes: M, R (with amendments 5 and 6), TS (TSG1), C and D.
- Amendment 7 adds the translator flag `--slot-base`. `--gw` must be refused with it too, and GW0t must cover XC0t's root lists for lanes C and D.

**S2. GW2: one clause tests a function against itself.**
"`Engine::trace`'s codes against `gw-codes`" compares the imported `Engine::trace` with itself, because the referee's `gw_code` is that function. Drop the clause; the codes are certified by GW1.

**S3. Section 3, item 2: `$osum_dot_f32(a, b, n)` has no stride.**
Attention's weighted sum reads VC at a stride of 192 floats, and `z` is a plain sum. Either add strides, `$osum_dot_f32(a, sa, b, sb, n)`, or bind those two sums as inline loops in `t` order.

**S4. Section 9, T4.**
- T4 is 200 steps (51,200 logits), not 256 steps and 65,536 logits.
- "Its second half equals a fresh run" is checked by no gate. Put it in GW1 and GW3: the last 100 steps of the T4 file equal the first 100 steps of the T1 file.
- The device launch needs a reset point for T4.

**S5. GW5: how each producer's refusal step is read.**
- R-N, R-W and `Engine::step` give no refusal. For them, read the first step with a non-finite logit.
- For `Gw`, H-W, H-S and H-G, read the step whose call returned 0 with `why` 5.
- Name the overflow core and sequence, for example S32 with all of `wte` row 65 set to `3e38`, on T1. That gives `m = inf`, then `across = −inf`, then `r = 0`, then NaN, so the refusal is at step 65.

**S6. Section 2 and the misfit line M-PROVENANCE-OVERREACH: RATCHET files are not all pinned.**
- Fill in the empty blob ids: `Cargo.toml` `a8718bd5…`, `trace.rs` `d5781f80…`, `wasm_vs_native.mjs` `8844393e…`.
- `Cargo.toml` is not in `PREREG_ABG1.sha256`. Only `trace.rs`, `wasm_vs_native.mjs` and the old `lib.rs` digest are. Correct the sentence.
- Pin the other RATCHET files cited:
  - `experiments/kindscope/PATH1_RESULTS.md`, blob `b619ab2f`.
  - `experiments/phone_engine/src/lib.rs`, blob `69acbff1`.
  - `OBJECT_DESIGN.md`, whose path is `experiments/kindscope/OBJECT_DESIGN.md`.

**S7. GW0: check what R-N and R-W are built from.**
GW0 should also check the scratch archive's `lib.rs` and `Cargo.toml` against section 2, because GWP10 is convicted only through R-N being untouched. Name the RATCHET git directory GW0 takes the diff from.

**S8. Section 1 and section 14: how PATH-1 is quoted.**
"Attention is where the bytes die" and "section 1's finding" go beyond PATH-1. PATH-1 gives three reasons A1 missed: attention read in full, the predicted path's 80th-percentile width of 0.6, and heads at 13 of 24. It was measured on GoldWorm v6, the dense processor. Quote its sentence, and call "attention is a travel, then a read" the contract's designation (decision 10), not a finding.

**S9. Section 3 (ii), section 9 `gw-leaf`, section 16: replace "about 88.376" with the exact threshold.**
`0x42B0C0A6` (88.37627) is the smallest f32 with `k = 128`; the float just below it gives 127. Pin it and its neighbours.

**S10. Section 0 and section 1: the contract's wording.**
- There are 6 tiers but 12 writes.
- The value is a readout of LN of the sum, not the sum itself.
- `(p, 6, *)` names a layer 6 that does not exist.

Fix: "a tier writes one or more times, in order; the value is the sum or a stated readout of it".

**S11. Section 9: how the draws become inputs.**
State how the `GWPINS01` u64 values become f32 values in [−100, 100], and how `n`, `e` and the axes are drawn. Better: write the drawn inputs to a pinned file that every producer reads.

**S12. GWP11 is not a concrete plant.**
"`tb` read from the slot, which holds a stale address" names no single change. Replace it with "the core-table test `d < 4 len` dropped", caught by GW6's `d = 4 len` line, or with "the launch passes `tb + 1`", caught by `gw-logits`.

**S13. Section 9: say how independent the six producers are.**
- There are two source texts. `lib.rs` is built four times: R-N, R-W, H-R and RATCHET's posting. The WAT is built three times: H-W, H-S and H-G.
- `Gw::step_states` is a third text, covering only the composition.
- RATCHET's posting is independent in session; state whether it shares the host and toolchain.

**S14. Section 14, "a share read between reads": consecutive states do not give the writes' bits.**
- In f32, `(x + w) − x` is not `w`, and the difference is not formed by `$osum_dot_f32`.
- If a later stake needs the writes, name the export it would add by amendment (`gw_write(w)`).

**S15. Section 6: the list of allowed instructions is incomplete.**
Add `i32.load` and `i32.store` (the header and OFFS), and local and global access. The `byte > 255` test must be unsigned (`i32.gt_u`).

**S16. Section 1, the ladder's table.**
It describes the ladder after D1 to D7. `first.rs` today uses the 81-bit word (`MASK81`, lines 157 to 190). Label the table "the ladder's instance under D1–D7, to be written", not as its current code. It also cites uncommitted files.

## Notes

- **N1.** The Qwen line leaves out DeltaNet's conv window: 18 × 3 × 6,144 = 331,776 floats, 21 pages. With it the totals are 47,763 pages, and 48,969 beside the kernel. Also, `phone_engine` allocates the recurrent and conv state for all 24 layers.
- **N2.** "The stored parts are 1,135,488 floats" leaves out the pools, which are also stored. Say "the stored maps".
- **N3.** GW-RD's "every `gw-state` input to a norm" should say every step, on S32 and S64, T2: 13 states × 256 steps × 2 cores.
- **N4.** The standalone `gw.wasm` needs its own memory fragment, which exports `memory`.
- **N5.** The only hedge word in the spec is "about" in S9. "Near unit size" (synthetic cores) is a design aim, not a claim. A one-line printout from the referee of the GELU and softmax argument ranges would back it.
- **N6.** This checkout is 136 commits behind origin/main. I read everything from `origin/*` refs and RATCHET git objects. I touched no working tree and ran no fitted model.

My scratch arithmetic is in `/tmp/claude-1000/s/194484402520/scratchpad/gwreview/h.py` and `/tmp/claude-1000/s/194484402520/scratchpad/gwreview/leaf.py`.
