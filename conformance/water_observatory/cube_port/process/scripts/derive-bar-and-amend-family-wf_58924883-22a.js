export const meta = {
  name: 'derive-bar-and-amend-family',
  description: 'The lead ruled "Derive and amend": derive G-RD12 bar from counted operations, and amend the relational SIMD family so fd_beat pulses at Lean strata; amendment committed alone, code, reruns of every read made on the old schedule, independent check, report',
  phases: [
    { title: 'Scope', detail: 'every pulse path and its positions against Lean; every record made on an off path; the bar from counts' },
    { title: 'Amend', detail: 'write the amendment, one adversarial review, fixes in one pass, committed alone before code' },
    { title: 'Code', detail: 'the family change, rebuilt modules, the prototype re-pinned, its gates and plants' },
    { title: 'Rerun', detail: 'each read made on the old schedule, made again on the amended family, banked beside the old' },
    { title: 'Check', detail: 'an independent check of the amendment, the code and the reruns' },
    { title: 'Report', detail: 'numbers before and after; exact proposed text for any root document' },
  ],
}

const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel'
const SCR = '/tmp/claude-0/s/139123152730/scratchpad'
const PROTO = SCR + '/work/tier-and-stake'
const COMMON = `
Worktree: ${WT} (branch worktree-water-cube-relational-kernel). Read CLAUDE.md at the worktree root first ("How a campaign runs" steps 4 and 7, "Kernel and referee", "Writing"). Do not push. Never use git stash. Three other workflows work in this worktree now: one builds the kernel's S5a tier (engine/kernel/src/, engine/kernel/SPEC_S5.md, engine/crates/holon-kernel-ref/, gate5/plants5), one mends the stakes TAGGED-RETURN-1 and TRIPLE-CELL-1 (conformance/unify/TAGGED_RETURN1_STAKE.md, TRIPLE_CELL1_STAKE.md, study/forward/kernel.g9.tagged_return/, study/forward/kernel.c148.triple_cell/), one designs the cube page and drafts a viscosity stake (scratch, and a new stake file it commits). Never touch their files; run git add only on files your brief names. Use absolute paths. Scratch: ${SCR}/work/amend1/ (make your own subdirectory). Node v22; wasm-tools at ${SCR}/bin (export PATH=${SCR}/bin:$PATH). No Python in the repository. Run heavy jobs under nice -n 19, one at a time; read the load average (uptime) before any timing and print it with the timing.
THE RULING. With SPEC_READER's freeze (commit 9c0d833d) two questions were put to the research lead: (1) G-RD12's bar of 1.24 is placed, not derived (the geometric middle of 1 and the plant P-RD12's lowest ratio 1.537; SPEC_READER_REVIEW.md, N7); (2) the family's fd_beat pulses one sub-step after Lean's strata (SPEC_READER_REVIEW.md, F7). The research lead's word, 2026-12-21: "Derive and amend". So: (1) derive G-RD12's bar; (2) amend the family so its pulses fall where Lean's strata are.
THE FACTS. engine/kernel/src_relational_simd/00_memory_simd.wat:24-25: MASK_A = 0x4a52 (bits 1, 4, 6, 9, 11, 14), MASK_B = 0x318c (bits 2, 3, 7, 8, 12, 13). In 20_encounter_simd.wat, fd_beat runs hops h = 0 to 14: it shifts hop h, then pulses if fd_hit(h) reads bit h of the schedule's mask, so the pulse falls after h + 1 sub-steps; fd_beat_inv mirrors it; fd_hit with SCHEDULE 2 always pulses. The legacy ABI rs_hit(pair, h) (20_encounter_simd.wat:5-15) reads the same masks. Lean, lean/CIRISHolon/RelationalEndToEnd.lean: pairA = [1, 4], pairB = [2, 3], schedule, six_pulse_geometry ([1, 4, 6, 9, 11, 14] and [2, 3, 7, 8, 12, 13]), interior_strata and interior_exhaustive, read on CubeWalk.pos n, "where the forward piece is after the first n sub-steps of the beat", and CubeWalk.oddCount (0 a corner, 1 an edge middle, 2 a face middle): pairA's places are the edge middles, pairB's the face middles. So, under fd_beat as built, schedule 0 pulses at places 2 and 5 of each frame (a face middle and the far corner) and schedule 1 at places 3 and 4 (a face middle and an edge middle). CLAUDE.md's "Relational closure" paragraph states the strata as Lean has them (PAIR_A edge middles, hops 1 and 4; PAIR_B face middles, hops 2 and 3). The reader tier's contract, engine/kernel/SPEC_READER.md (FROZEN 2026-12-21), states the frame places and the two schedules in section 3.2, pins fd_beat on bits in G-RD2, has plant P-RD2 "the schedule one sub-step early", states the family's two operations in Appendix R "as part of this contract", and has G-RD12 with P-RD12. Its review and answers: engine/kernel/SPEC_READER_REVIEW.md. The reader tier's prototype (outside the repository; the tier's fragments are not yet in the repository) is ${PROTO}: 60_reader_simd.wat, 70_reader_marks_simd.wat, build_reader_simd.sh, t_reader.mjs (the gates), plants_reader_proto.mjs, t_twin.mjs, build/gates_final.txt, build/plants_final.txt; its kernel's sha256 is f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a, and a copy is at docs/holon-draw/kernel_reader_simd.wasm (untracked).
Writing: plain statements, every number with its regime, no hedge words. A record made on the old schedule stays as the record of that schedule; misses live in git history and the conformance records.`

phase('Scope')
const PATHS_SCHEMA = {
  type: 'object',
  properties: {
    paths: { type: 'array', items: { type: 'object', properties: {
      name: { type: 'string' }, file_lines: { type: 'string' }, places_per_frame: { type: 'string' }, matches_lean: { type: 'boolean' }, evidence: { type: 'string' } },
      required: ['name', 'file_lines', 'places_per_frame', 'matches_lean', 'evidence'] } },
    minimal_change: { type: 'string' },
    modules_affected: { type: 'array', items: { type: 'string' } },
    pages_affected: { type: 'array', items: { type: 'string' } },
    script_path: { type: 'string' },
    summary: { type: 'string' },
  },
  required: ['paths', 'minimal_change', 'modules_affected', 'pages_affected', 'script_path', 'summary'],
}
const RECORDS_SCHEMA = {
  type: 'object',
  properties: {
    records: { type: 'array', items: { type: 'object', properties: {
      path: { type: 'string' }, path_used: { type: 'string' }, on_old_schedule: { type: 'boolean' }, numbers: { type: 'string' }, cited_in: { type: 'string' }, rerun_owed: { type: 'boolean' }, how_to_rerun: { type: 'string' } },
      required: ['path', 'path_used', 'on_old_schedule', 'numbers', 'cited_in', 'rerun_owed', 'how_to_rerun'] } },
    rerun_groups: { type: 'array', items: { type: 'object', properties: {
      name: { type: 'string' }, records: { type: 'array', items: { type: 'string' } }, brief: { type: 'string' } },
      required: ['name', 'records', 'brief'] } },
    root_documents_touched: { type: 'array', items: { type: 'string' } },
    summary: { type: 'string' },
  },
  required: ['records', 'rerun_groups', 'root_documents_touched', 'summary'],
}
const BAR_SCHEMA = {
  type: 'object',
  properties: {
    derivation: { type: 'string' },
    control_ratio_derived: { type: 'number' },
    plant_ratio_derived: { type: 'number' },
    bar: { type: 'number' },
    protocol: { type: 'string' },
    already_seen: { type: 'string' },
    script_path: { type: 'string' },
    summary: { type: 'string' },
  },
  required: ['derivation', 'control_ratio_derived', 'plant_ratio_derived', 'bar', 'protocol', 'already_seen', 'script_path', 'summary'],
}

const [paths, records, bar] = await parallel([
  () => agent(`${COMMON}

Task: find every path in the relational SIMD family and its relatives that applies an encounter by a hop schedule, and decide for each where its pulses fall, against Lean. Search engine/kernel/src_relational_simd/ (every function that reads MASK_A, MASK_B, SCHEDULE, fd_hit, rs_hit, rs_completed or a hop index), engine/kernel/build_relational_simd.sh and what it builds (kernel_relational_simd.wasm and any other module built from these fragments), engine/kernel/walkers.mjs, engine/kernel/collective.mjs, any contact module, the reader prototype's rd_hop and rd_unhop in ${PROTO}/60_reader_simd.wat, and every page or host that loads one of these modules (docs/ladder/live_simd.html, docs/ladder/smoke.mjs, docs/water-cube/, docs/holon-draw/, others you find by grep).
For each path, compute the places of its pulses directly: write a Node script in ${SCR}/work/amend1/paths/ that, from the family's hop codes (call the module's exports or read $hopcode's table) and from Lean's beat (lean/CIRISHolon/StraightLine.lean's beat list and CubeWalk.pos), lists for every pulse the number of sub-steps taken before it and the oddCount of that place, and compares with schedule pairA and pairB. Run it and keep its output. Give each path's places per frame, whether they match Lean's strata, and the evidence.
Then state the minimal change to the family that puts fd_beat's and fd_beat_inv's pulses on Lean's places and keeps exact reversibility (for example: fd_hit reads bit h + 1, or the pulse moves before the shift of hop h with the masks as they are; say which, and what SCHEDULE 2 then means), and whether rs_hit's users need any change. List the modules and pages the change reaches. Change no file in the repository. Return the schema.`, { label: 'pulse paths', phase: 'Scope', schema: PATHS_SCHEMA }),
  () => agent(`${COMMON}

Task: list every record in the repository made on the family's fd_* field walk (or on any path that pulses after h + 1 sub-steps), and what each one's numbers feed. Search conformance/ (grep for fd_beat, fd_init, fd_beat_inv, fd_scene, kernel_relational_simd, kernel_walkers_simd, kernel_collective_simd, rs_hit, MASK_A), study/forward/, docs/, papers/, and the root documents (CLAUDE.md, STEELMAN.md, CAMPAIGNS.md, GANTT.md, README.md, STANCE.md, papers/*.md, END_TO_END*.md). For each record: which path it ran (fd_* or the legacy rs_* trajectory ABI or another instrument), whether that path pulses on the old places (decide from the code it ran, not from its prose), the numbers it holds, where those numbers are cited (root documents especially: CLAUDE.md's "Relational closure" paragraph and its 141x gap lift on 48^3 from conformance/unify/ASTRA_SCREEN1_RESULTS_2026-12-15.md; STEELMAN.md; papers/IV.md), whether a rerun on the amended family is owed (a number cited in a root document, a stake, the reader tier's gates, or a page), and how to rerun it (its own script and command). Include the six reader explorers banked at e7a1ef73 (conformance/unify/reader_explore/: tier-reader, kinetic, shear-exact, collective-kubo, triple-cell, read-walk), the two stakes in mend (their replays and forecasts), the reader tier's gates (G-RD2 pins fd_beat on bits), and docs/ladder/live_simd.html if it draws from fd_*.
Group the owed reruns into at most six groups that one agent each can rerun with the records' own scripts (a group brief: the records, the scripts, the commands, where the new outputs go: beside the old, as new files named for the amendment, never overwriting a banked record). Change no file in the repository. Return the schema.`, { label: 'records on the old schedule', phase: 'Scope', schema: RECORDS_SCHEMA }),
  () => agent(`${COMMON}

Task: derive G-RD12's bar. Read SPEC_READER.md's G-RD12 and P-RD12 (the race: one call rd_hop(300) against one call fd_beat(20), its side and its repetitions as stated), SPEC_READER_REVIEW.md's N7 and its answer, the prototype's 60_reader_simd.wat (rd_hop) and the family's 20_encounter_simd.wat ($shift, $fd_encounter, fd_beat, $hopcode, the loops), and the plant P-RD12 in ${PROTO}/plants_reader_proto.mjs (what work it adds: the reviewer reads it as thirty more pulses a beat on top of six).
Derive, from counted operations, (a) the ratio the control should read: rd_hop's work per beat over fd_beat's, from the executed instructions of each call path at the stated side (count them statically from the WAT, per site and per call, and confirm the static count with an instrumented count: a copy of the module with a counter incremented in each loop body, built in your scratch directory, never in the repository); (b) the ratio the plant should read, from the work it adds; (c) the bar between them, with the rule that places it (for example the geometric middle of the two derived ratios, which gives the control and the plant equal margin in the logarithm) stated as part of the derivation; (d) a measuring protocol that makes the read stable on a shared machine (for example the median of an odd number of interleaved repetitions, the load average printed), derived from the spread the record already shows. Check the derivation against what was already seen: the control read 1.079 and 1.013 in the review, then 1.950 (RED, under load), 0.925, 1.178, 1.074, 1.035, 0.951; the plant 1.590, 2.334, 1.739. Time does not equal counted work: state the premise (the time per counted operation alike on both paths, f64x2 loops over the same sites) and check it with a measured time per operation for each path under the protocol. Write a Node script that prints the counts, the ratios and the bar, in ${SCR}/work/amend1/bar/. The amendment that follows will use the bar you derive; give it as a number and as the formula. Change no file in the repository. Return the schema.`, { label: 'G-RD12 bar from counts', phase: 'Scope', schema: BAR_SCHEMA }),
])
log(`paths: ${paths ? paths.summary.slice(0, 200) : 'none'}`)
log(`records: ${records ? records.summary.slice(0, 200) : 'none'}`)
log(`bar: ${bar ? bar.bar + ' | ' + bar.summary.slice(0, 160) : 'none'}`)
if (!paths || !records || !bar) { return { error: 'a scope agent returned nothing', paths, records, bar } }

phase('Amend')
const amendDraft = await agent(`${COMMON}

Write the amendment that carries the research lead's two rulings, before any code changes. Inputs (read all):
- The pulse paths: ${JSON.stringify(paths).slice(0, 9000)}
- The records on the old schedule: ${JSON.stringify(records).slice(0, 12000)}
- The bar: ${JSON.stringify(bar).slice(0, 6000)}
Find the house form for an amendment to a frozen kernel contract (engine/kernel/SPEC_B2X_AMEND1.md, SPEC_CELL_ON_AMEND1.md, SPEC_HAND1_DRIVE_AMEND1.md, KBENCH1_AMEND1.md and SPEC_S5.md's "Amendment 1" are precedents) and for a change to a module family without a SPEC of its own (GANTT.md A14; conformance/unify/ASTRA_RELATIONAL_SIMD_WAT_2026-12-15.md is the family's build record). Write engine/kernel/SPEC_READER_AMEND1.md (or the name the precedents give), stating: the two rulings with their date and the research lead's words; (1) G-RD12's bar, derived, with the derivation in full (counts, ratios, the rule placing the bar, the protocol), replacing 1.24, and what was already seen (every control and plant ratio read so far); (2) the family's pulse places moved to Lean's strata: the code change in exact words (the operation, the function, the line), what SCHEDULE 2 means after it, section 3.2's table restated, G-RD2's pins re-made on the amended family, P-RD2 replaced by a plant that restores the old places (one sub-step late), every other gate whose pinned numbers move and how they are re-pinned, what was already seen (the gates and plants run on the old places; the six explorers; the stakes' replays); (3) the records made on the old schedule, listed with their paths, each standing as the record of the old schedule, and the reruns owed, by group, before any stake that reads fd_* freezes and before the tier's fragments enter the repository. If a number cited in a root document moves, the amendment names the run that will decide it and says the root document is changed only on the research lead's word. Plain statements, every number with its regime. Write the file; do not commit. Return the path and a one-paragraph summary.`, { label: 'amendment draft', phase: 'Amend' })

const amendReview = await agent(`${COMMON}

One adversarial review of a draft amendment, before it is committed. The draft is engine/kernel/SPEC_READER_AMEND1.md (or the path named here: ${String(amendDraft).slice(0, 400)}). Read it against SPEC_READER.md, SPEC_READER_REVIEW.md, the family's WAT, Lean's RelationalEndToEnd.lean and CubeWalk.lean, and the records it lists. Check: the code change puts every pulse on Lean's places and keeps fd_beat_inv the exact inverse (check by reasoning and by running a copy of the family in your scratch directory with the change applied: the places by oddCount, and fd_beat then fd_beat_inv returning the start within the family's recorded 2.26e-16 on a random state at L = 8 and 12); the derived bar follows from its counts (recount at least the hop and the pulse); nothing is a bar widened by hand; no record is relabelled or erased; every root-document number is left to the research lead's word. Change no file in the repository. Write your review to ${SCR}/review/amend1_review.txt and return it: a verdict line (FIX-THEN-COMMIT or REDRAFT), then numbered items with evidence.`, { label: 'amendment review', phase: 'Amend' })

const amendCommit = await agent(`${COMMON}

Apply one review to the amendment and commit it alone. The draft is engine/kernel/SPEC_READER_AMEND1.md (or as named: ${String(amendDraft).slice(0, 300)}). The review (also at ${SCR}/review/amend1_review.txt):
---
${amendReview || '(the review returned nothing: apply none and say so)'}
---
Apply every item you find correct, in one pass, and add at the end of the amendment a short section "The review" with one line per item (applied, or not and why). If the review says REDRAFT and you agree, redraft before committing. Then commit the amendment file alone, before any code:
cd ${WT} && git add -- <the amendment file> && git commit --only -m "<SPEC_READER Amendment 1, before any fragment of the tier is in the repository: G-RD12's bar derived; the family's pulses moved to Lean's strata (the research lead's rulings of 2026-12-21)>

<two or three plain sentences: the bar and its formula; the code change; the reruns owed>

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RmimP6QAd5N6GNfsPMCay7" -- <the amendment file>
If git reports an index lock, wait 20 seconds and retry, up to five times. Return the commit hash and the amendment's final statement of the code change and the bar.`, { label: 'amendment fix+commit', phase: 'Amend' })
log('amendment: ' + String(amendCommit).slice(0, 300))

phase('Code')
const CODE_SCHEMA = {
  type: 'object',
  properties: {
    files_changed: { type: 'array', items: { type: 'string' } },
    family_sha256_before_after: { type: 'string' },
    reversibility: { type: 'string' },
    places_check: { type: 'string' },
    prototype_sha256_after: { type: 'string' },
    gates: { type: 'string' },
    plants: { type: 'string' },
    smokes: { type: 'string' },
    summary: { type: 'string' },
  },
  required: ['files_changed', 'family_sha256_before_after', 'reversibility', 'places_check', 'prototype_sha256_after', 'gates', 'plants', 'smokes', 'summary'],
}
const code = await agent(`${COMMON}

Make the code change the committed amendment states, and nothing else. The amendment was committed as: ${String(amendCommit).slice(0, 1500)}. Read it in the repository first (engine/kernel/SPEC_READER_AMEND1.md or as named).
1. The family: change engine/kernel/src_relational_simd/ exactly as the amendment says; rebuild every module built from those fragments with engine/kernel/build_relational_simd.sh (and any other build the pulse-paths agent named: ${JSON.stringify(paths.modules_affected)}); record each module's sha256 and size before and after. Check the places with the pulse-paths script (${paths.script_path}) on the rebuilt module: every pulse on Lean's places. Check reversibility: fd_beat(n) then fd_beat_inv(n) on random states at L = 8, 12 and 24, every schedule, report the largest difference against the family's recorded 2.26e-16.
2. Every served copy of a family module and every page or smoke that loads one (${JSON.stringify(paths.pages_affected)}): update the copies only where the repository already serves a copy; run each smoke (docs/ladder/smoke.mjs, node docs/ladder/end_smoke.mjs from engine/ as CLAUDE.md's pre-merge list has it, and any other) and report each result; if a smoke pins a number that moves, report the old and new numbers and do not edit the pin unless the amendment says how it is re-pinned.
3. The reader tier's prototype in ${PROTO} (outside the repository): make the same change to rd_hop and rd_unhop (and anything else the amendment names), re-pin G-RD2 and every gate the amendment says moves, replace P-RD2 by the amendment's plant, put G-RD12's derived bar and protocol in, rebuild, and run the gates (t_reader.mjs) and the plants (plants_reader_proto.mjs) in full; keep the outputs in ${PROTO}/build/amend1_gates.txt and amend1_plants.txt; copy the rebuilt prototype kernel to ${WT}/docs/holon-draw/kernel_reader_simd.wasm (untracked) and report its sha256.
Do not commit. Do not touch any file outside the family's fragments, the family's built modules and their served copies, and the prototype directory. Return the schema.`, { label: 'code change', phase: 'Code', schema: CODE_SCHEMA })
log(`code: ${code ? code.summary.slice(0, 300) : 'none'}`)

phase('Rerun')
const groups = (records.rerun_groups || []).slice(0, 6)
if ((records.rerun_groups || []).length > 6) log(`rerun groups capped at 6 of ${records.rerun_groups.length}; the rest are listed in the report as owed`)
const RERUN_SCHEMA = {
  type: 'object',
  properties: {
    group: { type: 'string' },
    outputs: { type: 'array', items: { type: 'string' } },
    before_after: { type: 'array', items: { type: 'object', properties: { quantity: { type: 'string' }, before: { type: 'string' }, after: { type: 'string' }, regime: { type: 'string' } }, required: ['quantity', 'before', 'after', 'regime'] } },
    notes: { type: 'string' },
  },
  required: ['group', 'outputs', 'before_after', 'notes'],
}
const reruns = await pipeline(groups, (g) => agent(`${COMMON}

Rerun one group of reads made on the old schedule, on the amended family (the committed amendment: ${String(amendCommit).slice(0, 600)}; the code change: ${code ? code.summary.slice(0, 1200) : 'see git status'}). The group: ${JSON.stringify(g)}.
Use each record's own script and command, against the rebuilt family modules. Write the new outputs beside the old ones, as new files named for the amendment (for example REPORT_AMEND1.md and the raw outputs with an _amend1 suffix), never overwriting a banked record. Lead each new report with the amendment it was made under and its numbers before and after, each with its regime. If a script hard-codes the old places or a pinned number, run it as it is and say what the hard-coded number now reads; do not edit banked scripts (copy one to the new files if it must change, and say why). Run under nice -n 19. Do not commit. Return the schema.`, { label: `rerun: ${g.name}`, phase: 'Rerun', schema: RERUN_SCHEMA }))

phase('Check')
const check = await agent(`${COMMON}

You check this amendment's work independently. You did not do it. The amendment as committed: ${String(amendCommit).slice(0, 1500)}. The code report: ${JSON.stringify(code).slice(0, 4000)}. The reruns: ${JSON.stringify(reruns).slice(0, 12000)}.
Check: (1) git log shows the amendment committed alone and before any code change (git status: the code change uncommitted); (2) the family's diff is exactly the amendment's change, nothing else (git diff); (3) rebuild the family from a clean build directory and confirm the sha256s; (4) the places by oddCount on the rebuilt module, and reversibility at L = 8, 12, 24; (5) rerun two of the reruns' headline numbers yourself and compare; (6) the prototype's gates and plants outputs: every gate green with the amendment's pins and bar, every plant caught, P-RD2's replacement caught by G-RD2; (7) no banked record overwritten, no root document edited, nothing committed that the amendment did not name. Write ${SCR}/review/amend1_check.txt. Return a verdict line (STANDS, FIX or FAILS), then numbered items with evidence.`, { label: 'independent check', phase: 'Check' })

phase('Report')
const report = await agent(`${COMMON}

Write the report of this amendment for the research lead, to ${SCR}/design/amend1-report.md, and return it. Lead with the result and its numbers in one or two sentences. Then: the bar (number and formula); the code change; every pulse path and its places before and after; every record on the old schedule with its numbers before and after and the reruns not made (named as owed); the prototype's gates and plants after; the check's verdict and items. Last, for every root-document line that cites a number that moved (CLAUDE.md, STEELMAN.md, papers/, CAMPAIGNS.md, GANTT.md), the exact current text and the exact proposed text, marked as a proposal for the research lead's word. Inputs: amendment ${String(amendCommit).slice(0, 1500)}; paths ${JSON.stringify(paths).slice(0, 4000)}; records ${JSON.stringify(records).slice(0, 8000)}; bar ${JSON.stringify(bar).slice(0, 3000)}; code ${JSON.stringify(code).slice(0, 4000)}; reruns ${JSON.stringify(reruns).slice(0, 10000)}; check ${String(check).slice(0, 5000)}. Do not edit any repository file.`, { label: 'report', phase: 'Report' })

return { paths, records, bar, amendCommit, code, reruns, check, report }
