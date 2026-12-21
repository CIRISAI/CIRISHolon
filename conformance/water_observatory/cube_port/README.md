# The water-cube port's working files of 2026-12-21

This directory holds the session's working files of 2026-12-21, banked from the session's scratch at 2026-12-21 18:10 UTC so that they are pushed with the branch. In that session the water cube page was ported onto the kernel family and redesigned with S5a as its water tier, the reader world model was written and revised, the S5a build was planned, and SPEC_S5 Amendment 2 and the S5A-SHEAR-1 stake were drafted. The reader tier's files of the same session are in `conformance/unify/reader_tier/`, and the lead's five probes in `conformance/unify/reader_explore/lead/`.

These are working files: drafts, programs, logs and screenshots, each with its state. Where a file led to a committed text (a stake, a contract, an amendment, a review), its row or its section names the commit.

## How the files were banked

The inventory, made in four slices, classed every file of the scratch folder and of the workflow tool's directory at 18:10 UTC: a record, already in the repository, derived (rebuilt by a command), a working tree of a running workflow, or skipped for its size, its language or its lack of content. Every record was copied at 18:42 UTC with `cp -p`, which keeps the file times, and its sha256 was checked against the source before and after the copy. One record changed between the inventory and the copy: `design/cube-on-s5.md`, 88,467 bytes at 18:10 UTC, is banked as the cube-redesign workflow left it at 18:29:03 UTC (101,651 bytes, sha256 c0b28ed8...). That workflow's result file, `process/results/wf_7581b7c6-3d7.json`, appeared at 18:29:38 UTC and is banked with the other result files. At 19:01 UTC every banked file still equals its source in the scratch folder.

The texts and programs keep the absolute paths they were written with:

| prefix in the files | what it is |
|---|---|
| `/tmp/claude-0/s/139123152730/scratchpad/` | the session's scratch folder |
| `/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/` | this worktree, branch `worktree-water-cube-relational-kernel` |
| `/home/user/cirisai/cirisholon/` | the main checkout |
| `~/.claude/projects/-home-user/<session>/workflows/` | the workflow tool's saved scripts and result files |

Where each scratch location is banked:

| in the scratch folder | banked at |
|---|---|
| `BRIEF.md`, `design/` | `conformance/water_observatory/cube_port/design/` (except `design/tier-and-stake.md`) |
| `design/tier-and-stake.md` | `conformance/unify/reader_tier/design/tier-and-stake.md` |
| `digests/` | `conformance/water_observatory/cube_port/digests/` |
| `review/` | `conformance/water_observatory/cube_port/reviews/` (except `review/SPEC_READER_review.txt`) |
| `review/SPEC_READER_review.txt` | `conformance/unify/reader_tier/reviews/` |
| `a2s0/` | `conformance/water_observatory/cube_port/work/a2s0/` |
| `work/<name>/`, for the cube, the world model, the S5A-SHEAR-1 stake and the ten readers | `conformance/water_observatory/cube_port/work/<name>/` |
| `work/tier-and-stake/` | `conformance/unify/reader_tier/prototype/` |
| `work/<name>/`, for the reviews of the reader tier and its stakes (rd-adversary, rev-reader, rd-review-apply, r1physics, r2review, r3, mend1, mend2-tr-tc, m2read) | `conformance/unify/reader_tier/review_work/<name>/` |
| `work/amend1/` | `conformance/unify/reader_tier/amend1_snapshot/` |
| `proto/` | `conformance/unify/reader_tier/proto/` |
| `lead/`, `work_chk.mjs` | `conformance/unify/reader_tier/design/lead/` |
| `explore/*.mjs` | `conformance/unify/reader_explore/lead/` |
| `site/`, `shots/`, `shot.mjs` | `conformance/water_observatory/cube_port/pages_wip/` |
| `wf/` | `conformance/water_observatory/cube_port/process/wf/` |
| the worktree's untracked `docs/water-cube/cube.mjs` and `smoke.mjs` | `conformance/water_observatory/cube_port/pages_wip/docs/water-cube/` |
| the worktree's untracked `docs/holon-draw/kernel_reader_simd.wasm` | `conformance/unify/reader_tier/prototype/kernel_reader_simd.wasm` (the same bytes as the scratch build) |
| the workflow tool's `workflows/scripts/` and `workflows/wf_*.json` | `conformance/water_observatory/cube_port/process/scripts/` and `conformance/water_observatory/cube_port/process/results/` |

## The files

225 files and this README. The state of each is one of: final; a snapshot of in-progress work, taken at 2026-12-21 18:10 UTC from a workflow that was running; or superseded, with the file that supersedes it.

### `design/`

The water-cube port's design drafts, from the scratch folder `design/`. `BRIEF.md` is the session lead's brief to every agent of the job. `tiers-and-water.md` is the record's answer to the research lead's question on tiers, meshing, acuity and the reader's phase; `tiers-and-water.check.md` is its independent check (STANDS-WITH-FIXES, 16 faults). `cube-port.md` is the first design of the cube on the kernel family; `cube-on-s5.md` replaces it with S5a as the water tier and carries the 17 fixes of its check, applied at 18:29 UTC. `world-model.md` is the reader world model (base sha256 2ea2ac32...); `world-model-delta.md` revises it in 105 exact old and new texts. `s5-build.md` is the S5a build plan and `s5-amend2.md` the architect's draft of SPEC_S5 Amendment 2; the amendment committed at 53aa0250 is the builder's text, banked as `work/a2s0/amend2_wrapped.md`. `m0a/` holds the two outputs of the plan's M0 (a) check: the TIP3P slab that examples/export_water_slab.rs wrote in a scratch export of engine/ at aca0c750 (equal to the committed data/water_slab.txt except the exporter's file name in line 1) and the exporter's log.

| file | what it is | state |
|---|---|---|
| `design/BRIEF.md` | The session lead's brief to every agent of the job: the research lead's request in the research lead's words, where things are, what the lead ran first-hand, facts of record, the lead's working notes N1 to N6 (leads to test, not findings), and the rules for every agent. | final |
| `design/cube-on-s5.md` | Revised design of the water cube page, tier by tier, with S5a (engine/kernel/kernel_s5.wasm) as the water tier: what is kept from cube-port.md, the page's text, what each tier draws, acuity, phase, the tier ladder panel, the viscosity rows; applies the check's fixes and the pages workflow's rulings 1 to 7. | final (the 17 items of its check applied at 18:29:03 UTC; the cube-redesign workflow that wrote it completed at 18:29:38 UTC and did not commit it) |
| `design/cube-port.md` | First design of docs/water-cube/ on the kernel family (architect cube-port): one periodic box of the walk's field stepped by the reader tier kernel_reader_simd.wasm and drawn only from the kernel's marks; the page's text, architecture, water rows, files and gate, open questions, risks; runs E1 and on in scratch work/cube-port/. | superseded by design/cube-on-s5.md |
| `design/m0a/export_stderr.log` | The exporter's stderr from the M0 (a) run: temperature and potential energy at each stage (0.5, 1 and 2.5 fs steps) and the last line 'wrote .../water_slab.txt: T 301.4 K'. s5-build.md section 6 cites it by path. | snapshot at 2026-12-21 18:10 UTC of in-progress work (in the S5a build area; the M0 (a) check itself is complete, GREEN) |
| `design/m0a/water_slab_head.txt` | Output of the M0 (a) check: the 144-molecule TIP3P slab that examples/export_water_slab.rs wrote when rerun under --release in a scratch export of engine/ at aca0c750; equal to the committed engine/crates/holon-render/data/water_slab.txt except one token of line 1 (export_water_slab.rs against export_water.rs, 21,180 against 21,175 bytes). s5-build.md section 6 cites it by path. | snapshot at 2026-12-21 18:10 UTC of in-progress work (in the S5a build area; the M0 (a) check itself is complete, GREEN) |
| `design/s5-amend2.md` | Draft of SPEC_S5 Amendment 2, written before the first S5 run: four items (the module kernel_s5.wasm built from src_s5/, M0 (a) read under --release, the private force array of WaterMd, the rewritten tables as bytes in pins5.json). | superseded by Amendment 2 in engine/kernel/SPEC_S5.md, committed at 53aa0250 with the text of work/a2s0/amend2_wrapped.md |
| `design/s5-build.md` | The S5a build plan, the architect's decisions: the module is option (i), engine/kernel/kernel_s5.wasm forked from the sixteen fragments at 65e35171; SPEC_S5 needs Amendment 2 before any code; files and authors; the M0 (a) check, run GREEN (section 6); risks to bit-equality. | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `design/tiers-and-water.check.md` | Independent check of tiers-and-water.md at b523fe77: verdict STANDS-WITH-FIXES, faults F1 to F16 most severe first, the three checks the task named, what holds; numbers recomputed by scratch work/tiers/check1/arith.mjs and ladder.mjs. | final |
| `design/tiers-and-water.md` | The record's answer to the research lead's question "Water is 3 tiers up? Look at meshing/acuity and how the object scales to the phase of the reader": the tier chain from the walk to the cube, the two senses of tier, meshing and acuity, viscosity, the right run (read at b523fe77; arithmetic in scratch work/tiers/water3/). | final (checked: STANDS-WITH-FIXES, 16 faults, in tiers-and-water.check.md; the fixes are carried by cube-on-s5.md and world-model-delta.md) |
| `design/world-model-delta.md` | The world model revised: every change to world-model.md as an exact old text and its new text, or a new section in full, with its reason and source; read against tiers-and-water.md, its check and the frozen engine/kernel/SPEC_READER.md (9c0d833d). | final (105 changes; the cube-redesign workflow that wrote it completed at 18:29:38 UTC and did not commit it) |
| `design/world-model.md` | The reader world model (architect world-model): a world model on One walk and the holon contract, with the reader's tier as its acuity and its place in the beat as its phase; the model and its law, the axes and ten stations, the architecture (docs/reader/), sharing with the water cube, seventeen requirements, checks run and runs owed, draft declarations; checks in scratch work/world-model/ (wm0 to wm14). | final (the base text, sha256 2ea2ac32..., that world-model-delta.md revises) |

### `digests/`

The ten research digests, written between 04:09 and 04:49 UTC by ten reader agents at the start of the job: read-only digests of the record at 0aa4577b, 20 to 54 KB each. Two cover the paper One walk in two halves (defining and deriving; identifying, predicting and its words); the others cover the relational kernel, the contact, walkers and collective kernels, the ladder and its world model, the holon with acuity and phase, the kernel process and style, the bridge from the walk to atoms, the water cube page, and water and viscosity on the record. `design/BRIEF.md` names them and the designs cite them.

| file | what it is | state |
|---|---|---|
| `digests/holon-acuity-phase.md` | Research digest: The holon as the record defines it, the reader's acuity and the reader's phase (OBJECT.md, the paper, ASTRA, WORKBENCH_FSD, SCAFFOLD), read only, with one wasm-tools print and one Node check. | final |
| `digests/kernel-contact-walkers-collective.md` | Research digest: The many-body side of the kernel family: exports and behaviour of kernel_contact_simd.wasm, kernel_walkers_simd.wasm and kernel_collective_simd.wasm, the beat's hop code, runs on Node 22. | final |
| `digests/kernel-process-style.md` | Research digest: How a kernel tier and a campaign are made in this repository (stake, freeze, gates, plants, pins, referee, the writing rules), read at 0aa4577b. | final |
| `digests/kernel-relational.md` | Research digest: engine/kernel/kernel_relational_simd.wasm (10,870 bytes, sha256 9bbe340a...): its exports rs_* and fd_*, memory, the hand rebuild from three fragments, its two versions in git. | final |
| `digests/ladder-world-model.md` | Research digest: The ladder (docs/ladder, holon-draw-ladder, the registry's rungs): what it is, its zoom axis, rungs, told scenes and gates, as the model for the new world model. | final |
| `digests/paper-define-derive.md` | Research digest: papers/one_walk/one_walk.tex lines 1 to 919: the object exactly, its definitions and derivations, with the Lean names and recomputed checks. | final |
| `digests/paper-identify-predict-words.md` | Research digest: papers/one_walk/one_walk.tex lines 919 to 2256: identifications, predictions and the house words; water, atoms, acuity, fluids and viscosity are absent from the paper. | final |
| `digests/walk-to-atoms-bridge.md` | Research digest: The chain from the walk to the atom as the record has it, and the links that are owed (the reader's arithmetic in scratch work/walk-to-atoms-bridge/arith.mjs). | final |
| `digests/water-cube-page.md` | Research digest: The water cube page as it stands (docs/water-cube/index.html, docs/holon-draw/fluid3d.js, holon-render's km_world and mw_water), with a Node run of the committed holon_render.wasm. | final |
| `digests/water-viscosity-record.md` | Research digest: What the record holds about water and about viscosity and transport at 0aa4577b: four unrelated waters W1 to W4, every number with its regime and kind (exact, measured, textbook). | final |

### `reviews/`

Review texts about S5 and the cube, from the scratch folder `review/`. `s5-amend2_review.txt` reviews the draft SPEC_S5 Amendment 2 against a1e2dd82 (verdict FIX-THEN-COMMIT); `calc/fence_charge.mjs` is the arithmetic of its item 1(c); `s5a2/m9fork/out_*.txt` hold what the fork base's own S1 to S4 gates and plant hosts printed when the reviewer ran them on 65e35171. These are a snapshot of the S5a build, which is running. `cube-on-s5_check.txt` checks design/cube-on-s5.md against d7727bf5 (verdict STANDS-WITH-FIXES, 17 items, all applied to the design at 18:29 UTC).

| file | what it is | state |
|---|---|---|
| `reviews/calc/fence_charge.mjs` | Arithmetic behind item 1(c) of s5-amend2_review.txt: shifted-force Coulomb on SPEC_S5 scene 2's fence pair, contract charges against the plant "H charge read from the O row", and 24 rigid leapfrog steps (a scale, not a pin) | final |
| `reviews/cube-on-s5_check.txt` | Check of design/cube-on-s5.md against the worktree at HEAD d7727bf5 (verdict STANDS-WITH-FIXES, 17 items: what the page says about water, regimes, sources) | final (its 17 items applied to design/cube-on-s5.md at 18:29 UTC) |
| `reviews/s5-amend2_review.txt` | Review of the draft SPEC_S5 Amendment 2, read against a1e2dd82 (verdict FIX-THEN-COMMIT): the stake's plant table against its own gate definitions (SCAFFOLD 15.4), the items needing the lead, the evidence checked | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `reviews/s5a2/m9fork/out_gate2.mjs.txt` | S2's kernel gates (gate2.mjs) run on the fork base 65e35171: G1-G8 PASS, 8/8, G9 cost line | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `reviews/s5a2/m9fork/out_gate3.mjs.txt` | S1's kernel gates (gate3.mjs) on the fork base: 9/9 (Y3 is the device check, left to gpu/check.mjs), J8 cost line | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `reviews/s5a2/m9fork/out_gate3n.mjs.txt` | S3's kernel gates (gate3n.mjs) on the fork base: N1-N7 PASS, 7/7 | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `reviews/s5a2/m9fork/out_gate4.mjs.txt` | S4's kernel gates (gate4.mjs) on the fork base: A1-A8 PASS, 8/8 (A0 is cargo test), A9 cost line | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `reviews/s5a2/m9fork/out_plants2.mjs.txt` | S2's plants on the fork base: 9/9 caught | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `reviews/s5a2/m9fork/out_plants3.mjs.txt` | S1's plants on the fork base: 11/11 caught | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `reviews/s5a2/m9fork/out_plants3n.mjs.txt` | S3's plants on the fork base: 8/8 caught | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `reviews/s5a2/m9fork/out_plants4.mjs.txt` | S4's plants on the fork base: 15/15 caught | snapshot at 2026-12-21 18:10 UTC of in-progress work |

### `work/cube-port/`

The water-cube port architect's runs of 05:45 to 06:11 UTC, E1 to E11, which design/cube-port.md lists in its section 0.1: Node programs on the committed relational kernel and on the lead's prototype reader proto.wasm; the prototype page `proto/index.html` with its server `serve.mjs` and screenshot driver `shots.mjs`; and the screenshots it took. shot_g0, shot_g1, shot_g2, shot_site1, shot_pulse1 and shot_phone1 are the ones the design cites; shot_gauss0 and shot_gauss1 are the first round of the same scenes, and shot_site is the first round's one-site scene at tier 0.

| file | what it is | state |
|---|---|---|
| `work/cube-port/dry.mjs` | cube-port runs E1-E5: committed kernel bytes and exports, marks and refusal before and after STYLE, 15 rd_hop of proto.wasm against fd_beat, 37 hops out and back, kernel hop against a plain JS hop | final |
| `work/cube-port/exports.mjs` | prints the exports (with arities) and the import count of each wasm named | final |
| `work/cube-port/kick.mjs` | cube-port runs E6-E7: a transverse link pulse and the 27-to-1 reduce on the free one-body field of proto.wasm | final |
| `work/cube-port/proto/index.html` | cube-port run E11 prototype page: marks to docs/holon-draw kernel.js and draw.js on proto.wasm, tier marks and paint written host-side through rs_put52 (a shim that never ships) | final |
| `work/cube-port/pulse_check.mjs` | cube-port run E8: the kicked shear mode on the free walk against its closed form at every hop, six axis choices | final |
| `work/cube-port/scenes.mjs` | cube-port run E10: the page's three scenes at L = 18 (lit sites, kept share at 27-to-1 and 729-to-1, drawn share under budgets), table B4 | final |
| `work/cube-port/serve.mjs` | scratch static server (port 8791) for the prototype page: the worktree docs/, proto/index.html, proto.wasm served as /cube/kernel.wasm | final |
| `work/cube-port/shot_g0.png` | E11 screenshot, 900x700: Gaussian scene, L 18, tier 0, 15 hops (cited in cube-port.md) | final |
| `work/cube-port/shot_g1.png` | E11 screenshot, 900x700: Gaussian scene at tier 1, 444 marks, kept share 0.948 (cited) | final |
| `work/cube-port/shot_g2.png` | E11 screenshot, 900x700: Gaussian scene at tier 2, 28 marks, kept share 0.726 (cited) | final |
| `work/cube-port/shot_gauss0.png` | first-round screenshot (05:50), 900x700: Gaussian scene, tier 0, 15 hops | superseded by conformance/water_observatory/cube_port/work/cube-port/shot_g0.png |
| `work/cube-port/shot_gauss1.png` | first-round screenshot (05:50), 900x700: Gaussian scene, tier 1, 15 hops | superseded by conformance/water_observatory/cube_port/work/cube-port/shot_g1.png |
| `work/cube-port/shot_phone1.png` | E11 screenshot, 390x844 phone viewport: Gaussian scene at tier 1 (cited) | final |
| `work/cube-port/shot_pulse1.png` | E11 screenshot, 900x700: shear-pulse scene at tier 1, hop 0, heading paint shows the bands (cited) | final |
| `work/cube-port/shot_site.png` | first-round screenshot (05:50), 900x700: one-site start at tier 0 after 10 hops, 101 marks (not cited; the design cites shot_site1 at tier 1) | final |
| `work/cube-port/shot_site1.png` | E11 screenshot, 900x700: one-site start at tier 1 after 10 hops, kept share 0.0405 (cited) | final |
| `work/cube-port/shots.mjs` | cube-port run E11: starts serve.mjs and takes the Playwright (SwiftShader) screenshots of the prototype page | final |
| `work/cube-port/swing.mjs` | cube-port run E9: closed form -J1(2 s cos(4 pi t / L)) of the kicked mode against the frame-end values kick.mjs printed | final |
| `work/cube-port/units.mjs` | cube-port run E9: unit arithmetic of the design's section C (cell and frame from FRAME_SUMMARY.txt, box sizes, water numbers) | final |
| `work/cube-port/verify_src.mjs` | the cube-port design's source table checked the way gate W-13 will (quoted strings present in the named repository files) | final |

### `work/world-model/`

The world-model architect's checks wm0 to wm14 (05:44 to 07:01 UTC) behind design/world-model.md: the prototype stations on proto.wasm, the tier clock, the wells, the thirds, CPT, and the story and cue checks; the section texts spliced into the design (c3_head, c3_tail, c5, d1, k6); and the design as it stood before its C.3a edit. `registry/` holds the six draft statements walk.*.json whose bytes and sha256 section G of the design quotes.

| file | what it is | state |
|---|---|---|
| `work/world-model/c3_head.txt` | section text C.3 (head): the host module docs/holon-draw/reader.mjs and its NAMES table, as spliced into world-model.md | final |
| `work/world-model/c3_tail.txt` | section text C.3 (tail): marks() and batches(), as spliced into world-model.md | final |
| `work/world-model/c5.txt` | section text C.5: the page loop (boot, check, enter), as spliced into world-model.md | final |
| `work/world-model/d1.txt` | section text D.1: what this page and the ported water cube share, one choice per difference, as spliced into world-model.md | final |
| `work/world-model/k6.txt` | section text K6: rd_marks, marks at the reader's tier, the one allocator for both pages, as spliced into world-model.md | final |
| `work/world-model/registry/walk.field.json` | draft registry statement walk.field, one of the six of world-model.md section G (bytes and sha256 quoted there) | final |
| `work/world-model/registry/walk.fresh_frame.cut.json` | draft registry statement walk.fresh_frame.cut, one of the six of world-model.md section G (bytes and sha256 quoted there) | final |
| `work/world-model/registry/walk.fresh_step.cut.json` | draft registry statement walk.fresh_step.cut, one of the six of world-model.md section G (bytes and sha256 quoted there) | final |
| `work/world-model/registry/walk.kept_beat.cut.json` | draft registry statement walk.kept_beat.cut, one of the six of world-model.md section G (bytes and sha256 quoted there) | final |
| `work/world-model/registry/walk.tier.json` | draft registry statement walk.tier, one of the six of world-model.md section G (bytes and sha256 quoted there) | final |
| `work/world-model/registry/walk.view.json` | draft registry statement walk.view, one of the six of world-model.md section G (bytes and sha256 quoted there) | final |
| `work/world-model/wm0_exports.mjs` | prints a wasm file's bytes, sha256, exports and imports | final |
| `work/world-model/wm1_hop.mjs` | check 1: fifteen rd_hop equal fd_beat(1), proto.wasm against the committed relational kernel, byte for byte, L 6 to 24, three schedules | final |
| `work/world-model/wm10_kept.mjs` | kept fraction of the tier view (reduce27) for the patterns the stations use | final |
| `work/world-model/wm11_story.mjs` | checks the design's story sentences against the paper's afterword (subsequence, at most 15 words, no digit, no hedge word) | final |
| `work/world-model/wm12_join.mjs` | checks made when the sibling design cube-port.md appeared: mix 0 against 0.25, the one-site seed, the SIMD probe, loadKernel timing, records through kernel.js tile() and refusal() | final |
| `work/world-model/wm13_camera.mjs` | the camera of cube-port.md B9 checked for this page's canvas shapes | final |
| `work/world-model/wm14_cues.mjs` | the telling's cues of the design against its story sentences and its own vocabulary | final |
| `work/world-model/wm2_frame.mjs` | stations I to III on proto.wasm: one site lit at a cell corner, free walk, hop by hop | final |
| `work/world-model/wm3_tiers.mjs` | the tier clock: tiers 0-2 on L = 18, 6, 2; kept fraction of the view and the gap to the coarser walk after every fine hop | final |
| `work/world-model/wm4_reader.mjs` | station IV prototype: the reader as two branch fields, the read exp(-i eps theta A) applied host-side | final |
| `work/world-model/wm5_cpt.mjs` | station V prototype: the walk's CPT map on two branch fields (Theorem 2.9 as WalkCPT.lean states it) | final |
| `work/world-model/wm6_thirds.mjs` | Theorem 2.7 read from the kernel's two buffers: the turn each copy gets per hop, lone and group shares | final |
| `work/world-model/wm7_wells.mjs` | the beat's wells (beat = +1 or -1) by 2x2 algebra on k-grids, then on proto.wasm | final |
| `work/world-model/wm8_wells_all.mjs` | every well of the beat in the zone, by descent from a dense set of starts (2x2 algebra) | final |
| `work/world-model/wm9_last.mjs` | last design checks for the world-model page on proto.wasm | final |
| `work/world-model/wmlib.mjs` | shared helpers of the world-model checks: load proto.wasm or the committed relational kernel, field view, reduce27, norms, rng | final |
| `work/world-model/world-model.before-c3a.md` | the world-model design as it stood before the C.3a edit (06:57) | superseded by conformance/water_observatory/cube_port/design/world-model.md |

### `work/world-model-delta/`

The cube-redesign workflow's revision of the world model, files written 16:39 to 17:44 UTC: the change specs spec-a, spec-a4, spec-b, spec-c and spec-d; the head and tail texts and the stubs of the dry run; the builder `make-delta.mjs`; the verifier `apply.mjs`; `units.mjs`; the dry run; and world-model.md with the delta applied (105 changes, 0 faults). The workflow completed at 18:29:38 UTC and committed none of these files.

| file | what it is | state |
|---|---|---|
| `work/world-model-delta/apply.mjs` | verifier: applies world-model-delta.md to a copy of world-model.md and checks every anchor, span and range digest | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/world-model-delta/dry.md` | dry-run build of the delta from the specs with the stub head and tail | superseded by design/world-model-delta.md |
| `work/world-model-delta/head.filled.md` | head text of the delta document with its values filled in | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/world-model-delta/head.md` | head text of the delta document | final (the template; head.filled.md is the same text with its two values filled in) |
| `work/world-model-delta/head.stub.md` | stub head used for the dry run | superseded by work/world-model-delta/head.filled.md |
| `work/world-model-delta/make-delta.mjs` | builder: makes world-model-delta.md from the change specs, every old text taken from the base by line number | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/world-model-delta/spec-a.txt` | change spec: front matter and part A of world-model.md | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/world-model-delta/spec-a4.txt` | change spec: A.4 replaced whole (what the page asks of the kernel, on the frozen contract) | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/world-model-delta/spec-b.txt` | change spec: part B of world-model.md | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/world-model-delta/spec-c.txt` | change spec: part C of world-model.md | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/world-model-delta/spec-d.txt` | change spec: parts D, E, F and G of world-model.md | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/world-model-delta/tail.md` | tail text of the delta document (open for the lead) | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/world-model-delta/tail.stub.md` | stub tail used for the dry run | superseded by work/world-model-delta/tail.md |
| `work/world-model-delta/units.mjs` | tier numbers for the delta: cell and frame (FRAME_SUMMARY.txt:27-28), the S5a element, slab and cut in cells and tiers | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/world-model-delta/world-model.applied.md` | world-model.md with the delta applied (apply.mjs output) | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |

### `work/tiers/`

The readings of the research lead's question "water is 3 tiers up?" (14:56 to 15:49 UTC). `water3/` holds the three programs tiers-and-water.md names and that design as it stood before its fix; `check1/` holds the checker's two programs, which tiers-and-water.check.md cites, and the reader contract it read mid-fix; `paper_root/` and `holon_register/` are the arithmetic of two earlier readings, from the record's root (OBJECT.md, STANCE.md, the campaign list) and from the register's own numbers.

| file | what it is | state |
|---|---|---|
| `work/tiers/check1/arith.mjs` | the check of tiers-and-water.md: its arithmetic (cell over frame, bond in cells, log3), cited by tiers-and-water.check.md | final |
| `work/tiers/check1/ladder.mjs` | the check of tiers-and-water.md: the registry ladder rungs, tiers and sectors, and the below-chains from ladder.water and tiers.continuum | final |
| `work/tiers/check1/SPEC_READER.live.md` | the reader tier's contract mid-way through its review's fix pass (15:42), as the checker read it | superseded by engine/kernel/SPEC_READER.md (frozen in 9c0d833d) |
| `work/tiers/holon_register/ratio.mjs` | an earlier tier reading from the register's own numbers: cell (cosmos.frame) against one molecule (ladder.water), span bands, box and drop in tiers | final |
| `work/tiers/paper_root/camp_entries.mjs` | an earlier tier reading: prints the campaign entries starting at given lines of a campaign list | final |
| `work/tiers/paper_root/camp_map.mjs` | an earlier tier reading: maps the campaign entries that mention water, viscosity, fluid, molecule, mesh, acuity, tiers, observatory or H2O | final |
| `work/tiers/paper_root/camp_state.mjs` | an earlier tier reading: prints the state text of given campaign bullets | final |
| `work/tiers/paper_root/ladder.mjs` | an earlier tier reading: tier j = log3(scale / cell) and log3(time / frame) on the record's numbers (OBJECT.md:54-55, STANCE.md) | final |
| `work/tiers/water3/ladder_rungs.mjs` | one of the three programs tiers-and-water.md names: the registry ladder.* rungs sorted by span, with standing and below links | final |
| `work/tiers/water3/tiers-and-water.before-fix.md` | tiers-and-water.md as written before its fix (15:38) | superseded by conformance/water_observatory/cube_port/design/tiers-and-water.md |
| `work/tiers/water3/units.mjs` | one of the three programs tiers-and-water.md names: lengths and times of water (bond, diameter, boxes, S5a slab and element, MD steps, census window) in cells, frames and tiers; viscosity conversions | final |
| `work/tiers/water3/units2.mjs` | one of the three programs tiers-and-water.md names: the model and kinetic lengths of water in metres and tiers | final |

### `work/cube-on-s5/`

The edit programs `fix1.mjs` to `fix4.mjs`, the tier arithmetic `units.mjs` and `units2.mjs`, and `page_quotes.txt` (the page words the design quotes, gathered for a word check) behind design/cube-on-s5.md, which redesigns the water cube page tier by tier on S5a and the reader tier. The workflow that wrote them completed at 18:29:38 UTC.

| file | what it is | state |
|---|---|---|
| `work/cube-on-s5/fix1.mjs` | Exact-string corrections to cube-on-s5.md after the citation pass (each old string must occur once) | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/cube-on-s5/fix2.mjs` | Three rewordings of cube-on-s5.md found by the word scan | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/cube-on-s5/fix3.mjs` | Adds item 5 (a molecule's centre of mass, for task #7) to section 12.2 of cube-on-s5.md | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/cube-on-s5/fix4.mjs` | Second batch of corrections to cube-on-s5.md after the read-through | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/cube-on-s5/page_quotes.txt` | The page words quoted in design/cube-on-s5.md (40 quoted lines: walk and reader, TIP3P water kernel, window and hand-over, "How far up is water?", viscosity), gathered for a word check | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/cube-on-s5/units.mjs` | Tier arithmetic for cube-on-s5.md: cell and frame, bond, spacing, S5a side and step as tiers (log base 3) | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |
| `work/cube-on-s5/units2.mjs` | Extra arithmetic for cube-on-s5.md (cell and frame from conformance/omega/FRAME_SUMMARY.txt:27-28): bond tier, reader frame, z and x faces, seam | final (the cube-redesign workflow that wrote it completed at 18:29:38 UTC) |

### `work/eta/`

The arithmetic and the synthetic Monte Carlo behind the S5A-SHEAR-1 stake (TIP3P's shear rent on S5a's slab), whose draft 1 is committed at d7727bf5 as conformance/water_observatory/S5A_SHEAR1_STAKE.md: the cells and edges, the estimator's bar and every derived number. None of the programs runs the carrier.

| file | what it is | state |
|---|---|---|
| `work/eta/bar.mjs` | Monte Carlo of the integral-form estimator on synthetic Gaussian stationary series, first set of cases (no carrier run) | final for draft 1 of S5A-SHEAR-1 (committed at d7727bf5, 17:50 UTC; no file in work/eta/ is later than 17:46 UTC) |
| `work/eta/bar2.mjs` | Second version of the estimator Monte Carlo: the integral to t_c = 2.5 ps at both wave numbers (one closing brace short of bar3.mjs) | superseded by work/eta/bar3.mjs |
| `work/eta/bar3.mjs` | The estimator Monte Carlo for S5A-SHEAR-1 draft 1: integral to t_c = 2.5 ps at both wave numbers (no carrier run) | final for draft 1 of S5A-SHEAR-1 (committed at d7727bf5, 17:50 UTC; no file in work/eta/ is later than 17:46 UTC) |
| `work/eta/cells.mjs` | First arithmetic for the S5A-SHEAR-1 draft: k1, k2, thermal speed, the free Gaussian integral form (synthetic, no carrier run) | final for draft 1 of S5A-SHEAR-1 (committed at d7727bf5, 17:50 UTC; no file in work/eta/ is later than 17:46 UTC) |
| `work/eta/cells2.mjs` | Exact reader values of nu~ = C(0)/(k^2 dt trapezoid sum), dt = 0.01 ps, 250 lags, for the stake's cells | final for draft 1 of S5A-SHEAR-1 (committed at d7727bf5, 17:50 UTC; no file in work/eta/ is later than 17:46 UTC) |
| `work/eta/cells3.mjs` | As cells2.mjs with the band edges written as nu 14.0 and 58.0 and the Gs/k2 band printed | final for draft 1 of S5A-SHEAR-1 (committed at d7727bf5, 17:50 UTC; no file in work/eta/ is later than 17:46 UTC) |
| `work/eta/edges.mjs` | The RENT cells and edges in log10 from the Gaussian and exponential correlation forms at k1 | final for draft 1 of S5A-SHEAR-1 (committed at d7727bf5, 17:50 UTC; no file in work/eta/ is later than 17:46 UTC) |
| `work/eta/nums.mjs` | S5A-SHEAR-1 draft 1: every derived number of the stake from the record's constants (arithmetic only) | final for draft 1 of S5A-SHEAR-1 (committed at d7727bf5, 17:50 UTC; no file in work/eta/ is later than 17:46 UTC) |
| `work/eta/req.mjs` | Synthetic check of R_eq = sum of j_a^2 over sum of E_a over frames and 4 modes, with and without the plant | final for draft 1 of S5A-SHEAR-1 (committed at d7727bf5, 17:50 UTC; no file in work/eta/ is later than 17:46 UTC) |
| `work/eta/scene1check.mjs` | Reads a scene file and checks its molecules' masses and kinetic temperature (KB, ACCEL of SPEC_S5) | final for draft 1 of S5A-SHEAR-1 (committed at d7727bf5, 17:50 UTC; no file in work/eta/ is later than 17:46 UTC) |
| `work/eta/slabz.mjs` | Reads a slab file (side, floor, ceiling, n) and prints its z profile and molecular masses for the S5A-SHEAR-1 draft | final for draft 1 of S5A-SHEAR-1 (committed at d7727bf5, 17:50 UTC; no file in work/eta/ is later than 17:46 UTC) |

### `work/a2s0/`

The S5a builder's scratch. `amend2_final.md` is the builder's text of SPEC_S5 Amendment 2, "before the first S5 run"; `amend2_wrapped.md` is the same words wrapped to 97 code points a line, as Amendment 1 is, and it is the text committed as Amendment 2 in engine/kernel/SPEC_S5.md at 53aa0250. Beside them: five small arithmetic and module-check programs; `calc/`, the later arithmetic (the fence swap's margins, lambda on a uniform grid) and the exact-string edit and rewrap programs that shaped the amendment's text; and the logs of S0 to S4's gates and plants, with the referee's pin build and run, all on the fork base 65e35171. The S5a build is running and commits its own products (module, referee and pins); the files here other than the amendment's text are a snapshot of its work.

| file | what it is | state |
|---|---|---|
| `work/a2s0/amend2_final.md` | SPEC_S5 "Amendment 2, before the first S5 run (2026-12-21)": the S5a builder's text (module, fork base digest, gates and plants on the fork base, exporter reprint, arithmetic on the scenes; item 7 owed the lead's ruling) | superseded by work/a2s0/amend2_wrapped.md (the same words, wrapped) |
| `work/a2s0/amend2_wrapped.md` | amend2_final.md rewrapped to at most 97 code points a line by calc/rewrap.mjs, then calc/rewrap2.mjs (the same words, checked; wrapped as Amendment 1 is) | final (committed verbatim as Amendment 2 in engine/kernel/SPEC_S5.md at 53aa0250, 18:22 UTC) |
| `work/a2s0/calc/edit3.mjs` | Exact-string edits to amend2_final.md: the bath plant's rate restated from a uniform grid (one step in 514), and further number rewordings | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/calc/edit4.mjs` | Exact-string edit to amend2_final.md: the fence hand-over's displacement bound (0.151 A over 16 steps) and the margins to the cell and frame faces | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/calc/fence_swap.mjs` | Scale arithmetic: fence5's schedule on SPEC_S5 scene 2 (fine, coarse, refine at step 41) with each member's own RELV or with A's and B's traded; prints the oxygens' x and cells at closes 32, 48 and 56 | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/calc/fence_swap2.mjs` | As fence_swap.mjs over every step 41-56: the largest oxygen x difference between own and traded RELV and the smallest margins to the cell faces and the frame box (scale only) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/calc/lambda_grid.mjs` | lambda.mjs on a uniform grid of temperatures (reproducible): how often the bath plant's (t0 - t)/t changes lambda's bits | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/calc/rewrap.mjs` | Rewraps the amendment to at most 97 code points a line, keeping code spans whole, as Amendment 1 wraps | superseded by a2s0/calc/rewrap2.mjs |
| `work/a2s0/calc/rewrap2.mjs` | rewrap.mjs plus non-breaking binds (a number with its unit, item or line with its number, "= n"), so no line breaks inside them | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/dataends.mjs` | Walks a wasm module's data section and prints the segment count and the highest end address | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/gate.mjs.log` | S0's kernel gates (gate.mjs) on the fork base 65e35171: 9/9, K8 cost line | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/gate2.mjs.log` | S2's kernel gates on the fork base: 8/8 (same bytes as review/s5a2/m9fork/out_gate2.mjs.txt) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/gate3.mjs.log` | S1's kernel gates on the fork base: 9/9 (differs from the reviewer's run only in the J8 timing line) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/gate3n.mjs.log` | S3's kernel gates on the fork base: 7/7 (same bytes as the reviewer's out_gate3n.mjs.txt) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/gate4.mjs.log` | S4's kernel gates on the fork base: 8/8 (differs from the reviewer's run only in the A9 timing line) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/lambda.mjs` | Monte Carlo of how often the bath plant's (t0 - t)/t changes lambda's bits against (t0/t) - 1.0 (SPEC_S5 section 3, step 5) for rows5, slab5(1) and quench5 | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/pin_build.log` | cargo build of holon-kernel-ref's pin example from the 65e35171 export (compiler warnings; finished in 36.8 s), into scratchpad/target | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/pin_run.log` | Run of that pin example: wrote a2s0/e65/engine/kernel/pins.json | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/plants.sh.log` | S0's ten plants on the fork base: all red as named | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/plants2.mjs.log` | S2's plants on the fork base: 9/9 caught (same bytes as the reviewer's run) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/plants3.mjs.log` | S1's plants on the fork base: 11/11 caught (same bytes as the reviewer's run) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/plants3n.mjs.log` | S3's plants on the fork base: 8/8 caught (same bytes as the reviewer's run) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/plants4.mjs.log` | S4's plants on the fork base: 15/15 caught (same bytes as the reviewer's run) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/range.mjs` | Counts the data segments and the i32.const values that fall in [0x1E60000, 0x1E90000) of a module and of its text | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/relv_swap.mjs` | Scale arithmetic: SPEC_S5 section 5's hand-over on two water molecules, each member's own RELV against swapped RELV | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `work/a2s0/slab_charge.mjs` | Scale arithmetic: SPEC_S5 section 3's pair energy on data/water_slab.txt with the contract's charges and with every site at -0.834 (the plant "H charge read from the O row") | snapshot at 2026-12-21 18:10 UTC of in-progress work |

### `work/pages/`

Two Node programs from the water-cube page port, 14:27 to 14:42 UTC. `cube/explore1.mjs` reruns the cube design's reads on the stand-in reader tier; `cube/try_cube.mjs` boots docs/water-cube/cube.mjs under Node. The page files they read are untracked in the worktree; their snapshot is in pages_wip/.

| file | what it is | state |
|---|---|---|
| `work/pages/cube/explore1.mjs` | The cube design's reads rerun on the stand-in reader tier (docs/holon-draw/kernel_reader_simd.wasm, untracked) through the contract's ABI | final |
| `work/pages/cube/try_cube.mjs` | Boots the page's module (docs/water-cube/cube.mjs) under Node and prints what a reader reads | final |

### `work/kernel-relational/`

The research digest kernel-relational's tests t1 to t12 (03:51 to 04:27 UTC) on engine/kernel/kernel_relational_simd.wasm, the table compactor `compact.mjs`, and the digest as first written, superseded by digests/kernel-relational.md.

| file | what it is | state |
|---|---|---|
| `work/kernel-relational/compact.mjs` | compacts the digest tables (spaces around pipes and operators) in place | final |
| `work/kernel-relational/digest_before_compact.md` | the kernel-relational digest as first written, before compaction and its last word edits | superseded by conformance/water_observatory/cube_port/digests/kernel-relational.md |
| `work/kernel-relational/t1_exports.mjs` | digest test: sha256, size and exports of engine/kernel/kernel_relational_simd.wasm | final |
| `work/kernel-relational/t10_nk.mjs` | digest test: momentum occupation n(k) before and after beats (L = 6, untwisted) | final |
| `work/kernel-relational/t11_lin.mjs` | digest test: linearity, U(A+B) - U(A) - U(B) over 5 beats | final |
| `work/kernel-relational/t12_par.mjs` | digest test: the sites a single lit site reaches after 1 to 8 beats (parity classes) | final |
| `work/kernel-relational/t2_ref.mjs` | digest test: a JS reference of the fd_* operator against the committed kernel | final |
| `work/kernel-relational/t3_time.mjs` | digest test: timings of fd_beat | final |
| `work/kernel-relational/t4_rev.mjs` | digest test: reversal (fd_beat then fd_beat_inv) from the host start and from random fields | final |
| `work/kernel-relational/t5_marks.mjs` | digest test: fd_scene_marks counts against the active sites, L 6, 12, 24 | final |
| `work/kernel-relational/t6_rs.mjs` | digest test: the legacy rs_* trajectory ABI (masks, kept turn, completed, prefix pulses, init codes) | final |
| `work/kernel-relational/t7_trig.mjs` | digest test: the kernel's cis of fd_set_twist against Math.cos and Math.sin over angles up to 2^20 | final |
| `work/kernel-relational/t8_k0.mjs` | digest test: the 6x6 beat U(k = 0) from uniform fields on L = 2 | final |
| `work/kernel-relational/t9_time2.mjs` | digest test: fd_beat and fd_beat_inv timing at L = 24, three schedules | final |

### `work/kernel-contact-walkers-collective/`

The research digest kernel-contact-walkers-collective's probes (sigs, probe, sched, causal_reduced) and the outputs run_*.out of the reruns of the conformance/unify/rca_gauge_cone1/ drivers that its section 6 reports (03:53 to 03:58 UTC).

| file | what it is | state |
|---|---|---|
| `work/kernel-contact-walkers-collective/causal_reduced.mjs` | digest probe: reduced replay of conformance/unify/rca_gauge_cone1/causal.mjs (2 workers, direct check at L = 18 only) | final |
| `work/kernel-contact-walkers-collective/probe.mjs` | digest probe: exports and behaviour of the contact, walkers and collective kernels | final |
| `work/kernel-contact-walkers-collective/run_causal_reduced.out` | output of causal_reduced.mjs: L = 18 direct against thinning from sides 12 and 14, N = 2 and 3, plants | final |
| `work/kernel-contact-walkers-collective/run_channels.out` | output of run.mjs channels of rca_gauge_cone1 (dropped link) | final |
| `work/kernel-contact-walkers-collective/run_clusters.out` | output of run.mjs clusters of rca_gauge_cone1 (projector traces, idempotence, jets) | final |
| `work/kernel-contact-walkers-collective/run_collective.out` | output of run.mjs collective --bench of rca_gauge_cone1 (sectors N = 1 to 6 against the exact tensor) | final |
| `work/kernel-contact-walkers-collective/run_contact_bench.out` | output of run.mjs --bench of rca_gauge_cone1 (ms per beat, full and relative) | final |
| `work/kernel-contact-walkers-collective/run_contact.out` | output of conformance/unify/rca_gauge_cone1/run.mjs (contact checks) as rerun for the digest | final |
| `work/kernel-contact-walkers-collective/run_pairs.out` | output of run.mjs pairs --bench of rca_gauge_cone1 (full depth N = 1 to 6, levels) | final |
| `work/kernel-contact-walkers-collective/run_uniform.out` | output of uniform.mjs of rca_gauge_cone1 | final |
| `work/kernel-contact-walkers-collective/run_walkers.out` | output of walkers.mjs --bench of rca_gauge_cone1 (triple error, missing contact, timings) | final |
| `work/kernel-contact-walkers-collective/sched.mjs` | digest probe: which sub-steps pair_beat pulses after, an independent JS referee with a selectable pulse set | final |
| `work/kernel-contact-walkers-collective/sigs.mjs` | digest probe: lists the function signatures of a printed .wat | final |

### `work/kernel-process-style/`

The ladder kernel gate's output on the main checkout at 0aa4577b (6 of 12 gates RED, every one for a missing pin or result file), which the kernel-process-style digest cites.

| file | what it is | state |
|---|---|---|
| `work/kernel-process-style/gate_ladder_head.txt` | The ladder kernel gate's output on the main checkout at 0aa4577b (04:17): LADDER 6 of 12 gates RED, all for missing pin and result files | final |

### `work/ladder-world-model/`

The ladder-world-model reader's probes of the relational SIMD kernel's marks and style block, and its reader of the ladder's story table.

| file | what it is | state |
|---|---|---|
| `work/ladder-world-model/holds.mjs` | Reads the ladder's story table (pub static SCENES) from a Rust source and prints each scene's sentences, words, hold seconds and built flag | final |
| `work/ladder-world-model/marks_probe.mjs` | Read-only probe: instantiates the relational SIMD kernel as live_simd.html does and prints the first mark records (colour, tag, kind bytes) | final |
| `work/ladder-world-model/marks_probe2.mjs` | Probe of the relational SIMD kernel's exports and their arities, then its marks | final |
| `work/ladder-world-model/marks_probe3.mjs` | Probe of the STYLE block and marks around fd_init, fd_set_cell and one fd_beat at L = 12 | final |

### `work/paper-define-derive/`

The paper-define-derive reader's cross-check of papers/one_walk/one_walk.tex, lines 1 to 919, and its three trim passes on the digest.

| file | what it is | state |
|---|---|---|
| `work/paper-define-derive/check.mjs` | Cross-check of the transcription of papers/one_walk/one_walk.tex lines 1-919: the paper's arithmetic recomputed from its text | final |
| `work/paper-define-derive/trim.mjs` | First trim pass on digests/paper-define-derive.md (exact replacements) | final |
| `work/paper-define-derive/trim2.mjs` | Second trim pass on digests/paper-define-derive.md (S4 constants compaction and more) | final |
| `work/paper-define-derive/trim3.mjs` | Third trim pass on digests/paper-define-derive.md | final |

### `work/paper-identify-predict-words/`

The research digest paper-identify-predict-words's programs on papers/one_walk/one_walk.tex (sha256 c03e506b..., 03:49 to 04:31 UTC): the keyword scan, the line extractor, the number, quote and glossary checks, the strict check's output, and the digest's fourth version, superseded by digests/paper-identify-predict-words.md.

| file | what it is | state |
|---|---|---|
| `work/paper-identify-predict-words/backup_v4.md` | the paper-identify-predict-words digest at its fourth version (6 lines differ from the final) | superseded by conformance/water_observatory/cube_port/digests/paper-identify-predict-words.md |
| `work/paper-identify-predict-words/clean.mjs` | digest program: writes a numbered, de-TeXed line range of the paper (made the .txt extracts) | final |
| `work/paper-identify-predict-words/gloss_strict.mjs` | digest program: the digest's glossary table (37 rows) against the paper lines 2118 to 2154 | final |
| `work/paper-identify-predict-words/kw.mjs` | digest program: keyword scan of papers/one_walk/one_walk.tex (acuity, water, fluid, viscosity, holon, reader, phase and more) | final |
| `work/paper-identify-predict-words/nums.mjs` | digest program: checks that every number the digest quotes occurs in the paper lines 919 to 2256 | final |
| `work/paper-identify-predict-words/verify.mjs` | digest program: checks the digest's quotes against the paper and five repository files | final |
| `work/paper-identify-predict-words/verify2.mjs` | digest program: strict quote check of the digest against the paper and six repository files | final |
| `work/paper-identify-predict-words/verify2.out` | output of verify2.mjs: strict, ok 181, bad 11, skipped 26 | final |

### `work/walk-to-atoms-bridge/`

The walk-to-atoms-bridge reader's arithmetic, which converts walk units to atomic scales with record values only.

| file | what it is | state |
|---|---|---|
| `work/walk-to-atoms-bridge/arith.mjs` | Reader's arithmetic for the walk-to-atoms-bridge digest: walk units to atomic scales from record values (cell in Planck lengths, CODATA 2022) | final |

### `work/water-cube-page/`

The water-cube-page reader's probes of the old page's wasm (its exports and the holon_km_* reads) and its evaluation of the page's boiling and melting proxies.

| file | what it is | state |
|---|---|---|
| `work/water-cube-page/boil.mjs` | Evaluates the page's current boiling and melting proxies (formulas copied from km_world.rs L984-1001) over pressures | final |
| `work/water-cube-page/probe.mjs` | Probes the page's wasm: imports, exports the page calls, then holon_km_* reads after enable and slosh | final |
| `work/water-cube-page/probe2.mjs` | probe.mjs with missing exports read as NaN instead of throwing | final |

### `work/water-viscosity-record/`

The water-viscosity-record reader's two trim passes on its digest.

| file | what it is | state |
|---|---|---|
| `work/water-viscosity-record/trim.mjs` | First trim pass on the water-viscosity-record digest (exact replacements) | final |
| `work/water-viscosity-record/trim2.mjs` | Second trim pass on the water-viscosity-record digest | final |

### `pages_wip/`

Page work in progress. `docs/water-cube/cube.mjs` and `smoke.mjs` are the ported water cube's host module and Node gate as they stood untracked in the worktree at 18:42 UTC; the module pins the reader kernel at sha256 7d533471..., an earlier prototype build, while the copy served from docs/holon-draw/ is f0658d0d.... `site/t/index.html` is the local site test that drew the lead's proto.wasm through docs/holon-draw; `shots/` holds the screenshots of that test and of the water-cube page before the port; `shot.mjs` is the Playwright screenshot helper that took them.

| file | what it is | state |
|---|---|---|
| `pages_wip/docs/water-cube/cube.mjs` | the ported water cube's host module (untracked, 14:49): kernel pin, ABI adapter table, start states, steps, reads and mark records; no DOM, no GL | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `pages_wip/docs/water-cube/smoke.mjs` | the water cube's Node gate (untracked, 14:41): fourteen checks W-01 to W-14, each with its planted fault, on ./cube.mjs and ../holon-draw/kernel_reader_simd.wasm | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `pages_wip/shot.mjs` | Playwright (SwiftShader) screenshot helper: node shot.mjs <url> <out.png> [w] [h] [waitMs]; took shots/*.png, and cube-port/shots.mjs resolves playwright through it | final |
| `pages_wip/shots/proto_draw.png` | screenshot (05:37, 900x700) of the local site test site/t/index.html: 3 beats, 432 marks, refusal none, norm-1 2.22e-16 | final |
| `pages_wip/shots/watercube_old.png` | screenshot (03:50, 1280x800) of the committed water-cube page before the port, served locally | final |
| `pages_wip/site/t/index.html` | the local site test: the lead's proto.wasm (L = 12, two lit cells, 15 hops a beat for 3 beats) drawn through docs/holon-draw kernel.js and draw.js | final |

### `process/`

The session's workflow scripts and result files. `scripts/` holds the eight scripts as the workflow tool saved them at launch; three of them belong to workflows running at 19:01 UTC (s5a-water-on-the-kernel, derive-bar-and-amend-family, bank-scratch-records), which have no result file. `results/` holds the five result files: tiers-mesh-acuity-water, reader-tier-contract-review, stakes-attack-mend-read and cube-on-s5-design-and-visc-stake completed; pages-cube-and-reader was killed. Each holds its script, its logs and its agents' results. `wf/` holds the three scripts the session wrote in the scratch folder wf/ and launched by path: contract.js and stakes.js are the exact scripts the result files hold (the copies under scripts/ differ in 2 and 3 lines); pages.js is byte-identical to scripts/pages-cube-and-reader-wf_7a55d973-cb9.js and is kept because cube-on-s5.md cites it by path for the research lead's rulings 1 to 7.

| file | what it is | state |
|---|---|---|
| `process/results/wf_7581b7c6-3d7.json` | Result file of cube-on-s5-design-and-visc-stake: completed at 18:29:38 UTC after 137 minutes, 5 agents. The cube redesign (design/cube-on-s5.md), the world model's revision (design/world-model-delta.md), the S5A-SHEAR-1 stake (committed at d7727bf5), the check of the cube design (STANDS-WITH-FIXES, 17 items) and the mend that applied all 17; it holds the script, the logs and the agents' results. | final (written at 18:29:38 UTC, after the inventory, and banked with the other result files) |
| `process/results/wf_7a55d973-cb9.json` | Result file of pages-cube-and-reader: status killed ("Workflow aborted") after 29 minutes, 2 agents, result null; holds the script, logs and progress. | final |
| `process/results/wf_c6428ecc-916.json` | Result file of reader-tier-contract-review: completed in 101 minutes, 2 agents; the review FIX-THEN-FREEZE (0 blockers, 8 faults, 13 notes) and the fix pass; holds the script and logs. | final |
| `process/results/wf_cc9c0688-600.json` | Result file of stakes-attack-mend-read: completed in 175 minutes, 7 agents; the reviews, mends and independent reads of TAGGED-RETURN-1 and TRIPLE-CELL-1 through to FREEZE; holds the script and logs. | final |
| `process/results/wf_e363fc10-5b9.json` | Result file of tiers-mesh-acuity-water: completed in 77 minutes, 7 agents; the readers' summaries, the synthesis (tiers-and-water.md) and its check (STANDS-WITH-FIXES); holds the script and logs. | final |
| `process/scripts/bank-scratch-records-wf_47588c18-22f.js` | Workflow script bank-scratch-records: inventory of the session scratch folder in four slices, then place and commit the records, then an independent completeness check (this banking run). | final (the script as launched at 18:04 UTC; its workflow is running at 19:01 UTC and has no result file; this commit is its product) |
| `process/scripts/cube-on-s5-design-and-visc-stake-wf_7581b7c6-3d7.js` | Workflow script cube-on-s5-design-and-visc-stake: redesign the water cube on the record's tiers with S5 as the water tier, revise the world model, draft the stake for the viscosity read on S5 walks, then check the cube design claim by claim. | final (the script as launched at 16:13 UTC; its workflow completed at 18:29:38 UTC, result file process/results/wf_7581b7c6-3d7.json) |
| `process/scripts/derive-bar-and-amend-family-wf_58924883-22a.js` | Workflow script derive-bar-and-amend-family: derive G-RD12's bar from counted operations and amend the relational SIMD family so that fd_beat pulses at the Lean strata; the amendment committed alone, code, reruns of every read made on the old schedule, an independent check, a report. | final (the script as launched at 16:56 UTC; its workflow is running at 19:01 UTC and has no result file) |
| `process/scripts/pages-cube-and-reader-wf_7a55d973-cb9.js` | Workflow script pages-cube-and-reader as the workflow tool saved it at launch (run wf_7a55d973-cb9, killed after 29 minutes). | final |
| `process/scripts/reader-tier-contract-review-wf_c6428ecc-916.js` | Workflow script reader-tier-contract-review as the workflow tool saved it under the run's id at launch; it differs from wf/contract.js, the script the result file holds, in 2 lines (how CLAUDE.md is read; whether the rebuilt prototype binary is copied to docs/holon-draw/). | final |
| `process/scripts/s5a-water-on-the-kernel-wf_d7d0dea7-067.js` | Workflow script s5a-water-on-the-kernel: build tier S5a per SPEC_S5.md (144 rigid TIP3P waters, the fluid element handed up whole): plan, amendment if needed, referee and kernel by separate authors, gates and plants, an independent check, results. | final (the script as launched at 16:10 UTC; its workflow is running at 19:01 UTC and has no result file) |
| `process/scripts/stakes-attack-mend-read-wf_cc9c0688-600.js` | Workflow script stakes-attack-mend-read as the workflow tool saved it under the run's id at launch; it differs from wf/stakes.js, the script the result file holds, in 3 lines (the read's model, opus against sonnet; the co-author trailer). | final |
| `process/scripts/tiers-mesh-acuity-water-wf_e363fc10-5b9.js` | Workflow script tiers-mesh-acuity-water: read the record on tiers, meshing and acuity, what the walk passes to the tier above, where water and the cube sit, and the right kernel run for H2O and its viscosity (it wrote tiers-and-water.md and its check). | final |
| `process/wf/contract.js` | Workflow script reader-tier-contract-review as run: one adversarial review of SPEC_READER.md, then one pass of fixes with answers. The result file wf_c6428ecc-916.json names this path as scriptPath and holds these bytes as its script. | final |
| `process/wf/pages.js` | Workflow script pages-cube-and-reader (the water cube page on the reader kernel and the reader world model page, each reviewed adversarially and fixed once), with the research lead's rulings 1 to 7 that cube-on-s5.md cites by this path. | final |
| `process/wf/stakes.js` | Workflow script stakes-attack-mend-read as run: three adversarial reviews of the TAGGED-RETURN-1 and TRIPLE-CELL-1 drafts, a mend, and an independent read of the mend on a different model, looped until the read says freeze. The result file wf_cc9c0688-600.json names this path as scriptPath and holds these bytes as its script. | final |

## What was not copied

Every item of the scratch folder that the inventory did not class as a record, for this directory and for the session as a whole (the reader tier's items are listed in `conformance/unify/reader_tier/README.md`, the explorers' in `conformance/unify/reader_explore/README.md`). Paths are relative to the scratch folder `/tmp/claude-0/s/139123152730/scratchpad/`.

Classes: *in_repo*, the same bytes are committed in the repository (where is named); *derived*, rebuilt by the command given from banked files or from the repository; *in_use_build*, a working tree of a workflow that was running at 18:10 UTC, which commits its own products; *skip_size*, over 1 MB, with what it holds named; *skip_python*, a Python file, which the repository's rule keeps out (Node .mjs and bash serve the hosts); *skip_other*, a backup, an empty directory, a server log or a duplicate, with the reason; *tool*, a downloaded tool.

| scratch item | class | what it is, and why it is not here | sha256, or how to rebuild it, or where it is |
|---|---|---|---|
| `a2s0/e65/engine/` (directory, 30,953,326 bytes) | derived | Export of engine/ at 65e35171 (SPEC_S5 Amendment 1, the S5 fork base; engine/kernel/ there equals 4b735994 except SPEC_S5.md): every file byte-identical to git ls-tree -r 65e35171 engine/, none missing | 1278 files, 30953326 bytes. rebuild: git -C <worktree> archive 65e35171 engine \| tar -x -C a2s0/e65. Excludes kernel/build/ and kernel/pins.json, listed as their own entries. The S5a builder's working tree (in use). |
| `a2s0/e65/engine/kernel/build/` (directory, 32,382,224 bytes) | in_use_build | Build outputs in the fork-base export: kernel.wat, fork65.wat, S0's ten plant_* directories with their .wat and .wasm, and the planted copies plant2_* to plant4_* (fragments and kernel.wasm each) (in use by the running S5a build) | 913 files, 32382224 bytes. Rebuildable with the export's own build.sh, plants.sh and plants{2,3,3n,4}.mjs. |
| `a2s0/e65/engine/kernel/pins.json` (3,986,261 bytes) | skip_size | The pin example's output on the fork base (the referee's pins, JSON, over 1 MB) (in use by the running S5a build) | sha256 `bf71fa38ee54a09e27998a794ab62bde266299f1c7e9a4c77e63c88d0909aa7c`. Rebuildable: cargo run --release -p holon-kernel-ref --example pin in the 65e35171 export (see a2s0/pin_build.log and pin_run.log). Not committed at HEAD or in history. |
| `a2s0/fork65.wasm` (105,253 bytes) | derived | Byte-identical to engine/kernel/kernel.wasm at 65e35171 | sha256 `63b2e2fd0bae39730cf0bd20db5be8b672f042e4cd9e9fd15b27a6ee206baaae`. rebuild: git show 65e35171:engine/kernel/kernel.wasm |
| `a2s0/fork65.wat` (413,094 bytes) | derived | wasm-tools print of fork65.wasm (same bytes as review/s5a2/fork65.wat) | sha256 `b1109b453828efbe1ee27733f65cc882511ef46046959e4c60ae24fa9dea8bd3`. rebuild: wasm-tools print fork65.wasm |
| `a2s0/head_kernel.wat` (1,597,185 bytes) | derived | wasm-tools print of engine/kernel/kernel.wasm at HEAD (same bytes as review/s5a2/head_kernel.wat; over 1 MB) | sha256 `79645244efecdc96469434954b36d389d58bbc1e3f2c3971a90fddb4cae01c56`. rebuild: wasm-tools print engine/kernel/kernel.wasm |
| `bank/water-cube-kernel-port_2026-12-21b.bundle` (385,241 bytes) | derived | git bundle of refs/heads/worktree-water-cube-relational-kernel at b523fe77 (prerequisite 0aa4577b, 4 commits) | sha256 `3cf2cf170dd20b30455aa756cda27795ad9696be17822714d7612d785f1515e2`. All 4 commits are ancestors of the branch HEAD d7727bf5. rebuild: git bundle create water-cube-kernel-port_2026-12-21b.bundle 0aa4577b..b523fe77 |
| `bank/water-cube-kernel-port_bank1_2026-12-21.tar.gz` (2,655,133 bytes) | skip_size | Session backup tarball of 07:33: BRIEF.md, design/, digests/, lead/, proto/, explore/ and work/ (455 files) | sha256 `79caf8b51027955ef8ff468a2ba0edc68b42ccb6d36341399f0e25864bc31665`. 448 members equal current scratch files; 7 are older versions. Six of those are the draft-time prototype files work/tier-and-stake/{t_reader.mjs, t_twin.mjs, 60_reader_simd.wat, src_reader_simd/60_reader_simd.wat, plants_reader_proto.mjs, kernel_reader_simd.wasm}, byte-identical to the *.pre_review copies banked in conformance/unify/reader_tier/prototype/; that kernel_reader_simd.wasm (sha256 7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9) is the draft's bytes that engine/kernel/SPEC_READER.md and SPEC_READER_REVIEW.md cite. The seventh, work/tier-and-stake/doc/part0.md of 06:50 UTC (10,524 bytes, sha256 e075cc52495e7ba8cd7fe61dc95e7090a85002e31c0951b83ba5f4cd067501fc), is held only here: an early draft of the design's preamble, superseded by conformance/unify/reader_tier/prototype/doc/part0.md. Extract it with tar -xzf water-cube-kernel-port_bank1_2026-12-21.tar.gz work/tier-and-stake/doc/part0.md. The tarball also holds work/ladder-world-model/quotecheck*.py. |
| `bank/water-cube-kernel-port_bank2_2026-12-21.tar.gz` (4,041,267 bytes) | skip_size | Session backup tarball of 14:22: BRIEF.md, design/, digests/, lead/, wf/, explore/, work/tier-and-stake, work/world-model, work/cube-port and study/forward/*/reviews/R2.md (543 files) | sha256 `af8093890b6d53119d101a45c9fc198d7ad02d9749aabf284075baa5b81ca1d1`. 442 members equal current scratch files. 93 differ, all under work/tier-and-stake/build/ (rebuildable plant builds); 6 are the draft-time prototype files, byte-identical to the current *.pre_review copies (slice B); the two study/forward/kernel.{g9.tagged_return,c148.triple_cell}/reviews/R2.md are committed at HEAD with the same sha256. No record exists only here. |
| `bin/wasm-tools` (20,825,776 bytes) | tool | The wasm-tools 1.264.0 binary on the session's PATH, byte-identical to dl/wasm-tools/wasm-tools-1.264.0-x86_64-linux/wasm-tools | sha256 `b3da8951da00ec4a0347a699c141deb3ee7b07415dbf5f4a7d1dcf4c35fbc415`. Used by the builds and by the S5a workflow. |
| `design/fork65/` (directory, 1,036,363 bytes) | in_use_build | Working tree of the running S5a build: the certified S0 to S4 kernel rebuilt from the fork base 65e35171 (src/ with the sixteen fragments, build_65.sh, the wrapped module fork65.wat, fork65.wasm, and the committed kernel_65e35171.wasm to compare). (in use by the S5a build workflow at 2026-12-21 18:10 UTC) | 20 files, all from git or built from it: src/*.wat = engine/kernel/src/*.wat at 65e35171 (16 blobs match); build_65.sh = engine/kernel/build.sh at 65e35171 (blob d22ab5e5); kernel_65e35171.wasm = engine/kernel/kernel.wasm at 65e35171; fork65.wat is build.sh's (module ...) wrap of src/ (sha256 c9d0018f... reproduced); fork65.wasm, sha256 63b2e2fd0bae39730cf0bd20db5be8b672f042e4cd9e9fd15b27a6ee206baaae (the digest s5-amend2.md cites), equals kernel_65e35171.wasm. No draft in it. Rebuild: git show 65e35171:engine/kernel/src/<f> for the sixteen files and git show 65e35171:engine/kernel/build.sh, then bash build_65.sh src fork65.wasm (wasm-tools 1.264.0). |
| `design/frag65/` (directory, 412,368 bytes) | in_use_build | Working tree of the running S5a build: the sixteen engine/kernel/src fragments at the fork base 65e35171, set beside HEAD's (fraghead/) for the plan's comparison. (in use by the S5a build workflow at 2026-12-21 18:10 UTC) | 16 files, each byte-identical to git show 65e35171:engine/kernel/src/<f> (git blobs match). No draft in it. Rebuild: for f in $(git ls-tree --name-only 65e35171 engine/kernel/src/); do git show 65e35171:$f > frag65/$(basename $f); done. |
| `design/fraghead/` (directory, 565,739 bytes) | in_use_build | Working tree of the running S5a build: the same sixteen fragment names of engine/kernel/src at HEAD, for the plan's finding that 12 of the 16 differ from 65e35171. (in use by the S5a build workflow at 2026-12-21 18:10 UTC) | 16 files, each byte-identical to engine/kernel/src/<f> at HEAD d7727bf5 (git blobs match). No draft in it. Rebuild: for each of the sixteen names in frag65/, git show HEAD:engine/kernel/src/<f>. |
| `design/m0a/engine/` (directory, 172,758,677 bytes) | in_use_build | Working tree of the running S5a build: an export of the repository's engine/ (git archive at aca0c750) made for the M0 (a) check, so that the exporter wrote the copy's data file and not the repository's. (in use by the S5a build workflow at 2026-12-21 18:10 UTC) | 3130 files. Every file except crates/holon-render/data/water_slab.txt (listed separately) is byte-identical to engine/ at aca0c750, whose tree (43d8f02b) is the same at HEAD d7727bf5: 3,129 of 3,130 git blobs match by path. No draft in it. Rebuild: git -C <worktree> archive aca0c750 engine \| tar -x -C design/m0a. |
| `design/m0a/engine/crates/holon-render/data/water_slab.txt` (21,180 bytes) | derived | The TIP3P slab that the M0 (a) run of examples/export_water_slab.rs wrote into the scratch engine export (its hard-coded path). (in the S5a build area at 2026-12-21 18:10 UTC) | sha256 `042adc702e09ddf92763c0aa5b6ce3318cb40cb52dbc1103e9490428e32e29c0`. Byte-identical to design/m0a/water_slab_head.txt, which is recorded (cube_port/design/m0a/water_slab_head.txt). Rebuild: copy that record, or from engine/ of a git archive at aca0c750 run cargo run --release -p holon-render --example export_water_slab. |
| `dl/` (directory, 26,961,997 bytes) | tool | wasm-tools 1.264.0 x86_64-linux release download: wt.tar.gz (sha256 cd8f0476b2cf39b5ea938b1617cfd26b288323049ba623db111b49da718fd4a1) and its extracted binary, licenses and README | 6 files, 26961997 bytes. From the bytecodealliance/wasm-tools GitHub releases; the reviews cite "wasm-tools 1.264.0". Binary sha256 b3da8951da00ec4a0347a699c141deb3ee7b07415dbf5f4a7d1dcf4c35fbc415. |
| `http.log` (378 bytes) | skip_other | Log of a local static server on port 8765 (four GETs of the water-cube page at 03:50) | sha256 `25ef756f2ea47d9dc9352b5bde16c22c1357c67ccd0abd925f2e5aa291af4a80`. |
| `http.pid` (5 bytes) | skip_other | Pid file of that server (process no longer running) | sha256 `bd1a81ba1ae674cd5820390ca082a7d3b59d5d69c79ecf878b76d6b252017df7`. |
| `http2.log` (377 bytes) | skip_other | Log of a local static server on 127.0.0.1:8766 (the page test t/index.html at 05:37) | sha256 `6710b3751b3236bf6d88a5f656dfde5eeaffb6cf6806522904494101a12ba58d`. |
| `http2.pid` (6 bytes) | skip_other | Pid file of that server (process no longer running) | sha256 `e8c9b0564444151521d9fcaa4161df5a9e9ca8931858df69aa41b773d2be5a02`. |
| `review/s5a2/fork65/` (directory, 412,368 bytes) | derived | The 16 S0-S4 kernel fragments engine/kernel/src/*.wat exported at 65e35171 (SPEC_S5 Amendment 1, the S5 fork base; engine/kernel/ there equals 4b735994 except SPEC_S5.md) | 16 files, 412368 bytes. rebuild: git -C <worktree> archive 65e35171 engine/kernel/src \| tar -x --strip-components=3 -C fork65. 13 of the 16 are also byte-identical to files at HEAD (engine/kernel/src_dw/, src_wc/ or src/). Inside the in-use S5a area. |
| `review/s5a2/fork65.wasm` (105,253 bytes) | derived | The fork base's kernel: byte-identical to engine/kernel/kernel.wasm at 65e35171 (cited by its digest in the S5a texts) | sha256 `63b2e2fd0bae39730cf0bd20db5be8b672f042e4cd9e9fd15b27a6ee206baaae`. rebuild: git show 65e35171:engine/kernel/kernel.wasm > fork65.wasm (also design/fork65/kernel_65e35171.wasm, slice A). |
| `review/s5a2/fork65.wat` (413,094 bytes) | derived | wasm-tools print of fork65.wasm | sha256 `b1109b453828efbe1ee27733f65cc882511ef46046959e4c60ae24fa9dea8bd3`. rebuild: wasm-tools print fork65.wasm > fork65.wat (checked byte-identical with wasm-tools 1.264.0). |
| `review/s5a2/head_kernel.wat` (1,597,185 bytes) | derived | wasm-tools print of engine/kernel/kernel.wasm at HEAD (over 1 MB) | sha256 `79645244efecdc96469434954b36d389d58bbc1e3f2c3971a90fddb4cae01c56`. rebuild: wasm-tools print engine/kernel/kernel.wasm > head_kernel.wat (checked byte-identical with wasm-tools 1.264.0). |
| `review/s5a2/head16/` (directory, 565,739 bytes) | in_repo | The same 16 fragment names as at HEAD: each byte-identical to engine/kernel/src/<same name> at HEAD d7727bf5 | 16 files, 565739 bytes. Already committed (engine/kernel/src/00_memory.wat ... 98_table4.wat); nothing to copy. Inside the in-use S5a area. |
| `review/s5a2/kdir/build/` (directory, 978,159 bytes) | in_use_build | build.sh's joined module texts of fork65/ and head16/ (fork65.wat, head16.wat): "(module", the fragments in name order, ")" (in use by the running S5a build) | 2 files, 978159 bytes. Rebuildable: bash kdir/build.sh fork65 <out.wasm> and bash kdir/build.sh head16 <out.wasm> write build/<out>.wat; both checked byte-identical to that join. |
| `review/s5a2/kdir/build.sh` (1,487 bytes) | in_repo | The kernel build script, byte-identical to engine/kernel/build.sh at HEAD. In the repository at engine/kernel/build.sh | sha256 `0780d7b3ecb2dc6405e5704326bfac576bfff7b2eafd9b9279b42b437e1c1e4d`. Already committed; nothing to copy. |
| `review/s5a2/m9fork/build/` (directory, 22,669,472 bytes) | in_use_build | plants.sh and plants2-4 builds on the fork base: kernel.wat and 43 planted copies (16 fragments and kernel.wasm each) (in use by the running S5a build) | 732 files, 22669472 bytes. Rebuildable by running m9fork/plants.sh and plants{2,3,3n,4}.mjs in an export of engine/kernel at 65e35171. |
| `review/s5a2/m9fork/build.sh` (1,095 bytes) | derived | engine/kernel/build.sh as at 65e35171 (changed since; not byte-identical at HEAD) | sha256 `7478142a1c74b8cc0c796868679e0f491d66c17c37dce6ad85bc2560c84cf4e3`. rebuild: git show 65e35171:engine/kernel/build.sh |
| `review/s5a2/m9fork/gate.mjs` (11,163 bytes) | derived | engine/kernel/gate.mjs as at 65e35171 (changed since; not byte-identical at HEAD) | sha256 `8449b6742db9eca0c0fd1b60cb74e55c3c02b4882e10b35a87992170decb9d8e`. rebuild: git show 65e35171:engine/kernel/gate.mjs |
| `review/s5a2/m9fork/gate2.mjs` (12,804 bytes) | derived | engine/kernel/gate2.mjs as at 65e35171 (changed since; not byte-identical at HEAD) | sha256 `76e6bd779f3e19f916288eb7427509e7ea08e225150aadf35d32db697a1c4616`. rebuild: git show 65e35171:engine/kernel/gate2.mjs |
| `review/s5a2/m9fork/gate3.mjs` (13,650 bytes) | derived | engine/kernel/gate3.mjs as at 65e35171 (changed since; not byte-identical at HEAD) | sha256 `dbd3761da3c71a26437ecf4fb0ad6369091cb2bbbc83514c28e55490fe6b80c4`. rebuild: git show 65e35171:engine/kernel/gate3.mjs |
| `review/s5a2/m9fork/gate3n.mjs` (11,197 bytes) | derived | engine/kernel/gate3n.mjs as at 65e35171 (changed since; not byte-identical at HEAD) | sha256 `9e8afa89a025340c089c126045e0f4908c4baba5f59fbcac4a29e6db97bf7a02`. rebuild: git show 65e35171:engine/kernel/gate3n.mjs |
| `review/s5a2/m9fork/gate4.mjs` (22,365 bytes) | derived | engine/kernel/gate4.mjs as at 65e35171 (changed since; not byte-identical at HEAD) | sha256 `608af21d39fdf258191d1a9ca5b3bc75982c8d1134218c1b366b9aa6d9e5e2cb`. rebuild: git show 65e35171:engine/kernel/gate4.mjs |
| `review/s5a2/m9fork/kernel.wasm` (105,253 bytes) | derived | Byte-identical to engine/kernel/kernel.wasm at 65e35171 (same bytes as review/s5a2/fork65.wasm) | sha256 `63b2e2fd0bae39730cf0bd20db5be8b672f042e4cd9e9fd15b27a6ee206baaae`. rebuild: git show 65e35171:engine/kernel/kernel.wasm |
| `review/s5a2/m9fork/pins2.json` (38,158 bytes) | in_repo | Byte-identical to engine/kernel/pins2.json at HEAD (and at 65e35171). In the repository at engine/kernel/pins2.json | sha256 `4946bb746a629b6d33adf2aea231c3c351ba6b16908faa8f1f959fbbfaa9cbd4`. Already committed; nothing to copy. |
| `review/s5a2/m9fork/pins3.json` (3,787 bytes) | in_repo | Byte-identical to engine/kernel/pins3.json at HEAD (and at 65e35171). In the repository at engine/kernel/pins3.json | sha256 `aafdeaf08abc1c80cadabd3e9d7f9c8a9ade887633ee9035a3e2553e79f6efe9`. Already committed; nothing to copy. |
| `review/s5a2/m9fork/pins3n.json` (4,146 bytes) | in_repo | Byte-identical to engine/kernel/pins3n.json at HEAD (and at 65e35171). In the repository at engine/kernel/pins3n.json | sha256 `48f6759fb784d3dd7ab116ac5d1eb86a0027f3c4435b0d3b26814e121e84c468`. Already committed; nothing to copy. |
| `review/s5a2/m9fork/pins4.json` (222,566 bytes) | in_repo | Byte-identical to engine/kernel/pins4.json at HEAD (and at 65e35171). In the repository at engine/kernel/pins4.json | sha256 `39708aa85d1e9f3eb8e5a181b5ead5c62bea5215aa5b7b0c8dc967526c1a7d41`. Already committed; nothing to copy. |
| `review/s5a2/m9fork/plants.sh` (5,452 bytes) | in_repo | Byte-identical to engine/kernel/plants.sh at HEAD (and at 65e35171). In the repository at engine/kernel/plants.sh | sha256 `c8a97578d9ba2b86a35c762a87333e5acf5dc5806c352682fa74975191b6d8c0`. Already committed; nothing to copy. |
| `review/s5a2/m9fork/plants2.mjs` (3,903 bytes) | in_repo | Byte-identical to engine/kernel/plants2.mjs at HEAD (and at 65e35171). In the repository at engine/kernel/plants2.mjs | sha256 `1c6f73e32685b8f2794ae0fa3108d3eebff85d9a4603b2fac84119b7e852173a`. Already committed; nothing to copy. |
| `review/s5a2/m9fork/plants3.mjs` (4,445 bytes) | in_repo | Byte-identical to engine/kernel/plants3.mjs at HEAD (and at 65e35171). In the repository at engine/kernel/plants3.mjs | sha256 `a7703e37f6b84ff9d79c21b8f5ab588112e4ae89dd6427259e4a1c0ce7514390`. Already committed; nothing to copy. |
| `review/s5a2/m9fork/plants3n.mjs` (3,249 bytes) | in_repo | Byte-identical to engine/kernel/plants3n.mjs at HEAD (and at 65e35171). In the repository at engine/kernel/plants3n.mjs | sha256 `b88002eae9d6bfc0cf552a3c3fdd43975be2328ba706ac7932891ad21416c9be`. Already committed; nothing to copy. |
| `review/s5a2/m9fork/plants4.mjs` (7,193 bytes) | derived | engine/kernel/plants4.mjs as at 65e35171 (changed since; not byte-identical at HEAD) | sha256 `8abb730e088eb3168f94460f93ed38330438bacb849e76b06238b740172af8c1`. rebuild: git show 65e35171:engine/kernel/plants4.mjs |
| `review/s5a2/m9fork/src/` (directory, 412,368 bytes) | derived | engine/kernel/src/*.wat exported at 65e35171 (SPEC_S5 Amendment 1, the S5 fork base; engine/kernel/ there equals 4b735994 except SPEC_S5.md); the same 16 files as review/s5a2/fork65/ | 16 files, 412368 bytes. rebuild: git -C <worktree> archive 65e35171 engine/kernel/src \| tar -x --strip-components=2 -C m9fork. Inside the in-use S5a area. |
| `s5_fork/` (directory, 412,368 bytes) | derived | The 16 S0 to S4 kernel fragments engine/kernel/src/*.wat at 65e35171 (byte-identical to review/s5a2/fork65/), set out at the top of the scratch folder at 18:24:58 UTC | 16 files, 412,368 bytes, written at 18:24:58 UTC. Rechecked at 18:53 UTC with git hash-object: all 16 equal the blobs of engine/kernel/src/ at 65e35171. Rebuild: git -C <worktree> archive 65e35171 engine/kernel/src \| tar -x --strip-components=3 -C s5_fork. |
| `s5_fork.wasm` (105,253 bytes) | derived | Byte-identical to engine/kernel/kernel.wasm at 65e35171 (same bytes as a2s0/fork65.wasm), written at 18:24:58 UTC | sha256 `63b2e2fd0bae39730cf0bd20db5be8b672f042e4cd9e9fd15b27a6ee206baaae`. Rechecked at 18:53 UTC: sha256 63b2e2fd..., the bytes of engine/kernel/kernel.wasm at 65e35171. Rebuild: git show 65e35171:engine/kernel/kernel.wasm (or build.sh at 65e35171 over s5_fork/). |
| `site/docs/` | derived | symlink to the worktree docs/ (the repository itself), used by the site test | rebuild: ln -s /home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/docs site/docs |
| `site/t/proto.wasm` (11,150 bytes) | derived | the lead's prototype reader kernel proto.wasm, copied beside the site test | sha256 `2408d91f640dd6d6c9a2e851c0e88ca96fc6eb56ea3ac5f27061112618697678`. rebuild: wasm-tools parse proto.wat -o proto.wasm from scratch proto/proto.wat (recorded by the proto/ slice under conformance/unify/reader_tier/proto/); wasm-tools 1.264.0 gives these bytes, byte-identical to scratch proto/proto.wasm |
| `target/` (directory, 902,544,139 bytes) | in_use_build | Cargo target directory: holon-kernel-ref built at 04:47-04:49 from the worktree's engine/crates, and the pin example rebuilt at 17:55-17:56 from a2s0/e65/engine by the running S5a build (in use by the running S5a build (last written 17:56)) | 178 files, 902544139 bytes. Rebuildable: CARGO_TARGET_DIR=<this> cargo build --release -p holon-kernel-ref --example pin in an export of engine/ at 65e35171. Bytes counted with hard links twice. |
| `target_m0a/` (directory, 620,210,847 bytes) | in_use_build | Cargo target directory of the S5a build's M0 (a): the export_water_slab example built at 16:20-16:21 from design/m0a/engine (in use by the running S5a build) | 146 files, 620210847 bytes. Rebuildable: CARGO_TARGET_DIR=<this> cargo build --release --example export_water_slab in design/m0a/engine. Bytes counted with hard links twice. |
| `work/cube-on-s5/cube-on-s5.before-sed.md` (85,273 bytes) | skip_other | Backup copy of design/cube-on-s5.md taken before the fix passes (17:07) (superseded by design/cube-on-s5.md) | sha256 `c837774a9817ab339f5d49a0ba22c2350c13177790450c514c92aa12f97528c6`. Editor-style backup; the edits themselves are recorded in fix1-fix4.mjs. |
| `work/holon-acuity-phase/walkers.wat` (103,561 bytes) | derived | wasm-tools print of engine/kernel/kernel_walkers_simd.wasm (HEAD) | sha256 `c6b85f63cca72f642bdd4c2054a5e59ab596943ee2953bbbecbf1eeaa1592790`. rebuild: wasm-tools print engine/kernel/kernel_walkers_simd.wasm (checked byte-identical; also work/kernel-contact-walkers-collective/kernel_walkers_simd.printed.wat in slice C). |
| `work/kernel-contact-walkers-collective/kernel_collective_simd.printed.wat` (9,702 bytes) | derived | wasm-tools print of the committed collective kernel | sha256 `454bfee67c88322f48dbb9a207273d4a4254d346e54dcf8dcff3823707d9f14c`. rebuild: wasm-tools print engine/kernel/kernel_collective_simd.wasm > kernel_collective_simd.printed.wat (wasm-tools 1.264.0 gives these bytes) |
| `work/kernel-contact-walkers-collective/kernel_contact_simd.printed.wat` (91,492 bytes) | derived | wasm-tools print of the committed contact kernel | sha256 `03e0b31d5db1bc4a7702708d1e5f90983792c2ce9d68b0f9b651a5208261fc38`. rebuild: wasm-tools print engine/kernel/kernel_contact_simd.wasm > kernel_contact_simd.printed.wat (wasm-tools 1.264.0 gives these bytes) |
| `work/kernel-contact-walkers-collective/kernel_walkers_simd.printed.wat` (103,561 bytes) | derived | wasm-tools print of the committed walkers kernel | sha256 `c6b85f63cca72f642bdd4c2054a5e59ab596943ee2953bbbecbf1eeaa1592790`. rebuild: wasm-tools print engine/kernel/kernel_walkers_simd.wasm > kernel_walkers_simd.printed.wat (wasm-tools 1.264.0 gives these bytes) |
| `work/kernel-process-style/transcription.md` (23,448 bytes) | skip_other | The kernel-process-style digest | sha256 `4525522563d62297ed9899c5b90a38a73ebfe8aec3a2fd8b8dddd452f2538938`. Byte-identical duplicate of digests/kernel-process-style.md (slice A records it under cube_port/digests/). |
| `work/kernel-relational/d00.diff` (0 bytes) | skip_other | the empty diff of doc_00.wat against 00_memory_simd.wat | sha256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`. empty file |
| `work/kernel-relational/d20.diff` (84 bytes) | derived | diff of doc_20.wat against the head of the committed fragment | sha256 `7782178e557d68da898a60059366156b2e0370a57591fc1e01e2137cfa4f5046`. rebuild: diff doc_20.wat <(head -n 1150 engine/kernel/src_relational_simd/20_encounter_simd.wat) > d20.diff |
| `work/kernel-relational/doc_00.wat` (7,717 bytes) | in_repo | the memory fragment of the relational kernel | sha256 `15c574f77cef339cebb82ede8cb444f9073475d7f8cf33b2ce41d12c5aaa4ae4`. repo: engine/kernel/src_relational_simd/00_memory_simd.wat, byte-identical |
| `work/kernel-relational/doc_20.wat` (35,100 bytes) | derived | extract of the encounter fragment of the relational kernel | sha256 `8494c9935f506c8d637bd48c4f09a1bcc6eb9ff11909e2d2ba2d95767748b297`. rebuild: sed -n '2,1149p' engine/kernel/src_relational_simd/20_encounter_simd.wat > doc_20.wat |
| `work/kernel-relational/printed.wat` (70,737 bytes) | derived | wasm-tools print of the committed relational kernel | sha256 `c1987e23e5dcc7abc692c1633916e18761d27dc7f0042da161c5793833167ea4`. rebuild: wasm-tools print engine/kernel/kernel_relational_simd.wasm > printed.wat (wasm-tools 1.264.0 gives these bytes) |
| `work/kernel-relational/rel.wasm` (10,870 bytes) | in_repo | hand rebuild of the relational SIMD kernel from its three fragments (wasm-tools parse 1.264.0) | sha256 `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd`. repo: engine/kernel/kernel_relational_simd.wasm (also docs/ladder/kernel_relational_simd.wasm), byte-identical |
| `work/kernel-relational/rel.wat` (64,535 bytes) | derived | the assembled module source the rebuild parsed | sha256 `1e83816c49e7c07d635d3f6f21dff02cc3ac46e90ef98aaccf949fe640cb566f`. rebuild: { printf '(module\n'; for f in engine/kernel/src_relational_simd/*.wat; do cat $f; printf '\n'; done; printf ')\n'; } > rel.wat (the assembly of build_relational_simd.sh at 48 pages) |
| `work/ladder-world-model/digest.v5.bak` (26,621 bytes) | skip_other | Backup of the ladder-world-model digest, version 5, kept before a trim pass (superseded by digests/ladder-world-model.md) | sha256 `d3979060d533287c27ec3b64299d5f18094b677caa12d0a94fb178502e651cf2`. Editor-style backup. |
| `work/ladder-world-model/digest.v6.bak` (25,654 bytes) | skip_other | Backup of the ladder-world-model digest, version 6, kept before a trim pass (superseded by digests/ladder-world-model.md) | sha256 `7e7af7d3151a5094e7359fb81d4e453b225736fa0b3eacb09b19c2c2b9fab3d4`. Editor-style backup. |
| `work/ladder-world-model/quotecheck.py` (5,230 bytes) | skip_python | Python check that the ladder-world-model digest's quotes occur in the repository sources | sha256 `aff4e20af64ac9cf6377179bffce64b88f243e18a6bf1aeaf275d702229bb80e`. |
| `work/ladder-world-model/quotecheck2.py` (5,754 bytes) | skip_python | Python check that the ladder-world-model digest's quotes occur in the repository sources | sha256 `830c9e727851476f7c17e3c84d090c8aacf8d997aa3f29a29adb6c050edb6ad7`. |
| `work/pages/reader-kit/` (directory, 0 bytes) | skip_other | Empty directory | 0 files, 0 bytes. |
| `work/paper-define-derive/first_half.tex` (72,445 bytes) | derived | The first 919 lines of papers/one_walk/one_walk.tex | sha256 `76ed26850b098ba41d0242b7bf0b4373e336858c0e04988200fd5caca4b5fd50`. rebuild: head -n 919 papers/one_walk/one_walk.tex (byte-identical at 0aa4577b and HEAD). |
| `work/paper-identify-predict-words/appD.txt` (10,740 bytes) | derived | numbered extract of the paper, lines 1985 to 2104 (Appendix D) | sha256 `6d2acb8fcb39fbeb921a973632d06d2d24cfccadeba2775350a2d0a2ab705719`. rebuild: node clean.mjs papers/one_walk/one_walk.tex (sha256 c03e506b...) 1985 2104 appD.txt |
| `work/paper-identify-predict-words/appendices_clean.txt` (74,264 bytes) | derived | numbered extract of the paper, lines 1532 to 2107 (appendices) | sha256 `74bc5dd241c91bece41d37c0179ff8afb3971e5d681a3edbf07b9bbaad1e1b63`. rebuild: node clean.mjs papers/one_walk/one_walk.tex (sha256 c03e506b...) 1532 2107 appendices_clean.txt |
| `work/paper-identify-predict-words/backup_v5.md` (53,587 bytes) | derived | byte-identical copy of the final paper-identify-predict-words digest | sha256 `9092b3f9c8b42e0795eb107ec2ae096e321c11f059414412280ebf0ab5a9d5af`. rebuild: cp conformance/water_observatory/cube_port/digests/paper-identify-predict-words.md (scratch digests/paper-identify-predict-words.md, sha256 9092b3f9..., recorded by the digests slice) |
| `work/paper-identify-predict-words/body.txt` (28,220 bytes) | derived | numbered extract of the paper, lines 919 to 1305 (Identify) | sha256 `1fdedfb582c41badf28008f86b3cdafb9dd046e915f1fabdd9f6e5586df3fc64`. rebuild: node clean.mjs papers/one_walk/one_walk.tex (sha256 c03e506b...) 919 1305 body.txt |
| `work/paper-identify-predict-words/pred.txt` (15,844 bytes) | derived | numbered extract of the paper, lines 1306 to 1530 (Predict) | sha256 `b246966b7a9e58f5d4096916a055bc839dccce36e9f6cae4b9290c1c8709b8c4`. rebuild: node clean.mjs papers/one_walk/one_walk.tex (sha256 c03e506b...) 1306 1530 pred.txt |
| `work/paper-identify-predict-words/range.txt` (165,900 bytes) | derived | raw extract of the paper, lines 919 to 2256 | sha256 `3a954488d7e1b381abdf9a7ed03f1ce4e39814d898821eff62384900151c801b`. rebuild: sed -n 919,2256p papers/one_walk/one_walk.tex (sha256 c03e506b...) > range.txt |
| `work/paper-identify-predict-words/trial.md` (53,587 bytes) | derived | byte-identical copy of the final paper-identify-predict-words digest | sha256 `9092b3f9c8b42e0795eb107ec2ae096e321c11f059414412280ebf0ab5a9d5af`. rebuild: cp conformance/water_observatory/cube_port/digests/paper-identify-predict-words.md (scratch digests/paper-identify-predict-words.md, sha256 9092b3f9..., recorded by the digests slice) |
| `work/tiers/check1/SPEC_READER.head.md` (60,200 bytes) | in_repo | the reader tier's contract, the draft the checker read. In the repository at b523fe77:engine/kernel/SPEC_READER.md | sha256 `b6f2e6f23a95cf403883936a931c01e74ad08594a5053809c1633c15576d75b8`. repo: engine/kernel/SPEC_READER.md at commit b523fe77 (the draft, byte-identical); HEAD holds the frozen version of 9c0d833d |
| `work/water-viscosity-record/digest_v3.bak` (23,247 bytes) | skip_other | Backup of the water-viscosity-record digest, version 3, kept before the trim passes (superseded by digests/water-viscosity-record.md) | sha256 `43e0522cef40d7cee3014565613c1296b0a8193d8a67b1a56741d8a3c0b476c7`. Editor-style backup; the cuts are recorded in trim.mjs and trim2.mjs. |
| `work/world-model/registry/air.json` (3,219 bytes) | in_repo | copy of a committed registry statement | sha256 `27a0cb47b2b828e4e0c64408ca9804d81e0a19d57b8bb721bbb1fe04720c6275`. repo: standard/registry/air.json |
| `work/world-model/registry/cosmos.first_frame_shake.json` (8,491 bytes) | in_repo | copy of a committed registry statement | sha256 `4792d3fd537305b562a22bb83a679a2883c91e015b3eb0e91c10e783bd8cd996`. repo: standard/registry/cosmos.first_frame_shake.json |
| `work/world-model/registry/cosmos.frame_join.json` (13,897 bytes) | in_repo | copy of a committed registry statement | sha256 `2513066c4646038cd14ddf906ea5f6573a9d911bdb53cfeacf6c81e4ae75c04a`. repo: standard/registry/cosmos.frame_join.json |
| `work/world-model/registry/cosmos.frame_walk.json` (33,368 bytes) | in_repo | copy of a committed registry statement | sha256 `f6f0565a18fbcbd4ae988e937e5eac6eca8862fec2c85ef1f3afb41333f0ce1f`. repo: standard/registry/cosmos.frame_walk.json |
| `work/world-model/registry/cosmos.frame.json` (30,153 bytes) | in_repo | copy of a committed registry statement | sha256 `39c1c457f07ddb3aed9278418564fdef31f0e8ba272ae4d81d8e6e24a6153a13`. repo: standard/registry/cosmos.frame.json |
| `work/world-model/registry/cosmos.ledger_wager.json` (2,778 bytes) | in_repo | copy of a committed registry statement | sha256 `951d6d3141a64429bbb1b517b30134bf60a0a0ba74dee2d19a90d608d1ca5195`. repo: standard/registry/cosmos.ledger_wager.json |
| `work/world-model/registry/ladder.atoms.json` (2,602 bytes) | in_repo | copy of a committed registry statement | sha256 `b5e6ce8c5084f27c3fc860e7b2e701d81a9c4d862d28cb1a2bd7e90058fec503`. repo: standard/registry/ladder.atoms.json |
| `work/world-model/registry/ladder.baryon.json` (2,862 bytes) | in_repo | copy of a committed registry statement | sha256 `4f02d75b8cec14efb367447fdeb94a42fb77bd9cb3f13ca1a013540d93594f7c`. repo: standard/registry/ladder.baryon.json |
| `work/world-model/registry/ladder.cosmic_web.json` (3,034 bytes) | in_repo | copy of a committed registry statement | sha256 `52141c78d115ad7a708c7768d2c0797bda42365b850572f2ae8aacd92104dcdd`. repo: standard/registry/ladder.cosmic_web.json |
| `work/world-model/registry/ladder.counted_gap.json` (1,858 bytes) | in_repo | copy of a committed registry statement | sha256 `cfa7ebf067d90de4629215a455b1fa3fef26d387d27a0f1bddb7d3ef3f62ec7d`. repo: standard/registry/ladder.counted_gap.json |
| `work/world-model/registry/ladder.drop.json` (2,605 bytes) | in_repo | copy of a committed registry statement | sha256 `5391ab703a4ab021145c272dcaaea9aac2f382ecd478fb714fe2954d6af3a1e5`. repo: standard/registry/ladder.drop.json |
| `work/world-model/registry/ladder.earth_moon.json` (2,964 bytes) | in_repo | copy of a committed registry statement | sha256 `74805bcb79112697b98bc66af4b946df8bfdabdb0e1cff1dd21f923d81c204f6`. repo: standard/registry/ladder.earth_moon.json |
| `work/world-model/registry/ladder.first_frame_shake.json` (2,510 bytes) | in_repo | copy of a committed registry statement | sha256 `077ba441e6fd4399d47b54a07c98599d0dcd396b3c7fb81da74882065958d2fc`. repo: standard/registry/ladder.first_frame_shake.json |
| `work/world-model/registry/ladder.ground.json` (2,873 bytes) | in_repo | copy of a committed registry statement | sha256 `77ffbef9c3ed0cdac37053447618fb30ef23b51719ad1caebf0bbf313dfe8181`. repo: standard/registry/ladder.ground.json |
| `work/world-model/registry/ladder.horizon.json` (3,479 bytes) | in_repo | copy of a committed registry statement | sha256 `593f356352df27e63cf07a6696ed770c4c269b310282110b3fa0dcf7b538fdef`. repo: standard/registry/ladder.horizon.json |
| `work/world-model/registry/ladder.local_group.json` (3,364 bytes) | in_repo | copy of a committed registry statement | sha256 `e9bb4074c9601b3171eae28922e5c0842ecc621ebf94fffeea7a247724b79310`. repo: standard/registry/ladder.local_group.json |
| `work/world-model/registry/ladder.milky_way.json` (2,806 bytes) | in_repo | copy of a committed registry statement | sha256 `d6865cd837ed5dfbd4bc987595ee2dbf2fa0001458d371e71bb1e361a2960d82`. repo: standard/registry/ladder.milky_way.json |
| `work/world-model/registry/ladder.neighbourhood.json` (3,334 bytes) | in_repo | copy of a committed registry statement | sha256 `c5fee50ca56ea138e22d07e18331ae54a3ed7df83f3605342bc39d220e4b4c1b`. repo: standard/registry/ladder.neighbourhood.json |
| `work/world-model/registry/ladder.nucleus.json` (2,508 bytes) | in_repo | copy of a committed registry statement | sha256 `3520ae4dc9c58f91876e45b5118b48368a744ec9842d9e54d9ec9d805ca62276`. repo: standard/registry/ladder.nucleus.json |
| `work/world-model/registry/ladder.one_cell.json` (2,974 bytes) | in_repo | copy of a committed registry statement | sha256 `a36e8385fa6363f881e6a3db1f1a686e016685d7b51fe6258c8e19aaea8c1093`. repo: standard/registry/ladder.one_cell.json |
| `work/world-model/registry/ladder.one_read_shared.json` (2,346 bytes) | in_repo | copy of a committed registry statement | sha256 `f01128cc06f352aeedca48e62cd4203644b4f7bb27f8c000ed284c28531e4a25`. repo: standard/registry/ladder.one_read_shared.json |
| `work/world-model/registry/ladder.sea.json` (2,348 bytes) | in_repo | copy of a committed registry statement | sha256 `3ef141439983d298d06c2b5239e65fbae683e4cde07aaa59a24d2454eceb5156`. repo: standard/registry/ladder.sea.json |
| `work/world-model/registry/ladder.solar_system.json` (3,139 bytes) | in_repo | copy of a committed registry statement | sha256 `d26195bdf86761987b93f7603a20b2151f033ce984c86841d27b31f9a9efb14f`. repo: standard/registry/ladder.solar_system.json |
| `work/world-model/registry/ladder.something_not_nothing.json` (1,952 bytes) | in_repo | copy of a committed registry statement | sha256 `8120956996b8a10f73264d4bfd1582fd196b809b2c3149da4fafef06b150557d`. repo: standard/registry/ladder.something_not_nothing.json |
| `work/world-model/registry/ladder.the_first_frame.json` (3,066 bytes) | in_repo | copy of a committed registry statement | sha256 `c2d0027e09e3cdded423276c248d611fc6e5b4067aeba3051d57dd14c50c9190`. repo: standard/registry/ladder.the_first_frame.json |
| `work/world-model/registry/ladder.three_copies.json` (2,653 bytes) | in_repo | copy of a committed registry statement | sha256 `ef6b7c5984f2f773b7ed7f0b50faa0464f9f1357941147b41559210b7749103e`. repo: standard/registry/ladder.three_copies.json |
| `work/world-model/registry/ladder.three_phase_beat.json` (2,303 bytes) | in_repo | copy of a committed registry statement | sha256 `2a037f89ae422e8968309fba2fbc4a72e171e46bdf1e49ec98ab51228b6037d5`. repo: standard/registry/ladder.three_phase_beat.json |
| `work/world-model/registry/ladder.water.json` (2,883 bytes) | in_repo | copy of a committed registry statement | sha256 `f49314ff84b91833650228fe1fafb88c3843b9eb8e7b0f8d012219502a0ce788`. repo: standard/registry/ladder.water.json |
| `work/world-model/registry/ladder.when_two_patterns_meet.json` (2,421 bytes) | in_repo | copy of a committed registry statement | sha256 `a748df1588dca428bfd35136262bb98b0b1072592629c0750958fc1e19c41b2a`. repo: standard/registry/ladder.when_two_patterns_meet.json |
| `work/world-model/registry/ladder.why_light_keeps_one_speed.json` (2,922 bytes) | in_repo | copy of a committed registry statement | sha256 `cc328e7180f211f8a1106cfc84d6405098e8493a9f162490cf57440ac2c989de`. repo: standard/registry/ladder.why_light_keeps_one_speed.json |
| `work/world-model/registry/ours.cut.json` (331 bytes) | in_repo | copy of a committed registry statement | sha256 `0ec01042769d02a8cd1949934d4e3aff7e90b77c7d20c2a62f1579606681ef98`. repo: standard/registry/ours.cut.json |
| `work/world-model/registry/qvm.bit_planes.json` (1,153 bytes) | in_repo | copy of a committed registry statement | sha256 `92258e8e06cdd74207d51062a3b43a8d21292a0b7de09c37554b0fcad46c85cd`. repo: standard/registry/qvm.bit_planes.json |
| `work/world-model/registry/qvm.dense.json` (897 bytes) | in_repo | copy of a committed registry statement | sha256 `31fdae7105001fa015bb92f71de37b11c53d9852e0c76c50fccacffe98572c49`. repo: standard/registry/qvm.dense.json |
| `work/world-model/registry/qvm.dispatch.json` (1,966 bytes) | in_repo | copy of a committed registry statement | sha256 `d33011602512f1de3d698e0dc8b3e0a3ff0da152c1bfe507355897d9f907ce54`. repo: standard/registry/qvm.dispatch.json |
| `work/world-model/registry/qvm.mps.json` (1,161 bytes) | in_repo | copy of a committed registry statement | sha256 `249acecdc3938b7a86d5b003aacf49a88406d65a8492966b08da0d1dc46b22f9`. repo: standard/registry/qvm.mps.json |
| `work/world-model/registry/qvm.rank_h7.json` (1,223 bytes) | in_repo | copy of a committed registry statement | sha256 `4b18dc1ac07197f426e738cf9da2a98f4237dc79ba0cfe71d42b5d2efad0a9e3`. repo: standard/registry/qvm.rank_h7.json |
| `work/world-model/registry/qvm.rank_sum.json` (1,167 bytes) | in_repo | copy of a committed registry statement | sha256 `26d9f1bf08d86f26dd8772b146699087b172c0dd827060e4f89c067c2c377c28`. repo: standard/registry/qvm.rank_sum.json |
| `work/world-model/registry/qvm.tableau.json` (1,439 bytes) | in_repo | copy of a committed registry statement | sha256 `c038c6f624aa53f69b01ce578deb77aafdb8e023ed80a5d4bd038eac9d7d3373`. repo: standard/registry/qvm.tableau.json |
| `work/world-model/registry/reasoning.chains.json` (1,807 bytes) | in_repo | copy of a committed registry statement | sha256 `380da60213f871c964b87a859e217531aa1dc6c4eb28a688ab2270380d7a0274`. repo: standard/registry/reasoning.chains.json |
| `work/world-model/registry/reasoning.eleven_plus_one.json` (1,292 bytes) | in_repo | copy of a committed registry statement | sha256 `9245ccc57c02dcb62e7bd969226f00f0a75f44c3763fd776285522b8815bb0aa`. repo: standard/registry/reasoning.eleven_plus_one.json |
| `work/world-model/registry/sandbox.cosmic.json` (1,405 bytes) | in_repo | copy of a committed registry statement | sha256 `abbb8983dd15cd5b140bf89a3183a557ea1a41e7873a891ef29157d1d072e4dc`. repo: standard/registry/sandbox.cosmic.json |
| `work/world-model/registry/sandbox.crystal.json` (1,656 bytes) | in_repo | copy of a committed registry statement | sha256 `0971a75a351812b834aa0bfb37efc29d58bcd714cc72310ed28f388b6cb11891`. repo: standard/registry/sandbox.crystal.json |
| `work/world-model/registry/sandbox.galactic.json` (1,393 bytes) | in_repo | copy of a committed registry statement | sha256 `1d659cf7528bc9ca5bbf27f1f7ffdd87d276c78e397041bec61a370e002c86d6`. repo: standard/registry/sandbox.galactic.json |
| `work/world-model/registry/sandbox.gauge.json` (1,286 bytes) | in_repo | copy of a committed registry statement | sha256 `fbb8caadbb49911eecb9b91cea38c6c9c94d25a4e1583359a0d445c71daf809f`. repo: standard/registry/sandbox.gauge.json |
| `work/world-model/registry/sandbox.grain.json` (1,243 bytes) | in_repo | copy of a committed registry statement | sha256 `a4afcc59a59fb8d3631b4ba7ecbd410c1bea94af629456b4d6edd3a717e97702`. repo: standard/registry/sandbox.grain.json |
| `work/world-model/registry/sandbox.landscape.json` (1,186 bytes) | in_repo | copy of a committed registry statement | sha256 `3ad402408cd17c62f9329d004ebb60aa028892361d3441db82d26f06c4ddf842`. repo: standard/registry/sandbox.landscape.json |
| `work/world-model/registry/sandbox.planet.json` (1,532 bytes) | in_repo | copy of a committed registry statement | sha256 `3d20c31d664a8e701112a0ad2b2c65644eec828cbe5b22ed4a6b22744a1eced1`. repo: standard/registry/sandbox.planet.json |
| `work/world-model/registry/sandbox.sandbox.json` (1,242 bytes) | in_repo | copy of a committed registry statement | sha256 `f8b0c99ba0352b41e1d63d64e7f804e43b348084425c34052dd5d996b3f86b50`. repo: standard/registry/sandbox.sandbox.json |
| `work/world-model/registry/sectors.hbond_network.json` (7,754 bytes) | in_repo | copy of a committed registry statement | sha256 `af2e00c0e408e7c5bde8531c4f3485c3cc60f0242ab410bd54d95bd8c0d9ea53`. repo: standard/registry/sectors.hbond_network.json |
| `work/world-model/registry/sectors.order_parameter.json` (4,185 bytes) | in_repo | copy of a committed registry statement | sha256 `5eb42e0246dd29c872b2f71102da6f98d6de5920ec3b925f01c4e62c138a78a4`. repo: standard/registry/sectors.order_parameter.json |
| `work/world-model/registry/sectors.slow_shell_coordinate.json` (3,629 bytes) | in_repo | copy of a committed registry statement | sha256 `c84372ac7826a490a6434dcd51037683216e3a826188923320197be9960ff2cd`. repo: standard/registry/sectors.slow_shell_coordinate.json |
| `work/world-model/registry/tiers.chemistry.json` (2,258 bytes) | in_repo | copy of a committed registry statement | sha256 `98ad21888181daf8da9028fe9fc30a17cfa6b85be6c626e4e951c1a2c5170370`. repo: standard/registry/tiers.chemistry.json |
| `work/world-model/registry/tiers.continuum.json` (1,190 bytes) | in_repo | copy of a committed registry statement | sha256 `7db3422568d21cdf7c9eb27a4fee2e25fc9c997e85aea3fa9d6e9098bfec5efa`. repo: standard/registry/tiers.continuum.json |
| `work/world-model/registry/tiers.fluid_element.json` (10,572 bytes) | in_repo | copy of a committed registry statement | sha256 `cd699def308f2fd39fcc182ca834bf2530d601d0eff9afd8e09c66cf6b58439e`. repo: standard/registry/tiers.fluid_element.json |
| `work/world-model/registry/tiers.fold.json` (1,611 bytes) | in_repo | copy of a committed registry statement | sha256 `35f73de01e68cc124039dd286c704684ddfdec595ece55407336048dee2d68e9`. repo: standard/registry/tiers.fold.json |
| `work/world-model/registry/tiers.molecule.json` (2,502 bytes) | in_repo | copy of a committed registry statement | sha256 `fb4a8500efe3e2526640afebcdcac97bd183e21ec8b18d739e6b58f8bc79f307`. repo: standard/registry/tiers.molecule.json |
| `work/world-model/registry/tiers.nucleus.json` (1,253 bytes) | in_repo | copy of a committed registry statement | sha256 `d88d65a154675f014db4188e677987a8a43fa82357c7f05d4dc409c01e332fc5`. repo: standard/registry/tiers.nucleus.json |
| `work/world-model/registry/twin.alm.json` (1,899 bytes) | in_repo | copy of a committed registry statement | sha256 `2e0e70f2c1fb73f68d678ed198c65d79e8d25126e7570cd4edf664fc73399463`. repo: standard/registry/twin.alm.json |
| `work/world-model/registry/twin.arcs.json` (1,868 bytes) | in_repo | copy of a committed registry statement | sha256 `154dbe3ae00aa6700c2a6616a0d213357be72b0a1b57666aa61c9223bbe1ab33`. repo: standard/registry/twin.arcs.json |
| `work/world-model/registry/twin.calibration.json` (2,320 bytes) | in_repo | copy of a committed registry statement | sha256 `c4bb714128068ec533a05422f1e3c9083d7788a6cc5a34e83f91e3d6079becdd`. repo: standard/registry/twin.calibration.json |
| `work/world-model/registry/twin.custody.json` (1,867 bytes) | in_repo | copy of a committed registry statement | sha256 `6a89cb28a9f371ce49ecf7434f1b4939848caaa05be169c459c6cef49964e0c0`. repo: standard/registry/twin.custody.json |
| `work/world-model/registry/twin.failures.json` (2,493 bytes) | in_repo | copy of a committed registry statement | sha256 `819cad2b1fc3bbb37192d5c15a17246ddc32dce21814476b5c62dd1301bc413a`. repo: standard/registry/twin.failures.json |
| `work/world-model/registry/twin.flows.json` (1,843 bytes) | in_repo | copy of a committed registry statement | sha256 `a07a80a130c01d498f93a067605f7fde7b5279fb3dbb8efd1b9d1389a2594289`. repo: standard/registry/twin.flows.json |
| `work/world-model/registry/twin.glow.json` (1,668 bytes) | in_repo | copy of a committed registry statement | sha256 `a75677d3beaab5e6c75a7a3327a196cb77af0bce4e9688fa4d0298266ed4753a`. repo: standard/registry/twin.glow.json |
| `work/world-model/registry/twin.holon.json` (2,003 bytes) | in_repo | copy of a committed registry statement | sha256 `f3a10dbbee7476f28fa3c1a275bb5c817b1b225001c4807e305f184394ba09fd`. repo: standard/registry/twin.holon.json |
| `work/world-model/registry/twin.media.json` (2,236 bytes) | in_repo | copy of a committed registry statement | sha256 `88da65eb201ccf8326fa531c1447d127cecf407ffdfa543c47dc3227e41556e0`. repo: standard/registry/twin.media.json |
| `work/world-model/registry/twin.nat.json` (1,947 bytes) | in_repo | copy of a committed registry statement | sha256 `a262df1a4f6b3a0e6f71fae4f5108721b18706a8ef86f01caaec060e74dc8d57`. repo: standard/registry/twin.nat.json |
| `work/world-model/registry/twin.ocean_and_atmosphere.json` (1,650 bytes) | in_repo | copy of a committed registry statement | sha256 `a2e2b9eca34d09331e1709b9523244300b8d7baa774ec38d0a12b237893f9303`. repo: standard/registry/twin.ocean_and_atmosphere.json |
| `work/world-model/registry/twin.people.json` (1,964 bytes) | in_repo | copy of a committed registry statement | sha256 `d5c45dfb03cb4c5c10345ae3131f1cf9c3866032a7ffa9090ed0d9d6922321be`. repo: standard/registry/twin.people.json |
| `work/world-model/registry/twin.reach.json` (1,684 bytes) | in_repo | copy of a committed registry statement | sha256 `1a9d63db422f3a50b69f16adcb9aa0d92418f42bbe145e2532e776967d833ca8`. repo: standard/registry/twin.reach.json |
| `work/world-model/registry/twin.seat.json` (1,983 bytes) | in_repo | copy of a committed registry statement | sha256 `9efcc05a64d3d7bcad373406b99677a4f99a90a5ae9d4375eb1a0da2290584f5`. repo: standard/registry/twin.seat.json |
| `work/world-model/registry/twin.topology.json` (1,892 bytes) | in_repo | copy of a committed registry statement | sha256 `bc1482fc27d28f0ca5e9fd25eabf2360e98d920e472c29ccfc88ac389e896836`. repo: standard/registry/twin.topology.json |
| `work/world-model/registry/twin.wm_household.json` (2,222 bytes) | in_repo | copy of a committed registry statement | sha256 `4ceb73ba3ea257aabe5aba501ecc32a90ab4ce22a82e391e1e4f0712487cee07`. repo: standard/registry/twin.wm_household.json |
| `work/world-model/registry/twin.wm_power.json` (1,990 bytes) | in_repo | copy of a committed registry statement | sha256 `5fd819b9ebea5fc5a46e3a3d68e077f58b334ae366f5ac3e190ed1c6efd4c2c1`. repo: standard/registry/twin.wm_power.json |
| `work/world-model/registry/twin.wm_presence.json` (2,296 bytes) | in_repo | copy of a committed registry statement | sha256 `765bc7d82f930a2a4e13a9502fe5dac3c1d844a2678a88536840d5f6b1c68214`. repo: standard/registry/twin.wm_presence.json |
| `work/world-model/registry/twin.wm_uneven.json` (2,413 bytes) | in_repo | copy of a committed registry statement | sha256 `1dbf8a4e8d2f2d091823d6f5396cb40d20a033251a078683907dc4e0b42c4bcf`. repo: standard/registry/twin.wm_uneven.json |

### Written after the inventory

These files appeared in the scratch folder after the inventory of 18:10 UTC, as found at 19:01 UTC, from work that is running. The inventory does not class them and they are not copied here; each row names the work that wrote them, and a workflow commits its own products.

| scratch item | what it is | sha256, or which workflow commits it |
|---|---|---|
| `kernel_s5_standin.wasm` | 1 file, 159,451 bytes, written 18:57 UTC by the S5a build (workflow s5a-water-on-the-kernel, run wf_d7d0dea7-067), running; it commits its products (module, referee and pins) | kernel_s5_standin.wasm: sha256 `e6106baf5b1fa32e9b14ccc8c48b465b9c3d47f636627dcc13085d387358d386` |
| `s5_src/` | 18 files, 670,073 bytes, written 18:57 UTC by the S5a build (workflow s5a-water-on-the-kernel, run wf_d7d0dea7-067), running; it commits its products (module, referee and pins) | a tree the workflow is writing; it is the workflow's to commit |
| `s5_standin/` | 1 file, 116,337 bytes, written 18:35 UTC by the S5a build (workflow s5a-water-on-the-kernel, run wf_d7d0dea7-067), running; it commits its products (module, referee and pins) | 9a_table5.wat: sha256 `939ca1a5659acd38f1a2d53da0efe76ccfc6216bed517e255cccd7743611963d` |
| `s5k/` | 6 files, 20,944 bytes, written 18:34 to 19:00 UTC by the S5a build (workflow s5a-water-on-the-kernel, run wf_d7d0dea7-067), running; it commits its products (module, referee and pins) | consts.mjs: sha256 `e9c591055a22f219dcb77393ff5b282f9014538c3be0fc10abfae18d2fa411db`; hexf.mjs: sha256 `107260b15c57d31e5bbb7ba8646a407d0b6874cd74b6b32f4e2661a3223fc0cb`; momdbg.mjs: sha256 `d918138ef37ad78314e37399e9901938907061c41e9de683f3b2ad1487a8d9ab`; sens.mjs: sha256 `1576e4b35aecb0c5944b38ecd51c08883f9fbbe99200a20bd5685b3d5a4042b6`; smoke.mjs: sha256 `05c80ed5619c1e2dac43ccc9d51b4024d8faf13bd8f408fc467442a73799e083`; standin.mjs: sha256 `abb26f1a482dcb504ff38de777ca65f1aafdcb67efe632dfd064ea58b6a13e46` |
| `s5ref/` | 243 files, 1,214,005,620 bytes, written 18:35 to 18:59 UTC by the S5a build (workflow s5a-water-on-the-kernel, run wf_d7d0dea7-067), running; it commits its products (module, referee and pins) | a tree the workflow is writing; it is the workflow's to commit |
| `work/km-viability/` | 5 files, 27,154 bytes, written 18:53 to 19:00 UTC by the session's answer to the research lead's 1 km question, in progress | ab/proto_checks.mjs: sha256 `7ba6e0f6406157118a6989499ead8296e221a2c1ce00da33e3f45c25797aead7`; ab/proto_checks.out: sha256 `d37e8ef84a2e3fe34c165831d0d0a2be759da8b5b43bba6a698194799fc05831`; ab/units_ab.mjs: sha256 `4261c3b10f014d4b0db75f7ca6f51f8e675255ce43f6cde3ca88bbe26dcdd75f`; ab/units_ab.out: sha256 `22a76a50ff84da8b5c881db8beb265b1d01b701ed7e0daff42468d74fbb183a5`; search_counts.txt: sha256 `d494bc04cb02d16e0a91727bbfdca6ba2f0890201a8f315b79f7d78fd7417835` |
