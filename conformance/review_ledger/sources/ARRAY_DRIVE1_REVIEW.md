<!-- Recovered 2026-12-09 from the session transcript of subagent aarray-review (session 4066a70d), five heredoc writes to open2/array_review/ARRAY_DRIVE1_REVIEW.md between 2026-12-07T00:01Z and 00:15Z; the original file and its scripts w.py, r.py, v.py, s.py were lost with open2/. Text verbatim. -->

# ARRAY-DRIVE-1 stake, adversarial review (V3 draft, read 2026-12-06)

**Verdict: not ready to freeze. 6 critical, 13 major, 13 minor.** The criticals are fixable in the text before the freeze, and none needs a GPU run. Two of them decide the result before any data exists. First, arm W is not a step of the walk. Second, the inherited front statistic makes NOWAVE certain whatever the chip does. After the fixes, the expected outcome (NOWAVE / NONE / CLEAN) is still the right stake.

Arithmetic is in `open2/array_review/w.py` (walk check) and `r.py` (null crossing rate, bar arithmetic). Nothing ran on the GPU.

## Critical

**C1. Arm W is not a legal step of the walk (item 1).** Take `slabFn`'s wall rule from `Drive.lean`: `(b-1,+) -> (b-2,-)` and `(a,-) -> (a+1,+)`. On a plain (hop-1) interior it clashes and leaves holes. With a=10, b=20: `(10,+)` and `(10,-)` both map to `(11,+)`, `(19,+)` and `(19,-)` both map to `(18,-)`, and `(9,-)` and `(20,+)` have no preimage (`w.py`; the same code returns no clash and no hole for hop 2). No theorem in `Drive.lean` says otherwise. The only wall theorem is `wall_breaks_translation`, and its docstring says the wall rule *is* the reflection ("reflected into the left sector"). So W is unmappable, like N. **Fix:**
- In the section 3 row for W, change the status to "not mappable". Strike "in the walk this is a legal step" from that row, from the note under the table, from the REFLECT expectation in section 10, and from Q1.
- Strike W's in-kind expectation ("no bulk speed change").
- Tell DRIFT-2 amendment 2 not to compute a reflection for this map. If a walk-side W is wanted, first define a hop-1 wall rule and prove in Lean that it is a bijection. A two-sided mirror box is one candidate. Then stake it.
- W stays as a medium control, read like N.

**C2. The inherited front statistic returns NOWAVE by construction (items 4, 5).** The read takes expC2's 10-sample window and fixed threshold of 0.3. expC2 sampled on the host at about a millisecond per round; this instrument samples on the device at microseconds per sample.
- On independent noise, a 10-sample Pearson r exceeds 0.3 in 17 to 20 % of windows (Student-t df 1.3: 0.174; Gaussian: 0.200). The median first crossing is 12 samples and the 90th percentile 42 (`r.py`).
- Each sensor's "front time" is therefore the first chance crossing, tens to hundreds of microseconds after onset, whatever the distance. Any real millisecond-scale front is hidden, and G-WAVE goes red because of the statistic, not the chip.
- A fixed threshold also orders sensors by how strongly each couples to a common mode (its SNR), not by when the signal arrives.

**Fix:**
- Set the window in time, not in samples, and freeze its length before P0.
- Give each sensor in each trial its own threshold, taken from its pre-pulse 2 s: the level whose false-crossing probability over the search window is at most 1 %, and require the crossing to hold for k consecutive windows (k fixed).
- Better: time the front by constant fraction, the first time the sensor's response reaches 50 % of its own step amplitude, so a gradient in coupling strength cannot pass for a delay.
- Add plant P-SNR: on C0 data, scale the response amplitude with SM index and add no delay. Expected: G-WAVE red.

**C3. The reference series is undefined (item 5).** R-SPEED correlates each sensor with "the mean of the source SMs' series". But SMs 0 to 3 run the source pulse, and section 5 says injector SMs carry no sensor, so there is no source series. If the source SMs did also run sensors, their series would mostly record their own load. **Fix:** use the source pulse's own on and off `%globaltimer` stamps as a known step. The front is each sensor's response latency to that step (see C2). This also removes C4's path through the reference.

**C4. The drive's own common mode can produce the walk's predicted sign (items 2, 5).** In arms S and N the 50 Hz square wave runs next to the inside sensors. Sensors 30 to 37 sit between 28/29 and 38 to 41. The drive puts correlated structure on those sensors, so the inside fit crosses threshold earlier, which reads as faster inside. That gives ΔL(S) > 0, the walk's in-kind expectation, from proximity alone. F8 does not control for this: its drive is far from the inside sensors. **Fix:**
- Apply C2 and C3. Each arm's own pre-pulse window then carries the drive, so the per-arm threshold absorbs it.
- Add plant P-DRIVE-CM: on C0 data labelled S, add a drive-locked square wave at the G-INJ amplitude to the sensors next to S's injectors, with no delay. Expected: SPEED-SAME and REFLECT-NONE.
- Record the source-pulse onset phase against the drive, and randomise it.

**C5. Under the expected outcome, the plants turn G-ALG red, which is B0 for the whole campaign (item 5).**
- P-DELAY plants a front "at the C0 outside speed", which does not exist if C0 has no front (the expected case).
- P-REFL-ALL and P-REFL-S plant an echo at `tau_echo`, which needs `v_out`, but they plant no front. REFLECT then fires NOWAVE, not the expected branch.
- P-BUILD needs `f0`, but NOFREQ is one of the expected outcomes, and then S-RES and S-OFF are never run.

**Fix:**
- Plant every front at a fixed speed and amplitude written into the stake (SM index per ms, in units of the pilot's noise).
- Give the P-REFL plants the same synthetic front.
- Run P-BUILD at a fixed synthetic `f0` (for example 15 Hz, exp117's top candidate), on CHAR-shaped C0 data with a phantom drive phase taken from the committed schedule, whatever the real `f0` turns out to be.

**C6. Interleaving is broken by voids and reruns (item 2).**
- Arms are interleaved trial by trial, yet the reservation, the G-GPU-IDLE void ("the whole arm is void … rerun from its first trial") and the clock-void reruns ("at the end of the arm's schedule") all treat an arm as one contiguous unit.
- A rerun arm runs at a different time and thermal state from C0, which is exactly what interleaving exists to prevent.
- A per-arm `reserve --minutes M` makes no sense for an arm whose trials are spread through the session.

**Fix:**
- Make the unit of reservation, void and rerun an interleaved block: one trial of each of C0, S, W, N, F4 and F8 in a seeded order. A void trial voids its block.
- Rerun the block in place with the next seeded order.
- Print the void count per block and cap it.
- Treat P0, CHAR, S-RES/S-OFF and the P-GPU-BUSY arms the same way, each with its own blocks.

## Major

**M1. Dose confound in the SPEED split (item 2).** S drives 8 SMs; W and N drive 4 each. "S moves, N does not" (SPEED-SLAB-ONLY) cannot tell "needs the walls" from "needs twice the power". F8 against F4 controls dose only far away. **Fix:** add arm S4, S's 8 SMs at half per-SM occupancy, power-matched to W, N and F4, and read the SLAB-ONLY against INTERIOR split on S4. Otherwise merge the two branches into one, SPEED-S-INTERIOR, and say that the dose confound remains.

**M2. The driven interior is not in the measured span (item 1).** The inside speed is fit on sensors 30 to 37 only. The interior injectors (38 to 41) sit beyond them, and injector SMs carry no sensors. A-BULK maps "every interior hop doubled" onto a drive placed outside the region whose speed is read. **Fix:** interleave the interior injectors with the inside sensors (for example injectors at 32, 36, 40, 44 with sensors between) and fit across the whole block. Otherwise rename the assumption A-BULK-ADJ ("a drive changes the speed of the region next to it") and say so in sections 0 and 10.

**M3. UNSPECIFIC cannot be reached on SPEED in the case it was written for (item 3).** L = ln(v_in/v_out) is a ratio. A shared-resource effect of the kind exp119 found (fixed excess eigenvalue, spread over the whole array) moves v_in and v_out alike and cancels in L. The far arms then give ΔL ≈ 0 and the line reads SPEED-SAME, not UNSPECIFIC. Section 12, item 4 ("predicts … UNSPECIFIC") is therefore wrong for SPEED. REFLECT's E is not a ratio, so UNSPECIFIC is reachable there. **Fix:** add a non-ratio read, Δ(outside slowness) per arm, and have UNSPECIFIC fire when F4 or F8 moves either L or outside slowness beyond its floor. Correct section 12, item 4.

**M4. Branches are missing for an undefined read (item 3).**
- L is undefined when the inside slope is ≤ 0, or when too few inside sensors cross.
- A red G-INJ leaves an arm unread, so branches that name that arm cannot be evaluated.

**Fix:**
- Read the slowness difference (slope) instead of the log ratio, since a slope is continuous through zero.
- After NOWAVE, add SPEED-NOREAD (fewer than m inside sensors cross in at least half the trials of any arm, with m fixed).
- Add SPEED-INJ and REFLECT-INJ (any of S, W, N, F4, F8 has a red G-INJ). Order: NOWAVE, INJ, NOREAD, UNSPECIFIC, and so on.

**M5. No control for multiple comparisons (item 4).** Each line has 5 arm contrasts, each at 95 %. Under the null, P(F4 or F8 moves) ≈ 0.10, which is a spurious UNSPECIFIC, and P(any of S, W, N moves) ≈ 0.14 (`r.py`; the contrasts are correlated through the shared C0). There are three lines. **Fix:** take the pilot floor at the 99th percentile, Bonferroni over the 5 contrasts (z = 2.58), or use Holm. State the family-wise rate per line (5 %).

**M6. The pilot cannot set the BUILD floor (item 4).**
- P0 runs before CHAR, so "the staked frequency" is not yet known when P0's floors are committed.
- P0 trials are about 4.1 s long. Sixteen windows of 8 cycles at 2·f0 take 12.8 s at f0 = 5 Hz.
- P0 has no drive phase for Rayleigh Z to lock to.
- The SPEED and REFLECT floors are undefined if P0 has no front.

**Fix:**
- Take the BUILD floor from CHAR's two captures at `f0` and at `f_off/2`, with a phantom drive phase from the committed schedule. Commit it alone after CHAR and before S-RES and S-OFF.
- State that a red G-WAVE in P0 sends SPEED and REFLECT to NOWAVE, and that their floors are then not computed.

**M7. The echo read overlaps the direct arrival (items 2, 5).** The 100 ms source pulse gives a cross-correlation lobe about ±100 ms wide. The extra round-trip lag `2(28 − s)/v_out` for s = 6 to 25 can be shorter than that, and the ±10 % window then reads the direct lobe. In driven arms, drive-locked correlation between the reference and the sensors adds to E. **Fix:** read only sensors whose extra round-trip lag exceeds the pulse length plus the window, and print how many qualify. Alternatively, run REFLECT trials with a short pulse (fixed before P0, for example 5 ms), or define E as the excess at `tau_echo` over a control lag mirrored about the direct peak. Use the known-step reference of C3.

**M8. The per-sample clock void rule will void every trial (Q4 text, section 4 item 5).** The ratio of `clock64` to `%globaltimer` over one sample is limited by the globaltimer's resolution, which is often about 1 µs on NVIDIA parts and is measured at G-SIM. On a sample of about 10 µs that is ±10 % per sample, so a 1 % per-sample rule fires on every trial. **Fix:** estimate the clock over fixed blocks (for example 10 ms) whose quantisation error is below 0.1 %, and apply the 1 % rule to the block estimates. Print the resolution and the block length.

**M9. G-CONF power matching cannot see the drive (item 2).**
- Power is polled "only between trials", when nothing is driving.
- A 5 % band on total board power (about 39 W with the sensors running, exp119) cannot see an injector-power mismatch of 50 % on 4 SMs.
- "The arms' mean clocks within 2 %" does not say whether C0 is included.

**Fix:**
- Read NVML's cumulative energy counter (`nvmlDeviceGetTotalEnergyConsumption`) before and after each trial, which gives exact mean trial power with no polling during the capture.
- Match the increment over C0, ΔP, within 5 % inside each matched group.
- Match clocks within the matched groups, and print the clock against C0.

**M10. G-SIM and the pairing of samples are undefined for free-running loops (item 5).** Each SM's sensor loop runs freely, so there are no "sampling rounds". The stake does not say how asynchronous samples are paired for a Pearson correlation. P-ORDER plants a read-order effect this instrument does not have. **Fix:**
- Bin every sensor onto a common `%globaltimer` grid of fixed width, stated before P0.
- Redefine G-SIM as: at least 99 % of grid bins hold a sample from every sensor.
- Redefine P-ORDER on a property this instrument does have: per-sensor sample phase within a bin, or the host's drain order of the ring buffer. Its expected branch stays G-WAVE red.

**M11. The SPEED branches ignore sign (items 3, 6).** SLAB-ONLY and INTERIOR fire with either sign. The GPU column predicts local slowing (ΔL < 0). The walk's "faster inside" needs a further assumption, not yet named: that a compute load maps to a longer hop rather than a shorter one. **Fix:** name A-SIGN in section 3. Split SLAB-ONLY and INTERIOR into + and − branches, and attribute − to the ordinary-GPU column in section 14.

**M12. Line BUILD has gaps (item 3).**
- If S-RES shows growth and lock while S-OFF shows only one of them, BUILD-RES needs "neither in S-OFF" and fails, BUILD-LOCK needs "without growth" and fails, and the line falls to NONE.
- BUILD-LOCK fires even when S-OFF also locks.
- The unit of the Rayleigh test is unspecified (16 inside sensors means 16 tests).
- exp117's 15 Hz and 30 Hz peaks are a harmonic pair, so 2·f0 can land on an existing peak of one driven periodicity.

**Fix:**
- Order the branches NOFREQ, BOTH, RES (S-RES growth and lock, and S-OFF not both; S-OFF's partial results printed), LOCK-RES (S-RES lock without growth, and no lock in S-OFF), LOCK-BOTH, NONE.
- Run Rayleigh on the complex amplitude averaged over the inside sensors, one value per trial.
- Estimate the spectrum on the common grid of M10.
- Add to the alias rule: reject `f0` if `2 f0` is itself a candidate peak.

**M13. Line ART has an unreachable clause and an unspecified split-half bar (item 3).**
- A non-null NOISE read already makes G-ALG red, which is B0 for the campaign, so ART-CAUGHT's NOISE clause can never fire.
- The split-half bar is unstated. Each half has 15 trials, so using the 30-trial bar costs power without saying so.
- ART "withdraws" a finding from another line, so two lines interact.

**Fix:**
- Drop NOISE from ART (G-ALG covers it).
- Take the split-half rule from P0 split into pseudo-halves of 15: each half must have the same sign and exceed that half-floor.
- Make the split-half test a branch inside each line (LINE-SPLIT, after INJ), and drop "withdrawn".

## Minor

- **m1. Inherited floors.** expC2 ran 10 trials, not 30, and its 0.4 spread is over (sensor, trial) values of d/t, so the per-trial √30 does not apply. expE2's 0.125 is the spread of Δ(mean off-diagonal ρ of a 10-sample window under a ramping matmul), a statistic from the k_eff layer, not E. Neither reading of 0.125 gives 0.125 as a bar on a difference: the SD reading gives 0.063 and the CI reading gives 0.177 (`r.py`). Since they govern nothing, label them "different statistic, different regime" or drop them.
- **m2. P-DELAY size.** P-DELAY is planted at ln 2, but the pilot floor is unknown. Plant at max(2 × the pilot floor, ln 2), and report ln 2 as sensitivity only.
- **m3. No plant tests UNSPECIFIC.** Add P-FAR: a delay planted on data labelled F8, expected SPEED-UNSPECIFIC.
- **m4. Drive timing.** Run the drive through the pre-settle, so that the DVFS onset falls outside the capture. The injector's off-phase should use `__nanosleep`, not a spin on `%globaltimer`, which is itself load.
- **m5. Concurrent-job detection.** Before the freeze, check that `nvmlDeviceGetProcessUtilization` is supported on this GeForce laptop part. If it is not, P-GPU-BUSY (b) is red and the campaign is B0. As a fallback, flag any 100 ms block whose median sample duration exceeds the trial's pre-pulse median by a factor set from P0.
- **m6. P-ALG ties.** With identical series all crossings tie and Spearman is undefined. State that NaN counts as red.
- **m7. "Far".** Whether F8 is far rests on A-ORDER, which G-WAVE does not test. State this in the section 3 row, or choose the far group by measured coupling in a separately staked injector characterisation.
- **m8. Section 0 wording.** "Nothing spent on momentum" should read "momentum conserved in each bulk; the walls take the difference" (`bulk_translation_invariant`, `wall_breaks_translation`). "A NO says that this chip does not" is stronger than the expected NOWAVE can carry: NOWAVE means not read. Separate NO (SAME or NONE with a live front) from NOWAVE in sections 0, 12 and 15.
- **m9. Two expected BUILD branches.** Section 12 expects BUILD-NONE "(or BUILD-NOFREQ)". Stake one.
- **m10. Section 14 fair count.** "Counted for both columns" is wrong for this table: the ordinary-GPU column predicts no front and no echo. A YES is content shared with wave physics in general, which is not a column here. Say that it gives the walk no credit over textbook wave physics, and that it is a miss for the ordinary-GPU column. Add that BUILD-RES is ordinary classical parametric resonance (Mathieu), which is also shared content.
- **m11. G-REF.** G-REF is green whenever the script runs to completion, so it can never go red. Call it a referee report, not a gate.
- **m12. Detrend.** A centred 1.0 s running mean taken over a 100 ms step leaves negative lobes on both sides of it. Use a causal mean, or exclude pulse ± 0.5 s from the mean.
- **m13. A-PARAM.** In the dictionary, A-PARAM should also carry "the medium has two bands at ±f0" (DRIFT-2's gap couples two bands). Without that, growth at f0 under a 2·f0 drive is ordinary parametric resonance with no counterpart of a gap.

## Item checklist

1. **Dictionary.** Fails on C1 (W) and M2 (A-BULK placement). A-SIGN is missing (M11), and A-PARAM needs widening (m13). The site, block, wall, distance and front rows are proper definitions, with their assumptions named.
2. **Arms and controls.** Fails on M1 (dose), M9 (power-matching method) and C6 (interleaving). Whether "far" is far rests on A-ORDER (m7). C4 is a proximity confound that F8 does not control.
3. **Branch tables.** SPEED and REFLECT are exhaustive and exclusive given defined reads, but M4 (undefined reads) and M11 (sign) apply. BUILD has gaps (M12). ART has an unreachable clause (M13). UNSPECIFIC on SPEED cannot be reached under exp119's model (M3). Its priority (checked before the near arms) is right.
4. **Bars and pilot.** The pilot split into pseudo-arms is the right method for SPEED and REFLECT. It still needs multiple-comparison control (M5), cannot set the BUILD floor (M6), and leaves the inherited floors mislabelled (m1).
5. **Artifact guards and plants.** C2, C3, C4, C5 and M10 apply. Missing plants: P-SNR, P-DRIVE-CM, P-FAR. Each plant can turn its gate red once C5 is fixed.
6. **Expected outcome and fair count.** NOWAVE / NONE / CLEAN is the right stake once C2 stops it from being certain by construction. The wording fixes are m8, m9 and m10.

## Addendum: the author's two calls, the clock-void rule, and layout L1 (on V3, 279 lines, unchanged since the review)

**A1. G-REF as a referee of instruments: PASS as a report, FAIL as a gate.** Running expC2 once, unmodified, keeps to the no-new-Python ruling and is honest about what it measures. But "green if it completes" can never go red on anything the campaign cares about, so it is not a gate. Its velocity (m/s, from an assumed 5 mm per index, sampled round-robin for 100 ms) and P0's speed (SM index per ms, placed, simultaneous) do not share units or a statistic. Printed side by side, a reader will compare them anyway. **Fix:**
- Move G-REF out of section 11 into section 8 as R-REF (printed, not a branch).
- Print it with the sentence "different units, different sensors, different statistic; not comparable as a number".
- Have no branch read it.
- Its own corner matmul makes it a heavy job, so it keeps its own reservation and G-GPU-IDLE, as written.

**A2. Pilot floors from 1000 splits of 60 into 30 and 30: the right scale, three gaps.** A split of 60 into 30 and 30 gives the half-to-half gap the variance of a 30-against-30 contrast, which is the variance of the real arm-against-C0 contrast. That part is right. The gaps:
- (a) **Multiple comparisons.** A 95th percentile per contrast with 5 contrasts per line gives about 0.10 to 0.14 family-wise (M5). Take the 99th percentile, or use Holm.
- (b) **Driven arms carry variance the pilot lacks.** That includes drive noise and carryover from the preceding interleaved driven trial. Calibrating on undriven C0-after-C0 trials understates the null spread of S against C0. Fix: a branch fires only if ΔL clears the pilot floor AND the within-campaign label permutation (arm against C0 trials, 1000 permutations, same quantile) also rejects. Both are fixed before the data. The permutation null uses the real driven trials.
- (c) **The splits overlap.** The 1000 splits are not independent draws: there are at most C(60,30)/2 distinct splits, and all reuse the same 60 trials. A 95th percentile from them is a permutation quantile of one 60-trial sample, so its own uncertainty is set by 60 trials, not by 1000. Print the bootstrap interval of the floor itself.

BUILD still cannot be floored from P0 (M6), and the floors are undefined if P0 has no front. State that a red G-WAVE in P0 means no SPEED or REFLECT floor and NOWAVE for both lines.

**A3. The clock-void rule selects trials on a variable the treatment changes: FAIL as written.**
1. **Post-treatment selection.** Driven arms draw more power, so they move the clock or the throttle state more often and void more. The trials kept in S are the ones where the drive did *not* move the clock: cooler, earlier, lower draw. The trials kept in C0 are nearly all of them. The kept sets differ in thermal state by construction. Worse, a clock or DVFS change is the ordinary-GPU column's own mechanism for any arm effect. Voiding on it removes the mediator from driven arms only, which can hide a real common-cause effect (an UNSPECIFIC turned into SAME) or leave behind a biased subset.
2. **A factor of 2 is both too loose and degenerate.** At 30 to 60 trials, 10 % against 20 % passes while still selecting. At low rates the ratio is undefined or unstable: 0 voids in C0 against 1 in S is an infinite ratio, so G-CONF goes red and the whole campaign is B0 on one chance trial.
3. **The throttle-reason test is fragile.** "Throttle reasons differ before and after" flips on a laptop for reasons unrelated to the trial, such as software power-cap bits and the thermal slowdown flag set by any warm period.
4. **The per-sample 1 % test cannot work** (M8: globaltimer quantisation). It has to run on blocks.
5. **Reruns go to the end of the schedule** (C6), and "more than 30 reruns" lets up to half of an arm's attempts be voided.

**Fix (all before the freeze):**
- Apply the clock rule to 10 ms block estimates.
- Report every line twice: as treated (all completed trials, voids included) and as kept (voids excluded). A non-null branch fires only if it holds in both. If they disagree, report SPEED-CLOCK or REFLECT-CLOCK, a branch placed after INJ that names the clock as the mediator. This turns the selection into a read instead of a hidden filter.
- Replace the factor-of-2 test with a difference test. Void rates in matched arms must differ by at most the 99 % binomial bound for their counts. A rate of zero is allowed.
- Use only the P-state and the clock in the void rule. Log the throttle bits and leave them out of it.
- P0 measures the void rate and commits it. If P0's void rate exceeds 10 %, the rule returns to the research lead before any driven arm.
- Rerun voided trials inside their interleaved block (C6).

**A4. Layout L1 and A-ORDER: named honestly, but tested by the wrong gate, and "far" rests on it.**
- A-ORDER is correctly labelled as an assumption. But G-WAVE cannot test it as written: a green G-WAVE also arises if coupling strength (SNR) varies with SM index, with no delay at all (C2). And if `%smid` interleaves GPCs, which is common on NVIDIA parts but unconfirmed for this one, then a contiguous index block is spread across every GPC. The walls are then not boundaries and F8 is not far (m7).
- Q6's search for a GPC map found no non-root readout, and the reasons given are correct: clusters need compute capability 9.0, this part is 8.9, and profiler counters are restricted.

There are two non-root inferences the ruling did not consider. Both are measurements, not readouts, so whether they count as "readable without root" is the research lead's call:
- (i) **Dispatch pattern.** One kernel launches one wave of blocks and records `%smid` against `blockIdx`. The hardware's dispatch order across GPCs shows up as a periodic stride in that map. This takes one short launch, is read-only, and is printed.
- (ii) **Coupling clusters from P0.** P0 already records all 76 SMs at once. Its SM-by-SM correlation matrix (surrogate-floored), clustered hierarchically under a criterion staked in advance (for example 6 or 7 clusters, each with a mean within-cluster ρ above twice the between-cluster ρ, z > 5 against the surrogates), is a measured coupling geometry.

**Fix:** stake a rule before the freeze. After P0, if (ii) passes its criterion, the layout is restaged so that the block is one cluster, the far group is the cluster least coupled to the source and block, and walls are the block's sensors most coupled outside it. The new layout is committed alone before any driven arm. If (ii) fails, L1 stands, with A-ORDER and "far" both named as assumptions. Either way, G-WAVE gets the SNR term of C2, so that an index gradient in coupling cannot pass as a front.

## Second read (V4, 356 lines, 2026-12-06)

**Verdict: not yet ready to freeze. 3 new critical findings, 4 addendum items missing, 6 new major findings.** Every C, M and m finding from the first read is fixed as asked (table below). What blocks the freeze is new and is in the material V4 added: the synthetic-front plants, the pool of trials the plants draw from, and the void-rate test in G-CONF. Each of the three criticals can send the campaign to B0 through G-ALG or G-CONF with no fault in the chip. New arithmetic: `v.py`.

### 1. First-read findings, one line each

| # | status |
|---|---|
| C1 | FIXED by ruling (W maps to W0; legal-step wording struck). Note: W0's bijectivity and "reproduces `slab_perm`'s images" are asserted by DRIFT-2 amendment 2's reviewer, not proved in Lean or checked here. Cite it as "defined in", not "proved". |
| C2 | FIXED (constant fraction at 50 % of each sensor's own step, held 3 bins; fallback thresholds). But see K1. |
| C3 | FIXED (the pulse's own stamps are the reference). |
| C4 | FIXED (seeded onset phase, per-arm pre-pulse baseline, P-DRIVE-CM). |
| C5 | Fixed in intent, broken in its numbers: see K1 and K2. |
| C6 | FIXED (the block is the unit of reservation, void and rerun). |
| M1 | FIXED (S4 matched through INJ-CAL). Gap: see N4. |
| M2 | FIXED (injectors at 32, 36, 40, 44; all 16 inside sensors fitted; the 24 SMs of the block add up). |
| M3 | FIXED (`Delta p_out`; section 12 item 4 corrected). |
| M4 | FIXED (paces as slopes; INJ and NOREAD branches). |
| M5 | FIXED (Bonferroni 99.29th and 99th percentiles per line). |
| M6 | Fixed in intent (BUILD floors from CHAR), broken in its numbers: see K2. |
| M7 | FIXED (derivative, mirrored window, lag condition, count printed). |
| M8 | FIXED (10 ms clock blocks, quantisation error below 0.1 %). |
| M9 | FIXED (energy counter, `Delta P` over C0). Add the energy counter to the support check made before the freeze, beside the per-process utilisation call. |
| M10 | FIXED (100 µs grid; G-SIM redefined; P-ORDER on drain order and bin phase). Gap: see N5. |
| M11 | FIXED (A-SIGN; `+` and `-` branches; section 14). |
| M12 | FIXED (branches complete and exclusive; one Rayleigh value per trial; harmonic-pair alias rule). |
| M13 | FIXED (ART dropped; a SPLIT branch in each line; NOISE under G-ALG). |
| m1 to m13 | all FIXED (checked each against section 17). |

### 2. Addendum items

- **A1 (G-REF as a report): DONE** (section 11a, "not a gate", decides nothing).
- **A2 (a): DONE** (Bonferroni).
- **A2 (b), the within-campaign label permutation: MISSING.** Section 9 floors on P0 only. Undriven C0-after-C0 trials lack the drive noise and the carryover from the preceding driven trial. **Fix:** in section 9, a contrast moves only if it clears the P0 floor AND the label permutation of the same arm's and C0's MAIN trials (2000 permutations, same Bonferroni percentile).
- **A2 (c), the floor's own interval: MISSING.** At the 99.29th percentile of 2000 overlapping splits of 60 trials, the floor rests on about 14 tail splits of one 60-trial sample. **Fix:** print a bootstrap interval of each floor (resample P0's trials, recompute the floor).
- **A3, the as-treated and kept double read with SPEED-CLOCK and REFLECT-CLOCK: MISSING.** It is partly superseded: voiding the whole block discards C0's trial alongside the driven one, so the kept arms stay balanced and time-matched. That removes most of the selection bias I raised. What remains is conditioning: the reads hold only for blocks in which no arm moved the clock, so any effect that runs through the clock (the ordinary-GPU mediator) is excluded by design. **Fix:** say so in section 15. Print the as-treated reads (voided blocks included), feeding no branch. Fire SPEED-CLOCK or REFLECT-CLOCK (after INJ) if the as-treated and kept reads disagree on the branch.
- **A3, the 99 % binomial void-rate bound: MISSING.** It was replaced by "within a factor of 2 once at least 10 voids". That rule is worse than before: see K3.
- **A3, P0 commits its void rate: MISSING.** See N2.
- **A4 (i), the `%smid` against `blockIdx` dispatch launch before the freeze: MISSING.** G-PLACE checks only for a readout. **Fix:** add the one read-only launch to G-PLACE and print the stride. This needs the research lead's ruling on whether an inference counts under Q6.
- **A4 (ii), the staked clustering of P0's SM-by-SM matrix, with restaging committed alone: MISSING.** **Fix:** stake the clustering criterion (cluster count, ratio of within- to between-cluster ρ, z against the surrogates) and the restaging rule, or record the research lead's ruling that L1 stands regardless. In both cases print P0's 76×76 matrix.

### 3. New critical findings

**K1. The synthetic front cannot be timed by the stake's own primary method, and the real step can hide it.**
- Constant-fraction timing needs `|A_i| > 5 sigma_i`. The synthetic front is planted at `3 sigma` of P0's trial-averaged pre-pulse noise, so every sensor's `t_i` is undefined. P-DELAY, P-REFL, P-FAR and P-DRIVE-CM then fire NOREAD instead of their committed branches, which turns G-ALG red: B0.
- σ is taken over P0's trial average (60 trials), while each plant arm averages 30, so the front is really about 2.1 σ of the plant arm.
- The plants are built on P0 trials, which carry the chip's real source-step response. If that response is a large instantaneous common mode (the expected case), constant fraction times the real step, and a 3σ synthetic delay on top of it is invisible.

**Fix:**
- Build plant trials from noise with no real step (see K2's pool).
- Plant at `10 sigma` of the plant arm's own trial-averaged noise, well above the 5σ gate.
- Keep a second plant at `6 sigma` for sensitivity only.
- Raise P-SNR's amplitude range to 6 σ to 30 σ. At 1 σ to 5 σ most of its sensors are undefined, and G-WAVE goes red because they are missing, not because the amplitude covariate worked.

**K2. The noise pool is too small for the plants and for the BUILD floors.**
- The plants label P0 trials as 7 MAIN arms of 30 (210 trials) from a pool of 60. The arms must share trials, so the noise is correlated across arms and `Delta` collapses toward the planted value. The plant floors (independent 30/30 splits) do not describe that.
- CHAR's 2 × 180 s gives 6 segments of 60 s. The BUILD floors need the 98.75th percentile of segment `g` and a phantom Rayleigh `Z` over 30 trials. P-BUILD needs 30 segments labelled S-RES and 30 labelled S-OFF. Six segments supply neither, so P-BUILD cannot be built, which turns G-ALG red: B0.

**Fix:**
- Add a no-drive, no-pulse noise phase NULL of N blocks, shaped like BUILD trials. A natural choice is 60 blocks of one 60 s trial, which gives ≥ 60 BUILD-shaped segments and, cut into 1.2 s pieces, ≥ 3000 front-shaped segments.
- Draw each plant arm's trials from it disjointly.
- Compute the BUILD floors and P-BUILD from it.
- Alternatively lengthen CHAR's captures enough to cover the same counts, and state them.

**K3. G-CONF's factor-of-2 void rule fires B0 by chance.** Under equal void rates in the matched group S4, W, N, F4, the rule "within a factor of 2 once at least 10 voids" is red with probability 0.79 at 10 voids, 0.67 at 20 and 0.40 at 40. For S and F8 it is 0.35 at 10 and 0.12 at 20 (`v.py`, multinomial). **Fix:** replace it with a homogeneity test of void causes within each matched group, red only at `p < 0.01` (exact multinomial or chi-square).

### 4. New major findings

- **N1. The 10-block cap against the block void.** A 7-trial MAIN block is void if any of its trials voids. At per-trial void rates of 1 / 3 / 5 %, the block void rates are 0.07 / 0.19 / 0.30, and the expected number of voided blocks behind 30 kept ones is 2.2 / 7.1 / 13.0. At 5 % per trial the cap of 10 stops MAIN, which is B0. The cap is also the same for P0 (10 blocks) as for MAIN (30), so P0 may void half its attempts. **Fix:** set the cap per phase as a fraction (for example at most 1/3 of the phase's kept blocks).
- **N2. P0's void rate decides feasibility and is not committed.** **Fix:** commit P0's per-trial void rate with its floors. If the projected MAIN block-void count exceeds the cap, the void rule returns to the research lead before INJ-CAL.
- **N3. CHAR's "device reset" needs root** (`nvidia-smi -r`), which ruling Q4 excludes. **Fix:** define the reset as ending the process and tearing down its CUDA context, with a stated idle time, or drop it.
- **N4. INJ-CAL may not reach 5 %.** S4's occupancy is the closest of five settings, but G-CONF demands `Delta P` within 5 %. If no setting lands within 5 %, G-CONF is red at MAIN: B0. **Fix:** interpolate the occupancy (linear in `Delta P`, between the two bracketing settings), commit it, and check it is within 5 % in INJ-CAL before MAIN. If it is not, the INJ-CAL check fails and returns to the research lead, rather than going to B0.
- **N5. The 100 µs grid needs a sample-length rule.** G-SIM asks for 99 % of bins to hold a sample from every one of about 70 sensors. That requires each sensor's sample duration to be well under `G` under load. **Fix:** fix the inner work unit so that the median sample duration is at most `G / 4` in P0, with the 99.9th percentile under `G`, and print both.
- **N6. A2 (b) and A3 above are folded into this verdict.** The label permutation and the CLOCK branch are the fixes for the remaining undriven-calibration and mediator conditioning.

### 5. The author's two calls

- **Plant floors from the pilot with the synthetic front added: SOUND in design.** The real floors do not exist under NOWAVE, so the plants need their own. They test the pipeline's logic at the plant floor, not the real floor's power, and section 13 should say so in one line. It fails in execution through K1 and K2.
- **The fixed numbers:**
  - `G = 100 us`: sound for a 2 ms electrical constant (20 bins), with N5's sample-length rule.
  - 3 bins held (300 µs): sound.
  - `5 sigma` to resolve a step: sound, but inconsistent with the 3σ synthetic front (K1).
  - NOREAD minimums 10/20 outside and 6/16 inside: sound. They sit below G-WAVE's 12/20 on P0, which is consistent.
  - 10-block void cap: unsound as one number for every phase (N1).
  - Synthetic front at 0.2 ms per SM index: sound (two bins per SM, about 4.4 ms across the outside-left sensors, inside the 100 ms window, with `Delta = 0.1` a clean halving).
  - Synthetic front at `3 sigma`: unsound (K1).

## Second read on V5 (377 lines; diffed against V4, so this supersedes the V4 second read above)

**Verdict: not yet ready to freeze.** V5 applies addendum A1 to A4 well, and the clock handling is now sound in structure. V5 applied only the addendum, so none of the V4-read findings except K3, N1 and N2 have been written in yet. Still open: two criticals (K1, K2) and four majors (N3, N4, N5, and the energy-counter support check from M9). The new coupling layout adds one critical and five majors.

### Addendum, as applied in V5

| item | status |
|---|---|
| A1, R-REF as a printout | DONE (section 8, with "not comparable as a number"; no branch reads it). |
| A2 (a) Bonferroni | DONE. |
| A2 (b) label permutation within the campaign | DONE (labels swapped within blocks, same percentile; carried to split halves and BUILD). |
| A2 (c) the floors' bootstrap intervals | DONE (P0 and CHAR). |
| A3, read as treated and as kept, with the CLOCK branches | DONE, with one defect: V5-3 below. |
| A3, the 99 % binomial void bound | DONE in spirit. It is pairwise: 6 pairs in the four-arm group, each at 0.01, so about 6 % chance of B0 under equal rates, about 8 % over all 8 pairs. Fix: one omnibus exact or chi-square test per matched group at 0.01. |
| A3, P0 commits its void rate, 10 % returns to the research lead | DONE. |
| A4 (i), the dispatch launch before the freeze | DONE, with one defect: V5-6. |
| A4 (ii), the staked clustering and restaging committed alone | DONE, with defects: V5-1, V5-2, V5-4, V5-5. |

### Status of the V4-read findings

| item | status |
|---|---|
| K1, front at 3σ under a 5σ gate; the real step hides it | **OPEN** (section 13 unchanged). Under the coupling layout the synthetic front also uses `s_i - 3`, an SM index; it must use the layout's distance `d_i`. |
| K2, pool of 60 P0 trials behind 210 plant-arm trials; CHAR's 6 segments behind 60 needed | **OPEN.** |
| K3, the factor-of-2 void rule | FIXED (binomial; see the pairwise note above). |
| N1, the void cap | FIXED (clock voids are rerun inside the block; the cap of 10 now counts only GPU-IDLE and reservation voids). |
| N2, P0's void rate | FIXED. |
| N3, CHAR's device reset needs root | **OPEN.** |
| N4, INJ-CAL picks the nearest of 5 occupancies | **OPEN.** |
| N5, the sample-length rule for the 100 µs grid | **OPEN.** |
| M9 note, the energy counter in the support check made before the freeze | **OPEN.** |

### New findings from V5's coupling layout and clock reruns

**V5-1 (critical). The coupling distance and the source cluster are undefined.** `d_i` is "the rank of SM `i` by its mean `rho` with the source SMs", and the source cluster is "the cluster holding most of SMs 0 to 3". But in P0 "every non-source SM carries a sensor": SMs 0 to 3 have no series, so they are not in the 72×72 matrix. Both rules have nothing to compute on, and the restaging cannot run. **Fix:** let the source SMs run the sensor loop whenever their burst is off, in every phase, with samples inside the burst (onset to off plus 2 ms) flagged and excluded. The source SMs then enter the matrix, and `d_i` is defined on their pre-pulse series.

**V5-2 (major). "Median cluster" has a tie at 6 clusters.** At 6 clusters (preferred when both cuts pass), removing the source cluster and the far cluster leaves 4, which has no single median. **Fix:** state a tie rule (for example, the nearer of the two middle clusters by median `d_i`), or prefer 7.

**V5-3 (major). Treated and kept with in-block reruns double-count.** "The voided attempt stays in the as-treated read." If the valid rerun is also counted there, that arm has two trials in the block in the treated read. And a kept trial that is a rerun runs at the end of the block, after a different preceding arm from its seeded slot. **Fix:**
- Define as treated as the first attempt only (intention to treat), and as kept as the first unvoided attempt.
- Record each kept trial's position and the arm before it, and print the rerun count per arm.
- The within-block label permutation then treats the missing kept trials as absent. State this.

**V5-4 (major). The cluster layout gives no minimum sizes.** The criterion requires only 4 SMs per cluster. The block needs 4 wall injectors, 4 interior injectors and enough inside sensors to clear NOREAD (3/8 of them). F8 needs 8 far SMs. A GPC on this die holds about 10 to 12 SMs, so a block cluster of 12 leaves 4 inside sensors, and NOREAD (minimum 2) is close to certain. **Fix:** add to the criterion that the block cluster has at least 14 SMs (8 injectors plus at least 6 sensors) and the far cluster at least 8. If either fails, use L1. Or reduce the interior injectors to 2 under the coupling layout, keeping S4, W and N at 4 each.

**V5-5 (major). Under the coupling layout, the walls, the outside sensors and the front lack geometry.**
- **(a) Walls.** "The 4 block SMs most coupled outside" can all fall on one side. The slab has a near and a far wall, and REFLECT reads the near edge. **Fix:** 2 near walls (most coupled to the outside-left sensors) and 2 far walls (most coupled to the non-block SMs ranked after the block).
- **(b) Outside sensors.** "Every other non-source SM before the block in `d_i`" is ambiguous (alternate, or all?). Cluster members' ranks also interleave, so "before the block" is undefined. **Fix:** outside-left = every non-source, non-block, non-far SM whose `d_i` is below the block's minimum `d_i`. Print the count, and if it is fewer than 12, use L1.
- **(c) Distance shares a source with response timing.** `d_i` comes from the same coupling that shapes each sensor's step response. Constant fraction normalises amplitude but not rise time, so SMs more strongly coupled to the source can cross 50 % earlier with no delay at all, and G-WAVE goes green. **Fix:** add each sensor's 10-to-90 rise time to the G-WAVE regression. Compute `d_i` on P0's odd blocks and `t_i` for G-WAVE on its even blocks. Add plant P-RISE: a rise-time gradient correlated with `d_i`, no delay. Expected: G-WAVE red.

**V5-6 (minor). The dispatch launch's "prior" is undefined.** "The coupling rule below with those groups as its prior" does not say how a prior enters average-linkage clustering. **Fix:** state it. For example: the clustering criterion must also reach an ARI of at least 0.5 against the dispatch groups, or the dispatch groups replace the clusters if the criterion fails. Or drop the clause and print the stride only.

### The author's three new calls

1. **Block = median cluster by coupling rank; walls and interior injectors chosen by coupling.** Sound in intent: a measured D replaces assumption A-ORDER, and the median cluster leaves outside sensors on the source side. Defective as written: V5-1 (no source series: critical), V5-2 (tie), V5-4 (sizes), V5-5 (two-sided walls, outside set, rise-time circularity).
2. **Clock reruns capped at two per trial, inside the block.** Sound. Rerunning inside the block keeps the time-matching, and the cap bounds the cost. The selection that remains is exposed by the treated-and-kept read and caught by CLOCK. It needs V5-3's definitions (first attempt as treated; position and preceding arm recorded) and the omnibus void test.
3. **Plants use pilot-plus-synthetic floors without the label-permutation null.** Unsound as a gap in coverage. G-ALG then never runs the permutation code, so a permutation that always fails would turn every real result into SAME or NONE: a silent false NO that no plant can catch. **Fix:** run both nulls in the plants. This needs K2's disjoint pool: on shared trials the permutation is degenerate. P-DELAY (a) and P-FAR must clear both, and P-REFL-ALL must fail the permutation null.

### To freeze

Write in:
- K1 (plant at 10σ on no-step noise, with a 6σ sensitivity plant; P-SNR from 6σ to 30σ; synthetic front on `d_i`);
- K2 (a NULL phase as a disjoint noise pool for the plants and for the BUILD floors);
- N3, N4 and N5, and the energy-counter support check;
- V5-1 to V5-5 (V5-6 optional);
- the omnibus void test;
- the permutation null in the plants.

None of these needs a GPU run, and none goes back to the research lead except V5-4's "use L1 if the sizes fail", which is a change to the rule staked under Q6.

## Last check on V7 (sha256 f5a242fd…, diffed against V6 and V5)

**Every open item from "Second read on V5" is fixed as asked:**
- K1: NULL pieces, 10σ of the plant arm's own noise, 6σ sensitivity plants, P-SNR from 6σ to 30σ, front on `d_i`.
- K2: NULL phase of 135 trials, disjoint draws, 2 040 of 2 250 pieces used.
- N3: reset without root, 60 s idle.
- N4: interpolated occupancy, check blocks, a miss returns to the research lead.
- N5: median sample at most G/4, 99.9th percentile under G, P0 rerun if not.
- Energy counter: in the support check made before the freeze.
- V5-1: source SMs sense outside their burst.
- V5-2: tie rule.
- V5-3: first attempt as treated, first unvoided as kept, position and preceding arm recorded.
- V5-4: block at least 14 and far at least 8, else L1 (ruling).
- V5-5: two near and two far walls, outside-left below the block's minimum `d_i` with at least 12, odd/even split, rise-time term, P-RISE.
- V5-6: stride printed only.
- Omnibus void test: one exact test per group at p < 0.01.
- Both nulls in the plants: pseudo-blocks; P-REFL-ALL must fail the permutation.

**Verdict: freeze after four text fixes.** Two are new routes to B0 by chance (one of them certain). One is a large chance B0 that has stood since V4 and is now in reach of a fix. One would make a real front read as NOT READ. Arithmetic: `s.py`.

**F1 (critical, a certain B0). G-SIM counts the source SMs.** V7 makes SMs 0 to 3 sensors outside their burst. G-SIM requires 99 % of bins to "hold a sample from every sensor". Each source SM has no samples for 102 ms of a 4.1 s capture (2.5 %), so G-SIM is red on every pulsed trial. **Fix:** G-SIM and the clock rule are evaluated over non-source sensors, and over each source SM outside its exclusion window only.

**F2 (critical, a likely B0). The planted pace and reflection sizes fail SPLIT about one time in four.** P-DELAY's `Delta = max(2 F_D, 0.1)` sits at 2 floors. Each half (n = 15) has √2 the noise against a half-floor √2 higher, so a half falls below its half-floor and SPLIT fires instead of the committed branch with probability about 0.25 per plant. The same holds for P-REFL-SLAB at `2 F_E`. Over P-DELAY (a), (b), (c), P-FAR and P-REFL-SLAB, G-ALG is red with probability about 0.75. At 3 floors the per-plant rate is 0.003; at 4 it is about 0. **Fix:** plant at `max(4 F_D, 0.1)` and `max(4 F_E, 0.1)`. Keep 2 floors as a reported sensitivity plant that feeds no gate.

**F3 (major, a B0 by chance that has stood since V4). The plant battery's null parts fail at the campaign's own α.** Every committed plant branch also requires its unplanted contrasts to stay null (W and N do not move, UNSPECIFIC does not fire, G-WAVE stays red in P-SNR, P-RISE and P-ORDER), each at about 5 % per line or 1 %. Over about 9 line-reads at 5 % and 4 at 1 %, P(all pass) ≥ 0.61, so up to about 40 % chance of G-ALG red with a correct pipeline. **Fix:**
- Run each gate-feeding plant on two disjoint draws. G-ALG goes red only if a plant misses its committed branch in both. A real bug fails both; a chance miss in both is at most 0.25 % per plant.
- Enlarge NULL so the second draw is disjoint (about 1 620 more front pieces and 60 more BUILD trials; print the count).
- NULL runs until it has the stated number of valid trials.

**F4 (major, reads weaker than it is). The rise-time covariate absorbs a real dispersive front.** In a dissipative medium a real front broadens with distance, so rise time grows with `d_i`, with the same sign as P-RISE's confound. With rise time in the G-WAVE regression, a genuine diffusive front loses its distance coefficient and reads NOWAVE. That turns a real result into NOT READ, and pushes toward the staked expectation by construction. **Fix:**
- Drop the rise-time covariate. Test G-WAVE's distance ordering on each sensor's extrapolated onset `t0_i = t10_i - (t90_i - t10_i)/8`, the zero crossing of the linear rise.
- Under P-RISE's confound (common onset, differing rise) `t0` is flat, so G-WAVE is red as committed.
- Add plant P-DIFFUSE: delay at `p_base` plus rise time growing with `d_i`. Expected: G-WAVE green.
- The pace fits keep `t_i` at 50 %.

**Minor:**
- Under the coupling layout a YES means pace per coupling rank, not per distance on the die. Add one line to sections 0 and 15 saying so.
- If the 100 ms pulse itself steps the shared clock, every trial is a clock void. P0's 10 % rule already returns that to the research lead.
- Nothing else in V7 reads stronger than it is. The walls and outside-sensor rules have deterministic tie rules and fall back to L1 rather than to B0.
