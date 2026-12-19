# A5/A4a OMITTED-BOUND, amendment 3: the profile did not zero complete samples; DSTAR withdrawn, a gate and a second instrument added

Stake: `conformance/unify/A5_OMITTED_BOUND_STAKE.md`, frozen at d8136186 (unchanged since: `git diff d8136186 HEAD`
on it is empty). Amendment 1: `A5_OMITTED_BOUND_AMEND1.md`, 203a88c2. Amendment 2: `A5_OMITTED_BOUND_AMEND2.md`,
ad4f6462. This file changes no word of any of them.
Written 2026-12-19 06:30 -0600 (shell clock) by the forward study (CIRISHolon forward study, Claude Fable 5.2), on the
session lead's brief, under the campaign rule (CLAUDE.md, "How a campaign runs", step 4): an instrument fault is fixed
by an amendment committed alone before anything is rerun, saying what was already seen. Unreviewed: no person has
read it. The independent reader whose read found the fault was an agent (a5-read; its report in the session's
scratch, `a5-read/READ.md`).

**This amendment comes AFTER a read.** Rules LEAN, CLOSED, ENUM, LOOSE and DSTAR were read from runs 1 and 2 and
written to `A5_OMITTED_BOUND_RESULTS.md` (d521b31a). DSTAR's answer there, COMPLETE-ONLY at L = 12, 18, 24, rests on
the fault below and is withdrawn by this amendment. LEAN, CLOSED, ENUM and LOOSE are not touched by it: none of them
reads the profile past depth 1.

## 1. The fault

**What the stake defines.** A sample of n spectators omits nothing at any depth d ≥ n:

- Stake line 47 (rule.DSTAR.quantity): `c(d) = sum_n prob_n (base_n(d) + trunc_max) + tail`, `base_n(d)` "the capped
  return bound".
- Stake lines 70-71 define that bound by the code it cites: "Per sample of n spectators: `error = returnBound(norms,
  T)` (0 at complete depth)" (`engine/kernel/collective.mjs:321-324`). The code is
  `collective.mjs:322`: `error = pairs.norms.length <= depth ? 0 : returnBound(pairs.norms, T)`, and the layer walk it
  calls stops at `d === n` (`engine/kernel/pair_depth.mjs:111`), so `norms` holds at most n steps `h_0 ... h_{n-1}`
  and the error is 0 at every depth d ≥ n.
- Stake line 302: "complete depth N − 1 has zero omitted part" (N walkers, N − 1 = n spectators). Stake line 48:
  "the complete depth 19" for the samples of at most 20 labels (n ≤ 19).

**What the instrument did.** `a4a_profile.mjs` `hFor` (lines 121-137) returns "complete" (base 0) only when the copy's
walk `walkLayers` (`a5_counts.mjs:163-175`) set `complete`, and `walkLayers` sets it only when the walk reaches
`d === n` or an empty layer. Its size guard `front.length * V * (1+2d)^2 > 4e6` (`a5_counts.mjs:169`) breaks first for
every n ≥ 3 (at S = 6 the walk lists layers 0, 1, 2 and stops at d = 2), so `complete` stays false for n = 3..19, and
`hFor` fills every depth j ≥ 2, including j ≥ n, with K2's `hhat_j` capped at 2. Checked here (2026-12-19): the
reader's script `c.mjs` prints `complete true` for n = 1, 2 and `complete false, norms 2` for n = 3, 4, 5, 6, 8, 12, 19.

**Its visible sign.** `a5_runs/logs/run1_a4a_profile.log` line 26: L = 12, d = 19, `c = 0.30304055038294836`,
`r2 = 43.63783925514457`, `meets: false`. At d = 19 every sample (n ≤ 19) is complete and, by the stake, the omitted
part of the row is zero; the row is `sum prob_n trunc_max + tail`. A row of 43.6 at the complete depth is the fault.

**No gate covered it.** G-REPRO checks depth 1 only (where n = 0, 1 are zeroed by the kernel's own norms). G-COPY-A4A
compares the copy's `h_j` with `pairBasis`, not the completeness of a sample.

## 2. What had been seen when this was written (all of it)

Every earlier gate and run log is in `a5_runs/logs/` (committed); amendments 1 and 2 list what was seen before them.
Since amendment 2:

- **The gate runs after amendment 2** (`amend2_*.log`, 54418fd5): every gate green, every plant convicted; column K's
  plant not told apart on any held-out box.
- **The read runs 1 and 2** (`run1_*.log`, `run2_*.log`, d8248188; run 2 with `--reverse`): every gate green with every
  plant convicted; LEAN PROVED-AS-STATED, CLOSED K2, ENUM ABOVE-ALL, LOOSE HELD (column E; column K read on no box).
  The profile rows (r2 = `c(d) · 144`), L = 12 / 18 / 24: d = 1: 0.1109381, 0.1212105, 0.1237905; d = 2: 2.092, 2.653,
  2.803; d = 3: 23.68, 28.94, 30.20; d = 4: 50.07, 56.82, 58.39; d = 8 (the largest): 79.49, 85.91, 87.38; d = 19:
  43.64, 50.47, 52.06. No row met 1e-6; `dstar: null` at each L. Run 1 against run 2 within 6.29e-16 relative.
- **The "tighter, not staked" report** (amendment 2 item 4, `run1_a4a_profile_stopped.log`, `run1_tighter.log`):
  stopped by the forward study at L = 12 both times (K1 streams layer 2 for every large sample at every depth). Its
  rows, from the unfixed `hFor` and the per-j minimum over K1 and K2, r2 at L = 12: d = 1 0.1109381, d = 2 1.290,
  d = 3 16.88, d = 4 47.13, d = 5 53.41, d = 6 60.53; no other row.
- **The results document** (d521b31a): the five answers above and the sentence "Read with K2, A5's bound gives no depth
  past 1 that is tighter than depth 1 itself."
- **The independent read** (`a5-read/READ.md`, scripts `c.mjs`, `d.mjs`, `w.mjs` beside it). It recomputed the profile
  from the same weights, enumerated `h_0`, `h_1`, K2 elsewhere, the cap 2, `trunc_max` at every d, with samples
  n ≤ d zeroed. **These values are now seen.** I ran its scripts here (2026-12-19) and they print:
  - `d.mjs`, r2 at L = 12: d = 14 1.48e-6, d = 15 1.05e-7; L = 18: d = 16 1.45e-6, d = 17 1.92e-7; L = 24: d = 16
    3.49e-6, d = 17 5.26e-7. First d meeting 1e-6: **15, 17, 17**. Its d = 1 rows (0.111, 0.121, 0.124) and d = 2 row at
    L = 12 (2.09) match the run's; the full rows it printed at L = 12: 0.111, 2.09, 23.4, 43.6, 16.9, 5.45, 1.47, 0.335,
    6.47e-2, 1.06e-2, 1.48e-3, 1.75e-4, 1.76e-5, 1.48e-6, 1.05e-7, 6.08e-9, 2.86e-10, 1.05e-11, 1.53e-13 (d = 1..19).
  - `w.mjs` (an upper bound: base 2 for every sample with n > d, nothing else): first d meeting 1e-6: **15, 17, 17**.
    The read and the brief say 15, 17, 18 for this check; its own printout at L = 24, d = 17 is 5.26e-7, which meets.
    The read is wrong on that one number.
  - Also seen in the two printouts: for d ≥ 4 they agree to three figures at every L. K2's base is at the cap 2 for
    every incomplete sample there, so with complete samples zeroed the row is set by the binomial weight of the
    samples with more than d spectators.
- **The read's other points** that concern gates are in section 5.

## 3. The fix to the instrument (from the stake's own definition)

`hFor` returns "complete" (base exactly 0, no `h_j` formed) for a sample of n spectators at every depth d ≥ n, by
the definition of section 1 (collective.mjs:322 with pair_depth.mjs:111; stake lines 47, 70-71, 302). The test is on
n and d, not on how far the copy's guard let `walkLayers` go. The same holds in the "tighter, not staked" report,
which uses the same `hFor`. `walkLayers` is unchanged (G-COPY-A4A reads its norms; `a5_heldout.mjs` its levels).
Nothing else in the profile changes.

**Unchanged:** every rule and its answers (DSTAR's four: NOT-READ, UNEVALUABLE-AT-d, COMPLETE-ONLY, DSTAR-d), every
bar, the candidate order, the boxes and targets, every other gate and plant, COUNTS.md. The release bar stays
`1e-6` as staked (stake section 7). Where it comes from: `RCA_COLLECTIVE1_CHECK.md:20-21`, the release rule "Release
a response only if every component's truncation bound is ≤1e-6; otherwise NOT-READ", inherited by the stake from that
check. It is chosen, not derived.

## 4. Two gates added

- **G-COMPLETE** (on `a4a_profile.mjs`, run with the admitted candidate, beside G-REPRO and G-COPY-A4A). For every
  L in {12, 18, 24}, every d = 1..19 and every sample n = 0..19 with n ≤ d: the sample's base is exactly 0
  (`Object.is(base, 0)`), EXACT 627 checks (209 per L: the sum over d = 1..19 of d + 1); and at the complete depth
  d = 19 the row's omitted part `sum_n prob_n base_n(19)` is exactly 0 at each L. Green when all 627 checks and the
  three d = 19 rows hold; red otherwise, and a red G-COMPLETE is a red gate: DSTAR is NOT-READ (stake line 48).
  **Its plant is the fault itself:** the same checks on the unfixed `hFor` (complete only where `walkLayers` set it).
  The plant is convicted when at least one of the 627 checks or one d = 19 row fails. It is nonzero in the sector it
  acts on: every sample n = 3..19 at d = n..19 (for example n = 3, d = 3, where the unfixed base is K2's capped
  product). The plant fails (is not convicted) if the unfixed profile passes all 627 checks; then G-COMPLETE is red.
  witness: none (an exact-zero count on the instrument's own samples; no theorem)

- **G-SECOND** (the profile computed twice; EXACT 57 rows, 1140 samples, 190 `h` lines; `1e-12` relative). A second program, written by a separate agent that is given only the
  sheet `a5_runs/PROFILE_SPEC.md` (definitions, output names and formats, no values) and works outside the
  repository, computes the same table: for each L and every d = 1..19 the row `omitted`, `c`, `r2`, `meets`, `tail`;
  every sample's `base`; and every `h_j` with its source. `a4a_profile.mjs --table <file>` writes the first
  instrument's table in the sheet's format, for every d = 1..19 (a gate table, not the DSTAR printout), and
  `<file>.unfixed.jsonl` the same table from the unfixed `hFor`. `a5_runs/profile_compare.mjs` compares two tables:
  the key sets equal, EXACT 57 rows, 1140 samples, 190 `h` lines; every base zero in both or nonzero in both; every
  nonzero base, every `h_j`, `c`, `omitted` and `tail` within `1e-12` relative (the stake's run-to-run bar, section
  7, underived, for the research lead); every `meets` and every `h` source equal. Green when every comparison holds.
  **Its plant:** the unfixed table compared with the second program's table, which must disagree (convicted when at
  least one of those comparisons fails). It is nonzero in the sector it acts on: every sample n = 3..19 at d ≥ n, where
  the unfixed base is nonzero and the sheet's is 0. The plant fails if the unfixed table agrees, and then G-SECOND is
  red.
  What the two programs share: the stake's definitions, and the kernel function `pairBasis`
  (`engine/kernel/pair_depth.mjs`) for the enumerated `h_j`, the reference G-COPY-A4A already compares the copy to bit
  for bit. They share no code of the profile: not its copy of the layer walk, its weights, its K2, its log-domain
  product or its completeness test.
  **DSTAR is not read until G-SECOND is green.** A disagreement is fixed only by an amendment committed alone before
  anything is rerun.
  witness: `CIRISHolon.A5OmittedBound.return_bound_mono` (each row is the capped product the theorem orders; the gate
  checks two computations of it agree, it does not use the theorem)

The hypotheses the run CONSTRUCTS here are none of a theorem's: G-COMPLETE and G-SECOND check the instrument's
arithmetic against the stake's definitions. The hypotheses of `row_col_norm` the run constructs are as amendment 2
item 2 states them, unchanged.

## 5. The read's other points that concern gates (recorded; not changed here)

1. **K2's counts at j ≥ 2 for n ≥ 3 are checked by no gate.** Amendment 2 says so (lines 131-132: "there `hhat_j`
   rests on `row_col_norm` and COUNTS.md's derivation, checked by no gate"). Every DSTAR row past d = 2 uses them for
   the incomplete samples; with complete samples zeroed they enter only where they bring a base below the cap 2.
   A gate on them is owed and is not added by this amendment.
2. **G-COPY-A4A's plant did not run at read time.** `read_answers.mjs:39` gives it `plant: null`, and
   `everyPlantConvicted` (`read_answers.mjs:56`) skips nulls. Its count plant ran once, before the reads
   (`amend2_count_plants.log` line 5: `pairBasis` made to throw at n = 10, 25 compared, gate red, convicted). The reruns
   under this amendment run it again with the profile, and G-COMPLETE and G-SECOND carry their plants in every run.
3. **Amendment 2 changed criteria, with no answer changed.** Item 2 added G-SET19 as a pass condition of CLOSED: the
   stake's rule.CLOSED.quantity (line 35) names four gates (G-NORM, G-ENUM, G-HELD, G-COST); amendment 2 made it five.
   Item 1 added a VIOLATED path to LOOSE on column K. Amendment 2's line 180 ("Every rule's answers ... the same") is
   true of the answer sets; the criterion by which CLOSED admits a candidate and by which LOOSE reads VIOLATED changed.
   In the runs both changes were inert (K1 and K2 pass G-SET19; column K was read on no box). Stated here plainly for
   the research lead.

## 6. What is rerun, in order

1. This file, committed alone.
2. The instrument fix (`a4a_profile.mjs`: `hFor`, G-COMPLETE with its plant, `--table`) and `profile_compare.mjs`,
   committed alone, before any run.
3. G-COMPLETE with its plant: `nice -n 19 node conformance/unify/a5_runs/a4a_profile.mjs --gates-only --candidate K2`
   (G-REPRO, G-COPY-A4A and G-COMPLETE; no profile rows printed). Log `a5_runs/logs/amend3_gates_a4a_profile.log`.
4. The profile, run 1 forward and run 2 `--reverse`, `--candidate K2 --table`; logs
   `a5_runs/logs/amend3_run{1,2}_a4a_profile.log`, tables `amend3_run{1,2}_table.jsonl` (and `.unfixed.jsonl`).
5. G-SECOND: when the second program's table is in, `profile_compare.mjs` on it against run 1's table (the gate) and
   against run 1's unfixed table (the plant). Not before.
6. DSTAR is read only after step 5 is green. The results document carries, until then, one line at its head:
   "DSTAR is withdrawn pending amendment 3: the profile left samples of three or more spectators unzeroed at complete
   depth." (committed on its own).

## 7. Audit form

witness: none (G-COMPLETE: an exact-zero count on the instrument's samples; no theorem)
witness: `CIRISHolon.A5OmittedBound.return_bound_mono` (G-SECOND: the capped product both programs form)
witness: `CIRISHolon.A5OmittedBound.row_col_norm` (section 5 item 1: what K2's ungated steps rest on, unchanged)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-VALIDATED-NOT-WIRED, M-UNTESTED-GAP, M-STALE-INSTRUMENT,
M-INSTRUMENT-NOT-THE-STATEMENT, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL.
- M-INSTRUMENT-NOT-THE-STATEMENT and M-VALIDATED-NOT-WIRED: the stake's "0 at complete depth" was wired to the copy's
  guard, not to n and d (section 1).
- M-UNTESTED-GAP: no gate read completeness; G-COMPLETE does; K2 at j ≥ 2, n ≥ 3 stays ungated (section 5 item 1).
- M-STALE-INSTRUMENT: the results document's DSTAR line was written from the unfixed instrument; it is withdrawn at
  its head and read again only after G-SECOND.
- M-BAR-FROM-THE-READ: the 1e-6 bar and the 1e-12 comparison bar are the stake's, not moved after the reader's
  depths were seen (section 3).
- M-CONTROL-CANNOT-FAIL and M-PLANT-OBS, M-PLANT-SECTOR: see the plants below.

plants: G-COMPLETE's plant is the unfixed `hFor`; it is nonzero in the sector it acts on (samples n = 3..19 at
d = n..19, where its base is K2's capped product), and the gate fails if the plant passes all 627 checks. G-SECOND's
plant is the unfixed table against the second program's; nonzero in the same sector (there the sheet's base is 0); the
gate fails if the plant agrees. No earlier plant is changed.
