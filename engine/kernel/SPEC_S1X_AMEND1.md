# SPEC_S1X, amendment 1: lane M's letter read on bits and plants, and the three readings the build had to choose

2026-12-07. **Written after the fact, and saying so.** Lane M was built and read in full before this file existed
(`S1X_RESULTS.md`, commits `7d046385` to `e2aeb677` on `kernel/s1x-build`). This amendment changes how one gate is weighed
and states three readings the build made where the frozen text was silent or could not be met as written. Each reading is
given below with what had been seen when it was chosen. `SPEC_S1X.md` (frozen at `10ac1d5f`) stands in every line this file
does not replace. This file has had no adversarial reader.

misfits: M-PLANT-OBS, M-PLANT-SECTOR. This amendment adds no gate, bar, threshold or plant. It changes the weight of one gate
(XG5) and writes three readings that the build already applied. It runs nothing. The two plants it names were each read on the
carrier of record (M-PLANT-OBS):
- XP21 on XG5's own step 5 record. Its carrier is nonzero in the sector the plant acts on: the device passes' rate and the
  saturation read's rates.
- Plant 70 on fn 22's own trains at the drawn points. Its carrier is nonzero in the sector the plant acts on: at `N >= 2` the
  first-order phasor sum at `T/4` is nonzero (M-PLANT-SECTOR).

witness: none (a kernel contract: its gates compare bits and numbers produced by the kernel, the referee and the device lane; no
Lean statement is cited or needed)

## 1. The ruling: XG5 is reported and decides no letter

**The research lead's ruling, 2026-12-07:** "all holds lifted, forget performance targets". The same ruling is applied to L2 in
`SPEC_L2_AMEND2.md` on `origin/kernel/l2-build`, section 2 (b).

**Replaced.** In section 9, the line "**(b) certified with the device, speed owed.** Not (d) or (c), and XG5's staked bar
missed, or "does not scale", or XP21 missed." and the condition "every gate green" of (a) are replaced by:

> **XG5, its saturation read and its plant XP21 are run when the machine allows and reported as they read. They decide no
> letter.** Lane M's letter is read on the bit gates and the plants alone: (d) as written; (c) as written; **(a) where neither
> (d) nor (c) holds.** Every use of the lane that section 9 ties to (a) follows from that (a). Among them: DRIFT-1's mode arms,
> which keep a Rust instrument, may move to the kernel by an amendment to that campaign.

**XG5 as it was read.** Recorded, not deciding:
- *Not read cleanly.* This card sets its slowdown flag near 70 C under any load. The figure taken under that flag is **5.30**,
  a lower bound on the card's unthrottled ratio. It is the device median `1.067e8` against the instrument median `2.014e7`
  beats a second, on 16 threads, over five alternations of ten-second passes (`s1x_runs/step5_xg5.txt`).
- *The flagged attempts.* A clean read was tried under the lead's thermal rule (`s1x_runs/step8_xg5_rerun_stopped.txt`). At one
  record in flight the eight attempts peaked at 72, 73, 74, 74, 73, 73, 72 and 71 C. The first seven set `0x24` (software power
  cap and software thermal slowdown); the eighth came clean. At two records the first attempt flagged at a 70 C peak and the
  second came clean. The ten-second full-load passes of the staked read were not attempted again.
- *The saturation read (step 5, under the flag).* Throughput doubles with the records in flight up to 8,192, then two doublings
  add under 5 %: `1.09e8` beats a second, 2,301 times one record's. The lane scales.
- *Printed beside.* fn 11 at `tau = 64`: 7.50. At DRIFT-1's own 1,044 records: 0.71. One WebAssembly thread against one
  instrument thread: 0.99.
- *XP21* is caught on the step 5 record (`s1x_runs/step8_xp21.txt`).

**Open work, named.** The ratio's gap from the contract's expected 12 to 43 is the quaternion product. The kernel uses the
general 28-operation `mul` everywhere. Section 0's arithmetic assumed the 12-operation product of a turn, which has two
structural zeros. Leaving those operations out is allowed (section 1, L1's rule) only where every exported value keeps its bits,
the sign of a zero included. The proof of that for `beat_grad`'s prefix, suffix and term products, read with XG1 and XG6 on the
changed build, is the owed task. It changes no letter.

## 2. The three readings

**(a) NaN outputs, compared by class.**
- *Replaced.* In section 8, XG1, XG2 (a) and XG6 read "equals ... bit for bit" and "the same bits". Each is read as: equal bits,
  except that an output that is NaN on both sides is equal whatever its bits. A NaN on one side only is red.
- *Why.* Section 10 says NaN results are outside every bit comparison, but says it only in step 1's text. `SPEC.md` section 2
  says no routine may return or store a NaN. Section 2 of this contract lists no refusal for an output that is NaN.
- *What was seen when this was chosen (step 2).* On the edge script's `k = 0` (and wherever `|u| = 0` or `s = 0`), the bound
  instrument functions themselves return NaN: 324 NaN outputs over the 13 functions. At `k = 0`, fn 9 gives NaN of sign bit 1 in
  the frozen crate and sign bit 0 in the referee, from the same source compiled in two crates.
- *Stored, not refused.* The kernel stores what the bound order computes, NaN included. This is a departure from `SPEC.md`
  section 2 for this tier's outputs only, and it is disclosed. Refusing such records instead would need its own amendment and a
  new refuse pin.

**(b) The first-order G-SHIFT clauses read at long wave.**
- *Replaced.* In XG2 (e), G-SHIFT (a), the two clauses "at a strength of 0.01, `|O0 - eps v_a^2|` at most `2 eps^2`" and "the
  sign of `O0` is the sign of `eps` where `v_a^2 > 0.01`" are read at 64 drawn points with `|k|` drawn uniformly in
  `[0.01, 0.05]`, a uniform direction and `a = floor(3 g)`, at `eps = +0.01` and `-0.01`. That is the continuum regime DRIFT-2
  amendment 2 reads. The clause "on a momentum with `v_a^2 = 1`, `O0 = eps` to `1e-12`" is read at `k = 0.3 e_a`, so that
  `omega (1 + |eps|)` stays below pi. The phase-rate clause (fn 21 against fn 20 to `1e-9`) is read at points drawn over the
  whole zone, as written.
- *Why.* `eps v_a^2` is the first-order shift only where `k_a d_a omega / omega = v_a^2`, which holds at long wave.
- *What was seen when this was chosen (step 7).* The first read used points drawn over the whole zone. There the
  `2 eps^2` clause read 315.9 times its bar, the sign differed at 54 of 102 reads, and the on-axis clause at `0.7 e_a` missed by
  `0.208`, because `omega (1 + 0.6)` passes pi and wraps. That read was printed and is superseded by this reading. Under the
  reading: `0.072` of the bar; 0 of 118 signs differ; `2.1e-16` on the axis.

**(c) G-TRAIN (b)'s residual from the exact first-order couplings.**
- *Replaced.* In XG2 (e), "G-TRAIN (b): at a strength of `0.01`, fn 22's amplitude against the host's first-order phasor within
  the amendment's residual" is read with the residual `1.3 (sum_j |c_j|)^2 / 2` in place of `1.3 M2 N^2 eps^2/2`. Here `c_j` is
  boundary `j`'s exact coupling `<u_-(after) | u_+(before)>`, from fn 9 at the two strengths. The phasor is
  `sum_j (+ to + overlaps and e^{-i omega Delta} phases before j) c_j (- to - overlaps and e^{+i omega Delta} phases after j)`. It
  uses the walk's own `omega` in each interval (fn 20) at the staked whole-beat spacing `Delta = round(T/4)`. Points: 64 drawn,
  `N = 1, 2, 4, 8`, both modes.
- *Why.* DRIFT-2's `M2` is the second-order element its own engine prints per pattern. No S1X function computes it. The bound
  is the same Dyson bound, with the first-order couplings that `M2 eps` stands for.
- *What was seen when this was chosen (step 8, before any G-TRAIN read).* Nothing of G-TRAIN had been read. After the choice:
  worst 0.059 of the residual. Plant 70 reads 45,033 times the residual and is caught.

## 3. What does not change

No function, record layout, offset, export, script, operation order, bar of XG1 to XG4 or XG6, plant or build step. The kernel,
the referee and the device lane are unchanged by this file. The pins (`pinsx.json`) are unchanged.

## 4. Disclosure: what was seen when this was written

Every gate, plant and figure of `S1X_RESULTS.md`, steps 1 to 8, and the stopped XG5 rerun. Lane M's letter under section 9 as
frozen was (b). No campaign value was read on the kernel beyond DRIFT-1 part 1's banked record, reproduced as XG3(1) requires.
