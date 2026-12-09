# ONE-READ-1 results: one read on every floor of the tower (campaign 75, task A2)

Stake `ONE_READ1_STAKE.md` (frozen 2026-12-07), amendments 1 to 6, the ruling on logs (`ONE_READ1_RULING_LOGS.md`), the letters'
bindings (`one_read1/LETTERS.md`). Read 2026-12-08 and 2026-12-09, each tier on its own certified kernel, every call replayed bit
for bit on that tier's Rust referee before any row printed.

## The finding

**Branch ONE fires.** Every floor's read is one operation, `R_n(e) = e I + (1 - e) n n^T`, run through one shared function, and
every forced result of the tower holds across the admissible class. Every gate G0 to G9 is green, every plant of section 9 lands,
R1 holds at all 18 floor-2 points and R2 fires neither (i) nor (ii) at any of its 18 points. The members of the class differ only in
the sizes of section 8.

The numbers that carry it:
- **The thirds hold through the shared read on WC's kernel.** `F(5) = 0.3333335254`, `F(10) = 0.6666662499` (bar `2e-6` from
  `0.333334` and `0.666666`). Read per orbit at every grid angle and width scale, the closed orbits hold their thirds to at most
  `3.25e-6` (60 degrees, `s = 2`) and at most `2.66e-6` on `F(5)`.
- **The upkeep is the record's.** `rho_ss = 0.1137048929` and `rent/rho_ss = 0.07873430594` (the 7.873 % of step 7), half at beat
  41, on WC's kernel, and the operator form agrees with the carrier form to `1.7e-16` and `1.1e-16`.
- **The read moments sit on their offsets.** On TS's kernel, at every one of 18 `(p, kappa)` points, the eight read moments equal
  `0, 1/3, 2/3, 1, 1, 4/3, 5/3, 2` within `0.0200 %` (bar `0.2 %`). The unit `X` is nonzero at every point (`5.93e-5` to `3.45e-3`).
- **Rank one on three copies holds on lane R's kernel under every read the stake drives.** At 16 of 16 axis and width points, under
  the width ramp, the plane's speed, and now the turned axis (campaign 131 (ii)): one class carries `|Gamma|` from `0.1024` to
  `0.1529` on 1,296 of 1,296 modes, and the other two stay at most `9.21e-13`, at most `0.034` of the kernel's zero bar.
- **The share theorem's hypothesis holds on the whole grid.** All 108 held modes are shareable at every `(chi, s)`, and 0 fall at
  the edge `J(Phi_k) = 0`.
- **The calls.** 4,307 sessions and 353,508,704 calls over three tiers and five kernels, 0 refused, 0 returns differing from the
  referee in any bit.

## The rows, tier by tier

### WC (floors 1 and 5), the kind 0 pass, on SPEC_WC amendment 1's letter's kernel `539bbb3a…` (`fadc5bf9`)

123 sessions, 40,722,592 calls, 0 refused, 0 differing from `Words` (kernel mode). Host `oneread_wc.mjs` and referee
`oneread_wc_ref` at `07481964` on `omega/one-read1-run`. Outputs `one_read1/tier_WC_kind0.txt`, `.json`, logs manifest
`tier_WC_kind0_logs.sha256`.

| row | read | bar | verdict |
|---|---|---|---|
| G1 `rho_ss` | `0.1137048929` | `0.113704892949` within `1e-12` | PASS |
| G1 `rent/rho_ss` | `0.07873430594` | within `5e-6` of `0.07873` | PASS |
| G1 half (tenth, hundredth) | 41 (153, 340) | half at beat 41 | PASS |
| G1 `F(5)`, `F(10)` | `0.3333335254`, `0.6666662499` | within `2e-6` | PASS, PASS |
| G5 N1 | 1 node with `G < 1e-12`; smallest other `3.5` at 6 nodes | 1; `3.5` at 6 | PASS |
| G5 N2, the origin at `6 u` | `K = 3.29e-17` (`0.296 u`) | `6.661e-16` | PASS |
| G5 the node rates against the record | worst `4.71e-8` | `5e-8` | PASS |
| G5 N3 | `3705.747` | above 700 | PASS |
| G5 N4 | `15.977`, `16.002`, `16.010` | `[15, 17]` | PASS |
| G5 N5 | spread `6.94e-4` | below `2.1e-3` | PASS |
| G5 CORNERS `{0}` and `{0, 5, 10}`, 60 runs (amendment 5, item 1) | 120 of 120 state reads: rent `0`, `|rho_ss - 1| = 0` | rent below `1e-15`, `|rho_ss - 1| < 1e-14` | PASS, PASS |
| G6 (e) at 60 degrees, `s = 1` | 108 shareable; largest ratio to G-THM's bar `0.0382` | `max(2e-6, 10 rem)` on places 1 to 14 | PASS |
| G6 (e) on the diagonal's polar form | 108 shareable; largest ratio `0.131`; beside it, the referee's `|F_full - F_polar|` `8.41e-9` | the same | PASS |
| G7 `chi = 0`, `|D_k(15)|`, `s = 1/2, 1, 2` | `0` at every mode | below `1e-12` | PASS x 3 |
| G7 `chi = 0`, rent at five widths | `0` at every mode | below `1e-15` | PASS x 5 |
| G7 the origin at every `(chi, h)` | rent `0`, `|rho_ss - 1| = 0` | rent below `1e-15`, `|rho_ss - 1| < 1e-14` | PASS |

**R2 at all 18 `(chi, s)`:** 108 of 108 held modes shareable, 0 below 1 % of the mean `|D|`, R2 (i) 0 (worst ratio to G-THM's bar
`0.144`), R2 (ii) 0; closed orbits 36 of 36 shareable at every point. Neither (i) nor (ii) fires.

### WC, the operator pass, on SPEC_WC amendment 2's letter's kernel `6fe2bdea…` (`9c461d56`)

36 sessions, 1,611,966 calls, 0 refused, 0 differing. The carrier side is the committed `tier_WC_kind0.json` (sha256
`8f9972d8…`, amendment 6, item 2).

| row | operator against carrier | bar (amendment 6 at WC's counts; amendment 2) | verdict |
|---|---|---|---|
| G1-op `rho_ss` | `1.67e-16` (against banked `3.39e-13`) | `8.076e-13` (`1e-12 + 8.076e-13`) | PASS |
| G1-op `rent/rho_ss` | `1.11e-16` (against banked `4.31e-6`) | `6.303e-13` (`5e-6 + 6.303e-13`) | PASS |
| G1-op half, tenth, hundredth | 41, 153, 340, equal | the same integers | PASS |
| G1-op `F(5)`, `F(10)` | `1.25e-11`, `1.84e-12` | `8.553e-7`, `1.069e-6` | PASS, PASS |
| G5-op, the eight node rates | `2.28e-16` | `1.462e-14` | PASS |
| N2 at `129 u` (kind 1) | `K = 2.22e-16` (`2.0 u`) | `1.432e-14` | PASS |

### Lane R (floor 4), on SPEC_S1X amendment 5's letter's kernel `7a6214de…` (`08204c7e`) and amendment 6's `c2e47b50…` (`90931bb1`)

Amendment 5's kernel: 3,564 sessions, 263,315,448 calls, 0 differing (`ONE_READ1_RESULTS_LANE_R.md`). G4 PASS (`Gamma_1` within
`1.20e-8` of `1.194707e-1`, bar `5e-8`; untouched classes `4.58e-13` against `z_R = 1.364e-11`), G4-op PASS (largest
`|op - instrument| / e_first = 0.00117`), G6 (d) PASS, section 7's floor 4 sweep PASS at 16 of 16 points.

Amendment 6's kernel, campaign 131 (ii) only: 486 sessions, 47,850,588 calls, 0 refused, 0 differing from `ApiR`
(`one_read1/tier_R_a6.txt`, `.json`). `ApiR::sxr_axis` came onto the hosts branch byte for byte as at the letter (`5519b1bf`).

### TS (floors 2 and 3), on TS's certified kernel `06805289…`, letter (c) (`201b67f0`)

98 sessions, 8,110 calls, 0 refused, 0 differing from `Ts` (kernel mode). Host `oneread_ts.mjs` at `d2f1dd52`.

| row | read | bar | verdict |
|---|---|---|---|
| G2, the eight read moments (`K` the washout's `2.864`, `p = 0.5`, `kappa = 0.0358`) | worst departure `0.0198 %` | `0.2 %` | PASS |
| G2 offset 1 | `ts_sixteen(0, 0)` equals `(3, 1)` bit for bit on all three rungs | EXACT | PASS |
| G2 `A_phys(10|01)` | `+1.152115974e-3` | `+1.152116e-3` within `1e-4` relative | PASS |
| G2-op | `|dX| = 9.49e-12` (bar `3.64e-6`); ratios at most `1.52e-6` of the bar; `|dA| = 6.68e-13` (bar `2.77e-6`) | amendment 1 2b, amendment 2 section 2 | PASS |
| G3-op at the three dilated points | at most `1.11e-4` of the bar | the same | PASS x 3 |
| G3 the dilated net against `sector_walk`'s | `7.30e-10` relative (kind 4, the shared dilation; kind 3 the same) | `1.6e-8` relative | PASS |
| G3 A4 | net `0` | `0.0`, EXACT | PASS |
| G3 A5 | `-4.390388e-9`, `+3.602721e-5` | within `1e-6` relative | PASS |
| G7 the `p` edges, 108 cases | 0 nonzero | net `0`, EXACT | PASS |
| G7-op | at most `1.69e-4` of the bar | amendment 1 2b | PASS |

**R1 at all 18 floor-2 points (`p` in `{0.05, 0.15, 0.3, 0.5, 0.7, 0.85}`, `kappa` in `{0.00895, 0.0358, 0.1432}`):** the worst
departure from the offsets runs from `0.0188 %` to `0.0200 %` against `0.2 %`, and `|X|` from `5.93e-5` to `3.45e-3` against
`1e-12`. R1 holds at every point.

### The referee (`omega/one-read1-run`, `REFEREE_GATES.md`, `REFEREE_G1_G5.md`)

G0 (i) PASS (`5.7e-16`, bar `1e-15`); G0 (ii) PASS for every inline copy, flavour and two-sector, every bit equal to the shared
path; G0 (iii) PASS at `L = 2` to `4` (`8.3e-17`) and at `L = 12` under amendment 4's bound (largest `1.74e-2` of it); G6 (a) and
(b) PASS, EXACT; G6 (c) and G3's CPT identity `0`, EXACT, on the 18 cases (amendment 5, item 4); G8 PASS (`1.1e-14` relative, bar
`1e-13`); G9 PASS under amendment 1 (the nodes `2.72e-14` relative, N4 at `0.226` of its bar).

## Section 8, the sizes (reported; no outcome staked)

- **The upkeep** on HALF16 place 0 moves with the read: `rent/rho_ss` runs from `0.00107` (15 degrees, `h = 0.005`) to `1.011`
  (90 degrees, `h = 0.005`), and reads `0.07873430594` at the record's point. Beside it at 60 degrees, `h = 0.02`: `a = 0.005` gives
  `0.0671`, `a = 0.02` gives `0.0995`, `delta = 0.01` gives `0.0661`, `delta = 0.04` gives `0.0837`. The operator form agrees with
  the carrier form at all 34 points within `4.44e-15`.
- **Campaign 139, the cost of a closed set** under the shared read `{0, 5, 10}` on CORNERS: `N1 = C_n / C_p = 1.000000000` at every
  one of the 34 points, and `R1 = C_16 / C_p` runs from `4.0196` to `4.6545`; at the record's point `R1 = 4.619215425`
  (WORD-COST-1's `4.6192`).
- **The excess per decay** (floor 3, `a_lim` over the frame ladder) at 54 `(K, p, kappa)` points runs from `-0.01673` to `+0.00363`;
  the operator form agrees with the carrier form within `8.81e-12` against bounds of order `3e-7`, and the dilated form with it.
  Floor 2's unit `X` is R1's above.
- **Campaign 131:** the width ramp (i) moves `|Gamma_1|` to `0.1262` (`eta = 0.1`) and `0.1528` (`eta = 0.5`); the turned axis (ii)
  holds it in `0.1152` to `0.1221`; the plane's speed (iii) in `0.1143` to `0.1162`. In every case the other two classes stay at most
  `4.59e-13`, so rank one on three copies holds, as section 8's hand reading staked for (i) and (ii).

## Section 10, the branches, read once

| branch | condition | read |
|---|---|---|
| NOT-READ | a tier needed by R1, R2, G9 or section 8 not certified bit for bit | does not fire: WC (amendments 1 and 2, (a)), TS (outcome (d) excluded by `TS_NOT_D.md`, amendment 7), lane R (amendments 5 and 6, (a)); G9 on the referee |
| SPLIT | G0 (ii) red for exactly one inline copy | does not fire: G0 (ii) green for every copy |
| FAULT | any gate red, or a plant failing | does not fire: G0 to G9 green; P1 to P3 and P5 to P10 land on the referee (`REFEREE_GATES.md`), P4 on lane R (SPEC_S1X amendment 4); A5-P1 refused on every host, A5-P2 stops the TS host before any row |
| CLASS-BROKEN | R1 fails at a grid point, or R2 (i) or (ii) fires | does not fire: R1 holds at 18 of 18; R2 fires neither at 18 of 18 |
| **ONE** | all gates green, R1 at every point, R2 neither | **fires** |

The prediction of section 11 was "NOT-READ until the tiers of section 5 are certified, then ONE": met. Its count for R2 at the larger
`chi` (48 to 96 modes at the edge, from the reviewer's probe off the grid) reads 0 on the grid's own HELD108 modes at 75 and 90
degrees.

## The record

- **Order of the read** (amendment 5, item 6): lane R (`08204c7e`), the letters bound (`52bd1e2b`, `26b41ce6`), WC kind 0
  (`fadc5bf9`), WC operator (`9c461d56`), lane R 131 (ii) (`90931bb1`), TS (`201b67f0`). Each tier's output was committed before
  the next tier's first staked call.
- **Stops before any row:** the WC kind 0 pass's first attempt stopped after 62 sessions on a record file missing from the host's
  export (`NODES_READ1_RUN.txt`); no row printed and no tier file written; the export was completed and the pass read once.
- **Call logs** are outside git (`/home/emoore/CIRISHolon/.claude/oneread_tier_<t>_logs/`), each log's sha256 and call count in its
  tier's json, a manifest of the gzipped files beside it. On TS, three of the G3 ladder sessions share their names with section 8
  sessions, whose logs were written over theirs; the three logs' sha256 and counts stand in `tier_ts.json`, and the host regenerates
  them from the certified kernel.
- **TS's letter is (c), written on a void plant, pending a ruling.** SPEC_TS's device plant TP17 moved `TAB_EXP4[45]`, which is
  row 18's low word (ulp `7.7e-33`), so it reaches no returned bit and cannot convict (`kernel/ts-build`, `TS_RESULTS.md`). The lead
  session puts its replacement to the research lead; TS's letter is read again once TSG7's passes are in. Under amendment 7 the
  letter moves no row of ONE-READ-1.
- **The first frame owes** which `(chi, e)`, `delta`, `a` and `K` it gives: campaign 117.

## The order of TS's read

Amendment 7 was frozen on main at 10:01 on 2026-12-09. It says TS's rows are read once a binding, `one_read1/TS_NOT_D.md`, shows on
the record that TS cannot be "not certified", and the branches once no tier can be. The lead session's messages about it reached the
tiers line late. So TS's staked read (11:22, `201b67f0`) and the branch read (`c365fa37`) were made under amendment 5's older rule
instead: TS's letter (c) was committed (`ee333f04`) and bound (`26b41ce6`) before the read, but amendment 7's binding was not yet
written. No row was read twice.

The lead session ruled (`ONE_READ1_RULING_ORDER.md`, `dba4015c`, committed alone): no reread; complete amendment 7's checks now,
and the reads count only if every check comes out as required. They did:
- TSG6's XR4 and XG4, read again on TS's kernel `06805289…` (`09a0f1d7` on `kernel/ts-build`): XK0, XR4, XG4 and XK5 GREEN, every
  earlier pin byte-identical. The first XK0 had read RED through L1's speed line alone.
- The binding `TS_NOT_D.md` and its check (`7b3a717d`, committed alone): 32 lines of `TS_RESULTS.md` at `09a0f1d7`, the kernel
  `06805289…` and the referee `57521ac9…`. The check passes on the bound commit.
- The five plants (`a26590d8`): A7-P1a (TP20 absent at `d21e1c04`), A7-P1b (a TSG3 RED line), A7-P1c (TSG5 changed to RED), A7-P1d
  (TP7 changed to missed) and A7-P2 (the kernel `7a6214de…` at `dbb02888`) each make the check exit 1 and name what it planted.
- TSGH on ONE-READ-1's TS host is green (`m = 1,048,562` refused, `1,048,561` admitted), its plant TP29 turns it red, and A5-P1 is
  refused (exit 4).

Every check came out as required, so TS's rows at `201b67f0` and the branch read stand as read. Every line the binding
holds existed before the read except TSG6's XK0, read again after it; XK0 is a step 3 gate on the kernel and touches no point of
ONE-READ-1.

**Read again in order (2026-12-09, `one_read1/TS_REREAD.md`).** With the binding's check passing first, TS's rows were
read twice more on kernel `06805289`. The first of the two, under the first read's lead word, is byte-identical to the
read above; the second, under a lead word naming amendment 7, equals it but for that line. 98 sessions, 8,110 calls, 0
differing; 12 of 12 rows pass. TS's rows and branch ONE stand on a read made in amendment 7's order.
