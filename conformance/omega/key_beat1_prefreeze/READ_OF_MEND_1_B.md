KEY-BEAT-1, independent read of mend 1 (draft 2), a reader on model family sonnet

Written 2026-12-21. Read in full: `conformance/omega/KEY_BEAT1_STAKE.md` (draft 2, commit `7391eb4ec`, 1,122 lines, the
mend table of section 20 included), `conformance/omega/KEY_BEAT1_SHEET.md` (514 lines), `REVIEW_HOLES_D1.md`,
`REVIEW_BARS_D1.md`, `REVIEW_RELATIONAL_D1.md`, `REVIEW_FEASIBLE_D1.md` and `SESSION_NOTE_D1.md` in
`conformance/omega/key_beat1_prefreeze/`, draft 1 (`git show c139480d9:conformance/omega/KEY_BEAT1_STAKE.md`),
`PROCESS.md` section 4, `conformance/gravity/MISFITS.md` (M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL,
M-NULL-MISSTAKE, M-EMPTY-SECTOR) and `lean/CIRISHolon/StraightLine.lean` lines 140 to 185 and 415 to 480 (the walk's
`frame`, `turn`, `beat`, `Step2`). This reader had not seen the plan, the mend being made, or the other read of the mend.
No weight of any model was opened or computed. The arithmetic below is on the stake's own definitions, run inline with
`python3 -c`, and on the Lean beat's own fifteen sub-steps. Nothing was timed.

## (4) The audit

`python3 -B Audit/prereg_audit.py conformance/omega/KEY_BEAT1_STAKE.md` prints `ADMITTED KEY_BEAT1_STAKE.md` (exit 0),
with its standing note that 78 of 110 misfits carry no contact keyword.
`python3 -B Audit/prereview_check.py conformance/omega/KEY_BEAT1_STAKE.md` prints `PASSED` (exit 0; "its own arithmetic is
consistent; this is not a review"), seven branches notes (the outcome spaces are the draft's own declaration, not checked
against its prose), and one note on 3 numbers with a unit outside a numbers block (1.83 GB, 7.3 GB, 15 GB; reported, not
refused). Both tools read arithmetic and form. Neither reads whether a kill, an expected word and a hypothesis row agree
with each other. Holes 3, 4 and 13 are of that kind.

## (1) Is every hole answered in the text itself

All 53 rows of section 20 were opened at the section each names, and every reviewer's hole (HO H1 to H23, BA H1 to H13,
RE H1 to H8, FE H1 to H13, SN N1 to N6) maps to a row. Rows 1 to 53 except 5, 25, 27, 35 and 41 are answered in the
text as the table says. Arithmetic checked and agreeing: `182,016 = 12 x (7,600 + 7,568)` with
`sum_(p=1..32)(254 - p) = 7,600` and `sum_(p=1..32)(253 - p) = 7,568`; `z_S = 5.3096`, `z_C = 4.4954`, the Haar sampler
`3.4205` (normal quantiles recomputed); `t_D = 6.1313` (7 df, `1 - 0.01/42`) and `t_T = 4.2896` (15 df, `1 - 0.01/31`),
both recomputed by numeric integration; `3 x 32^2 / 140^4 = 8.0e-6`, `15!! = 2,027,025`, `2,027,025 / 12^16 = 1.1e-11`,
`713 x 8.0e-6 + 23 x 1.1e-11 = 0.0057`, `372 x 8.0e-6 + 12 x 1.1e-11 = 0.0030`; the half-step ratios 0.244, 0.282, 0.1038,
0.0952, 0.4286, 0.1349, 0.3603 (each recomputed from the angles); 946 shape pairs; `sin^2(0.1) = 0.009967`; the polar
factor's `P = 9 D^3 + 4.42e6 + 1.18e7 = 7.99e7` with `D^3 = 7,077,888`; Kabsch `100 x D^2 = 3.7e6`; the dense forward cost
`2,999,424` a byte (recomputed from the tensor sizes and a mean context of 128.5); the 2,757,504-value core; `0xCF0000 =
207 x 65,536`; the 2,070,988 and 2,071,040 bytes of CAL-1's windows; the window starts; 9,663,676,416, 805,306,368 and
8,858,370,048 bytes; 44.96e9 bytes free after 10.47e9; four workers at 1.83 GB (the worker's key, sum and `Y_t` counts
rebuild it). The twin variance algebra (`3c/(8D^2)` for delta, twice that for nu) rebuilds by hand from the stake's own
quarter pairs. The sheet's twin maps, delta bracket, spectral and shape counts, chain fold, unit and the TEXT neighbour
rule match section 6 term for term.

Answered in part:

- **Row 25 (a floor for SCHEDULE).** The floor exists and runs on the carrier of record. The sentence it licenses,
  ":466 no beat component at or below the write's own state rms is read there", is wider than the carrier. Hole 2.
- **Row 5 (K5).** K5 now requires SCHEDULE NO-PERIOD with floors and no BLIND or UNRESOLVED. The partition of what counts
  as a kill and as a surprise still names two of the table's eleven non-H0 rows. Hole 3.
- **Row 35 (a reliability floor for CHAIN).** VOID is staked. The expected word for H0 is VOID, and nothing in the text
  supports it. Hole 4.
- **Row 41 (a total).** The total is stated and the sums agree. The guard sentence beside it is false. Holes 8 and 9.
- **Row 27 (PERM).** PERM can fail (P12-perm, below). The positions list that feeds the confound has a null that cannot
  hold for a trained table. Hole 1.

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

No bar moved toward a seen number: nothing of v6 was seen. The share bar 0.8 did not move while the largest paper share
below a period went from 0.731 to 0.724 (a unit change, `1/sqrt 2`). `z_S` went from 5.3149 to 5.3096 on a corrected test
count. K5 got harder (draft 1: JOINT NO-BEAT, ORDER and RETURN absent; draft 2: SCHEDULE NO-PERIOD with every floor named,
no write BLIND or UNRESOLVED). BLIND moved from a global rule on DEPTH to a per-write floor on the carrier of record.
ARCHITECTURE-15 moved from S32 to DS. No criterion was weakened by the swap of the twin for PERM: the twin could not fail;
PERM fails under its plant.

One expected word changed with no read behind it: draft 1 expected CHAIN CHAIN-BREAKS, draft 2 expects CHAIN VOID, on a
claim ("on states with no beat the lag-15 cross-covariance sits under its floor", `:124-125`) that nothing in the stake
derives. Hole 4. The holes below are new or survived the mend.

**The two controls, asked of each: can it fail.**
*DS can fail.* G12 reads the four carriers on DS at `a = 16` and turns red if DS misses a word (`:696-698`); DS reads
UNRESOLVED or BLIND where its keys are refused or its floor is above 1, and a V6D fifteen against that DS is then
"unpaired" and the line reads UNRESOLVED (`:376-378`). DS cannot manufacture a V6D fifteen: it only shares or does not.
That is the right shape for a control. *PERM can fail.* P12-perm adds `b = 1` to every `delta_t(p)` whose residues
`t mod 15` and `(t + p) mod 15` differ; at `p = 15` and `30` the neighbours `p - 1` and `p + 1` then dip by far more than
`2 z_S s_w`, the dip clause calls those lags repeats, and PERM reads `P_w = 15` (I traced it through the stake's own rule:
at `p = 1` the dip needs `delta(0) - delta(1) > 0` and the bias makes it `-1`, so no smaller lag reads). The plant fails by
an error in the thing it breaks. PERM sees a reader fault keyed to a residue; it cannot see a data fault keyed to a
residue, because `pi` destroys both. The stake claims no more.

**The walk to MIRROR-15.** I rebuilt the Lean beat's 15 sub-steps as labels `(axis, size)` and checked three facts.
(a) `turn(s_t) = s_(t+5)` for every `t` mod 15, so one cyclic permutation `Q` of the three axes in each block carries
frame `r` to frame `r + 1`, and `R_(t+5) = Q R_t Q^T` for all `t` including the wrap. (b) The sizes read
`1,1,2,1,1` five times, so the spectra of `R_t` have period 5 on their own and `V_w(5) = 0` reads the frame length 5, not
the turn. (c) Exact label coincidences at every lag below 15 are at most 6 of 15 (0.4, at lags 2, 4, 11 and 13), 0 at lags
1, 3, 5, 10, 12 and 14, so the least period is 15. Under (a), `m(R_a, R_(a+k))` is invariant under the shift by 5 for every
`k`, which is the shape statistic's premise. It reads `k = 1..4` only (hole 6). The read of the spine is the object the
spine names (a schedule), not a lone key; ORDER and RETURN are named as lone-key reads.

## (3) The question, and the sheet

The stake asks what the lead asked on 2026-12-21: whether Plato's Key has a 15-step rotational period that mirrors the
holon kernel, on GoldWorm v6, with Qwen3-0.6B (KEY-BEAT-2) and the bespoke training run (KEY-BEAT-3) staked apart. The
reading that Plato's Key allows reflections and this campaign reads the nearest rotation, with `det` printed per key and
the count per write, is stated at `:37-42`. The earlier request (different weights against other inference options) is
met by V6D, DS, S32, V6Q32Z against H-D (bits), R64 and RATCHET's page engine (tolerance classes). The expected answer is H0
(no beat); the stake says so and names what would surprise it, and hole 3 is that the surprise it names is the one a model
cannot reach.

The sheet gives no value of v6 and no expected value. It names no model, no period and no bar (`Zu`, `Zd`, `F` and every
lag and shift are command-line parameters). It defines `repeat(t, p)` as "not unequal or dip" (`:327-331`), which is the
body of the stake's repeat rule; it gives no `P_w`, no share bar and no answer word. Its section 10.1 is titled "The power
of a table at whole periods" and its section 10.2 "Byte agreement at lags", so the blind author learns that periods are
under test, never which. This reader takes that as meeting `PROCESS.md` rule 2 ("gives no values, and does not state the
rule under test"), at the edge. The sheet's sha256 begins `d36ba8d2b9b85b2d` on the worktree as read.

## Holes

**1. (blocks) POSITION's null cannot hold for a trained table, so its 0.0097 and its expected WPE-NO-PERIOD are not
what they say.** `:381-385`. `p` is listed when `Pw(p)` exceeds its two neighbours and `Pw` of 3,100 row-permuted tables;
the family figure is `30 x 1/3,101`. That rate holds only for exchangeable rows. A trained position table is not: its
spectrum is coloured, so at most periods its `Pw` sits above every permuted table (permutation whitens it), and the only
filter left is the local-peak condition on integer samples of a continuous periodogram, where the 256-row window's side
lobes make a local maximum at about one integer `p` in three with no periodic content. V6D's and V6Q32Z's lists then name
spurious periods, and a spurious 15 turns every SCHEDULE, ORDER and RETURN fifteen into CONFOUNDED(15) (`:362-367`). G13
tests only a cosine row and Gaussian rows (`:718-719`), both white, so no gate sees it. Fix: the null for each `p` is the
table with every column's phases randomised (amplitude spectrum kept; 3,100 draws, same seed rule), and `p` is listed only
when its `Pw` exceeds the 3,100 surrogates' and both neighbours'; add to G13 a 1/f-coloured Gaussian table that must read
WPE-NO-PERIOD on at least 198 of 200 draws (the family level) beside the cosine row; restate the family figure from that
null.

**2. (blocks) The floor on the carrier of record is honest about an isotropic additive beat and the text claims more.**
`:466`, `:684-701`, `:836-838`, `:944-950`; sheet `:170-177`. `r_w` is the total per-coordinate rms, and `v_0` is Gaussian
with unit variance on every coordinate. Where one or a few coordinates hold most of a trained residual stream's variance
(a share `f` in one coordinate leaves `(1 - f) x 192/191` of `r^2` per remaining coordinate: at `f = 0.9`, about
`0.10 r^2`), the carrier at `a = 1` has about ten times the variance of a typical coordinate, and a floor `a_w <= 1` means
the read sees a beat ten times louder than the state in most of the space. "No beat component at or below the write's own
state rms" and K5's "killed ... down to the floors named" then read wider than the read. The carrier is also additive and
independent of the state; the model's own multiplicative beat (the BEAT synthetic of G12) is tested on synthetic states
only. Fix: add a fifth carrier family, shaped, with `v_0` scaled coordinate by coordinate by the centred state's own
standard deviation at that write (the same four schedules; same gate at `a = 16`; same ladder), read through SCHEDULE
exactly as the unshaped ones, and state both floors per write; BLIND reads on the larger of the two; reword `:466` and
K5 to "an isotropic additive beat of per-coordinate rms `a_w r_w`, and a state-shaped one of `a'_w`". Print the share of
each write's variance in its largest coordinate at run 0 so the reader of the results sees which case holds.

**3. (blocks) K5 and "the surprise" name the two outcomes the table says the least about, and leave the nine rows that
can occur with no consequence.** `:836-840` against `:108-121`. The kill reads H0 (all NO). The surprise is "SCHEDULE
MIRROR-15 at a write DS does not share, with JOINT BEAT-HELD" (HM). The table also holds HN (MIRROR-15, CHAIN-BREAKS,
BEAT-SPLIT) and HV (MIRROR-15, VOID), and each is a MIRROR-15 at an unshared write: the same finding about the schedule,
differing in the composition read. HM requires CHAIN HOLDS, which requires every position `t_0..240` read, no break and a
carrier that reads HOLDS in order and BREAKS reversed (`:498-501`); the chain of fitted polar factors equals the lag-15
key's polar factor only when each step is orthogonal (the algebra at `:486-488`), and no gate shows HOLDS reachable on a
beat of non-orthogonal steps (hole 5). So the one surprise the stake names is the one a real model is least able to
return, and MIRROR-15 with VOID or BEAT-SPLIT, the likelier route, is not called a surprise. HS, HO, HP, HB, HU have no
stated consequence either. Fix: define the surprise as SCHEDULE MIRROR-15 at an unshared V6D write (HM, HN or HV by the
JOINT word), with BEAT-HELD the stronger form; give each remaining row (HS, HK, HR, HA, HP, HO, HB, HU) one sentence in
section 11 saying what the run records and what it does not claim; K5 is unchanged.

**4. (does not block) The expected CHAIN word for H0 has no support, and it changed between drafts with no read.**
`:73`, `:124-125`, `:110`. Under H0 the lag-15 cross-covariance of a language model's states is not small: `x_(t+15)` is a
function of a prefix that contains `x_t`'s, and the context it carries persists. `beta_t >= 10 f_w` (`:493`) tests the
cross-covariance against the matchings' disagreement, so positions are read, and the chain of lag-1 keys then breaks
(`e_t` of an unrelated product is near the antisymmetric share of a random matrix), which reads CHAIN-BREAKS at those
writes, the word draft 1 expected. Either word leaves JOINT NO-BEAT (JOINT reads CHAIN only at mirror writes), so nothing
downstream turns on it; the stake block states a prediction its own text cannot defend. Fix: `expected: ... CHAIN any
(read at W)`, the H0 table row already says "any"; drop the sentence at `:124-125` or derive it from a count printed at run
0 (the share of read positions at the V6D writes).

**5. (does not block) BEAT-SPLIT's gloss is not what the draft's own algebra gives, and no control tests it.**
`:513-515`, `:953-955`. The gloss: "which a beat carried beside other dynamics gives". By `:486-488` the chain holds only
when each step's map is orthogonal; a beat whose steps are `A_t = R_t S` with `S` positive and not a scalar (the Lean walk
turned and also scaled) reads BREAKS with no other dynamics. G12's ANISO case is anisotropic noise (`c = 0.99` and `0.85`),
not an anisotropic map, and NL-BEAT contracts by `1/1.2`, near an isometry. Fix: add SYN-NONISO (`x_(t+1) = R_t S x_t +
2^-8 e_t`, `S` diagonal in the 192 coordinates with entries drawn log-uniform in `[0.5, 1]`, seed on the `KEYCARR1` family):
its words per write are MIRROR-15 on SCHEDULE and a stated CHAIN word (the algebra says BREAKS in order); reword BEAT-SPLIT
to "the keys have the schedule and do not compose: a non-orthogonal step or other dynamics gives it".

**6. (does not block) The shape statistic reads lags 1 to 4; the claim it licenses is every pairwise distance.** `:454-455`
against `:47-48`, `:141`, `:456-457`. Section 0's reading and section 2's row both say "every pairwise distance between
keys repeats under the shift by 5". `V^g_w(5)` counts pairs `(t, k)` for `k = 1..4` only. A twist that is exact on every
pair within four steps and wrong between frame `r` and frame `r + 1` at `k = 5..9` reads MIRROR-15. Fix: `Kg = 14` (sheet
`--Kg`; the comparator `omega'` needs `t + 15 + k <= 254`, so `t <= 239 - k`; the pair count is `sum_(k=1..14)(239 - k) =
3,241` at `t_0 = 1`; recompute `H_w`, the pre-review S-SHAPE rows and G12's SYN-TWIST ratios on it), or restate every use of
"every pairwise distance" as "every pair within four steps".

**7. (does not block) The spectral and shape comparators absorb a smooth drift, which biases both counts toward MIRROR-15,
and no G12 set tests it.** `:448-461`, `:664-672`. `V_w(5)` counts `eps_t(5) - eps_t(15) > 2 E_w`, `E_w` from the lags 30
and 15; `V^g_w(5)` counts `|omega| > 2 H_w`, `H_w` from the shift 15. A monotone drift in shrinkage, noise or signal with
position makes the lag-15 difference larger than the lag-5 difference, so the comparator is larger than the test and the
count is 0 without a turn (the one-sided `eps` term cannot fire at all on a drift that grows with lag). SYN-BEAT-DRIFT is
read for `P_w` only (`:669`, item 7); SYN-MOVED and SYN-TWIST are read stationary. Fix: add SYN-MOVED-DRIFT and
SYN-TWIST-DRIFT (MOVED and TWIST each times the SYN-DRIFT factor) to G12, each required to keep `V_w(5) > 0` and
`V^g_w(5) > 0` respectively at the ratios item 7 states, or the draft states that drift voids MIRROR-15 and moves the
word to PERIOD-15.

**8. (does not block) The cap guard is wrong by 2.4 %.** `:797-798`, stake block `:82`, row 41, section 14 row. "The plan
stays under it for `P <= 8.7e7` a key." With 667,734 polar factors at `P = 8.0e7`, the total is `8.44e13 + 8.2e12 + 2.3e12 +
2.8e12 = 9.77e13` (the sum agrees). The largest `P` under `1.0e14` holding every other term fixed is
`8.0e7 + (1.0e14 - 9.77e13)/667,734 = 8.34e7`. `8.7e7` is `7.99e7` plus one inversion (`D^3 = 7.08e6`), a tenth inversion on
every key, and that plan totals `1.0237e14`. The stake's own measured maximum is 9 inversions on synthetic keys; a real key
that takes 10 is allowed by the route (throw at 20) and breaks the cap if it is common. Fix: write `P <= 8.3e7` (nine
inversions, with room for 3.4e6 more a key), say that a tenth inversion on every key would total `1.02e14`, and print the
count of keys by inversions at each part so the run can stop on the figure.

**9. (does not block) The forward-pass total has no derivation, and this reader does not reproduce it.** `:808`, stake
block `:82`, numbers block. `3.49e13` multiply-adds. From the stake's own per-byte costs (2,999,424 dense, 1,672,320
traced) I count: V6D and DS, `2 x 1,048,576 x 2,999,424 = 6.29e12`; S32 and V6Q32Z, `2 x 1,048,576 x 1,672,320 = 3.51e12`;
G6's kernel and R64 reads, `2 x 2,070,988 x 2,999,424 = 1.24e13`; total `2.22e13`. The stake's figure is 1.57 times that;
the gap is about one more G6-sized pass (`1.24e13`). An over-count is safe against the cap, but section 10 says each part
prints its own count and a differing count stops the run, and a total with no breakdown cannot be compared. Fix: list the
forward-pass terms (which gates, which sets, the referee's reruns) with their sums beside `3.49e13`.

**10. (does not block) RETURN's `def(k)` is undefined between two readings.** `:405-406`. "`def(k) <= def(1) / 4` in both
forms (with that fit's `R_1`)": `def(p)` is defined as `D - tr R^p` (`:297`), a power of one key; RETURN reads the direct
lag key `R_k`, and `h_f(k)` uses `tr R_k / D`. `def(k)` is either `D - tr R_k` or `D - tr R_1^k`, and "with that fit's
`R_1`" names the weighting `Sigma_a` of one of them. On G13's stationary states the two agree (`R_k = R^k`); on real states
they do not. The sheet (`:386`) computes `r_f(k) = tr_1 / 192` of the lag-`k` key, which is the first reading. Fix: write
`def(k) := D - tr R_k` and `def_w(k) := D (1 - tr(R_k Sigma_a^(k)) / tr Sigma_a^(k))` with the lag-`k` fit's own `Sigma_a`;
`def(1)` from `R_1`'s fit; delete "(with that fit's `R_1`)".

**11. (does not block) S32 and V6Q32Z are "read by every rule" and cannot be read by SCHEDULE's last two words.**
`:378-379`, `:806-807`. Per-write line 7 (BLIND) and line 8 (NO-PERIOD) need `a_w`; choice 6 gives these sets "no floor".
Their word at `P_w` of 0 or 1 is undefined. Fix: for these two sets SCHEDULE prints `P_w` and the per-write word set
`{UNRESOLVED, MIRROR-15, PERIOD-15, PERIOD-OTHER(p), "P_w 0 or 1, floor not read"}`; no NO-PERIOD is printed for them.

**12. (does not block) Three lines hide a word a reader needs.** (a) ARCHITECTURE-15 sits above CONFOUNDED(15) in ORDER,
RETURN and SCHEDULE (`:398-401`, `:410-413`, `:468-473`; the branches blocks agree): a block of shared fifteens and one
write reading CONFOUNDED(15) prints ARCHITECTURE-15 and drops the confound. (b) JOINT's VOID takes CHAIN's UNRESOLVED
(`:512-513`), so a refused chain key reads "the composition is not read" with its cause gone. (c) CHAIN's per-write word
BREAKS fires on one break among any number of read positions, with the other positions unread. Fix: (a) the line prints
"CONFOUNDED(15) at: [list]" beside ARCHITECTURE-15 whenever one exists; (b) JOINT prints the CHAIN word and its cause with
VOID; (c) a write reads BREAKS only when `B_w > 0` and at least half of `t_0..240` is read, else VOID.

**13. (does not block) DEPTH's expected word has no hypothesis row, no mechanism and no kill.** `:73`, `:415-426`. "DEPTH-2"
is expected, "a prediction on v6: the depth keys alternate". The keys `D_w` for odd `w` belong to different blocks with
different trained weights; period 2 asks that block 0's MLP key equal block 2's (`D_1` against `D_3`), and the draft gives no
reason it should. DS (independent draws per block) reads DEPTH-NOT-2 by construction, so a DEPTH-2 on V6D is a finding about
v6 and a NOT-2 is H0, and the table (`:108-121`) has no DEPTH column. Fix: add row HD (the depth keys of blocks repeat
across blocks: DEPTH-2) with its consequence stated, or remove DEPTH from `expected:`.

**14. (does not block) Every bar and count is written at `t_0 = 1`, and the rule for other `t_0` is a print, not a formula.**
`:313-318`, `:349-354`. `182,016`, `2,880`, 946, 1,016 and 960 move with `t_0`; "printed at run 0 beside `t_0`" leaves
the operator to recompute `Zu` and `Zd`. Fix: write `z_S = Phi^-1(1 - 0.01 / (12 (sum_(p=1..32) (255 - p - t_0) +
sum_(p=1..32) (254 - p - t_0))))`, `z_C = Phi^-1(1 - 0.01 / (12 (241 - t_0)))` (`12 x 240 = 2,880` at `t_0 = 1`), and the pair count of hole 6 as functions of `t_0`, so run 0 evaluates a rule.

## What is missing

- G13's states are 805,306,368 bytes a case and run at step 2 beside G12's 11 sets (8.86e9 bytes) in the disk paragraph's
  accounting only if sequential; the paragraph names G12's sets and not G13's cases (`:817-825`). Say G13's cases are
  written and deleted one at a time, or count them.
- A line saying what `Q^3 = I` costs the claim: section 0's reading says "an order-3 turn", MIRROR-15 does not read the
  order, and `V_w(10)` is printed while `V^g_w(10)` is not. Print `V^g_w(10)` beside it or drop "order-3" from the reading.
- The share bar's margin: the largest paper share below the period is 0.724 against the bar 0.8, measured at noise from
  `2^-8` to `c = 0.3`. State the share's largest value over the carriers' ladder rungs (every `a` that stays in the floor
  read), because a rung between BLIND and SEES is where a false PERIOD-OTHER(p) would cross 0.8.
- An amendment path for a refused key at a V6D write: one refusal among 1,016 keys turns the write UNRESOLVED, and the
  expected answer is then lost. State the count of refusals that run 0 prints at G10 on a V6D sample before the states are
  written, and what the lead does at a non-zero count.

## Verdict

fix first. Holes 1, 2 and 3 change a rule (POSITION's null, the carrier set and the kill's wording, the surprise and
section 11); each is a decision the mender takes and the next read checks. Holes 4 to 14 are wording, a missing control,
a count or a guard that is false, and change no bar: 11 of them do not block alone, and together they move the cap
sentence, the expected words and the sheet's `--Kg`. Fourteen holes, three of which block. The audit passes; the arithmetic
of every staked bar, count, byte and disk figure agrees with itself, with one exception (hole 8) and one total this reader
cannot rebuild (hole 9).
