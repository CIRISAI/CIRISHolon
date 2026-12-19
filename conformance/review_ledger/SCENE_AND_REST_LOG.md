# Log: review ledger, area SCENE_AND_REST

Worktree `/home/emoore/CIRISHolon/.claude/wt-ledger-c`, branch `harden/ledger-scene`, base `1589a890`. Local commits only.

- 2026-12-09 scope: 46 review-named files on main in the area (28 `*_REVIEW.md`, PREREVIEW and its tool, fixtures and 13 reviewer scripts), plus review sections in 30 other records; 177 unmerged branches searched, none adds a review in the area.
- 2026-12-09 rows: four read-only Opus readers (scene A, scene B, crystal/replace1/water/Audit, the rest), 659 rows over 55 reviews; 229 quoted evidence strings of APPLIED and MOOT rows checked against 1589a890 (217 by script, 12 by hand).
- 2026-12-09 reruns through grace-sched (CPU, under 0.3 GB): 7 reviewer scripts (6 rc 0, ties0 nested FileNotFoundError as recorded), prereview_check over the 5 files with a block (4 PASSED, OVERSHOOT-1 refused on check d), test_prereview_check PASSED (21 checks, 13 plants), punctured_torus.py PT-1B (D3=PASS, both plants fire), holonc --check --vectors exit 0 (56 hold, 14 pending, 0 fail) after the digest update.
- 2026-12-09 fixes, one commit each:
  - a9121f92 GRID1_RESULTS: India 2022 printed beside 2023, as GRID1_REVIEW F3 asked (706.6 against 716; no verdict moves) [skip ci]
  - 2b58a33d grid0 sidecar: the licences line counts the 2,556 dataset rows of version 4, not 700 (GRID1_REVIEW F14 as read on version 4) [skip ci]
  - 890ea7e1 grid0 table: conventions gain read = dataset, digest updated in the sidecar (GRID1_REVIEW F11) [skip ci]
  - 16e58beb grid0: trust_reason names the small-system flag on its 550 dataset rows; the sidecar states the dataset rows are the better read at grade B (GRID1_REVIEW F13) [skip ci]
  - a9addd04 grid0 sidecar: which groupings a map draws (geographic and EU-27 only), as GRID1_REVIEW F10 asked [skip ci]
  - 0b118dd3 BUILDGEN2 draft 2 (not frozen): the vacuity section states the twin holds no urban type, as BUILDGEN2_REVIEW's should-fix asked [skip ci]
  - cde392b2 housegen1 review_synthetic_2.py: reads review_synthetic_1.py, the committed base it was written against (gen.py was never committed); rerun outputs of both kept [skip ci]
  - f144caaf HOUSEGEN2_REVIEW: the spread-estimator check's numbers recorded from a rerun of its committed script [skip ci]
  - c9e93513 PRESENCEGEN1_REVIEW: which script gave which number, and the has-left-bit rows both scripts print, from a rerun [skip ci]
  - 5164116c TIES1_REVIEW: the script's S3-like and S4-like checks recorded from a rerun [skip ci]
  - 8ef26186 TIES0: the two reviewer scripts that open uncommitted scratch files say so, and the review names which script reruns [skip ci]
  - 1c3417b9 MESH0_RESULTS: the chain's unbroken-sleep quartiles (2, 5, 8 h, in results.json) printed beside the waits, as MESH0_REVIEW finding 5 asked [skip ci]
  - 57521bb8 REFERENCE_DATA_PLAN: its SAMPLED sizing is marked stale (36 classes from the STREETREF-1 draft; 45 under the twin's rules), as STREETREF1_REVIEW section 6 flagged [skip ci]
  - 0cf5315d MATTER_SWEEP: rung I's frequency kill reads the banked spread as 0.5 % at x = 4 (0.660724 against 0.664187), not 3.3 %, as ANOMALY1_REVIEW traced [skip ci]
  - 3c6bf195 MATTER_SWEEP: the cross-reference is ANOMALY1_REVIEW item 2, not section 1 [skip ci]
  - 14587f68 OBJECTIVE1_RESULTS: the conscience block's price stands 2.2 SE from its null by the record's own numbers, not one SE (TIER_TREND0_REVIEW item 5) [skip ci]
  - 4978ded4 VACUUM_GAP1_RESULTS: the fragment b16383c0 left mid-sentence when it removed the list is removed [skip ci]
  - bc21ae38 PREREVIEW: the reason for not wiring is dated; five files carry a block now (four pass, OVERSHOOT-1 refused on check d), with the check's output kept [skip ci]
  - 7b864db4 Q_SEAM_RESULTS: the title names all four candidates' fates, as the frozen A1 anti-shopping clause requires (Q_SEAM_PREREG.md:617-621) [skip ci]
  - 432cd2ce Q7B_SEAM_RESULTS: the title names all six candidates' fates, as the frozen A1(Q7b) clause requires (Q7B_SEAM_PREREG.md:243-244; q7b.log) [skip ci]
  - 75df3333 BRIDGE3_RESULTS: annotation pointing a reader to the external review's three findings and to LOCAL-2B, where all three were earned (as BRIDGE-2 carries) [skip ci]
  - f8d4843e gravity scripts: sys.path is the script's own folder, not the main checkout's absolute path (run from a worktree they imported the main checkout's files) [skip ci]
  - 615ebe68 PUNCTURED_TORUS_RESULTS: PT-1B's run recorded where a reader of the void D3 meets it (D3=PASS on the bijective lift, both plants fire; log kept) [skip ci]
  - f83c6ea0 q8-mps schwinger.rs, holon-render hadron.rs: doc comments credit Banks, Susskind and Kogut (1976) and Hamer, Kogut, Crewther and Mazzolini (1982), as KINK0's freeze does (KINK0_ANOMALY0_REVIEW section 3); comments only [skip ci]
  - 625d434e tiers.fluid_element: evidence digest of OBJECTIVE1_RESULTS.md updated with its 2.2 SE correction (14587f68); HOLONS.md and claims.json regenerated; holonc --check --vectors exit 0, 56 hold, 0 fail [skip ci]
  - c9f57b98 TWO_SECTOR_WALK: the title says what is true, no CP phase in the decay, as the code already does (MISFITS.md frame review, M-ABSENCE-CLAIMED-OF-A-STRUCTURE) [skip ci]
- 2026-12-09 ledger written: `conformance/review_ledger/SCENE_AND_REST.md` (489 applied, 50 moot, 21 fixed now, 2 amendments owed, 34 runs owed, 63 the lead's).
- Not done here: the builds and tests of q8-mps and holon-render after the doc-comment edit f83c6ea0 (no build directory in this pass).

LINE STATUS: DONE
