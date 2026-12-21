GW-INFER-1, review of draft 1, lens relational, a reader on model family opus who had not seen the plan

Read in full: `conformance/omega/GW_INFER1_STAKE.md` (867 lines), `conformance/omega/GW_INFER1_SHEET.md` (274 lines),
`conformance/gravity/MISFITS.md` (every row the stake names and every row this lens must face). Records opened to check a
citation: `lean/CIRISHolon/Paid2.lean:15-17` (exists, says what the stake quotes), `engine/kernel/SPEC_GOLDWORM.md:572-576`
(the speed ruling, exists), RATCHET `experiments/kindscope/PREREG_ABG1.md` at HEAD (read by `git show`, its arms, measures
and lines only; no scoring text, no sealed range), RATCHET `docs/kindscope/workbench/engine.js`. Tools run: the audit
(`Audit/prereg_audit.py`: ADMITTED) and `Audit/prereview_check.py` (PASSED, its own arithmetic only). The machine's
`/sys/devices/system/cpu/cpu*/topology/thread_siblings_list` (each cpu its own sibling), `cpufreq` (absent) and
`/proc/stat` (the steal column nonzero) were read. No engine was run, nothing was timed, no two outputs were compared.

## The relational reading in one paragraph

Each staked quantity was asked: who holds it, one engine or a set? Equality inside the bit class is held by {producer
pair, core, sequence, toolchain, machine}, and the stake says so (section 14, M-LONE-READ-FOR-A-JOINT row); transitivity
of sha256 equality makes the five-producer joint a proof, which is sound. A time ratio is held by {kernel arm, other arm,
host, runtime, placement, machine, and the core's values}, and the stake names every member but the last: it times only
on cores where the weights' values are taken not to matter, so the axis the research lead named ("different sets of
weights") is read for equality and never for time. The readers (the digest host, the comparer, the timer, the page, the
blind author) are named, but three are either kept where the stake says fresh or used once where the joint needs three.
One joint the stake does not see is the largest hole: rules 3 and 4 together hold a ratio that neither holds alone, and
that ratio is the quantity of another registration's unscored line.

## Holes, in order of weight

### H1. Rules 3 and 4 together answer the neighbour of ABG-1's line S2; the stake reads them one at a time (BLOCKS)

Where: `GW_INFER1_STAKE.md:265-275` (rules 3 and 4), `:551` ("M-RESERVE-BREACHED (no text is read ... no reserve block
is needed)"), `:575` ("SPEED-KS ... is listed for ABG-1's scorer as seen").

What: ABG-1 (RATCHET `PREREG_ABG1.md`, frozen 2026-12-08, not scored) has line S2, "traced_32 is no slower than dense
cold", and line S1, a cold time ratio against dense. Its traced arm runs on "the trace engine (`experiments/trace_engine`)
... built to WebAssembly and native from one source": R-W and R-N here. Time on these engines is set by shape (q, atoms,
the 768 by 192 dense MLP), not by the weights' values, and text plays no part in it. Rule 3 reads K-S against R-W on S32
(q = 32, atoms 192); rule 4 reads K-S against KS on S32Z, whose dense form has v6's dense MLP shape. Per-cell medians are
printed (section 8, G10), so the results file holds R-W over KS at q = 32 in Chromium, warm: traced_32 against dense in
one regime beside S2's. No single rule answers it; the pair does. The stake dismisses M-RESERVE-BREACHED on the ground that
no text is read, which is the wrong scope: ABG-1's speed lines are text-independent, so the reserve that matters is a
quantity, not a byte range. The regime differs (warm against ABG-1's cold, wasm in Chromium against an x86 laptop's
decoder), and that difference is exactly what a reader of the result would have to argue away, which is the breach.

Fix: put the joint to the research lead before the freeze, in the open-items section, with the composite ratio named
(R-W over KS at q = 32, and R-W over K-S over KS at q = 16 and 64 against ABG-1's live/traced sizes). Then one of: (a) the
lead rules that the warm Chromium regime does not touch S1/S2, recorded with its reason; (b) rule 4's per-cell medians
and the KS medians are written to a sealed file read by nobody until ABG-1 is scored, and only the rule's answer is
printed; (c) rule 4 is dropped. Replace the line at `:551` with a citation of M-RESERVE-BREACHED that names ABG-1's S1
and S2 as the region and says which of (a) to (c) holds.

### H2. Time is read only where the weights' values are assumed not to matter; the lead's axis is not read for speed (BLOCKS)

Where: `:265` (rule 3 on S16, S32, S64, S32P), `:271` (rule 4 on S16Z to S32PZ), `:277` (rules 5, 6 on the same four),
`:212` (COLD), `:511` (the M-LONE-READ-FOR-A-JOINT row: "a time ratio by {kernel arm, other arm, host, runtime, machine,
load}").

What: the set that holds a time ratio includes the core's values, and the stake leaves them out of the set and out of
the cells. COLD is built so that the products in `DOT(zc, hq)` are subnormal (`:212`), and on x86 a subnormal result can
take a microcode assist; wasm has no flush-to-zero, and ORT and rten may or may not keep subnormals in their own kernels.
So time per byte on COLD is a property of {engine, values}, and the ratio K-S over R-W (or over ORT) can move on it while
it does not move on S32. ZEROS (signed zeros through every sum) and V6Q32 (a trained skeleton) are the same shape as S32
and are equally untimed. The stake times the four pinned cores of the lane, then answers the question asked "with
different sets of weights" from them: one set of values read for what only the set of values holds.

Fix: add to rule 3 (Node and Chromium) the cores COLD, ZEROS and V6Q32 beside S32 (same shape, q = 32, atoms 192),
three new cells per host, and to rule 5 and 6 COLD and V6Q32. State in section 1 the hypothesis "time is a function of
shape only" and read it as its own rule (a cell is the same arm on S32 against the same arm on COLD, ZEROS, V6Q32, by the
same band): VALUES-FREE when no cell separates, VALUES-MOVE otherwise, with every cell printed. Add `{values}` to the set
in the `:511` row.

### H3. Rule 7's "fresh" reader is a context, but the compiled-code cache belongs to the process (BLOCKS)

Where: `:289-299` (rule 7), `:392-395` (G9 and P9), `:512` (the M-READER-LEFT-OUT row: "rule 7's reader is a fresh
context per trial and drops the JIT, the HTTP cache and the code cache (G9)").

What: a Playwright browser context does not own the JIT. V8 keeps compiled wasm in a per-process cache keyed by the
module's bytes, independent of URL and of the HTTP cache; a new context that is served by a renderer process which
already compiled the same bytes compiles nothing. Unique URLs, `Network.setCacheDisabled` and the server's fetch log (G9)
all pass while the second trial's compile is free. Plant P9 convicts the HTTP cache, not this one. The row at `:512`
names the reader as fresh and says what it drops; what it drops is not shown, which is M-READER-LEFT-OUT's own
discharge left undone, and M-CACHE-KIND's ("name which cache a cold read clears").

Fix: G9 also prints the renderer's process id for each trial and is EXACT only when every trial's renderer is a process
that did not exist at the previous trial (or: launch a fresh browser per trial). Add plant P9b: two trials forced onto
one renderer process; G9 fails if that second trial is not separated below the cold trials by section 7's rule. Rewrite
the `:512` clause to say which caches the trial's reader drops and which gate shows each.

### H4. EQ-NEW's joint is read by one comparer and stands on one foot; the three sessions change no reader

Where: `:236-244` (rule 1), `:362-365` (G4, the blind comparer used only on planted pairs), `:410-414` (every bit-class
producer of rule 1 descends from `lib.rs`), `:513` (M-JOINT-NOT-MEASURED row), `:531` (M-LEGS-SHARE-A-FOOT row), `:72`
and `:427-430` (session 3 "on the cores the blind author's generator wrote").

What: M-JOINT-NOT-MEASURED's discharge is three reads, each with its reader, order or setting changed. The three sessions
change the order and the timed sequence but keep the same comparer on every read: the blind comparer meets only four
planted pairs. Session 3's change of generator changes nothing either, since G3 has already made those files
sha256-equal to the instrument's; byte-equal inputs are not a changed setting. The five producers share one foot
(`lib.rs`, the WAT written to it); B-JS, the only leg that does not share it, reads 20 runs (G7) and is not a producer of
rule 1. So the result on weights the lane was never pinned on is one leg read by one reader three times. The stake says
the foot is shared (`:531`) but the answer token EQ-NEW-ALL-EQUAL carries no count of legs.

Fix: (a) the blind author's `cmp.mjs` reads every pair of every session beside the instrument's comparer, and the two
must agree EXACT (a new row of G4); (b) B-JS joins rule 1 as a sixth producer on all 27 cores and 7 sequences in at least
one session (the stake's own arithmetic puts 20 runs under 5 minutes, so 189 runs is under an hour, a part of its own);
(c) the result line of rule 1 states "equal over N producers on F independent feet" with F printed; (d) drop "changed
generator" from the list of what session 3 changes, or have session 3 read with a setting that is a change (for example
the producers' run order reversed within each core, or Node's `--no-liftoff` against the default, both bit-preserving
by the wasm semantics and so a real test of the reader's independence).

### H5. The timer is not named, and the two hosts read time under two placements

Where: `:331-336` (placement and load), `:255` ("the time of one pass"), `:449` (surprise: "rule 3 reading differently
in Node and in Chromium").

What: the quantity of rules 3 to 7 is "the time of one pass" and the stake records both `process.cpuUsage()` and the wall
clock in Node and only `performance.now()` in the page, without saying which is the read. `process.cpuUsage()` sums every
thread of the process, V8's background compile and GC threads included, so it is a different reader from the page's wall
clock. Node runs on one processor (`taskset -c 3`), Chromium on two (`taskset -c 2,3`) shared with its browser, GPU and
network processes; the renderer's processor is printed only at block starts. A difference between Node and Chromium in
rule 3 is then held by {host, placement, timer}, and the surprise at `:449` cannot tell which. This machine is a virtual
machine: each guest cpu lists only itself as a sibling, there is no `cpufreq` to read, and `/proc/stat` carries a nonzero
steal column, so the host's hyperthread neighbour and the steal are the placement variables M-PLACEMENT-LOTTERY names and
neither is recorded. The launch header M-IDLE-CALIBRATED-TIMEOUT asks for (loadavg at both ends, core class, clock as a
fraction of advertised) is two thirds present: the clock is not readable here, and the stake does not say so.

Fix: name the read as the wall clock of `performance.now()` (Node and page alike), with processor time printed beside it
and deciding nothing; record `/proc/stat` steal (field 8) and `/proc/<pid>/stat` field 39 before and after every pass
(not every block); place both hosts on the same processor set (Chromium's renderer on one cpu by `taskset` on the
renderer's pid, the browser process on another), or say the placements differ and remove the Node-against-Chromium
surprise; write in the regime line that the clock fraction is not readable in this guest.

### H6. G8's floor is not the floor of the quantity G8 reads (M-FLOOR-UNSTAKED not stopped)

Where: `:377-391` (G8), `:520` (M-FLOOR-UNSTAKED row).

What: G8 reads an order, d(TRUE, kernel) < d(plant, kernel). Its floor is the TRUE graph run twice (zero for a
deterministic runtime) and the batch graph against the with-past graph; for KS, which has one mode, the floor is the
twice-run, zero. A plant is VOID only at or below that floor, so a plant that moves the logits by far less than the
tolerance-class distance d(TRUE, kernel) is non-void, and the order it is read in is then set by the direction of the
rounding, not by the fault: G8 turns red on noise and rules 4 to 7 read NOT-READ. The registry row's own rule is "VOID
below ten times that floor", and the stake uses one times.

Fix: floor = max(twice-run, batch against with-past, d(TRUE, kernel)), all measured on the same core and sequence; a
plant is VOID when d(plant, TRUE) is below ten times the floor (the row's rule); print the three terms of the floor per
arm and core.

### H7. The work count of EQ-NEW is printed, not gated (M-VACUOUS-SUCCESS half-stopped)

Where: `:236-244`, `:529` ("every comparer prints its count of bytes compared").

What: rule 1 compares by sha256. A run in which every producer refuses before any step (a core with a non-finite entry
is "refused before any step", sheet `:218`) writes empty files whose digests are equal, and the comparer's empty-file
error (G4) is not on the sha256 path. A count that is printed and not compared to its price is a banner.

Fix: before any read, write the expected count of written steps per core and sequence from the refusal rule (for the 26
cores other than HOT it is 1,736 steps a core, 45,136 steps and 11,554,816 logits a producer a session, arithmetic on the
sequence table); rule 1 is NOT-READ when any producer's count differs from it, and HOT's count is fixed by its own
refusal rows.

### H8. The resource the run needs is not probed, and the record would commit about a gigabyte

Where: `:524` (M-PROBE-THE-RESOURCE row: isolation and memory only), `:536`, `:600-604` ("every run output under
`conformance/omega/` committed").

What: logits files are 1,024 bytes a step, about 48 MB a producer a session at most (27 cores by 1,736 steps), eight
producers in Node and page, three sessions: about 1.15 GB written and, as section 18 reads, committed. The disk here has
40 GB free against the house floor of 30 GB. Nothing probes a write before a part starts.

Fix: each part writes and reads back a file of its expected output size and checks free space above 30 GB plus that size
before it reads; the results commit digests, counts and every differing cell, and the logits files go to a bank ref or
are named as regenerable by `run.sh` with their digests.

### H9. The blind author is a kept reader, and the exchanges are unbounded

Where: `:372-376` (G7: "the blind author is told only the first differing state ... each such exchange is logged and
counted"), sheet `:272-274`.

What: each exchange tells the author where B-JS left K-S; after enough exchanges B-JS is fitted to K-S state by state and
shares its foot at each state it was steered on. The stake counts the exchanges and sets no bound and no consequence.

Fix: a bound (for example three exchanges); the result names each state B-JS matched only after an exchange and does not
count B-JS as an independent leg at those states; past the bound G7 is red.

### H10. One band for every speed cell, across two hosts and four runtimes

Where: `:313-318`.

What: L pools the nulls of Node cells (seen jitter IQR over median 0.0036) with Chromium, ORT and rten cells (seen 0.0257
for Chromium on the neutral loop). A band from the noisiest regime applied to the quietest is a reference taken in one
regime and compared in another (M-IDLE-CALIBRATED-TIMEOUT); here it fails pessimistically, so Node cells read
NOT-SEPARATED that their own nulls would separate, and the exchangeability on which the derived bound stands does not hold
across regimes.

Fix: one band per host (Node, Chromium) and per rule, each with its own M and bound printed; or keep the pooled band and
state it as the conservative choice with the per-host band printed beside it, deciding nothing.

### H11. Small

- `:326-329`: a KS, ORT or RT pass is tied only to the digest of that arm's first pass; an engine that memoises a repeated
  input passes this with no work done (M-CHEAPER-THAN-ITS-PRICE). `engine.js`'s `forward()` calls `ks_forward(T)` each
  time, and its wasm is not read here. Fix: alternate two windows (T2, T5) between passes, each tied to its own digest.
- `:56-60`: the answer tokens name the kernel alone (KERNEL-SLOWER). The result line of each speed rule names the set
  (both arms, host, runtime, placement, cores).
- Rule 7 does not name the sequence whose first byte it times, so G10's tie of its "first logits" to the equality file
  has no row to read.

## Each misfit the lens must face, and whether the stake's stopper stops it

| misfit | stopped? |
|---|---|
| M-LONE-READ-FOR-A-JOINT | equality yes; speed no (H2: values left out of the set); the joint of rules 3 and 4 not seen (H1) |
| M-READER-LEFT-OUT | digest host and page yes (G6); rule 7's reader claimed fresh and not shown (H3); timer unnamed (H5); blind author kept (H9) |
| M-JOINT-NOT-MEASURED | equality's joint by transitivity yes; the three sessions keep one comparer and session 3's "changed generator" is byte-identical (H4); the joint of equality, speed and size is said to be measured by nobody, which the row's discharge allows |
| M-DEVICE-CLASS | yes: two classes, bits only inside one (section 1); the core-class face of it is H5 |
| M-BASELINE-STARVED | yes: the with-past graph gives ORT and rten the history; KS timed on its own regime |
| M-CHEAPER-THAN-ITS-PRICE | kernel arms yes (G10); tolerance-class arms half (H11, first item) |
| M-VACUOUS-SUCCESS | half: G4's empty pair is red, but the rule's own count is not gated (H7) |
| M-PLACEMENT-LOTTERY | half: taskset and interleaving yes; steal, the host's sibling and the two hosts' different placements no (H5) |
| M-IDLE-CALIBRATED-TIMEOUT | half: band from the same sessions yes; clock not readable and not said; one band across regimes (H10) |
| M-RESERVE-BREACHED | no: judged not to apply on the wrong scope (H1) |
| M-FLOOR-UNSTAKED | no: the floor is not of the quantity read, and one times where the row says ten (H6) |
| M-PROBE-THE-RESOURCE | half: isolation and memory yes; disk and the write path no (H8) |
| M-TRUNCATION-AS-ERRORBAR | yes: no tolerance taken from a record; the EXP bound printed and decides nothing |
| M-SPINE-UNREAD | yes: `witness: none` with its reason, `Paid2.lean:15-17` exists and says it; the spine's read cited |
| the other rows of section 14 | read; the rows not named above stand as written (taken as generated where they cite another record) |

## What is missing

- A rule or a stated hypothesis for the weights' values in time (H2).
- The open item for the research lead on ABG-1's S1 and S2 (H1).
- The renderer's process identity per cold trial (H3).
- A second comparer on every real pair, and B-JS on every run in one session (H4).
- The expected count of written logits per producer, gated (H7).
- Steal time, the processor per pass, and the statement that the clock fraction is unreadable in this guest (H5).
- A bound on the blind author's exchanges (H9).

## Verdict

fix first
