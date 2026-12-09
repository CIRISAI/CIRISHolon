# ONE-READ-1, amendment 7: TS's rows are read once TS cannot be "not certified", and the branches once no tier can be

FROZEN 2026-12-09, committed alone, after one blind review (`ONE_READ1_AMEND7_REVIEW.md`: 8 must-fix and 8 should-fix
items, every one applied in one pass; the draft is `98ada586`). The stake (`ONE_READ1_STAKE.md`) and amendments 1 to 6
stand in every line this file does not replace. It replaces, in amendment 5: the two clauses of item 6 that say when a
tier's rows and the branches are read; the TS row of item 3's table; and one sentence of item 5. Section 2.0 lists them.
**No row, grid point, bar, gate, plant or branch of the stake changes. No TS row at any staked point was read before this
was written.**

witness: none (an amendment on the order of the read; it states no Lean claim and moves no row).

misfits: M-PROVENANCE-OVERREACH, M-PLANT-OBS, M-PLANT-SECTOR, M-SPINE-UNREAD, M-CONTROL-CANNOT-FAIL. Each digest below is
the sha256 of a file's bytes at a named commit and asserts nothing else. The spine's step for this stake is
`lean/CIRISHolon/Read.lean`, read for the stake and its amendments 1 to 6; this amendment tests nothing the spine proves
and names no new object. Each plant of section 4 is planted on the bytes the check reads, and each names what it changes.

## What was seen when this was written

- **Lane R's rows are read** (`conformance/omega/one_read1/tier_R.txt`, `08204c7e` on `omega/one-read1-hosts`): 263,315,448
  calls, 0 differing from the referee; G4, G4-op and G6 (d) pass; floor 4 reads rank one at 16 of 16 points. These values
  are known to the lead session and to the research lead.
- **WC's kind 0 read has been started twice.** Scheduler job `094133-914a8c` started at 09:41 on 2026-12-09, ran 62
  sessions, each with its replay equal, and stopped after 61 s on a missing file in the host's working copy (`ENOENT`,
  `conformance/omega/NODES_READ1_RUN.txt`), exit 1. It printed no row and wrote no `tier_WC` file. Job `095254-5a4e9c`
  started at 09:52:54 from the first session and was running when this was frozen; its first 62 sessions carry the same
  sha256 as the first job's. The lead session has seen session names, call counts and digests, and no row. The stop and
  the restart were not in the tiers log when this was written. Recording them is owed by the tiers line under amendment
  5, item 6, committed alone, and is no part of this amendment.
- **No row of the stake has been read on TS** at any staked point. TS's host was dry-run on the referee, with no kernel,
  off every staked point (`one_read1/host_ts_dry.txt` on `omega/one-read1-hosts`). It has never run on a kernel.
- **TS's build** (`engine/kernel/TS_RESULTS.md` on `kernel/ts-build` at `64ac624b`):
  - Steps 1 to 6 are certified there. TSG1, TSG2 (three parts), TSG3, TSG4 and TSG5 are recorded GREEN. TSG3 and TSG4 are
    recorded twice; the reads that count are the ones after TS ruling 3's fix. TP1 to TP13 and TP19 to TP24 are recorded
    caught; TP24 under TS ruling 1 and TP20 under TS ruling 3.
  - TSG6's line carries no word GREEN. It records the module lines, every earlier pin and table byte-identical on the
    joined kernel, the earlier gates at rc 0 with `3p` in its recorded branch, lane R's XR1 as pinned and XK5 green. Its
    first run printed `XK0 RED` through one line, L1's speed line LG5 at 1,128 ns against 1,000 ns under load; the quiet
    rerun reads 768 and 819 ns, and by the research lead's ruling of 2026-12-07 a speed line is reported and decides
    nothing. The strings `XR4` and `XG4` are not in the file; the gate's log names both parts.
  - Step 7 is reported. TSGH and TSG0t are green.
  - Step 8, the device, is in progress: TSG0 and TSG0e are green, TP14 is caught at the PTX gate, and TSG7's first device
    pass is green (0 of 16,332 walks differing). Two later passes were stopped at 83 C and are not reads. Seventeen TSG7
    passes, the gate reads of TP15 to TP18 and TP25 to TP28, and TSG8's lane half remain.
- **Why this is raised now.** Each remaining device pass needs a cool card to start, and the card is shared with three
  other lines. TS's letter is written after the last of them.

## 1. The clash

**Amendment 5, item 6 says:** "A tier's rows are read on that tier's certified kernel once two kinds of letter are in: the
tier's own letter, and the letters of the amendments its rows need", and "Section 10's branches are read once, after every
tier's letter is in. If a needed tier's letter is (d), NOT-READ fires as the stake writes it."

**SPEC_TS, section 14 says** the letter is "read after the last build step", and gives it three values. As frozen:
- (d) not certified: "Any of TSG1 to TSG6 is red, or a plant of TP1 to TP13 or TP19 to TP24 is missed. ONE-READ-1's floor 2
  and 3 reads stay NOT-READ."
- (c) certified, the lane not: "Not (d), and TSG0, TSG0e or TSG7 is red, or TP14 to TP18 is missed. ONE-READ-1 reads on the
  kernel." SPEC_TS amendment 1, section 5, extends this list: "Section 14's outcome (c) list becomes "TP14 to TP18 and
  TP25 to TP28", and step 8's list gains TSG0t, TP25, TP26, TP27 and TP28."
- (a) certified with the lane: "Every gate is green and every plant caught. ONE-READ-1 may read on either, with the
  kernel's numbers as the reference."

So whether TS's rows are read, and on which bits, is decided by TSG1 to TSG6 and nineteen plants, all of which belong to
steps 1 to 6. The device steps (TSG0, TSG0e, TSG0t, TSG7, and TP14 to TP18 and TP25 to TP28) decide only between (a) and
(c), and under both ONE-READ-1 reads on the kernel. The stake's own NOT-READ condition is "a tier needed by R1, R2, G9 or
section 8 is not certified bit for bit (section 5)", and section 5's tier is the kernel held to its referee. Under section
14 as amended, item 6's wording makes TS's rows wait on device passes that cannot change what is read, where it is read,
or whether NOT-READ fires.

## 2. Amended

**2.0 What this replaces in amendment 5.**
- Item 6, "When a tier is read" and "Branches": by 2.1, 2.4 and 2.5 below, for TS and for the branch read. WC and lane R
  are read as item 6 already orders.
- Item 3's table, the TS row's kernel ("TS's letter. Its digest is bound when the letter is committed"): by "the kernel
  bound in 2.2".
- Item 5's sentence "TS's letter holds the kernel to that referee bit for bit, so the replay's walk is the kernel's
  walk": by "TSG1 on steps 3 to 6 (`TS_RESULTS.md`, bound in 2.2) and the host's replay check, 0 returns differing in any
  bit, hold the kernel to that referee, so the replay's walk is the kernel's walk".
- `one_read1/LETTERS.md`'s TS row is updated by 2.2's commit to point at `TS_NOT_D.md`.

**2.1 When TS's rows are read.** TS's rows (amendment 5, item 3's table: G2, G2-op, G3, G3-op, G7's `p` edges, G7-op, R1,
section 8's excess and unit `X`) are read on TS's certified kernel once TS's outcome (d) is excluded on the record by 2.2.
That kernel is `engine/kernel/kernel.wasm` on `kernel/ts-build`, built at `d21e1c04` and unchanged since, sha256
`06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24`. TS's first staked call is made at the first tier slot
after 2.2's commit (item 6's rule of one tier at a time).

**2.2 The binding, committed alone before TS's first staked call:** `conformance/omega/one_read1/TS_NOT_D.md` on
`omega/one-read1-hosts`. It holds:
- The commit of `kernel/ts-build` at which `TS_RESULTS.md` is read, the kernel's sha256 above, and the sha256 of TS's
  referee, `engine/crates/holon-kernel-ref/src/two_sector.rs`:
  `57521ac9512fcd208c0b8dc7653e80cdc9b88f3b11beff6a7f7f4711b5e07eb8`, the same on `kernel/ts-build` and on
  `omega/one-read1-hosts`.
- Each gate's part and each plant, with the exact line or lines of `TS_RESULTS.md` that record it and the ruling it is
  read under: TSG1; TSG2 (0), (a) and (b); TSG3 and TSG4 at their reads after TS ruling 3's fix; TSG5; TSG6; TP1 to TP13
  and TP19 to TP24, with TP24 under TS ruling 1 and TP20 under TS ruling 3.
- For TSG6, part by part as SPEC_TS section 9 writes it: no import and no `memory.grow`, `(memory 910 910)` before and
  after; every earlier tier's gate script in its recorded state on the joined kernel; S1X's XR4 and XG4 green; every
  earlier pin byte-identical when regenerated. Each part is bound to its record on the kernel of the digest above. L1's
  speed line LG5 is bound as reported under the research lead's ruling of 2026-12-07, with its quiet rerun. If the
  committed record does not hold XR4 and XG4 green on that kernel, those two rows are read on it before the binding: they
  are step 3's gates and touch no point of ONE-READ-1. Until every part is bound, (d) is not excluded.

A check script is committed with it, `engine/kernel/oneread_ts_notd.sh`. Given a commit of `kernel/ts-build`, it reads
`TS_RESULTS.md` and `kernel.wasm` from git at that commit and exits nonzero unless: every bound line is present, byte
for byte; no line of the file records any of TSG1 to TSG6 red or any of the nineteen plants missed, other than the
superseded reads the binding names with their ruling; the kernel's bytes have the digest above; and the referee's bytes
on `omega/one-read1-hosts` have the digest above. Given a file in place of a commit, it uses the same parser.

Also before TS's first staked call, each committed:
- The host's digest edit (`oneread_ts.mjs`: its `TS_DIGEST` set to the digest above), in 2.2's commit. The host refuses
  any other kernel, as amendment 5, item 3 orders.
- The host run on the kernel off every staked point (`--kernel` without `--staked`), its output committed. Plant A5-P1 is
  read on the bound host.
- TS ruling 2's host line on ONE-READ-1's host: TSGH (a table of `m = 1,048,562` refused, `m = 1,048,561` admitted) and
  its plant TP29.
- The host's `--lead-word` for the staked run names this amendment and `TS_NOT_D.md`.

TSGH, TP29 and TSG0t enter no outcome of section 14 and do not enter (d).

**2.3 The record is fixed at the binding.**
- The lines bound in `TS_NOT_D.md` are TS's (d) record for ONE-READ-1. For section 10's NOT-READ, TS counts as "certified
  bit for bit (section 5)" from 2.2's commit.
- No gate of TSG1 to TSG6 and none of the nineteen plants is run again after the binding, except under a ruling committed
  alone that says what was seen and names a fault in the bound record itself (a harness blind side, as in TS rulings 1 and
  3). Such a rerun is made on the bound commit's scripts and the bound kernel's bytes. If it reads red, TS stops counting
  as certified and NOT-READ fires as the stake writes it: every tier's rows, WC's, lane R's and TS's, are reported as
  uncounted, beside the referee's numbers (amendment 5, item 6, which stands).
- TS's rows are the rows read on the kernel of the digest above. TS's letter is written after TS's last build step, as
  SPEC_TS orders, and ONE-READ-1's results report it as (a) or (c) on a dated line when it is in. The letter moves no row
  and no branch. A letter that binds another kernel does not move them either: a read on any other kernel is a different
  tier, needs its own amendment committed alone, and is reported beside these rows, uncounted.
- SPEC_TS section 14, with its amendment 1, as at the commit bound in 2.2, governs ONE-READ-1. A later amendment or ruling
  on SPEC_TS does not move TS's rows or the branch read, except through the ruling path above.

**2.4 When the branches are read.** Section 10's branches are read once, and committed, at the first commit at which
every tier's rows are read and committed and every tier's outcome (d) is excluded on the record: WC and lane R by their
letters, which are in and are (a) (amendment 5, item 3; `one_read1/LETTERS.md`, `52bd1e2b`), and TS by 2.2. No branch
condition needs TS's letter: SPLIT reads G0 on the referee, FAULT the gates and section 9's plants on the hosts,
CLASS-BROKEN and ONE read R1 on TS and R2 on WC.

**2.5 What stands of item 6.** One tier at a time: each read's output is committed, with the sha256 of each file, before
the next tier's first staked call. No row is read twice, except under an amendment committed alone that says what was
seen. A host stopped by its replay check before its rows are printed has not read. WC's rows and lane R's campaign 131
(ii) are read as items 3 and 6 already order.

## 3. Why no read is chosen by this

Item 6 gives its reason: "Fixing the order means no read can be chosen, repeated or withheld after another tier's values
are known." This amendment fixes the time of TS's read and of the branch read, earlier than item 6 did, and nothing else.
TS's rows, grid, bars and kinds are fixed by the stake and amendments 1 to 6. Each tier is held to its own referee, so
lane R's known values enter no TS row. TS's read does not depend on any value: it is made once, on the digest above,
whatever WC's rows turn out to be. After the binding, neither the letter nor a rerun of a kernel gate can void a row or
the branch read, except by the one ruling path of 2.3, which needs a named fault in the bound record and is committed
alone before its rerun.

**Which rows would change if this were not so:** none.

## 4. Plants

Each is read before TS's first staked call. If the check exits zero on any of them, the plant fails and no TS row is read.

- **A7-P1a.** The check pointed at `kernel/ts-build` `d21e1c04`. There the kernel's digest is the same and TP20 is not
  recorded caught. Sector: TP20's bound lines, absent at that commit. The check must exit nonzero and name TP20.
- **A7-P1b.** In a copy of the bound `TS_RESULTS.md`, one line is added after TSG3's bound line that records TSG3 RED.
  Sector: the gate lines the check scans, nonzero in the added line. Must exit nonzero and name TSG3.
- **A7-P1c.** In a copy, the word GREEN on TSG5's bound line is changed to RED. Sector: TSG5's bound line. Must exit
  nonzero and name TSG5.
- **A7-P1d.** In a copy, the word "caught" on TP7's bound line is changed to "missed". Sector: TP7's bound line. Must exit
  nonzero and name TP7.
- **A7-P2.** The check pointed at `kernel/ts-build` `dbb02888`, where `engine/kernel/kernel.wasm` has sha256 `7a6214de…`.
  Sector: the kernel's digest. Must exit nonzero on the digest.

## 5. Disclosure

**The research lead's ruling.** On 2026-12-09, in the lead session's conversation, the lead session put to the research
lead: "A ONE-READ-1 amendment, committed alone, that says: a tier's rows are read once its outcome (d) is excluded, and
the branches are read once no tier can be (d). TS's letter, (a) or (c), is then reported when its device steps finish
... Shall I write it?" He answered: "Yes, proceed". That sentence is what he ruled.

**Everything else is the lead session's drafting:** the binding and its check (2.2), the fixing of the record (2.3), the
times (2.1, 2.4), what stands (2.5) and the plants. None of those is a ruling of the research lead.

The proposal was written after the lead session had read lane R's rows and TS's results file. It was made because the
device passes were waiting on a hot card. That reason is about time and names no value of any row.
