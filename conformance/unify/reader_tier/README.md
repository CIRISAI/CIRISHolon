# The reader tier's working files of 2026-12-21

This directory holds the session's working files of 2026-12-21, banked from the session's scratch at 2026-12-21 18:10 UTC so that they are pushed with the branch. They are the reader tier's design, its prototype kernel with the gate and plant hosts and their logs, the drafts of its contract (engine/kernel/SPEC_READER.md, frozen at 9c0d833d) and of the stakes TAGGED-RETURN-1 and TRIPLE-CELL-1, the review and adversary work on them, and a snapshot of the workflow that derives G-RD12's bar and amends the family's pulse places. The water-cube port's files of the same session are in `conformance/water_observatory/cube_port/`, and the lead's five probes in `conformance/unify/reader_explore/lead/`.

These are working files: drafts, programs and logs, each with its state. Where a file led to a committed text (engine/kernel/SPEC_READER.md and SPEC_READER_REVIEW.md, conformance/unify/TAGGED_RETURN1_STAKE.md and TRIPLE_CELL1_STAKE.md, the reviews under study/forward/), its row or its section names the commit.

## How the files were banked

The inventory, made in four slices, classed every file of the scratch folder and of the workflow tool's directory at 18:10 UTC: a record, already in the repository, derived (rebuilt by a command), a working tree of a running workflow, or skipped for its size, its language or its lack of content. Every record was copied at 18:42 UTC with `cp -p`, which keeps the file times, and its sha256 was checked against the source before and after the copy. No record of this directory changed between the inventory and the copy. `prototype/kernel_reader_simd.wasm` had two sources with the same 18,362 bytes (sha256 f0658d0d...): the build in the scratch work/tier-and-stake/ and the copy the pages serve, untracked, from the worktree's docs/holon-draw/. It is banked once, from the scratch build, and its row names both. At 19:01 UTC every banked file still equals its source in the scratch folder.

An independent completeness check, run after the copy, found that the scratch folder's work/amend1/write/ had grown after the inventory, as the workflow derive-bar-and-amend-family (run wf_58924883-22a) kept writing there, and that the Python check work/m2read/b.py was skipped without a word on what it checks. A fix round closed both at 19:16 UTC, with a fifth inventory slice (records-bank/inventory-E-gaps-closed.json in the scratch folder) and one more commit. It banks the 17 text files of write/ that were not yet here (bands/, gates/ without its build tree, hosts/, the planted fragment plant2c/fam/20_encounter_simd.wat, protocol_amended_family.out and rt_hashes.txt) in `amend1_snapshot/write/`, copied with `cp -p` and checked by sha256 against the source before and after the copy, as snapshots of in-progress work at 19:16 UTC; the rest of write/ has its row in What was not copied. b.py stays out by the repository's rule, and its row now says what it checks and where its numbers stand in the record.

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

## A gate these files trip

The repository's misfit registry gate (engine/ci-gates.sh, gate 10a1) reads every misfit id cited under conformance/ and requires it in conformance/gravity/MISFITS.md. Three files here cite one id that the registry does not hold: RECORD-BYTE-REUSED, with the registry's M- prefix, the misfit the architect's design proposes (its open question 10 and section D.6): `design/tier-and-stake.md`, `prototype/doc/part0.md` and `prototype/doc/partD.md`. They are banked byte for byte, so gate 10a1 reports one ghost citation from them. It clears when the research lead registers the misfit in MISFITS.md or rules the id a label.

## The files

191 files and this README. The state of each is one of: final; a snapshot of in-progress work, taken at 2026-12-21 18:10 UTC from a workflow that was running (at 19:16 UTC for the files the fix round added); or superseded, with the file that supersedes it.

### `design/`

The reader tier's design. `tier-and-stake.md` is the architect's design of 2026-12-21: the kernel_reader_simd.wasm prototype with its gates and plants, the contract, and the two stakes TAGGED-RETURN-1 and TRIPLE-CELL-1. `lead/` holds the session lead's drafts and edit programs from the scratch folder lead/: `specA.md` and `specR.md` are the contract's two parts, which `make_spec.mjs` joins into the SPEC_READER.md draft committed at b523fe77, byte for byte; `edit_tagged.mjs`, `edit_tagged2.mjs` and `edit_triple.mjs` are the exact-replacement edits that made the stake drafts committed at 9a20a8a0 and 3451915e; `migrate_paths.mjs` rewrote the session paths in the explorer files banked at e7a1ef73; `work_chk.mjs` is the lead's arithmetic of 16:40 UTC behind TAGGED-RETURN-1's charge-line bands and edges, RATE and AXIS (conformance/unify/TAGGED_RETURN1_STAKE.md lines 129 to 134). The lead's axis_cells.mjs is committed at conformance/unify/reader_explore/lead/axis_cells.mjs.

| file | what it is | state |
|---|---|---|
| `design/lead/edit_tagged.mjs` | Node edit program (exact replacements, each found once) that made the TAGGED-RETURN-1 stake's draft 1 as committed at 9a20a8a0: the DRAFT 1 marks, the G-TR6 kernel line, the AXIS line, the runs and rerun lines, G-TR8 and its witness. | final |
| `design/lead/edit_tagged2.mjs` | Node edit program that replaced the TAGGED-RETURN-1 stake's new_files list (the explorer reports) with the instrument's files (SPEC_READER.md, kernel_reader_simd.wasm, pins_reader_simd.sha256, tagged_return.mjs, SECOND_SPEC.md), as committed at 9a20a8a0. | final |
| `design/lead/edit_triple.mjs` | Node edit program that made the TRIPLE-CELL-1 stake's draft 1 as committed at 3451915e: the DRAFT 1 marks, the blind author's runs, gate G-TC6 (the second instrument) with its derived bar 1.2e-12, the NOT-READ rule. | final |
| `design/lead/make_spec.mjs` | Node program that joins specA.md and specR.md, removes the design references, raises the headings one level and writes the SPEC_READER.md draft. | final |
| `design/lead/migrate_paths.mjs` | Node program that rewrote the absolute session paths in the explorer files banked under conformance/unify/reader_explore/ (commit e7a1ef73) into repository-relative ones: static imports, quoted paths, cd lines. | final |
| `design/lead/specA.md` | The session lead's draft of the reader tier contract, part A (the tier READER: the walk a hop at a time, the view 27 to 1, what a reader at a tier and a phase is shown); first input of make_spec.mjs. | superseded by engine/kernel/SPEC_READER.md (draft b523fe77, frozen 9c0d833d) |
| `design/lead/specR.md` | The session lead's draft of Appendix R (the inherited hop and pulse: the family's shift and fd_encounter stated so that a second author can write the reference); second input of make_spec.mjs. | superseded by engine/kernel/SPEC_READER.md (draft b523fe77, frozen 9c0d833d) |
| `design/lead/work_chk.mjs` | the lead's arithmetic (16:40) behind TAGGED-RETURN-1's charge-line bands and edges, RATE and AXIS (TAGGED_RETURN1_STAKE.md lines 129-134), between drafts 2 and 3 | final |
| `design/tier-and-stake.md` | The reader tier's design (architect tier-and-stake): the kernel_reader_simd.wasm prototype with its census, 13 gates and 22 plants, the contract later frozen as SPEC_READER.md, the phase's price, the read, the marks, and the two stakes TAGGED-RETURN-1 and TRIPLE-CELL-1; its work directory is scratch work/tier-and-stake/ (slice B). | final (its contract part was carried into lead/specA.md and lead/specR.md, then engine/kernel/SPEC_READER.md) |

### `reviews/`

`SPEC_READER_review.txt`, the one adversarial review of the SPEC_READER draft at b523fe77, as its reviewer wrote it (FIX-THEN-FREEZE, 0 blockers, 8 faults, 13 notes). The same text is committed verbatim, with the answer to each item, in engine/kernel/SPEC_READER_REVIEW.md (9c0d833d).

| file | what it is | state |
|---|---|---|
| `reviews/SPEC_READER_review.txt` | The one adversarial review of the SPEC_READER draft at b523fe77 as its reviewer wrote it: FIX-THEN-FREEZE, 0 blockers, 8 faults, 13 notes | final |

### `proto/`

The lead's first reader prototype (05:29 UTC): `60_reader_proto.wat` (rd_phase, rd_hop, rd_hop_inv), `t_hop.mjs` (fifteen hops equal one fd_beat and thirty inverse hops fd_beat_inv(2), byte for byte) and `proto.wasm`, whose sha256 2408d91f... design/world-model.md and design/cube-port.md cite (both in conformance/water_observatory/cube_port/).

| file | what it is | state |
|---|---|---|
| `proto/60_reader_proto.wat` | The lead's first reader fragment (05:29): rd_phase, rd_hop and rd_hop_inv, the family's beat one hop at a time | final |
| `proto/proto.wasm` | The lead's prototype module (11,150 bytes, 46 exports); its sha256 2408d91f... is cited in design/world-model.md and design/cube-port.md | final |
| `proto/t_hop.mjs` | Checks proto.wasm against the committed family kernel: fifteen rd_hop equal one fd_beat, thirty inverse hops equal fd_beat_inv(2), byte for byte | final |

### `prototype/`

The reader tier's prototype, from the scratch folder work/tier-and-stake/ (the architect "tier-and-stake", 06:22 to 15:49 UTC). `src_reader_simd/` holds the two fragments as answered after SPEC_READER's adversarial review; `60_reader_simd.wat.pre_review` is the reviewed state (the review changed no byte of the marks fragment or of build_reader_simd.sh). Files ending .v0, .v1, .v4, .v5 or .pre_review are earlier states of the fragments and hosts, each superseded by the file without the suffix; the edit_*.mjs programs are the applied edits between them. `build_reader_simd.sh` joins the fragments with the family's committed ones (engine/kernel/src_relational_simd); with wasm-tools 1.264.0 it rebuilds both kept binaries byte for byte: `kernel_reader_simd.wasm` (f0658d0d..., cited in SPEC_READER.md and SPEC_READER_REVIEW.md, the same bytes as the pages' docs/holon-draw/kernel_reader_simd.wasm) and `kernel_reader_simd.wasm.pre_review` (7d533471..., the "Prototype:" digest). `t_reader.mjs` is the gate host (G-RD0 to G-RD13), `plants_reader_proto.mjs` the plant host, `t_twin.mjs` and `t_cis.mjs` the twins written from the contract, and `t_append.mjs`, `t_free.mjs` and `t_read.mjs` further checks. `build/` holds the gate and plant logs in order: v5, v6 (quoted in design/tier-and-stake.md appendix P), review_first (G-RD12 RED on time), review, final (14 gates ALL GREEN, 22 of 22 plants caught). `doc/` and `assemble.mjs` are the sources of design/tier-and-stake.md; `stake/` holds the pre-commit drafts of the two stakes (committed later, mended, as conformance/unify/TAGGED_RETURN1_STAKE.md and TRIPLE_CELL1_STAKE.md) and the hand arithmetic behind them. The programs import the explorers' fdref.mjs and shear.mjs at their scratch paths; the banked copies of those are under conformance/unify/reader_explore/.

| file | what it is | state |
|---|---|---|
| `prototype/60_reader_simd.wat.v1` | First version of the main fragment (06:32), before edit_v2.mjs and edit_v3.mjs; built into kernel_reader_simd.v1.wasm | superseded by conformance/unify/reader_tier/prototype/src_reader_simd/60_reader_simd.wat |
| `prototype/70_reader_marks_simd.wat.v1` | First version of the marks fragment, before edit_v2.mjs and edit_v4.mjs; built into kernel_reader_simd.v1.wasm | superseded by conformance/unify/reader_tier/prototype/src_reader_simd/70_reader_marks_simd.wat |
| `prototype/70_reader_marks_simd.wat.v4` | Marks fragment after edit_v4.mjs (the cap read at address 20); built into kernel_reader_simd.v4.wasm | superseded by conformance/unify/reader_tier/prototype/src_reader_simd/70_reader_marks_simd.wat |
| `prototype/70_reader_marks_simd.wat.v5` | Marks fragment after edit_v5.mjs (every mark a sphere, the tag the site's index plus one); built into kernel_reader_simd.v5.wasm | superseded by conformance/unify/reader_tier/prototype/src_reader_simd/70_reader_marks_simd.wat |
| `prototype/assemble.mjs` | Assembles design/tier-and-stake.md from doc/, the two stakes, build_reader_simd.sh, build/gates_v6.txt, build/plants_v6.txt and the explorer's fdref.mjs, with its last corrections | final |
| `prototype/build_reader_simd.sh` | The tier's build script: joins the family's three committed fragments with the two reader fragments at 549 fixed pages; wasm-tools parse, validate, print; census of imports, memory, SIMD, forbidden instructions and the 42 + 17 exports; prints size and sha256 | final |
| `prototype/build/gates_final.txt` | Gate run on the kernel as answered after the review: 14 gates, ALL GREEN | final |
| `prototype/build/gates_review_first.txt` | First gate run after the review's edits: G-RD12 (cost) RED, rd_hop(300) 291 ms against fd_beat(20) 149 ms; the rest GREEN | superseded by conformance/unify/reader_tier/prototype/build/gates_final.txt |
| `prototype/build/gates_review.txt` | Gate rerun after the review's edits (15:38): ALL GREEN | superseded by conformance/unify/reader_tier/prototype/build/gates_final.txt |
| `prototype/build/gates_v5.txt` | Gate run at v5: ALL GREEN | superseded by conformance/unify/reader_tier/prototype/build/gates_final.txt |
| `prototype/build/gates_v6.txt` | Gate run on the pre-review prototype, quoted in design/tier-and-stake.md appendix P: ALL GREEN | superseded by conformance/unify/reader_tier/prototype/build/gates_final.txt |
| `prototype/build/plants_final.txt` | Plant run on the answered kernel: control GREEN, 22 of 22 plants caught | final |
| `prototype/build/plants_review.txt` | Plant run after the review's edits: control GREEN, 22 caught | superseded by conformance/unify/reader_tier/prototype/build/plants_final.txt |
| `prototype/build/plants_v5.txt` | Plant run at v5: 20 caught | superseded by conformance/unify/reader_tier/prototype/build/plants_final.txt |
| `prototype/build/plants_v6.txt` | Plant run on the pre-review prototype, quoted in appendix P: 22 caught | superseded by conformance/unify/reader_tier/prototype/build/plants_final.txt |
| `prototype/doc/appP.md` | Design appendix P: the prototype's gate and plant outputs as printed | final |
| `prototype/doc/appR.md` | Design appendix R: the family's inherited hop and pulse, stated for the reference | final |
| `prototype/doc/part0.md` | Design part 0: the architect's preamble (what was run, where, the costs) | final |
| `prototype/doc/partA.md` | Design part A: the draft of engine/kernel/SPEC_READER.md, the tier contract | final |
| `prototype/doc/partB.md` | Design part B: the tier's build and file layout | final |
| `prototype/doc/partC.md` | Design part C: the two stakes (TAGGED-RETURN-1, TRIPLE-CELL-1) and why two | final |
| `prototype/doc/partD.md` | Design part D: where each file goes, and the text proposed for shared and root files | final |
| `prototype/edit_doc1.mjs` | Edit program (applied): five exact-string edits to doc/partA.md and t_reader.mjs (B's definition in G-RD5) | final |
| `prototype/edit_p.mjs` | Edit program (applied): adds plants (P-RD8c, P-RD11b and others) to plants_reader_proto.mjs | final |
| `prototype/edit_t.mjs` | Edit program (applied) on t_reader.mjs: G-RD8, the count of lit sites, and other gate texts | final |
| `prototype/edit_t2.mjs` | Edit program (applied): the contract's derived bars into t_reader.mjs, and G-RD3 (the twin) added | final |
| `prototype/edit_v2.mjs` | Edit program (applied): v1 to v2 of 60_reader_simd.wat, 70_reader_marks_simd.wat and build_reader_simd.sh, each anchor exactly once | final |
| `prototype/edit_v3.mjs` | Edit program (applied) on 60_reader_simd.wat: rd_kick's words and refusal codes | final |
| `prototype/edit_v4.mjs` | Edit program (applied) on 70_reader_marks_simd.wat: the cap read at address 20 | final |
| `prototype/edit_v5.mjs` | Edit program (applied): every mark a sphere (the price told by its flag and colour), the tag the site's index plus one | final |
| `prototype/edit_v6.mjs` | Edit program (applied): the flags byte becomes the drawer's lighter-sphere bit past 512 marks; t_reader.mjs gains the 512/513 edge and the append case (e) | final |
| `prototype/exports.mjs` | Prints a module's exports with their arities | final |
| `prototype/kernel_reader_simd.wasm` | The prototype reader kernel as answered after the review (18,362 bytes, sha256 f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a), cited in engine/kernel/SPEC_READER.md (G-RD0) and SPEC_READER_REVIEW.md. Two sources hold these bytes: the build in the scratch work/tier-and-stake/ and the copy the pages serve, untracked, as docs/holon-draw/kernel_reader_simd.wasm in the worktree. Banked once, here, from the scratch build; build_reader_simd.sh rebuilds it byte for byte. | final |
| `prototype/kernel_reader_simd.wasm.pre_review` | The prototype reader kernel as reviewed (18,362 bytes); its sha256 7d533471... is the "Prototype:" digest cited in engine/kernel/SPEC_READER.md, SPEC_READER_REVIEW.md and design/tier-and-stake.md | superseded by conformance/unify/reader_tier/prototype/kernel_reader_simd.wasm |
| `prototype/plant8d.mjs` | Plants P-RD8d's edit (lit also stored at address 20) once into a fragment named on the command line | final |
| `prototype/plants_reader_proto.mjs` | Plant host: builds the unplanted control and each planted copy (P-RD0 to P-RD13 with the b to e variants) into build/plants_reader/ and checks that each named gate turns RED | final |
| `prototype/plants_reader_proto.mjs.pre_review` | The plant host as reviewed | superseded by conformance/unify/reader_tier/prototype/plants_reader_proto.mjs |
| `prototype/plants_reader_proto.mjs.v4` | The plant host at v4 | superseded by conformance/unify/reader_tier/prototype/plants_reader_proto.mjs |
| `prototype/plants_reader_proto.mjs.v5` | The plant host at v5 | superseded by conformance/unify/reader_tier/prototype/plants_reader_proto.mjs |
| `prototype/src_reader_simd/60_reader_simd.wat` | The reader tier's main fragment as answered after SPEC_READER's review (rd_init, rd_hop, rd_view, rd_mode, rd_kick, rd_read, the tier map); source of kernel_reader_simd.wasm | final |
| `prototype/src_reader_simd/60_reader_simd.wat.pre_review` | The main fragment as reviewed: source of the cited prototype kernel_reader_simd.wasm.pre_review (sha256 7d533471...) | superseded by conformance/unify/reader_tier/prototype/src_reader_simd/60_reader_simd.wat |
| `prototype/src_reader_simd/70_reader_marks_simd.wat` | The reader tier's marks fragment (rd_marks: the drawer's 52-byte sphere records, the lighter-sphere flag past 512 marks); the review changed none of its bytes | final |
| `prototype/stake/c_echo.mjs` | Control reads of the echo at points the explorers already saw (imports the shear-exact explorer's shear.mjs at its scratch path) | final |
| `prototype/stake/dated_TAGGED_RETURN1_STAKE.md` | The same draft with its status line replaced by a dated freeze line (a trial of the freeze text) | superseded by conformance/unify/TAGGED_RETURN1_STAKE.md |
| `prototype/stake/dated_TRIPLE_CELL1_STAKE.md` | The same draft with its status line replaced by a dated freeze line (a trial of the freeze text) | superseded by conformance/unify/TRIPLE_CELL1_STAKE.md |
| `prototype/stake/fix1.mjs` | Edit program (applied) on stake/TAGGED_RETURN1_STAKE.md: the Lean citations | final |
| `prototype/stake/fix2.mjs` | Edit program (applied) on stake/TRIPLE_CELL1_STAKE.md: MIRROR's verdict table | final |
| `prototype/stake/hand.mjs` | Hand arithmetic: the one-pulse retention of the tagged current at four charges, and the cells and edges of the stake's tables | final |
| `prototype/stake/hand2.mjs` | Hand arithmetic: a second estimate of the mirror ratio from the explorer's q32 values at three charges | final |
| `prototype/stake/TAGGED_RETURN1_STAKE.md` | Pre-commit draft of the TAGGED-RETURN-1 stake (06:45), the text embedded in design/tier-and-stake.md part C | superseded by conformance/unify/TAGGED_RETURN1_STAKE.md |
| `prototype/stake/TRIPLE_CELL1_STAKE.md` | Pre-commit draft of the TRIPLE-CELL-1 stake (06:48), the text embedded in design/tier-and-stake.md part C | superseded by conformance/unify/TRIPLE_CELL1_STAKE.md |
| `prototype/t_append.mjs` | Check: a host appends records to the tier's marks through the family's rs_put52 | final |
| `prototype/t_cis.mjs` | A JS twin of the family's $cis and $prepare_rotation written from the contract's words, against the tables the tier writes | final |
| `prototype/t_free.mjs` | The free streaming of the tagged current mode on the tier (one walker, contact off) against the curve the shear explorer printed | final |
| `prototype/t_read.mjs` | The reader as two branch fields on the prototype tier, against the read-walk explorer's field_reader.mjs record | final |
| `prototype/t_reader.mjs` | Gate host G-RD0 to G-RD13 of the reader tier on the prototype kernel, in the family's gate format (imports the tier-reader explorer's fdref.mjs at its scratch path) | final |
| `prototype/t_reader.mjs.pre_review` | The gate host as reviewed | superseded by conformance/unify/reader_tier/prototype/t_reader.mjs |
| `prototype/t_reader.mjs.v1` | The gate host, first version | superseded by conformance/unify/reader_tier/prototype/t_reader.mjs |
| `prototype/t_reader.mjs.v4` | The gate host after edit_t2.mjs (the contract's derived bars, G-RD3's twin) | superseded by conformance/unify/reader_tier/prototype/t_reader.mjs |
| `prototype/t_reader.mjs.v5` | The gate host at v5 (before edit_v6.mjs) | superseded by conformance/unify/reader_tier/prototype/t_reader.mjs |
| `prototype/t_twin.mjs` | A JS twin of every rd_ export written in the contract's stated order, compared byte for byte with the kernel on G-RD3's script (as answered after the review) | final |
| `prototype/t_twin.mjs.pre_review` | The twin as reviewed | superseded by conformance/unify/reader_tier/prototype/t_twin.mjs |
| `prototype/t_twin.mjs.v0` | The twin, first version | superseded by conformance/unify/reader_tier/prototype/t_twin.mjs |

### `review_work/rev-reader/`

A reviewer's scratch from 07:47 to 07:50 UTC, three minutes after the SPEC_READER draft was committed (b523fe77). It copied the prototype, rebuilt it (the cited 7d533471... reproduced) and wrote two export checks, `mine/exports.mjs` and `mine/exports_vs_spec.mjs`.

| file | what it is | state |
|---|---|---|
| `review_work/rev-reader/mine/exports_vs_spec.mjs` | Compares the export names and order of SPEC_READER section 7 with a module, and the family's 42 with the committed family binary | final |
| `review_work/rev-reader/mine/exports.mjs` | Lists a module's exports in order with kinds and signatures, from wasm-tools print | final |

### `review_work/rd-adversary/`

The scratch of SPEC_READER's adversarial reviewer (draft b523fe77, 14:22 to 14:55 UTC). The review text it produced is reviews/SPEC_READER_review.txt. Kept are its own programs and outputs: `ref/myref.mjs`, a second reference of the tier written from the contract alone, with cmp3.mjs, cmp_edge.mjs, writeset.mjs, ledger.mjs, nz.mjs and drawer.mjs comparing it with the kernel; `tr6/tr6.mjs` (what gate G-TR6 of TAGGED-RETURN-1 needs from the tier); the export and signature lists (a.txt and b.txt are identical: the reader kernel keeps the family's 42 export signatures); its gate run (out_proto_gates.txt) and its plant run (plants/plants_mine.mjs, plants/plants_out.txt).

| file | what it is | state |
|---|---|---|
| `review_work/rd-adversary/a.txt` | The family's 42 export signatures listed by sigs.mjs; the same bytes come from fam.printed.wat (the family kernel) and from the first 42 exports of rd.printed.wat (the pre-review reader kernel); byte-identical to b.txt | final |
| `review_work/rd-adversary/b.txt` | The second of the two compared lists of 42 family export signatures; byte-identical to a.txt | final |
| `review_work/rd-adversary/exports_check.mjs` | Lists a module's exports with their kinds and signatures, in order | final |
| `review_work/rd-adversary/fam.exports.txt` | The committed family kernel's export lines (from fam.printed.wat) | final |
| `review_work/rd-adversary/out_proto_gates.txt` | The reviewer's run of the prototype's gate host on its copy of the pre-review kernel: ALL GREEN | final |
| `review_work/rd-adversary/plants/plants_mine.mjs` | The prototype's pre-review plant host re-pointed at the reviewer's copy and run directory | final |
| `review_work/rd-adversary/plants/plants_out.txt` | The reviewer's plant run: control GREEN, every plant caught | final |
| `review_work/rd-adversary/rd.exports.txt` | The pre-review reader kernel's export lines (from rd.printed.wat) | final |
| `review_work/rd-adversary/ref/cmp_edge.mjs` | Edge cases the contract's text has to fix, kernel against myref.mjs | final |
| `review_work/rd-adversary/ref/cmp3.mjs` | Runs G-RD3's script as the contract words it on the prototype kernel and on myref.mjs and compares bytes | final |
| `review_work/rd-adversary/ref/drawer.mjs` | The drawer's own refusal() and tile() over the reader's marks, and memory snapshots | final |
| `review_work/rd-adversary/ref/ledger.mjs` | Checks section 10 statement 4 ('what was there is what is kept plus what is dropped, on bits') | final |
| `review_work/rd-adversary/ref/myref.mjs` | A reference of the reader tier written from SPEC_READER.md (draft b523fe77) alone, memory emulated at the contract's addresses, readings named where the text admits two | final |
| `review_work/rd-adversary/ref/nz.mjs` | cis(-0.0) under two readings of 'nearest': the kernel's ROT after rd_init with theta 0 and q = -1/3 | final |
| `review_work/rd-adversary/ref/writeset.mjs` | For each rd_ call, which bytes of memory change, grouped by region | final |
| `review_work/rd-adversary/sigs.mjs` | Maps each export of a printed WAT to its function signature | final |
| `review_work/rd-adversary/tr6/tr6.mjs` | What gate G-TR6 of TAGGED-RETURN-1 needs from the reader tier, read on the prototype build | final |

### `review_work/rd-review-apply/`

The pass that answered the review (15:31 to 16:00 UTC). edit_s8*.mjs, edit_s9*.mjs and edit_s10.mjs edited the worktree's engine/kernel/SPEC_READER.md before its freeze commit 9c0d833d; edit_t*.mjs and edit_n2*.mjs edited the prototype's t_reader.mjs and 60_reader_simd.wat; checks.mjs, n11_scale.mjs, n13*.mjs and n1n2_final.mjs are the confirmation checks; `review/assemble.mjs` assembled SPEC_READER_REVIEW.md from the review text and `review/answers.md` (the answers, which are also the committed file's last 13,918 bytes).

| file | what it is | state |
|---|---|---|
| `review_work/rd-review-apply/checks.mjs` | Quick confirmation checks on the pre-review prototype kernel | final |
| `review_work/rd-review-apply/edit_n2.mjs` | Edit program (applied) for N2: an axis shorter than 1e-150 refused, in both copies of 60_reader_simd.wat | final |
| `review_work/rd-review-apply/edit_n2b.mjs` | Edit program (applied): N2's comment reworded in both copies of 60_reader_simd.wat | final |
| `review_work/rd-review-apply/edit_s10.mjs` | Edit program (applied) on SPEC_READER.md section 10: F3, F4, N2; N12 and N7 | final |
| `review_work/rd-review-apply/edit_s8.mjs` | Edit program (applied) on the worktree's engine/kernel/SPEC_READER.md: section 8, G-RD8 to G-RD13, for the review's items | final |
| `review_work/rd-review-apply/edit_s8b.mjs` | Edit program (applied) on SPEC_READER.md: G-RD13(c), the two counts with their terms named as derived | final |
| `review_work/rd-review-apply/edit_s8c.mjs` | Edit program (applied) on SPEC_READER.md: G-RD12(a), the two timed calls as the prototype makes them | final |
| `review_work/rd-review-apply/edit_s8d.mjs` | Edit program (applied) on SPEC_READER.md: N4, the fixtures paragraph after the random state's definition | final |
| `review_work/rd-review-apply/edit_s8e.mjs` | Edit program (applied) on SPEC_READER.md: G-RD9's prototype line after the retitle; G-RD10's shear coefficients | final |
| `review_work/rd-review-apply/edit_s9.mjs` | Edit program (applied) on SPEC_READER.md section 9: P-RD3, P-RD5 and P-RD12 shown values from the rebuilt prototype; F7's sentence on P-RD2 | final |
| `review_work/rd-review-apply/edit_s9b.mjs` | Edit program (applied) on SPEC_READER.md: P-RD9's shown value after G-RD9's retitle; statement 6's references | final |
| `review_work/rd-review-apply/edit_t.mjs` | Edit program (applied) on the prototype's t_reader.mjs for review items F2, F3, F5, N2, N6, N7, N8 | final |
| `review_work/rd-review-apply/edit_t2.mjs` | Edit program (applied) on the prototype's t_reader.mjs: a share count added to G-RD7's counting block | final |
| `review_work/rd-review-apply/n11_scale.mjs` | N11: rd_marks with a scale past f32 on G-RD8's field, read through the pages' docs/holon-draw/kernel.js | final |
| `review_work/rd-review-apply/n13.mjs` | N13: from sigma_x = +1 or -1 at site 0 the free walk keeps the y1 sine reads at zero | final |
| `review_work/rd-review-apply/n13b.mjs` | N13, second form: the same reads at sides 8 and 12 | final |
| `review_work/rd-review-apply/n13c.mjs` | N13, third form: the reads from y0 = 0 and 2 with density, motion and norm | final |
| `review_work/rd-review-apply/n1n2_final.mjs` | N1 and N2 on the rebuilt kernel: ROT row 0 at theta 0, q -1/3; the short axis refused and nothing written | final |
| `review_work/rd-review-apply/review/answers.md` | The answer to each item of the review (20 applied, 1 stands), the input review/assemble.mjs appended to the review text | final |
| `review_work/rd-review-apply/review/assemble.mjs` | Assembled engine/kernel/SPEC_READER_REVIEW.md (committed at 9c0d833d) from the review text and review/answers.md, checking the review is verbatim | final |

### `review_work/r1physics/`

Scratch of review R1 (physics and derivations) of the first drafts of TAGGED-RETURN-1 and TRIPLE-CELL-1: the keep and count arithmetic, the free-walk sine read, and the q32 twin runs. R1.md is committed under study/forward/kernel.g9.tagged_return/reviews/ and study/forward/kernel.c148.triple_cell/reviews/.

| file | what it is | state |
|---|---|---|
| `review_work/r1physics/arith.mjs` | R1 arithmetic: keep_x, keep_perp and the counts at q = -1/3, 0, 1/3, 2/3 | final |
| `review_work/r1physics/sine1.mjs` | N = 1 free walk on the committed walker kernel (contact off): the y1 mode of the sigma_x density and of the density, cos and sin parts, L = 8 and 12 | final |
| `review_work/r1physics/sine2.mjs` | The same free-walk sine read at theta = 0 for both signs of sigma_x, L = 8 and 12 | final |
| `review_work/r1physics/twin.mjs` | q32, N = 3, L = 16: only points with theta*q = -pi/72 and theta = 0, through the triple-cell explorer's tri.mjs host | final |

### `review_work/r2review/`

Scratch of review R2 (the process and the words) of the same drafts: a copy of engine/kernel/walkers.mjs with the pair schedule exposed (one line changed), and the shear-exact explorer's shear.mjs pointed at that copy. R2.md is committed beside R1.md.

| file | what it is | state |
|---|---|---|
| `review_work/r2review/k/walkers.mjs` | Review R2's scratch copy of engine/kernel/walkers.mjs with the schedule exposed: rs_hit(+(process.env.PAIR ?? 1), step) in place of rs_hit(1, step) | final |
| `review_work/r2review/s/shear.mjs` | The shear-exact explorer's shear.mjs with its import pointed at ../k/walkers.mjs (the only change) | final |

### `review_work/r3/`

Scratch of review R3 (the instrument and the numbers): a single-thread scratch host of the committed walker kernel with switches for plants, the TAGGED-RETURN and TRIPLE-CELL gate analogues at seen, non-staked points, the plant landings, and an exact 4 x 4 check of one contact pulse. R3.md is committed beside R1.md.

| file | what it is | state |
|---|---|---|
| `review_work/r3/host/axis.mjs` | The AXIS plant (hops left out, six pulses on a held pair) and G-TR4's one-pulse keep on the kernel's collide(), L = 4 | final |
| `review_work/r3/host/g5.mjs` | G-TR5 and G-TC1 analogues: the scratch host (no fault) against walkers.mjs beat(), byte for byte, then the plant | final |
| `review_work/r3/host/h.mjs` | R3's scratch host: the committed walker kernel, single thread, stage order copied from walkers.mjs, with switches for plants | final |
| `review_work/r3/host/k0.mjs` | W3 of q32 after 1 beat at L = 8: relative coordinates (K = 0) against a localized start in full even-class coordinates | final |
| `review_work/r3/host/tc.mjs` | TRIPLE-CELL gate analogues at seen, non-staked points: sectors q32 and q12a, positive angles only | final |
| `review_work/r3/host/tc3.mjs` | A G-TC3 plant whose landing is known before the freeze: the image run with the charge turned | final |
| `review_work/r3/host/time.mjs` | Cost of one echo run (both reversed, every chi, 1 beat) through walkers.mjs at a non-staked angle | final |
| `review_work/r3/host/tr.mjs` | TAGGED-RETURN gate analogues at the seen, non-staked point N = 2, L = 8, q = -1/3, T = 1 | final |
| `review_work/r3/num/keep.mjs` | One pulse exp[-i th (Ps + q A(x)A)] on a coincident pair, exact 4x4 by eigen-decomposition, against the hand formula | final |

### `review_work/mend1/`

The arithmetic and kernel checks of mend 1 of both stakes (drafts 2, aca0c750 and 2d4233ff): the seen replay point at L = 8, the J = 1/2 shift's interpolants, and whether W3 depends on theta*q alone.

| file | what it is | state |
|---|---|---|
| `review_work/mend1/cells.mjs` | Paper arithmetic for mend 1: keep(q), g_count and X0 from the replayed g at L = 8 (no kernel, no staked point) | final |
| `review_work/mend1/interp12.mjs` | Interpolants of the J = 1/2 shift g(t), t = theta*q, at L = 16, beat 1, from seen points only | final |
| `review_work/mend1/q12a_thetaq.mjs` | Through walkers.mjs as committed: is W3 in the J = 1/2 sector (q12a) a function of theta*q alone at beat 1? positive angles only | final |
| `review_work/mend1/replay_L8.mjs` | The seen replay point N = 2, L = 8, T = 1, theta = pi/24, q = -1/3: E_self, E_1, E_pair and the mean correlations | final |

### `review_work/mend2-tr-tc/`

The arithmetic and kernel checks of mend 2 (drafts 3, 74b4d690 and 5e10d31d): TAGGED-RETURN-1's closed forms, AXIS's ranges, G-TR9 through walkers.mjs, and TRIPLE-CELL-1's G-TC8 plant landing with its output.

| file | what it is | state |
|---|---|---|
| `review_work/mend2-tr-tc/arith_tr.mjs` | TAGGED-RETURN-1 draft 3 arithmetic: closed forms and the replayed seen values (no kernel) | final |
| `review_work/mend2-tr-tc/axis_ranges.mjs` | Ranges of AXIS's cross part X_n for which KEPT holds, from the cells' edges | final |
| `review_work/mend2-tr-tc/gtc8_plant.mjs` | TRIPLE-CELL-1 G-TC8 through walkers.mjs: the plant's landing on the staked start, off every staked point (N = 3, L = 16, 1 beat) | final |
| `review_work/mend2-tr-tc/gtc8_plant.out` | Output of gtc8_plant.mjs: plant landing 8.34e-4 on the free-read clause, start clause landing 0.42265 per walker | final |
| `review_work/mend2-tr-tc/gtr9_walkers.mjs` | G-TR9 through walkers.mjs: one collide() on a held pair against section 6's closed form (N = 2, L = 4, off every staked point) | final |

### `review_work/m2read/`

The arithmetic of the independent read of mend 2; MEND2_READ.md is committed (8cf26d98).

| file | what it is | state |
|---|---|---|
| `review_work/m2read/a.mjs` | Arithmetic of the independent read of mend 2: keep(q) at the four charges, X0 from g(8), four forms of the count | final |

### `amend1_snapshot/`

A text snapshot of the scratch folder work/amend1/ as the inventory found it at 18:10 UTC (copied at 18:42 UTC, every file equal to its inventory hash), with the 17 text files that the workflow added to write/ by 19:16 UTC, copied then by the fix round: `write/bands/` (the bands of RCA-GAUGE-CONE-1's referee algebra on the old and the amended places), `write/gates/` (the prototype's gate, twin and plant hosts on the amended family, and their outputs), `write/hosts/collective_boxes.mjs` (amendment (a)'s host edit), `write/plant2c/fam/20_encounter_simd.wat` (plant P-RD2c's fragment), `write/protocol_amended_family.out` (G-RD12(a) by the protocol on the amended family) and `write/rt_hashes.txt` (the workflow's list of the sha256 of this directory's files at 19:14:55 UTC). The workflow derive-bar-and-amend-family (run wf_58924883-22a) writes there: it derives G-RD12's bar and amends the relational family's pulse places, and it is running; it commits its own products. `bar/` derives G-RD12's bar from counted instruction lines (bar.mjs, count.mjs, wat.mjs, state.mjs, protocol.mjs, pairs.mjs, diag*.mjs, counts.json); `paths/` maps where every path of the family puts its pulses against Lean's beat and builds amendments (a) and (b) (paths.mjs, edits.mjs, build.mjs, lean.mjs, exports.mjs, out/), with the three hosts it edited in `paths/mirror/`; `census/` lists the repository files that name the family's exports; `write/` rebuilds the bar on the amended family, and `write/fam_a/20_encounter_simd.wat` is the amended fragment.

| file | what it is | state |
|---|---|---|
| `amend1_snapshot/bar/bar.mjs` | G-RD12's bar from counted work: builds the control and P-RD12, checks the control against the prototype's pin, counts executed instruction lines statically and on instrumented copies, prints the bar | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/count.mjs` | Static count of executed instruction lines on G-RD12's two call paths | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/counts.json` | bar.mjs's counts and bar (side 24, 20 beats, 300 hops) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/diag.mjs` | Timing diagnostic: every call's time in one fresh process (fd_beat(20), rd_hop(300), interleaved pairs) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/diag2.mjs` | Timing diagnostic 2 of G-RD12's two calls (call order, frames, stack placement) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/diag3.mjs` | Timing diagnostic 3 of G-RD12's two calls (call order, frames, stack placement) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/diag4.mjs` | Timing diagnostic 4 of G-RD12's two calls (call order, frames, stack placement) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/diag5.mjs` | Timing diagnostic 5 of G-RD12's two calls (call order, frames, stack placement) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/diag6.mjs` | Timing diagnostic 6 of G-RD12's two calls (call order, frames, stack placement) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/diag7.mjs` | Timing diagnostic 7 of G-RD12's two calls (call order, frames, stack placement) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/diag8.mjs` | Timing diagnostic 8 of G-RD12's two calls (call order, frames, stack placement) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/pairs.mjs` | Every pair of the protocol printed for one module, to see the warm-up and the spread | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/protocol.mjs` | G-RD12(a) read by a protocol, and the premise that time follows counted lines | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/state.mjs` | SPEC_READER section 8's random state of seed s on side L, and G-RD12's fixture | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/bar/wat.mjs` | Cuts the text of wasm-tools print into functions and straight-line segments and instruments a copy with counters | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/census/all_files.txt` | List of the repository files the amendment can touch (161 lines) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/census/fd_files.txt` | List of repository files that name the family's fd_ exports (26 lines) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/census/rs_files.txt` | List of repository files that name the family's rs_ exports (107 lines) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/paths/build.mjs` | Scratch builder of the relational SIMD family's modules, with text edits | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/paths/edits.mjs` | Text edits for the scratch builds: an event log (INSTR) and the amendments (a) and (b) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/paths/exports.mjs` | Prints the exports of the four committed kernels (relational, contact, walkers, collective) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/paths/lean.mjs` | Lean's beat and strata read from the Lean sources | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/paths/mirror/clusters.mjs` | engine/kernel/clusters.mjs with amendment (a)'s host edit, written by paths.mjs (box min(L, 12t + 2)) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/paths/mirror/collective.mjs` | engine/kernel/collective.mjs with the pulses at r 1 and 2, written by paths.mjs | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/paths/mirror/walkers.mjs` | engine/kernel/walkers.mjs reading rs_hit(1, step + 1) and pinning the amended walkers kernel 40908bcd..., written by paths.mjs | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/paths/out/paths.json` | paths.mjs's results as JSON | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/paths/out/paths.txt` | paths.mjs's printed report | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/paths/paths.mjs` | Where every path of the family and its relatives puts its pulses, against Lean's beat and strata; then amendment (a), fd_hit reading bit h+1, and (b), the pulse before the shift, built and measured | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/write/bands/bands.mjs` | RCA-GAUGE-CONE-1's band host (the referee algebra, 6 x 6, double precision) run on the family's old and amended pulse places: the six bands at the origin and at small momenta along x, y and z, and the middle pair | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/bands/bands.out` | Output of bands.mjs: old against amended bands; at the origin they are equal, at 0.01 along x, y and z they differ by 5.7e-6, 1.4e-6 and 6.6e-6 | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/bands/cuts.mjs` | The six bands at (pi/2, 0, 0) and (pi/2, pi/2, 0), schedule 1, on the old and the amended places (referee algebra) | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/bands/cuts.out` | Output of cuts.mjs: at (pi/2, pi/2, 0) the outer bands stand at 0.002472 on the old places and at 0.132193 on the amended; at (pi/2, 0, 0) the top band moves from pi to pi - pi/144 | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/bands/nodes_check.mjs` | nodes.mjs's three identities in the referee algebra (equal-copy state, schedule 1) on the old and the amended places | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/bands/nodes_check.out` | Output of nodes_check.mjs: the shifted node holds on both (2.2e-16 to 4.4e-16); the zero at (pi/2, pi/2, 0) and the edge at (pi/2, 0, 0) hold on the old places (4.4e-16 at most) and read 1.259e-2 on the amended | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/bar_amended.out` | Its output: G-RD12's bar on the amended family | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/write/bar.mjs` | bar.mjs revised to build the reader on the amended family (fam_a/) | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/write/count.mjs` | count.mjs revised for the amended family | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/write/counts.json` | Counts and bar on the amended family | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/write/fam_a/20_encounter_simd.wat` | The family's encounter fragment with amendment (a) applied | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/write/gates/fdref_amend.mjs` | The tier-reader explorer's hop-level Node reference fdref.mjs of the fd_* field walk with one line changed: fdHit reads bit h + 1 of the mask, the amended places | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/gates/g12.out` | t_reader_amend.mjs --only=G-RD1,G-RD2 on the amended family (relational_a.wasm c6195249), 18:52:29 UTC: both GREEN | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/gates/mkplants.mjs` | Writes plants_amend.mjs from the prototype's plants_reader_proto.mjs: the plants on the amended family, P-RD2 one sub-step late (the old places, in the tier), the new P-RD2c (the family's old places, in the family's fragment), P-RD12 left to amendment 1's protocol | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/gates/plants_amend.mjs` | The prototype plant harness on the amended family, as mkplants.mjs writes it: it builds the control and each plant under gates/build/plants/ and runs t_reader_amend.mjs on each | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/gates/plants_amend.out` | Output of plants_amend.mjs (18:53:40 UTC): the control GREEN on every check (G-RD1 to G-RD11 and G-RD13), every plant caught by its gate | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/gates/t_reader_amend.mjs` | The prototype's gate host t_reader.mjs run on the amended family: it imports fdref_amend.mjs and t_twin_amend.mjs and takes the family's module from the environment variable FAMILY | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/gates/t_twin_amend.mjs` | The prototype's JS twin t_twin.mjs of every rd_ export, importing fdref_amend.mjs | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/hosts/collective_boxes.mjs` | engine/kernel/collective_boxes.mjs with amendment (a)'s host edit: the causal box min(L, 12 t + 2) in place of min(L, 12 t) (one line) | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/plant2c/fam/20_encounter_simd.wat` | Plant P-RD2c's family fragment: fam_a/20_encounter_simd.wat with the family's old pulse places restored at schedule 1; the same bytes as gates/build/plants/P-RD2c/fam/20_encounter_simd.wat | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/protocol_amended_family.out` | Output of protocol.mjs on the amended family (control 15ff7152, P-RD12 ac615ea1), 18:54:23 UTC: the control reads 1.000 (GREEN) and P-RD12 reads 1.686, RED (the plant caught) | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |
| `amend1_snapshot/write/protocol_old_family.out` | protocol.mjs's G-RD12(a) read on the committed family (control f0658d0d, P-RD12 17fd29fa): three fresh processes, nine pairs each, against the bar 1.4507 | snapshot at 2026-12-21 18:10 UTC of in-progress work |
| `amend1_snapshot/write/rt_hashes.txt` | sha256 of the 175 files under conformance/unify/reader_tier/ at HEAD, as the amendment workflow listed them at 19:14:55 UTC (this README and the files banked at 18:42 UTC) | snapshot at 2026-12-21 19:16 UTC of in-progress work (the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products) |

## What was not copied

Every item of the reader tier's part of the scratch folder that the inventory did not class as a record. Paths are relative to the scratch folder `/tmp/claude-0/s/139123152730/scratchpad/`. The session-wide items (the bank tarballs, the tools, the cargo target directories) are listed in `conformance/water_observatory/cube_port/README.md`.

Classes: *in_repo*, the same bytes are committed in the repository (where is named); *derived*, rebuilt by the command given from banked files or from the repository; *in_use_build*, a working tree of a workflow that was running at 18:10 UTC, which commits its own products; *skip_size*, over 1 MB, with what it holds named; *skip_python*, a Python file, which the repository's rule keeps out (Node .mjs and bash serve the hosts); *skip_other*, a backup, an empty directory, a server log or a duplicate, with the reason; *tool*, a downloaded tool.

| scratch item | class | what it is, and why it is not here | sha256, or how to rebuild it, or where it is |
|---|---|---|---|
| `kbuild/rel.wasm` (10,870 bytes) | in_repo | The family kernel built from the committed fragments at the start of the session | sha256 `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd`. committed at engine/kernel/kernel_relational_simd.wasm and docs/ladder/kernel_relational_simd.wasm (same blob at HEAD 53aa0250) |
| `proto/proto.wat` (66,449 bytes) | derived | Joined text of the lead's prototype module | sha256 `166b1be460b2f8ae0a37c40c25f40ea6ea82780cad3cea76f3a8364207b70d10`. rebuild: printf '(module\n'; then engine/kernel/src_relational_simd/00_memory_simd.wat, 20_encounter_simd.wat, 50_marks_simd.wat and 60_reader_proto.wat, each followed by a newline; printf ')\n' (verified: same sha256) |
| `work/amend1/bar/build/` (directory, 1,452,302 bytes) | in_use_build | bar.mjs's build tree: control and P-RD12 fragments, joined, printed and instrumented text and wasm | skipped now: the running workflow commits its products; rebuilt by node bar/bar.mjs; 16 files |
| `work/amend1/bar/build_reader_simd.sh` (3,773 bytes) | derived | Copy of the prototype build script | sha256 `2cc6750e05e4ca13ff37aebb7673b8bea9c4d31826ea4c368250d26bb0290041`. rebuild: cp work/tier-and-stake/build_reader_simd.sh (byte-identical) |
| `work/amend1/bar/kernel.printed.wat` (135,108 bytes) | derived | Printed text of the prototype's pinned kernel | sha256 `7409096b8b1aec4766ba29621a1506f6dbbc066d650cd8f71204263548e4b548`. rebuild: wasm-tools print bar/kernel.wasm; byte-identical to work/tier-and-stake/build/kernel_reader_simd.printed.wat |
| `work/amend1/bar/kernel.wasm` (18,362 bytes) | derived | Copy of the prototype's pinned kernel | sha256 `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a`. rebuild: cp work/tier-and-stake/kernel_reader_simd.wasm (byte-identical, sha256 f0658d0d...) |
| `work/amend1/paths/build/` (directory, 3,502,776 bytes) | in_use_build | paths.mjs's build tree: the family, contact, walkers and reader modules unamended, (a), (b) and instrumented, with the amended fragments frag_*.wat; the repro_* and unamended relational, contact and walkers wasm reproduce the committed kernels | skipped now: the running workflow commits its products; rebuilt by node paths/paths.mjs; 65 files |
| `work/amend1/paths/mirror/collective_spin.mjs` (3,849 bytes) | in_repo | Unedited copy of a repository host in the mirror | sha256 `59304abf2e0ca87d550a291f5c75cb3389d06e0311079fc1f054000f016255e8`. committed at engine/kernel/collective_spin.mjs (same blob at HEAD 53aa0250) |
| `work/amend1/paths/mirror/kernel_collective_simd.wasm` (1,430 bytes) | in_repo | Unedited copy of a repository kernel in the mirror | sha256 `5c09dbb3b1619957961a4ea5439a5c115852f98f960de0141b0e3d492efb4bdd`. committed at engine/kernel/kernel_collective_simd.wasm (same blob at HEAD 53aa0250) |
| `work/amend1/paths/mirror/kernel_walkers_simd.wasm` (15,285 bytes) | in_use_build | The amended walkers kernel (sha256 40908bcd...) placed in the mirror by paths.mjs | sha256 `40908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8`. byte-identical to paths/build/walkers_a.wasm; skipped now: the running workflow commits its products |
| `work/amend1/paths/mirror/pair_depth.mjs` (5,396 bytes) | in_repo | Unedited copy of a repository host in the mirror | sha256 `6af6a5b39724b2d4f807232cf703c133c94a3350c987b4f115d657efce245e9d`. committed at engine/kernel/pair_depth.mjs (same blob at HEAD 53aa0250) |
| `work/amend1/paths/out/run.log` (27,720 bytes) | derived | paths.mjs's run log | sha256 `3de3d9ea3f0d038001a57bf98e58868d73295510c47f6913b4fa9f776f6b78a9`. rebuild: byte-identical to paths/out/paths.txt at the snapshot |
| `work/amend1/write/build/` (directory, 1,452,554 bytes) | in_use_build | write/bar.mjs's build tree on the amended family | skipped now: the running workflow commits its products; rebuilt by node write/bar.mjs; 16 files |
| `work/amend1/write/build_reader_simd.sh` (3,773 bytes) | derived | Copy of the prototype build script | sha256 `2cc6750e05e4ca13ff37aebb7673b8bea9c4d31826ea4c368250d26bb0290041`. rebuild: cp work/tier-and-stake/build_reader_simd.sh (byte-identical) |
| `work/amend1/write/fam_a/00_memory_simd.wat` (7,717 bytes) | in_repo | Unedited copy of the family's memory fragment | sha256 `15c574f77cef339cebb82ede8cb444f9073475d7f8cf33b2ce41d12c5aaa4ae4`. committed at engine/kernel/src_relational_simd/00_memory_simd.wat (same blob at HEAD 53aa0250) |
| `work/amend1/write/fam_a/50_marks_simd.wat` (16,171 bytes) | in_repo | Unedited copy of the family's marks fragment | sha256 `8ec34e43b19e119fedcd29587234b97d96540eebdbb69b4f8182a07ebac3d8cb`. committed at engine/kernel/src_relational_simd/50_marks_simd.wat (same blob at HEAD 53aa0250) |
| `work/amend1/write/gates/build/` (directory, 8,819,787 bytes) | in_use_build | plants_amend.mjs's build tree: the control and the 25 plants, each with its planted fragments (and the family's fragments for P-RD2c), the joined and printed .wat and the .wasm (163 files) | skipped now: the workflow derive-bar-and-amend-family, run wf_58924883-22a, is running and commits its own products; rebuilt by node write/gates/mkplants.mjs and then node write/gates/plants_amend.mjs |
| `work/amend1/write/plant2c/fam/00_memory_simd.wat` (7,717 bytes) | in_repo | Unedited copy of the family's memory fragment in plant P-RD2c's family directory | sha256 `15c574f77cef339cebb82ede8cb444f9073475d7f8cf33b2ce41d12c5aaa4ae4`. committed at engine/kernel/src_relational_simd/00_memory_simd.wat (the same bytes) |
| `work/amend1/write/plant2c/fam/50_marks_simd.wat` (16,171 bytes) | in_repo | Unedited copy of the family's marks fragment in plant P-RD2c's family directory | sha256 `8ec34e43b19e119fedcd29587234b97d96540eebdbb69b4f8182a07ebac3d8cb`. committed at engine/kernel/src_relational_simd/50_marks_simd.wat (the same bytes) |
| `work/amend1/write/plant2c/reader_p2c.wasm` (18,362 bytes) | in_repo | Plant P-RD2c's reader build: the family's fragments are not part of the reader module, so it is the control's bytes | sha256 `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a`. committed at conformance/unify/reader_tier/prototype/kernel_reader_simd.wasm (the same bytes) |
| `work/amend1/write/protocol.mjs` (12,644 bytes) | in_repo | Copy of bar/protocol.mjs, run on the amended family | sha256 `127c7c8957ce240830b2fe4f6b59112867d8f260d39a72d88efaad8cd031a143`. committed at conformance/unify/reader_tier/amend1_snapshot/bar/protocol.mjs (the same bytes) |
| `work/amend1/write/state.mjs` (1,286 bytes) | derived | Copy of bar/state.mjs | sha256 `6bf0134d78071253ac2b18decd072e176352f870518e10e6de69947b79722e51`. rebuild: byte-identical to bar/state.mjs at the snapshot |
| `work/amend1/write/wat.mjs` (4,647 bytes) | derived | Copy of bar/wat.mjs | sha256 `73da406ea5391999d5d9b4510223f0e7f9bc2d039a9bbdb535da395f60d4bcc1`. rebuild: byte-identical to bar/wat.mjs at the snapshot |
| `work/m2read/b.py` (649 bytes) | skip_python | numpy check of the closed form of one contact pulse's keep on a held pair, the companion of a.mjs: H = P_singlet + q A (x) A, U = exp(-i theta H) by eigendecomposition, theta = pi/24, keep = Tr[(sigma_x (x) 1) U (sigma_x (x) 1) U^dagger] / 4 with the partner's spin mixed, at q = -1/3, 0, 1/3 and 2/3 along x, and at q = -1/3 along n and across n. Left out by the repository's rule (no Python enters it); the method and every number it prints are committed in the independent read of mend 2, study/forward/kernel.g9.tagged_return/reviews/MEND2_READ.md line 11 (8cf26d98): 0.9894043786328612, 0.9957224306869051, 0.9969884501201696 and 0.9931928017603238 along x, 0.9957224306869055 along n, 0.9862453526058393 across n. Run again by the fix round, it prints those numbers. | sha256 `3f0eaf345baf29bd7d39fec923bf9010fd241a5f6cbe4321606638c7143b7ae6`. |
| `work/r2review/k/collective_spin.mjs` (3,849 bytes) | in_repo | Byte-identical to engine/kernel/collective_spin.mjs at HEAD. In the repository at engine/kernel/collective_spin.mjs | sha256 `59304abf2e0ca87d550a291f5c75cb3389d06e0311079fc1f054000f016255e8`. Already committed; nothing to copy. |
| `work/r2review/k/kernel_walkers_simd.wasm` (15,279 bytes) | in_repo | Byte-identical to engine/kernel/kernel_walkers_simd.wasm at HEAD. In the repository at engine/kernel/kernel_walkers_simd.wasm | sha256 `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583`. Already committed; nothing to copy. |
| `work/rd-adversary/fam.printed.wat` (70,737 bytes) | derived | Printed text of the committed family kernel | sha256 `c1987e23e5dcc7abc692c1633916e18761d27dc7f0042da161c5793833167ea4`. rebuild: wasm-tools print engine/kernel/kernel_relational_simd.wasm (verified: same sha256) |
| `work/rd-adversary/mybuild/` (directory, 273,911 bytes) | derived | The reviewer's rebuild of its copy (3 files): kernel_reader_simd.wasm reproduces the cited 7d533471... byte for byte; b/ holds its joined and printed text | rebuild: build_reader_simd.sh on the .pre_review fragments; every file is byte-identical to work/tier-and-stake/kernel_reader_simd.wasm.pre_review or build/joined/; 3 files |
| `work/rd-adversary/plants/run/` (directory, 7,454,632 bytes) | derived | Plant tree written by plants/plants_mine.mjs (114 files) | rebuild: node plants/plants_mine.mjs; byte-identical to the pre-review plant tree in proto/build/plants_reader/; 114 files |
| `work/rd-adversary/proto/` (directory, 9,638,548 bytes) | derived | The reviewer's copy of work/tier-and-stake taken for the review (14:22, 193 files and one empty directory) | rebuild: every file outside build/ is byte-identical to a file in work/tier-and-stake (the .pre_review files under their plain names) or in the repository (mirror/); build/kernel_reader_simd.{wat,printed.wat} are the v4 build's joined and printed text and build/joined/ the pre-review build's (both verified), build/plants_reader/ is the pre-review plant tree (plants_reader_proto.mjs.pre_review), build/gates_v5,v6 and plants_v5,v6 are identical to work/tier-and-stake/build/; 193 files |
| `work/rd-adversary/rd.printed.wat` (134,941 bytes) | derived | Printed text of the pre-review reader kernel | sha256 `69847a63c710a233dfa6ba2ca59a395efcdd7bc25702e8db48c7456471dbb8b7`. rebuild: wasm-tools print work/tier-and-stake/kernel_reader_simd.wasm.pre_review; byte-identical to work/tier-and-stake/build/joined/kernel_reader_simd.printed.wat |
| `work/rd-review-apply/final.wat` (135,108 bytes) | derived | Printed text of the answered kernel | sha256 `7409096b8b1aec4766ba29621a1506f6dbbc066d650cd8f71204263548e4b548`. rebuild: wasm-tools print work/tier-and-stake/kernel_reader_simd.wasm; byte-identical to work/tier-and-stake/build/kernel_reader_simd.printed.wat |
| `work/rd-review-apply/runs/` (directory, 18,933 bytes) | derived | Gate and plant logs of the post-review runs (5 files) | rebuild: byte-identical to the logs recorded from work/tier-and-stake/build/: runs/gates_review.txt = gates_review_first.txt, runs/gates_review2.txt = gates_review.txt, runs/gates_final.txt, runs/plants_review.txt, runs/plants_final.txt = the same names; 5 files |
| `work/rev-reader/mybuild/` (directory, 273,911 bytes) | derived | The reviewer's rebuild of its copy (07:50, 3 files): kernel_reader_simd.wasm reproduces the cited 7d533471... byte for byte, build/ holds its joined and printed text | rebuild: build_reader_simd.sh on the .pre_review fragments; every file is byte-identical to work/tier-and-stake/kernel_reader_simd.wasm.pre_review or build/joined/; 3 files |
| `work/rev-reader/proto/` (directory, 9,638,548 bytes) | derived | The reviewer's copy of work/tier-and-stake taken at 07:47 (193 files and one empty directory) | rebuild: byte-identical file for file to work/rd-adversary/proto/ (see there): outside build/ every file has a twin in work/tier-and-stake or the repository; build/ holds the v4 build text, the pre-review build text and plant tree; 193 files |
| `work/tier-and-stake/60_reader_simd.wat` (42,562 bytes) | derived | Top-level working copy of the main fragment | sha256 `772f56fd9a9d6ce5ba904e03fba24b8ff117a5b4dce17ee4c8ff0bcafb0ea42b`. rebuild: cp src_reader_simd/60_reader_simd.wat (byte-identical; the edit programs write both copies) |
| `work/tier-and-stake/60_reader_simd.wat.pre_review` (42,424 bytes) | derived | Top-level copy of the reviewed main fragment | sha256 `b1d3aaaa3197ed3ca5f6858566f8bb4891bcf69f8d0ed0b8f1a7034f810bdb79`. rebuild: cp src_reader_simd/60_reader_simd.wat.pre_review (byte-identical) |
| `work/tier-and-stake/70_reader_marks_simd.wat` (13,645 bytes) | derived | Top-level working copy of the marks fragment | sha256 `555f3e6de0a486fdba7f1dd055f5769255611eb1902466183df2951c7b8044a1`. rebuild: cp src_reader_simd/70_reader_marks_simd.wat (byte-identical) |
| `work/tier-and-stake/70_reader_marks_simd.wat.pre_review` (13,645 bytes) | derived | Top-level copy of the reviewed marks fragment | sha256 `555f3e6de0a486fdba7f1dd055f5769255611eb1902466183df2951c7b8044a1`. rebuild: cp src_reader_simd/70_reader_marks_simd.wat (byte-identical) |
| `work/tier-and-stake/build_reader_simd.sh.pre_review` (3,773 bytes) | derived | Backup of the build script taken before the review | sha256 `2cc6750e05e4ca13ff37aebb7673b8bea9c4d31826ea4c368250d26bb0290041`. rebuild: cp build_reader_simd.sh (byte-identical) |
| `work/tier-and-stake/build/joined/` (directory, 255,549 bytes) | derived | Joined and printed text of the pre-review build (2 files) | rebuild: build_reader_simd.sh on the two src_reader_simd/*.pre_review fragments with READER_BUILD_DIR=build/joined (verified: same sha256); 2 files |
| `work/tier-and-stake/build/kernel_reader_simd.printed.wat` (135,108 bytes) | derived | wasm-tools print of kernel_reader_simd.wasm | sha256 `7409096b8b1aec4766ba29621a1506f6dbbc066d650cd8f71204263548e4b548`. rebuild: wasm-tools print kernel_reader_simd.wasm (verified: same sha256) |
| `work/tier-and-stake/build/kernel_reader_simd.wat` (120,746 bytes) | derived | Joined text of the current build | sha256 `a7729ac94192f4f27dad8f796d16016d410f97d5e66701bf2799558266a35233`. rebuild: written by build_reader_simd.sh with src_reader_simd/ (verified: same sha256) |
| `work/tier-and-stake/build/plants_reader/` (directory, 8,754,241 bytes) | derived | The plant tree of the run in build/plants_final.txt: control and 22 planted copies, each with its fragments, joined and printed text and wasm (160 files) | rebuild: node plants_reader_proto.mjs (writes build/plants_reader/ and prints the plant log); no digest in it is cited; 160 files |
| `work/tier-and-stake/kernel_reader_simd.v1.wasm` (17,782 bytes) | derived | Intermediate prototype build v1 (17,782 bytes); its digest is cited nowhere | sha256 `432e52638599f990211a3531057f203733546f09bbc36319b9c446a1f6e3d2f5`. rebuild: with 60_reader_simd.wat.v1 and 70_reader_marks_simd.wat.v1 copied into a directory D as 60_reader_simd.wat and 70_reader_marks_simd.wat, bash build_reader_simd.sh <worktree>/engine/kernel/src_relational_simd D out.wasm, wasm-tools 1.264.0 (verified here: same sha256) |
| `work/tier-and-stake/kernel_reader_simd.v4.wasm` (18,360 bytes) | derived | Intermediate prototype build v4 (18,360 bytes); its digest is cited nowhere | sha256 `0659ae21efd6dec907feb7eb2fc29dc97415fcd6c60249980d259180071c93db`. rebuild: with src_reader_simd/60_reader_simd.wat.pre_review and 70_reader_marks_simd.wat.v4 copied into a directory D as 60_reader_simd.wat and 70_reader_marks_simd.wat, bash build_reader_simd.sh <worktree>/engine/kernel/src_relational_simd D out.wasm, wasm-tools 1.264.0 (verified here: same sha256) |
| `work/tier-and-stake/kernel_reader_simd.v5.wasm` (18,355 bytes) | derived | Intermediate prototype build v5 (18,355 bytes); its digest is cited nowhere | sha256 `0fa7703586266e05de09e57044a67d330e36ef6fbfe869ac374dcce42cd09250`. rebuild: with src_reader_simd/60_reader_simd.wat.pre_review and 70_reader_marks_simd.wat.v5 copied into a directory D as 60_reader_simd.wat and 70_reader_marks_simd.wat, bash build_reader_simd.sh <worktree>/engine/kernel/src_relational_simd D out.wasm, wasm-tools 1.264.0 (verified here: same sha256) |
| `work/tier-and-stake/mirror/conformance/gravity/MISFITS.md` (91,022 bytes) | in_repo | Copy of a cited repository file, made so the design text's paths resolve in scratch | sha256 `887e4bd611958764e375fa6dd309d6982244d634d2cbba788780ffdfe231ab45`. committed at conformance/gravity/MISFITS.md (same blob at HEAD 53aa0250) |
| `work/tier-and-stake/mirror/conformance/unify/RCA_CAUSAL_RESULTS.md` (5,917 bytes) | in_repo | Copy of a cited repository file, made so the design text's paths resolve in scratch | sha256 `11a21c2bc7400121523a4d50747cfb9d5901e505448ca759fcf558bb34540481`. committed at conformance/unify/RCA_CAUSAL_RESULTS.md (same blob at HEAD 53aa0250) |
| `work/tier-and-stake/mirror/conformance/unify/RCA_KERNEL_BRIDGES.md` (5,991 bytes) | in_repo | Copy of a cited repository file, made so the design text's paths resolve in scratch | sha256 `0bc7938df3650453dd2b7acca95a1b063989e5c562e84b664889ccef38c304bd`. committed at conformance/unify/RCA_KERNEL_BRIDGES.md (same blob at HEAD 53aa0250) |
| `work/tier-and-stake/mirror/conformance/unify/RCA_N_WALKER_CHECK.md` (946 bytes) | in_repo | Copy of a cited repository file, made so the design text's paths resolve in scratch | sha256 `3db62e9d372a89030104cadb1e9698140ea27732a7d89f103c02bff77e68e3e7`. committed at conformance/unify/RCA_N_WALKER_CHECK.md (same blob at HEAD 53aa0250) |
| `work/tier-and-stake/mirror/conformance/unify/reader_explore/` (directory, 152,389 bytes) | derived | Copies of the six explorers' scratch REPORT.md files (collective-kubo, kinetic, read-walk, shear-exact, tier-reader, triple-cell) | rebuild: each is byte-identical to scratchpad/explore/<name>/REPORT.md; banked in commit e7a1ef73 at conformance/unify/reader_explore/<name>/REPORT.md with only the scratch directory paths rewritten to repository paths; 6 files |
| `work/tier-and-stake/mirror/engine/kernel/` (directory, 0 bytes) | skip_other | Empty directory | no files; 0 files |
| `work/tier-and-stake/mirror/lean/CIRISHolon/` (directory, 654,461 bytes) | in_repo | Copies of seven cited Lean files (ContactDensity, LocalState, LocalStateWords, ReadStack, RelationalEndToEnd, StraightLine, WalkCPT) | each committed at lean/CIRISHolon/<same name> (same blobs at HEAD 53aa0250); 7 files |
| `work/tier-and-stake/src_reader_simd/70_reader_marks_simd.wat.pre_review` (13,645 bytes) | derived | Backup of the marks fragment taken before the review | sha256 `555f3e6de0a486fdba7f1dd055f5769255611eb1902466183df2951c7b8044a1`. rebuild: cp src_reader_simd/70_reader_marks_simd.wat (byte-identical: the review changed no byte of this fragment) |

### Written after the inventory

The files that the workflow derive-bar-and-amend-family (run wf_58924883-22a) wrote in work/amend1/write/ after the inventory of 18:10 UTC were found at 19:01 UTC and classed by the fix round at 19:16 UTC: its text records are banked in `amend1_snapshot/write/` (rows above, under `amend1_snapshot/`), and the rest has its row in the table above. The workflow is running; what it writes after 19:16 UTC is its own to commit.
