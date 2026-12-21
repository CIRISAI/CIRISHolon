KEY-BEAT-1, independent read of mend 2 (draft 3), a reader on model family sonnet

Written 2026-12-21. Read in full: `conformance/omega/KEY_BEAT1_STAKE.md` (draft 3, commit `7d2bdebe0`, 1,325 lines; the
working tree has no change to it), `conformance/omega/KEY_BEAT1_SHEET.md` (549 lines; section 10.1 read line by line),
`READ_OF_MEND_1_A.md` and `READ_OF_MEND_1_B.md`, the four `REVIEW_*_D1.md` and `SESSION_NOTE_D1.md` in
`conformance/omega/key_beat1_prefreeze/`, draft 2 (`git show 7391eb4ec:conformance/omega/KEY_BEAT1_STAKE.md`, read as a
diff against draft 3), `PROCESS.md` section 4, `conformance/gravity/MISFITS.md` (M-PLANT-OBS, M-CONTROL-CANNOT-FAIL,
M-EMPTY-SECTOR), and `lean/CIRISHolon/StraightLine.lean` lines 142 to 182. The format model is
`wt-gw-infer/.../gw_infer1_prefreeze/READ_OF_MEND_2_B.md`. My emphasis was the logic: which word fires per line, whether
every word is reachable, whether kills, expected answers and the hypothesis table agree, whether the nulls and floors can
fail. No weight of any model was loaded and nothing was computed on one. Two checks ran on synthetic data only: a seeded
numpy simulation of POSITION's null on synthetic `256 x 192` tables (hole 1), and a running-median check on synthetic
series (hole 2). Arithmetic was checked with inline python3. I did not see the plan, the reviews being written, or the
mend being made.

## (4) The audit

`python3 -B Audit/prereg_audit.py conformance/omega/KEY_BEAT1_STAKE.md` prints `ADMITTED KEY_BEAT1_STAKE.md`, with its
standing note that 78 of 110 misfits have no contact keyword. `python3 -B Audit/prereview_check.py
conformance/omega/KEY_BEAT1_STAKE.md` prints `PASSED`; its notes say every branch outcome space is the draft's own
declaration, and four numbers with a unit (8.3 %, 1.83 GB, 7.3 GB, 15 GB) sit outside a numbers block (reported, not
refused). Neither tool reads a null's columns, a detrend's reach or a table row's columns, which is where the holes below
sit.

Spot checks of the arithmetic, all agree: `U = 7,600`, `Dp = 7,568`, 182,016 tests; 3,241 shape pairs; 12,192 position
keys, 11,520 lag-15 keys, 6,732 lag keys, 391 combs, 187 depth keys, 1,536 twins, 146,304 and 73,152 floor keys, and
S32's 3,048, 2,880, 1,683, 238, 187 (each a product of the writes, quarters and positions the text states); `P =
92,832,448` from its five terms; the forward-pass total 3.486e13. One does not reproduce: hole 12.

## (1) Is every hole answered in the text itself

Mend 2's thirty rows were opened at the sections they name. Answered in the text as the row says: 1, 2, 3, 7, 8, 9, 10,
11, 12 (cost, `P`, the Node binary, the VOID path, the counts printed), 4, 16, 25 (CHAIN's and DEPTH's expected words and
their rows), 6, 18, 20, 21, 22, 23, 24, 26, 27, 28 (the sheet's scope, `Kg = 14`, the guard, the forward total,
RETURN's `def`, S32's UNFLOORED, the printed words, `t_0` formulas, the disk order, `V^g_w(10)`), 17 (BEAT-SPLIT's gloss),
29 and 30 (the share bar's margin, the refused-key path).

Answered in the text, and the answer does not hold on a read of its logic:

- Row 13 (POSITION's null). The text answers the reviewer's whitened-row null with smoothed-spectrum surrogates. The
  surrogate draws every column on its own, and a trained position table does not have independent columns. Hole 1.
- Row 19 (drift). The text answers a drift with a running median that also removes a real violation of lag-5 spectra when
  it covers a majority of the fifteen residues. Hole 2.
- Row 15 (K5 and the table's consequences). Section 11 now has one consequence per row, but the table's columns and the
  lines they name do not map one to one, and K5's scope sentence names the shaped carriers only. Holes 3 and 5.
- Row 14 (the floor). The shaped floor is stated and the carriers are on the write's own states, which is the honest form.
  Its wording in K5 reaches past the four carriers. Hole 5. P12-floor's own pass condition reads three ways. Hole 8.
- Row 5 and 17 (what a MIRROR-15 means). The text keeps MIRROR-15 and states its limit in section 16, and section 11 then
  names MIRROR-15 at an unshared write a surprise about the beat in the regime section 16 says it does not separate.
  Hole 4.

Draft 1's and draft 2's other holes stay answered as mend 1's and mend 2's tables say.

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

No bar moved toward a number seen of v6; nothing of v6 is seen. Two mend choices loosened a rule against the reviewer's
own figure, and one added a statistic whose detrend can hide the violation it counts.

- **A bar loosened.** Read of mend 1's hole 1 asked for POSITION to read WPE-NO-PERIOD on "at least 198 of 200" tables,
  the family level. Draft 3's G13 and S-POS ask 18 of 20. Hole 6.
- **A new hole.** The detrend added for the drift sets (mend row 19) is a running median of exactly one period. Hole 2.
- **A new hole.** The shaped family and the smoothed-spectrum null are new in this mend and each carries one reach that
  the text states wider than the checks. Holes 1 and 5.
- No rule's answer set shrank. The surprise language in section 11 grew (HN, HV named), which is a loosening of what a
  MIRROR-15 is credited with, hole 4.

One word fires per line, checked by walking every line of section 6 against the one before it:

- POSITION, TEXT, DEPTH: three or four lines each, exhaustive, one fires.
- SCHEDULE per write: eight lines. `P_w` takes 0 to 32; 0 and 1 go to BLIND or NO-PERIOD, 2 to 32 to CONFOUNDED(p),
  UNRESOLVED (PERM), MIRROR-15, PERIOD-15 or PERIOD-OTHER. Exhaustive, one fires. SCHEDULE's line, ORDER's line and
  RETURN's line: each set of per-write or per-key words maps to one line by the first match; no mix of words reaches no
  line, and none reaches two. CHAIN: per write BREAKS, HOLDS and VOID are exclusive because BREAKS fires first and HOLDS
  needs every position read. CHAIN's line is exhaustive.
- JOINT: lines 3, 4, 5 are exhaustive over the CHAIN words at the unshared mirror writes (any HOLDS gives line 3, else any
  VOID or UNRESOLVED gives line 4, else all BREAKS gives line 5).
- Every word is reachable except where noted: BLIND needs a floor of 4 or 16 (the gate at 16 turns G12 red before a floor
  of 64 can be read, so 64 is reachable only through P12-floor); ARCHITECTURE-15 on SCHEDULE needs a drawn-weight DS to
  read `P_w = 15` at the write, which only a text or position source could give DS (the text's period is not in
  SCHEDULE's lists, the position table is drawn), so the word is reachable on paper and the control that fails is DS's
  agreement, which the text names.

## (3) The question, and the sheet

The question is the research lead's, in the stake's reading: does Plato's Key, fitted within v6, carry the fifteen-step
beat. The stake answers it as a read of a schedule of keys (SCHEDULE, CHAIN, JOINT) with ORDER and RETURN named as one-key
reads, which is the spine's object. The sheet defines the quantities the rules read, names no value of v6, no model, no
bar and no answer word, and takes bars, lags, shifts and positions as command-line parameters. Section 10.1 is the
surrogate recipe the stake's POSITION rule names; it draws every column independently (sheet line 445, one `g1`, `g2`
pair per `k` and per `c` in turn), which is hole 1. The sheet's `V_w` and `V^g_w` definitions say "detrended by a running
median" and prescribe the window; hole 2 sits there and not in a sheet's wording.

## Holes

**Hole 1 (blocks). POSITION's null draws every column of the table alone, and a trained position table has columns that
move together, so on such a table the rule lists periods at a rate far above the 0.0097 it states.** Where: section 6
"Rule POSITION" (lines 396 to 409): "per column, the periodogram ... each surrogate column draws Gaussian Fourier
amplitudes of that spectrum"; the family claim "at most 30 x 1/3,101 = 0.0097 there"; sheet 10.1 (one stream, `c`
ascending inside `k`); G13's tables (lines 788 to 791: columns each from its own process). `Pw(p)` sums `|DFT|^2` over the
192 columns. On a table of independent columns that sum has a relative spread near `1/sqrt(192)`, so the surrogates'
maximum sits barely above their mean, and a real table of the same per-column spectra exceeds all surrogates about once in
`N + 1` draws. On a table of a few shared curves (a few principal components carry most of a learned absolute position
embedding) the sum is a few degrees of freedom, its spread is of the order of its mean, and the real table beats the
surrogates' maximum by chance on many `p`. I ran the rule as written (taper `h^2`, per-column periodogram, running median
over 11, `/ ln 2`, Gaussian amplitudes, Nyquist kept, local peak and exceed-all) on synthetic `256 x 192` tables, 400
surrogates a table (so the exchangeable rate is `1/401` a `p`), 20 tables a kind, seeded numpy, off every model: 192
independent `1/f` columns list a period on 0 of 20 tables (as item 9 records for its 30); a table of 3 shared `1/f`
curves times random loadings plus noise of 0.05 lists one or more periods on 20 of 20 tables (3 to 6 periods a table);
8 shared curves list one or more on 20 of 20. The listed periods were never 15 in the first eight tables of either kind,
so no one table is the rule's failure on 15; the failure is the family rate. What it does to the run: a spurious `p` in
V6D's list turns a real `p*`, `k_w` or `P_w` equal to it into CONFOUNDED(p), so HM, HK, HR lose a real fifteen with the
rate of a 15 in the list; and the stake's "0.0097" is a figure with no table behind it. Fix: draw the surrogates on the
table's own principal-component score series, not its columns. Take the SVD of the centred table `W = U S V^T`; for each
of the 192 score series `u_i` (columns of `U S`) form its smoothed spectrum and its Gaussian surrogate exactly as the
rule does; rebuild `W_r = sum_i u_i^(r) v_i^T`. `Pw` is a sum over columns of squared magnitudes, invariant under the
rotation by `V`, so the statistic needs no change and the cross-column structure is kept. Print the number of components
holding 90 % of each set's `wpe` variance at run 0. G13 adds tables of 3 and 8 shared curves: a cosine of amplitude 0.3
added to the 3-curve table must list (15) alone; the same table without the cosine must list nothing on at least 198 of
200 draws (hole 6). Add a plant P13d: the independent-column null on the 3-curve table; G13 fails if it passes the table
(it lists on 20 of 20). Section 12 item 9 adds the new check. This changes a rule's null.

**Hole 2 (blocks). The detrend by a running median of 15 erases a lag-5 spectral violation that covers eight or more of
the fifteen residues, so `V_w(5)` reads 0 and MIRROR-15 can fire on frames whose spectra differ.** Where: section 6
SCHEDULE "Spectra" (lines 475 to 483); G12's drift sets (line 724 to 726); S-TURN. `a_t = eps_t(5) - eps_t(15)` is
non-negative under a violation; it is a pattern in `t mod 15`. A running median over 15 consecutive positions of a
period-15 pattern is one number, the median of the pattern, so the detrend subtracts the pattern's level. A violation that
covers a minority of residues keeps its excess (SYN-MOVED: 4 of 15, `V_w(5) = 64`, the table's value). A violation that
covers a majority loses its level and counts 0. I ran the check on synthetic series (239 values, a level of 10 against a
bar of `2E = 2`, noise 0.3): 4 of 15 residues, 64 counted before and after; 7 of 15, 112 before and 106 after; 8 of 15, 128
before and 0 after; 10 of 15, 160 before and 0 after; all 15, 239 before and 0 after. A schedule with frame 0 unlike
frames 1 and 2, which equal each other (so `eps(5)` is up for frame 0 against 1 and for frame 2 against 0: 10 of 15
residues), or with three frames of three different spectra, reads `V_w(5) = 0` after the detrend. G12 has no set with a
majority violation (SYN-MOVED is 4 of 15, SYN-TWIST keeps the spectra and moves the distances, SYN-5 and SYN-13 are other
periods), so no gate sees it, and the drift sets are the only ones read detrended with a violation. `V^g_w(5)` is
two-sided and its series sums to zero around each cycle of three (`omega` at `t`, `t + 5`, `t + 10`), so a uniform level
cannot hide there; the hole is `V_w(5)` alone, and it is the count whose job is conjunct `frame_length`. Fix: keep the
detrend and add the level it removed as a condition: MIRROR-15 also needs the median over `t_0..239` of the undetrended
`a_t` at most `2 E_w`. A drift makes `eps(5) - eps(15)` negative, so it passes; a uniform violation above the noise fails.
Add to G12 SYN-FRAME-ODD (frame 0's keys turned off the common turn by a fresh Haar rotation, frames 1 and 2 equal): it
must read PERIOD-15 with `V_w(5)` above 0 or the level condition false; and its landing value goes on paper in section
12 item 9 (M-PLANT-OBS). The sheet prints the level. This changes a rule.

**Hole 3 (blocks). The hypothesis table's columns do not follow the lines they name, and reachable outcomes match no row.**
Where: section 1's table (lines 111 to 125) and the paragraph after it (127 to 132); section 6's CHAIN and JOINT lines
(550 to 563); section 11. The rows do not say whether their columns are joined by "and" or "or". H0, HM, HN, HV and HS
read as "and"; HA, HP, HO, HB, HU and HK read as "any one rule's word", since HU lists UNRESOLVED in every column and
HP lists CONFOUNDED(15) in four, which no run gives at once. Read as "and", a run with ORDER at PERIOD-OTHER(5), RETURN at
NO-RETURN, SCHEDULE at NO-PERIOD and JOINT at NO-BEAT matches no row (H0 needs ORDER NO-PERIOD, HO needs RETURN-OTHER and
SCHEDULE PERIOD-OTHER). Beyond that, three outcomes are reachable and match no row under either reading:
(a) CHAIN's line word is over `W`, which includes PERIOD-15 writes and shared mirror writes, while JOINT's word is over
unshared mirror writes. With a mirror write that breaks (JOINT BEAT-SPLIT) and a PERIOD-15 write that holds, the
columns read SCHEDULE MIRROR-15, CHAIN-HOLDS, JOINT BEAT-SPLIT, and HM (needs BEAT-HELD) and HN (needs CHAIN-BREAKS) both
fail. The same split gives HV's pair (JOINT VOID with CHAIN-BREAKS). (b) A shared mirror write and an unshared PERIOD-15
write read SCHEDULE PERIOD-15 and JOINT ARCHITECTURE-15 (line 2: "a mirror write exists and every mirror write is
shared"); HS needs JOINT NO-BEAT, HA needs SCHEDULE ARCHITECTURE-15; neither holds. (c) SCHEDULE reads PERIOD-OTHER at
one write and BLIND at another; JOINT reads BLIND; HO needs JOINT NO-BEAT and HB needs SCHEDULE BLIND. Fix: one sentence
under the table saying H0, HM, HN, HV and HS are read as the conjunction of their stated columns and every other row by any
one rule's word; set the CHAIN column of HM, HN and HV to "any" (JOINT is the deciding word, read at the unshared mirror
writes) and the JOINT column of HS to "any"; add to HP and HB that JOINT's word follows SCHEDULE's per write and the row
names the writes. The consequences in section 11 then follow the rows without a gap. This changes a table, not a rule.

**Hole 4 (blocks). MIRROR-15 where CHAIN reads VOID is the regime in which MIRROR-15 does not separate the beat from a
generic fifteen-step covariance schedule, and section 11 names it a surprise about the beat.** Where: section 11 HV and HN
(lines 955 to 962), JOINT's line 4 gloss (558 to 559), against section 16 (lines 1109 to 1111) and the draft's own SYN-SIGMA
rows. Section 16 states that SYN-SIGMA, keys `U_(s+1) U_s^T` from a fifteen-step covariance schedule with Haar `U_s`
and no turn at all, reads MIRROR-15 at pairing 0.3 and PERIOD-15 at 0.5 to 1. CHAIN reads VOID at `c = 0.8` and
below (mend 1's checks: HOLDS at 1, 0.98, 0.9, VOID at 0.8; NL-BEAT VOID at 0.3). So MIRROR-15 with CHAIN VOID, which is
HV, is the cell where the beat's mirror and a weak-pairing covariance schedule read alike, and HV's text, "the
schedule is read, the composition is not", stops short of saying the schedule read could be the covariance one. HN has the
same cell when its CHAIN break comes from low pairing and not from a stretched step. The stake's surprise is "v6's keys
have the beat's schedule": for HV and HN that is a claim section 16 says the read does not make at weak pairing. Fix: in
JOINT's line 4 and in HV's and HN's consequences add "at a pairing where CHAIN is VOID or breaks, MIRROR-15 is not separated
from SYN-SIGMA's covariance schedule at `c = 0.3` (section 16); the results print the write's `beta_t` against `f_w`";
or, as the stronger form, add SYN-SIGMA's pairing to the write's words: print `rho` of the write's lag-1 keys, and let a
MIRROR-15 at a write whose chain is VOID read BLIND to the covariance schedule. The consequence text changes; the rule
does not.

**Hole 5 (blocks). K5's scope sentence reaches past the carriers G12 reads, and for ORDER and RETURN it names no floor at
all.** Where: section 11 K5 (lines 943 to 948), section 6 "What the floor covers" (503 to 511), G12's return carriers
(771 to 775), the half-step rule (335 to 341) and G13's ORDER cases (778 to 784). K5 says the key is killed "for every
additive beat component shaped as the state with rms `a'_w s_b` on each block or more". The shaped floor is read on four
carriers: Lean's beat, SYN-MOVED, SYN-13 and SYN-TWIST, with per-block angles `phi_b` in `[pi/8, 3 pi/8)` drawn from one
seed and one Gaussian `v_0` per window. A beat carried with small per-block turns (the keys near the identity, `m` near 0
between steps) is not in that set, and "every" does not follow from four schedules, one angle range and one draw. The
spine fixes the schedule of hops (sizes 1, 1, 2, 1, 1 on three axes) and no angle, so the angle range is the stake's
choice and K5 has to carry it. For ORDER and RETURN: K5 lists ORDER NO-PERIOD and RETURN NO-RETURN among its conditions
and states a floor for neither. RETURN's carrier gate is at `a = 1,024` and its smaller amplitudes are "printed, deciding
nothing"; a RETURN gate at 1,024 times the state's rms is a gate on a component sixty decibels over the state, and the
amplitude at which RETURN reads 15 is left to the results. ORDER's half-step rule reads no return on 88 planes at 24
degrees with 8 slow planes (0.282 against the bar 0.25, section 6), so a key with 8 or more of 96 planes at rest is outside
what ORDER reads, and the K5 line says "ORDER NO-PERIOD" with no such class. Fix: K5 reads "for an additive component of
the four carriers' form (Lean's beat or the three variants, per-block angles in `[pi/8, 3 pi/8)`, `v_0` Gaussian), shaped
as the state with rms `a'_w s_b` or more"; its ORDER and RETURN lines read "for a key that returns by the half-step rule
(not for a key with eight or more of ninety-six planes near rest) and for a return carrier at or above the amplitude the
results print as RETURN's least". Add G12 return carriers at `a = 1,024`, 32, 1 as a floor print per write that the
results quote in K5's text. This changes the kill's wording, which is a criterion.

**Hole 6 (blocks). G13 passes POSITION's null at a false-listing rate ten times its stated family level.** Where: G13
(lines 789 to 791: "at least 18 of 20"), S-POS (pre-review block: "at least 18 of 20", bar 2.5), mend row 13. The rule states
a family level of 0.0097. Mend 1's Read B asked for "at least 198 of 200 draws (the family level)"; draft 3 took 18 of 20.
A rule whose true false-listing rate is 0.1 passes `<= 2 of 20` with probability 0.677; one at 0.0097 passes with
probability 0.9991 and would pass at `0 of 20` with probability 0.823. The gate cannot fail an instrument that is ten times
off, which is M-CONTROL-CANNOT-FAIL's shape. Fix: read at least 198 of 200 tables (cost: G13's POSITION line at 200 tables
is about 9 times today's 23 tables with 3,100 surrogates; section 10 prints it before the run and the total stays under
the cap or the plan cuts the surrogates to 1,000 for G13 alone and says so), or a bar of 0 of 40 with 0.675 of passing at
the stated rate. The paper's 0 of 30, 0 of 10, 0 of 30 (item 9) already meet it. S-POS's regions change with it. This
changes a gate's criterion.

**Hole 7 (does not block). POSITION and TEXT have no detection floor, and no plant on V6D's own `wpe`.** Where: section 6
last paragraph (lines 565 to 569: the absence protocol names floors `a'_w` and `a_w` and no line amplitude), G13 (a cosine
of amplitude 0.3 in a unit `1/f` table, one amplitude). `WPE-NO-PERIOD` is an absence: a line below the null's reach in
V6D's table goes unlisted, then a fifteen of V6D's keys reads without the confound. The SCHEDULE floors are read on the
carrier of record; POSITION's is read on a synthetic table only (M-PLANT-OBS, M-FLOOR-UNSTAKED). Fix: at run 0, before any
state, add to a copy of V6D's `wpe` and of DS's `wpe` a line `a cos(2 pi t / 15) u` at `a` in 0.3, 0.1, 0.03 of the
table's rms, run the rule, and print the least `a` at which 15 is listed alone; the results quote it beside
WPE-NO-PERIOD, and the absence paragraph names it.

**Hole 8 (does not block). P12-floor's pass condition reads three ways, and its landing is calibrated off V6D.** Where:
G12 "Plant P12-floor" (lines 767 to 770) and S-FLOOR. The text says the floor "must read 64" and that G12 "fails if it
reads a floor at or below 1"; S-FLOOR's region BLIND is "above 2", which 4 and 16 also satisfy. A floor read of 4 or 16
cannot occur with the gate at 16 red, but the text should say one condition. The plant's `E_w / 64` puts the carrier at
`1/4` at the top rung, where item 9's five stand-ins miss at least one of four words; V6D's states are not a stand-in, and
if all four carriers read at `1/4` on one write the plant reads a floor of 1 and G12 turns red on a correct instrument,
which stops the run after the states are written. Fix: the plant is the carrier zeroed (`a = 0`), which lands 64 by
construction (nothing to read), or `E_w / 64` with the stated fallback (a read at or below 1 is printed, the plant is
replaced by the zero carrier, and the replacement is committed before the states are written, M-PLANT-OBS). One pass
condition: the plant reads 64.

**Hole 9 (does not block). First match hides a word at another write.** Where: section 6, ARCHITECTURE-15 (lines 388 to 391)
and the lines of ORDER (421 to 426), RETURN (437 to 440), SCHEDULE (512 to 518), JOINT (556 to 563). Mend 1 added
"CONFOUNDED(15) at:" beside ARCHITECTURE-15 only. ARCHITECTURE-15 is above UNRESOLVED and above BLIND, so a run whose
fifteens are all shared and one of whose writes reads UNRESOLVED or BLIND prints ARCHITECTURE-15 alone; MIRROR-15 and
PERIOD-15 sit above CONFOUNDED(15), so a confound at another write is not printed beside them. Fix: every line that
reads a fifteen prints, beside its word, the keys or writes reading CONFOUNDED(15), UNRESOLVED and BLIND, empty or not,
as it already does for CONFOUNDED(15) under ARCHITECTURE-15.

**Hole 10 (does not block). HO and HS say "killed" with no write named.** Where: section 11 (lines 960 to 961, 969 to
970). "HO, another period: reported; the fifteen is killed on that line": SCHEDULE can read PERIOD-OTHER at one write and
BLIND at another, and the fifteen at the BLIND write is not killed. K5 is the one kill and it names the floors. Fix:
"the fifteen is killed at the writes that read it; K5 is the kill of the whole key".

**Hole 11 (does not block). HD's expected word has a mechanism for the kinds, none for the match across blocks.** Where:
stake block `expected: DEPTH-2`, the paragraph after the table. Odd `w` belong to different blocks with different trained
weights; DEPTH-2 asks `D_1` to equal `D_3`. A depth key `D_w` maps `x_w` to `x_(w+1) = x_w + f(x_w)`; where the sublayer's
write is small against `x_w` the cross-covariance is close to symmetric positive definite and its polar factor close to
the identity for every `w`, which reads DEPTH-NOT-2(1). Neither word touches K5, and DEPTH-NOT-2 kills HD as written.
Fix: state the expected word as a prediction with that one-sentence counter-case, or print the sublayer-to-state variance
ratio per write at run 0 beside DEPTH's word so a NOT-2(1) is read against it.

**Hole 12 (does not block). The total's source expression does not reproduce its value.** Where: section 10's total
("at most 9.52e13") and the numbers block ("derived: 2 x 3.52e13 + 2 x 1.95e12 + 8.15e12 + 5.77e12 + 4.25e12 + 2.07e12 +
7.19e11"). The expression sums to 9.5259e13; the numbers block's guard `100,525,291` was taken from 9.52298e13, and
from 9.5259e13 the guard is 100,479,000 (about). Both are under the cap and the cap's margin is 4.7e12. Fix: print the
total as 9.53e13 (the rounded sum of the table's own rows) and the guard from it, or state the unrounded row values.

## What is missing

- Hole 1's tables: 3 and 8 shared curves, with and without the line, and plant P13d.
- Hole 2's SYN-FRAME-ODD, its landing on paper, and the level condition in section 6.
- A sentence for the table's reading (hole 3) and the CHAIN column of HM, HN and HV.
- A statement of what the shaped carriers do not cover in K5 (hole 5) and RETURN's floor in K5's text.
- POSITION's detection floor on V6D's `wpe` (hole 7).
- A line saying what DS's own G12 gate failing does: DS's carrier gate is in K3, so a failure on DS (random weights,
  different conditioning) turns the six rules GATE-RED for V6D too. The text can choose that; it should say it is chosen.

## Verdict

fix first. Holes 1 to 6 block: hole 1 (the null's columns) and hole 2 (the detrend's reach) change a rule and each shows,
on synthetic data off every model, a failure the gates cannot see (a null that lists on 20 of 20 low-rank tables; a count
that reads 0 on a violation of 8 or more residues). Hole 3 (a table that leaves reachable outcomes without a row), hole 4
(a surprise named in the regime section 16 says is unseparated), hole 5 (K5's scope wider than its carriers) and hole 6 (a
gate ten times too lax) each change a sentence, a row or a bar. Holes 7 to 12 change no criterion. Every other row of mend
2 stands as written; the audit admits the file and the pre-review check passes; the arithmetic of every count and byte I
recomputed agrees except hole 12's expression; no bar moved toward a number seen of v6. Twelve holes, six blocking.
