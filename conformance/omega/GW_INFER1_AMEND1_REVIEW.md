# GW-INFER-1 amendment 1: the independent reads

Seven reads of `conformance/omega/GW_INFER1_AMEND1.md`, each by fresh readers (the seventh by one). Every reader
was given the frozen stake (`GW_INFER1_STAKE.md`), `PROCESS.md`, the amendment as it then stood and the instrument's
interface document (`engine/kernel/gw_infer1/README.md`; the first read, its sections 9.13 and 14). Besides, the
first and fourth reads were given the sheet, and the second its path; the first, `pingw.rs`; the second, the brief of
the interface document's author, to check one sentence of the amendment's item 6. Each read from the second on was
given the returns of the reads before it (the third, the second's only; the seventh, all six); the second and third,
the changes since the committed texts (`git diff`); the fourth to seventh, the two texts as the read before them saw
them and the changes since; the third and fourth, the scripts that made the mend before them; the fifth to seventh,
the table of what was done with each finding of the read before them, given below; the sixth and seventh, also the
scripts of the reads before them, to check the amendment's account of what each read was given. Readers also opened
other files of the repository; each reader's text cites the files its findings rest on. No reader had any of the
blind author's files, ran an engine, a gate, a build or a timing, or opened a ref under `refs/bank/`. The one question
of each read is `PROCESS.md`'s ("Amendments"): does any item change a criterion (a rule, an answer, a bar, an
expected value, or what a gate counts as caught)? Each reader's text is given whole, as returned; its headings are set
three levels down. The seventh read's findings were applied in the amendment and in the interface document, and the
texts so mended are the ones committed.

## The answers

| read | on | answer |
|---|---|---|
| first, reader 1 | the draft, `27baf4d2e` | item 1 changes a criterion (what G9 counts as caught for plant P9); items 2 to 6 change none |
| first, reader 2 | the draft, `27baf4d2e` | no item changes a criterion |
| second, both readers | the text mended after the first read | items 2 to 6 change no criterion; item 1's points 1 to 7 carry out the frozen text and act on no changed criterion; the ruling asked under (b) is the changed criterion and is not in force |
| third, both readers | the text mended after the second read | no change of the second mend changes a criterion: on a working instrument G9's verdict and rule 7's answer are the frozen text's in every case the frozen text decides; two places where the interface document's row (i) was stricter than the stake's were found: a mark absent or doubled on a trial of the part, read as a red row, which arises only from a fault of the instrument and is now a fault of the gate (item 1, points 2 and 6); and a clause that turned row (i) red on a fetch of a file outside the arm's list, now removed (the interface document's section 14, item 21) |
| fourth, both readers | the text mended after the third read | no change of the third mend changes a criterion: on a working instrument G9's verdict, the convictions of P9 and P9b and rule 7's answer are the frozen text's in every case the frozen text decides; the clause holding a trial's fetches to its own query added a red row firing only on a fault of the instrument, and is now a fault of the gate, read on the arm's files only (item 1, points 2 and 6) |
| fifth, both readers | the text mended after the fourth read | no change of the fourth mend changes a criterion: on a working instrument G9's verdict, the convictions of P9 and P9b, and rule 4's and rule 7's answers are the frozen text's in every case the stake decides; point 6's void of the sessions after a fault that no reread clears goes beyond stake section 18 item 4 without contradicting it, a reading of the session's where the stake names no step (item 1, point 6); the gate's program as designed read every row before it printed the plants' counts, against point 2's order (mended in the interface document, its row W1) |
| sixth, both readers | the text mended after the fifth read | no change of the fifth mend changes a criterion: on a working instrument every gate's verdict, every plant's conviction and the rules' answers are the frozen text's in every case the stake decides, G7's, G9's and G10a's among them, and rules 4 and 7 under the void and seal paths; the split paragraph and item 1's in-force heading did not name point 6's reading, and the head's sentence on it lacked point 6's bound (mended); two cases of gate G7 were read in the interface document without being listed: P7b with a count of zero, which the criteria reader held silent, asking for G7 red as point 5 reads P9, and the builders reader held carried out by the document's reading (the session reads it by the stake's misfit row M-EMPTY-SECTOR), and P7 with no form whose count is nonzero, where the session's reading is G7 red (both now in its section 14, items 39 and 40, and both go to the research lead with point 5); the gate library could not name the file to which a gate over sealed lines writes an error (mended in the interface document, its row X1) |
| seventh, one reader | the text mended after the sixth read | no change of the sixth mend changes a criterion: on a working instrument every gate's verdict, every plant's conviction and the rules' answers are the frozen text's in every case the stake decides, G7's among them for P7b at a count of zero (decided by the stake's misfit row M-EMPTY-SECTOR) and for P7 with no nonzero form (the reading of G7 red holds), G9's, G10a's, and rules 4 and 7 under the tagged packs and the void seal; no changed line opens a path for a sealed time; on the record, one clause was false (what `gate()` took), the readers' difference on P7b was not shown, and the reading of G7 red with no form of P7 was named neither in the head nor in point 5 (all three mended) |

The first reader's answer on the draft is the record: the amendment's title says that item 1 changes a criterion, and
its rulings (a) and (b) go to the research lead and are not in force.

## First read, on the draft (`27baf4d2e`)

### Reader 1

#### GW-INFER-1 amendment 1: the independent read

**Answer: item 1 changes a criterion.**

##### Read for this review

- `PROCESS.md` 76-78 ("Amendments") and 133-135 (the standing approval: it "does not cover a changed criterion").
- `conformance/omega/GW_INFER1_STAKE.md`:
  - section 4, 254-278, with the COLD row at 271 and HOT's expectation at 276-277;
  - section 6, 296-426: refusals, G12, rules 1, 2 and 7, the speed-rule form at 336-347 and the seal lines at 373 and 414-415;
  - section 7, from "Groups, bands" at 451 to 541: L at 454-455, own band at 457, the named cell at 480-482, the seal at 516-530, sessions and parts;
  - section 8 whole, 542-680: order at 548-550, G1 at 555, G2 at 560, G3 at 566, G9 at 634-645;
  - section 11, 764-771;
  - section 14, 847-895: the rows M-PROVENANCE-OVERREACH 855, M-PLANT-OBS 856, M-PLANT-SECTOR 857, M-CONTROL-CANNOT-FAIL 858, M-CACHE-KIND 863, M-LEGS-SHARE-A-FOOT 871 and M-EMPTY-SECTOR 884;
  - section 18, 974-994.
- `conformance/omega/GW_INFER1_SHEET.md` sections 0, 4, 7, 8 and 9.
- `conformance/omega/GW_INFER1_AMEND1.md`, all 182 lines.
- `engine/crates/holon-kernel-ref/examples/pingw.rs` (419 lines) and the file functions in `src/goldworm.rs`.
- For context only: `engine/kernel/gw_infer1/README.md` 9.13 and 14.
- `git log --oneline -8`, `git show --stat` of 27baf4d2e and eb9231eac, `git status --short` (empty) and `ls engine/kernel/gw_infer1` (README.md only; no `gwrun.rs` exists).
- No engine, gate, build or timing harness was run. No ref under `refs/bank/` was opened.
- The amendment file was opened whole before the stake's sections. Every answer below rests on the stake lines cited, not on the session's answers.

##### Item 1. Plant P9 (G9)

**Answer: changes a criterion, namely what a gate counts as caught.** The stake's text supports the amendment's reading as the plant's intent. The literal conviction condition still moves.

**Quotes.** Amendment lines 37-42 match stake 634-636 (G9's defences and rows), 641-642 (P9) and 644 ("Nonzero in") word for word.

**Facts.**
- With `Cache-Control: no-store` no cache stores the response. RFC 9111 section 5.2.2.5 says a cache "MUST NOT store any part of either the immediate request or the response" and must not use it for another request. This is cited from the standard's text without network; Chromium's HTTP caches honour it.
- So a plant that turns off only the cache switch and the unique query, with the committed server, fetches every file twice. Its log shows no missing fetch, and the stake's stated consequence does not occur.
- Its two trials share one process, so row (ii) is red by construction.

**Two readings of "the log shows a missing fetch and G9 FAILS if it stays green".**
- (A) "it" is G9, the gate. P9 counts as caught whenever G9 is red on either row. This is the grammatical reading. With the staked construction, P9 is then always caught by row (ii), cannot fail (M-CONTROL-CANNOT-FAIL, 858), and leaves its own sector, "the fetch of the arm's files (P9)" (644), empty.
- (B) The missing fetch names row (i) as the row that must convict. The sector line (644) and M-CACHE-KIND's "plants P9 (HTTP cache) and P9b (one process)" (863) support (B) as the intent.

**What the amendment does.** It binds (B). P9 is convicted only when the plant's fetch log is short by at least one fetch, and row (ii) "is not what convicts P9" (64-65).
- An outcome where G9 is red by row (ii) alone was a catch under the frozen sentence. Under the amendment it is a failed plant.
- The amendment's caught set is a strict subset of the staked one, so the rule is stricter. A stricter rule is still a change in what the gate counts as caught.
- The plant's construction also moves: the copy of the server sends `max-age=3600`.
- Under `PROCESS.md` 76-78 the item's title must say so and it goes to the research lead. The standing approval does not cover it (133-135).

##### Item 2. Where COLD's counts are printed

**Answer: does not change a criterion.** The counts decide no answer. Their staked role, a sector seen non-empty before its gate (P7b's sector in G7; M-EMPTY-SECTOR, 884; "with its count printed before the gate that reads it first runs", 546-548), holds: the bound prints them before G4, G5, G7, G12 and the equality part.

**Quotes.** 271 ("are printed before any gate reads COLD") and 566-567 match.

**Facts.**
- G3 digests the bytes of all 27 cores, COLD among them (566).
- The counts are of products `zc*hq`, values `a`, products `a*yc` and entries `e` in block 0 at step 0 of T1 (271), so they need a forward pass.
- The sheet assigns them to `eval.mjs --count-subnormal` (sheet sections 4 and 7).
- G1 (555-556) also names every core by sha256 and runs before G3 (548). Under the amendment's own reading of "reads", G1 also reads COLD before the counts, so the bound is consistent only under "reads a value of COLD" (finding 8).

##### Item 3. "A cell whose own nulls exceed L is named"

**Answer: does not change a criterion.** It is a printed line beside the false-separation figure. "Separated" (456-457) and the bound are unchanged.

**Quotes.** 480-482 and 454-455 match.

**Facts.**
- L is taken over every non-void null of every cell of the group in all three sessions (454-455).
- The own band both comparers compute is `own_L` over the cell's own non-void, non-absent nulls (sheet section 9), which G10b holds EXACT (670).
- So own_L ≤ L always, and the staked sentence names nothing. In plain words, "its six nulls" (457) would also count the nulls of a void session; the comparers do not.
- The replacement leaks sealed information in groups KS and COLD (finding 2).

##### Item 4. G2's H-R through `pingw`, and G1

**Answer: does not change a criterion.** G2's rows and P2, and G1's EXACT condition and P1, are as staked.

**Quotes.** 555-556 and 560-561 match.

**Facts.** The claim that `pingw.rs` opens no core file and no sequence file is confirmed.
- Its only filesystem calls are `create_dir_all` and `std::fs::write`.
- Its cores come from `synthetic_core(q, at)` and its sequences from `sequences()`, both in `goldworm.rs`, which makes no file call.
- It prints the sha256 of each core's bytes as it runs them (finding 10).

##### Item 5. The development rule and the tolerance arms

**Answer: does not change a criterion.** Section 18 item 2 governs conduct before the instrument commit, not a rule, answer, bar, expected value or gate catch.

**Quotes.** 977-980 and 983-984 match.

**Facts.**
- G8 stakes ORT and RT on S16, S32, S64, S32P, COLD, V6Q32 and S32Z on T2 and T5. KS is staked on the four ungated Z cores, and none of the pinned four is ungated.
- T1 and T3 lie off G8's sequences; T4 opens with T2's first 100 bytes.
- Bound point 1 admits ORT and RT runs that "an engine runs only ... for equality" does not admit for a tolerance-class engine. The item says the lead rules on this "with the results" (149), which is after the runs (finding 4).
- Bound point 3's "printed time is discarded" reads two ways (finding 5).

##### Item 6. The order of section 18 and the blind author's files

**Answer: does not change a criterion.** G3, G4, G7 and G10b keep their EXACT conditions and plants.

**Quotes.** 986-988 match, with an elision.

**Facts.**
- The amendment commit 27baf4d2e touches one file and comes after the freeze a028d0a7e.
- No instrument code is committed: `engine/kernel/gw_infer1` holds only README.md (eb9231eac, after the amendment), and there is no `gwrun.rs`.
- The staked ordering in time becomes an information barrier. That is a disclosed deviation of procedure that bears on M-LEGS-SHARE-A-FOOT (871); findings 6 and 7 cover its gaps.
- The bank ref at line 162 was not opened.

##### Findings

1. **must-fix.** Item 1 changes what G9 counts as caught for P9, from "G9 red" (642) to "row (i) short by at least one fetch" (63-65), and changes the plant's server header. The amendment answers "no criterion changes". Its title must say a criterion changes, and the item goes to the research lead before it is acted on (`PROCESS.md` 76-78, 133-135).
2. **must-fix.** Item 3's bound, "the results name every cell whose own band equals L" (99), covers groups KS and COLD, whose L stays in the seal (373, 414-415, 516-520). In COLD the ORT and RT own bands are printed whole (414), so the naming discloses L or ranks the sealed KS and R-W nulls. Except KS and COLD, or put their naming in the seal.
3. **should-fix.** Line 65, "not convicted on either arm, or P9b on either arm", reads two ways ("neither arm" or "any arm"); README 9.13 repeats it. Write "on ORT or on K-S/C".
4. **should-fix.** Item 5's claim to bind "more tightly than the stake's sentence" (147-148) is only partly true. Point 1 admits ORT and RT runs that 977-978 does not admit for a tolerance-class engine. Put the reading of "for equality" to the lead before any such run, not "with the results".
5. **should-fix.** Item 5 point 3, "the native trace binary's printed time is discarded" (143), reads two ways. Stake 979 forbids printing a second engine's time beside gw.wasm's A and A' times. Bind it as not printed.
6. **should-fix.** "What had been seen" (26-31) groups HOT's refusal at 131 with "the counts the stake has printed before the gates". The refusal is a staked expected value (276-277) and a section 11 line (768), seen on B-JS. The nonzero COLD counts settle a section 11 line (768-769) for B-JS. G3's target digests (gen.sha256) are known to the session lead. Name each.
7. **should-fix.** Item 6's barrier (164-168) does not forbid comparing the instrument's outputs with the blind files before G3 and G4, or taking a "symptom" from such a comparison. It also does not say whether the interface document's author and readers (line 16) saw any blind file. Add both.
8. **note.** Item 2 treats G3's digest as reading COLD. G1 does the same, before the counts and in every session (548, 555-556), and "G3 runs first" is loose. Word the bound as: after the gates that read COLD only for digests (G1, G3), before any gate that reads a value of COLD.
9. **note.** Item 2's "the counts are the blind evaluator's" (76) is a choice; stake 271 names no evaluator. Line 28 writes the sheet's `S1` for the stake's T1. Say the choice, and write "T1 (the sheet's S1)".
10. **note.** pingw prints the sha256 of each core's bytes as run. G1's row for pingw can hold those four digests to the committed list.
11. **note.** The bank ref and the sha256 matches it claims (161-163) were not checked here; the brief forbids opening refs/bank.
12. **note.** README 9.13 already builds P9 on item 1 (design only). It follows whatever the lead rules.

No hedge word from `CLAUDE.md`'s list appears in the amendment.

### Reader 2

#### GW-INFER-1 amendment 1: the independent read

**Answer: no item changes a criterion.**

##### Read for this review

- PROCESS.md line 76 ("Amendments": the one question) and lines 133-135 (the standing approval covers a freeze and a run, not a changed criterion).
- Stake `conformance/omega/GW_INFER1_STAKE.md`: section 4 (254-278, COLD row 266), section 6 rule 7 (392-407), section 7 (427-541; groups and void 450-466; 482-483), section 8 whole (542-681; G0-G3 555-570, G7 589-605, G8 606-632, G9 634-645), section 9 (682-706), section 14 rows (1100-1150), section 18 (974-995).
- Sheet sections 4 (95-143), 7 (237-255), 9 (270-304).
- Amendment `GW_INFER1_AMEND1.md` lines 1-182, whole.
- `engine/crates/holon-kernel-ref/examples/pingw.rs` (grepped for every file operation).
- README sections 9.13 (1257-1285) and row S8 (1788), for context only.
- git: `git log --oneline -8`, `git status --short` (clean), `ls engine/kernel/gw_infer1` (README.md only), `git show --stat 27baf4d2e` (the amendment file alone). No engine, harness, gate or build ran. No ref under refs/bank/ was opened.

##### Item 1. Plant P9

My answer from the stake: no criterion changes. Stake lines 641-644 (P9, P9b, "Nonzero in") and G9 at 634-640 are quoted exactly.
- Staked P9 drops the cache switch and the unique query and leaves the server header `no-store` (635-636). A response sent with `no-store` is not stored (RFC 9111 5.2.2.5, "MUST NOT store any part of either the immediate request or the response"). The second trial refetches every file and the log shows nothing missing, so the staked consequence cannot occur as written.
- Reading A ("it" is the whole gate): row (ii) is red because the two trials share one process, so P9 is convicted with no fetch missing and becomes a second P9b. Reading B (row (i)): matches "the log shows a missing fetch" and "Nonzero in: the fetch of the arm's files (P9)". Section 8's preamble requires a plant to act on a nonzero sector. The stake's text supports B.
- The amendment's conviction rule (fetch log short by at least one) equals the staked rule on B and is stricter than A, which the stake excludes. What the gate counts as caught does not move.
- The server copy is a change to a copy, as section 8 requires. README 9.13 builds it as bound (K-S/C 2 files and 4 fetches; ORT 4 and 8).

##### Item 2. Where COLD's counts are printed

No criterion changes. G3 reads COLD's bytes for a digest (566); the counts need an evaluator (sheet 4, 7). The amendment moves the print point only; the counts still precede P7b's sector and every COLD logit read. Misstatements of gate order: findings 1 and 2.

##### Item 3. "A cell whose own nulls exceed L"

No criterion changes. L is the maximum over every non-void null of every cell of the group (453-455), the cell's own included; none exceeds it. The amendment names the cells that set L. "Separated", L and M are untouched. Quotes exact (453-455, 482-483).

##### Item 4. pingw

No criterion changes. pingw.rs has `create_dir_all` (56) and `fs::write` (117, 126, 412, 417) only; no `File::open`, `fs::read` or `include_bytes`. Its other "read" hits are calls to the walk's `gw.read`. G1 has no opened file to read back for it; G2 holds its 16 files to pinsgw.json as staked.

##### Item 5. Development rule and tolerance arms

No criterion changes. Section 18 item 2 (977-980) and item 5 (983-984) are quoted exactly. ORT and RT are tolerance-class; G8 reads their distance on T2 and T5 (606-612). The ungated cores (273-275) are none of the four pinned, so KS has no permitted run. T4 opens with T2's first 100 bytes (285). The amendment restricts development runs further and moves no gate.

##### Item 6. Section 18's order

No criterion changes. Section 18 (986-988) puts the blind author's instrument after the digests commit; the amendment commits the returned files after the instrument and digest commits and keeps them from the instrument's authors. Section 9 requires a separate session given the sheet alone, which holds. The lead's reading of the blind scripts is disclosed and bounded.

##### Findings

1. should-fix. Item 2: "G3 runs first" is false; section 8 (548-549) orders G0, G11, G1, G2, then G3.
2. should-fix. Item 2: the list "G4, G5, G7, G12" omits G8 (606-607), G6 and G10a and reads as exhaustive.
3. should-fix. Item 1: the conviction sentence does not say G9's row (i) is red on the plant.
4. should-fix. Item 1: cite "Nonzero in: the fetch of the arm's files (P9)" (643-644) as the ground for reading B.
5. note. Item 4: "G1 prints that pingw opens no file" is a claim resting on the source, not a digest check.
6. note. Item 5: "the ruling on it is the research lead's" reads two ways.
7. note. Disclosure is complete against the repository (one-file commit, clean tree, README.md only, blind LOG counts listed).
8. note. No hedge word from CLAUDE.md's list occurs in the amendment.

### What was done with each finding

| finding | severity | what was done |
|---|---|---|
| reader 1, F1: item 1 changes what G9 counts as caught for P9; the title does not say so | must-fix | applied: the amendment is retitled; conviction by row (i) alone is ruling (b), put to the research lead and not in force; P9 is bound by the stake's own words (item 1, points 1 to 7) |
| reader 1, F2: naming the cells whose own band equals `L` discloses `L` of the sealed groups | must-fix | applied: item 3 names them only in the groups whose band is printed; for KS and COLD the naming is written by `score_sealed.mjs` on the research lead's word; interface document sections 10.3 and 14 (item 30) |
| reader 1, F3: "not convicted on either arm" reads two ways | should-fix | applied: item 1 point 7 and the interface document's section 9.13 name each arm and each plant |
| reader 1, F4: the draft let ORT and RT run the pinned cores before the instrument commit | should-fix | applied: item 5 holds ORT, RT and KS unrun until the instrument commit; stand-in runtimes, a second decoder and node walker held to the pins by bits, the ONNX project's checker |
| reader 1, F5: "printed time is discarded" reads two ways | should-fix | applied: item 5 point 4; the native trace binary is started only by its launcher, which drops its time line at the pipe, unread (the wording completed after the second read) |
| reader 1, F6: "What had been seen" does not name each seen item for what it is | should-fix | applied: G3's target digests, the two section 11 lines, HOT's refusal step, each named |
| reader 1, F7: the barrier does not bind the session lead's comparisons, nor say what the interface document's author saw | should-fix | applied: item 6 points 4 and 5 |
| reader 1, F8: "G3 runs first" is loose; G1 also reads COLD's bytes | note | applied: item 2's bound |
| reader 1, F9: the counts' evaluator is the amendment's choice; `S1` for `T1` | note | applied: item 2 and "What had been seen" |
| reader 1, F10: G1's row for `pingw` could hold the four core digests `pingw` prints | note, optional | declined: the reader marks it optional; `pingw` names its four cores by the sha256 of their bytes as run in the file G2 reruns, and a held row in G1 would add a red condition the stake does not name |
| reader 1, F11: the bank ref's digests were not checked in the read | note | none asked; the session lead checked the six digests against the messages that carried them when the ref was written |
| reader 1, F12: the interface document already builds P9 on item 1 | note | applied: its section 9.13 runs P9 by the stake's words until the ruling |
| reader 2, F1: "G3 runs first" is false against section 8's order | should-fix | applied: item 2's bound |
| reader 2, F2: the list of gates that read COLD is incomplete | should-fix | applied: "every gate that reads a value or a logit of COLD", G7 and G8 named |
| reader 2, F3: the conviction does not say row (i) of G9 is red on the plant | should-fix | applied in ruling (b)'s wording; the conviction in force is the stake's sentence, on row (i) or row (ii) |
| reader 2, F4: the reading of "it" omits "Nonzero in: the fetch of the arm's files (P9)" | should-fix | applied: the grounds of (b) cite it and the head of section 8 |
| reader 2, F5: G1's statement on `pingw` rests on its source | note | applied: the statement is tied to `pingw.rs` by its sha256 |
| reader 2, F6: "the ruling on it is the research lead's" reads two ways | note | applied: the sentence went with the rewrite of item 5 |
| reader 2, F7 and F8: disclosure complete; no hedge word | note | none asked |

## Second read, on the text mended after the first read

### Reader 1 (criteria)

#### GW-INFER-1 amendment 1, as mended: the independent read

**Answer.** Items 2 to 6 as mended change no criterion. Item 1 is titled as changing a criterion and goes to the research lead, which is what `PROCESS.md` 76-78 asks. Its interim procedure (points 1 to 7) gives the frozen stake's G9 verdict in every case the stake decides, and criterion (b) decides no case. Points 3 and 5 are the session's choices where the stake is silent. One must-fix is in the interface document: G9's row (i) is keyed on the URL query, which P9's two trials share, so row (i) cannot see the replacement's missing fetch.

Read for this review: `PROCESS.md` 60-80 and 128-136; the stake at 254-278, 370-541, 542-681, 760-775 and 970-1000; the amendment whole, with its diff; the interface document's diff and its sections 6.1, 6.5 and 9.13; both earlier reads; `pingw.rs` (file calls); line 50 of the design workflow script. Nothing was run. No ref under `refs/bank/` and nothing under the hold folder was opened.

##### Q1. Items 2 to 6

- **Item 2: no.** The counts decide no answer. Stake 271 prints them "before any gate reads COLD", and G3 (566-567) must come before any engine reads a new core. G1 (555-556) and G3 read COLD's bytes for digests. Reading "reads COLD" as "reads a value or a logit of COLD" puts the counts after G1 and G3, and before G7 (a COLD gate core, 600-601), G8 (606-607) and part E. P7b's sector is still printed before the gate that reads it first (546-548), and section 11's line on zero counts (768-769) is untouched.
- **Item 3: no.** The naming is printed beside the false-separation figure (480-482) and decides nothing. "Separated" (456-457) and the bound are unchanged. The restriction to open groups follows the seal: KS's and COLD's M, L, exp(L) and bound are sealed (373, 414-415), and so is every comparer output built from them (516-520).
- **Item 4: no.** G2 and P2 (560-565) and G1's EXACT condition and P1 (555-559) are as staked. `pingw.rs` opens no file: its only file calls are `create_dir_all` and `fs::write`, at 56, 117, 126, 412 and 417. If the source digest is a held row of G1, that adds a red condition the stake does not name (note 9).
- **Item 5: no.** Section 18 items 2 and 5 (976-984) govern development runs, not a rule, answer, bar, expected value or catch.
  - Not starting ORT, RT and KS is inside "an engine runs only the lane's four pinned cores on T1 to T4 for equality".
  - The node walker held to the pins by bits, and K-S/C in G8's flow, run pinned cores for equality.
  - The ONNX checker works no node.
  - Zero-length past tensors are what "256 runs of the with-past graph" (379-380) asks.
  - A runtime that refuses at G8 turns G8 red, and "A red G8 leaves that arm's cells on that core (and regime) unread and listed" (624-625) is the stake's own outcome.
- **Item 6: no.** G3, G4, G7 and G10b compare the same two feet with the same EXACT conditions and plants. Points 4 and 5 bind who sees what, and when. The brief's words "whose text is unknown until it arrives" are at line 50 of the workflow script, as quoted.

##### Q2. Item 1's interim procedure, against stake 542-549 and 634-645

**(a) The replacement.** The head says "a plant whose count is zero is replaced before that gate runs" and names no replacement for P9. Some replacement is therefore required, and any replacement is a choice.
- *Strongest objection:* the server copy sending `max-age=3600` is exactly the construction that ruling (a) asks, and the first reader counted the construction as part of the change, so running it before the ruling acts on (a).
- *It does not hold as a change of criterion.* Under point 4 both forms are convicted by the same sentence, and row (ii) is red on both by their shared one-process construction. The replacement changes only the one defence the worded plant left on, and which plant stands.
- The choice is disclosed and put to the lead.

**(b) Points 4, 5 and 6.**
- *Point 4 is the stake's sentence.* G9 is EXACT only when rows (i) and (ii) both hold (636-640). "G9 FAILS if it stays green", with "it" as the gate, therefore convicts on row (i) red or row (ii) red.
- *Point 5 is an addition.* The stake names no outcome when both forms count zero, and the other reading convicts the worded plant by row (ii).
- *Point 6 is free of (b).* It prints a fault and leaves the verdict at the stake's sentence.

**(c) Running the replacement in every session.** Run beside a worded plant that stands, the replacement decides nothing. It gathers lines for the ruling and does not act on item 1.

**(d) Cases, over m0, m1, row (i) and row (ii):**
- m0 >= 1: the worded plant stands. It is convicted when either row is red, as in the literal stake.
- m0 = 0, m1 >= 1: the replacement stands. It is convicted when either row is red. That is the stake's sentence applied to the replacement the head orders. It is also the verdict of a reading that ignores the head, since row (ii) is red on both forms.
- m0 = 0, m1 = 0: the interim makes G9 red. The stake does not decide this case. A reading that ignores the head convicts the worded plant by row (ii). This is the only case that differs.
- A standing plant with row (i) green and row (ii) red: convicted under both, with a fault printed.
- A standing plant with both rows green: G9 FAILS under both.

**(e) The title.** It says item 1 changes a criterion, names which one, and says the item goes to the research lead, as `PROCESS.md` asks.

##### Q3. Words, quotes and facts

- No word from `CLAUDE.md`'s hedge list occurs in the amendment.
- Every quote of the stake is exact, but one: point 3 capitalises the stake's mid-sentence "a plant".
- Two statements are false in the working tree. The review file `GW_INFER1_AMEND1_REVIEW.md` does not exist. The interface document is cited at `eb9231eac`, which does not hold rows R1 to R7.

##### Findings

1. **must-fix.** Where: `engine/kernel/gw_infer1/README.md` 9.13 (1264-1268 and 1283-1285) and 6.1 (683-684); amendment item 1, points 2 and 6 and ruling (b).
   - What: row (i) counts a fetch by "that trial's `t=`", and P9's two trials share one `t=`.
     - On the replacement, the log holds one fetch per file with that `t=`, so row (i) is green on both trials and cannot see the missing fetch.
     - On the worded run, the log holds two fetches per file, so row (i) is red with m0 = 0: red from a duplicate fetch, not a missing one.
     - With m0 = 0 the expected outcome, point 6's fault prints in every session, and under (b) G9 is red in every session, so rule 7 is COLD-NOT-READ.
     - The stake's row (i) is per trial (637).
   - Fix: split trials by a driver mark or a per-page header, not by the URL, before the instrument commit. Tell the research lead, beside (a) and (b), that the row as first designed could not convict the replacement.
2. **should-fix.** Where: amendment lines 3, 10-12 and 263-264.
   - What: the status lines leave points 1 to 7 neither frozen nor in force.
   - Fix: "Bound in items 2 to 6 and in item 1's points 1 to 7; (a) and (b) are before the research lead and not in force."
3. **should-fix.** Where: point 5, and the matching line in README 9.13.
   - What: point 5 is a reading where the stake is silent, presented as the stake's words.
   - Fix: label it as the session's reading, name the other reading, and put it to the research lead with point 3.
4. **should-fix.** Where: point 2, and README 9.13.
   - What: "before G9's rows read the plant" is weaker than the head's "before the gate that reads it first runs".
   - Fix: bind that `g9.mjs` prints m0, m1 and the standing plant before it reads any G9 row of part H.
5. **should-fix.** Where: README 9.13 at 1284-1285, and point 2.
   - What: m is a net count (2k less the log's lines), so a duplicated fetch cancels a missing one.
   - Fix: count per trial and per file, the sum of max(0, 1 - fetches).
6. **should-fix.** Where: amendment lines 4, 7-8, 21 and 248-250.
   - What: the review file is cited but absent, and the README citation `eb9231eac` predates rows R1 to R7.
   - Fix: commit the review file with the amendment, and cite the mend's commit.
7. **note.** Where: item 5, point 4.
   - What: the stake's list is "taken, printed or logged"; the amendment's is "printed, written or logged". The trace binary still takes its own time.
   - Fix: use the stake's three words and say where the time stops.
8. **note.** Where: item 5, point 5.
   - What: the parenthesis reads as a closed list.
   - Fix: write "every figure ..., among them ...", so that the walker's counts and G8's development distances are covered.
9. **note.** Where: item 4.
   - What: it is not said whether `pingw.rs`'s digest is a held row of G1 or a printed name.
   - Fix: say which.
10. **note.** Where: item 3, "Why it cannot be carried out".
    - What: the premise holds on the own band of sheet section 9, which G10b enforces. On the stake's "its six nulls" (457), a void session's null can exceed L.
    - Fix: add "as G10b holds both comparers to it".
11. **note.** Where: point 3.
    - What: the quote capitalises the stake's mid-sentence "a plant".
    - Fix: quote it lower-case.
12. **note.** Where: points 3 and 6.
    - What: a replacement that does not stand, with m >= 1 and row (i) green, prints no fault line.
    - Fix: print the fault line for every P9 run, standing or not.
13. **note.** Where: item 6, point 4.
    - What: the session lead, who holds `gen.sha256`, commits the instrument's digest list before G3, which puts both sets of digests before one reader.
    - Fix: name who writes that list, or have a script commit it without the lead reading its lines.

### Reader 2 (the mend applied; the interface document)

#### GW-INFER-1 amendment 1, mended: read of the mend

**Answer.** The mend applies 19 of the 20 findings of the two readers; reader1's optional F10 is not applied. Item 1 is titled as changing a criterion, is not in force, and goes to the research lead. Until the ruling, P9 runs by the stake's own words (points 1 to 7), and no point uses the changed criterion (conviction by row (i) alone). No changed text in either file puts a sealed quantity into a printed line or a committed file. No word from CLAUDE.md's hedge list occurs in the changed text. The interface document has one must-fix: G9's row (i) identifies a trial by its `t=`, and P9's two trials share one `t=` by construction. As built, row (i) cannot see P9's missing fetch, and the fault line of point 6 fires on every arm in every session. Nine should-fix items and seven notes follow.

##### Q1. The readers' findings

| reader | finding | applied | where |
|---|---|---|---|
| 1 | F1 retitle, to the lead, not in force | yes | title; line 10 "Item 1 is not in force"; lines 99-106 |
| 1 | F2 KS and COLD naming in the seal | yes | lines 150-154; README 10.3, 14 item 30 |
| 1 | F3 "either arm" | yes | lines 96-97 "not convicted on ORT, or not convicted on K-S/C, ..."; README 9.13 |
| 1 | F4 hold ORT and RT unrun | yes | item 5 points 1 and 6; README 12 guard |
| 1 | F5 R-N time | yes | item 5 point 4 "takes that stream through a pipe and drops the line"; README 5.2 |
| 1 | F6 name each seen item | yes | lines 31-47 |
| 1 | F7 no comparison before G3/G4; document's author and readers | yes | item 6 points 4 and 5 |
| 1 | F8 bytes for digests; order | yes | lines 130-131; README 14 item 32 |
| 1 | F9 evaluator chosen; T1 (sheet's S1) | yes | lines 123-125, 39 |
| 1 | F10 pingw's printed core digests | no | optional; the header still says "Every finding of the read is applied" |
| 1 | F11, F12 | yes | F11 needs no change; README 9.13 follows the stake's words |
| 2 | F1 "G3 runs first" | yes | line 131 |
| 2 | F2 list of gates reading COLD | yes | lines 132-133 |
| 2 | F3 row (i) red on the plant | partly | in ruling (b) only, which is the right place while item 1 is not in force |
| 2 | F4 grounds for reading B | yes | lines 108-110 |
| 2 | F5 pingw claim tied to source digest | yes | lines 170-172; README 9.4 |
| 2 | F6 "ruling is the lead's" | yes | sentence removed |
| 2 | F7, F8 | yes | no change asked; both still hold |

##### Q2. The README against the amendment and the stake

The mend left no run of ORT or RT before the instrument commit, no first-step graph and no row-(i)-alone conviction in force. It also left no naming of the cells that set the band in groups KS and COLD. Rows S5, S7 and S8 of section 15 are marked replaced. The remaining faults are findings 1 to 7 and 11 to 17 below.

##### Q3. The seal

Item 3 keeps the naming for KS and COLD in `score_sealed.mjs`, and 10.3 adds that COLD-OPEN names no cell against a band. Rule 7's new P9 lines in 10.2 hold counts and rows, not times. The P9 second-load times of K-S/C go to the committed `beside.jsonl`. They come from plant trials, not from lines of the KS or R-W cells. The stake orders the warm second load printed beside, and K-S/C's cold medians are printed whole in the ORT and RT cells. No sealed quantity enters a printed line or a committed file. The README does not reconcile this with its own item 25, which seals K-S/C's probe time (finding 16).

##### Q4. Words and quotes

There is no word from the hedge list in either file's changed text. "should turn red" (amendment line 93, README 9.13) states an expectation; finding 15 asks for plain words. The stake quotes in the changed text are exact. 14 item 12 paraphrases rule 6 inexactly (finding 14).

##### Findings

1. **must-fix**, README 9.13 row (i) and 6.1. Row (i) counts fetches "with that trial's `t=`", and P9's two trials share one `t=`. On the replacement, row (i) reads green, and point 6's fault fires every session. Under ruling (b), G9 would then be red. On the worded run, row (i) is red from a double fetch, with no fetch missing. The stake says "in that trial". Fix: attribute a plant run's fetches by page window (logged `/mark` requests at each page's open and close), and test it in D2 (replacement: m = 2, row (i) red).
2. **should-fix**, README 9.13. The worded run's server and log path are not named. Fix: `$RUN/plants/P9-worded/` and `$RUN/plants/P9-replacement/`, apart from part H's sealed log.
3. **should-fix**, README 7.8 line 947. "plus 8 plant trials" should be 12 (P9: 8, P9b: 4).
4. **should-fix**, README 12 closed guard. With the `source_core` bullet removed, nothing holds `onnx_walk.mjs` to the four pinned cores. Fix: the walker calls `assertAllowed` as engine `WALK`, pinned cores and T1 to T4 only while closed.
5. **should-fix**, README 12 C1w row. "traced to its node and reported" contradicts the amendment's "traced to its node and mended ... before the instrument commit". Use the amendment's words.
6. **should-fix**, README head and section 1. C1w is a ninth author, and the README does not say what that author writes from. Give the brief (section 4, stake section 3's operators at opset 20, SPEC_GOLDWORM, the ONNX schema; not `onnx_gen.mjs`).
7. **should-fix**, README conventions line 18. "No Python." contradicts C1w's checker run from scratch. Fix: "No Python in the repository"; record the `onnx` version and the script's sha256.
8. **should-fix**, amendment header. The header names `GW_INFER1_AMEND1_REVIEW.md`, which is not in the tree, and says every finding is applied, but F10 is not. Commit the review file with or before the amendment, and name F10 as declined.
9. **should-fix**, amendment header line 3. Freezing items 2 to 6 while item 1 waits splits an amendment that PROCESS.md 76-78 sends to the research lead whole. Put the split to the lead with item 1, or hold the freeze to the lead's word.
10. **should-fix**, amendment item 1 point 6, README 9.1. A fault in row (i) stops nothing, and rule 7's open cells are printed beside it. Fix: on `gate_fault`, stop before the next session and return to the research lead. G9's verdict stays the stake's sentence.
11. **note**, README 9.13 `m`. A total count lets an extra fetch of one file hide a missing fetch of another. Count per file: the sum of max(0, 2 - that file's fetches).
12. **note**, amendment line 131. P2's copy of S32 is read at G2, before G3. Add "plant copies of a pinned core excepted".
13. **note**, README 10.5 item 6 and section 13. The P9 second load, which the stake has "printed beside", is missing from the results' "Reported beside" list. Section 13 says "printed" while 9.13 says G9 does not print it. Add it to 10.5 and align section 13.
14. **note**, README 14 item 12. For ORT, cite G8's red-means-unread. For RT, quote rule 6's "recorded in the results".
15. **note**, amendment line 93 and README 9.13. Write "which turns row (i) red when row (i) works".
16. **note**, README 9.13 against 14 item 25. Say in one sentence why K-S/C's P9 second-load time is written beside while its probe time is sealed.
17. **note**, README 12 C1 row. Name the ORT web package's type file by path.

##### The procedure in force for P9

The procedure carries out the frozen text. Points 1, 2, 4 and 7 are the stake's words. Point 3 is section 8's replacement of a zero-count plant; the stake names none, so the choice of replacement is disclosed and put to the lead. Point 5 is section 8's rule, and point 6 keeps the stake's verdict. Under the stake's sentence, row (ii) is red by construction on both forms, so a standing P9 cannot fail on any arm. The procedure carries that over from the frozen text, and point 6's fault line is its only signal. Finding 1 is what makes that signal read true.

### What was done with each finding

| finding | severity | what was done |
|---|---|---|
| reader 1, 1 and reader 2, 1: the interface document's row (i) counts a fetch to a trial by its URL query, which P9's two trials share; the row cannot see the replacement's missing fetch | must-fix | applied: the driver sends the server a mark before and after every cold trial and a trial's fetches are the log lines between its marks (interface document sections 6.1, 6.2, 7.4, 9.13, 14 item 36; the development test of that package reads the worded and the replacement run on K-S/C); item 1 point 2, "What had been seen" and the paragraph after (b) say that the lead rules on the mended row |
| reader 1, 2: the status line leaves points 1 to 7 neither frozen nor in force | should-fix | applied: the amendment is frozen in items 2 to 6 and in item 1's points 1 to 7; (a) and (b) are not in force |
| reader 1, 3: point 5 is a reading where the stake is silent, not the stake's words | should-fix | applied: labelled as the session's reading, the other reading named, put to the research lead with point 3 |
| reader 1, 4: the count is to be printed "before the gate that reads it first runs" | should-fix | applied: item 1 point 2; interface document section 9.13, "Order" |
| reader 1, 5 and reader 2, 11: `m` as a net count lets a doubled fetch hide a missing one | should-fix, note | applied: `m` counts the pairs of a trial and a file with no fetch of that file in that trial |
| reader 1, 6 and reader 2, 8: the review file is not in the tree; the interface document's commit; F10 not named as declined | should-fix | applied: this file is committed with the amendment, which cites the interface document's commit and names the one finding declined |
| reader 1, 7: the stake's words are "taken, printed or logged" | note | applied: item 5 point 4 |
| reader 1, 8: the list of figures reads as closed | note | applied: item 5 point 5 |
| reader 1, 9: is `pingw.rs`'s digest held or printed | note | applied: item 4 and the interface document's section 9.4: the binary's digest is held as every engine's is, the source's digest and the statement are printed and decide nothing |
| reader 1, 10: item 3's premise holds on the sheet's own band | note | applied: "as G10b holds both comparers to it" |
| reader 1, 11: the quote capitalises the stake's "a plant" | note | applied |
| reader 1, 12: a replacement run that does not stand shows the same fault and prints none | note | applied: the fault line is printed for any P9 run with a count of `1` or more and row (i) green |
| reader 1, 13: the session lead holds the blind digests and commits the instrument's | note | applied: item 6 point 4: the list is written by the build part and committed by its path, unread by the session lead before G3 has run |
| reader 2, 2: the worded run's server and log are not named | should-fix | applied: section 9.13 names the three plant logs, apart from part H's sealed log |
| reader 2, 3: the hour bound counts 8 plant trials | should-fix | applied: 12 (section 7.8) |
| reader 2, 4: the node walker computes logits and calls no guard | should-fix | applied: engine `WALK` in the closed guard, pinned cores' TRUE graphs only (section 12) |
| reader 2, 5: the C1w row says "reported" where the amendment says "mended" | should-fix | applied: the amendment's words |
| reader 2, 6: eight authors; what C1w writes from | should-fix | applied: nine; section 1's row |
| reader 2, 7: "No Python." against the checker | should-fix | applied: "No Python in the repository"; the package's version and the script's sha256 go to the development record |
| reader 2, 9: the split of the amendment is the session's reading of `PROCESS.md` and is not put to the lead | should-fix | applied: the status lines state it as the session's reading, reported to the research lead with item 1 |
| reader 2, 10: a fault in row (i) stops nothing | should-fix | applied: `g9.mjs` exits 5; the session's remaining parts run; no later session and no final step starts before the mend (item 1 point 6; interface document sections 9.1 and 14 item 37) |
| reader 2, 12: G2 runs plant P2's copy of S32 before G3 | note | applied: item 2's bound names the stake's own exception |
| reader 2, 13: P9's second load is missing from "reported beside" | note | applied: sections 10.5 and 13 |
| reader 2, 14: rule 6's clause applied to ORT | note | applied: section 14 item 12 cites G8's own sentence for both and rule 6's for rten |
| reader 2, 15: "should" states an expectation | note | applied: the sentence is rewritten |
| reader 2, 16: why P9's second-load time is open and K-S/C's probe sealed | note | applied: section 9.13 |
| reader 2, 17: the ONNX Runtime type file is not named | note | applied: section 12 |

## Third read, on the text mended after the second read

### Reader 1 (the second mend applied; criteria)

#### GW-INFER-1 amendment 1: third read (the second mend against the second read)

##### The one question

**Answer: no change of the second mend changes a criterion of the frozen stake.** On a working instrument, G9's verdict and rule 7's answer under the mended text match the frozen text in every case the frozen text decides. There is one difference, and it arises only from an instrument fault: a mark absent or doubled on a trial of the part (finding N3).

- **(a) Row (i) read between marks.** The part's trials keep the query clause; P9's two trials drop it.
  - On the part's trials, row (i) is green only when both readings are green: by marks, and by the stake's own query. A trial green on the mended row is green on the frozen row.
  - There is one fault-only exception: a mark absent or doubled with correct fetches is red here and green on the frozen row read by the query (N3).
  - On P9's trials row (i) changes, but no verdict does:
    - The worded run (no-store) now reads green on both trials, where before it read red by duplicates. Its m0 = 0, so it does not stand.
    - The replacement now reads red on trial 2. Its row (ii) is red by construction in both designs, so the plant is convicted either way.
  - P9's conviction under the stake's sentence ("G9 FAILS if it stays green") is unchanged.
- **(b) The count m per trial and file.** The new m is at least the old net m, and it counts the stake's "missing fetch" as the log shows it. Which plant stands changes only where a duplicate used to hide a missing fetch. Every standing form is red on row (ii) by its one-process construction, so no G9 verdict changes.
- **(c) Point 5.** When m0 = m1 = 0, G9 is red on that arm and, by point 7, FAILS.
  - The frozen text does not decide this case. The head of section 8 has a zero-count plant replaced, and the stake names no further replacement.
  - The other reading convicts the worded plant by row (ii), leaves G9 green and lets rule 7 be read. This is the one case where the session's choice decides.
  - Point 5 is labelled as the session's reading and goes to the research lead.
- **(d) Point 6 and README 9.1.** The verdict stays the stake's sentence. Exit 5 and the hold on later sessions and on `final` change when things run, not any answer.
  - A rerun after the mend gives the verdict that a correct row (i) gives, which is the frozen text's verdict.
  - The procedure has three gaps (N1): the timed-path files, the command for "on the stored logs", and the pack.
- **(e) The order.** Every plant run is made and every sector and standing plant printed before any row is read. This carries out the head of section 8 ("before the gate that reads it first runs"). No plant run depends on a row, so no verdict changes.

##### P9 worked on the mended row

**K-S/C (k = 2).**
- Worded run, browser does not store (RFC 9111, the expected case):
  - Each trial's marks hold `gw.wasm` and `core/S32Z` once.
  - m0 = 0. Row (i) is green, green. Row (ii) is green on trial 1 and red on trial 2, since the browser key repeats.
  - The worded run does not stand.
- Worded run, browser stores:
  - Trial 2's marks hold no `/f/` line.
  - m0 = 2. Row (i) is green, red. Row (ii) is green, red.
  - The worded run stands and is convicted. The replacement is printed beside.
- Replacement run, browser stores (expected):
  - Trial 1 holds both files; trial 2 holds none.
  - m1 = 2. Row (i) is green, red. Row (ii) is green, red.
  - With m0 = 0 the replacement stands and is convicted.
- Replacement run, browser does not store:
  - m1 = 0. Row (i) is green, green. Row (ii) is green, red.
  - With m0 = 0 there is no standing plant, so by point 5 G9 is red on that arm.
- Partial store: m = 1, with row (i) red on trial 2. The plant stands and is convicted.

**ORT (k = 4).** The cases are the same, with 4 files and 8 fetches. The expected reads are m0 = 0 and m1 = 4.

**Verdict.** P9 is convicted on every arm where a form stands. G9 is red only when m0 = m1 = 0.

**Can m >= 1 come with row (i) green without a fault in the gate's code? No.** m and row (i) are read from one log, split by the same marks. m >= 1 means some trial has no fetch of some file, and that is row (i) red on that trial. Only a code fault gives the combination: a second split, a wrong file list or a wrong count. A mark anomaly makes row (i) red and leaves m undefined, so point 6's fault line misses it (N3).

##### Quotes

Every passage the amendment quotes as the stake's words is in the stake, with three exceptions in letters (N9):
- '"Reads COLD"': the stake has "reads COLD".
- The item 3 title and README item 30: the stake has "a cell", not "A cell".
- Item 5 puts 'seen during development' in single quotes where the stake has double quotes.

The quotes in the interface document's changed text (G9 row (i), the head of section 8, G8's sentence, rule 6) are letter for letter.

##### The seal

No text added by the second mend puts a sealed quantity into a printed line or a committed file.
- **The plant runs' fetch logs.** They hold times of plant trials on ORT and K-S/C only, which belong to no cell, with t_ms counted from the plant server's own start. They stay in scratch. Their place outside sealed/ contradicts README section 8 and item 25 (N2).
- **P9's second loads in beside.jsonl.** They are times of plant trials, which the stake orders printed beside. They are no time of the KS or R-W cells.
- **The marks in part H's fetch log.** Their t_ms bracket the KS and R-W trials, but they lie under sealed/, and g9.mjs prints no t_ms, no key and no time.

##### The status lines

They are true of the text and the record, with the review file and the README commit to come, except for these points:
- Line 20's "both reads" does not hold for points 1 to 7. The first read saw only the draft, which had no points 1 to 7 (N5).
- (a) is held out of force with no reason given (N5).
- "Applied in this text" leaves out the interface document (N7).
- Item 6 point 5 is stale (N6).

The split (items 2 to 6 and points 1 to 7 bound; (a) and (b) to the research lead) is stated plainly as the session's reading (l.19-23), under PROCESS.md section 7's standing approval, which does not cover a changed criterion.

##### Hedge words

None of the listed words occurs in the amendment or in the changed text of the interface document.

##### Findings

**Second read: all applied.** All 13 findings of the criteria reader and all 17 of the applied reader are applied, and the applied text is right in substance. The gaps are listed below.

**Should-fix**

- **N1. The gate-fault mend path (README 9.1, item 37, point 6).**
  - A fault in row (i) can lie in timing/cold.mjs, page/driver.mjs or page/server.mjs. These are timed-path files, so stake 18(4) voids the sessions already taken.
  - As specified, g9.mjs makes its plant runs itself, so nothing runs it "on the stored logs".
  - A rerun after the session's pack writes sealed rows that no pack holds.
  - Fix: void and rerun the sessions when the mend touches a timed-path file. Add `g9.mjs --from-logs`, which makes no plant run. Put the rerun's rows in a second pack `seal-s<n>-g9`, banked, with its sha256 committed.
- **N2. The plant logs sit outside sealed/ (README 9.13 and 11.1).** This contradicts README section 8 and item 25. Fix: write them under `$RUN/sealed/plants/...`, or name the exception with its reason.
- **N3. A mark absent or doubled reads red on row (i).** On the part's trials that turns G9 red where the frozen row read by the query is green. On plant trials it convicts the plant by a fault and goes unflagged. Fix: make it a gate fault (exit 5, point 6's path) on any trial, and update D2's test to match.
- **N4. Row (i) reads differently in the two files.** Point 2 says "the same way, on every trial", while README 9.13 keeps the query clause for the part's trials. Fix: write the query clause into point 2, and state the rule for P9b's trials in both files.
- **N5. The split, lines 14 and 19-21.** "Both reads" is untrue of points 1 to 7, and (a) is held with no reason given. Fix: name what each read found, and give (a)'s reason.
- **N6. Item 6 point 5 names R1 to R7 only.** Fix: add T1 to T10.

**Notes**

- **N7.** "Applied in this text" should read "in this text and in the interface document", and any further pass needs naming in the status line.
- **N8.** Lines 148-149 attribute "points 3 and 5 are choices" to both readers. The second reader called point 5 the head's rule.
- **N9.** Three quotes differ in letters (see "Quotes").
- **N10.** README 5.2 still says "unwritten" and "printed, written or logged". Align it with item 5 point 4.
- **N11.** score_sealed.mjs is not bound to refuse while gate_fault is true. score.mjs can print the fault line only from g9.fault.json.
- **N12.** The owner of test/lib.mjs is not among the nine authors.
- **N13.** The WALK guard should tie the graph key's core to the source core.
- **N14.** README 7.9's beside.jsonl schema lacks a run field.
- **N15.** The clause "and no other /f/ file" in row (i) predates the second mend and is stricter than the stake's row (i). List it in section 14, or print the extra fetches beside the row.
- **N16.** Name each read's sources as they were (lines 65-66).
- **N17.** README 3.8 should carry item 6 point 4's bar on reading the digests list.

### Reader 2 (the interface document as its authors will build from it)

##### Review: the second mend of the interface document, read as its builders (B, D2, E, C1w)

**Verdict: not ready to build from. There are 3 must-fixes, 8 should-fixes and 4 notes. No criterion changes. There are no hedge words and no left-over wording.**

**What holds.**
- The mark protocol answers the second read's must-fix. `GET /mark?k=&at=` returns 204. Node sends each mark itself and awaits it: `open` before the launch (part H and the probes), before the page (P9) or before the context (P9b); `close` after the close.
- A trial's fetches are the lines between its two marks, whatever their URLs. Every mark is outside every timed window.
- A late request from trial 1 cannot land in trial 2: the first page closes before its `close` mark, and the second page opens after its `open` mark. Requests outside every pair (`/page/`, `/steal`, PUT, favicon) are not `/f/` lines, so they touch neither row (i) nor `m`.
- `m` is now per trial and file. The order (all plants run, then every sector printed, then rows read) follows the head of stake §8.
- Further fixes from the second read are in place:
  - the hour bound counts 12 plant trials;
  - the head says nine authors;
  - "No Python in the repository" carries its qualifier;
  - WALK is guarded;
  - the C1w row matches amendment item 5 point 2(b) and (c).
- None of the listed hedge words occurs in the changed text.

**Must-fix.**
1. **The driver cannot build P9 or P9b (6.2).**
   - Nothing opens or closes a second page in one persistent context, or a context in one browser.
   - `newTrialContext()` is named in a bullet but not exported.
   - `call` and `keys` take only `sess`.
   - The cache switch is set only on the launch page.
   - Fix: add `newPage`, `closePage`, `newTrialContext` and `closeContext`, let `call` and `keys` take a tab, and spell out the call sequence of both runs.
2. **lib/gate turns G9 red on every run (2.7, 9.0, 9.13).**
   - The plant trials' rows are red when the plant works: row (ii) always, row (i) when `m >= 1`.
   - `g.row` counts them in `red_rows`, and `quiet` stops them from printing.
   - `g.finish()` exits only 0 or 1, so exit 5 has no path.
   - Fix: add `g.plantRow` (printed, never counted) and `g.fault`, and let `finish()` exit 5.
3. **g9.mjs has no stored-log rerun (11.1, 9.1).** The only command line runs the plants. Nothing keeps the plant trials' keys or makes `g9.fault.json`. Fix: add `--stored`, which renames the first record and rereads the logs and `$RUN/sealed/g9/plant_keys.json`.

**Should-fix.**
- **Trial keys and probes.** Define the trial key for part H (the trial id, which is also its `t=`), for the probes (`probe-<arm dir>`, read by no row) and for the P9 and P9b trials. Use `K-S_C` in keys and paths, never `K-S/C`.
- **Marks out of order.** Split the log by `n`. A pair that is absent, doubled or broken makes a part trial red on row (i), and makes a plant run exit 2. As written, a lost mark convicts P9 because of the gate's own fault.
- **The fault test.** The gate fault cannot be made from hand-made logs. Export a pure `p9Verdict` for D2's test.
- **The fault path in run.sh and score.mjs.**
  - Put `gate_fault` at the top level of `g9.json`.
  - On exit 5, run.sh reads `green` from `g9.json`; part H gets `status: complete, exit: 5`.
  - score.mjs refuses while a fault stands, and reads the fault line from `g9.fault.json`.
  - 11.1's exit list gets 5.
- **The mend and G0.** After the mend, a later session's G0 is red unless the mend commit carries a new `INSTRUMENT.sha256` and those sessions name it. score.mjs then stops for the research lead's word.
- **Plant URLs and PUTs.** Name the plant trials' `t=`, and give the plant servers their own `--store` and `--putlog`. Otherwise a plant PUT can overwrite `$RUN/cold/<trial>.logits`.
- **Row (ii) for plant trials.** "Earlier" must include earlier plant trials, the first trial of the same run included. P9b's conviction depends on it.
- **Row (i) against the stake.** "and no other `/f/` file" is a red condition that stake §8's row (i) does not have. Print it, deciding nothing, or list it in §14 and put it to the research lead.
- **C1w's row.** It needs:
  - the full `assertAllowed` call;
  - the dev graph command and its directory `$S/dev/graphs/`;
  - the path of `SPEC_GOLDWORM.md`;
  - who supplies `onnx.proto3`, the venv and `onnx_check.py`;
  - the checker's command;
  - the test's printed line and exit.

**Notes.**
- Conviction lines and counts need to name the arm, and the P9 counts need to be per run. State which row (i) form P9b uses.
- P9's `sector.count` in the JSON is the standing run's `m`.
- The amendment's "before the trial's page opens" and the README's "before launch" agree.
- On K-S/C, the P9 plant logs hold a cold-like time in scratch. The second read ruled that plant times are not sealed, so no change is required.

**Against the stake and the amendment.** G9's construction, P9's worded and replacement runs, conviction by the stake's sentence, point 5's reading, point 6's fault handling and point 7's FAIL condition all match amendment item 1 points 1 to 7. Ruling (b) is held out of force everywhere. The one place where the document and the frozen stake differ is "no other `/f/` file" in row (i).

### What was done with each finding

| finding | severity | what was done |
|---|---|---|
| reader 1, N1: the mend path of a gate fault has three gaps: a fault in sending or logging the marks lies in timed-path files; no command reads G9 again on stored logs; a rerun's rows lie in no pack | should-fix | applied: a mend that touches a timed-path file voids the sessions already taken, which are run again; after one that touches none, `gates/g9.mjs --stored` reads the stored logs and keys again and runs no plant; the session's seal gets a second pack, `--tag g9`, banked (item 1 point 6; interface document sections 8, 9.1, 11.1, 14 item 37) |
| reader 1, N2: the plant runs' logs lie outside `sealed/` | should-fix | applied: under `$RUN/sealed/plants/`, each plant server with a store and a put log of its own (interface document sections 6.1, 8, 9.13, 11, 14 item 25) |
| reader 1, N3: a mark absent or doubled on a trial of the part reads as a red row, where the stake's row read by the query is green | should-fix | applied: a broken pair of marks is a fault of the gate on any trial, staked or planted; no row is read on that trial, and no count, row or conviction is taken from a plant run that holds one (item 1 points 2 and 6; interface document sections 9.1, 9.13, 14 item 37) |
| reader 1, N4: row (i) reads differently in the two texts; P9b's trials are named in neither | should-fix | applied: point 2 holds a trial whose URLs carry a query of its own, the part's and P9b's, to that query as well as to its marks; on P9's two trials the marks alone place a fetch (interface document section 9.13, 14 item 38) |
| reader 1, N5: "both reads" is untrue of points 1 to 7; (a) is held with no reason given | should-fix | applied: the status lines name what each read found, and (a) is held because it replaces point 3's choice with a plant the research lead names |
| reader 1, N6: item 6 point 5 names rows R1 to R7 only | should-fix | applied: R1 to R7, T1 to T10 and U1 to U12 |
| reader 1, N7: "applied in this text" leaves out the interface document | note | applied |
| reader 1, N8: the second read's view of point 5 is given to both its readers | note | applied: "The reads' answers" gives each reader's view |
| reader 1, N9: three quotations differ from the stake's letters | note | applied: "reads COLD", "a cell whose own nulls exceed `L` is named", the stake's inner double quotes in item 5; interface document section 14 item 30 |
| reader 1, N10: the interface document's section 5.2 keeps "unwritten" | note | applied: the line is drained and dropped unread, and the instrument takes, prints and logs no time of it |
| reader 1, N11: `score_sealed.mjs` is not held while a fault stands; the fault line has no source once G9 is read again | note | applied: both scorers refuse while a session's `g9.json` holds `gate_fault: true`; `score.mjs` prints the fault lines of a `g9.fault.json` (interface document sections 9.1, 10.1, 10.2, 10.4) |
| reader 1, N12: the owner of `test/lib.mjs` is not among the authors' codes | note | applied: the interface document's head names every author by a code, the shared libraries' author L and the integrator I among them |
| reader 1, N13: the guard's `WALK` does not tie a graph to its own source core | note | applied (interface document section 12) |
| reader 1, N14: the lines written beside have no field for P9's run | note | applied: `run` (section 7.9) |
| reader 1, N15: "and no other `/f/` file" is stricter than the stake's row (i) | note | applied: a fetch of a file outside the arm's list is counted and printed per cell and decides nothing (interface document sections 9.13, 14 item 21) |
| reader 1, N16: each read's sources | note | applied: "What had been seen" says where the readers took their facts from; this file names each read's sources |
| reader 1, N17: the interface document's list of committed files does not carry item 6 point 4's bar | note | applied (section 3.8) |
| reader 2, must-fix 1: the driver exports no way to open a second page of one context, or a context of one browser | must-fix | applied: `newPage`, `closePage`, `newTrialContext`, `closeContext` and `open`; `call` takes a session or a tab; the call sequence of each plant run (interface document sections 6.2, 9.13) |
| reader 2, must-fix 2: the gate library counts the plant trials' expected red rows as the gate's, and has no exit 5 | must-fix | applied: `g.plantRow` prints and keeps a plant's own rows and never counts them; `g.fault` and exit 5 (interface document sections 2.7, 9.0, 9.13) |
| reader 2, must-fix 3: no command reads G9 again on stored logs; the plant trials' keys are stored nowhere | must-fix | applied: `gates/g9.mjs --stored`; `$RUN/sealed/g9/plant_keys.json` (interface document sections 9.13, 11.1) |
| reader 2, should-fix: the trial key of every kind of trial; the probes; `K-S/C` in paths | should-fix | applied: the keys of part H's trials, the probes, P9's and P9b's trials; `<arm dir>` writes `/` as `_`; a probe's segment is read by no row (section 9.13) |
| reader 2, should-fix: marks out of order; the order of the lines | should-fix | applied: `n` is assigned at arrival and every reader sorts by it; a pair is an `open` and the next mark line, its own `close`; a broken pair is a fault of the gate on every trial (the reader asked a red row on a trial of the part and an error on a plant run; reader 1's N3 is followed instead) |
| reader 2, should-fix: the gate fault cannot be made from hand-made logs | should-fix | applied: `g9.mjs` exports `splitMarks`, `rowI` and `p9Verdict`, and package D2's test calls them (section 12) |
| reader 2, should-fix: the fault path in `run.sh` and the scorers | should-fix | applied: `gate_fault` and `faults` at the top of the gate's record; part H's run record `status: "complete"`, `exit: 5`; a record with a fault decides nothing until the mend; the scorers refuse; exit 5 in section 11.1's list |
| reader 2, should-fix: after the mend a later session's G0 is red | should-fix | applied: the mend's commit carries `INSTRUMENT.sha256`; later sessions name that commit; `score.mjs` then prints the two commits and stops for the research lead's word |
| reader 2, should-fix: the plant trials' URLs; a plant PUT can overwrite a stored trial | should-fix | applied: `t=P9-<run>-<arm dir>`, `t=P9b-<arm dir>.1` and `.2`; each plant server's own store |
| reader 2, should-fix: row (ii) for plant trials | should-fix | applied: against every trial of the part and every earlier plant trial of the session, the first trial of its own run included |
| reader 2, should-fix: "and no other `/f/` file" | should-fix | applied with reader 1's N15 |
| reader 2, should-fix: C1w's row | should-fix | applied: the graph command and paths, the guard call, the pin files, the checker's command and who supplies it, the printed line, the exit (section 12) |
| reader 2, note: conviction lines and counts name the arm; P9b's row (i) | note | applied: every plant label carries the arm; P9b's row (i) reads as a trial of the part; P9b is convicted by the stake's sentence, as P9 is (section 9.13, 14 item 38) |
| reader 2, note: P9's `sector.count` in the record | note | applied: the standing form's `m`, 0 when none stands |
| reader 2, note: "before the trial's page opens" and "before launch" agree | note | none asked |
| reader 2, note: a P9 run's first trial on K-S/C is a cold load of that arm | note | applied with reader 1's N2: the plant logs lie under `sealed/` |

## Fourth read, on the text mended after the third read

### Reader 1 (criteria and the seal)

##### Fourth read of GW-INFER-1 amendment 1: the third mend, on the criteria and the seal

**Verdict.** No change of the third mend changes a criterion. On a working instrument, G9's verdict is the frozen stake's in every case the stake decides. So are the convictions of P9 and P9b, and so is rule 7's answer. Ruling (b) decides no case in either text. No changed line lets a sealed time out. Every quotation presented as the stake's words matches letter for letter. The changed text has no hedge word. Four should-fix items and four notes follow.

###### 1. The changes that touch G9, P9, P9b and rule 7

- **(a) A broken pair of marks is a fault of the gate.** The stake has no marks. On a working instrument a pair is never broken: the driver awaits each mark, and the server logs a mark before it answers. So no verdict on a working instrument moves. The second mend's red row did change a verdict in a fault-only case. That case is now a fault, so it is gone. One gap remains (should-fix 1). A broken pair lies in the stored log, and a reread cannot clear it. A g9.mjs-only mend then loops back into the same fault.
- **(b) The query clause on row (i).** It adds a red row where the stake's rows (i) and (ii) are green: a trial whose URLs do not carry its own query. It fires only when the instrument fails to build the trial the way the stake builds it. That is the same structure as the marks, which the mend made a fault. It also conflicts with item 21, because the clause reads every /f/ line, including files outside the arm's list (should-fix 2). P9b's convictions do not move: its row (ii) is red on its second trial on any working instrument.
- **(c) "Fetched exactly once."** The server sends no ETag and no Last-Modified, and it never answers 304 or 206. So on this server every request a browser makes is answered 200. Row (i)'s "exactly one line, status 200" is then the stake's "fetched exactly once". `m`'s "no line of status 200" is the stake's "a missing fetch". The two read one log split by one pair of marks, so they cannot disagree. A non-200 line comes only from a fault. The stake's row is carried out, neither narrowed nor widened.
- **(d) Files outside the arm's list.** The stake's row (i) counts the arm's files and names no other. The new reading is the stake's row (i): those files are counted, printed, and decide nothing. The query clause still reaches them (should-fix 2).
- **(e) P9b.** It is convicted when G9 is red on its run, on either row of either trial. That is the stake's sentence, "G9 FAILS if it stays green", read as point 4 reads it for P9.
- **(f) The mend path.** A timed-path mend voids the sessions taken. That is stake section 18 item 4. Otherwise, `g9.mjs --stored` rereads the same logs with no plant run. That gives the verdict the mended gate would have given the first time. Later sessions name the mend's commit, and score.mjs stops for the research lead's word. All of this orders when things run. No answer and no bar moves.

###### 2. The P9 cases on the mended texts

K-S/C has 2 files and 4 fetches without a cache. ORT has 4 files and 8 fetches.

| case | worded `m0` | replacement `m1` | stands | rows | convicted | fault |
|---|---|---|---|---|---|---|
| browser does not store a no-store response | 0 | k (a fresh stored copy, no request) | replacement | (i) and (ii) red on trial 2 | yes | no |
| browser stores despite no-store | k | k | worded | (i) and (ii) red on trial 2 | yes | no |
| partial store | 1 to k-1 | any | worded | (i) red on trial 2 for the missing files; (ii) red | yes | no |
| neither run stores | 0 | 0 | none | (ii) red | G9 red on that arm (point 5) | no |
| broken pair in a plant run | not taken | not taken | not taken | not read | not taken | yes, exit 5 |
| `m >= 1` with row (i) green on both trials | at least 1 | any | per `m` | the stake's sentence (row (ii) red) | yes, after the mend | yes, exit 5 |

Read with the head of section 8, the frozen stake gives the same verdict in the first three rows. The fourth row is point 5. The stake names no outcome there, and point 5 is before the research lead, unchanged by this mend. The last two rows arise only from a fault of the instrument. Ruling (b) would part from the stake's sentence only in the last row, and it is not in force.

###### 3. The seal

- The plant logs now lie under `$RUN/sealed/plants/`. The plant keys are in `sealed/g9/plant_keys.json`.
- The tagged pack prints only its sha256 and byte count. Its bank ref is outside `forward/gw-infer1`.
- G9 prints counts and rows, never a key, a `t_ms` or a time.
- P9's second load goes to the committed `beside.jsonl`. The stake orders that time printed beside. It is a plant trial's time and belongs to no cell. It carries arm A of the sealed cold cells only, never their arm B, so no sealed ratio follows from it.
- Nothing says where the first plant trials' times and P9b's trial times go (should-fix 4).

###### 4. The status lines and "The reads' answers"

These match the three JSON returns, with one gap. Both readers of the third read also found the old other-files clause stricter than the stake's row (i). The mend removed that clause, and the amendment does not say so (should-fix 3). This read is the fourth read named there. It took its facts from:
- the stake and PROCESS.md;
- the amendment and its draft;
- the interface document;
- the three reads' returns;
- the texts before the mend and the mend's diffs.

###### 5. Quotes and hedge words

Every passage quoted as the stake's words matches letter for letter. This covers G9, P9, the head of section 8, "reads COLD", "a cell whose own nulls exceed `L` is named", and section 18 items 2 and 5 with their nested quotes. The changed text has no hedge word.

###### 6. The third read's findings

N1 to N17 are applied rightly, and so are the builders reader's B11 and B16. N3's test row is applied in part (note 3).

###### Should-fix

1. A broken pair of marks cannot be cleared by rereading the stored log. Whatever file its mend touches, it should void the sessions taken.
2. The query clause should be a fault, as the marks are, and should read the arm's files only.
3. "The reads' answers" should name the third read's second finding: the other-files clause, now removed.
4. The text should say that no plant trial's time is kept but P9's second load.

###### Notes

1. The tagged pack's date, and which pack score_sealed.mjs reads for a session that has one.
2. "Which are run again" is attributed to stake section 18 item 4, which says only that the sessions are void.
3. D2's test of a broken pair should expect the fault line and exit 5. `p9Verdict` needs a way to mark a run that was not read.
4. `@@README_COMMIT@@` and the review file are to be filled at the commit.

### Reader 2 (the interface document as its authors will build from it)

##### Fourth read of Amendment 1 and the interface document: the builders

**Question.** Does any change of the third mend change a criterion of the frozen stake? No.

- Points 1 to 7 of item 1 carry out the stake's words.
- A broken pair of marks is now a fault of the gate, not a red row.
- A plant trial's rows are the plant's evidence and do not count as rows of the gate.
- P9b is convicted by the stake's sentence, G9 red on either row.
- `--stored` and the mend rules follow stake section 18 item 4.
- Ruling (b) decides no case in either text.

One change goes past the stake's row (i), and only on a faulty instrument. The query clause now covers every `/f/` line, so a stray line of a file outside the arm's list, carrying a foreign `t=`, turns a trial red. The stake's row and item 21 leave that trial green. The amendment treats the broken pair, a case of the same kind, as a fault of the gate. This clause should be narrowed to the arm's files in both texts.

**Seal.** It holds.
- The plant logs and the plant trials' keys lie under `sealed/`.
- G9 prints counts and red or green only.
- The one committed plant time is the warm second load, which the stake orders printed beside.

**Hedges and left-overs.** No hedge word was added. None of the replaced wording remains: "red on row (i)", "and no other /f/ file", "P9b is convicted when its row (ii) is red", the old plant log path, `<run>-<arm>.1`, "exits 0 or 1", "unwritten". "Nine authors" appears only in row T6.

**The third read's findings.** All sixteen were applied. Three of them leave a gap:
- `--stored` is refused without a fault, so D2's test cannot use it.
- `p9Verdict` has no form for a broken run.
- The query clause was widened.

**What a builder still cannot build or would have to guess.**

1. **Must-fix (L, D2).** The plant labels do not match. `g.plantRow` uses `P9 worded`, `P9 replacement` and `P9b`. `g.sector` and `g.plant` use `P9 <arm dir>` and `P9b <arm dir>`. The plantRow-only entries are never convicted. Section 9.0 makes a gate red on "any unconvicted plant", so G9 is red in every session. Fix: give `g.plantRow` the arm's `g.plant` label, and add `g.note` for the per-run sector and `stands` lines. Then `finish` counts only plants given to `g.plant`.
2. **Should-fix (D2).** The test's second reading of the stored files has no path: `--stored` refuses a record with no fault. Fix: export `readStored(...)`, which both modes call.
3. **Should-fix (I, D2, L).** The chain and D2 tests have no root for `$RUN`. `paths.run()`, `plant.copy` and `pack` are fixed to `$S/runs/`, and no program's main export is named. Fix: every program exports `main(opts)` with `runDir` and `out`, and `plant.copy` takes a `root`.
4. **Should-fix (D2).** `p9Verdict` has no input for a run with a broken pair. Fix: pass `null`, and get `standing: null`, `convicted: null` and a `marks` fault.
5. **Should-fix (E, D2).** A second fault overwrites `g9.fault.json`. Fix: number the files, `g9.fault.<k>.json`.
6. **Should-fix (E).** After any mend, `score.mjs` stops on two commits, with no way to run on the research lead's word. Fix: add `--commits <id>,<id>`.
7. **Should-fix (E).** The pack of a faulted session is not stated, and in session 3 `final` refuses while the fault stands. Fix: pack sessions 1 and 2 as usual; in session 3, make no tagged pack.
8. **Should-fix (D2, C1).** `beside.jsonl` has two writers, `g9.mjs` in part H and `beside.mjs` in part C1, and section 3.7 reads as forbidding the duration G9 commits. Fix: both append, and 3.7 is narrowed to `$R/gates/`.
9. **Should-fix (D2 and the amendment).** Narrow the query clause to the arm's files, in both texts.
10. **Notes.**
    - A1's row should name `--out $S/dev/a1/data`, the path C1w reads.
    - The checker script needs an output and exit contract.
    - The text should name the guard spec of a cold trial, and who writes a gate's `.out`.
    - The order of the plant runs should be fixed: ORT then K-S/C; worded, replacement, P9b.

**Checked and sound.**
- The mark route writes its line before the `204`. `n` is assigned at arrival, and readers sort by `n`. The server sends no validator.
- Both launch modes and the four new driver functions are there; `call` and `open` take a tab.
- The call sequence of each plant run is given.
- A plant trial's red rows add nothing to `red_rows`.
- Exit 5 has a handler in `run.sh`, and the refusals of later sessions, `--final`, `score.mjs` and `score_sealed.mjs` are stated.
- `--stored` reads only files the first run wrote under `sealed/`.
- D2's development test on K-S/C with the pinned S32 stays inside the closed guard: pinned core, T2's first byte, no tolerance arm, no new core. Two gaps remain there: the route to `--stored` (item 2) and the development root (item 3).

### What was done with each finding

| finding | severity | what was done |
|---|---|---|
| reader 1, should-fix 1: a broken pair of marks lies in the stored log, and a reread cannot clear it; a mend of `g9.mjs` alone loops back into the same fault | should-fix | applied: a broken pair of marks, or a fetch with a query not its trial's, voids the sessions already taken whatever file the mend touches, and they are run again; the reread on stored logs serves the other fault only (a count of `1` or more with row (i) green on both trials), which lies in the gate's reading (item 1 point 6; interface document sections 9.1, 9.13, 14 item 37); a void session's record and run directory move under `void/<k>/`, and its pack is banked with `--tag void<k>` (sections 8, 9.1, 11) |
| reader 1, should-fix 2: the query clause adds a red row where the stake's rows are green, fires only on a fault of the instrument, and reads files outside the arm's list | should-fix | applied: a fetch of one of the arm's files with a query that does not agree with its place between the marks is a fault of the gate, as a broken pair is, and no row is read on that trial; files outside the arm's list are read for no query (item 1 points 2 and 6; interface document sections 9.1, 9.13 with `rowI`'s `query`, 12 D2 row, 14 items 21 and 36 to 38) |
| reader 1, should-fix 3: "The reads' answers" leaves out the third read's second finding, the clause on files outside the arm's list | should-fix | applied: the third read's answer names both places where row (i) was stricter than the stake's, here and in the table of answers above |
| reader 1, should-fix 4: nothing says where the other plant trials' times go | should-fix | applied: no other time of a plant trial is kept; `g9.mjs` writes the `ms` of every other plant trial's `cold` result nowhere and prints it nowhere (interface document section 9.13) |
| reader 1, note 1: the tagged pack's date; which pack `score_sealed.mjs` reads | note | applied: the session lead gives `bank` the date of the session for a tagged pack as for the first; `score_sealed.mjs` reads a session's `g9` pack in place of its first, never a `void<k>` pack, and holds each pack to the sha256 in the committed record (interface document sections 8, 10.4) |
| reader 1, note 2: "which are run again" is not in stake section 18 item 4 | note | applied: "voids the sessions already taken (stake section 18, item 4), and they are run again" (item 1 point 6; interface document sections 9.1, 10.1, 14 item 37) |
| reader 1, note 3: D2's test of a broken pair stops at `broken`; `p9Verdict` cannot mark a run not read | note | applied: the test expects the fault line and exit 5; a run not read is passed to `p9Verdict` as `null` (interface document sections 9.13, 12) |
| reader 1, note 4: the interface document's commit and this file are to be filled at the commit | note | applied at the commit |
| reader 2, 1: the plant labels of `g.plantRow` and of `g.plant` differ, so that the gate library counts every plant unconvicted and G9 is red in every session | must-fix | applied: a plant trial's rows carry the label of its arm's `g.plant` call; the per-run sector lines and the `stands` lines go through `g.note`, which decides nothing; `finish` reads the plants from the `g.plant` calls, and a label given to `g.sector` or `g.plantRow` with no `g.plant` call is an error of the gate (interface document sections 2.7, 9.0, 9.13) |
| reader 2, 2: D2's test has no way to read the stored files a second time | should-fix | applied: `g9.mjs` exports `readStored`, which the first run calls after the plant runs, `--stored` calls alone and D2's test calls twice (sections 9.13, 11.1, 12) |
| reader 2, 3: no development root for what is written under `$RUN`; no program's `main` named | should-fix | applied: every program with a command line exports `main(opts)` with `runDir` and `out`; `paths.at(runDir)`; `copy` and `copyFile` take a `root`; `openLines`, `pack` and `bank` take their directories (conventions, sections 2.7, 8, 12) |
| reader 2, 4: `p9Verdict` has no input for a run with a broken pair | should-fix | applied: such a run is `null`; `standing` and `convicted` are then `null`, and `g.plant` takes `null` only on a gate with a fault set (sections 2.7, 9.13) |
| reader 2, 5: a second fault overwrites `g9.fault.json` | should-fix | applied: `g9.fault.<k>.json` and `.out`, `k` the first free number from 1; the scorers read every one (sections 10.1, 10.2, 11, 11.1) |
| reader 2, 6: `score.mjs` has no way to run on the research lead's word after a mend | should-fix | applied: `score.mjs --commits <id>,<id>` on that word (section 10.1) |
| reader 2, 7: the pack of a faulted session | should-fix | applied: sessions 1 and 2 are packed as any other, before the fault lines; in session 3 the pack is `final`'s, made after the reread, and no tagged pack is made (section 9.1) |
| reader 2, 8: `beside.jsonl` has two writers; section 3.7 reads as forbidding the duration G9 commits | should-fix | applied: both writers append and never truncate, the lines carrying `part` and `attempt`; section 3.7 speaks of `$R/gates/` and names G9's one duration outside it (sections 3.7, 7.9, 11.1) |
| reader 2, 9: narrow the query clause to the arm's files, in both texts | should-fix | applied with reader 1's should-fix 2: narrowed to the arm's files and made a fault of the gate |
| reader 2, 10: notes: A1's output directory; the checker's output and exit; a cold trial's call to the guard and who writes a gate's `.out`; the order of the plant runs | note | applied: A1's test writes under `$S/dev/a1/data` and prints no digest or count of a core outside the four pinned; the checker's output is given as the script prints it, one JSON object, exit 0 only when every file passes; a cold trial passes `timing: null, cold: true`; `lib/gate.mjs` writes `.out`; ORT then K-S/C, and on each arm P9 worded, P9 replacement, P9b (sections 2.7, 3.7, 9.13, 12) |

## Fifth read, on the text mended after the fourth read

### Reader 1 (criteria and the seal)

##### Fifth read of GW-INFER-1 amendment 1: the fourth mend, on the criteria and the seal

**Verdict.** No change of the fourth mend changes a criterion of the frozen stake. On a working instrument, G9's verdict, the convictions of P9 and P9b, rule 7's answer and rule 4's answer are the frozen text's in every case the stake decides. No change decides a case that point 5 or rulings (a) and (b) decide. There are two should-fix items: a gap in the bank refs on the void path, and one seal path through a gate's error text. There are six notes. All quotations match the stake letter for letter. The changed text has no hedge words. All eight findings of the fourth read's criteria reader are applied as the table says; note 4 waits for the commit.

###### 1. G9, P9, P9b, rule 7 and the order of sessions

**(a) The query clause is now a fault.**
- The stake builds every trial with "every URL carries a unique query", and its rows (i) and (ii) do not read the query.
- A page in trial i knows only `t=i`. The close mark is sent after the browser or context has closed, and `n` is set when a request arrives. Every one of the arm's files is fetched before the first logits.
- So on a working instrument, no line of the arm's files carries another trial's query between a trial's marks. No line with a trial's query lies outside every pair.
- The clause fires only when the instrument did not build a trial as staked. The text before made that a red row, which gave COLD-NOT-READ. Now it is exit 5, then a mend and a rerun on a trial built as staked.
- On P9b the text before convicted through the red row. Now the plant is `null` under a fault. That is again only on a broken instrument.
- What G9 counts as caught does not move in any case the stake decides.
- The clause is read on the arm's files only, in both texts: amendment point 2, and README 9.13, items 21 and 36 to 38, and the D2 row. Two back-references are shorter than the rule (note 1).

**(b) Void whatever the mend touches.**
- Stake section 18 item 4 says "one that touches a timed path voids the sessions already taken." It sets one case of void and forbids none.
- Voiding more sessions moves no rule, answer, bar, expected value or catch. The reruns are the stake's sessions by number and by order.
- There is no contradiction. The texts do not attribute this void to item 4. It is a session's reading where the stake is silent, and the header does not count it as one (note 2).
- In practice, the marks of part H are sent by `timing/cold.mjs` through `page/driver.mjs`. Both are timed-path files. Only a plant run's marks, sent by `g9.mjs`, reach the new case.

**(c) score_sealed.mjs and the packs.**
- The g9 pack is the same `sealed/` folder as the first pack, with `sealed/g9/rows.json` read again. Nothing else writes there between the two packs, because no later session starts before the mend.
- The raw timing lines that rule 4 and rule 7 are computed from are byte for byte the same in both packs.
- A void pack is never read, and its session is replaced by a rerun.
- The sha256 check refuses only a pack that is not the one sealed.
- None of this changes rule 4's or rule 7's answer.

**(d) Point 5 and rulings (a) and (b).**
- Point 5's case is unchanged: both runs are read, `m0 = m1 = 0`, and G9 is red on that arm.
- Ruling (b) and the stake part only on the fault where `m >= 1` and row (i) is green. The fourth mend leaves that verdict as the stake's sentence and sends it to the reread.
- The query fault is not read on P9's trials.
- A run not read now prints like point 5's "none" (note 4). That decides nothing, but it blurs the record the ruling reads.

**Labels (V1) and plant order.**
- One label per arm across `g.plant`, `g.sector` and `g.plantRow` makes G9's verdict the stake's item 7: four plants, each convicted or not.
- `g.note` lines decide nothing, and that matches point 3's "printed beside".
- The order of the plant runs (ORT, then K-S/C; worded, replacement, P9b) changes no row (ii). Each launch has keys of its own.

###### 2. The seal

These paths are checked and hold:
- the void and tagged packs: `pack` prints only the sha256 and bytes, `bank` only the ref and the commit id;
- the void record moved whole;
- `beside.jsonl` with two appending writers: no clock is written, and the P9 second load is a time of K-S/C or ORT, never of KS or R-W;
- the times of the other plant trials, which are kept nowhere;
- the fault lines: a key, a file and a `t=`, never a `t_ms`.

The gap: `g.error` writes an error's text into the committed record, and `lib/gate.mjs` now writes `.out`. On Node 20, a JSON.parse error on a malformed sealed log line quotes the start of that line, `t_ms` included. This holds for G9, for G8 in part F1 and for G10b (should-fix 2).

Section 3.7's bar is narrowed to `$R/gates/` (note 3).

###### 3. The record

- The status lines and "The reads' answers" match the four JSON returns. Both readers of the third and fourth reads returned `criterion_change_found: false`. The second, third and fourth reads found points 1 to 7 carry out the frozen text. The fourth read's must-fix is the label mismatch, V1. The clause on files outside the arm's list is in eb9231eac's README at line 1262.
- Quotations checked letter for letter: "voids the sessions already taken", "date of the session", "printed beside, deciding nothing", "every URL carries a unique query", and the head of section 8.
- The word "could" appears in one added line ('could not be built from'). It states a past fact and is no hedge.
- The read sources named in the amendment and in the review file's head differ (note 6).

###### 4. The fourth read's criteria findings

- Should-fix 1 to 4 and notes 1 to 3 are applied as review_fourth_table.md says.
- Note 3 uses `convicted: null` where the fix asked for `false`. That is sound, because `g.plant` accepts `null` only when a fault is set.
- Note 4, the README commit id and the review file, stays open until the commit.

###### Should-fix
1. The void path does not handle a pack or logits already banked under the plain ref, and the moved `seal.json` names a renamed file.
2. A gate that reads sealed lines can write a sealed line's fragment into its committed record through `g.error`.

###### Notes
1. The back-references in point 6 and README 9.1 drop the case of a fetch outside every pair, and D2 does not test it.
2. Name the extra void as the session's reading, state that it holds whatever the cause, and state the order of the reruns.
3. Section 3.7's bar is narrowed to `$R/gates/`.
4. A run not read and point 5's "none" print alike.
5. `run.sh` and `score_sealed.mjs` should read `s1/` to `s3/` only. The results should list the void sessions.
6. The read sources named in the amendment and in the review file differ, and the fifth read's table is named in neither.

### Reader 2 (the interface document as its authors will build from it)

##### Fifth read of amendment 1 and the interface document: the builders

**Verdict.** No change of the fourth mend changes a criterion of the frozen stake. The interface document is not ready to build from. One must-fix remains, with eight should-fixes and seven notes. Every finding of the fourth read's builders reader was applied. One fix was applied in part: `readStored` takes no lists.

**The one question, case by case.**
- **The query check is now a fault of the gate, read on the arm's files only.** On a trial built as the stake builds it ("every URL carries a unique query"), row (i) is the stake's: "every file of the arm fetched exactly once in that trial". A file outside the arm's list is counted and decides nothing. A fault decides no verdict.
- **Void on a broken pair or a query fault, whatever the mend touches.** Stake §18 item 4 voids on a change that touches a timed path. This rule goes further, but only for a log the instrument made wrong. It fires by rule, with no choice, before any scoring step and before any sealed read. No rule, answer, bar, expected value or catch moves.
- **Labels, `g.note`, `finish` and `null` plants.** These are bookkeeping. P9 and P9b are still convicted by the stake's sentence, and an unconvicted plant still makes the gate red. `null` is allowed only on a gate with a fault set.
- **`beside.jsonl`, packs, `--commits`, the guard's cold call.** The P9 second load is "printed beside, deciding nothing", as staked. Holding each pack to its committed sha256 is stricter and decides no answer. One cold trial of `gw.wasm` on a pinned core times one module, within stake §18 item 2.
- **`readStored`'s order.** No count or verdict moves, because all of them are pure functions of the stored files. But the code would break the letter of point 2's bound order (must-fix below).

**What a builder cannot build, or must guess.**
1. **Must-fix (D2).** `readStored` calls `rowI` on every trial before it returns. `main` prints the sectors only after that. Amendment item 1 point 2, which is in force, and 9.13's Order both say: print every count and the plant that stands, "and only then" read a row. Fix: an `onSectors` callback that runs before any `rowI` call, and a named call order for `main`.
2. **Should-fix (D2).** `readStored({runDir, session, attempt})` takes no arm, file or cell list. D2's development record (K-S/C only, on `core/S32`) cannot be read with the staked lists.
3. **Should-fix (A2, D1).** The new `finish` rule makes a sector label with no `g.plant` call an error. G10a prints P10b's sector, and the stake convicts P10b by no rule. G7 names no label for P7 and its C2 fallback, and none for the case where both counts are 0. The natural builds exit 2, or turn G10a red.
4. **Should-fix (D2).** A trial with no row read has no defined `g.row` call and no place in the per-cell counts.
5. **Should-fix (D2).** `standing: null` means both "none stands" and "not read". No stands line and no `g.sector` call is named for an arm with a run not read.
6. **Should-fix (D1, E).** `beside.mjs` gets no `--attempt`, so its lines cannot carry the field 7.9 requires.
7. **Should-fix (B, D2).** The plant logs and `plant_keys.json` carry no attempt, and the server is not said to truncate them. If a restarted part H appends to them, the trial keys repeat and the marks read as broken pairs. Under the new rule that voids every session taken.
8. **Should-fix (amendment).** Item 6 point 5 says no change touches the interface of `cores.mjs` or `cmp.mjs`. Rows U12 and V5 give both an exported `main(opts)`.
9. **Should-fix (D2).** The D2 row tests "one label per arm" on `g.note` lines. `g.note` has no label, and the sector line's text is not the label.

**Left-overs.** None of the old wording remains: "query clause", `query_ok`, `g9.fault.json`, a `P9 worded` or `P9 replacement` label, "the one use is". One left-over sentence remains in 9.13: "the three pure functions ... The command line reads the files and calls them" (note). No hedge word was added. Every table has the same number of cells on every row. The stake's quotations in the mend match its letters.

**Notes.** `k` serves both `--attempt` and the fault number in one row, and a failed `--stored` cannot be run again. `paths.at` lacks a root. A void session's `seal.json` names the old tar, and its logits ref is not named. `--commits` does not say set or order. It does not say when `g.plant(null)` is checked. Session 3's pack writes `seal.json` outside `s3/`. The amendment states the fifth read's check before it returns.

### What was done with each finding

| finding | severity | what was done |
|---|---|---|
| reader 1, should-fix 1: the void path writes a void session's refs over the plain ones, or leaves two plain refs of one name; the logits ref has no void handling; the moved `seal.json` names a renamed file | should-fix | applied in another form: a void session's packs keep their names and move to `$S/runs/void/<k>/`, and every ref banked for it (`seal-s<n>`, `seal-s<n>-g9`, `logits-s<n>`) moves under `refs/bank/<date>/kernel.gw.infer1/void<k>/` with its name and date kept (`git update-ref <new> <commit>`, then `-d <old>`); a pack that has no ref is banked and then moved; `bank` refuses (exit 2) to write a ref that exists; no file is renamed, so the moved `seal.json` and `seal.g9.json` name their packs; the rerun's packs and refs take the plain names (interface document sections 8, 9.1, 11) |
| reader 1, should-fix 2: a gate over sealed lines writes an error's text, which can quote a sealed line, into its committed record and `.out` | should-fix | applied: every program of section 8's table writes an error's message and stack only under `$RUN/sealed/errors/`, and prints, and writes outside `sealed/`, only the error's class and the path of the file it was reading; G8 in part F1, G9 and G10b pass `sealed: true` and `runDir` to `lib/gate.mjs`, whose `g.error` then writes only `e.name` and `e.file`; `run.sh` sends the standard error of parts F1, B and H and of `g10.mjs b` under `sealed/run/` and prints their exit codes only (interface document sections 2.7, 8 "Errors", 11, 11.1). The fix's clause on `g.note` is not added: section 3.7 bars a clock reading and a duration from every gate output of parts F1, B and H, `g.note`'s lines among them, and section 9.13 names every line G9 prints |
| reader 1, note 3: the back-references to the query fault give it a shorter form, and D2's test lacks the case of a line outside every pair | note | applied: item 1 point 6 and the interface document's sections 9.1, 9.13 and 14 item 37 give the fault in its full form, a fetch of one of the arm's files whose query does not agree with its place between the marks; D2's row adds a line of one of the arm's files outside every pair that carries a trial's own `t=` (section 12) |
| reader 1, note 4: the void goes beyond stake section 18 item 4 and is a reading of the session's that the head does not name; "lies in the stored log" does not hold when the gate misreads a log; the order of the reruns is not stated | note | applied: point 6 ends with the void named as the session's reading where the stake names no step, sent to the research lead with item 1, and the head's paragraph on the rulings names it beside points 3 and 5; both faults "are treated as lying in the stored log, whatever their cause"; the void sessions are run again in their order, from session 1 (item 1 point 6; interface document sections 9.1, 9.13, 14 item 37) |
| reader 1, note 5: section 3.7's bar on clock readings and durations now covers `$R/gates/` only | note | applied: no gate output of parts F1, B and H, wherever in the committed record it is written (`$R/gates/`, `$R/g8/` or elsewhere), holds a clock reading or a duration, but G9's P9 second-load lines in `$R/timing/beside.jsonl` (section 3.7) |
| reader 1, note 6: `standing: null` means both "no plant stands" and "a run not read", and both print a sector of 0 | note | applied: `p9Verdict` gives `standing: 'none'` and `convicted: false` in point 5's case and `null` only for a run not read; a run not read prints `sector: not read (marks)` and its arm `stands: not read`, with no `g.sector` call for P9; `finish` takes a `null` plant as not read (interface document sections 2.7, 9.13, 12) |
| reader 1, note 7: `run.sh` and `score_sealed.mjs` do not say they read the fault flag outside `void/`; the results do not name a void session | note | applied: `run.sh --final`, `score.mjs` and `score_sealed.mjs` read the flag in `s1/` to `s3/` only; `score.mjs` reads of `void/` only each `void.json` and each void session's `g0.json` and `seal.json`, and the head of the results lists every void session with its instrument commit, its pack's sha256 and its `void.json` (interface document sections 9.1, 10.1, 10.4, 10.5) |
| reader 1, note 8: the amendment and this file's head name different sources for the reads | note | applied: both now name, for each read, what its script gave it (the amendment's "What had been seen", last bullet; the head of this file) |
| reader 2, 1: `readStored` reads every row before `main` prints the plants' counts, against item 1 point 2 | must-fix | applied: `readStored` splits every log by its marks, computes every plant run's `m` and the plant that stands on each arm, and calls `onSectors` before it reads any row; `main`'s `onSectors` prints the sector and `stands` lines and makes the `g.sector` calls, P9b's among them; `main` then makes the `g.row`, `g.plantRow`, `g.plant` and `g.fault` calls in that order; D2's test keeps `onSectors`'s argument and compares it across two calls (interface document sections 9.13, 11.1, 12; row W1) |
| reader 2, 2: `readStored` takes no arm, file or cell list, so D2's development record cannot be read | should-fix | applied: `readStored({runDir, session, attempt, arms, cells, plantArms, onSectors})`; the command line passes the staked lists from `lib/names.mjs`, and D2's test passes K-S/C with `gw.wasm` and `core/S32` and `plantArms: ['K-S/C']` (interface document section 9.13) |
| reader 2, 3: the rule that a label given to `g.sector` with no `g.plant` call is an error reaches G7 and G10a, whose labels are not named | should-fix | applied: P7 and its C2 form carry one label, `P7`, with a second `g.sector` call when C3's count is 0, and `g.plant('P7', false)` with steps (3) to (5) not run when both counts are 0; P7b's label is `P7b`, and its four counts go through `g.note` with no `g.sector` call, since the stake names no replacement for P7b and makes a zero count a surprise (stake section 11); P2-doubled and P14 go through `g.sector` and `g.plant`, and P10b's line through `g.note`; a replacement keeps its plant's label (interface document sections 2.7, 9.8, 9.14) |
| reader 2, 4: a trial with no row read: its `g.row` call and its cell's counts | should-fix | applied as worded (interface document section 9.13) |
| reader 2, 5: `standing: null` has two meanings, and a run not read has no lines named | should-fix | applied as worded, with the third value `'none'` (interface document sections 9.13, 12) |
| reader 2, 6: `beside.mjs` takes no attempt, and no reader is told which attempt's lines to take | should-fix | applied as worded (interface document sections 7.9, 11.1) |
| reader 2, 7: G9's plant logs and keys carry no attempt, and the servers' rule for an existing log is not stated | should-fix | applied in part: the plant runs' logs, keys, rows and stores are named by the attempt of part H, and `readStored` reads attempt `k`'s. Not taken: a server that truncates its logs at start, which would wipe the lines of an earlier server on the same path; a server appends, and each log G9 reads is written by one server, since part H's logs and each plant run's are named apart; P6's and P10c's servers log to files of their own, and `g10.mjs a` and the P10c probe take `--attempt` (interface document sections 6.1, 8, 9.11, 9.13, 9.14, 11, 11.1) |
| reader 2, 8: item 6 point 5 says no change touches the interface of `cores.mjs` or `cmp.mjs`, but rows U12 and V5 changed the form of every program | should-fix | applied as worded (item 6, point 5) |
| reader 2, 9: D2's row asks every plant's `g.note` line to carry its label, which `g.note` does not take; row V1 describes the change wrongly | should-fix | applied as worded in D2's row; row W6 states V1's change rightly, and row V1 stands as written at the time (interface document sections 12, 15) |
| reader 2, 10: the sentence on `g9.mjs`'s exports is left over from before `readStored` | note | applied as worded (interface document section 9.13) |
| reader 2, 11: one letter names two numbers in the `--stored` row, and `--stored` moves the record before it reads | note | applied: `g9.fault.<j>`, `j` the first free number from 1; `--stored` calls `readStored` first and moves the record and its rows only when that call returns; on a throw it writes the error under `sealed/errors/`, calls no `g.error`, moves nothing and exits 2 (interface document sections 9.1, 10.1, 10.2, 11, 11.1) |
| reader 2, 12: `at` names no function for most paths under `$RUN` | note | applied as worded (interface document section 2.7) |
| reader 2, 13: the moved `seal.json` names a renamed file, and a void session's logits ref is not handled | note | applied in the form of reader 1's should-fix 1: no file is renamed, and the logits ref moves under `void<k>/` as the seal's refs do (interface document sections 8, 11) |
| reader 2, 14: whether `--commits` is a set or a list, and whether a reread's commit counts | note | applied: the set of commits the three sessions' `g0.json` name, with every `reread.commit` of their `g9.json`, equals the set given (interface document sections 10.1, 10.5) |
| reader 2, 15: where the check of a `null` plant is made | note | applied: at `finish` (interface document section 2.7) |
| reader 2, 16: `final`'s pack of session 3 lands outside `s3/` | note | applied as worded (interface document section 8) |
| reader 2, 17: the head states the fifth read's check before its return, and "The reads' answers" ends at the fourth | note | applied: the head and "The reads' answers" give the fifth read's answer, and the head names the sixth read, which checked this mend |

## Sixth read, on the text mended after the fifth read

### Reader 1 (criteria and the seal)

#### Sixth read of GW-INFER-1 amendment 1: the fifth mend, on the criteria and the seal

**Answer: no change of the fifth mend changes a criterion.** On a working instrument, every gate's verdict, every plant's conviction and the rules' answers are the frozen text's in every case the stake decides. That holds for G7, G9, G10a, and rules 4 and 7 under the void and seal paths. No changed line opens a path for a sealed time. All eight findings of the fifth read's criteria reader are applied. Four should-fix items and five notes follow.

Read for this review: the stake, sections 7 ("The seal"), 8, 11 and 18; `PROCESS.md` "Amendments"; the amendment and the interface document as they stand, whole where a change needed context; the two diffs of the fifth mend; `review_fifth_table.md`; the five JSON returns; the five read scripts.

##### 1. The criteria, case by case

**(a) G7.** P7 and its C2 fallback share the label `P7`. Step (2) calls `g.sector` with C3's count, and with C2's when C3's is 0. `finish` reads the last call. This is the stake's "if it is 0 the plant is replaced, before G7 runs, by the same change to `C2`, its count printed the same way". When both counts are 0, G7 is red and steps (3) to (5) do not run. That sentence predates this mend. The stake names no replacement past C2, and its "A plant FAILS (the gate is red and the step stops)" supports stopping. No stake-decided case moves.

P7b's four counts now go through `g.note`, outside the rule that a zero sector with no replacement is red. P7b's conviction stays the stake's "G7 FAILS if no logit differs". One case moves: COLD's counts at zero with P7b convicted. The stake does not decide that case. The head says "a plant whose count is zero is replaced before that gate runs" and names no replacement. Section 11 holds "COLD's subnormal counts at zero, or P7b not convicted" for a surprise. The README reads the case green. That is the reading point 5 rejects for P9, and section 14 does not name it (should-fix 1). No criterion moves.

**(b) G10a.** The stake's green names P2-doubled and P14 "on every core", and P10c's regime row. P10b's separation is printed and convicts nothing. Routing P10b's line through `g.note`, and P2-doubled's and P14's through `g.sector` and `g.plant`, leaves what G10a counts as caught as staked. P10c's calls and the "every core" condition of `convicted` are unnamed (note 9).

**(c) G9.**
- `standing: 'none'` gives `convicted: false` and a sector of 0, so G9 is red. That is point 5's outcome as before; the value now only separates it from a run not read.
- A run not read gives `null`, a `g.fault` and exit 5. With `gate_fault: true` the record's `green` decides nothing.
- A trial with no row read and its cell's `not read: <count>` arise only under findings 1 and 2, which are faults.
- P9b's `g.sector` count is its construction, made before any row is read. P9b is `null` only with findings 1 or 2. Its conviction stays the stake's sentence: G9 red on its run, on either row.
- `readStored` splits every log, computes every `m` and the standing plant, and calls `onSectors` before any `rowI`. That is point 2's order and the stake's "count printed before the gate that reads it first runs".
- No stake-decided case changes its verdict or a plant's conviction.

**(d) Point 6's void.** The amendment states it rightly at point 6 (lines 157-164): "goes beyond stake section 18 item 4: it is the session's reading where the stake names no step". The head (lines 20-22), README 9.1, 9.13 and 14 item 37 agree. The head lacks "whatever file the mend touches" (note 7). The split paragraph still says the second to fifth reads found points 1 to 7 carry out the frozen text. Item 1's in-force heading still names only points 3 and 5 (should-fix 4).

The void changes no criterion: no rule, answer, bar, expected value or catch. Section 18 item 4 voids on a timed-path change and does not forbid a void otherwise. The trigger is a fault of the gate, fixed in this text before any session, and every session taken is voided, none chosen. "Treated as lying in the stored log, whatever its cause" voids more than needed when the gate misreads. It moves no verdict.

**(e) Void packs and refs.** `score_sealed.mjs` holds each pack to the sha256 in `s<n>/seal.json` or `seal.g9.json`, and reads nothing of `void/`. A void pack's bytes differ from its rerun's, so no void pack can pass for a record pack. With `out = s3`, session 3's `seal.json` lands where `score_sealed.mjs` reads it. `run.sh` and both scorers read the fault flag in `s1/` to `s3/` only. `score.mjs` reads of `void/` only `void.json`, `g0.json` and `seal.json`, for the results head, and takes no answer from them. Rule 4's and rule 7's answers cannot change by these paths.

The new refusal in `bank` makes a second reread of one session impossible to bank (should-fix 2). That changes no answer, since every g9 pack holds the same timing lines, but the procedure stops.

**(f) Point 5, (a), (b).** No change decides a case that (a) or (b) decides. The replacement run is made in every session, and conviction is by either row. Point 5 is, by the amendment's text, among points 1 to 7 that bind until the ruling, and it goes to the research lead. The `'none'` value carries out its outcome unchanged.

##### 2. The seal

These changed lines hold:
- Errors: message and stack only under `sealed/errors/`; elsewhere `e.name` and the relative path.
- `gate({sealed, runDir})` and `g.error`.
- `run.sh` routing standard error under `sealed/run/` and printing exit codes.
- The `not read` counts, which are counts of trials.
- `void.json` "why" lines: G9 fault lines, bound by section 8's g9 row ("never a process key, a `t_ms` or a time"), or file names.
- The results head: commit, pack sha256, `void.json`.
- The per-attempt plant logs and keys, under `sealed/`. The plant store holds only logits PUTs.
- Section 3.7's sentence.
- `beside.jsonl`'s `part` and `attempt`.
- P6's and P10c's logs, in parts E and GC, which hold no sealed line.

One text gap: the Errors paragraph binds the blind `cmp.mjs`, which cannot be changed. The seal holds through `g10.mjs b`'s own routing, but the text must say so (should-fix 3).

##### 3. The record

- The status lines match the returns. The third, fourth and fifth reads each found that no change of the pass it read changes a criterion.
- "The reads' answers" for the fifth matches its criteria return and its builders' must-fix.
- The sources bullet matches the five scripts. It does not name the scripts given to this sixth read (note 8).
- The head states the sixth read's check without its answer (note 8).
- The stake quotations on changed lines are exact: "voids the sessions already taken", "printed beside, deciding nothing", "date of the session", "section 4's counts", "a plant whose count is zero is replaced before that gate runs".
- No hedge word in the added lines.

##### 4. The fifth read's criteria findings

All eight are applied as the table says. Should-fix 1 was applied in another form: names kept, moved under `void/<k>/` and `void<k>/`, `bank` refusing an existing ref. That form meets the finding. Should-fix 2's declined `g.note` clause is covered by section 3.7 and section 8's g9 row.

##### Findings

1. **Should-fix.** README 9.8: P7b's zero sector, routed through `g.note`, is a session reading where the stake names no outcome. It is opposite to point 5's reading for P9 and not listed in section 14.
2. **Should-fix.** README 8: a second reread of one session cannot be packed and banked under the one `g9` tag now that `bank` refuses an existing ref.
3. **Should-fix.** README 8 "Errors": the paragraph binds the two comparers. The blind one cannot be changed, and the instrument's change contradicts item 6 point 5.
4. **Should-fix.** Amendment, split paragraph and item 1's in-force heading: the fifth read did not find points 1 to 7 carry out the frozen text. Point 6's reading is not named in the heading.
5. **Note.** README 9.8: both P7 counts at 0 records an unrun P7 as not convicted and P7b as absent. The red is not listed in section 14.
6. **Note.** README 2.7 and 8: `g.error` cannot form section 8's error file name. The path in `final` differs between the two sections. A second `--stored` writes over the first one's error file.
7. **Note.** Amendment head: the void sentence lacks "whatever file its mend touches".
8. **Note.** Amendment head, "The reads' answers" and the sources bullet: the sixth read's answer and its scripts are to be added at the commit.
9. **Note.** README 9.14: P10c's calls and the "on every core" condition of P2-doubled's and P14's `convicted` are not named.

### Reader 2 (the interface document as its authors will build from it)

#### Sixth read of amendment 1 and the interface document: the builders

**Verdict.** No change of the fifth mend changes a criterion of the frozen stake. The must-fix of the fifth read (row W1) is mended. The document is still not ready to build from: one new must-fix remains, with eight should-fixes and six notes. Every finding of the fifth read's builders reader was applied as `review_fifth_table.md` says.

##### W1: readStored and main

- **What readStored does.** `readStored({runDir, session, attempt, arms, cells, plantArms, onSectors})` splits every log by its marks. It computes each P9 run's `m` and the plant that stands on each arm. Then it calls `onSectors({p9: {<arm dir>: {worded, replacement, standing}}})`. It calls no `rowI` before `onSectors` returns.
- **What main has at that moment.** It has:
  - the arm files, from `arms`, for "<k> files, <2k> fetches";
  - each run's `m`, or `null` for "not read (marks)";
  - `standing`, for the `stands` line and for the P9 `g.sector` call, or for no call when `standing` is `null`;
  - `plantArms`, for P9b's `g.sector`, whose count of 1 is fixed by the run's construction.
- **Order after that.** `g.row`, `g.plantRow`, `g.plant`, `g.fault`, the rows file, `g.finish`. Point 2's order is kept.
- **D2's test.** It can be written and passes on a working instrument. It does not observe the order (note N2).

##### What a builder still cannot build, or has to guess

1. **must-fix: `lib/gate.mjs`.** `g.error` with `sealed: true` cannot name its file.
   - `gate()` takes no program name, no attempt and no `--stored` flag, and it cannot tell `final` from a session.
   - `e.file` is "relative to `$RUN`", and G10b reads the sealed files of three sessions.
   - Fix: add `errorFile`, built by the gate's program, and write `e.file` with `rel()`.
2. **should-fix: no source for the arm list.** `lib/names.mjs` holds no `{id, dir, files}` list of the cold arms. `main(opts)` is not said to take `arms`, `cells` and `plantArms`.
3. **should-fix: G9's per-cell lines have no writer.** No call is named for them: `fetch once`, `keys distinct`, `other files`, and the new `not read`. `finish` cannot compute them.
4. **should-fix: row (ii) and a trial with no row read.** The text does not say whether its keys still enter row (ii) of later trials. The stake's row (ii) reads "every earlier trial of the same part in the same session".
5. **should-fix: section 3.7 against part F1.** The widened bar contradicts the ORT first-run seconds that `g8.mjs` prints and writes to F1's part record as part F1's program.
6. **should-fix: the Errors rule binds both comparers.** It binds the blind `cmp.mjs`, which no instrument author writes and which cannot change. It also makes item 6 point 5's new sentence false for `cmp.mjs`.
7. **should-fix: P6 and P10c have no store.** Their servers get "a store and logs of their own", but no store is named. P6's equality run then PUTs over the staked K-S/C S32/T1 file in `$RUN/eq`.
8. **should-fix: the `bank` snippet overwrites a ref.** It contradicts "`bank` refuses (exit 2) to write a ref that exists".
9. **should-fix: P7b's zero count.** Its sector goes through `g.note`, so a zero count does not by itself make G7 red. That carries out the stake: "G7 FAILS if no logit differs."; section 11 names "COLD's subnormal counts at zero" a surprise. But it is a reading of a silence of the stake. Point 5 reads the same head sentence the other way for P9. Section 14 does not list the choice.
10. **Notes:**
    - two sources for `standing`;
    - D2's test does not check point 2's order;
    - P10c's labels are not named;
    - the order of banking and moving an unbanked void pack is not stated;
    - the route of D2's "through `main`" cases is not stated;
    - the head names the sixth read before its return.

##### Left-overs

None outside history rows. "g9.fault.<k>" remains only in row V6, and the void tag only in row V3.

##### The one question

Does any change of the fifth mend change a criterion of the frozen stake? No. Case by case:

- **readStored's order** carries out point 2 and stake section 8's head ("with its count printed before the gate that reads it first runs").
- **`standing: 'none'`, the "not read" lines, and trials with no row read** change no verdict. A run not read always comes with a fault, and while the fault stands `green` decides nothing.
- **The labels.**
  - P7 with its C2 form under one label keeps the stake's replacement.
  - P10b through `g.note` keeps the stake's G10a, whose green names only P2-doubled and P14.
  - P2-doubled and P14 as plants give the same verdict as the stake's "on every core".
  - P7b's verdict stays "G7 FAILS if no logit differs."
- **The per-attempt files, appending servers, the Errors rule and the void procedure** are procedure. The void itself was decided in the fourth mend. It is now named as the session's reading and goes to the research lead with item 1.
- **`--commits` as a set with every `reread.commit`** changes only when `score.mjs` stops for the research lead's word, not an answer.
- **Section 3.7's widened bar** moves no rule, answer, bar or expected value.

### What was done with each finding

| finding | severity | what was done |
|---|---|---|
| reader 1, should-fix 1: section 9.8 decides a case the stake leaves silent, COLD's subnormal counts at zero with P7b convicted, the opposite way to point 5's reading for P9, and section 14 does not list it | should-fix | applied in another form: the stake's misfit row M-EMPTY-SECTOR names what a zero count of P7b's sector means ("a zero count is a surprise (section 11) and COLD is then reported as a core without travelling subnormal values"), so the stake is not silent there; section 9.8 cites the head of stake §8 and that row, makes no `g.sector` call for P7b, and G7 FAILS on P7b when no logit differs, the stake's sentence; section 14 item 39 lists the reading and says why point 5 reads P9 otherwise (for P9 the stake names no outcome); section 10.5 item 8 reports COLD as the row says (interface document, row X3); this text's record of the reads names it |
| reader 1, should-fix 2: a second reread of one session cannot be banked, since `bank` refuses an existing ref and one tag exists | should-fix | applied as worded: a further, tagged pack at each reread, `--tag g9` at the first and `--tag g9.<j>` at the `j`-th, its record `seal.g9[.<j>].json` and its ref `seal-s<n>-g9[.<j>]`; `pack` refuses to write over a pack or a record that exists; `score_sealed.mjs` reads the pack of a session's last reread, held to its record; the void seal moves every such record and ref (row X2) |
| reader 1, should-fix 3: the Errors paragraph binds the blind `cmp.mjs`, which cannot be changed, and contradicts item 6 point 5 for the instrument's `cmp.mjs` | should-fix | applied as worded: the two comparers are outside the rule; `g10.mjs b` starts each as a child process with its standard output and standard error written to files under session 3's `sealed/final/cmp/`, prints of a comparer that fails only its exit code, and takes that exit as an error of its own (row X1); item 6 point 5 says that the rule leaves both comparers as they are |
| reader 1, should-fix 4: the split paragraph says the fifth read found points 1 to 7 to carry out the frozen text, and item 1's in-force heading does not name point 6's reading | should-fix | applied: the split paragraph says that the second to fourth reads found points 1 to 7 to carry out the frozen text and the fifth and sixth found them to give the frozen text's verdicts in every case the stake decides, point 6's void going beyond stake section 18 item 4 as the session's reading where the stake names no step; the in-force heading names that reading |
| reader 1, note 5: with both of P7's counts at 0, P7 is recorded as tried, P7b has no entry, the results' surprise line has no value, and G7's red is a reading of the session's that section 14 does not list | note | applied: `g7.mjs` calls `g.plant('P7', false, {standing: 'none'})`, prints `G7 plant P7 stands: none` and `G7 plant P7b: not run` through `g.note` and makes no call for P7b; the results print P7 as no nonzero form and the surprise "P7b not convicted" as `not run`; section 14 item 40 lists the reading, G7 red, as the parallel of point 5, reported to the research lead with that point (row X3); this text's record of the reads names it |
| reader 1, note 6: `gate()` takes no program name and no attempt, so `g.error` cannot form section 8's file name, and a second `--stored` run writes over the first one's error file | note | applied in the form of reader 2's must-fix 1: the gate's program passes `errorFile`, the absolute path section 8 names for the run, built from `at(runDir).root()`; when that file exists `.<j>` is added before `.txt` (row X1) |
| reader 1, note 7: the head's sentence on point 6's void lacks point 6's bound, "whatever file its mend touches" | note | applied as worded |
| reader 1, note 8: the head names the sixth read but neither the head nor "The reads' answers" gives its answer; the sources bullet does not name the five reads' scripts given to the sixth read | note | applied: the head counts the sixth read among those that found no change of a criterion, "The reads' answers" gives its answer, and the sources bullet names the scripts of the reads before them given to the sixth and seventh reads to check it |
| reader 1, note 9: G10a's P10c calls are not named, nor when the one `g.plant` call of P2-doubled and of P14 reads convicted | note | applied: P2-doubled and P14 are convicted when the plant is separated, plant slower, on every core of the group (stake G10a: "Green when, on every core,"); P10c has a `g.sector` call with count 1 and a `g.plant` call, convicted when its regime row is red (row X6) |
| reader 2, must-fix 1: `lib/gate.mjs` cannot name the file to which `g.error` with `sealed: true` writes, since `gate()` takes no program name, attempt, `--stored` flag or `final` form, and `e.file` is relative to one `$RUN` | must-fix | applied as worded: `gate({..., sealed, runDir, errorFile})`, the gate's program passing the absolute path section 8 names for the run; `g.error` writes the message and stack there and nowhere else; `e.file` is the path as `rel()` gives it, in section 2.7 and in section 8's "Errors" (row X1) |
| reader 2, should-fix 2: `lib/names.mjs` holds no list of the cold arms' files, and `main(opts)` is not said to take arms, cells and plant arms | should-fix | applied as worded: `COLD_ARMS` in `lib/names.mjs`; the command line passes `arms: COLD_ARMS`, the names of the CELLS of part H and `plantArms: ['ORT', 'K-S/C']`, and `main(opts)` takes the three and passes them to the plant runs and to `readStored` (row X4) |
| reader 2, should-fix 3: no call is named for G9's per-cell lines or for its per-cell counts in `g9.json` | should-fix | applied as worded: after the `g.row` calls `main` prints each cell's line through `g.note` and keeps the counts with `g.set('cells', ...)`; section 2.7 says that G9 and G10b over sealed lines print only count lines, through `g.note` (rows X4 and X6) |
| reader 2, should-fix 4: whether a trial with no row read still enters, by its keys, row (ii) of later trials | should-fix | applied as worded (row X4) |
| reader 2, should-fix 5: section 3.7's bar on clock readings contradicts the first-run lines `gates/g8.mjs` prints and writes as the program of part F1 | should-fix | applied: section 3.7 names the first-run lines of ORT (F1) and RT (F2) that `gates/g8.mjs` prints as the program of parts F1 and F2 as the part's output, no gate's: it prints them itself, not through `lib/gate.mjs`, and no gate's record or `.out` holds them; section 2.7 names that one program as printing outside the gate library (row X6) |
| reader 2, should-fix 6: the Errors rule binds both comparers, which makes item 6 point 5's sentence false | should-fix | applied with reader 1's should-fix 3 (row X1); item 6 point 5 stays true and says why |
| reader 2, should-fix 7: P6's and P10c's servers have logs of their own but no store, so P6's equality run writes over the staked K-S/C S32/T1 file | should-fix | applied as worded: P6's server takes `--store $RUN/plants/P6/store.a<k>` and P10c's `--store $RUN/plants/P10c/store.a<k>`; G6's row in section 11.1 reads P6's put log for P6's row (row X5) |
| reader 2, should-fix 8: section 8's bank snippet writes over an existing ref, against `bank`'s refusal | should-fix | applied as worded: `git update-ref ... "$commit" ""`, the empty old value making git refuse when the ref exists and `bank` exit 2; a tagged pack's ref and the logits ref are written the same way (row X2) |
| reader 2, should-fix 9: P7b's reading of a zero count is not in section 14, and `g7.json`'s entry for P7b has no named sector form | should-fix | applied: section 14 item 39, which follows the stake's misfit row M-EMPTY-SECTOR; section 2.7: a plant with no `g.sector` call is kept with `sector: null`, and no sector rule reads it (row X3) |
| reader 2, note 10: `readStored` gives `onSectors` a standing that `p9Verdict` also gives, from two sources not said to agree | note | applied as worded: the standing given to `onSectors` comes from the two `m` alone, as `p9Verdict` gives it, and D2's test checks that the two agree (row X4) |
| reader 2, note 11: D2's test does not check point 2's order, since `rowI` is called inside the module | note | applied as worded: `readStored` takes `fns = {rowI}`, the export by default, and D2's row runs it with a `rowI` that throws when called before `onSectors` has returned (row X4) |
| reader 2, note 12: P10c's `g.sector` and `g.plant` calls are not named | note | applied with reader 1's note 9 (row X6) |
| reader 2, note 13: a pack with no ref cannot be banked after its file has moved | note | applied as worded: such a pack is banked before its file moves, its ref then moved the same way (row X2) |
| reader 2, note 14: D2's cases of a broken pair reach `main` only on a hand-made record, and the text does not say how | note | applied: D2's row runs `main` with `stored: true` on a hand-made record under `$S/dev/d2/`, with hand-made logs and keys of one attempt and a `gates/g9.json` that holds `gate_fault: true` (row X4) |
| reader 2, note 15: the head states the sixth read's check before its return, and "The reads' answers" ends at the fifth read | note | applied with reader 1's note 8 |

## Seventh read, on the text mended after the sixth read

### The reader (criteria, the seal and the record)

#### Seventh read of GW-INFER-1 amendment 1: the sixth mend, on the criteria, the seal and the record

**Verdict: no change of the sixth mend changes a criterion of the frozen stake.** On a working instrument, every gate's verdict, every plant's conviction and the rules' answers are the frozen text's in every case the stake decides. No changed line opens a path for a sealed time. Every finding of the sixth read is applied as `review_sixth_table.md` says. Four findings remain on the record: one must-fix and three should-fixes. There are also four notes.

##### The one question, case by case

**(a) G7, plant P7b at a zero count.** README §9.8 and §14 item 39 quote misfit row M-EMPTY-SECTOR letter for letter: "a zero count is a surprise (section 11) and COLD is then reported as a core without travelling subnormal values". The same row reads "P7b must change a logit". The head of stake §8 has a zero-count plant replaced, and the stake names no replacement for P7b. The misfit row, written for exactly this sector, names what follows instead: a surprise, and COLD reported. So the stake decides the case. It does not leave it silent. P7b is convicted only when a logit differs, which is G7's own sentence ("G7 FAILS if no logit differs"). What G7 counts as caught and what makes it red do not change. The sixth read's criteria reader held the opposite view and asked for G7 red. The record does not show that disagreement (should-fix 2).

**(b) G7, plant P7 with both counts at 0.** After C2 the head of §8 orders a further replacement, and the stake names none. That is the same kind of place as point 5. Item 40's argument is sound. A count of 0 means that no EXP output of the planted S32/T1 run changes, so the plant changes no logit. S32 is not one of G7's gate cores (S16, S32P, GI_1_1, GI_7_61, GI_64_192, HOT, COLD, ZEROS, S32Z, V6Q16). So a logit that differs from K-S's S32/T1 file is B-JS's own difference, and running the zero-count plant would convict on it. G7 red also follows the head's "A plant FAILS (the gate is red and the step stops) if the gate does not convict it". No case the stake decides changes. The amendment's head and point 5 do not carry the reading to the research lead (should-fix 3).

**(c) G10a.** "Green when, on every core," is quoted letter for letter. P2-doubled and P14 are convicted on every core, which matches the stake's G10a. P10c is convicted when its regime row is red, the stake's "G10a FAILS if its regime row stays green". Nothing changes. Two builder gaps go in as notes: the word "separated", and P10c's literal count.

**(d) G9.** COLD_ARMS names the five arms of rule 7's four cells. Two changes carry out the stake's "every earlier trial": a trial with no row read still enters row (ii) by its keys, and `standing` is computed from the two `m` with D2's check. The cell lines hold counts only. `readStored`'s `fns` and D2's hand-made record are tests. No verdict or conviction moves.

**(e) Rules 4 and 7.** Every reread pack holds the same sealed timing lines. `score_sealed.mjs` reads the last one and holds it to its record. The refusals of `pack` and `bank` stop the procedure; they can never change an answer. The void seal moves every record and ref. Neither answer can change.

**(f) Item 1.** The in-force heading now names point 6's reading, which was already in force. Nothing moves between "in force" and "held". Rulings (a) and (b) decide no case.

##### The seal

None of the following carries a time or a figure that gives one:

- `errorFile` and the `.<j>` names: program, part, attempt and a serial number.
- `e.file` through `rel()`.
- The comparers' standard output and standard error, which go under `sealed/final/cmp/`; only their exit code is printed.
- G9's and G10b's count lines, and `g.set('cells', ...)`.
- P6's and P10c's stores.
- Tagged packs, which print only sha256 and bytes, as the stake allows.

§3.7's new sentence names only ORT's (F1) and RT's (F2) first-run lines. §7.8 sends KS's first-run times only to `sealed/hour/F1.json`, as stake §7 has it: "except the sealed arms' times, which go only to the seal".

##### The record

- **Status paragraph.** The claim that the third to sixth reads each found no criterion change matches the six returns.
- **Split paragraph.** It matches the fifth and sixth returns.
- **Sources bullet.** Checked against the six scripts and this brief. It is right, but it does not say that the seventh read was given all six returns (should-fix 4).
- **Item 6 point 5.** It holds after row X1. The rows list matches §15 (S1–S9, R1–R7, T1–T10, U1–U12, V1–V9, W1–W6, X1–X6).
- **Hedge words.** None in the changed lines of either file.
- **New bullet on the sixth read's must-fix.** It says `gate()` took no part. It did take one (`part: str?`), so the bullet is false there (must-fix 1).
- **"The reads' answers".** The sixth read's G7 sentences give the session's answer as the read's finding (should-fix 2).

##### Findings

1. **must-fix**, AMEND1, "What had been seen", new bullet. Replace "since `gate()` took no program name, attempt or part" with "since `gate()` took no program name, no attempt and no `--stored` flag, and could not tell `final` from a session".
2. **should-fix**, AMEND1, "The reads' answers", the sixth read. Say that the criteria reader held the P7b case silent and asked for G7 red, and that the builders reader held that the reading carries out the stake. Say that the session reads the case by M-EMPTY-SECTOR, quoted whole, and that the seventh read found the row decides it. Report the case to the research lead with point 5.
3. **should-fix**, AMEND1, rulings paragraph and point 5. Name the interface document's G7 reading (both of P7's counts at 0: G7 red, item 40) as the parallel of point 5, going to the research lead with it.
4. **should-fix**, AMEND1, sources bullet. After "(the third, the second's only)" add "; the seventh, all six".
5. **note**, README §10.5 item 8 and §14 item 40. Print §11's "P7b not convicted" as "true (not run)".
6. **note**, README §9.14. Write "`ln r_P > L_G` (the plant slower) on every core" in place of "separated". Count P10c's sector from the copy, with one sector text.
7. **note**, AMEND1. Quote M-EMPTY-SECTOR letter for letter. Name the unbankable second reread beside row X1 in the sixth read's bullet.
8. **note**, README §8 "Errors". Name the file a comparer's failed exit reports.

### What was done with each finding

| finding | severity | what was done |
|---|---|---|
| must-fix 1: the new bullet of "What had been seen" says that `gate()` took no part, which is false: it took `part` | must-fix | applied as worded: `gate()` took no program name, no attempt and no `--stored` flag, and could not tell `final` from a session; the bullet also names the sixth read's step that could not be carried out as written, a second reread of one session's stored logs that could not be banked (note 8; rows X1 and X2) |
| should-fix 2: "The reads' answers" gives the session's answer on P7b as what the sixth read found, and does not say that its criteria reader held the case silent and asked for G7 red | should-fix | applied as worded, the misfit row quoted letter for letter; the head's rulings paragraph names the case among those that go to the research lead, a reading on which two readers differed, and the interface document's section 14 item 39 says the same (row Y1) |
| should-fix 3: G7 red when both of P7's counts are 0 is said to go to the research lead with point 5, but neither the head nor point 5 names it | should-fix | applied: the rulings paragraph names both readings of the interface document on G7 (its section 14, items 39 and 40), and point 5 ends with the case of P7, which goes to the research lead with it |
| should-fix 4: the sources bullet does not say that the seventh read was given all six returns | should-fix | applied as worded |
| note 5: with P7b not run, the surprise "P7b not convicted" holds by its letter, and printing only "not run" drops its true-or-false value | note | applied: the stake's condition, quoted whole, is printed `true (P7b not run)` (interface document, sections 10.5 item 8 and 14 item 40; row Y1) |
| note 6: "separated" is the stake's term for a cell over three sessions; G10a's test is per session, against `L_G` | note | applied: P2-doubled and P14 are convicted when their row holds on every core of the group, `ln r_P > L_G` with the plant slower; P10b's `ln r_P10b` is printed in place of "its separation" (row Y2) |
| note 7: P10c's printed sector text and its `g.sector` text differ, and its count is a literal 1, counted from nothing | note | applied in another form: one sector line, the `g.sector` call's, printed before the probe runs, its count the copy's construction as P9b's is: `lib/plant.mjs` makes the copy by an edit of the one line marked `// PLANT-P10c`, the line that sets the COEP header, or exits 2 (row Y3); a copy that still sent the header leaves the regime row green, and G10a FAILS |
| note 8: render the misfit row letter for letter; name the sixth read's step that could not be carried out | note | applied: the row is quoted whole in "The reads' answers", and the sixth read's bullet names the banking of a second reread (row X2) |
| note 9: for a comparer's failed exit, `g10.mjs b` reads no file of its own, so "written as above" names no file | note | applied in another form: the file named is the one under `sealed/final/cmp/` that holds that comparer's standard error, as `rel()` gives it, where the cause is read (row Y4) |
