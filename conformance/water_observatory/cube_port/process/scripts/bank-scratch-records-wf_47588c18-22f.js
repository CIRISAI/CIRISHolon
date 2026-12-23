export const meta = {
  name: 'bank-scratch-records',
  description: 'Inventory the session scratch folder, commit every record worth keeping into the branch as conformance records, and check that nothing is left only in scratch',
  phases: [
    { title: 'Inventory', detail: 'four readers classify every scratch file: record, in repo, derived, in use, tool, skip' },
    { title: 'Place', detail: 'one agent copies the records to their destinations, writes the READMEs, commits per area' },
    { title: 'Verify', detail: 'an independent completeness critic on a different model, then one fix round if gaps' },
  ],
}

const W = args.worktree
const S = args.scratch
const SD = args.session_dir
const NOW = args.now
const WATER = 'conformance/water_observatory/cube_port/'
const READER = 'conformance/unify/reader_tier/'
const EXPLORE = 'conformance/unify/reader_explore/'
const ALLOWED = [WATER, READER, EXPLORE]

const LAYOUT = `Destination layout (fixed; use only these prefixes, relative to the worktree root):
- ${WATER} : the water-cube port's working records.
  - design/      design drafts: tiers-and-water.md and its check, cube-port.md, cube-on-s5.md, s5-build.md (the S5a plan), s5-amend2.md (draft of SPEC_S5 Amendment 2), world-model.md, world-model-delta.md, BRIEF.md
  - digests/     the research digests that fed the synthesis
  - reviews/     review texts about S5 and the cube (for example s5-amend2_review.txt)
  - work/<name>/ programs and outputs of a scratch work directory (cube-port, world-model, world-model-delta, tiers, kernel-relational, kernel-contact-walkers-collective, paper-identify-predict-words)
  - pages_wip/   page work in progress: the untracked docs files, screenshots, the local site test, shot.mjs
  - process/     the session's workflow scripts and their result files
- ${READER} : the reader tier's working records.
  - design/      tier-and-stake.md and the lead's spec drafts (lead/specA.md, lead/specR.md) and the lead's edit programs
  - reviews/     SPEC_READER_review.txt (unless identical to a committed file)
  - prototype/   the prototype's sources, hosts, gate and plant logs (scratch work/tier-and-stake)
  - review_work/<name>/  rd-adversary, rev-reader, rd-review-apply
  - proto/ and kbuild/   the early prototype files
  - amend1_snapshot/     a text snapshot of work/amend1 (in use by the running amendment workflow)
- ${EXPLORE}<name>/ : explorer material not already committed there; match the layout of the directories already in it.`

const POLICY = `Policy:
- Read only in this phase. Do not copy, move, edit or delete anything. Ignore the directory ${S}/records-bank/ (this workflow's own output).
- Size: a text record up to 1 MB per file. A binary (.wasm, .png) only if at most 256 KB and either its digest is cited in a record or it is a screenshot of the page work. Anything larger: class skip_size, with sha256 and bytes.
- Python: no .py file enters the repository (the repository's rule: no Python campaign scripts). Class skip_python, with sha256.
- Private data: a file that contains a person's email address, a token, a key or a password is class skip_private (say which pattern, never quote the value).
- A file already committed with the same sha256 (search the worktree with git ls-files and sha256sum by file name) is class in_repo, with its repository path.
- Rebuildable output (build trees, target directories, node_modules, exports or clones of the repository at a commit, a .wasm built from sources that are themselves recorded) is class derived, with a one-line rebuild recipe.
- A build or working tree of a running workflow is class in_use_build (skipped now: the running workflow commits its products). Text drafts inside in-use areas (.md, .txt, .mjs, .wat, .log, .json, .tsv, .out) ARE records: snapshot them, state 'snapshot at ${NOW} of in-progress work'.
- Downloaded tools are class tool. Server logs, pid files, empty files, editor backups are skip_other.
- You may classify a whole directory at once (kind 'dir') when every file in it has the same class and the same reason; list records file by file, each with its sha256, bytes, destination path and a one-line description and state (final, snapshot of in-progress work, or superseded by <file>).
- Running workflows and their areas:
  - S5a build (water tier on the kernel): design/m0a, design/fork65, design/frag65, design/fraghead, a2s0/, review/s5a2/, target_m0a/ are its build and working trees; design/s5-build.md, design/s5-amend2.md, review/s5-amend2_review.txt are its text drafts.
  - Cube redesign and viscosity stake: design/cube-on-s5.md, design/world-model-delta.md, work/world-model-delta/ are in progress.
  - Derive and amend (the reader tier's bar and the relational family's pulse places): work/amend1/ is in progress.
- Write your full result as JSON to ${S}/records-bank/inventory-<slice name>.json (create the directory) as well as returning it.`

const SLICES = [
  { name: 'A-design-lead-digests-process', paths: [
    `${S}/design/ (all of it; the in-use subtrees named in the policy may be classified as whole directories)`,
    `${S}/lead/`, `${S}/digests/`, `${S}/BRIEF.md`, `${S}/wf/`,
    `${SD}/scripts/*.js (the session's workflow scripts)`, `${SD}/wf_*.json (the session's finished workflow results)`,
  ] },
  { name: 'B-reader-tier-work', paths: [
    `${S}/work/tier-and-stake/`, `${S}/work/rd-adversary/`, `${S}/work/rev-reader/`, `${S}/work/rd-review-apply/`,
    `${S}/work/amend1/ (in use)`, `${S}/proto/`, `${S}/kbuild/`,
  ] },
  { name: 'C-cube-world-explore-pages', paths: [
    `${S}/work/cube-port/`, `${S}/work/world-model/`, `${S}/work/world-model-delta/ (in use)`, `${S}/work/tiers/`,
    `${S}/work/kernel-relational/`, `${S}/work/kernel-contact-walkers-collective/`, `${S}/work/paper-identify-predict-words/`,
    `${S}/explore/ (compare against ${W}/${EXPLORE}, already committed in e7a1ef73)`, `${S}/shots/`, `${S}/site/`, `${S}/shot.mjs`, `${S}/work_chk.mjs`,
    `${W}/docs/holon-draw/kernel_reader_simd.wasm, ${W}/docs/water-cube/cube.mjs, ${W}/docs/water-cube/smoke.mjs (untracked files in the worktree: records to copy into ${WATER}pages_wip/ or ${READER}prototype/, never moved)`,
  ] },
  { name: 'D-reviews-builds-tools-rest', paths: [
    `${S}/review/ (review/s5a2/ is in use)`, `${S}/a2s0/ (in use)`, `${S}/bank/`, `${S}/dl/`, `${S}/bin/`, `${S}/target/`, `${S}/target_m0a/ (in use)`,
    `${S}/http.log, http.pid, http2.log, http2.pid`,
    `every other top-level entry of ${S} (run ls -A ${S}) not named in these slices: A covers design/ lead/ digests/ BRIEF.md wf/; B covers work/tier-and-stake work/rd-adversary work/rev-reader work/rd-review-apply work/amend1 proto/ kbuild/; C covers work/cube-port work/world-model work/world-model-delta work/tiers work/kernel-relational work/kernel-contact-walkers-collective work/paper-identify-predict-words explore/ shots/ site/ shot.mjs work_chk.mjs. Also any work/ subdirectory not named in B or C.`,
  ] },
]

const ENTRY = {
  type: 'object',
  properties: {
    path: { type: 'string' },
    kind: { type: 'string', enum: ['file', 'dir'] },
    bytes: { type: 'number' },
    cls: { type: 'string', enum: ['record', 'in_repo', 'derived', 'in_use_build', 'tool', 'skip_other', 'skip_private', 'skip_python', 'skip_size'] },
    dest: { type: 'string' },
    desc: { type: 'string' },
    state: { type: 'string' },
    sha256: { type: 'string' },
    note: { type: 'string' },
  },
  required: ['path', 'kind', 'cls', 'desc'],
}
const INV_SCHEMA = {
  type: 'object',
  properties: {
    slice: { type: 'string' },
    entries: { type: 'array', items: ENTRY },
    readme_notes: { type: 'string' },
    json_path: { type: 'string' },
  },
  required: ['slice', 'entries', 'readme_notes', 'json_path'],
}
const PLACE_SCHEMA = {
  type: 'object',
  properties: {
    commits: { type: 'array', items: { type: 'object', properties: { sha: { type: 'string' }, subject: { type: 'string' }, files: { type: 'number' }, bytes: { type: 'number' } }, required: ['sha', 'subject'] } },
    copied: { type: 'number' },
    not_copied: { type: 'array', items: { type: 'object', properties: { path: { type: 'string' }, why: { type: 'string' } }, required: ['path', 'why'] } },
    rewrites: { type: 'array', items: { type: 'string' } },
    notes: { type: 'string' },
  },
  required: ['commits', 'copied', 'not_copied', 'notes'],
}
const VERIFY_SCHEMA = {
  type: 'object',
  properties: {
    verdict: { type: 'string', enum: ['COMPLETE', 'GAPS'] },
    gaps: { type: 'array', items: { type: 'object', properties: { path: { type: 'string' }, problem: { type: 'string' }, fix: { type: 'string' } }, required: ['path', 'problem', 'fix'] } },
    checks: { type: 'string' },
  },
  required: ['verdict', 'gaps', 'checks'],
}

phase('Inventory')
const inv = (await parallel(SLICES.map(s => () => agent(
`You are taking inventory of one slice of a Claude session's scratch folder, ${S}, so that everything worth keeping is committed into the branch of the worktree ${W} and pushed. The research lead asked for everything to be pushed. The time is ${NOW}.

Your slice is "${s.name}":
${s.paths.map(p => '- ' + p).join('\n')}

Descend into every directory of your slice and classify every file (or a whole directory, where the policy allows). Use find, ls, sha256sum, head, git -C ${W} ls-files and git -C ${W} log as needed.

${LAYOUT}

${POLICY}

Return the slice name, every entry, readme_notes (a short paragraph per destination directory you used: what the material is and where it came from, for the README), and json_path (the file you wrote).`,
  { label: `inventory ${s.name}`, phase: 'Inventory', schema: INV_SCHEMA })))).filter(Boolean)

const all = inv.flatMap(r => r.entries)
const records = all.filter(e => e.cls === 'record')
const seen = new Map()
const problems = []
for (const e of records) {
  if (!e.dest) { problems.push(`no destination: ${e.path}`); continue }
  if (!ALLOWED.some(p => e.dest.startsWith(p))) problems.push(`destination outside the layout: ${e.dest} (from ${e.path})`)
  if (seen.has(e.dest)) problems.push(`two sources for one destination ${e.dest}: ${seen.get(e.dest)} and ${e.path}`)
  else seen.set(e.dest, e.path)
}
const bytes = records.reduce((a, e) => a + (e.bytes || 0), 0)
const counts = {}
for (const e of all) counts[e.cls] = (counts[e.cls] || 0) + 1
log(`inventory: ${inv.length}/4 slices; ${all.length} entries; ${records.length} records, ${(bytes / 1e6).toFixed(2)} MB; classes ${JSON.stringify(counts)}; ${problems.length} layout problems`)
if (inv.length < SLICES.length) log(`slices missing: ${SLICES.map(s => s.name).filter(n => !inv.some(r => r.slice === n)).join(', ')}`)

phase('Place')
const placed = await agent(
`You are committing a Claude session's scratch records into the branch of the worktree ${W}, so that they are pushed with it. The research lead asked for everything to be pushed. The time is ${NOW}.

The inventory is in the JSON files ${inv.map(r => r.json_path).join(', ')} (one per slice). The records to copy are the entries of class 'record'. The script that merged them found these layout problems; settle each one sensibly within the layout (rename a destination, never drop a record silently) and list what you did in notes:
${problems.length ? problems.map(p => '- ' + p).join('\n') : '- none'}

Readme notes from the inventory, per slice:
${inv.map(r => `[${r.slice}] ${r.readme_notes}`).join('\n\n')}

${LAYOUT}

Do this:
1. Copy each record to its destination with cp -p (mkdir -p first). Copy, never move. Do not change anything in ${S} or anywhere in the worktree outside the three destination prefixes. Do not touch the untracked files under docs/ in place (copy them only).
2. Check what you copied: no .py file; no file over 1 MB unless the inventory justified it; no binary over 256 KB; no email address of a person, token, key or password (grep with a regular expression for email addresses and for common secret patterns; if one is found, do not commit that file and list it in not_copied with the pattern's kind, never the value). In copied .sh and .rs files under conformance/, the repository's CI forbids the string of a session scratch path: replace the scratch prefix with "\${SCRATCH:?}" (sh) or a relative path (rs), and list each rewrite in rewrites and in the README.
3. Write README.md in ${WATER} and in ${READER} (and update the README of ${EXPLORE} if you add to it). Each README says in plain words what the directory holds: the session's working files of 2026-12-21, banked from the session's scratch at ${NOW} so that they are pushed with the branch. It has a table of every file (path, what it is, state: final, snapshot of in-progress work, or superseded by which file), and a table of what was not copied (scratch item, class, reason, and its sha256 or how to rebuild it, or which running workflow commits its product). No hedge words; plain statements.
4. Commit, one commit per destination area, with git add -- <dir> (add -f only for small text records caught by a generic ignore rule; list them in notes) and then git commit --only -m <message> -- <dir>. Other workflows commit in this worktree at the same time: commit only your own paths, and if index.lock is held, wait 3 seconds and retry, up to 20 times. Never run git stash, reset, checkout, rebase, or push. Messages, each ending with a blank line and then these two trailer lines exactly:
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RmimP6QAd5N6GNfsPMCay7
   - ${WATER}: "Records: the water-cube port's working files of 2026-12-21, banked from the session's scratch" with a body listing the groups (the tier synthesis and its check, the cube's port and redesign, the S5a plan with Amendment 2's draft and review, the world model's drafts, the research digests, the workflow scripts and results, the pages in progress) and counts.
   - ${READER}: "Records: the reader tier's working files of 2026-12-21, banked from the session's scratch" with a body listing the groups (design and the contract's drafts, the prototype with its gate and plant logs, the adversary and review work, the snapshot of the amendment's work) and counts.
   - ${EXPLORE} additions, if any: "Records: the reader explorers' remaining files of 2026-12-21".
5. Return the commits (sha, subject, files, bytes), the number of files copied, what was not copied and why, the rewrites, and notes.`,
  { label: 'place and commit', phase: 'Place', schema: PLACE_SCHEMA })

phase('Verify')
const verify = (extra) => agent(
`You are an independent completeness critic. A Claude session's scratch folder ${S} was inventoried and its records were committed into the branch of the worktree ${W} (commits: ${(placed && placed.commits || []).map(c => c.sha + ' ' + c.subject).join('; ') || 'none reported'}). The inventory is in ${S}/records-bank/inventory-*.json. Your job is to find anything worth keeping that is still only in scratch, and any fault in what was committed. Read only; change nothing.${extra || ''}

Check, and report each gap with the path, the problem and the fix:
1. Every file under ${S} (excluding ${S}/records-bank/) and the files ${SD}/scripts/*.js and ${SD}/wf_*.json is accounted for by an inventory entry (itself or a directory above it). Walk with find and compare.
2. Every entry of class 'record' is committed at its destination (git -C ${W} ls-files) with the same sha256 as the scratch file, unless the scratch file changed after the copy (an in-progress file: then report it as 'changed since copy', fix 'recopy after its workflow finishes', not as a fault).
3. The classes are right: a draft, review, report, digest, plan or program that documents work is not classed derived or skip_other; a class derived item really can be rebuilt from what is committed or recorded (name the source); in_repo items really are identical to a committed file.
4. The commits touch only ${WATER}, ${READER} and ${EXPLORE} (git -C ${W} show --stat for each).
5. No committed .py file; no committed .sh, .py or .rs file under conformance/ contains the string /tmp/claude; no email address of a person, token, key or password in the committed files; no file over 1 MB without a stated reason; no binary over 256 KB.
6. Each README lists every file of its directory and every item not copied.

Return COMPLETE when there are no gaps, otherwise GAPS with each gap, and a short account of the checks you ran with their counts.`,
  { label: 'completeness critic', phase: 'Verify', schema: VERIFY_SCHEMA, model: 'sonnet' })

let ver = await verify('')
let fix = null
let ver2 = null
if (ver && ver.verdict === 'GAPS' && ver.gaps.length) {
  log(`critic: ${ver.gaps.length} gaps; one fix round`)
  fix = await agent(
`The completeness critic found these gaps in the scratch records committed into the worktree ${W} (inventory in ${S}/records-bank/; layout and rules below). Fix each real gap in one more commit per destination area touched, with git commit --only -- <dirs> and the same two trailer lines (Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> and Claude-Session: https://claude.ai/code/session_01RmimP6QAd5N6GNfsPMCay7), subject "Records: the scratch records' gaps closed (completeness check of ${NOW})". A gap you judge not real: say why in notes. 'Changed since copy' items of a running workflow: leave them, list them in notes. Retry on index.lock. Never stash, reset, checkout, rebase or push.

${LAYOUT}

Gaps:
${JSON.stringify(ver.gaps, null, 1)}`,
    { label: 'fix gaps', phase: 'Verify', schema: PLACE_SCHEMA })
  ver2 = await verify(` A fix round has already run (commits: ${(fix && fix.commits || []).map(c => c.sha).join(', ') || 'none'}); check again from scratch.`)
}

return {
  inventory: { slices: inv.map(r => r.slice), entries: all.length, records: records.length, mb: +(bytes / 1e6).toFixed(2), counts, problems },
  placed,
  verify: ver,
  fix,
  verify2: ver2,
}
