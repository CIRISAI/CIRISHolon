# ONE-READ-1, amendment 7: TS's rows are read once TS cannot be "not certified", and the branches once no tier can be

DRAFT, 2026-12-09, committed alone before its one blind review. The stake (`ONE_READ1_STAKE.md`) and amendments 1 to 6 stand
in every line this file does not replace. It replaces two clauses of amendment 5, item 6 ("The order of the read"): when
TS's rows are read, and when the branches are read. The research lead ruled it on 2026-12-09, on the lead session's
proposal ("a tier's rows are read once its outcome (d) is excluded, and the branches are read once no tier can be (d)":
"Yes, proceed"). **No row, grid point, bar, gate, plant or branch of the stake changes. No TS row at any staked point was
read before this was written.**

witness: none (an amendment on the order of the read; it states no Lean claim and moves no row).

misfits: M-PROVENANCE-OVERREACH, M-PLANT-OBS, M-PLANT-SECTOR, M-SPINE-UNREAD. Each digest below is the sha256 of a file's
bytes at a named commit and asserts nothing else. The spine's step for this stake is `lean/CIRISHolon/Read.lean`, read for
the stake and its amendments 1 to 6; this amendment tests nothing the spine proves and names no new object.

## What was seen when this was written

- **Lane R's rows are read** (`conformance/omega/one_read1/tier_R.txt`, `08204c7e` on `omega/one-read1-hosts`): 263,315,448
  calls, 0 differing from the referee; G4, G4-op and G6 (d) pass; floor 4 reads rank one at 16 of 16 points. These values
  are known to the lead session and to the research lead.
- **WC's kind 0 read is running** (scheduler job `094133-914a8c`, started 2026-12-09 09:41). The lead session has seen none
  of its rows.
- **No row of the stake has been read on TS** at any staked point. TS's host was dry-run on the referee off every staked
  point (`one_read1/host_ts_dry.txt` on `omega/one-read1-hosts`).
- **TS's build** (`engine/kernel/TS_RESULTS.md` on `kernel/ts-build` at `64ac624b`): steps 1 to 6 are certified, with TSG1
  to TSG6 green and each of the plants TP1 to TP13 and TP19 to TP24 caught; step 7 is reported. Step 8, the device, is in
  progress: TSG0 and TSG0e are green, TP14 is caught at the PTX gate, and TSG7's first device pass is green (0 of 16,332
  walks differing). Two later passes were stopped at 83 C and are not reads. Seventeen passes, TP18 and TSG8's lane half
  remain.
- **Why this is raised now.** Each remaining device pass needs a cool card to start, and the card is shared with three
  other lines. TS's letter is written after the last of them.

## 1. The clash

**Amendment 5, item 6 says:** "A tier's rows are read on that tier's certified kernel once two kinds of letter are in: the
tier's own letter, and the letters of the amendments its rows need", and "Section 10's branches are read once, after every
tier's letter is in. If a needed tier's letter is (d), NOT-READ fires as the stake writes it."

**SPEC_TS, section 14 says** the letter is "read after the last build step", and gives it three values:
- (d) not certified: "Any of TSG1 to TSG6 is red, or a plant of TP1 to TP13 or TP19 to TP24 is missed. ONE-READ-1's floor 2
  and 3 reads stay NOT-READ."
- (c) certified, the lane not: "Not (d), and TSG0, TSG0e or TSG7 is red, or TP14 to TP18 is missed. ONE-READ-1 reads on the
  kernel."
- (a) certified with the lane: "Every gate is green and every plant caught. ONE-READ-1 may read on either, with the
  kernel's numbers as the reference."

So whether TS's rows are read, and on which bits, is decided by TSG1 to TSG6 and nineteen plants, all of which belong to
steps 1 to 6. The device steps decide only between (a) and (c), and under both ONE-READ-1 reads on the kernel. The stake's
own NOT-READ condition is "a tier needed by R1, R2, G9 or section 8 is not certified bit for bit (section 5)", and section
5's tier is the kernel held to its referee. Item 6's wording makes TS's rows wait on device passes that cannot change what
is read, where it is read, or whether NOT-READ fires.

## 2. Amended

**2.1 When TS's rows are read.** TS's rows (amendment 5, item 3's table: G2, G2-op, G3, G3-op, G7's `p` edges, G7-op, R1,
section 8's excess and unit `X`) are read on TS's certified kernel once TS's outcome (d) is excluded on the record. That
kernel is `engine/kernel/kernel.wasm` on `kernel/ts-build`, built at `d21e1c04` and unchanged since, sha256
`06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24`.

**2.2 The binding, committed alone before TS's first staked call:** `conformance/omega/one_read1/TS_NOT_D.md` on
`omega/one-read1-hosts`. It lists the six gates TSG1 to TSG6 and the nineteen plants TP1 to TP13 and TP19 to TP24, each
with the line of `TS_RESULTS.md` that records it green or caught, the commit of `kernel/ts-build` those lines are read at,
and the kernel's sha256 above. A check script committed with it (`engine/kernel/oneread_ts_notd.sh`) reads `TS_RESULTS.md`
at that commit and exits nonzero unless all twenty-five are recorded green or caught and the kernel's bytes at that commit
have the digest above. The host binds that digest and refuses any other, as amendment 5, item 3 orders; its plant A5-P1
stands.

**2.3 TS's letter.** It is written after TS's last build step, as SPEC_TS orders, and ONE-READ-1's results report it as
(a) or (c) on a dated line when it is in. Two cases undo a read made under 2.1:
- The letter's commit binds a kernel whose sha256 is not the digest above. The TS rows read are then not rows; they are
  reread under a further amendment, committed alone, that says what was seen.
- The letter is (d): a gate of TSG1 to TSG6 is found red, or one of the nineteen plants missed, after the binding. NOT-READ
  fires as the stake writes it, and the TS rows read are reported as uncounted, beside the referee's numbers.

**2.4 When the branches are read.** Section 10's branches are read once, after every tier's rows are read and committed
and every tier's outcome (d) is excluded on the record: WC and lane R by their letters, which are in and are (a) (amendment
5, item 3; `one_read1/LETTERS.md`, `52bd1e2b`), and TS by 2.2. TS's letter cannot move a branch read this way except
through 2.3's two cases, and each of those withdraws the branch read with the rows it stood on.

**2.5 What stands of item 6.** One tier at a time: each read's output is committed, with the sha256 of each file, before
the next tier's first staked call. No row is read twice, except under an amendment committed alone that says what was
seen. A host stopped by its replay check before its rows are printed has not read. WC's rows and lane R's campaign 131
(ii) are read as items 3 and 6 already order.

## 3. Why no read is chosen by this

Item 6 gives its reason: "Fixing the order means no read can be chosen, repeated or withheld after another tier's values
are known." This amendment moves the time of TS's read and of the branch read, and nothing else. TS's rows, grid, bars and
kinds are fixed by the stake and amendments 1 to 6; its host was committed and dry-run before this was written; each tier
is held to its own referee, so lane R's known values enter no TS row. TS's read is not made conditional on any value: it
is made once, on the digest above, whatever WC's rows turn out to be.

**Which rows would change if this were not so:** none.

## 4. Plant

**A7-P1.** In a copy of `TS_RESULTS.md`, the word recording one of the nineteen plants as caught is changed to "missed".
Sector: the twenty-five lines 2.2's check reads, nonzero in the changed line. `oneread_ts_notd.sh`, pointed at the copy,
must exit nonzero and name the plant. If it exits zero, the plant fails and no TS row is read.

**A7-P2.** One byte of the certified `kernel.wasm` is changed in a copy and the check is pointed at the copy. Sector: the
kernel's digest, nonzero in every byte. The check must exit nonzero on the digest. If it exits zero, the plant fails.

## 5. Disclosure

The ruling is the research lead's, of 2026-12-09, on a proposal written by the lead session after it had read lane R's
rows and TS's results file. The proposal was made because the device passes were waiting on a hot card, and that reason
is about time and names no value of any row.
