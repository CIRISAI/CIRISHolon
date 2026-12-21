# GW-INFER-1 amendment 1: plant P9 as it can be built, and the places where two lines of the stake cannot both be carried out, bound before the instrument commit

DRAFT, committed alone on 2026-12-21 on branch `forward/gw-infer1`, after GW-INFER-1's freeze (`a028d0a7e`) and before
the instrument commit: no file of the instrument is committed, no engine has run on any core, no time has been taken
and no gate has run. It gets one independent read on one question (`PROCESS.md`, "Amendments"): does any item change a
criterion (a rule, an answer, a bar, an expected value, or what a gate counts as caught)? The session's own answer is
given with each item; the reader's answer is the record. An item the reader finds to change a criterion goes to the
research lead under a title that says so and is not acted on before the ruling.

- `witness: none (a kernel contract and its instrument; the items below concern the order of gates, one plant's construction and the development rule; no Lean statement models them, as the stake's own witness line says)`
- **misfits:** M-CONTROL-CANNOT-FAIL, M-PLANT-SECTOR, M-PLANT-OBS, M-CACHE-KIND, M-EMPTY-SECTOR, M-LEGS-SHARE-A-FOOT,
  M-PROVENANCE-OVERREACH. M-PLANT-OBS: P9 fires on the carrier rule 7 reads, the cold-start page host, on two of its
  arms (ORT and K-S/C), as staked.

The stake is `conformance/omega/GW_INFER1_STAKE.md`; "the sheet" is `conformance/omega/GW_INFER1_SHEET.md`. The
instrument's interface document, written after the freeze by one author and read by two readers against the stake, is
`engine/kernel/gw_infer1/README.md`; it enters the branch in the commit after this one. Building from the stake showed
six places where the frozen text cannot be carried out as written, or where two of its lines cannot both hold. Each is
bound here before any code runs. **No rule, answer, bar, expected value, core, sequence, group or cell moves.**

## What had been seen

- Nothing of the instrument has run. No engine has read a core, pinned or new; no timing harness has run, on the
  neutral module or on any other; no gate has run; no two outputs have been compared.
- The blind author returned its six files (`gen.mjs`, `eval.mjs`, `cmp.mjs`, `gen.sha256`, `SCRIPTS.sha256`, `LOG.md`)
  before the instrument was written (item 6). The session lead has read them. Its `LOG.md` reports, from the author's
  own run of its own scripts on its own machine: the two counts of ZEROS (`Z_set_pos_zero` 75,414 and `Z_set_neg_zero`
  76,300); the four subnormal counts of COLD in block 0 at step 0 of `S1` (`zc_hq` 24,576, `a` 768, `a_yc` 24,576, `e`
  9); and that HOT refuses at step 131. These are the counts the stake has printed before the gates (section 4), seen
  here from the author's report and from no run of this session; they are listed in the results under "seen during
  development".
- For item 1: no run. That a response sent with `Cache-Control: no-store` is not stored is the rule of HTTP caching
  (RFC 9111, section 5.2.2.5: a cache "MUST NOT store any part of either the immediate request or the response").

## Item 1. Plant P9 (gate G9)

**The stake.** G9: "`Network.setCacheDisabled` is on, the server sends `Cache-Control: no-store`, and every URL carries
a unique query. EXACT when (i) the server's log shows every file of the arm fetched exactly once in that trial, and
(ii) the browser's and the renderer's process keys printed for the trial differ from those of every earlier trial of
the same part in the same session". Then: "Plant P9 (on ORT and on K-S/C): two trials in one browser process with the
HTTP cache on and the same URL; the log shows a missing fetch and G9 FAILS if it stays green." And: "Nonzero in: the
fetch of the arm's files (P9) and the process (P9b)."

**Why it cannot be carried out as written.** G9 has three defences of a cold trial against the HTTP cache: the
browser's switch, the server's `no-store` header and the unique query. The plant's text takes off the first and the
third. With the second left on, no response is stored, the second trial fetches every file again and the log shows
no missing fetch: the consequence the stake states does not occur. P9 is then convicted only by row (ii), since its two
trials share one browser process by its own construction, and that is plant P9b's sector. So built, P9 cannot fail
(M-CONTROL-CANNOT-FAIL) and its own sector, the fetch of the arm's files, is empty (M-PLANT-SECTOR): it would say
nothing of whether row (i) sees a cached load (M-CACHE-KIND).

**Bound.** "With the HTTP cache on" is read as all three defences off in the plant:

1. the plant's two trials run in one browser process and one context, each in a new page, the first page closed before
   the second opens;
2. `Network.setCacheDisabled` is not set;
3. both trials use the same URLs (the same query);
4. the files are served by a copy of the page server that sends `Cache-Control: max-age=3600` in place of `no-store`
   (a change to a copy, as every plant is; the committed server sends `no-store`).

The plant's sector is counted and printed before its log is read: the files of the arm (K-S/C: `gw.wasm` and the
core, 2; ORT: its two glue modules, its wasm module and the graph, 4) and the fetches two trials make of them with no
cache (4 and 8). P9 is convicted, on each arm, when the plant's fetch log is short of that count by at least one fetch:
"the log shows a missing fetch", the stake's words. Row (ii) is printed for P9 and is red by the plant's construction;
it is not what convicts P9. G9 FAILS if P9 is not convicted on either arm, or P9b on either arm.

**The session's answer to the one question: no criterion changes.** G9's rows (i) and (ii) on the real trials are as
staked. What P9 must show is the stake's own sentence ("the log shows a missing fetch"); the amendment supplies the one
condition under which that sentence is true and names row (i) as the row the stake's sentence already names. The
reading "G9 FAILS if it stays green" with "it" taken as the whole gate would let row (ii) convict P9 with no fetch
missing; that reading makes P9 a second P9b and is not taken.

## Item 2. Where COLD's counts are printed

**The stake.** Section 4: COLD's four counts "are printed before any gate reads COLD". G3: "It runs before G7 and before
any engine reads a core outside the four pinned." The counts are the blind evaluator's (`eval.mjs --count-subnormal`,
sheet sections 4 and 7): an evaluator reading COLD.

**Why both cannot hold.** G3 is a gate and it reads COLD: it takes the digest of COLD's bytes. The counts need an
evaluator to read COLD, which G3 must precede.

**Bound.** G3 runs first and reads only bytes for digests. The counts are printed right after G3, in the same part,
before any gate that reads a logit of COLD (G4, G5, G7, G12) and before the equality part. In sessions 2 and 3, which
have no G3, they are printed after G2 and before the equality part. ZEROS's two counts are printed with them.

**The session's answer: no criterion changes.** The counts decide nothing; the stake's purpose for their place
(M-EMPTY-SECTOR: the sector is seen non-empty before a gate leans on it) is kept, since every gate that reads a logit
of COLD comes after them.

## Item 3. "A cell whose own nulls exceed `L` is named"

**The stake.** Section 7: "beside it the cell's own-null figure (`M = 6`: `6 / (7 x 8 x 9) = 1.19e-2` a cell) is
printed, and a cell whose own nulls exceed `L` is named." And: "the band is `L = max |ln n|` over every non-void null
ratio of every cell of the group in all three sessions".

**Why it cannot be carried out as written.** `L` is the largest over every null of the group, the cell's own included.
No cell's own nulls exceed it.

**Bound.** The results name every cell whose own band equals `L`: the cells that set the group's band.

**The session's answer: no criterion changes.** The naming is printed beside an answer and decides nothing; "separated"
is as staked.

## Item 4. G2's H-R "through `pingw`" and G1's digests of opened files

**The stake.** G2: the 16 pins "rerun on this toolchain on K-S, K-J, H-R (through `pingw` and through `gwrun`), R-N and
R-W, each file equal to `engine/kernel/pinsgw.json`". G1: "Every engine, glue file, core, graph and sequence named by
the sha256 of the bytes as run, read back from the file each producer opened".

**Why both cannot hold for `pingw`.** `pingw` (`engine/crates/holon-kernel-ref/examples/pingw.rs`, the lane's own pin
writer) draws its cores and sequences in the referee's own code and opens no core file and no sequence file. There is no
opened file whose digest G1 could read back for it.

**Bound.** G2 holds `pingw`'s 16 files to `pinsgw.json` as staked. G1 names `pingw`'s binary by the sha256 of its
bytes as run and prints, in its row for that producer, that `pingw` opens no core and no sequence file. `gwrun`, the
other route of H-R, opens the core and sequence files and is held to G1 whole.

**The session's answer: no criterion changes.** G2's rows are as staked; G1 reads every file a producer opened, and
this producer opens none.

## Item 5. The development rule and the tolerance arms (section 18, item 2)

**The stake.** "From the freeze to the instrument commit, an engine runs only the lane's four pinned cores on T1 to T4
for equality (on the lane's record already, section 12), and the timing harness is exercised only on the Read step's
neutral add-and-xor module and on A against A' of one module; no time of two different engines is taken, printed or
logged, and no engine reads a new core." Item 5: "The results list under 'seen during development' every staked
quantity any development run printed, with its cell."

**What it leaves open.** ORT and RT are engines of the tolerance class. Their check on a pinned core is a distance from
the pin file, not an equality of bits, and that distance on T2 is a quantity G8 stakes (its terms on S16, S32, S64 and
S32P are read on T2 and T5). The page engine KS runs only ungated cores, and none of the four pinned is ungated.

**Bound.**

1. Before the instrument commit ORT and RT run only the TRUE graphs of the four pinned cores, on T1 and T3 only, with
   no time taken; what is printed is the distance from the lane's pin files. T2 is left out because G8 reads it; T4 is
   left out because it opens with T2's first 100 bytes. No planted graph is run on an engine before the instrument
   commit.
2. KS is not run before the instrument commit, on any file. Its adapter is exercised only against a stand-in for its
   glue; its module is compiled and its imports and exports listed, never instantiated.
3. No development record holds a time of any engine other than the kernel module's own (A against A' of `gw.wasm`) and
   the neutral module's: every producer's record carries no time before the instrument commit, and the native trace
   binary's printed time is discarded.
4. Every figure a development run prints (a distance, a time of the kernel's module or the neutral module, a ratio of
   A against A') is written to `conformance/omega/gw_infer1_runs/DEV_SEEN.tsv` with its cell and listed in the results.

**The session's answer: no criterion changes.** The item binds what is run before the gates more tightly than the
stake's sentence and moves no gate. The reading that a tolerance arm's distance on a pinned core is "for equality" is
the session's, and the ruling on it is the research lead's; it is reported with the results.

## Item 6. The order of section 18 and the blind author's files

**The stake.** Section 18: "Then: the instrument [...]; the cores' and sequences' digests committed alone; the blind
author's second instrument; G3, then the gates with their plants".

**What happened.** The blind author, a separate session with no repository and only the sheet, was started at the
freeze. Its six files came back before the instrument was written.

**Bound.**

1. The six files are held outside the worktree and outside every author's working folder, as the author sent them, in
   the bank ref `refs/bank/2026-12-21/kernel.gw.infer1/blind-returned`; each file's sha256 equals the one its message
   carried, and `SCRIPTS.sha256` checks.
2. No author of the instrument is given the files, their content or this session's reading of them, and each is told
   not to open the bank ref. The instrument is written from the stake, the sheet and the lane's specification.
3. The session lead has read the blind scripts, to write G7's recipe, which has to name text of `eval.mjs`. The
   session lead writes no line of the instrument's generator (`cores.mjs`) or comparer (`cmp.mjs`), the two instrument
   files that have a blind twin; a fault found in either is returned to its author by its symptom.
4. The files enter the branch, under `conformance/omega/gw_infer1_blind/`, after the instrument commit and after the
   commit of the cores' and sequences' digests: the order section 18 gives for the record. G3 runs after both.
5. The blind author's own self-checks used a reference of its own in its own working folder (its `LOG.md` says so);
   that reference was not returned and is not in the repository.

**The session's answer: no criterion changes.** G3, G4, G7 and G10b compare the same two feet as staked
(M-LEGS-SHARE-A-FOOT): the blind author saw only the sheet, and the instrument's authors see nothing of the blind
author's.

## What does not change

No rule, answer, bar, expected value, core, sequence, group, cell, plant other than P9's construction, or seal moves.
P9b, and every other plant, is as staked. The places where the stake is silent, and the instrument's choice at each,
are listed in the instrument's interface document, section 14, which is committed before any run.
