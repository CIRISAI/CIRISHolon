# Blind review of ONE-READ-1 amendment 7 (draft at `98ada586`)

**Verdict: FREEZE AFTER FIXES.**

The central claim holds on SPEC_TS's text. Under section 14 (with SPEC_TS amendment 1), outcome (d) depends only on TSG1 to
TSG6 and the nineteen plants TP1 to TP13 and TP19 to TP24. All of those belong to steps 1 to 6. The device steps decide only
between (a) and (c), and under both ONE-READ-1 reads on the kernel. Nothing in the stake or in amendments 1 to 6 puts a TS row
on the device.

The two undo cases in 2.3 are a different matter. They open a path the old order closed. Under the old order the letter and
its digest were fixed before any TS value existed. Under the draft, the letter is written after TS's rows and the branch are
known, and either undo case can then void them. Case 1 also orders a reread. That is the "chosen, repeated or withheld"
exposure that item 6 was written to close. It has to be shut before the freeze. The binding's evidence also does not match
`TS_RESULTS.md` as written: TSG6, the line count, and the lines to use for TSG3 and TSG4.

All paths below are relative to the repository. `TS_RESULTS.md`, `SPEC_TS.md`, `SPEC_TS_AMEND1.md` and the TS rulings are
read at `kernel/ts-build` `64ac624b`. `LETTERS.md`, `tier_R.txt`, `host_ts_dry.txt`, `oneread_ts.mjs` and the tiers log are
read at `omega/one-read1-hosts` `4d5e18fc`.

## MUST FIX

**M1. 2.3's first case gives a repeat after values are seen.**
- *Evidence.* 2.3 says: if the letter's commit binds a kernel whose sha256 is not `06805289…`, "the TS rows read are then not
  rows; they are reread". 2.4 says the branch read is withdrawn with them.
- *Why it is a repeat path.* SPEC_TS amendment 1, section 6, says step 8 does not change the kernel. The gate build (TSG0) is a
  separate binary, `8cad8b94…` (`TS_RESULTS.md` line 119). So the only way the letter can bind another digest is a kernel
  change made after the binding. That change would be made by an operator who has, by then, seen TS's rows and the branch.
  The draft turns such a change into a sanctioned reread.
- *Change asked.* Replace case 1 with this: "TS's rows are the rows read on the kernel of sha256 `06805289…`, the kernel whose
  steps 1 to 6 are bound in 2.2. A letter that binds another kernel does not move them or the branch read on them. A read on
  any other kernel is a different tier. It needs its own amendment, committed alone, and is reported beside these rows,
  uncounted."

**M2. 2.3's second case gives a withhold after values are seen.**
- *Evidence.* 2.3 says: "The letter is (d): a gate of TSG1 to TSG6 is found red, or one of the nineteen plants missed, after
  the binding." The record is already complete: every one of the 25 items is recorded green or caught at `64ac624b`. So (d)
  can only arise from a rerun or a re-reading of that record, made after TS's rows and the branch are known.
- *Why reruns are not neutral here.* The gates are not all environment-free. TSG2 (0) and TSG3 depend on the host's libm:
  SPEC_TS section 9 says "`exp`, `acos`, `cos`, `sin` and `ln` come from the host's libm, which no digest covers". The record
  is at glibc 2.39 (`TS_RESULTS.md` line 15). TSG6's line also carries a speed line that read over its bar. An operator could
  rerun and "find" a red.
- *Change asked.* Fix the record at the binding. The lines bound in `TS_NOT_D.md` are TS's (d) record for ONE-READ-1. No gate
  of TSG1 to TSG6 and none of the nineteen plants is rerun after the binding, except under a ruling committed alone that says
  what was seen and names a fault in the bound record itself (a harness blind side, as in TS rulings 1 and 3). Any such rerun
  is made on the bound commit's scripts and the bound kernel bytes. If it reads red, NOT-READ fires (see M3). No other event,
  including the letter, moves TS's rows or the branch.

**M3. NOT-READ's consequence is narrowed.**
- *Evidence.* 2.3 says that when the letter is (d), "the TS rows read are reported as uncounted". But:
  - the stake's section 10, NOT-READ, says: "The reads are not made; the referee's numbers are reported as uncounted";
  - amendment 5, item 6 (line 154) says: "The rows already read on other tiers are then reported as uncounted, beside the
    referee's numbers."
- The draft says it replaces two clauses of item 6. It does not say whether this third sentence stands, and its own text
  contradicts it.
- *Change asked.* 2.3, and 2.4's last sentence: "NOT-READ fires as the stake writes it. Every tier's rows, WC's, lane R's and
  TS's, are reported as uncounted, beside the referee's numbers (amendment 5, item 6, which stands)."

**M4. The draft replaces more than item 6 and does not say so.**
- *Item 3's TS row.* Amendment 5, item 3's table (line 86) binds TS's rows to "TS's letter. Its digest is bound when the letter
  is committed". 2.1 and 2.2 replace that with `06805289…` at `d21e1c04`, before any letter exists.
- *Item 5's warrant.* Amendment 5, item 5 (line 122) rests the bound inputs `Y`, `N_r` and `N_t` on "TS's letter holds the
  kernel to that referee bit for bit, so the replay's walk is the kernel's walk". Under 2.1 there is no letter at the read.
- *`LETTERS.md`.* Its TS row (line 13) says "not yet committed | bound when it is committed".
- *Change asked.* State in the header and in a new 2.0 that the draft also replaces:
  - item 3's TS row: "the kernel bound in 2.2";
  - item 5's sentence: "TSG1 on steps 3 to 6 (`TS_RESULTS.md`) and the host's replay check, 0 returns differing in any bit,
    hold the kernel to that referee";
  - and that 2.2's commit updates `LETTERS.md`'s TS row to point at `TS_NOT_D.md`.

**M5. The draft quotes section 14's (c) list as frozen; it was amended, and "What was seen" understates what remains.**
- *Evidence on (c).* SPEC_TS_AMEND1.md section 5, lines 142 to 143: "Section 14's outcome (c) list becomes 'TP14 to TP18 and
  TP25 to TP28', and step 8's list gains TSG0t, TP25, TP26, TP27 and TP28." The draft quotes (c) as "TP14 to TP18 is missed".
- *Evidence on what remains.* `TS_RESULTS.md` lines 139 to 142: the device plants TP15, TP16, TP17, TP25, TP26, TP27 and TP28 are
  built, and "The plants' gate reads follow". So these remain, not only "Seventeen passes, TP18 and TSG8's lane half". Lines 125
  and 126 also record TSGH and TSG0t green, which the draft does not mention.
- *Change asked.*
  - Quote (c) "as amended by SPEC_TS amendment 1, section 5".
  - "What was seen": "Seventeen TSG7 passes, the gate reads of TP15 to TP18 and TP25 to TP28, and TSG8's lane half remain;
    TSGH and TSG0t are green (`TS_RESULTS.md` lines 125 and 126)."
  - 1's sentence: "The device steps, TSG0, TSG0e, TSG0t, TSG7 and TP14 to TP18 and TP25 to TP28, decide only between (a) and
    (c)."

**M6. The binding's evidence does not match `TS_RESULTS.md`.**
- *TSG6 is not recorded green.* Its line (51) has no GREEN. It lists module lines, XK0, "gates `gate`, `1r`, `2`, `3`, `3n`, `4`
  and `x` at rc 0", XR1 and XK5. It also carries LG5 at 1,128 ns against a 1,000 ns bar.
  - SPEC_TS section 9's TSG6 needs "S1X's XR4 and XG4 are green". The string `XR4` occurs nowhere in `TS_RESULTS.md` at
    `64ac624b`.
  - `dbb02888`'s message says "TSG4, the plants, XR4 and XG4 follow". I found no record of XR4 on the joined kernel
    `06805289…`. Lane R's XR4 records (`53116cda`, `4b242114`) are on lane R's own kernels.
  - "TSG1 to TSG6 green" in "What was seen" therefore overstates the record for TSG6.
- *TSG2 is three lines.* (0), (a) and (b) are lines 15, 27 and 28.
- *TSG3 and TSG4 are each recorded twice.* The pre-fix lines are 29, 48 and 49. TS ruling 3 says that before its fix, "a NaN
  [in TSG4] would read green". The valid records are the reruns after the fix, lines 94 and 95.
- *TP20 and TP24.* They are recorded caught only under TS rulings 3 and 1, after first reads that printed no red line (lines 68
  and 85 to 96).
- *The count.* "The twenty-five lines" is wrong. The check needs at least 27 lines (TSG2 times three), and TP20 spans lines 85
  to 96.
- *Change asked.*
  - In 2.2, `TS_NOT_D.md` names each gate's part and each plant with the exact line or lines that record it, and the ruling
    under which each is read: lines 94 and 95 for TSG3 and TSG4, ruling 1 for TP24, ruling 3 for TP20.
  - For TSG6 it names the record of XR4 and XG4 green on `06805289…`. If there is none, TSG6's XR4 and XG4 rows are read on
    the joined kernel before the binding. They are steps 1 to 6 gates and touch no ONE-READ-1 point.
  - Until that is done, (d) is not "excluded on the record".
  - Correct "What was seen" to match.

**M7. The plants cannot convict the check's real path.**
- *A7-P1.* It does not name which of the nineteen plants it flips, so the choice is made at run time. It flips only a plant,
  never a gate. And a check that reads one bound line per item passes a file where another line records the same item red or
  missed. That is question 6's case, and the plant cannot see it.
- *A7-P2.* It changes a byte in a copy of `kernel.wasm` and points the check at the copy. But 2.2's check reads "the kernel's
  bytes at that commit", that is, git objects. The plant exercises a path the real check does not take.
- *Change asked.* Name the plants now, and put them on committed bytes where possible:
  - **A7-P1a.** The check pointed at `kernel/ts-build` `d21e1c04`. There, TP20 is "step 5's referee plant" and is not caught
    (that commit's `TS_RESULTS.md` lines 74 to 77), and the kernel digest is the same `06805289…`. The check must exit nonzero
    naming TP20.
  - **A7-P1b.** In a copy of the bound file, a line is added after TSG3's bound line recording TSG3 RED. Must exit nonzero.
  - **A7-P1c.** In a copy, TSG5's bound "GREEN" is changed to "RED". Must exit nonzero.
  - **A7-P1d.** In a copy, TP7's bound "caught" is changed to "missed". The draft's own plant, with the plant named. Must exit
    nonzero.
  - **A7-P2.** The check pointed at `dbb02888`, where `engine/kernel/kernel.wasm` is `7a6214de…` (verified). Must exit nonzero
    on the digest.
  - If the check takes a file argument for the copies, it must use the same parser as the git path.

**M8. "What was seen" names a WC job that had ended before the draft was committed.**
- *What the draft says.* "WC's kind 0 read is running (scheduler job `094133-914a8c`, started 2026-12-09 09:41)."
- *What the scheduler shows.* `grace-sched history` shows `holon:one-read-1 tiers WC kind0 staked`, 61 s, rc 0, with its line
  stamped `2026-12-09T09:42:35`. The draft's commit is at 09:51:30.
- *A second job.* A second job with the same label, `095254-5a4e9c`, started at 09:52:54 and was running when this review was
  written (`grace-sched status`).
- *The logs.* The files in `.claude/oneread_tier_WC_logs/kind0/` are dated 09:53 onward. Their directory is dated 09:41.
- *What I could not see.* What the first job did, or whether it printed any row. I read none of the WC files' contents.
- *Why it matters.* Item 6 forbids a second read except under an amendment committed alone. The draft's disclosure is the
  record the freeze rests on.
- *Change asked.* Replace the line with the two jobs, their times and exit codes, and what the first one printed (or that it
  was stopped before any row, under item 6's replay-check clause). The lead session should check this before the freeze,
  separately from this amendment.

## SHOULD FIX

**S1. Fix the time of the TS read and of the branch read, not only their earliest time.**
- The draft says when TS's rows and the branches *may* be read. It does not say when they *are* read.
- After seeing WC's rows, an operator can still delay TS's read, or the branch read, until the letter. With M1 and M2 fixed the
  letter cannot move anything, so a delay gains nothing. Fixing the time closes the question anyway.
- *Change asked.*
  - "TS's first staked call is made at the first tier slot after 2.2's commit (item 6's one-tier-at-a-time rule)."
  - "The branches are read, and committed, at the first commit at which 2.4's conditions hold."

**S2. The host that will read has never run on a kernel.**
- *The dry run.* `host_ts_dry.txt` is a referee run (line 1: "engine referee (Ts, kernel mode)"; line 2: "kernel: none").
- *Later changes.* TS ruling 2's bound was added at `fed9f9b4`, after that dry run (`51ddc6b0`). The host's `TS_DIGEST` is
  `null` (`oneread_ts.mjs` line 43), so it will be edited again for 2.2.
- *The lead word.* `--staked` is refused without `--lead-word` "naming the lead's ruling that TS is certified for these rows"
  (lines 18 and 33 to 35).
- *Section 3's claim.* "its host was committed and dry-run before this was written" is true of the referee path only.
- *Change asked.*
  - 2.2's commit carries the host's digest edit.
  - Before the first staked call, the host runs `--kernel` without `--staked` (its `host_ts_kernel_dry` mode, off the grid) and
    that output is committed.
  - A5-P1 is read on the bound host.
  - The `--lead-word` text names amendment 7 and `TS_NOT_D.md`.

**S3. Bind the referee as well as the kernel.**
- The host's guard is the replay on TS's referee.
- `holon-kernel-ref/src/two_sector.rs` is sha256 `57521ac9…` on both `kernel/ts-build` and `omega/one-read1-hosts` (verified;
  last touched at `219764a9`).
- *Change asked.* Name that digest in `TS_NOT_D.md`. Have the check verify that the hosts branch's file equals it.

**S4. TS ruling 2's host line is not recorded on ONE-READ-1's host, and TSGH, TSG0t and TP29 sit in no outcome.**
- *Ruling 2.* Its item 3 orders the refusal for "ONE-READ-1's host" too, with TSGH and TP29.
- *The record.* `TS_RESULTS.md` line 125 records TSGH on the step 8 host (`tshost.mjs`, per `c86f6dfb`). The tiers log (line 15)
  records `fed9f9b4` as "host line only", with no TSGH or TP29 on `oneread_ts.mjs`.
- *Section 14.* It names neither TSGH, TP29 nor TSG0t in any outcome.
- *Change asked.* Either read TSGH and TP29 on the ONE-READ-1 host before the first staked call, or state that no staked table
  exceeds 691,200, so the line decides nothing at staked points. Add one sentence: TSGH, TP29 and TSG0t do not enter (d).

**S5. Separate the research lead's ruling from the session's text.**
- The only record of the ruling is the draft itself: `git grep "Yes, proceed"` finds it only in `ONE_READ1_AMEND7.md`.
- The ruling answers one sentence. 2.2's check, 2.3's cases, 2.5 and the plants are the lead session's drafting.
- *Change asked.* In section 5, quote the lead's words with date and medium. State that everything else is the lead session's,
  as amendment 5's disclosure does ("none is a ruling of the research lead").

**S6. Say what "certified bit for bit" means for NOT-READ under 2.1.**
- *Change asked.* "For section 10's NOT-READ, TS counts as certified bit for bit (section 5) from 2.2's commit. Under M2's
  ruling path, it stops counting so."

**S7. Say which SPEC_TS governs.**
- *Change asked.* "SPEC_TS section 14, with its amendment 1, as at the commit bound in 2.2, governs ONE-READ-1. A later
  amendment or ruling on SPEC_TS does not move TS's rows or the branch read, except through M2's path."

**S8. Wording.**
- Section 3's "TS's read is not made conditional on any value" uses a word on CLAUDE.md's list. Reword: "TS's read does not
  depend on any value."
- In 1, "Item 6's wording makes TS's rows wait on device passes that cannot change what is read…" should read "…under
  section 14 as amended".

## Checked and found correct

- **The kernel digest.**
  - `sha256sum .claude/wt-ts/engine/kernel/kernel.wasm` gives `06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24`.
    `git show` at `d21e1c04`, at `64ac624b` and at `kernel/ts-build`'s tip give the same digest.
  - No commit after `d21e1c04` on `kernel/ts-build` touches `engine/kernel/kernel.wasm`.
  - `wt-ts` is clean at `64ac624b`.
  - The same digest appears in TS ruling 2 (line 4) and in SPEC_TS amendment 1 (line 12).
- **Quotations, verbatim.**
  - Amendment 5, item 6: both sentences, lines 149 to 150 (truncated before "(item 3's table)") and lines 153 to 154.
  - Item 6's reason, line 163.
  - SPEC_TS section 14's "read after the last build step" and its (d), (c) and (a) texts, as frozen (lines 628 to 634).
  - The stake's NOT-READ condition (section 10).
- **The nineteen plants.** TP1 to TP13 and TP19 to TP24 all fall in build steps 1 to 6 (SPEC_TS section 14, lines 646 to
  653). Each is recorded caught (`TS_RESULTS.md` lines 16, 30 to 32, 55 to 68, 85 and 96).
- **The central claim.** On section 14 with amendment 1, (d) depends on TSG1 to TSG6 and those nineteen plants only. (a)
  versus (c) changes only whether the lane can be used, and amendment 5, item 3 reads on `kernel.wasm` in both.
- **No device dependence elsewhere.** Nothing in the stake or in amendments 1 to 6 puts a TS row on the device. Amendment 3's
  "on the kernel and on the device" is lane R's G4.
- **The branches.** SPLIT (G0, the referee), FAULT (G0 to G9 and the section 9 plants on the hosts), CLASS-BROKEN and ONE (R1
  on TS, R2 on WC) need nothing that only the letter supplies.
- **The device state.**
  - TSG0 and TSG0e are green; TP14 is caught at the PTX gate.
  - TSG7's first pass reads 0 of 16,332 walks differing. Two stops at 83 C are recorded as not reads (lines 127 to 137).
  - Seventeen TSG7 passes remain: 3 launch shapes, times 3 splits, times twice, is 18, less 1.
  - Step 7 is reported (lines 100 to 108).
- **Lane R** (`tier_R.txt` at `08204c7e`): 263,315,448 calls, 0 returns differing (line 34). G4, G4-op and G6 (d) PASS. 16 of
  16 floor 4 points PASS.
- **The letters.** `LETTERS.md` at `52bd1e2b` shows WC's amendment 1 and 2 letters as (a), and lane R's amendment 5 and 6
  letters as (a).
- **No TS read anywhere.** There is no `tier_ts*`, `host_ts_kernel_dry*`, `TS_NOT_D*` or `oneread_ts_notd*` file on disk or in
  any ref. The TS host refuses every kernel (`TS_DIGEST = null`), and refuses staked mode without a lead word.
- **The spine file.** `lean/CIRISHolon/Read.lean` exists.
- **The audit.** `Audit/prereg_audit.py` admits the draft.
- **Hedge words.** None, apart from "may" inside a SPEC_TS quotation and "conditional" (S8).

## Not checked

- The research lead's ruling: no record of it exists outside the draft.
- What scheduler job `094133-914a8c` printed (M8). I did not open WC's outputs.
- Whether XR4 and XG4 on the joined kernel are recorded somewhere other than `TS_RESULTS.md` and the commit messages of
  `kernel/ts-build`, for example in uncommitted gate logs.
- I ran no host, gate or GPU job.
