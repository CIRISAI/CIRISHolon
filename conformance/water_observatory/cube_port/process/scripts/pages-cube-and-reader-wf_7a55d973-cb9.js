export const meta = {
  name: 'pages-cube-and-reader',
  description: 'Build the water cube on the reader kernel and the reader world model (kit, then page), each reviewed adversarially and fixed once',
  phases: [{ title: 'Build', detail: 'cube page; reader kit then reader page' }, { title: 'Review', detail: 'one fresh adversarial review per page' }, { title: 'Fix', detail: 'one pass per page' }],
}
const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel'
const S = '/tmp/claude-0/s/139123152730/scratchpad'
const D = S + '/design'
const COMMON = `
Where you work. The repository worktree is ${WT} (branch worktree-water-cube-relational-kernel). Use absolute paths; never cd to the main checkout. Read ${WT}/CLAUDE.md first and follow it: "Writing", "The maximal", "How to hold the line" (a public page starts with the walk in simple English: cells, frames, one cell per frame, three frames to a beat) and "Kernel and referee".
Git: read-only for you (status, diff, log, show). Never add, commit, stash, checkout, reset, clean or push. Other agents are working in this worktree at the same time (engine/kernel/, conformance/unify/, study/): touch only the files your task names.
Scratch for anything temporary: ${S}/work/pages/<a directory of your own>. Never write a scratch path into a file you leave in the repository.
Machine: 4 cores shared with other agents. Every Node run under nice -n 19, one at a time. Node v22. No Python scripts in the repository (Node .mjs only).

The kernel. Both pages run one WebAssembly binary: the reader tier of the relational SIMD family. Its served copy is ${WT}/docs/holon-draw/kernel_reader_simd.wasm (18,362 bytes, sha256 7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9, 0 imports, 59 exports: the family's 42 rs_ and fd_ unchanged, then 17 rd_; 549 fixed pages). It is the tier's prototype, standing in until the tier ships; never change its bytes. Its contract, with every export, offset and record layout: ${WT}/engine/kernel/SPEC_READER.md (a draft under review by another agent: names and offsets are binding as written there). The prototype's source, to read where the contract is terse: ${S}/work/tier-and-stake/src_reader_simd/60_reader_simd.wat and 70_reader_marks_simd.wat; the family's fragments: ${WT}/engine/kernel/src_relational_simd/*.wat. How each ask of the two page designs maps onto this ABI: ${D}/tier-and-stake.md lines 55 to 78 (section 0.3). The drawer and the mark loader the pages use unchanged: ${WT}/docs/holon-draw/draw.js and kernel.js (read their header comments: the 52-byte record and what each byte means). Pin the kernel in your host module by one constant { file, sha256, size }; the pin moves to the shipped tier's bytes later in one step.

Rulings of the research lead's session that override the designs where they differ:
1. One served copy of the kernel, docs/holon-draw/kernel_reader_simd.wasm, fetched by both pages; no copy under docs/water-cube/ or docs/reader/.
2. The scene writer in the kernel is rd_marks(cap, j, what, scale), one tier a call, heaviest first (contract section 6). The mixed-tier allocator both designs ask for (world-model.md A.2 steps 1 to 5, its K6) is host code in docs/holon-draw/reader.mjs over the kernel's view records (rd_view, rd_view_ptr(j), the 192-byte record), appending records through the family's rs_put52 and rs_marks_end. Its move into the kernel as rd_scene (a fragment 80_reader_scene_simd.wat) is owed by an amendment of the contract; say so once in that module's head comment. The water cube keeps its own docs/water-cube/cube.mjs and uses the kernel's own writer: count-only calls rd_marks(0, j, what, scale) and the header's lit count to choose the tier, then rd_marks(cap, j, what, scale), then the box's twelve lines through rs_put52 and rs_marks_end.
3. Every other ask goes by the table of tier-and-stake.md section 0.3 (the read is rd_read called by the host's loop; the mirror is host lines over the field bytes plus fd_set_twist with the angles negated; the drive is rd_shift hop by hop from rd_hopcode; the phase is the i32 at header +68).
4. Do not touch: docs/index.html, docs/sitemap.xml, .github/workflows/pages.yml, engine/ci-gates.sh, every root document (README.md, STANCE.md, STEELMAN.md, CAMPAIGNS.md, GANTT.md, PROCESS.md, CLAUDE.md), standard/, conformance/, engine/, study/, lean/, papers/, docs/holon-draw/fluid3d.js (it stays), docs/holon-draw/draw.js and kernel.js, docs/ladder/. The six walk.* declarations and conformance/reader/READER_CUTS.md of the world-model design are not written (a new family of declarations is the research lead's): the page and its gate must not need them. Text you would put in any of these files goes into your proposals file in scratch instead.
5. No live many-walker panel: the walker kernels import a shared memory, and campaign 148's reads are staked runs whose stakes are not frozen. Name them only as runs owed, by campaign number.
6. A measured number appears only from a repository record, marked data-src and data-find so the gate finds the string in that file.
7. Titles and directories as the designs give them: the cube "CIRISHolon · The water cube, on the kernel" in docs/water-cube/; the reader "One walk, as its reader sees it" in docs/reader/. Both are the research lead's to change.

Browser checks. Serve ${WT}/docs with a small Node static server you write in your scratch directory, bound to 127.0.0.1 on the port your task names (correct MIME types for .mjs, .js and .wasm); stop it by its PID when you finish. Drive Chromium through Playwright: const { chromium, devices } = createRequire(import.meta.url)('playwright'); chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] }); never run playwright install. Record console messages, page errors and failed requests: the page must load with none of them, a WebGL2 context, the kernel's refusal null and at least one draw call. Take the screenshots a person will see at deviceScaleFactor 2 on a 1280 x 800 viewport, and on devices['Pixel 7'] (do not set deviceScaleFactor there), saved under ${S}/shots/<page>/ with names that say what they show. Look at every screenshot with the Read tool and fix what looks wrong: empty canvas, clipped text, overlapping controls, unreadable contrast.
`
const BUILD = { type: 'object', properties: {
  files: { type: 'array', items: { type: 'string' } }, gate: { type: 'string' }, plants: { type: 'string' },
  browser: { type: 'string' }, shots: { type: 'array', items: { type: 'string' } },
  deviations: { type: 'array', items: { type: 'string' } }, proposals_file: { type: 'string' }, owed: { type: 'array', items: { type: 'string' } }, summary: { type: 'string' } },
  required: ['files', 'gate', 'plants', 'shots', 'deviations', 'proposals_file', 'summary'] }
const REVIEW = { type: 'object', properties: {
  verdict: { type: 'string', enum: ['SHIP', 'FIX', 'REBUILD'] }, must: { type: 'integer' }, should: { type: 'integer' }, file: { type: 'string' }, worst: { type: 'string' } },
  required: ['verdict', 'must', 'should', 'file', 'worst'] }
const FIX = { type: 'object', properties: {
  applied: { type: 'integer' }, stands: { type: 'integer' }, gate: { type: 'string' }, plants: { type: 'string' }, browser: { type: 'string' },
  shots: { type: 'array', items: { type: 'string' } }, files: { type: 'array', items: { type: 'string' } }, summary: { type: 'string' } },
  required: ['applied', 'stands', 'gate', 'plants', 'shots', 'files', 'summary'] }

const review = (name, files, design, port, built) => agent(`You are the one adversarial reviewer of a new page before the research lead sees it. You did not build it and owe its builder nothing.
${COMMON}
The page: ${files}. Its design: ${design}. What its builder returned: ${JSON.stringify(built).slice(0, 6000)}
The research lead's ask that this page answers, in their words: "Port the water cube to the new kernel maximally - it will require finding the right way to run the kernel to get h2o and the appropriate viscosity. Start a new world model like the ladder but purely based on the final paper's physical assumptions and the holon concept that the object scales to the acuity and phase of the reader etc..." What the search on the kernel found is in ${WT}/conformance/unify/reader_explore/README.md and the reports beside it.
Attack, in this order, and say what you checked and how:
1. Every number on the page: trace each to a kernel read with its regime, a record (open the file and find the string), unit arithmetic (redo it), or a run owed (find its campaign in ${WT}/CAMPAIGNS.md). A number with none of these is a must-fix.
2. Every claim in the words: against the paper ${WT}/papers/one_walk/one_walk.tex, the records it cites, and CLAUDE.md "The maximal" and "Writing" (no hedge words, no word the rules forbid for the frame, a regime with every number, a run owed named once in its own place, no misses on a page, captions in middle-school English). A claim beyond the record is a must-fix; so is a claim below it.
3. The page against its design and the rulings above; every deviation the builder listed, and any it did not.
4. The gate: run it (nice -n 19); run every plant and see each convicted; look for a check that cannot fail and for a page behaviour no check covers.
5. The kernel use: open the host module and check each export call against the contract (argument order, the header offsets, when a field pointer must be asked again, the view record's layout, the mark bytes, the count-only calls). Write a few lines of your own to test the sharpest doubts.
6. The page in a browser on port ${port}: load it, work every control, take your own screenshots (desktop and phone), and look at them. Console errors, an empty or frozen canvas, controls that do nothing, text that overflows.
7. Whether the page answers the ask as far as the record allows: the object drawn at the reader's acuity (tier) and phase (place in the beat), changed by the controls; for the cube, what the kernel gives and what water needs, honestly placed.
Write your review to ${S}/review/pages/${name}_review.md: a first line with the verdict SHIP, FIX or REBUILD and the counts; "Checked" with what you ran and the numbers you got; then items M1.. (must-fix) and S1.. (should-fix), each with the file and line, the exact words or code at fault, why, and the fix. Edit nothing in the repository. Return the verdict, the counts, the file and your worst item in one sentence.`,
  { label: `review: ${name}`, phase: 'Review', schema: REVIEW })

const fix = (name, files, design, port, rev) => agent(`You apply one adversarial review to a new page, in one pass.
${COMMON}
The page: ${files}. Its design: ${design}. The review, unchanged: ${S}/review/pages/${name}_review.md (verdict ${rev.verdict}; ${rev.must} must-fix, ${rev.should} should-fix).
1. Read the review whole. Check each item yourself before you apply it: a reviewer can be wrong, and a wrong item is answered "stands" with the reason and the check you ran.
2. Apply every item that holds, within the files of this page (and only those). Keep the rulings above.
3. Run the page's gate and every plant: every check GREEN, every plant convicted. Load the page in a browser on port ${port} (no console error, refusal null, draw calls), take the final screenshots (desktop at deviceScaleFactor 2, and Pixel 7) under ${S}/shots/${name}/final/, and look at each.
4. Write your answers, one per item (applied: what changed, where; or stands: why), to ${S}/review/pages/${name}_answers.md.
Return what you did.`,
  { label: `fix: ${name}`, phase: 'Fix', schema: FIX })

phase('Build')
const cube = async () => {
  const files = 'docs/water-cube/index.html (rewritten whole), docs/water-cube/cube.mjs, docs/water-cube/smoke.mjs'
  const design = `${D}/cube-port.md`
  const built = await agent(`You build the water cube's port onto the reader kernel tier: ${files}.
${COMMON}
The design, to read whole and follow: ${design}. Where it differs from the rulings above, the rulings win (it was written before them: it puts a copy of the binary under docs/water-cube/, deletes fluid3d.js, and edits docs/index.html, the sitemap, pages.yml, ci-gates.sh and WGSL_MIGRATION.md; none of that is done). Its own design-phase prototype page, to read before you start: ${S}/work/cube-port/proto/index.html with ${S}/work/cube-port/serve.mjs and shots.mjs (it ran on an earlier small kernel with its marks written host-side; its box colour constant was in the wrong byte order, the fault the design's check W-05 plants). The scratch programs that printed the design's numbers are in ${S}/work/cube-port/ (dry.mjs, kick.mjs, pulse_check.mjs, scenes.mjs, swing.mjs, units.mjs): rerun what you lean on against the stand-in kernel. The old page, docs/water-cube/index.html, is replaced whole (it is in git history).
Do this, in the design's order (its section D8, steps 2 to 6):
1. cube.mjs per the design's B2 to B5 and B8, with the pin { file: 'kernel_reader_simd.wasm', sha256, size } of the stand-in, fetched from ../holon-draw/kernel_reader_simd.wasm.
2. smoke.mjs per the design's D6: every check W-01 to W-14 GREEN under Node, each with its planted fault convicted in the same run. W-01 checks the served copy against the pin; it also compares the served copy with ${WT}/engine/kernel/kernel_reader_simd.wasm when that file exists, and prints "engine copy absent" when it does not (the tier is not committed yet).
3. index.html per the design's A (the page's text), B6, B7, B9, B10: the walk first, in simple English; the reader's acuity (tier) and phase (the step of the beat) as controls the reader works; water's measured numbers from the records beside the kernel's reads; water's viscosity and the molecule as runs owed with their campaigns.
4. The browser check on port 8781, screenshots under ${S}/shots/cube/, and look at them.
Write to ${S}/work/pages/cube_proposals.md: the block for engine/ci-gates.sh (design D7), the landing entry for docs/index.html and the sitemap line (design D3), and the README and STANCE text (design D5), each marked as a proposal for the research lead.
Return the files written, what the gate and the plants printed (counts and any RED), what the browser check printed, the screenshot paths, every deviation from the design with its reason, the proposals file, the runs owed the page names, and a summary of at most 150 words.`,
    { label: 'build: cube', phase: 'Build', schema: BUILD })
  if (!built) return { name: 'cube', error: 'the builder returned nothing' }
  const rev = await review('cube', files, design, 8783, built)
  if (!rev) return { name: 'cube', built, error: 'the review returned nothing' }
  const fixed = rev.verdict === 'SHIP' && rev.must === 0 && rev.should === 0 ? null : await fix('cube', files, design, 8785, rev)
  return { name: 'cube', built, rev, fixed }
}
const reader = async () => {
  const kitFiles = 'docs/holon-draw/reader.mjs, docs/holon-draw/checks/reader_checks.mjs'
  const pageFiles = 'docs/reader/index.html, docs/reader/page.mjs, docs/reader/stations.mjs, docs/reader/smoke.mjs'
  const design = `${D}/world-model.md`
  const kit = await agent(`You build the host module of the reader kernel tier for the new world model: ${kitFiles}.
${COMMON}
The design, to read whole: ${design} (sections A, C.3, C.6, D.1 and E bind the module; F.4 step 3 is your task). Where it differs from the rulings above, the rulings win: in particular its K6 allocator is host code in reader.mjs (ruling 2), its K1 to K5 and K7 go by the adapter table (ruling 3), and docs/water-cube/cube.mjs does not import this module (D.1 row 15 is overridden: the cube keeps its own host). The design-phase checks that printed its numbers: ${S}/work/world-model/wm0_exports.mjs to wm14_cues.mjs with wmlib.mjs; rerun what you lean on against the stand-in kernel.
Do this:
1. reader.mjs: one import (./kernel.js), runs under Node and in a browser; boot with the digest pin checked before instantiation; the reader's law of A.2 over the kernel's views, with the budget and the refusals of A.3; every kernel call per the contract.
2. checks/reader_checks.mjs: the checks the design gives the host and the kernel (G-W0, G-W2, G-W7, G-W8, G-W17 and any other it assigns to the module), each with a planted fault convicted in the same run, runnable as node docs/holon-draw/checks/reader_checks.mjs and importable by a page's gate.
Write to ${S}/work/pages/reader_kit_notes.md what a page builder needs from your module: its exports with signatures, the shapes it returns, its refusals, and any ask of the design the module does not meet with the reason.
Return the files written, what the checks and plants printed, every deviation from the design with its reason, the notes file as proposals_file, the runs owed the module names, and a summary of at most 150 words (shots: an empty list).`,
    { label: 'build: reader kit', phase: 'Build', schema: BUILD })
  if (!kit) return { name: 'reader', error: 'the kit builder returned nothing' }
  const built = await agent(`You build the new world model's page: ${pageFiles}. It is "like the ladder" (${WT}/docs/ladder/, read its index.html and smoke.mjs for the shape), and it rests only on the final paper's physical assumptions (${WT}/papers/one_walk/one_walk.tex) and on the holon contract that the object a reader is shown scales with the reader's acuity (the tier) and phase (the place in the beat).
${COMMON}
The design, to read whole and follow: ${design} (sections B, C.4 to C.9 and E; F.4 steps 4 to 6 are your task). Where it differs from the rulings above, the rulings win: no declarations, no pages.yml or ci-gates.sh edit, no landing entry. The host module is built: ${kitFiles}; its builder's notes are ${kit.proposals_file || S + '/work/pages/reader_kit_notes.md'} and returned: ${JSON.stringify(kit).slice(0, 4000)}. Use the module; do not edit it (if it lacks something the page needs, say so in your return and add it in page.mjs).
Do this:
1. stations.mjs: the ten stations as data and scene functions (no DOM, no WebGL), every sentence, statement and number the design takes from the paper quoted from the paper.
2. smoke.mjs: the gate the design gives (G-W1, G-W13, G-W15a to G-W15f, G-W16 and every other check it assigns to the page), each with a planted fault convicted in the same run; it reads the paper for every sentence it shows; it runs the module's checks too.
3. index.html and page.mjs: the walk first in simple English; the tier and the place in the beat as controls; the stations in the paper's order; the state in the URL (C.8).
4. The browser check on port 8782, screenshots under ${S}/shots/reader/ (at least: the first station at two tiers, one station mid-beat, the phone view), and look at them.
Write to ${S}/work/pages/reader_proposals.md: the ci-gates.sh block (C.10), the pages.yml step (C.2), the landing entry and sitemap line, and the six declarations (section G) with READER_CUTS.md, each marked as a proposal for the research lead.
Return the files written, what the gate and plants printed, what the browser check printed, the screenshot paths, every deviation from the design with its reason, the proposals file, the runs owed the page names, and a summary of at most 150 words.`,
    { label: 'build: reader page', phase: 'Build', schema: BUILD })
  if (!built) return { name: 'reader', kit, error: 'the page builder returned nothing' }
  const all = { kit, page: built }
  const files = `${kitFiles}; ${pageFiles}`
  const rev = await review('reader', files, design, 8784, all)
  if (!rev) return { name: 'reader', kit, built, error: 'the review returned nothing' }
  const fixed = rev.verdict === 'SHIP' && rev.must === 0 && rev.should === 0 ? null : await fix('reader', files, design, 8786, rev)
  return { name: 'reader', kit, built, rev, fixed }
}
const out = await parallel([cube, reader])
return out
