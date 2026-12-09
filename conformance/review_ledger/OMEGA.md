# Review ledger: OMEGA (`conformance/omega/`, `engine/kernel/`), 2026-12-09

Every review in the area, every numbered item in it, and where each stands. Read at `origin/main` `1589a890`, the unmerged
branches `kernel/*`, `omega/*`, `stake/*`, the bank refs `refs/bank/*`, the session scratch folders, `.claude/drafts/`, and the
subagent transcripts of session `4066a70d`. Branch `harden/ledger-omega`. Six readers took one part each (A, B1, B2, C, D, E below); each
row was checked against the reviewed document or its frozen successor, cited by file and line. The log is
`conformance/review_ledger/OMEGA_LOG.md`.

Statuses: APPLIED (the document or its successor carries the fix, line cited); MOOT (superseded or closed, successor cited);
OPEN, FIXED NOW (fixed in this pass, commit cited); OPEN, NEEDS AN AMENDMENT (the document is frozen; the amendment's
paragraph is written in its part); OPEN, NEEDS A RUN (the run and what it reads); OPEN, THE LEAD'S (a choice the documents
do not settle, or a request to soften, drop or reverse a claim; the question is stated).

## Counts

| part | reviews | items | APPLIED | MOOT | OPEN, FIXED NOW | OPEN, NEEDS AN AMENDMENT | OPEN, NEEDS A RUN | OPEN, THE LEAD'S |
|---|---|---|---|---|---|---|---|---|
| A | 16 | 179 | 159 | 10 | 4 | 1 | 2 | 3 |
| B1 | 9 | 285 | 267 | 1 | 0 | 16 | 0 | 1 |
| B2 | 22 | 328 | 311 | 7 | 1 | 6 | 1 | 2 |
| C | 23 | 206 | 192 | 4 | 1 | 1 | 1 | 7 |
| D | 13 | 250 | 237 | 11 | 0 | 0 | 1 | 1 |
| E | 11 | 251 | 237 | 0 | 1 | 2 | 4 | 7 |
| **all** | **94** | **1499** | **1403** | **33** | **7** | **26** | **9** | **21** |

"Reviews" counts review documents and the stakes that claim a review (part A counts 7 stakes that record none; part B2
counts SPEC_TRACE, whose one blind review has not run). Rows marked "(n items)" count n. Part C's X1 and X2 are faults this
ledger found in B2-BRIDGE outside any review; they are counted.

What the count rests on: 1,403 items carry their fix in the record, cited by line. 15 rows of part C (ABSORB-1, DIAL-1, DIAL-3,
DBETA-1, JOIN-INPUTS-1, JOIN-UNCERT-1, NODES-READ-1, OFFSET-1, COLOUR-1, CROSSFACE-1, RUNG-3) read items from the record's own
list because the review text is in no ref, scratch folder or transcript found; they are APPLIED against that list.

## Reviews brought into the record in this pass

Twenty-one review texts were in no git ref. Each was committed alone, then moved alone into
`conformance/review_ledger/sources/`, verbatim; `sources/README.md` (`bf5db732`) gives each file's origin and sha256. Where a
provenance comment opens a file it is the only line added; SPEC_S1X's and MOVING-READ-1's are byte-exact. The frozen stakes
that cite `array_review/`, `orient_review/` or the lost `open2/` paths find these texts in `sources/` under the names below.

The FIRST-HEAT-3 stake review also reviewed FIRST-HEAT-2's E2 draft, which sits only on the unpushed branch
`papers/drafts-2026-12-07`. Its E2 half is withheld from `sources/` by rule. The first commit of the file, `d59d3200`, still
carries the E2 half in this branch's local history; nothing is pushed. Whether to drop that commit before any push is the
lead session's call.

| review | in `sources/` | commits (added, moved) | from |
|---|---|---|---|
| SPEC_S1X (B1-B5, M1-M9, m1-m9, last check L1-L6) | `SPEC_S1X_REVIEW.md` | `65bf3da5`, moved `d966b8a1` | byte-exact: sha256 `b1e753d8a3233618...`, the digest the reviewer printed |
| MOVING-READ-1 (three reads) | `MOVING_READ1_REVIEW.md` | `61a72598`, `bc64e770` | transcript, Write and two appends |
| BARRINGTON-1 | `BARRINGTON1_REVIEW.md` | `232b428b`, `f2f95c3d` | transcript, final report |
| FIRST-HEAT-3 stake (its FIRST-HEAT-3 half) | `FIRST_HEAT3_STAKE_REVIEW.md` | `d59d3200`, trimmed and moved `400def5b` | transcript, final report |
| ARRAY-DRIVE-1 stake | `ARRAY_DRIVE1_REVIEW.md` | `325d9670`, `835b2026` | transcript, five heredoc writes |
| FRAME-ORIENT-1 | `FRAME_ORIENT1_REVIEW.md` | `3133ac58`, `74863d33` | transcript |
| SIXTEEN-FORCED-1 | `SIXTEEN_FORCED1_REVIEW.md` | `73d89cbd`, `0e0f7e59` | transcript |
| KERNEL-READ-2 | `KERNEL_READ2_REVIEW.md` | `e38093e7`, `d6e4b01f` | transcript |
| RIPPLES-1 (both parts) | `RIPPLES1_STAKE_REVIEW.md` | `32059771`, `87453ee9` | scratch |
| RIPPLES-2 | `RIPPLES2_STAKE_REVIEW.md` | `a734e274`, `e28003e9` | scratch |
| RIPPLES-3 | `RIPPLES3_STAKE_REVIEW.md` | `b5984ad1`, `57f8d8cc` | scratch |
| SPEC_S1X amendment 7 (lanes C, D) | `SPEC_S1X_AMEND7_REVIEW.md` | `165d35f5`, `1434b24d` | scratch |
| SPEC_TS amendment 1, and its draft as reviewed | `SPEC_TS_AMEND1_REVIEW.md, SPEC_TS_AMEND1_DRAFT.as_reviewed.md` | `1a57ea65`, `8fc8c8cb`, `bf1ba87e`, `8884f2e5` | scratch; `.claude/drafts/ts_tier/` |
| SPEC_L2 (with its last check) | `SPEC_L2_REVIEW.md` | `68a9e4c3`, `4bc06e1b` | transcript, Write and append |
| SPEC_S1P | `SPEC_S1P_REVIEW.md` | `ba7a57d9`, `ff4306b3` | transcript |
| SPEC_S1R | `SPEC_S1R_REVIEW.md` | `9de3970b`, `623b9c9a` | transcript |
| SPEC_L1 (two rounds and an addendum) | `SPEC_L1_REVIEW_ROUND1.md, _ROUND1_ADDENDUM.md, _ROUND2.md` | `7e6b65d2`, `fd42be84`, `580fb2dc`, `f6b84e41` | transcript |
| SPEC_GOLDWORM | `SPEC_GOLDWORM_REVIEW.md` | `47d5320e`, `85cc289f` | transcript |
| SPEC_WC (two blind reviews, with WORD-COST-1 to -3) | `SPEC_WC_REVIEW_1.md, SPEC_WC_REVIEW_2.md` | `8d4a4834`, `b8c15be9`, `1980fc25` | the UNIFY ledger's recovery |
| SPEC_WC amendment 3, with the drafts it read | `SPEC_WC_AMEND3_REVIEW.md, SPEC_WC_AMEND3.as_reviewed.md, .before_freeze.md` | `4e4b2d21`, `85ce386f`, `0684327c`, `ad829595` | `.claude/drafts/wc_amend3/` |

Still not found anywhere: DRIFT-1's first review (the record names none); the reviews behind the 15 part-C rows above; any
review of FRAME-CHECKS-1, -DERIVE-1, -JOIN-1, -SIXTEEN-1, -THIRDS-1, -WORDS-1, HELD-READS-1B, NU-DERIVE-1, KERNEL-READ-1 (the
stake says none was run), S1X amendments 1, 3, 4 and 8's amendment 1; the reviewers' Python and Rust scratch checks (kept
out of the repository in any case); ARRAY-DRIVE-1 drafts V3 to V7; the SPEC_WC and SPEC_L2 drafts as reviewed.

## Fixed in this pass (besides the reviews above)

| commit | file | fix | evidence |
|---|---|---|---|
| `848282a5` | `conformance/omega/B2_BRIDGE_CORRESPONDENCE.md`:32, 63 | `g_S1R(16) = arctan(sqrt(3/32))` is `0.297123` rad, `Delta_g` is `0.488276` rad (were `0.297129`, `0.488269`) | `B2_BRIDGE_RUN.txt`:10, 14 (`0.29712252`, `0.488276`); `atan(sqrt(3/32)) = 0.2971225` |
| `1ee3cda0` | `conformance/omega/FIRST_HEAT1_AMEND1_RESULTS.md`:29-33 | the source sentence cites campaign 117's frozen read (C-OUT at one Planck length, C-UNPRICED at the measured width) instead of the unfrozen draft's closure | `FIRST_HEAT2_RESULTS.md`:12 row C; `FIRST_HEAT2_STAKE.md`:156-162; `first_heat2_prefreeze/REVIEW.md` item 7 |
| `f308fb0c` | `engine/crates/holon-draw/web/draw.js`:14 | header: bytes 48..51 reach the shader as `I_META`; only tag @44 is never pointed at (comment only) | same file `:2298` `vertexAttribPointer(I_META, ..., at + 48)`, `:754`, `:804`; DRAW_ABI REVIEW_1 N4 |

## Open items, worst first

Each is one row in its part, with its evidence there.

**The open items that touch the tower's floors and its summary pages:**

- **E, `nu_gaps_prefreeze/REVIEW.md`, items 2a, 5d, 6 and 7.5 (NU-GAPS-1, the lead's).**
  2a: should an amendment record that the identification `m_light = rho_Lambda^(1/4)` was made at `98cae98`, before the rule,
  and that `rho_Lambda^(1/4) ~ sqrt(Dm2)` was a known coincidence?
  5d: for two results of one date within 10 % in precision, must H hold on both (and K need the reference result)?
  6 (K-R3): is R3's tension (the sum bound or `N_eff` applied to a state the stake says exists) recorded as a K branch of the
  rule, or does it stay an unmet requirement?
  7.5: should the stake say that J1's ratio `1.929` sits at the edge of its band, so `m1` spreads 25 % from the walk alone?
- **E, FIRST-HEAT-3 stake review, FH3-M4 (`FIRST_HEAT3_STAKE.md`:283), and E2-M4 (E2 draft, unpushed branch, l.91-92 and
  l.196-197) (the lead's).** The frozen stake says B-HOT-QUIET "is true by construction of H0 and S-TH; it is not a hit", and
  the E2 draft says the same of `E2 = 1` under P-CM. Do these stand under the maximal ("A hit means we were right or we
  converged ... Never report either as 'not a hit'"), or are they reworded by amendment, e.g. "forced by H0 and S-TH; the run
  checks the walk's discreteness"? E2's should be settled before its second review and freeze.
- **C, B2-BRIDGE stake, X1 (needs an amendment; part C, A1).** The frozen hand values `g_S1R(16) = 0.297129`,
  `g_S1R(512) = 0.054116`, `Delta_g = 0.488269` (`B2_BRIDGE_STAKE.md`:102, 118-123, 187) are `0.297123`, `0.054074`,
  `0.488276` by `atan(sqrt(3/32))`, `atan(sqrt(3/1024))` and `pi/4` minus the first, as `B2_BRIDGE_RUN.txt`:10, 12, 14 print.
  The branches grade on the formulas; no read moves. The correspondence is fixed (`848282a5`); the stake needs its amendment.
- **D, `read1_prefreeze/REVIEW_V1.md`, V1 19 (the lead's).** `holon-closure/src/walk.rs`:1 and :90 say "travel, then read";
  its `step` (:96-103) and `engine/kernel/src/10_walk.wat` apply the coin (the read) first, then the shift (the travel), and
  `READ1_STAKE.md` section 17 promised a wording-only fix of the header. `CLAUDE.md` step 4: "A frame is a travel and then a
  read. Run it as a read and then a travel and you get the mirror walk." Which order do the header, the code and step 4 carry?

**All open items, worst first:**

1. **A, `ONE_READ1_AMEND7_REVIEW.md`, M1-M2 as kept. NEEDS AN AMENDMENT (part A, A1).** Amendment 7 section 2.5: "No row is
   read twice, except under an amendment committed alone that says what was seen." TS's rows were read twice more at
   `6195389b` (`conformance/omega/one_read1/TS_REREAD.md`) with no amendment committed before them. Both rereads equal the
   first read at `201b67f0` but for the lead-word line.
2. **D, `read1_prefreeze/REVIEW_V1.md`, V1 19. THE LEAD'S.** `holon-closure/src/walk.rs`:1 and :90 say "travel, then read";
   its `step` (:96-103) and `engine/kernel/src/10_walk.wat` apply the coin (the read) first, then the shift. `READ1_STAKE.md`
   section 17 promised a wording-only fix of the header. `CLAUDE.md` step 4: "A frame is a travel and then a read. Run it as a
   read and then a travel and you get the mirror walk." Which order do the header, the code and step 4 carry?
3. **C, B2-BRIDGE, X1. NEEDS AN AMENDMENT (part C, A1).** The frozen stake's hand values: `g_S1R(16) = 0.297129` (true
   `0.297123`), `g_S1R(512) = 0.054116` (true `0.054074` = `atan(sqrt(6/2048))`), `Delta_g = 0.488269` (true `0.488276`). The
   branches grade on the formulas; no read moves.
4. **A, SIXTEEN-FORCED-1 review, M1 root. THE LEAD'S.** The reviewer: once colour is the corner bits and the first weak bit is
   the beat, "1 of 65,536" is arithmetic; what the walk forces is that the single allowed second weak bit is the walk's own
   label. Should `CLAUDE.md`:27, :57, `STEELMAN.md`:557 (and :33, :297, :311, `README.md`:182, `CAMPAIGNS.md`:1060) say so
   (exact text in "Proposed changes", P2)?
5. **A, `DRIVE_PROGRAM1_REVIEW.md`, 7b. THE LEAD'S.** "computes `AC^0[2]` on the 4-grid" (`PRIOR_ART.md` C46, `CAMPAIGNS.md`:302,
   `BARRINGTON_LINE_SUMMARY.md`:11, :32) states an equality; the record supports "within `ACC^0[2]`" (Barrington, Straubing and
   Thérien 1990). Change the wording (P1)?
6. **B2, `SPEC_TRACE.md`. NEEDS A RUN.** A draft "for one blind review, then a freeze committed alone" (:3, :421); the review
   has not run. The run: one blind review, the audit, the freeze.
7. **E, `first_heat3_prefreeze/AMEND1_REVIEW.md`, M5. NEEDS A RUN.** G-A pins the base-grid builder while A2 uses `late_on` on
   `ext_grid`; the owed SPEC_S1X amendment 8 builder, then G-A rows 1-4 and G-A2x with its plant rerun on it, before A2 is read.
8. **E, `RIPPLES3_AMEND1_REVIEW.md`, N1. NEEDS A RUN.** `ripples3_host.rs` is untracked in `wt-ripples-reads` and its gate
   records are uncommitted; commit the host alone with its digest named, then run the gates.
9. **B1, SPEC_S1X amendment 8 (lane W), gate XW5 (found by part B1, not a review item). NEEDS AN AMENDMENT.** XW5 decides
   outcome (d) (`kernel/lane-w:SPEC_S1X_AMEND8.md`:351, :377) and names no plant; no WP row turns it red.
10. **E, FIRST-HEAT-3 amendment 1, CODE-a. NEEDS AN AMENDMENT (part E, A2).** The frozen amendment names
    `gate_w/fh3_ga.sh`; the script that ran is `fh3_ga.mjs`, on `kernel/lane-w` only.
11. **E, RIPPLES-3 stake review, U1. NEEDS AN AMENDMENT (part E, A1).** The reviewer found `462` against a printed `456`; the
    frozen stake (`RIPPLES3_STAKE.md`:376) now prints `461` at `0.666`, and the committed TSV under the stake's own bracket rule
    gives `462.7` at `log10 omega = 0.6662` (W-POISSON `207.9` and W-ROOT `115.1` agree with their printed values). No branch
    moves.
12. **B1, SPEC_S1X review: B1 (b), B3, B4 (L, B), B5 (wt-orient), M1.2, M1.3, M2, M3 (b), M3 (c), M4.4 (L), M5, M6.3/M6.4,
    M8, m1, m3, m5. NEEDS AN AMENDMENT (part B1, A1 lane L, A2 lane B, A3 FRAME-ORIENT-1).** The frozen spec lists them in
    appendix A "to be applied when each lane is bound"; lanes L and B have no binding amendment on any ref, and B5's
    `wt-orient` `holon-gpu` bytes sit only in `refs/bank/2026-12-07/omega/frame-orient1-run` (`43d289a1`).
13. **B2, SPEC_S1R review 12b. NEEDS AN AMENDMENT.** No gate compares the marks with `Frame::digest` of the referee's pack
    (SCAFFOLD section 6 item 3).
14. **B2, SPEC_GOLDWORM review S4, N1, N2. NEEDS AN AMENDMENT.** T4 is 200 steps (51,200 logits, last step 199), not 65,536
    logits and step 255 (`gw-logits` row, :479); the Qwen page count covers 18 layers while `phone_engine` allocates 24; "stored
    parts 1,135,488 floats" (:325) leaves out the atom pools.
15. **B2, DRAW_ABI REVIEW_3 N2 and REVIEW_2 NOTE 5. NEEDS AN AMENDMENT.** DG8(c) has no plant that can turn it red (P27
    proposed); the procedure sentences still sit in section 8, Outcomes.
16. **D, `read1_prefreeze/REVIEW_V1.md`, V1 7. NEEDS A RUN.** READ-1's dose-line bars are printed only by CAL-1, in the run;
    the READ-1 instrument (`wip/read1-instrument`) is unbuilt.
17. **Runs owed from reviews, no record changes:** E FIRST-HEAT-2 U12 (the `Delta L = 2` washout of the `m1` direction, campaign
    121); E E2-M3b (an operational definition of a read that gives a Majorana mass); C COSMOS_TWO_PORTION A1 (the static portion
    feeding the organised one: `w(z)`, the crossing, the share); A FRAME-ORIENT-1 F3 ext (the sidereal table from the SME Data
    Tables, arXiv:0801.0287, for `j = 4`, even `c^(6)`, rank-4 matter) and F7 cite (the PRD reference of Piran and Ofengeim,
    arXiv:2308.03031).
18. **The lead's, each a question stated in its row:** B2 Q0-LAND (commit and freeze Q0 on a rebased memory map, or close
    it); B2 WC amendment 3 S7b (build a referee-only walk so WB3 reads on the full section?); B1 SPEC_TS R3b (does a ONE-READ-1
    amendment state A4's `0.0` as a rounding outcome?); C BELL-1 H (keep PC-1's edge `0.30`, CROSS-LOW and SEP-HOLD, or
    restate them before the run?); C COSMOS U3, U5, F3b, A2, A5b, A6; E FH3-M4 and E2-M4 (the reviewer asked for "it is not a
    hit" on two by-construction rows; the maximal reads a hit as right or converged); E NU-GAPS 2a, 5d, 6 (K-R3), 7.5; E
    RIPPLES-3 amendment 1 N6; A ARRAY-DRIVE-1 amendment 7 M1(d) (fix F5 is written for `WALK_FIRST.md`:17 on
    `omega/array-drive1-run`, outside this worktree).

Also seen by part B1, outside the review items: `S1X_RESULTS.md` has diverged (amendment 6's sections and letter are on
`kernel/s1x-build` only; the join is owed), and `SPEC_S1X_AMEND2.md`:3-4 counts lane R's review as six should-fix and two
corrections where the review has seven and three (amendment 2 applies all ten).

## Proposed changes to root documents and papers (exact text; none applied)

From part A:

Both are OPEN, THE LEAD'S; the text is offered for the lead's ruling, not applied.

P1 (DRIVE_PROGRAM1_REVIEW item 7b).
- `PRIOR_ART.md`:52 (C46). Old: "Where the walk sits among the complexity classes: `AC^0[2]` on the 4-grid, `ACC^0[6]` on
  the axis 8-grid, `NC^1` from the full 8-grid up," New: "Where the walk sits among the complexity classes: within
  `ACC^0[2]` on the 4-grid, within `ACC^0[6]` on the axis 8-grid, `NC^1` from the full 8-grid up," and add "Barrington,
  Straubing and Thérien (1990)" to its credits column.
- `CAMPAIGNS.md`:302. Old: "computes `AC^0[2]` on the 4-grid, `ACC^0[6]` on the axis 8-grid and" New: "computes within
  `ACC^0[2]` on the 4-grid and within `ACC^0[6]` on the axis 8-grid, and".
- (Record, not root) `conformance/omega/BARRINGTON_LINE_SUMMARY.md`:11 Old: "It computes only **`AC^0[2]`**" New: "It
  computes within **`ACC^0[2]`** (BARRINGTON-4 R1; AND of `n` bits over the nilpotent `Q_8` needs a program of exponential
  length, Barrington, Straubing and Thérien 1990)"; and :32, Old: "**`AC^0[2]`**" New: "within **`ACC^0[2]`**".

P2 (SIXTEEN-FORCED-1 review, M1 root). `CLAUDE.md`:27, after "Of 65,536 ways to set that bit, the walk's is the only one
that gives a generation," insert: "(that count is arithmetic once colour is the corners and the first weak bit is the
beat; what the walk forces is that the one bit is its own label)". `CLAUDE.md`:57, Old: "one generation's hypercharges,
the reading forced by the walk (1 of 65,536);" New: "one generation's hypercharges, the reading forced by the walk (the
one second weak bit of 65,536 is the walk's own label; colour 6 of 96);". `STEELMAN.md`:557, Old: "1 reading of 65,536,
every one walked in Lean" New: "the one reading of 65,536 is the walk's own label, every one walked in Lean".


From part B1:

None from this slice.

**The lead's question (R3b, SPEC_TS review ruling (3)).** The reviewer asked that ONE-READ-1's shared-path amendment "also names
A4's mechanism, so its `0.0` is not mistaken for structure". SPEC_TS section 12 says A4's `0.0` is the last read's trace change
falling below half an ulp, "a rounding outcome, not structure, on every kind"; ONE-READ-1's stake maps A4's equal widths to step 5's
constant read, "constructed in G3", and its amendment 1 keeps A4 as "EXACT `0`" with no mechanism; G3 A4 is already read PASS
(`main:conformance/omega/ONE_READ1_RESULTS.md:95`). Does a ONE-READ-1 amendment (or ruling) state A4's mechanism in those words, or
does the stake's framing stand with SPEC_TS section 12 as the only statement of it?


From part B2:

P1. `CAMPAIGNS.md`, the row at line 969 of `origin/main`. Old: `| kernel tiers | \`kernel/draw-abi\`, \`kernel/d1\`, \`scaffold/s5\`, \`scaffold/q0\` | work in progress, in the bank refs |`. New: `| kernel tiers | \`kernel/draw-abi\`, \`kernel/d1\` (on origin), \`scaffold/s5\`, \`scaffold/q0\` | DRAW_ABI (\`dfbcbb08\`), A1 (\`803cb0ea\`) and D1 (\`da08f3fb\`) frozen and built on \`kernel/d1\`; Q0's contract and stake reviewed twice and revised, held only in \`refs/bank/2026-12-07/scaffold/q0\`, never committed or frozen (the lead's: commit and freeze, or close) |`.
No change to `STEELMAN.md`, `CLAUDE.md`, `PRIOR_ART.md` or any paper is proposed from this slice.


Parts C, D and E propose no root-document text (D's question on step 4 is open item 2).

---

## Part A: ONE-READ-1, DRIVE-PROGRAM-1, ARRAY-DRIVE-1, KERNEL-READ, FRAME-*, SIXTEEN-FORCED-1

Labels F, A, P and U in this part are local to it.

Read at `origin/main` = `1589a890` (worktree `.claude/wt-ledger-a`), branches `omega/one-read1-hosts` (`6195389b`),
`omega/one-read1-run`, `omega/array-drive1-run`, and the session transcripts under
`~/.claude/projects/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/subagents/`. "main:" below means
`origin/main` at `1589a890`. Nothing was edited, committed or run.


### one_read1_prefreeze/review/REVIEW.md — main
Reviewed: `one_read1_prefreeze/STAKE_as_reviewed.md`, not frozen; successor `ONE_READ1_STAKE.md`, frozen 2026-12-07,
then amendments 1 to 7. Verdict: 5 MUST-FIX, 4 SHOULD-FIX, plus flags in "What checks out" and "What the run can and
cannot establish".
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| U1 | `readop` is `diag(e,1,1)` in 3D, not CP; the identity with `R_n(e)` holds only because the travel is real; keep that explicit. | APPLIED | main:conformance/omega/ONE_READ1_STAKE.md:133-136 "In three dimensions `readop` is a different map ... not completely positive" |
| U2 | Rank one for every member is MOVING-READ-1's T1 and T2, not `J_sq`; cite those. | APPLIED | ONE_READ1_STAKE.md:54-56, 263, 394 "rank one for every member is MOVING-READ-1 T1 and T2" |
| U3 | The origin's zero rate needs `origin_no_turn` and `R_n(e) n = n` and is a consequence of the class's definition, not a finding. | APPLIED | ONE_READ1_STAKE.md:144-145, 264 (theorem, read as gate G7) |
| U4 | The CPT identity holds iff `n_y = 0`; a T-odd generator stays in `C` as a reduced map; keep the `C_T` handling. | APPLIED | ONE_READ1_STAKE.md:98-99, 109-112 "It is outside `C_T`, not outside `C`" |
| M1 | SPLIT can never fire because FAULT comes first and G0 (ii) is a FAULT gate; restate SPLIT before FAULT or delete it. | APPLIED | ONE_READ1_STAKE.md:323-325 "**SPLIT** (checked before FAULT). G0 (i) and (iii) green, G0 (ii) red for exactly one floor's inline copy" |
| M2 | R3 and R4 are settled by a 3x3 eigenvalue before the run; make the node law a gate G9 and fix section 7's table. | APPLIED | ONE_READ1_STAKE.md:234-240 (G9, `1e-12` relative, tighter than the review's `1e-9`), 265 "theorem (3x3 eigenvalue) \| G9" |
| M3 | The shareability edge is missing and R2 cannot fail; replace R2 by a reported count with HELD-CHARGE-1's rule, read thirds per orbit. | APPLIED | ONE_READ1_STAKE.md:274-282 (R2 with (i), (ii)), 225-228 "read per orbit ... never through the lattice mean" |
| M4 | No plant can turn a staked read red; add P9 (place-dependent width) and P10 (ramped floor-2 width) with landing values from the referee. | APPLIED | ONE_READ1_STAKE.md:316-317 (P9, P10; P10 landed off the grid on a Node port before the freeze); on the referee before any tier read: main:conformance/omega/ONE_READ1_AMEND1.md:20 "P9 108 of 108 ... P10 `98.857 %`" |
| M5 | No branch covers tiers that do not exist; add NOT-READ. | APPLIED | ONE_READ1_STAKE.md:321-322 (NOT-READ first), 183-191 (tier table) |
| S1 | The scope sentence is false for floors 3 and 4; restate it. | APPLIED | ONE_READ1_STAKE.md:147-151, the reviewer's text |
| S2 | H3 contradicts check C7; state the five prices. | APPLIED | ONE_READ1_STAKE.md:70-72, the reviewer's text |
| S3 | The distance to the crossing is 5.26 deg, not 9 deg. | APPLIED | ONE_READ1_STAKE.md:239-240 "the nearest grid angle, `60°`, is `5.26°` from it" |
| S4a | G6 (a), (b), (d) and section 8's `R_A` involve no read; check once. | APPLIED | ONE_READ1_STAKE.md:217-218 "G6 the spine, checked once", 292-293 "`R_A` involves no read and is checked once" |
| S4b | G6 (e) is HELD-CHARGE-1 Part A and COR-1, banked; say it earns nothing. | APPLIED | ONE_READ1_STAKE.md:224-225 |
| S4c | P8 has no landing value. | APPLIED | ONE_READ1_STAKE.md:315 "reads `-3.388e-5` (off the grid ...)" |
| S4d | R1's 0.2 % bar is not derived; derive it or state it as chosen. | APPLIED | ONE_READ1_STAKE.md:270-273 "The bar is FRAME-SIXTEEN-1's, chosen there", with its off-grid behaviour in `kappa` |
| U5 | H1 holds by construction; "one read" means one formula, not one shared `(n, e)`. | APPLIED | ONE_READ1_STAKE.md:9-12, 54-57 |
| U6 | ONE shows the tower's reformulated carriers share one formula, not that the walk's read is one class (B3). | APPLIED | ONE_READ1_STAKE.md:150-151, 153-158 |
| U7 | Section 8's sizes are reported, not tested. | APPLIED | ONE_READ1_STAKE.md:284 "(reported; no outcome staked)" |

### ONE_READ1_AMEND7_REVIEW.md — main
Reviewed: amendment 7 draft `98ada586`, not frozen; successor `ONE_READ1_AMEND7.md`, frozen 2026-12-09 (`79907863`).
Verdict: FREEZE AFTER FIXES (8 must-fix, 8 should-fix).
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | 2.3's first case sanctions a reread after values are seen; TS's rows are the rows read on kernel `06805289…`, a letter binding another kernel moves nothing. | APPLIED | main:conformance/omega/ONE_READ1_AMEND7.md:128-131 "A letter that binds another kernel does not move them either" |
| M2 | 2.3's second case gives a withhold after values are seen; fix the record at the binding, reruns only under a ruling committed alone. | APPLIED | ONE_READ1_AMEND7.md:121-127 |
| M3 | NOT-READ's consequence was narrowed; every tier's rows uncounted, amendment 5 item 6 stands. | APPLIED | ONE_READ1_AMEND7.md:125-127 "every tier's rows, WC's, lane R's and TS's, are reported as uncounted" |
| M4 | The draft replaces item 3's TS row and item 5's sentence without saying so; add 2.0 and update LETTERS.md. | APPLIED | ONE_READ1_AMEND7.md:3-6, 71-79; main:conformance/omega/one_read1/LETTERS.md:13 |
| M5 | Section 14's (c) list was amended; "What was seen" understates what remains. | APPLIED | ONE_READ1_AMEND7.md:40, 42-43, 56-58, 62-64 |
| M6 | The binding's evidence does not match `TS_RESULTS.md` (TSG6 not green, TSG2 three lines, TSG3/TSG4 twice, TP20/TP24 under rulings, line count). | APPLIED | ONE_READ1_AMEND7.md:31-39, 93-101; main:conformance/omega/one_read1/TS_NOT_D.md:22 "XK0, XR4, XG4 and XK5 GREEN", :46, :83 |
| M7 | The plants cannot convict the check's real path; name A7-P1a to d and A7-P2 on committed bytes; one parser for file and git. | APPLIED | ONE_READ1_AMEND7.md:103-107, 160-171; read: main:conformance/omega/one_read1/ts_notd_plants.txt (each exits nonzero naming its item) |
| M8 | "What was seen" names a WC job that had ended; record both jobs and what the first printed. | APPLIED | ONE_READ1_AMEND7.md:22-28; main:conformance/omega/ONE_READ1_TIERS_LOG.md:16, 28 (`a1cfef50`, committed alone) |
| S1 | Fix the time of the TS read and the branch read, not only the earliest time. | APPLIED | ONE_READ1_AMEND7.md:84-85, 135-136 |
| S2 | The reading host never ran on a kernel; digest edit, kernel dry run, A5-P1 on the bound host, lead word naming amendment 7. | APPLIED | ONE_READ1_AMEND7.md:109-116; main:conformance/omega/one_read1/host_ts_kernel_dry.txt; ONE_READ1_RESULTS.md:158-179 |
| S3 | Bind the referee `two_sector.rs` digest as well. | APPLIED | ONE_READ1_AMEND7.md:89-92; TS_NOT_D.md:17, 72 |
| S4 | TSGH, TP29 on ONE-READ-1's host; TSGH, TP29, TSG0t enter no outcome. | APPLIED | ONE_READ1_AMEND7.md:114-118 |
| S5 | Separate the research lead's ruling from the session's drafting. | APPLIED | ONE_READ1_AMEND7.md:175-181 |
| S6 | Say what "certified bit for bit" means for NOT-READ under 2.1. | APPLIED | ONE_READ1_AMEND7.md:121-122 |
| S7 | Say which SPEC_TS governs. | APPLIED | ONE_READ1_AMEND7.md:132-133 |
| S8 | Wording: "conditional"; "under section 14 as amended". | APPLIED | ONE_READ1_AMEND7.md:66, 151 "TS's read does not depend on any value" |
| M1-M2 as kept | Section 2.5, written for M1 and M2: "No row is read twice, except under an amendment committed alone that says what was seen." TS's rows were read twice more at `6195389b` (12:04, `omega/one-read1-hosts`; merged as `b0631fef`) with no amendment committed alone before them; `TS_REREAD.md` was committed with the reread's own outputs and says it "replaces the 'no reread' of `ONE_READ1_RULING_ORDER.md`". Both rereads are byte-identical to `201b67f0` but for the lead-word line, so no value was chosen. | OPEN, NEEDS AN AMENDMENT (A1) | ONE_READ1_AMEND7.md:141-143; main:conformance/omega/one_read1/TS_REREAD.md:3-5, 13-16; `git log omega/one-read1-hosts` shows no commit between `85fc1c0f` and `6195389b` |

### Review sections inside ONE_READ1_AMEND1 to AMEND6 — main
These cite reviews of kernel specs, which are ledgered in the kernel slices (TS's `engine/kernel/ts_prefreeze/review/REVIEW.md`
and lane R's, S1X amendments 5 and 6, WC amendments 1 and 2, on `omega/one-read1-hosts` and `omega/one-read1-run`).
Only the findings each ONE-READ-1 amendment says it carries are ledgered here. Amendments 1 to 6 had no review of their
own; CLAUDE.md asks none for an amendment.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| U1 (two-sector tier review) | G2's offset-1 identity and A4 read `0` through the Bloch round trip while the `p` edges are nonzero at 54 of 60 points. | APPLIED | main:conformance/omega/ONE_READ1_AMEND1.md:26-31 (bars derived from rounding, each with a plant) |
| U2 (SPEC_WC amendment 2 review, S1) | Amendment 1's operator-form bounds omit the rounding of turns, pump and travel on two trajectories. | APPLIED | main:conformance/omega/ONE_READ1_AMEND2.md:37-39, 277-280 (section 2's corrected bounds) |
| U3 (SPEC_S1X amendment 5 review) | Amendment 2 (d2) used the wrong norm for `P` (24 for 1). | APPLIED | main:conformance/omega/ONE_READ1_AMEND4.md:128-132 (erratum; `E_R = 256 u` stands, total `200 u`) |

### DRIVE_PROGRAM1_REVIEW.md — main
Reviewed: `DRIVE_PROGRAM1_STAKE.md` draft `8cc59ec6`; successor frozen `344bd2e9`; campaign closed
(`DRIVE_PROGRAM1_RESULTS.md`). Verdict: freeze after the four MUST FIX and the SHOULD FIX pass.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | The line walk's `P±` must use `s_0` (σx), not `s_1`; add a gate tying the line walk to the frame, plant on σy. | APPLIED | main:conformance/omega/DRIVE_PROGRAM1_STAKE.md:156, 240-245 (G8 and its σy plant); results: DRIVE_PROGRAM1_RESULTS.md:71 "32,768 of 32,768 ... CONVICTED (3,068 of 32,768)" |
| 2 | Mode (0,0)'s cone is a hole at every interior cell, and the 3D point source is the sum, not the union. | APPLIED | DRIVE_PROGRAM1_STAKE.md:325-330, 377 |
| 3 | The frame map is not one-to-one (7,232 frames); define L3(b) by mode or by matrix. | APPLIED | DRIVE_PROGRAM1_STAKE.md:72-79, 296-298 ("By mode ... arithmetic"), 320-322 (by matrix, reported) |
| 4 | L2a lacks a branch for a wrong read-back mode or frame count; work count is 125,887,462. | APPLIED | DRIVE_PROGRAM1_STAKE.md:266-272 |
| 5 | G1's plant sector is wrong (1,920 modes unchanged); restate as the turns `turn(1,j)`, `j ∉ {0,32}`; list the digests. | APPLIED | DRIVE_PROGRAM1_STAKE.md:194-199 |
| 6 | G3's plant: only the 64 axis-0 and axis-1 factors double; name the run `(16,16,16)` at `k = 0`. | APPLIED | DRIVE_PROGRAM1_STAKE.md:206-211 |
| 7a | `Q_8` and `2O` programs compute within `ACC^0[2]` and `ACC^0[6]`, not "give" those classes; credit BST 1990. | APPLIED | DRIVE_PROGRAM1_STAKE.md:99-102, 356; RESULTS.md:52-53 |
| 7b | The inherited wording "computes `AC^0[2]` on the 4-grid" (BARRINGTON-4 line summary, PRIOR_ART C46, CAMPAIGNS 76) states an equality where the record supports containment; the reviewer leaves it to the lead. | OPEN, THE LEAD'S | Question: do `PRIOR_ART.md` C46, `CAMPAIGNS.md`:302 and `conformance/omega/BARRINGTON_LINE_SUMMARY.md`:11, 32 change "computes `AC^0[2]`" to "computes within `ACC^0[2]`", as DRIVE-PROGRAM-1 now writes (BARRINGTON-4 R1 records `ACC^0[2]`; AND of `n` bits over the nilpotent `Q_8` needs exponential length, Barrington, Straubing and Thérien 1990)? Exact text below. |
| 8 | L2b must test the full trace, not the half trace; seven conditions, listed. | APPLIED | DRIVE_PROGRAM1_STAKE.md:274-286 |
| 9 | L4: M = 2..4 are copies (G7); front attainment is forced in closed form (D6); only the fill is read; report SHORT apart from holes. | APPLIED | DRIVE_PROGRAM1_STAKE.md:122-128, 232-235, 307-315, 325-326, 350 |
| 10 | Define `T*(n)` = "none"; pin the line's extent and the field digest. | APPLIED | DRIVE_PROGRAM1_STAKE.md:153, 159-162, 176-179 |
| 11a | D4 for `m < 0` must cite `m_tick_slab_bulk` (ℤ, bulk). | APPLIED | DRIVE_PROGRAM1_STAKE.md:104-107 |
| 11b | L1-OFF can never be reported and L1 has no INSTRUMENT branch although section 5 says every line has one. | MOOT | L1-OFF is now the report of a red G4 or G1 (STAKE.md:255-256), but section 5's "every line ... INSTRUMENT branch" (STAKE.md:249-251) still has no L1 instance; the run fired L1-GATE with G1 18 of 18 (RESULTS.md:77), campaign closed |
| 11c | G5(b) must check each setting is the representative in `(−P/2, P/2]`; add the bound 4 for `(8,28,30)`. | APPLIED | DRIVE_PROGRAM1_STAKE.md:219-221 |
| 12 | Cite the CPU-only precedent, give the literal `grace-sched` line, say whether driven frames are cached, credit BST 1990. | APPLIED | DRIVE_PROGRAM1_STAKE.md:166-170, 180-183, 141-144, 356 |

The reviewer's check scripts are held only in scratch, `/tmp/claude-1000/s/194484402520/scratchpad/sub-drive/review/`
(`fibre.py`, `g1sector.py`, `line.py`, `tie.py`); the stake says they "are not part of the record" (STAKE.md:3-6). They
are Python; CLAUDE.md bars Python campaign scripts from the repository, so committing them is the lead's call.

### ARRAY_DRIVE1_REVIEW.md — NOT FOUND in any ref (searched every ref under `refs/heads`, `refs/remotes`, `refs/bank`; `git log --all` for `*array_review*`; `/tmp/claude-1000/s/*/scratchpad`; the filesystem by name); recovered verbatim from the transcript of subagent `aarray-review-322f101e470da42c`, now at `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/A/recovered/ARRAY_DRIVE1_REVIEW.md`
Reviewed: ARRAY-DRIVE-1 drafts V3 to V7 (lost); successor `ARRAY_DRIVE1_STAKE.md` V8, frozen 2026-12-06 (main).
Verdict: first read "not ready to freeze, 6 critical, 13 major, 13 minor"; addendum A1 to A4; V4 read (K1 to K3, N1 to
N6); V5 read (V5-1 to V5-6); "Last check on V7": "freeze after four text fixes" (F1 to F4). Below, "STAKE" is
main:conformance/omega/ARRAY_DRIVE1_STAKE.md.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R0 | The frozen stake cites `array_review/ARRAY_DRIVE1_REVIEW.md` and drafts V3 to V7 under `array_review/`; no such file is in any ref. | OPEN, FIXED NOW (`325d9670`) | STAKE:3; review text recovered; V3 to V7 not found |
| C1 | Arm W is not a legal step (the wall rule on a hop-1 interior clashes); mark it unmappable or map it elsewhere. | APPLIED | STAKE:30, 339 (ruling C1: W maps to W0, "not a legal step of the walk"), 354 |
| C1 note | Cite W0 as "defined in" DRIFT-2 amendment 2, not proved. | APPLIED | STAKE:30 "not proved in Lean and not checked here", 335 |
| C2 | The inherited 10-sample, 0.3 threshold front statistic gives NOWAVE by construction; time by constant fraction; add P-SNR. | APPLIED | STAKE:59, 189, 307, 355 |
| C3 | No reference series: the source SMs carry no sensor; use the pulse's own stamps. | APPLIED | STAKE:81 "The source is a known step", 356 |
| C4 | The drive's common mode can fake the walk's sign; P-DRIVE-CM, random onset phase. | APPLIED | STAKE:308, 357 |
| C5 | Plants turn G-ALG red under the expected outcome; plant fronts at a stated speed and amplitude; P-BUILD at a fixed `f0`. | APPLIED | STAKE:291-293, 302 (P-BUILD at 15 Hz) |
| C6 | Voids and reruns break the interleaving; the block is the unit. | APPLIED | STAKE:88, 140 |
| M1 | Dose confound: S drives 8 SMs, W and N 4; add power-matched S4. | APPLIED | STAKE:55, 152, 347 |
| M2 | The driven interior is outside the measured span; interleave injectors with sensors. | APPLIED | STAKE:53 "SMs 32, 36, 40, 44, with sensors between them" |
| M3 | UNSPECIFIC cannot fire on a ratio; add a non-ratio read. | APPLIED | STAKE:191, 225 (`Delta p_out`), 284 |
| M4 | Undefined reads lack branches; slopes, NOREAD, INJ. | APPLIED | STAKE:191, 221, 223 |
| M5 | No multiple-comparison control; Bonferroni. | APPLIED | STAKE:205-206 |
| M6 | The pilot cannot set the BUILD floor; red G-WAVE in P0 means NOWAVE. | APPLIED | STAKE:158, 211 (BUILD floors from NULL) |
| M7 | The echo read overlaps the direct arrival. | APPLIED | STAKE:193 (derivative, mirrored window, lag condition) |
| M8 | The per-sample clock rule voids every trial; 10 ms blocks. | APPLIED | STAKE:83 |
| M9 | Power matching cannot see the drive; energy counter, `Delta P` over C0 within groups. | APPLIED | STAKE:83, 199, 272 |
| M9 note | Put the energy counter in the support check before the freeze. | APPLIED | STAKE:274 "Before the freeze the build checks that this call, and the cumulative energy counter" |
| M10 | G-SIM and sample pairing undefined for free-running loops; common grid; P-ORDER redefined. | APPLIED | STAKE:79, 270, 303 |
| M11 | SPEED branches ignore sign; name A-SIGN, split by sign. | APPLIED | STAKE:58 |
| M12 | BUILD has gaps; reorder, one Rayleigh value per trial, harmonic alias rule. | APPLIED | STAKE:173, 195, 252-261 |
| M13 | Line ART has an unreachable clause; drop ART, SPLIT branch per line. | APPLIED | STAKE:182, 224, 372 |
| m1 | Inherited floors are a different statistic; label or drop. | APPLIED | STAKE:213 "governing nothing ... different statistic, different regime" |
| m2 | P-DELAY's size; plant above the floor. | APPLIED | STAKE:299 `max(4 F_D, 0.1)` (V8, after F2) |
| m3 | No plant tests UNSPECIFIC; add P-FAR. | APPLIED | STAKE:309 |
| m4 | Drive through the pre-settle; `__nanosleep` off-phase. | APPLIED | STAKE:82 |
| m5 | Check per-process utilisation support before the freeze; fallback detector. | APPLIED | STAKE:274 |
| m6 | P-ALG ties: NaN counts as red. | APPLIED | STAKE:273, 304 |
| m7 | "Far" rests on A-ORDER; say so. | APPLIED | STAKE:66 (A-FAR) |
| m8 | Section 0 wording on momentum; NO apart from NOWAVE. | APPLIED | STAKE:15, 64 |
| m9 | Stake one expected BUILD branch. | APPLIED | STAKE:279 "BUILD-NONE" |
| m10 | Fair count: a YES is shared with textbook wave physics; BUILD-RES is Mathieu. | APPLIED | STAKE:322 |
| m11 | G-REF can never go red; call it a report. | APPLIED | STAKE:197 |
| m12 | Centred running mean leaves lobes; causal mean or exclude the pulse. | APPLIED | STAKE:187 |
| m13 | A-PARAM needs "two bands at ±f0". | APPLIED | STAKE:63 |
| A1 | R-REF printed with "not comparable as a number", read by no branch. | APPLIED | STAKE:197 |
| A2a | 99th percentile or Holm per line. | APPLIED | STAKE:203, 205-206 |
| A2b | A branch needs the pilot floor AND a within-campaign label permutation. | APPLIED | STAKE:203, 207, 340 |
| A2c | Print the floors' bootstrap intervals. | APPLIED | STAKE:203, 340 |
| A3 | The clock-void rule selects on a treated variable; read as treated and as kept, CLOCK branches, say the conditioning in section 15. | APPLIED | STAKE:83, 139, 208, 222, 239, 335 |
| A3 bound | Replace the factor-of-2 void rule (V4: binomial; V5: one omnibus exact test per group at 0.01). | APPLIED | STAKE:272 "one exact test per group" |
| A3 P0 | P0 commits its void rate; above 10 % back to the research lead. | APPLIED | STAKE:143, 342 |
| A4(i) | The `%smid`-against-`blockIdx` dispatch launch before the freeze. | APPLIED | STAKE:100, 269, 344 (ruling Q6) |
| A4(ii) | Stake the clustering of P0's matrix and the restaging rule. | APPLIED | STAKE:102-112, 344 |
| K1 | The synthetic front at 3σ under a 5σ gate cannot be timed and the real step hides it; 10σ on no-step noise, 6σ sensitivity, P-SNR 6σ to 30σ. | APPLIED | STAKE:291, 293, 307, 387 |
| K2 | The noise pool is too small; a NULL phase as a disjoint pool. | APPLIED | STAKE:150, 291 |
| K3 | G-CONF's factor-of-2 void rule fires B0 by chance. | APPLIED | STAKE:272 |
| N1 | One void cap for every phase; a fraction per phase. | APPLIED | STAKE:140 "one third" |
| N2 | P0's void rate not committed. | APPLIED | STAKE:143 |
| N3 | CHAR's device reset needs root. | APPLIED | STAKE:154 |
| N4 | INJ-CAL may miss 5 %; interpolate, check blocks, miss returns to the lead. | APPLIED | STAKE:152 |
| N5 | The 100 µs grid needs a sample-length rule. | APPLIED | STAKE:79, 270 |
| V5-1 | The coupling distance and source cluster are undefined: source SMs carry no series. | APPLIED | STAKE:81, 102, 105 |
| V5-2 | "Median cluster" ties at 6 clusters. | APPLIED | STAKE:107 "the nearer ... of the two middle clusters" |
| V5-3 | Treated and kept with in-block reruns double-count. | APPLIED | STAKE:139 |
| V5-4 | No minimum cluster sizes. | APPLIED | STAKE:108 (ruling) |
| V5-5 | Walls, outside set and rise time lack geometry. | APPLIED | STAKE:109, 110, 275 (odd/even split); P-RISE 310 |
| V5-6 | The dispatch "prior" is undefined. | APPLIED | STAKE:100 (stride printed only) |
| plant floors | Say in one line that plants test the pipeline at the plant floor. | APPLIED | STAKE:295 "The plants test the pipeline's logic at the plant floor, not the real floor's power" |
| plant nulls | Run both nulls in the plants (pseudo-blocks). | APPLIED | STAKE:297 |
| F1 | G-SIM counts the source SMs: a certain B0. | APPLIED | STAKE:270 "evaluated over non-source sensors, and over each source SM outside its exclusion window only" |
| F2 | Planted sizes at 2 floors fail SPLIT one time in four; plant at 4 floors. | APPLIED | STAKE:299, 300, 406 |
| F3 | The plant battery's null parts fail at the campaign's own α; two disjoint draws, NULL enlarged. | APPLIED | STAKE:150 (233 trials), 273 |
| F4 | The rise-time covariate absorbs a real dispersive front; G-WAVE on `t0_i`, P-DIFFUSE. | APPLIED | STAKE:275, 311 |
| minor a | Under the coupling layout a YES is pace per coupling rank. | APPLIED | STAKE:332 |
| minor b | If the pulse steps the clock every trial voids; P0's 10 % rule covers it. | APPLIED | STAKE:342 (Q4: "above 10 % the rule returns to the research lead") |

### ARRAY_DRIVE1_AMEND7_REVIEW.md — branch `omega/array-drive1-run`
Reviewed: amendment 7 draft `3427dc7f`; successor `ARRAY_DRIVE1_AMEND7.md`, frozen 2026-12-09 (same branch), with
ruling 1. Verdict: RUN AFTER FIXES (5 must-fix, 10 should-fix). "A7" below is
`omega/array-drive1-run:conformance/omega/ARRAY_DRIVE1_AMEND7.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 (a)-(c) | Medium W's wall reads one publication twice and drops one, so it is not norm-preserving; G-D-NORM is red in SYNC on five arms; P6's card-side check names no gate. | APPLIED | Took the review's alternative: medium W2 with a bijective wall (`mTickEquiv`), A7:56-70, 108-109; G-D-NORM within `1e-12` in every arm, A7:148-149; P6 on G-D-BITS, A7:168-169 |
| M1 (d) | Amendment 6's record states G-W-NORM `6.7e-16` for all arms, but it covers ticks 0 to 29 only. | OPEN, THE LEAD'S (F5 is written; the file is only on `omega/array-drive1-run`, outside this worktree: apply it on that branch before it lands?) | `omega/array-drive1-run:conformance/omega/array_drive1/discover/WALK_FIRST.md:17` still reads "G-W-NORM: total weight `1` to `6.7e-16`" with no window; A7:46-48 states the correction where amendment 7's reader meets it, not where WALK_FIRST's reader does |
| M2 | P4 at tick 100 is inert; move it after the front's arrival and print each plant's in-sector count. | APPLIED | A7:157-160, 164-165 (tick 200); P4 then missed on parity at tick 200 and was moved to tick 201 by `ARRAY_DRIVE1_AMEND7_RULING1.md` (same branch), committed alone before P4 was rerun |
| M3 | No gate catches a half-turn at the wrong cell, side or moment; add G-D-SPEC with a hand case and plant P7. | APPLIED | A7:133-143, 170-171 |
| M4 | No control separates the chip from any source of kicks; two surrogates; credit decoherent walks. | APPLIED | A7:183-193; main:PRIOR_ART.md:54 (C48, Brun, Carteret and Ambainis 2003; Kendon 2007) |
| M5 | "The chip reads the walk" does not match `read_mixture`; the chip is a source of kicks; add the overlap read. | APPLIED | A7:1 (title), 12-15, 86-87, 180-182, 10 |
| S1 | "Reached by one path only" is not what happens at a block; rewrite with two paths. | APPLIED | A7:112-118 (rewritten for W2's far wall) |
| S2 | G-D-FRONT "at every tick" goes past what is derived; stop at the arrival. | APPLIED | A7:151-153 |
| S3 | The drive's bit cannot fail and is not the chip's; move it to a printed consequence; drop "bit" and "NAND". | APPLIED | A7:121-124 ("the chip computes nothing in it"); no "NAND" or "read as a bit" in A7 |
| S4 | `w` is in SM-dependent units, sides are sequential, the program's schedule sets the waits; cycles, one loop, excess over the D0 median, realised share. | APPLIED | A7:77-81, 94-100, 125-127 |
| S5 | Define `Q_x`; coinciding settings run once; print realised share. | APPLIED | A7:96-101 |
| S6 | P5 and P6's void rule counts raw events; use the in-sector count. | APPLIED | A7:157-160 |
| S7 | G-D-BITS on weights cannot see a sign; compare final amplitudes; record the fired bit; check it. | APPLIED | A7:80-81, 144-147 |
| S8 | G-D-PLACED has no plant. | APPLIED | A7:174 (P9) |
| S9 | Witness glosses overstate `onsite_front_zero`; attainment is paper, not Lean; Z and X as half-turns of the vector. | APPLIED | A7:12-21 |
| S10 | Fix `C = 16` and 38 positions as a condition (the front's weight underflows past about 1,100 cells). | APPLIED | A7:59-60, 118-120 |

The reviewer's serial copy is held only in scratch, `/tmp/claude-1000/s/194484402520/scratchpad/sub-array7/`
(`fronts.py`, `hard.py`, `norm.py`, `p56.py`, `path.py`, `plants.py`); `walk7.py`, which the review names, is not there.

### KERNEL_READ1_STAKE.md — main (no review)
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R0 | No adversarial review was run on KERNEL-READ-1. | MOOT | The stake states it and says "the kernel stake that follows it gets one" (main:conformance/omega/KERNEL_READ1_STAKE.md:3-5); KERNEL-READ-2 was reviewed (KERNEL_READ2_STAKE.md:3) and its outcome B3 is carried into ONE-READ-1's reviewed scope (ONE_READ1_STAKE.md:153-158); campaign closed (KERNEL_READ1_RESULTS.md) |

### KERNEL-READ-2 review — NOT FOUND in any ref or scratch; recovered verbatim from the transcript of subagent `ae9f282e3f856ba7d` (Sonnet, 2026-12-02T19:34Z), now at `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/A/recovered/KERNEL_READ2_REVIEW.md`
Reviewed: KERNEL-READ-2 draft (scratch, lost); successor `KERNEL_READ2_STAKE.md`, frozen 2026-12-02; campaign closed.
Verdict: three blocking items, six others. "KR2" is main:conformance/omega/KERNEL_READ2_STAKE.md.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R0 | The stake says it was reviewed; the review text is in no record. | OPEN, FIXED NOW (`e38093e7`) | KR2:3 |
| 1 | Plant (i) (`w_3 = 2` gives 1/4, 1/2) is wrong; restate as off thirds by > 5 % with the 1:2 ratio. | APPLIED | KR2:48-49 |
| 2 | K0 holds only asymptotically at phase 6; lower its phase or move the pair; convergence rule. | APPLIED | KR2:31-32, 37 (`Phi = 2`), 45-46 |
| 3 | C1's 1 % holds only away from zeros of `T·D(3)`; gate on `abs(T·D(3)) > 0.05` over several phases. | APPLIED | KR2:41-44 |
| 4 | `D(3)` is generically nonzero at first order (analysis supporting 3). | APPLIED | KR2:42-43 (the crossing stated) |
| 5 | Plant (ii) is exactly zero; the `1e-9` bound is safe. | APPLIED | KR2:50 (kept) |
| 6 | Beat K's `g(2k)` is fine for the means; K is only reported. | APPLIED | KR2:47 |
| 7 | Branches not exhaustive: K0 failing alone has no branch; add B4. | APPLIED | KR2:51-54 |
| 8 | "B2 fixes the kernel tier's contract" holds only if K0 and K are both measured. | APPLIED | Answered in the record: B2 requires K0 as staked (KR2:52-53) and K is reported at every run (KR2:47, 60-61); KR2:58 now opens "B2 shows the placement rule on beat C" |
| 9 | Say which T pair is Richardson and which is the convergence check; same modes for every `j`. | APPLIED | KR2:30-33 |

### FRAME_CHECKS1, FRAME_DERIVE1, FRAME_JOIN1, FRAME_SIXTEEN1, FRAME_THIRDS1, FRAME_WORDS1 stakes — main (no review found)
Searched: each stake's text (none names a review), every ref including `frame/checks`, `frame/derive`, `frame/join-1`,
`frame/sixteen`, `frame/thirds`, `frame/words`, `refs/bank/*`, scratch, and the subagent transcripts by description.
`misfits/frame-review-2026-11-29` (merged, `5b9227c2`) is a review of the matter-excess statement in `OBJECT.md`, not of
these stakes. Each campaign is closed with results on main, and its numbers were read again under a reviewed stake.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| FRAME-CHECKS-1 R0 | No review of the stake on record. | MOOT | Its closed-loop numbers `n* = 1.68561e4`, `r = 1.92861` (FRAME_CHECKS1_RESULTS.md:4-5) are G-PIN's under RANK-JOIN-1 (reviewed), bit for bit on the kernel: main:conformance/unify/RANK_JOIN1_RESULTS.md:97, 99 |
| FRAME-JOIN-1 R0 | No review of the stake on record. | MOOT | RANK-JOIN-1 (reviewed, RANK_JOIN1_STAKE.md:3-5) binds FRAME-JOIN-1's reader and procedure (RANK_JOIN1_AMEND1.md) and reprints its banked rows (RANK_JOIN1_RESULTS.md:111) |
| FRAME-SIXTEEN-1 R0 | No review of the stake on record. | MOOT | Its eight read moments are ONE-READ-1's G2 and R1 (ONE_READ1_STAKE.md:205-207, 268-273), read on TS's certified kernel, R1 18 of 18 (ONE_READ1_RESULTS.md:11, 134) |
| FRAME-THIRDS-1 R0 | No review of the stake on record. | MOOT | Its `0 : 1/3 : 2/3 : 1` is the first four of G2's offsets on the same two-sector walk, and its plant value `1.152116e-3` is G2's `A_phys(10\|01)` (ONE_READ1_STAKE.md:205-207) |
| FRAME-WORDS-1 R0 | No review of the stake on record. | MOOT | G2's `A_phys(10\|01) = +1.152116e-3` within `1e-4` (ONE_READ1_STAKE.md:207), read on TS's kernel |
| FRAME-DERIVE-1 R0 | No review of the stake on record. | MOOT | G3's A4 `0.0` EXACT and A5's two values (ONE_READ1_STAKE.md:208-211), read on TS's kernel |

### FRAME_ORIENT1_REVIEW.md — NOT FOUND (cited as `open2/orient_review/FRAME_ORIENT1_REVIEW.md`; searched every ref, `refs/bank`, scratch, the filesystem by name); recovered verbatim from the transcript of subagent `aorient-review-b7aab1635943dfe6`, now at `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/A/recovered/FRAME_ORIENT1_REVIEW.md`
Reviewed: FRAME-ORIENT-1 draft (lost); successor `FRAME_ORIENT1_STAKE.md`, frozen 2026-12-06, with
`FRAME_ORIENT1_RULINGS.md` (R1 to R8). The campaign is open: its instrument is at `refs/bank/2026-12-07/omega/frame-orient1-run`,
and CAMPAIGNS 132 owes "FRAME-ORIENT-1 run and read". Verdict: freeze after fixes (F1 to F14). "FO" is
main:conformance/omega/FRAME_ORIENT1_STAKE.md.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R0 | The frozen stake cites a scratch path for its review; no record holds it. | OPEN, FIXED NOW (`3133ac58`) | FO:3 |
| F1 | SME coefficients 3× too large (group deficit used for the phase deficit); correct them; reconcile Kislat–Krawczynski's convention before converting. | APPLIED | FO:80-94 (`c00 = (√π/15) ℓ²`, `7.93e-40`); Kislat–Krawczynski not used (RULINGS R1) |
| F2 | Line (e): the excepted region still has a `1e-3` ceiling and the walk exceeds it; rewrite (e), rename L6, expected EXCLUDED or CONSTRAINED. | APPLIED | FO:266-284, 295-296 |
| F3 | L3 cannot read UNCONSTRAINED: the listed searches are blind to j = 0, 4; add a "j or rank" column; correct the 3ω sentence. | APPLIED | FO:197-202, 207-211, 227 |
| F3 ext | Extend the sidereal table from the SME Data Tables (Kostelecký and Russell, arXiv:0801.0287). | OPEN, NEEDS A RUN | FO:207-209 "a first list; to be extended", 362; the read: the Data Tables' rows for even-j nonbirefringent vacuum `c^(6)` with j = 4 and rank-4 matter coefficients |
| F4 | Plant P2 fails on rounding and has no fit model. | APPLIED | FO:326-327 (`b2 + b3 r + ...`, `abs(b2) ≤ 1e-11`) |
| F5 | I2 is used by more lines than (a) and carries an O(1) factor. | APPLIED | FO:107-114, 127-128, 359 |
| F6 | A cosmological identification is missing for (a). | APPLIED | FO:121-122 (I6) |
| F7 | "Best bound" is inconsistent; name the adopted bound. | APPLIED | FO:150, 156-160 |
| F7 cite | Confirm the PRD citation "109, L081501". | OPEN, NEEDS A RUN | FO:150 "journal reference to confirm", 361-362; the read: the journal record of Piran and Ofengeim, arXiv:2308.03031 |
| F8 | Strike the massive candidate. | APPLIED | FO:96-98, 360 |
| F9 | Table entries (MAGIC, H.E.S.S. own paper, Vasileiou subluminal, Kislat–Krawczynski scope, drop 1608.03631). | APPLIED | FO:149-154; 1608.03631 absent |
| F10 | Lab magnitudes mix conventions. | APPLIED | FO:188-194 (group deficit at S = 1/3; `1.1e-57`, `7e-41`) |
| F11 | "Sees nothing" should read "sees no sidereal modulation". | APPLIED | FO:182-183 |
| F12 | Lines fixed by arithmetic, not by the run; say so; L4 by construction. | APPLIED | FO:288-296 ("settled by" column), 303 |
| F13 | Once odd ℓ enter, use the SME's toward-the-source n̂. | APPLIED | FO:240-242 |
| F14 | State Haar measure. | APPLIED | FO:125, 163, 301 |

### SIXTEEN-FORCED-1 review — NOT FOUND in any ref or scratch; recovered verbatim from the transcript of subagent `a56ed4f2f00b951e4` (2026-12-07T22:46Z), now at `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/A/recovered/SIXTEEN_FORCED1_REVIEW.md`
Reviewed: main:conformance/omega/sixteen_forced1/draft_stake_before_review.md, not frozen; successor: the derivation
`SIXTEEN_FORCED1_RESULTS.md` with `sixteen_forced.rs` and `sixteen_forced1/run.txt` (no stake was frozen). Verdict: "not
ready to freeze. FORCED is guaranteed by arithmetic before anything is run."
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R0 | The results say a blind reviewer saw the draft; the review text is in no record. | OPEN, FIXED NOW (`73d89cbd`) | main:conformance/omega/SIXTEEN_FORCED1_RESULTS.md:4-6 |
| M1 | P2 alone decides: given `s = n`, `w1 = b`, exactly one `w2` of 2^16 gives a generation for any reading; the walk's part is that the unique `w2` is `NOT(b XOR e)`. | APPLIED | SIXTEEN_FORCED1_RESULTS.md:4-6 "showed by enumeration that its outcome could not fail: the uniqueness below is arithmetic. It was rewritten as this derivation", 10-12 |
| M1 root | The root documents present "1 of 65,536" as the measure of the forcing. | OPEN, THE LEAD'S | Question: should CLAUDE.md (step 6 and the maximal's derived list, main:CLAUDE.md:27, 57), STEELMAN.md:33, 297, 311, 557, README.md:182 and CAMPAIGNS.md:1060 say, as the results file does, that "1 of 65,536" is arithmetic once colour is the corner bits and `w1` is the beat (the reviewer: "any reading of `w2`, walk-derived or not, ends at the same single answer"), and that what the walk forces is that the one `w2` is its own label, the beat against the quasi-energy, with colour fixed by its charges (6 of 96)? |
| M2 | T-ORD has 2^12 = 4,096 functions, not 65,536. | MOOT | The derivation has no T-ORD tier (run.txt:1-33; RESULTS.md:21-29) |
| M3 | The conjugation clause maps passing readings to failing ones. | MOOT | No symmetry quotient in the derivation (RESULTS.md:21-29) |
| S1 | The new code must not reuse `frame_sixteen.rs`'s bit convention. | APPLIED | main:engine/crates/holon-unify/examples/sixteen_forced.rs:2 "bit 1 = sign +1; NOT frame_sixteen.rs's encoding" |
| S2 | In T-ID, P4 does all the work; report T-ID without P4. | APPLIED | run.txt:33 "with some w2 passing P2: 96; of those also meeting the walk's charges (P4): 6"; RESULTS.md:27 |
| S3 | Plants can fail; K3 is expected to fail P2. | APPLIED | run.txt:14-16, 29-31 |
| S4 | Add G-UNIQ (P2-only pass counts); the prediction is certain. | APPLIED | run.txt:12, 27 "passing P2 ...: 1"; RESULTS.md:4-6 |

### Proposed fixes
F1. New file on main, `conformance/omega/array_review/ARRAY_DRIVE1_REVIEW.md` (the path `ARRAY_DRIVE1_STAKE.md`:3 cites).
Old: (no file). New: the full text of `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/A/recovered/ARRAY_DRIVE1_REVIEW.md`
(388 lines, verbatim; its first line records the source transcript and that `w.py`, `r.py`, `v.py`, `s.py` and drafts
V3 to V7 are lost). Evidence: transcript `agent-aarray-review-322f101e470da42c.jsonl`, entries 93, 109, 131, 150, 175
(heredoc writes to `open2/array_review/ARRAY_DRIVE1_REVIEW.md`, 2026-12-07T00:01Z to 00:15Z).

F2. New file on main, `conformance/omega/orient_review/FRAME_ORIENT1_REVIEW.md` (`FRAME_ORIENT1_STAKE.md`:3 cites
`open2/orient_review/FRAME_ORIENT1_REVIEW.md`, a scratch path). Old: (no file). New: the full text of
`/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/A/recovered/FRAME_ORIENT1_REVIEW.md`. Evidence: transcript
`agent-aorient-review-b7aab1635943dfe6.jsonl`, entry 60 (2026-12-07T00:11:38Z).

F3. New file on main, `conformance/omega/sixteen_forced1/REVIEW.md` (beside `draft_stake_before_review.md`). Old: (no
file). New: the full text of `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/A/recovered/SIXTEEN_FORCED1_REVIEW.md`.
Evidence: transcript `agent-a56ed4f2f00b951e4.jsonl`, entry 40 (2026-12-07T22:46:41Z); SIXTEEN_FORCED1_RESULTS.md:4-6.

F4. New file on main, `conformance/omega/kernel_read2_prefreeze/REVIEW.md`. Old: (no file). New: the full text of
`/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/A/recovered/KERNEL_READ2_REVIEW.md`. Evidence: transcript
`agent-ae9f282e3f856ba7d.jsonl` (model Sonnet, as KERNEL_READ2_STAKE.md:3 says), entry 44 (2026-12-02T19:34:12Z).

F5. `conformance/omega/array_drive1/discover/WALK_FIRST.md` on `omega/array-drive1-run`, line 17.
Old: `G-W-NORM: total weight `1` to `6.7e-16`.`
New: `G-W-NORM: total weight `1` to `6.7e-16` over ticks 0 to 29 (`array-walk1.rs:110-111`: `tn = (src * c_cells).min(30)`), before any weight reaches a wall or an open end. Over 800 ticks with the exits counted, medium W's wall in a driven arm reads one publication twice and drops one, and the total departs from `1` by up to `1.70e-1` (amendment 7's review, M1; amendment 7, section 1).`
Evidence: `omega/array-drive1-run:conformance/omega/ARRAY_DRIVE1_AMEND7_REVIEW.md`:32-43 (the table and
`array-walk1.rs:110-111`); `ARRAY_DRIVE1_AMEND7.md`:41-48.

### Amendment paragraphs (for OPEN, NEEDS AN AMENDMENT)
A1. `ONE_READ1_AMEND7.md` (frozen), for "M1-M2 as kept" (section 2.5): "ONE-READ-1, amendment 8: the record of TS's
second and third reads, committed alone. Amendment 7, section 2.5, allows a row to be read twice only under an amendment
committed alone that says what was seen. TS's rows were read at `201b67f0` (2026-12-09 11:23, before amendment 7's
binding; ruled on in `ONE_READ1_RULING_ORDER.md`, `dba4015c`), and read twice more at `6195389b` (12:04, on
`omega/one-read1-hosts`) after the binding's check passed at `kernel/ts-build` `96f04637`, on the research lead's question
'Why no reread?', with no amendment committed before them. Seen before the second and third reads: every number of the
first (98 sessions, 8,110 calls, 0 differing from the referee; 12 of 12 rows; R1 at 18 of 18 floor-2 points, worst
`0.0200 %`; branch ONE) and the ruling. The second read's `tier_ts.txt` is byte-identical to the first (sha256
`afabf0a3…`); the third equals it but for its lead-word line (`tier_ts_reread.txt`). No value differs among the three
reads, so none was chosen by repetition. This amendment records the order; `TS_REREAD.md` is the lead session's record of
the rereads and is not an amendment. It moves no row, grid point, bar, gate, plant or branch."

### Proposed changes to root documents and papers (exact text)
Both are OPEN, THE LEAD'S; the text is offered for the lead's ruling, not applied.

P1 (DRIVE_PROGRAM1_REVIEW item 7b).
- `PRIOR_ART.md`:52 (C46). Old: "Where the walk sits among the complexity classes: `AC^0[2]` on the 4-grid, `ACC^0[6]` on
  the axis 8-grid, `NC^1` from the full 8-grid up," New: "Where the walk sits among the complexity classes: within
  `ACC^0[2]` on the 4-grid, within `ACC^0[6]` on the axis 8-grid, `NC^1` from the full 8-grid up," and add "Barrington,
  Straubing and Thérien (1990)" to its credits column.
- `CAMPAIGNS.md`:302. Old: "computes `AC^0[2]` on the 4-grid, `ACC^0[6]` on the axis 8-grid and" New: "computes within
  `ACC^0[2]` on the 4-grid and within `ACC^0[6]` on the axis 8-grid, and".
- (Record, not root) `conformance/omega/BARRINGTON_LINE_SUMMARY.md`:11 Old: "It computes only **`AC^0[2]`**" New: "It
  computes within **`ACC^0[2]`** (BARRINGTON-4 R1; AND of `n` bits over the nilpotent `Q_8` needs a program of exponential
  length, Barrington, Straubing and Thérien 1990)"; and :32, Old: "**`AC^0[2]`**" New: "within **`ACC^0[2]`**".

P2 (SIXTEEN-FORCED-1 review, M1 root). `CLAUDE.md`:27, after "Of 65,536 ways to set that bit, the walk's is the only one
that gives a generation," insert: "(that count is arithmetic once colour is the corners and the first weak bit is the
beat; what the walk forces is that the one bit is its own label)". `CLAUDE.md`:57, Old: "one generation's hypercharges,
the reading forced by the walk (1 of 65,536);" New: "one generation's hypercharges, the reading forced by the walk (the
one second weak bit of 65,536 is the walk's own label; colour 6 of 96);". `STEELMAN.md`:557, Old: "1 reading of 65,536,
every one walked in Lean" New: "the one reading of 65,536 is the walk's own label, every one walked in Lean".

### Not found
- `conformance/omega/array_review/ARRAY_DRIVE1_REVIEW.md` and drafts `ARRAY_DRIVE1_STAKE_V3.md` to `_V7.md`: in no ref, bank
  or scratch; the review was recovered from its transcript (F1); V3 to V7 were not recovered. The review's scripts
  `w.py`, `r.py`, `v.py`, `s.py` are lost.
- `open2/orient_review/FRAME_ORIENT1_REVIEW.md` and its scripts `series.py`, `harm.py`, `sme.py`, `mass.py`, `gates.py`:
  lost with `open2/`; the review was recovered from its transcript (F2).
- The SIXTEEN-FORCED-1 review and its `review137/c.mjs`: in no ref or scratch; review recovered (F3).
- The KERNEL-READ-2 review and its Rust check in `/tmp/rv`: in no ref or scratch; review recovered (F4).
- Any review of FRAME-CHECKS-1, -DERIVE-1, -JOIN-1, -SIXTEEN-1, -THIRDS-1, -WORDS-1: none found anywhere searched.
- `walk7.py` (the ARRAY-DRIVE-1 amendment 7 reviewer's serial copy): not in `sub-array7/`.
- No review file on `omega/one-read1-run` or `omega/one-read1-hosts` concerns ONE-READ-1 itself; their review files are
  kernel-spec reviews (WC amendments 1 and 2; S1X amendments 5 and 6; lane R; TS), outside this slice.

## Part B1: SPEC_S1X and its amendments 5, 6, 7, 9, lanes R and W; SPEC_TS and its amendment 1

Labels F, A, P and U in this part are local to it.

Slice B1: the S1X kernel contract and its amendments 1 to 9, SPEC_TS and TS amendment 1. Read 2026-12-09, read only, from the
worktree at `origin/main` (`1589a890`) and the branches `kernel/b2x`, `kernel/lane-w`, `kernel/s1x-build`, `omega/ripples-reads`,
`papers/drafts-2026-12-07`, plus `refs/bank/*`. Short refs below: `b2x` = `kernel/b2x:engine/kernel/`, `lw` = `kernel/lane-w:engine/kernel/`,
`rr` = `omega/ripples-reads:engine/kernel/`, `main` = `origin/main:`. Line numbers are those of `git show <ref>:<path>`.
Every SPEC file is single-blob across all refs that hold it (checked by `git rev-parse <ref>:<path>`).


### SPEC_S1X_REVIEW.md (B1-B5, M1-M9, m1-m9, L1-L6) — recovered: `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/rec/S1X_REVIEW.md` (415 lines, sha256 `b1e753d8a3233618de656919dbb7e97cdc920e282e4bfe123085a69c6e5d8e40`, rebuilt from the reviewer's transcript; on no ref; the frozen file names it at `open2/s1x_review/SPEC_S1X_REVIEW.md`, which is lost; review held only in scratch; now committed (see "Reviews brought into the record"))
Reviewed: `SPEC_S1X_DRAFT.md` (sha256 `a4b0d6ff…`; kept as `papers/drafts-2026-12-07:papers/drafts_open/SPEC_S1X_DRAFT.pre_review.md`), and in
the "Last check" the rescoped contract (sha256 `7bc26057…`, kept as `.pre_lastcheck.md` on the same branch). Successor:
`main:engine/kernel/SPEC_S1X.md` (frozen `10ac1d5f`, part M bound; lanes L, B, R in appendix A); lane R bound by
`b2x:SPEC_S1X_AMEND2.md`; no amendment binds lane L or lane B on any ref. Verdict: "Not ready to freeze as written. Five blockers
..., nine major ..., nine minor"; last check: "freeze after six exact fixes (L1 to L6)". The last check's own table sends B3, M5,
M8, m1, m3, m8, m9 (and the lane halves of B1, B4, B5, M1 to M4, M6) to appendix A (frozen lines 619-663). Every row below was
checked against the frozen text; `SPEC_S1X.md` lines are `main:engine/kernel/SPEC_S1X.md`'s, `AMEND2.md` is `b2x:SPEC_S1X_AMEND2.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| B1 (a) | `Block::phi`'s `cis(-q sigma)` reaches 389.7 at `L = 32`: reduce `(m s2) mod 2L` in integers, closed-list entry (5). | APPLIED | `AMEND2.md:78-86` (lane R); entry (5) named at `SPEC_S1X.md:126-127` |
| B1 (b) | `O2`, `O4`'s `cos(2 pi xc / 32)` reaches 401.9: the 64 half-cell matrices are table input in RULE (lane L). | OPEN, NEEDS AN AMENDMENT (A1) | listed at `SPEC_S1X.md:622-625`; no lane L amendment |
| B1 (c) | Section 1 states that every `l1_sincos` argument is shown below 64 in FG2's table or reduced or made table input. | APPLIED | `SPEC_S1X.md:97-100`; lane R's FG2 at `AMEND2.md:68-77` |
| B2 | The first record cannot be computed: add `jets`, `vel`, `adiabatic`, `bandvel`, `rk0`, `sx_acos`; classes V, R, E with `e_row` in the read's units and the edge rule. | APPLIED | `SPEC_S1X.md:143-155` (fns 4 to 8, 12, 13), `:108`, `:386-439` (classes, edge rule, the row written out) |
| B3 | XG7 (iii) cannot run at `n = 512`: audit by lines, norms within `1e-12`, XP24 re-pointed, XP24b by a second run, XG7 (v). | OPEN, NEEDS AN AMENDMENT (A2) | `SPEC_S1X.md:626-632`; lane B unbound |
| B4 (M) | Lane M's header offsets, signatures, MIO record layout and largest `count`. | APPLIED | `SPEC_S1X.md:130`, `:188-211` (`count` in `[1, 1024]`, MIO 1024 x 512) |
| B4 (R) | The same for lane R. | APPLIED | `AMEND2.md:100-145` |
| B4 (L, B) | The window table (one row per rule), computed by the kernel at `sxl_set`/`sxb_set`; `sxl_ops`' encoding and `z`-classes. | OPEN, NEEDS AN AMENDMENT (A1, A2) | `SPEC_S1X.md:633-635`; `AMEND2.md:12` "B4 (window table: not lane R)" |
| B5 (a) | Each frozen source set is a small crate with every imported file; two `held_reads` versions never share a crate root. | APPLIED | `SPEC_S1X.md:216-220`; lane R `AMEND2.md:59`, `:63-66` |
| B5 (b) | FG1 ties the file to the run (the run's commit or printed sha256; else sha256 of uncommitted files recorded now). | APPLIED | `SPEC_S1X.md:562-570` |
| B5 (c) | XG3(0): the platform referee reproduces the banked VALUES lines byte for byte. | APPLIED | `SPEC_S1X.md:381-386` |
| B5 (d) | A campaign whose run has not started is bound by amendment when it has. | APPLIED | `SPEC_S1X.md:440-441`; appendix B |
| B5 (e) | An instrument changed after the freeze changes its row by amendment and XG2(a) is re-read. | APPLIED | `SPEC_S1X.md:79` |
| B5 (wt-orient) | `wt-orient`'s uncommitted `holon-gpu` changes are part of FRAME-ORIENT-1's bits. | OPEN, NEEDS AN AMENDMENT (A3) | `SPEC_S1X.md:636-637`; the bytes exist only in `refs/bank/2026-12-07/omega/frame-orient1-run` (`43d289a1`) |
| M1.1 | Give amendment 2's arms a platform mode (`amend2.rs` over `Mode`). | APPLIED | `SPEC_S1X.md:224-225` |
| M1.2 | W0 exact: a third author builds one tick at zero transverse momentum in integers (`Z[i]/2`); kernel equal to `2^-52`. | OPEN, NEEDS AN AMENDMENT (A1) | `SPEC_S1X.md:638-640`; W0 unrun (`main:conformance/omega/ARRAY_DRIVE1_STAKE.md:56`) |
| M1.3 | W0 dense: drawn non-zero transverse momentum to `1e-12`, unitary to `1e-13`, `w = 0` equal in bits. | OPEN, NEEDS AN AMENDMENT (A1) | `SPEC_S1X.md:640-641` |
| M1.4 | SHIFT anchors (phase rate `1e-9` over 64 beats; `f_walk = eps` at `v_a^2 = 1`; second-order bound at a small strength). | APPLIED | `SPEC_S1X.md:372-375` |
| M1.5 | TRAIN anchors (`N = 1` equals the sudden `R(0)` in bits; G-TRAIN (b); the norm). | APPLIED | `SPEC_S1X.md:375-377` |
| M1.6 | Section 2 says what is kernel and what is host; plants 28, 70, 71 are host plants. | APPLIED | `SPEC_S1X.md:167-176` |
| M2 (list) | The closed list gains (5) integer-reduced arguments and (6) the box's mask in integers. | APPLIED | `SPEC_S1X.md:124-127` |
| M2 (branches) | FG2 lists every float-conditioned branch; XG2(b) compares `eig` by its projector and branch-free reads near a branch. | APPLIED | `SPEC_S1X.md:115-122`, `:368-370` |
| M2 (mask, `hard_front`) | Entry (6) bound (mask in integers, refused unless `2 sigma` is an integer); `hard_front` gated on transverse-summed profiles, reported on residue lines. | OPEN, NEEDS AN AMENDMENT (A1, A2) | `SPEC_S1X.md:642-645` |
| M2 (zero reads) | "Same bits" means kernel against kernel-mode referee; signed zero reads between modes fall under tolerance. | APPLIED | `SPEC_S1X.md:89-92` |
| M3 (a) | R's bar `1.4e-14 T` a period. | APPLIED | `AMEND2.md:260-263` |
| M3 (b) | L with on-site rules: `6.6e-15 T`. | OPEN, NEEDS AN AMENDMENT (A1) | `SPEC_S1X.md:646` |
| M3 (c) | `G`'s bar from `beta` and the generator's norm, or measured then staked. | OPEN, NEEDS AN AMENDMENT (A1) | `SPEC_S1X.md:646-647` |
| M3 (d) | Call the bars "expected", not "the bound". | APPLIED | `SPEC_S1X.md:350-352` (and `AMEND2.md:260`) |
| M3 (e) | Derive the mode-value estimate for 15 quaternions and keep `1e-13` with that stated. | APPLIED | `SPEC_S1X.md:347-354` (`3.3e-15` a beat; bars about thirty times it) |
| M4.1 | PTX build gate: `.rn` on every f64 op, no `fma`/`mad`/`rcp`/`.approx`; XP22 turns it red. | APPLIED | `SPEC_S1X.md:270-271`, `:335` (rule 1 later replaced by `b2x:SPEC_S1X_AMEND3.md` section 1) |
| M4.2 | One compiler; `.ptx` digest, `nvcc --version`, driver version in every record. | APPLIED | `SPEC_S1X.md:272-274` |
| M4.3 | Gather only, no atomic, no scatter. | APPLIED | `SPEC_S1X.md:275` |
| M4.4 (M) | Control flow per record; XP25 the launch's largest count, red in XG6 over 1, 2, 5 launches. | APPLIED | `SPEC_S1X.md:276-277`, `:337` |
| M4.4 (L) | `taylor`'s stop test over one line with XP25's line form; slab wall rules as the inverse map (M4.3's lane L half). | OPEN, NEEDS AN AMENDMENT (A1) | `SPEC_S1X.md:648-650` |
| M4.5 | A per-thread flag; a set flag refuses; pinned in the refuse script. | APPLIED | `SPEC_S1X.md:278-279` |
| M4.6 | The translator's instruction table in the SPEC; leaves take and return values only. | APPLIED | `SPEC_S1X.md:243-267`, `:280` |
| M4.7 | XG6 runs the same launch twice. | APPLIED | `SPEC_S1X.md:281`, XG6 at `:483-487` |
| M4.8 | Strike "or the number of devices". | APPLIED | `SPEC_S1X.md:283` "There is one device; nothing is claimed for several" |
| M4 (section 0) | Say device bit equality is not yet shown (L1 `3.3e-14`, L2 `1e-13`); step 1 tests it. | APPLIED | `SPEC_S1X.md:39-42` |
| M5 | XG6 at `n = 512`: sites at 0 and 511, embedding mod `n`, a site in the last line; a too-thin slab refused. | OPEN, NEEDS AN AMENDMENT (A2) | `SPEC_S1X.md:651-652` |
| M6.1 | Momenta formed on the device; XG5 end to end. | APPLIED | `SPEC_S1X.md:285-291`, `:446` |
| M6.2 | FRAME-ORIENT-1's row: the device lane against its own CUDA kernel. | APPLIED | `SPEC_S1X.md:476-480` |
| M6.3, M6.4 (L, B) | L ring: print 3.7 to 11 (the bar can be missed); each lane row's workload pinned. | OPEN, NEEDS AN AMENDMENT (A1, A2) | `SPEC_S1X.md:653-656` |
| M6.4 (M) | Lane M's workload pinned (function, size, threads, ten-second passes). | APPLIED | `SPEC_S1X.md:446-452` |
| M6.4 (R) | Lane R's workload pinned. | APPLIED | `AMEND2.md:277-282` |
| M6.5 | Saturation over two successive doublings; under 16 or under 8x is "does not scale", red. | APPLIED | `SPEC_S1X.md:469-472` |
| M6.6 | "Filled" measured: memory, utilisation, wall-time split, the bound that stopped scaling. | APPLIED | `SPEC_S1X.md:472-475` |
| M6.7 | The ratio at each campaign's own instance count printed. | APPLIED | `SPEC_S1X.md:466-468`; lane R `AMEND2.md:279-280` |
| M7.1 | Plants and gates assigned to lanes; whole-kernel reds are (d) for every lane. | APPLIED | `SPEC_S1X.md:318-319`, `:491-496` |
| M7.2 | When each letter is read. | APPLIED | `SPEC_S1X.md:489` ("read after step 8"), `:509-510` |
| M7.3 | Split B into B (to 64) and B512. | APPLIED | `SPEC_S1X.md:609-612` (the lane amendments' letters "L; R; B to 64; B512, read apart"); the letters act when lane B is bound (A2) |
| M7.4 | "(a), no record"; a red row voids the letter and every read since. | APPLIED | `SPEC_S1X.md:509-512` |
| M7.5 | Whether amendment 2's arms may be read on the certified WebAssembly kernel: the lead's call. | APPLIED | ruling 7, `SPEC_S1X.md:500` and section 13 item 7 |
| M8 | `spectrum`'s `fft`/`twiddles` bound butterfly by butterfly; refuse non-powers of two; pins at 64, 256, 1024. | OPEN, NEEDS AN AMENDMENT (A1) | `SPEC_S1X.md:657-658` |
| M9 | XP19 in L2's LP11 form (twice the bar red; a tenth of the margin green). | APPLIED | `SPEC_S1X.md:333` |
| m1 (BQ) | BQ is 64 matrices at `L = 32`. | APPLIED | `AMEND2.md:139` |
| m1 (PROF) | PROF needs 64 more bytes for its norms. | OPEN, NEEDS AN AMENDMENT (A1) | `SPEC_S1X.md:659`, `:791` |
| m2 | Ruling 6's step numbers match section 11. | APPLIED | `SPEC_S1X.md:549-551` |
| m3 | Delete "S1's marks still draw the box lane's cells"; define the moments' reference point and reach; refuse `z > n_a`. | OPEN, NEEDS AN AMENDMENT (A2) | `SPEC_S1X.md:659-661`; the sentence still at `:796` |
| m4 | One kernel name for one instrument function. | APPLIED | `SPEC_S1X.md:163-165` |
| m5 (XG4) | XG4 says the gates and plants naming the page count move with it. | APPLIED | `SPEC_S1X.md:444-445` |
| m5 (tie) | The tie adds `abs(sxb_norm - w3_norm) <= 1e-12` and the moments at each of 13 frames. | OPEN, NEEDS AN AMENDMENT (A2) | `SPEC_S1X.md:661-662` |
| m6 | Section 0's "no bit of any read changed" and "bit-equal to the instrument that produced the banked results" corrected. | APPLIED | both sentences (pre-review draft lines 37, 282) are gone; `SPEC_S1X.md:44-46`, XG3(0) `:381-386` |
| m7 | A general 2 by 2 product is 56 operations, not 64. | MOOT | the only "64 operations" left is the void reviewed-draft row M at `SPEC_S1X.md:983`; part M's XG5 arithmetic (`:453-466`) does not use it, and amendment 1 makes speed decide no letter |
| m8 | The read script uses `L = 4, 5, 10, 14`. | APPLIED | `AMEND2.md:213-214` |
| m9 | `Channel::Global` also calls `exp(-h)`. | APPLIED | `AMEND2.md:87-89` |
| L1 | The translator's table cannot translate step 1's functions; add the rows; `$a_exp` out of step 1 or a table row. | APPLIED | `SPEC_S1X.md:259-264` (rows added), `:521-524` (`$a_exp` out of step 1) |
| L2 | Step 1 adds `f64.sqrt`, `f64.div` leaves, named edge arguments, the flag at NaN/inf/64, NaN results excluded, the report on a red. | APPLIED | `SPEC_S1X.md:521-537` |
| L3 | `rk0`'s bar from two gauge-fixed eigenvectors over `2h`. | APPLIED | `SPEC_S1X.md:362-365` |
| L4 | XG5 expected 12 to 43; which count each side is timed at. | APPLIED | `SPEC_S1X.md:50`, `:456-466` |
| L5 | Section 1 states the fifth power's tree; FG2 adds `rot_jet`'s `powi(n)`. | APPLIED | `SPEC_S1X.md:110-114`, `:577` |
| L6 | Four sentences: `e_amp` 3.8 times over `T >= 8`; smallest `s` over every momentum; no letter while an edge waits; appendix plant numbers void. | APPLIED | `SPEC_S1X.md:350`, `:401-402`, `:512`, `:667-668` |

### s1x_amend5_prefreeze/REVIEW.md — branch kernel/b2x (also kernel/s1x-build, kernel/lane-w, omega/ripples-reads and 6 banks)
Reviewed: `SPEC_S1X_AMEND5_DRAFT` (kept as `b2x:s1x_amend5_prefreeze/SPEC_S1X_AMEND5_DRAFT.as_reviewed.md`); frozen successor
`b2x:SPEC_S1X_AMEND5.md`; built and certified (a) (`b2x:S1X_RESULTS.md:573-651`). Verdict: four of eight plants could not fire; fixes listed (no single-word verdict).
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | XK-P2 cannot fire: the Kraus operators are Hermitian in bits; replace with `dag` without the conjugate. | APPLIED | `AMEND5.md:59-63` (the fact stated), `:209` XK-P2 as replaced; results `S1X_RESULTS.md:624` caught |
| M2 | XK-P3 cannot fire: the skip changes no bit; replace with an order plant. | APPLIED | `AMEND5.md:64-65`, `:210` "summing `K0.mul(RHO)`'s `k` in falling order" |
| M3 | XK-P4 cannot fire (the weights are `Block::read`'s in every bit for `h <= ln 2`); XK2 cannot see host weights; referee forms weights from `e` so XK1 sees them. | APPLIED | `AMEND5.md:40-42`, `:100-103`, `:187-188` (XK2 by construction), `:211` XK-P4 as replaced |
| M4 | XK-P5 lands at `1.85e-2` of XK3's bar; drop it or move `C1` by `1e-8`. | APPLIED | `AMEND5.md:212` option (b); caught at 861 of 1,920 (`S1X_RESULTS.md:627`) |
| M5 | `sxr_kread` must clear `out_ok`; refuse line `sxr_deriv, sxr_kread, sxr_fid_out`. | APPLIED | `AMEND5.md:71-72`, `:132-133` |
| M6 | The kread script cannot be built as written (classes need `3 \| L`; the frame's places; nothing drawn): new grid. | APPLIED | `AMEND5.md:113-127` (`L` in `{3, 9, 16}`, V-C place 1, frame place 0, the `h = 0` EXACT row) |
| M7 | XK0's pin rule contradicts the record; rewrite XK0. | APPLIED | `AMEND5.md:180-184` |
| M8 | Add XK6, `sxr_kread` against `sxr_read` within `t E_R(n, h)`, with the derivation. | APPLIED | `AMEND5.md:136-158`, `:198-202` |
| S1 | XK3's "PHI is the only source" is false and its bar is not derived. | APPLIED | `AMEND5.md:160-176` (`X3` derived), `:191-192` |
| S2 | `T1` is also `sxr_read`'s scratch. | APPLIED | `AMEND5.md:90-96` |
| S3 | Bound the weights to `kraus`'s domain and check the pair within a derived `4 u`. | APPLIED | `AMEND5.md:74-83`, refuse lines `:130-132` |
| S4 | Device: one launch, `OP_KREAD`, the PTX gate, plant XK-P9. | APPLIED | `AMEND5.md:104-109`, `:193-196`, `:216` |
| S5 | The axis `(2,2,1)/3` is the colour image of a staked axis; pair it with `(0.6, 0, 0.8)`. | APPLIED | `AMEND5.md:118` |
| S6 | Say why `L <= 16` and that nothing staked is excluded. | APPLIED | `AMEND5.md:85-86` |
| G1 | Return value on acceptance. | APPLIED | `AMEND5.md:71` "Returns `1` when accepted" |
| G2 | Argument types. | APPLIED | `AMEND5.md:38` signature `(sigma2: i32, c0: f64, s1: f64) -> i32` |
| G3 | Order of refusal checks; a refused call writes nothing. | APPLIED | `AMEND5.md:74-83` |
| G4 | `PHI` is left written at its `sigma2`. | APPLIED | `AMEND5.md:71` |
| G5 | `K0`, `K1` formed literally with all four multiplications. | APPLIED | `AMEND5.md:51-54` |
| G6 | `-c0` is `f64.neg`. | APPLIED | `AMEND5.md:52-53` |
| G7 | Name stage `k`'s gate script and files; `C0MAX`, `S1MAX` as literal `f64.const` so the table stays byte-identical. | APPLIED | `AMEND5.md:111`, `:77-78`; XK3's host is named only in the results (`S1X_RESULTS.md:595-596`, `gatek_tol`) |
| G8 | Digest in full at the smallest `L`; a scratch digest after period 1. | APPLIED | `AMEND5.md:124-125` |
| G9 | Where the build step sits and how its outcome composes with lane R's letter. | APPLIED | `AMEND5.md:232-233` |
| G10 | Scheduler values and the device wrapper. | APPLIED | `AMEND5.md:234-237` |
| G11 | Who runs `kraus`'s refusal checks. | APPLIED | `AMEND5.md:67-69` |
| D1 | ONE-READ-1 amendment 2 must say which bar G4-op carries on the kernel (XK6, `E_R`). | APPLIED | `main:conformance/omega/ONE_READ1_AMEND4.md:117-119` "on the lane, SPEC_S1X amendment 5's XK6 within `E_R(n, h)`" |
| D2 | ONE-READ-1 amendment 2 (d2)'s `abs(P)_2 = 24` is wrong; correct the text, keep the bar. | APPLIED | `ONE_READ1_AMEND4.md:128-132`; `AMEND5.md:151-154` |
| D3 | Do not carry G0 (iii)'s `1e-15` to lane R. | APPLIED | `ONE_READ1_AMEND4.md:72-76`, `:105-107` (derived `B(n, h)`), `:117-119` |
| D4 | Both files say the host's weights are the instrument's `c`, `sqrt(2p)` in every bit. | APPLIED | `AMEND5.md:42`; `ONE_READ1_AMEND4.md:89` |
| D5 | Agreed: G4 on `sxr_read`, G4-op on `sxr_kread`, signature, the which-form row. | APPLIED | `AMEND5.md:198-202`; `main:conformance/omega/ONE_READ1_AMEND2.md:257` |
| C1 | The open choice: keep host weights (or let the kernel form them); the lead's choice, recorded. | APPLIED | `AMEND5.md:248-251` "The weights stay as asked" |

### s1x_amend6_prefreeze/REVIEW.md — branch kernel/b2x (also kernel/s1x-build and others)
Reviewed: draft of 2026-12-08 (kept as `b2x:s1x_amend6_prefreeze/SPEC_S1X_AMEND6.as_reviewed.md`); frozen successor
`b2x:SPEC_S1X_AMEND6.md`; certified (a) on `kernel/s1x-build` (`S1X_RESULTS.md:653-724`, commit `dc3ee788`). Verdict: 3 must-fix, 11 should-fix.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | The turn about `(0,1,-1)/sqrt 2` is symmetric in `n1`, `n2` in every bit, so XA-P6 cannot convict; use `w_A = (1,2,-3)/sqrt 14` and `w_B = (2,1,0)/sqrt 5`, add a kernel twin of XA-P6. | APPLIED | `AMEND6.md:124-126`, `:189-190` (XA-P6k, XA-P6d) |
| 2 | The referee named cannot make XA3's pins; specify `ApiR::sxr_axis`, `Call::Axis`. | APPLIED | `AMEND6.md:94-99` |
| 3 | `sxr_rho_digest` is not an export (use `pinrho`); the header's axis bits have no pin (add `pinax`). | APPLIED | `AMEND6.md:132`, `:97-102`, `:109-111` |
| 4 | Plant bits for P2 and P3 have no source; `pinr` stage `a` writes them. | APPLIED | `AMEND6.md:81-83` |
| 5 | The landings were platform mode; land on `walkr` kernel mode. | APPLIED | `AMEND6.md:175-177`; `b2x:s1x_amend6_prefreeze/a6_landings_kernel.txt` (XA-P5 `-5.341377093489437e-2`, XA-P8 `0d9a9b4efe6a2a25` match the table) |
| 6 | No plant reaches the refusals; add XA-P8, XA-P9. | APPLIED | `AMEND6.md:192-193` |
| 7 | "Every later read uses it" is gated only for `sxr_read`; pin `sxr_deriv`, `sxr_branch`, `sxr_kread` after a turn. | APPLIED | `AMEND6.md:133-136`, `:170-171`, `:194-196` |
| 8 | Build order against amendment 5. | APPLIED | `AMEND6.md:151-152`, `:211` |
| 9 | Fix op numbers `OP_KREAD = 19`, `OP_AXIS = 20`, a host op for `pinax`. | APPLIED | `AMEND6.md:104-111` |
| 10 | Earlier `.sha256` `kernel.wasm` lines skipped; regenerated `sxr_leaves.cuh` checked. | APPLIED | `AMEND6.md:148-150`, `:163-165` |
| 11 | Outcomes miss "XA4 not run" and "lane R below (c)". | APPLIED | `AMEND6.md:203-207` |
| 12 | Section 0's device sentence is wrong. | APPLIED | `AMEND6.md:41-44` |
| 13 | Citations (`$r_sn` lines), `dot3`'s order, the third product, the Rust host's axis bits. | APPLIED | `AMEND6.md:63`, `:75-76`, `:85-86` |
| 14 | Disclosure: name the scratch's commit; the draft direction was the cyclic image of the staked one. | APPLIED | `AMEND6.md:238-241` |

### s1x_lane_r_prefreeze/REVIEW.md — branch kernel/b2x (also kernel/s1x-build, kernel/lane-w and banks)
Reviewed: `SPEC_S1X_AMEND_R_DRAFT.md` (kept as `b2x:s1x_lane_r_prefreeze/DRAFT_as_reviewed.md`); frozen successor
`b2x:SPEC_S1X_AMEND2.md` (`a8079d1a`), later amendments 3 and 4; lane R certified (a) (`S1X_RESULTS.md:553`). Verdict: 7 must-fix, 7 should-fix, 10 builder gaps, 3 corrections (no single-word verdict).
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| MF1 | Split places are unreachable through `Block::new`; name kernel counterparts of `split_place_n`'s `rem_euclid`, `floor`, cast. | APPLIED | `AMEND2.md:70-77`, `:219` |
| MF2 | The `sigma2` range refuses campaign 131's planes; any i32, reduced in integers. | APPLIED | `AMEND2.md:79-81` |
| MF3 | The reduced phase's f64 operation order. | APPLIED | `AMEND2.md:81-86` |
| MF4 | XR3(1) names rows no export computes; G0, G1, G5 stay on the referee. | APPLIED | `AMEND2.md:269-273` |
| MF5 | G-OCT's `ell` has no export; add `sxr_fid_out` with a pin and plant. | APPLIED | `AMEND2.md:116`, `:253` (XR-P19) |
| MF6 | Every state is the referee's; the Node host never forms one. | APPLIED | `AMEND2.md:44-46` |
| MF7 | `$a_exp` on the device: gate XR0e and its plant before any device `sxr_read`. | APPLIED | `AMEND2.md:204-209`, `:302-303`, `:254` |
| SF1 | `read_deriv`'s schedule. | APPLIED | `AMEND2.md:147-157` |
| SF2 | `s_n` has no home. | APPLIED | `AMEND2.md:137` |
| SF3 | The device read is three launches. | APPLIED | `AMEND2.md:182-183` |
| SF4 | XR2 (b) bar: absolute or relative, which norm. | APPLIED | `AMEND2.md:260-263` |
| SF5 | XR-P15 needs half-way arguments in the trig script. | APPLIED | `AMEND2.md:216-217` |
| SF6 | FG2's `k` range; grids to 81 run on the referee; the check on `abs(x)`. | APPLIED | `AMEND2.md:74-77` |
| SF7 | XR3 (0) is close to true by construction; say so. | APPLIED | `AMEND2.md:264-265` |
| G1 | Types of every export argument. | APPLIED | `AMEND2.md:102` |
| G2 | Header field widths. | APPLIED | `AMEND2.md:137` |
| G3 | What refused `sxr_fid`/`sxr_fid_out` return. | APPLIED | `AMEND2.md:103-104` (`-1.0`) |
| G4 | A new `L` clears `RHO`, `VEC`, `OUT`; reads before `sxr_pure` refused. | APPLIED | `AMEND2.md:109`, `:121-122` |
| G5 | Whether the host may write `RHO`. | APPLIED | `AMEND2.md:111` (`sxr_rho_set`) |
| G6 | Whether `Global`/`Diluted` check `sigma2`. | APPLIED | `AMEND2.md:113` |
| G7 | `sxr_branch`: `a` formed before any write. | APPLIED | `AMEND2.md:117` |
| G8 | Device slot size, blocks in flight, the split. | APPLIED | `AMEND2.md:185-188` |
| G9 | `up_along` is bound but reached by no export. | APPLIED | `AMEND2.md:57-58` |
| G10 | G-OCT's histogram is referee arithmetic. | APPLIED | `AMEND2.md:41-42` |
| C1 | Section 11: `13ffec5b` is pushed (`origin/unify/keystone1-read`, `origin/main`). | APPLIED | `AMEND2.md:316-317` |
| C2 | Section 1: `0c74eddc` is an ancestor of the branch tip `06285766`. | APPLIED | `AMEND2.md:52-53`, `:312-313` |
| C3 | The papers bank `e1cf541b` is on no remote branch; say so. | APPLIED | `AMEND2.md:12-13`, `:319` |

### s1x_lane_w_prefreeze/review/REVIEW.md — branch kernel/lane-w
Reviewed: `SPEC_S1X_AMEND8.md` draft at `2df98691` (kept as `lw:s1x_lane_w_prefreeze/DRAFT_as_reviewed.md`); frozen successor
`lw:SPEC_S1X_AMEND8.md` (`cc49ef9e`), with `lw:SPEC_S1X_AMEND8_A1.md` (`e33ab3b4`); lane W certified (a) (`lw:S1X_RESULTS.md:733-770`). Verdict: FREEZE AFTER FIXES.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| MF1 | WP8 cannot fail (commuted product); use `interp_cubic`'s first coefficient re-associated. | APPLIED | `AMEND8.md:364`; caught (`S1X_RESULTS.md:754`) |
| MF2 | "No export returns a NaN" is false; narrow the domains (GRID strictly increasing, finite `A`, SOLVE bounds). | APPLIED | `AMEND8.md:128-138`, `:196-198`, `:239-240` |
| MF3 | The bisection's `sqrt(a b)` leaves `ln`'s domain; restrict to `[1e-150, 1e150]`. | APPLIED | `AMEND8.md:129`, `:134`, `:240` |
| MF4 | The state after the 64-root cap refusal is undefined; define it, confirm the count in kernel mode. | APPLIED | `AMEND8.md:240` ("A refusal inside SOLVE ..."), `:307-313` |
| MF5 | XW2 (0)'s filter must take empty lines and `===` lines. | APPLIED | `AMEND8.md:112` |
| MF6 | XW2 (a) cannot run as written; `upper`, `solve_with`, `rhs_with` with a token diff; one verbatim `solve` reader per grid. | APPLIED | `AMEND8.md:93-96`, section 7 w-solve; `:346` |
| MF7 | `x_heat.rs` will not build: `n_eq`, `Late`, `ticks_abs`. | APPLIED | `AMEND8.md:98-100` |
| MF8 | Define outcome (a) as not (d), not (c). | APPLIED | `AMEND8.md:381` |
| MF9 | FIRST-HEAT-3's G-A asks for the record's bits; state what the lane gives; the stake's binding amendment restates it. | APPLIED | `AMEND8.md:26-29` (section 0) |
| MF10 | WP2 to WP6 can go unobserved; required carriers checked in kernel mode before pins freeze. | APPLIED | `AMEND8.md:282-286` |
| SF1 | WP5's sure view at `FSCAN` ends with `exp_k(ln_fdlibm(x)) != x`. | APPLIED | `AMEND8.md:361` (WP5 row) |
| SF2 | WP2's form is a forward difference. | APPLIED | `AMEND8.md:358` (WP2 row) |
| SF3 | Drop the witness line's claim of an XW5 same-order row. | APPLIED | `AMEND8.md:36-39` (clause gone; as reviewed `DRAFT_as_reviewed.md:35-37` had it) |
| SF4 | Write the banked-points paragraph (platform mode only, no kernel number). | APPLIED | `AMEND8.md:276-281` |
| SF5 | Move WP7 to step 3. | APPLIED | `AMEND8.md:404` |
| SF6 | XW4's page-count literal; name the six plant scripts. | APPLIED | `AMEND8.md:350` |
| SF7 | Section 3: `$w` is the kernel address on the device; the slot is the hidden `sl`. | APPLIED | `AMEND8.md:191-193` |
| SF8 | `sxw_frames`: `x < 0.0` (`-0.0` passes); `x > 1e300`. | APPLIED | `AMEND8.md:238` |
| SF9 | WP1, WP3, WP6 name their scripts. | APPLIED | `AMEND8.md:357`, `:359`, `:362` |
| SF10 | Rename `a_at`'s shadowing `lo`, `hi`. | APPLIED | `AMEND8.md:165` (`LNK[0]`, `LNK[ng - 1]`) |
| G1 | Header bytes each export writes; `t` after `sxw_aphys`, `sxw_direct`. | APPLIED | `AMEND8.md:236-243` |
| G2 | The absolute table's `n_M`, label, `N_i` range. | APPLIED | `AMEND8.md:272-274` |
| G3 | The cap row's `(nlo, nhi, npts)` and reader. | APPLIED | `AMEND8.md:307-313` |
| G4 | Device pins by table digest, not tables (2.8 GB). | APPLIED | `AMEND8.md:325-330` |
| G5 | 256 slots are 3.1 GiB: the device step's peak; `gatew.mjs` within `--peak 2`. | APPLIED | `AMEND8.md:334-337` |
| G6 | WP14 planted before translation. | APPLIED | `AMEND8.md:370` |
| G7 | A trap is a red row and the gate continues. | APPLIED | `AMEND8.md:245-247` |
| G8 | `sxw_direct` refuses a `p` other than the grid's. | APPLIED | `AMEND8.md:241` |

### amend7_review/REVIEW.md — scratch `/tmp/claude-1000/s/194484402520/scratchpad/amend7_review/REVIEW.md` (review held only in scratch; now committed (see "Reviews brought into the record"), with its scripts `gc6_sharp.py`, `gr_tail.py`, `iso.py`, `jac.py`, `kern.py`, `reduce.py`, `slab.py`, `xc2t.py`)
Reviewed: SPEC_S1X amendment 7 draft of 2026-12-08, 746 lines (the draft as reviewed is not kept on any ref or in `.claude/drafts`);
successor `b2x:SPEC_S1X_AMEND7.md` (`61b5b149`, on `kernel/ripples-lanes`, `kernel/b2x`, `kernel/lane-w`); `main:conformance/omega/RIPPLES_LANES_RULING1.md`;
`main:conformance/omega/RIPPLES1_AMEND2.md`; lanes C and D certified (a) (`b2x:S1X_RESULTS.md:715-730`). Verdict: COMMIT AFTER FIXES.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | Lanes C and D sit on TS's frozen region; move to `0x38E0000`, `0x3AE0000`, memory 950. | APPLIED | `AMEND7.md:376`, `:515-522`, `:718` |
| M2 | G-C6's W-SHARP route cannot reach `1e-12`; use `F = abs(B)^2 / b` with phases reduced in integers. | APPLIED | `AMEND7.md:268-275`, `:836-839` |
| M3 | G-ISO's `1e-12` fails on lattice forms; read the continuum forms. | APPLIED | `RIPPLES_LANES_RULING1.md` item 3; `AMEND7.md:462-463`, `:697` |
| M4 | G-WIN's W-SHARP ladder has no direction rule; bind C-7's `100 x 200`. | APPLIED | `AMEND7.md:327-328`, `:696` |
| M5 | G-BIT-P defined as a reordered pair cannot fail; make it a re-association. | APPLIED | `RIPPLES_LANES_RULING1.md` item 2; `AMEND7.md:677` |
| M6 | XC-P2 cannot convict at `1e-12`; plant `abs(v) < 0.1`. | APPLIED | `AMEND7.md:726` |
| M7 | XC2 (T)'s bar omits the naive sum's own error; compare with an exact sum. | APPLIED | `AMEND7.md:537`, `:717`, `:844-845` |
| M8 | G-KERNEL's "18 displacements" is red counted as nonzero (14 nonzero); correct item 4 (frame 2's diagonal 1); to the lead. | APPLIED | `RIPPLES_LANES_RULING1.md` item 1; `AMEND7.md:408-410`, `:425-427`, `:810-814` |
| M9 | The slot table omits `KTAB` (built at run time) and `pairsum`'s `PAIR`. | APPLIED | `AMEND7.md:413-417` (`KTAB` a data segment from the exact build; `KBLD` refused on the device), `:572-574`, `:584` |
| S1 | G-CAP's C1 needs `cell.rs`'s own band at the cones. | APPLIED | `AMEND7.md:136-139` (cone rule 1) |
| S2 | G-CAP-P's `drop` removes a whole layer; name the choice and its size. | APPLIED | `AMEND7.md:225-229`, `:852` |
| S3 | XC-P1 changes bits only for lengths with three or more set bits; name such a pin. | APPLIED | `AMEND7.md:612`, `:617`, `:725` |
| S4 | XC2 (J)'s bar stated, not derived; pin `n = 128`; pair sorted, de-doubled eigenvalues. | APPLIED | `AMEND7.md:614-615`, `:717` ("sorted; `eig_herm` returns each once"), `:826-835` |
| S5 | `x > PI` and `r > N/2` disagree at `r = N/2`; bind the integer test alone. | APPLIED | `AMEND7.md:94-96` |
| S6 | `3^i` is exact only for `0 <= i <= 33`; bind how it is formed. | APPLIED | `AMEND7.md:102-105` (`POW3`, correctly rounded) |
| S7 | The transform route needs the amplitude `W`; bind it. | APPLIED | `AMEND7.md:276-277`, `:338` |
| S8 | `mel`'s W-SHARP profile source unbound. | APPLIED | `AMEND7.md:303-318` (input `I8` from `prof` and `pairsum`) |
| S9 | The increment clause on W-SHARP narrows a staked gate: to the lead; drop "by `N_W` by construction". | APPLIED | `RIPPLES_LANES_RULING1.md` item 4; `AMEND7.md:18`, `:290-300` (no `N_W` there) |
| S10 | RIPPLES-2's control slab variances need a lane call. | APPLIED | `AMEND7.md:193`, `:473-475` |
| S11 | `--slot-base`/`--slot-bytes` defaults and a before/after translator gate. | APPLIED | `AMEND7.md:569-576`, `:715` (XC0t), `:734` (XC-P10) |
| S12 | G-R6-FIX's `eps_j` committed alone as raw bits before the host reads them. | APPLIED | `AMEND7.md:774` |
| S13 | `sxc_chain` refuses `L > 512`, `R > L/2`, `drop` outside its range. | APPLIED | `AMEND7.md:223`, `:629` |
| S14 | A positive subnormal `nu` adds nothing, referee likewise. | APPLIED | `AMEND7.md:216-218` |
| N1 | Fault 1 confirmed (G-R's lower end `ln x = -6`). | APPLIED | `RIPPLES1_AMEND2.md` (range `-10` to `10`); `AMEND7.md:20-25`, `:792-795` |
| N2 | Fault 2 confirmed (C-3's `/L`). | APPLIED | `RIPPLES1_AMEND2.md` (C-3 as `L sum abs(W_R)^2 P`); `AMEND7.md:20-25`, `:796-799` |
| N3 | G-KERNEL's `87 u` rests on sincos within `1.5 u` (measured); at `2 u` it is `94 u`, a false red only. | APPLIED | `AMEND7.md:805-809` |
| N4 | Jacobi's rotation verified (0 ulp, `2^-106` in 6 sweeps). | APPLIED | `AMEND7.md:821-824` |
| N5 | `f64.convert_i64_u` is not in the table; bind `_s` for `z >> 11 < 2^53`. | APPLIED | `AMEND7.md:482-483` |
| N6 | Small corrections: four operations; `x/T = 62.8`; "once per trailing zero bit"; conjugate in `A_kp`; fn 1's `P+` at a cone. | APPLIED | `AMEND7.md:100`, `:80`, `:114`, `:728`, `:142-143` |
| N7 | SplitMix64 on stride-1 keys: feed `key x GAMMA`. | APPLIED | `AMEND7.md:478-480` |
| N8 | G-CAP's second clause compares two discretisations (the stake's choice, flagged). | APPLIED | `AMEND7.md:850-852` (named in section 12) |
| CH | Section 12 choices: sound; "say so" for the round trip's coverage. | APPLIED | `AMEND7.md:280-281` "no shape goes ungated" |
| FL | Faults for the lead: faults 1 and 2, M8's reading, S9's narrowing. | APPLIED | `RIPPLES1_AMEND2.md`; `RIPPLES_LANES_RULING1.md` items 1 and 4 (committed alone before amendment 7) |
| OR | Order: raw outputs committed alone before the host reads them; six build steps; S12 the gap. | APPLIED | `AMEND7.md:752-790`, `:774` |

### SPEC_S1X_AMEND9_REVIEW.md — branch omega/ripples-reads (`4cecf193`)
Reviewed: amendment 9 draft `89b2411d`; frozen successor `rr:SPEC_S1X_AMEND9.md`. Verdict: FREEZE AFTER FIXES.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| MF1 | `$sc_push`/`$sc_end` hard-code lane C's stack; new `$sdw_push`, `$sdw_end` on `$SDW_STACK`; device trees combined through `sxc_pairsum`. | APPLIED | `AMEND9.md:51-55` |
| MF2 | `TBLP` is no named table; kernel only, `$sdw_tcopy`, formed as `KTAB x 0.999` at `r = 0`, size `0xD80`. | APPLIED | `AMEND9.md:59-65`, `:108`, `:143` |
| MF3 | G-BIT-P fails by construction at `f = 5`; read it on TL at `l = 243` over two aligned ranges. | APPLIED | `AMEND9.md:171`, `:182-183` |
| MF4 | G-SYM-P cannot be done on the host; a one-line copy of `$sdw_terms`. | APPLIED | `AMEND9.md:178-179` |
| MF5 | The `f = 7` moments are never compared nor audited; `sxdw_mom_next`, G-BIT on `2^20` sites, the section 9 audit. | APPLIED | `AMEND9.md:116-117`, `:126-127`, `:171` |
| SF1 | XW-P4 cannot move a bit of W-1; read it on the PTX gate's count. | APPLIED | `AMEND9.md:199` |
| SF2 | XW-P1's sector stated exactly. | APPLIED | `AMEND9.md:196` |
| SF3 | XW-P2's sector. | APPLIED | `AMEND9.md:197` |
| SF4 | G-CONE holds by the cube's extent; say so or pad. | APPLIED | `AMEND9.md:165` |
| SF5 | G-CONE-P and G-MOVER-P refused at `F = 6`; run at `F = 5`. | APPLIED | `AMEND9.md:175-176` |
| SF6 | G-TRIPLE: `r_0 = 0`; re-take lane D's `p_j` and check against `raw_p.tsv` first. | APPLIED | `AMEND9.md:167` |
| SF7 | Leaf signatures, `TCP`, in-place product, every export's types. | APPLIED | `AMEND9.md:76-78`, `:89`, `:121-128`, `:142` |
| SF8 | XW1 would pin the staked read; pin off-point lists, doubling by digests only. | APPLIED | `AMEND9.md:190` |
| SF9 | Unstated bits: drawn sites, FNV order, `f` set, refusals. | APPLIED | `AMEND9.md:125-132`, `:190` |
| SF10 | Literal scheduler commands. | APPLIED | `AMEND9.md:210-215` |
| SF11 | XW6 shape coverage as XD6. | APPLIED | `AMEND9.md:192` |
| N1 | The one-product claim correct; `sum U` exactly `1.0` for `f <= 7`. | APPLIED | `AMEND9.md:229-233` |
| N2 | Gather-then-leaf fits amendment 7 once MF1, MF2 are applied. | APPLIED | `AMEND9.md:52-55`, `:63` |
| N3 | Memory checks out; 5788 pages. | APPLIED | `AMEND9.md:147` |
| N4 | Cap device slots; grid-stride loops. | APPLIED | `AMEND9.md:109` |
| N5 | G-UNITAL-P is one sub-step's operator scaled; `sum U = 0.999^(2k)`. | APPLIED | `AMEND9.md:174` |
| N6 | Referee calls take the table. | APPLIED | `AMEND9.md:155-156` |
| N7 | The stake's `A_7` pins lie on a low-weight face; the centre range adds weight. | APPLIED | `AMEND9.md:171` (range from `124,928`, centre `125,023`) |

### ts_prefreeze/review/REVIEW.md — branch kernel/b2x (also kernel/ts-build and others)
Reviewed: `SPEC_TS_DRAFT.md` (kept as `b2x:ts_prefreeze/DRAFT_as_reviewed.md`); frozen successor `b2x:SPEC_TS.md` (`8b8c76ff`), amendment 1,
`main:conformance/omega/ONE_READ1_AMEND1.md`; TS certified (`TS_RESULTS.md`). Verdict: freeze after the ten must-fix (no single-word verdict).
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R1 | Bind `one_read.rs` at the pushed `8f96b5c4` and vendor its modules in a frozen crate. | APPLIED | `SPEC_TS.md:90`, `:124-136`, `:663` |
| R2 | The shared path is undecided: (a) the round trip or (b) `apply_sector` with a stake amendment; the lead's. | APPLIED | `SPEC_TS.md:664-666` (ruling 2); `ONE_READ1_AMEND1.md:58-69` "The two-sector tier reads through `apply_sector`" |
| R3 | State which kind meets which EXACT row (G2 offset 1, G7 edges, A4), per row. | APPLIED | `SPEC_TS.md:589-613` (section 12) |
| R3b | "Either way the amendment also names A4's mechanism, so its `0.0` is not mistaken for structure." | OPEN, THE LEAD'S | ONE-READ-1's stake (`main:conformance/omega/ONE_READ1_STAKE.md:45`) lists A4's equal widths as step 5's constant read "constructed in G3", and `ONE_READ1_AMEND1.md:58-61,76` keeps A4 "EXACT `0`" with no mechanism; only `SPEC_TS.md:607-613` names it, "It is a rounding outcome, not structure, on every kind." Question below |
| R4 | Entry D is sound and is the Kraus weights bit for bit; its claimed size has no support; change its reason. | APPLIED | `SPEC_TS.md:156-168` |
| R5 | Base on a named s1x commit; the 15 scripts at `525`; the translator cannot translate TS yet. | APPLIED | `SPEC_TS.md:302-317`, `:446-451` |
| R6 | Memory from page 525 is sound; print the arithmetic and correct the script count. | APPLIED | `SPEC_TS.md:318-327` |
| M1 | Kind 1 / the shared path text, under (2b). | APPLIED | `SPEC_TS.md:47-57` |
| M2 | Write the round trip's arithmetic. | APPLIED | `SPEC_TS.md:198-206` |
| M3 | G3's dilation is `one_read::dilation` (kind 4), not the record's (kind 3). | APPLIED | `SPEC_TS.md:51`, `:157`, `:289-296` |
| M4 | The frozen crate does not compile as described; three vendored crates. | APPLIED | `SPEC_TS.md:124-136` |
| M5 | Section 3's base and memory text contradicts ruling (5). | APPLIED | `SPEC_TS.md:302-317` |
| M6 | The device cannot translate TS's leaves: `$SLOT`, `$TAB` parameters; popcount by a loop. | APPLIED | `SPEC_TS.md:253`, `:329`, `:340`, `:438-444` (the guard's `e < m` later superseded by amendment 1 section 2) |
| M7 | TSG3's relative bar on the dilated net fails without a fault; absolute bar. | APPLIED | `SPEC_TS.md:488-496` |
| M8 | TSG4 computes G3's rows at staked points; off the grid only. | APPLIED | `SPEC_TS.md:391-395`, `:498-505` |
| M9 | TP2's named gate stays green at `p = 0.5`. | APPLIED | `SPEC_TS.md:552` |
| M10 | A refused `ts_frames` leaves a stale `frames_ok`. | APPLIED | `SPEC_TS.md:350-355` |
| S1 | Entry D's reason and size. | APPLIED | `SPEC_TS.md:159-168` |
| S2 | Print the memory arithmetic. | APPLIED | `SPEC_TS.md:323-327` |
| S3 | Plants for TSG3 and TSG2 (b): TP20, TP21. | APPLIED | `SPEC_TS.md:570-571` |
| S4 | Rows true by construction, labelled. | APPLIED | `SPEC_TS.md:507-509` |
| S5 | TABLE 0's first `(b)` line only. | APPLIED | `SPEC_TS.md:483` |
| S6 | Record the glibc version. | APPLIED | `SPEC_TS.md:466-467` |
| S7 | P8 needs no plant copy. | APPLIED | `SPEC_TS.md:623` |
| S8 | Cross-references (gaps section, scheduler section, step 6). | APPLIED | `SPEC_TS.md:24` (section 14), `:30` (section 11 names the Lean statements, `:576-584`) |
| S9 | The stale base commit. | APPLIED | `SPEC_TS.md:302` (`6f8d6801`) |
| G1 | Ranges `[0, 3]`, `[0, 1]`. | APPLIED | `SPEC_TS.md:367` |
| G2 | `src`, `rdt`, `inj` outside kind 0. | APPLIED | `SPEC_TS.md:694` (section 15) and the export table |
| G3 | `ts_net`'s `OUT1` `net`, `total`. | APPLIED | `SPEC_TS.md:695` |
| G4 | The table file's `m` as u64. | APPLIED | `SPEC_TS.md:387` |
| G5 | The device's table set (`table_index`). | APPLIED | `SPEC_TS.md:441-443` |
| G6 | Overflow: refuse `abs(SV) > 1e300`. | APPLIED | `SPEC_TS.md:363` |
| G7 | TSG0's tables read-only. | APPLIED | `SPEC_TS.md:525` |
| G8 | TABLE 0's block edges named. | APPLIED | `SPEC_TS.md:462-463` |
| G9 | Kind 2's state. | APPLIED | `SPEC_TS.md:701` (the 2x2 Kraus kind dropped; kind 2 is the difference form, `:208-215`) |
| G10 | Kind 4 scratch. | APPLIED | `SPEC_TS.md:337` |
| G11 | P10's order. | APPLIED | `SPEC_TS.md:624` |
| G12 | The `bound/` list. | APPLIED | `SPEC_TS.md:126`, `:136` |
| U1 | `json.rs`'s last-change commit was blank; it is `985418c6`. | APPLIED | `SPEC_TS.md:78` |

### ts_amend_review/REVIEW.md — scratch `/tmp/claude-1000/s/194484402520/scratchpad/ts_amend_review/REVIEW.md` (review held only in scratch; now committed (see "Reviews brought into the record"))
Reviewed: `SPEC_TS_AMEND1_DRAFT.md` (the as-reviewed text exists only at `/home/emoore/CIRISHolon/.claude/drafts/ts_tier/SPEC_TS_AMEND1_DRAFT.as_reviewed.md`,
on no ref, although `SPEC_TS_AMEND1.md:3-4` names it as kept); frozen successor `b2x:SPEC_TS_AMEND1.md`, with
`b2x:conformance/omega/ONE_READ1_TS_RULING2.md`. Verdict: COMMIT AFTER FIXES.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | The `e < len` guard refuses correct walks (the `select` read-ahead); `e < len + 15`. | APPLIED | `SPEC_TS_AMEND1.md:37-49`, `:61` |
| 2 | "`e = MAXF` sets the flag" is false for `OM`, `SV`. | APPLIED | `SPEC_TS_AMEND1.md:120`, `:123` |
| 3 | The translator cannot refuse a table store at translation; it flags at run time. | APPLIED | `SPEC_TS_AMEND1.md:66-72`, `:121` |
| 4 | TSG6 does not check the translator's outputs; add TSG0t. | APPLIED | `SPEC_TS_AMEND1.md:102-105` |
| 5 | Say what was already seen. | APPLIED | `SPEC_TS_AMEND1.md:8-23` |
| 6 | The `--ts` slot guard and the table alignment guard have no plant: TP26, TP27, as `--plant` values. | APPLIED | `SPEC_TS_AMEND1.md:137-143` |
| 7 | How `len` reaches the leaf and how `table_index` is bounded. | APPLIED | `SPEC_TS_AMEND1.md:74-89` |
| 8 | A result could match for the wrong reason: distinct sets, digests, TP28. | APPLIED | `SPEC_TS_AMEND1.md:115`, `:124`, `:130`, `:139` |
| 9 | Aliasing: separate allocations; table buffer read back. | APPLIED | `SPEC_TS_AMEND1.md:78-79`, `:125` |
| 10 | Row order; `i32.load` never takes the table row. | APPLIED | `SPEC_TS_AMEND1.md:53-72` |
| 11 | TSG0e runs on the `--ts` output; `TAB_EXP4` sha256-equal. | APPLIED | `SPEC_TS_AMEND1.md:128-129` |
| 12 | Name the probes; a separate gate build. | APPLIED | `SPEC_TS_AMEND1.md:106-111` |
| 13 | `ts_init` cannot be a device root. | APPLIED | `SPEC_TS_AMEND1.md:91-95` |
| 14 | The `t < 3` guard is dead code. | APPLIED | `SPEC_TS_AMEND1.md:64-65` |
| 15 | The kernel traps near `MAXF`; the lead's ruling. | APPLIED | `b2x:conformance/omega/ONE_READ1_TS_RULING2.md` (domain `m <= MAXF - 15`, TSGH, TP29); `SPEC_TS_AMEND1.md:22-23` |
| 16 | uint32 wrap: write the range test on the wrapped `addr + offset`. | APPLIED | `SPEC_TS_AMEND1.md:57` |
| 17 | Name the translator's digest; re-bind at step 8. | APPLIED | `SPEC_TS_AMEND1.md:18-21` |

### Proposed fixes
None. Every reviewed document in this slice is frozen; no non-frozen record carried a review item that is open.

### Amendment paragraphs (for OPEN, NEEDS AN AMENDMENT)
A1. `SPEC_S1X.md` appendix A, for B1 (b), B4 (L), M1.2, M1.3, M2 (mask, `hard_front`), M3 (b), M3 (c), M4.4 (L), M6.3/M6.4 (L), M8 and m1 (PROF): the amendment that binds
lane L, committed alone before lane L's first build step, carries these review findings as appendix A states them (lines 622-663):
the plane's phase reduced in integers as closed-list entry (5), `O2` and `O4`'s 64 half-cell matrices as RULE table input; the
window's per-rule growth table computed by the kernel at `sxl_set` (never handed in), with `sxl_ops`' encoding and the `z`-classes
defined; W0's instrument built by a third author in integers (entries in `Z[i]/2`, kernel equal to it within `2^-52`), the dense
build at a drawn non-zero transverse momentum to `1e-12`, unitary to `1e-13`, `w = 0` equal to the plain rule in bits; closed-list
entry (6) and `hard_front` on transverse-summed profiles only; the bars `6.6e-15 T` with on-site rules and `G`'s bar from `beta` and
the generator's norm (or measured, then staked), each stated "expected, with room"; `taylor`'s stop test over one line with XP25's
line-form plant and the slab wall rules as gathers; the ring's speed row with the workload pinned, its expectation 3.7 to 11
printed and deciding no letter (amendment 1); `spectrum`'s `drift::fft` and `twiddles` bound butterfly by butterfly, refusing `n`
not a power of two, pinned at 64, 256, 1024; and PROF sized with 64 more bytes for its norms. Its FG1 and FG2 rows as part M's.

A2. `SPEC_S1X.md` appendix A, for B3, B4 (B), M2 (mask, `hard_front`), M5, M6.3/M6.4 (B), m3 and m5 (tie): the amendments that bind lane B to 64 and the box at
512 (read apart, B and B512), each committed alone before its first build step, carry: the audit by lines (256 lines drawn along
the sub-step's axis, copied before the sub-step, the kernel making them as a `512 x 16 x 16` box under `n_a <= 512`,
`n_0 n_1 n_2 <= 262,144`; every checkpoint's norm within `1e-12` of the start's; sampled line totals equal in bits; XP24 a plane of
at least `1e-6` of the norm zeroed, XP24b two planes exchanged caught by a second run; XG7 (v) a staked run at two slab counts with
equal plane digests); the window's growth table computed at `sxb_set`; closed-list entry (6), the box's mask in integers, refused
where `2 sigma` is not an integer; XG6's drawn state with sites at 0 and 511 on every axis, embedding by translation mod `n`, one
site in the last plane's last line, a slab thinner than the hop refused; the speed workload pinned per row, reported; the sentence
"S1's marks still draw the box lane's cells" deleted (now at line 796), the box's moments' reference point and reach defined, a hop
`z > n_a` refused; the tie with `abs(sxb_norm - w3_norm) <= 1e-12` and the same for the moments at each of the 13 frames; and its letters, B (to 64) and B512, read apart (review M7.3).

A3. `SPEC_S1X.md` appendix A, for B5 (FRAME-ORIENT-1): whichever lane amendment binds FRAME-ORIENT-1's functions (appendix B)
builds its frozen crate from every imported file, including the `holon-gpu` changes of `wt-orient` that exist only in
`refs/bank/2026-12-07/omega/frame-orient1-run` (`43d289a1`: `Cargo.toml`, `build.rs`, `kernels/fold.ptx`, `frame_orient.cu`,
`frame_orient.ptx`, `lanes_sigma.ptx`, `mps_blocks.ptx`, `vec.ptx`, `src/bin/frame-orient1.rs`, `src/frame_orient.rs`), each named by
blob and sha256, and states that FRAME-ORIENT-1's banked outputs were made by those uncommitted bytes.

### Proposed changes to root documents and papers (exact text)
None from this slice.

**The lead's question (R3b, SPEC_TS review ruling (3)).** The reviewer asked that ONE-READ-1's shared-path amendment "also names
A4's mechanism, so its `0.0` is not mistaken for structure". SPEC_TS section 12 says A4's `0.0` is the last read's trace change
falling below half an ulp, "a rounding outcome, not structure, on every kind"; ONE-READ-1's stake maps A4's equal widths to step 5's
constant read, "constructed in G3", and its amendment 1 keeps A4 as "EXACT `0`" with no mechanism; G3 A4 is already read PASS
(`main:conformance/omega/ONE_READ1_RESULTS.md:95`). Does a ONE-READ-1 amendment (or ruling) state A4's mechanism in those words, or
does the stake's framing stand with SPEC_TS section 12 as the only statement of it?

### Not found
- `open2/s1x_review/SPEC_S1X_REVIEW.md` is on no ref and not on disk; its text is recovered byte-exact in scratch
  (`/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/rec/S1X_REVIEW.md`, sha256 `b1e753d8...`) and is to be committed. Its
  `chk.py` and `chk2.py` were not found.
- The pre-review, pre-rulings and pre-lastcheck drafts are not in `open2/` but on the local branch `papers/drafts-2026-12-07`
  (`e1cf541b`, on no remote) at `papers/drafts_open/`; `SPEC_S1X_DRAFT.md` there is byte-identical to the frozen `SPEC_S1X.md`.
- No review exists for SPEC_S1X amendment 1 (`AMEND1.md:7` "This file has had no adversarial reader"), amendment 3 (`AMEND3.md:6`, the
  same words), amendment 4 (no review named; the file does not say), or amendment 8's amendment 1 (`lw:SPEC_S1X_AMEND8_A1.md`, no
  review named). Amendment 2's review is lane R's; amendment 8's is lane W's (both ledgered above).
- The draft of amendment 7 as reviewed (746 lines) is kept nowhere found (no ref; not in `.claude/drafts`; not in the scratch folder).
- TS amendment 1's as-reviewed draft is cited by the frozen file as kept, and exists only at
  `/home/emoore/CIRISHolon/.claude/drafts/ts_tier/SPEC_TS_AMEND1_DRAFT.as_reviewed.md`; to be committed beside the review.

Seen, outside the review items (not counted):
- `lw:SPEC_S1X_AMEND8.md:351`: gate XW5 decides outcome (d) (`:377`) and names no plant; no WP row turns XW5 red (`:356-373`), and the
  results list no XW5 plant (`lw:S1X_RESULTS.md:750-752`). CLAUDE.md requires a planted fault per gate. Owed: an amendment naming one.
- `S1X_RESULTS.md` has diverged: amendment 6's sections and letter (`dc3ee788`, `kernel/s1x-build:engine/kernel/S1X_RESULTS.md:653-724`)
  are on `kernel/s1x-build` only. `kernel/ripples-lanes`, `kernel/b2x`, `kernel/lane-w` and `omega/ripples-reads` merged s1x-build at
  `71218c53` (amendment 6's device step, before its letter), so their `S1X_RESULTS.md` carries amendment 7 and lane W but no amendment 6
  record. The join of `kernel/s1x-build` into the kernel line is owed.
- `AMEND2.md:3-4` counts the lane R review as "six should-fix items ... two corrections"; the review has seven should-fix and three
  corrections, and amendment 2 applies all ten.

## Part B2: SPEC_B2X, SPEC_WC and amendments 1 to 3, SPEC_L1, L2, S1P, S1R, GOLDWORM, TRACE, Q0, DRAW_ABI, A1, D1

Labels F, A, P and U in this part are local to it.

Area OMEGA, slice B2: the kernel contracts' reviews (SPEC_B2X; SPEC_WC and its amendments 1 to 3; SPEC_L2; Q0; A1, D1 and DRAW_ABI on `kernel/d1`; S1P, S1R, L1, GOLDWORM, TRACE and the specs that record no review). Read on `/home/emoore/CIRISHolon/.claude/wt-ledger-a` at `origin/main` `1589a890` and the named branches and bank refs; nothing in any worktree was edited. Rows for DRAW_ABI's six reviews and for SPEC_GOLDWORM's review were built by two read-only subagents from the same rules and spot-checked here (DRAW_ABI REVIEW_1 N4 reclassified to a proposed fix: `draw.js` is code, not frozen; GOLDWORM S4 verified at line 479).


### engine/kernel/SPEC_B2X_REVIEW.md — main (`21d05c6a`; also on branch kernel/b2x)
Reviewed: `SPEC_B2X.md` draft `0add359a`; frozen successor `dad5233d` (= `origin/main:engine/kernel/SPEC_B2X.md`, its section 14 lists the closures); amendment 1 `kernel/b2x:engine/kernel/SPEC_B2X_AMEND1.md` (`d7556fba`, the lead's ruling on section 13: kernel, `BASE2X`, memory line, XG0's list; it moves no gate, bar, plant, script, program or branch, and it had no review of its own). Built and read on kernel/b2x (`B2X_RESULTS.md`: XG0 to XG9 green, 11 of 11 plants and PLX1, PLX2 convicted, LX2-CARRIED, LX1-THREEWAY-EXACT). Verdict: 8 MUST FIX, 13 SHOULD FIX. Line citations are `origin/main:engine/kernel/SPEC_B2X.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | Section 1's "none of these says the read has a reversible form" is false (`Antiparticle.lean` proves it), so XG3 re-tests a proved theorem; add the four witnesses, rewrite section 1, recast XG3 as an instrument gate and LX2 as reading the object `readUnitary_add` names. | APPLIED | :37-40 the four `Antiparticle` witnesses; :49 "The spine proves the object this tier carries"; :61-64 "XG3 is a gate on X2 whose criterion is `dilatedRead_bloch`"; :334 "the gate checks X2, not the theorem" |
| M2 | The programs are not binding call sequences: opening `x2_init`, side order of simultaneous frames, the Arm S form and the probe kinds are unstated, so bit pins cannot be written. | APPLIED | :259 "Every program opens with `x2_init(0, 0, kind)`"; :255-257 the shift rule and "the expanded list is pinned"; :266 "side 0 first"; :261-264 Arm S `y@1, C(h)^m, yi@1`; :232-233 "the six probes are kinds `0..5`"; :237-238 expanded call list pinned |
| M3 | XG4 reads single-contact, alignment and exact data no script produces, and "transverse keep" names no axis. | APPLIED | :241-243 **keep** script (`8 x 6 x 2` runs plus 6 exact); :340-343 "the keep is the factor on `A`'s Bloch component transverse to `e_3`, read from the `|+0>` probe" |
| M4 | XG5's plant has no stated carrier (no `x2_init` before **refuse**, `refusals2x` reset unstated), so it can be inert. | APPLIED | :247 **refuse** opens `x2_init(0, 0, 4)`; :208 `x2_init` "sets ... `refusals2x <- 0`"; :349-351 "`x2_digest` differs through AMP2X (not only through `stale2x`)" |
| M5 | The B-side frame and tensor placement are never gated, so a wrong build passes every gate and is recorded as a finding. | APPLIED | :234-235 frames32 on side 1 (`x2_init(0, m, kind)`; `x2_frame(1)`); :323-330 XG2 "side 1's equals `I (x) frames_exact::frame`", plant b "`x2_frame(1)` applied to side 0's index" |
| M6 | LX2's C_max clause reads nothing from X2 and its `g/2` bar holds by construction, while section 0 presents the outcome as open. | APPLIED | :416-420 (L2c) C_max measured from X2's built `K`; :414-415 (L2b) closed forms within `tol_norm`; :29-33 "holds by construction ... LX2's content is not a blind physics outcome" |
| M7 | LX2's middle branch fires on an implementation disagreement as well as on an outcome, and "the `h = 2` clause" is ambiguous. | APPLIED | :411-421 clauses (L2a) to (L2d); :425-429 branch table and "An implementation disagreement with `b2.wasm` is (L2a) and can only fire `LX2-MISMATCH`" |
| M8 | Sections 0 and 3 overclaim ("the read's own keep", "S1R's read made reversible at every width", "the kernel's own transitions"); cite M-WORD-NAMES-THE-WRONG-QUANTITY and name the route to `pi/4` in each part of `H`. | APPLIED | :14-16 "two things carried through S1's frame and the extension's transitions"; :18-22 "Two routes to `pi/4`, named"; :160 "E-COUP: the coherent contact at the Cayley keep"; :66 misfits list; :89-91 |
| S1 | The tolerance derivations count the wrong operations (32-term `to_f64`, 14 frames, 82 contacts, `b2_cos` at `4 u`). | APPLIED | :287-291 "32 terms", "at most 14 frames and 2 contacts"; :292-296 "`2 x 41 = 82` contacts and 14 frames ... `3.4e-13 <= 1e-12`" |
| S2 | B_1's inheritance covers one `K` block only; cite BARRINGTON-2's two-block closed forms. | APPLIED | :302-305 "The envelope covers both blocks ... `2|sin delta| sin(pi/8)` for `y`, `2|sin delta| sin(pi/16)` for `x`" |
| S3 | Name the leg per generator; `K(pi/4)` is only reachable through code 6 and `U_read(e_3, pi/4)` has no `b2.wasm` export. | APPLIED | :384-397 the leg table; "`U_read(e_3, pi/4)` is compared three ways as X2, the Rust referee and the QVM" |
| S4 | `LX1-EXACT-ONLY` is narrower than its name; state how X2's states reach `holon::stabrank` and who rotates them into the X and Y bases. | APPLIED | :406 "any other clause of `LX1-THREEWAY-EXACT` fails"; :394-396 "`Mx::narrow::<8>`" and "host arithmetic in `gatex2.mjs`, instrument code" |
| S5 | Three witnesses missing (`read_moved`, `cone_frames`, `readUnitary_unitary` for unitarity) and `count_kept` plays no part. | APPLIED | :43 `Read.read_moved`; :45 `StraightLine.cone_frames`; :73 "the contact by `readUnitary_unitary`"; `count_kept` absent from the witness list (:37-47) |
| S6 | Cite M-WORD-NAMES-THE-WRONG-QUANTITY, M-LEGS-SHARE-A-FOOT, M-SOLVED-THEN-PREDICTED/M-RETRODICTION-AS-PREDICTION, M-UNTESTED-GAP, M-VACUOUS-SUCCESS with work counts, and discharge M-HOMOG. | APPLIED | :66 misfits line; :92-95 M-LEGS-SHARE-A-FOOT "where it matters"; :96-100; :76-77 "No locality claim is staked"; :438-440 K-COUNT |
| S7 | Say where each plant is planted, land XG3's plant on the gate's own quantity, and name PLX2's branch. | APPLIED | :311-313 "a one-line change, at the place named, to a copy"; :336-338 "the maximum over the 4,096 modes exceeds `tol_short`"; :433-435 PLX2 "X2 only ... must fire `LX2-MISMATCH`" |
| S8 | XG6 and XG7 cannot run "unchanged" on a joined kernel (B0 pins main's `kernel.wasm`); give standalone entry points and drop B0 from XG0. | APPLIED | :315-318 "B2-BRIDGE's gate B0 is not in this list"; :352-360 `GATE B4` line and `gate_barrington2.mjs` |
| S9 | Section 6's function contracts are incomplete (returns and refusals of `x2_frame`, `x2_align`, `x2_g`; sincos result order; `Cyc<32>` conjugation; XC3's index; `2^-e`). | APPLIED | :214-221 returns and refusals; :193 "the first result to SIN32, the second to COS32"; :141 conjugation; :135 "`x + 32 (y + 32 z)`"; :145 "`f64.reinterpret_i64((1023 - e) << 52)`" |
| S10 | `Trig::Platform` has no gate: gate it or drop it. | APPLIED | :361-363 XG8 the referee's two modes, with plant |
| S11 | Add an internal f64-against-exact gate after each generator. | APPLIED | :364-367 XG9 "each arm is the other", with plant |
| S12 | Add B2-BRIDGE's one line on complexity (inside BQP; Brylinski universality has no bearing on P against NP). | APPLIED | :447-448 "**Complexity:** X2 sits inside BQP ... with no bearing on P against NP" |
| S13 | Say why E-SHIFT wraps modulo 32 and that the `|1>` column comes from the SU(2) identity. | APPLIED | :129-131 "Why modulo 32"; :140-142 "The column `|1>` is not a kernel run: it comes from the `SU(2)` identity ... XG2 checks both columns" |

Not a review item, recorded for the lead: on kernel/b2x the LX1 stabrank clause's reading (B2-BRIDGE's seven pairs) was written after the first run was seen, and the harness fix, rerun and results went in one commit `d0174d96`, not a fix committed alone first (`kernel/b2x:conformance/omega/B2X_RESULTS.md:88-105`; both runs kept in `B2X_RUN.txt`).

### SPEC_WC.md's two blind reviews — scratch `/tmp/claude-1000/s/194484402520/scratchpad/ledger_b/rev_u/WORD_COST1_2_final.md` and `WORD_COST3_final.md` (recovered from the session transcript by the UNIFY ledger; review held only in scratch; now committed (see "Reviews brought into the record"))
Reviewed: review 1 (2026-12-07T23:42) read WORD-COST-1, WORD-COST-2 and the SPEC_WC draft; review 2 (23:48) read WORD-COST-3. The SPEC_WC draft is not kept; frozen successor `origin/main:engine/kernel/SPEC_WC.md` (`80c36f10`, "Frozen 2026-12-07 after two blind reviews"). Searched: every ref (`refs/heads`, `refs/remotes`, `refs/bank`) for `*review*` names (none for SPEC_WC), commit messages, every `/tmp/claude-1000/s/*/scratchpad`, `.claude/drafts/`. Only the items that bind SPEC_WC are ledgered here; the stakes' and COMPARE's items are the UNIFY ledger's. Verdicts: review 1 "four must-fix problems that change outcomes" (five listed); review 2 four must-fix, seven should-fix. Line citations are `origin/main:engine/kernel/SPEC_WC.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R1 must-fix 4 | WCG2m and WCG2's HALF16 rho "within 1e-15 relative" fails a correct kernel (summation order differs by up to 5e-15); use 1e-12. | APPLIED | :230 "within `1e-12` relative, because `Held` sums `aft` and `bef` apart"; :234 "within `1e-12` relative (`p_places` sums over thread chunks)" |
| R1 must-fix 5 | "computed once per state ... never in the beat" is false for the moving mode, which needs sin, cos and exp per beat. | APPLIED | :104-105 "In the moving mode, `l1_sincos` (kernel) or Rust's `sin_cos` (platform) and `$a_exp` or `exp` run in the beat, per state" |
| R1 should-fix (WP4) | WP4's "14 paid b = 1 states" should be 7. | APPLIED | :263 "the 7 paid `b = 1` states" |
| R1 should-fix (WP1) | WP1's "nonzero in" is wrong for mask {0}; use the states where g at sub-step p is nonzero. | APPLIED | :260 "the states where `g` at sub-step `p` is nonzero" |
| R1 should-fix (outcome d) | SPEC (d) should name WCG1 to WCG6 and WCG2m, and WP10 with WP1 to WP6, WP8, WP9. | APPLIED | :273 "Any of WCG1 to WCG6 or WCG2m red, or a plant of WP1 to WP6, WP8, WP9 or WP10 missed" |
| R1 should-fix (WCG2 maps) | WCG2's "equals Held's f" must state the index maps (`Small{l:2}` axis 0 in bit 2; HALF16 `m_3 + 16(m_2 + 16 m_1)`). | APPLIED | :226-229 "The index maps are stated ... WC's corner `c` is `Held`'s index with bits 0 and 2 exchanged" |
| R2 must-fix 1 (SPEC side) | `wc_rho_set` is a sum (SPEC line 170), so WORD-COST-3's G6 "equals the mean" is red by a factor of 3; the stake's sentence is the UNIFY ledger's, the SPEC side is the statement that it is a sum. | APPLIED | :174-175 "the sum of `f . n` over the states whose bit is set ... (a sum, not divided by the count)" |

`engine/kernel/WC_RESULTS.md` (main, identical on kernel/wc-build) records no review of its own; it cites the two blind reviews (:3) and records outcome (a). No rows.

### engine/kernel/wc_amend1_prefreeze/review/REVIEW.md — branch kernel/wc-build (and `refs/bank/2026-12-07/kernel/wc-build`)
Reviewed: `SPEC_WC_AMEND1` draft (kept as `wc_amend1_prefreeze/DRAFT_as_reviewed.md`); frozen successor `kernel/wc-build:engine/kernel/SPEC_WC_AMEND1.md` (`60a42ad0`), with `SPEC_WC_AMEND1_BIND.md` (`4acaf9c7`) binding `p_modes_scaled`; certified outcome (a) with the width scale (`WC_A1_RESULTS.md`). Verdict: six must-fix, eleven should-fix, fourteen builder's gaps. Citations `A1:` = `kernel/wc-build:engine/kernel/SPEC_WC_AMEND1.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | The frozen refuse script's `wc_carrier(3)` right after `wc_init` becomes accepted (0 == 15 x 0), so WA3 is red by construction. | APPLIED | A1:124 refused where "`tab_nmodes = 0` (no `wc_table` accepted since `wc_init` ...)"; A1:200-201 WA3 "the frozen refuse script's `wc_carrier(3)` right after `wc_init` is refused, as pinned" |
| M2 | The table's modes live in META, which every `wc_carrier` rewrites, so `wc_carrier(3)` erases the host's modes; add MTAB, a script and plant WA-P10. | APPLIED | A1:107 MTAB at `0x8DC00`; A1:123-124 `wc_mode` writes MTAB, `wc_carrier(3)` copies it; A1:59-61 `$wc_g` kind 3; A1:173 "table over a carrier"; A1:256 WA-P10 |
| M3 | "First write since `wc_table`" needs a written-slot record with no home in memory; use the sequential rule. | APPLIED | A1:122 "`m * 15 + s_idx != gcount`" refused, "(review M3: no written-slot record)"; A1:123 "`i != mcount`"; A1:175-176 out-of-order and skipped-state refusals |
| M4 | WA4 computes ONE-READ-1's G5 on the kernel at a grid point, with N1 red by construction, a misstated print bar and no derived bar for the tier's columns. | APPLIED | A1:206-224 WA4 off the grid, (i) to (iv); A1:210-217 the `8 u` derivation; A1:222-224 "no rate is computed on the kernel at `chi = 60°`" and "`5e-8` absolute for `4.8895e-3`"; A1:291-297 section 11 for ONE-READ-1's lead |
| M5 | Three named routines are not reachable from the crate that must call them, and one binding names the wrong commit; copy and pin by text, bind the `k` lists by output digest. | APPLIED | A1:82-93 `words_nodes.rs` pinned against `f5b14484` (blob `f4c686fc...`), `one_read.rs` blob `b2884909...`, NODES45 `6d54cf5fa07b8840`, HELD108 `ea8a5f9d85abe8a1` |
| M6 | `ht1 <- s * ht1` and `wc_axis`'s clearing of BANK, RENT and `t` are reached by no script; add two scripts and plants WA-P11 to WA-P13. | APPLIED | A1:166-169 "moving, scaled" and "axis clears" (review M6); A1:257-259 WA-P11, WA-P12, WA-P13 |
| S1 | WA-P1's "invisible at 45°" is wrong; write "at every script axis". | APPLIED | A1:247 "every state with a read off `n`, at every script axis" |
| S2 | The scaled `p_modes` names no text, function or crate; WA-P6 should read "WA1; WA2 (iii) once bound". | APPLIED | A1:142-145 `held_charge::p_modes_scaled(...)`; A1:252 "WA1; WA2 (iii) once bound"; `SPEC_WC_AMEND1_BIND.md:10-16` binds blob `b9c79533` |
| S3 | Label the rows that hold by construction and put the weight on the `k` digests. | APPLIED | A1:237-239 "Rows that hold by construction, labelled" |
| S4 | Carrier 3 has an instrument (`held_reads::beat_matrix`); add WA2 (iv). | APPLIED | A1:146-147; A1:194-195 WA2 (iv) "within `1e-14` absolute of `beat_matrix`" |
| S5 | State WA3 fully (not a read of G1; table regenerates byte-identical; frozen `gatewc.mjs` passes unedited). | APPLIED | A1:19-20; A1:197-205 |
| S6 | WA6 has no plant. | APPLIED | A1:260 WA-P14 "WP6's two variants ... rerun on the amended kernel" |
| S7 | Record `ldd --version` wherever platform bits are pinned. | APPLIED | A1:91-93 "records `ldd --version` and `rustc --version` beside every pin it writes from platform bits" |
| S8 | The seed is named but nothing is drawn: name it or drop it. | APPLIED | A1:154 "Nothing is drawn, so no generator seed is used" |
| S9 | Compare all 16 CORNERS states in the stationary mode; `b = 0` only in the moving mode. | APPLIED | A1:171-172 |
| S10 | Write the instrument's axis with `+0.0` as `n_1`, also for `p_modes`. | APPLIED | A1:139 "`w.n = [n0, 0.0, n2]` (`0.0` the positive zero)"; A1:142 `p_modes(..., [n0, 0.0, n2], ...)` |
| S11 | WA-P5's "every table state" overclaims for CORNERS' 0.0/2.0 rows. | APPLIED | A1:251 "most table states (CORNERS' rows are all `0.0` or `2.0` ...; the pins name the states that change)" |
| B1 | Return values of the new exports. | APPLIED | A1:114-116 "An accepted i32 export returns `1`; `wc_flav` returns the f64" |
| B2 | `wc_init`'s zeroing and defaults. | APPLIED | A1:129-130 |
| B3 | `wc_axis`'s refusal order and success writes. | APPLIED | A1:120 refusal cell in order; effects cell "FLAV and BANK `<- (n0, +0.0, n2)`, RENT `<- 0.0`; `t <- 0`" |
| B4 | `$wc_g` for kind 3. | APPLIED | A1:59-61 |
| B5 | `wc_carrier(3)`'s effects. | APPLIED | A1:124 |
| B6 | `wc_table` while carrier 3 is current. | APPLIED | A1:121 "if the current carrier is 3, the header's `nstate` `<- 0`" |
| B7 | Which `nstate` each export reads. | APPLIED | A1:123 `tab_nstate`; A1:126-127 "(the header's)" |
| B8 | `wc_wscale` clears nothing, takes effect next beat, no stationary effect; pin `s = 1.3` stationary equal to `s = 1.0`. | APPLIED | A1:125; A1:158-159 "One stationary run at `s = 1.3` is pinned equal to `s = 1.0` (B8)" |
| B9 | The node script's procedure and `wc_params`' `a` and `flags`. | APPLIED | A1:160-162 |
| B10 | The held script's axes, params, reads and pins. | APPLIED | A1:163-165 axes `22.0` and `67.0`, `wc_params(0.02, 0.02, 0.0, 1, 256)` |
| B11 | Where `wc_axis(N0, N2)` and `wc_wscale(1.0)` are inserted in the record script. | APPLIED | A1:180-181 |
| B12 | Define the refuse script's state digest. | APPLIED | A1:178-179 "FNV-1a 64 over FLAV ..., RENT and the header's bytes `0 .. 0x67`" |
| B13 | Files and stage names. | APPLIED | A1:149-150 `gatewca.mjs` imports `wclib.mjs`, stage `"a1"`, `pinswca.json`, `pinswca.sha256` |
| B14 | The lane's arguments, GTAB placement, MTAB copy, clears, mirrored refusals, unfolded `f1 * 0.0`. | APPLIED | A1:225-229 WA5 |

### engine/kernel/wc_amend2_prefreeze/review/REVIEW.md — branch kernel/wc-build (and `refs/bank/2026-12-07/kernel/wc-build`)
Reviewed: `SPEC_WC_AMEND2` draft (kept as `wc_amend2_prefreeze/DRAFT_as_reviewed.md`); frozen successor `kernel/wc-build:engine/kernel/SPEC_WC_AMEND2.md` (`47763e9c`), read with amendment 3 (`69bb24a6`). Verdict: five must-fix, seven should-fix, ten builder's gaps. Citations `A2:` = `kernel/wc-build:engine/kernel/SPEC_WC_AMEND2.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | Stale matrix slots are read, not refused, after `wc_axis`, `wc_params`, `wc_wscale` or `wc_carrier`; reset `bcount` there, add refuse lines and WB-P10. | APPLIED | A2:83-85 "Every accepted `wc_axis`, `wc_params`, `wc_wscale`, `wc_carrier` and `wc_init` also sets `bcount <- 0`"; A2:131-133 the stale-slot refuse lines; A2:198 WB-P10 |
| M2 | WA4 (iii) "read in both kinds" fails in kind 1 with no fault (the FLAV clause drifts; `1e-15` sits below the derived `128 u`). | APPLIED | A2:170-176 kind 0 `6 u` and FLAV clause; kind 1 `129 u`, "The FLAV clause is not read in kind 1"; A2:205 "WA4 (iii) in either kind red" in (d) |
| M3 | WB-P9 does not show what `K` adds; split into a shrink (WB-P9a) and a grow (WB-P9b) plant. | APPLIED | A2:196-197 WB-P9a, WB-P9b, "the run records that it did" |
| M4a | Kind 1's `K` row has no plant and its bar cannot see a `2^-48` shift; add WB-P11 at `2^-45`. | APPLIED | A2:199 WB-P11 "(`3.95` to `3.99` times `129 u`)" |
| M4b | For the stake's lead: from `bloch`'s `5.1 u` per entry the kind 1 bound would be about `21 u`, which would convict a `2^-48` shift. | APPLIED | Answered in the record where a reader meets it: A2:226-228 "`5.1 u` is a measured value, not a derived one, so `129 u` (from amendment 1's `E = 32 u`) stands, and WB-P11 is its plant" |
| M5 | The moving mode in kind 1 has no gate outside the shared text; add WB3 (moving) and land WB-P2 on fragment and referee together. | APPLIED | A2:151 "WB3 kind 1 against kind 0, platform mode, the held, moving and columns scripts"; A2:158-159; A2:189 WB-P2 "in the fragment and the referee together ... WB3 (moving)" |
| S1 | WB3's derivation omits the other steps' rounding on two diverging trajectories. | APPLIED | A2:152-161 "the computed ones add their own rounding ... `E'_r = E r + (6 r + 10) u`"; the stake side: `origin/main:conformance/omega/ONE_READ1_AMEND2.md:91-93` |
| S2 | CORNERS' free corner reads `B n != n` in kind 1, so WCG5 fails there; WCG5 is a kind 0 gate. | APPLIED | A2:179-180; stake side `origin/main:conformance/omega/ONE_READ1_AMEND2.md:187` "G5's CORNERS rows ... are kind 0 runs" |
| S3 | Label the matrices pins and WB2 as holding by construction and add the EXACT host check of the moving schedule. | APPLIED | A2:113-114; A2:143-144; A2:147-150 "The host check that carries weight (S3)" |
| S4 | Behaviours no script reaches: kind 1 at `s != 1`, `wc_init` clearing `rkind`, `bcount` after a refused `wc_bmat`. | APPLIED | A2:120-121 "And at `s = 1.3` (S4)"; A2:127-128 "after `wc_init` (S4)"; A2:200 WB-P12; A2:74, :130 `bcount` pinned unchanged |
| S5 | Section 8 names neither WA4 (iii) nor the new plants. | APPLIED | A2:205-206 |
| S6 | The stake's amendment is cited as committed while a draft; the two documents disagree on Gamma's bar, the FLAV clause, `h <= 5/512` and the kind 1 plant. | APPLIED | A2:10-11 "committed alone on main at `025662c4`"; A2:172 "derived for `h <= 5/512`: bound `5.13 u`"; A2:170 "the same bars as ONE-READ-1 amendment 2" |
| S7 | A refused `wc_beat` and an accepted pump-off beat both return `0.0`. | APPLIED | A2:85-86 "A refused `wc_beat` is told from an accepted one by `refusals` and `t`, never by its return" |
| B1 | Where `K` is computed and in what order. | APPLIED | A2:100-103 |
| B2 | Order inside `wc_kind` and `wc_bmat`. | APPLIED | A2:79-80 "the checks; `rkind <- k`; `bcount <- 0`" and "...`<- x` (its bits); `bcount += 1`" |
| B3 | The host's call order in kind 1. | APPLIED | A2:88-90 |
| B4 | Moving beats at `t >= T`. | APPLIED | A2:41-42; A2:81 "`t >= T`" refused |
| B5 | The width bits, and `exp(-0.0)` computed, not written. | APPLIED | A2:37-40 |
| B6 | Extend the refuse digest to `BM0`, `BM1` and header `0 .. 0x6F`. | APPLIED | A2:133-134 |
| B7 | The lane's argument order and mirrored logic. | APPLIED | A2:104-106 |
| B8 | Files and stages. | APPLIED | A2:96-99 |
| B9 | Signed zeros on the wire. | APPLIED | A2:55-56 |
| B10 | Which pinned beats WB3 reads in the moving script. | APPLIED | A2:158-159 "read at beats 1, 2, 10, 100, 256 (B10)" |

### SPEC_WC_AMEND3's review — `/home/emoore/CIRISHolon/.claude/drafts/wc_amend3/REVIEW.md` (untracked, in no git ref; review held only in drafts; to be committed)
Reviewed: `SPEC_WC_AMEND3` draft (kept beside it as `.claude/drafts/wc_amend3/SPEC_WC_AMEND3.as_reviewed.md`, and `SPEC_WC_AMEND3.before_freeze.md`); frozen successor `kernel/wc-build:engine/kernel/SPEC_WC_AMEND3.md` (`69bb24a6`, whose header cites the path `drafts/wc_amend3/REVIEW.md`, which no ref holds). Built in five steps (`b2865a15` .. `8233f8ad`). Verdict: three must-fix, ten should-fix. Citations `A3:` = `kernel/wc-build:engine/kernel/SPEC_WC_AMEND3.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | Section 6 gives no outcome when a "full" line is red, WB-P3 is missed on full, or the lane is not run. | APPLIED | A3:209-228 ordered chain, "Exactly one outcome fires in every case", "'Not run' is counted with 'red' or 'missed'" |
| M2 | WB5 (full) fixes no order, so WB-P8c's landing is undefined, and "every line unchanged" admits an added line. | APPLIED | A3:153-158 WB5 (full) (i) to (v) "after stage `"a3"` has run, in this order"; (ii) "the line WB-P8c turns red" |
| M3 | The moving matrices do not depend on `h`, so the 3,072 are 1,536 written twice; key them by width scale. | APPLIED | A3:91-95 "set by `wc_wscale(s)` with `s` in `{0.7, 1.3}` ... 3 axes x 2 scales x 256 beats x 2 slots: **3,072 matrices**" |
| S1 | The off-grid rule line rests on the width, but `h = 0.02` is on the rent-width ladder; the section is off the grid by axis. | APPLIED | A3:22-32 "off the grid by axis and by width"; held widths `0.03`, `0.1` |
| S2 | WB-P3's landing must show `BM1`'s grouping (a planted difference on a `b = 1` state). | APPLIED | A3:171 landing "on `BM1`, 5,472 of 12,288 ... and on the `b = 1` states of 6 of 6 CORNERS runs"; A3:184-188 |
| S3 | The header axis also enters every dot (`bef`, `aft`, RENT, returns, `wc_rho`, `wc_push`). | APPLIED | A3:101-104 |
| S4 | Carry WB2's host check of the moving schedule to full. | APPLIED | A3:147-148 WB2 (full) (iii) |
| S5 | The lane's grouping has no plant; add WB-P3L. | APPLIED | A3:172 WB-P3L; A3:219 counted in (b) |
| S6 | Beat 1 cannot show the plant on mask `{0}` and `p = 0`; say so in WB-P3's "nonzero in". | APPLIED | A3:171 "at beat 1 under mask `{0}` and `p = 0`, none" |
| S7 | "WB3 is not read on full" gives a wrong reason: amendment 2's bar holds for any unit axis; what is missing is a counterpart. | APPLIED | A3:159-162 "holds for any unit axis. What is missing is a counterpart" |
| S7b | The reviewer offers the stronger check: a referee-only walk (Words' turns and pump with `one_read::apply_flavour(f, A_k, e)`) as WB3's counterpart on full, at amendment 2's bars. | OPEN, THE LEAD'S | A3:160-161 says "no other counterpart is built"; no ruling on the offer is recorded. Question: does the lead want the referee-only walk built and WB3 read on "full" (`n1 != 0`) at amendment 2's bars? |
| S8 | `gatewcb.mjs` is amendment 2's gate script; put "full" in a new `gatewcc.mjs` or bound the diff. | APPLIED | A3:134 "The gate file is `gatewcc.mjs` ... `gatewcb.mjs` is not edited" |
| S9 | Name the lane's host mode output and what it is compared with. | APPLIED | A3:135-136 `pinsc` writes `pinswcc_lane.json`, compared with `pinswcc.json` |
| S10 | Name the referee plant's plumbing so it regroups both sites and both slots. | APPLIED | A3:178-180 `PLANT_A3_REGROUP = 203`, `read_bloch` flag at both call sites |

### SPEC_L2's review (`open2/l2_review/SPEC_L2_REVIEW.md`) — the file is lost; its text is RECOVERED from the session transcript (subagent `l2-review-2`, `~/.claude/projects/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/subagents/agent-al2-review-2-d236d8225416ec38.jsonl`, Write at 2026-12-07T01:48 and the appended "Last check" at 01:53) into `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/B2/l2_review_extract.txt`; held only in scratch; now committed (see "Reviews brought into the record")
Reviewed: the SPEC_L2 draft of 2026-12-06 with the PRICE-FORM-1 and census amendment drafts (the draft `open2/l2_review/SPEC_L2_DRAFT.pre_review.md` is lost too); frozen successor `origin/main:engine/kernel/SPEC_L2.md` (`ff5d98ad`, header: "B1 to B3, M1 to M6, m1 to m7 ... applied in full"), with `origin/main:conformance/unify/PRICE_FORM1_AMEND3.md` and `WORLDS_CENSUS1_AMEND_L2.md` carrying the amendment-side fixes. Verdict, first pass: not ready to freeze, three blocking; last check: "freeze after two small text fixes (F1, F2)". Citations `L2:` = `origin/main:engine/kernel/SPEC_L2.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| B1 | L2G2(b)'s `1e-11` per-point bar is not derived (the stencil amplifies by 150, L1 measured `8.5e-14`), so an honest kernel will fail it; bar each point on the stencil's own scale, add a Sigma bar, report the distribution. | APPLIED | L2:370-386 "`|g_kernel - g_instrument|_j <= 1e-12 (S_A / hz + S_B,j / (J hp))`", Sigma bar `1e-12 max(1, |value|)`, distribution reported, "This is the bar that matters" (L2G2(c)) |
| B2 | LP8 (the cosine of Newton's start) may change no bit, and a missed plant is outcome (d). | APPLIED | L2:465 LP8 "the referee's table weight `wg[0]` for `n = 5` raised by one ulp" |
| B3 | L2G7's volume audit cannot see one dropped direction at levels 5 and 6 and has no reference volume there; add `l2_vol_dir`, per-direction coverage and volume checks, and name the planted direction in LP15, M12 and L2a. | APPLIED | L2:216 and :289 `l2_vol_dir`; L2:443-452 L2G7 (i) coverage, (ii) every direction's volume; L2:472, :476-480 `d*` named; M12 at `PRICE_FORM1_AMEND3.md:64`; L2a at `WORLDS_CENSUS1_AMEND_L2.md:54` |
| M1 | Section 3's wedge weight associates differently from the instrument and its parentheses are unbalanced. | APPLIED | L2:212 "`((((w_o 0.5) (b - a)) wg_q) r) r` (the instrument's `wo * 0.5 * (b - a) * wg[q] * r * r`" |
| M2 | The PRICE-FORM-1 amendment contradicts itself in four places (one source for I3-I6; M4's generator; M1 needs returned counts; M5 credited to a gate that reads no counts); G-CAL's memory clause still governs. | APPLIED | `origin/main:conformance/unify/PRICE_FORM1_AMEND3.md:27` (printed beside, `1e-8` check), :38 (counts in G-L2(ii)), :48 (G-SUB on the producing generator), :61-63 (M1 by returned counts, M5 by G-L2(ii)), :79 (G-CAL's `11.2 GB` clause) |
| M3 | No plant tests L2G2(b) to (d): add LP16 (asin wrong in fragment and kernel-mode referee) and optionally LP17. | APPLIED | L2:473 LP16; L2:474 LP17 |
| M4 | L2G2(b) compares the two sides at different `l` (the fold radius differs at `1e-14`); feed the same bits to both. | APPLIED | L2:368-370 "the same `l` bits are fed to both sides" |
| M5 | The speed expectation of 8 counts the structural-zero saving twice; state 4 to 6, outcome (c) live; bind `taskset` and no lane slice during L2G5. | APPLIED | L2:47-53 "`3.15 / (0.5 to 0.8)`, about 4 to 6 ... outcome (c) is a live possibility"; L2:427 "both pinned with `taskset -c <k>`" |
| M6 | L2G3's `1e-10` X bar is ten times looser than the record allows and LP11's "+5e-11 stays green" has `7.5e-12` margin; compare PV at `2e-9` or set LP11's green amount to `2e-11`. | APPLIED | L2:468 LP11 "raised by `2e-11` it must stay green"; L2:410-416 the budget written out ("with `3e-11` to spare"); the reviewer's last check accepts this option |
| m1 | `atan2` at `y = 0`, `x = -0` must give `PI`; fdlibm's `k` is `(iy - ix) >> 20`; add `(0, -0)` to the trig script. | APPLIED | L2:97-100; L2:335 "`(0, -0)`" |
| m2 | Bind Rust's `min`, `max`, `clamp` semantics (NaN, signed zero), not WebAssembly's `f64.min`/`f64.max`. | APPLIED | L2:111-118 |
| m3 | Two sign-of-zero slips (`0 - T` is not `-T`; `walk(-l)` against `0 - l`). | APPLIED | L2:169-172 |
| m4 | HEADL2 is pages 497 and 498 (not "to the end of page 499"), and LIST holds 48 entries, not 40. | APPLIED | L2:233 "pages 497 and 498 (counted from 0)"; L2:261 "`48 x 16` | LIST" |
| m5 | grace-sched reservations are per owner and the pre-launch check is racy; state the worst case or add a shared `flock`. | APPLIED | L2:514-517 "What this cannot do ... the check before the context opens is racy ... The worst case is a voided ARRAY-DRIVE-1 or LOCK-ENTROPY block" |
| m6 | The host's `(2 pi)^3` conversion is not bit-bound; say so. | APPLIED | L2:121-122 "**The host's conversion is not bit-bound.**" |
| m7 | Census amendment passes; plant L2a is safe once B3(b)'s same-world volume replaces "P's volume". | APPLIED | `origin/main:conformance/unify/WORLDS_CENSUS1_AMEND_L2.md:45` "every direction's volume against the kernel's" (same world), :54 L2a on `d* = 19,595` |
| F1 | `l2_vol_dir` is the audit's reference but no script pins it; pin it at the dir script's 38 `d`. | APPLIED | L2:346-347 "and `l2_vol_dir(d)` at the same 38 `d`, equal bit for bit to PART's `tot_3`; pinned" |
| F2 | LP17 cannot be expected to turn L2G2(b) red; its row must read "reported", not "must turn red". | APPLIED | L2:474 "reported: L2G2(b)'s ratio distribution and Sigma differences, and L2G2(c); no gate is expected to turn red" |
| U1 | (Note, not required) When the kernel itself produces a run, L2G7 (ii) compares the kernel with its own `l2_vol_dir`, which is not an independent check; acceptable since the kernel is the certified source. | MOOT | No change asked; the frozen L2G7 is "in every production run of the lane" (L2:443), so a kernel-produced run is not audited against itself |

### engine/kernel/Q0_REVIEW.md and engine/kernel/Q0_REREVIEW.md — bank only: `refs/bank/2026-12-07/scaffold/q0` (commit `bb937099`, "bank snapshot 2026-12-07 of the working tree of scaffold/q0"); the branch `scaffold/q0` itself sits at main's `93dea913` with no commit of its own
Reviewed: `engine/kernel/SPEC_Q0.md` (the Q0 tier's byte contract: a hand-written WebAssembly Clifford tableau up to 4096 qubits with a seeded Born sampler) and `engine/SCAFFOLD_Q0_DRAFT.md` (its timing stake against native Rust and Stim, meant to become `SCAFFOLD.md` §16); both reviewed by subagent `ar-q0qat` (2026-12-02), which also reviewed `conformance/qat/QAT_SU2_STAKE_DRAFT.md` in the same snapshot (`QAT_SU2_REVIEW.md`, `QAT_SU2_REREVIEW.md`, outside this slice). Successor: the same two drafts as revised in the snapshot, with `engine/kernel/Q0_DISPOSITION.md` closing each item. **Nothing of Q0 landed anywhere**: no `SPEC_Q0.md` on any branch or on main, `SCAFFOLD.md` on main ends at §14 (S4) and `scaffold/s5`'s at §15, no Q0 fragment, pin or result; `CAMPAIGNS.md:969` lists `scaffold/q0` as "work in progress, in the bank refs". Verdicts: review "FREEZE AFTER FIXES" (findings 1 to 10); re-review "FREEZE after N1, N2, N3 and the two cosmetic edits". Citations `Q:` = `bb937099:engine/kernel/SPEC_Q0.md`, `D:` = `bb937099:engine/SCAFFOLD_Q0_DRAFT.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 HIGH | Stim 1.16.0's wheel loads its SSE2 (128-bit) module, so the record item and the S-E-c, S-P-b glosses about a 256-bit Stim are false. | APPLIED | D:17 "Stim 1.16.0's Python wheel loads its SSE2 (128-bit) module on every x86-64 host (`stim/__init__.py:13-17` ...)"; D:117 S-E-c "both are 128-bit in this arm"; D:120 S-P-b "even on a core with its SMT sibling idle"; D:203 O2 |
| 2 HIGH | The staked `G` ranges ignore the draft's own phase weights, so branch P-a cannot occur; weight per size and add the cache term at `n >= 2048`. | APPLIED | D:31 `R_n = (g + s·r_n)/(1 + r_n)`, `r_n = 0.028 n`, P sampler `[1.0, 2.6]` for `n >= 2048`; D:104-120 edges 0.976/1.000/1.512 and 1.420/2.479 |
| 3 HIGH | The plant "`g` as `(minus - plus) mod 4`" is an equivalent mutant and "the source-first role order is load-bearing" is false. | APPLIED | Q:176 "the role order is unobservable"; D:147-153 replacement plants (`(plus + minus) mod 4`, `QRS[next]` dropped, Jordan without `c ≠ ci`, ...); the reviewer's fifth plant declined by argument in the record (`bb937099:engine/kernel/Q0_DISPOSITION.md:11`) and accepted by the re-review (`Q0_REREVIEW.md:31`) |
| 4 MED | The byte contract has a wrong `W` list, a wrong generator citation, six unspecified inputs, an unexercised flush rule, and no certification past `n = 256`. | APPLIED | Q:229 "`W = ceil(2n/64)` is 1, 1, 1, 1, 2, 2, 3, 5, 8" and "also run at `n ∈ {512, 1024, 4096}`"; Q:226 "the draw order ... is Q0's own"; Q:141-148 R1 to R6; Q:154 16-bit lanes, "no flush interval" |
| 5 MED | `--no-wasm-trap-handler` is rejected by Node 20.20.2; use `--wasm-enforce-bounds-checks`. | APPLIED | D:94 "the kernel under `--wasm-enforce-bounds-checks`"; D:202 O1 |
| 6 MED | T3 and the "ranks" rule cannot be read from the unmodified `bakeoff.py`, T3's bound is not shown reachable, and the 1.00 edges carry no uncertainty rule. | APPLIED | D:69 T3 on `q0pair`'s kernel and native columns, `B` from a pilot fixed by a dated amendment; D:180 "`|1 − mean|` (computed in the harness, not by `bakeoff.py:59`)"; D:122 "At an edge" |
| 7 MED | State which artifact is staked (`kernel_qv.wasm`) and that `kernel.wasm` is reported with its own derivation. | APPLIED | D:126 "The staked `G` is `kernel_qv.wasm`'s ... `kernel.wasm`'s `G` is reported with its own per-word count" |
| 8 LOW-MED | Run C is not a run, "same measurement semantics" overstates, and compile exclusion is unstated. | APPLIED | D:90 runs (A), (B), (C) separate, C from saved files; D:7 and D:186 "different algorithms, one distribution"; D:86 "Compilation and warm-up are excluded on the kernel side and do not exist on the native side" |
| 9 LOW | "Sizes 64 and 128 fit beside the existing tiers with no new page" is moot. | APPLIED | Q:76 "The old tail is gone ... the memory is 727 pages for every size"; D:25 |
| 10 LOW | Plants are sound, with one caveat on `H`'s sign-mask plant (it lands within `10n` ops). | APPLIED | No change asked; the caveat is kept (`Q0_DISPOSITION.md:18`) and the plant table stands (D:130-153) |
| RR N1 | The validity flags reset only in `q_init`, so stale `q_digest_*` reads are accepted after a gate or `q_extract`; reset them, add a fence row and a plant. | APPLIED | Q:113 "every gate that returns 0, and every `q_run` that applies at least one op, sets `extracted ← 0`, `sampled ← 0`, `marked ← 0`, `ones ← 0`, `k ← −1`"; Q:234 fence "after `q_sample`, one `q_h(0)` makes `q_digest_samp` ... refuse"; D:152 plant |
| RR N2 | A first-person sentence ("I have not opened that file") sits in the stake text. | APPLIED | D:17 now "opened in the re-review, 1.16.0 wheel"; no first-person sentence remains |
| RR N3 | T3's bound `B` is defined by a measurement not yet made. | APPLIED | D:69 "fixed by a dated amendment committed before the first timing run" |
| RR C1 | Strike "how to read it" (Stim arm, open item 5). | APPLIED | the phrase is absent from D (searched) |
| RR C2 | "Handler-off over default" should read "Explicit-bounds-checks over default". | APPLIED | D:124 "Explicit-bounds-checks over default" |
| Q0-LAND | The reviewed and revised Q0 contract and stake were never committed, frozen, built or run; they exist only in a bank snapshot of a working tree. | OPEN, THE LEAD'S | No ref but `refs/bank/2026-12-07/scaffold/q0` holds them. Question: is Q0 (SPEC_Q0 + SCAFFOLD §16) to be committed and frozen on `scaffold/q0` (rebased: its memory map sits on S5's 489 pages, and S1R, L1, L2, WC and the lanes have since taken pages above `0x1E90000`), or closed? |

### engine/kernel/a1_prefreeze/REVIEW_1.md — branch kernel/d1 (and kernel/draw-abi)
Reviewed: `SPEC_A1_DRAFT.md` (not committed); frozen successor `kernel/d1:engine/kernel/SPEC_A1.md` (`803cb0ea`; its section 13 maps every item). Verdict: 10 blockers (and six notes). Citations `A:` = `kernel/d1:engine/kernel/SPEC_A1.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | Sphere shortfall `1 - cos(pi/n)` is the equator gap only; the lat-long hull's worst is about `1 - cos(sqrt(2) pi/n)`, so the certificate understates by 1.6x to 2x. | APPLIED | A:188 "Four classes, four closed forms. (REVIEW_1 blocker 1 and note 13.)"; A:195 the sphere row "the axis through a facet centre"; A:261 worked check "0.82, 0.65, 0.56, 0.82" |
| 2 | Box and prism are base-centred, so the bound `half = sqrt(s0²+s1²+s2²)/2` misses the far corner and culls a tall building whose top is in view. | APPLIED | A:137 "BASE CENTRE `pos` ... `sqrt(((s0 s0) ...`"; A:147 "base-centred farthest corner" |
| 3 | The cull is not conservative in pixels (FLOOR widths, ribbons in device pixels, f32 on the GPU); add a pixel margin. | APPLIED | A:63 `margin_px` (+0xD0); A:67-78 its derivation; A:115 F4 `mpx = (2.0 * margin_px) / mn`; A:157-158 the margin term |
| 4 | Culling removes shadow casters outside the view; add a no-cull flag for hosts with shadows. | APPLIED | A:61 `cull` (+0xC8); A:311-316 "The host writes `cull = 0` in a frame that has a shadow pass" |
| 5 | "The only changes are the memory line and the pins hash lines" is false: 550 is hard-coded in fourteen gate and plant lines. | APPLIED | A:279-285 "What the 550 -> 603 change touches, exactly (REVIEW_1 blocker 5)", the sites listed by file:line |
| 6 | `acuity_test_build`'s refused region stops at `0x25A1800`, leaving `[0x25A1800, 0x25A2800)` overlapping `ACUTAB`. | APPLIED | A:364-367 "`[DRAWBUF, ACUTAB + 0x1800)` = `[0x1F10000, 0x25A2800)`", bound `0x25B0000` |
| 7 | An arc's error is `chord + cross`, not the larger of the two; the certificate can be low by 2x. | APPLIED | A:242-250 "error is the SUM of the two gaps, REVIEW_1 blocker 7", level "the first `L` with `e_L <= eps`"; A:535 open choice 14 |
| 8 | AG4's bar is not derived for arcs and fails by design on a high-lift arc. | APPLIED | A:455 AG4 "a mark is WITHIN if (not an Arc) `G <= T[cls][3] eps`, or (Arc) `e_3 <= eps` ... (for `c3 <= 0` marks that is `wnear`)" |
| 9 | AG7 (a) and (c) are ill-posed across windows of different aspect and scale. | APPLIED | A:458 AG7 "(a) on the pair 1280x800 and 2560x1600, with `scale` set to the same f64 in both blocks" |
| 10 | Nothing varies `eps_px`, so a plant dropping `eps` is green on every gate. | APPLIED | A:446 "Scripts (i) and (iii) run at `eps_px` 0.5, 1.0 and 2.0 (REVIEW_1 blocker 10)"; AP21 (section 13 row 10) |
| 11 | The M4 guard's rounding count does not match the operation order. | APPLIED | A:164 "`8 x 2^-53 = 2^-50` relative error; ... `13 x 2^-53 = 2^-49.3`" |
| 12 | Non-finite records from direct writers are kept silently; count `nonfinite` and keep them at level 0 outside `err_max`. | APPLIED | A:123 "`nonfinite` (certificate `+0x4C`) is bumped, and it enters no maximum"; A:342 |
| 13 | The tube caps are lat-long with 3 rings and are not priced by the tube row. | APPLIED | A:196 capsule class with `rings`; A:207 `capsule cap rings` column; A:227 |
| 14 | The sphere radius per `draw.js:34` is `size[0]`; call the max of three semi-axes a safety margin. | APPLIED | A:138 sphere row "the largest of `|s0|, |s1|, |s2|`"; A:528 open choice 7 "a sphere takes the largest of three semi-axes as a safety margin" |
| 15 | AG0's "4 ulp = 2^-50.9" is wrong and the generated table's digest depends on libm. | APPLIED | A:201 "`T` and `s` are computed by the referee with a double-double Taylor series of `sin`, not libm"; section 13 row 15 |
| 16 | Glyph shape 0 draws on the same 24-gon disc and should be priced as the disc. | APPLIED | A:140 Glyph row; A:178-179 "Glyph shape 0 follow section 3"; A:175 "Rod, Disc and Glyph shape 0 `|s0|`" |

### engine/kernel/d1_prefreeze/REVIEW_D1_V2.md — branch kernel/d1
Reviewed: `SPEC_D1_V2` (not committed; a review of a v1, if one ran, is in no ref and no scratch found); frozen successor `kernel/d1:engine/kernel/SPEC_D1.md` (`da08f3fb`, "It follows `d1_prefreeze/REVIEW_D1_V2.md` and the rulings on its blockers 3 and 4"; section 16 maps every item), with `DRAW_ABI_AMEND1.md` (`c128fb98`). Verdict: 4 blockers, 2 notes. Citations `D1:` = `kernel/d1:engine/kernel/SPEC_D1.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | The shared sincos route is not observable in the f32 marks (0 of 1431 coordinates differ), so PD18 and DD3 cannot see a revert to libm; gate the f64 braid points. | APPLIED | D1:216-217 `braid_pt` made `pub`, "in f32 no rod or bead coordinate changes at all"; D1:274 DD2b (f64 braid); D1:245, :282 DB2; D1:320 PD30 "DD2b (408 of 468 f64 points)" |
| 2 | PD14 is a one-edit no-op (every caller passes `q` reduced). | APPLIED | D1:296 PD6 "`q + 1` for `q`" (z of every point changes) |
| 3 | The shipped page does not draw `scene1_marks` (the display layer in `tiles_in` adds and alters marks), so DB1 and KG2 compare different pictures. | APPLIED | D1:13-15 "D1 produces exactly the two world tiles `tiles_in` returns"; D1:162 section 5 `tiles_in(weight)`; D1:276 DD4 against the real `Grid::tiles_in` |
| 4 | KBENCH M3 is unfair (Rust rebuilds the walk per call; per rendered vs per engine frame; the cull outside the kernel's timed region). | APPLIED | D1:250-252 one rendered frame, "the same restart rule"; D1:258-260 the per-side work table |
| 5 | DD3's `nc` must be computed from the cells bytes, not from `d1_nsites` or `d1_ncloud`. | APPLIED | D1:275 DD3 "`ncloud = min(1400, sites with v >= cull)` computed by the gate from the cells bytes in JS (not from `d1_nsites`, which counts `r > 0`)" |
| 6 | The DRAW_ABI amendment must also edit R7, the section 3 row (lines 334-335), F-N4 and A1's AG8 603 sites. | APPLIED | D1:221-225; `kernel/d1:engine/kernel/DRAW_ABI_AMEND1.md:38`, `:51` "the hard-coded `603` sites (... A1's AG8 `SPEC_A1.md:459`, `gateacu.mjs`)" |

### SPEC_S1P's review — held only in the session transcript (subagent `a135da10babad1762`, "Adversarial review of S1P spec", 2026-12-02T20:16, recovered to `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/B2/rec/S1P.txt`); to be committed
Reviewed: the SPEC_S1P draft (not kept); frozen successor `origin/main:engine/kernel/SPEC_S1P.md` ("Frozen 2026-12-02 after one adversarial review (a Sonnet reader; findings folded in)"); built, branch (b) (`S1P_RESULTS.md`: 6 of 7 gates green, Q5 red at `1.1022`, 7 of 7 plants caught). Verdict: "Nothing in the draft is fatal. I found three blocking points" (items 7 and 8 marked BLOCKING). Citations `P:` = `origin/main:engine/kernel/SPEC_S1P.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | Q2 should say `pins3.json` and `61_table3.wat` stay byte-identical while `pins3.sha256`'s wasm line is regenerated. | APPLIED | P:70 "(the `kernel.wasm` line of the digest files is regenerated)" |
| 4b | Richardson extrapolation is unjustified (the midpoint error is irregular in `N`); use `VP_192` alone at about `1e-3`. | APPLIED | P:33-37 "`VP = VP_192` ... about one part in a thousand; no extrapolation is taken" |
| 4c | Q4's 1 % agreement is weaker than S1's `1e-9` J3 and must be said. | APPLIED | P:36-37 "This is weaker than S1's `1e-9` between two orders and is stated as such" |
| 4d | Q5's `[0.90, 1.10]` band is less safe than S1's (the beat's O(t) term is larger); keep the band. | APPLIED | P:73 band kept; the risk fired: `S1P_RESULTS.md:19` Q5 `1.1022`, branch (b) as staked |
| 5 | Add a `cold` script (`w3_cycle(1)` at `t3 = 0` after a view change) and test `w3_cycle(2)` returns 0. | APPLIED | P:62 "**cold**: `w3_init`; `w3_cycle(2)` (must return 0); ..." |
| 7a | BLOCKING: the plant "replay by frames so far" also turns Q1 red; allow it. | APPLIED | P:83-84 "(Q6; also Q1)" |
| 7b | BLOCKING: "`$V3P_BITS` off by one bit" also turns Q1 red; allow it. | APPLIED | P:85 "(Q4; also Q1)" |
| 7c | BLOCKING: "third frame's order left as the first's" cannot redden Q6 through the run-against-run clause; say Q6 reads against the pin, allow Q5. | APPLIED | P:74 Q6 "equals the PINNED straight3p digest"; P:82-83 "(Q1; Q5 and Q6 may)" |
| 7d | BLOCKING: add a plant for the coarse law reading `$V3_BITS` while cycling. | APPLIED | P:85-86 "the coarse law reading `$V3_BITS` while cycling (Q1; Q5 may)" |
| 8a | BLOCKING: the branches are not exhaustive; add (d). | APPLIED | P:92-93 "(d) Any other red: a kernel or referee fault, fixed and rerun" |
| 8b | BLOCKING: branch (b) contradicts the code; restate it as S1's (the coarse law gains its `1/t` term). | APPLIED | P:89-91 "the coarse law gains its `1/t` term before anything is built on it" |
| 8c | BLOCKING: S1's J6 (one tagged mark, last and alone; coarse cells all zero) is dropped silently. | APPLIED | P:74 "while coarse there is one mark and the cells are all zero; in every frame of every script the tagged mark is present, last and alone" |
| 8d | BLOCKING: the weakening of S1's `1e-9` two-order agreement to 1 % is unstated. | APPLIED | P:36-37 (as 4c) |
| 8e | BLOCKING: S1's J8 (bytes added, µs per fine frame) is not carried over. | APPLIED | P:76 Q8 "bytes added to the kernel; microseconds per fine frame" |

### SPEC_S1R's review — held only in the session transcript (subagent `aa6b010ea13c16db2`, "Adversarial review of read tier spec", 2026-12-02T19:55, recovered to `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/B2/rec/S1R.txt`); to be committed
Reviewed: the SPEC_S1R draft (not kept); frozen successor `origin/main:engine/kernel/SPEC_S1R.md` ("Frozen 2026-12-02 after one adversarial review (a Sonnet reader ...; its thirteen findings are folded in)", with its pre-run amendment of 2026-12-02 at :146-153); built and certified (`S1R_RESULTS.md`). Verdict: thirteen findings, five BLOCKING. Citations `R:` = `origin/main:engine/kernel/SPEC_S1R.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | BLOCKING: "tier 5" collides with S5; take a free tier number. | APPLIED | R:82 "`(t = t1r, tier = 16, dir, quantity, price = cpp1r)`"; R:125 "(t 40, tier 16, dir 1)" |
| 2 | BLOCKING: S1R's memory overlaps the Q0 draft; state the order and that the memory line is the maximum. | APPLIED | R:50-53 "The memory line is the largest any joined SPEC asks for ... whichever of the two is joined second rebases above the first" |
| 3 | BLOCKING: `r1_init` says `refusals` is unchanged, but no such field exists. | APPLIED | R:64-66 "Returns 0 and changes nothing unless ..."; R:115-116 refuse "leaves `r1_t`, `r1_p` and `r1_digest` as they were" |
| 4 | BLOCKING: the ledger row, `ledger_count` reset, transition order, the clamp's types, TABLE1R zeroing and the FNV constants are unstated. | APPLIED | R:67-68 "`ledger_count <- 0`", "(not TABLE1R)"; R:74-82 the order (1) to (4) and "`n <- min(n, T1r - i32.wrap_i64(t1r))`; if `n < 0`, `n <- 0`"; R:85-87 FNV constants, "marks only" |
| 5 | BLOCKING: the plant "sub-step 8's size read as 1" changes nothing (index 8 is already size 1); use index 7, and R2's 1 % cannot see it. | APPLIED | R:134 "sub-step 7's size read as 1 (R1)"; R:122 R2 "within 0.2 %", derived at R:129-131 |
| 6 | The other plants: "delta held still" is red only by division by zero (say R2 reads D(15) below a floor); "e = 1 - h" and "read before place + 1" are R1. | APPLIED | R:133-136 "`e` written `1 - h` (R1)"; "flag bit 0 stuck on (R3, by its second clause; R2, whose `|D(15)|` falls below its floor; R1)"; R:122 "`|D(15)| > 0.01`" |
| 7 | The beat list and thirds argument hold; Richardson at 256/512 is required. | APPLIED | R:122 "`D = 2 D_512 - D_256`" |
| 8 | R3 tests nothing (P(15) is P(0) plus a read, bit-identical); compare the four places with the read switched off. | APPLIED | R:108-109 **unread** script at four places with flags 2; R:124 R4 "in **unread**, the four digests are equal"; R:123 R3 gains a clause that can fail ("in **word**, `|D(15)| > 0.01`") |
| 9 | R4 is vacuous (the read contracts); add a read-off run with `|norm - 1| < 1e-10`. | APPLIED | R:124 "`|r1_norm_max - 1.0| < 1e-10`" |
| 10 | "Still" should be a mode flag of the shipped binary, not a second build. | APPLIED | R:57 `flags1r` i32 @48; R:64 `r1_init(T, place, flags)`; R:136 plant "flag bit 0 stuck on" |
| 11 | Byte-exactness gaps: the table generator's formula and libm, the mark record fields, the clamp before `trunc`. | APPLIED | R:44-47 formula and "compares what it generates with the committed fragment"; R:90-96 mark fields, `angle`, `detail`, `variant` 0, `f64.min(f64.max(w, 0.0), 1.0)` |
| 12a | §4 has no price routine or allocator hook; say S1R is entered by `r1_set_view` only. | APPLIED | R:71-72 "The allocator of SCAFFOLD §5 is not wired to this tier: the view is its only entry, and its price is `cpp1r`" |
| 12b | SCAFFOLD §6 asks for a marks digest equal to `holon-draw`'s `Frame::digest` of the referee's pack. | OPEN, NEEDS AN AMENDMENT | R:85-87 `r1_marks_digest` is FNV-1a over MARKS1R and R1 compares it with the referee's pin; the referee packs with `Instance::pack_as` (R:95-96), but no gate or script compares with `Frame::digest` (`git grep` of `gate1r.mjs`, `read1r.rs`, `pin1r.rs` on main: none). See A-S1R1 |
| 12c | Add a cost record and pin R5's dir-1 and dir-2 quantities and the ledger price column. | APPLIED | R:127 R7 "bytes added; microseconds per beat"; R:111-113 zoom1r "the ledger bytes"; R:125 "the quantities pinned" |
| 13 | The branches are not exhaustive (R3 to R6 red with R1 green). | APPLIED | R:141-142 "(d) R1 and R2 green and any of R3 to R6 red: the fault is fixed and the scripts rerun, recorded as a finding of the tier" |

### SPEC_L1's two adversarial reviews — held only in the session transcript (subagent `ar-l1-745eb290febe3e56`: round 1 `REPORT.md` 2026-12-03T14:58, its addendum 15:12, round 2 `REPORT2.md` 15:14; recovered to `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/B2/rec/L1_reports.txt` and `rec/L1.txt`); to be committed
Reviewed: SPEC_L1 draft 1 (round 1, at `35b166f2` for the addendum) and draft 2 (`d179f81c`, round 2); frozen successor `origin/main:engine/kernel/SPEC_L1.md` ("FROZEN 2026-12-03 after two adversarial reviews"); built (`L1_RESULTS.md`, LG5 `738` to `754 ns` against `1000 ns`). Verdicts: round 1 "No, not as drafted" (5 BLOCKING, 9 MINOR); round 2 "Freeze: yes" (3 MINOR). Citations `L:` = `origin/main:engine/kernel/SPEC_L1.md`.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R1-1 | BLOCKING: LP4 (`S3` moved one ulp) cannot turn LG1 red; use `S1`, and say which constants only LG2(a) holds. | APPLIED | L:305 "**LP4** `S1` moved by one unit in the last place"; L:258 "The constants `S3 .. S6`, `C3 .. C6`, `PIO2_1T` and `INVPIO2` moved by one unit ... change no" |
| R1-2 | BLOCKING: the near-point inputs are not reproducible between JS and Rust (`10^x`, corner bit order, generator reset and draw order). | APPLIED | L:226 the LCG `s <- s * 6364136223846793005 + 1442695040888963407`, re-seeded per configuration, the kernel's `exp`; round 2 table row 2 |
| R1-3 | BLOCKING: LG1's scripts leave the capped node, the node at `maxd` and the `vn <= 1e-14` branch unexercised. | APPLIED | L:248 **base2** (capped nodes and the depth bound); L:239 **special** (`vn <= 1e-14`) |
| R1-4 | BLOCKING: LG2(b) mode 1 cannot be built from the public instrument and LG2(c) fails by 3 to 4 orders, with a wrong stated cause. | APPLIED | L:268 "`sig_diff_point(list, mu, rho, l, shifts) -> (f64, f64)`"; L:270 "reported, with no bar" |
| R1-5 | BLOCKING: LG3 cannot be computed from the SPEC (nslab 22 not 23; `z`, `p`, `c_1`, `v_0` unstated; the stored value matches no record). | APPLIED | L:274 "`nslab = 23` (the instrument's `ceil(t1 - t0)`)" and the formula chain; round 2 section 3 recomputed A within `3.5e-8` |
| R1-6 | The stack record is 120 bytes, not 128. | APPLIED | L:169 "`d` i32 at byte 112, then 12 bytes zero" |
| R1-7 | Say what must hold for WORK (no state outlives a call; p-only caching invalidated by `l1_set`/`l1_init`; who calls `l1_init`). | APPLIED | L:171 "No state outlives a call except in the header. A quantity that depends on `p` alone ... " |
| R1-8 | `err` with a NaN: WebAssembly's `f64.max` propagates NaN while Rust's `fold(f64::max)` drops it. | APPLIED | L:138 "`err` is `f64.max` from `0.0` over ... a NaN makes `err` NaN" |
| R1-9 | LG5's `466 ns` bar is arbitrary and unreachable on a flop count. | APPLIED | L:292-296 LG5 "at most `1000 ns`" with the 5900-operation derivation; met at `738` to `754 ns` (`L1_RESULTS.md:25`) |
| R1-10 | `boxes` is off by one per base box against the instrument. | APPLIED | L:146 "so `192 * nslab` is added to compare the two" |
| R1-11 | Signed zero: every product in §1 is formed, structural zeros included. | APPLIED | L:51-54 |
| R1-12 | Refusals let NaN through and miss `|p_a| >= 8` and `t0 < -34`; give the refuse script's other arguments. | APPLIED | L:183 "`0 < z`, `z <= 1`, `|p_a| < 8`"; L:186 "`t0 < t1`, `t0 >= -34.0`, `t1 <= 1.0`, `tol > 0`"; L:192 |
| R1-13 | Section 0's facts are unsupported (twelve sines, forty products, an unrecorded table, the 2.47e6 floor). | APPLIED | L:22 "33 sine and cosine pairs and about 73 products"; L:27-28 "floor of `585 * 192 * nslab = 2.58e6, 2.81e6, 2.92e6`" |
| R1-14 | Accuracy remarks for the fragment's comment: `l1_sincos` is absolutely, not relatively, accurate near its zeros (no change to the contract asked). | APPLIED | L:265 LG2(a) "`4e-16`, absolute"; L:67 "the FreeBSD and musl forms"; no fragment comment was added (`src/b0_loop1.wat` on main carries none), which the reviewer did not ask of the contract |
| R1-add-a | (Addendum) If LG7 reports the slope against `4/pi^2` it should say the two agree to about `1e-4` (finite-m correction `2.4e-5`). | APPLIED | L:289 "the slope of the computed `I_2` over `k = 5 .. 9` is reported against the exact one" (the exact `I_2`, not `4/pi^2`) |
| R1-add-b | (Addendum) LG7 at `mind = 1`, tol `1e-8` exercises no capped node; finding 3's second grid is still needed. | APPLIED | L:248 base2 grid `(1e-13, 1, 3)`; round 2: `capped > 0` in all twelve combinations |
| R2-1 | Signed zero: "`x (c, d) = (x c, x d)`" and "`cos(a c) 1` off-diagonal `(0, 0)`" disagree for a negative cosine. | APPLIED | L:51 "`(cos, +0.0)` on the diagonal and `(+0.0, +0.0)` off it" |
| R2-2 | The test-functions script does not say where its "first 64 near points" come from. | APPLIED | L:242 "draws the point script's 256 uniform points and then its 256 near points; the first 64 of each" |
| R2-3 | LG5 is steep (70 % of scalar peak) now that skipping structural zeros is forbidden; relax to 1500 ns or allow bit-neutral skips. | APPLIED | L:53-54 "The fragment may leave out an operation with a structural zero only where every bit of the result, the sign of a zero ..."; L:295 |

### Other specs on origin/main under engine/kernel
| spec | review statement | status | evidence |
|---|---|---|---|
| `SPEC.md`, `SPEC_S1.md`, `SPEC_S2.md`, `SPEC_S3.md`, `SPEC_S4.md`, `SPEC_L1_AMEND1.md` | none: each records no review (`grep -i "review\|adversar\|blind"` finds nothing). (S1 to S4's stakes live in `SCAFFOLD.md` §11 to §14; a transcript holds a review of the S1 stake, subagent `as1-review-7522bc7721cdf83e`, 2026-12-01, recovered to `rec/S1stake.txt`; it reviews the stake, not `SPEC_S1.md`, and is outside this slice.) | no items | — |
| `SPEC_S1P.md`, `SPEC_S1R.md`, `SPEC_L1.md` | one, one and two adversarial reviews | ledgered above | — |
| `SPEC_GOLDWORM.md` | RATCHET's review (no errors) and one blind review (9 must-fix, 16 should-fix, 6 notes) | ledgered below | — |
| `SPEC_TRACE.md` | "DRAFT 2026-12-08, for one blind review, then a freeze committed alone on `main`" (:3); its plan step 1 (:421) "Freeze: this file, after one blind review". No review of SPEC_TRACE exists in any ref, scratch or subagent transcript (the TRACE-FRAME-1 review, `conformance/omega/TRACE_FRAME1_REVIEW.md`, is of a stake, not this spec). | OPEN, NEEDS A RUN | The run: one blind review of `origin/main:engine/kernel/SPEC_TRACE.md` (`d3e17002`), its fixes in one pass, `python3 Audit/prereg_audit.py` ADMITTED, then the freeze committed alone. A draft on main that says "for one blind review" is not frozen and no lane TR code may be written against it |

Ledger rows for the six draw-buffer contract reviews. Line citations are `kernel/d1:engine/kernel/DRAW_ABI.md` (D below; on kernel/draw-abi every line is 2 lower, the two added lines being the AMEND1 pointer at D:3) and `kernel/d1:engine/kernel/DRAW_ABI_AMEND1.md` (AM below). The reviewed drafts (`DRAW_ABI_DRAFT.md`, `_v2` to `_v6`) were never committed (`git log --all -- '*DRAW_ABI_DRAFT*'` is empty), so every row is judged against the frozen text (`dfbcbb08`) and amendment 1 (`c128fb98`). Every quote was read in those files.

### reviews/draw_abi/REVIEW_1.md — branch kernel/d1 (and kernel/draw-abi)
Reviewed: `DRAW_ABI_DRAFT.md` (v1, not committed; sources wt-braid `d523dc6b`). Verdict: 4 BLOCKER, 11 FIX, notes; no outcome table.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| B1 | R1 put variant at 49 and flags at 50 with 51 zero, against `pack_as` (detail 49, flags 50, variant 51), "browser reads 0..43" is false, and the draft named one writer where six exist. | APPLIED | D:18-19 "u8 kind @48; u8 detail @49; u8 flags @50; u8 variant @51"; D:21 "The shader reads all of 48..51"; D:22 "There are SIX existing native writers"; D:25 "`$draw_put` is a SEVENTH writer" |
| B2 | The referee cannot build the kernel's bytes from `Scene::frame` (coarse holon flags 3, S0 coarse Quads flags 2, flags bit 2 of S3/S4), so it must hand-assemble Batches from `pack_as` plus the flag patch and say what `Frame::digest` ignores. | APPLIED | D:66-70 R6 "packs each tier's records with `Instance::pack_as` and the tier's documented flag patch ... assembles one `holon_draw::Batch` per row"; D:71 "It does NOT certify that `Scene::frame` would produce this frame"; D:62-64 "Not hashed: `first`, layer, screen, pinned, coarse, pad" |
| B3 | Row order is (screen, layer, tile position), not tile id; (tile, kind) is not unique (pinned split, image slots); the row has no coarse bit and the digest must say it does not hash it. | APPLIED | D:48-49 R4 key "`(screen, layer, slot, kind, pinned)`: slot = the tile's position in the build"; D:43 row byte 20 "coarse ... the value the host passes as `batch.coarse`"; D:55-56 "does not emit Image slots, Run, Triangle or screen tiles"; D:62-63 coarse not hashed |
| B4 | "The tagged holon is always last in its tile" is false for S2 and undefined for S4, and R8's reservation and P6 rested on it. | APPLIED | D:104 "The rule makes no claim about where a tagged record sits in its row"; D:95-96 tagged admitted "iff `taken < cap`"; P6 rebased D:298 "`$draw_admit` treats tagged records as untagged" |
| F1 | Only S2's order differs from kind order; S0, S1, S1R, S3, S4 build by copy. | APPLIED | D:179-182 "Only S2's native order differs from kind order ... S2's pass 3 is a real partition" |
| F2 | S0 has `digest` (marks and ledger), not `marks_digest`; header offsets and region bases listed. | APPLIED | D:186 "`digest` (marks AND ledger, `40_marks.wat:111-130`)"; D:186-191 offsets and bases; D:196 "`00_memory.wat:17, 35, 47, 56, 77, 85`" |
| F3 | R6's tile ids contradicted SPEC_D1's (7 and 8); one numbering must be chosen. | APPLIED | D:77-79 R7 "S0 0x4B00; ... D1 walk 0x4B07 and braid 0x4B08 ... only one choice must be made"; AM:13 (A1) replaces D1's ids by the ladder's `0x52000100`/`0x52000101`, and frozen SPEC_D1 line 343 uses those |
| F4 | No DRAWBUF address, page arithmetic assumed an undecided landing order, W1's saving is about 30 pages not 52, and the hard-coded 497 list was wrong (eight gate files, gate3n missing, none in ci-gates.sh). | APPLIED | D:200 "Memory (ABI lands FIRST, before W1)"; D:203-205 "`DRAWBUF = 0x1F10000 .. 0x2250000` ... `(memory (export "memory") 550 550)`"; D:228-229 "about 29 pages, not the 52"; D:207-212 the 497 list incl. "`gate3n.mjs:219`" and "`ci-gates.sh` contains no 497" |
| F5 | Which committed files change: six `pins*.sha256` kernel.wasm lines, pins3n has none, pins.sha256 already stale, no `pins*.json` value. | APPLIED | D:216-220 "the `kernel.wasm` line of `pins1r.sha256`, ... `pinsl1.sha256` (six); `pins3n.sha256` has no kernel.wasm line ... `pins.sha256` (S0) already disagrees" |
| F6 | R7 never told the host to call `<p>_draw_build`, misnamed the draw.js API, overstated "zero copy", and left per-batch fields and the view rule unstated. | APPLIED | D:235-237 "the native frame calls do NOT call it"; D:237 "Zero copy is JS-side only"; D:244 "there is no `batch()` function"; D:238-239 one `Uint8Array` and `subarray(0, count*52)`; D:245-248 offset, params, screen, slot left to the host |
| F7 | The digest spec lacked the zero-batch value, the absence of count-0 rows, the list of unhashed fields, that `first` is unhashed, and the row order. | APPLIED | D:59-64 R5 "starts at h = 0xcbf29ce484222325; for each row in table order ... Zero rows gives h unchanged ... Not hashed: `first`"; D:38 "zero-count rows are never written" |
| F8 | "No NaN is ever stored" cannot hold on the copy path; the test must be on the f32 after demotion and only for `$draw_put`, with a scan gate for the copy path. | APPLIED | D:127-130 R10 "tests each f32 AFTER demotion with `x - x != 0` ... The copy path makes no test ... DG8c scans bytes 0..39" |
| F9 | `draw_refusals`, `draw_count`, `draw_rows` had no storage; the build must be idempotent and touch no native region. | APPLIED | D:132-133 R11 "Mutable i32 globals in `b8_draw.wat`, not in the memory image (no header word changes)"; D:166 "Idempotent; it touches no native region" |
| F10 | Six identical per-tier exports times eight tiers should be one shared set plus one `<p>_draw_build` per tier. | APPLIED | D:144 "Shared, once (`b8_draw.wat`): `draw_ptr` ..."; D:160 "Per tier, one: `<p>_draw_build() -> i32`"; D:336 "DA6 closed" |
| F11 | The coarse content differs by tier (S0 Quads + holon; S1, S1P, S2, S1R holon only; S3 one record; S4 per-atom). | APPLIED | D:197-198 "Per-tier coarse states: S0 Quads + holon; S1, S1P, S2, S1R holon only; S3 the one record; S4 per-atom bits" |
| Item 5 | The partition was not specified to the byte: no scratch, no bad-kind handling, cap applied in the wrong order, a dead 256-row branch. | APPLIED | D:168-175 passes (1)-(3) "for each record in source order call `$draw_admit`"; D:134-139 R11 scratch; D:113-114 R9 bad kind; D:31-32 "the cap is a derived bound and unreachable" |
| Item 6 DG1/P9 | DG1 and DG2 share bytes, so no plant tests the fold itself; add "tile folded as 4 bytes". | APPLIED | D:301 "P9 \| digest folds `tile` as 4 bytes \| DG2 \| DG1, DG3" |
| Item 6 DG3/P10 | `first` is unhashed and unplanted; add a `first` off-by-one plant. | APPLIED | D:302 "P10 \| the second row's `first` +1 \| DG3, DG2, DG7" |
| Item 6 DG4/P4 | DG4's memory.size half is inert (min = max memory, grow returns -1); only an opcode scan can catch a grow. | APPLIED | D:257 "(min = max, so this half alone cannot catch a grow) AND the gate script's decoder (section 6a) finds no opcode 0x40"; D:296 P4 "the byteLength half stays green" |
| Item 6 DG5/P8 | DG5 fails only through the old gates, so P8 must name one native edit. | APPLIED | D:300 "P8 \| `$w3_write_instance` alpha `255` -> `254` (a native edit) \| DG5, DG1, DG2" |
| Item 6 DG6 | DG6 (zero imports) had no plant. | APPLIED | D:306 "P14 \| `(import "Math" "sin" ...)` in `b8_draw.wat` \| DG6" |
| Item 6 DG7/P11 | DG7 duplicates DG2 unless it shows staleness; add a skipped-build plant. | APPLIED | D:260 "a host that skips `draw_build` is shown stale"; D:303 P11 |
| Item 6 DG8 | No script reaches 65537 records, so R8 is untested; add a cap hook or delete R8's first clause. | APPLIED | D:81-82 "`draw_set_cap(n)`: for `1 <= n <= 65536` it stores `n`"; D:261 DG8(a) "`draw_set_cap(4)` ... on S1 fine at frame 3" and DG8(e) "pokes kind 1 (tag 0) into 70000 records" |
| Item 6 P1 | P1 is inert on one-row states; the script must use S1 fine and S2 fine. | APPLIED | D:293 "P1 \| swap rows 0 and 1 in DRAWTAB after the build, S1 fine (Box row, Sphere row)" |
| Item 6 P2 | P2 ("f32 stored without the demote") does not compile and a rounding plant is inert on integer fields. | APPLIED | D:294 P2 rewritten to a legal edit: "pass 3 copies 48 bytes (the last i32 load/store dropped), S1 fine \| DG1, DG2" |
| Item 6 P3 | The unstable-partition plant needs a state with two same-kind distinguishable records: S2 fine, S1 fine. | APPLIED | D:295 "P3 \| pass 3 fills each kind range from its end (unstable), S2 fine"; D:265-266 "The states that carry two or more records of one kind are S1 fine, S2 fine, S0 fine" |
| Item 6 P5 | P5 (tile id off by one) works: DG3 and DG2 red. | APPLIED | D:297 "P5 \| tile id +1 in `w3_draw_build` \| DG3, DG2 \| DG1" |
| Item 6 P6 | P6 (holon not last) is inert and cannot be its own edit; delete it or bind it to a hook-driven DG8. | APPLIED | D:298 "P6 \| `$draw_admit` treats tagged records as untagged \| DG8a, DG8d" |
| Item 6 P7 | P7 (count off by one) works: DG3 and DG2 red, DG1 green. | APPLIED | D:299 "P7 \| one row's `count` +1 \| DG3, DG2 \| DG1" |
| Item 6 missing plants | Missing plants: fold width, `first`, stale view, count-0 row, a tier wrapper wired to the wrong marks. | APPLIED | D:301 P9, D:302 P10, D:303 P11, D:304 "P12 \| a count-0 row written", D:305 "P13 \| `g_draw_build` reads MARKS3" |
| Item 6 inert plants | Avoid plants on one-record states, P6, P2 as worded, and P4's byteLength half. | APPLIED | P1, P2, P3 bound to S1 fine/S2 fine (D:293-295); P6 rebased (D:298); P4 names only the decoder red (D:296) |
| Item 7.1 | The build needs exclusive result branches: under cap, over cap with a drop count, bad kind skipped. | APPLIED | D:320-327 section 8 "Every source record of a copy build falls in exactly one of: written, dropped by the cap, skipped for kind"; "The eight cells of (C > 0, K > 0, Z > 0) are exhaustive and mutually exclusive" |
| Item 7.2 | A record both over the cap and non-finite had no precedence: the cap test runs first. | APPLIED | D:98-99 "A direct writer calls `$draw_admit` before every `$draw_put`"; D:129 the copy path makes no non-finite test |
| Item 7.3 | The empty frame (count 0) had no branch: rows 0, digest = basis. | APPLIED | D:327-328 "Source records 0 is the cell (F, F, F) with count 0, rows 0, digest 0xcbf29ce484222325" |
| Item 7.4 | DA1 to DA5 must carry stated outcomes; no "recommended" or "open" in the freeze. | APPLIED | D:335-338 "DA1 resolved (lead) ... DA4 row cap 64, derived, resolved. DA5 resolved ... DA9 closed (lead)" |
| Item 7.5 | DG2's branches must be green/red and the gate output must name which of DG1/DG2/DG3 failed first. | APPLIED | D:254-256 DG1, DG2, DG3 are three gates each with its own "passes iff"; D:330 "A named gate red: the fragment is fixed"; the gate reports each leaf with script and step (`gatedraw.mjs` `qrep('DG1', ..., \`${tag} ...\`)`) |
| N1 | `build.sh` glob order; DA2 should record where W1's fragments sort. | APPLIED | D:223-224 "`b8_draw` sorts after `b1_table_l1`, and forward references across fragments are legal"; D:335 "DA2 `b8_draw.wat` (W1 fragments sort after, name them `c0`/`c1`)" |
| N2 | A host Float32Array view needs BASE a multiple of 4 (it is). | APPLIED | D:203 "`DRAWBUF = 0x1F10000`" (a multiple of 4) |
| N3 | The copy of 65536 records is about 426k i64 moves, acceptable with no bulk memory. | APPLIED | D:172 "52 bytes (six i64 and one i32 load/store, no bulk memory)" |
| N4 | The comment at `web/draw.js:14` ("only bytes 0..43 reach a shader") is stale and should be fixed in the same commit as the ABI. | OPEN, FIXED NOW (`f308fb0c`) | D:13 records it as "Owed separately, not part of the ABI: the stale comment at `web/draw.js:14`"; the comment is still at `kernel/d1:engine/crates/holon-draw/web/draw.js:14` (and on main) while the same file's line 2298 points `I_META` at `at + 48`. See A-DA1 |
| N5 | The draft's "no FMA, f64 ops spelled" clause is moot for an integer-only fragment. | MOOT | The clause is gone from the frozen text (no "FMA" in D); the copy path is stated as integer loads and stores (D:172) and the only float operation is the demotion test of R10 (D:127) |
| N6 | One DRAWBUF for all tiers means one build at a time; say DRAWBUF holds the last build. | APPLIED | D:28-29 "Holds the LAST build only (one build at a time; a build overwrites)" |
| N7 | The L1 row (no marks region, no writer) is right. | APPLIED | D:194 "\| L1 \| none \| none \| none \| none \| none \| a table tier; no draw \|" |
| Item 8 | The view-after-each-call rule is sufficient against detachment but not otherwise: build first, per-batch fields, view exactly `count*52`. | APPLIED | D:236 "a host that skips it draws the previous build"; D:245-247 fields left to the host; D:242 "stale bytes past `count*52` must not be in the view" |

### reviews/draw_abi/REVIEW_2.md — branch kernel/d1 (and kernel/draw-abi)
Reviewed: `DRAW_ABI_DRAFT_v2.md` (not committed; sources wt-braid `d523dc6b`). Verdict: NOT CLEAN, 0 BLOCKER, 6 FIX (F-N1 to F-N7), notes.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| T-B1 note | The S4 `dcl << 2` OR is at the call sites, line 1148 only the flags store: cite both. | APPLIED | D:20-21 "S4 ORs `dcl << 2` at the call sites, `97_atom4.wat:1173, 1208, 1226`; line 1148 is the store" |
| T-F10 | DA6 still says "open" though the ruling decided shared exports. | APPLIED | D:336 "DA6 closed: shared `draw_*` plus one `<p>_draw_build` per tier" |
| F-N1 | `draw_set_cap` is unclamped, so a cap above 65536 overruns DRAWBUF into DRAWTAB. | APPLIED | D:81-82 "for `1 <= n <= 65536` it stores `n` and returns 1; otherwise it changes nothing, bumps `draw_refusals` and returns 0"; P20 D:312 |
| F-N2 | R8/R9 do not say whether a bad-kind record consumes room or counts in `T`. | APPLIED | D:113-114 R9 "skipped before the cap test, consumes no room (`taken` does not advance), does not count in `T`"; D:94-95 admit step (1) |
| F-N3 | The cap is per build by ruling but the draft said per tile, and `T` could not see later tiles. | APPLIED | D:81 "R8 Capacity (per BUILD). One budget across all tiles of a build"; D:85-87 `$draw_begin(t_total)` over "the WHOLE build"; D:337 "DA8 closed: the cap is per build" |
| F-N4 | SPEC_D1_DRAFT still carried tile ids 7 and 8 and the v1 per-tier export list. | MOOT | The draft was superseded by the frozen `SPEC_D1.md` (`da08f3fb`): D1 is a copy tier (SPEC_D1 line 223) with the ladder's tile ids (line 343); AM:13 (A1) and AM:59 (A5) restate the D1 entries |
| F-N5 | The outcome table was precedence, not exclusion, and the `$draw_put` NaN path was in no branch and no gate. | APPLIED | D:325 "The eight cells of (C > 0, K > 0, Z > 0) are exhaustive and mutually exclusive"; D:262 DG9 put path; D:311 P19 |
| F-N6 | DG4's decoder was unspecified and a byte search for 0x40 has false positives. | APPLIED | D:268-287 section 6a: section walk, local declarations skipped, explicit opcode list, immediates by opcode, decoder proofs |
| F-N7 | P8's and P14's green columns were wrong (P8 also reddens DG1/DG2; P14 needs an import shim to instantiate). | APPLIED | D:300 "P8 ... \| DG5, DG1, DG2 (S1 scripts) \| DG3"; D:306 P14 "DG1, because the gate instantiates against a shim built from `WebAssembly.Module.imports(mod)`" |
| U1 ("Add a column 'tile coarse'") | Section 3 needs a tile-coarse column (S0 @44, S1 @136, S2 @200, S1R HEAD1R+16, S3 constant 1, S4 constant 0) and R4 must say tile coarse is not derived from record flags. | APPLIED | D:184 column "tile coarse (constant or word)"; D:189 S3 "constant 1"; D:190 S4 "constant 0"; D:191 S1R "HEAD1R @16"; D:57 "it is NOT derived from record flags" |
| U2 ("Untested: the per-build cap across two tiles") | No gate exercises a cap hit across two tiles. | APPLIED | D:261 DG8(d) "`draw_test_two_tiles` over S1 fine at frame 3 ... `draw_set_cap(n0)`"; D:310 P18 |
| NOTE 1 | Give the cnt/start/fill byte offsets inside the scratch. | APPLIED | D:136 "`cnt` at +0x000, `start` at +0x080, `fill` at +0x100" |
| NOTE 2 | The 64-row cap has no behaviour if exceeded; say it is unreachable and unchecked. | APPLIED | D:170 "the 64-row bound is unreachable and unchecked" |
| NOTE 3 | "Always ... while" in R8: write "taken iff `taken < cap`". | APPLIED | D:95-96 "a tagged record is admitted iff `taken < cap`, an untagged one iff `taken + T < cap`" |
| NOTE 4 | DG8a must pin n and require n > 4. | APPLIED | D:261 "n = that state's record count (pinned in `pinsdraw.json`, n > 4 required)" |
| NOTE 5 | Section 8's stake paragraph is process (which gate is fixed on red), not a result branch; move it out of the outcomes. | OPEN, NEEDS AN AMENDMENT | D:329-331 the process sentences ("A named gate red: the fragment is fixed and the script set re-run. A plant green: ...") still sit inside section 8 "Outcomes". See A1 |

### reviews/draw_abi/REVIEW_3.md — branch kernel/d1 (and kernel/draw-abi)
Reviewed: `DRAW_ABI_DRAFT_v3.md` (v3a) and the revised `SPEC_D1_DRAFT.md` (not committed). Verdict: NOT CLEAN, 0 BLOCKER, 8 FIX.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| T-F-N1 note a | "Stores `min(n, 65536)`" is redundant inside the accepted range: write "stores `n`". | APPLIED | D:81-82 "for `1 <= n <= 65536` it stores `n`" |
| T-F-N1 note b | "As the kernel's setters do" is false (`w3_set_budget` and others store unchecked). | APPLIED | D:82-83 "the setters of S1 store unchecked, so no claim is made that they refuse" |
| F1 | DG8d cannot run: it needs D1, D1 has no source to poke and bypasses R8; add a two-tile test export, a hard 65536 guard in `$draw_put`, and `$draw_tagged`. | APPLIED | D:152-157 `draw_test_two_tiles(src0 i32, n0 i32, src1 i32, n1 i32)`; D:85-87 "`$draw_tagged(src, n)` (a counting scan, no writes)"; D:104-106 `$draw_put`'s "`DRAW_COUNT >= 65536` (return 0, write nothing)"; D:8-11 "Every gate here runs against the ABI alone" |
| F2 | DG9 and DG8 call `$draw_begin`, which is not exported. | APPLIED | D:146 "both self-contained (each runs `$draw_begin`, its work and `$draw_end` itself)"; D:10-11 "`$draw_begin` ... stay internal" |
| F3 | `draw_test_put` had no signature, fixed fields or guards; add a 1e300 case and plant P21. | APPLIED | D:148-151 "`draw_test_put(kind i32, tile i64, px, py, pz, sx, sy, sz, ax, ay, az, angle f64) -> i32` ... rgba (255,255,255,255), tag 0"; D:262 DG9 "(iii) the finite value `1e300` in `ax`"; D:313 P21; D:159-160 regime unchanged |
| F4 | The scratch had no home for `start` and nothing zeroed `cnt`/`fill` between tiles. | APPLIED | D:136-138 "`start` at +0x080 ... pass 1 of every `$draw_tile` begins by zeroing the whole 0x200 with `i64.store`" |
| F5 | `draw_refusals` mixed cap drops with rejected setter calls and was zeroed per build. | APPLIED | D:109-110 "`draw_refusals` counts rejected `draw_set_cap` calls and is never zeroed by a build ... `draw_dropped` counts records `$draw_admit` refused" |
| F6 | The decoder omitted local declarations, the memory-index byte, and its "MVP 0x00-0xC4" set wrongly admitted disabled opcodes; prove it on earlier binaries. | APPLIED | D:271 "skips BEFORE the first opcode"; D:283 "one memory-index byte which must be `0x00`"; D:273-279 explicit list, "0x12/0x13 return_call ... 0xC0-0xC4 sign extension ... FAILS the gate"; D:272 "no nesting counter"; D:286 "every committed `engine/kernel/kernel.wasm` of an earlier commit" |
| F7 | SPEC_D1_DRAFT used `d1_draw_ptr`/`d1_frame_digest`, "5 rows" in the coarse state, and gave no coarse for tile 0x4B08. | MOOT | Superseded by the frozen `SPEC_D1.md` (`da08f3fb`; D1 a copy tier, line 223; DD5 line 277 reads `draw_digest`, "every row `pinned 0`, `coarse 0`") and AM:23 (A2) "constant 0 for both" |
| F8 | Section 2 said "passes 0, 1, 2" and line 3's "without D1" had to be made true. | APPLIED | D:164 "(copy path; passes 1, 2, 3 below)"; D:8-9 "Every gate here runs against the ABI alone" |
| U1 ("the cap-only-by-tagged case") | When `cap` is below the tagged count the reading differs: tagged records are dropped in source order once `taken` reaches cap. | APPLIED | D:98 "If `cap` is below the number of tagged records, tagged records are dropped in source order once `taken` reaches cap"; D:326 |
| U2 ("it does not for put-path records") | "count + C + K = source records" holds only for the copy path, not for put-path records. | APPLIED | D:323-324 "on the copy path count + C + K = the source records, and on the put path count = records put" |
| U3 ("not in the section 6 pins list") | `draw_skipped` and `draw_zeroed` must be pinned per step with count, rows, refusals. | APPLIED | D:264-265 "a pin of count, rows (all fields), `draw_dropped`, `draw_skipped`, `draw_zeroed`, `draw_refusals` and digest after every call" |
| N1 | The two new counters and `draw_put_test` leave DG5's "regenerate only the kernel.wasm line" unchanged. | APPLIED | D:258 "`pins*.sha256` regenerated for the kernel.wasm line only" |
| N2 | DG8c needs a 1e300 case: the copy path cannot zero a huge value and the native writers do not test, so DG8c has nothing that shows it can go red. | OPEN, NEEDS AN AMENDMENT | D:261 DG8(c) only asserts "bytes 0..39 of every copy-path state's records are finite f32"; no plant in D:291-318 names DG8c red (DRAW_RESULTS lists none either). See A2 |
| N3 | Give `draw_set_cap` a documented state after a rejected call (unchanged). | APPLIED | D:82 "otherwise it changes nothing" |

### reviews/draw_abi/REVIEW_4.md — branch kernel/d1 (and kernel/draw-abi)
Reviewed: `DRAW_ABI_DRAFT_v4.md` and the revised `SPEC_D1_DRAFT.md` (not committed). Verdict: NOT CLEAN, 0 BLOCKER, 5 FIX.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| F1 | `taken` was both `DRAW_COUNT` and a "virtual" pass-1 counter; define `$DRAW_TAKEN` with save/restore, and decrement `T` after the cap test. | APPLIED | D:89 "`taken` is the global `$DRAW_TAKEN`"; D:95-97 "(2) the cap test with `T` as it stood BEFORE this record ... (3) a tagged record ... then decrements `T`"; D:99-101 pass 1 saves and restores |
| F2 | "65536 unreachable and ungated" is false: the gate can poke 70000 records into MARKS3; gate the boundary (DG8e, P22) and leave the put guard as ungated defence. | APPLIED | D:105-107 "defence in depth ... unreachable by construction ... and ungated ... The BOUNDARY it protects ... is gated by DG8e"; D:261 DG8(e) "70000 records at MARKS3 ... `draw_count = 65536`, `draw_dropped = 4464`"; D:314 P22 |
| F3 | `draw_test_two_tiles` can overlap its own destination or take a negative `n`; return -1; reserve 0x4BF0/0x4BF1 in R7; `draw_test_put`'s guards can never fire. | APPLIED | D:154-156 "It returns -1 if: `n0 < 0` or `n1 < 0`; ... meets `[DRAWBUF, DRAWTAB + 0x800)`"; D:77 "0x4BF0 and 0x4BF1 are reserved"; D:151 "written but can never fire" |
| F4 | DG8d must state `n0 >= 3`, `n1 >= 2` and pin `T`. | APPLIED | D:261 "with `n0 >= 3` and `n1 >= 2` (n0 = 8 pinned; the gate asserts `n >= n0 + 2`) ... the gate pins `T` = 2" |
| F5 (a) | SPEC_D1_DRAFT's "exactly 4 rows in every state" contradicts `t3 = 0`. | MOOT | Superseded by the frozen `SPEC_D1.md` (`da08f3fb`) and AM:59 (A5): rows are "solid Line (0 or 12), Box 1, Sphere ..., Rod 216; shell Line ..."; the S1-state-word design is gone (AM:61) |
| F5 (b) | SPEC_D1_DRAFT's export list omits `draw_dropped`. | MOOT | Superseded by the frozen `SPEC_D1.md`, which pins `draw_dropped` per step (line 268) and in DD5/DD6 (lines 277-278); AM:59 "shared exports incl. `draw_dropped`" |
| F5 (c) | The ABI's section 3 table has no D1 or W1 row though R4 says tile coarse is named per tier. | APPLIED | D:192-193 D1 and W1 rows; D:57 "named in the tier's spec (section 3 lists the existing tiers, D1 and W1)"; D1 row replaced by AM:23 (A2) |
| U1 ("P21 sits before P20") | P21 sits before P20 in the plant table. | APPLIED | D:312 P20 then D:313 P21 |
| U2 ("`$draw_end` is described ... only in section 2") | `$draw_end` is described as "fixes `$DRAW_ROWS`" only in section 2. | APPLIED | D:165-166 "`$draw_end` (fixes `$DRAW_ROWS`, which every gate reads only after `$draw_end`)"; D:10 lists it among the internal functions |
| U3 ("R1's ... should add the two test hooks") | R1's "`$draw_put` used only by new tiers" must add the two test hooks. | APPLIED | D:26 "used only by new tiers (D1, W1) and by the two test hooks of section 2" (AM:69 ruling reads it "new tiers (W1)") |

### reviews/draw_abi/REVIEW_5.md — branch kernel/d1 (and kernel/draw-abi)
Reviewed: `DRAW_ABI_DRAFT_v5.md` and the revised `SPEC_D1_DRAFT.md` (not committed). Verdict: NOT CLEAN, 0 BLOCKER, 2 FIX.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| F1 | Pass 1 and pass 3 both call `$draw_admit`, so `draw_dropped` and `draw_skipped` count twice (cap-4 trace: 6 for a true 3); restore the counters and add P24. | APPLIED | D:99-103 "saves (`$DRAW_TAKEN`, `$DRAW_T`, `$DRAW_DROPPED`, `$DRAW_SKIPPED`) ... restores all four ... incremented by pass 3 only"; D:116-125 worked example "`draw_dropped` 3"; D:316-317 P24, P25 |
| F2 | The -1 path leaves `draw_count`/`draw_rows` stale for DG8f and `src` must be read unsigned. | APPLIED | D:155 "`src0` and `src1` read as UNSIGNED i32 (`i64.extend_i32_u` ...) and `n` as signed (`i32.lt_s`"; D:156 "sets `$DRAW_COUNT` and `$DRAW_ROWS` to 0 BEFORE returning -1"; D:318 P26 |
| U1 ("add 'of a writer that calls `$draw_admit`'") | "COUNT = TAKEN after every `$draw_put`" is false for `draw_test_put`. | APPLIED | D:91-92 "after every `$draw_put` of a writer that calls `$draw_admit` (`draw_test_put` does not call it: TAKEN stays 0 while COUNT is 1" |
| U2 ("say whether `draw_rows` is read after `$draw_end` only") | Say whether `draw_rows` is read only after `$draw_end`. | APPLIED | D:166 "which every gate reads only after `$draw_end`" |

### reviews/draw_abi/REVIEW_6.md — branch kernel/d1 (and kernel/draw-abi)
Reviewed: `DRAW_ABI_DRAFT_v6.md` (not committed; frozen as `dfbcbb08`). Verdict: CLEAN, no BLOCKER, no FIX. Its five numbered points are confirmations; each is checked against the frozen line.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | Round-5 F1 and F2 are closed (counters restored; count and rows zeroed before -1; unsigned src, signed n). | APPLIED | D:100-102; D:155-156 |
| 2 | The cap-4 two-tile worked example gives dropped 3, skipped 1, count 4, rows 2 (6 and 2 without the restores). | APPLIED | D:123-125 "**count 4, rows 2, `draw_dropped` 3, `draw_skipped` 1** ... Without the restore ... dropped 6 and skipped 2" |
| 3 | P24, P25, P26 compile and are red on their named gates. | APPLIED | D:316-318; DRAW_RESULTS.md lines 57-59 "caught" for each |
| 4 | Signed `n` and unsigned `src` are consistent and the overlap predicate is right; `n = 0` accepted. | APPLIED | D:155-156 "An `n = 0` source is always accepted" |
| 5 | No contradiction introduced; SPEC_D1 cites the sixth draft. | APPLIED | frozen `SPEC_D1.md` header cites `engine/kernel/DRAW_ABI.md` as a source (line 5) and section 7 (lines 221-223) routes every D1 change through the amendment |

### SPEC_GOLDWORM blind review — held only in the session transcript (recovered to scratch rec/GOLDWORM.txt); to be committed
Reviewed: SPEC_GOLDWORM draft revision 2 (its header reads "revision 2"; it already binds RATCHET `d60123e7` after RATCHET's review, and it holds the `R_1(0)`, "kernel mode", "attention is where the bytes die" and "about 88.376" texts the review names; scratch snapshot `SPEC_GOLDWORM_DRAFT.v3.md`, while `.v2.md` has no `d60123e7`). Revision 3 (`SPEC_GOLDWORM_DRAFT.md`) is the post-fix text. Frozen successor origin/main 7e69974d (byte-identical to `origin/main:engine/kernel/SPEC_GOLDWORM.md`). Verdict: FREEZE AFTER FIXES ("Every fix below is a change to the text and fits in one pass").
Header counts: the spec's "9 must-fix, 16 should-fix, 6 notes" (`origin/main:engine/kernel/SPEC_GOLDWORM.md:3-4`) match the review (M1-M9, S1-S16, N1-N6). Successors checked: `kernel/goldworm` (`origin/main..kernel/goldworm`) carries one ruling, `conformance/omega/GOLDWORM_RULING1.md` (`32329c37`, GW0's symbol clause "at most once"); it touches no review item and the spec file is unchanged on that branch. `kernel/spec-goldworm` has no commits past main.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | Inside a step `$exp_f32` must propagate a NaN (return `x` when `x != x`, before `i32.trunc_f32_s`), not refuse it to `+0.0`, or a finite core with an overflowed K entry gives finite kernel logits where lib.rs gives NaN and GW5's same-refusal-step claim breaks; and one sentence must reconcile SPEC.md's "no routine may store a NaN". | APPLIED | `origin/main:engine/kernel/SPEC_GOLDWORM.md:225-227` "The kernel tests `x != x` first and returns `x`, before `i32.trunc_f32_s` ... Only the exports `gw_exp`, `gw_tanh` and `gw_gelu` refuse a NaN argument"; `:187-189` "Within a step that ends refused (`why` 5), non-finite values can sit in `SCRATCH`, `KC`, `VC` and `STATES`; they are zeroed before the export returns"; `:266` the zeroing. |
| M2 | "No export returns a NaN" is false: `gw_gelu(-inf)` is `-inf * 0`, and `gw_dot`/`gw_read` overflow to `inf - inf` on finite operands; every f32 export must test its result and refuse with `why` 9, the referee mirroring, and `gw_gelu(-inf)` must move from `gw-leaf` to `gw-refuse`. | APPLIED | `:350-353` "**Every f32 export tests its result for NaN** (`r != r`) and refuses with `why` 9 ... `gw_gelu(-inf)` is `-inf * 0` ... The referee's wrapper mirrors each test"; `:364-366` per-export rows; `:412`; `:485` "(`gw_gelu(-inf)` is a refusal, in `gw-refuse`)"; `:487` "including `gw_gelu(-inf)` and a `gw_dot` whose products overflow to `inf - inf`". |
| M3 | `$read_axis_f32(f, a, e, n)` has no 192-float axis of ones, no output pointers and no buffer for the norm's `out`; add `out`/`across` arguments, `ONES` at `0xA800`, `ROUT` at SCRATCH `0x2400`, and `ONES` to the device launch's writes. | APPLIED | `:198`, `:207` "`$read_axis_f32(f, a, e, n, out, across)`"; `:311` "`ROUT` @0x2400 (192, the read's `out`)"; `:315` "`0xA800` \| `0x300` \| `ONES` \| 192 f32, each `1.0` ... written by `gw_core` (and by the device's launch)"; `:537-538` "and `ONES` into its slot". |
| M4 | The HSL entry fails `holonc` (`regime_missing`, `check_unbacked`, `view_without_consumer`) rather than answering pending; add a regime, a top-level run evidence item, a `states` verifier, the exact-budget form, the codes reader scoped to S32/S32P, and `plants`. | APPLIED | `:668` `"regime": "f32 under the kernel's numerics ..."`; `:842-859` top-level `"evidence": [{"run": "node engine/kernel/gategw.mjs --all", "inputs": ..., "printed": ...}]`; `:709-718` reader `gw_step_states` reading `states`; `:690-694` `"agrees_with": "RATCHET trace_engine at d60123e7"`; `:735` "the cores S32 and S32P"; `:861-871` `"plants"`; `:888-892` the corrected sentence. Checked myself: the frozen JSON placed in a scratch copy of the register at `7e69974d` with placeholder evidence files answers `pending  kernel.goldworm_traced.json: evidence: the run 'node engine/kernel/gategw.mjs --all', not repeated here`, no failing token. |
| M5 | Two gates have no convicting plant: GWP12 plants the kernel but GW-RD runs only the referee, and GW0t has no plant; route GWP12 to GW1, add GWP12r on the referee for GW-RD, add GWP14 (a translator copy emitting one changed default-mode row) for GW0t. | APPLIED | `:598` GWP12 "must turn red: GW1 (`gw-read`, `gw-logits`)"; `:599` "GWP12r \| the same normalisation in a copy of the referee's `read_axis` \| GW-RD (against `ln`)"; `:600` "GWP14 \| ... `__dadd_rn` written `__dadd_rz` \| GW0t". |
| M6 | Outcome (a) is unreachable because GW3 includes `gw-fit` (waits on GEN-1) and RATCHET's posted digest (outside Holon's control); split into GW3 (letter-bearing), GW3f (step 5), GW3x (step 7), each later line with one stated consequence of red. | APPLIED | `:566` GW3 "It bears the letter"; `:567` "GW3f \| `gw-fit`, read at step 5 ... Red: the lane makes no claim on `FIT32`"; `:568` "GW3x \| ... read at step 7 ... Red: the handoff stays open"; `:610` "GW3f and GW3x bear no letter". |
| M7 | "Before the freeze the referee in kernel mode prints the count" cannot happen (the referee is written at step 1, after the freeze) and "kernel mode" is SPEC_S1X's term, absent here; say "printed and committed with step 1's referee, before the gate that reads it first runs" and drop "kernel mode". | APPLIED | `:23-25` "printed by the referee and committed with step 1, before the gate that reads the plant first runs"; `:587` (GWP3), `:598` (GWP12), `:925` same wording; "kernel mode" occurs nowhere in the frozen file (grep, 0 hits). |
| M8 | Section 14's opening ("the kernel's primitives that the walk is measured with are the ones the hosted model runs on") is false by section 3's own table: GW's f32 width-192 primitives are new and the walk's are f64; replace with the same-formula, same-rule, same-regime sentence. | APPLIED | `:614-615` "The hosted model runs on the same read formula (Read.lean's read), the same ordered-sum rule and the same numerics regime, at f32 and width 192; the walk's instances are f64, at width 3 and on density matrices." |
| M9 | "The centring is the read (`R_1(0)`, exactly)" is wrong: `R_n(0)` gives the mean vector and the centring `I - n n^T` equals `e I + (1 - e) n n^T` for no `e`; say the mean is the read about the unit axis `1/sqrt 192` and the centring is its across part. | APPLIED | `:106` "`R_u(0)`, the read about the unit axis `u = (1, ..., 1) / sqrt(192)` ... the layer norm's mean is that read, exactly, and its centring is what the read takes off, the across part"; `:119-120` "The centring `I - u u^T` is not itself a member of `R_n(e)`"; `:212-213`; `R_1` occurs nowhere (grep, 0 hits). |
| S1 | The join: tip `61b5b149` has `(memory 525 525)` and memory 950 exists only after amendment 7 merges TS, so GW's step-3 merge must come from a `ripples-lanes` commit after that join; name GW4's lanes; refuse `--gw` with `--slot-base` and cover XC0t's root lists in GW0t. | APPLIED | `:340-341` "merges a `kernel/ripples-lanes` commit at or after `9793e173` (amendment 7's join with `kernel/ts-build`; memory 950), at one of its step boundaries"; `:927` "(memory 950)"; `:569` "(M; R with amendments 5 and 6; TSG1; C; D)"; `:511-512` "refused together with `--slot`, `--slot-base` or `--ts`"; `:571` "XC0t's root lists". Checked: `9793e173:engine/kernel/src/00_memory.wat` itself declares `910 910`, so "memory 950" is the binding clause; the step-3 merge took `4978dce7`, which declares `950 950`. |
| S2 | GW2's clause "`Engine::trace`'s codes against `gw-codes`" compares the imported function with itself; drop it (codes are certified by GW1). | APPLIED | `:562` GW2 now reads only "`Gw::step_states` (the imported leaves, composed) against the vendored `d60123e7` `Engine::step` on every `gw-logits` pin"; codes certified by GW1 (`:565`, `:482`). |
| S3 | `$osum_dot_f32(a, b, n)` has no stride, yet attention's weighted sum reads VC at stride 192 and `z` is a plain sum; add strides or bind both as inline loops in `t` order. | APPLIED | `:197` "`$osum_dot_f32(a, sa, b, sb, n)`, strides in elements"; `:218-219` "Written `DOT(a, b, n)` where both strides are `1`; only attention's weighted sum (section 4) has another"; `:279-281` "`z = z + S_t` in `t` order (an inline loop) ... `DOT(S, 1, VC[l][0] + 48 hh + i, 192, p + 1)`". |
| S4 | T4 is 200 steps (51,200 logits), not 256 steps and 65,536 logits; its "second half equals a fresh run" is in no gate (put it in GW1 and GW3); the device launch needs a reset point. | OPEN, NEEDS AN AMENDMENT | Length, gates and reset point are carried (`:463-467` "`T4` 200 steps", `:565`, `:566`, `:538-539` "`T4`'s 100"). The `gw-logits` pin still says, for every sequence in `T1 .. T4`, "the file of every step's 256 logits (65,536 f32 per sequence) ... the logits at steps 0, 127 and 255 in hex" (`:479`): T4's file is 51,200 f32 and has no step 255. Amendment A4. |
| S5 | GW5 must say how each producer's refusal step is read (R-N, R-W, `Engine::step`: first non-finite logit; `Gw`, H-W, H-S, H-G: the call returning 0 with `why` 5) and name the overflow core and sequence. | APPLIED | `:570` GW5 "read per producer: R-N and R-W (lib.rs does not refuse), the first step whose logits hold a non-finite value ...; H-R, the step at which `Gw` refuses with `why` 5; H-W and H-S, the step whose `gw_step` returns `0` with `why` 5; H-G, the step index the thread writes beside its flag"; `:487` "**the overflow core:** `S32` with every entry of `wpe` row 65 set to `0x7F61B1E6` (`3e38`), on `T1` ... step 65 refused"; `:987-989` why `wpe`, not the reviewer's `wte` (a `wte` row refuses at step 0). |
| S6 | RATCHET files are not all pinned: fill the blank blobs of `Cargo.toml`, `trace.rs`, `wasm_vs_native.mjs`; correct the sentence that puts `Cargo.toml` in `PREREG_ABG1.sha256`; pin PATH1_RESULTS.md, phone_engine/src/lib.rs, and OBJECT_DESIGN.md at its true path. | APPLIED | `:160-166` blobs `a8718bd5...`, `d5781f80...`, `8844393e...`, `b619ab2f...`, `256792240...` (`experiments/kindscope/OBJECT_DESIGN.md`), `69acbff1...` with sha256; `:173-175` "`Cargo.toml` is not in that file and is pinned here by its own sha256". Checked: `git -C /home/emoore/RATCHET rev-parse d60123e7:<path>` gives each blob; `5a69097e:experiments/kindscope/PREREG_ABG1.sha256` holds `trace.rs` `5f8c86ac...`, `wasm_vs_native.mjs` `7f3ee563...`, `phone_engine/src/lib.rs` `6511b0a6...` and no `Cargo.toml`. |
| S7 | GW0 must also check the scratch archive's `lib.rs` and `Cargo.toml` that R-N and R-W build from (GWP10 is convicted only through R-N being untouched), and name the RATCHET git directory the diff is taken from. | APPLIED | `:561` GW0 "from RATCHET's git directory `/home/emoore/RATCHET/.git` ... and the scratch archive's `lib.rs` and `Cargo.toml` that R-N and R-W build from, sha256 equal to section 2's". |
| S8 | "Attention is where the bytes die" and "section 1's finding" go beyond PATH-1, which gives three reasons A1 missed on GoldWorm v6; quote PATH-1's sentence and call attention-as-a-frame the contract's designation (decision 10), not a finding. | APPLIED | `:630-632` the quote "It does not pay on GoldWorm, for a reason the stake named: attention is a third of this model's weights and was read in full, ... and heads are not narrow (13 of 24)." (checked against `d60123e7:experiments/kindscope/PATH1_RESULTS.md:22-24`); `:116-117` "names attention, read in full, among the three reasons"; `:81-82`, `:113`, `:632` "the contract's designation ... (decision 10)"; "finding" and "place the bytes" occur nowhere (grep). |
| S9 | "About 88.376" should be the exact threshold `0x42B0C0A6` (the smallest f32 with `k = 128`) in all three places, pinned with its neighbours. | APPLIED | `:257-258` "From `x = 0x42B0C0A6` (`88.3762665`, the smallest f32 with `k = 128`)"; `:485` "at `0x42B0C0A6` and its two neighbours"; `:902` "`exp_`'s `+inf` from `0x42B0C0A6`"; `:986` its lower neighbour gives 127; "about 88" occurs nowhere (grep). |
| S10 | The contract's wording: 6 tiers make 12 writes, GoldWorm's value is a readout of LN of the sum not the sum, and `(p, 6, *)` names a layer that does not exist; say "a tier writes one or more times, in order; the value is the sum or a stated readout of it". | APPLIED | `:73-74` "a tier writes one or more times, in order; `value` is the ordered sum of the writes ... or a stated readout of it"; `:107` "the six layers, each writing twice"; `:45` "`trace(0, (p, out, *), 6)`"; "(p, 6" occurs nowhere (grep). |
| S11 | State how the `GWPINS01` u64 draws become f32 inputs in `[-100, 100]`, `n`, `e` and the axes, or write the drawn inputs to a pinned file every producer reads. | APPLIED | `:470-475` "**From a draw `u` to an f32 input,** by host integer arithmetic, every value exact: `m = u >>u 40` ... The host writes every drawn input to `gwdraws.bin`, pinned by sha256 in `pinsgw.json`, and every producer reads that file." |
| S12 | GWP11 ("`tb` read from the slot, which holds a stale address") is no single change; replace it with "the core-table test `d < 4 len` dropped" or "the launch passes `tb + 1`". | APPLIED | `:597` "GWP11 \| the core-table row's test `d < 4 len` dropped \| GW6 (the guard line `d = 4 len` no longer sets the flag)". |
| S13 | Say how independent the six producers are: two source texts (lib.rs built four times, the WAT three), `Gw::step_states` a third text for the composition only, and whether RATCHET's posting shares host and toolchain. | APPLIED | `:417-421` "The certificate compares two texts of the forward pass: RATCHET's `lib.rs` (run as R-N and R-W, and imported by the referee H-R) and the kernel's WAT (run as H-W and H-S, and translated into the device H-G). A third text, `Gw::step_states`, serves the thirteen states only ... independent in who runs it and from what checkout, not in machine or toolchain." |
| S14 | Differences of consecutive states are not the writes' bits (`(x + w) - x != w` in f32) and are not formed by `$osum_dot_f32`; name the export a later stake adds by amendment (`gw_write(w)`). | APPLIED | `:624` "the writes from one export the stake adds by amendment, `gw_write(w)`, which stores each write before its add (a difference of consecutive states is the write rounded by the add, not the write)". |
| S15 | Section 6's admitted instructions omit `i32.load`, `i32.store` and local/global access, and the `byte > 255` test must be unsigned (`i32.gt_u`). | APPLIED | `:376-377` "`i32.load`, `i32.store`; ... (the byte test `byte > 255` is `i32.gt_u`); ... `local.get`, `local.set`, `local.tee`, `global.get`". |
| S16 | The ladder's table describes the ladder after D1-D7 while `first.rs` still uses the 81-bit word and is uncommitted; label it "the ladder's instance under D1-D7, to be written", not its current code. | APPLIED | `:86-88` "**The ladder's instance under D1 to D7, written by the ladder builder** ... `first.rs` in the worktree `.claude/wt-ladder-object`, uncommitted at this reading, and the differences of that code from this table are section 1's last table"; `:145` D2 names the 81-bit word. |
| N1 | The Qwen line leaves out DeltaNet's convolution window (18 x 3 x 6,144 floats, 21 pages; totals 47,763 and 48,969), and `phone_engine` allocates the recurrent and convolution state for all 24 layers. | OPEN, NEEDS AN AMENDMENT | The window is carried (`:134` "DeltaNet convolution window 18 x 3 x 6,144 x 4 = 1.3 MB = 21 pages"; `:135` "47,763 pages ... 48,969"; `:983-984`). The 24-layer allocation is not: the frozen line counts 18 layers only, while `d60123e7:experiments/phone_engine/src/lib.rs:186-187` allocates `conv` and `rec` over `(0..NL)` with `NL = 24` (`:14`). Amendment A5. |
| N2 | "The stored parts are 1,135,488 floats" leaves out the atom pools, which are also stored; say "the stored maps". | OPEN, NEEDS AN AMENDMENT | `:325` still reads "The stored parts are 1,135,488 floats" (1,209,216 - 73,728 pool floats). Amendment A6. |
| N3 | GW-RD's "every `gw-state` input to a norm" should say every step, on S32 and S64, T2: 13 x 256 x 2. | APPLIED | `:563` "on every input to a norm in `gw-state`'s runs (13 norms x 256 steps x 2 cores, `S32` and `S64` on `T2`: 6,656 inputs)". |
| N4 | The standalone `gw.wasm` needs its own memory fragment exporting `memory` (`(memory (export "memory") 126 126)`, `$HEADGW = 0x10000`). | APPLIED | `:334-336` "with the memory fragment `src/00_memory_gw.wat` in place of `00_memory.wat`: `(memory (export "memory") 126 126)` and `(global $HEADGW i32 (i32.const 0x10000))`". |
| N5 | The only hedge word is "about" (S9); "near unit size" of the synthetic cores is a design aim, which a referee printout of the GELU and softmax argument ranges would back. | APPLIED | "about 88" removed (S9 row); `:259-261` "The referee prints, for every pin, the least and greatest argument of EXP in attention and in TANH (prints only; they decide nothing)", backing `:453` "near unit size". |
| N6 | The reviewer's checkout was 136 commits behind origin/main; every file was read from origin refs and RATCHET git objects, no working tree touched, no fitted model run. | MOOT | A record of the review's own method; it asks no change of the spec. It is carried when this review text is committed. |

### Proposed fixes
F1. `engine/crates/holon-draw/web/draw.js` on `origin/main` (not frozen; REVIEW_1 N4 of DRAW_ABI, which the frozen `kernel/d1:engine/kernel/DRAW_ABI.md:13` records as "Owed separately, not part of the ABI: the stale comment at `web/draw.js:14`"). Old (line 14): `// Only bytes 0..43 reach a shader. Bytes 44..51 are uploaded and never pointed at.` New: `// Bytes 0..43 and 48..51 reach a shader (I_META at at + 48: kind, detail, flags, variant; the shader reads i_meta.w for the variant). Only tag @44 is uploaded and never pointed at.` Evidence: the same file, line 2298 `gl.vertexAttribPointer(I_META, 4, gl.UNSIGNED_BYTE, false, INSTANCE_BYTES, at + 48);`, line 754 `attribute vec4 i_meta;     // kind, detail, flags, variant as 0..255`, line 804 `float var = floor(i_meta.w + 0.5);`. The page copy `docs/holon-draw/draw.js:14` carries the same stale line; it is a page asset, and publishing it is the lead's.

Records to commit (each review below is in no git ref; the lead copies it into the record, alone, with a provenance line naming the transcript or scratch file and the timestamps):
F2. New `engine/kernel/l2_prefreeze/SPEC_L2_REVIEW.md` on main. Old: (absent; `SPEC_L2.md:4` names the lost `open2/l2_review/SPEC_L2_REVIEW.md`). New: the two bodies in `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/B2/l2_review_extract.txt` (the Write at 2026-12-07T01:48, then the "Last check" appended at 01:53), from subagent `l2-review-2`, transcript `~/.claude/projects/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/subagents/agent-al2-review-2-d236d8225416ec38.jsonl`.
F3. New `engine/kernel/s1p_prefreeze/REVIEW.md` on main, from `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/B2/rec/S1P.txt` (subagent `a135da10babad1762`).
F4. New `engine/kernel/s1r_prefreeze/REVIEW.md` on main, from `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/B2/rec/S1R.txt` (subagent `aa6b010ea13c16db2`).
F5. New `engine/kernel/l1_prefreeze/REPORT.md` and `REPORT2.md` on main, from the two heredoc bodies in `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/B2/rec/L1_reports.txt`, with the addendum text of 2026-12-03T15:12 from `rec/L1.txt` (subagent `ar-l1-745eb290febe3e56`).
F6. New `engine/kernel/goldworm_prefreeze/REVIEW.md` on main, from `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/B2/rec/GOLDWORM.txt` (subagent `agoldworm-review-fcf11d34423d6250`).
F7. New `engine/kernel/wc_amend3_prefreeze/review/REVIEW.md`, `wc_amend3_prefreeze/SPEC_WC_AMEND3.as_reviewed.md` and `SPEC_WC_AMEND3.before_freeze.md` on `kernel/wc-build`, copied from `/home/emoore/CIRISHolon/.claude/drafts/wc_amend3/` (untracked; `SPEC_WC_AMEND3.md:3-5` cites them as `drafts/wc_amend3/...`), as amendments 1 and 2 keep theirs under `wc_amend{1,2}_prefreeze/`.
F8. New `engine/kernel/wc_prefreeze/REVIEW_1.md` and `REVIEW_2.md` on main (the two blind reviews `SPEC_WC.md:3` names), from `/tmp/claude-1000/s/194484402520/scratchpad/ledger_b/rev_u/WORD_COST1_2_final.md` and `WORD_COST3_final.md` (the UNIFY ledger's recovery; commit once, for both ledgers).

### Amendment paragraphs (for OPEN, NEEDS AN AMENDMENT)
A1. `kernel/d1:engine/kernel/DRAW_ABI.md`, for REVIEW_2 NOTE 5: Section 8 is split. Section 8 "Outcomes" keeps its outcome table only (C, K, Z; the eight exclusive cells; the empty build; `draw_refusals` outside every cell). A new section 8b, "Stake verdict and procedure", carries the stake's two result branches ("DG1 to DG9 all green and every plant red on its named gate: stake met"; "any named gate red or any plant green: stake not met for this build of the fragment"), followed, labelled as procedure and not as outcomes, by the sentences now at lines 329-331 (a named gate red: the fragment is fixed and the script set rerun; a plant green: the gate or script is fixed and the plant rerun; DG5 red: the native edit is removed; DG6 or DG4 red: the regime is restored first). No gate, plant, number or outcome changes.
A2. `kernel/d1:engine/kernel/DRAW_ABI.md`, for REVIEW_3 N2: DG8(c) (line 261) is the copy path's only finiteness check and no plant shows it can turn red. Add plant P27 to section 7: "`$w3_write_instance` stores `aux[0]` as `f32.demote_f64(f64.mul(local.get $ax, f64.const 1e300))` (a native edit: a nonzero `aux` demotes to plus or minus infinity, what a native writer with no finiteness test produces) | red: DG8c on the S1 fine scripts, DG1, DG2, DG5 | green: DG3". Add to R10: "DG8c is the copy path's only finiteness check; P27 shows it convicts a non-finite f32 written by a native writer." The run owed: the plant run on the certified draw kernel, recorded in `DRAW_RESULTS.md` as plant 27 of 27 with DG8c red and DG3 green.
A3. `origin/main:engine/kernel/SPEC_S1R.md`, for review item 12 (SCAFFOLD §6, item 3): Gate R1 gains one clause, read on the certified kernel unchanged: after each pinned call of **zoom1r** and of **word(128, 5)**, the bytes of MARKS1R `[0, 52 mark_count1r)` equal the referee's records packed by `holon_draw::Instance::pack_as` (section 4's mark fields), and `holon-draw`'s `Frame::digest` of that pack is printed beside `r1_marks_digest`. A byte difference is R1 red. No pin, bar, plant or branch moves; the run owed is one pass of the referee's pack against the kernel's marks region on those scripts.
A4. `origin/main:engine/kernel/SPEC_GOLDWORM.md`, for S4: Section 9's `gw-logits` row (line 479) reads, for `T1` to `T3`, "the file of every step's 256 logits (65,536 f32 per sequence), its sha256; the logits at steps 0, 127 and 255 in hex", and for `T4` "the file of its 200 steps' 256 logits (51,200 f32), its sha256; the logits at steps 0, 127 and 199 in hex". This is the form `pingw.rs` already writes on `kernel/goldworm` (hex picks at steps 0, 127 and `nsteps - 1`; GW2's 991,232 logits are 4 x (3 x 65,536 + 51,200)). No pin, digest, bar or outcome moves; the row is brought into line with section 9's own `T4` (lines 463-467).
A5. `origin/main:engine/kernel/SPEC_GOLDWORM.md`, for N1: Section 1's Qwen line counts the DeltaNet recurrent state and convolution window over the model's 18 linear-attention layers; RATCHET's `phone_engine` (`d60123e7:experiments/phone_engine/src/lib.rs:186-187`, `NL = 24`) allocates both for all 24 layers: recurrent state 24 x 16 x 128 x 128 = 6,291,456 floats (384 pages) and convolution window 24 x 3 x 6,144 = 442,368 floats (27 pages). At `phone_engine`'s allocation the dense total is 45,917 + 384 + 27 + 1,536 = 47,864 pages, 49,070 beside the joined kernel's 1,206; the traced-object total is 30,002 + 384 + 27 + 1,536 = 31,949, 33,155 beside the kernel. The line states both counts (the model's 18 layers and `phone_engine`'s 24-layer allocation), each inside wasm32's 65,536 pages, and section 19's Qwen arithmetic carries the same two counts.
A6. `origin/main:engine/kernel/SPEC_GOLDWORM.md`, for N2: Section 5's sentence at line 325, "The stored parts are 1,135,488 floats", reads "The stored maps are 1,135,488 floats (the core less its two atom pools, 73,728 floats at `q = 32`, `atoms = 192`); the pools are stored too, and the whole stored core is 1,209,216 floats."

### Proposed changes to root documents and papers (exact text)
P1. `CAMPAIGNS.md`, the row at line 969 of `origin/main`. Old: `| kernel tiers | \`kernel/draw-abi\`, \`kernel/d1\`, \`scaffold/s5\`, \`scaffold/q0\` | work in progress, in the bank refs |`. New: `| kernel tiers | \`kernel/draw-abi\`, \`kernel/d1\` (on origin), \`scaffold/s5\`, \`scaffold/q0\` | DRAW_ABI (\`dfbcbb08\`), A1 (\`803cb0ea\`) and D1 (\`da08f3fb\`) frozen and built on \`kernel/d1\`; Q0's contract and stake reviewed twice and revised, held only in \`refs/bank/2026-12-07/scaffold/q0\`, never committed or frozen (the lead's: commit and freeze, or close) |`.
No change to `STEELMAN.md`, `CLAUDE.md`, `PRIOR_ART.md` or any paper is proposed from this slice.

### Not found
- `open2/l2_review/SPEC_L2_REVIEW.md` and `open2/l2_review/SPEC_L2_DRAFT.pre_review.md`: in no ref (`refs/heads`, `refs/remotes`, `refs/bank`), no `/tmp/claude-1000/s/*/scratchpad`, no `.claude/drafts`; the original scratch `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-.../scratchpad/open2/` is cleared. The review TEXT is recovered from the transcript (F2); the pre-review draft is not.
- SPEC_WC's two blind reviews: in no ref; recovered from the transcript by the UNIFY ledger (F8). The SPEC_WC draft as reviewed is not kept anywhere.
- A review of SPEC_D1 v1: the committed review is "of SPEC_D1_V2"; no review of a v1 is in any ref, scratch or `.claude/drafts`; whether one ran is not recorded.
- Q0: no committed copy of `SPEC_Q0.md`, `SCAFFOLD_Q0_DRAFT.md` or its reviews on any branch; bank `bb937099` only. The same snapshot holds `conformance/qat/QAT_SU2_REVIEW.md` and `QAT_SU2_REREVIEW.md` (outside this slice, not ledgered here).
- S1P, S1R, L1, GOLDWORM reviews: never committed; recovered from subagent transcripts (F3 to F6). The L1 reviewer's scratch scripts (`reviewl1/*.py`) and the S1P/S1R reviewers' `/tmp/rv_s1p`, `/tmp/rv_s1r` are gone.
- SPEC_TRACE: no review exists (ledgered as a run owed).
- Searched for every item: all refs by file name (`*review*`, `*prefreeze*`, `as_reviewed`), commit messages (`git log --all --grep`), every `/tmp/claude-1000/s/*/scratchpad`, `/home/emoore/CIRISHolon/.claude/drafts/`, and the 1,511 subagent transcripts of session `4066a70d` by description.

## Part C: BARRINGTON-1 to -5, B2-BRIDGE, BELL-1, COSMOS, TRACE-FRAME-1, and the older omega stakes

Labels F, A, P and U in this part are local to it.

Read at `origin/main` `1589a890` (worktree `.claude/wt-ledger-a`), branch `stake/trace-frame1` `fca42cae`. Line numbers
are of the file at that ref. Nothing was edited, committed or run.


### BARRINGTON-1 review — scratch `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/rec/BARRINGTON1_REVIEW_body.md` (recovered by ledger-omega from subagent transcript `agent-aaf646b8ad962c1c6.jsonl`, entry 35, model sonnet, 2026-12-04T23:41Z); review held only in scratch; now committed (see "Reviews brought into the record")
Reviewed: `conformance/omega/BARRINGTON1_STAKE.md` draft `3d77dfbb`; frozen successor `59f0b2ce` (unchanged on main). Results `BARRINGTON1_RESULTS.md` (outcome A), run `BARRINGTON1_RUN.txt`. Verdict: no verdict line; one item marked BLOCKING (7), seven SHOULD FIX, two NOTES.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | Product order is ambiguous and decides A against D; state left to right, the four AND blocks in order, and how a conditional instruction inverts. | APPLIED | main:BARRINGTON1_STAKE.md:35-36 "Products are written left to right"; :40-42 "a pair is inverted frame by frame and keeps its bit"; :56-57 four blocks "in that order" |
| 2 | NOT needs `a c a^-1 = c^-1`, which neither the triple nor P1 states. | APPLIED | :58 "It needs `a c a^-1 = c^-1`"; :69 "`c^2 = -1` and `a c a^-1 = -c = c^-1`, which NOT uses"; :86 P1 |
| 3 | NOTE: the hand algebra and the plant check out against `frame_matrix`. | APPLIED | Confirmation, no change asked; :67-69 and :104-106 agree; RUN.txt:9-12 `c = i s3` at `(0,0,24)`, :22 plant `c = -1` |
| 4 | NOTE: `N(d)` is right; name every fixed frame's mode; state the bit-to-leaf order, the SplitMix64 draw, and that all-zero and all-one are additional. | APPLIED | :49-51; :60-63 modes incl. `c` at `(0,0,24)`; :53-55 bit order; :89-91 SplitMix64, "in addition" |
| 5 | P3's clauses are theorems (2O solvable), so outcome E can only be an instrument fault; say so. | APPLIED | :94-97 "All of this is forced ... So P3 checks the instrument"; :119-120 E "the instrument is at fault on the control" |
| 6a | The same triple exists on the 16-grid; do not present the 16-grid result as unknown. | APPLIED | :74-75 "The same algebra gives a triple on the 16-grid ... so the 16-grid is expected to carry one" |
| 6b | Name the 16-grid as the smallest grid carrying the triple, in outcome A's wording. | MOOT | The run found triples on the 8-grid (RESULTS:41, :45-46; RUN.txt:23): 16 is not the smallest, and the stake's :75 "Whether the 8-grid does is not known" was the right wording |
| 7 | BLOCKING unless reduced: without dividing out common powers of two, numerators overflow `i64` and G3 fires. | APPLIED | :29-31 "After each product the common power of two is divided out"; RUN.txt:25 G3 HOLDS |
| 8a | Outcome precedence; define "plant fails P2"; outcome A's text to say `d <= 4` exhaustive, `d = 5` by sample. | APPLIED | :110 "Tested in the order B, C, D, E, F"; :105-106; :113-115 "checked on every input to depth 4 and on a sample at depth 5" |
| 8c | State the plant's predicted landing: input 11 returns `-c`. | MOOT | Not staked or printed; the campaign closed with the plant convicted (RUN.txt:22 "c = -1; P1 fails; depth-1 program fails"), which is the reviewer's mechanism (`AND = -1`) |
| 9 | Wording: "within ACC0", "modular counting", "by the standard reduction", any set of moves with a triple does the same, the date. | APPLIED | :11-13; :130 "modular counting"; :127-128; :137-138; :3 "2026-12-04" |
| 10 | P2 as written (`2^20` draws at `d = 5`) is out of proportion without sparse products; cut the sample. | MOOT | Sample cut to `2^16` (:89); the run finished in 49 s (RESULTS:7) with `d = 4` exhaustive and `65,538` inputs at `d = 5` (RUN.txt:17-18) |

### BARRINGTON2_REVIEW.md — main (`4219ff85`)
Reviewed: `BARRINGTON2_STAKE.md` draft `09e58adf`; frozen successor `ac950742` (unchanged on main since). Results `BARRINGTON2_RESULTS.md`, run `BARRINGTON2_RUN.txt`, gate `engine/kernel/gate_barrington2.mjs` (WASM side carries G0, P-G0, P-G3, P-G6; the rest run in the referee, as staked). Verdict: DO NOT FREEZE.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| MF1 | P1's landing value has the wrong sign (`2 sin(pi/8) = 0.765`, not `1.848`) and its bar self-convicts; the sector is misnamed. | APPLIED | main:BARRINGTON2_STAKE.md:181 "`I_A (x) exp(-i (pi/4) s_1)` ... `2 sin(pi/8) = 0.765367` ... even- vs odd-parity"; RUN.txt:42 `0.765367` |
| MF2 | The contact `K(g)` is falsely attributed to LORENTZ1-3C and `Read.lean`; ground it in row C38's dilation with `m = e_1`, state the coherent-bath carrier postulate, fix G2. | APPLIED | :52-58 "`U_read(n, g) = exp(-i g (n . s_A) (x) s_{1,B})` ... **Carrier postulate.**"; :157 G2 with `s_{1,B}` |
| MF3 | Arm R transplants `X_F = 0.0205139` out of its regime; replace by a declared sweep and name the derivation owed. | APPLIED | :60 "**Derivation owed (physical coupling angle `g`)**", :62 Arm S `G_all = {0.01..0.5}` |
| MF4 | G2, G3, G6, G7 have no plant; P5 and P7 mismatch their gates; G5 misses a classical-branching cheat; G1 lacks `det`. | APPLIED | :156 G1 `|det(W) - 1|`; :160 G5 (a) static tape, (c) `H^(x 4)`; :170-177 P-G0..P-G7; RUN.txt:21-41 all CONVICTED |
| MF5 | "Inside the walk" overclaims; position-space contact against momentum-space frames is unreconciled. | APPLIED | :30-37 "## What is inside and what remains outside" |
| MF6 | C2-R fires two branches; C2-PERFECT not exact-ring; V4 divides in the ring; `<= 120` test false; Gottesman-Knill misapplied. | APPLIED | :226 graded on `K(g)` alone; :221 `(G_1, G_2) = (0, 1)` EXACT; :116 SO(15) adjoint, caps `11,520`/`10,000`; :244-245; :148, :190, :243 |
| MF7 | C4's instruction order is unspecified. | APPLIED | :109 "applied ... in **reverse list order**" |
| MF8 | Tolerances `1e-12`, `1e-6`, `B_4`, `1/3` are underived. | APPLIED | :126-136 "## Derived tolerances and bars" |
| SF1 | Complexity paragraph: branch names, C1-MISS overreach, the extra hypotheses for BQP, Gottesman-Knill hypotheses. | APPLIED | :277 "additionally requires pairwise contacts on a connected interaction graph ..."; last sentence on C1-MISS |
| SF2 | Define `b = x a x^-1` before use. | APPLIED | :45, :162 |
| SF3 | Say the control-diagonal check is a no-leakage diagnostic. | APPLIED | :117 "(a numerical no-leakage diagnostic ...)" |
| SF4 | `G_2(K(X_F))` mis-rounded; compute predictions at full precision. | APPLIED | Arm R gone; :93-100 table rechecked by this reader at full precision (`G_2(0.02) = 2.996802`, `G_1(0.5) = 0.291927`, all six rows match) |
| SF5 | Style: write `Mx::narrow::<16>`; "Derivation owed". | APPLIED | :61 "`Mx::narrow::<16>`"; :60 |
| N-proc | Confirm the lead lifted the BARRINGTON-1 hold before freezing. | APPLIED | :3 "after the research lead lifted the hold on 2026-12-08" |

### BARRINGTON3_REVIEW.md — main (`0f2de316`)
Reviewed: `BARRINGTON3_STAKE.md` draft `f1df67f1`; frozen successor `b890ec69` (unchanged since). Results, run, `gate_barrington3.mjs` (WASM: G0 21 digests, P-G0, P-G3). Verdict: DO NOT FREEZE.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| MF1 | S2's `|+>_1` bridge is a parity projection, not CZ; use `U(0,0,4)|+>_1`. | APPLIED | main:BARRINGTON3_STAKE.md:124-126 "`(u4 |+>)_1` ... `U_{CZ}^{(m_1)} = e^{+i pi/4} (H_0 (x) H_2) K(...)`"; :56, :168 |
| MF2 | Raussendorf 2005a/b conflated; 1D `T_walk` BQP claim unmet; `m_0 = 1` byproduct is Clifford, not Pauli. | APPLIED | :246-247 split citations; :47 "Honest complexity boundary on S2"; :123; branch renamed :223 `S2-CQCA-AND-MAGIC` |
| MF3 | P2 lands in `|1>^6`, not `|0>^6`; P1's output ports contradict S1's; vague fail criteria. | APPLIED | :189 "`= |1>^(x 6)`", "FAILS if S2 does not fire `S2-MISS`"; :69 parametric ports; :188 |
| MF4 | S2 not exhaustive; exact vs f64 `M_2`; flat-band `t = 1` loophole; S3 phase must be common. | APPLIED | :214-225 `T_walk_OK`, S2-MISS "none of the above"; :127 exact `S_4`; :207 `t = 1` weights; :232 "one **common** unit phase" |
| MF5 | S3 is static multi-track routing, not 1D co-location; `S_shift` is `S_3(2)` on `s = 0`; restate the B2 carrier postulate. | APPLIED | :38 static dual-rail tracks; :89 `S_3(2)|_{s=0}`; :39-42 carrier postulates |
| MF6 | B3 WASM and G0 omit staked observables; G1 overclaims; G4 `T_shift` undefined and S1 unplanted; G5/P-G5 mismatch. | APPLIED | :142, :166 (G0 list); RUN.txt:16-36 21 digests incl. `s1_arm_s`, `s1_cage_t1`, `s2_cz_l6`; :167 G1; :170 G4; :182 P-G4 (a); :171, :183 |
| MF7 | G6, P-G5, `tol_magic` underived; `(G_1, G_2)`, `C_max` undefined. | APPLIED | :148-151 derived tolerances; :65 definitions |
| SF1 | Ring notation clash (`zeta_8`). | APPLIED | :51 "`omega = exp(i pi / 8)`" throughout; no `zeta` left |
| SF2 | Extend G2 to every carrier frame. | APPLIED | :168 ten identities; RESULTS G2 `10/10` |
| SF3 | `step7_returns` misattributed; add `period_four_speed`; flat band localised on `x_3`. | APPLIED | :14 witness; :21; :28, :71 |
| SF4 | Missing credits (Makhlin, Kraus-Cirac, Schlingemann, Guetschow, Shepherd, Fitzsimons-Twamley, Lovett, N&C Fig. 4.9). | APPLIED | :246-258 |
| SF5 | State `S_4 = 81/256` exactly; reduction note against overflow. | APPLIED | :127; :63 |
| SF6 | Sharpen P3's landing (`1/4` wrong on `w = (1,1)`); G6 is a pre-read calibration. | APPLIED | :190; :72, :172 |
| SF7 | Write `Mx::narrow::<8>`. | APPLIED | :51 |

### BARRINGTON4_REVIEW.md — main (`ff5b4f99`)
Reviewed: `BARRINGTON4_STAKE.md` draft `97d74d46`; frozen successor `2b3c24d3`. Amendment `BARRINGTON4_AMEND1.md` (kernel tier B4; moves no stake line); results, kernel results (all six lines `Rk-TIER-SAME`), `gate_barrington4.mjs` (plants P-C0..P-C5, P-K0..P-K3b). Verdict: DO NOT FREEZE.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| MF1 | The 4-grid generates `Q_8` (`ACC^0[2]`), not `2O`; `<a, y, u4>` is the axis-only 8-grid. | APPLIED | main:BARRINGTON4_STAKE.md:40-46 three-tier hierarchy; :114, :135; RESULTS:39-41 `[8, 2, 1]`, `[48, 24, 8, 2, 1]` |
| MF2 | P-C1 is inert: C1 lacks a CP check. | APPLIED | :116 "`min_eig(J) >= -tol_short`"; RESULTS:28 P-C1 `min_eig = -0.125000` CONVICTED |
| MF3 | `U_read` undefined and the Y-basis POVM signs flipped. | APPLIED | :51 definition; :67-68 `E_{+i} = (1/2)(I - sin(2 g)(n . s_A))` |
| MF4 | Aaronson's gadget omits the oracle state and the joint `|0^n>` postselection. | APPLIED | :71-73 "joint postselection event `E = (|0^n>, flag = 1)`" |
| MF5 | P-C3 inert; `F_7` is not a cut of `F_0`. | APPLIED | :120 trace check; :81 quarter-grid `F_7`; RESULTS:30 P-C3 `tr_err = 1.630986` |
| MF6 | `[U, Q_3] = 0` gives `U(1)^3`, not `ACC^0[3]`; `Q_tot` additive. | APPLIED | :88-91 |
| MF7 | Sublattice parity zeroes `d in {1,3}` at `T = 4`; R6 as staked must miss. | APPLIED | :102-105, :140; RESULTS:77-82 |
| SF1 | `J_3/3` not in the ring; C5/R6 bars underived; R3 tolerance inconsistent. | APPLIED | :93 exact `i64`; :109; :124 C5 `tol_short` |
| SF2 | Specify C2's `g`; add a plant on the gadget. | APPLIED | :118 `g = g_S1R(16, 0)`; :119 P-C2 (b) |
| SF3 | Explain the `NC^1` upper bound over infinite groups. | APPLIED | :45 "Conversely, over any finite group ..." |
| SF4 | Use a non-degenerate midpoint momentum grid for R4. | APPLIED | :82 `k_a = 2 pi (j_a + 1/2) / 4` |
| SF5 | Add `step12_cuts_one_walk` and the `Locks.J_*` witnesses; drop `antiparticle_frame`. | APPLIED | :12, :20-24; no `antiparticle_frame` |
| SF6 | Remove the speculative `?`; avoid "setting". | APPLIED | no `?` or "setting" in the file (grep) |
| N-cite | Add Smolensky (1987) if citing `MOD_2 notin AC^0[3]`. | APPLIED | :150 |

### BARRINGTON5_REVIEW.md — main (`b1738e62`)
Reviewed: `BARRINGTON5_STAKE.md` draft `6e9c7a95`; frozen successor `9d2e5a8b`. Amendments `BARRINGTON5_AMEND1.md` (tier B5) and `_AMEND2.md` (replaces the inert tier plant P-K3a; moves no stake line); kernel results all `Nk-TIER-SAME`; `gate_barrington5.mjs` (P-D0a..P-D3 and P-K*). Verdict: DO NOT FREEZE.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| MF1 | `T mod 96` is not in `AC^0` for binary `T` (`3 | 96`). | APPLIED | main:BARRINGTON5_STAKE.md:62 "`ACC^0[3]` in binary `T` ... `AC^0` in unary `T`"; :72, :135 |
| MF2 | `BQP subseteq AWPP` is Fortnow and Rogers (1999), not Fenner et al. | APPLIED | :66; :149-150 |
| MF3 | `tol_short` vs `tol_trace` contradiction; "relative" should be absolute; specify Kahan summation. | APPLIED | :70 "within `tol_trace`"; :104 "absolute ... compensated (Kahan)" |
| MF4 | Natural-proofs statement inverted. | APPLIED | :99 "Any lower-bound property separating hard Boolean functions from local walk invariants ..." |
| MF5 | `U(T)` baseline must start from the 4,000-beat steady state. | APPLIED | :50, :52, :134 |
| SF1 | The formula is 2-CNF, not 3-SAT; scratch mapping; tolerance on the `1.5` contrast. | APPLIED | :53 2-CNF and `q_3, q_4, q_5`; :55, :134 `|S_vN_no_uncomp - 1.5| <= tol_short` |
| SF2 | D2 and P-D2a must share one `S_4` evaluator. | APPLIED | :119-120 "generic `eval_s4`" |
| SF3 | Edge cases: `P >= 2`, odd-`T` tolerance, `s` at `n = 6, 8`. | APPLIED | :69, :70, :71 |
| SF4 | `O(T^2)` / `GapL` holds for unary `T`. | APPLIED | :65 |
| SF5 | `Census32` is a stated Prop. | APPLIED | :25 |
| SF6 | Optional second D1 plant on the trace. | APPLIED | :117 P-D1b |

### B2_BRIDGE_REVIEW.md — main (`c78f92d4`)
Reviewed: `B2_BRIDGE_STAKE.md` draft `1f771314`; frozen successor `33794853`. Amendment `B2_BRIDGE_AMEND1.md` (`3ed7c9e0`), results, correspondence, run, `gate_b2_bridge.mjs`. Verdict: DO NOT FREEZE.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| MF1 | The `pins4.sha256` digest has a one-nibble typo, so B0 is red on the baseline. | APPLIED | main:B2_BRIDGE_STAKE.md:44 `...787b815854...`; gate_b2_bridge.mjs:54 same; RESULTS:29 `25/25` |
| MF2 | `U_read(e_3, pi/4)` conjugation has `y`/`y^dag` swapped. | APPLIED | :102 "`(I (x) y) K(pi/4) (I (x) y^dag)`"; CORRESPONDENCE:40 |
| MF3 | Two P-B4 mutations are inert on their circuits. | APPLIED | Frozen fix :170-174 was itself inert in three of five sub-faults at the first run; replaced by `B2_BRIDGE_AMEND1.md`:15-24 before any read; RESULTS:45 `CxP=0.5000, SP=1.0000, MSC=0.3536, MG=0.6036` CONVICTED |
| MF4 | PL3's landing value is false on `|++>` in X. | APPLIED | :181 `|+0>` in X and `|++>` in Y, TVD `0.5`; RESULTS:50 |
| MF5 | `G_1` and `h_w`'s modes undefined. | APPLIED | :73-80 |
| MF6 | `g_S1R_meas(T)` undefined. | APPLIED | :89-91 |
| SF1 | QASM bit order. | APPLIED | :94-95 |
| SF2 | Magic "exact 0" vs `f64` from `run`. | APPLIED | :114, :127, :159 "via `magic::Affine::amplitude` prior to `to_complex()`" |
| SF3 | `NAND_2` tolerance inconsistent. | APPLIED | :131 `tol_nand2 = 1e-11` |
| SF4 | B6's `g`; P-B6 inside B6's own check. | APPLIED | :161, :176 `0.148461`; RESULTS:47 |
| SF5 | How `|1>` is prepared on unmodified `kernel.wasm`. | APPLIED | :72 |
| SF6 | L2: `f in {a,x,y,c}`; `g_max < pi/4 - tol_coup`. | APPLIED | :205 |
| SF7 | B0 scope (S0, S1P, L1), L1 in the audit, `W(c^-1)` row. | APPLIED | :155; :103 "L1: one-loop integrand"; :106 |
| N-cite | Credit Barrington and Ablayev-Moore-Pollett (C13). | APPLIED | :227 |
| X1 (not a reviewer's item) | The frozen stake's hand values of the derived coupling are off in the fifth to sixth figure (`g_S1R(16) = 0.297129`, true `0.297123`; `0.054116` at `T = 512`, true `0.054074`; `Delta_g = 0.488269`, true `0.488276`); branches use the formulas, so no branch moves. | OPEN, NEEDS AN AMENDMENT (A1) | main:B2_BRIDGE_STAKE.md:102, 118-123, 187 against RUN.txt:10, 14 `g_max(T=16)=0.297123`, `Delta_g=0.488276`; recomputed by this reader |
| X2 (not a reviewer's item) | The correspondence repeats `0.297129` and `0.488269` against its own run. | OPEN, FIXED NOW (`848282a5`) | main:B2_BRIDGE_CORRESPONDENCE.md:32, 63 against RUN.txt:14 |

### bell1_prefreeze/REVIEW_V1.md — main
Reviewed: `bell1_prefreeze/BELL1_STAKE_V1.md`; frozen successor `BELL1_STAKE.md` (`98bb83ab`, 2026-12-04, V2). No instrument and no run exist (no `BELL1_RESULTS`, no `bell.rs` on any ref). Verdict: not ready to freeze.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| B1 | A7 drops the `Q` sector's tail; G-TAIL red on correct code; far change falls as `1/d^3`; drive axis and `t_b` unstated. | APPLIED | main:BELL1_STAKE.md:110-115 two-sector `Delta`; :78 "drive of DRIFT-1 on **axis 3**", `t_b in {1, 2}`, per-cell and cumulative; :150-154; :260 |
| B2 | At `g_B = 16` the walker never sits on `x_B`; G-ARRIVE red on correct code. | APPLIED | :80 `g_B = 17`, half-cell `274`; :117; :262 |
| B3 | PC-5 uses the wrong spinor; limit `0.3852`; norm undefined. | APPLIED | :178-179 real spinor, L1 over cells, window `[0.36, 0.44]` |
| B4 | Protocol B's "zero outside the cone" compares zero with zero. | APPLIED | :74 B-OUT spread-first read; :106; :256 count of occupied cells |
| B5 | Gates red on correct code (G-B1IN literal, G-CTRL-P, G-DET edge, G-HB/G-WORD `1e-15`, G-TAIL bar, G-SINGLE bar column). | APPLIED | :257 formula in `f64`, `2e-15`; :252; :244 `M` route at the edge; :263-264 `1e-12`; :260 relative `1e-12 |w|`; :254 |
| B6 | With the read axis fixed and settings free, `S = 2 sqrt(1 + e^4)` > 2 at every finite read; `ln 2/4` is F1's only. | APPLIED | :64 F3; :101-102 A4(d); :140; :200 A-F3; :248, :250 |
| F1 | Section 5 arithmetic slips; third block case `(C, 0)`. | APPLIED | :143-146 `2.08162`, `0.2886`, `0.7360`, `0.0923`, `-1.2401e-3`, `(C, 0)` |
| F2 | Pair counts wrong. | APPLIED | :48 "32 at `d = 2`, 17 at `d = 32` ... (64 and 34)" |
| F3 | Gate count 26 vs 25. | APPLIED | :346 "27 gates"; section 8 table has 27 rows (counted) |
| F4 | Plants 10 and 17 named to gates that cannot convict; plant 03's clause; plant 09's figure. | APPLIED | :281, :288, :259 G-REDUCED added, :274, :280 |
| F5 | PC-1's lower edge sits on the expected value: move it to `0.25` or keep and say so. | APPLIED | :164 edge kept and the reviewer's interpolation stated (the review's second option) |
| F6 | PC-3's window is a check; CROSS-LOW misses at every off-point. | APPLIED | :170 "this window is a check ... The bet is the branch CROSS-LOW", :172 |
| F7 | PC-4's derivation ("33 draws") fails; SEP-HOLD holds 1 of 10 off-point. | APPLIED | :175-176 derivation replaced, readings disclosed |
| F8 | "`S_tern` never exceeds 2" false at `t = 0`. | APPLIED | :316 "for `t >= 1`" |
| F9 | Wording claims more than arm A shows; world/lab sentences; "what each branch opens". | APPLIED | :15-20, :312, :232, :216 |
| F10 | Protocol B's statistic undefined. | APPLIED | :70, :72 |
| N1 | G-TSIR: same-cell `C = 1` at every `t`, not only even. | APPLIED | :250; :125 "odd included" |
| N2 | G-SLAB: one bar. | APPLIED | :261 `1e-12` at 31 beats |
| N3 | The `2 + 1/512` row is exact by an identity. | APPLIED | :32, :337 |
| N4 | A11 is copy content, not GHZ; D-PAT is a gate. | APPLIED | :123, :226 |
| N5 | Print the best pair's `p`; table at `p >= 1e-3`. | APPLIED | :57, :68 |
| N6 | One sentence on the one-walker contextuality test. | APPLIED | :315 |
| A1v | A1: add the one line for `S_cond`. | APPLIED | :87 "For `S_cond` the both-click state is a normalised two-qubit state" |
| A4a | A4(a)'s lower bound is false; correct bound `2 C e^2`. | APPLIED | :98 |
| A5v | A5: stronger form; CH marginals are setting 0's. | APPLIED | :104 |
| R1..R14 | The fourteen recommended rulings (place, single excitation, post-selection, read carrier, source, protocol B's spin, D2 carrier, slab geometry, line reduction, `p_min`, Mermin, Leggett-Garg, reads per party, frames). | APPLIED (14 items) | :323-338, item by item 1 to 14 |
| H (F5-F7) | The stake keeps PC-1's edge `0.30`, CROSS-LOW and SEP-HOLD against the reviewer's off-coin readings and holds the choice for the lead. | OPEN, THE LEAD'S | :5, :374-376. Question: keep PC-1's lower edge `0.30`, PC-3's CROSS-LOW and PC-4's SEP-HOLD as frozen, or restate them (edge `0.25`; the reviewer's CROSS-MID and SEP readings) by an amendment before the BELL-1 run? |

### COSMOS_BASE_CMB_REVIEW.md — main (`8422807b`)
Reviewed: `COSMOS_BASE.md` (`aa1995b0`) and `COSMOS_CMB_CHANNEL.md` (`8a98cf31`), paper notes, not frozen; the response is a review header added at `8422807b` to each. Verdict: no zero-free-parameter base or rate law is forced; CMB channel correct.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| U1 | The rate law's crossing is amplitude-free and the note never says so. | APPLIED | main:COSMOS_BASE.md:3 "its crossing is amplitude-free (`z ≈ 0.82`)" |
| U2 | It lands high against DR2 by one to three widths. | APPLIED | :3 "high against DR2 by one to three widths" |
| U3 | It is not parameter-free: the star-formation form, `w_dil` and the writer are choices; DR2 needs `w_dil ≈ −0.55` to `−0.7`. | OPEN, THE LEAD'S | Not in the header or body (:243 lists B as "star-written, diluting, no decay"). Question: add to `COSMOS_BASE.md`'s review header that reading B's crossing depends on the star-formation history's form, the dilution `w_dil` and the writer, and meets DR2's crossings only at `w_dil` between `−0.55` and `−0.7`? |
| U4 | The inherited "star-written" law weights the rate by `a³` and is mislabelled. | APPLIED | :3 "weights the rate by `a³` and is mislabelled" |
| U5 | The same label sits in the sibling's `DE_LEDGER_MODEL.py` line 121 and in this repository's other note that uses it. | OPEN, THE LEAD'S | `COSMOS_TWO_PORTION.md`'s header (:3) does not carry it; `cosmos_base.py` ENUM is hashed and keeps it. Question: carry the `a³` correction into `COSMOS_TWO_PORTION.md`'s header and into CIRISOntology's `DE_LEDGER_MODEL.py` line 121? |
| U6 | No zero-parameter rate law gives both share and crossing; the share comes only by hand. | APPLIED | :3 "'nothing is forced' STANDS" |
| U7 | "Relabelling" hides a signed prediction (late `Ω_m` above early), excluded at this share. | APPLIED | :3 "the strict reading makes a signed prediction ... already excluded at this share" |
| U8 | CMB channel correct; published-amplitude bound `−0.070 < P < +0.080`; the quasi-static form is an ansatz. | APPLIED | main:COSMOS_CMB_CHANNEL.md:3 |
| U9 | By tier, one tier is not a rule. | APPLIED | COSMOS_BASE.md:280 "the by-tier comparison across units (§6), refused" |
| U10 | The note under-served the lead by listing the rate reading as not done. | APPLIED | :3 "the rate reading listed below as not done IS reading B" |

### COSMOS_TWO_PORTION_REVIEW.md — main (`39abc4f2`)
Reviewed: `COSMOS_TWO_PORTION.md` at `559651d2`, a pricing note, not frozen; header added at `39abc4f2` ("corrected by the review, not here"); verdict adopted on the lead's word (commit message). Verdict: the NO stands for the star-written, Landauer-priced record.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| V | "It works out" is false for the wager as stated; true only priced on the horizon's own degrees of freedom, which loses the shape. | APPLIED | main:COSMOS_TWO_PORTION.md:3 "the verdict STANDS" |
| F1 | The horizon pairing reaches order one and must be on the note's face with its refusal. | APPLIED | :3 "the horizon pairing reaches order one and is refused on principle, not absent" |
| F2 | The Landauer table is not a ceiling; the writer's budget is. | APPLIED | :3 |
| F3a | The inherited stock table carries a `0.43` dex transcription error; endpoints unchanged. | APPLIED | :3 "carries a transcription error of 0.43 dex" |
| F3b | The sibling's `flow_pricing.py` (`S_CMB = 2.03e89`) owes the correction. | OPEN, THE LEAD'S | A change in CIRISOntology. Question: correct `S_CMB` to Egan and Lineweaver's `5.40e89` / `2.03e88` in the sibling's `flow_pricing.py`? |
| F4 | The sink argument is overstated; the two caps are conditional. | APPLIED | :3 "the two caps are conditional"; :330 |
| A1 | Static feeding organised is not treated. | OPEN, NEEDS A RUN | Named not done in COSMOS_BASE.md:303. Run owed: the interacting two-portion case, reading `w(z)`, the crossing and the share. |
| A2 | Black holes at their Hawking temperature give `T·S = Mc²/2`, already matter: no help. | OPEN, THE LEAD'S | Not on the note; its :334-335 leaves black holes unpriced. Question: add the review's `T·S = Mc²/2` finding to the note's header? |
| A3 | A diluting record plus a static portion reads `χ² = 8.63`, still dead on magnitude. | APPLIED | successor COSMOS_BASE.md:243 row B, `χ² = 8.665` at share `0.1864` |
| A4 | DR2 numbers match; the `−0.9` correlation is assumed. | APPLIED | :113 "correlation of `−0.9` ASSUMED" |
| A5 | The proposed DR3 stake is not freezable as written. | APPLIED | :3 "The DR3 stake is not freezable as written" |
| A5b | Its successor (COSMOS_BASE §9) leaves its bars as named blanks. | OPEN, THE LEAD'S | COSMOS_BASE.md:256 "Every bracketed bar is a named blank for the lead". Question: set `[4]` and `[2]` for the DR3 stake, or leave it unfrozen? |
| A6 | "3.6 dex" rests on the supernova quick-look; geometry alone allows a share near `0.1`. | OPEN, THE LEAD'S | :51 unqualified. Question: qualify the note's `3.6` dex as the supernova quick-look's, with geometry alone allowing a share near `0.1`? |

### TRACE_FRAME1_REVIEW.md — branch `stake/trace-frame1` (`e35ab3b5`)
Reviewed: `TRACE_FRAME1_STAKE.md` draft `578e0cab`; successor revision 2 `fca42cae`, not frozen (the freeze is the lead's; log ends BLOCKED with four questions). Verdict: FREEZE AFTER FIXES.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | No line tests the lead's theory; FK, FS carry no contact; reword L7. | APPLIED | stake/trace-frame1:TRACE_FRAME1_STAKE.md:26-28 "no count line carries a contact"; :459; a contact form left as the lead's question (LOG question 3) |
| M2 | The edge sits below the record and on the predicted value. | APPLIED | :276, :281 `R >= 29/14`; :258-259 disclosed; :505 L7-NOT-DRASTIC |
| M3 | Row 1: the mean is a member; the centring is not. | APPLIED | :188-189 rows 1, 1b |
| M4 | Rows 3, 4, 5, 7 apply two standards. | APPLIED | :182, :190-195 |
| M5 | Section 4.1's "derived" has three gaps; credit Jelassi, Arora. | APPLIED | :216-222 `96 P - 48`, invariance of domain; :526-527 |
| M6 | `delta <= 0.3` does not secure the underflow bound. | APPLIED | :346-347 `delta <= 0.16`, `e^(XLO + 2 Delta)` |
| M7 | TF4's plant cannot fire; TF0 letter (c). | APPLIED | :389-390 GWP5 form, letter (a) only |
| M8 | TF2 decides L1. | APPLIED | :377-378 "The referee is not held to `lib.rs` here; L1 reads that" |
| S1 | L4 and PL3 have no instrument. | APPLIED | :297 carried-bytes map; :483 |
| S2 | TF3's touched-bytes map has no plant; counting flag. | APPLIED | :297-298 `$tf_counting` |
| S3 | No branch for a short work count. | APPLIED | :453 COUNT-SHORT; :432 `1,536` |
| S4 | FK's gather cost invisible. | APPLIED | :84, :446, :504 |
| S5 | f64 factor and underflow terms. | APPLIED | :330 `2.0002 gamma_14`; :353 `1 + 2^-30` |
| S6 | L2 plant subtler than a head swap; L5's data dependence. | APPLIED | :479 PL2b |
| S7 | Credit Jozsa-Linden, Vidal; TF5's scope; TF5 out of K-GATE. | APPLIED | :234, :531-532; :402-403 |
| S8 | Comparators beside L4; numerics credits. | APPLIED | :441; :520-523 |
| S9 | `w`'s largest entry; `q_hh = 0`; unused witnesses. | APPLIED | :67-68; :37-51 witnesses with uses :56-62 |
| N1 | §5/§6 time order unauditable. | APPLIED | moot under M2's record edge (:258) |
| N2 | L2-VOID on a refused step. | APPLIED | :428 |
| N3 | Cite X2 by XG3 and XG4 only. | APPLIED | :263 |
| N4 | "Injective" depends on the space. | APPLIED | :197 "a copy of reach `p`"; no "injective" in the file |
| N5 | With a strict edge the stake predicts L7-NOT-DRASTIC. | APPLIED | :505 |

### Reviews named inside item-7 records — review texts NOT FOUND (all refs, `refs/bank/*`, every scratch folder searched by name); items as each record lists them
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| ABSORB1 U1 | The pair of damping scales in A2. | APPLIED | main:ABSORB1_STAKE.md:57 `D(15; 0.05) / D(15; 0.025)`; review text lost |
| ABSORB1 U2 | A branch for an undefined A2. | APPLIED | :58, :68-69 B4b; review text lost |
| ABSORB1 U3 | B5's wording. | APPLIED | :69; review text lost |
| DIAL1 U1 | The axis drive's direction depends on `Phi` and is not staked. | APPLIED | DIAL1_STAKE.md:36-37 "neither is staked"; review text lost |
| DIAL1 U2 | The drives weakened to the linear regime. | APPLIED | :38; review text lost |
| DIAL1 U3 | The swinging drive read by a fit over its phase. | APPLIED | :54 D3; review text lost |
| DIAL3 U1-U4 | F0's parenthesis, the plant's bar, B5's wording, the last paragraph's second sentence. | APPLIED (4 items) | DIAL3_STAKE.md:59, :36, :80, :89; review text lost |
| DBETA1 U1-U5 | Monotonicity, branches, reaches, the prediction's wording, plant P2 (the reviewer ran the instrument once at the staked inputs, disclosed). | APPLIED (5 items) | DBETA1_STAKE.md:4-8, :29, :127, :41/:110, :78, :121-123; review text lost |
| JOIN_INPUTS1 U1-U5 | Y5 values at printed digits (`1e-5`); V2, Y1, Y2, Y5 as instrument checks; interval digits; scope of "what it decides"; plants as tests of the test expressions. | APPLIED (5 items) | JOIN_INPUTS1_STAKE.md:44, :47-48, :53, :46, :58-59, :65-66; review text lost |
| JOIN_UNCERT1 U1-U4 | U3 against `0.505`; the fraction printed with its error; 15 % widths labelled placeholders and swept; Planck uncertainties enter. | APPLIED (4 items) | JOIN_UNCERT1_STAKE.md:48, :50, :23-24, :31, :51, :27; review text lost |
| NODES_READ1 U1-U3 | B5's wording; the last section's first paragraph; what `Gamma` is the rate of. | APPLIED (3 items) | NODES_READ1_STAKE.md:174, :180; review text lost |
| OFFSET1 U1-U2 | The side of the conjugation in P3; P5's bar derivation. | APPLIED (2 items) | OFFSET1_STAKE.md:66 "`U_{1/2} = A^-1 W A`", :69; review text lost |
| COLOUR1 U1 | The argument for K3's sum corrected. | APPLIED | COLOUR1_STAKE.md:33-41 paper result 3; review text lost |
| CROSSFACE1 U1 | External review (2026-09-07): Theorem 3 is false as an equality. | APPLIED | CROSSFACE1_RESULTS.md:56-89 correction, M-INEQUALITY-READ-AS-EQUALITY registered; review text lost |
| RUNG3 U1 | The review's completeness question: does probe data determine Ω? | APPLIED | RUNG3_RESULTS.md:9-25; its fork settled at OMEGA_LADDER.md:17-22 (`Identity.lean`, Moore quotient); review text lost |
| TOE_NULL1 U1 | External review's "hard-TOE already refuted" and its probability cut. | MOOT | Retracted by the reviewer, TOE_NULL1_RESULTS.md:3-8 |
| TOE_NULL1 U2 | The converged adjudication, points 1 to 5. | APPLIED | :12-30, adopted in the reviewer's wording; SELECTOR-1 posed |
| SELECTOR6 A1.1-A1.3 | Design review: I1 mechanism by the full family; T1's stasis pinned with both failure modes reported; A000001 three-legged pin. | APPLIED (3 items) | selector/SELECTOR6_PREREG.md:143-176; SELECTOR6_RESULTS.md:161, :20, :49-52 |
| SELECTOR6 A2.1-A2.2 | Design v2: the decided-rung rule; the criterion imported by proved extraction. | APPLIED (2 items) | SELECTOR6_PREREG.md:183-215; RESULTS:55-64, :254-256 |
| SELECTOR6 U1 | External reviewer: the primary's verdict sat in untracked files. | APPLIED | SELECTOR6_RESULTS.md:237-241, repaired at `deb0370` |

### Proposed fixes
F1. `conformance/omega/B2_BRIDGE_CORRESPONDENCE.md` on `origin/main`, line 32. Old: `g_S1R <= arctan(sqrt(3/32)) = 0.297129 rad < pi/4 = 0.785398 rad`. The single-beat gap is `Delta_g = pi/4 - arctan(sqrt(3/32)) = 0.488269 rad`` New: `g_S1R <= arctan(sqrt(3/32)) = 0.297123 rad < pi/4 = 0.785398 rad`. The single-beat gap is `Delta_g = pi/4 - arctan(sqrt(3/32)) = 0.488276 rad``. Evidence: `B2_BRIDGE_RUN.txt`:14 `g_max(T=16)=0.297123 rad | Delta_g(pi/4 - g_max)=0.488276 rad`; computed by this reader with `python3 -c` and `math`: `math.atan(math.sqrt(3/32)) = 0.29712251634710224`, `math.pi/4 - that = 0.48827564705034604`, `math.atan(math.sqrt(3/1024)) = 0.05407382246114283` (`g_S1R(512)`); they match RUN.txt:10 `g_th=0.29712252`, :12 `g_th=0.05407382`, :14 `g_max(T=16)=0.297123 rad | Delta_g(pi/4 - g_max)=0.488276 rad`.
F2. Same file, line 63. Old: `closing `Delta_g = 0.488269 rad`` New: `closing `Delta_g = 0.488276 rad``. Evidence: as F1.

### Amendment paragraphs (for OPEN, NEEDS AN AMENDMENT)
A1. `conformance/omega/B2_BRIDGE_STAKE.md` (frozen `33794853`), for X1: "Amendment 2, a correction of hand values, committed alone; no gate, bar, tolerance, line or branch changes, and every number below was already seen in `B2_BRIDGE_RUN.txt`. The stake's printed values of the derived coupling were hand-rounded wrongly in the fifth and sixth figures; the branches grade on the formulas `arctan(sqrt(3/(2T)))` and `pi/4 - g_max`, so no branch read changes. Corrected: line 102 and 187 and 123, `Delta_g = 0.488276 rad` (was `0.488269`) and `g_max = 0.297123 rad` (was `0.297129`); line 118, `g_S1R(16) = 0.297123`; line 119, `g_S1R(128) = 0.107833`, `C_max = 0.213999`; line 120, `g_S1R(512) = 0.054074`, `C_max = 0.107937`; line 121, `g_S1R(4096) = 0.019134`, `C_max = 0.038259`. The run's own values (`RUN.txt`:10, 14) are `0.29712252`, `0.10783326`, `0.05407382`, `0.01913430` and `0.488276`."

### Proposed changes to root documents and papers (exact text)
None from this slice.

### Not found
- Reviews claimed with no items listed and no text found: `BEAT_CYCLE1_STAKE.md`:3, `DIAL2_STAKE.md`:3, `MASS_PERIOD1_STAKE.md`:3, `RENT_CUT1_STAKE.md`:3 ("findings folded in"), `PERIOD_SPEEDS1_RESULTS.md`:3 ("reviewed once (clean)").
- Review texts lost but items listed in the record (ledgered above): ABSORB1, DIAL1, DIAL3, DBETA1, JOIN_INPUTS1, JOIN_UNCERT1, NODES_READ1, OFFSET1, COLOUR1, CROSSFACE1 (external, 2026-09-07), RUNG3, TOE_NULL1 (external).
- No review statement: `CELL_WIDTH1_STAKE/RESULTS`, `SELECTOR1_PREREG`, `SELECTOR3_*`, `SELECTOR_MAP`, `selector/SELECTOR5_*`; `SELECTOR4_RESULTS.md`:188 is a process lesson, not a review.
- Seen outside this slice, not ledgered: `engine/kernel/SPEC_B2X_REVIEW.md` (`21d05c6a`, on main; 8 MUST FIX, 13 SHOULD FIX), named in `BARRINGTON_KERNEL_LOG.md`:18.

## Part D: DRIFT-1, DRIFT-2, HELD-CHARGE-1, HELD-READS, READ-1, MOVING-READ-1

Labels F, A, P and U in this part are local to it.

### drift1_prefreeze/REVIEW_V2.md — main (`origin/main:conformance/omega/drift1_prefreeze/REVIEW_V2.md`)
Reviewed: `DRIFT1_STAKE_V2` (draft, not committed); successor `DRIFT1_STAKE.md`, FROZEN 2026-12-04 at c6f60d37, header line 3: "after one review round (`drift1_prefreeze/REVIEW_V2.md`, 11 blockers and 9 fixables applied)". Later records: `DRIFT1_AMEND1.md`, `DRIFT1_RULING1.md`, `DRIFT1_CODE_NOTES.md`, `DRIFT1_RESULTS_PART1.md`. Citations below are `origin/main:conformance/omega/<file>:<line>`. Verdict: 11 blockers, 9 fixables; no overall freeze verdict written.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| B1 | The drive scales the number `k_a`, so the lift must be fixed (symmetric zone, `j_a = 4` read under both lifts, packets off the edge, walker's `k_a` tied to the mode's). | APPLIED | DRIFT1_STAKE.md:13 "The drive is defined on the symmetric zone ... Those patterns are read under both lifts and decide no branch"; :142 "among the patterns with no component at `+-pi`"; :162 G-LIFT (b) "the lift in `(-pi, pi]` is a function of `k_a = 2 k_h` mod `2 pi`"; rulings section :264 item 5. |
| B2 | `D` has two definitions; define `D` as the drive part, `D_tot` the total, `n` from 1, P8's reading named. | APPLIED | DRIFT1_STAKE.md:51 "`D := D_tot - 3 N_c v(k)`, the drive part"; :88 "`sum_{n >= 1}`"; :105 "`D = 0` for S and R ... and `D_tot = 3 N_c`"; :194 P8 reads the exact `D_rev-odd`/`D_rev-even` with filter on `D_rev-even` (the lead's choice, rulings section :265 item 6). |
| B3 | "Pattern" and the `+` band are undefined, so the sign of `v` is not fixed. | APPLIED | DRIFT1_STAKE.md:39 "`u_+(k)` is the one whose group velocity is `+v(k)` ... The `-` pattern is the sign mirror"; plant 21 :238 convicted by G-PKT0. |
| B4 | `omega_0` and the `p_-` basis in the work are undefined. | APPLIED | DRIFT1_STAKE.md:60 "`omega_0 := omega(S_a(eps c_0) k)` ... `p_-` is the weight of the final state in the lower band of the beat at the drive value `lambda = eps c_0`". |
| B5 | C3c's speed-limit proof leans on an empirical survey; replace by the Lipschitz argument. | APPLIED | DRIFT1_STAKE.md:81 "`omega` is 1-Lipschitz in each angle ... hence `\|d_a omega\| <= 3` and `\|v_a\| <= 1`"; gate G-LIPS :178, plant 22. |
| B6 | `F_O^own` exists only on 12 orbits; use `C_O` on all orbits (bar 0.33) and `F_O^own` on 12 (bar 0.576). | APPLIED | DRIFT1_STAKE.md:189 P4 "`tau` against `C_O`"; :190 P4b "with `F_O^own`; `r_crit(12) = 0.576`". |
| B7 | Plant 18 (extra turn rounded) has no convicting check; add gate G-WK. | APPLIED | DRIFT1_STAKE.md:164 "G-WK ... Convicts plant 18"; :235 plant 18 row. No plant-run record at the staked sizes is on main (DRIFT1_RESULTS_PART1.md:3 lists the mode gates only; DRIFT1_CODE_NOTES.md:114 dev smoke convicted plants 1 to 12 only). |
| B8 | G-J's truncation is `4 h^4 c5`, so the bars have no margin, and the check path must not use T1's formula. | APPLIED | DRIFT1_STAKE.md:165 bars `1e-5` (c1) and `2e-5` (c2) with their derivation; :128 "The check path uses `group_velocity` ... and does not use T1's formula". The `\|c5\| <= 10` premise failed on the 12 edge rows (`\|c5\| = 1130`); DRIFT1_RULING1.md:21 moves G-J to `h = 0.003125` with the staked bars. |
| B9 | G-K's bar `1e-12` is below its own linear rounding sum. | APPLIED | DRIFT1_STAKE.md:167 "the bar is five times the linear sum" (`1e-11`). |
| B10 | The box has no margin for the driven curvature; G-WRAP bar too tight. | APPLIED | DRIFT1_STAKE.md:146 "`Lambda_1` ... includes the factor `(1 + eps)^2 <= 1.1025`"; :153 "G-WRAP requires the measured outside weight below `1e-9`"; reading of G-WRAP on a periodic box ruled at DRIFT1_RULING1.md:47-50. |
| B11 | G-FL's walker conjunct cannot fail; give the walker an ignored `FlavourDrive` argument or drop the conjunct and plant 17. | APPLIED | DRIFT1_STAKE.md:124 walker "takes an optional `FlavourDrive` argument that it must ignore"; :174 G-FL compares bit patterns with it present and absent; plant 17 :234. Plant 17's staked-size run is not in the record (as B7). |
| F1 | `sigma_k` values (0.102, 0.072) are `1/sqrt(Lambda N)`; correct to 0.0722, 0.0510 and say the run recomputes `sigma_tot`. | APPLIED | DRIFT1_STAKE.md:148 "`sigma_k = 0.0722`, `sigma_tot = 9.8` ... `sigma_k = 0.0510`"; "recomputes `sigma_tot`, and prints it". |
| F2 | `Lambda` names two things; split into `Lambda_1` and `Lambda_2`. | APPLIED | DRIFT1_STAKE.md:146 `Lambda_1`; :151 "`Lambda_2 := max \|nabla^2 v\|`". |
| F3 | Gate count and read count are wrong (17 vs 18; 972 vs 1,944). | APPLIED | DRIFT1_STAKE.md:256 "Gates 21 checks (G-A, ... G-LIPS)"; :254 "1,944 closed-form reads". |
| F4 | `Walk3` starts only from the centre delta; say so. | APPLIED | DRIFT1_STAKE.md:161 "both started from the centre delta (which exercises every `k`)". |
| F5 | G-LIM over all modes divides by zero at cone modes; use `group_velocity` and skip them. | APPLIED | DRIFT1_STAKE.md:172 "computed by `group_velocity` of `beat_driven` (cone modes ... are skipped)". |
| F6 | P3's "on some axis" is vacuous by T4; say it is each member's axis anisotropy. | APPLIED | DRIFT1_STAKE.md:136 "(by C4 this is the spread over the orbit's members for one drive axis, and it does not depend on `a`)". |
| F7 | T6's swing formula holds for S only; R has an `eps^3` term. | APPLIED | DRIFT1_STAKE.md:100 "For R the `n = 3` term `(eps^3/6) <c^3> k_a^3 d_a^3 omega` is present". |
| F8 | R's reversal condition should read "not a multiple of `pi`". | APPLIED | DRIFT1_STAKE.md:47 "unless `psi` is a multiple of `pi`". |
| F9 | Mention the smallest `\|c1\|` (0.016510) in "Drift to read". | APPLIED | DRIFT1_STAKE.md:154 "as small as the slowest along-axis speed of the period-6 class, `0.016510` ... `0.4` cells, `8e5` bars". |

### drift2_prefreeze/REVIEW_V1.md — main (`origin/main:conformance/omega/drift2_prefreeze/REVIEW_V1.md`)
Reviewed: `drift2_prefreeze/DRIFT2_STAKE_V1.md` (sections 0 to 12) and `DRIFT2_STAKE_V2.md` (sections 13 to 20), drafts on main; successor `DRIFT2_STAKE.md`, FROZEN 2026-12-04 at 422e7575, header line 3: "every finding applied in one pass (B1 to B5, F1 to F9, N1 to N7 ..., and the two parts on sections 13 to 20)". Later records: `DRIFT2_AMEND1..5.md`, `DRIFT2_RULINGS_DRAFT.md`, `DRIFT2_RULINGS_2026-12-07.md`, `DRIFT2_RESULTS*.md`. The branches `omega/drift2-amend`, `omega/drift2-line`, `omega/drift2-slab` hold instrument code only (two commits each, no conformance file). Citations are `origin/main:conformance/omega/<file>:<line>`. Verdict: V1 part: 5 blocking, 9 fix, 7 notes, "A9 FALSE as a conclusion"; V2 part: 2 blocking, 6 fix, 5 bench notes; second pass: 1 blocking, 6 fix.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| B1 | A9 is false as a statement about a region with longer hops or more ticks: a spin-flip wall rule makes such a region an exact bijection with front `m` inside; delete "closes branch (iv)" and add the slab arms. | APPLIED | DRIFT2_STAKE.md:87 A9 "A region of longer hops or more ticks is a bijection when the wall moves the clashing amplitudes of one sector into the holes of the other"; :18 section 0 item 4; :42 S2 and S2T defined; :90 A9a; :168 G-FLUX "This second half tests the naive implementation only". "closes branch (iv)" and the A9 corollary are gone (grep: no hit). |
| B2 | G-AX, B2 and G-O1 compare `v_a` with `1 + lambda g'` where the folded band has the other sign; the gate would be red on correct code. | APPLIED | DRIFT2_STAKE.md:156 G-AX "equals `s (1 + lambda g'(k_a))` with `s = +1` if `E mod 2 pi` lies in `(0, pi)`"; :100 B2 "the slope of the unfolded quasi-energy ... not the folded velocity"; :185 G-O1 "the sign follows the fold as in G-AX"; plant 40 :222. Mode gates green (DRIFT2_RESULTS_MODES.md:3). |
| B3 | G-RK compares infinite-row taps with the ring kernel, red on correct code; build K_R from ring taps. | APPLIED | DRIFT2_STAKE.md:164 G-RK "K_R built from the ring taps (`kernel_taps(beta, R, L)`) at `R = L/2`"; plant 39 :221. Line gates green after amendment 3 (DRIFT2_RESULTS_LINE.md:3). |
| B4 | P9's window misses by arithmetic (`max \|sin omega v_a\| = 0.3947`); restate to `[0.088, 0.096]` and stop citing P9 for X-NONE. | APPLIED | DRIFT2_STAKE.md:241 P9 "`[0.088, 0.096]` on lattice 32 and in `[0.083, 0.092]` on lattice 16 ... X-NONE is decided by A3 and does not cite P9"; read 0.092932 and 0.088289 (DRIFT2_RESULTS_MODES.md:12, HIT at both lattices). |
| B5 | The closing of "what each branch opens" claims more than A7 and A9 give; a faster region is a legitimate local unitary. | APPLIED | DRIFT2_STAKE.md:274 "CUT-SAME closes the question for a regrouping of the frame. A region that takes `m` frames per outside frame ... is a legitimate local unitary". |
| F1 | Section 0, A8 and the branch text aim at "no exact rescale" when the question is the speed limit: state hard fronts in steps of 1/6, the soft cone of G, and add a zone-sup read. | APPLIED | DRIFT2_STAKE.md:15 item 1 "moves in steps of 1/6"; item 3 soft-cone tails; :56 A1 clause (iii) "not the exponential of a generator"; :107 B9 zone sup; :140 zone-sup read; line SUP. Line SUP read B0 on rounding-size excesses (`1e-11` relative) with no rounding allowance in the staked bar (DRIFT2_RESULTS_MODES.md:15, Q25); the session's fixed rule keeps SUP "not read" (DRIFT2_RULINGS_2026-12-07.md:9). |
| F2 | A7's "U unchanged" holds for a cut at the same offset only; an offset is a conjugate map; regions on a different cut need an interface. | APPLIED | DRIFT2_STAKE.md:83 A7 "An offset gives a conjugate map `U_o = V^{-1} U V` ... a region on a different cut or offset needs an interface"; :178 G-CUT "for an offset `max \|omega_off - omega\| < 1e-13` ... `max \|U_off - U\|` is printed and is not a bar". |
| F3 | G-RED's plane-wave comparison cannot convict plant 10; add a delta-start comparison. | APPLIED | DRIFT2_STAKE.md:153 G-RED (b) "`Walker` at `64^3` from the delta start ... against the mean of the 4096 line runs"; plant 10 :200. |
| F4 | G-C1's bar growth covers flat only; state it per kind (rect `2R`, Fejer `R`). | APPLIED | DRIFT2_STAKE.md:157 G-C1 "rect, `\|g'(pi)\| = 2R` ... bars `1.6e-4` and `3.2e-4` at `R = 8`; fej, `\|g'(pi)\| = R` ... `8e-5` and `1.6e-4`". |
| F5 | Line F fires B0 on N and G as worded; exclude them and add the slab arms. | APPLIED | DRIFT2_STAKE.md:252 Line F "For N and G the hard front is not a branch ... For the slab arms see line S-FRONT". |
| F6 | P1 is decided by G-UNI and one-sided in its window; move it to Part B with the series as a check, or narrow the window. | APPLIED | DRIFT2_STAKE.md:106 B8 "(was P1)" with check G-P1 window `[1 - 13.5 lambda^2, 1 - 7.5 lambda^2]`; :233 "P1 Moved to B8"; :166 G-P1. |
| F7 | P5's evenness argument uses the wrong symmetry; restate P5 from the root table and require a floor on `R_x`. | APPLIED | DRIFT2_STAKE.md:237 P5 "for every run with `R_x >= 1e-4`, the retrace verdict ... equals the root table's verdict"; :143 floor `R_x >= 1e-4`. The sentence's symmetry identity was itself a slip, corrected before any run in DRIFT2_AMEND1.md:314-320 (REVIEW_AMEND1 B9). The review's held-grid fractions (65 to 71 %) were carried as owed checks; the run's root table reads 0.42 to 0.43 per axis (DRIFT2_RESULTS.md:58). Line RT read RT-OFF (B0): 42 of 90 verdicts differ, `\|v_refl\|/\|v_inc\| = 0.9980` to `0.9990` where the table has 1 (DRIFT2_RESULTS_LINE.md:29). |
| F8 | P4 converts a time ramp to a space ramp by crossing time; use the momentum gap `Delta k` per pair. | APPLIED | DRIFT2_STAKE.md:236 P4 "take `Delta k = \|k_a - k_a''\|` per cell from the root table ... `w* = 2 sqrt(10)/Delta k`"; read R-FAST (DRIFT2_RESULTS_LINE.md:27). |
| F9 | P6, P7, P8 are decided by Part A; label them checks, add L, E, M to the decided sentence, and fix A6's "the solution of `phi(k') = k`". | APPLIED | DRIFT2_STAKE.md:238-240 "(check)" on P6, P7, P8; :249 "Lines F, CUT, O, Q, WH, SUP, L, E and M are decided by Part A"; :80 A6 "the other roots of `omega(phi(k')) = omega` are the reflected and the aliased modes". |
| N1 | P2's count ignores the four-times-heavier `z = 2` turns (effective 168); T-BOUNDED cannot occur. | APPLIED | DRIFT2_STAKE.md:234 P2 "the effective count is `84 + 21 x 4 = 168`"; :259 Line T "(A tail below `1e-12` ... cannot occur ... it is B0.)". |
| N2 | P3's first-order equality of `R_x` and `R_t` is not derived; keep it as a bet. | APPLIED | DRIFT2_STAKE.md:235 P3 "This is a bet ... the first-order equality of `R_x` and `R_t` is not derived". Read W-OFF (DRIFT2_RESULTS_LINE.md:28). |
| N3 | G-LIPS-R must use the analytic derivative; finite-difference noise exceeds the bar. | APPLIED | DRIFT2_STAKE.md:162 G-LIPS-R "the derivative analytic (`omega_jets`); a finite difference at step `1e-6` has noise `1e-10` ... and is not used". |
| N4 | Plant 12's check tests a standalone naive shift; plants 6 and 10 are not convicted as written. | APPLIED | DRIFT2_STAKE.md:202 plant 12 "(a bug, not evidence about any bijection)"; plants 6, 39 by G-RK ring taps :196, :221; plant 10 by G-RED (b) :200. |
| N5 | A1 reads "at most `N R_a`"; the bound is attained for generic on-site operations. | APPLIED | DRIFT2_STAKE.md:56 A1 "has radius at most `N R_a` ... The bound is attained for the generic on-site operations". |
| N6 | G-EDGE's qualifying set must be non-empty. | APPLIED | DRIFT2_STAKE.md:158 G-EDGE "The count of qualifying modes is printed and must be above zero"; plant 41 :223. |
| N7 | The walker's extra turn acts within one sublattice parity; A8's `q` sites per half-cell is the D_m device with a finer ruler. | APPLIED | DRIFT2_STAKE.md:296 section 12 item 1 "the extra turn acts within one sublattice parity"; :85 A8 "it is the device of D_m with a finer ruler". |
| V2-B1 | G-WEYL's bar assumes an `O(kappa^2)` correction; the correction is first order in `eps`; derive it. | APPLIED | DRIFT2_STAKE.md:349 A11 derives `R(0) = eps^2 v_a^2 (1 - v_a^2)/4 (1 - 2 v_a^2 eps + O(eps^2))`; :385 G-WEYL bar `2.6 v_a^2 eps + 5 kappa^2`. G-WEYL green (DRIFT2_AMEND4.md:11, DRIFT2_RESULTS.md:14). |
| V2-B2 | P14's floor and "agree up to 0.1" are not what the two models do; restate by the position and depth of the first minimum. | APPLIED | DRIFT2_STAKE.md:455 "Reading rule at a dip ... by the position `x_min` and the depth `rho_min`"; :457 P14 restated with windows from the review's exact-chirp run. Read: P14 NOT MET, (iii) holds, (i) and (ii) do not (DRIFT2_RESULTS_RAMP.md:11-13). |
| V2-F1 | A10 is true; narrow the sentence: spin and velocity reverse, not momentum; do not carry it to a spatial wall. | APPLIED | DRIFT2_STAKE.md:347 A10 "its spin and its velocity are both reversed ... This is a statement about the time wall only". |
| V2-F2 | A11 is true at first order; the 113x is the distance between regimes; say A11 does not constrain the held patterns. | APPLIED | DRIFT2_STAKE.md:349 "The 113 is the distance between the two regimes, not an inconsistency; A11 does not constrain the held patterns". |
| V2-F3 | G-RAMP1's absolute bar passes every tail point; give it a bar from the second-order term, and fix the non-integer `tau` and T = 3 against 6 statements. | APPLIED | DRIFT2_STAKE.md:382 G-RAMP1 amplitude residual `1.3 M2 eps^2/2`; :337 grid "Integer `tau` only"; :339 sampling; :355 "At integer `tau` the `T = 3` and `T = 6` curves are the same function of `tau`". The kept `12 eps` clause went red on correct code (DRIFT2_RULINGS_DRAFT.md Q2) and DRIFT2_AMEND4.md:34-39 replaced its bar by `max(12 eps, 1.3 M2 eps/(\|A\| \|F\|))`. |
| V2-F4 | A13 is right; say `rho_n = Z_1/Z_2`, the identification is an assumption, cite Morgenthaler as treating time-varying velocity; check plant 24's number once code exists. | APPLIED | DRIFT2_STAKE.md:367 A13 "In the nonmagnetic text `rho_n = n_2/n_1 = Z_1/Z_2` ... identifying the two is an assumption"; Morgenthaler cited "treats time-varying velocity ... the sudden-change matching is derived here"; plants 21 to 28 and 75 convicted (DRIFT2_RESULTS_RAMP.md:4). |
| V2-F5 | Dictionary labels: "time wall conserves `k`" and "light-speed pattern, zero reflection" are A for the film; `eps = dv/v` is itself an identification. | APPLIED | DRIFT2_STAKE.md:441 "A for the film"; :443 "A: zero reflection is a theorem in each model ... that they are the same statement is the assumption"; :439 strength "A: ... In the walk `eps` multiplies a momentum". |
| V2-F6 | The textbook model needs its regime sentence in A13 and section 17. | APPLIED | DRIFT2_STAKE.md:367 "Uniform non-dispersive nonmagnetic medium"; :427 "What the textbook model is ... the textbook model is the walk's counterpart, not a model of the film". |
| N-V2-1 | Attribute the news report's fingerprint, write "the textbook model's `delta^2/4`", mark the indices `n` illustrative. | APPLIED | DRIFT2_STAKE.md:424 "(the news report's statement, not a test of the ramp law)"; :461 "the textbook model's `delta^2/4`"; :446 "illustrative, chosen here, not from the report". |
| N-V2-2 | Reachability is arithmetic on the report's figures; the branches outside are well defined. | MOOT | No change asked; the reachable range stands at DRIFT2_STAKE.md:448. |
| N-V2-3 | P10's collapse holds away from the dip, not at the zero. | APPLIED | DRIFT2_STAKE.md:406 P10 "at a first-order zero the spread is absolute". |
| N-V2-4 | Plant 27's note is fine as written. | MOOT | No change asked; plant 27 :400. |
| N-V2-5 | The cost section lists no run above mode level; fine. | MOOT | No change asked. |
| S-B1 | G-CONT's bar is mis-computed (6e-4 against a true deviation 1.2e-3); use `Omega^2/12` with margin. | APPLIED | DRIFT2_STAKE.md:383 G-CONT "with margin 1.3 the bars are `1.6e-3` at `kappa = 0.02` and `6.2e-3` at `0.04`". The deep ERF tail (both sides below rounding) later needed a derived rounding allowance, DRIFT2_AMEND4.md:23-27. |
| S-F1 | P11's fit sentence is garbled; the LIN zeros need an absolute bar `(c eps)^2`. | APPLIED | DRIFT2_STAKE.md:407 P11 "Fits: ... three ways ... the smallest rms residual names the form"; "read to `rho <= (0.57 eps)^2`". |
| S-F2 | P10 does not hold at the zeros; use an absolute bar there. | APPLIED | DRIFT2_STAKE.md:406 "LIN `x = 1/2, 1, ...` at most `0.325 eps^2`, SIN2 `x = 3/4, 5/4` at most `0.11 eps^2`". |
| S-F3 | P13 and P12's first half are decided; the one bet is the lattice-regime non-correlation. | APPLIED | DRIFT2_STAKE.md:408 P12 "(check, first half) ... (the one bet)"; :409 P13 "(check)". |
| S-F4 | The 7 fs full-duration conversion is wrong (0.43 for LIN, 0.32 for SIN2); state which M2 is staked. | APPLIED | DRIFT2_STAKE.md:438 "as a full LIN duration `x_{10-90} = 0.8 x 0.54 = 0.43`; as a full SIN2 duration `x_{10-90} = 0.590 x 0.54 = 0.32`"; :448 "The staked textbook uses the exact-chirp M2". |
| S-F5 | G-WEYL and G-CONT red on correct code, G-RAMP1 near vacuous, plant 26 needs the fixed G-WEYL bar. | APPLIED | Same text as V2-B1, S-B1, V2-F3; plant 26 :399 "G-WEYL (bar `2.6 v_a^2 eps + 5 kappa^2`)". |
| S-F6 | Verdicts on A10 to A13 and P14 as in the first pass. | MOOT | A summary of V2-F1 to V2-F4 and V2-B2; no separate change. |

### drift2_prefreeze/REVIEW_AMEND1.md — main (`origin/main:conformance/omega/drift2_prefreeze/REVIEW_AMEND1.md`)
Reviewed: `drift2_prefreeze/DRIFT2_AMEND1_V1.md` (draft, on main); successor `DRIFT2_AMEND1.md`, FROZEN 2026-12-04 at 9a986236, header line 3: "every finding applied in one pass". Later records: `DRIFT2_AMEND3.md` (gate repairs), `DRIFT2_RULINGS_DRAFT.md` Q18 to Q26, `DRIFT2_RESULTS.md`. Citations are `origin/main:conformance/omega/<file>:<line>`. Verdict: "The echo and stasis theorems are true ... The draft cannot be frozen as written": 9 blocking, 9 fix, 6 notes.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| B1 | "Touch weight exactly 0.0" at boundary starts is red on correct code (rounding dust walks into the wall); bar it at `(60 n x 2.2e-16)^2`, keep exact zero only for the control and deep starts. | APPLIED | DRIFT2_AMEND1.md:106 G-ECHO-TOUCH (c) "the summed real touch weight is at most `(60 n x 2.2e-16)^2`"; :109 G-M0 boundary starts barred the same way; :15 "the touch weight at the boundary is a rounding quantity, not zero". The kept exact zero in G-ECHO-CONTROL then contradicted the amendment's own touch definition (outside components are touched, G-ECHO-TOUCH (e)); DRIFT2_AMEND3.md A3-2 moved that clause to the slab-site weight for the delta starts; its packet part is red and the echo set is B0 (DRIFT2_RESULTS.md:42). |
| B2 | G-M0 on packet starts: a packet is not compactly supported; bar `bar(t) + 2 sqrt(w_nc)`. | APPLIED | DRIFT2_AMEND1.md:109 "`\|\|U_0^t psi - psi\|\| <= bar(t) + 2 sqrt(w_nc)` with `w_nc` the weight of the packet outside the core, printed"; :76 E3 (c). G-M0 did not finish at the staked size (DRIFT2_RESULTS.md:17, :68; Q22). |
| B3 | PE4's core-weight check fails on the packet's frozen floor; compare with the tick-0 value. | APPLIED | DRIFT2_AMEND1.md:132 "The core weight at each read equals its value at tick 0 to `2 x 30 T x 2.2e-16 x sqrt(core weight at tick 0) + (30 T x 2.2e-16)^2`". |
| B4 | G-ECHO-ORDER is not a theorem for a packet wider than the window; restrict to delta starts. | APPLIED | DRIFT2_AMEND1.md:108 "For the delta starts only ... For a packet wider than the window these are not theorems ... and are not gated". |
| B5 | PE1's window is on the wrong quantity (`nu`); use `q_mu` with `mu` the outside weight only, window `[1/2, 2]`, and disclose the anchors. | APPLIED | DRIFT2_AMEND1.md:123 PE1 "`q_mu(n, o) = (1 - F_line) / (2 mu - mu^2)` ... `q_mu` lies in `[1/2, 2]`"; disclosure :325 "PE1's `q_mu` range `0.84` to `1.27` at 34 points". |
| B6 | Plant 56 (tick order swapped) is not convicted by G-U2-SAME's deep starts. | APPLIED | DRIFT2_AMEND1.md:102 G-U2-SAME adds "a delta start two cells from the left wall (cell 802 ...). Convicts plants 56 (by the near-wall start)"; :154 plant 56 names G-REV-UNI (c) as well. |
| B7 | S6's `Theta Pi [U] = U` holds for every two-band walk and does not reverse time; label line SYM a check and add a random-SU(2) control. | APPLIED | DRIFT2_AMEND1.md:256 S6 "It does not reverse the walk ... It holds for every two-component walk whose symbol has determinant one"; :276 G-SYM-CPT "the control: a random `SU(2)` field passes the same test"; :281 "SYM-CHECK (a check, decided by Part A)". |
| B8 | Stake what is real: the band's 24 symmetries, the `C_s` identity, both readings of `C` tabled, a non-palindrome plant, `U_{--}` list fixed, `D_spec` over 24. | APPLIED | DRIFT2_AMEND1.md:283 SYM-A (24 against 12); :262 S8 with proof; :288 SYM-C; :228 related beats, the `U_{--}` list matches its words; :237 `D_spec24`; :167 plant 69 (non-palindrome frame). Read: SYM-24, C-SPLIT (DRIFT2_RESULTS.md:48-50); SYM-RV read RV-FIXED-V against the prediction because S8's `F_0` conjugation is one of `Vset`'s re-cuts (DRIFT2_RESULTS.md:51, Q26). |
| B9 | The frozen stake's P5 sentence states a false identity; correct it before any run. | APPLIED | DRIFT2_AMEND1.md:314-320 section 11 "It is a transcription slip ... `omega(-k_a, k_b, k_c) = omega(-k_a, -k_b, -k_c) = omega(-k)`"; :253 S5 proves the zero set. |
| F1 | E2 (c): define `psi_in` by a site cut; the bound on `omega_r` is `eps_cut / w_r`, not `4 eps_cut`. | APPLIED | DRIFT2_AMEND1.md:66 "`0 <= omega_r - 1 <= eps_cut / w_r(psi_0)`"; :105 G-ECHO-EXACT carries it. |
| F2 | Touch weight has two meanings; name `w^real` and `w^free`. | APPLIED | DRIFT2_AMEND1.md:42 "`w_t^real` ... `w_t^free` ... Both are zero on the plain sub-steps of `W_full`"; :70 E2' uses `w_t^free`. |
| F3 | PE1's bound has a stray factor 2. | APPLIED | DRIFT2_AMEND1.md:123 "E2' bounds `q_mu` above by `d_hat^2 / (2 mu - mu^2)`". |
| F4 | The kick on the delta acts on a whole plane; compare line by line; E5b's bound is `2B + 3B^2`. | APPLIED | DRIFT2_AMEND1.md:113 G-ECHO-KICK "line by line ... `\|F_K - \|a_0 + b\|^2\| <= 2 B + 3 B^2`"; :95-96 E5b. The bound had no rounding term; DRIFT2_AMEND3.md A3-3 adds `bar(n)` (Q20). |
| F5 | E3 carries two proofs; delete one; drop G-M0's untestable "grows faster" clause. | APPLIED | DRIFT2_AMEND1.md:77 single `*Proof.*` for E3; the "faster than the sub-step count" clause is absent (grep: no hit). |
| F6 | PE4: the bound-state share is not the only blind part (dwell, tails, channels); stake the late read named for dwell. | APPLIED | DRIFT2_AMEND1.md:134-136 blind parts (i) and (ii) and lines FROZEN-MIRROR, FROZEN-DWELL (DWELL-GEOMETRIC, DWELL-SLOWER, DWELL-HELD), FROZEN-CORE; :133 "whatever the number of left-moving roots". Branch names differ from the reviewer's FROZEN-BOUND/SLOW; the content is carried. |
| F7 | T-1MINUSQ: state the reversed share as `1 - F(15 - p)` with a derived bar; no single pattern is a third. | APPLIED | DRIFT2_AMEND1.md:307 T-REV; :312 T-CHECK "`<= 1e-12` ... where either side is a Richardson read ... the bar is `4e-6` ... no single pattern is a third: 0 of 108". Read T-CHECK-MET (DRIFT2_RESULTS.md:52). |
| F8 | Smaller plant and gate fixes: plant 58 direct check, plant 60 inside-weight floor, plant 53 margin-6 right start, plant 64's matrices, plant 65/67 labels, plant 52's row, G-ECHO-CONTROL delta-only and `w_ext = 0` red. | APPLIED | DRIFT2_AMEND1.md:156 plant 58 "G-ECHO-TOUCH (e)"; :111 and :158 "inside weight of at least `0.01`"; :109, :151 site 2873; :162 "`(+sigma_x, +sigma_y, -sigma_z)`"; :163 "(S7)", :165 "(S2)"; :150 plant 52 names G-ECHO-KICK only; :107 "for the delta start only ... (read; `w_ext = 0` is red)". |
| F9 | Housekeeping: move the assumptions into section 9, list G-CORE-CLOSED and G-A6-REV, say which "exactly". | APPLIED | DRIFT2_AMEND1.md:206 "## 9. Not decided from the code, and assumed"; :201 gate list includes `G-CORE-CLOSED`; :15 "to the rounding bar of the gate". |
| N1 | The fixed space of `U_0` in the layer has dimension 12; add the count as a read. | APPLIED | DRIFT2_AMEND1.md:78 "A read, not a theorem"; :110 G-CORE-CLOSED (c) "The dimension of the fixed space of `U_0` in the layer block (a read, printed)". |
| N2 | E4's `m = 2` opposite-band roots are missing from the stake's A6 and P17; the reviewer called it the lead's to rule. | APPLIED | DRIFT2_AMEND1.md:83 "Addition to the stake's A6 and P17 ... adds the read R-OPP ... P17's statement is read as the same-band part only, and that is recorded, not a B0". No separate ruling is recorded; the frozen amendment carries the rule. R-OPP is unread (echo set B0; for S2T, Q11 found no same-band root on two axes). |
| N3 | PE2 stays a bet; disclose the three anchors. | APPLIED | DRIFT2_AMEND1.md:126 PE2 "the window is a bet and not a bound; the review's three packets gave reflected weights `0.86`, `0.13` ... `0.07`". |
| N4 | The rounding bars held on the reviewer's walker. | MOOT | No change asked. |
| N5 | G-ECHO-TOUCH (d) with transverse-summed `d_hat` is valid. | MOOT | No change asked; :70 states it. |
| N6 | No staked point coincides with the earlier review's points. | MOOT | No change asked; disclosure :322-333. |

### drift2_prefreeze/AMEND2_REVIEW.md — main (`origin/main:conformance/omega/drift2_prefreeze/AMEND2_REVIEW.md`, committed alone at 44a03a1a)
Reviewed: the amendment 2 draft "md5 fc6f6615..., 370 lines" (not committed anywhere: `DRIFT2_AMEND2_DRAFT_prereview.md` named in the amendment's header is on no ref); successor `DRIFT2_AMEND2.md`, FROZEN 2026-12-06 at eb95c2a2. This file is the full review: the verdict, the PASS list and findings 1 to 15, with the W0 ruling written into finding 5(d) (the commit says "with the W0 ruling appended"; the pre-ruling wording of 5(d) is not on main). The review's scripts (`open2/drift_a2_review/`) are lost. Citations are `origin/main:conformance/omega/<file>:<line>`. Verdict: "freeze after these fixes", findings 1 to 7 must be applied, 8 to 15 small.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | Plant 28 is not convicted by G-TEXT's sudden value (invariant under `rho -> 1/rho`); add G-SHIFT (d), move plant 28 to it by ruling, drop "read at +0.4 as well", add the bench-item-3 sentence. | APPLIED | DRIFT2_AMEND2.md:118 G-SHIFT (d); :122 plant 28 convicted by (d); :125-130 "Ruled by the lead on 2026-12-06 ... The earlier draft's line ... is dropped"; :87 bench item 3 sentence. The owed check (how the running instrument coded plant 28, :132) is answered in DRIFT2_RULINGS_DRAFT.md Q5 (the instrument's unstaked index-ratio clause convicted it). Plants 21 to 28 and 75 convicted under G-SHIFT (DRIFT2_RESULTS_RAMP.md:4). |
| 2 | G-SHIFT and G-TRAIN-S2T have no plant; plant 72 duplicates amendment 1's plant 56. | APPLIED | DRIFT2_AMEND2.md:123 plant 75; plant 72 replaced by the driven-beat on-tick "Amendment 1's plant 56 ... is not re-counted here" (section 8 (c), TS1 bullet). |
| 3 | Line TRAIN lets a bench read stronger than it is; reword TRAIN-ABOVE-HALF, delete "bench proposal", fix 8(d), say SU(2) against SU(1,1). | APPLIED | DRIFT2_AMEND2.md:337 "'Differ in kind' means SU(2) against SU(1,1)"; :365 TRAIN-ABOVE-HALF "the dictionary's ... row fails for trains ... The only bench that reads the walk's side is a platform that implements the walk"; 8(d) "The line reads the textbook's growth. It tests the line's loss and dispersion against T-TRAIN (ii), not the walk"; "bench proposal" absent (grep: no hit). |
| 4 | TRAIN has no prediction and the tuned spacing is both printed and read; decide it and stake from `N_half`; disclose the surrogate. | APPLIED | DRIFT2_AMEND2.md:320 "Tuned ... the decisive spacing for line TRAIN"; :370 PB2 with `N_half`; :446-447 disclosure of `train2.py`. |
| 5a | A polarisation flip at the block's edges is not `slab_perm`'s rule; the wall-rule and `U_{-1}` rows need a component-selective reroute. | APPLIED | DRIFT2_AMEND2.md:233, :248 "a polarisation-selective reroute of one component at one site per wall per sub-step (not a flip of the site) \| unbuilt; A"; the `m = -1` rows (section 7 tables) "component-selective mirror ... realisation owed". |
| 5b | The bench-strength drive is not a change of waveplate settings; it is the nonlocal N family. | APPLIED | DRIFT2_AMEND2.md:250 time-wall row "On a discrete-site lattice that is the full sinc row, so it is nonlocal ... It is not a change of waveplate settings. \| A". |
| 5c | The S2 block needs a 4-unit hop for the size-2 sub-step; the displacer order is 1, 1, 2, 1, 1. | APPLIED | DRIFT2_AMEND2.md:246-247, :278, :289-290. |
| 5d | W0 ruling: flip on the origin sites before the hop; W0 matches the rule only on the reassigned states; plant 74 the drafted placement; delete the decomposition sentence. | APPLIED | DRIFT2_AMEND2.md:191 definition "**Before** each sub-step's line-axis shift ... on the `z` sites ... from which the stake's S2 rule moves its states"; :195 "the flip also turns the unmoved component ... so `W0` is **not** `slab_perm`'s wall rule"; :216 plant 74; "no decomposition of S2's reflection into 'walls' and 'hop' is claimed" (section 7, W0 reads). |
| 6 | PB1: record the calibration sign (positive), PB1 at +0.1 is P14's read scored once, BENCH reads its six frozen strengths. | APPLIED | DRIFT2_AMEND2.md:99 "*Calibration sign, recorded.*"; :97 "scored once, under P14"; :89 "Line BENCH reads exactly its six frozen strengths". |
| 7 | The S2 train cannot carry G-TRAIN (b); read (a) and (d) only, tuned spacing, no first-order claim, toggle grid stated. | APPLIED | DRIFT2_AMEND2.md:383 "only G-TRAIN (a) and (d) are read on S2"; same bullet list: tuned spacing, "no first-order claim"; "Their grid is spacing × `N` × pattern". |
| 8 | Procedure: record the ruling on the paper's figures, "before any read of the run", list what was seen, update the header. | APPLIED | DRIFT2_AMEND2.md:39 "Ruling recorded (stake section 19) ... Ruled by the lead on 2026-12-06"; :5 "nothing of it has been seen, gate output included"; header :1 "bench targets 4 and 5" and reads SHIFT, W0 (:12-16). |
| 9 | The rounded spacings move the anchors; print the phasor anchor at the rounded `Delta`. | APPLIED | DRIFT2_AMEND2.md:329 "These are ideal values only ... the instrument prints the phasor anchor at the rounded `Delta`. At `T = 52.36`, `Delta = 9`, the anchor is `1, 3.1, 3.9, 2.2`". |
| 10 | G-TRAIN wording and bars: first boundary at `t = 0`, compare amplitudes, restrict (c) to `N <= 8`, name plant 71's conviction point. | APPLIED | DRIFT2_AMEND2.md:354-356 G-TRAIN (a) to (c); :362 plant 71 "The named conviction point is the tuned spacing at `\|eps\| >= 0.4`, M1, `N = 8`". |
| 11 | G-SHIFT: unwrap the phase beat by beat; "to first order" for the `v_a^2` relation. | APPLIED | DRIFT2_AMEND2.md:115 "The phase is unwrapped beat by beat"; :112 "**to first order** ... At `eps = 0.6`, `v_a^2 = 0.36` it is `0.250` against the first-order `0.216`". |
| 12 | Print both film `x` values and say which is used; narrow the Lean scope wording. | APPLIED | DRIFT2_AMEND2.md:55-59 "`0.51–0.54`, digitised from Fig 3a; `0.47`, converted ... Section 5 uses `0.47`"; :174-176 "proves the support bijection for the `z = 1` sub-step only"; :175 "`slab_front_twice` is a support bound". |
| 13 | Section 7 reach: one transverse momentum per configuration, wide arrays, "just beyond the 100 steps", "no femtosecond switch". | APPLIED | DRIFT2_AMEND2.md:184-185; :297 "just beyond the 100 steps"; :218 "No platform needs a femtosecond switch". |
| 14 | Item-6 scan: no frozen line edited apart from flagged corrections; finding 1 needs a ruling. | MOOT | No change asked beyond finding 1, which is ruled (row 1). |
| 15 | SHIFT beside the paper: keep "no bar", state the range is FWHM-edge arithmetic. | APPLIED | DRIFT2_AMEND2.md:134 "This is arithmetic on the filter's FWHM edges, not the paper's figure ... It has no bar, no branch and no line". |

### held_charge_prefreeze/REVIEW_V2.md — main (`origin/main:conformance/omega/held_charge_prefreeze/REVIEW_V2.md`)
Reviewed: `HELD_CHARGE1_STAKE_V2` (draft, not committed); successor `HELD_CHARGE1_STAKE.md`, FROZEN 2026-12-04, header line 3: "One review round (`held_charge_prefreeze/REVIEW_V2.md`: 8 blockers, 9 fixables, all applied)". Later records: `HELD_CHARGE1_AMEND1.md`, `HELD_CHARGE1_CODE_NOTES.md`, `HELD_CHARGE1_RESULTS.md`. Citations are `origin/main:conformance/omega/<file>:<line>`. Verdict: 8 blockers, 9 fixables; counts and citations checked correct.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| B1 | HC-1/2/5/9 are forced by the carrier (commuting z-turns give `F_k(p) = cum_k(p)/Phi_k`); a pass certifies the instrument, a failure is B0; tabulate `cum/Phi` beside `F(p)`. | APPLIED | HELD_CHARGE1_STAKE.md section 3 THEOREM with proof; :134 G-THM "A failure is an instrument fault, not a result"; :82 EX-T table with `x_k(p)` beside the banked `F(p)`. Results: confirmed on 175 modes, 2,450 reads, worst `6.1e-6` (HELD_CHARGE1_RESULTS.md, "The finding"). |
| B2 | The normaliser of `N1` is defined two ways; normalise both `C` and `N1` by the single-width `D_k(15)`. | APPLIED | HELD_CHARGE1_STAKE.md:27 "So `C` and `N1` have one normaliser". COR-3's `N1` claim then failed at lattice 8 and HELD_CHARGE1_AMEND1.md restates `N1` as measured (MS-5, read N1-TOTAL). |
| B3 | `a_i = cos(theta_i)` is not defined by the code; use `\|cos\|`. | APPLIED | HELD_CHARGE1_STAKE.md:29 "`a_i = sqrt(1 - sin_theta_i^2)` ... This is `\|cos theta_i\|`"; G-WT and plant (xx). |
| B4 | G-ORB passes vacuously under plant (xiv); require orbit sizes 3 or 1 summing to 108 and `sigma^3 = id`. | APPLIED | HELD_CHARGE1_STAKE.md:132 G-ORB "every held mode lies in an orbit of size 3 or 1; the sizes sum to 108; the number of size-3 orbits is at least 1 (a pass with none is red)"; plant (xiv) row. |
| B5 | G-DEN cannot fail under plant (xiii); name G-A and add a red rule. | APPLIED | HELD_CHARGE1_STAKE.md:139 "Red if a mode classed shareable has `\|D_k(15)\| < 1e-12`"; :193 plant (xiii) "G-A ... G-DEN also reds". |
| B6 | Several reads per line with no rule for which is the branch. | APPLIED | HELD_CHARGE1_STAKE.md:145 "Each line reads exactly one quantity ... Labels with a suffix are separate lines that settle nothing else"; M/O and C/O printed with no branch. |
| B7 | HC-8 and the section-10 band have undeclared tolerances; derive them from ladder disagreement. | APPLIED | HELD_CHARGE1_STAKE.md:92 MS-3 "Read only where `\|chi\|(0.0125) > 100 x` its ladder disagreement ... `max(1e-3, 10 x` the ladder disagreement of the ratio`)`"; :216 "Band half-width `u = max(10 % of the prediction, 10 x e)`". |
| B8 | HC-7's fit place, `eps` and zero cases are undefined. | APPLIED | HELD_CHARGE1_STAKE.md:88 MS-1 "fitted at the fit place `p_fit` = the smallest held place ... `chi` at `eps = 0.0125` ... A `(k, a)` is unread if `G_a(15) = 0` or `\|s_k^a(p_fit)\| < 1e-3`". |
| F1 | `2e-6` is four times the print half-unit, not twice. | APPLIED | HELD_CHARGE1_STAKE.md:120 "four times the half-unit `5e-7`". |
| F2 | G-REF needs a per-mode `p_sequential_modes`. | APPLIED | HELD_CHARGE1_STAKE.md:106 "`p_sequential_modes(ks, j, t_n, d, n)`". |
| F3 | G-VIEW's first clause compares a function with itself. | APPLIED | HELD_CHARGE1_STAKE.md:137 "summed in `p_places`'s order over the half-offset lattice, equals `p_places` bit for bit". |
| F4 | Plant (x)'s "0.0018" matches no gap. | APPLIED | HELD_CHARGE1_STAKE.md:190 "`z` falls from `0.001764` (axis 1, frame 1) to `9e-6`, a gap of `1.7e-3`". |
| F5 | Plant (xii)'s ratio reading is wrong. | APPLIED | HELD_CHARGE1_STAKE.md:192 "the ratio reads `1`, not `2`" (G-D's staked ratio is 2; the reviewer's "not 4" was not adopted). |
| F6 | Plant (xi) mixes DIAL-1's `E_a` ladder with G-D's `E_b`; state the ladder. | APPLIED | HELD_CHARGE1_STAKE.md:191 "DIAL-1's `E_a` ladder (`T = 256, 512`) ... against DIAL-2's `E_b` `z_1 = 0.001764` the `v0`-only response differs by `4.7e-5`". |
| F7 | The band edge is `7.35e-4`, not `7.3e-4`. | APPLIED | HELD_CHARGE1_STAKE.md:216 "`6.01e-4` and `7.35e-4`". |
| F8 | G-COMB's "all 15 places" should read places 1..15. | APPLIED | HELD_CHARGE1_STAKE.md:138 "a comb of places `1..15` equals a read after every sub-step". |
| F9 | Say whether per-mode `chi` uses the three-point ladders or `E_b`. | APPLIED | HELD_CHARGE1_STAKE.md:96 "**Ladder for chi.** Per-mode `chi` uses the three-point ladders ... G-D at the words keeps DIAL-2's two-point `E_b`". |

### held_reads_prefreeze/REVIEW_1.md to REVIEW_6.md — main (`origin/main:conformance/omega/held_reads_prefreeze/`)
Reviewed: drafts of HELD-READS-1 and HELD-READS-2 (v1 to v6, not committed); successors `HELD_READS1_STAKE.md` (HR1) and `HELD_READS2_STAKE.md` (HR2), both FROZEN 2026-12-03 and committed together at 31f9c6b2; HR1 header line 3: "Six adversarial review rounds are banked ... the sixth is clean"; HR2 header line 3: "its two wording notes are applied here". `HELD_READS1B_STAKE.md` had no review (none on any ref; it is not named by any of the six). Later records: `HELD_READS1_CODE_NOTES.md`, `HELD_READS1_RESULTS.md`, `HELD_READS1B_RESULTS.md`; HR2 has no results file on main. Each round re-checks the previous one; a row is closed by the frozen text, cited `origin/main:conformance/omega/<file>:<line>`. Verdicts: REVIEW_1 both NOT CLEAN (6 blocking); REVIEW_2 both NOT CLEAN; REVIEW_3 both NOT CLEAN; REVIEW_4 both NOT CLEAN (fixes only); REVIEW_5 both NOT CLEAN (fixes only); REVIEW_6 both CLEAN with two wording notes.

### REVIEW_1.md
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | Result A measures price and cannot show a new form; A-free and A-none are void (instrument checks only). | APPLIED | HELD_READS1_STAKE.md:174 "Result A (price) ... A-free and A-none are instrument checks only (any occurrence is B0) ... it cannot show a new stable form". The instrument did not implement A-free/A-none because the stake never defines them (HELD_READS1_CODE_NOTES.md:75). |
| 2 | Result B's labels claim more than the measurement; add a place-exclusive control against the words. | MOOT | The replacement it gave was itself replaced by REVIEW_2 R2-1 and REVIEW_3 R3-1; the final form is HELD_READS1_STAKE.md:183-186 (B-structural, B-exclusive, B-off-word-only). |
| 3 | State that the spinor's word places are 0, 5, 10 and the flavour carrier's four word places with 15 a control. | APPLIED | HELD_READS1_STAKE.md:26 "Words and places ... its table lists four word places (`0, 5, 10, 15`) with `15` a control". |
| 4 | The period-mask crossing on the odd sub-lattice is probably empty; add the class census G7 and use the full lattice. | APPLIED | HELD_READS1_STAKE.md:50 "the period rows use **the flavour carrier on the full 32-lattice**"; :144 G7. |
| 5 | C4's threshold sits inside natural scatter; replace with a rank statistic at chance `3/91`. | MOOT | Replaced by REVIEW_2 R2-2 (the order is structural, no chance level); final C4 at HELD_READS1_STAKE.md:121 "No chance level is claimed" (`3/91`: no hit). |
| 6 | Plant (x) (real place rounded down) is not caught by G6; add continuity and linear interpolation checks. | APPLIED | HELD_READS1_STAKE.md:143 G6 (a) to (c); plant (x) "G6(b) ... at `f = 0.5`". |
| 7 | Plant (viii) is caught only by a conjecture; add gate G8 and demote C3's untested cells. | APPLIED | HELD_READS1_STAKE.md:145 G8; :120 "Cells `b = 1, parts != 3` and `b = 2` are reported (UNKNOWN), not staked". |
| 8 | Harmonics are mis-defined; run both readings (single read at `15 j/m` and `m` reads per beat). | APPLIED | HELD_READS1_STAKE.md:44 "Harmonics, both readings, run and compared"; :189 Result H (H-same, H-costlier); :194 Result Hs. |
| 9 | G5 and G1 bars equal the print resolution; use `2e-6`. | APPLIED | HELD_READS1_STAKE.md:138 G1 "to `2e-6`". |
| 10 | C1 and C5 bars are chosen; derive by a stated rule. | APPLIED | HELD_READS1_STAKE.md:117 "every bar is ten times the record's last printed digit, or derived as stated". |
| 11 | State that D4's zero is a theorem of the carrier and column 6 carries no information about matter. | APPLIED | HELD_READS1_STAKE.md:99 "Column 6 is zero by D4, a theorem of a carrier whose modes do not couple; it carries no information about matter". |
| 12 | Use the house scope sentence. | APPLIED | HELD_READS1_STAKE.md:5 "This is a model of the protocol on the engine's walk. It says nothing about any sample of material, and no state in it is claimed to be makeable on a bench". |
| 13 | HR2's read is not a channel; with the two-sided channel the walk and read cannot exchange momentum; make the read the translation-breaking element, with a null and a positive control. | APPLIED | HELD_READS2_STAKE.md:21 two-sided Kraus read, three windows; :102 G7 staggered positive control; :131 Result Q. |
| 14 | A circular mean is not additive; use `Z_n = Tr(T^n rho)` with a closure gate and ledger plants. | APPLIED | HELD_READS2_STAKE.md:33 "Crystal-momentum ledger. `Z_n = Tr(T^n rho)`"; :82 E7 closure gate G6; plants (iv), (v) at :116-117. |
| 15 | E5, C5 and `F_N` are wrong for a moving packet; use a single-mode return. | APPLIED | HELD_READS2_STAKE.md:35 "`F_N = Tr(P_v rho_{t+N}(k_0,k_0)) / Tr(P_v rho_t(k_0,k_0))`"; :81 E6. |
| 16 | Compare against the packet-averaged velocity and avoid wrap (ring 256 or 40 frames). | APPLIED | HELD_READS2_STAKE.md:100 G5 "`L = 256`, `40` frames (no wrap): ... the packet-averaged `v_a` to `1e-6`"; :88 C1. |
| 17 | Result M has a hole and an overlap and chosen bars; make E6 a gate and bars relative to the measured null. | APPLIED | HELD_READS2_STAKE.md:127 Q0; :129 floor `phi` from the null set; :131 Q-zero/Q-exchange "Exclusive and exhaustive over the smooth rows". |
| 18 | `X` is nonzero by window truncation alone; add a truncation control. | APPLIED | The pump window is removed: HELD_READS2_STAKE.md:27 "The pump, uniform"; :147 "a pump window as a separate row only after Q-exchange, with the target wholly inside it". |
| 19 | H3 is gated only for the uniform pump. | APPLIED | HELD_READS2_STAKE.md:27 "H1 to H4 gated on all rows, not on the uniform-read rows only" (uniform pump everywhere). |
| 20 | Missing nulls and positive controls for the ledger, E5, E6, plants (v), (vii). | APPLIED | HELD_READS2_STAKE.md:105 G10 free axis wave; :106 G11; :102 G7; plants (iv) :116, (vi) :118, (x) :122. |
| 21 | Section 6 is stale; cite PERIOD-SPEEDS-1, make the speed bound a gate, say which count E3's 28 of 1,052 is. | APPLIED | HELD_READS2_STAKE.md:60 the PERIOD-SPEEDS-1 table; :71 "'28 of the 1,052' is a count of modes in a jump family, not of speeds"; :99 G4 speed bound. |
| 22 | HR1 Result B and HR2 Result F are one measurement; run once and cite. | APPLIED | HELD_READS2_STAKE.md:136 "this campaign cites it and does not re-run it". |
| 23 | Real places and harmonics are HR1's tier only; say so in HR2. | APPLIED | HELD_READS2_STAKE.md:11 "(3) Real places and harmonics ... are HELD-READS-1's momentum-space tier only". |
| 24 | Keep E2 and add PERIOD-SPEEDS-1 as the speed reference. | APPLIED | HELD_READS2_STAKE.md:77 E2; :60 section 5. |
| 25 | House scope sentence in HR2; reword section 10. | APPLIED | HELD_READS2_STAKE.md:5 scope; section 10 "It does not decide that such a state is matter". |
| C | Recommendations on the open decisions (carrier gated by census, held with price columns, both period labels, examples tier for real places, both harmonic readings, `rho` two-sided, 1D, all window and packet widths in the first run, `Delta Z` at three scales). | APPLIED | HELD_READS1_STAKE.md:44-50; HELD_READS2_STAKE.md:145-150 (open-decisions table: `rho` two-sided, the read breaks the symmetry, 1D, "all in the first run; none is 'the' staked point", "all three" scales). |

### REVIEW_2.md
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R2-1 | The `22/455` chance is wrong and the words are structurally extreme; compare the five equal-spaced triples and report per-place exclusive counts. | APPLIED | HELD_READS1_STAKE.md:183 B-structural on `U_j = {j, j+5, j+10}` with the null numbers stated; `22/455` absent; per-place `E(u, n)` in the Result B definition. |
| R2-2 | C4's rank is fixed by the sub-step list; state C4 as derived, plant (v) its only live test. | APPLIED | HELD_READS1_STAKE.md:121 "C4 (derived, not a conjecture) ... plant (v) is the live test of C4 and is a plant, not a conjecture". |
| R2-3 | The comb counts are `15, 5, 15, 3, 5` and the chance level is meaningless. | APPLIED | HELD_READS1_STAKE.md:194 "The distinct combs number `n_m = 15, 5, 15, 3, 5` ... No chance level is stated". |
| R2-4 | G10's fixed `1e-3` loss turns red on correct code; compare with the 3x3 map's prediction and state `h`. | APPLIED | HELD_READS1_STAKE.md:147 G10 (i) to (iii), "The spinor read has width `h = 0.02`", "A fixed threshold of `1e-3` would turn red on a correct instrument, so none is used". |
| R2-8 | G6(b) holds only for an additive share; give it the Richardson remainder as bar. | APPLIED | HELD_READS1_STAKE.md:143 "the Richardson remainder at finite `T` limits it, so the bar is ten times the measured difference". |
| R2-9 | The origin mode makes the last-rate row zero on the full lattice; the row is half-offset only. | APPLIED | HELD_READS1_STAKE.md:109 "so the last-rate row of G3 is the half-offset lattice's only"; :140 G3. |
| R2-4b | E5, E6 and plants (vi), (x) need gates: G10 free axis wave, G11 steady-state momentum. | APPLIED | HELD_READS2_STAKE.md:105 G10; :106 G11; plants (vi) :118, (x) :122. |
| R2-5 | The sharp window's exchange is an artefact of the cut and certain; add a smooth window, the edge formula E8 and the sharp window as a control. | APPLIED | HELD_READS2_STAKE.md:21 "smooth ... the result row; sharp ... a control whose exchange must equal the edge formula E8"; :83 E8 (gate G12). |
| R2-6 | Result Q must range over smooth rows only. | APPLIED | HELD_READS2_STAKE.md:131 "smooth-window rows only ... not the uniform nulls, not the staggered control, not the sharp control". |
| R2-7 | The floor multiplier and C3's factor are chosen. | APPLIED | Final form per REVIEW_3 R3-6: HELD_READS2_STAKE.md:129 "No probability statement is made ... so the factor does not decide the branch". |
| R2-10 | `h`, `n`, `k_perp`, `k_0` and the representative rule are missing. | APPLIED | HELD_READS2_STAKE.md:21 "`h = 0.02` ... read axis `n` one of the four reads"; :56 "For a representative `(k_a, k_b, k_c)`: ... `k_perp = (k_b, k_c)` and `k_0 = k_a`"; section 4 fixed selection rule. |
| R2-11 | `rho(k_0, k_0)` is a 2x2 block; define `F_N` with the projector on the target's Bloch state. | APPLIED | HELD_READS2_STAKE.md:35. |

### REVIEW_3.md
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R3-1 | B-exclusive cannot fire on the axis reads; the diagonal read is where it fires; make the four reads result rows, generic axes the nulls, and add B-off-word-only. | APPLIED | HELD_READS1_STAKE.md:42 "Read axes ... The diagonal is a result row, not a null"; :184 B-exclusive; :186 B-off-word-only; :125-130 P1 to P6. Read: HELD_READS1_RESULTS.md (P1 to P7 table). |
| R3-2 | The frame-structure null numbers are right; restate per read if the diagonal enters the triples. | APPLIED | HELD_READS1_STAKE.md:183 "B-structural (CONJECTURE staked, axis reads only)". |
| R3-3 | G10's length: write 169, not 168; classification first. | APPLIED | HELD_READS1_STAKE.md:147 "needs `N = 169` for the factor (`168.8` rounded up)" and "The classification (free or not) is done first". |
| R3-5 | Hs-aligned holds off-point; state "along a common axis" as the definition and expect ties. | APPLIED | HELD_READS1_STAKE.md:194 "`C(m, s)` = number of modes free along a common read axis ... ties among the combs not aligned with the frame are expected". |
| R3-4 | E8's bond factor is right; write the prefactor as `pi^2/32`. | APPLIED | HELD_READS2_STAKE.md:83 "`-(pi^2/32) eps/ell`". |
| R3-7 | C2's "one circulation" has no meaning for a decaying wake; put the ramp a fixed distance downstream and cut slow classes. | APPLIED | HELD_READS2_STAKE.md:89 "The smooth ramp sits `64` sites downstream of `x_0`"; the speed cut was corrected by REVIEW_4 R4-4 (b). |
| R3-6 | The floor's tail probability is wrong and its sample undefined. | APPLIED | HELD_READS2_STAKE.md:129 "`phi` is `100` times the largest `\|Delta Z_read\|` per beat over every beat of every uniform-read row ... The quantity tested against `phi` is a row's mean over its last `1000` held beats ... No probability statement is made". |
| R3-8 | HR2's "diagonal is a null row" wording needs R3-1's edit. | APPLIED | HELD_READS2_STAKE.md:21 "read axis `n` one of the four reads of MASS-PERIOD-1 (`e_1, e_2, e_3` and the diagonal) ... the generic axes ... are null rows". |

### REVIEW_4.md
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R4-3 | P1 to P7 can fail; P7's tolerance `1e-6` sits on a printed cell edge. | APPLIED | Final form per REVIEW_5 R5-2: HELD_READS1_STAKE.md:131 "Two comparisons, named apart". |
| R4-1 | B-off-word-only has no positive-control plant; add plant (xiv) with a word-injection half. | APPLIED | HELD_READS1_STAKE.md:165 plant (xiv). |
| R4-2 | Plant (xiii)'s expected count conflicts with P4; state it on a null read. | APPLIED | HELD_READS1_STAKE.md:164 plant (xiii) "the null read `(1,2,3)/sqrt 14` ... baseline `E = 0` ... count `1`". |
| R4-8 | A mode exclusive to a word place is unreported. | APPLIED | HELD_READS1_STAKE.md:185 "Reported with the flags: any `E(u, n) > 0` at a word place". |
| R4-4 | C2 fails its 20 % bar by the stake's own wake model; the cut must be on `\|v_a\|`; state the site/cell units. | APPLIED | HELD_READS2_STAKE.md:89 C2 "against the wake model ... `lambda = 600 \|v_a\|` sites"; :17 "Units, stated once. One cell is two half-cell sites". |
| R4-5 | The E8 prefactor `pi^2/32` is right. | MOOT | A confirmation; no change asked. |
| R4-6 | Every packet is covered once R4-4 (b) is applied; say "downstream, `x_0 + 64 sign(v_a)`". | APPLIED | HELD_READS2_STAKE.md:89 "at `x_0 + 64 sign(v_a)` sites". |
| R4-7 | "Eleven orders above the floor" is overstated; write "at least six orders". | APPLIED | HELD_READS2_STAKE.md:129 "is at least six orders above the floor". |

### REVIEW_5.md
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R5-1 | Plants (xiii), (xiv) collide with the null-read gate; state the run order and whether the injected modes are distinct. | APPLIED | HELD_READS1_STAKE.md:172 "Run order ... with the null-read gate disabled for that run"; :165 "`5` distinct synthetic free modes ... (ten modes in all, none shared)". |
| R5-2 | P7's recomputed range is nearly tautological; name the same-code comparison and the printed-record comparison apart. | APPLIED | HELD_READS1_STAKE.md:131 "(a) *Same code path twice* ... `5e-9` ... (b) *The printed record* ... tolerance `1e-6`". |
| R5-3 | Free targets do exchange under a smooth read; E6 holds for the uniform read only. | APPLIED | HELD_READS2_STAKE.md:81 "E6 (gate G10), uniform read only"; :85 E9; :136 "under the **uniform** read ... under a smooth window a free target has `Delta Z_read` and `C < 1`". |
| R5-4 | C2's 2.5 % bar is the wrong error for non-free classes; stake free targets only. | APPLIED | HELD_READS2_STAKE.md:89 "Bar: for **free targets** ... to `2.5 %` ... [non-free] are reported beside the two-species model ... with no bar". |
| R5-5 | The pairing of ring axis and read axis is a choice; state it and add an unpaired control. | APPLIED | HELD_READS2_STAKE.md:29 "The pairing of the ring axis `a` with the read `n` is a choice ... **one unpaired control row** (read `e_1`, ring axis `2`)". |

### REVIEW_6.md
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| R6-1 | E9's figure is per beat per unit bond weight on each ramp bond; a single packet's loss divides by `6 \|v_a\|`. | APPLIED | HELD_READS2_STAKE.md:85 "the loss per beat, per unit bond weight on each ramp bond (a steady wake) ... divided by the sites it crosses per beat, `6 \|v_a\|`". |
| R6-2 | The unpaired control row's free axis waves have no speed along ring axis 2; say C2 is reported there. | APPLIED | HELD_READS2_STAKE.md:29 "In that row the free axis waves run along axis `1` and have no speed along ring axis `2`, so C2 is reported there and not staked". |

### read1_prefreeze/REVIEW_V1.md — main (`origin/main:conformance/omega/read1_prefreeze/REVIEW_V1.md`)
Reviewed: `read1_prefreeze/READ1_STAKE_V1.md`, `READ1_STAKE_V1_C5.md`, `READ1_STAKE_V1_C5T.md` (drafts, on main); successor `READ1_STAKE.md`, FROZEN 2026-12-04 (f266b48e), whose section 18 (lines 499 to 551) maps every finding to where it landed; `READ1_RULING1.md` (2026-12-04, before any run) corrects 22 readings, several of them in text the review supplied. The instrument is on `wip/read1-instrument` (89b17e9e "WIP, not built ... no build and no run"); no READ-1 results exist on any ref. Citations are `origin/main:conformance/omega/<file>:<line>`. Verdict: V1 "five blocking faults in Parts A and C, plus gate and plant faults, and the DEC structure can only return DEC-NONE"; C5 addendum: DEC with C5 still cannot return a positive branch; C5T addendum: 4 blocking, 5 fix.
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| V1 1 | The headline is false as worded and the inventory misses sites (WAT walk, `50_exact.wat`, the reset, 14 read sites, `lib.rs:580`); G-INV would be red. | APPLIED | READ1_STAKE.md:61 the reviewer's headline wording; :63 the reset and `50_exact.wat` listed as non-reads; R0 to R9 rows (R5 cites `holon-baryo/src/lib.rs:573-593`); :96 G-INV set equality. The grep still found 22 files against 21; READ1_RULING1.md:7 adds three signatures and four rows (25 = 25). |
| V1 2 | The partner's state is undefined and A4 holds only for an eigenstate; P2's `N` and plant 9 rely on a vacuous premise. | APPLIED | READ1_STAKE.md:117 "It is prepared in `u_+`, the eigenvector of the undriven beat at `k`"; staked `N` in `{3, 5}` (header line 9); G-PREP and plants 23, 24 (:506). |
| V1 3 | The ramp's own phase is uncounted (`N_eff = N + 8.5`). | APPLIED | READ1_STAKE.md:119 "`N_eff = N + (tau + 1)/2 = N + 8.5`". |
| V1 4 | The tilt `a(g)` is misderived from TB2; compute it from the eigenvector overlap and gate it independently. | APPLIED | READ1_STAKE.md:121 "The loss `a(g, k, p) = 1 - \|<u_k(+g)\|u_k(-g)>\|` ... a property of the eigenvectors"; PC-1 :231; G-AG (:508). |
| V1 5 | P7 is false: zero-mean weights leave `rho = -kappa3 phi^3/6`. | APPLIED | READ1_STAKE.md:126 C1Fs "This removes the first ..." with `rho = O(g^3 kappa_3)` remaining; C1Fz added (:127) so a C1 rule can pass `rho`. |
| V1 6 | A7, P10 and line K are false for the coded initial state (`t^{-3/2}`); fix the exponents and do not score C4 in DEC. | APPLIED | READ1_STAKE.md:147-151 C4 with `m(0)`, `m(pi)`; :173 A7; :314 Line K with edges `0.35, 0.65, 1.35, 1.65` and "PC-6 predicts K-THREEHALF"; C4 excluded from DEC-RULE (:299). Momentum labels corrected in READ1_RULING1.md:28 (item 9). |
| V1 7 | DEC can only return NONE; replace it by a dose line through the banked pipeline with bars derived from banked tolerances. | OPEN, NEEDS A RUN | READ1_STAKE.md:299 DEC-RULE (positive finding possible through C1Fz); :305 DEC-DOSE with `s(t, mode, place)`. The stake's own note at :551 (a): "The effect bars of the dose line depend on CAL-1's measured sensitivities, which are printed in the run header, not stated here". Run owed: READ-1's CAL-1 stage, which prints `sigma_rho`, `sigma_S` and the thresholds `B3/sigma`, with G-BAR (`bar <= s_min/10^3`, READ1_RULING1.md:20) checked against them; the instrument is unbuilt (wip/read1-instrument 89b17e9e). DEC-TWO's two undefined reads were dropped by READ1_RULING1.md:46. |
| V1 8 | Gates and plants that cannot convict: G-B2 bar, G-R4 "printed digits", plants 14, 16, 18, G-SA, A2/A5/A6/A7 ungated, G-A3's 36, plant 4's reason. | APPLIED | READ1_STAKE.md:512 row and :387 G-B2, :374 G-R4a, :392 G-COIN-ORDER, :385 G-PLACE, :372 G-SA, :379 G-A3 (28 orbits). G-B2's other values sit below their print half-unit; READ1_RULING1.md:17 (item 4) sets `max(1e-6 relative, 0.5 x 10^-d)`. |
| V1 9 | Many predictions are decided by definition; label or move them. | APPLIED | READ1_STAKE.md:265 "What became of V1's predictions" table. |
| V1 10 | C2 is not a channel; state system, reader and `e`, or drop it from scoring. | APPLIED | READ1_STAKE.md:135 "The identification `1 - e = R_k` is an identification, not a channel ... the system is the band label"; `rho` undefined scores FAIL (:37). |
| V1 11 | C2's banked set is not the 84; name it. | APPLIED | READ1_STAKE.md:137 named "the first 50 non-edge patterns of each class"; that set cannot exist (42 non-edge per class), and READ1_RULING1.md:22 (item 6) replaces it by the 300 non-edge (pattern, axis) pairs. |
| V1 12 | `Q`'s statistic is ambiguous (mean against median). | APPLIED | READ1_STAKE.md:34 "The statistic is the mean ratio (the median is printed beside it)". |
| V1 13 | K5 is "not gated" in one place and scored in DEC. | APPLIED | READ1_STAKE.md:104 "K5 is one of the five numbers and is scored in DEC-RULE". |
| V1 14 | P8's "all three parts" is ambiguous. | APPLIED | READ1_STAKE.md:265 section 10 table (P8 split into Part A and PC-4). |
| V1 15 | The recurrence number is undefined at the staked points; score it or say it is reported only. | APPLIED | READ1_STAKE.md:131 "its first return is printed at the matched scale (not at the small-`g` staked points ...)"; :491. The WIP instrument does not print it (wip/read1-instrument READ1_CODE_NOTES.md, "Stake items not implemented"). |
| V1 16 | P5's upper edge rests on the tilt; re-derive; C2's `S` is a bound. | APPLIED | READ1_STAKE.md:235 PC-2 upper edge `0.52`; :243 PC-4 stated as a bound. |
| V1 17 | A5's exponent in `N_r` is 1 per beat, 2 per read. | APPLIED | READ1_STAKE.md:171 A5. |
| V1 18 | A2's wording should be `sigma_z^P`. | APPLIED | READ1_STAKE.md:168 A2. |
| V1 19 | Close open choices 1 to 6 before the freeze; coin order: the code and kernel read then travel; fix the `walk.rs` header by a wording-only edit. | OPEN, THE LEAD'S | Choices closed at READ1_STAKE.md:495, which says "the `walk.rs` header is fixed by a wording-only edit". Not done: `origin/main:engine/crates/holon-closure/src/walk.rs:1` still reads "a particle that, each frame, travels and is then read", and `step` (doc "One frame: travel, then read.") applies the coin first and the shift second. The WIP instrument skipped the edit (READ1_CODE_NOTES.md on wip/read1-instrument). The question: do the header and the `step` doc comment of `holon-closure/src/walk.rs` change to "read, then travel" (the code's order and `10_walk.wat`'s), given that CLAUDE.md step 4 reads "A frame is a travel and then a read", or does the code's order change to match the header? The file is named as a source by `standard/registry/ladder.one_cell.json` (no digest). |
| V1 20 | C1's "convergent form `kappa ~ y^2`" does not discriminate. | APPLIED | READ1_STAKE.md:524 row: "dropped as a convergent form; printed only in the dependence matrix" (section 5 C1). |
| V1 NOTE | The dilation is Stinespring for every `e` (a tautology); `18 Var` and the six distinct `k.v` values reproduce. | APPLIED | READ1_STAKE.md:27 "This is Stinespring and holds for every `e`: it tests linear algebra, not the engine"; :129 six distinct values. |
| C5-1 | C5b's reader makes `e(N)` independent of `N` and zero for `A != B`; what is computed is a classical ensemble over `B`. | APPLIED | READ1_STAKE.md:157 "single qubit with a classical ensemble over `B`"; :176 A10 rewritten with G-DIL-C5 as an ensemble dilation. The stake's own note :551 (c): a physical reader register beyond the ensemble label "is not settled by the stake and is not claimed". |
| C5-2 | The preparation is not a gauge; report random phases too. | APPLIED | READ1_STAKE.md:159 "random `phi_B`" reported; PC-8 (:255); plant 28. |
| C5-3 | G-FORM cannot see the phase; plants C5-3, C5-4, C5-5 and G-DIL have no convicting gate. | APPLIED | READ1_STAKE.md:397 G-FORM tests `arg Z`; :398 G-CAB; :399 G-W84; :400 G-PREP5; :402 G-DIL-C5. The reviewer's arctan form is off by `pi` where `z_s + z_o cos < 0`; READ1_RULING1.md:24 (item 7) uses `atan2` and compares `Z` as a complex number. |
| C5-4 | A8 is a definition with three bars; use one, delete P-C5-6. | APPLIED | READ1_STAKE.md:174 A8 one bar `1e-12`; P-C5-6 deleted (section 10). |
| C5-5 | C5a's `e = 1` conflates two quantities; exclude it from DEC. | APPLIED | READ1_STAKE.md:155 C5a states which `e`; excluded from DEC-RULE (:299). |
| C5-6 | A11 is decided by non-commutativity; P-C5-4 measures the wrong quantity. | APPLIED | READ1_STAKE.md:177 A11 as a definition-level fact; P-C5-4 deleted (:531). |
| C5-7 | Lines THIRD and C5 have gaps. | APPLIED | READ1_STAKE.md:317 Line THIRD partitions; :315 Line REC; Line SIZE. |
| C5-8 | P-C5-1 and P-C5-3's first half are gated theorems; normalise `e(N)` by `e(0)`. | APPLIED | READ1_STAKE.md:255 PC-8 normalised by `e(0)`; section 10 moves P-C5-1 to G-REC and the first half of P-C5-3 to G-FORM. |
| C5-9 | The Rec6 windows inherit the V1 errors and a monotone fall is not recurrence. | APPLIED | READ1_STAKE.md:35 `R6 = Rec6/Rec6_sg`; :315 Line REC keyed on `R6`. Section 7 defined a second `R6`; READ1_RULING1.md:26 (item 8) keeps section 2's and prints the other as `W6`. |
| C5-10 | G-REC's derivation is wrong (`8e-14`, not 84 times it). | APPLIED | READ1_STAKE.md:535 row; :396 G-REC with the corrected derivation. |
| C5-11 | DEC-C5 does not say how undefined entries score. | APPLIED | READ1_STAKE.md:37 "An undefined entry ... scores FAIL. A rule must produce `1 - e = 0.0198013` at some scale to be scored at all". |
| C5 close | Fold C5b into the dose line with `s(t, mode, place)`. | APPLIED | READ1_STAKE.md:305 DEC-DOSE "(the argument `t` is needed for C5b's 6-periodic width)"; C5b's map stated in READ1_RULING1.md:36 (item 13). |
| T1 | The `e -> share` map belongs to the parity reader in a named basis, not to `e`; delete "ratio 1". | APPLIED | READ1_STAKE.md:213 A12 "for the parity reader of C5T in the computational basis of slots 2 and 3, and for no other reader ... is not a finding, and is not claimed". |
| T2 | A15 is a relabelling and `c` is not the C5b read; T-b equals the lock share only at `w = 0.00288`. | APPLIED | READ1_STAKE.md:223 "Removed. A15 of C5T ... is removed as a finding about the walk ... it equals the lock share at the banked `e` only at `w = 0.00288`". |
| T3 | P-T8 is false by arithmetic on the grid. | APPLIED | READ1_STAKE.md:223 "P-T8 ... is deleted: on that grid `h = 0.02 s <= 0.04`, `mu <= 0.277`, the share rises as `mu^6`". |
| T4 | Plants T5, T7, T8 have no convicting gate; plants T3, T4's numbers are wrong. | APPLIED | READ1_STAKE.md:413 G-REC3; :415 G-WORD; :416 G-ORBIT; :459 plant 37 `0.3705`; :460 plant 38 `0.178`. |
| T5 | DEC-THIRD can only return DIAG and its branches overlap. | APPLIED | READ1_STAKE.md:319 TH-W; Line THIRD "FIX is tested first; DIAG requires not FIX"; TH-ZERO/TINY partition. |
| T6 | T-a2's read axis and record basis are undefined; pair-blindness is the centred correlation. | APPLIED | READ1_STAKE.md:225 "Read axis `n`: a generic unit axis `n_g` ... Record bit: the symmetric (Helstrom) basis ... Pair-blindness is read from the centered correlation". |
| T7 | The rule table applies T-a2 to rules with no record; C2's figures are wrong. | APPLIED | READ1_STAKE.md:544 row; :139, :198 C2 `0.017618`. |
| T8 | P-T7 and A16 are a theorem plus gated data. | APPLIED | READ1_STAKE.md:219 A16; :416 G-ORBIT; slot order stated at :225. |
| T9 | G-CAP's bar, IPF near zeros, `2 mu^6 = 3.2e-6`, `2 + 1/T`, `share_le_log_card_third`'s scope, A14 and P-T6 decided. | APPLIED | READ1_STAKE.md:410 G-CAP `1e-11`; :412 G-A13 by `share_chain`; :199 `3.2e-6`; :217 A14 "`share_le_log_card_third` caps the share ... it does not prove equality"; P-T6 to G-WORD (:415). |
| T NOTE | CELL-1's `ln 2` is not evidence; the thirds are a sum lock; A13's conditions; what C5T adds. | APPLIED | READ1_STAKE.md:221 CELL-1 paragraph, "G-CELL ... is owed and is not part of this stake"; :219 A16; :215 A13 conditions. |

### MOVING_READ1_REVIEW.md — scratch `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/rec/MOVING_READ1_REVIEW.md` (recovered by the ledger lead from the review agent's transcript; its original `open2/mread_review/MOVING_READ1_REVIEW.md` is on no ref; review held only in scratch; now committed (see "Reviews brought into the record"))
Reviewed: the draft `open2/MOVING_READ1_STAKE_DRAFT.md` (first read), pass 2 (sha256 `7b19aa22...`, second read), pass 3 (sha256 `63e88710...`, third check); none committed. Successor `MOVING_READ1_STAKE.md`, FROZEN 2026-12-06 (b0dbf878), whose "What the review changed" (lines 815 to 900) lists F1 to F14, S1 to S7, T1. Later records: `MOVING_READ1_RULINGS.md` (points 1 to 10), `MOVING_READ1_AMEND1.md`, `MOVING_READ1_AMEND2.md`, `MOVING_READ1_RESULTS.md`. The reviewer's scripts (`lift.py`, `dipole.py`, `barx_sens.py`, `plant_fix.py`, `third.py` and their `.out`) remain lost. Every row below was checked against the review's own text. Citations are `origin/main:conformance/omega/<file>:<line>`. Verdicts: first read "not ready" (F1 to F14); second read "freeze after these fixes" (all F items FIXED, S1 to S7 new); third check "freeze after one exact fix (T1 below). Nothing else is owed".
| item | the item in one sentence | status | evidence |
|---|---|---|---|
| F1 | T3 is false for any read with a place: no position-diagonal channel with a place spares both spin signs, so name the channel, replace T3 by T3' `(1 - e^-h) f (1 - f cos^2 theta)`, add the theorem, expect no spared set and ratios within `1/(1-f)`, give G1 the diluted no-place read as plant, rewrite test (b). | APPLIED | MOVING_READ1_STAKE.md:83 channel (a) chosen, channel (b) named and not run; :164 T3' with that formula; :173 "T4 (no read with a place spares both spin signs; the reviewer's)"; :332-334 G1 and its plant "the diluted read with no place ... must fail T3'"; :428-436 test (b) "Expected: **none** (T4)", envelope `[1 - f, 1]`. Ruling 1 records that channel (a) multiplies the plane's transverse Bloch vector by `2e^-h - 1`, not `e^-h`, and keeps it (MOVING_READ1_RULINGS.md:13-30). |
| F2 | Every rate scales as `f ~ 1/(2L)`, so the box is the mass scale and masses vanish at infinite `L`; state it, print `Gamma L` at both `L`, add it to "does not claim", report R-c3 per `L`. | APPLIED | MOVING_READ1_STAKE.md:182 T5; :432 "`Gamma_1 L` at `L = 16` and `32`, expected equal within the zero bar"; :540 R-c3 reported per `L`; :805 "That the masses survive an infinite lattice ... zero there". |
| F3 | Line C cannot kill: the SME at `d = 2` has `j = 1` only, every first-order law has zero dipole, positivity caps it at `7.7e-21` below D35's `2.6e-20`; add a bar on `Dm2` agreement across beam directions with a plant as the kill line, keep D35 as a reported item with the theorem. | APPLIED | MOVING_READ1_STAKE.md:555-559 the zero-dipole and positivity theorem, "So D35 cannot kill this object, whatever the run gives"; :570 onward bar X, the kill line, with sources opened (table :588-594); plants S1 and S1' (:290-291). |
| F4 | A1 is not one assumption: channel, plane, speed and schedule are choices; write "A1 plus C1 to C4" and "no exact plane of sites at speed 1; not run". | APPLIED | MOVING_READ1_STAKE.md:70 C1 to C4; :88-95 C3 "At speed 1 ... no exact plane of sites ... A smeared plane could be built. It is **not run** ... leaving it out is a choice, stated here", static plane a reported variant; C4 schedule :96. |
| F5 | The C-FAMILY mapping overclaims: the read couples only within diagonal triples; state C-FAMILY not met (or change the frozen row in its own commit) and name the three classes in plain words. | APPLIED | MOVING_READ1_STAKE.md:20 "This stake does not meet THREE-FAMILIES-1's C-FAMILY row and does not change it"; :362-364 "the three 'copies' are three interleaved classes of sites of the designed beat, and the read picks one by where it sits". |
| F6 | R-c1 cannot be computed (boosted `k'` off the grid, infinite `gamma` at speed 1, invariance excluded by fact 1); define it on the first-order law on the continuum zone, drop the `gamma` division, say C-INVARIANT cannot fire, run GR1 on the continuum, add a NOT READ row when R-c3 has no law. | APPLIED | MOVING_READ1_STAKE.md:523-532 R-c1 "Evaluate T3' analytically on the continuum zone ... Compare the dimensionless `Gamma_1 / omega` ... By fact 1 a difference is then expected"; GR1 "on the continuum zone" (:646); line C NOT READ "test (b) gives no law that R-c3 can evaluate" (:662); C-INVARIANT renamed C-NO-FRAME-SEEN (:667, :841). |
| F7 | Branch tables do not always fire one row: B-NOT-G and B-FORM-G conditions, B-RULE on the frozen triple with a look-elsewhere count over places 0 to 4 and both `L`, A1-NONE, line C's missing rows, MR-NOT-BUILDABLE as a standing line, A2 printed beside the outcome. | APPLIED | MOVING_READ1_STAKE.md:459-462 B-RULE "on the frozen triple", B-FORM-G and B-NOT-G "above the distinct bar", B-FLAT; :449 look-elsewhere "over places 0 to 4, both `L`, all three `d`"; :414 A1-NONE; :662-667 line C rows; :716-720 "Standing lines printed under the table": "Not buildable from the record", line A2. The second read confirms "exactly one row fires in each table as written". |
| F8 | G4's plant cannot turn red; use a diagonal plane advancing `s` by 1 per beat. | APPLIED | MOVING_READ1_STAKE.md:847 and G4 at :348 (second read: "Advancing by 1 per beat gives classes `l, l+2, l+1` over three beats"). |
| F9 | D35 misquoted (LSND's `c_10` is `1.5e-19`), entries omitted (MiniBooNE `c_11`, antineutrino, tritium); state that pairs with no entry have no bar. | APPLIED | MOVING_READ1_STAKE.md:561-568 MiniBooNE Re `c_11 < 3.1e-20`, antineutrino `4.3e-20, 4.8e-20, 5.1e-20`, LSND "Re `c_10 < 1.5e-19`", "Tritium, one-sided", "A flavour pair or `(j, m)` with no D35 entry has no bar". |
| F10 | The normalisation is confirmed (KM Eqs. 44, 57); write it in and drop "normalisation not confirmed" from NOT READ. | APPLIED | MOVING_READ1_STAKE.md:538, :548-550 "The normalisation (Kostelecky and Mewes, arXiv:1112.6395; Eqs. 44 and 57 quoted ..."; line C's NOT READ (:662) no longer names it. |
| F11 | The full density matrix does not fit; state the transverse-momentum block reduction, gate it against the full box at `L = 6`, run under grace-sched. | APPLIED | MOVING_READ1_STAKE.md:136 blocks; :354 G5 with the tilted-plane plant (:357); :35 grace-sched. G5 green, plant convicted (MOVING_READ1_RESULTS.md:46). |
| F12 | The plane's definition and T2/G4 disagree on V-beat; use one. | APPLIED | MOVING_READ1_STAKE.md:117, :123 the front sum `S(n)`, used at :157 (T2) and :341 (G4). |
| F13 | Bisio equation numbers: Eq. 9, 19, 11 and 20; no "B14". | APPLIED | MOVING_READ1_STAKE.md:305 "Bisio et al.'s Eqs. 5, 6, 9, 11, 19 to 23"; no "B14" in the stake. |
| F14 | Wording stronger than the content: "could not reach", "proved on paper", "the lattice forbids it", "the object is dead", C-FRAME-BELOW's claim, fact 1's plural slices, T1 as covariance. | APPLIED | MOVING_READ1_STAKE.md:251 "A rate `~ g^-1.92` ... would reach `22.39`"; "proved on paper" absent; :92 "no exact plane"; :709 "A1 with M1 is killed"; C-FRAME-BELOW absent; :184 "Repeated meetings exist only because the torus wraps"; :151 T1 "covariant under every momentum translation". |
| U1 | (PASS list) Cite ATTEMPT_2's E1 and E2 one-site reads as the record's prototypes of A1. | APPLIED | MOVING_READ1_STAKE.md:60-61 "The record's only prototypes of a read with a place are the plants of ATTEMPT_2: E1's one-site read, and E2's one-site read moving at speed 1". |
| U2 | (first-read verdict) The rewritten T3, line C and amendment wording get one more read before freeze. | APPLIED | The second read and the third check in the recovered review; the stake's header :3-8. |
| S1 | Bar X's plant can hide (both its parts vanish at one orientation), so line C could only read NOT READ; use a plant with both parts about one axis and print its minimum. | APPLIED | MOVING_READ1_STAKE.md:630 plant S1 `1 + 0.5 P_2(p.z) + 0.5 P_4(p.z)`; :290-291 minima `1.60`, `65.1`, S1' `12.8`. Run: S1 fires at 64.855, S1' at 12.663 (MOVING_READ1_RESULTS.md:109-110). |
| S2 | The theorem that a non-axial quadrupole cannot hide is wrong; restate (bar X kills only when the averaged `j >= 2` parts cannot all vanish), state the `P_4` factors and the measure on orientations. | APPLIED | MOVING_READ1_STAKE.md:612-618 "So bar X can kill only when the averaged `j >= 2` parts cannot all vanish at one ..."; `a_4` column of the table :589-594 (T2K `+0.375`, NOvA `-0.425`); :584 "uniform in `cos zeta` for an axial law, and Haar measure on `SO(3)` in general"; :622 higher `j` factors. |
| S3 | IceCube's `a_e = +1` is the most aggressive value; resolve IceCube and Daya Bay from opened sources, read the kill at the least-excluding corner, report both corners; read Super-K verbatim and avoid shared reactor input. | APPLIED | MOVING_READ1_STAKE.md:592 Daya Bay resolved `+0.267`; :593 Super-K "Table V, read verbatim"; :594 IceCube carried as a range; :596 "The fit without the reactor constraint is used"; fractions "at both corners" (:665, :742). |
| S4 | The expected line C overclaims (23 % rests on `Gamma^4`, thin margins, IceCube `a = 1`); word it "at the edge of bar X" and drop the preference for the larger box. | APPLIED | MOVING_READ1_STAKE.md:673-683 "the estimate sits at the edge of bar X ... Under `m^2 ~ Gamma^2` or `~ Gamma`, nothing is excluded ... if bar X does exclude orientations, it bounds `L` from below"; "prefer the larger" absent. |
| S5 | C-KILL "at some `L`" kills more than it tests; require every `L`, add C-KILL-SMALL-BOX. | APPLIED | MOVING_READ1_STAKE.md:663-664. |
| S6 | Say the stake is not an amendment of THREE-FAMILIES-1 and names no object for arm C. | APPLIED | MOVING_READ1_STAKE.md:374. |
| S7 | Step 5 claims line C does not wait on GR1 while line C's rows use R-c1; make line C depend only on R-c3, bar X and its plant. | APPLIED | MOVING_READ1_STAKE.md:658 "Line C is decided by R-c3, bar X and its plants only. R-c1 and R-c2 are printed beside it and need GR1"; :742-744 step 5. |
| U3 | (second read, list (4)) Values that can stay owed: NOvA's ten-year result and a later T2K fit, site coordinates, Super-K's sky factor, Daya Bay's error convention; record them as owed. | APPLIED | MOVING_READ1_STAKE.md:788-797 "Owed, and recorded as owed ... NOvA's ten-year result and a later T2K-only fit ... The exact site coordinates ... Super-K's weighting over the sky ... IceCube's sensitivity weighting"; :599 "Daya Bay's `+-0.060` is taken as `1 sigma`, as read". |
| U4 | (third check (1)) The uniform corner is not the least-excluding point (S1's minimum falls to `1.14` off it), so the rule must not rely on the corner. | APPLIED | Carried by T1: the kill and the fraction are read at the least-excluding weighting, MOVING_READ1_STAKE.md:625, :640-642, :665-666. |
| T1 | Replace "at the uniform corner" in the kill rule, the excluded fraction, C-FRAME-CONSTRAINED and C-FRAME rows and step 5 with the least-excluding IceCube weighting; IceCube range `a_2` from `-0.5` to `+1`; print S1''s minimum `12.77`; S1 for the vertical corner only. | APPLIED | MOVING_READ1_STAKE.md:625 weighting rule; :640-642 excluded fraction; :665-666 the two rows; :742 step 5; :594 "range `-0.5` to `+1`"; :636 "Its smallest `Delta chi^2` over the whole IceCube range is `12.77`"; :898 S1 "stays the plant for the vertical corner only". |

### Proposed fixes
None. No item in this slice is a wrong number, a wrong cross-reference, a missing `witness:` line or an unnamed plant in a record that is not frozen. Every reviewed document here is frozen (the five stakes and the three DRIFT-2 amendments reviewed), and the review items they carry are applied in the frozen text or its rulings.

### Amendment paragraphs (for OPEN, NEEDS AN AMENDMENT)
No review item in this slice needs one. One record correction found while locating the reviews, not a review item and not counted above, for the lead to place in the next DRIFT-2 amendment:

A1. `DRIFT2_AMEND2.md` (frozen 2026-12-06), header line 3, wrong location of its review and of the pre-review draft. Paragraph: "Correction of a cross-reference in amendment 2's header, made without any read. The header names the review as `drift_a2_review/DRIFT2_AMEND2_REVIEW.md` and the draft before the review as `DRIFT2_AMEND2_DRAFT_prereview.md`, kept beside it. The review is committed at `conformance/omega/drift2_prefreeze/AMEND2_REVIEW.md` (44a03a1a), complete (verdict, PASS list, findings 1 to 15, finding 5(d) carrying the W0 ruling). The pre-review draft (370 lines, md5 `fc6f6615...`) and the review's scripts (`open2/drift_a2_review/`) are not on any ref. No definition, gate, plant, prediction, bar or branch changes."

### Proposed changes to root documents and papers (exact text)
None proposed by this slice. The one open question that touches a root document is READ-1 V1 19 (the lead's): `CLAUDE.md` step 4 reads "A frame is a travel and then a read", while `holon-closure/src/walk.rs`, `step`, applies the coin (the read) before the shift (the travel), as `engine/kernel/src/10_walk.wat` does, and READ-1 section 17 records the code's order as the walk's. No wording is proposed for `CLAUDE.md` until the lead rules which order the header, the code and step 4 carry.

### Not found
- `drift1_prefreeze/REVIEW_V1.md`: on no ref (refs/heads, refs/remotes, refs/bank searched by `git ls-tree -r`; `git log --all` for `drift1_prefreeze/*`), and in no session scratchpad. `DRIFT1_STAKE.md` line 3 says "FROZEN ... after one review round (`drift1_prefreeze/REVIEW_V2.md` ...)" and "V3 applies the research lead's rulings 1 to 4 and `REVIEW_V2.md`": V1 went to V2 by the lead's rulings, and the record names no first review. The drafts `DRIFT1_STAKE_V1`/`_V2` are not committed either.
- `open2/mread_review/MOVING_READ1_REVIEW.md`: on no ref; the text is recovered to scratch (`/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/rec/MOVING_READ1_REVIEW.md`, 583 lines) and is held only there, to be committed. The reviewer's scripts in `open2/mread_review/` and the drafts it reviewed (`open2/MOVING_READ1_STAKE_DRAFT.md`, passes 2 and 3) remain lost.
- `open2/drift_a2_review/` scripts (`train.py`, `train2.py`, `text.py`, `text2.py`, `wall.py`, `w0.py`) and `DRIFT2_AMEND2_DRAFT_prereview.md`: on no ref (A1 above). The review text itself is complete on main.
- `HELD_READS1B_STAKE.md`: no review exists for it on any ref; none of the six held-reads reviews covers it.
- `HELD_CHARGE1_STAKE_V2`, `HELD-READS` drafts v1 to v6, `DRIFT1_STAKE_V2`: the reviewed drafts are not committed; each row is checked against the frozen successor.
- Plant runs of DRIFT-1 at the staked sizes (plants 13 to 22, including 17 and 18 that review items B7 and B11 named): no record on main; `DRIFT1_RESULTS_PART1.md` lists the mode gates only and `DRIFT1_CODE_NOTES.md` reports a lattice-8 smoke of plants 1 to 12. The packet arm (P9, line PKT) is unread (`DRIFT1_RESULTS_PART1.md:3`).

## Part E: RIPPLES-1 to -3 and their amendments, FIRST-HEAT-1 to -3, NU-GAPS-1

Labels F, A, P and U in this part are local to it.

Read-only pass, 2026-12-09, repository at `origin/main` = `1589a890` (worktree `wt-ledger-a`), branches `omega/ripples-reads`
(`09069e3f`), `kernel/lane-w`, `kernel/ripples-lanes`, and 51 `refs/bank` refs. Every APPLIED row was checked against the text
of the reviewed document or its successor; line numbers are those of the file at the ref named. Cheap checks run in this pass
(seconds of CPU, scratch only, no build): the Fig. 28 table's nesting and spike rules and the bars at every staked frequency
(`RIPPLES3_FIG28_COLUMNS.tsv`: 734 columns, 0 nesting violations, 0 spikes, 0 NA; bars `0.00343`, `0.00368`, `0.00292`,
`0.01333`, `0.00381`, `0.00152`, `0.00387`, `0.00559`, `0.01435`, `0.00667`, `0.00337`, `0.02546` as the stakes print them);
the tone count (`22,362` at the prior's top `10^2.1 = 125.893`, `22,363` at the literal `125.9`); the Gamma windows' `A_W` at
`5.7192` and `9.0647` and the maximum of `A_W / bar` over the prior; G0-P1's `|s - 3| = 0.370`, `0.401`; `38.65` and `58.43`
(RIPPLES-2 N4).


### RIPPLES-1 stake review — scratch `/tmp/claude-1000/s/194484402520/scratchpad/ripples_review/REVIEW.md` (review held only in scratch; now committed (see "Reviews brought into the record"))
Reviewed: the draft of `RIPPLES1_STAKE.md`; frozen on main at `0eaaf168` (#313); successors `RIPPLES1_AMEND1.md` (`24a51c74`),
`RIPPLES1_AMEND2.md` (`2a15538a`), `RIPPLES_LANES_RULING1..4.md`, and `RIPPLES1_AMEND3.md` on `omega/ripples-reads`. Searched for a
committed copy: `origin/main`, `stake/ripples1`, `origin/stake/ripples1-amend2`, `omega/ripples-reads`, `kernel/ripples-lanes`, every
`refs/bank` ref: none. Its check scripts (`a.py`, `mellin.py`) and the Planck PDF (`planck/p.pdf`) sit beside it in scratch.
Verdict: FREEZE AFTER FIXES (both parts). Line refs below are `origin/main:conformance/omega/RIPPLES1_STAKE.md`.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | C1's quasi-energy slope is +7 (line P +3), not "+6 or +7" | APPLIED | l.172-178 "Predicted `s_F = +7`, `s_P = +3`"; table l.421 |
| M2 | line I counts the heavy term twice; bound `|S_B/zeta| <= 1.2e-2`, `2.8e-3`; drop `4.0e-4`, `1.9e-4`, G-I's `-2.0e-4` | APPLIED | l.528-537 "`|c_z| <= ... 1.17e-2` ... `2.81e-3`"; G-I l.618; the dropped numbers are absent (grep) |
| M3 | G0-P1's closed form is wrong (`kl = 0.5` at `W_R`'s edge); redesign so the plant moves `s` | APPLIED | l.631-636 redesigned: `p0 = 0.5, p1 = 0.4, ell = 32`, `|s - 3| = 0.370` (`W_R`), `0.401` (`W_S`); recomputed here: `log2(0.5/0.3869) = 0.370`, `log2(0.66/0.5) = 0.401` |
| M4 | G-FS's slope `4 within 0.05` is not derived; gate on the referee's full evaluation; same for G0-P2 | APPLIED | l.605-609 "equals the referee's evaluation ... within `1e-10`"; G0-P2 removed (no `G0-P2` in the file) |
| M5 | C-3 and C-4 read slabs but the exponents were for balls; restate for slabs | APPLIED | l.230-238 slab exponents (`R^0`, `ln R`, `R^(1-beta)`), "A ball's exponent is the slab's plus `2`"; C-3's formula corrected by `RIPPLES1_AMEND2.md` fault 2 |
| M6 | C-3 and C-4 have no gate and no plant; add known answers on C0 and CELL1's `0.4343` | APPLIED | G-SLAB l.610-611, G-CAP l.612-615, plants G-SLAB-P l.650-652, G-CAP-P l.653-654 |
| M7 | the filled band is undefined at the eight cones; stake `C = 1/2` there before the run | APPLIED | l.144-148 "the stake fixes **`C(q) = 1/2`**"; carrier l.557 |
| M8 | the branch table is not exhaustive; add an excluded-hit row and UNREAD | APPLIED | l.689-696 HIT-EXCLUDED and UNREAD rows; ZERO no longer says "outside the hit band" |
| M9 | the hit band widens with `e_L + e_W`; cap it | APPLIED | l.671-672 "a HIT requires `e_L + e_W <= 0.0084`, so `w <= 0.0168`" |
| M10 | the `0.10` edge is not derived; derive or drop the ZERO/NEAR split | APPLIED | l.674-675 one edge `0.50`, "No other edge splits the band"; no NEAR row |
| M11 | G-AN compares a two-point slope with a derivative; use the exact closed-form ratio; add a summand known answer | APPLIED | G-AN l.600-602 "`3 + log2(omega(m d) / omega(2 m d))`"; G-AN-SUM l.603-604 |
| S1 | `f_i = 3.36` is the `K = 2.864` row; take the `a = 3.53` row's own | APPLIED | l.522-526 the argument in the record: the `z0 = 0.01` tables carry no cell width, "so `3.36` is each width's own value"; "The instrument reads `f_i` at each width" |
| S2 | Planck section references corrected | APPLIED | l.543-551 Sect. 9.1, Eq. 88 at the close of Sect. 9.3, Eqs. 90-91 in Sect. 9.4.2, Table 14, Sect. 9.2 |
| S3 | `P_n(0) = T dn/dmu`, not `2T dn/dmu` | APPLIED | l.189 "`P_n(k) -> T dn/dmu > 0` (`n` counting both components)" |
| S4 | compute C2's `(k xi)^2` coefficient before freezing | APPLIED | l.190-196 `c_T = 0.0879`, `1 - 0.868 (k xi)^2`, `-0.035` (`W_R`), `-0.150` (`W_S`) |
| S5 | the modular Hamiltonian is local for a ball only in a CFT; say the walk is not one | APPLIED | l.223-226 Hislop-Longo, CHM; "The walk is not a conformal theory" |
| S6 | `zeta` needs the bath's `rho`; C1's `delta rho` over the bath | APPLIED | l.95-98 "with `rho` **the bath's** energy density ... For C1 ... over the bath's `rho`" |
| S7 | G-L, G-W, G-BEAT bars are chosen; derive them | APPLIED | the chosen bars are gone (no G-L, G-W, G-BEAT, "a tenth", "+0.01"); `e_L`, `e_W` measured and entering the band and NOT READ, l.563-565, 671-677 |
| S8 | line T windows reach `k = 0.68`; add the lattice `k^2` term; T-UNREAD's `0.05` not derived | APPLIED | l.445-448 form `s_0 + p / ln(1/k) + r k^2`, bar `e_L + e_W`; l.715 |
| S9 | HIT must use line T's transfer, as ZERO does | APPLIED | l.692 "its slope transferred to the pivot by line T" |
| S10 | state C2's temperature on the beat (`3T`) | APPLIED | l.186-187 |
| S11 | C3 is a read of C1 and C2, not a candidate | APPLIED | l.148, table l.423 "C3 (a read of C1, C2)" |
| S12 | line I needs a rule for C1 | APPLIED | l.540 "**C1 is exempt**"; l.707 |
| S13 | state `L` for C-3 and C-4 | APPLIED | l.577-582 `L = 256` and `512`, `R <= 64` |
| S14 | G0-P2 is a control, not a plant; gate it or drop it | APPLIED | dropped (absent from the plants list l.626-665) |
| S15 | the question names `A_s` but nothing reads the amplitude; the amplitude bound settles line F | APPLIED | l.30-32 "**The amplitude settles line F first**"; l.110-138 |
| S16 | KKLM is JCAP 0610:006 | APPLIED | l.244, l.776 |
| U1 (item 6, "Line F NONE is derivable") | the Pauli bound caps every quasi-free fermion state at white noise; label C0-C3's line-F reads as confirming it | APPLIED | l.110-138 "## The Pauli bound (derived)"; l.137-138 "C0 to C3's line-F reads confirm this bound; they are not predictions" |
| U2 (item 6, "Missed candidate") | stake a bosonic clock mode, C7, `s_F = +1` | APPLIED | l.403-413 "### C7" |
| U3 (citations) | MSC, de Boer, Abbott-Traschen, Verlinde-Zurek, Afshordi-Magueijo, NBV references were not confirmed | APPLIED | l.767-830 each entry states how it was verified (e.g. l.779-782 MSC "Body read", Afshordi-Magueijo "Main text read through Eq. 19", l.797 Abbott-Traschen "body not opened") |
| C6-M1 | sharp blocks give a cubic anisotropy set by the top tier; stake the window shape; gate on the angle average plus an anisotropy read | APPLIED | l.281-287 window smooth and isotropic inside P-LADDER, offset averaged; l.344-347; anisotropy read l.485-495; G-C6 l.368-373 against the closed form |
| C6-M2 | the `ln 3` ripple's amplitude (`~0.28` for sharp cubes) must be staked against Fig. 28 | APPLIED | line R l.456-499 and branches l.719-727 |
| C6-M3 | the factor `3` is not forced; name P-FACTOR | APPLIED | l.310-313 P-FACTOR named with `6^j`, `9^j`; later `RIPPLES1_AMEND1.md` "P-FACTOR = 3, derived from the beat": the beat forces multiples of `3`, the sky allows only `3` |
| C6-M4 | keep `zeta = (1/3) delta ln N_cells`, drop the `(1/2) delta ln n` line; P-DELTA-N is the missing metric | APPLIED | l.298-305 |
| C6-M5 | G-R6 is wrong as built; known answer on the axis cone; plant a dispersion error | APPLIED | G-R6 l.382-385, G-R6-P l.386-389 |
| C6-M6 | `eps_j -> eps_infinity + O(3^-j)` is forced (frameCos, cone_frames); R6 an instrument gate | APPLIED | l.268-278; G-R6-FIX l.390-393 |
| C6-M7 | C6's line-F branch carries its premises; only the slope transferred to tier 55 enters HIT | APPLIED | l.692 (C6 transferred to tier `55.2`/`54.0`; `56.86`/`56.28` after `RIPPLES1_AMEND1.md`); l.738 |
| C6-M8 | `U^(3^j)` on the beat is ambiguous; fix the power and the order of cubing | APPLIED | l.360-362 `X_j = U_beat(q)^(3^(j-1))`, `Y_(i+1) = (Y_i Y_i) Y_i` |
| C6-S1 | P-PRICE's form is a choice; name it | APPLIED | l.306-309 P-PRICE-LIN and P-PRICE-KRAUS, both read |
| C6-S2 | the amplitude needs `c_P ~ 1e-8` to `1e-9`, owed (122) | APPLIED | l.353-355 |
| C6-S3 | credit AMM on line P only | APPLIED | l.744-747, l.810-813; no AMM credit in C6's section |
| C6-S4 | derive G-C6's bars; print G-C6-P's effect in closed form | APPLIED | G-C6 bars are rounding (`1e-12`), l.368-373; G-C6-P `0.199` l.376-381 |
| C6-S5 | R6-FLAT needs a rule for both `kappa`; line T for C6 in tiers | APPLIED | R6 became G-R6-FIX at both `kappa` (l.390-393); line T in tiers l.450-454 |
| C6-S6 | P-LADDER is the crux; name the per-block read as the route | APPLIED | l.281-297 |
| U4 (Part 3) | the mixture split separates the classes; write C6's one sentence (slope forced, randomness and amplitude a premise) | APPLIED | l.131-138; "C6 in one sentence" l.315-318 |

### RIPPLES-2 stake review — scratch `/tmp/claude-1000/s/194484402520/scratchpad/ripples2_review/REVIEW.md` (review held only in scratch; now committed (see "Reviews brought into the record"))
Reviewed: the draft of `RIPPLES2_STAKE.md` (614 lines); frozen on main at `f623eba8` (#314, 760 lines); successor
`RIPPLES2_AMEND1.md` on `omega/ripples-reads`. No committed copy on any branch or bank ref. Verdict: FREEZE AFTER FIXES. Line refs
are `origin/main:conformance/omega/RIPPLES2_STAKE.md`.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | line L's tripling turn is one line H rules out for a local process; name P-TRIPLE, retitle line L, say line A's history differs | APPLIED | title l.1; l.274; P-TRIPLE l.278-282; "What line L does not read" l.300-304; line A l.589-590 |
| M2 | P-READ moves P-LADDER's grid into the first frame; name P-GRID; independence is P-GRID's | APPLIED | P-GRID l.283-286; l.290-292 "that independence is P-GRID's, not read"; l.103-105 |
| M3 | FLAT/TILTED compares a tier-4 transient with the pivot's tilt; decide on the transferred slope; `A_1` at the pivot's `s` | APPLIED | readouts l.458-464; bars l.559-562; l.574 "`A_1(W)` is the long-ladder first harmonic at `s_*`" |
| M4 | P-CLOCK contradicts P-SIZE and its forced tilt is blue (`+0.032`); add a line-A tilt branch | APPLIED | l.601-620; line A-TILT l.637-643 (CLOCK-KILLED) |
| S1 | `m_n <= W_n` is P-SPREAD's, not a theorem's; say the edge is derived under P-SPREAD | APPLIED | l.189-193; l.263 |
| S2 | units: `m_n / sqrt(n) <= W_n` | APPLIED | l.193-195 |
| S3 | state balanced-ternary uniqueness and the spin unitary; G-KERNEL checks the turn | APPLIED | l.333-336; G-KERNEL l.474-475 |
| S4 | stake the control's `sigma_j` and the plant's `sigma_3` | APPLIED | l.429-434 (coherent `p_2^ctl`, task D-1b); G-CAUSAL plant l.515-517 |
| S5 | G-BOUND plant's sector is tiers 4 and 5 | APPLIED | l.488-491 |
| S6 | use `|p_(j+1) - p_j| <= 3^-j`; the FLAT prediction for `s_4` is not forced | APPLIED | l.352-353; G-BOUND l.487; bars l.559-562 (FLAT decided at the pivot, M3) |
| S7 | G-WIN's W-SHARP `1e-10` compares two quadratures; derive the tolerance | APPLIED | l.503-506 W-SHARP to `1e-4` absolute from the `e^-10` truncation; `RIPPLES1_AMEND2.md` (`5.4e-5` under it) |
| S8 | the pivot tier contradicts frozen RIPPLES-1 (`2 pi`); record the correction by amendment | APPLIED | `RIPPLES1_AMEND1.md` (`24a51c74`); l.128-129 |
| S9 | Barrow states the horizon condition himself (Sect. 4.2, eq. 18, `n <= -1`) | APPLIED | l.228-234 |
| S10 | credit Albrecht-Magueijo on the size; face their eq. (21) as P-SURVIVE | APPLIED | l.225-238; P-SURVIVE l.622-625 |
| S11 | state the Abbott-Traschen point both ways; P-SIZE excludes compensation | APPLIED | l.443-449 |
| S12 | the read's own window is W-SHARP; the other four are P-WINDOW | APPLIED | l.371-376; l.572; prediction l.659 |
| S13 | G-A1 plant's sector is the `n_r` and `A_s` rows | APPLIED | l.632 |
| S14 | remove disclosures of what was not read; state Abbott-Traschen's claim | APPLIED | l.698-702 (claim stated via Robinson-Wandelt); no "not read" disclosure lines remain (grep) |
| N1 | line H is a derivation recorded as a branch; G-H1 exhibits the history | APPLIED | l.248-249; l.265-267 |
| N2 | NOT-BUILT cannot fire; the edge is one-sided | APPLIED | l.556-558 |
| N3 | the pivot tier's half-side is `log2(K1/2) = 89.1`; `A_s` `3.1e-6` to `7.2e-6` | APPLIED | l.606-608 |
| N4 | "about forty" is `38.2` | APPLIED | l.608 "`38.6` to `58.4` times longer" (`3444/89.1 = 38.65`, `5206/89.1 = 58.43`, recomputed; the review's `38.2` was against `90.1`) |
| N5 | `p_5`'s closeness comes from the bound, not `s_infinity`'s form | APPLIED | l.650 "within `(3/2) 3^-5 = 6.2e-3` of it by the bound" |
| N6 | `J = 6` decides | APPLIED | l.466 |
| N7 | name the regime of the unturned cover frame | APPLIED | l.166-168 |
| N8 | the causality control tests the instrument, not the walk | APPLIED | l.440-441 |

### RIPPLES-3 stake review — scratch `/tmp/claude-1000/s/194484402520/scratchpad/ripples3_review/REVIEW.md` (review held only in scratch; now committed (see "Reviews brought into the record"))
Reviewed: the draft of `RIPPLES3_STAKE.md` (535 lines) and `RIPPLES3_FIG28_COLUMNS.tsv`; frozen on main (`3b60525e`, 672 lines;
header "6 must-fix, 12 should-fix, 8 notes, applied in one pass"); successor `RIPPLES3_AMEND1.md` on `omega/ripples-reads`.
`R1.md` and `R2.md` in that folder are copies of the RIPPLES-1 and RIPPLES-2 stakes, not reviews. Verdict: FREEZE AFTER FIXES.
Line refs are `origin/main:conformance/omega/RIPPLES3_STAKE.md`.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | `V` has no staked edge | APPLIED | l.312-314 edge `2 e / Q-bar`; S3 branches l.316-322 |
| M2 | tables do not say "exactly one, the first that applies"; S3 and R3 rows overlap | APPLIED | l.283-284; S3-WANDERING now outside the measured band l.321; R3-EXCLUDED-WANDER requires every `m = 0` harmonic under its bar l.382 |
| M3 | G-CONV's edge and `e` are not derived; name P-TAIL, gate an envelope | APPLIED | P-TAIL l.109-111; envelope and `e` l.255-262; G-CONV l.458-461 (an envelope anchored at `f = 3, 4`, tested at `f = 5, 6`); G-CONV in S3-RED and R3-RED only (S2-RED's list l.306 omits it) |
| M4 | the Fig. 28 table is contaminated; add nesting and spike checks with a planted spike; regenerate | APPLIED | G-FIG l.462-487; header l.3; checked here on the committed TSV: 0 nesting violations, 0 spikes, 0 NA in 734 columns |
| M5 | the 7.8 % reason is wrong where `P` straddles `1/2`; state the reason on `|c_1|/c_0`; drop `(6,4)`, `(13,8)` or give them thresholds | APPLIED | derived range l.224-225; thresholds and sawtooth column l.386-397; l.561-573 "rests on this stated reason, not on a derivation"; `(6,4)`, `(13,8)` "not predicted" |
| M6 | scope every "forces"/"allows only" to its carrier; place AMEND1, RIPPLES-2 and RIPPLES-3 side by side | APPLIED | l.163-164, l.170-196, l.366-367 |
| S1 | name why the lower frames drop out (unpolarised spin) | APPLIED | l.233-234 |
| S2 | use the saturation cutoff, print the constant, pivot bound below `5e-25` | APPLIED | l.239-247 |
| S3 | re-index step 3's shifts | APPLIED | l.235-237 |
| S4 | cite RIPPLES-2's blindness clause; `V` is an instrument check | APPLIED | l.60-62, l.103-106, l.175-182 |
| S5 | print the factor-8 row | APPLIED | l.184-187 (bar `0.00381` after the exact-colour re-read; the TSV gives `0.00381`) |
| S6 | the fit range: `-5.849` to `+1.282`, lever `7.131` | APPLIED | l.288-289; G-SLOPE l.495 |
| S7 | G-CONV's plant can fail to convict | APPLIED | l.459-461 `E_k(6) + 2 B_k(6) + 1e-9`, above the envelope for every value |
| S8 | some tones have no bar; stake a rule | APPLIED | l.328-331 panel top `0.035` outside the frame columns |
| S9 | "`A_W` falls strictly" is derived for the Gamma windows only | APPLIED | l.336-338 |
| S10 | the tones in the prior are more than three; give the count | APPLIED | l.273-276 "`22,362` tones"; recomputed here: `22,362` with the prior's top `10^2.1 = 125.893`, `22,363` with the literal `125.9` the line prints (the extra tone sits past column 1026, under the panel-top rule, where every `A_W` is far below `0.035`; no branch moves) |
| S11 | commit the raster's and the PDF's SHA256 and the extraction tool | APPLIED | l.463-466; the PNG itself committed by `RIPPLES3_AMEND1.md` item 5 (`omega/ripples-reads`, `RIPPLES3_FIG28_CROP.png`); the reader is the Rust host W-3, l.531 |
| S12 | add Neunhäuserer and Lapidus et al. as convergent; widen the screen | APPLIED | l.589-600, l.614-620 |
| N1 | the scale jumps up, not "halves" | APPLIED | l.150-151 |
| N2 | "periodically if rational" is empty | APPLIED | l.161-163 |
| N3 | S2 and R2's only live outcome is RED | APPLIED | l.301-302 |
| N4 | the `(n, 0)` harmonics are in the prior | APPLIED | l.371 `n = 1 .. 22` |
| N5 | tones compared one at a time against a 2-D contour, inherited | APPLIED | l.333-334 states it as RIPPLES-1's line R makes it |
| N6 | "is being drafted now" will be stale | APPLIED | phrase absent (grep) |
| N7 | "far under/above/more" carry no number | APPLIED | phrases absent (grep) |
| N8 | the tail bound is right; G-CONV's plant (S7) | APPLIED | as S7 |
| U1 ("What holds", the bracket-rule maxima) | the maximum of `A_W / bar` for W-GAUSS is `462` at `0.667`; the stake printed `456` | OPEN, NEEDS AN AMENDMENT (A1) | l.375-376 now prints `461` (`0.666`); recomputed here on the committed TSV under the stake's bracket rule: W-GAUSS `462.7` at `log10 0.6662`; W-POISSON `207.9` (printed `208`) and W-ROOT `115.1` (printed `115`) agree |

### `RIPPLES1_AMEND3_REVIEW.md` — branch `omega/ripples-reads` (`67dca8e1`)
Reviewed: `RIPPLES1_AMEND3.md` draft `81a43050`; frozen `36fd32a1` on `omega/ripples-reads` (not on main). Verdict: FREEZE AFTER
FIXES. Line refs are `omega/ripples-reads:conformance/omega/RIPPLES1_AMEND3.md`.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | item 3 omits line P's map `s_zeta = s_* - 4` | APPLIED | l.67 |
| M2 | item 3 omits RED and does not exclude NOT READ reads | APPLIED | l.73 "Each sub-read that is not NOT READ"; l.77 "**RED** if a gate of the line is red, or a call it uses is void" |
| M3 | C6's `e = |s_5|` bound under T-GEOMETRIC only | APPLIED | l.93 "Under either branch its `e` ... is its own `|s_5|`" |
| M4 | "first row that applies to any read" multiplies the seven reads; decide each conservatively | APPLIED | l.74 "the row ... that comes last in that order (its least favourable sub-read decides)"; count stays seven; reported to the lead as a reading he may rule otherwise (`RIPPLES_READS_LOG.md`, step 2) |
| M5 | line T's form at the midpoint; use the exact means | APPLIED | l.52 `x_i`, `y_i` |
| M6 | a voided call must make every gate and line that uses it RED | APPLIED | l.77; l.148 "One difference voids the run" |
| S1 | print the untransferred `s` under T-UNREAD | APPLIED | l.60-62 |
| S2 | `A_2` printed, not compared | APPLIED | l.100-101 |
| S3 | line T decided once; `eps_j <= 0` or non-finite `s_j` is NOT READ | APPLIED | l.89-91 |
| S4 | HIT-EXCLUDED for a C6 series as staked | APPLIED | l.94-95 |
| S5 | the referee's kernel-mode smooth-window leaf equals the lane's; the gate tests the lane's transform | APPLIED | l.126-128 |
| S6 | rebuilt PTX digest; re-run XC6 before G-BIT; name the timing tool | APPLIED | l.142-143; l.22; run: `ripples1_runs/gates/XC6_rerun.txt` on the branch, `RIPPLES_READS_LOG.md` "XC6 re-run on the rebuilt `sxc` GREEN (144,052 records, 0 differ)" |
| S7 | extend the record to every staked raw output | APPLIED | l.153-156 |
| U1 (notes: "pick one") | item 2 sits under both `frameCos` and `witness: none` | APPLIED | l.174 `frameCos` for the density reads; l.179 `none` scoped to "items 1, 2 (the fit), 3, 5 and 9" |
| U2 (notes) | line I's host procedure for C0 is not bound | APPLIED | answered in the record: C0 "is the control and is never a candidate for a branch" (`RIPPLES1_STAKE.md` l.681); l.81 |
| U3 (notes) | the audit's `s0` is predictable | APPLIED | the full replay stands beside the audit, l.146-152 |

### `RIPPLES2_AMEND1_REVIEW.md` — branch `omega/ripples-reads` (`f6ff2d81`)
Reviewed: `RIPPLES2_AMEND1.md` draft `a3aec961`; frozen `6886d992` on `omega/ripples-reads`. Verdict: FREEZE AFTER FIXES. Line refs
are `omega/ripples-reads:conformance/omega/RIPPLES2_AMEND1.md`.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | "every entry within `2e-3`" is false for three W-ROOT cells; read G-LADDER's third clause in two parts | APPLIED | l.134-138; reported to the lead as a reading he may rule otherwise (`RIPPLES_READS_LOG.md`, step 2) |
| M2 | an isotropic window's one direction does not stand for all on the lattice form | APPLIED | l.55-56 "for every window and both forms" |
| M3 | G-ISO names no ladder | APPLIED | l.93-94 G-ISO at `q_j = 1`; the read's `g_4` printed |
| M4 | item 4 skips A-RED and under-cites SIZED | APPLIED | l.112-117 |
| M5 | gates reading the walk's `p_j` run before item 5 commits them; order step 6 | APPLIED | l.104-110; run in that order (`5768bf2f` raw bits alone, then `4341413f`) |
| M6 | disclose the undecoded `pinsd.json` records | APPLIED | l.46-48 |
| M7 | "voids the call" leaves a re-run open; "voids the run" | APPLIED | l.124, l.138 |
| S1 | the two-width order is vacuous; bind `j*`'s bits | APPLIED | l.84-86 |
| S2 | the draw count is `953,650,368` | APPLIED | l.121 |
| S3 | note the two `g_4` estimators | APPLIED | l.72-74 |
| S4 | G-ISO's route is `spec`'s continuum form; `ladpt` serves G-WIN | APPLIED | l.93-94 |
| S5 | G-CAUSAL's control call carries tiers 1 to 5 with `q_3..q_5 = 0` | APPLIED | l.97-98 |
| S6 | bind `J = 5`'s field check to G-DRAW and G-CONE's key check | APPLIED | l.102-103 |
| S7 | name the read's forms | APPLIED | l.74-75 |
| N1 | the `1e-10` clause in kernel mode is bit identity; platform mode makes it independent | APPLIED | l.89-91 "`ripples_d::spec` in platform mode ... an independent check" |
| N2 | `3.0 - s` rounds to `3.0` | APPLIED | l.80-81 |
| N3 | OWED is fair once A-RED is restored | APPLIED | l.112-117 |
| N4 | name the G-LADDER reading as a reading | APPLIED | l.13 "the one reading this amendment makes of a gate" |
| N5 | bind the bits of the directions, the diagonal and `k_i`; W-SHARP's C-7 decides on the `2e4` rule | APPLIED | l.53-56 (`powf`, `ripples_c::direction(Kernel, 32, 32, d)`, `(111)` as `1/sqrt(3)`); the deciding `2e4` rule bound once for C-7, the one implementation for both stakes, in `RIPPLES1_AMEND3.md` l.101-102 |
| N6 | "each alternative misses at least one entry" | APPLIED | l.66 |

### `RIPPLES3_AMEND1_REVIEW.md` — branch `omega/ripples-reads` (`1fca5de4`)
Reviewed: `RIPPLES3_AMEND1.md` draft `7115552d`; frozen `3cb7b9a8` on `omega/ripples-reads`. Verdict: FREEZE AFTER FIXES. Line refs
are `omega/ripples-reads:conformance/omega/RIPPLES3_AMEND1.md`.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | say what the literal gate texts would fire; the wall clause is red on the carrier and no history that holds it is the doubling | APPLIED | l.15-19, l.64-70, record table l.157; l.7-8: this reading is the lead session's, reported to the research lead, who may rule otherwise |
| M2 | put W-SHARP on C-7 in G-TONE, do not drop it | APPLIED | l.87-94, l.159; l.7-8 same note as M1 |
| M3 | the gates that form the moments run before the raw bits are committed; split step 5 | APPLIED | l.140-149 |
| M4 | the disclosure about `pinsdw.json` is wrong | APPLIED | l.24-28 |
| S1 | define "printed to"; name the cells without teeth; M-VACUOUS-SUCCESS | APPLIED | l.74-83; misfits l.173-174 |
| S2 | add W-SHARP's Parseval and G-WIN checks | APPLIED | l.96-100 |
| S3 | bind the span, every tier present; correct the leakage account | APPLIED | l.104-108; l.44-49 |
| S4 | waiting is not RED; `s0`'s bytes; the literal commands; the runner's file; device digests | APPLIED | l.137-138; l.133-134; l.150-151 and M-IDLE-CALIBRATED-TIMEOUT l.176-177; l.122; l.132-133 |
| S5 | tighten two disclosure lines; list `gates1.txt` | APPLIED | l.34-35; l.41-43; l.30 |
| S6 | witness lines for `m_tick_slab_bulk`, `m_tick_slab_perm`; misfits | APPLIED | l.166-167; l.170-176 |
| S7 | bind S3-RED and R3-RED's gate list | APPLIED | l.139 |
| S8 | "four places" is six | APPLIED | l.11 "six places" |
| N1 | the host implements the frozen readings; bring it to items 1-4 before any gate runs and name its committed digest | OPEN, NEEDS A RUN | `ripples3_host.rs` is not committed on `omega/ripples-reads`; it sits untracked in `.claude/wt-ripples-reads` (sha256 `f8604d1e...`, 3 Hann references) beside untracked gate records `ripples3_runs/gates/g-h.txt`, `g-tiers.txt`, `g-fig.txt`, `g-fourier.txt`, `g-tone.txt`, `g-slope.txt`, `g-a.txt` and `provenance.txt` (host `f9c3308c...` and `f8604d1e...`). Owed: the host committed alone and its digest named in the gate records, before any of those gates is read as green or red |
| N2 | G-H table row 89 | APPLIED | item 1.1, l.54-55 |
| N3 | print `pdftoppm -v` | APPLIED | l.116 |
| N4 | a source line for the raster | APPLIED | l.115 |
| N5 | print the Porod-tail bound on W-SHARP's `s_*` | APPLIED | l.99-100 |
| N6 | a full kernel recomputation of `f = 7` would be stronger than the audit (optional) | OPEN, THE LEAD'S | not taken: l.131-136 keep AMEND9's audit (16 blocks plus the first `2^20` sites) |
| N7 | the host is in `holon-kernel-ref` | APPLIED | l.126 |

The file's RANK-JOIN-1 half (`RANK_JOIN1_AMEND1.md`) is not part of this slice and is not ledgered here.

### `first_heat_prefreeze/REVIEW.md` (FIRST-HEAT-1) — main
Reviewed: `first_heat_prefreeze/STAKE_DRAFT.md`; frozen `FIRST_HEAT1_STAKE.md` (with its section "What the review changed",
l.524-610); successors `FIRST_HEAT1_RULINGS.md`, `FIRST_HEAT1_AMEND1.md`, results. Verdict: freeze after these fixes. Line refs
are `origin/main:conformance/omega/FIRST_HEAT1_STAKE.md`.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1 | a spurious half cell of source before the bath turns G2, G4 red and biases `R_0`; trapezoid from `i_s`, G2 edits, G4 plant | APPLIED | l.51-58; G2 l.368-375; G4 plant l.396-397; G1-G6 green on the first build (`FIRST_HEAT1_RESULTS.md`) |
| 2 | the sign may flip; B3 for `Q_max <= 0`; `Q_anti`; columns at `0.01`, `0.05`, `0.1` | APPLIED | l.189-198; l.277; l.283-284; l.92-96. The read confirmed the flip (FH2 DEPARTS, sign flip) |
| 3 | the band is wider than the record's; nine record corners; `2c`, `3c`, tan beta 45/55 as labelled readings (B2c) | APPLIED | l.118-135; B2c l.276; proxy l.209-212 |
| 4 | "runs" carries its model condition (`Delta L = 2` omitted, `Delta L = 1` direction, Yukawa perturbativity) | APPLIED | l.249-259 |
| 5 | G5 cannot pass in double precision; per-cell rounding bound; plant `sv x (1 + 1e-3 N_i)` | APPLIED | l.398-407 |
| 6 | the cap `f <= 1` is hand-picked; `f_peak <= 0.030`; sneutrino at boson number | APPLIED | l.327-336; l.233-236 |
| 7 | FH2/FH3 tolerance not derived; per-cell sum; FH3 on `R_A/R_0` | APPLIED | l.292-295; l.310-315 |
| 8 | the cell edge is the lower 1-sigma edge; NOT READ outcome; FH4 targets `0.9977` | APPLIED | l.137-140, l.274; l.273; l.323-325 |
| 9 | the table's edge claims are false; report both edge columns, NOT READ rule | APPLIED | l.97-98; claims absent |
| 10.1 | G2's plant undefined if arrays start at zero | APPLIED | l.374-375 |
| 10.2 | G3's plant on the last frame | APPLIED | l.381-382 |
| 10.3 | G1(b) and G1(c) have no plants | APPLIED | l.362-363, l.366-367 |
| 10.4 | G6's range is the record's padded by hand; say so | APPLIED | l.411-412 |
| 10.5 | G1(c)'s tolerance: say which | APPLIED | l.364-366 (`1e-3`, `2e-3`, the record's P-1, P-2) |
| 11.1 | `z_i^max` at `K = 2.864` is `3.26` | APPLIED | l.174 |
| 11.2 | `K = 55.2422` at `p = 0.5` | APPLIED | l.110 |
| 11.3 | FH2's expected `R_0` at `a = 1` is `0.181` | APPLIED | l.300 |
| 11.4 | disclose the review's numbers; amend "computed by anyone" | APPLIED | l.441-448 |

### `first_heat2_prefreeze/REVIEW.md` (FIRST-HEAT-2) — main
This is the full review: verdict, M1-M6, m1-m8, minor items, item-by-item 1-7, 5e, sources, off-point values and the script line
(206 lines, ending on "Script: `open2/review2/arith.py`"). The same blob (`3f31403b`) is on main and 24 other refs. The original
under `open2/review2/` and its `arith.py` are lost. Reviewed: `open2/FIRST_HEAT2_STAKE_DRAFT.md` (lost; the committed draft is
`first_heat2_prefreeze/STAKE_DRAFT.md`); frozen `FIRST_HEAT2_STAKE.md` (`47f1db13`, "What the review changed" l.597-643). Verdict:
freeze after these fixes. Line refs are `origin/main:conformance/omega/FIRST_HEAT2_STAKE.md`.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | FH4 is read and on main; the draft treats it as pending | APPLIED | l.64; l.134-145; l.511-513; order of work l.587-595 |
| M2 | the record's bath is `100 T*`; `r_equiv` and `S_req` understated by `1e8` | APPLIED | l.49-57; l.387-399 |
| M3 | assumption (ii) can be broken downward by a squeezed state | APPLIED | l.390; B-ESCAPE(ii) l.421 |
| M4 | E2's number, its citation, and the orthogonal structure | APPLIED | l.281-293 |
| M5 | C's branches are not exactly one; C2, C3 lack bars | APPLIED | l.170-179; l.159-168 |
| M6 | E's bath-filled start is an injection at equilibrium | APPLIED | l.252-259 |
| m1 | E1's value exists unread in `table_m3.txt`; disclose; add G-E4 | APPLIED | l.197-203; G-E4 l.308-310 |
| m2 | G-D1's plant cannot turn red | APPLIED | l.117-120 |
| m3 | D1's FLAT bar `1e-3` is by hand | APPLIED | l.110-113 |
| m4 | E's branch precedence and scope | APPLIED | l.266-268 |
| m5 | G-E1's rungs | APPLIED | l.297 |
| m6 | G-E3's plant is trivial; write the ratio as the rule's | APPLIED | l.305-307; l.220-221 |
| m7 | B and A decidable today; A-STANDS under B-HOT too strong | APPLIED | l.360-369 (A-HOT-OWED); l.419 B-BLOCKED at freeze |
| m8 | C1's `m_phi <= V^(1/4)` bar is not derived | APPLIED | l.149-157 |
| U1 (minor, `T_max` mixing) | use one `T_max`, label the rounding | APPLIED | l.26-30, l.51 |
| U2 (minor, band wording) | `+-0.35 %`; `r < 0.032` as a labelled reading | APPLIED | l.31-32 |
| U3 (minor, `A_s` citation) | cite 1807.06209 | APPLIED | l.28 |
| U4 (minor, G-B1 plant) | say which effect is checked | APPLIED | l.431-433 |
| U5 (minor, graviton decoupling) | quote `Gamma/H` at the first frame; the thermal start is an initial condition | APPLIED | l.340-342 |
| U6 (minor, ranking text) | text contradicts the table | APPLIED | l.69-71 |
| U7 (minor, E's cost) | 15 `kappa` cells x 2 starts x 3 rungs | APPLIED | l.65 |
| U8 (minor, "record's own inputs") | the one-Dirac-mass assumption is not a record input | APPLIED | l.206-208, l.216-219 |
| U9 (minor, middle state) | stake the middle state | APPLIED | l.229, bar l.261-262, branches "per state" l.266 |
| U10 (minor, D-TAU, D-OPEN) | restrict D-TAU's consequence; D-OPEN before D-LIN | APPLIED | l.100-106 |
| U11 (minor, item 7) | the sentence on main in `FIRST_HEAT1_AMEND1_RESULTS.md` should cite the frozen stake and state no closure the stake does not make | OPEN, FIXED NOW (`1ee3cda0`) | the stake names it (l.570-574) but `origin/main:conformance/omega/FIRST_HEAT1_AMEND1_RESULTS.md` l.29-32 still reads "the stake of campaign 117 finds the decay of a field heavier than the CMB allows, and gravitational production far outside its working range"; the read is C-UNPRICED at the measured width (`FIRST_HEAT2_RESULTS.md`, row C) |
| U12 (M4 side note) | under one Dirac mass the `Delta L = 2` washout of the `m1` direction is about `exp(-0.15)` to `exp(-0.44)`; deserves its own stake | OPEN, NEEDS A RUN | named "its own stake" l.556-561; owed as campaign 121 (`CAMPAIGNS.md` l.727-731): the `Delta L = 2` term added to the two-sector walk and the excess read with it on, the bar first. No stake on main or any branch |
| U13 (item 5a) | name assumption (v), GR's Friedmann equation | APPLIED | l.43; B table l.393 |
| U14 (item 5b) | the first frame is an initial condition, not equilibrium; the radiation law has no footing above `M_red^4` | APPLIED | l.338-346 |
| U15 (item 5e) | route (iv) moves the whole scalar sector into the initial state | APPLIED | l.401-413; B-HOT l.422 |

### FIRST-HEAT-3 and FIRST-HEAT-2 E2 stake review — recovered, scratch `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/rec/FH3_E2_REVIEW_body.md` (review held only in scratch; now committed (see "Reviews brought into the record"))
Recovered by `ledger-omega` from the session transcript (subagent `ae43b921a5a872d5c`, "Review FH3 and E2 stake drafts", opus,
2026-12-07T08:12Z). The fixes were applied as Edits by `a973fd88e2412f447` to `open2/FIRST_HEAT3_STAKE_DRAFT.md` and
`open2/FIRST_HEAT2_E2_STAKE_DRAFT.md`; the extraction is `/tmp/claude-1000/s/194484402520/scratchpad/ledgerA/rec/raw_a973fd88e2412f447.txt`.
No committed copy exists on any ref. Verdict: **FIRST-HEAT-3: freeze after these fixes. E2: not ready.**

**FIRST-HEAT-3 half.** Reviewed: `open2/FIRST_HEAT3_STAKE_DRAFT.md`, committed as `first_heat3_prefreeze/STAKE_DRAFT_as_reviewed.md`.
Frozen as `FIRST_HEAT3_STAKE.md` (`9889dcef`). Line refs are `origin/main:conformance/omega/FIRST_HEAT3_STAKE.md`.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| FH3-M1 (L151) | `sqrt(8 pi^3 g*/90)` is `25.109`; write `h = 1.66 sqrt(g*) = 25.1067` (`frame.rs` `HUBBLE_COEFF`) | APPLIED | l.172-173 |
| FH3-M2 (L52-57, G-H2) | count the capacity per cell area, `0.7519 a^(3/2)` (`4.99` at `a = 3.53`, fits only below `a = 1.21`); G-H2 prints both; add a capacity-exceeded branch | APPLIED | l.59; G-H2 l.223-225; B-OVERFULL l.254, A-OVERFULL l.270, placed before B-ACCEL l.261-262 |
| FH3-M3 (L67-68, L70) | T-W is a premise: P-TW (quantised TT part, one walker per mode and helicity, test owed); G-T1 is only a Riemann sum; state the step convention | APPLIED | P-TW l.84; Riemann sum l.97; step convention l.91 "applied on the step from frame `n` to frame `n + 1`". P-TW's test stays owed (l.342, l.388) |
| FH3-M4 (L250) | B-HOT-QUIET follows from H0 and S-TH by construction; add "it is not a hit; the run checks the walk's discreteness only" | OPEN, THE LEAD'S | applied at l.283 "**B-HOT-QUIET is true by construction of H0 and S-TH; it is not a hit.**" The item asks to label a prediction "not a hit". Question for the research lead: does the frozen phrase stand under the maximal of 2026-12-07 ("A hit means we were right or we converged ... Never report either as 'not a hit'"), or is it reworded by amendment, for example to "B-HOT-QUIET is forced by H0 and S-TH; the run checks the walk's discreteness"? |
| FH3-M5 (L246) | "the thermal start is the walk's own first frame" is FIRST-HEAT-2's A-STANDS wording; use A-HOT-OWED's text; FH2's B-BLOCKED / A-BLOCKED stand | APPLIED | l.273; l.275 "FIRST-HEAT-2's recorded B-BLOCKED / A-BLOCKED stand on its record" |
| FH3-N1 (L38) | "no superhorizon epoch" reads backwards; write "no horizon-exit epoch" | APPLIED | l.39 |
| FH3-N2 | `Q_bar` on a random-phase `k^3` spectrum is a heuristic, harmless only through the 70-order margin | APPLIED | l.141 |
| FH3-N3 | W is a fifth lane of S1X, not an amendment inside the four | APPLIED | l.210 |
| FH3-N4 | credit Gasperini-Giovannini-Veneziano and Bhattacharya-Mohanty-Nautiyal (from memory) | APPLIED | l.329-333; opened at abstract level after the freeze, `FIRST_HEAT3_STEP2_SOURCES.md` ("no number in the stake moves") |

**E2 half.** E2 is FIRST-HEAT-2's arm E2 (campaign 117, candidate E; omega). Its stake is a draft, never frozen and never
committed to `conformance/`; it sits only on the unpushed branch `papers/drafts-2026-12-07` at
`papers/drafts_open/FIRST_HEAT2_E2_STAKE_DRAFT.md`, beside its `.as_reviewed.md`. By rule, nothing from that branch is quoted
here: each row cites the draft by path and line only ("source on the unpushed drafts branch"). On main, `RANK_JOIN1_STAKE.md`
l.91 refers to the draft. Which `K_1` holds is campaign 130.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| E2-M1 (L158-161) | the overlap limits came from linearising; protection needs `p <= 2.30e-3`; at overlap one half, `E2 = 0.50` | APPLIED | source on the unpushed drafts branch, l.200-210, l.307-312 |
| E2-M2 (L39) | "Sum p K" holds only at `p = 1` | APPLIED | source on the unpushed drafts branch, l.44-47 |
| E2-M3 (L61-63) | C-M contradicts KEYSTONE-1 line N (a physical two-way choice); replace it with Premise P-CM | APPLIED | source on the unpushed drafts branch, l.66-76, l.315-320 |
| E2-M3b (same item) | no operational definition exists of a read that produces a Majorana (`Delta L = 2`) mass | OPEN, NEEDS A RUN | source on the unpushed drafts branch, l.77-78, l.340-344. Owed: a stake that defines a read on the walk producing a `Delta L = 2` mass, then the run that reads the Majorana term |
| E2-M4 (L150) | `E2 = 1` follows from P-CM by construction; add "it is not a hit" | OPEN, THE LEAD'S | source on the unpushed drafts branch, l.91-92, l.196-197. The draft carries the reviewer's wording. Same question as FH3-M4: does "it is not a hit" stand under the maximal, or is it reworded before E2's second review and freeze? |
| E2-M5 | `K_1 = 2.864` was picked silently: print a `K_1 = 0.745` column, or name the lead's decision | APPLIED | source on the unpushed drafts branch, l.36-40, l.228-232, l.326-328 |
| E2-N1 | KEYSTONE's `0.667` meV against `m_D^2/M = 0.583` meV must be accounted for | APPLIED | source on the unpushed drafts branch, l.98-103 |
| E2-N2 | add Nardi-Nir-Roulet-Racker, Abada et al. and Vives | APPLIED | source on the unpushed drafts branch, l.282-284 |

### `first_heat3_prefreeze/AMEND1_REVIEW.md` (FIRST-HEAT-3 half) — main, and `kernel/lane-w`: byte-identical
Reviewed: `FIRST_HEAT3_AMEND1.md` draft `470ed653` (`AMEND1_DRAFT_as_reviewed.md`); frozen `FIRST_HEAT3_AMEND1.md` on main. Verdict:
FREEZE AFTER FIXES. Line refs are `origin/main:conformance/omega/FIRST_HEAT3_AMEND1.md`.

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| M1 | A2 readable once G-A is green, A's branch taking whatever B gives | APPLIED | l.80-81 |
| M2 | plant 2 convicts only if the true order is in `[0.98, 1.05]`; row 4 | APPLIED | l.57-59, l.66-67; `first_heat3_run/GA.txt`: order `1.0011`, `1.0010`; plant `1.5011` convicts |
| M3 | plant 1's row 3 against the record's `A_th` | APPLIED | l.62-64; `GA.txt` plant `-2.7193110e-3`, `5.84e+4` of the bar |
| M4 | the letter condition (a), XW6, `LANE_W_LOG.md` | APPLIED | l.31-33 |
| M5 | G-A pins the base-grid builder while A2 uses `late_on` on `ext_grid`; the owed `SPEC_S1X_AMEND8` amendment reruns G-A on A2's builder before A2 | OPEN, NEEDS A RUN | stated as owed at l.74-80; not written: `kernel/lane-w:engine/kernel/LANE_W_LOG.md` l.23 "FIRST-HEAT-3 A2 still waits on: (1) an amendment to SPEC_S1X_AMEND8 ... (2) G-A's rows 1 to 4 rerun on that builder's tables at z_s = Z0 ... and G-A2x". The run reads rows 1-4 bit for bit and G-A2x's step plant on that builder, then A2 |
| S1 | plant 1 changes `N_i` alone; a late-start positive control | APPLIED | l.62-65; `GA.txt` control `-1.8988103e-5`, `-1.4450308e-3` exact |
| S2 | print row 3's ratio and the record's string | APPLIED | l.54-55; `GA.txt` "the kernel's string ... equals the record's" |
| S3 | the before-build binding is `SPEC_S1X_AMEND8` | APPLIED | l.6-7 |
| S4 | "then G-A" is a sequence | APPLIED | l.81-82 |
| CODE | `gate_w/fh3_ga.sh` does not exist; nothing checks row 3's bar, the string, the order or the plants | APPLIED | the gate runs: `kernel/lane-w:engine/kernel/gate_w/fh3_ga.mjs`; its log `origin/main:conformance/omega/first_heat3_run/GA.txt` checks all four rows, both plants and the control, G-A GREEN |
| CODE-a (found by this ledger while checking CODE) | the frozen amendment names the script `engine/kernel/gate_w/fh3_ga.sh`; the script is `fh3_ga.mjs`, on `kernel/lane-w` only | OPEN, NEEDS AN AMENDMENT (A2) | l.88; `git ls-tree kernel/lane-w` lists `engine/kernel/gate_w/fh3_ga.mjs`; no `fh3_ga.sh` on any ref |

### `nu_gaps_prefreeze/REVIEW.md` (NU-GAPS-1) — main
Reviewed: `nu_gaps_prefreeze/STAKE_DRAFT.md`; frozen `NU_GAPS1_STAKE.md` ("What the review changed" l.116-126). Verdict: freeze after
these fixes. Line refs are `origin/main:conformance/omega/NU_GAPS1_STAKE.md`. NU-DERIVE-1 records no review (below).

| item | the item in one sentence | status | evidence |
|---|---|---|---|
| 1a | the 468-form family is undefined; define it or say it was not recorded | APPLIED | l.17-19 |
| 1b | the `m1` band `1.63` to `2.81` meV has no source | APPLIED | removed; l.119-120 |
| 2 (residual, `1.61` meV) | R2 uses the identity value, not the walk's `1.61`; name the choice | APPLIED | l.27-29 |
| 2a | add that `m_light = rho_Lambda^(1/4)` was identified at `98cae98` before the rule, and that `rho_Lambda^(1/4) ~ sqrt(Dm2)` was a known coincidence | OPEN, THE LEAD'S | not in the stake; l.10-11 says only "The research lead keeps the record of the order, with times". Question for the research lead: is this disclosure added to NU-GAPS-1 by amendment, with `98cae98` (`FRAME_JOIN1_STAKE.md`, 2026-11-29) as the identification's commit, and is the known coincidence stated? |
| 2 (R1, R2 not independent) | R1 and R2 are not independent tests | APPLIED | l.59-60 |
| 3a | H is nearly free at 2.7 %; grade it (0.5 %, branch C), print the table | APPLIED | l.75-106 |
| 3b | add the period-4 continuum | APPLIED | l.47-49 |
| 4 | name the convention `Dm2_31 / Dm2_21`, the `Dm2_32` value, the `Dm2_ee` rule | APPLIED | l.53-57 |
| 4 (ordering) | normal ordering is a prediction; inverted kills | APPLIED | l.61; l.99-100 |
| 4 (no `m1`) | R1 needs no `m1` | APPLIED | l.53 "(no input at all)" |
| 5a | three sigma is a convention; the table beside it | APPLIED | l.86 |
| 5b | asymmetric errors and profile likelihoods | APPLIED | l.82-84 |
| 5 (correlation) | "none published in the supplement" | APPLIED | l.84-85 |
| 5c | define "published" | APPLIED | l.77-80 |
| 5d | two results on one date within 10 % precision: report both, H needs both; K needs the reference result | OPEN, THE LEAD'S | l.80-81 takes the smaller uncertainty as the reference and K needs it (l.99); "H needs both" is not adopted. Question for the research lead: is H, for two same-date results whose relative uncertainties lie within 10 % of each other, required to hold on both (the review's rule), by amendment before any qualifying result is read? |
| 5e | drop the band; test R2 at the identity value | APPLIED | l.58-60; l.119-120 |
| 6 | R3 is a disjunction that cannot fail; restate it as where the rule fails | APPLIED | l.63-73 (the review's replacement text) |
| 6 (K-R3) | the sum bound or `N_eff` applied to a state the stake says exists is a documented failure (K-R3), not an open point | OPEN, THE LEAD'S | the stake records R3 as "an unmet requirement of the rule" (l.72), with no K-R3 branch. Question for the research lead: is R3's tension recorded as a K branch of the rule (K-R3), as the review asks, or does it stand as an unmet requirement owed to a selection-rule stake? |
| 7.1 | the three states are chosen, not selected | APPLIED | l.47-49 |
| 7.2 | "move in exactly three ways" is wrong | APPLIED | l.33-36 |
| 7.3 | both fits count as zero | APPLIED | l.23 (the identification-order part is row 2a) |
| 7.4 | no branch confirms the rule | APPLIED | l.102-103 |
| 7.5 | add that J1's ratio `1.929` sits at the edge of its band, so `m1` spreads 25 % from the walk alone | OPEN, THE LEAD'S | not in the stake (l.27-29 names `1.61` and `1.929` only). The item asks to add a caveat to the frame's `m1`. Question for the research lead: is that caveat added to NU-GAPS-1 by amendment, or does the stake's statement of the identity value as a stated choice stand? |

### Proposed fixes
F1. `conformance/omega/FIRST_HEAT1_AMEND1_RESULTS.md` on `origin/main` (a results record, not frozen, not a root document). Old:
`supply such a source is not in the record: the stake of campaign 117 finds the decay of a field`
`heavier than the CMB allows, and gravitational production far outside its working range; only`
`preheating is not expected to be closed, and nothing in the tower supplies it.`
New:
`supply such a source is not in the record: campaign 117 (`FIRST_HEAT2_STAKE.md`, candidate C) reads`
`C-OUT at one Planck length and C-UNPRICED at the measured width (`FIRST_HEAT2_RESULTS.md`): the inflaton's`
`decay is closed by slow roll (`2M` is `273` times `H_inf`), and a modulus (no field named on the record),`
`gravitational production (its suppression law above `M/H_inf = 137` not read) and preheating (sign and`
`spectrum not computed) are unpriced; nothing in the tower supplies one.`
Evidence: `origin/main:conformance/omega/FIRST_HEAT2_RESULTS.md`, table row C: "**C-OUT** at one Planck length ... **C-UNPRICED**
at the measured cell width: a modulus (no field named on the record), gravitational production (its suppression law not read),
preheating (sign and spectrum not computed)"; `FIRST_HEAT2_STAKE.md` l.155-168 (`273`, `137`); the review's own fix
(`first_heat2_prefreeze/REVIEW.md` l.133).

Records to copy into the record (no text change): the three scratch reviews, each committed alone beside its stake, e.g.
`conformance/omega/ripples1_prefreeze/REVIEW.md` from `/tmp/claude-1000/s/194484402520/scratchpad/ripples_review/REVIEW.md`,
`conformance/omega/ripples2_prefreeze/REVIEW.md` from `.../ripples2_review/REVIEW.md`, `conformance/omega/ripples3_prefreeze/REVIEW.md`
from `.../ripples3_review/REVIEW.md` (their Python check scripts stay out of the repository under the no-Python rule; name them in a
line).

### Amendment paragraphs (for OPEN, NEEDS AN AMENDMENT)
A1. `RIPPLES3_STAKE.md`, for the RIPPLES-3 review's bracket-rule maximum (U1): "Line R3's tail bound for `m > 512` compares
`|c_m| <= V_tot / (2 pi m)` with the largest `A_W / bar` over Planck's prior. Under the stake's own bracket rule on the committed
`RIPPLES3_FIG28_COLUMNS.tsv`, that largest value is `462.7` for W-GAUSS at `log10 omega = 0.6662`, not the printed `461`; W-POISSON
`207.9` and W-ROOT `115.1` stand as printed (`208`, `115`). The host computes the maximum from the table and the closed forms, and the
printed W-GAUSS figure is corrected to `463`. The tone set's upper edge is Planck's prior, `10^2.1 = 125.893`, which gives the
printed `22,362` tones. No bar, branch or prediction moves; what was seen: the committed TSV and the Gamma closed forms, no walk
value." witness: none (a printed figure of host arithmetic; no Lean statement names it).

A2. `FIRST_HEAT3_AMEND1.md`, for CODE-a: "Section 3 names the gate's script `engine/kernel/gate_w/fh3_ga.sh`. The script that ran
G-A is `engine/kernel/gate_w/fh3_ga.mjs` (`kernel/lane-w`), whose log is `conformance/omega/first_heat3_run/GA.txt` (G-A GREEN at
both widths, both plants convict). The name is corrected to `fh3_ga.mjs`; the script lands on main with lane W. No row, bar, plant
or branch moves; what was seen: `GA.txt`." witness: none (a file name).

### Proposed changes to root documents and papers (exact text)
None from this slice. (Campaign 121 already carries the `Delta L = 2` run owed by FIRST-HEAT-2 U12.)

### Not found
- FIRST-HEAT-1 review's scripts and logs `r1_formulas`, `r2_grid`, `r3_diag`, `r4_g5`, `r5_sign` (`.py` and `.log`): the frozen stake
  says "in `review/`" (`FIRST_HEAT1_STAKE.md` l.623-624); not on main (the folder holds `expect.log`, `proxy.log`, `proxy_nt.log`,
  `review_fix_arith.log`, `z90.log`), any branch, any bank ref, or scratch.
- FIRST-HEAT-2 review's original `open2/review2/FIRST_HEAT2_REVIEW.md` and `open2/review2/arith.py`, and the reviewed
  `open2/FIRST_HEAT2_STAKE_DRAFT.md`: lost with `open2/`. The main copy of the review is complete (see its section).
- NU-GAPS-1 review's scripts `scratchpad/nu/review/a.py`, `b.py`, `c.py`: not in scratch or the record.
- NU-DERIVE-1: no review is recorded. `NU_DERIVE1_CRITERIA.md` was committed alone before the attempt with no review;
  `nu_derive1/ATTEMPT_2.md` cites `open2/FIRST_HEAT2_STAKE_DRAFT.md` (l.107, l.182) as a source, not a review.
- The RANK-JOIN-1 half of `first_heat3_prefreeze/AMEND1_REVIEW.md` is outside slice E and is not ledgered here.
