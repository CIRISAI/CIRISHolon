GW-INFER-1, independent read of mend 1 (draft 2), a reader on model family opus

Written 2026-12-21T05:05Z. Read in full: `conformance/omega/GW_INFER1_STAKE.md` (draft 2, commit `cfa807c4`, 1,189
lines, the mend table of section 20 included), `conformance/omega/GW_INFER1_SHEET.md` (307 lines), and every file in
`conformance/omega/gw_infer1_prefreeze/` (REVIEW_HOLES_D1, REVIEW_RELATIONAL_D1, REVIEW_BARS_D1, REVIEW_FEASIBLE_D1,
SESSION_NOTE_D1). Records opened where a point turns on one: `PROCESS.md:85-86` (the sheet's rule),
`conformance/unify/HAND_CARRIER1_STAKE.md:3` (exists; "the chances removed" at the lead's word, 2026-12-18). This reader
had not seen the plan, the mend being made, or the other read of the mend. No engine was run, nothing was timed, no two
outputs were compared. The arithmetic below is on the stake's own definitions and the draw rule's scales, off every
staked logit and time.

## (4) The audit

`python3 -B Audit/prereg_audit.py conformance/omega/GW_INFER1_STAKE.md` prints `ADMITTED GW_INFER1_STAKE.md` (exit 0),
with its standing note that 78 of 110 misfits carry no contact keyword. `Audit/prereview_check.py` prints `PASSED` ("its
own arithmetic is consistent; this is not a review"), one note per branches block, and 32 numbers with a unit outside a
numbers block (reported, not refused).

## (1) Is every hole answered in the text itself

Each of the 54 rows was opened at the section it names. Answered in the text, as the table says: rows 1 to 21, 23 to 27,
29 to 39, 41 to 54 (spot checks with arithmetic: G10b's `C(12,6)/C(36,6) = 924/1,947,792 = 4.74e-4`; the bounds
`6/(43x44x45) = 7.05e-5`, `6/(37x38x39) = 1.09e-4`, `6/(25x26x27) = 3.42e-4`, `6/(7x8x9) = 1.19e-2`; HOT's 1,069 steps
`= 5 x 131 + 200 + 131 + 83`; the equality part `11,828,480 x 4 B = 47.3 MB`; 84 passes a cell `= 12 + 6 x 3 x 4`; COLD's
magnitudes: `hq` near `2^-64`, `zc*hq` near `2^-130`, `a*yc` near `2^-130` (above `2^-149`), `c` and `e` near `2^-125`,
`DOT(v,e)` near `2^-8`, so the subnormal values now travel into `x`; `v` stays below `2^117`).

Answered only in part:

- **Row 22 (the seal of ABG-1's neighbour).** The seal is written into rules 4 and 7 and the stake block, but sections 7
  ("Disk and writes", `:452-454`), 14 (M-STALE-INSTRUMENT row, `:739`) and 18 (`:829-831`) commit "the raw timing files
  and the gate outputs" to `conformance/omega/gw_infer1_runs/`. The raw timing files of part B (rule 4) and part H
  (rule 7) hold every KS and R-W/C pass time, and G10b's gate output from the blind `cmp.mjs timing` holds `median_A`,
  `median_B` and `ln_r` for every cell of every group, the KS and COLD groups included (sheet section 9). Section 7's
  hour-bound check (`:459-460`) also prints each part's "measured pass times from its warm-up" before the read, which for
  part B is KS's warm pass time. The sealed numbers are therefore committed and printed by the stake's own text. Hole B1.
- **Relational H11, third item (rule 7's tie to its first logits).** The mend names T2's first byte for every arm, but
  the tie rule (`:436-440`) still reads "a pass's ... digest and step count equal the equality file's for that core and
  sequence ... or equal that arm's TRUE logits for that sequence from G8". A rule 7 trial writes one step; the equality
  file and G8's TRUE runs hold 256. Hole B2.

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

No bar was moved toward a seen number: the band stays measured by rule, the G8 factor rose from one to ten times (the
registry's), the chance figure is now stated as conditional, rules 5 and 6 take MIXED from the stake's own reasoning, and
section 10 lists every underived number beside the seen figure it was set near. No rule was weakened. The holes below are
new, or survived the mend.

**B1 (blocks). The seal is breached by the commit policy and by the hour-bound print.** Where: `:108`, `:350-354`,
`:384-386` (the seal) against `:452-454`, `:459-460`, `:739`, `:829-831`. Made-up outcome: rule 4 reads SPEED-KS-MIXED;
the results print only the count each way, while `gw_infer1_runs/s1/partB.jsonl` (committed) holds every KS pass in ms
and the G10b output (committed) holds each KS cell's medians and `ln r`; any reader recovers the sealed composite. Fix:
the raw timing lines of rule 4 and of rule 7's KS and R-W/C cells, the G10b blind-comparer output for groups KS and COLD,
and part B's and part H's warm-up prints of those arms go only to the sealed file (scratch and bank ref, sha256
committed); the committed record holds their sha256. Also say once that an answer of KERNEL-SLOWER or KERNEL-FASTER
(rule 4) or COLD-KERNEL-LEAST / NOT-LEAST (rule 7) with `exp(L)` reveals the common sign and a bound, and that this is
accepted (or not) under course (b).

**B2 (blocks). Rule 7's trials cannot meet the tie rule as written; cold cells void by construction.** Where: `:370-375`
(rule 7: one step, or a window of one byte), `:436-440` (the tie), `:517-521` (G8 runs on T2 and T5 whole). Made-up
outcomes: (a) read literally, K-S/C's one-step digest never equals the 256-step equality file's digest; every trial is
void, no cell is read, COLD-NOT-READ. (b) Read as a prefix (step 0 of the file), the bit-class arms pass, but ORT's and
rten's batch graph at `T = 1` runs a matrix-vector kernel where G8's TRUE run at `T = 256` ran a matrix-matrix kernel;
row 0's bits can differ while two runs at `T = 1` agree, the twice-run distance is 0, and every ORT and RT trial voids.
KS's `forward` over one position against its 256-position TRUE run is in the same position. The answer then turns on how
the instrument's author reads an unwritten case. Fix: for rule 7, a trial is tied by its one step of logits equal to step
0 of the equality file for T2 (bit class), and for KS, ORT and RT equal to that arm's own TRUE run at a window of one
byte of T2, made in G8 (twice, with its twice-run distance), with the tie at the twice-run distance as for the other
regimes.

**B3 (blocks). The page timer has no planted fault.** Where: G10a (`:548-554`) is K-S in Node only; G10b grades the
GATE group, which is Node only. Rules 4 to 7 and half of rule 3 are read in Chromium by the page's `performance.now()`,
a different reader (relational H5 names it as such), and the stake's own M-PLANT-OBS row (`:719`) says a plant must fire
on the carrier of record. A page timer that does not see work (a clamped or frozen clock, a renderer whose passes are
not the timed ones) is convicted by nothing; `crossOriginIsolated` and the tick are printed, not gated. Made-up outcome:
the page timer reads a constant 0.1 ms tick floor on every pass of a renderer that lost isolation; every Chromium null
and real ratio is near 1, every Chromium speed rule reads NOT-SEPARATED, and G10a and G10b are green. Fix: run G10a's
design also as a GATE/Chromium group (K-S/C on the four pinned cores, A, A', A'', P2-doubled and P14 in one page), with
the same green condition, entering each Chromium rule's NOT-READ through G10a and G10b; and make `crossOriginIsolated`
true and the measured tick at or below 0.005 ms an EXACT row of G10a in the page.

**B4 (does not block). G8's condition (ii) cannot fail.** `d` is the largest absolute difference of a logit, a metric.
A plant is non-void only when `d(plant, TRUE) > 10 max(t1, t2, t3) >= 10 t3`, and then
`d(plant, kernel) >= d(plant, TRUE) - d(TRUE, kernel) > 9 t3 >= t3 = d(TRUE, kernel)`. So (ii) holds for every non-void
plant, and the gate's whole power is condition (i) (some plant (a) and (b) moves the logits more than ten times the
floor). The gate still fails when it should (P8 drives `t3` up and makes the plants void), so no criterion needs to
change; the text should say that (ii) follows from the VOID rule, and the sentence "So a green G8 says" stands on (i).

**B5 (does not block). The GATE group's second null has no form in the sheet.** G10a's nulls are A/A' and A/A''
(`:551-552`); the sheet's timing lines know `nullA` (A, A2) and `nullB` (B, B2) only, and G10b asks the blind comparer
for the GATE group EXACT. Fix: state the encoding the instrument writes (for example A'' passes as arm `B2` of a `nullB`
pair whose arm `B` lines are A's null-block passes) in section 8, so the operator's mapping is fixed before the read.

**B6 (does not block). Two plants share the name P2, and the pre-review block names a plant the text does not define.**
G2's P2 is a flipped bit (`:483`); G10a's P2 is doubled work (`:549`); the block calls the second `P2-doubled` and adds
`P10-null` (`:861`), which appears nowhere in section 8 (P10b is "printed, deciding nothing"). Fix: rename G10a's plant
P2-doubled in the text, and either define P10-null (the A/A' null, which must read NOT-SEPARATED) or drop it from the
block.

**B7 (does not block). The reason given for rules 4 to 7's precondition is false in one reachable case.** `:330-331`:
"EQ-PAGE-ALL-EQUAL, which holds K-S/C to the bit class". EQ-PAGE compares the page with Node; if EQ-NEW is DIFFERS
(K-S against H-R, say), EQ-PAGE can still be ALL-EQUAL, and K-S/C is held to K-S, not to the bit class. The rule itself
is coherent (it requires the page to run what Node runs); the clause should read "which holds K-S/C to K-S in bits on
every core it is timed on". Requiring EQ-NEW-ALL-EQUAL as well would change a criterion and is the lead's.

**B8 (does not block). P7's sector is overstated.** `:509-510`: "Nonzero in: every EXP call whose reduced argument is not
0". Moving `C7` by one unit in the last place (about `1.5e-11` at `C7 = 1.98e-4`) moves `r*C7` by at most about `5e-12`,
under a tenth of one unit in the last place of `C6 + r*C7` (about `1.2e-10`); it changes the rounded result only near a
rounding edge. Over the millions of EXP calls of a run some outputs change, so the plant convicts; the printed count
should be the count of EXP calls whose output bits change, not of calls with `r != 0`.

## (3) The question, and the sheet

The stake still asks what the research lead asked: the kernel's lane GW (the reading of "adapter" is open for the lead,
section 17) on 27 sets of weights, among them a trained v6 skeleton and cores whose values are a timing axis of their
own (rule 8, new in this mend), against the trace engine natively, in Node and in a page, the Rust referee, ONNX Runtime
Web, rten and RATCHET's page engine; "a repo for evaluating another in browser option" is read as RATCHET, with rten as
the second candidate. The sealing course (b) keeps rule 4 and rule 7's page-engine cells in the experiment and puts their
numbers to the lead, which keeps the comparison the lead named.

The sheet gives no expected value and no result: it gives definitions, seeds, constants by their bits, the defining
text of `S2`, file formats and formulas. It names no engine under test and no rule's answer. Section 9 defines
"separated", `L` and the bound as arithmetic on lines labelled by arm letter (`A`, `B`, `A2`, `B2`, `P`), not which
cells are compared, which engines made them, or what any rule expects; the stake says this in section 9. This reader
takes that as meeting `PROCESS.md:85-86` ("gives no values, and does not state the rule under test"); the alternative
(strip "separated" and the bound from the sheet) is the feasibility reader's option (b), and the mend chose (a) with its
reason. The sheet's title no longer carries the registration; `v` is renamed `u`; the command lines, digest format,
counts, void scope, median and `ln r` formulas, refused core and refused steps are written.

## Verdict

fix first. B1, B2 and B3 change what is committed, how a cold trial is tied to its work, and which gates serve the
Chromium rules; each is a change to a rule. B4 to B8 are wording that changes no criterion.
