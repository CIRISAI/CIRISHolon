export const meta = {
  name: 's5a-water-on-the-kernel',
  description: 'Build tier S5a on the kernel per SPEC_S5.md (144 rigid TIP3P waters, the fluid element handed up whole): plan, amendment if needed, referee and kernel by separate authors, gates and plants, an independent check, results',
  phases: [
    { title: 'Plan', detail: 'architect reads SPEC_S5, SCAFFOLD 15.4, tip3p.rs and the S4 pattern; runs M0(a) on the exporter' },
    { title: 'Amend', detail: 'one review of the amendment draft, fixes in one pass, committed alone before code' },
    { title: 'Author', detail: 'Rust referee (Mirror, M0, pin5) and the WAT tier, written apart' },
    { title: 'Gates', detail: 'gate5.mjs and plants5.mjs, final build, M1 to M11, every plant' },
    { title: 'Check', detail: 'independent rerun from a clean build and a line-by-line read of the gates against the stake' },
    { title: 'Results', detail: 'S5_RESULTS.md and proposed status rows' },
  ],
}

const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel'
const SCR = '/tmp/claude-0/s/139123152730/scratchpad'
const COMMON = `
Worktree: ${WT} (branch worktree-water-cube-relational-kernel). Read CLAUDE.md at the worktree root first: "How a campaign runs", "Kernel and referee", "Building and running". Do not push. Do not commit unless this brief says to. Never use git stash. Another workflow edits conformance/unify/ and study/forward/ in this same worktree: do not touch those paths and never run git add on anything outside the files your brief names.
Why this build: the research lead asked to port the water cube onto the kernel and to find the right way to run the kernel to get H2O and its viscosity. The record answers that the kernel's water tier is S5: TIERS.md puts the molecule three tiers above the fold, and on the kernel S5 is three rungs above S2. S5 is staked in engine/kernel/SPEC_S5.md (a148983e, with Amendment 1 at 65e35171, 2026-12-02) and engine/SCAFFOLD.md section 15.4 (gates M0 to M11, the plants, branches (a) to (g)). No S5 code exists anywhere: origin's scaffold/s5 head is 65e35171. The viscosity read on S5's walks is a later campaign, not part of this build.
Tools: Rust from engine/: RUSTC_WRAPPER= CARGO_TARGET_DIR=${SCR}/target CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo <build|test|run> ... . WebAssembly: export PATH=${SCR}/bin:$PATH (wasm-tools 1.264.0 is there). Node v22. No Python anywhere in the repository; Node .mjs and bash for hosts and gates. Run long jobs under nice -n 19, one at a time. Keep 30 GB of disk free. Never write a scratch path (anything under /tmp) into a committed file.
Writing: plain statements, every number with its regime, no hedge words. The contract's names, offsets and operation order are binding.`

const PLAN_SCHEMA = {
  type: 'object',
  properties: {
    plan_path: { type: 'string' },
    module_choice: { type: 'string' },
    amendment_needed: { type: 'boolean' },
    amendment_path: { type: 'string' },
    m0a_result: { type: 'string' },
    referee_brief: { type: 'string' },
    kernel_brief: { type: 'string' },
    gates_brief: { type: 'string' },
    risks: { type: 'array', items: { type: 'string' } },
    summary: { type: 'string' },
  },
  required: ['plan_path', 'module_choice', 'amendment_needed', 'm0a_result', 'referee_brief', 'kernel_brief', 'gates_brief', 'risks', 'summary'],
}

phase('Plan')
const plan = await agent(`${COMMON}

You are the architect of the S5a build. Read, decide and write the plan. Write no code.

Read in full: engine/kernel/SPEC_S5.md (with Amendment 1); engine/SCAFFOLD.md section 15 (from the line "## 15. S5 stake") and what it cites from sections 0, 4 and 10; engine/crates/holon-render/src/tip3p.rs; engine/crates/holon-render/examples/export_water_slab.rs; engine/crates/holon-render/tests/tip3p.rs; the head of engine/crates/holon-render/data/water_slab.txt. The S4 pattern, for house conventions: engine/kernel/SPEC_S4.md, engine/kernel/src/97_atom4.wat (structure: ledger, marks, frame, the acuity layer), the head of engine/kernel/src/98_table4.wat, engine/crates/holon-kernel-ref/src/atom4.rs, tests/kernel4_ref.rs, examples/pin4.rs, engine/kernel/gate4.mjs, plants4.mjs, pins4.sha256, S4_RESULTS.md, engine/kernel/build.sh. engine/kernel/src/00_memory.wat is the page map at HEAD: S4 ends at page 485, S1R begins at page 489, and pages 486 to 488 are the ones SPEC_S5 section 2 takes. engine/kernel/build_dw.sh and its record are a precedent for a tier built as its own module.

Decide, with file:line evidence for each:
1. The module S5a is built into. CLAUDE.md: "A new tier forks the latest certified lanes kernel onto pages of its own and joins the others later by digest." The one kernel at HEAD, engine/kernel/kernel.wasm, is 1786 pages with many lanes, and every lane's pins file pins its sha256. SPEC_S5 was written for a 489-page kernel of S0 to S4 plus S5. Option (i): a module of its own, for example engine/kernel/kernel_s5.wasm, built from S0 to S4's fragments plus the generated table and 99_water5.wat at 489 pages, as contracted. Say exactly which fragments and from which commit, and whether HEAD's S0 to S4 fragments are byte-identical to those at 65e35171 (git diff 65e35171 HEAD -- engine/kernel/src/<file>) or must be taken from that commit. Option (ii): join kernel.wasm now. Choose the one the contract and CLAUDE.md support with the fewest amendments, and state what M9 then reads and how S0 to S4's gates are run on the module.
2. Whether SPEC_S5 needs an amendment before any code: the module and the page check, and anything at HEAD that moved since 2026-12-02 (tip3p.rs, the exporter, the data file, holon-kernel-ref's layout, the marks format, the drawer). For each change needed, draft the amendment's exact text in the style of SPEC_S5's own "## Amendment 1, before the first S5 run (2026-12-02)": headed "## Amendment 2, before the first S5 run (2026-12-21)", saying what changes, why, and what was already seen (only your M0 (a) check below; nothing of S5 has run). Write it to ${SCR}/design/s5-amend2.md. If nothing is needed, say so and write no file.
3. The file list and the three authors' briefs. The referee author writes the Rust: the Mirror, tests/kernel5_ref.rs for M0 (a) to (f), examples/pin5.rs, which writes the generated table fragment and the pins. The kernel author writes the WAT tier (99_water5.wat, the memory fragment's S5 regions, the build script for the chosen module) from the contract and tip3p.rs, without reading the referee's S5 Rust. The gates author writes gate5.mjs, plants5.mjs and pins5.sha256 and runs them. For each, list the SPEC_S5 sections to follow and the S4 files that show the conventions. The two authors work at the same time, and the kernel author may need a stand-in for the generated table until pin5 has run: say how.
4. The exact commands for each author.
5. Run one check now. From engine/, run the exporter at HEAD (cargo run --release -p holon-render --example export_water_slab, or as the file says) into a scratch file. Compare it with data/water_slab.txt by M0 (a)'s rule: line 1 byte for byte except the one token, lines 2 to 145 byte for byte. This decides branch (a) before any code. Report the result and the wall time. Do not write the repository's data file.
6. The risks to bit-equality you see (operation order, the DECLARED libm constants, powi folding, SHAKE's iteration, the neighbour list, Rust round against f64.nearest, sums from -0.0), and how each author handles them.

Write the plan to ${SCR}/design/s5-build.md. Return the schema's fields; the three briefs are self-contained paragraphs an author can work from with the plan file.`, { label: 'architect', phase: 'Plan', schema: PLAN_SCHEMA })

if (!plan) { return { error: 'plan agent returned nothing' } }
log(`Plan: ${plan.module_choice}; amendment ${plan.amendment_needed ? 'needed' : 'not needed'}; M0(a): ${plan.m0a_result}`)

phase('Amend')
let amendCommit = 'none'
if (plan.amendment_needed) {
  const review = await agent(`${COMMON}

One adversarial review of a draft amendment to engine/kernel/SPEC_S5.md, before any S5 code exists. The draft is ${plan.amendment_path || SCR + '/design/s5-amend2.md'}; the architect's plan is ${plan.plan_path}. Read SPEC_S5.md in full, SCAFFOLD.md section 15.4, engine/kernel/src/00_memory.wat and whatever at HEAD the draft cites. Change nothing. Check every statement against the repository at HEAD (run what you need: git, wasm-tools, node). Find what is wrong, missing, or changes a gate's meaning, a bar, or a branch (an amendment before the run may fix layout and procedure; it may not move a bar or a branch). Write your review to ${SCR}/review/s5-amend2_review.txt and return it: a verdict line (FIX-THEN-COMMIT or REDRAFT), then numbered items with evidence.`, { label: 'amend review', phase: 'Amend' })
  const fixed = await agent(`${COMMON}

Apply one review to the draft amendment and commit it alone. The draft is ${plan.amendment_path || SCR + '/design/s5-amend2.md'}; the review is ${SCR}/review/s5-amend2_review.txt and is quoted here:
---
${review || '(the review returned nothing: apply none and say so)'}
---
Apply every item you find correct, in one pass; for any you do not apply, say why in one line. Then append the amendment to the end of engine/kernel/SPEC_S5.md, after Amendment 1, in that amendment's style, and commit that one file ALONE:
cd ${WT} && git add -- engine/kernel/SPEC_S5.md && git commit --only -m "<subject: SPEC_S5 Amendment 2, before the first S5 run: ...>

<body: what it changes, in two or three plain sentences>

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RmimP6QAd5N6GNfsPMCay7" -- engine/kernel/SPEC_S5.md
If git reports an index lock held by another process, wait 20 seconds and retry, up to five times. Return the commit hash and one line per review item: applied or not, and why.`, { label: 'amend fix+commit', phase: 'Amend' })
  amendCommit = fixed || 'fix agent returned nothing'
  log('Amendment: ' + String(amendCommit).slice(0, 300))
}

phase('Author')
const AUTH_SCHEMA = {
  type: 'object',
  properties: {
    files_written: { type: 'array', items: { type: 'string' } },
    build_ok: { type: 'boolean' },
    tests: { type: 'string' },
    open_points: { type: 'array', items: { type: 'string' } },
    summary: { type: 'string' },
  },
  required: ['files_written', 'build_ok', 'tests', 'open_points', 'summary'],
}
const [referee, kernel] = await parallel([
  () => agent(`${COMMON}

You are the referee author for S5a. The plan is ${plan.plan_path} (read it first); the amendment, if any, is now at the end of engine/kernel/SPEC_S5.md (commit: ${String(amendCommit).slice(0, 200)}). Your brief from the architect:
${plan.referee_brief}

Write the Rust referee in engine/crates/holon-kernel-ref: the Mirror that equals holon_render::tip3p::WaterMd by bits, the S5a layer (the fluid element, the ledger, the marks, the refusals, the across-the-face rule) as SPEC_S5 sections 3 to 9 state it, tests/kernel5_ref.rs for M0 (a) to (f), and examples/pin5.rs, which writes the generated table fragment and the pins exactly as the contract and the plan name them. Follow atom4.rs, kernel4_ref.rs and pin4.rs for house style. Build, then run M0 under debug and under release; run pin5 to write the table fragment and the pin files. Where the contract and WaterMd disagree, WaterMd at HEAD and the contract's branches decide; write each such point down, do not paper over it. Do not write or read the S5 WAT. Return the schema: files written, whether it builds, M0's result under both profiles with its printed numbers, open points, a summary.`, { label: 'referee author', phase: 'Author', schema: AUTH_SCHEMA }),
  () => agent(`${COMMON}

You are the kernel author for S5a. The plan is ${plan.plan_path} (read it first); the amendment, if any, is now at the end of engine/kernel/SPEC_S5.md (commit: ${String(amendCommit).slice(0, 200)}). Your brief from the architect:
${plan.kernel_brief}

Write the hand-written WebAssembly of S5a from the contract (SPEC_S5 sections 1 to 9 and its amendments) and tip3p.rs: 99_water5.wat, the S5 regions in the memory fragment of the module the plan chose, and the build script for that module. Follow 97_atom4.wat and the WAT style of the S4 fragments (headers: what the fragment is, LADDER AND STRAIGHT LINE, LEAN, SPEC, REFEREE). Do not read the referee's S5 Rust (the Mirror, kernel5_ref.rs, pin5.rs): you and the referee author write from the contract apart, so that the gates test the contract. The generated table fragment comes from the referee's pin5 run; until it exists, build against a stand-in as the plan says, and never commit the stand-in. Build and validate under the regime the contract states (no imports, the validator flags, the page count), then run a smoke host in Node: instantiate, m_init the scenes the contract defines with the right digests if the real table is present, step 10 frames, check no trap and a finite energy. Return the schema: files written, whether it builds and validates, the smoke's printed numbers, open points (every place the contract was ambiguous and the reading you took), a summary.`, { label: 'kernel author', phase: 'Author', schema: AUTH_SCHEMA }),
])
log(`Referee: ${referee ? referee.summary.slice(0, 200) : 'none'} | Kernel: ${kernel ? kernel.summary.slice(0, 200) : 'none'}`)

phase('Gates')
const GATE_SCHEMA = {
  type: 'object',
  properties: {
    branch: { type: 'string' },
    gates: { type: 'array', items: { type: 'object', properties: { gate: { type: 'string' }, result: { type: 'string' }, numbers: { type: 'string' } }, required: ['gate', 'result', 'numbers'] } },
    plants: { type: 'array', items: { type: 'object', properties: { plant: { type: 'string' }, first_gate_red: { type: 'boolean' }, detail: { type: 'string' } }, required: ['plant', 'first_gate_red', 'detail'] } },
    fixes: { type: 'array', items: { type: 'string' } },
    amendment_owed: { type: 'string' },
    kernel_sha256: { type: 'string' },
    run_logs: { type: 'array', items: { type: 'string' } },
    summary: { type: 'string' },
  },
  required: ['branch', 'gates', 'plants', 'fixes', 'amendment_owed', 'kernel_sha256', 'run_logs', 'summary'],
}
const gatesBrief = (extra) => `${COMMON}

You are the gates author for S5a. The plan is ${plan.plan_path}; the stake is engine/SCAFFOLD.md section 15.4 (the gate table, the plant table, branches (a) to (g)); the contract is engine/kernel/SPEC_S5.md with its amendments. Your brief from the architect:
${plan.gates_brief}

The referee author reported: ${referee ? JSON.stringify(referee).slice(0, 3000) : 'nothing (agent failed)'}
The kernel author reported: ${kernel ? JSON.stringify(kernel).slice(0, 3000) : 'nothing (agent failed)'}

Write gate5.mjs, plants5.mjs and pins5.sha256 in the style of gate4.mjs, plants4.mjs and pins4.sha256. Build the module with the real generated table. Run M0 (cargo test, read first), then M1 to M11 (M10 reported), then every plant of the stake's plant table: each must turn its FIRST-named gate red and no gate outside its list. Keep every run's printed output in a log file under engine/kernel/s5_runs/ (create it) and name the files.
When a gate is red, read the branches in order. A kernel fault (branch (e) or (f)): fix the WAT and rerun; list every fix (file, what was wrong, the reading of the contract that decided it). A referee fault against WaterMd (branch (c)): fix the Mirror against WaterMd and list it. A fault in the contract itself, a gate that cannot be met as written, or a bar that is wrong: stop, do not loosen anything, and write the amendment that is owed into amendment_owed with its evidence. Tolerances are derived, never widened by hand.
${extra || ''}
Return the schema: the branch that fired, every gate with its result and printed numbers, every plant with whether its first-named gate went red, the fixes, any amendment owed, the module's sha256, the log files, a summary.`
let gates = await agent(gatesBrief(''), { label: 'gates author', phase: 'Gates', schema: GATE_SCHEMA })
log(`Gates: ${gates ? gates.branch + ' | ' + gates.summary.slice(0, 200) : 'none'}`)

phase('Check')
const CHECK_SCHEMA = {
  type: 'object',
  properties: {
    verdict: { type: 'string', enum: ['STANDS', 'FIX', 'FAILS'] },
    items: { type: 'array', items: { type: 'string' } },
    reran: { type: 'string' },
    summary: { type: 'string' },
  },
  required: ['verdict', 'items', 'reran', 'summary'],
}
const checkBrief = (g) => `${COMMON}

You are an independent checker of the S5a build. You did not write it; trust nothing in the reports. The stake is engine/SCAFFOLD.md section 15.4; the contract engine/kernel/SPEC_S5.md with its amendments; the plan ${plan.plan_path}. The gates author reported: ${g ? JSON.stringify(g).slice(0, 6000) : 'nothing'}.
Do all of this: (1) build the module from a clean build directory and confirm its sha256 and size; (2) run M0 under debug and release and gate5.mjs from scratch, and compare every printed number with the report; (3) read gate5.mjs's conditions against the stake's gate table line by line: every HIT condition present, no bar looser than the stake, no condition replaced by a weaker one, M3 really compares with data/water_slab.txt line for line; (4) run plants5.mjs and confirm each plant's text is in its fragment once, the control is green, and each plant turns its first-named gate red and no gate outside its list; (5) check the regime (no imports, the page count, regions disjoint) and that nothing in the repository's existing kernels, pins or gates changed (git status, git diff against HEAD); (6) look for anything committed or written that CLAUDE.md forbids (Python, scratch paths, root-document edits).
Write your report to ${SCR}/review/s5_check.txt and return: STANDS (every gate and plant as the stake says), FIX (items a fixer can mend), or FAILS (a contract fault or a red gate no fix can reach), with numbered items and evidence.`
let check = await agent(checkBrief(gates), { label: 'checker', phase: 'Check', schema: CHECK_SCHEMA })
let round = 0
while (check && check.verdict === 'FIX' && round < 2) {
  round++
  log(`Check round ${round}: FIX, ${check.items.length} items`)
  gates = await agent(gatesBrief(`An independent check returned FIX. Mend each item, rerun the gates and plants it touches and then the full set, and return the full schema again. The items:\n${check.items.map((x, i) => (i + 1) + '. ' + x).join('\n')}`), { label: `gates mend ${round}`, phase: 'Gates', schema: GATE_SCHEMA })
  check = await agent(checkBrief(gates), { label: `checker ${round + 1}`, phase: 'Check', schema: CHECK_SCHEMA })
}
log(`Check: ${check ? check.verdict + ' | ' + check.summary.slice(0, 200) : 'none'}`)

phase('Results')
const results = await agent(`${COMMON}

Write the S5a record. The stake is engine/SCAFFOLD.md section 15.4; the gates author's final report: ${gates ? JSON.stringify(gates).slice(0, 8000) : 'none'}; the independent check: ${check ? JSON.stringify(check).slice(0, 4000) : 'none'}.
1. Write engine/kernel/S5_RESULTS.md in the style of engine/kernel/S4_RESULTS.md: lead with the finding and its numbers in one or two sentences (which branch fired); then every gate with its printed numbers and regime, every plant, M10's costs, the fixes made during the run (each an amendment after the run, per branches (e) and (f)), and what is owed next (S5b's horizon; the viscosity read on S5's recorded walks, campaign 27's; the long-wave value on 8,000 to 67,000 waters). Record every branch that fired, met or not. If the check said FAILS, the record says so and why. Numbers only from the run logs; cite each log file.
2. Write ${SCR}/design/s5-status-proposals.md: the exact text you propose for the status rows of S5 in engine/SCAFFOLD.md (section 8's table and the S5a row), CAMPAIGNS.md (the kernel tiers row) and GANTT.md, as proposals only. Do not edit those files.
Do not commit. Return a summary: the branch, the headline numbers, the files written.`, { label: 'results', phase: 'Results' })

return { plan, amendCommit, referee, kernel, gates, check, results }
