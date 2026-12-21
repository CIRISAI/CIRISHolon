export const meta = {
  name: 'reader-tier-contract-review',
  description: 'One adversarial review of the reader tier contract (SPEC_READER.md), then one pass of fixes with answers',
  phases: [{ title: 'Review', detail: 'a fresh agent attacks the contract' }, { title: 'Fix', detail: 'every item applied or answered in one pass' }],
}
const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel'
const S = '/tmp/claude-0/s/139123152730/scratchpad'
const W = S + '/work/tier-and-stake'
const COMMON = `
Where you work. The repository worktree is ${WT} (branch worktree-water-cube-relational-kernel). Work only there and in scratch. Never cd to the main checkout, never push, never open a pull request, never commit, never run git add -A, git commit -a, git checkout ., git reset, git clean or a bare git stash. Other agents are editing other files in this worktree at the same time: touch only the files this task names.
Scratch for anything temporary: ${S}/work/<a directory of your own>. Never write a scratch path into a file you leave in the repository.
Tools here: Node v22; wasm-tools 1.264.0 (export PATH=${S}/bin:$PATH). There is no Lean toolchain: check a Lean name by grep under lean/CIRISHolon/. The machine has 4 cores and is shared with other agents: run every long job under nice -n 19, one at a time, at most 2 threads.
Read CLAUDE.md at the worktree root first. The rules that bind this task: plain statements; no hedge words (may, might, suggests, appears, not yet, toy, conditional); every number carries its regime; no Python scripts (Node .mjs and bash only).
`
const REVIEW_SCHEMA = { type: 'object', properties: {
  verdict: { type: 'string', enum: ['FREEZE', 'FIX-THEN-FREEZE', 'REDESIGN'] },
  blockers: { type: 'integer' }, faults: { type: 'integer' }, notes: { type: 'integer' },
  review_file: { type: 'string' }, summary: { type: 'string' } }, required: ['verdict', 'blockers', 'faults', 'notes', 'review_file', 'summary'] }

phase('Review')
const review = await agent(`You are the one adversarial reviewer of a kernel tier's contract before it freezes. You have not seen its design discussion and you owe its author nothing.
${COMMON}
The contract under review: engine/kernel/SPEC_READER.md (a draft, committed alone at b523fe77). It specifies a new WebAssembly tier, kernel_reader_simd.wasm, that extends the relational SIMD family (engine/kernel/src_relational_simd/00_memory_simd.wat, 20_encounter_simd.wat, 50_marks_simd.wat; build script engine/kernel/build_relational_simd.sh; binary engine/kernel/kernel_relational_simd.wasm).
The model of a frozen contract and of its review: engine/kernel/SPEC_LADDER.md and engine/kernel/SPEC_LADDER_REVIEW.md. The style rules for fragments: engine/kernel/WAT_STYLE.md. The consumer of the 52-byte mark record: docs/holon-draw/kernel.js and docs/holon-draw/draw.js (the header comments give the record layout and what each byte means to the drawer).
A prototype written by the contract's author is in scratch at ${W}: fragments src_reader_simd/60_reader_simd.wat and 70_reader_marks_simd.wat, build_reader_simd.sh, kernel_reader_simd.wasm, its gate host t_reader.mjs, its plants host plants_reader_proto.mjs, twins t_twin.mjs and t_cis.mjs. You may read, build and run the prototype to test what the contract claims (copy it to your own scratch directory first; do not edit it in place). The contract must stand without it: after the freeze a second author writes the reference engine/kernel/reader_ref.mjs from the contract alone, never seeing the fragments, and the gates compare the kernel with that reference bit for bit.

Attack these, in this order, and say what you checked and how:
1. Can the reference be written from this text alone, bit for bit? Find every place where an operation order, a constant's bits, a rounding, a loop order, an index, a wrap, a table entry, an initial value, a buffer exchange or an error code is not fixed by the text. Test the sharpest ones by writing the few lines yourself from the text alone and comparing bytes with the prototype.
2. Memory: every base, size, alignment and the page arithmetic; overlaps; what the family's pages 0 to 47 hold and whether any reader export can write there outside what the text says.
3. Exports: the 59 names, their order and signatures against the text and against the prototype's module; each refusal code and when it fires; what each export may write.
4. Every gate G-RD0 to G-RD13: is its bar exact or a derived rounding count, and is the derivation right; can the gate fail; does each plant act on one term and turn its gate red by an error in the thing it breaks, never by a timeout.
5. Section 10 (what the tier states and does not state): is each statement carried by a gate, and is each stated with its regime.
6. The marks of section 6 against the drawer's own header: every byte of the 52-byte record.
7. The Lean names under "What it rests on": does each exist where it is named.
8. conformance/unify/TAGGED_RETURN1_STAKE.md gate G-TR6 reads one walker's free curve with rd_hop and rd_mode on a field of side 8 and 12 half-cells (class sides 4 and 6): does the contract give that gate what it needs (sides, a start state written by the host, the mode read's normalisation and sign)?
9. The words: the repository's writing rules.
Your numerical checks are your own programs in your scratch directory.

Write your review, as plain text in the form of the review inside SPEC_LADDER_REVIEW.md (a first line with the verdict FREEZE, FIX-THEN-FREEZE or REDESIGN and the counts; a "Verified" list of what you checked with the numbers you got; then Blockers B1.., Faults F1.., Notes N1.., each with the section, the exact words at fault, why it is a fault, and the fix you propose), to ${S}/review/SPEC_READER_review.txt. Do not edit the contract or any repository file. Return the verdict, the three counts, the path of the review file and a summary of at most 120 words.`,
  { label: 'contract-review', phase: 'Review', schema: REVIEW_SCHEMA })
if (!review) return { error: 'the review agent returned nothing' }
log(`contract review: ${review.verdict}, ${review.blockers} blockers, ${review.faults} faults, ${review.notes} notes`)
if (review.verdict === 'REDESIGN') return { review }

phase('Fix')
const fix = await agent(`You apply one adversarial review to a kernel tier's contract, in one pass, and answer every item.
${COMMON}
The contract: engine/kernel/SPEC_READER.md (draft at b523fe77). Its review, by a fresh agent, unchanged: ${S}/review/SPEC_READER_review.txt (verdict ${review.verdict}; ${review.blockers} blockers, ${review.faults} faults, ${review.notes} notes). The model of the result: engine/kernel/SPEC_LADDER_REVIEW.md (the review whole, then "The answers, item by item (applied in one pass)") and the frozen engine/kernel/SPEC_LADDER.md (its status paragraph).
The prototype the contract's numbers came from is in scratch at ${W} (fragments 60_reader_simd.wat and 70_reader_marks_simd.wat with copies in src_reader_simd/, build_reader_simd.sh, kernel_reader_simd.wasm, gate host t_reader.mjs, plants host plants_reader_proto.mjs, twins t_twin.mjs and t_cis.mjs; run its gates with: cd ${W} && export PATH=${S}/bin:$PATH && nice -n 19 node t_reader.mjs; build with ./build_reader_simd.sh). You may edit the prototype there: a builder will write the tier's fragments from the frozen contract with this prototype at hand, so keep the prototype in step with the contract. Before you change a prototype file, keep its present version beside it with the suffix .pre_review.

Do this:
1. Read the contract and the review whole. Check each blocker and each fault yourself before you apply it: a reviewer can be wrong, and a wrong item is answered "stands as written" with the reason and the check you ran.
2. Apply every blocker and fault that holds to the contract's text. Where an item changes what the kernel does (an operation order, a byte, a code, an export, a gate, a plant), change the prototype to match, rebuild it, and run its gates and its plants: every gate GREEN, the control GREEN, every plant caught. Where a "prototype:" number in the contract changes, replace it with the number the rebuilt prototype prints. Apply each note or answer it.
3. Do not widen a bar by hand: a bar changes only with its derivation. Do not add an export or move a byte the review did not ask for. If an item would change the ABI the pages use (an export's name, its arguments, the header words, the 52-byte record, the view record), apply it only when it is a blocker and say so first in your return.
4. Write engine/kernel/SPEC_READER_REVIEW.md: a title line "# SPEC_READER: its one adversarial review, and the answer to each item"; a short paragraph saying the review is of the draft at b523fe77 by a fresh agent that changed nothing in the repository; "## The review" with the review's text unchanged; "## The answers, item by item (applied in one pass)" with one answer for every B, F and N: applied (what changed, in which section) or stands (why, with the check).
5. In engine/kernel/SPEC_READER.md replace the status paragraph (the one that begins "DRAFT, not frozen, not reviewed.") with: "FROZEN 2026-12-21 after one adversarial review (\`SPEC_READER_REVIEW.md\`: <the verdict>; its <n> blockers, <n> faults and <n> notes applied in one pass, answered in the same file). It is committed before any fragment, reference, host or pin of the tier is in the repository. A prototype written by this contract's author exists outside the repository; every number marked "prototype" was printed by it and binds nothing. Names, offsets and operation order are binding: the gates compare bits." with the true verdict and counts.
6. Do not copy the binary into the repository: two page builders are using the stand-in at docs/holon-draw/kernel_reader_simd.wasm while you work, and it is replaced later in one step. Say in your return whether the bytes changed, with the new sha256 and size.
Do not commit. Return what you did.`,
  { label: 'contract-fix', phase: 'Fix', schema: { type: 'object', properties: {
    applied: { type: 'integer' }, stands: { type: 'integer' }, abi_changes: { type: 'array', items: { type: 'string' } },
    prototype_changed: { type: 'boolean' }, prototype_sha256: { type: 'string' }, gates: { type: 'string' }, plants: { type: 'string' },
    files_written: { type: 'array', items: { type: 'string' } }, summary: { type: 'string' } },
    required: ['applied', 'stands', 'abi_changes', 'prototype_changed', 'gates', 'plants', 'files_written', 'summary'] } })
return { review, fix }
