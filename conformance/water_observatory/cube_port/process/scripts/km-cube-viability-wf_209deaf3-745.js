export const meta = {
  name: 'km-cube-viability',
  description: 'Answer from the record whether the water cube is viable at 1 km x 1 km on the walk: four readers, one computation, one answer, an adversarial check on a different model, one mend',
  phases: [
    { title: 'Read', detail: 'four readers: the walk and the reader tier; water on the ladder; the kernel S5 line; the page and its record' },
    { title: 'Compute', detail: 'one Node script computing every number with its source' },
    { title: 'Answer', detail: 'the verdict in each sense, with numbers, citations and the runs owed' },
    { title: 'Verify', detail: 'adversarial check on a different model, then one mend' },
  ],
}

const W = args.worktree
const S = args.scratch
const OUT = `${S}/design/km-viability.md`
const WORK = `${S}/work/km-viability`

const QUESTION = `The research lead asks: "Is the water cube viable at 1 km x 1 km on the walk?"

Context. The old page, docs/water-cube/ ("1 km³ Water Cube (holon-draw WebGL2 · FSD-W1)"), drew a 64³ GPU Navier-Stokes fluid labelled "TIER 1+2" and live mW molecules labelled "TIER 3", with a unitless viscosity (docs/holon-draw/fluid3d.js:272-273). The port moves the cube onto the kernel: water on the kernel's S5a tier (engine/kernel/SPEC_S5.md, TIP3P, declared; being built now under engine/kernel/src_s5/) and the walk drawn on the reader tier (engine/kernel/SPEC_READER.md, frozen 2026-12-21). The holon concept: the object scales to the reader's acuity and phase. Drafts of the port's design are in ${S}/design/ (cube-on-s5.md, cube-port.md, tiers-and-water.md and tiers-and-water.check.md, world-model.md, world-model-delta.md, s5-build.md).

The question has several senses. Settle each from the record, with numbers:
(a) the walk itself, run cell by cell over a 1 km x 1 km face and a 1 km cube (cells, frames, a second of time);
(b) a reader's view of the walk at the acuity that shows 1 km on a screen: the reader tier's tier index for 1 km, whether SPEC_READER and the kernel represent that tier, its memory and time, the price of the view, and whether the view closes (for the free walk, and with the encounter on);
(c) water on the walk at 1 km: the chain from the walk to water (TIERS.md rows, the register's relations, what is derived, declared, measured, fenced or owed), S5a's size (144 rigid TIP3P molecules, an 18.631 Å slab), the coarsening line S5b to S5f, the fluid element and the continuum, the long-wave viscosity, and what carries a 1 km flow;
(d) the page: what a 1 km cube page on the kernel draws at each acuity, with memory and frame time on a phone and a desktop.`

const RULES = `Rules of the repository that bind your words (CLAUDE.md): the frame has no free parameter; never write "input", "setting", "counterterm", "put in" or "fitted" for the frame (TIP3P is a declared, fitted model in the record's own words; that is about TIP3P, not the frame). No hedge words (may, might, suggests, appears, not yet, toy). State a finding with its number and its regime; state what is owed as a run with its campaign number, once. Use the strongest word the record supports: forced by the geometry, derived, run. A tier in the register's sense is a closed view carried by its consumer with a measured price; the paper's tier is a frame of 3^j frames and a width of 3^j cells. Cite path:line for every claim. Read only in the repository: do not edit, stage or commit anything in ${W}. Scratch files go under ${WORK}/.`

const FIND = {
  type: 'object',
  properties: {
    reader: { type: 'string' },
    findings: { type: 'array', items: { type: 'object', properties: { claim: { type: 'string' }, source: { type: 'string' }, number: { type: 'string' }, regime: { type: 'string' } }, required: ['claim', 'source'] } },
    numbers: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, value: { type: 'string' }, how: { type: 'string' } }, required: ['name', 'value', 'how'] } },
    verdicts: { type: 'array', items: { type: 'object', properties: { sense: { type: 'string' }, verdict: { type: 'string' }, why: { type: 'string' } }, required: ['sense', 'verdict', 'why'] } },
    owed: { type: 'array', items: { type: 'string' } },
  },
  required: ['reader', 'findings', 'numbers', 'verdicts', 'owed'],
}

const READERS = [
  { name: 'walk-and-reader-tier', brief: `Your part: senses (a) and (b). Read the cell's size (lean/CIRISHolon/ClosedGroup.lean, conformance/unify/CLOSED_GROUP.md: 4 sqrt(ln 2)/3 Planck lengths), the frame and the beat (StraightLine.lean, CubeWalk.lean), the paper's tiers (papers/one_walk/one_walk.tex: search 'tier', 'Ruling 2.37', 'stack', '3^j'), the closure price of the free walk at every tier and what happens with the encounter on (search conformance/ for RIPPLES1_STAKE and the stacking theorem; the world-model delta cites RIPPLES1_STAKE:275-276), the reader tier's contract (engine/kernel/SPEC_READER.md: the tier index's type and range, the allocator, pages, exports rd_*, the price rd_defect, phase rd_sync), the explorers' reports (conformance/unify/reader_explore/*/REPORT.md, the tier-reader one above all), engine/MESH_DESIGN.md. Compute with Node in ${WORK}/: 1 km, 1 m, 1 mm in cells and their tiers by length (log base 3 of the length over the cell), a second in frames and its tier by time, the cells in a 1 km face one cell thick and in a 1 km cube, and the tier the reader needs to show 1 km across 1,000 and 4,000 pixels.` },
  { name: 'water-on-the-ladder', brief: `Your part: sense (c), from the record's side. Read TIERS.md (every row from the fold to the continuum and the relation each row has to the one below), standard/registry/tiers.*.json, conformance/water_observatory/ (RESPONSE1_RESULTS.md with its 2026-11-23 correction, the viscosity reads and their regime, VIEW-SEARCH-1, ACUITY-B, FRAME_SUMMARY, any FSD-W1 record), CAMPAIGNS.md and GANTT.md for campaign 27 (the long-wave viscosity and its 8,000 to 67,000 waters on the observatory's carrier) and the campaigns that would give water from the walk (131, 44, 28, GF2: read what each says), STEELMAN.md for any row on water or fluids. Say what in the chain from the walk to a 1 km flow is derived, declared, measured, fenced or owed, and by which campaign.` },
  { name: 'kernel-s5-line', brief: `Your part: sense (c), from the kernel's side, and the cost side of (d). Read engine/kernel/SPEC_S5.md with its Amendments 1 and 2, engine/SCAFFOLD.md section 15 (the split S5a to S5f, the coarsening, where the derived water law reaches the kernel), engine/kernel/src/00_memory.wat and the S5 memory pages, engine/crates/holon-render/src/tip3p.rs (WaterMd), ${S}/design/s5-build.md (the S5a plan, with the timing 0.59 ms a step for 144 waters in release Rust), and engine/kernel/src_s5/ as it stands (in progress; read only). Compute with Node in ${WORK}/: water molecules in a 1 km cube and in a 1 km x 1 km face one S5a slab thick (18.631 Å), S5a slabs to tile them, the fluid elements of S5a's partition (edge 6.2103 Å) in each, the number of factor-of-3 coarsenings from the fluid element to 1 km, and the time and memory of each at S5a's measured cost.` },
  { name: 'page-and-record', brief: `Your part: sense (d) and the history of the "1 km³" claim. Read docs/water-cube/index.html (the old page: what "1 km³" meant, its grid, its units, its tiers), docs/holon-draw/fluid3d.js (the 64³ solver and the visc line), the port's drafts in ${S}/design/ (cube-on-s5.md above all: the page's rows, acuity, the ledger panel, what is drawn at each scale, memory on phones; cube-port.md; tiers-and-water.md and its check; world-model-delta.md), and search the repository for '1 km', 'km³', 'km^3', 'kilomet', 'FSD-W1' and 'water cube' with ripgrep. If the sibling repository CIRISOntology exists on this machine (look under /home/user/cirisai/), search it too. Say what the record already says about the cube's scale and what the port's design draws at 1 km.` },
]

phase('Read')
const reads = (await parallel(READERS.map(r => () => agent(
`${QUESTION}

${r.brief}

${RULES}

Return your findings (each with its source path:line, number and regime), the numbers you computed (with how), your verdict for each sense you cover (viable or not, in that sense, and why, in one or two sentences), and the runs owed (each with its campaign number or 'no campaign').`,
  { label: r.name, phase: 'Read', schema: FIND })))).filter(Boolean)
log(`read: ${reads.length}/4 readers; ${reads.reduce((a, r) => a + r.findings.length, 0)} findings`)

phase('Compute')
const NUM = {
  type: 'object',
  properties: {
    script: { type: 'string' },
    output: { type: 'string' },
    table: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, value: { type: 'string' }, source: { type: 'string' } }, required: ['name', 'value', 'source'] } },
    disagreements: { type: 'array', items: { type: 'string' } },
  },
  required: ['script', 'output', 'table', 'disagreements'],
}
const nums = await agent(
`${QUESTION}

Four readers reported (JSON):
${JSON.stringify(reads, null, 1)}

Write one Node script, ${WORK}/km.mjs, that computes every number the answer needs from the record's constants, each with its source in a comment: the cell in metres (Planck length 1.616255e-35 m, CODATA 2018) and the frame in seconds (the cell over c); 1 km, 1 m, 1 mm, 18.631 Å, 6.2103 Å and the O-H bond 0.9572 Å in cells and as tiers by length; S5a's step 2.5 fs, water's O-H stretch 9.12 fs and one second in frames and as tiers by time; cells in a 1 km face one cell thick and in a 1 km cube; water molecules in a 1 km cube and a 1 km x 1 km face one slab thick at 33.4 molecules per nm³ (state the density you use and its source); S5a slabs and fluid elements in each; factor-of-3 coarsenings from the fluid element to 1 km; the time per simulated second at S5a's measured cost (0.59 ms a step for 144 waters, release Rust), scaled by molecule count; the reader tier's index to show 1 km across 1,000 and 4,000 pixels; and any other number the readers' verdicts rest on. Run it with node; check the paper's 51.83 (O-H by length) and 61.16 (stretch by time) come out. Report any place where the readers disagree with each other or with the script.`,
  { label: 'compute', phase: 'Compute', schema: NUM })

phase('Answer')
const ANS = {
  type: 'object',
  properties: {
    path: { type: 'string' },
    verdict_line: { type: 'string' },
    chat_summary: { type: 'string' },
  },
  required: ['path', 'verdict_line', 'chat_summary'],
}
const answer = (extra) => agent(
`${QUESTION}

The readers' reports:
${JSON.stringify(reads, null, 1)}

The computation (${WORK}/km.mjs):
${JSON.stringify(nums, null, 1)}

${RULES}

Write the answer to ${OUT}. Lead with the verdict and its numbers in one or two sentences. Then one short section per sense (a) to (d): the verdict in that sense, the numbers with their regime, and the record's sources. Then what the ported page can truthfully show at 1 km (what is drawn live, from which tier, what is a card, what is fenced), and the runs owed, each once with its campaign number. Then a table of every number with its source. Smallest piece first, in words that can be retold; middle-school English for anything meant for the page. No hedges.${extra || ''}

Return the path, a one-sentence verdict line, and a chat summary of at most 12 lines for the research lead.`,
  { label: 'answer', phase: 'Answer', schema: ANS })
let ans = await answer('')

phase('Verify')
const VER = {
  type: 'object',
  properties: {
    verdict: { type: 'string', enum: ['STANDS', 'STANDS-WITH-FIXES', 'FAILS'] },
    faults: { type: 'array', items: { type: 'object', properties: { where: { type: 'string' }, fault: { type: 'string' }, fix: { type: 'string' }, severity: { type: 'string', enum: ['must', 'should', 'note'] } }, required: ['where', 'fault', 'fix', 'severity'] } },
    recomputed: { type: 'string' },
  },
  required: ['verdict', 'faults', 'recomputed'],
}
const ver = await agent(
`You are an adversarial checker. Read ${OUT}, an answer to the research lead's question "Is the water cube viable at 1 km x 1 km on the walk?", written from the record of the repository at ${W} (read only; do not edit anything there).

Try to break it:
1. Recompute every number yourself, independently, with your own Node script under ${WORK}/check/ (do not reuse km.mjs). Report any number off by more than its last printed digit.
2. Open every cited path:line and check that it says what the answer says, in its regime.
3. Check each verdict against the record: a claim of 'viable' or 'not viable' in a sense must follow from cited numbers or rulings; a status word (forced, derived, run, declared, measured, fenced, owed) must be the record's; a campaign number must be the one the record gives.
4. Check the voice: no hedge words; no 'input', 'setting', 'counterterm', 'put in' or 'fitted' for the frame; TIP3P named as declared; the owed runs stated once each.
5. Say what the answer leaves out that the lead would need to decide on the cube's 1 km framing.

Return the verdict (STANDS, STANDS-WITH-FIXES or FAILS), every fault with where, the fault, the fix and its severity, and a short account of what you recomputed.`,
  { label: 'adversarial check', phase: 'Verify', schema: VER, model: 'sonnet' })

let mended = null
if (ver && ver.faults && ver.faults.some(f => f.severity !== 'note')) {
  mended = await answer(`

A checker on a different model read your first answer and found these faults. Apply every fault of severity must or should, in one pass, editing ${OUT} in place; for a fault you judge wrong, keep the text and add one line at the end of the file saying why. Faults:
${JSON.stringify(ver.faults, null, 1)}`)
}

return { reads: reads.map(r => ({ reader: r.reader, verdicts: r.verdicts, owed: r.owed })), numbers: nums && nums.table, disagreements: nums && nums.disagreements, answer: mended || ans, check: ver }
