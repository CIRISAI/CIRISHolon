# Review ledger, area SCENE_AND_REST (2026-12-09)

Every review in this area and the fate of each of its items. The area: every review under
`conformance/scene/`, `conformance/crystal/`, `conformance/water_observatory/`,
`conformance/replace1/`, `Audit/PREREVIEW.md`, and every review elsewhere in the repository
outside `conformance/{omega,unify,rank,baryo}/`, `engine/kernel/`, `papers/` and `standard/`.
Read at `1589a890` (`origin/main` when the pass began) in the worktree `harden/ledger-scene`. The 177 unmerged
branches were searched (`git diff --name-only origin/main...<branch>`): none carries a review
in this area that main lacks. Reviews kept in their own files (28 `*_REVIEW.md` and
`PREREVIEW.md`) and review sections inside stakes, amendments and results (gravity re-reviews,
the Q-SEAM amendments, `ATOMWORLD.md`, `INTEGRATION_FRAME.md`, `INTERFACE.md`, the frame
review in `MISFITS.md`, and others) each get rows.

Every row's evidence was read in the text, not taken from a commit message. The 229 quoted
evidence strings of the APPLIED and MOOT rows were checked against `1589a890`: 217 matched
by script in their file and line window, and the other 12 (quotes across wrapped comment lines
or with ellipses) were found by hand. `origin/main` moved to `f533b05b` during the pass; no file
in this area changed between the two.

Statuses: APPLIED (the reviewed document or its successor carries the fix, cited); MOOT (the
thing reviewed was superseded or the campaign closed, cited); OPEN, FIXED NOW (fixed in this
pass, commit cited; the row keeps what it read before the fix after "Was:"); OPEN, NEEDS AN
AMENDMENT (frozen document; content below); OPEN, NEEDS A RUN (the run and what it reads);
OPEN, THE LEAD'S (the question, exactly).

## Count

Reviews (and review sections) with items: **55**. Items: **659**.

| status | items |
|---|---|
| APPLIED | 489 |
| MOOT | 50 |
| OPEN, FIXED NOW | 21 |
| OPEN, NEEDS AN AMENDMENT | 2 |
| OPEN, NEEDS A RUN | 34 |
| OPEN, THE LEAD'S | 63 |
| **all items** | **659** |

### By review

| review | items | APPLIED | MOOT | FIXED NOW | AMENDMENT | RUN | LEAD'S |
|---|---|---|---|---|---|---|---|
| `conformance/scene/APPEARANCE0_REVIEW.md` | 12 | 12 | 0 | 0 | 0 | 0 | 0 |
| `conformance/scene/BUILDGEN1_REVIEW.md` | 16 | 16 | 0 | 0 | 0 | 0 | 0 |
| `conformance/scene/BUILDGEN2_REVIEW.md` | 13 | 10 | 1 | 1 | 0 | 1 | 0 |
| `conformance/scene/CONNECT0_REVIEW.md` | 13 | 13 | 0 | 0 | 0 | 0 | 0 |
| `conformance/scene/DEVICEGEN1_REVIEW.md` | 13 | 11 | 0 | 0 | 0 | 2 | 0 |
| `conformance/scene/DEVICEGEN1A_REVIEW.md` | 16 | 0 | 0 | 0 | 0 | 0 | 16 |
| `conformance/scene/DEVICES0_REVIEW.md` | 9 | 9 | 0 | 0 | 0 | 0 | 0 |
| `conformance/scene/GRID1A_REVIEW.md` | 13 | 13 | 0 | 0 | 0 | 0 | 0 |
| `conformance/scene/GRID1_REVIEW.md` | 21 | 14 | 2 | 5 | 0 | 0 | 0 |
| `conformance/scene/HOUSEGEN1_REVIEW.md` | 14 | 13 | 0 | 1 | 0 | 0 | 0 |
| `conformance/scene/HOUSEGEN2_REVIEW.md` | 13 | 11 | 0 | 1 | 1 | 0 | 0 |
| `conformance/scene/HOUSEHOLD0_REVIEW.md` | 17 | 16 | 0 | 0 | 0 | 1 | 0 |
| `conformance/scene/HOUSEHOLD0_DE_REVIEW.md` | 11 | 11 | 0 | 0 | 0 | 0 | 0 |
| `conformance/scene/MESH0_REVIEW.md` | 23 | 17 | 1 | 1 | 0 | 4 | 0 |
| `conformance/scene/NEXT_REFERENCES_REVIEW.md` | 18 | 10 | 6 | 0 | 0 | 2 | 0 |
| `conformance/scene/PRESENCE0_REVIEW.md` | 13 | 13 | 0 | 0 | 0 | 0 | 0 |
| `conformance/scene/PRESENCEGEN1_REVIEW.md` | 14 | 12 | 0 | 1 | 0 | 1 | 0 |
| `conformance/scene/PRESENCEGEN2_REVIEW.md` | 20 | 16 | 0 | 0 | 0 | 3 | 1 |
| `conformance/scene/REGION0_REVIEW.md` | 10 | 10 | 0 | 0 | 0 | 0 | 0 |
| `conformance/scene/STREETREF1_REVIEW.md` | 21 | 2 | 17 | 1 | 0 | 1 | 0 |
| `conformance/scene/TIES0_REVIEW.md` | 20 | 19 | 0 | 1 | 0 | 0 | 0 |
| `conformance/scene/TIES1_REVIEW.md` | 10 | 9 | 0 | 1 | 0 | 0 | 0 |
| `conformance/scene/UNEVEN0_REVIEW.md` | 10 | 10 | 0 | 0 | 0 | 0 | 0 |
| `conformance/crystal/ANOMALY1_REVIEW.md` | 15 | 7 | 2 | 1 | 1 | 1 | 3 |
| `conformance/crystal/KINK0_ANOMALY0_REVIEW.md` | 37 | 28 | 5 | 1 | 0 | 3 | 0 |
| `conformance/crystal/VACUUM_GAP1_REVIEW.md` | 45 | 44 | 1 | 0 | 0 | 0 | 0 |
| `conformance/replace1/TIER_TREND0_REVIEW.md` | 12 | 1 | 7 | 1 | 0 | 1 | 2 |
| `conformance/water_observatory/SEAM_NS0_REVIEW.md` | 18 | 3 | 8 | 0 | 0 | 7 | 0 |
| `conformance/water_observatory/FIELD3_RESULTS.md` | 11 | 10 | 0 | 0 | 0 | 0 | 1 |
| `conformance/water_observatory/COMPARE0_RESULTS.md` | 4 | 3 | 0 | 0 | 0 | 1 | 0 |
| `conformance/water_observatory/liquid2/DRIFT_NOTE.md` | 5 | 5 | 0 | 0 | 0 | 0 | 0 |
| `conformance/water_observatory/WORKBENCH_FSD.md` | 11 | 7 | 0 | 0 | 0 | 1 | 3 |
| `Audit/PREREVIEW.md` | 11 | 9 | 0 | 0 | 0 | 1 | 1 |
| `conformance/gravity/CLOSURE3_RESULTS.md` | 2 | 2 | 0 | 0 | 0 | 0 | 0 |
| `conformance/gravity/EINSTEIN_ADM1_RESULTS.md` | 3 | 3 | 0 | 0 | 0 | 0 | 0 |
| `conformance/gravity/PUNCTURED_TORUS_RESULTS.md` | 4 | 3 | 0 | 1 | 0 | 0 | 0 |
| `conformance/gravity/WILSON2_RESULTS.md` | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| `conformance/gravity/MISFITS.md` | 12 | 8 | 0 | 1 | 0 | 0 | 3 |
| `conformance/gravity/BRIDGE0_RESULTS.md` | 5 | 5 | 0 | 0 | 0 | 0 | 0 |
| `conformance/gravity/BRIDGE2_RESULTS.md` | 2 | 2 | 0 | 0 | 0 | 0 | 0 |
| `conformance/gravity/GRAVITY_BRIDGE5_PREREG.md,` | 5 | 4 | 0 | 1 | 0 | 0 | 0 |
| `engine/Q_SEAM_PREREG.md` | 15 | 11 | 0 | 1 | 0 | 3 | 0 |
| `engine/Q7_SEAM_PREREG.md` | 6 | 6 | 0 | 0 | 0 | 0 | 0 |
| `engine/Q7B_SEAM_PREREG.md` | 6 | 5 | 0 | 1 | 0 | 0 | 0 |
| `engine/ATOMWORLD.md` | 7 | 6 | 0 | 0 | 0 | 1 | 0 |
| `engine/INTEGRATION_FRAME.md` | 4 | 4 | 0 | 0 | 0 | 0 | 0 |
| `engine/CURVATURE_BRIDGE.md` | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| `engine/SCAFFOLD.md` | 8 | 8 | 0 | 0 | 0 | 0 | 0 |
| `engine/crates/holon-campaign/RATCHET_2026-11-23.md` | 6 | 5 | 0 | 0 | 0 | 0 | 1 |
| `conformance/reasoning/FOLD_THEORY.md` | 3 | 3 | 0 | 0 | 0 | 0 | 0 |
| `INTERFACE.md` | 18 | 13 | 0 | 0 | 0 | 0 | 5 |
| `conformance/selector/SELECTOR6_RESULTS.md` | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| `conformance/BENCHMARKS.md` | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| `OMEGA_LADDER.md` | 9 | 4 | 0 | 0 | 0 | 0 | 5 |
| `engine/DESCRIPTOR_CHAIN.md` | 31 | 9 | 0 | 0 | 0 | 0 | 22 |

## Rows, by review

### conformance/scene/APPEARANCE0_REVIEW.md
Reviewed: `APPEARANCE0_PREREG_DRAFT.md`; successor(s): `APPEARANCE0_PREREG.md` (frozen), `APPEARANCE0_RESULTS.md`, `appearance0/`; campaign state: frozen and read (`APPEARANCE0_PREREG.md:3` "Frozen 2026-11-12"; results in `APPEARANCE0_RESULTS.md`)

The reviewer did not number its items; they are numbered here in order (R1 to R6 must-fix, R7 to R12 should-fix). They are not the stakes R1 to R3 of the prereg.

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | Places had no coordinates, so the cell could be chosen after the read, and three allowed sets (Yakutsk, Sydney, Phoenix) were too tight. | APPLIED | `conformance/scene/APPEARANCE0_PREREG.md:99-117` "r = floor((90 − lat) / 0.125)... a cell of class 0 is a miss"; Yakutsk "Dfc, Dfd, Dwc, Dwd", Sydney "Cfa, Cfb", Phoenix "BWh, BSh" |
| R2 | R1 cannot see a one-cell shift or a wrong legend offset; require the raster's size and corner to nest 15 by 15 pixels and the legend to hold 30 codes with 5 named symbols. | APPLIED | `APPEARANCE0_PREREG.md:53-57` "43,200 by 21,600 with its upper-left corner at (−180, 90)... code 1 is Af, 4 is BWh, 15 is Cfb, 29 is ET and 30 is EF" |
| R3 | R2's lower edge sat on a plausible outcome if Antarctica is masked; count north of 60°S and add a legend-free north-against-south stake. | APPLIED | `APPEARANCE0_PREREG.md:119-123` "R2 (land), north of 60°S"; "R3 (north and south are not swapped)" |
| R4 | A coastal cell with 1 land pixel in 225 carried a class at full share; add a classed-pixel-count grid and say a class is not land. | APPLIED | `APPEARANCE0_PREREG.md:71-72` "`koppen_1991_2020_cell_classed.bin.gz`"; `:75-77` "class not 0 does not mean land" |
| R5 | The coarser-raster fallback left a choice open after the read; delete it, branch (e) if the 1 km raster cannot be decoded. | APPLIED | `APPEARANCE0_PREREG.md:58-59` "There is no coarser fallback" |
| R6 | `holds_no_real_feature` was asserted without the twin's word; cite the twin's lead. | APPLIED | `APPEARANCE0_PREREG.md:77-80` "the twin's lead asked for it in this form on 2026-11-12" |
| R7 | Give the full md5 and the record's January 2026 correction. | APPLIED | `APPEARANCE0_PREREG.md:16` "md5 `7fc2f5a15d4f5fe0ce59c9a9b502aa09`"; `:28-30` "updated in January 2026 to correct a calculation error" |
| R8 | S1 was vacuous ("under half"); make it "under 0.8" with bars marked as priors. | APPLIED | `APPEARANCE0_PREREG.md:124-128` "under 0.8... The two bars are priors, not measurements" |
| R9 | Put the period in the file names. | APPLIED | `APPEARANCE0_PREREG.md:67` "`koppen_1991_2020_cell.bin.gz`" |
| R10 | Deterministic gzip and both digests. | APPLIED | `APPEARANCE0_PREREG.md:65` "gzipped with no time stamp or name"; `:75` "sha256 of each grid packed and unpacked" |
| R11 | Widen branches (e) and (r). | APPLIED | `APPEARANCE0_PREREG.md:150-154` |
| R12 | State the limits. | APPLIED | `APPEARANCE0_PREREG.md:133-144` "What would make this vacuous" |

### conformance/scene/BUILDGEN1_REVIEW.md
Reviewed: `BUILDGEN1_PREREG_DRAFT.md`; successor(s): `BUILDGEN1_PREREG.md` (frozen), `BUILDGEN1_RESULTS.md`, `buildgen1/`; campaign state: closed, branch (k), nothing ships (`BUILDGEN1_RESULTS.md:8` "Branch (k): the generator is killed on D1 and D3")

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The copula over (electricity, total) can emit total below electricity's 3.412 kBtu/kWh, and fuel drawn after the copula was independent of energy; carry electricity and NON-electric energy, draw fuel first, marginals by fuel group. | APPLIED | `BUILDGEN1_PREREG.md:71` fuel at step 3 before the copula; `:76-82` "the positive part of NON-electric energy... by type, zone and fuel group... Total energy is 3.412 thousand Btu per kWh times electricity, plus non-electric" |
| 2 | Not-applicable must be structural by type, and storeys is not ordinal (split-level code, houses only). | APPLIED | `BUILDGEN1_PREREG.md:47` "houses alone... 'split-level' is a separate flag"; `:72-76` "`not_applicable` by type" |
| 3 | The tie convention and estimator were unstated and the obvious one fails D1 on banded attributes; use mid-rank Spearman with latent correlations fitted so GENERATED Spearman equals FIT's. | APPLIED | `BUILDGEN1_PREREG.md:93-96` "weighted mid-ranks... fitted pairwise by bisection so that the GENERATED mid-rank Spearman equals FIT's" |
| 4 | The rival lost on type alone; make it the generator with the identity matrix and no era. | APPLIED | `BUILDGEN1_PREREG.md:161-162` "the shipped generator with the identity matrix and with era removed from the chain" |
| 5 | Pooled D1 can pass with wrong within-type structure; add within detached houses and within apartments in 5+ buildings. | APPLIED | `BUILDGEN1_PREREG.md:143-144` "D1b: 10 pairs within detached houses and 6 within apartments in buildings of 5 or more" |
| 6 | D2 and D3 were reproduction checks; relabel and add stakes on quantities carried only by the dependence. | APPLIED | `BUILDGEN1_PREREG.md:147-160` D2′, D2″, D3 over JOINT cells; `:176-177` "Printed as reproduction, no verdict" |
| 7 | Thin cells had no rule and tunable choices were left to after the FIT read; fix eras, neighbour zones, floors, drop order, area column, knots and the normal in the freeze. | APPLIED | `BUILDGEN1_PREREG.md:41-61` "Choices fixed here, from the codebook alone" |
| 8 | The scored population and the bar's error terms were unstated. | APPLIED | `BUILDGEN1_PREREG.md:130-134` "under 20 seeds from its own zone and urban type... 2 jackknife standard errors... A cell needs 400 SCORE records" |
| 9 | The branch list had a hole and a contradiction; use a five-branch list, first match. | APPLIED | `BUILDGEN1_PREREG.md:193-206` "The first that matches fires" (e), (k), (r), (c), (a) |
| 10 | "Known before the read" was inaccurate: housing and urban type were already read on both halves. | APPLIED | `BUILDGEN1_PREREG.md:31-34` "Read before, on both halves: housing type and urban type" |
| S1 | Redefine the tail stake so it can resolve (top 5 % of both, within detached, as a ratio). | APPLIED | `BUILDGEN1_PREREG.md:166-170` "S5 (the tail), within detached houses... the survey's over the generator's" |
| S2 | Run the gate in a separate process on FIT rows alone. | APPLIED | `BUILDGEN1_PREREG.md:136-139` "in a separate process... FIT rows alone"; `BUILDGEN1_RESULTS.md:10` "The gate passed on the fitting states" |
| S3 | The normal as a committed integer table. | APPLIED | `BUILDGEN1_PREREG.md:58-60` "a committed table of 1,025 knots"; `engine/crates/holon-scene/src/buildings.rs:10` `NORMAL_Q16` |
| N1 | Cap knots at the 1st and 99th percentiles. | APPLIED | `BUILDGEN1_PREREG.md:56-57` "33 quantile knots from the 1st to the 99th percentile" |
| N2 | Call the energy "billed and modelled", not metered. | APPLIED | `BUILDGEN1_PREREG.md:1` "billed and modelled energy"; `:185` |
| R1 | The reviewer's table of dependences worth staking (energy per area by vintage; electric heat by zone and era; energy by fuel; wall by zone and era; type by urban type). | APPLIED | `BUILDGEN1_PREREG.md:151-152` D2″ (energy per area, newest over oldest); `:148-149` D2′ by fuel group; `:156-158` D3 fuel by zone, fuel by era, type by urban type; `:171-175` S6 era in the wall table (wall by zone is printed, `:176-177`) |

### conformance/scene/BUILDGEN2_REVIEW.md
Reviewed: `BUILDGEN2_PREREG_DRAFT.md`; successor(s): `REGIONNORM1_PREREG.md` (frozen; takes findings 1, 2, 5, 10, 11), `REGIONNORM1_RESULTS.md`, `BUILDGEN2_PREREG_DRAFT_2.md` (NOT frozen); campaign state: draft, its review owed (`BUILDGEN2_PREREG_DRAFT_2.md:3` "NOT FROZEN... a fresh review is owed before any freeze")

The should-fix items are numbered 8 to 12 in order. That matches the review's own cross-reference "finding 1, 2, 5, 10, 11" (`BUILDGEN2_REVIEW.md:34-35`), where 10 and 11 are the pooling item and the regional-norms item.

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | L1 was biased toward the bigger pool (35 % "division nearer" under a pure null); equalise pools in donor states and households. | APPLIED | `REGIONNORM1_PREREG.md:49-53` "Equal pools... m is the smaller count of donor states and h the smallest count of FIT households"; P-NULL `:59-60` |
| 2 | L2's "2 times the resampling floor" could not see a D3-kill-sized difference; replace with a permutation test of state labels within the division. | APPLIED | `REGIONNORM1_PREREG.md:84-91` "against 999 permutations of state labels among the division's FIT households" |
| 3 | At a floor of 100, "keyed by state" is mostly nominal; give drop order, floors by table, and a report of households served at each level. | APPLIED | `BUILDGEN2_PREREG_DRAFT_2.md:22-26` "No hard floor of 100... A state's table is a BLEND"; `:77-78` "The level a field reports: the weight of the state's own households"; `:161` "the weights by table" (in an unfrozen draft) |
| 4 | D3's "fuel by STATE" bar sat at a perfect model's noise floor. | APPLIED | `BUILDGEN2_PREREG_DRAFT_2.md:126-128` "EXCESS... MINUS the mean distance that 200 samples... show"; P-D3-NULL `:114-116` |
| 5 | L1 and L2 used SCORE households and then changed the generator SCORE scores; compute them first on FIT alone. | APPLIED | `REGIONNORM1_PREREG.md:27-29` "Only FIT households... The other half is not parsed"; `BUILDGEN2_PREREG_DRAFT_2.md:27-29` "`k` is chosen on FIT alone" |
| 6 | The Student copula as drafted (refit matrices per candidate; near-foregone tail stake; untested symmetric tails; clip of the integer tables). | MOOT | `BUILDGEN2_PREREG_DRAFT_2.md:33-35` "The copula stays normal. The Student copula is not attempted here" |
| 7 | The shipped key cannot hold a state; add new functions beside the old, a lookup returning "absent", and pin the old by a digest test. | APPLIED | `BUILDGEN2_PREREG_DRAFT_2.md:39-40`, `:85-90` "`Tables2::find` returning `None` for an absent row"; P-OLD `:100-101`; `engine/crates/holon-scene/src/buildings.rs:391` "BUILDGEN-2's P-OLD"; `engine/crates/holon-scene/src/keyed.rs:95` |
| 8 | D1 to D3 on random halves of the same states are split-half checks of form, not prediction. | APPLIED | `BUILDGEN2_PREREG_DRAFT_2.md:134` "a check of form on a random half"; `:173-174` |
| 9 | The split must name its hash and column (`DOEID`). | APPLIED | `BUILDGEN2_PREREG_DRAFT_2.md:51-53` "SHA-256 hash... of `DOEID:20261113`"; `REGIONNORM1_PREREG.md:27-28` |
| 10 | States alone in a pool, or spanning zones, need a rule. | APPLIED | `REGIONNORM1_PREREG.md:42` "the zone holding most of its weighted FIT households"; `:52-53` "fewer than 2 donors in either pool is not scored... and is listed"; `BUILDGEN2_PREREG_DRAFT_2.md:159-160`, `:168-170` |
| 11 | Say what "regional norms" can honestly mean (a division proxies climate, gas grid, prices, age), with a degree-day rival and a data-driven grouping fixed before the read. | APPLIED | `REGIONNORM1_PREREG.md:12-15` "A result here names a better KEY, not a cause"; L1b `:82-83` "degree-day neighbours"; `:99-101` average-linkage clustering |
| 12 | The twin holds neither the survey's zone nor its urban type. | OPEN, FIXED NOW | `0b118dd3` adds the line to "What would make this vacuous" of `conformance/scene/BUILDGEN2_PREREG_DRAFT_2.md`. Was: Draft 2 drops the zone (`BUILDGEN2_PREREG_DRAFT_2.md:30-32`) but keys on urban type (`:31`, `:60`) and nowhere says the twin cannot supply it. Fix below. |
| V | Verdict: do not freeze as is; a revision owes these fixes. | OPEN, NEEDS A RUN | The revision exists (draft 2) but its adversarial review was stopped before it reported (`BUILDGEN2_PREREG_DRAFT_2.md:3`). Run owed: one fresh adversarial review of `BUILDGEN2_PREREG_DRAFT_2.md`, fixes applied in one pass, then freeze. |

### conformance/scene/CONNECT0_REVIEW.md
Reviewed: `CONNECT0_PREREG_DRAFT.md`; successor(s): `CONNECT0_PREREG.md` (frozen), `CONNECT0A_AMENDMENT.md`, `CONNECT0B_AMENDMENT.md`, `CONNECT0_RESULTS.md`; campaign state: frozen and read (`CONNECT0_PREREG.md:3`; results `CONNECT0_RESULTS.md`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| F1 | S2 was vacuous given DEVICES-0's 72.8/14.6/7.1; make it a reproduction and add a stake in doubt (is the gap one number across states?). | APPLIED | `CONNECT0_PREREG.md:146-151` "S2... a reproduction, expected met"; "S2b (is the gap one number?)" |
| F2 | K1 was defined two ways for the ACS, and the ACS fixed line is narrower than K4's; fix definitions by line. | APPLIED | `CONNECT0_PREREG.md:16-21` K1 to K4 with satellite/fixed wireless placed; `:97-98` "K1 = lines (002 + 012) over 001... K2 = line 007 over 001" |
| F3 | The ACS had no real-data check and its licence gate was known to find no sentence; add R3 identities, name the summary-file route, use the house's standing ACS wording. | APPLIED | `CONNECT0_PREREG.md:138-139` R3 "EXACT"; `:48-53` "table-based summary file at `www2.census.gov`... 'no licence text attached; the Bureau asks to be cited as the source'" |
| F4 | ITU K3 and K4 had no check and the K4 id was unread; branch per indicator with a unit-and-range gate on K4. | APPLIED | `CONNECT0_PREREG.md:174-182` per-unit branches; P-K4 `:112-113`; `:30-31` "which is read at the header step" |
| F5 | S1 is probably one source read twice and "3 points" had no basis; put a same-source outcome first. | APPLIED | `CONNECT0_PREREG.md:140-145` "*Same source:* at least 80 % within `0.1`... (a bar that is a guess)" |
| F6 | R2 could not see a near misparse; select by label, print neighbours, add R2b between the two Eurostat tables. | APPLIED | `CONNECT0_PREREG.md:79-83` selection by label; `:132-133` "The value under each neighbouring selection is printed"; `:135-137` R2b |
| F7 | S3 was undefined when years differ and may be one source; name one year. | APPLIED | `CONNECT0_PREREG.md:152-154` "S3 (ITU against the ACS, United States, the ACS's year)... *Same source* if under `0.1` apart" |
| F8 | Licence placement: ITU-derived differences belong in the ITU file under its licence. | APPLIED | `CONNECT0_PREREG.md:33-42` "The derived table is its OWN file under that licence... Per-country differences in S1 and S3... live in this file" |
| S1 | Cap R1's "later edition" at 2 points, anchored on the three values away from the ceiling. | APPLIED | `CONNECT0_PREREG.md:126-129` "Central African Rep., Mozambique and India among them... each mover is within `2` points" |
| S2 | Carry breaks in series as segments. | APPLIED | `CONNECT0_PREREG.md:93-95` "A `series_segment` is incremented at each break flag" |
| S3 | State the units of branching. | APPLIED | `CONNECT0_PREREG.md:27-28` "There are 6 units, each with its own branch" |
| S4 | List the scout's unread items for confirmation at the header step. | APPLIED | `CONNECT0_PREREG.md:72-75` "To confirm at the header step and not assumed" |
| S5 | A rule for what MESH-0 may take. | APPLIED | `CONNECT0_PREREG.md:158-163` "What MESH-0 may take from this" |

### conformance/scene/DEVICEGEN1_REVIEW.md
Reviewed: `DEVICEGEN1_PREREG_DRAFT.md`; successor(s): `DEVICEGEN1_PREREG.md` (frozen), `devicegen1/BEFORE_THE_PARSE.md`, `DEVICEGEN1_RESULTS.md` (including its section "Reproduction checks (verdicts on the TABLE, as the review said)"); campaign state: closed, branch (a) (`DEVICEGEN1_RESULTS.md:1` "Branch (a): the generator ships with its cells")

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The latent class had more parameters (14) than its 12-cell table has free numbers (11) and was fitted to its own stake; draw one of the 12 cells from observed frequencies. | APPLIED | `DEVICEGEN1_PREREG.md:23-27` "one cell of: connection... drawn from the survey's weighted frequencies in parts per million" |
| 2 | The combined "on all day and can host" flag asserted what no reading supports; return the two facts apart. | APPLIED | `DEVICEGEN1_PREREG.md:37-40` "`gateway`: declared present... `can_host` unknown; `desktop`: `can_host` declared, `on_all_day` unknown... No combined flag"; `DEVICEGEN1_RESULTS.md:78-79` |
| 3 | No stake could come out both ways and the rival had no building input; make the stakes reproduction checks, labelled so, and stake a FAIR rival given size, building and composition. | APPLIED | `DEVICEGEN1_PREREG.md:59-76` "R1 to R5 (reproduction checks, labelled so...)"; S7 rival "given pooled household size, building and who lives there" |
| A1a | Pooled over 9,000 households the carrier tests the table; print the table's no-draw expectation beside each generated value. | OPEN, NEEDS A RUN | Frozen at `DEVICEGEN1_PREREG.md:50-51`, then not done: `DEVICEGEN1_RESULTS.md:91-92` "the table's expectation 'with no draw' is not computed; the 20-seed mean is what stands beside the survey" (also `devicegen1/BEFORE_THE_PARSE.md:34-37`). Run owed: with the 2020 file fetched again by its digest, compute for each kind by pooled size the weighted expectation of the shipped tables over SCORE households (an exact enumeration over cell × histogram, the consistency step enumerated), printed beside the 20-seed mean and the survey value. |
| A1b | What only the generator can fail is the chain; read how far device counts move if building is drawn apart from size. | APPLIED | `DEVICEGEN1_PREREG.md:77-81` S8; `DEVICEGEN1_RESULTS.md:44-50` "mean counts move by `−1.1 %`... `−2.0 %`" |
| A2 | Smartphones per person need 0, 1 or 2; laptops and tablets per household. | APPLIED | `DEVICEGEN1_PREREG.md:28` "smartphones per person: 0, 1 or 2"; `:29-32` laptops, tablets per household |
| A3 | Return phones by person group, and draw television hours and weekdays someone is home. | APPLIED | `DEVICEGEN1_PREREG.md:35-39` "Television hours... weekdays someone is home... smartphones by group" |
| A4 | Put the year in each verdict's reason, with the known drift per kind. | APPLIED | `DEVICEGEN1_PREREG.md:40-41` "each reason carrying the year 2020 and the kind's change to 2024"; `engine/crates/holon-scene/src/devices.rs:204` "2020: ...by 2024 set-top boxes had fallen 40 %" |
| A5a | State what a household above the top code gets. | APPLIED | `DEVICEGEN1_PREREG.md:20-22` "drawn as the top code and the remaining persons added as adults 18 to 64, and the call says so" |
| A5b | Check the share of children and of people over 64 after the chain against the census. | OPEN, NEEDS A RUN | `DEVICEGEN1_RESULTS.md:56-59` "The census's national figures, from memory and NOT read... To be checked against the census before anything is keyed on age". Run owed: read the 2020 Census national shares under 18 and 65 and over from the Bureau's published table, cite it, and set them beside S9's 21.3 % and 20.9 % (generated) and 20.6 % and 21.6 % (survey). |
| A5c | A German household given US devices is outside the envelope. | APPLIED | `DEVICEGEN1_PREREG.md:17-18` "any other country returns `unresolved`, reason 'outside the country read'"; `DEVICEGEN1_RESULTS.md:85` |
| A6 | Run each held-out household under 20 seeds. | APPLIED | `DEVICEGEN1_PREREG.md:49` "Each SCORE household is generated under 20 seeds" |
| RES | The results' review-response section (R1 to R5 read as verdicts on the TABLE) answers item 3's relabelling. | APPLIED | `DEVICEGEN1_RESULTS.md:26-42` "Reproduction checks (verdicts on the TABLE, as the review said)": R1 not fully reproduced (32 of 45, 1 refused), R2 and R3 reproduced, R4 except one cell, R5 none refused. This answers the relabelling; it does not supply the no-draw expectation (A1a). |

### conformance/scene/DEVICEGEN1A_REVIEW.md
Reviewed: `DEVICEGEN1A_AMENDMENT_DRAFT.md`; successor(s): none (the draft was never revised; no other file names DEVICEGEN-1A); campaign state: draft, not frozen, refetch not approved by name (`DEVICEGEN1A_AMENDMENT_DRAFT.md:3-6` "Not frozen... That refetch has NOT been approved by name"). The problem it was written for is still open: `MESH0_RESULTS.md:203-211`.

Every item below is unapplied, because the draft was never revised. Each is a text fix to an unfrozen draft, given under "Fixes proposed". Row V is the question that decides whether the revision is made.

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The "gap" was redefined as the FIT-to-SCORE difference, so the candidate could not fail A1; DEVICEGEN-1's gap is two jackknife standard errors. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:70` "'gap' is the survey's FIT-to-SCORE difference as in DEVICEGEN-1" (DEVICEGEN-1's is jackknife: `DEVICEGEN1_PREREG.md:52`) |
| 2 | A1's bar is loose at sizes 3 to 5+; use 2·sqrt(se_FIT² + se_SCORE²) with no added constant and a neither zone at 4 of 5, and stake quantities the switch is not fitted to. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:72-74` "(its gap + `0.015`). Met: 5 of 5" |
| 3 | The switch ignores age, so an adult over 64 living alone has the same chance of none as a younger one; add the senior flag with fallbacks. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:49-51` "by pooled household size... and connection cell" |
| 4 | The per-person estimator was unstated and the obvious one is biased upward by truncating twice (+8 %, +23 %); use the zero-truncated fit, cap redraws, and plant it. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:52-54` "from FIT households that have at least one smartphone, redrawn until the household's total is at least 1" |
| 5 | The rival, fitted on holders and redrawn, has no household with none; fit it on all households with no redraw. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:81` "A rival has 3b's size band and no switch" |
| 6 | The branch list does the wrong thing (a rival killed on the mean blocks a good candidate; two branches each hold two outcomes); use a five-branch list. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:106-112`; the reviewer's own five-branch list is not recorded in the review, so the fix below writes one that removes the two named faults |
| 7 | P-STREAM cannot hold: steps 3 to 5 share one stream; replay the old step-3 picks on the main stream and draw the new ones from a named child stream clear of MESH-0's. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:45-46` "Its draws come from a child stream of the household's seed"; `:60-61` P-STREAM |
| 8 | A4 was vacuous (the have-nothing ratio does not depend on phones); stake the clustering of "no smartphone" with "no computer", and mobile-data-only households with no smartphone. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:79-80` |
| 9 | The key packing collides if a size band goes in the natural slot; new table ids for the switch and banded shares, old table untouched. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:46-47`; key function `engine/crates/holon-scene/src/devices.rs:24` |
| 10 | No gate, and the script loads SCORE with FIT; add a gate on FIT rows alone first. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. no G0 in `DEVICEGEN1A_AMENDMENT_DRAFT.md:70-88`; branch (e) `:103-104` names none |
| S1 | Bound the second read of SCORE ("reproduced on a half read twice", no third read). | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:92` says it is a second read, with no label on verdicts and no bar on a third |
| S2 | The person-level share IS bounded by the survey (one-person households are persons; per-household bounds); stake it. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:95-96` "The person-level share is printed and not scored; no person-level reference for 2020 is held" |
| S3 | Replace the unmeasured "0.050 or so" row. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:22`; the measured rows are in `tables/devices0_us/device_table.json` (smartphone `none` 0.0394, 0.0676, 0.0944 with `none_se` 0.0069, 0.0161, 0.0212 at 5, 6, 7+) and `MESH0_RESULTS.md:209-211` |
| S4 | Name the new entry point. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. `DEVICEGEN1A_AMENDMENT_DRAFT.md:46` "A new `reference` value"; the shipped signature has no reference argument: `engine/crates/holon-scene/src/devices.rs:196` `generate(seed, persons, building, in_country: bool)` |
| S5 | The verdict for "adults with no smartphone" stays `unresolved` with "2020, households" in its reason whatever the stakes read. | OPEN, THE LEAD'S | Turns on row V's question; the draft revision is written out in "Proposed text for an unfrozen draft: DEVICEGEN-1A" below. not in `DEVICEGEN1A_AMENDMENT_DRAFT.md:99-112` |
| V | Verdict: do not freeze as is; the draft is not yet revised. | OPEN, THE LEAD'S | Question: is DEVICEGEN-1A to be revised and run (it needs the 2020 microdata fetched again, which `DEVICEGEN1A_AMENDMENT_DRAFT.md:4-6` says was not approved by name), or is it closed with MESH-0's smartphone defect (`MESH0_RESULTS.md:203-211`) left as recorded? |

### conformance/scene/DEVICES0_REVIEW.md
Reviewed: `DEVICES0_PREREG_DRAFT.md`; successor(s): `DEVICES0_PREREG.md` (frozen), `devices0/BEFORE_THE_PARSE.md`, `DEVICES0_RESULTS.md`; campaign state: closed, branch (a) (commit `c6677a14`; `DEVICES0_RESULTS.md`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The budgets (5 %, from HOUSEHOLD-0) were below what the sample resolves, so the main stake was decided before the read; use 15 % on the count and 0.05 on the share with none, no state hold-out, and pool cells until the error is at most half the budget. | APPLIED | `DEVICES0_PREREG.md:57-58` "15 % of the reference's count... `0.05` in the share with none"; `:46-49` "relative standard error is at most half its budget... No state hold-out" |
| 2 | "On all day" is not what the delta needs; declare power state and can-host per kind, a gateway with fixed broadband, cellular-only as a third state. | APPLIED | `DEVICES0_PREREG.md:31-42` table "power state | can host a node"; "A household with cellular data only is a third state" |
| A1 | Per person is the wrong quantity; fit three rates (adult 18 to 64, over 64, child) and stake whether they predict the count at each size, leaving the top band out. | APPLIED | `DEVICES0_PREREG.md:71-75` S2; `:69-70` "households of 7 or more left out"; P-TOPCODE `:120` |
| A2 | The year comparison could not tell drift from a pandemic year and was foregone; fit on 2020 and score on 2024, with 2015 as a third point if comparable. | APPLIED | `DEVICES0_PREREG.md:76-79` S3; `:24-25`, `:80-82` S4 with 2015 |
| A3 | Urban type is settlement size, not density; housing type is the nearer stand-in. | APPLIED | `DEVICES0_PREREG.md:83-86` S5 by housing type, urban type printed; `:103` "urban type is settlement size" |
| A4 | Compute each difference inside each replicate. | APPLIED | `DEVICES0_PREREG.md:43-45` "Each estimate and each difference is computed inside each replicate" |
| A5 | Unknown outcomes missed: whether have-nots cluster, and whether counts are narrower or wider than a Poisson. | APPLIED | `DEVICES0_PREREG.md:90-93` S7; `:94-95` S8 |
| A6 | Also read weekdays someone is home and television hours. | APPLIED | `DEVICES0_PREREG.md:29`, `:88-89` |
| A7 | The twin's 2.25 and 1.0 are world figures; a verdict here is about the US. | APPLIED | `DEVICES0_PREREG.md:53-54` "Both are world figures in the twin; a verdict here is about the US" |

### conformance/scene/GRID1A_REVIEW.md
Reviewed: `GRID1A_AMENDMENT_DRAFT.md`; successor(s): `GRID1A_AMENDMENT.md` (frozen), `GRID1A_RESULTS.md`, `grid1a/`; campaign state: closed, branch (a) (`GRID1A_RESULTS.md:6` "Branch (a): version 4 is written")

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | Branch (e) did not cover the extractor's other stops, which fell to (a). | APPLIED | `GRID1A_AMENDMENT.md:119-123` "(no intensity column, another unit, a repeated row, an unknown area or grouping, an id collision, a missing column)... P-KEEP4 or P-ONELATEST fails on the real merge" |
| 2 | R2 did not say what an absent place or year counts as and could pass on 0 comparisons. | APPLIED | `GRID1A_AMENDMENT.md:84-87` "must be 700... counts against R2"; P-ABSENT `:72-73` |
| 3 | The same-file bar of 0.0005 sat on a rounding edge and its reason was false; use exact equality. | APPLIED | `GRID1A_AMENDMENT.md:88-90` "EXACT; the table stores the file's value unrounded" |
| 4 | A second `latest_for_place: true` row would break filters and leave 32 pointers stale. | APPLIED | `GRID1A_AMENDMENT.md:51` "no new row carries `latest_for_place: true`"; P-ONELATEST `:70-71` |
| 5 | On another edition a series would mix editions under one id pattern. | APPLIED | `GRID1A_AMENDMENT.md:45-50` suffixed ids `-e<first 8 hex digits>`; P-EDITION `:66-67` |
| 6 | The "Why" counts were wrong, and "withdrawn in GRID1_RESULTS.md" pointed at a correction not yet written. | APPLIED | `GRID1A_AMENDMENT.md:12-16` "111 of 224... 95... 16... 99"; the note now exists: `GRID1_RESULTS.md:73-80` |
| S1 | Split the factor-of-2 tripwire by `small_system`. | APPLIED | `GRID1A_AMENDMENT.md:93-96` "any of the 545 rows not flagged... more than 15 of the 155 flagged rows" |
| S2 | "Its latest year" is the file now read. | APPLIED | `GRID1A_AMENDMENT.md:41-42` "in the file now read" |
| S3 | Name a year-shift misread under vacuity, with plant P-SAME. | APPLIED | `GRID1A_AMENDMENT.md:106-107`; P-SAME `:74-75` |
| S4 | The edition string never depends on one header. | APPLIED | `GRID1A_AMENDMENT.md:47-49` "the server's stamp, or 'no stamp; fetched 2026-11-12', always with those 8 digits" |
| S5 | The merge appends only and P-KEEP4 compares the key set. | APPLIED | `GRID1A_AMENDMENT.md:55-57`; P-KEEP4 `:68-69` "the same set of keys" |
| N1 | On the same file R2 is a tautology unless the script changed; (m) is then the only real-data test. | APPLIED | `GRID1A_AMENDMENT.md:103-105`; `GRID1A_RESULTS.md:10-11` |
| N2 | A version-3 latest row that a later edition moves still carries `latest_for_place`; the sidecar's lists are where a consumer checks. | APPLIED | `GRID1A_AMENDMENT.md:108-110` |

### conformance/scene/GRID1_REVIEW.md
Reviewed: `GRID1_PREREG_DRAFT.md`, `tables/grid0/`; successor(s): `GRID1_PREREG.md` (frozen), `grid1/BEFORE_THE_PARSE.md`, `GRID1_RESULTS.md`, `tables/grid0/grid_table.json` and `sidecar.json` (now version 4); campaign state: closed, branch (a) (`GRID1_RESULTS.md:1` "Branch (a): merged as version 3")

The reviewer's Forecasts section (`GRID1_REVIEW.md:216-229`) holds predictions, not faults, and gets no row. Where the reviewer packed parts with different fates into one finding, the finding gets sub-rows (b).

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| F1 | Branch (a) merged a misread file and (e) could fire on a usable long file; reword (e), add a misread branch (r), and limit "later edition" to differences between 2 % and 10 %. | APPLIED | `GRID1_PREREG.md:153-155` "as a column or as a value of a variable"; "(r) Otherwise, R1 reads *misread*"; `:109-111` "each by under `10 %`... five or more differ by over `10 %`, or any by a factor of two" |
| F2 | S1 was confounded by method vintage and had a verdict-less 5 of 8; split into S1a (five 2025 rows, staked) and S1b (three 2023 rows, printed), define 3 of 5, and say what the kill changes. | APPLIED | `GRID1_PREREG.md:113-120` "S1a... Three of five: neither"; "scout's reports stop entering such rows"; "S1b, printed, no verdict" |
| F2b | "Met on 2024 only = the label was the edition, not a kill" was asked for and not written; that cell is undefined. | MOOT | The read landed in met on 2025, 5 of 5 (`GRID1_RESULTS.md:17-25`), so the undefined cell was never reached and the campaign is closed |
| F3 | S2 was selective; name one row per place, make US and France reproduction, add India, and define "lower" with a margin and a kill at two or more of five. | APPLIED | `GRID1_PREREG.md:121-132` "'Lower' means by more than `2 %` or `3 g`"; "Reproduction, labelled so: United States 2023... France 2025"; India 2023 `in-cea-fy2022-23-avg-incl-res`; "*Kill:* lower in two or more" |
| F3b | India against the file's 2022 AND 2023, both printed. | OPEN, FIXED NOW | `a9121f92`: India 2022 (706.6) printed beside 2023 in `conformance/scene/GRID1_RESULTS.md`, no verdict moves. Was: `GRID1_RESULTS.md:39` prints 2023 only (716 against 714.2). The file's 2022 value is in the table from the same digest: `tables/grid0/grid_table.json` row `ember-data-india-2022` = 706.638 |
| F4 | The merge rule marks nothing or everything and leaves duplicate B rows; use the exact `superseded_by` / `map_alternative` / `same_series_as` wording, state the meanings in the sidecar, and write a row for every place and year a stake reads. | APPLIED | `GRID1_PREREG.md:50-60`, `:67-68`, `:40` "one for each place and year a stake below reads"; `tables/grid0/sidecar.json` `added_fields` |
| F5 | Latest years are mixed on one map; define `file_latest_year`, `year_lag`, take 5 and 10 years back from it, compute S3 on lag 0, mark provisional years, plant P-EST, and extend P-GAP. | APPLIED | `GRID1_PREREG.md:34-39`, `:45-46`, P-GAP `:81-82`, P-EST `:83`, `:133-134` "the ratio... over rows at lag zero" |
| F5b | Note that the five-year row is 2020 and no rate is to be drawn from it without saying so. | MOOT | `file_latest_year` read 2024, so the five-year row is 2019, not 2020 (`GRID1_RESULTS.md:51-52`; `GRID1A_AMENDMENT.md:11-12` "2019 and 2014") |
| F6 | S3's "14 countries rated C" does not reproduce; state the count and list the countries by name. | APPLIED | `GRID1_PREREG.md:135-137` "the 12 countries that have only rows rated C (Australia, ... Sweden)" |
| F7 | "Not known: any value" overstates; list the 21 current-method values, the revisions, the scout's span and the stamp; extend R1 to 21 rows; print the earlier-method rows. | APPLIED | `GRID1_PREREG.md:23-28`; `:104-107` "21 rows"; `:112` "The seven rows of the earlier method are printed"; `:165` |
| F8 | R1 has undefined cells (1 to 3 differing, absent places, the denominator). | APPLIED | `GRID1_PREREG.md:101-102` "a difference is over the file's value. A place the file does not have counts against the stake"; `:108` "at most three differ; they are named" |
| F9 | The 5 % bar is against rounding for 1 to 3 g rows; use "5 % or 2 g, whichever is larger" (R1 "2 % or 1 g") and compare unrounded. | APPLIED | `GRID1_PREREG.md:114-115`, `:107`, `:101` "unrounded"; both printed `GRID1_RESULTS.md:19-25` |
| F10 | Names, codes and groupings unspecified and plants missing; read the distinct non-numeric values before the parse, freeze a name map, carry `iso3`, `place_as_published`, `grouping`, and add P-NAME, P-DUP, P-ID, P-UNITCHK, P-LONG. | APPLIED | `GRID1_PREREG.md:72-75`, `:43-45`, `:85-93`; `grid1/BEFORE_THE_PARSE.md:30-40` |
| F10b | Only geographic regions and EU-27 are offered to the map. | OPEN, FIXED NOW | `a9addd04`: `grouping` entry in `tables/grid0/sidecar.json` (geographic and EU-27 only to a map). Was: No such rule in `GRID1_PREREG.md`, `grid1/BEFORE_THE_PARSE.md:35-37` or `tables/grid0/sidecar.json`; the `grouping` field is written but nothing tells a consumer which groupings to draw |
| F11 | Kind and unit strings fork the existing kind; reuse the kind string, add `edition`, unit gCO2e/kWh with `original_unit`, and add `read: dataset` to the conventions. | APPLIED | `GRID1_PREREG.md:41-43` "The kind string of GRID-0's existing current-method Ember rows, unchanged; `edition`... `read: dataset`" |
| F11b | `read: dataset` is in the rows but not in the table's conventions. | OPEN, FIXED NOW | `890ea7e1`: `read: dataset` in the table's conventions; sidecar digest updated. Was: `tables/grid0/grid_table.json:7` "read": "page = ...; mirror = ...; summary = ..." has no `dataset` value, while 2,556 rows carry `read: dataset` |
| F12 | P-KEEP could not pass as written and P-SHARE's bar was loose; byte-identical version-2 fields on the real merge, subtotals excluded. | APPLIED | `GRID1_PREREG.md:91-92` P-KEEP "Run on the real merge too"; `:84` "subtotals are not summed"; `GRID1_RESULTS.md:62-63` |
| F13 | Keep B but carry `provisional` and `small_system` (under 1 TWh), report "covered at B" split by flag. | APPLIED | `GRID1_PREREG.md:45-47`; `GRID1_RESULTS.md:58-59` "50 are small systems... no row can be marked provisional" |
| F13b | `trust_reason` names the flag, and the sidecar states the dataset rows are a better read than the page rows though both are B. | OPEN, FIXED NOW | `16e58beb`: `trust_reason` names the flag on the 550 small-system dataset rows; the sidecar states the dataset rows are the better read at B. Was: the 2,556 dataset rows share one `trust_reason` with no flag named; no such statement in `tables/grid0/sidecar.json` |
| F14 | Licence and attribution: record any credit form verbatim and any carve-out, write an attribution block, mark each row's licence, reword the sidecar's `licences` line, and add a licence branch. | APPLIED | `GRID1_PREREG.md:61-68`, `:43`, `:153-154`; `grid1/BEFORE_THE_PARSE.md:10-13` "states no exception to the licence"; `tables/grid0/sidecar.json` `attribution`, `licences` |
| F14b | The reworded `licences` line now miscounts the rows it covers. | OPEN, FIXED NOW | `2b58a33d`: the licences line counts 2,556 rows. Was: `tables/grid0/sidecar.json:26` "The 700 rows with read = dataset"; version 4 holds 2,556 such rows (700 from GRID-1 and 1,856 from GRID-1A; `GRID1A_RESULTS.md:12-13`) |

### conformance/scene/HOUSEGEN1_REVIEW.md
Reviewed: `HOUSEGEN1_PREREG_DRAFT.md`; successor(s): `HOUSEGEN1_PREREG.md` (frozen), `housegen1/BEFORE_THE_PARSE.md`, `HOUSEGEN1_RESULTS.md`, `tables/housegen1/`; campaign state: closed, shipped with one certified verdict, S1 neither (`HOUSEGEN1_RESULTS.md:1`, `:9`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The truncating draw is biased (low by 7.8 % at 15, 4.1 % at 30, 2.1 % at 60 on a large-household row); keep a household of `r` with probability `r/s`, else merge. | APPLIED | `HOUSEGEN1_PREREG.md:29-32` "a household of `r` is kept with probability `r/s`... otherwise the `r` people join one earlier household"; P-BIAS `:107-108` |
| 2 | Borrowing a neighbour's row is worse than the class's own reading; use the own reading, `unresolved`, "read, not certified". | APPLIED | `HOUSEGEN1_PREREG.md:25` "Each class uses its OWN reading"; `:38` "'read, not certified'" |
| 3 | A random household count conflicts with the twin's apportioned one; settle with the twin before the freeze. | APPLIED | `HOUSEGEN1_PREREG.md:19-23` `expected_households`... "The twin calls once per tile and divides the households"; `:5-7` "confirmed by the lead... ('yes confirm')" |
| A1 | S1 composes the table against the held-out half and the draw against its own row; report apart, certify only if both pass. | APPLIED | `HOUSEGEN1_PREREG.md:64-67` "in two parts... A class is certified only if both parts certify" |
| A2 | 150 people is the best case; score at the sizes the consumer calls with. | APPLIED | `HOUSEGEN1_PREREG.md:48-50` "Its carrier is the SCORE tiles themselves: for each, `people` is the census population count" |
| A3 | The rows are by country and US rows are by tract, which a leaf lacks; US calls are outside the envelope. | APPLIED | `HOUSEGEN1_PREREG.md:27-28` "no US call is certified: its key is a census tract" |
| A4 | One verdict cannot serve two consumers; return two. | APPLIED | `HOUSEGEN1_PREREG.md:18` "two verdicts (households per unit; household composition)" |
| A5 | Make the mean verdict the worst of the top band at one less, as declared, and one more. | APPLIED | `HOUSEGEN1_PREREG.md:54-55` "the worst of three, with the band generated as `6`, `7` and `8`" |
| A6 | Shipping the all-data table is acceptable if labelled; gate each shipped share between the two halves'. | APPLIED | `HOUSEGEN1_PREREG.md:56-57`; P-BETWEEN `:112`; `HOUSEGEN1_RESULTS.md` "each shipped share lies between its two halves' shares" |
| A7 | Say in the sidecar what is missing for a consumer (who is home, adults against children, shared buildings, vacancy, communal residents). | APPLIED | `HOUSEGEN1_PREREG.md:40-42`; `tables/housegen1/sidecar.json` `cannot_give` and `limits` ("communal residents... (0.6 % in Germany)") |
| A8 | Two stakes with unknown outcomes: per tile, and the spread between tiles against the generator's. | APPLIED | `HOUSEGEN1_PREREG.md:76-85` S5 and S6 |
| A9 | The draft's plants tested the law, not the bias, and S3's 0.01 was close to the draw's own bias. | APPLIED | P-BIAS `HOUSEGEN1_PREREG.md:107-108`; S3 moved from 150 to 320 people (`:73`; draft `HOUSEGEN1_PREREG_DRAFT.md:63`); read at 0.0012 (`HOUSEGEN1_RESULTS.md`, "At 320 people each size's share is within `0.0012`") |
| SYN-1 | `housegen1/review_synthetic_1.py`: the truncating draw's bias by leaf size, against count-first. Is the check recorded with its result? | APPLIED | Recorded in `HOUSEGEN1_REVIEW.md:11-18` (7.8 %, 4.1 %, 2.1 %; count-first exact in the mean but wrong in shape and in spread between leaves). Re-run today (seed 11, through the scheduler): −7.8 %, −4.1 %, −2.1 %; count-first mean +0.0 %, spread of household counts 0.26 to 0.49 against 1.36 to 8.10. Reproduced. |
| SYN-2 | `housegen1/review_synthetic_2.py`: the r/s draw cuts the bias by about three, at about 0.1 % of households above the top band. Is the check recorded with its result? | OPEN, FIXED NOW | `cde392b2`: the script reads `review_synthetic_1.py`; rerun output kept in `conformance/review_ledger/reruns/housegen1_review_synthetic_2.out` (bias cut from -4.8 % to -2.2 % and -7.8 % to -2.9 % at 15 people; above the top band 0.0004 and 0.0024). Was: The result is recorded (`HOUSEGEN1_REVIEW.md:14-17`), but the committed script does not run: `review_synthetic_2.py:2` reads `exec(open('gen.py')...)`, and `gen.py` is not committed. Run with `review_synthetic_1.py` saved as `gen.py`: large row −2.9 %, −1.3 %, −0.7 % at 15, 30 and 60 (against −7.8, −4.1, −2.1), so about three times smaller; above the top band 0.0024, 0.0008, 0.0004 on the large row and 0.0001 to 0.0004 on the small one. Reproduced. |

### conformance/scene/HOUSEGEN2_REVIEW.md
Reviewed: `HOUSEGEN2_PREREG_DRAFT.md`; successor(s): `HOUSEGEN2_PREREG.md` (frozen); no results file; campaign state: frozen, not run (`HOUSEGEN2_PREREG.md:3`; commit `a52b9664` "the run is queued behind the fields the twin's two tests read first")

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The exponential tilt ties the mean to the one-person share the wrong way, against the published class rows (multi-person means flat at 2.83 to 2.89); compare TILT with a MIXTURE and ship the better. | APPLIED | `HOUSEGEN2_PREREG.md:33-38` TILT and MIX; S5 `:76-79` "MIX exceeds TILT... The better family ships" |
| 2 | The tile effect must be seeded on the TILE, and the call needs a tile key. | APPLIED | `HOUSEGEN2_PREREG.md:40` "The level is seeded on the tile's key"; G0 `:66`; P-KEY `:122` |
| 3 | The 5 × 5 surroundings table is mostly empty and biased at borders; use the 1/8 degree cell's class, shrunk toward the density-only row. | APPLIED | `HOUSEGEN2_PREREG.md:26-29` R2c "weight `n / (n + 200)`"; P-SHRINK `:123` |
| A1 | A missed covariate: the share of dwellings in one- and two-family houses, labelled as a relation between tiles, not households. | APPLIED | `HOUSEGEN2_PREREG.md:30-31` R3; `:97-98` "R3 relates tiles, not households" |
| A2 | The spread estimator: household-weighted, on residuals from the row, with the draw's own scatter removed by simulation. | APPLIED | `HOUSEGEN2_PREREG.md:40-44` "household-weighted, on residuals from R1's row... minus the variance of the shipped draw simulated at level 0" |
| A3 | The 0.03 bars need a 50 km block bootstrap; print variance explained and an oracle ceiling; the kill on finer bands cannot fire. | APPLIED | `HOUSEGEN2_PREREG.md:59-63` bootstrap, variance explained, oracle; S1 `:68-69` "No kill: finer bands of one variable cannot do worse" |
| A4 | S3 was fitted and scored on one statistic; score the quantiles and the spread of persons per household. | APPLIED | `HOUSEGEN2_PREREG.md:80-84` "the 5, 25, 75 and 95 % quantiles... the ratio of the census spread of persons per household" |
| A5 | A random effect lowers per-tile accuracy; serve it as a second consumer with separate verdicts. | APPLIED | `HOUSEGEN2_PREREG.md:13-19` two consumers; `:131-134` "a placement verdict and a spread verdict"; S4 `:85-86` |
| A6 | Neighbour correlation on residuals at several distances, with a declared threshold. | APPLIED | `HOUSEGEN2_PREREG.md:87-89` "1, 2, 4 and 8 km east. If it exceeds `0.3` at 1 km" |
| A7 | Region is unlearnable under a band hold-out; print the size of a regional offset. | APPLIED | `HOUSEGEN2_PREREG.md:90-91` S7 |
| A8 | Age structure is the strongest predictor and out of reach (the twin has no ages). | OPEN, NEEDS AN AMENDMENT | Not stated in the frozen `HOUSEGEN2_PREREG.md` (no mention of age in "What would make a stake vacuous", `:93-107`). Amendment text below. |
| SYN-a | `housegen2/review_synthetic.py`, part 1: the tilt's mean against the mixture's for a shift of 0.10. Is the check recorded with its result? | APPLIED | Recorded `HOUSEGEN2_REVIEW.md:16-17` "off by 8 to 14 % for a shift of `0.10`". Re-run today (seed 3): +14.4 % at a one-person share of 0.20 and −8.0 % at 0.40, from a row at 0.30. Reproduced. |
| SYN-b | Same script, part 2: whether the spread estimator recovers a known tile spread (raw, minus binomial, minus count noise, household-weighted; a spread that falls with tile size). Is the check recorded with its result? | OPEN, FIXED NOW | `f144caaf`: numbers recorded in `HOUSEGEN2_REVIEW.md` from a rerun (`reruns/housegen2_review_synthetic.out`). Was: The review states the fix (`HOUSEGEN2_REVIEW.md:31-32`) but records no number from this part. Re-run today: the true spreads 0.04, 0.07 and 0.11 come back as 0.0402, 0.0699 and 0.1095 (household-weighted, binomial removed); raw SD is 0.0469, 0.0741, 0.1119. When the spread falls with tile size, each-tile-once reads 0.0928 (truth 0.0937) and household-weighted reads 0.0714 (truth 0.0715). Text below. |

### conformance/scene/HOUSEHOLD0_REVIEW.md
Reviewed: `conformance/scene/HOUSEHOLD0_PREREG_DRAFT.md`; successor(s): `HOUSEHOLD0_PREREG.md` (frozen), `household0/BEFORE_THE_PARSE.md`, `HOUSEHOLD0_RESULTS.md` (including its section "The open top band: the review was right..."); campaign state: closed, branch (a) (`conformance/scene/HOUSEHOLD0_RESULTS.md:1`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The sampling-error floor was inverted (a near-zero distance read unresolved); the floor must compare the reference's own error with the budget, by split-half scatter. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:92-95` "the 95th percentile of the gap between halves ... A class whose 95 % gap exceeds half a budget is `unresolved`" (the results later record that this floor withholds a plain refusal, `HOUSEHOLD0_RESULTS.md:34-38`; the German freeze uses the symmetric rule) |
| 2a | The budget measured real-against-real scatter, so S1's "at least 3 β₀" could not fail. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:83-91` two consumer budgets `0.12` persons and `0.03` in the one-person share, "stated before any file is read" |
| 2b | S2 held out by state but set its budget from random county splits, a coin flip on half-point differences. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:112-119` S2 scores SCORE-state county-classes against the consumer budgets; no random-split budget enters S2 |
| 2c | Fix: two consumers, two verdicts, with the forecast "certified on the mean, refused on composition" on the record. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:11-13`, `:107-111`; read at `HOUSEHOLD0_RESULTS.md:16-25` |
| 3 | The open top band's derived mean is unstable; place the band at one declared value on both sides and print the residual with its sensitivity. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:61-64` "Placed at `8` persons on both sides of every W1 ... printed per class with its value when the household population is moved by ±1 %. It enters no verdict."; P-TOP `:154-156` |
| 3b | (review-response section) The reviewer's explanation, that persons and housing units are weighted differently, was "NOT checked"; the read found the residual near `12` and persons per household with two values `0.06` apart. | OPEN, NEEDS A RUN | `conformance/scene/HOUSEHOLD0_RESULTS.md:90-94` "Why is not established here; the review's suggestion (different weights for persons and for housing units) is unchecked." Run: from the same release, B25008 household population against B11002's household population and B25009's implied persons, nationally and per class; reads whether the ~2 % excess is the separate person and housing-unit controls (`ACS_DOCS.md:301-302`) and which of the two values the mean verdict should use |
| R1 | A tract's class matches a tile's only near 4,000 per km²; produce every table under tract and block-group keys and stake whether the key transfers. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:39-44`, S2b `:120-123`; read `HOUSEHOLD0_RESULTS.md:57-61` |
| R2 | Tract density class is not a twin-leaf coordinate, so every verdict is outside the envelope for the twin's own use. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:139-141`; `HOUSEHOLD0_RESULTS.md:119-121` |
| R3 | "Resolved" must be an effective count by households; the top class is mostly New York City and likely unresolved. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:54-56` "(Σw)² / Σw²"; P-NEFF `:159-160`; `HOUSEHOLD0_RESULTS.md:32-33` "effective 17 and 8 counties" |
| R4 | The port's apportionment changes the distribution; score the twin's own emitted histogram, committed before the survey is read. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:68-78`; `household0/BEFORE_THE_PARSE.md:3-9` (digest recorded) |
| R5 | S3 compared the ends of a probable hump; use the largest difference between any two resolved classes. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:124-126` |
| R6 | S4 was slack and misnamed (detached and attached merged). | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:127-128` "Reported, no bar"; bands "named from its header" `:59`; `HOUSEHOLD0_RESULTS.md:76` "single house, detached or attached" |
| R7 | Plants missing: not-computed codes, zero land, the top-band mismatch, the port without apportionment. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:165-170` P-SENTINEL, P-ZEROLAND, P-PORT; P-TOP `:154-156` |
| R8 | Ignored: group quarters, vacant units, tenure, Puerto Rico, internet suppression, Connecticut planning regions, 2020's low response. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:34` Puerto Rico; `:47-50` group quarters, Connecticut; `:58` tenure; `:196-200` group quarters, vacant, 2020; internet share dropped (`HOUSEHOLD0_REVIEW.md:74`, absent from the carrier `:26-34`) |
| R9 | The M-FOREIGN-DOMAIN-CORROBORATION gloss was misfit; the contact is the port. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:216` "the generator scored is the twin's own emitted histogram; this campaign's port ... is a cross-check" |
| R10 | What will not carry to a European grid country: margins, the tract caveat, county blocks, the 7+ band; disclosure control replaces them. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:27-36` disclosure control and column check; `:43-47` 50 km squares as blocks; `:15-16` "6-or-more" band |
| SC | Script `household0/review_synthetic.py`: is its stated check recorded with its result? | APPLIED | Recorded at `HOUSEHOLD0_REVIEW.md:19-24,34,51-52`; rerun 2026-12-09 under the scheduler gives the same: one-person `0.1808`, mean `2.5393`→`2.5`, W1 `0.0512`, top mean `9.45`/`6.15`, exceedance 35 %/6 %/1 % |

### conformance/scene/HOUSEHOLD0_DE_REVIEW.md
Reviewed: `conformance/scene/HOUSEHOLD0_DE_PREREG_DRAFT.md`; successor(s): `HOUSEHOLD0_DE_PREREG.md` (frozen), `household0_de/BEFORE_THE_PARSE.md`, `HOUSEHOLD0_DE_RESULTS.md`; campaign state: closed, branch (a) (`conformance/scene/HOUSEHOLD0_DE_RESULTS.md:1`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The parts-over-total disclosure check is blind to per-column bias; make the 10 km file the referee, all six columns. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:31-36` "The column check ... Per such group and per column"; `:34` "No cell is excluded by size"; P-CKM-BIAS `:131-132`; fired on village, `HOUSEHOLD0_DE_RESULTS.md:85-93` |
| 2 | S5 tested almost nothing (US classes unresolved, mix and unit differ); make it a reading with three transfers. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:96-99` "(difference, ratio, log-odds) ... No stake." |
| 3 | The `0.12` budget was a US-regime constant; decide relative or absolute before the read. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:65-68` "5 % of the REFERENCE's persons per household" |
| R1 | The split floor was asymmetric and P-FLOOR-SPLIT named no budget. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:71-73` "`certified` if miss + gap ≤ budget; `refused` if miss − gap > budget"; `:124-126` "at the budget of `0.03`" |
| R2 | Interleaved 100 km squares cannot see regional structure; use contiguous bands, interleaved beside. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:43-47`; `HOUSEHOLD0_DE_RESULTS.md:38,55` |
| R3 | Weight the mean-size file by the published total; add the 6+ residual check. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:38-42`; G0 `:79-80`; `HOUSEHOLD0_DE_RESULTS.md:95-96` |
| R4 | The building top band from one pair of files and category, with an alarm under 13. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:100-103`; P-TOP13 `:138-139`; `HOUSEHOLD0_DE_RESULTS.md:112` |
| R5 | P-CKM at 300 households never exercised the small-count rule; P-CKM-SMALL could not fail. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:127-132` cells of 30 households; P-CKM-BIAS |
| R6 | S1 was a confirmation; fit the family's mean and spread and score the shape. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:55-60`, S1b `:84-88`; `HOUSEHOLD0_DE_RESULTS.md:25` |
| R7 | Cells are classed by a perturbed count that includes communal residents; border cells hold only their German part. | APPLIED | `conformance/scene/HOUSEHOLD0_DE_PREREG.md:23-26` |
| SC | Script `household0_de/review_synthetic.py`: recorded with its result? | APPLIED | Recorded at `HOUSEHOLD0_DE_REVIEW.md:16-20`; rerun 2026-12-09 matches the three rows (40 even `1.0060`/`0.0177`/`0.3579`; 40 down `0.9776`/`0.0057`/`0.3683`; 20 down `0.9402`/`0.0033`/`0.3834`) |

### conformance/scene/MESH0_REVIEW.md
Reviewed: `conformance/scene/MESH0_PREREG_DRAFT.md`; successor(s): `MESH0_PREREG.md` (frozen, with CORRECTION `:167-195`), `mesh0/BEFORE_THE_RUN.md`, `MESH0_RESULTS.md`; campaign state: closed, branch (a1) (`conformance/scene/MESH0_RESULTS.md:1`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | S2 was arithmetic on the hourly shares; print the closed form `Σa²/Σa` first and stake the residual. | APPLIED | `conformance/scene/MESH0_PREREG.md:62-63` C1; S1 `:78-82` "minus C1 ... within `0.02`. *Kill:* over `0.05`"; read `MESH0_RESULTS.md:31-34` |
| 2 | S3 is forced to about 1 by construction; make it a reading with its sd, a HOSTLESS-OLD bracket, and state messages per addressee. | APPLIED | `conformance/scene/MESH0_PREREG.md:98-102` "standard deviation over 20 seeds ... a lower bound ... HOSTLESS-OLD"; `:30` "Four per addressee"; `MESH0_RESULTS.md:69-72` |
| 3 | DECLARED's complement is not the certified "nothing to host on"; name the event, add ANY-COMPUTER whose complement is certified. | APPLIED | `conformance/scene/MESH0_PREREG.md:44-49`; CORRECTION `:183-192` adds CERTIFIED-EVENT (tablet counted as a computer, as the reviewer's own wording had it); `MESH0_RESULTS.md:23-26` |
| 4 | S1 was known before the read; demote the two shares and stake what TWIN gets wrong against the declarations. | APPLIED | Demoted: `conformance/scene/MESH0_PREREG.md:64-65` C2 "no stake". The replacement quantities are printed without a bar, not staked (`:95-97`); read `MESH0_RESULTS.md:58-59,67-68` "0.21 of its hosts on households that declare nothing" |
| 5a | S4 read the chain where it was never scored; drop the verdict, print the full wait distribution, the convention and the next day's type. | APPLIED | `conformance/scene/MESH0_PREREG.md:50-52` "same day type ... 'within T' means `h ≤ T`"; `:103-105` |
| 5b | Add the third join (afresh, redrawn until slot 0 agrees with slot 23), whose spread with the other two is the wait's error bar. | OPEN, NEEDS A RUN | The freeze has two joins (`conformance/scene/MESH0_PREREG.md:50-51`); no third join in `mesh0/results.json`. Run: MESH-0's wait distribution under the slot-agreeing join; reads the share waiting over 8 and 12 hours against the two joins run |
| 5c | Print the chain's unbroken-sleep quartiles before the read beside 8 / 9 / 10 and say the waits inherit that miss. | OPEN, FIXED NOW | `1c3417b9`: quartiles 2, 5, 8 h printed in `MESH0_RESULTS.md` with the inherited miss. Was: Printed in `conformance/scene/mesh0/results.json` (`waits_with_a_host.*.unbroken_off_runs_quartiles_hours` = [2, 5, 8]) but absent from `MESH0_RESULTS.md:73-74`; fix in "Fixes proposed" |
| 6 | 0.237 is a share of ties, applied wrongly; bracket it, print the realised share, state the phone assignment, count children's phones apart. | APPLIED | `conformance/scene/MESH0_PREREG.md:28-35` "`0.237` (TIES-1, a share of ties), `0.29` and `0.52` ... The share realised is printed"; `MESH0_RESULTS.md:76` |
| 7 | Awake is not reachable; report two phone rules and label NONE floor, DECLARED ceiling. | APPLIED | `conformance/scene/MESH0_PREREG.md:36-37`, `:44-49` "NONE (the floor) ... DECLARED ... the ceiling"; the second rule turns off `0.15` of all awake hours, not only hours away from home as the reviewer drew it |
| 8 | S5 returns the host setting by construction; add the shared-day swing and state the host swing's expected size. | APPLIED | `conformance/scene/MESH0_PREREG.md:107-108` "host setting (expected about `0.2`, by C3) ... household members sharing one day"; `MESH0_RESULTS.md:64-66` |
| 9a | TWIN is not a fair comparator; add TWIN-IN-DECLARED. | APPLIED | `conformance/scene/MESH0_PREREG.md:49`; `MESH0_RESULTS.md:59` |
| 9b | Add DESKTOP-ONLY and LINE-ONLY as host settings. | OPEN, NEEDS A RUN | Not among the settings (`conformance/scene/MESH0_PREREG.md:44-49`) or results. Run: the MESH-0 composition under DESKTOP-ONLY and LINE-ONLY; reads the seat's share under each |
| 10 | The verdict rule is unsound: order the verdicts, out-of-envelope inputs enter unresolved, list every input, state three unstated rules. | APPLIED | `conformance/scene/MESH0_PREREG.md:53-58`; P-WEAK `:136-138`; rules `:22-27`; `mesh0/results.json` `verdict_of_every_count` |
| 11a | P-WAIT fails under the draft's join; same random block both days. | APPLIED | `conformance/scene/MESH0_PREREG.md:128-129` |
| 11b | P-TIED's bar fails above an unstated no-host share. | MOOT | S3 as a stake on the tie was removed; the tie is a printed product reading (`conformance/scene/MESH0_PREREG.md:98-102`) and P-TIED went with it |
| 11c | G0's third clause compared a count with itself. | APPLIED | `conformance/scene/MESH0_PREREG.md:72-74` awake share within `0.02` of `0.623`, nothing-to-host-on within `0.01` of `0.088` |
| 11d | Add P-HOUSE (tie share 1 and 0). | APPLIED | `conformance/scene/MESH0_PREREG.md:132`; `engine/crates/holon-scene/src/delivery.rs:482-489` asserts both ends |
| 11e | Add P-JOIN. | APPLIED | `conformance/scene/MESH0_PREREG.md:133-134` |
| 11f | P-SEED must show the stakes move by less than their bars across five seeds. | OPEN, NEEDS A RUN | `conformance/scene/MESH0_PREREG.md:135` keeps only "same seed twice, two seeds differ". Run: S1–S3 at five seeds; reads each stake's spread against its bar (S3 read `+0.016` against a met bar of `0.03` and a kill of `0.01`, `MESH0_RESULTS.md:45-48`) |
| 11g | Add P-NULL-TIE (host flag permuted; S3's ratio within three sd of 1). | OPEN, NEEDS A RUN | Absent from the plants (`conformance/scene/MESH0_PREREG.md:122-138`). Run: the product reading with the host flag permuted across households; reads the ratio against 1 within three sd (unpermuted it reads `1.012 ± 0.015`, `MESH0_RESULTS.md:69-70`) |
| 12 | Branches decide nothing; name the middle zones and split (a) by what is licensed. | APPLIED | `conformance/scene/MESH0_PREREG.md:79-91` "Between: neither" on each stake; `:146-155` (a1)/(a2); (a1) is conditioned on S1 alone, the joins are reported (`MESH0_RESULTS.md:43-44`) |
| 13 | State messages per addressee, seeds, class shares, building, age band, phone assignment, next day's type, weighting. | APPLIED | `conformance/scene/MESH0_PREREG.md:22-35`, `:50-51`; `mesh0/BEFORE_THE_RUN.md` "Choices the freeze leaves to the instrument" |
| 14 | Add the sender-holds holder with delivery-within-T curves and the seat's queue by hour. | APPLIED | `conformance/scene/MESH0_PREREG.md:40-41`, S2/S3 `:83-91`, `:106`; `MESH0_RESULTS.md:35-49,75` |

### conformance/scene/NEXT_REFERENCES_REVIEW.md
Reviewed: two plans (BUILT-0 from settlement grids; DEVICES-0 from country indicators), no draft file; successor(s): `HOUSEHOLD0_PREREG.md`, `PRESENCE0_PREREG.md`, `DEVICES0_PREREG.md`, `CONNECT0_PREREG.md`; campaign state: design-stage advice; BUILT-0 never drafted (`git grep BUILT-0` finds only this review)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | BUILT-0's per-person readings would be circular (the population grid is spread over built volume). | MOOT | BUILT-0 was never drafted; the ranking put it third (`conformance/scene/NEXT_REFERENCES_REVIEW.md:70-71`) and the census tables were run instead (`conformance/scene/HOUSEHOLD0_PREREG.md:26-34`) |
| R2 | What is independent and worth reading: coverage, height, the non-residential share. | MOOT | As R1 |
| R3 | It gives no building count. | MOOT | As R1 |
| R4 | Two stakes that decide something (the circularity CV; storeys against mean height). | MOOT | As R1 |
| R5 | It would feed decoration. | MOOT | As R1 |
| R6 | DEVICES-0 from country indicators repeats the even-spread error one level up. | APPLIED | DEVICES-0 read household microdata instead: `conformance/scene/DEVICES0_PREREG.md:21-24` |
| R7 | No honest mapping from country indicators to a household's device mix (SIMs; per-100 needs persons per household and a business share). | APPLIED | `conformance/scene/CONNECT0_PREREG.md:13-20` K1–K4 kept apart, K4 "business lines included" |
| R8 | The honest product is a per-country table with its unit and flags; household requests return unresolved. | APPLIED | `conformance/scene/CONNECT0_PREREG.md:170` "None of K1 to K4 is 'a host that is on'. MESH-0's input stays unresolved." (flags not under the names `not_devices`/`not_households`) |
| R9 | Recommend the US census household tables next. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:26-34` |
| T1 | A tract is sized by population; key by the tract's own density and say so. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:39-44` |
| T2 | The resolution floor must use the published margins of error. | MOOT | Superseded by `conformance/scene/HOUSEHOLD0_REVIEW.md:16` (split-half scatter is the better error) and `HOUSEHOLD0_PREREG.md:95` "The published margins of error are not used." |
| T3 | "Units in structure" is a banded type with an open top band, not a count per building. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:57-59` "structure bands B25033 carries (named from its header)" |
| T4 | The device tables are marginals; `marginals_match_joint_differs` applies. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:204` |
| T5 | The envelope is the United States. | APPLIED | `conformance/scene/HOUSEHOLD0_PREREG.md:96-97`, `:196` |
| R10 | A stake that can fail: the fixed-subscription share differs between the lowest and highest density classes by a stated amount. | OPEN, NEEDS A RUN | Not staked anywhere: the internet share was dropped (`conformance/scene/HOUSEHOLD0_REVIEW.md:74`); DEVICES-0 prints an urban contrast on counts only (`DEVICES0_PREREG.md:86`); CONNECT-0 reads states. Run: the ACS fixed-subscription share by tract density class, bar stated first; reads lowest against highest class |
| R11 | Time-use traps: sleep has no location, one person per household, nobody under 15. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:37-42`, `:51-54`, `:95` |
| R12 | The week is a composite of different people; continuity of totals across each day's seam is itself a stake. | OPEN, NEEDS A RUN | No campaign stakes it: `conformance/scene/MESH0_PREREG.md:112` "the seam between two days, which no campaign scored". Run: on the ATUS diaries, each state's share at 03:00 of one diary day against 04:00 of the next day's diaries, by day of week; reads continuity of totals across each seam |
| R13 | Ranking: census tables, time-use survey, BUILT-0 small, DEVICES-0 as appendix. | APPLIED | HOUSEHOLD-0 (`HOUSEHOLD0_PREREG.md:1`) and PRESENCE-0 (`PRESENCE0_PREREG.md:1`) ran first |

### conformance/scene/PRESENCE0_REVIEW.md
Reviewed: `conformance/scene/PRESENCE0_PREREG_DRAFT.md`; successor(s): `PRESENCE0_PREREG.md` (frozen), `presence0/BEFORE_THE_PARSE.md`, `PRESENCE0_RESULTS.md`; campaign state: closed, branch (a) (`conformance/scene/PRESENCE0_RESULTS.md:1`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The main stake returned unresolved by arithmetic at the 168-hour grain; verdicts on four day types, strata without verdicts where the gap is wide, a null-year plant. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:44-47`; P-NULL-YEAR `:114-116`; `PRESENCE0_RESULTS.md:58` "untestable at this budget, as the null-year plant said" |
| 2 | Five states cannot give an awake share and the sleep rule misplaced sleep; add elsewhere-asleep and a segment rule. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:37-42`; P-GROOM-DRIVE `:107`, P-AWAY `:108` |
| 3 | "Most of its minutes" deletes short states; average the minutes. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:33-35` "No person is assigned one state per hour"; P-SHORT `:109` |
| R1 | Person rows are offered where a consumer needs household rows; print the bracket. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:51-54` |
| R2 | The household-size stake was mostly age and employment; standardise first. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:76-81`; P-STANDARD `:112-113` |
| R3 | A hold-out by year tests sampling noise; use rows by age and employment, and metropolitan against non-metropolitan. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:84-91` S6a, S6b |
| R4 | Weekly mean awake hours against the twin's `0.85` was missing. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:69-70`; `PRESENCE0_RESULTS.md:13` |
| R5 | The Wi-Fi proxy needs a denominator and a bracket. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:71-73`, `:101`; `PRESENCE0_RESULTS.md:15` |
| R6 | Run the replicate weights on the all-persons table and print the ratio. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:48-50`; `PRESENCE0_RESULTS.md:84` |
| R7 | Cut diaries on the 24-hour duration fields. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:32-33`; P-LASTEPISODE `:106` |
| R8 | Screens (S8): no consumer reads it; drop. | APPLIED | No screen stake among `conformance/scene/PRESENCE0_PREREG.md:66-91` |
| R9 | The budget was by feel; price it at 5 % of the weekly mean awake share. | APPLIED | `conformance/scene/PRESENCE0_PREREG.md:58-59` |
| SC | Script `presence0/review_synthetic.py`: recorded with its result? | APPLIED | Recorded at `PRESENCE0_REVIEW.md:11-13` ("certified in 0 %" at share `0.35`) and `:25-26` (`0.045` against `0.030`); rerun 2026-12-09 gives `0.00` and `0.0450`/`0.0295`. Its four rows at the weekend and pooled grains are not quoted |

### conformance/scene/PRESENCEGEN1_REVIEW.md
Reviewed: `conformance/scene/PRESENCEGEN1_PREREG_DRAFT.md`; successor(s): `PRESENCEGEN1_PREREG.md` (frozen, CORRECTION `:131-155`), `PRESENCEGEN1_RESULTS.md`, then `PRESENCEGEN2_PREREG.md` and `PRESENCEGEN2_RESULTS.md`, which read PRESENCEGEN-1's stakes; campaign state: PRESENCEGEN-1 closed at branch (e) (`conformance/scene/PRESENCEGEN1_RESULTS.md:1`), its stakes read in PRESENCEGEN-2 (`PRESENCEGEN2_PREREG.md:5-7`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | No stake tested what a chain gets wrong (the mean spell and staying home are fitted); stake the spell-length distribution and hours far apart. | APPLIED | `conformance/scene/PRESENCEGEN1_PREREG.md:57-67` R checks, S1, S2; P-MEAN `:95-96`; read `PRESENCEGEN2_RESULTS.md:34-36,47-52` |
| 2 | The state at the start of an hour is biased (heaped times); sample a seeded minute. | APPLIED | `conformance/scene/PRESENCEGEN1_PREREG.md:16-17`, `:44-45`; P-HEAP `:93-94` |
| 3a | Rows were thin, the fallback crossed day types, and nothing upstream emits "employed" or splits 15–24 from 25–64. | APPLIED | For the frame: tables pooled over day types within kind `conformance/scene/PRESENCEGEN1_PREREG.md:31`, flagged fallback P-BORROW `:101`, share employed by age band `:37-39` |
| 3b | The chain's fallback still borrows a row across day types, which the reviewer said breaks the margins. | OPEN, NEEDS A RUN | Kept for G1, flagged: `conformance/scene/PRESENCEGEN1_PREREG.md:23-24`. The chain ships `certified` (`PRESENCEGEN2_RESULTS.md:93-94`) with `0.15` of its days borrowing a row (`:76-77`) and a largest miss by state and day type of `0.058` (`:42`). Run: split that miss between flagged and unflagged chain days on the 2024 scoring; reads whether the borrowed rows carry it |
| R1 | Three kinds miss when a working day starts. | APPLIED | `conformance/scene/PRESENCEGEN1_PREREG.md:18-20` WORK-EARLY, WORK-LATE; P-LATE `:97-98` |
| R2 | A frame (first left, last home) with a short chain between carries durations. | APPLIED | `conformance/scene/PRESENCEGEN1_PREREG.md:25-31` G3 |
| R3 | Fair rival: a chain with a "has left home today" bit. | APPLIED | `conformance/scene/PRESENCEGEN1_PREREG.md:22-24` G1 |
| R4 | Pool transitions over day types within a kind, and stake whether that holds. | APPLIED | `conformance/scene/PRESENCEGEN1_PREREG.md:31`, S3 `:68-71`; read `PRESENCEGEN2_RESULTS.md:57-60` (killed) |
| R5 | A hold-out that tests the design: 2015–2019 tables with 2022–2023 kind shares on 2024. | APPLIED | `conformance/scene/PRESENCEGEN1_PREREG.md:72-76`; read `PRESENCEGEN2_RESULTS.md:61-66` |
| R6 | The household: print independence's floor and ceiling. | APPLIED | `conformance/scene/PRESENCEGEN1_PREREG.md:77-79` |
| R7 | A person's week is not identified: a declared knob. | APPLIED | `conformance/scene/PRESENCEGEN1_PREREG.md:34-36`; P-WEEK `:104` |
| R8 | Missing from the return: place changes, the kind, a fallback flag, employment by age. | APPLIED | `conformance/scene/PRESENCEGEN1_PREREG.md:32-33`, `:37-39` |
| SC1 | Script `presencegen1/review_synthetic_2.py`: recorded with its result? | APPLIED | Finding 1's numbers are this script's (`PRESENCEGEN1_REVIEW.md:10-16`); rerun 2026-12-09 gives stays home `0.247`/`0.247`, mean spell `5.13`/`5.12`, ≤2 h `0.355`/`0.425`, home at 9,14,18 `0.396`/`0.455` |
| SC2 | Script `presencegen1/review_synthetic_1.py`, and both scripts' "chain + has-left bit" rows: recorded? | OPEN, FIXED NOW | `c9e93513`: attribution and the has-left-bit rows recorded in the review from a rerun (`reruns/presencegen1_review_synthetic_{1,2}.out`). Was: Not recorded and not attributed: the review does not say which script gave which number, and both scripts' has-left-bit rows (≤2 h `0.409` and `0.422` against `0.363` and `0.355` planted; home at 9,14,18 `0.431` and `0.457` against `0.391` and `0.396`) show the rival it proposed did not repair what finding 1 names on its own synthetic; fix in "Fixes proposed" |

### conformance/scene/PRESENCEGEN2_REVIEW.md
Reviewed: `conformance/scene/PRESENCEGEN2_PREREG_DRAFT.md`; successor(s): `PRESENCEGEN2_PREREG.md` (frozen), `presencegen2/BEFORE_THE_PARSE.md`, `PRESENCEGEN2_RESULTS.md`, `engine/crates/holon-scene/src/presence.rs`; campaign state: closed, 2024 spent (`conformance/scene/PRESENCEGEN2_RESULTS.md:114`), branch read at `:80-103`

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | No stake reads what G4 changes; add S6 on asleep against awake and state which stakes judge the fill and which the frame. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:85-92` (reading 3 at first leaving 10 or later, where the reviewer wrote 12), `:94-101`; read `PRESENCEGEN2_RESULTS.md:53-56` |
| 2 | The band key leaves the fault in the joint; build band and countdown, choose on FIT across years, stake the joint. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:40-45`, `:56-59`; `PRESENCEGEN2_RESULTS.md:25-28` countdown chosen |
| 3 | After the frame the joint is undeclared; declare it unresolved and state the return table's key. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:46-47` "by the two-hour bin of the hour of return, employed or not"; `:61-63` "Declared unresolved" |
| 4 | G0b is a bar from the read, in sample; add G0c across 2022/2023 for three states, keep 2024 out of the gate. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:70`, `:74-79` (G0c is "within `0.02` plus the diaries' gap", the reviewer wrote `0.02`); `PRESENCEGEN2_RESULTS.md:23` |
| 5 | P-FIRST fails as drafted; give slot 0 its own first-left cell and add a G3 leg. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:33-35`; P-FIRST `:126-127` |
| 6a | P-SELECT: add the leg "asleep in the hour before leaving within `0.03` of planted". | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:116-119` (countdown within `0.02`, band printed) |
| 6b | P-RETURN is true by code and loose; plant a rising share, tolerance `0.015` per bin. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:120-122` |
| 6c | P-NAP is true by code and loose; within a tenth of the planted share and days within `0.02`. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:123-125` |
| 6d | Add P-S3-START. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:128-130` |
| 7a | The key has no ninth group; keyed rows need their own table ids. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:54` "Keyed rows have their own table ids"; `engine/crates/holon-scene/src/presence.rs:43-51` (`T_H2_*`, x 0..7) |
| 7b | Fallback order: next earlier band, then the no-outing group, the pooled (faulty G3) row last. | OPEN, NEEDS A RUN | The frozen order omits the no-outing group and ends in the pooled row (`conformance/scene/PRESENCEGEN2_PREREG.md:52-54`; `presence.rs:110-139`). Run: on the shipped FrameCountdown over the 2024 keys, count borrowed transitions per group and how many end in the pooled row |
| 7c | Print borrowed transitions per group; alarm if a group with over 2 % of days borrows over a fifth of its transitions, with its effect on the branch. | OPEN, NEEDS A RUN | The freeze's alarm is days flagged over a tenth per group (`conformance/scene/PRESENCEGEN2_PREREG.md:144-146`); results print days, not transitions (`PRESENCEGEN2_RESULTS.md:76-77`). Same run as 7b; reads the reviewer's alarm |
| 8 | S3's code took the 4 a.m. state from Monday–Thursday; tabulate each table's source under S3 and S4 and plant it. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:103-112`; P-S3-START `:128-130` |
| 9 | Branch (a) is reached by construction; require S1 met or S2 met with the two-hour line, S6 for sleep states, and label reproductions. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:136-146`, `:98-100`; `PRESENCEGEN2_RESULTS.md:37,41` "(reproduction)" |
| 9b | (consequence recorded in the results) The rewritten (a) did not exclude S1 killed, so the freeze names two things to ship; the result ships both with the chain recommended, "my reading of a conflicted freeze, made after the numbers". | OPEN, THE LEAD'S | `conformance/scene/PRESENCEGEN2_RESULTS.md:80-103`. Question: does the lead ratify shipping both generators with the chain as the one to use (FrameCountdown `certified` Monday–Thursday only), or record the branch as (a) by the letter with the pooled frame barred by S3's kill? |
| 10 | "What has been seen" is inaccurate; rewrite it, load 2022–2023 only until the gate passes, declare this the last successor scored on 2024. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:10-11`, `:13-22`, `:70` |
| Sa | The coercion "the frame's last hour is away" must cover the new home-asleep inside state. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:48-49`; `engine/crates/holon-scene/src/presence.rs:253` "`INSIDE[inside] <= 1`" |
| Sb | Print the coercion's rate (it turns home hours into elsewhere awake). | OPEN, NEEDS A RUN | No such count in `conformance/scene/presencegen2/presencegen2.py`, `results.json` or `run2.log`. Run: over generated days of the shipped FrameCountdown, how often the first/last-hour coercion replaces a drawn home state |
| Sc | `INSIDE_OF` maps state 0 to index 4 and must change with the sixth state. | APPLIED | Six-state inside tables `engine/crates/holon-scene/src/presence.rs:50-51` (`T_INSIDE6_INIT`, `T_INSIDE6`), map `:105` |
| Sd | A drawn odd first slot can overrun the day and is clipped; print how often. | APPLIED | `conformance/scene/PRESENCEGEN2_PREREG.md:35-36`; `PRESENCEGEN2_RESULTS.md:78` "cut at the day's end in `0.010` of days" |

### conformance/scene/REGION0_REVIEW.md
Reviewed: `conformance/scene/REGION0_PREREG_DRAFT.md`; successor(s): `REGION0_PREREG.md` (frozen), `region0/BEFORE_THE_PARSE.md`, `REGION0_RESULTS.md`; campaign state: closed, branch (a) (`conformance/scene/REGION0_RESULTS.md:7`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| M1 | R1 was circular on codes and covered 14 of 50 labels; 50 points, codes written in the freeze, at cell centres. | APPLIED | `conformance/scene/REGION0_PREREG.md:100-155`; `REGION0_RESULTS.md:11-12` "50 of 50" |
| M2 | R2 cannot see a flip; say what each check catches, read from the packed bytes. | APPLIED | `conformance/scene/REGION0_PREREG.md:98` "read from the packed bytes"; `:175-177` |
| M3 | R2's reference and bars: shapes include inland water; widen the bars, write the area formula, plant the globe. | APPLIED | `conformance/scene/REGION0_PREREG.md:157-164`; P-AREA `:90-91` |
| M4 | The antimeridian: a ring over 180° or a vertex out of range stops the run; add containment R4. | APPLIED | `conformance/scene/REGION0_PREREG.md:87-89`, `:167-168`, `:190-191` |
| M5 | The fill rule and overlaps were unstated. | APPLIED | `conformance/scene/REGION0_PREREG.md:64-68` "even-odd over all rings of one record ... goes to the lower code"; P-OVERLAP `:84` |
| S1 | Points near cell edges: use cell centres. | APPLIED | `conformance/scene/REGION0_PREREG.md:100-101` "each the centre of a cell" |
| S2 | The sidecar must warn of cells mostly another country or sea. | APPLIED | `conformance/scene/REGION0_PREREG.md:71-73` |
| S3 | Small islands are lost at this scale. | APPLIED | `conformance/scene/REGION0_PREREG.md:74`, `:178-179`; `REGION0_RESULTS.md:22-23` |
| S4 | State what was read where (version, size, address). | APPLIED | `conformance/scene/REGION0_PREREG.md:20-23` |
| S5 | Drop the census division from this sidecar (a second source). | APPLIED | Sidecar contents `conformance/scene/REGION0_PREREG.md:69-76` carry no division |

### conformance/scene/STREETREF1_REVIEW.md
Reviewed: `conformance/scene/STREETREF1_PREREG_DRAFT.md`; successor(s): none for streets; `UNEVEN0_PREREG.md` and `UNEVEN0_RESULTS.md` (the first step the review named); campaign state: draft retired, "not a candidate for a freeze" (`conformance/scene/STREETREF1_PREREG_DRAFT.md:3`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1a | A reference keyed only by the cell's class cannot referee street form; the failure would be about where people sit in the cell. | MOOT | Draft retired (`conformance/scene/STREETREF1_PREREG_DRAFT.md:3`); the unevenness was measured: `UNEVEN0_RESULTS.md:19-20` (`0.240` of suburban cells' tiles in their own class). Carries to 5.2 |
| 1b | Fix: class each tile by its own density, and run UNEVEN-0 from the population grid first. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:18-21`; the tile key for streets is 5.2 |
| 2a | S1 is circular (exchangeable halves pass 95 % by construction) and borrowed SCENE-1's budget. | MOOT | Draft retired (`STREETREF1_PREREG_DRAFT.md:3`); the rewritten S1 carries to 5.2 |
| 2b | S3 passes on the literature and its kill fires by chance. | MOOT | Draft retired (`STREETREF1_PREREG_DRAFT.md:3`) |
| 2c | Rewritten S1: within-class spread below a pooled sample's in 2 of 3 resolved classes. | MOOT | Draft retired; it is 5.2's stake |
| 3a | The top two density classes are nearly empty and clustered. | MOOT | Draft retired; the counts are printed by `conformance/scene/UNEVEN0_PREREG.md:88-89` |
| 3b | People-proportional and uniform draws certify different consumers; stratify, record inclusion probabilities, publish both weightings, cap per 1.5° block. | MOOT | Draft retired (`STREETREF1_PREREG_DRAFT.md:3`); carries to 5.2 |
| 3c | Three plants fail as written (edge lines, cut ends, bearing bins, rotation). | MOOT | Draft retired; carries to 5.2 |
| 3d | Betweenness is dominated by the window; report, do not stake; the citation was not verified. | MOOT | Draft retired; carries to 5.2 |
| 3e | A 0.02° tile is not square; use a metric tile and local bearings with a high-latitude plant. | MOOT | Draft retired; carries to 5.2 |
| 3f | Conventions owed: intersections, cut roads, tags, carriageways, loops, minimum length. | MOOT | Draft retired; carries to 5.2 |
| 4a | "No coordinate is kept" is cosmetic; say locations are public and geometry withheld. | MOOT | Draft retired; carries to 5.2 |
| 4b | A 201-point quantile function can be the list of every feature; coarsen and suppress. | MOOT | Draft retired; carries to 5.2 |
| 4c | A live query is not reproducible; use dated regional extracts. | MOOT | Draft retired; carries to 5.2 |
| 4d | Take buildings out of this campaign. | MOOT | Draft retired; carries to 5.2 |
| 5.1 | UNEVEN-0 first, from the population grid alone. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:1`, `:18-21`; `UNEVEN0_RESULTS.md:1` |
| 5.2 | Then streets only, from dated extracts, three regions, three tile-own classes, 40 blocks each, with the rewritten S1 and two adjacent-pair stakes. | OPEN, NEEDS A RUN | No successor draft exists; `conformance/scene/REFERENCE_DATA_PLAN.md:566` still lists "OSM sampled (STREETREF-1)". Run: draft, review and freeze the streets campaign as 5.2 names (carrying 1a–4d and 6a–6c), then run it |
| 6a | The reference is not blind to the generator. | MOOT | Draft retired; carries to 5.2 |
| 6b | Class labels are from 2020 and the map from 2026. | MOOT | Draft retired; carries to 5.2 |
| 6c | Two misfit ids were used outside the registry's sense. | MOOT | Draft retired (`STREETREF1_PREREG_DRAFT.md:3`) |
| 6d | The data plan's request counts are stale (36 classes). | OPEN, FIXED NOW | `57521bb8`: the plan's SAMPLED sizing is marked stale in `REFERENCE_DATA_PLAN.md`; the resize itself waits on the streets campaign (row 5.2). Was: `conformance/scene/REFERENCE_DATA_PLAN.md:25-27` still sizes "At most 36 classes ... the STREETREF-1 design"; fix in "Fixes proposed" |

### conformance/scene/TIES0_REVIEW.md
Reviewed: `conformance/scene/TIES0_PREREG_DRAFT.md` (first pass), `TIES0_PREREG_DRAFT2.md` (second pass); successor(s): `TIES0_PREREG.md` (frozen), `ties0/BEFORE_THE_PARSE.md`, `TIES0_RESULTS.md`; campaign state: closed, branch (a) (`conformance/scene/TIES0_RESULTS.md:1`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The bands and strata did not fit the instrument; distance bands read the unit's size. | APPLIED | `conformance/scene/TIES0_PREREG.md:34-40` bands from the disc, centre-point version beside, density fifths; P-CENTROID `:119-120` |
| 2 | The assumption's error is the budget's size and the own-area convention was unread; nested levels test both. | APPLIED | `conformance/scene/TIES0_PREREG.md:31-33` (`g`), G0 convention `:56-60` |
| 3 | The hold-out was not one; fit a kernel off the diagonal and predict each area's own share. | APPLIED | `conformance/scene/TIES0_PREREG.md:77-84` S4 |
| A1 | Shares need the assumption; the exponent does not: fit it on the index on far pairs. | APPLIED | `conformance/scene/TIES0_PREREG.md:27-30`, S2 `:67-73` |
| A2 | The abroad share from the country file is wrong; use foreign Europe from the same file, beyond Europe unidentified. | APPLIED | `conformance/scene/TIES0_PREREG.md:35-36` |
| A3 | The sub-kilometre number only as a bracket, licensed by the kernel stake one scale up. | APPLIED | `conformance/scene/TIES0_PREREG.md:89-95` S6 |
| A4 | Ties by kind: nothing is identified. | APPLIED | `conformance/scene/TIES0_PREREG.md:17-19`, `:94-95`, `:156` |
| A5 | The twin's locality is about 600 km across; the band is 300 km. | APPLIED | `conformance/scene/TIES0_PREREG.md:34-35` "within 300 km (half the width of one of the twin's areas)" |
| A6 | No gap or verdict rule was named. | APPLIED | `conformance/scene/TIES0_PREREG.md:43-48` |
| A7 | Two plants recovered by construction and two could not fail. | APPLIED | `conformance/scene/TIES0_PREREG.md:116`, `:132-136` (carriers built from individuals), P-LEAK `:128` |
| P2-1 | The kernel stake was decided by a floor its fit could not see; fit the floor from FIT areas' own indices. | APPLIED | `conformance/scene/TIES0_PREREG.md:79-80` "The floor `b`, one number, from FIT areas' own indices"; P-FLOOR `:125-127` |
| P2-2 | The convention check's "near 0.5 or 2" was wrong; use the stated pair of statistics at the fitted tilt on parents with a large off-diagonal part. | APPLIED | `conformance/scene/TIES0_PREREG.md:56-60` |
| P2-3 | Two kills could not fire (unit size moves the exponent ~0.13; dense areas are populous). | APPLIED | `conformance/scene/TIES0_PREREG.md:70-72` S2 measured against the computed artefact; S3 within population thirds `:74-76` |
| P2-4 | The gap rule had no object. | APPLIED | `conformance/scene/TIES0_PREREG.md:43-48` miss on the own share per density fifth |
| P2-A1 | Single-unit regions fix the scale with no assumption and measure the privacy noise. | APPLIED | `conformance/scene/TIES0_PREREG.md:53-55`; P-NOISE `:129-130` |
| P2-A2 | The tilt can be fitted twice. | APPLIED | `conformance/scene/TIES0_PREREG.md:61-64` S0 |
| P2-A3 | Overlapping areas must be left out of kernel fits. | APPLIED | `conformance/scene/TIES0_PREREG.md:78-79` "pairs closer than the sum of their radii left out and counted" |
| P2-A4 | Foreign Europe assumes equal reach and is the weakest band. | APPLIED | `conformance/scene/TIES0_PREREG.md:35-36` |
| SC1 | Script `ties0/review_synthetic_centroid.py`: recorded with its result? | APPLIED | Recorded at `TIES0_REVIEW.md:14-16`; rerun 2026-12-09: centre-point share within 50 km `0.184` → `0.107`, exponent below 200 km `−1.41` → `−1.69` |
| SC2 | Scripts `ties0/review_synthetic_nested.py` and `_second_pass.py`: recorded with their results? | OPEN, FIXED NOW | `8ef26186`: both scripts and the review say the scratch bases were not kept; rerun output `reruns/ties0_review_synthetic_nested.out`. Was: Their numbers are recorded (`TIES0_REVIEW.md:18-20`, `:56-58`), but neither runs as committed: both open the reviewer's scratch `t2_nest.py` (second pass also `t2b_nest.py`), which is in no commit or ref (`git log --all`); rerun 2026-12-09 stops with FileNotFoundError. Fix in "Fixes proposed" |

### conformance/scene/TIES1_REVIEW.md
Reviewed: `conformance/scene/TIES1_PREREG_DRAFT.md`; successor(s): `TIES1_PREREG.md` (frozen), `ties1/BEFORE_THE_PARSE.md`, `TIES1_RESULTS.md`; campaign state: closed, branch (a) (`conformance/scene/TIES1_RESULTS.md:1`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | Who is missing from "closest ties" is measurable and unmeasured; add a coverage reading and floor/ceiling household rows. | APPLIED | `conformance/scene/TIES1_PREREG.md:64-68` S0; P-COVER `:130-132` |
| 2 | The answer scale decided the household stake and summed means are not messages; days primary, acts at four scales, written and voice apart. | APPLIED | `conformance/scene/TIES1_PREREG.md:42-46`; S1, S2 across scales `:69-75`; P-SCALE `:124-125` |
| 3 | The exclusive kind order and "not asked = zero" mislead; two keys with overlapping flags, and tables for holders of the means. | APPLIED | `conformance/scene/TIES1_PREREG.md:33-35`, `:47-49` |
| R1 | Take the household out of the "messages are nearer than ties" stake. | APPLIED | `conformance/scene/TIES1_PREREG.md:69-70` "Among ties outside the house" |
| R2 | Reproduce the publisher's own per-respondent counts exactly. | APPLIED | `conformance/scene/TIES1_PREREG.md:56-58`, `:63` |
| R3 | Stakes the draft lacked: coverage; whether the near excess grows with adoption; close ties on the block or under a mile. | APPLIED | `conformance/scene/TIES1_PREREG.md:64-68` S0, `:84-87` S6, `:88-91` S7, all as readings without a bar (the reviewer asked for stakes); read `TIES1_RESULTS.md:14`, `:81`, `:88` |
| R4 | The comparison with the twin's "65 % self or family" is not like for like; two bounds. | APPLIED | `conformance/scene/TIES1_PREREG.md:105-108` T4 |
| R5 | Print truncation at five names, fatigue by position, no-name respondents; don't-know is missing; an empty slot is not a tie. | APPLIED | `conformance/scene/TIES1_PREREG.md:60-62`, `:49`, `:29`; P-DK `:128`, P-EMPTY `:129` |
| R6 | If the header carries a county code the urban stake becomes a slope on density. | APPLIED | `conformance/scene/TIES1_PREREG.md:80-83` S4 |
| SC | Script `ties1/review_synthetic.py`: recorded with its result? | OPEN, FIXED NOW | `5164116c`: S3-like and S4-like results recorded in the review from a rerun (`reruns/ties1_review_synthetic.out`). Was: Its scale check is recorded (`TIES1_REVIEW.md:17-18` "0.25 to 0.44"; rerun 2026-12-09 `0.251` … `0.443`). Its two other stated checks are not recorded anywhere: S3-like gap `0.052` of the mean on 2,091 ties; S4-like read `+0.056` against a true `0.04`, gap `0.041`. Fix in "Fixes proposed" |

### conformance/scene/UNEVEN0_REVIEW.md
Reviewed: `conformance/scene/UNEVEN0_PREREG_DRAFT.md`; successor(s): `UNEVEN0_PREREG.md` (frozen), `UNEVEN0_RESULTS.md`; campaign state: closed, branch (a) (`conformance/scene/UNEVEN0_RESULTS.md:1`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | Whether an empty pixel is village decides S1; six pixel classes, S1 on suburban only. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:44-45` "An empty tile is not village"; S1 `:79-81` |
| 2 | "Exactly 225 pixels per cell" is false at the edges; state the rule and counts, print the extra columns' people, plant it. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:31-35`; P-ASSIGN `:117-119` |
| 3 | G0 gated nothing; three gates against what the twin ships, with shift and flip plants. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:71-78`; P-SHIFT, P-FLIP `:120-121`; `UNEVEN0_RESULTS.md:16-18` |
| R1 | The better deliverable is the full transition table at three grains. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:58-59` |
| R2 | S3 (unevenness falling with density) is partly arithmetic; report it. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:86-88` "a fall with density is partly arithmetic" |
| R3 | Coastal cells read uneven; no land mask. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:104-105` |
| R4 | No pilot; state the bars as the author's priors. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:91-95` |
| R5 | "The first scene certificate with a reference in hand" was not honest. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:9-14` "It is NOT a scene certificate" |
| R6 | Branch (a) overclaimed sufficiency of the tile key. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:135-137` "whether that key is enough is theirs to show" |
| R7 | The back-of-envelope expects the stakes met by a wide margin; the value is the table. | APPLIED | `conformance/scene/UNEVEN0_PREREG.md:11-14`, `:91-94` |

### conformance/crystal/ANOMALY1_REVIEW.md
Reviewed: `conformance/crystal/ANOMALY1_PREREG_DRAFT.md` at `7ef029e` (rungs 0 and I of `MATTER_SWEEP.md`); successor(s): `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md` (arm B for the gap, frozen `e5c5177`), `conformance/crystal/VACUUM_GAP1_RESULTS.md`, `conformance/gravity/MISFITS.md:64-66` (M-REFEREE-FIT-FORM, M-NAMED-POINT-SHIFTED, M-RESERVE-BREACHED), `Audit/prereview_fixtures/ANOMALY1_*.md`; campaign state: draft retired, never frozen (`conformance/crystal/ANOMALY1_PREREG_DRAFT.md:3` "Kept as drafted, for the record of what was reviewed"); the rung I redesign with arm B was "approved" and listed owed (`archive/2026-12-02/GANTT2.md:1952`) and has no entry in the current `CAMPAIGNS.md` or `GANTT3.md`.

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | Rung I is not an anomaly reading: its forced number is the published staggered mass shift (`m_eff/g = 1/(8√x)`, Dempsey et al. 2206.05308) read through a sum rule, and a chain with no anomaly physics meets S1. | APPLIED | `conformance/crystal/ANOMALY1_PREREG_DRAFT.md:3` "The forced number is the published staggered mass shift read through a sum rule, not an anomaly reading"; successor restaged as the shift with credit, `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:22` "The mass shift `m_lat = m − g²a/8` is Dempsey, Klebanov, Pufu and Zan's"; `conformance/gravity/MISFITS.md:65` |
| 2a | The referee `M_∞` is a fit linear in `1/N` where an open box goes as `1/N²`; the banked gaps are low by 1.3 to 1.7 %. | APPLIED | successor uses the box law, `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:19` "extrapolated by the box law `M_∞ + c/N²`"; `:136` "the record's retired linear-fit values"; `conformance/gravity/MISFITS.md:64` M-REFEREE-FIT-FORM. (The banked record itself is the subject of row 4.) |
| 2b | The "3.3 %" spread the bars lean on has no traceable source (the results file's `3.3e-3` is absolute, about 0.5 %). | OPEN, FIXED NOW | `0cf5315d`, `3c6bf195`: `MATTER_SWEEP.md` rung I reads `0.5 %` at `x = 4` with its sources. Was: the untraceable figure still stands in the parent note, `conformance/crystal/MATTER_SWEEP.md:75` "(`3.3 %` at `x = 4`)"; the two banked estimates are `0.660724` (`conformance/crystal/SCHWINGER2_RESULTS.md:14`) and `0.664187` (`conformance/crystal/SCHWINGER3_RESULTS.md:31`), 0.5 % apart. Fix below. |
| 2c | S1's kill `0.22` sits beside a cell `0.225`, S2's `0.16` beside `0.171`, and the `0.40` window is the maximum of the only row that kills there. | MOOT | the stakes were never frozen and the draft is retired (`conformance/crystal/ANOMALY1_PREREG_DRAFT.md:3`); the defect is now refused mechanically (`Audit/prereview_check.py` check a; `Audit/test_prereview_check.py:211-212` wants both refusals, and the suite PASSED on 2026-12-09) |
| 3 | The reserve is breached by the campaign's own points (they are small-mass points once the shift is applied), the rule does not say bare or shifted mass, it is honour-only, and a blind rung IV must sit where first-order theory fails. | APPLIED | successor's reserve states the parameter and what theory fixes inside, `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:200-202` `"meaning": {"x": "bare"}` ... `"known_inside": "mass perturbation theory fixes the vector mass to second order"`; mechanical check e (`Audit/PREREVIEW.md:55`), fixture `Audit/prereview_fixtures/ANOMALY1_with_the_shift.md` refused as wanted; `conformance/gravity/MISFITS.md:66` |
| 4 | (§3) By the box law SCHWINGER-3's continuum gap becomes `0.5654` (0.2 % from `1/√π`) where the record has `0.553116` (2.0 %); the record's own instrument should be re-read and, if it stands, a dated correction made. | OPEN, NEEDS A RUN | `conformance/crystal/SCHWINGER3_RESULTS.md:31-35` still carries `0.664187` and "Continuum extrapolation over the three M_∞(x) → 0.553116"; root `TIERS.md:71` repeats "`M_V/g = 0.553116`, `2.0 %` from the continuum". Run: SCHWINGER-3's own continuum extrapolation applied to the box-law `M_∞` the Rust instrument already holds at `x = 4, 9, 16` (`0.673505, 0.637595, 0.619549`, `conformance/crystal/vacuum_gap1/rust_runs/gate.log`; `VACUUM_GAP1_PREREG_DRAFT.md:93-95`); it reads the continuum `M_V/g` against `1/√π`. Then the record and the `TIERS.md` row move in one batch (the lead's, as a root document). |
| R1 | (§2) In a two-site-translation-invariant state the hopping terms cancel over an even window, so the "remainder that shrinks with `x`" is zero in the bulk and should be printed as a free meter of boundary contamination. | OPEN, THE LEAD'S | no successor drafts rung I; see R3's question |
| R2 | (§4) Credit rung I as a re-finding of the staggered mass shift read through a sum rule, and rename it. | APPLIED | `conformance/crystal/ANOMALY1_PREREG_DRAFT.md:3`; successor named VACUUM-GAP-1 with the credit at `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:22-29` |
| R3 | (§4) Run arm A (`μ = 0`) and arm B (`μ = −¼`), stake the anomaly's own content (naive form, gap from the hop alone, `w₀`) on B with A as the contrast that must fail by its `w₀`. | OPEN, NEEDS AN AMENDMENT | arm B for the GAP is run and met (`conformance/crystal/VACUUM_GAP1_RESULTS.md:8`); the `w₀` / screening content was deferred, `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:139` "S3 ... DEFERRED to a later amendment, not in this freeze". Amendment content: S3 of VACUUM-GAP-1 at `x = 7`, both arms, reading the centre-field response `w₀` (`field_response`, in the engine, unread); stake `w₀(μ = 0)` itself against the first-order `2√π e^γ m_h/g = 0.298` with the `O(m²)` truncation stated; void the ratio unless `w₀(μ = 0)` lies in `[0.2, 0.4]`; stake the ratio `w₀(−¼)/w₀(0)` with a bar derived from the arm-difference budget (not the abandoned Python cell), its floor sourced against the finite-size value `e^{−ML/2} ≈ 3e-3` at `N = 54`; `χ = 48` check at the largest size; response plants at `x = 49` (heavy chain, the ratio's paper value about 9) run and firing before any read; and say that S3 adds information only where the response and the gap disagree (`VACUUM_GAP1_REVIEW.md` M7). |
| R4 | (§4) Re-extrapolate the referee under a dated correction to SCHWINGER-3, or drop it and stake `w₀` against the closure prediction as a formula. | APPLIED | successor drops the banked referee for its own box-law gate and a formula prediction (`conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:88-99`, `:135`); the SCHWINGER-3 correction itself is row 4 |
| R5 | (§4) Bars calibrated on the `3ω₁` row, off cell edges, with the defect shown over a range of windows. | OPEN, THE LEAD'S | the rung I (`w₀`, closure) stake was never redrafted; question: is ANOMALY-1's rung I redesign (approved 2026-11-23, `archive/2026-12-02/GANTT2.md:1952`) still owed beside VACUUM-GAP-1's deferred S3, and under which campaign number? |
| R6 | (§4) Steps of `0.02` and `0.01`; the light-cone table fixed (`0.37` at `N = 20`, `0.42` at `N = 22`, `x = 4`); branches per `x`; a branch for a failed linearity gate; the naive plant's void routed to the refuted branch. | OPEN, THE LEAD'S | `conformance/crystal/ANOMALY1_PREREG_DRAFT.md:241` table unchanged (`4 \| 0.37 \| 0.42 \| 0.48`); same question as R5 |
| R7 | (§4) Rewrite the reserve: the massless chain is an interior small-mass line; say which mass; say the first-order surface is known. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:200-202` (bare `x`, the shift named, `known_inside`) |
| R8 | (§4) Commit the instrument before the freeze. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:70-72` (instrument commits `f41fd30` ... `978d9e1`, byte-identity to the frozen head); results at instrument commit `e5c5177`, `conformance/crystal/VACUUM_GAP1_RESULTS.md:3` |
| R9 | Misfits contacted and not named (M-ONE-MODEL-DELTA, M-JOINT-PASS-REGION, M-FLOOR-UNSTAKED, M-KINEMATIC-NONLOCAL, M-FOREIGN-DOMAIN-CORROBORATION, M-STALE-INSTRUMENT); M-EXTRAPOLATED-HOLE aimed at the wrong defect. | MOOT | draft retired (`conformance/crystal/ANOMALY1_PREREG_DRAFT.md:3`); the fit-form hole registered as its own id, `conformance/gravity/MISFITS.md:64` |

### conformance/crystal/KINK0_ANOMALY0_REVIEW.md
Reviewed: `conformance/crystal/KINK0_PREREG_DRAFT.md` and `conformance/crystal/ANOMALY0_PREREG_DRAFT.md` (2026-11-11); successor(s): `conformance/crystal/KINK0_PREREG_V2_DRAFT.md`, `conformance/crystal/KINK0_PREREG.md` (frozen `5786412`), `conformance/crystal/KINK0_RESULTS.md` (read, branch (a)); for ANOMALY-0: `conformance/crystal/MATTER_SWEEP.md`, `conformance/crystal/ANOMALY1_PREREG_DRAFT.md`, `conformance/crystal/baryo0/baryo0.py`; campaign state: KINK-0 closed (`conformance/crystal/KINK0_RESULTS.md:1` "READ: branch (a), as a CONFIRMATION"); ANOMALY-0 retired (`conformance/crystal/ANOMALY0_PREREG_DRAFT.md:3` "REDESIGN ... not a candidate for a freeze"). The second review of KINK-0 is recorded only inside `KINK0_PREREG.md:155-165` and header `:13-18`; its rows are 2R1 to 2R12.

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 0 | KINK-0's stakes were seen at three of six sizes at the draft's point, so any freeze moves to an uncomputed point with a declared pilot at a third. | APPLIED | `conformance/crystal/KINK0_PREREG.md:45-46` "`x = 3`; `m/g = 0.8` ... and `m/g = 0.15`"; pilot `x = 5`, `:62` |
| A1 | ANOMALY-0's S3 (the `τ = 0⁺` rate) is the lattice f-sum rule, true of any hopping, guaranteed to approach `−2/π`; its bar is slack and its kill cannot fire. | MOOT | ANOMALY-0 retired, `conformance/crystal/ANOMALY0_PREREG_DRAFT.md:3` "S3 is a sum rule and not an anomaly reading"; the next draft does not stake it, `conformance/crystal/ANOMALY1_PREREG_DRAFT.md:16` "enters as an exact sum rule that cannot fail and is NOT staked" |
| A2 | ANOMALY-0's S4 named the open-chain box gap where the midpoint field oscillates at the infinite-volume gap, its clean window is under half a period, and one unit of field is not linear response (`13 %` low at `ε = 1`). | MOOT | `conformance/crystal/ANOMALY0_PREREG_DRAFT.md:3` "S4 named the wrong referee"; the review's own "3.3 %" figure here is the one ANOMALY-1's review found untraceable (see ANOMALY1 row 2b) |
| A3 | The engine cannot take the readings: `tdvp::expectation` returns a real part so `⟨J_n⟩` reads `0`, `E_n K_n` needs an accumulator, G1 may compare a run with itself, and G0's energy bar cannot fail. | MOOT | `conformance/crystal/ANOMALY0_PREREG_DRAFT.md:3` "the engine cannot yet read a current"; the engine reader is listed as rung 0's owed work, `conformance/crystal/MATTER_SWEEP.md:74` (see row S-ii) |
| D1 | The draft's S1 omitted the factor `x` in `dL_n/dτ = −x J_n`. | APPLIED | `conformance/crystal/MATTER_SWEEP.md:47` "`dL_n/dτ = −x J_n`" |
| D2 | `dJ_n/dτ = −{E_n, K_n} + x(σᶻ_n − σᶻ_{n+1}) + x(K⁽²⁾_n − K⁽²⁾_{n−1})`; the hopping part telescopes to a window's ends. | APPLIED | `conformance/crystal/MATTER_SWEEP.md:48-49` |
| D3 | `⟨K_n⟩` alternates link to link on an open chain, so a bulk reading must average an even number of links. | APPLIED | `conformance/crystal/MATTER_SWEEP.md:75` "`Σ J` over an even window" |
| D4 | Under continuous TDVP S1 is exact at any bond dimension and tests only step and reader; S2's residual measures truncation and is a better gauge than G1. | MOOT | ANOMALY-0 retired (`conformance/crystal/ANOMALY0_PREREG_DRAFT.md:3`); no TDVP stake has been drafted since |
| H1 | An honest anomaly reading stakes that the source is the field times a number at all times, the remainder after `{E, K}` shrinking with `x`. | APPLIED | carried into `conformance/crystal/MATTER_SWEEP.md:75` (rung I's kill), then corrected by one term in `conformance/crystal/ANOMALY1_PREREG_DRAFT.md:22-25` |
| S-i | The operator identity and S1 go in an exact-diagonalisation note, no freeze. | APPLIED | `conformance/crystal/MATTER_SWEEP.md:41-49` |
| S-ii | An instrument campaign gates the evolver and a complex two-site reader on the Schwinger model against the dense propagator at `N ≤ 12` before anything real-time is staked. | OPEN, NEEDS A RUN | named and not built on the engine, `conformance/crystal/MATTER_SWEEP.md:74` ("a complex two-site reader ... two-site evolution"); `engine/crates/q8-mps/src/tdvp.rs` has no current reader; the Python ladder `conformance/crystal/baryo0/baryo0.py:77` reads `J_n` with no preregistration (`conformance/gravity/MISFITS.md:66`). Run: the kernel/engine reader for `J_n` and `{E_n, K_n}` gated against the dense propagator at `N ≤ 12`, reading the identities of `MATTER_SWEEP.md` §1 to round-off. |
| S-iii | A plasma-frequency campaign, named PLASMA-0 and not called an anomaly reading: one static charge at the end, amplitudes 1 and 2, a cosine fit before the ends' signal, against the infinite-volume gap. | OPEN, NEEDS A RUN | named next and not drafted, `conformance/crystal/KINK0_RESULTS.md:86-88`; `conformance/crystal/MATTER_SWEEP.md:97`. Run: PLASMA-0 as specified, reading the fitted frequency against the box-law `M_∞` |
| S-iv | The static `⟨K⟩` should not be a campaign. | APPLIED | no such campaign; `conformance/crystal/ANOMALY1_PREREG_DRAFT.md:16` stakes no coefficient |
| K1 | KINK-0's S3 (`X/N` in `[0.40, 0.60]`) does not tell a kink from no kink; the sign of `ΔE` and the in-sector gap do. | APPLIED | `conformance/crystal/KINK0_PREREG.md:94-99` (S3 on `δ(18)/δ(12)` and its direction), `:100-105` (S4 on the sign of `ΔE₋`) |
| K2 | S4 passes by construction (three points, two parameters). | APPLIED | `conformance/crystal/KINK0_PREREG.md:104` "No fit is staked"; `:116-117` |
| K3a | P-BACKGROUND is false as worded; the exact identity is `E₀(Q; α) = E₀(−Q; α + Q)`. | APPLIED | `conformance/crystal/KINK0_PREREG.md:57-58`, `:124-127` |
| K3b | P-PINNED adds a constant if read literally, and the unplanted reading already lies outside the band it was meant to leave. | APPLIED | `conformance/crystal/KINK0_PREREG.md:128-131` (signed moves, "a reader blind to the sign cannot pass") |
| K3c | The witness `no_lone_charge` does not apply to a charged sector. | APPLIED | `conformance/crystal/KINK0_PREREG.md:174` witness is `CIRISHolon.SceneCharge.gpop_total` |
| K4 | S2 is true for a trivial reason; stake the distance from the end, not `X/N`. | APPLIED | `conformance/crystal/KINK0_PREREG.md:89-93` "distance from the right end"; `:112-113` |
| K5 | Confirmed: `Q = −1` is the degenerate sector at `α = +½`, the mass-sign plant fires, the anomaly arithmetic is right. | APPLIED | a confirmation, used by the freeze: `conformance/crystal/KINK0_PREREG.md:55-58`, `:122-123` |
| K6 | The cleaner statement is two static opposite charges in the neutral sector, energy linear in separation at `α = 0` and flat at `α = ½` above the transition (Coleman's form). | OPEN, NEEDS A RUN | not adopted by the freeze; named next, `conformance/crystal/KINK0_RESULTS.md:88-90`; the engine's mass term and background now exist (`Schwinger::with_mu`, `with_alpha`, `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:34-35`). Run: `E₀(d)` for a static `±1` pair at `α = 0` and `½`, heavy mass, reading the slope against the string tension and its vanishing |
| K7 | Smallest honest KINK-0: `x = 3`, `m/g = 0.8` and `0.15`, a declared pilot, `N = 12…18`, staking end-distance, the gap's closing, the sign of `ΔE`, and the two corrected plants. | APPLIED | `conformance/crystal/KINK0_PREREG.md:45-46`, `:86-131` |
| F1 | "Hamer and Kogut" as a two-author credit for the spin form is doubtful, and the engine's module headers carry the same phrase. | OPEN, FIXED NOW | `f83c6ea0`: doc comments of `q8-mps/src/schwinger.rs:1` and `holon-render/src/hadron.rs:286` credit Banks, Susskind and Kogut (1976) and Hamer, Kogut, Crewther and Mazzolini (1982). Left as written: frozen `SCHWINGER4_PREREG.md:44`, `GF2A_QCD2_PREREG.md:39`, and `instrument/dmrg_schwinger.py:4` (pinned in `instrument/PROVENANCE.sha256`). Was: fixed in the freeze, `conformance/crystal/KINK0_PREREG.md:32-34` (Banks, Susskind and Kogut 1976; Hamer, Kogut, Crewther and Mazzolini 1982); still in the engine, `engine/crates/q8-mps/src/schwinger.rs:1` "in the Hamer–Kogut spin form" (also `engine/crates/holon-render/src/hadron.rs:286`, `conformance/crystal/instrument/dmrg_schwinger.py:4`). Fix below. |
| F2 | ANOMALY-0's "Why" overreached: `Σ J_n` on a staggered chain is the vector current, and its branch (a) sentence would hold for free fermions. | MOOT | `conformance/crystal/ANOMALY0_PREREG_DRAFT.md:3` (retired) |
| F3 | Order: KINK-0 first, then the instrument gate, then PLASMA-0; the engine gains a mass term and a non-integer background once, gated. | APPLIED | KINK-0 ran first (`conformance/crystal/KINK0_RESULTS.md:1`); mass and background added once and tested against an independent dense build, `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:34-35` (`engine/crates/q8-mps/tests/vacuum_gap_identity.rs`). The gate and PLASMA-0 are rows S-ii and S-iii. |
| 2R1 | (second review) The campaign's point is bracketed on both axes by the reviewer's grid, so the run is a confirmation, not a blind read. | APPLIED | `conformance/crystal/KINK0_PREREG.md:13-18`; `conformance/crystal/KINK0_RESULTS.md:9-15` |
| 2R2 | Use light mass `0.05` for about twice the contrast. | APPLIED | declined with its reason where a reader meets it, `conformance/crystal/KINK0_PREREG.md:71-75` "choosing the point with the larger effect after seeing the grid would be choosing for the result" |
| 2R3 | Confirm the instrument line by line and add its referee as a gate. | APPLIED | `conformance/crystal/KINK0_PREREG.md:82-85` (G0b) |
| 2R4 | A fixed start vector and an independently computed residual. | APPLIED | `conformance/crystal/kink0/kink0.py:60` `v0=start`, `:62` residual; `conformance/crystal/KINK0_PREREG.md:183` |
| 2R5 | The draft's S2 could not fail on either clause; stake the contrast between backgrounds. | APPLIED | `conformance/crystal/KINK0_PREREG.md:89-93` |
| 2R6 | S3 needs a direction clause. | APPLIED | `conformance/crystal/KINK0_PREREG.md:95-98` |
| 2R7 | S4's light clause is a reading of the chain's end, not the vacuum. | APPLIED | `conformance/crystal/KINK0_PREREG.md:101-103` |
| 2R8 | "The 9 left links" made exact. | APPLIED | `conformance/crystal/KINK0_PREREG.md:129` "links `0` to `8`" |
| 2R9 | Branch (m) tightened so it is not an escape hatch. | APPLIED | `conformance/crystal/KINK0_PREREG.md:144-147` |
| 2R10 | A branch (v) for a solve that raises. | APPLIED | `conformance/crystal/KINK0_PREREG.md:142-143` |
| 2R11 | Branch (a) loses "at `m/g = 0.15` it is not", which the stakes do not deliver. | APPLIED | `conformance/crystal/KINK0_PREREG.md:148-152`, `:163-164` |
| 2R12 | The review's batches drove the load average above 300. | APPLIED | disclosed, `conformance/crystal/KINK0_PREREG.md:164-165`; `conformance/crystal/KINK0_RESULTS.md:74-75` |

### conformance/crystal/VACUUM_GAP1_REVIEW.md
Reviewed: `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md` draft 1 (`cc5e5bb`) and draft 2 (`22d49c7`, head `430b875`); successor(s): the same file, frozen (`e5c5177`), with its response tables `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:278-317`, `conformance/crystal/vacuum_gap1/rust_runs/README.md:18-23`, `conformance/crystal/VACUUM_GAP1_RESULTS.md`; campaign state: closed, all four stakes MET, branch (a) (`conformance/crystal/VACUUM_GAP1_RESULTS.md:3,8`). Rows prefixed 2 are the second pass.

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| B1-i | §5 holds a literal `<<PLANTS>>` token and no plant table. | APPLIED | §5 is filled, `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:102-127`; the token occurs only in the response table `:281` |
| B1-ii | A Rust `plants` mode printing the `x = 49` fits, differences, ordering test and a verdict per plant. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:119-124` (engine lines), `conformance/crystal/vacuum_gap1/rust_runs/plants_verdict.log` |
| B1-iii | P3 re-specified where the free chain converges, fire rule typed first, the silent case routed to a named branch. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:116` (`χ = 48`, sizes, "A silent P3 lands in branch `e3`"), `:185` |
| B1-iv | P2b, P2c, P4-* defined with run specs or removed (P4-heavy on the wrong observable). | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:115` (P2c), block `:235`; P2b and P4 absent |
| B1-v | S3 plants run, or S3 moved out of this freeze. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:139` "S3 ... DEFERRED to a later amendment"; the amendment owed is ANOMALY1 row R3 |
| B2 | The outcome space has no VOID branch and no per-point validity rule. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:82-84` (validity, VOID), `:186` (v1–v4) |
| B3 | The draft and its commit message contradict each other on whether the audit tools ran. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:196`; raw output `conformance/crystal/vacuum_gap1/rust_runs/audit_output.txt`; re-run 2026-12-09: `prereview_check.py` PASSED on the frozen file |
| M1 | The licence states "to 1 %" of the excess where the stakes reach 7.7 % and 10 % of it; name the object. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:19` "The object"; `:137` "`10 %` of the excess"; branch (a) `:191` |
| M2 | Stake the arm difference `D(7)`, which cancels shared bias. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:138` (SD); met, `conformance/crystal/VACUUM_GAP1_RESULTS.md:21` |
| M3 | State the formula's truncation (`O(m³)`, series in `M²`) and replace "UNVERIFIED" by the eq. (6) derivation. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:47-53` |
| M4 | Say the shift was derived for periodic chains and only shown qualitatively for open ones. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:43-45`, `:24-25` |
| M5 | Write the convention's three-line derivation. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:37-39` |
| M6 | S2's bar scaling has a slip (0.25 %, not 0.5 %) and the wrong sign; the `x = 0.5` pilot is another regime. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:137` "deliberately WIDE ... The `x = 0.5` pilot ... is a different regime" |
| M7 | S3 measures a quantity never predicted (`w₀ = 2√π e^γ m/g`), its bar is assumed, a cell is from the abandoned Python instrument, its floor has no source. | APPLIED | by deferral, `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:139` (prediction kept as amendment material, Python cell deleted); the reviewer accepted "FIXED by deferral" (`conformance/crystal/VACUUM_GAP1_REVIEW.md:258`) |
| M8 | The `χ = 48` check is at the smallest size; move it to the largest, give the bar a source. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:78` |
| M9 | The reserve guard lifts for the whole region once the variable is set; whitelist the run list and require a plant verdict file. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:160-162`; `engine/crates/q8-mps/src/campaign.rs:95-97` |
| M10 | Branch wording: r7 calls the retrodiction a fit; r12 blames physics before the instrument; (a) per M1. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:187-191` |
| M11 | Credits missing (2305.04437, Angelides et al., Bañuls et al., Byrnes et al., BSK, Hamer et al.); the numbers are "blind to us", a reproduction with a new arm. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:22-29` |
| N1 | State the `1/N²` fit-form bias budget. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:64-66` |
| N2 | The plants run at shorter sizes and test sign, identity and slope, not the 1.5 % bar. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:108` "Scope, said plainly" |
| N3 | Disclose the killed `rc -9, 600 s` run. | APPLIED | `conformance/crystal/vacuum_gap1/rust_runs/README.md:20` |
| N4 | Logs print no instrument commit; print commit and clean-tree flag, run only from the frozen commit. | APPLIED | `conformance/crystal/vacuum_gap1/rust_runs/staked_runs.log:2` "instrument commit: e5c51776... tree clean: yes" |
| N5 | The S3 ratio and the band tests are by hand; make them engine modes. | APPLIED | `vacuum_gap1 verdict`, `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:164`; engine verdict line `conformance/crystal/VACUUM_GAP1_RESULTS.md:8`. Two stale sentences remain in the frozen file (`:177` "`SD = ...` by hand from the two `fit` lines"; `:303` N5 row "C: ... by hand"); an incidental fix is proposed below for the results file |
| N6 | The `c/c_box` window is a diagnostic; give its source. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:83` "a DIAGNOSTIC, not a physics bound" |
| N7 | The "old linear-fit values" row is a retired number, not a rival. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:149` |
| N8 | "No free parameter" should read "no fitted parameter in the formula". | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:16` "with no fitted parameter in the formula" |
| N9 | Say in §9 that the reserve's `except` points are declared campaign points. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:201` `no_shift_reason` |
| 2A-B3 | Commit the audit tools' raw output beside the draft. | APPLIED | `conformance/crystal/vacuum_gap1/rust_runs/audit_output.txt` |
| 2A-M3 | "`9 × 10⁻⁴` at most" is an order-one estimate, not a bound; say "of order". | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:138` "of order `9 × 10⁻⁴`: an order-one-coefficient estimate, not a bound" |
| 2B1 | The budget's assumptions (loo, `χ` error per arm) must be validity conditions. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:83` (loo `4 × 10⁻⁴`), `:138` |
| 2B2 | Any re-run of one arm re-runs both at one `χ`. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:84`, `:175` |
| 2B3 | Say the bar is conservative, not tight, against its `x = 49` calibration. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:138` "The bar is conservative, not tight"; `:269` |
| 2B4 | P2d is a calibration of SD, not a plant of its rule; label it so. | APPLIED | block id `P2d-calibration-of-SD`, `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:236` |
| 2C1 | §5 contradicts itself on P3's timing; delete "both before any reading it governs" and add that P3 fires under every size choice. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:116` "typed AFTER seeing those three readings (disclosed) ... fires on every choice of three of the four" |
| 2C2 | Say what P3 does not test and label its block plant "extrapolation plant, all stakes". | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:116` "What P3 does not test", block id `P3-extrapolation-all-stakes` `:237` |
| 2D1 | v3 and v4 are mis-ordered and v4 is unreachable. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:186` (v1 = S1 … v4 = SD with valid arms, "unreachable while the arm rules stand") |
| 2D2 | A VOID swallows a BETWEEN elsewhere; report the other stakes as read. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:186` "Under every v branch the other stakes are reported as read" |
| 2F1 | The whitelist ignores the sweeps argument; pin `sweeps == 14`. | APPLIED | `engine/crates/q8-mps/src/campaign.rs:97` `r.sweeps != 14` |
| 2F2 | Say the verdict file is honour-based. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:162` "The verdict file is honour-based" |
| 2F3 | Move the guard into a tested pure function and add a process-level refusal test. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:162`; `engine/crates/q8-mps/tests/vacuum_gap_guard.rs` |
| 2F4 | A run killed at the scheduler limit needs a rule. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:85` "A killed run is not a reading" |
| 2G-N4 | Add the byte-identity sentence for the numerical sources. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:72` "**Byte-identity:**" |
| 2G-N5 | A `verdict` engine mode, tested against every table cell, prints each stake and the branch. | APPLIED | `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:164`; `engine/crates/q8-mps/tests/vacuum_gap_verdict.rs`; `conformance/crystal/VACUUM_GAP1_RESULTS.md:8` |
| 2H1 | Block plants map to stakes loosely (block P1 is a level, prose P1 a difference); relabel or say the prose governs. | MOOT | campaign closed MET (`conformance/crystal/VACUUM_GAP1_RESULTS.md:8`); not done in the frozen text: block `P1` still `"stake": "S2a", "lands": 0.628043` (`conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:233`) against prose P1 a difference (`:113`), and §9 carries no "prose governs" sentence |
| 2H2 | P2's paper value is `0.031865` in spec and prose and `0.031866` in the engine; make one number. | APPLIED | the draft uses `0.031866` throughout (`conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md:114`, `:236`); the pre-run spec keeps its typed `0.031865` (`conformance/crystal/vacuum_gap1/rust_runs/PLANTS_SPEC.md:12,14`), which is a record typed before the runs and is not edited |

### conformance/replace1/TIER_TREND0_REVIEW.md
Reviewed: `conformance/replace1/TIER_TREND0_PREREG_DRAFT.md` at `b29c75a`; successor(s): none drafted; the tier table corrected the same day (`archive/2026-12-02/OBJECT.md:415-424`, now `TIERS.md:75`); the question lives on as campaign 31 (`CAMPAIGNS.md:35-36`, root); campaign state: draft retired, never frozen (`conformance/replace1/TIER_TREND0_PREREG_DRAFT.md:3` "REDESIGN ... Kept as drafted").

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The reasoning stake reads RISES for any autocorrelated block (`O = 2φ²/(1 + 2φ²)`), so it cannot tell carried from persistent; a real target needs a level above the chains. | MOOT | `conformance/replace1/TIER_TREND0_PREREG_DRAFT.md:3` "the reasoning stake cannot tell carried from persistent ... Kept as drafted" |
| 2 | `O` is not a unit: it moves with the target, a column's scale, a redundant chart and the order (`0.00` against `0.79` on seed 0), so no cross-tier comparison of `O` is meaningful. | OPEN, THE LEAD'S | the finding was written into the tier table on 2026-11-23 ("There is no unit in which an organised share can be compared across tiers", `archive/2026-12-02/OBJECT.md:422-425`) and that sentence is not in the current `OBJECT.md`; root `CAMPAIGNS.md:35-36` campaign 31 promises "the organised share measured at each tier". Question: does campaign 31 adopt the review's quantity (the organised block's increment on the level above's state, as a fraction of the target's predictable variance), and does `OBJECT.md` carry the "no common unit" sentence again? |
| 3 | The calibration misfiles the fluid: its `0.031` is one step of the count block, jointly `−0.0025, −0.0048, +0.0003`, and the count block is a second chart of the density mode (static); `OBJECT.md`'s tier table had the same misfiling. | APPLIED | `TIERS.md:75` "the count block, a second chart of the density mode and so redundant with the carried density, also at `≤ 0.003`"; corrected in commit `2429454c` (`archive/2026-12-02/OBJECT.md:417`) |
| 4 | (§2) The molecule stake is not a prediction: intramolecular forces cannot move the centre of mass, and both rivals predict LOW. | MOOT | `conformance/replace1/TIER_TREND0_PREREG_DRAFT.md:3` "the molecule stake is fixed by banked arithmetic" |
| 5 | (§3) Target, temperature and lag move the price more than tier does (`+0.0283 → +0.0002` within one tier), and the whole trend is one number at 2.2 standard errors, which the record calls "one SE from its null". | OPEN, FIXED NOW | `14587f68` (`OBJECTIVE1_RESULTS.md` reads 2.2 SE with its numbers) and `625d434e` (the declaration `tiers.fluid_element` re-digested; `holonc --check --vectors` exit 0, 56 hold, 0 fail). The review's point that target, temperature and lag move the price more than tier does stands with campaign 31. Was: the "one SE" sentence stands at `conformance/replace1/OBJECTIVE1_RESULTS.md:181-182`; the record's own numbers are `+0.0164 ± 0.0081` against the permutation null `−0.0013` (`conformance/replace1/REPLACE1_RESULTS.md:92,214`), 2.2 SE. Fix below. (The "tier unmeasured" half is row 2's question.) |
| 6 | (§4) First, a replication of the conscience block's price on chains never read; kill: the price within one SE of its permutation null. | OPEN, NEEDS A RUN | no such run in the tree. Run: the conscience block's removal price on fresh, unread reasoning chains with its permutation null, reading whether it stays above one SE of the null (record: `+0.0164 ± 0.0081`, null `−0.0013`) |
| 7 | (§4) Then, on the lead's word only, a task-level target from the trace directories; kill: share `≤ 0.05` at SE `≤ 0.02`. | OPEN, THE LEAD'S | the review makes it the lead's word; question: authorise a task-level target from the trace directories for campaign 31? |
| 8 | Bars derived and not chosen (`0.05` is the wrong number plus a margin). | MOOT | draft retired, `conformance/replace1/TIER_TREND0_PREREG_DRAFT.md:3`; binds any stake drafted for campaign 31 |
| 9 | A plant-failure branch separate from NOT COMPARABLE. | MOOT | as row 8 |
| 10 | A label-shuffle plant (moving tokens across the static/organised label takes `0.028` to about `0.4`, M-TAG-AS-PROPERTY). | MOOT | as row 8 |
| 11 | The QVM views admitted or excluded on a rule that also applies to reasoning. | MOOT | as row 8 |
| 12 | Misfits contacted and not named (M-TAG-AS-PROPERTY, M-EMPTY-SECTOR, M-FLOOR-UNSTAKED, M-MAX-OVER-SUCCESSES, M-UNTESTED-GAP, M-BASE-RATE-OMITTED, M-PRESENTATION-VERDICT, M-KILL-DISSOLVED). | MOOT | as row 8 |

### conformance/water_observatory/SEAM_NS0_REVIEW.md
Reviewed: `conformance/water_observatory/SEAM_NS0_PREREG_DRAFT.md` at `578b2cc`; successor(s): `conformance/water_observatory/RESPONSE1_RESULTS.md:221-245` (CORRECTION of the same commit), `conformance/water_observatory/READER_PLANT0_PREREG_DRAFT.md` (draft, unbuilt, for finding 2), `TIERS.md:300` (the variant), `Audit/prereview_fixtures/SEAM_NS0_as_drafted.md`; campaign state: draft retired, never frozen (`conformance/water_observatory/SEAM_NS0_PREREG_DRAFT.md:3`); "where the hydrodynamic view opens" listed owed (`GANTT2.md:125`).

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | S1's defect lands astride both bars (`0.15–0.21` against `0.2`, `0.25–0.36` against `0.3`), the graded mode and window are unstated, and P2 reads `0.14`/`0.25` under the `0.3` it must exceed, so the draft voids itself. | MOOT | `conformance/water_observatory/SEAM_NS0_PREREG_DRAFT.md:3`; refused mechanically, `Audit/test_prereview_check.py:205-209` (all three wanted refusals; suite PASSED 2026-12-09) |
| 2 | RESPONSE-1's "overdamped at 50 m/s" looks like the reader's window rule at SNR 6–9 (a port labels an underdamped mode OVERDAMPED 65–97 % of the time); PR-2 was never fired at that SNR. | OPEN, NEEDS A RUN | recorded as reported and not adopted, `conformance/water_observatory/RESPONSE1_RESULTS.md:241-244`; the test is drafted and unbuilt, `conformance/water_observatory/READER_PLANT0_PREREG_DRAFT.md:3-5` "NOT FROZEN ... the Rust harness is written and UNBUILT". Run: READER-PLANT-0, the record's own `fit_relaxation` fed planted underdamped modes at the 50 m/s arms' SNR (6.4, 9.4, 6.8), reading the OVERDAMPED fraction against the port's frozen prediction |
| 3 | Neither S3 nor the variant is forced: S3 picks one of three criteria with an unstated order-one factor, misses the acoustic criterion, and the inertial one reads 3,850 m/s with the record's longitudinal viscosity, not 1,180. | MOOT | `conformance/water_observatory/SEAM_NS0_PREREG_DRAFT.md:3` "S3 and §10's variant are not forced"; `TIERS.md:300` "not forced and not blind" |
| 4 | (§2) "2,171 core-s/ps" was corrected twice on the record. | MOOT | in the retired draft only (`conformance/water_observatory/SEAM_NS0_PREREG_DRAFT.md:3`); the corrections stand at `conformance/water_observatory/RESPONSE1_PREREG.md:118-120` |
| 5 | (§2) "0.460 at 16 cells and 0.429 at 4" are single-seed values set beside a pooled `0.180`; pooled like-for-like are `0.423` and `0.275`. | MOOT | retired draft only (`:3`) |
| 6 | (§2) "h is about half a rattle amplitude" misreads Amendment 5, which gives no amplitude. | MOOT | retired draft only (`:3`) |
| 7 | (§2) "The chart is banked within budget" holds at 200 m/s only; at 50 m/s it reads `0.315 ± 0.087`. | MOOT | retired draft only (`:3`) |
| 8 | (§2) Constants carried out of regime: `λ₂`, the `0.2`/`0.3` bars, transverse `η` on a longitudinal mode, `ν` and `c_s` from 23.5 Å at 3–6 Å, the 350 fs bond memory. | MOOT | retired draft only (`:3`) |
| 9 | (§3) The "outside linear response" sentence is prereg branch (f), which also owes a 20 m/s arm that was never run. | OPEN, NEEDS A RUN | branch (f) "`v_d = 20` is added", `conformance/water_observatory/RESPONSE1_PREREG.md:114-115`; the results take branch (f)'s sentence (`conformance/water_observatory/RESPONSE1_RESULTS.md:115-120`) with no 20 m/s arm in the tree. Run: RESPONSE-1's `v_d = 20` arm, reading the driven density and current modes against the 50 m/s law |
| 10 | (§3) The cleaner rung 0: the equilibrium correlation function predicts both drives with no fit, by fluctuation and dissipation (the density autocorrelation crosses zero at 400–500 fs). | OPEN, NEEDS A RUN | staged as arm E of an unfrozen draft, `conformance/water_observatory/READER_PLANT0_PREREG_DRAFT.md:68`, `:219-221`. Run: the equilibrium law (fit to the banked equilibrium density autocorrelation) predicting the 50 and 200 m/s responses, read against both |
| 11 | (§4) The sound crossover variant is a re-finding (Sette et al. 1996; Teixeira et al. 1985), out of reach of the box, not forced, not blind. | APPLIED | `TIERS.md:300` "it would be a convergent finding on water's known crossover, not forced and not blind, and the box sits within the crossover, so it is owed only as a measurement" |
| 12 | (§5) "The model's sound speed is about twice water's" compares a `k = 0.27 Å⁻¹` reading with water's long-wavelength value. | APPLIED | `conformance/water_observatory/RESPONSE1_RESULTS.md:221-238` (CORRECTION); the sentence is gone from `STANCE.md` and `GANTT2.md` (git grep, 2026-12-09) |
| 13 | (§6) Define the graded mode and a fixed window (≥ 785 fs) on which a planted threefold damping change reads above the kill and a planted same law below the budget, on the carrier's noise. | OPEN, NEEDS A RUN | no SEAM-NS-0 redesign drafted (owed, `GANTT2.md:125`). Run: the redrafted rung 0 with these two plants shown on the carrier's noise before its freeze |
| 14 | (§6) Fit the 50 m/s law by whole-form least squares on the aligned mode, not from the banked rates; banked rates out of the gate. | OPEN, NEEDS A RUN | as row 13 |
| 15 | (§6) A fit-through plant: fit at the 50 m/s SNR, predict at four times the amplitude. | OPEN, NEEDS A RUN | as row 13 |
| 16 | (§6) The equilibrium walks as the zero-drive law. | OPEN, NEEDS A RUN | as row 10 |
| 17 | (§6) Drop S3 until rung 0 exists; move §3.1 and the variant to a note outside any freeze. | APPLIED | `TIERS.md:300` (the variant as an owed measurement, outside any freeze); no S3 drafted |
| 18 | Misfits contacted and not named (M-SORTS-NOT-SEPARATES, M-IDLE-CALIBRATED-TIMEOUT, M-VALIDATED-NOT-WIRED, M-TRUNCATION-AS-ERRORBAR, M-INEQUALITY-READ-AS-EQUALITY, M-CHEAPER-THAN-ITS-PRICE, M-EXTRAPOLATED-HOLE, M-POPULATION-CHOICE). | MOOT | retired draft (`:3`); the first is registered with this case, `conformance/gravity/MISFITS.md:36` (ii) |

### conformance/water_observatory/FIELD3_RESULTS.md (section 6, the adversarial review of the engine change)
Reviewed: FIELD-3's engine change (the seam, `engine/crates/holon-render/src/seam.rs`, `sim.rs`); successor(s): FIELD-4 to FIELD-9 records; campaign state: FIELD-3 read (`conformance/water_observatory/FIELD3_RESULTS.md:12`).

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | The wall's virial posted `+r·F` where the convention is `Σ r·dU/dr`. | APPLIED | `engine/crates/holon-render/src/sim.rs:3741` `virial += x[0] * gr[kk][0] + ...` (r·∇U), `:3747` |
| R2 | The field's virial had the same sign error since FIELD-1. | APPLIED | `engine/crates/holon-render/src/sim.rs:3898-3903` "the sector's term is −E ... found by FIELD-3's review"; entered in FIELD-1's record, `conformance/water_observatory/FIELD_RESULTS.md:83` |
| R3 | The seam and an acuity frame would double-post through the shared pair loop. | APPLIED | `engine/crates/holon-render/src/seam.rs:1201-1204` (`AcuityFrameSet`), `sim.rs:3761` |
| R4 | The far and many-body sectors are not fenced by the seam rule. | APPLIED | `engine/crates/holon-render/src/seam.rs:1207-1209` (`FarSectorDeclared`, `ManyBodySectorOn`) |
| R5 | The fence's R-3 guard ran after the seam branch. | APPLIED | `engine/crates/holon-render/src/sim.rs:4369` "R-3. It applies before the seam" |
| R6 | A per-pass counter went stale on early returns. | APPLIED | `engine/crates/holon-render/src/sim.rs:4047` "reset before the early returns below" |
| R7 | The assignment seeded its search at `u = 0`, so a hydrogen on its oxygen's repulsive wall would go free. | APPLIED | `engine/crates/holon-render/src/sim.rs:3309` `(f64::INFINITY, crate::seam::FREE)` |
| R8 | The switch counted a transition only when its energy was nonzero. | APPLIED | `engine/crates/holon-render/src/sim.rs:3412` `self.seam_work.transitions += 1;` unconditional |
| R9 | Running drop totals beside per-pass counts, so a vacuity check reads a life. | APPLIED | `engine/crates/holon-render/src/seam.rs:1250-1251` (`pairs_dropped_total`, `triples_dropped_total`), `sim.rs:3248` |
| R10 | The fence under the seam is `O(N³)` per pass, and the census formula cannot separate dropped from fenced. | OPEN, THE LEAD'S | "Findings not applied, recorded", `conformance/water_observatory/FIELD3_RESULTS.md:160-161`; nothing later addresses it. Question: is the `O(N³)` fence and the census's dropped-versus-fenced blindness to be fixed before a campaign-scale seam run, or carried as a stated limit? |
| R11 | The workbench's ledger panel does not show `e_seam`. | APPLIED | the ledger has a seam row read from the engine, `engine/crates/holon-render/src/sim.rs:1429` `Row::Seam => self.e_seam`; panel `docs/workbench/app.js:1186` "the seam row carries exchange, dispersion and charge transfer" |

### conformance/water_observatory/COMPARE0_RESULTS.md ("Correction (2026-09-08, third external review)")
Reviewed: `conformance/water_observatory/COMPARE0_RESULTS.md` (phase 1); successor(s): the correction section in the same file (`:314-339`); campaign state: phase 1 read, branch 1 (`conformance/water_observatory/COMPARE0_RESULTS.md:23-24`).

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | The 28 net-repulsive geometries are not 28 basis failures (25 of 28 are repulsive under MB-pol too; only 3 change). | APPLIED | `conformance/water_observatory/COMPARE0_RESULTS.md:319-323`, in the record a reader of `:91-94` meets |
| R2 | The interpolant is not negligible out of sample (LOO RMS a quarter of the law's error; two thirds of the held-out miss), so an in-sample RMS cannot license "refining the table buys nothing". | APPLIED | `conformance/water_observatory/COMPARE0_RESULTS.md:324-330` "licenses 'the basis is the larger of the two errors in aggregate'"; the verdict's "buys nothing" sentence at `:25-26` stands beside it |
| R3 | Every model is scored against FCI/STO-3G, the law's own training reference; the `7.1×` is doubly in-sample and the held-out `1.36×` is the only clean figure. | APPLIED | `conformance/water_observatory/COMPARE0_RESULTS.md:331-337`; verdict `:13-16` "IN-SAMPLE ... the margin is 1.36×" |
| R4 | Owed and restated with the review: the MBX cross-check and exact forces. | OPEN, NEEDS A RUN | `conformance/water_observatory/COMPARE0_RESULTS.md:296`, `:339`. Runs: MBX on the 65 geometries against the OpenMM plugin's MB-pol values; exact forces at the held-out node and the map against the served law's |

### conformance/water_observatory/liquid2/DRIFT_NOTE.md ("Correction (2026-09-07, second external review)")
Reviewed: the smooth-serving-rule specification in `DRIFT_NOTE.md` ("The fix that is owed") and the diffusion lens; successor(s): "PAID (2026-09-08)" sections in the same file (`:167-420`), `conformance/water_observatory/LIQUID2_PREREG_DRAFT.md` (unfrozen); campaign state: drift closed and the gate re-run at `1x` (`DRIFT_NOTE.md:167`, `:360`); LIQUID-2 still a draft (`LIQUID2_PREREG_DRAFT.md:3`).

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | The blend's force has a second term `−Σ_k E_k ∇w_k` that the specification omitted. | APPLIED | `conformance/water_observatory/liquid2/DRIFT_NOTE.md:196` (the rule as built, both terms) |
| R2 | Run the finite-difference gate on the recorded handover geometries, hydrogen permutations, molecular exchange, contact ties and periodic crossings, not the table's nodes. | APPLIED | `conformance/water_observatory/liquid2/DRIFT_NOTE.md:250-254` (32, 96, 32, 6, 288 cases) |
| R3 | The lens applies a wall-saturation cap to unwrapped periodic displacements and the window was sized to it; make the lens boundary-aware. | APPLIED | `conformance/water_observatory/LIQUID2_PREREG_DRAFT.md:751-762` "The wall cap applies under `Boundary::Walls` and nowhere else"; CONFIG gate reads "`Periodic` box through a `Periodic` lens", `DRIFT_NOTE.md:389` |
| R4 | Keep the exponent gate, assess finite-size effects apart, and read slope and exponent on one declared lag interval. | APPLIED | `conformance/water_observatory/LIQUID2_PREREG_DRAFT.md:772` "ONE declared lag interval", `:788` "Finite size is NAMED and NOT APPLIED" |
| R5 | Choose the step by NVE runs from identical checkpoints over equal physical durations. | APPLIED | `conformance/water_observatory/liquid2/DRIFT_NOTE.md:283-288` "from ONE settled checkpoint ... EQUAL physical durations of `0.1` ps" |

### conformance/water_observatory/WORKBENCH_FSD.md (section 8, "added after review of the first shell")
Reviewed: the first workbench shell, commits `84759ca`, `2d0fc5e`; successor(s): `docs/workbench/app.js`, `docs/workbench/index.html`; state: the FSD is a specification (not a prereg); the page states the acceptance loop is not yet shown (`docs/workbench/index.html:991-999`).

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| W1a | A synthesized ledger (`sin(performance.now())` as ΔE) is the vacuous-success shape; it must go. | APPLIED | `docs/workbench/app.js:22` "`sin(performance.now())` as dE -> `holon_drift()` against `holon_drift_bound()`" |
| W1b | Every displayed quantity traces to a computed value or is labelled SYNTHETIC; an artifact without certified physics self-declares MOCK. | OPEN, THE LEAD'S | the tag discipline is in place (`docs/workbench/app.js:41-53`, `docs/workbench/index.html:16`), but the mW view added in `e02669db` (#25) labels "4,096 H₂O (12,288 atoms)" (`docs/workbench/index.html:393-400`) for a one-site model and draws its hydrogens at a fixed geometry (`docs/workbench/app.js:3226`, `:3243`), with neither tag. Question: tag the mW view MOCK (WB-7.1) with its hydrogens marked as drawn, or remove it? (A site change is the lead's.) |
| W2a | The shell was a 2D canvas presenting as WebGL. | APPLIED | no WebGL claim in `docs/workbench/` (grep, 2026-12-09); the canvas is declared 2D, `docs/workbench/app.js:3111` |
| W2b | `Math.random()` initial states break WB-5.4. | APPLIED | `docs/workbench/app.js:11` "-> `holon_reset(n)`, a deterministic opener"; the only `Math.random` in the file is that comment |
| W2c | Hardcoded `104.5°/0.096 nm` insertion: molecules are discovered, not defined. | OPEN, THE LEAD'S | the atomistic path complies (`docs/workbench/app.js:19-21` "this file draws what the bond criterion reports and defines no geometry"), but the mW view draws "2 H atoms per O at tetrahedral 104.5 deg" (`docs/workbench/app.js:3243`, `:3226`), so the header claim at `:19-21` is no longer true of the file; same question as W1b |
| W2d | Fitted potentials (450 harmonic + 0.015 LJ) are banned from engine physics by WB-5.1, tolerated only in a declared mock's display layer, and must never migrate. | OPEN, THE LEAD'S | the named potentials are gone (`docs/workbench/app.js:15-18`, STO-3G FCI at load), but a fitted potential now executes in the engine on this page: `engine/crates/holon-render/src/mw_water.rs:1` "mW water holon engine (Molinero & Moore, J. Phys. Chem. B 2009)", driven by `docs/workbench/index.html:393` ("💧 mW molecules"), against `conformance/water_observatory/WORKBENCH_FSD.md:152-154` (WB-5.1 "No external potential ... it never executes"). Question: does WB-5.1 still bind the workbench, or is the mW box admitted as a declared reference model with a MOCK tag? |
| W2e | `P^−0.05` box scaling stood in for NPT. | APPLIED | `docs/workbench/app.js:24-27` "-> `holon_box_scale`, an affine rescale ... with pressure as the virial READOUT" |
| W2f | Refinement was a banner with no solve. | APPLIED | `docs/workbench/app.js:39` "-> a FENCE"; since #25 a refinement toggle calls the engine (`docs/workbench/index.html:396`, `holon_set_refinement_patch`), which leaves `app.js:39`'s "There is no refinement patch either" stale |
| W2g | The manifest claimed WebGL2/T6 certification the code does not carry. | APPLIED | `docs/workbench/app.js:40` "the manifest reports the SHA-256 of the wasm bytes this page actually instantiated" |
| W3 | "Molecular Workbench" is Concord's prior branding; the identity is closure-certified recursive simulation. | APPLIED | `docs/workbench/index.html:6` `<title>Water Workbench — Atomistic Tier (FSD-W1)</title>` |
| W4 | WB-7.4 acceptance demo: H₂O emerges, promotion, derived interaction, closure defect past budget, automatic refinement, seam crossed with the ledger closed, a held-out observable predicted. | OPEN, NEEDS A RUN | `docs/workbench/index.html:991-999` "this page is the first. Until that loop runs live ... nothing more is claimed". Run: the seven-step loop live on the engine, reading the ledger's closure through the seam and the held-out observable against its prediction |

### Audit/PREREVIEW.md (with `Audit/prereview_check.py`, `Audit/test_prereview_check.py`, `Audit/prereview_fixtures/`)
Reviewed: the pre-review tool, built from the three REDESIGN reviews of 2026-11-23; state: tool and tests committed; not wired into CI (`Audit/PREREVIEW.md:78`); `engine/ci-gates.sh` has no prereview gate (grep, 2026-12-09).

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| P1 | ANOMALY-1: a kill beside a cell of its own table (`0.16` by `0.171`). | APPLIED | check a; `Audit/test_prereview_check.py:211` wants it, and the suite passes (P8) |
| P2 | ANOMALY-1: the banked-referee stake astride its bars (`0.22` by `0.225`). | APPLIED | `Audit/test_prereview_check.py:212` |
| P3 | ANOMALY-1: a reserve that says neither bare nor shifted mass, and states no shift. | APPLIED | check e; `Audit/test_prereview_check.py:213-214` |
| P4 | ANOMALY-1 with the review's shift written in: every campaign point falls inside its reserve. | APPLIED | `Audit/test_prereview_check.py:216-217`; fixture `Audit/prereview_fixtures/ANOMALY1_with_the_shift.md` |
| P5 | SEAM-NS-0: the reading astride both bars (`0.15–0.21` against `0.2`). | APPLIED | `Audit/test_prereview_check.py:206` |
| P6 | SEAM-NS-0: the two readings reach one region. | APPLIED | `Audit/test_prereview_check.py:207` |
| P7 | SEAM-NS-0: the open plant fails on paper (`0.14`, `0.25` against `0.3`). | APPLIED | check b; `Audit/test_prereview_check.py:208` |
| P8 | The tool's own tests are present and pass (one good draft, thirteen planted bad drafts, three fixtures). | APPLIED | run 2026-12-09 through grace-sched (`python3 -I Audit/test_prereview_check.py`, rc 0): "pre-review checks exercised: 21  (planted bad drafts: 13) ... PASSED: the good draft passes; every planted defect is refused for its own reason; both drafts of 2026-11-23 are refused for what their reviewers found" |
| P9 | A number cited to a file that does not hold it (M-STALE-INSTRUMENT), check d. | APPLIED | `Audit/prereview_check.py:15`; planted case in the suite (P8) |
| P10 | The third REDESIGN of the day, the two-portion wager (`conformance/omega/COSMOS_TWO_PORTION.md`; `χ²` moving `0.705` over the range, `conformance/gravity/MISFITS.md:36` (iv), which calls the check "now mechanical"), has no fixture. | OPEN, NEEDS A RUN | Build `Audit/prereview_fixtures/COSMOS_TWO_PORTION_as_drafted.md` from `conformance/omega/COSMOS_TWO_PORTION.md` and add it to `test_prereview_check.py`'s `want` dict, wanting "does not separate"; then run the tests. `Audit/PREREVIEW.md:5` names it; `Audit/PREREVIEW.md:71` and `Audit/test_prereview_check.py:204-218` cover only the two other drafts. Fix: add `Audit/prereview_fixtures/COSMOS_TWO_PORTION_as_drafted.md` transcribing the wager's stake with its `χ²` readings under each share, and a `want` entry for the check-a refusal "does not separate" (exact numbers to be copied from `COSMOS_TWO_PORTION.md`, which this pass did not open) |
| P11 | Wire the check into CI, forward only, beside gate 9c; making the block mandatory is the lead's call. | OPEN, THE LEAD'S | The stale reason is dated at `bc21ae38` (five files carry a block; four pass, OVERSHOOT-1 refused on check d; `reruns/prereview_check.out`). not wired (`engine/ci-gates.sh:743` gate 9c only). The reason given, "No draft in the tree carries a block" (`Audit/PREREVIEW.md:80`), no longer holds: five files carry one; run 2026-12-09, four print PASSED (`VACUUM_GAP1_PREREG_DRAFT.md`, `STABFID6B_PREREG.md`, `STAB_ALIGN_AMENDMENT_2.md`, `TIER_TREND0_PREREG_DRAFT.md`) and `conformance/baryo/OVERSHOOT1_PREREG.md` is refused on check d (it names `engine/crates/holon-baryo/examples/overshoot1_run.rs`, not in the tree). Note the proposed glob `*_PREREG_DRAFT*.md` would not see `OVERSHOOT1_PREREG.md`. Question: wire it, and over which files? The stale sentence is a fix below. |

### conformance/gravity/CLOSURE3_RESULTS.md (section "Re-adjudication after external re-review", lines 40-59)
Reviewed: `conformance/gravity/CLOSURE3_RESULTS.md` and its instrument `closure3.py` (the external re-review of 2026-08-28; its text is not in the repository, only this record of it); successor(s): `conformance/gravity/closure3.py` (commit 656edcc4), `CLOSURE4_PREREG.md`, `CLOSURE4_RESULTS.md`, `MISFITS.md:29`; campaign state: closed, the ladder completed by CLOSURE-4B (`CLOSURE4_RESULTS.md:33` "memory EXACTLY third-order")

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | v_pair has its own firing collision at (1, 7), so "second-order memory restores closure" was an overcall; the verdict is at least third order and the whole-pattern reading is un-bounded. | APPLIED | `conformance/gravity/CLOSURE3_RESULTS.md:47-50` "Corrected verdict: the missing memory is AT LEAST THIRD-ORDER"; instrument now scores the refined view's own collisions, `closure3.py:214-221` "has OWN"; settled upward by `CLOSURE4_RESULTS.md:33` |
| R2 | The frozen K2 only checked separation of the coarse view's collisions; the refined view's own collisions must be enumerated (a green process gate must not hide a scientific overcall). | APPLIED | registered `conformance/gravity/MISFITS.md:29` M-FINAL-VIEW-COLLISIONS; `CLOSURE3_RESULTS.md:53-54` "a green process gate must not hide a scientific overcall" |

### conformance/gravity/EINSTEIN_ADM1_RESULTS.md (section "Re-adjudication after external re-review", lines 48-113)
Reviewed: `conformance/gravity/EINSTEIN_ADM1_RESULTS.md` (E1/E2 as run); successor(s): amendment ADM-1C in the same file (lines 64-91), `einstein_adm1.py:96-133`, `MISFITS.md:28`; campaign state: closed, ADM-1C run all gates pass (`EINSTEIN_ADM1_RESULTS.md:92-100`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | E1 was vacuous: the flat (and kicked) carrier is a fixed point of the mapping-class permutation, so the 28 consistent collisions were one stationary state; the "third fully green campaign" claim falls. | APPLIED | `EINSTEIN_ADM1_RESULTS.md:50-57` "The 'third fully green campaign' claim is WITHDRAWN"; `MISFITS.md:28` M-FIXED-POINT-TRAJECTORY; E2' asserts a moving carrier, `einstein_adm1.py:132` "E2' carrier stationary -- M-FIXED-POINT-TRAJECTORY refuses" |
| R2 | The stronger available fact is universal descent: the microscopic step descends to a nontrivial permutation of the 28 orbit labels and preserves flatness on all 64 configurations. | APPLIED | E1' staked `EINSTEIN_ADM1_RESULTS.md:66-74`, implemented `einstein_adm1.py:96-112`, run `:95-96` "E1'=PASS ... a NONTRIVIAL permutation of the 28 orbit labels" |
| R3 | The dynamics is input (the chosen permutation is checked, not derived from closure); "closure DERIVES the Einstein dynamics" overstates. | APPLIED | `EINSTEIN_ADM1_RESULTS.md:107-113` "the dynamics is INPUT, its closure and constraint-preservation are the theorems"; the unmarked earlier sentence at `:44-46` ("closure DERIVES the discrete 2+1 Einstein dynamics") stands above it, superseded by this section |

### conformance/gravity/PUNCTURED_TORUS_RESULTS.md (section "Re-adjudication after external re-review", lines 47-69)
Reviewed: `conformance/gravity/PUNCTURED_TORUS_RESULTS.md` (D3's refined leg); successor(s): amendment PT-1B (same file, lines 56-64), `punctured_torus.py:30-147` (commit 656edcc4), `PT2T_RESULTS.md`, `PT2OI_RESULTS.md`, `OMEGA_LADDER.md:10-11`; campaign state: closed; the refinement clause re-earned on 2T (`PT2T_RESULTS.md:10-11` "L3=PASS (both-edges refinement: bijective lifts")

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | The refined step is non-bijective and breaks the refined Gauss constraint, so D3's "identical under refinement" is VOID and requirement 2's refinement clause returns to owed. | APPLIED | `PUNCTURED_TORUS_RESULTS.md:49-57` "D3's 'identical under refinement' is therefore VOID"; `MISFITS.md:30` M-NONBIJECTIVE-STEP |
| R2 | The refined B3 was never in the registry (second defect of the same run). | APPLIED | `PUNCTURED_TORUS_RESULTS.md:53-54`; PT-1B scores refined B3 on every trajectory state, `punctured_torus.py:120-147` |
| R3 | Repair: bijective both-edges lifts with explicit inverses, bijectivity checked by exhaustion before any gate, refined Gauss at all three vertices. | APPLIED | `punctured_torus.py:30-36` "Bijective lifts with explicit inverses (M-NONBIJECTIVE-STEP)", `:122-123` refuses on a non-bijective step |
| R4 | The PT-1B rerun's result belongs in the results record a reader of D3 meets; the record still ends at "returned to OWED" and carries no PT-1B run block (the re-earning is stated only in `OMEGA_LADDER.md:10-11` and the commit message of 656edcc4). | OPEN, FIXED NOW | `f8d4843e` (the three gravity scripts read their own folder, not the main checkout) and `615ebe68` (PT-1B run recorded in `PUNCTURED_TORUS_RESULTS.md` with `punctured_torus_run.log`: D3=PASS on the bijective lift, both plants fire). Was: rerun today from the committed instrument (copy with its import path repointed to the worktree, through grace-sched, rc 0): `D3=PASS (bijective lift; refined spectrum and conservation identical; refined B3 held)`, plants both fire; exact text in "Fixes proposed" F1 |

### conformance/gravity/WILSON2_RESULTS.md (section "Narrowing, per external re-review (2026-08-28)", lines 85-95)
Reviewed: `conformance/gravity/WILSON2_RESULTS.md` (WILSON-2B's earned claim); successor(s): `LOCAL1_RESULTS.md`, `LOCAL2_RESULTS.md`; campaign state: closed (WILSON-2B all gates pass, `WILSON2_RESULTS.md:54-60`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | W1 earns distinguishability of two different carriers, not causal propagation; "the channel signal reaches the observable" overstates. | APPLIED | `WILSON2_RESULTS.md:87-93` "W1's earned claim is DISTINGUISHABILITY, not propagation ... is retired"; the propagation claim posed and passed in response form in `LOCAL2_RESULTS.md:50-56` (LOCAL-2B) |

### conformance/gravity/MISFITS.md ("Occurrences added 2026-11-29 (the frame review)", lines 96-104, and the seven ids born in the frame review, rows 87-93)
Reviewed: `OBJECT.md`, `README.md`, `STANCE.md`, `engine/crates/holon-closure/src/frame.rs`, `standard/registry/cosmos.frame.json`, `conformance/omega/FRAME_SUMMARY.txt`, `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`, `TIERS.md` (the frame review of 2026-11-29; its READER, RESIDUAL, ORDER, GRAVITY and LORENTZ notes are not in this assignment's paths); successor(s): `conformance/baryo/overshoot1/CONST_TAU_WALK.md`, `conformance/omega/FRAME_JOIN1_RESULTS.md`, `OBJECT.md:324-337`; campaign state: registry is live (not frozen)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | M-IDLE-CALIBRATED-TIMEOUT occurrence (g): the order coefficient and `A_max` were taken at the maximising reader rate (kappa about 0.10) and read at the physical rate (2.5e-5). | APPLIED | `MISFITS.md:100` "(Measured since: ... CONST_TAU_WALK.md and FRAME_JOIN1_RESULTS.md ...)"; `OBJECT.md:324-337` now states the fixed-duration walk and both rates, "the Standard Model's coupling gives a rate of `2.5e-5`" |
| R2 | M-STALE-STANDING-VIEW (a): `TIERS.md` said the n = 9, 10 stabilizer-fidelity runs had no results file while STABFID45 records are on main. | APPLIED | `TIERS.md:171` "are banked in `STABFID45_PREREG.md` + ... `STABFID45_RESULTS.md`" |
| R3 | M-STALE-STANDING-VIEW (b): `TIERS.md` quoted `6 <= chi <= 9` from a board read of 2026-09-24 without its date. | APPLIED | `TIERS.md:173` re-read and dated: "`8 ≤ χ ≤ 9` (... `6 ≤ χ ≤ 9` in September) since the lower bound `χ ≥ 8` ... (merged 2026-11-26)" |
| R4 | Contact keywords for the frame-review ids are proposed ("at its maximum", "maximised over", "with the frame as the Planck time", "exact at", "once per", "in cells", "no CP phase put in", "per decay" with "c/2") and not added to the audit's `CONTACT` table. | OPEN, THE LEAD'S | `Audit/prereg_audit.py:67` `CONTACT` holds none of them; question: arm these keywords in `CONTACT`, given that 41 stake/prereg files under `conformance/*/` already contain "in cells", "exact at" or "once per" and an armed keyword refuses any freeze dated after the id's registration (2026-11-29) that does not cite it? |
| R5 | M-OPTIMUM-AS-VALUE: the matter excess was quoted at its maximum over kappa and turned into an epoch; the band should read "requires an origin at or above". | APPLIED | stale sentence gone from `OBJECT.md`, `README.md`, `STANCE.md` (no hit for "4.7e15", "places the origin"); `OBJECT.md:329-331` states the epoch from the fixed-duration walk; row `MISFITS.md:87` "Measured since: ... CONST_TAU_WALK.md" |
| R6 | M-INSTRUMENT-NOT-THE-STATEMENT: `c` and `A_max` were measured on `edges_geo(n)` (fixed frames per e-fold) while the statement named a fixed-duration frame. | APPLIED | `conformance/baryo/overshoot1/CONST_TAU_WALK.md:73` "## Epoch on the fixed-duration walk"; no "with the frame as the Planck time" left in `OBJECT.md`/`README.md`/`STANCE.md`/`cosmos.frame.json` |
| R7 | M-SOLVED-THEN-PREDICTED: `N n* = 0.0201 (M_Pl/v)^4` was solved for one quantity then reported as predicting another. | APPLIED | `MISFITS.md:89` "Measured since: `conformance/omega/FRAME_JOIN1_RESULTS.md`, the relation read at inputs fixed in advance, ratio `1.929`"; `OBJECT.md:335-337` |
| R8 | M-WORD-NAMES-THE-WRONG-QUANTITY, UNIT face: the Record's capacity `pi N^2` is in nats, labelled "cells" in `frame.rs` and `FRAME_SUMMARY.txt`. | APPLIED | `engine/crates/holon-closure/src/frame.rs:26` "the Record's capacity is `pi N^2` nats"; `conformance/omega/FRAME_SUMMARY.txt:18` "record_capacity = 3.307262e122 nats", note at `:24` |
| R9 | M-WORD-NAMES-THE-WRONG-QUANTITY, KIND face: "a proton reverses once in `1.3e19` frames" words an amplitude's coherent period as a rate of events (the per-frame reversal probability is about `5.9e-39`). | OPEN, THE LEAD'S | fixed in code, `frame.rs:7` "a reversal amplitude `m / M_Planck` per frame and so a coherent period of `M_Planck / m` frames"; still in the root document `OBJECT.md:60` "A proton reverses once in `1.3e19` frames" and quoted verbatim by the declaration `standard/registry/cosmos.frame.json:457`, `:466`. Question: reword `OBJECT.md:60` to the coherent period (archive and rewrite, per the root-document rule) and re-quote the declaration in the same batch? |
| R10 | M-ABSENCE-CLAIMED-OF-A-STRUCTURE: the two-sector walk is announced "with no CP phase put in"; what is true is "no CP phase in the decay". | OPEN, FIXED NOW | `c9f57b98`: `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md:1` reads "with no CP phase in the decay". Was: code fixed (`engine/crates/holon-baryo/src/two_sector.rs:1` "with NO CP asymmetry in the decay"; `examples/two_sector_walk.rs:1` "the decay carries no CP phase"); the results title still reads `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md:1` "with no CP phase put in" (not quoted by any declaration under `standard/`); fix F2 |
| R11 | M-NORMALISATION-OPEN: the per-decay excess `c/n` against `c/2n` was left unsettled between two documents. | APPLIED | `MISFITS.md:92` "Settled since: `conformance/baryo/overshoot1/CONST_TAU_WALK.md`, ... the net per decay is `c / (2 n)`" |
| R12 | M-REVIEW-AFTER-THE-MERGE: a measured claim reached `OBJECT.md` and a declaration before its adversarial review; DETECT asks for an audit that flags a measured claim whose newest commit predates the newest review naming it. | OPEN, THE LEAD'S | no such check in `Audit/` (`prereg_audit.py`, `claims_audit.py`, `prereview_check.py`) or `tools/`; question: build the declaration-against-review date audit the row's DETECT describes, or keep the rule as house order (CLAUDE.md "How a campaign runs", step 2) only? |

### conformance/gravity/BRIDGE0_RESULTS.md (lines 1-34, second adjudication after independent external re-review; and line 103, "the reviewer's item 3")
Reviewed: `conformance/gravity/GRAVITY_BRIDGE0_PREREG.md`, `bridge0.py`, the first adjudication (lines 38-104); successor(s): `GRAVITY_BRIDGE0_V2_PREREG.md` (ca42b338), `bridge0_v2.py` (5e537e26), `BRIDGE0_V2_RESULTS.md`, `BRIDGE1..3_RESULTS.md`; campaign state: closed, VOID (`BRIDGE0_RESULTS.md:23`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | G5 fires under its frozen scope: the G4 kicks leave the physical subspace, so the staked interventions and full-scope G5 were jointly unsatisfiable. | APPLIED | `BRIDGE0_RESULTS.md:8-15`, "Formal verdict: VOID" `:23`; V2 staked full-scope G5 and constraint-preserving interventions (`:30-32`) |
| 2 | The plants were replaced post-run, a rescue the freeze forbids; missed plants VOID. | APPLIED | `BRIDGE0_RESULTS.md:16-19`; V2's plants specified exactly before its instrument (`:32-33`) |
| 3 | The freeze had no independent timestamp (prereg, instrument and results committed together). | APPLIED | V2 prereg committed alone at ca42b338 (2026-08-27 17:17:46), instrument at 5e537e26 one minute later, commit message "committed after and apart from its frozen prereg" |
| 4 | Only a D(S3) gauge-kinematics pilot survives; "dynamical curvature" and "reciprocal backreaction" do not. | APPLIED | `BRIDGE0_RESULTS.md:23-30` "What does NOT survive: 'dynamical curvature' and 'reciprocal backreaction'" |
| 5 | (Earlier review, its item 3) the non-abelian quantum-connection API with SU(2) representations is a named successor. | APPLIED | `conformance/gravity/PT2T_RESULTS.md:10-11` (2T ⊂ SU(2)), `PT2OI_RESULTS.md:15-16`; SU(2) two-plaquette ladder `TIERS.md:104` |

### conformance/gravity/BRIDGE2_RESULTS.md (section "Upgrade, 2026-08-28", lines 49-75)
Reviewed: `conformance/gravity/BRIDGE2_RESULTS.md` (the δ against one Markov model); successor(s): `lean/CIRISHolon/Closure.lean:44`, `:75`, `MISFITS.md:20`; campaign state: closed

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | δ against one preregistered Markov model earns "worse than that model", not "best memoryless". | APPLIED | `BRIDGE2_RESULTS.md:51-64`, theorems `lean/CIRISHolon/Closure.lean:44` `collision_refutes_memoryless`, `:75` `minimax_error_at_least_half`; `MISFITS.md:20` M-ONE-MODEL-DELTA |
| R2 | The claim refutes memoryless closure of the declared view only; a classical model with memory can reproduce the sequence (Mori-Zwanzig, process tensors). | APPLIED | `BRIDGE2_RESULTS.md:69-75` "Scope, kept explicit because the review was right to insist" |

### conformance/gravity/GRAVITY_BRIDGE5_PREREG.md, with BRIDGE6_RESULTS.md:16, BRIDGE7_RESULTS.md:23-28, WILSON1_PREREG.md:96 (the external review of the BRIDGE record: three overclaims)
Reviewed: the BRIDGE record, chiefly `BRIDGE1_RESULTS.md` and `BRIDGE3_RESULTS.md` (review text not in the repository; its three items are restated at `GRAVITY_BRIDGE5_PREREG.md:10-38`); successor(s): `GRAVITY_BRIDGE5_PREREG.md`, `BRIDGE5/6/7_RESULTS.md`, `WILSON1/2`, `LOCAL1_RESULTS.md`, `LOCAL2_RESULTS.md`, `MISFITS.md:17,19,21`; campaign state: closed; requirement 1 complete on the abelian instance (`LOCAL2_RESULTS.md:58-66`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | "Curvature at a distance" is not yet measured: every staked loop-class observable is blind; a separated, gauge-invariant oriented observable on a non-ambivalent group is needed. | APPLIED | `BRIDGE7_RESULTS.md:23-28` and `:73-77` (M-LOOP-BLIND measured); repair measured in `WILSON2_RESULTS.md:57-59` W1=PASS, narrowed `:87-93`; U1 at a separated plaquette `LOCAL2_RESULTS.md:52` |
| 2 | The matter was a spectator: BRIDGE-1's pump was gauge-neutral; the source must be charged. | APPLIED | gate R2 `GRAVITY_BRIDGE5_PREREG.md:18-28`; dressed charge earned `BRIDGE6_RESULTS.md:9-13`; "charged matter sources geometry" `LOCAL2_RESULTS.md:52`, `:58-63` |
| 3 | BRIDGE-3's geometry-to-matter leg was a conditioned probe (G_p applied after T), not endogenous dynamics. | APPLIED | gate R1 `GRAVITY_BRIDGE5_PREREG.md:10-16`; "discharged" `BRIDGE6_RESULTS.md:14-18`; R1=PASS on a plant-validated run `BRIDGE7_RESULTS.md:66-69`; endogenous step in LOCAL-2B `LOCAL2_RESULTS.md:58-61`; `MISFITS.md:19` M-COND-PROBE |
| 4 | BRIDGE-3's locality control was inert by symmetry (parity-homogeneous family), not by distance. | APPLIED | gate R3 `GRAVITY_BRIDGE5_PREREG.md:30-38`; `MISFITS.md:17` M-HOMOG; locality of the coupling earned, `LOCAL2_RESULTS.md:53-54` "U2''=PASS (the line-disjoint zero holds EXACTLY" |
| 5 | The reviewed document itself still states the overclaims unmarked: `BRIDGE3_RESULTS.md:27-40` "the reciprocal triple stands complete" with "Geometry → matter ... the back-reaction", with no pointer to the review (BRIDGE-2 got such an annotation at `BRIDGE2_RESULTS.md:41-45`). | OPEN, FIXED NOW | `75df3333`: annotation in `BRIDGE3_RESULTS.md` pointing to the three findings and to LOCAL-2B. Was: `conformance/gravity/BRIDGE3_RESULTS.md:27-48` carries no note; fix F3 (an annotation, no number or verdict changed) |

### engine/Q_SEAM_PREREG.md (AMENDMENT A1, lines 531-733, and AMENDMENT A3, lines 834-916: the team lead's adversarial reviews)
Reviewed: `engine/Q_SEAM_PREREG.md` (frozen 2026-08-23); successor(s): `engine/Q_SEAM_RESULTS.md`, `engine/output/q_seam/q5.json`, `q6.json`, `q5.log`, `q6.log`, `RESUME.md`, `engine/crates/q-seam/`; campaign state: closed (`engine/output/q_seam/RESUME.md:1` "CAMPAIGN CLOSED 2026-08-23")

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| H1 | C1 is blind to symmetry-breaking failure (a self-consistent lie audits clean); add the theorem-pinned C3 and the conjunction C4 before data, with every candidate's fate staked. | APPLIED | staked `Q_SEAM_PREREG.md:540-625`; read `Q_SEAM_RESULTS.md:34-37` (P-C1-FAIL CONFIRMED, P-C3-FAIL confirmed with the direction wrong, P-C4 CONFIRMED) |
| H1b | Anti-shopping clause: the results title line names the fate of all four candidates, never only the survivor, and a C4-alone pass is never "the certificate works". | OPEN, FIXED NOW | `7b864db4`: the title names C1, C2, C3 fail and C4 passes as "the conjunction passed; neither component did". Was: `Q_SEAM_RESULTS.md:1` "the certificate is correct but uninformative, and the share instrument is dead" names one; the body carries the required wording (`:179` "the conjunction passed; neither component did"); fix F4 |
| H2 | `D_bool` is removed from Q6's error target (E5 replaces E_tot); E_tot stays in Q5. | APPLIED | `Q_SEAM_PREREG.md:627-650`; `Q_SEAM_RESULTS.md:188`, `:196` "Kill clauses (§6.5, on `E5` per A1/H2)"; both honest-set cardinalities reported `:53-55`; `q5.json` carries `honest6`, `honest5`, `d_bool` |
| H2b | The D_bool-inclusive E_tot is to be reported for Q6 as a diagnostic. | OPEN, NEEDS A RUN | no E_tot-inclusive Q6 statistic in `Q_SEAM_RESULTS.md`, `q6.json` (keys `rho, p, iso_ratio, cv, ic3_worst, rows`) or `q6.log`; run: `q_seam_q6` (deterministic, pinned seeds, `RESUME.md`) printing partial rho, isotonic ratio and boundary CV against E_tot beside the E5 ones |
| P1 | Lanczos determinism pinned: seeded SplitMix64 start, full reorthogonalization, one deterministic restart. | APPLIED | `engine/crates/q-seam/src/lanczos.rs:12`, `:216-222`; seed in `RESUME.md` |
| P1b | Every seed, iteration count, residual and any restart is written to the run JSON and reported. | OPEN, NEEDS A RUN | `q5.json` per-configuration keys carry `residual` but no seed, iteration count or `restarts` (the struct has the field, `lanczos.rs:57`); the results never state the restart count; run: `q_seam_run` emitting `restarts`, `iterations`, `seed` per configuration |
| P2 | Newton failure VOIDs the configuration; IPF fallback; Newton-vs-IPF cross-check to 1e-10. | APPLIED | `Q_SEAM_RESULTS.md:230-233` "zero configurations VOID ... worst Newton-vs-IPF disagreement was 2.68e-14 against a 1e-10" |
| P2b | The fraction of quadruples reached only by IPF is reported per configuration as the boundary diagnostic. | OPEN, NEEDS A RUN | computed in code (`engine/crates/q-seam/src/share.rs:43`, `:115` `ipf_only`) but not written to `q6.json` rows (`N, U, b4, db4, e5, honest, ic3`) nor to the results; run: `q_seam_q6` printing `ipf_only / quadruples` per configuration |
| P3 | M3/M4 maximise coverage subject to FP = 0 and the plant refused at all five N; most conservative tie-break; INFEASIBLE reported. | APPLIED | `Q_SEAM_RESULTS.md:66-67` M3 `U ≤ 0.25` cov 1.000, M4 "degenerates to M3 (`b = 0`)" |
| P4 | N = 2 is out of every Q6 correlation and reported as a diagnostic. | APPLIED | `q6.json` has 56 rows (N = 4..10 × 14 U, no N = 2); the N = 2 diagnostic value is not printed in the results (part of the P1b/P2b/H2b rerun) |
| F | G-E7 (U = 0 closed form at all five N, including dim 63 504) is the large-dimension solver validation. | APPLIED | `Q_SEAM_RESULTS.md:254` "`U = 0` column in closed form at all five N" |
| D2 | The workspace member line for `q-seam` is the lead's to add once the skeleton compiles. | APPLIED | `engine/Cargo.toml:19` `"crates/q-seam",` |
| A3/R1 | The severity comparison binds C4: a C4 pass that does not beat M3/M4 is CORRECT BUT UNINFORMATIVE. | APPLIED | `Q_SEAM_RESULTS.md:5-11` "**CORRECT BUT UNINFORMATIVE**, in exactly those words" |
| A3/R2 | Robustness: where an amendment changes admissibility, compute both adjudications; a disagreement makes the kill UNADJUDICATED (with the factual correction that only N = 6 would VOID). | APPLIED | `Q_SEAM_PREREG.md:861-906`; `Q_SEAM_RESULTS.md:147-169`; `examples/frozen_ge4b.rs` |
| A3/R3 | The √n convergence-test defect is recorded as its own line, with the fact that it did not cause the miss. | APPLIED | `Q_SEAM_RESULTS.md:132-146` "§2.4 The gate that fired, and the bug it caught" |

### engine/Q7_SEAM_PREREG.md (AMENDMENT A1(Q7), lines 457-623)
Reviewed: `engine/Q7_SEAM_PREREG.md` (frozen 2026-08-23); successor(s): `engine/Q7_SEAM_RESULTS.md`, `engine/output/q7_seam/q7.log`, `q7.json`, `CIRISOntology/Core/SelfAudit.lean` (sibling repository); campaign state: closed, VOID at G7-FIT (`Q7_SEAM_RESULTS.md:3-4` "0 of 84 configurations were spatially split")

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| P1 | Every candidate's expected fate is staked (P-D1, P-D2, P-D2-SPATIAL, P-D1b, P-D3) and the title line names all four. | APPLIED | fates read `Q7_SEAM_RESULTS.md:26-30`; the title names the VOID (`:1`), under which no candidate verdict was adjudicated (`:75-76` "none of the following is a verdict about certificates") |
| P2 | SPATIALLY SPLIT pinned numerically (`min E_r ≤ 0.5`, `max E_r ≥ 2.0`), G7-FIT ≥ 8 of 84, clause 5 sharpened; D_bool per region a secondary diagnostic. | APPLIED | `Q7_SEAM_RESULTS.md:3-16` (both the margin and the loose reading adjudicated); per-region `d_bool` in `engine/output/q7_seam/q7.json` |
| P3 | N4 is one threshold per region fitted jointly across all `a` (parameter count must not scale with the questions on a sweep axis). | APPLIED | `engine/output/q7_seam/q7.log` "N4 per-region U<=u*(r) [9 params, joint across all a]" |
| P4 | VOID budget (more than 12 of 84, or two unusable `a`-columns, is UNDERPOWERED) and the anticipated deep-trap VOID region staked in advance. | APPLIED | `Q7_SEAM_RESULTS.md:18` "Zero VOID configurations", `:31` P-VOID-a REFUTED, `:110` |
| OPT | Accept the reflection anchor D1b (no new constant), with its expected silence staked and "untested, not null" if it fires only in VOIDs. | APPLIED | `Q7_SEAM_RESULTS.md:28` P-D1b CONFIRMED; `:80` D1b row |
| L | Restate §2.4 (the stationarity-ideal obstruction) with precise hypotheses for a Lean brick. | APPLIED | `Q7_SEAM_PREREG.md:592-623`; mechanised in the sibling repository `CIRISOntology/Core/SelfAudit.lean:135` `StationarityAudit`, `:140` `stationarityAudit_blind` |

### engine/Q7B_SEAM_PREREG.md (AMENDMENT A1(Q7b), lines 188-259)
Reviewed: `engine/Q7B_SEAM_PREREG.md` (frozen 2026-08-23); successor(s): `engine/Q7B_SEAM_RESULTS.md`, `engine/output/q7b_seam/q7b.log`; campaign state: closed, the Q7b kill fired (`Q7B_SEAM_RESULTS.md:9-10`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| W | A family built to have distinct regimes is what the crystal-tier seam looks like, so a heuristic winning there is itself a design answer. | APPLIED | `Q7B_SEAM_PREREG.md:193-199`; D4 scored as a candidate, `Q7B_SEAM_RESULTS.md:110-122` |
| P-D4-COVERAGE | Derive and stake that D4 fails clause 3 (it cannot see the U → 0 route to determinacy). | APPLIED | `Q7B_SEAM_RESULTS.md:45` "CONFIRMED, with the derived mechanism visible", `:110-117` |
| P-D4-D1b-COMPLEMENT | Pair D4 with its theorem-pinned partner, D5 = D4 ∧ D1b, staked before data; the title line names all six candidates. | APPLIED | `Q7B_SEAM_RESULTS.md:46`, `:123-124` "D5 = D4 ∧ D1b scored identically to D4"; title clause see next row |
| P-D4-D1b-COMPLEMENT (title) | The results title line names the fate of all six candidates. | OPEN, FIXED NOW | `432cd2ce`: the title names all six fates (`q7b.log`). Was: `Q7B_SEAM_RESULTS.md:1` "the kill fired on SOUNDNESS, and the certificate beat every cutoff" names none; all six read "fail" in `engine/output/q7b_seam/q7b.log` (D1 FP=32, D1b FP=106, D2 FP=33, D3 FP=6, D4 and D5 FP=4 with U0=FAIL); fix F5 |
| S | Scope sentence: Q7b tests the machinery where the question exists; transfer to untuned families is a separate campaign. | APPLIED | `Q7B_SEAM_RESULTS.md:132-136` "the scope sentence stands as staked" |
| D | A post-hoc fitted D4 window is labelled a diagnostic, never a baseline or verdict. | APPLIED | the label is the amendment itself, `Q7B_SEAM_PREREG.md:253-259`; the diagnostic was optional and no verdict cites it |

### engine/ATOMWORLD.md ("The three fences (external review, adopted before implementation lands)", lines 68-97)
Reviewed: `engine/ATOMWORLD.md` (the RENDER-1/ATOM-1 design); successor(s): `engine/crates/holon-render/` (README, `src/holon.rs`, `src/cells.rs`, `src/sim.rs`, tests), `engine/crates/holon-kernel-ref/src/atom4.rs`, `engine/kernel/SPEC_S4.md`; campaign state: built and live (not frozen)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | Boundness must imply measured closure: score the molecular view's one-step closure defect at formation, and the defect must rise at dissolution. | APPLIED | `engine/crates/holon-render/README.md:179-184` "Closure is MEASURED ... At dissolution the defect must RISE" |
| 2 | Formation is accounting-only (E_before = E_after exactly), with the capture plant: an isolated unbound pair with W_ext = 0 never forms a molecule. | APPLIED | `holon-render/README.md:175-178` "Asserted BIT-IDENTICALLY"; `tests/amendments.rs:564` `capture_plant_an_isolated_pair_never_forms_a_molecule`, `tests/three_dimensions.rs:263` |
| 3 | The dt bound uses the curvature envelope over the reachable range, not E″(R_e), or adaptive substepping with a refusal. | APPLIED | `holon-render/README.md:95-101` "The bound uses the curvature ENVELOPE", refusal `:112-114`; kernel `holon-kernel-ref/src/atom4.rs:1108`. `ATOMWORLD.md:10-13` still states the pre-fence E″(R_e) clock above the fence that supersedes it |
| 4 | Deterministic dwell hysteresis for formation and dissolution with canonical multi-eligibility resolution. | APPLIED | `holon-render/README.md:185-187` "Dwell hysteresis (K = 3 consecutive boundaries, symmetric) ... most-bound first" |
| 5 | Measure the census's "cheap" claim (frame cost with census on against off). | APPLIED | `holon-render/README.md:192-195` "+0.90% worst case ... +1.79% / -0.02% on a hot scene" |
| 6 | Any future cell-list cutoff is certified against the bond predicate's reach. | OPEN, NEEDS A RUN | the pair cutoff is derived from an energy floor only (`holon-render/src/sim.rs:2129` `set_pair_cutoff`, via `channel::reach_for_budget`) and a pair leaving the neighbour list is dissolved (`src/holon.rs:333-338`); no check or test compares the cutoff with the predicate's outer turning point. Run: a `holon-render` test asserting `r_in` ≥ the outer turning point at the largest bond energy a row can hold (or `set_pair_cutoff` refusing), with a plant cutoff inside it that must fail |
| 7 | The W3 note: an extensible `kind` enum is schema compatibility, not lawful extension; a payer-builder kind must be constructed by a predicate under the frozen extension grammar. | APPLIED | `engine/crates/holon-render/src/holon.rs:75-77` "compatibility, NOT lawful extension"; `src/lib.rs:1878` |

### engine/INTEGRATION_FRAME.md ("Integrator decisions from the programme review — 2026-08-23", lines 91-112)
Reviewed: the descriptor-chain programme (`engine/DESCRIPTOR_CHAIN.md`) and the sim-core frame; successor(s): `engine/crates/ciris-sim-core/src/material.rs`, `descriptor.rs`, `fracture.rs`; campaign state: decisions recorded; the sim-core lane's live status is not stated anywhere current (see DESCRIPTOR_CHAIN below)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| E4.1 | n-ary relations (M23): relation descriptors need no new object, a `MaterialBinding` on the relation holon of a `CohesiveBond` suffices. | APPLIED | decision in place `INTEGRATION_FRAME.md:93-98`; `ciris-sim-core/src/descriptor.rs:17` "'Made of' stays [`MaterialBinding`]" |
| E4.2 | Angle terms (arity ≥ 3) are parked as chart state of a 3-atom parent holon until T1 materialises; a creak is a misfit to record. | APPLIED | the deferral and its trigger are written where a reader meets it, `INTEGRATION_FRAME.md:99-102` |
| A5 | Split `IsotropicMaterial`'s dissipation into separately warranted fields (solver numbers must not wear material-constant costume). | APPLIED | `engine/crates/ciris-sim-core/src/material.rs:19-42` `material_damping_ratio` / `solver_damping_ratio` "UNWARRANTED BY ANY PHYSICS TIER, and named as such (A5)" |
| BO | Build order E3 + materializer, then E1, E2 with E3; every new gate mutation-tested. | APPLIED | quenched Record seeds and whole-only eviction in `descriptor.rs:105`, `:417`; adaptive crack tip `examples/fracture_adaptive.rs`; plants rule carried into house rules (`CLAUDE.md` "How a campaign runs", 5) |

### engine/CURVATURE_BRIDGE.md (section 7, line 211: "Review completed 2026-08-24: APPROVED with four attachments")
Reviewed: `engine/CURVATURE_BRIDGE.md` §§0-6; successor(s): `engine/crates/ciris-sim-core/src/bridge.rs` (implemented at 29eff39 in the sibling repository CIRISOntology, imported at 4588d07e), Amendment A1 (same file, lines 213-235); campaign state: implemented, A1 integrator-ruled

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| A2 | (attachment 2) An undeclarable scene must refuse by name, never as a silent absence; the v1 gap names its v2 unlock. | APPLIED | `engine/crates/ciris-sim-core/src/bridge.rs:651-657` "attachment 2: undeclarable must refuse by name" |
| A1, A3, A4 | Attachments 1, 3 and 4 of the approval. | (not found) | their text is in neither repository (searched `engine/`, git history of both repositories, CIRISOntology commit 29eff39's message); see "Not found" |

### engine/SCAFFOLD.md (the adversarial reviews before the S1, S2, S3, S4 freezes: lines 309, 349, 385, 438)
Reviewed: `engine/SCAFFOLD.md` §§ for S1 (the walk), S2 (the chain), S3 (the nucleus), S4 (the atom), and `engine/kernel/SPEC_S1.md` to `SPEC_S4.md`; successor(s): `engine/kernel/S1_RESULTS.md` to `S4_RESULTS.md`; campaign state: S0 to S4 built and read (`SCAFFOLD.md:3`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| S1-1 | J4 must compare the kernel's own coarse value so its plant can fail. | APPLIED | `SCAFFOLD.md:309`; read `engine/kernel/S1_RESULTS.md:16` "J4 fine meets coarse ... `1.0052, 1.0109, 1.0227`" |
| S1-2 | The plants carry their full red sets. | APPLIED | `SCAFFOLD.md:300-305` plant table with "also" sets; `S1_RESULTS.md:32` records the one extra red |
| S1-3 | The fine marks' alpha is the amplitude's size, stated in `SPEC_S1.md`. | APPLIED | `engine/kernel/SPEC_S1.md:111` "(the amplitude's size" |
| S1-4 | `w3_init` clears the shared ledger. | APPLIED | stated in the frozen amendment `SCAFFOLD.md:309`; S1 gates green `S1_RESULTS.md` |
| S2-1 | The operator is `coef_w0` (not `coef_w`, which carries the singlet penalty); the string's relative sign is the one giving Casimir 0. | APPLIED | `SCAFFOLD.md:349`; `coef_w0` in `engine/kernel/SPEC_S2.md`, `engine/kernel/src/91_table2.wat` |
| S2-2 | The norm plant could not fail and is replaced by one that never closes; three red lists corrected; G6 compares marks pins too. | APPLIED | `SCAFFOLD.md:340-349`; `engine/kernel/S2_RESULTS.md` |
| S3-1 | The inside of a nucleus is asked for when its radius spans four pixels, not at a fixed 1 fm per pixel; `fence3n` gains a step so this can fail; `n_refusals` ends at 10. | APPLIED | `SCAFFOLD.md:385`; `engine/kernel/S3_RESULTS.md:16` "N4 the fence (... hydrogen at 0.5 fm per pixel not refused: 10 refusals) PASS" |
| S4-1 | (first review) `Sim` refines its timestep and the draft did not; the contract must carry the refinement. | APPLIED | `engine/kernel/SPEC_S4.md:83` "**dt is refined, not fixed** (`sim.rs:2600` `refresh_envelope`" |
| S4-2 | (second review, of the revision) its findings. | (not found) | `SCAFFOLD.md:438` names the second review and records none of its items; see "Not found" |

### engine/crates/holon-campaign/RATCHET_2026-11-23.md ("what the reviews of 2026-11-23 owe this harness"), with Audit/PREREVIEW.md
Reviewed: the three drafts reviewed 2026-11-23 (`conformance/water_observatory/SEAM_NS0_REVIEW.md`, `conformance/crystal/ANOMALY1_REVIEW.md`, `conformance/omega/COSMOS_TWO_PORTION.md`, per `Audit/PREREVIEW.md:3-5`; their own rows belong to the parts covering those areas); successor(s): `Audit/prereview_check.py`, `Audit/PREREVIEW.md`, `engine/crates/holon-campaign/src/`; campaign state: note, nothing built in Rust (`RATCHET_2026-11-23.md:3`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| (a) | Each stake carries a separation table; bars at least a margin from every cell; the hypotheses it must separate do not share a region. | APPLIED | `Audit/prereview_check.py:63-65`, `:179` `check_stakes`; CI runs it (`Audit/PREREVIEW.md:90-94`) |
| (b) | A plant's paper value lies inside the region it must reach, by the margin (SEAM-NS-0's P2: 0.14 and 0.25 against 0.3). | APPLIED | `Audit/prereview_check.py:66-67`; the existing `plant::Plant::pre_check` refuses an unreachable stake (`RATCHET_2026-11-23.md:15-16`) |
| (c) | Exactly one branch per outcome. | APPLIED | `Audit/prereview_check.py:68`, `:281` `check_branches` |
| (d) | Cited numbers occur in the file cited. | APPLIED | `Audit/prereview_check.py:69-72`, `:360` `check_numbers`; at run time `stake::read_input` (`RATCHET_2026-11-23.md:37-40`) |
| (e) | A reserved region holds none of the campaign's own points, before and after the shift. | APPLIED | `Audit/prereview_check.py:73`, `:448` `check_reserve` |
| T1-T5 | The same checks as Rust types in the harness (`Separation`/`Stake::graded`, `Plant` with side, margin and range, `Branches`, `Reserve`) and one fixture shared with the Python check. | OPEN, THE LEAD'S | none built: no `Separation`, `Branches`, `Reserve`, `ReachWithinMargin` or fixture test in `engine/crates/holon-campaign/src/` (`gate.rs`, `plant.rs`, `stake.rs`, ...); the note says the Python is validated and not wired (M-VALIDATED-NOT-WIRED). Question: commission build tasks 1-5 of `RATCHET_2026-11-23.md:50-62`, or rule the Python check sufficient? |

### conformance/reasoning/FOLD_THEORY.md ("CORRECTION 2026-11-12 ... (the RATCHET session's review)", lines 103-141)
Reviewed: `conformance/reasoning/FOLD_THEORY.md` §"The theory: four folds" (lines 39-101); successor(s): the same file's FOLD-1 section (lines 174-205) and the EXIT-G2 note (lines 440-470), RATCHET's `FOLD1_RESULTS.md` and `EXITG_RESULTS.md` (sibling repository, cited by commit); campaign state: exploratory theory, live

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 1 | The clock (F1) is a fact about this small model alone (learned absolute position); the target family uses rotary position, so F1 is withdrawn as a route to the phone goal. | APPLIED | `FOLD_THEORY.md:107-114` "F1 is withdrawn as a route to the phone goal"; re-read by removal `:199-201` |
| 2 | "Room in use" counted spread, and the model does not use the spread; rank a fold by use (removal cost), not spread; the "factor of two to three" is withdrawn; F2 held two different claims. | APPLIED | `FOLD_THEORY.md:115-124`; the original figure kept at `:79` with its withdrawal at `:120`; refined by measurement `:186-191` ("rank by use for gentle cuts, check spread for deep early ones") |
| 3 | F3 named the wrong task: the decision is a verb from a closed set of ten under an extreme prior and unequal costs; an early-exit head must be judged on that, against the full model, a fixed final readout and word-level shortcut controls. | APPLIED | `FOLD_THEORY.md:125-130`; run as EXIT-G2 with those controls, `:440-470` ("E2 fails: the same head loses to matching surface words") |

### INTERFACE.md (§8 "CORRECTION 2026-11-15 — from the constitution session's review", lines 318-382, and §10 "The constitution session's second pass", lines 506-539)
Reviewed: `INTERFACE.md` §§0-7 (and §9 for the second pass); successor(s): `INTERFACE.md` §§9, 11-13, `engine/crates/holon-draw/src/lib.rs`, `ui.rs`, `alloc.rs`, `tools/check_registry.py`; campaign state: §13 (2026-11-22) built Profile B's owed items; the UI layer was parked while the twin is the first consumer (`INTERFACE.md:506`)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| 8.1 | A tag belongs to an instance, not a mark; every slot a law needs is its own instance with a derived tag. | APPLIED | `engine/crates/holon-draw/src/lib.rs:20-22` "An INSTANCE is every mark that carries one tag, in any tile; a pick and a report name the instance" |
| 8.2 | "A drawn scene is a view of a list" holds for GraphView only; in profile B every tagged instance is one the card declares. | APPLIED | the rule is stated where it holds, `INTERFACE.md:329-331` ("where it and this section disagree, this section holds") |
| 8.3 | Detail never removes a tagged instance; it may draw it coarse (a flag), and drops decoration only. | APPLIED | `holon-draw/src/lib.rs:22-24` "coarsen it ... and never removes it. Only decoration (tag 0) is dropped"; the backend reads COARSE per batch, not per record (`INTERFACE.md:543-545`) |
| 8.4 | Modality: a modal layer takes every pick; a preview is an instance in the modal layer. | APPLIED | modal pick `holon-draw/src/lib.rs:25`, `:663`; the preview half reversed by the reviewer's second pass (row 10.N) |
| 8.5 | "Legible" for L12 must mean tagged, in viewport, unoccluded, size and contrast floors, untruncated, the exact string, the presented frame; S3's `legible` must not license a send until then. | APPLIED | `INTERFACE.md:598-617` (§13 item 3) with world-against-world occlusion and the text size floor still listed open at `:631-632` |
| 8.6 | The 17 states by exact name, each with its read's outcome; the UI layer holds one form for each. | OPEN, THE LEAD'S | no state forms in `engine/crates/holon-draw/src/` (no `not_on_this_node`, `hidden_by_rules`); the UI layer is parked (`INTERFACE.md:506`). Question: unpark the profile-B UI layer for the 17 forms, or keep them owed while the twin is the first consumer? |
| 8.7 | `version` is a monotone ask id, not a hash of inputs (L11). | APPLIED | `holon-draw/src/lib.rs:237-239` "A host that drops an answer bumps the version it asks for, and a tile of another version is not drawn (L11)" |
| 8.8 | Media cannot be reached round L10: a content image requires alt text and an AI-disclosure value. | APPLIED | §13 item 1, `INTERFACE.md:568-583` `Refusal::BareImage`, `Refusal::MediaUnbound` |
| 8.9-11 | ScopePill, `scan`, the shell prefixes and the missed slots. | APPLIED | corrected in §6, `INTERFACE.md:204-262` |
| 10.0 | The script that generated §9 was not committed and so not checked. | APPLIED | `tools/check_registry.py` checks §9 against the vendored registry in ci-gates (`INTERFACE.md:619-622`) |
| 10.1 | Slot before key: the tag grammar is `prefix_surface_instance[__slot][.key]`; §9 appended the slot after the key. | APPLIED | `INTERFACE.md:619-620` "corrected in §9 itself, under its dated note" |
| 10.2 | §8 item 5 and §9 disagree on the digest; §9 holds (the drawn-bytes digest is comparable to nothing in the standard). | APPLIED | `INTERFACE.md:585-596` `Bind::Source` SHA-256 of the source string; "`Shown::shown` stays ... comparable to nothing in the standard (§9's ruling holds)" |
| 10.L | L12 compares the label string derived from a value; checking sent values is L12's, facts and cost drawn is L6's. | APPLIED | `INTERFACE.md:595-596` "§10's limit holds" |
| 10.3 | The allocator's budget must be an input the host states, not a measured frame time. | APPLIED | `holon-draw/src/lib.rs:775-777` "`budget` is the number of marks the allocator may spend"; §13 still lists it open at `INTERFACE.md:633` |
| 10.4 | Which modal wins when one opens from another (the later, higher layer), and the focus and screen-reader path. | OPEN, THE LEAD'S | unwritten; listed open `INTERFACE.md:633-635` as the UI layer's; same question as 8.6 (UI layer parked) |
| 10.6 | `withheld`, `waiting`, `refused` need their ground, actor, window, lift path, whom waited on, the reason token. | OPEN, THE LEAD'S | listed open `INTERFACE.md:634-635`; same question as 8.6 |
| 10.O | The L5 form for a disabled Action whose card writes `reason: null`. | OPEN, THE LEAD'S | no form recorded in `INTERFACE.md` §§13-17 or `holon-draw/src/ui.rs`; same question as 8.6 |
| 10.N | A preview is not modal (it would take the pick of its own sending Action); it is card content beside the Action and needs an owner and a tag form. | OPEN, THE LEAD'S | listed open `INTERFACE.md:635` "the preview's owner and tag form"; same question as 8.6 |

### conformance/selector/SELECTOR6_RESULTS.md (§6 "Incidents", lines 235-250)
Reviewed: SELECTOR-6's primary record at HEAD; successor(s): commit deb0370f; campaign state: closed (E1 branch (b), §5)

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | The primary's verdict sat in untracked files while §5 was a placeholder (the stale-instrument shape). | APPLIED | `SELECTOR6_RESULTS.md:237-241` "Repaired at deb0370"; `conformance/selector/primary.json` and `primary.log` tracked; §5 written (`:141`) |

### conformance/BENCHMARKS.md (twenty-first entry, lines 671-700)
Reviewed: `conformance/BENCHMARKS.md` twentieth entry (the canonicalizer's T-count cut, lines ~640-670); successor(s): `engine/crates/holon-zx/examples/composed_ladder.rs`; campaign state: closed entry

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| R1 | The end-to-end runtime of the composed (canonicalize then evaluate) pipeline was never measured. | APPLIED | `conformance/BENCHMARKS.md:673-683` the composed ladder measured; "The composed pipeline is nonetheless 2–2.6× SLOWER" `:689-692` |

### OMEGA_LADDER.md ("Adopted 2026-08-28 from the external review")
Reviewed: the Ω programme as of 2026-08-28 (the same external re-review as CLOSURE-3, PUNCTURED-TORUS, WILSON-2B, ADM-1); successor(s): `conformance/gravity/*`, `conformance/omega/RUNG3_RESULTS.md`, Lean files named in the ladder; campaign state: a task ladder, not frozen; whether it is still the live plan is not stated in any current root document

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| Q | The review's decisive question: does one frozen Ω generate quantum gravity and continue without structural replacement on every larger evaluation? | APPLIED | adopted verbatim as the ladder, `OMEGA_LADDER.md:3-6` |
| Rung 1 | Semantic integrity: re-adjudicate CLOSURE-3, PUNCTURED-TORUS, WILSON-2B, ADM-1C. | APPLIED | `OMEGA_LADDER.md:8-14`; rows above |
| Rung 2-4 | Holon identity, representational completeness, one cross-face law. | APPLIED | `OMEGA_LADDER.md:16-47` (Omega.lean, Identity.lean, Probe.lean, ProbeConverse.lean, CROSS-FACE-1) |
| Rung 3 notes | Recovery notes tying lumpability, Mori-Zwanzig, computational mechanics, contextual presheaves and RG to the Ω vocabulary. | OPEN, THE LEAD'S | unchecked `OMEGA_LADDER.md:35-38`; no such notes in the tree. Question for all open rows of this ladder: is the 2026-08-28 Ω ladder still the plan (then each is a campaign owed), or superseded by `CAMPAIGNS.md` (then MOOT by a ruling)? |
| FROB-ORIENT-1 | Non-ambivalent orientation on F21. | APPLIED | run, `conformance/gravity/FROB_ORIENT1_RESULTS.md:1` "ALL GATES PASS, both plants fire"; the ladder's box at `OMEGA_LADDER.md:52` is still unchecked, fix F6 |
| Rung 5 (3+1) | 3+1 constraints; GR as the closed coarse view. | OPEN, THE LEAD'S | `OMEGA_LADDER.md:66` "Open research"; same question as Rung 3 notes |
| Rung 6 | Interacting fields, SM sectors, horizons, thermodynamic boundaries, institutional holons on a frozen Ω. | OPEN, THE LEAD'S | `OMEGA_LADDER.md:74-78` unchecked; same question |
| MESH-HOLON-1 | The engine's merge law read as Ω: shard-invariance as W = 0 closure, a broken shard schedule paying rent. | OPEN, THE LEAD'S | `OMEGA_LADDER.md:108-112`; no record anywhere in the tree; same question |
| OMEGA-ENTROPY-1 | FrameEntropy as Ω's fiber structure: a Lean bridge and a staked inequality between closure defect and coarse entropy production. | OPEN, THE LEAD'S | `OMEGA_LADDER.md:113-116`; no record anywhere in the tree; same question |

### engine/DESCRIPTOR_CHAIN.md (§5 "The misfit ledger", lines 336-409: "six adversarial reviews ... every repair demanded by the reviews is incorporated below or recorded as an open misfit")
Reviewed: the six tier specifications T0-T5 of the descriptor-chain (granite pincer) programme, 2026-08-23 (the reviews and the tier specs themselves are not in the repository); successor(s): `engine/INTEGRATION_FRAME.md`, `engine/crates/ciris-sim-core/src/{material,descriptor,fracture,closing,bridge}.rs`, `CIRISOntology/Core/*.lean`; campaign state: program specification imported from CIRISOntology at 4588d07e, never closed and never cited by `CAMPAIGNS.md` or `GANTT3.md`. Every OPEN row below turns on one question for the lead: **is the descriptor-chain programme (T0-T5, granite) still live?** If yes each is a campaign owed; if no, each becomes MOOT by that ruling. "M12-M28" are candidate numbers the document says Eric confirms (`DESCRIPTOR_CHAIN.md:338`); none appears in `conformance/gravity/MISFITS.md`.

| # | item (one sentence) | status | evidence |
|---|---|---|---|
| L1 | The literal 99.9/99.9/2x gate fails for a different reason at every tier (M12, `doubling_horizon_fence`). | OPEN, THE LEAD'S | no `doubling_horizon_fence` in either repository's Lean |
| L2 | The 2x clause is about where certificate cost is paid; literally vacuous or ill-posed (REPAIR + REG_GAPS). | OPEN, THE LEAD'S | no REG_GAPS notes found in the tree |
| L3 | Unfailable checks are not gates (T0's three legs, T3 drift certificates, T4 impulse clause, T5 mass-shell identity). | APPLIED | T5: `CURVATURE_BRIDGE.md` gates B1-B6 "all mutation-tested" (commit 29eff39 message); house rule `CLAUDE.md` "Plants"; T0-T4 legs not re-checked |
| L4 | The pincer bottoms out in data; its only falsifiable audits are cross-table and consumer-semantics checks (REG_GAPS under M12). | OPEN, THE LEAD'S | no REG_GAPS note in the tree |
| L5 | Recurring statistical-integrity defects; every gate declares its ensemble and every certificate names its validation manifold. | OPEN, THE LEAD'S | no REG_GAPS (a),(b) record found |
| L6 | Mass is not additive at the tier it defines (M13, `binding_whole_only`; its wager owes its own kill). | OPEN, THE LEAD'S | no `binding_whole_only` in either repository's Lean |
| L7 | The floor ledger is open (neutrino leak, rented N); a domain-indexed ledger (M14). | OPEN, THE LEAD'S | not found |
| L8 | The ledger is foliation-relative (M15, `chart_is_record` or explicit refusal; "until then a live 12+2 risk"). | OPEN, THE LEAD'S | no `chart_is_record` in either repository's Lean |
| L9 | CJS forbids covariant instantaneous forces: a force-mediating relation is a holon with a gross ledger (M16). | OPEN, THE LEAD'S | T5 first slice excludes long-range forces "so M16's relation-momentum build is not required yet" (`INTEGRATION_FRAME.md:166`); not built |
| L10 | The discharge equivocation: the exchange sign is invisible to every occupancy marginal (M17). | APPLIED | `CIRISOntology/Core/ExchangeSign.lean:130` `exchange_sign_not_computable` |
| L11 | Statistics is a composition rule (A mod 2), never a stored flag (M18). | OPEN, THE LEAD'S | no E-O composition brick found by name |
| L12 | Exclusion degrades from theorem to statistic as tiers rise (M19; `feldspar_sector_count` carries a violation rate or is dropped). | OPEN, THE LEAD'S | no `feldspar_sector_count` in either repository |
| L13 | The mode set is tier-relative; `sector_count` needs a degeneracy parameter. | OPEN, THE LEAD'S | `CIRISOntology/Core/Lattice.lean:9` `sector_count` is the FHP profile; no degeneracy-parameterised form found |
| L14 | Whole-only misuse in five places; the eviction criterion stated once (M20). | APPLIED | whole-only eviction built with the quenched Record (`INTEGRATION_FRAME.md:109`; `ciris-sim-core/src/descriptor.rs:417`); the five per-instance fences not re-checked |
| L15 | Nature's NonFactoring witnesses, graded; the isomer refutes the (Z,N) key (M21). | APPLIED | `CIRISOntology/Core/IsomerWitness.lean:66` `nonfactoring_isomer` |
| L16 | Downward tier dependencies: `env_assumption` as an artifact field is a category error (REPAIR via M15). | OPEN, THE LEAD'S | depends on L8 |
| L17 | Scale separation has two holes (²²⁹ᵐTh, ²³⁵ᵐU); a bounded-activity budget and `scale_separation_check` pinning both. | OPEN, THE LEAD'S | no `scale_separation_check` in either repository |
| L18 | The Record is dropped at tier boundaries; attach to `repairable_does_not_factor`; the rigid tuple gains the Record tag. | APPLIED | `CIRISOntology/Core/WrongKind.lean:395` `repairable_does_not_factor`; "E2 (rigid chart + Record tag) rides with E3" `INTEGRATION_FRAME.md:111` |
| L19 | Skip-level exports: typed skip edges (M22). | OPEN, THE LEAD'S | not found |
| L20 | Forced relation generalisations: relation descriptors, arity ≥ 3, electron residency (M23). | APPLIED | ruled by the integrator, `INTEGRATION_FRAME.md:93-102` (see E4.1, E4.2 above) |
| L21 | Experiment-pinned edges are warrant values on ordinary edges (no third edge type). | APPLIED | `engine/crates/ciris-sim-core/src/closing.rs:214-220` "the orthogonal warrant coordinate, NOT a third edge species (DESCRIPTOR_CHAIN.md §5, L21)" |
| L22 | At the floor `RefinementUnavailable` means "no controlled method exists" and the certificate is statistical (M24). | OPEN, THE LEAD'S | not found |
| L23 | Fracture energy does not commute across tiers; compressive strength is cooperative (M25, `griffith_floor_bilinear`). | OPEN, THE LEAD'S | the compressive half is declared as a wild pin (`closing.rs:248-253`); no `griffith_floor_bilinear` in either repository |
| L24 | Isotropy is a theorem about texture (`texture_average_kills_odd`, `dauphine_average_c14_zero`). | OPEN, THE LEAD'S | neither theorem in either repository |
| L25 | Properties are conditioned functions, not scalars: typed condition axes. | OPEN, THE LEAD'S | not found |
| L26 | Strength is a volume-tagged distribution (schema). | OPEN, THE LEAD'S | not found |
| L27 | Dislocations are loop holonomy (M26). | OPEN, THE LEAD'S | no Burgers/dislocation object in either repository |
| L28 | The bosonic sector needs a declared channel with its own certificate. | OPEN, THE LEAD'S | not found |
| L29 | Missing physical sectors each repaired or scoped; M27 arithmetic GrainFloor. | APPLIED | the M27 branch: "sub-arithmetic-floor scenes return GrainFloor with the FLAT chart licensed" (CIRISOntology commit 29eff39, `ciris-sim-core/src/bridge.rs`); the other sectors not re-checked |
| L30 | Type/instance conflation: the quenched-realization rule (M28). | APPLIED | `engine/crates/ciris-sim-core/src/descriptor.rs:20` "## Quenched realization (M28/A1)" |
| L31 | Two references diverge; absolute error and reference agreement as separate certificate columns. | OPEN, THE LEAD'S | not found |

### Records named in the assignment that carry no reviewer items
- `conformance/record/RECORD1_PREREG.md`: no review of this stake is on record. Its "review" hits (`:117`, `:121`) are categories of the coding rule ("an external review" as a source of a correction), and `:302-346` are the author's notes on building. No rows.
- `conformance/qasm/QVM_BENCH2_PREREG_DRAFT.md`: §9 "Open to the reviewer" (`:162-192`) is the author's; no review answered it. The draft's own step `:153` ("The adversarial review of this draft, then the lead's blanks, then the freeze") is owed; the draft is listed live at `CAMPAIGNS.md:895`. No rows.
- Sweep hits that are not reviews: `LEPTON_LADDER.md:35` (a literature review), `conformance/reasoning/blind_items/WRITER_NOTES.md:71` (a typo note), `docs/history/LINEAGE.md` (history), `ietf/draft-moore-ciris-hsl*.md:2376` (acknowledgement), `conformance/gravity/WILSON1_PREREG.md:96` (cites the BRIDGE review, rows above), `Audit/prereview_fixtures/*` (copies of drafts), `conformance/formalgen/paper3/README.md:35-36` (FormalGen audits; "Both source reviews found zero issues", `:26`).

## Proposed changes to root documents and papers (not made here)

No paper in `papers/` falls in this area. Root documents:

1. **`OMEGA_LADDER.md:52`** (row FROB-ORIENT-1 of the Omega ladder review; the run is on the
   record, the root document's box is unchecked). Under the root-document rule, archive the
   file whole and write it fresh with this change:

**F6** (`OMEGA_LADDER.md:52`; a root document, archived whole and written fresh with this change).
Old: `- [ ] **FROB-ORIENT-1**: non-ambivalent orientation — F21 = Z7⋊Z3, where`
New: `- [x] **FROB-ORIENT-1** (2026-08-28, `conformance/gravity/FROB_ORIENT1_RESULTS.md`, all gates pass): non-ambivalent orientation — F21 = Z7⋊Z3, where`
(and line 55's "Depends on: nothing. NEXT." becomes "Depends on: nothing.")

2. **`CAMPAIGNS.md`**, one line for this ledger: "Review ledger, scene and the rest
   (2026-12-09): 659 items over 55 reviews; 489 applied, 50 moot, 21 fixed in this pass, 2
   amendments owed, 34 runs owed, 63 questions for the lead. Branch `harden/ledger-scene`,
   `conformance/review_ledger/SCENE_AND_REST.md`."
3. **`TIERS.md:71`** (`ANOMALY1_REVIEW` item 4): it repeats SCHWINGER-3's `0.553116`. The
   change waits on the run in that row; once the box-law re-extrapolation is read, the line
   takes its number with the record's dated correction.
4. **`OBJECT.md:60`** (`MISFITS.md` frame review, R9): the lead's question in that row; if
   reworded, `standard/registry/cosmos.frame.json:457`, `:466` are re-quoted in the same batch.

## Amendments owed (content; the frozen documents were not touched)

1. **HOUSEGEN-2, A8** (`HOUSEGEN2_REVIEW` item A8). The frozen `HOUSEGEN2_PREREG.md` is to get an amendment, committed alone before the run, with this content: *Age structure is the strongest predictor of a tile's household sizes, and it is out of reach: the twin holds no ages, so no row here (R0 to R3) is keyed by age, and no stake reads it. The residual spread that the tile effect is fitted to (and that S3 and S6 read) includes what ages would explain. A gain from R2c or R3 is a gain without age, and the effect's spread is an upper bound on what a model with ages would leave. No stake, bar or branch changes.*

2. **VACUUM-GAP-1, S3** (`ANOMALY1_REVIEW` item R3, the anomaly's own content on arm B). An
   amendment, committed alone before any read: S3 of VACUUM-GAP-1 at `x = 7`, both arms,
   reading the centre-field response `w₀` (`field_response`, in the engine, unread); stake
   `w₀(μ = 0)` itself against the first-order `2√π e^γ m_h/g = 0.298` with the `O(m²)`
   truncation stated; void the ratio unless `w₀(μ = 0)` lies in `[0.2, 0.4]`; stake the
   ratio `w₀(−¼)/w₀(0)` with a bar derived from the arm-difference budget, its floor sourced
   against the finite-size value `e^{−ML/2} ≈ 3e-3` at `N = 54`; a `χ = 48` check at the
   largest size; response plants at `x = 49` (the heavy chain, the ratio's paper value
   about 9) run and firing before any read; and the statement that S3 adds information only
   where the response and the gap disagree (`VACUUM_GAP1_REVIEW.md` M7).

## Proposed text for an unfrozen draft: DEVICEGEN-1A

`DEVICEGEN1A_AMENDMENT_DRAFT.md` was never revised after its review. Whether it is revised
and run is the lead's question (row V of `DEVICEGEN1A_REVIEW`: it needs the 2020 microdata
fetched again, which the draft says was not approved by name). If it is, this is the
revision the review's fifteen items ask for. The reviewer's own five-branch list is not in
the record; F-DG1A-6 writes one that removes the two faults the review names.

**F-DG1A-1** (`conformance/scene/DEVICEGEN1A_AMENDMENT_DRAFT.md`, unfrozen). Old:
```
## Stakes (all on SCORE, generated against the survey's weighted value; "gap" is the survey's FIT-to-SCORE difference as in DEVICEGEN-1)
```
New:
```
## Stakes (all on SCORE, generated against the survey's weighted value; "gap" is two jackknife standard errors of the survey's SCORE value (60 replicate weights), as in DEVICEGEN-1)
```

**F-DG1A-2.** Old:
```
- **A1 (households with none), 5 pooled sizes.** Generated share within the survey's ±
  (its gap + `0.015`). Met: 5 of 5. *Kill:* outside at 2 or more. Then the switch as
  built does not carry to held-out states and the shipped step stays.
```
New:
```
- **A1 (households with none), 5 pooled sizes.** Generated share within
  2·sqrt(se_FIT² + se_SCORE²) of the survey's SCORE share, no added constant. Met: 5 of 5.
  Neither: 4 of 5. *Kill:* outside at 2 or more. Then the switch as built does not carry
  to held-out states and the shipped step stays.
- **A1b (what the switch is not fitted to).** By the same bar, at each pooled size with
  100 SCORE records: the share with none by size and any adult over 64; by size and
  building; and the share of households with more smartphones than persons. Met: all
  scored cells. *Kill:* outside in 3 or more cells.
```

**F-DG1A-3.** Old:
```
- **3a, the household switch.** With a probability read from FIT by pooled household size
  (1, 2, 3, 4, 5 or more) and connection cell, the household has no smartphone. A stratum
  under 30 FIT records uses its size over all connections.
```
New:
```
- **3a, the household switch.** With a probability read from FIT by pooled household size
  (1, 2, 3, 4, 5 or more), connection cell and whether any adult over 64 lives there, the
  household has no smartphone. A stratum under 30 FIT records drops the connection cell,
  then the senior flag, and returns the level used.
```

**F-DG1A-4.** Old:
```
- **3b, per person.** Otherwise each person draws 0, 1 or 2 by group, connection and a
  size band (1; 2; 3 or 4; 5 or more), from FIT households that have at least one
  smartphone, redrawn until the household's total is at least 1.
```
New:
```
- **3b, per person.** Otherwise each person draws 0, 1 or 2 by group, connection and a
  size band (1; 2; 3 or 4; 5 or more). The per-person rates are fitted by zero-truncated
  maximum likelihood on FIT households that have at least one smartphone, so the
  condition "at least 1" is applied once, in the fit, and the draw repeats it. A draw
  whose total is 0 is redrawn at most 16 times; after that, one person of the largest
  group gets 1. The count of capped draws is printed.
```
and add to Plants:
```
- **P-TRUNC.** A synthetic survey with known per-person rates (households of two adults
  over 64; households with no connection): the fitted rates come back within `0.03` and
  the generated mean within 2 %, where the plain fit-on-holders-and-redraw reads high.
```

**F-DG1A-5.** Old:
```
- **A5 (the rival: is the switch needed?).** A rival has 3b's size band and no switch.
```
New:
```
- **A5 (the rival: is the switch needed?).** A rival has 3b's size band and no switch,
  its per-person rates fitted on ALL FIT households, holders and non-holders, with no
  redraw, so that it makes households with none at the rate independent persons give.
```

**F-DG1A-6.** Replace the Branches list (`DEVICEGEN1A_AMENDMENT_DRAFT.md:101-112`) with:
```
Exactly one fires, in this order.

- **(e)** G0 or a plant fails; or the digest differs; or the split's record counts differ
  from DEVICEGEN-1's. Nothing ships.
- **(n)** Otherwise, A4 is not met. Nothing ships.
- **(k)** Otherwise, the candidate is killed on A1, A1b, A2 or A3. Nothing ships; the
  shipped step stays and the result names the stake.
- **(r)** Otherwise, A5 is killed and the rival is killed on none of A1, A1b, A2 and A3.
  The rival ships as a new entry point.
- **(a)** Otherwise. The amended step ships as a new entry point, with A1 to A3 as read
  and A5 as read (met, neither, or killed with the rival failing another stake).
```

**F-DG1A-7.** Old:
```
Step 3 of `devices::generate` only. Its draws come from a child stream of the household's
seed, so that no other step's draws move.
```
New:
```
Step 3 of `devices::generate` only. The shipped step 3's picks are replayed on the main
stream exactly as shipped, so that steps 4 and 5 see the stream state they see now. The
new draws (3a's switch and 3b's banded draws) come from a child stream with a named
constant, written in the record before the parse and checked distinct from the child
stream MESH-0 uses.
```

**F-DG1A-8.** Old:
```
- **A4 (nothing else moved).** DEVICEGEN-1's R2 (the have-nothing ratio) is within the
  survey's gap, and P-STREAM holds on the real tables. Not met: nothing ships.
```
New:
```
- **A4 (nothing else moved).** DEVICEGEN-1's R2 (the have-nothing ratio) is within the
  survey's gap, and P-STREAM holds on the real tables. Not met: nothing ships.
- **A4b (what the switch must carry).** The clustering of "no smartphone" with "no
  computer" (the share with both over the product of the two shares), and the share of
  mobile-data-only households with no smartphone: each generated within
  2·sqrt(se_FIT² + se_SCORE²) of the survey's. Met: both. *Kill:* neither.
```

**F-DG1A-9.** Old:
```
A new `reference` value selects the amended
step; the old one stays callable and bit-for-bit as shipped.
```
New:
```
The amended step is a new
entry point (S4 below). The switch and the banded per-person shares get new table ids in
`devices::key`, and no size band is packed into an existing slot. The shipped tables and
their keys are untouched, and the shipped entry points stay callable and bit-for-bit as
shipped (P-OLD).
```

**F-DG1A-10.** Add as the first bullet of Stakes:
```
- **G0, the gate,** in a separate process that reads the state column of each row (for the
  split's counts) and each other column of FIT rows alone: the plants on the real tables,
  P-STREAM, and 3a's switch reproducing FIT's none-by-size to `0.002`. SCORE is not
  parsed until G0's written pass.
```

**F-DG1A-S1.** Old:
```
- SCORE was read before for these quantities. A1 to A3 are a second read.
```
New:
```
- SCORE was read before for these quantities. A1 to A3 are a second read, and each
  verdict's reason says "reproduced on a half read twice". SCORE is not read a third time
  for the smartphone step.
```

**F-DG1A-S2.** Old:
```
- A household count says nothing of WHICH adult has the phone. The person-level share
  is printed and not scored; no person-level reference for 2020 is held.
```
New:
```
- A household count says nothing of WHICH adult has the phone. The person-level share is
  bounded by the survey and staked as A6.
```
and add to Stakes:
```
- **A6 (adults with no smartphone, bounded).** The generated share of adults with no
  smartphone lies between the survey's lower bound (adults in households with none, over
  all adults) and upper bound (that plus adults in households with fewer smartphones
  than adults, over all adults), each widened by its gap; in one-person households the
  two bounds meet. Met: inside at each pooled size. *Kill:* outside at 2 or more.
```

**F-DG1A-S3.** Old:
```
| 5 or more | 0.006 | 0.050 or so, pooled from three rows |
```
New (values from `MESH0_RESULTS.md:209-211` and `tables/devices0_us/device_table.json`, smartphone `none` and `none_se`):
```
| 5 | 0.007 | 0.039 (0.007) |
| 6 | 0.003 | 0.068 (0.016) |
| 7 or more | 0.000 | 0.094 (0.021) |
```

**F-DG1A-S4.** Name the entry point in "What is built". Add after the paragraph changed in F-DG1A-9:
```
The entry points are `world::devices::generate_1a(seed, persons, building, in_country)`
and `devices::generate_with_1a(tables, seed, persons, building)`, beside the shipped
`generate` and `generate_with`.
```

**F-DG1A-S5.** Add after the Branches list:
```
In every branch the verdict for "adults with no smartphone" is `unresolved`, reason
"2020, households: the survey counts smartphones per household, not which adult holds
one", whatever A1 to A6 read.
```

## Not applied, noted while reading (no review row behind them)

- `conformance/crystal/MATTER_SWEEP.md:42` quotes SCHWINGER-3's continuum `0.5531` (linear-in-`1/N`
  fits); the box-law values `0.673505, 0.637595, 0.619549` are in
  `vacuum_gap1/rust_runs/gate.log`. Left for the run in `ANOMALY1_REVIEW` item 4.
- `conformance/crystal/VACUUM_GAP1_RESULTS.md`: the arm-difference SD was graded by the engine's
  `verdict` mode; the frozen draft's "by hand from the two `fit` lines" (§7) and its §11 N5 row
  predate the second review's change 5. A one-line note is owed there.
- Fixed while reading: `VACUUM_GAP1_RESULTS.md:37` ended mid-sentence ("Not licensed: anything in
  three"), left when `b16383c0` removed the list; the fragment is removed (`4978ded4`).
- Fixed while reading: `punctured_torus.py`, `einstein_adm1.py` and `bridge5.py` put the main
  checkout's absolute path on `sys.path`; they now read their own folder (`f8d4843e`).
- Owed: the doc-comment edits in `q8-mps` and `holon-render` (`f83c6ea0`) change no code; the
  crates' build and tests were not rerun here (no build directory in this pass).

## Not found

- `BUILDGEN2_REVIEW.md:34-35` refers to "finding 1, 2, 5, 10, 11", but the file numbers only seven must-fixes. Findings 8 to 12 are taken here to be the should-fix items in order. That reading fits the use of 10 and 11 in `REGIONNORM1_PREREG.md:5`, but the reviewer's own full list is not in the record.
- `DEVICEGEN1A_REVIEW.md:23-24` says "A five-branch list is proposed", and the list itself is not recorded. F-DG1A-6 writes one that removes the two faults the review names.
- `housegen1/review_synthetic_2.py` depends on `gen.py`, which is not in the repository (it is `review_synthetic_1.py` under another name; F-HG1-SYN2).
- No reviewed document is missing: every draft, freeze and results file named above exists in the worktree at HEAD (`1589a890`).
- The UNEVEN-0 reviewer's synthetic script ("one single-threaded synthetic script checked the grid's index arithmetic", `conformance/scene/UNEVEN0_REVIEW.md:3-4`) is not committed and not named; its plant values (`0.960` / `0.000`) are recorded in the review and in P-TOWN (`UNEVEN0_PREREG.md:111-113`).
- The MESH-0 reviewer's numpy computations (`MESH0_REVIEW.md:5-9`, "a scratch directory") and the PRESENCEGEN-2 reviewer's `/tmp/tmp.MuIGi8UD8K/sim.py`, `sim2.py` (`PRESENCEGEN2_REVIEW.md:6-7`) are outside the repository; their numbers stand only as recorded in the reviews.
- `t2_nest.py` and `t2b_nest.py`, which `ties0/review_synthetic_nested.py:2` and `ties0/review_synthetic_second_pass.py:2-3` open, are in no commit or ref (`git log --all`).
- No BUILT-0 draft exists (NEXT_REFERENCES R1–R5); no streets successor to STREETREF-1 exists (5.2).
- No ANOMALY-1 rung I redesign (arm B for `w₀`) and no SEAM-NS-0 or TIER-TREND-0 redesign exists in the tree; their approval or ownership is recorded only in `archive/2026-12-02/GANTT2.md:1952` (ANOMALY-1) and `GANTT2.md:125` (SEAM-NS-0), and campaign 31 (`CAMPAIGNS.md:35`) for the tier question.
- No PLASMA-0 draft, no 20 m/s RESPONSE-1 arm, no conscience-block replication run, and no READER-PLANT-0 build or run were found.
- The reviewer scratch scripts behind KINK0_ANOMALY0_REVIEW, ANOMALY1_REVIEW, TIER_TREND0_REVIEW and SEAM_NS0_REVIEW were left outside the repository by their own statements; only the SEAM-NS-0 port was later committed (`conformance/water_observatory/reader_plant0/port_prediction.py`).
- `conformance/omega/COSMOS_TWO_PORTION.md` was not opened (not assigned); P10's fixture needs its numbers.
- The external reviews of 2026-08-27/28 themselves (of BRIDGE-0, the BRIDGE record's three overclaims, CLOSURE-3, EINSTEIN-ADM-1, PUNCTURED-TORUS-1, WILSON-2B, BRIDGE-2, the benchmarks' twentieth entry, and the Ω ladder): no review text in either repository; the items above are taken from the records' own statements of them.
- The "earlier review" whose item 3 `BRIDGE0_RESULTS.md:102-103` cites: its other items are not recorded.
- `engine/CURVATURE_BRIDGE.md:211`, attachments 1, 3 and 4 of the 2026-08-24 approval: not in this repository, not in CIRISOntology (HEAD or the history around commit 29eff39); only attachment 2 is quoted, in `bridge.rs:651`.
- `engine/SCAFFOLD.md:438`, the second adversarial review of the S4 revision: named, its findings not recorded.
- `engine/INTEGRATION_FRAME.md:91`, "the programme review": its text is not in the repository; only the integrator's decisions on E4, A5 and the build order are recorded.
- `engine/DESCRIPTOR_CHAIN.md`'s six adversarial reviews and six tier specifications: not in the repository; only the deduplicated misfit ledger (§5) is.
- The frame review of 2026-11-29 (READER, RESIDUAL, ORDER, GRAVITY, LORENTZ notes) cited by `MISFITS.md:87-93`, `:100`: not read here (outside these paths); rows taken from the registry's restatement.
- The review of `conformance/record/RECORD1_PREREG.md`: none exists.

Later in this pass: `housegen1/review_synthetic_2.py` now reads the committed
`review_synthetic_1.py` (`cde392b2`); the `t2_nest.py` scripts are marked in place (`8ef26186`).
