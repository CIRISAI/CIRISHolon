DSTAR is withdrawn pending amendment 3: the profile left samples of three or more spectators unzeroed at complete depth.

# A5 with A4a (OMITTED-BOUND): results of the read runs

Stake `conformance/unify/A5_OMITTED_BOUND_STAKE.md`, frozen at d8136186 (unchanged since). Amendment 1
`A5_OMITTED_BOUND_AMEND1.md` (203a88c2) and amendment 2 `A5_OMITTED_BOUND_AMEND2.md` (ad4f6462), each committed alone
before any read. Read runs made 2026-12-19 by the forward study (CIRISHolon forward study, Claude Fable 5.2), local
and not pushed. No person has reviewed these results.

## The result

**LEAN reads PROVED-AS-STATED. CLOSED reads K2. ENUM reads ABOVE-ALL. LOOSE reads HELD. DSTAR reads COMPLETE-ONLY
at L = 12, 18 and 24: with K2 past the enumerated depths, no depth below the complete depth 19 brings the
second-derivative component within `1e-6`.** These rules were read from runs 1 and 2, "2 of 3": run 3 waits for the
old box to come back.

- **DSTAR.** The r = 2 component `c(d) · 144` is smallest at d = 1: 0.110938 (L = 12), 0.121210 (L = 18), 0.123791
  (L = 24). That is the depth-1 row already on record. Past d = 1 it rises: at d = 2 it is 2.092, 2.653 and 2.803; it
  peaks at d = 8 with 79.49, 85.91 and 87.38; at d = 19 it is 43.64, 50.47 and 52.06. K2's `hhat_j` stands far above
  the enumerated `h_j`: at n = 19, `hhat_0` is 23.19 against `h_0` = 0.4932, and `hhat_1` is 41.60 against
  `h_1` = 0.8446. So each step multiplies the product by more than its factorial divides it.
- **ENUM.** K2 was compared on 55 (box, j) pairs (54 of them against `h_j`). None falls below `lam_lo_j − 1e-9` or
  below `h_j − 1e-9`. The smallest `hhat − h` is 1.503585096418907.
- **LOOSE, column E** (the step control, amendment 2 item 1). 3 boxes were admitted (N = 3 L = 4, N = 3 L = 8,
  N = 4 L = 6), giving 4 records. The components give 34 informative comparisons with ratios from 5223.25 to 1.632e7
  (median 70108.8). The readers' joint gives 12, from 5088.18 to 3.813e6 (median 17413.4). There are no violations.
  **Column K** is not read on any box. Its plant (K2 with n = 1, and K2 without its pair term) has 0 informative
  comparisons on each of the three boxes, all at the cap, so it is not told apart there. Amendment 2 expected this.
  On the held-out boxes the candidate's set formula is tested by G-SET19 alone.
- **CLOSED.** K1 and K2 both pass G-NORM (b), G-ENUM, G-HELD, G-COST and G-SET19, and every gate's plant is
  convicted. K3 is not derived (COUNTS.md). By the rule's order, K2 is admitted and K1 is reported beside it.
- **LEAN.** `lake env lean CIRISHolon/A5OmittedBound.lean` exits 0 in both runs. All six names show
  `[propext, Classical.choice, Quot.sound]` and nothing else.
- **Run 1 against run 2.** The largest relative difference is 6.29e-16, over the profile's `c(d)`, the held-out `c`
  and the nine deltas, G-ENUM's gaps, and G-SET19's `hhat` and `C`. That is within the stake's underived `1e-12`.

What A4 takes (stake section 13): under COMPLETE-ONLY, the enumerating contraction cannot reach release at L = 12,
18, 24 by this bound. That is the "would hurt" outcome the stake names for `steelman.l56.larger_against_smaller`.
Read with K2, A5's bound gives no depth past 1 that is tighter than depth 1 itself.

## Gates (both runs; every plant convicted)

| gate | run 1 | run 2 | plant |
|---|---|---|---|
| G0 | exit 0, six names on the three standard axioms; twin exit 0 | the same | `RowColHalved.lean:16:60` unsolved goals, exit 1, in both |
| G-REPRO | 27 numbers, largest difference 2.78e-17 | 4.16e-17 | theta = pi/12 off by 1.857 |
| G-COPY | 55 pairs, exactly 54 compared, all equal; the named pair is N = 7 L = 4 j = 4; orbit counts equal on 24 boxes | the same | `|Q|/2` gives 0.12850176 against 0.12998738 |
| G-COPY-A4A | 37 steps, all compared and equal, exactly 26 at n = 7..19, none refused | the same | count plant (`amend2_count_plants.log`, before the reads) |
| G-NORM | (a) 12 of 12 GREEN; (b) K1 and K2; (c) | the same | N = 3 L = 6 j = 1 RED (column difference 0.0698, 337 against 338 orbits) |
| G-ENUM | P1, P2, P4 convicted against `h_0` = 0.12998738111876146 | the same | P1, P2, P4 |
| G-SET19 | layers 1, 326, 60971 equal `pairSizes`; `h_0`, `h_1` bit for bit; K1 and K2 pass (i) to (iv) | the same | PL1 (C 1.8100) and PL2 (C 6.0621) fail (ii) at j = 0 and 1 |
| G-HELD | 4 records, 46 informative, 0 violations, smallest ratio 5088.18 | the same | run 1 12 of 12; run 2 (first box N = 4 L = 6) 22 of 22 |
| G-COST | K2 2 terms at every d = 0..8; K1 430, 348945, 128824345 within bars; stored 0 | the same | 60971 destinations stored |
| G-JOINT | 4 records, one run id each | the same | two ids flagged |

## Reported beside DSTAR, not staked (amendment 2 item 4)

"Tighter, not staked": per j, the minimum `hhat_j` over K1 and K2. It answers nothing. It was **stopped and
recorded** under the stake's one-hour rule (`run1_tighter.log`, 02:03:03 to 02:06:54). K1 has to stream layer 2 at
large n, 1.3e8 emits for each sample at each depth. That took more than 1.5 minutes a depth here, and the report has
57 (L, d) rows. Before the stop it reached L = 12 at d = 1 to 6 (`run1_a4a_profile_stopped.log`) and at d = 1 and 2
(`run1_tighter.log`). Its r = 2 component was 0.1109, 1.290, 16.88, 47.13, 53.41 and 60.53 at d = 1 to 6, with K1
taking j = 2 and K2 taking j >= 3. So it is above `1e-6` at every depth it reached.

## What the runs varied, and what they did not

Run 1 (forward order) used the reference `sample()` on 4 workers. Run 2 used 1 worker, `--reverse` (held-out boxes
and depths reversed, the profile's sample sums reversed), and on `a5_gates.mjs` the boxes, G-ENUM's rows and K1's
orbit order reversed. The two flags were added before any read, in commit 70262ce0, with their defaults unchanged.
`pairReturn` takes no worker count, so in both runs only the held-out reference walked on workers. The copy's own
link sums were not reversed, because G-COPY compares them bit for bit with `pairBasis`. `labelled_norm.mjs` has no
order option and was run as written. The first profile try of run 1 also carried `--passing`, which put the slow
report ahead of the staked rows of L = 18 and 24. It was stopped at 01:41 (`run1_a4a_profile_stopped.log`; its
L = 12 rows equal the rerun's) and the profile was rerun without it. Run 3 was not made.

## Seen before the reads

Every gate number above was seen in the gate pass after amendment 2 (`amend2_*` logs, commit 54418fd5) before any
read was taken. That includes K1's and K2's G-ENUM rows (no `hhat` below `h` or `lam_lo`, smallest gaps 1.065 and
1.504), G-SET19's candidate rows, and column E's 46 comparisons with smallest ratio 5088. So the answers of ENUM,
LOOSE and CLOSED were fixed by numbers seen before the read, and they are sealed after. LEAN's outcome was checked in
the stake's own draft before the freeze. No profile past depth 1 had run before these reads, so DSTAR's numbers were
first seen here.

```results
experiment: kernel.a5.omitted_bound
task: A5, A4a
stake: conformance/unify/A5_OMITTED_BOUND_STAKE.md@d8136186f04cc97e835750979fd012227ae15887
amendments: conformance/unify/A5_OMITTED_BOUND_AMEND1.md@203a88c2a8f21f4e402acd2ae2c9f89ab745160d; conformance/unify/A5_OMITTED_BOUND_AMEND2.md@ad4f6462d93780f9ef7a526dc1f14880095e4774
commit_run: 70262ce0622b16d1f7ed8744dca4b3022a2be475 (instruments, kernel, Lean file and stake identical at every HEAD the runs saw: 70262ce0, 92830372, 3b45748c; the driver read_runs.sh ran from the working tree and is committed with these results)
command: conformance/unify/a5_runs/read_runs.sh 1 lean; read_runs.sh 1 gates; read_runs.sh 1 profile K2; read_runs.sh 2 gates; read_runs.sh 2 profile K2; read_runs.sh 2 lean; read_runs.sh 1 tighter K2 K1,K2 (stopped); node conformance/unify/a5_runs/read_answers.mjs
started: 2026-12-19 01:17:59 -0600
ended: 2026-12-19 02:06:54 -0600 (the tighter report stopped; the staked reads ended 02:03:03)
run1: lean 01:17:59-01:26:28; gates 01:26:33-01:26:54; profile (stopped try) 01:27:03-01:41:28; profile 01:41:43-01:42:01 (-0600)
run2: gates 01:42:07-01:42:26; profile 01:42:26-01:42:38; lean 01:42:43-02:03:03 (-0600)
runs: planned 3, finished 2 ("2 of 3"; run 3 waits for the old box)
answer.LEAN: PROVED-AS-STATED
answer.CLOSED: K2
answer.ENUM: ABOVE-ALL
answer.LOOSE: HELD
answer.DSTAR.L12: COMPLETE-ONLY
answer.DSTAR.L18: COMPLETE-ONLY
answer.DSTAR.L24: COMPLETE-ONLY
agreement_run1_run2: 6.293064658641652e-16 relative (bar 1e-12, underived)
kept:
  - conformance/unify/a5_runs/logs/run1_G0.log sha256:6c99656ce99645277d4eacc58b5b747439979eaaf9eca60408ec4267c077ae6a
  - conformance/unify/a5_runs/logs/run2_G0.log sha256:f3b6d5be78b49e39d1b71d951f3a4ea39c07bc15ea9417894639a87dff388488
  - conformance/unify/a5_runs/logs/run1_a5_gates.log sha256:2a3a65876699a0790a6f64488084de8b097b1c2814f06e6c4183af4a7f1dde5d
  - conformance/unify/a5_runs/logs/run2_a5_gates.log sha256:e54d45308daba9849b0baa18a1101ee0ed9ee01179564dc06321974e9f15a231
  - conformance/unify/a5_runs/logs/run1_gnorm.log sha256:29388e981845d4cbd480e8a380bd32a1b6b5087e13d6790ca8bd42dc49cd8429
  - conformance/unify/a5_runs/logs/run2_gnorm.log sha256:6a78a7d39466cd11088c5bbecd64a7215df49195fa11d68ee89dd22188fdbaba
  - conformance/unify/a5_runs/logs/run1_gnorm_dump.json sha256:18a4cb6f5a6725d3ce8bf48008cbf9de48387f3298980760f28f5c126be72073
  - conformance/unify/a5_runs/logs/run2_gnorm_dump.json sha256:0b8bbc1dd5ebff67433952a222c6ed8589cf8c79bde7a75de9b3e94fe380fca7
  - conformance/unify/a5_runs/logs/run1_a5_heldout.log sha256:6654d5b84f51e3ab7e179c4a57ec02a31ee685ac0dca0f7144139a9940e07ec8
  - conformance/unify/a5_runs/logs/run2_a5_heldout.log sha256:574f7d866af416240392a95c1dc33971fd4c1d1fd829d12f80fcb7dc36677512
  - conformance/unify/a5_runs/logs/run1_a4a_profile.log sha256:3999fa1639feff36d28a777e2cd324463feaefa3cfbaaf6f0c5a796dd31cf20f
  - conformance/unify/a5_runs/logs/run2_a4a_profile.log sha256:30d7aa1052eaa822854b86815ea13546d6b2061f7baf78135918c0e38b9f5665
  - conformance/unify/a5_runs/logs/run1_a4a_profile_stopped.log sha256:15e5ec6bd949489e88a59f0a6ac1cd366215102972349a96d7e4e16367357da1
  - conformance/unify/a5_runs/logs/run1_tighter.log sha256:8cf48faf0615746cdd3f95a8fdd26d36b852038186ebe989d197ae45d9ba13e2
  - conformance/unify/a5_runs/logs/read_answers.log sha256:833a12f05ba78b39c18ef84fc72fe7113b6316de9ec4cbb98b19449b28edbb8c
  - conformance/unify/a5_runs/read_runs.sh sha256:19cfde51265fa5b98c345159b0db3cec489b6870bbb68a9c1385a42b97b0c627
  - conformance/unify/a5_runs/read_answers.mjs sha256:5abf88e25a595e7eceefcadf6bc3b833337393983b54bf776e98faa33944463a
  - conformance/unify/a5_runs/a5_gates.mjs sha256:cfa17532019b86f8caebe3430dd550de6ebdcb6fa44dfa8b03479f75ea797b29
  - conformance/unify/a5_runs/a5_heldout.mjs sha256:fde06c5921f707c62191ec57116a98b73902764117e9ec934d6b91230d173622
  - conformance/unify/a5_runs/a4a_profile.mjs sha256:75fc943fd95a2cef54ba8485b0c8a7ec3ddf66cb6e952df644997ea8e44e009a
  - conformance/unify/a5_runs/a5_counts.mjs sha256:21222a5a74a1933c16e7d6dcad49bee8606c33e2278bb8f68846f54b010cbd0f
  - conformance/unify/a5_runs/a5_gnorm.mjs sha256:5810701880dbc8e5833e1a11018c1760cf92ab26ca7c3efb12be38908228fc89
  - conformance/unify/a5_runs/labelled_norm.mjs sha256:561f19b9f99ca7a5d8ae4fe5cfc157830e6d1d846607e639b2e9a03a2ccacc63
  - conformance/unify/a5_runs/COUNTS.md sha256:7f156c0c2413821d8c4b286c9dc799b6b43ffcb8283323ed77e899aa87495efd
  - lean/CIRISHolon/A5OmittedBound.lean sha256:5fe8e1984005bc5902ca22640130940159d066cefcaa6f52feb0e25f3da13b44
  - engine/kernel/kernel_collective_simd.wasm sha256:5c09dbb3b1619957961a4ea5439a5c115852f98f960de0141b0e3d492efb4bdd
```
