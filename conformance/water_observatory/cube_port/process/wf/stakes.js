export const meta = {
  name: 'stakes-attack-mend-read',
  description: 'Three adversarial reviews of the two stake drafts, a mend, and an independent read of the mend on a different model, looped until it says freeze',
  phases: [{ title: 'Attack', detail: 'three reviewers, one on a different model' }, { title: 'Mend', detail: 'every hole mapped to its fix; a new draft committed' }, { title: 'Read', detail: 'independent read of the mend on a different model', model: 'sonnet' }],
}
const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel'
const S = '/tmp/claude-0/s/139123152730/scratchpad'
const STAKES = [
  { id: 'TAGGED-RETURN-1', file: 'conformance/unify/TAGGED_RETURN1_STAKE.md', exp: 'kernel.g9.tagged_return',
    staked: 'N = 2, T = 1, PAIR_B, theta = pi/24 on the echo read E_self: L = 14 at q = -1/3 (modes q0 and y1); L = 8 at q = 0, +1/3 and +2/3 (mode q0); L = 8 at q = -1/3 with the tagged spin and the read along n = (1,1,1)/sqrt 3' },
  { id: 'TRIPLE-CELL-1', file: 'conformance/unify/TRIPLE_CELL1_STAKE.md', exp: 'kernel.c148.triple_cell',
    staked: 'N = 3, relative coordinates, even class, L = 16, 1 beat, PAIR_B, theta = pi/24, q = -1/3, sector d32 (all three spins down along n), contact on and off; and any run at a negative contact angle' },
]
const COMMON = `
Where you work. The repository worktree is ${WT} (branch worktree-water-cube-relational-kernel). Work only there and in scratch. Never cd to the main checkout, never push, never open a pull request, never run git add -A, git commit -a, git checkout ., git reset, git clean or a bare git stash. Other agents are editing other files in this worktree at the same time: touch only the files this task names.
Scratch for anything temporary: ${S}/work/<a directory of your own>. Never write a scratch path into a file you leave in the repository.
Tools here: Node v22 (the committed walker kernel runs through engine/kernel/walkers.mjs); Python 3 only for the two audit tools; wasm-tools (export PATH=${S}/bin:$PATH). No Lean toolchain: check a Lean name by grep under lean/CIRISHolon/. The machine has 4 cores and is shared: every run under nice -n 19, one at a time, at most 2 threads, none above 5 minutes.
The process these stakes live under: PROCESS.md sections 3, 4 and 5 (read them), and CLAUDE.md "How a campaign runs", already loaded for you. A full model of a stake that went through this life: conformance/unify/A9B_ENCOUNTER1_STAKE.md, its reviews study/forward/found.a9b.encounter/reviews/R1.md, R2.md, R3.md, its second instrument's sheet conformance/unify/a9b_encounter/SECOND_SPEC.md. The register of the programme's mistakes: conformance/gravity/MISFITS.md. The audit tools: python3 -B Audit/prereg_audit.py <stake> (must print ADMITTED) and python3 -B Audit/prereview_check.py <stake> (must print PASSED); Audit/PREREVIEW.md says what the second one checks.
The staked parameter points, which NO ONE may run before the freeze, on any instrument, for any reason:
${STAKES.map(s => `- ${s.id}: ${s.staked}.`).join('\n')}
Any other point may be run. A check that would need a staked point is described, not run.
`
const LENSES = [
  { n: 1, model: undefined, lens: `the physics and the derivations. Is each carrier well defined (the box, the class, the hops, the contact, the start states, the way out and back, the read)? Re-derive every cell value and every edge from the text alone (the one-pulse keep formula at each charge and axis; the count 6 (1 - keep); the held pair; the mirror identity P Theta and the two estimates of m; the forecast arguments) and say where your number differs. Does each line separate the hypotheses it names: is there a hypothesis a physicist would hold that lands in a region the draft gives to another? Does each kill follow from its branch? Is anything read on a lone walker that the spine proves of the set? Do the "Not claimed" sections claim too little or too much against what the lines can show?` },
  { n: 2, model: 'opus', lens: `the process and the words. Check each draft against PROCESS.md sections 3 to 5 item by item: the stake block's grammar and that exactly one answer fires per rule with NOT-READ first; thresholds on cell edges; the three relational rows; "Seen when this was written" against the banked records under conformance/unify/reader_explore/ (search them: is any staked point, or a point that fixes a staked read by arithmetic, already there? is every seen number that bears on a line listed?); each misfit row against the meaning of that id in conformance/gravity/MISFITS.md, and the registered misfits the draft does not name but should; each witness line against the Lean source; every gate has a plant that fails by an error in the thing it breaks and never by a timeout; the blind second instrument (rules 2 and 3 of section 5); the freeze commit rule (it changes only the FROZEN mark, status and frozen_at); the standing approval's limits (PROCESS.md section 7). Then the words: the repository's writing rules in CLAUDE.md.` },
  { n: 3, model: undefined, lens: `the instrument and the numbers. Can every gate and every read be made on the committed kernel through engine/kernel/walkers.mjs as it stands (read that host and conformance/unify/RCA_N_WALKER_CHECK.md): one walker reversed alone hop by hop, N = 1 on the walker kernel, relative coordinates at N = 3, a start in a named spin sector, a negative angle for a gate, hops left out for a plant? Build the smallest version of each gate you can at points that are not staked and see whether it can be red: run each gate's plant where that needs no staked point. Check every bar's derivation (1e-13 and 1e-11 from the walker kernel's record; 2.75e-10; 1.2e-12) and every cost estimate (time a non-staked box and scale). Can the second instrument's sheet be written with no value and no rule and still fix every convention a from-scratch program needs (which way each spin part moves, the class, the order of hop and pulse, normalisations)? List each convention the draft leaves open.` },
]
const REVIEW_SCHEMA = { type: 'object', properties: { stakes: { type: 'array', items: { type: 'object', properties: {
  id: { type: 'string' }, verdict: { type: 'string', enum: ['FREEZE-AS-IS', 'MEND', 'REDRAFT', 'DO-NOT-RUN'] }, must_fix: { type: 'integer' }, should_fix: { type: 'integer' }, file: { type: 'string' }, worst: { type: 'string' } },
  required: ['id', 'verdict', 'must_fix', 'should_fix', 'file', 'worst'] } } }, required: ['stakes'] }

phase('Attack')
const reviews = (await parallel(LENSES.map(L => () => agent(`You are reviewer R${L.n} of two stake drafts before they freeze. You have not seen the plan behind them and you owe their author nothing. A stake is a registration: every possible answer written before any look. Your job is to find every hole that would let a run be read wrongly, or that would make a line unable to fail.
${COMMON}
The two drafts (each draft 1, committed alone, not reviewed):
${STAKES.map(s => `- ${s.id}: ${s.file} (experiment ${s.exp})`).join('\n')}
Read each draft whole, then the records it cites, then attack it. Your lens, which you press hardest (the other two reviewers hold the other lenses, but report any hole you see): ${L.lens}
For each draft write your review, in the form of study/forward/found.a9b.encounter/reviews/R1.md (a first line with your verdict for that draft: FREEZE-AS-IS, MEND, REDRAFT or DO-NOT-RUN; what you checked and the numbers you got; then the holes, numbered H1.., each marked must-fix or should-fix, each with the section, the exact words at fault, why it is a hole, and the fix you propose), to:
${STAKES.map(s => `- study/forward/${s.exp}/reviews/R${L.n}.md`).join('\n')}
Write nothing else in the repository and do not edit the drafts. Do not commit. Return, for each draft, its id, your verdict, the counts of must-fix and should-fix holes, the review file's path and your worst hole in one sentence.`,
  { label: `R${L.n}${L.model ? ' (' + L.model + ')' : ''}`, phase: 'Attack', model: L.model, schema: REVIEW_SCHEMA })))).filter(Boolean)
log(`reviews in: ${reviews.length} of 3`)
if (reviews.length < 3) return { error: 'fewer than three reviews came back', reviews }

const state = STAKES.map(s => ({ ...s, draft: 1, verdict: 'OPEN', history: [] }))
let round = 0
while (state.some(s => s.verdict !== 'FREEZE') && round < 3) {
  round++
  const open = state.filter(s => s.verdict !== 'FREEZE')
  phase('Mend')
  const mend = await agent(`You mend ${open.length === 2 ? 'two stake drafts' : 'one stake draft'} after ${round === 1 ? 'three adversarial reviews' : 'an independent reader said the last mend does not freeze'}. This is mend ${round}.
${COMMON}
${open.map(s => `- ${s.id}: ${s.file} (experiment ${s.exp}), now draft ${s.draft}. Reviews: study/forward/${s.exp}/reviews/R1.md, R2.md, R3.md${s.history.length ? '; the reads of earlier mends: ' + s.history.map((_, i) => `study/forward/${s.exp}/reviews/MEND${i + 1}_READ.md`).join(', ') : ''}.`).join('\n')}
Do this for each draft above:
1. Read the draft and every review and read of it whole. Check each hole yourself before you act on it: a reviewer can be wrong. A hole that does not hold is answered "stands" with the reason and the check you ran. You may run any point that is not staked.
2. Mend every hole that holds, in the draft's text. Keep the draft's structure (the stake block, sections 0 to 14, the prereview block, the misfits, plants and witness lines). A criterion that changes (a rule, an answer, a cell, an edge, a bar, an expected value, what a gate counts as caught) changes with its derivation written beside it. Never take a number from a staked point: none has been run and none may be.
3. ${round === 1 ? 'Add a section "## 15. The mend: every hole and where it is fixed"' : `Add a section "## ${15 + round - 1}. Mend ${round}: every item of the reader and where it is fixed"`}: one row for every hole of every review${round > 1 ? ' still open and every item of the last read' : ''} (reviewer, hole, must or should, fixed where, or stands and why).
4. Set the title's mark and the stake block's status to "DRAFT ${'${n}'} (mend ${round}), not frozen, mend not read" with the new draft number (the present number plus one), and the paragraph under the title to say what this draft is: which draft it mends, by which commit, that three readers attacked draft 1 with their reviews at the paths above, and that the freeze waits on an independent read of this mend that says freeze and on the audit.
5. Run python3 -B Audit/prereview_check.py <stake> until it prints PASSED and python3 -B Audit/prereg_audit.py <stake> until it prints ADMITTED. Fix the draft, never the tools.
6. Commit each draft alone, with its own reviews and reads and nothing else, by exactly these two commands (paths in full; never add anything else):
   git add <the stake file> study/forward/<its experiment>/reviews
   git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "<ID> stake, draft <n> (mend ${round}, not frozen, mend not read): <one line saying what was mended>" -m "<two to five lines: the count of holes fixed and of holes that stand, the criteria that changed if any, the audit's and the pre-review's verdicts, and that no staked point has been run>" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RmimP6QAd5N6GNfsPMCay7" -- <the stake file> study/forward/<its experiment>/reviews
   If git reports that the index is locked, wait ten seconds and run it again.
Return, for each draft: its id, the new draft number, the commit's short hash, how many holes you fixed and how many stand, whether any criterion changed (list them), and the two audit verdicts as printed.`,
    { label: `mend ${round}`, phase: 'Mend', schema: { type: 'object', properties: { stakes: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, draft: { type: 'integer' }, commit: { type: 'string' }, fixed: { type: 'integer' }, stands: { type: 'integer' },
      criteria_changed: { type: 'array', items: { type: 'string' } }, audit: { type: 'string' }, prereview: { type: 'string' } },
      required: ['id', 'draft', 'commit', 'fixed', 'stands', 'criteria_changed', 'audit', 'prereview'] } } }, required: ['stakes'] } })
  if (!mend) return { error: `mend ${round} returned nothing`, state, reviews }
  for (const m of mend.stakes) { const s = state.find(x => x.id === m.id); if (s) { s.draft = m.draft; s.lastMend = m } }
  phase('Read')
  const read = await agent(`You are the independent reader of a mend. You did not write the drafts, the reviews or the mend, and you run on a different model from the mender. Your one question for each draft: does it freeze?
${COMMON}
${open.map(s => `- ${s.id}: ${s.file} (experiment ${s.exp}), draft ${s.draft}, committed at ${s.lastMend ? s.lastMend.commit : 'HEAD'} (mend ${round}). Its reviews: study/forward/${s.exp}/reviews/R1.md, R2.md, R3.md${s.history.length ? '; earlier reads: ' + s.history.map((_, i) => `MEND${i + 1}_READ.md`).join(', ') : ''}.`).join('\n')}
For each draft: read the draft whole and every review of it. For every hole the reviews name, find where the mend says it is fixed and check that the text is fixed there and that the fix opens no new hole; for every hole the mend says stands, check the reason. Then read the draft as a fresh adversary once more: one answer per rule; edges on cell edges; every gate able to fail and every plant failing by an error in what it breaks; every criterion with its derivation; nothing taken from a staked point; the second instrument blind, from a sheet with no value and no rule; the words. Re-derive the numbers you lean on. Run python3 -B Audit/prereg_audit.py and python3 -B Audit/prereview_check.py on it yourself.
Your verdict for each draft is one of: FREEZE (nothing must change before the freeze commit, which changes only the title's FROZEN mark, status and frozen_at); FIX-FIRST (list every item that must change, numbered M1.., each with the section, the words at fault and the fix; and should-fix items S1..); REDRAFT; DO-NOT-RUN. Be strict: a must-fix item is one that could let a run be read wrongly, make a line unable to fail, or break the process; a matter of taste is not one.
Write your read of each draft to study/forward/<its experiment>/reviews/MEND${round}_READ.md (first line: the verdict). Edit nothing else and do not commit. Return, for each draft, its id, your verdict, the counts of must-fix and should-fix items, and the file's path.`,
    { label: `read of mend ${round} (sonnet)`, phase: 'Read', model: 'sonnet', schema: { type: 'object', properties: { stakes: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, verdict: { type: 'string', enum: ['FREEZE', 'FIX-FIRST', 'REDRAFT', 'DO-NOT-RUN'] }, must_fix: { type: 'integer' }, should_fix: { type: 'integer' }, file: { type: 'string' } },
      required: ['id', 'verdict', 'must_fix', 'should_fix', 'file'] } } }, required: ['stakes'] } })
  if (!read) return { error: `the read of mend ${round} returned nothing`, state, reviews }
  for (const r of read.stakes) { const s = state.find(x => x.id === r.id); if (s) { s.verdict = r.verdict; s.history.push(r) } }
  log(`mend ${round}: ` + state.map(s => `${s.id} draft ${s.draft} ${s.verdict}`).join('; '))
  if (state.some(s => s.verdict === 'DO-NOT-RUN' || s.verdict === 'REDRAFT')) break
}
return { reviews, state }
