# PROCESS

How this programme finds things out, as it was run on 2026-12-18 and 2026-12-19. One document for a person or an agent
who has to run it. It is the copy of CIRISStudy's `PROCESS.md` that Study's `CLAUDE.md` says this repository holds,
with what going forward added. The incidents behind each rule are in `study/proposal/PROCESS_FORWARD.md`.

## 1. What it is for

Every piece of work serves **Meta-Goal M-1**, CIRIS's top goal: "Promote sustainable adaptive coherence enabling
diverse sentient beings to pursue flourishing." CIRISStudy (the programme's shared method and records) holds this
repository as one mission, with the question "when two walkers meet and separate, how much of their shared history do
we need to predict what happens next?", split into ten studies such as "Does one rule of the walk give the particles'
masses and the strengths of the forces?". Each study is answered by **registered questions**: plans written and
frozen before any look, each tied to a task in `GANTT.md` (the plan of work).

## 2. The six verbs

The programme's stages. A task is at the furthest stage its record supports.

| Verb | Done when |
|---|---|
| **Define** | the object is written as a Lean definition (Lean is the proof checker used here) |
| **Derive** | a constant or a dynamics follows from the definitions, in a proof or a registered computation |
| **Identify** | a derived quantity is named as something measured in nature, with the test that would decide the naming |
| **Prove** | the statement is checked in Lean with no `sorry` (an unfinished proof) and the standard axioms only |
| **Predict** | a number is registered before nature is measured, with what decides it and what kills it |
| **Explain** | each public word is kept, glossed or amended so that a reader with no physics can say it back (`PHILOLOGY_BACKPASS.md`) |

## 3. The eleven steps

Who does each: **the agent** (the session running the work), **a reviewer** (a fresh agent on a different model from
the writer, who has not seen the plan), **a blind author** (a separate session started outside the repository),
**the research lead** (the person who decides).

1. **Ask** (the research lead). Say what matters, what you want to know, what is not allowed, and whether to ask at
   all.
2. **Read** (the agent). Read what is already proved before planning anything: the Lean spine's step for the subject
   (`lean/CIRISHolon/StraightLine.lean`, `Forced.lean`). Give credit to whoever got there first. Take earlier records
   as true when they were written; check that each exists where it is named, and strengthen them after the chain of
   evidence is green.
3. **Stake** (the agent). Write the **stake** (the registration: every possible answer, written before any look) with
   a stake block code can read, the three relational rows (one thing or the set; which reader, kept or fresh; the
   joint measured or not), the lessons that apply, gates, plants and kills.
4. **Attack, mend, freeze** (three reviewers, the agent, a fourth reviewer). Three adversarial reviews; a mend that
   answers every hole; an independent read of the mend that says "freeze"; the audit; a freeze commit.
5. **Build** (the agent and a blind author). The agent writes the **instrument** (the program that measures). A blind
   author writes a **second instrument** from a sheet alone, and the two must agree.
6. **Check** (code). Every **gate** (a check that must pass before a result is read) has a **plant** (a planted
   fault) it must catch, by an error.
7. **Run** (code). The planned runs. A fault found now is fixed by an amendment, never by an edit.
8. **Score** (code). One answer per rule, in the stake's own answer words, with the path of its evidence. No headline.
9. **Conclude** (a reviewer, then the agent). An independent reader on a different model reads the results and writes
   the sentence that gets quoted. The agent checks each of the reader's claims before applying it.
10. **Rule** (the research lead). Decide what happens next: tell people, try again or stop. Nobody votes on a fact.
11. **Learn** (the agent, then the research lead). Guess why something went wrong and test the guess. A lesson
   becomes a row of `conformance/gravity/MISFITS.md` (the register of the programme's mistakes, which the audit reads).

## 4. A registration's life

1. **Draft.** The stake, committed alone, before any code. Thresholds sit on table cell edges; exactly one answer
   fires per rule.
2. **Three reviews**, by readers who have not seen the plan, at least one on a different model.
3. **Mend.** Every hole mapped to its fix in a section of the draft. Earlier drafts stay on file unchanged.
4. **Independent read of the mend**, on a different model from the mender: freeze, fix first, redraft or do not run.
   Anything but "freeze" goes back to 3.
5. **Audit.** `Audit/prereg_audit.py` admits it.
6. **Freeze commit.** It changes only the title's FROZEN mark, `status:` and `frozen at:`, and its message says so.
7. **Instrument**, then **gates with planted faults**, each plant failing by an error in what it breaks.
8. **Second instrument**, by the blind author, from the sheet. Its gate compares the two.
9. **Run**, gates first. A red gate means no rule is read.
10. **Results**: one answer per rule, evidence paths, every branch that fired.
11. **Independent read of the result**, before any headline. A defect it finds that no gate covered becomes a gate.
12. **Records**: Study records in `study/forward/<experiment>/` (statements, comparisons, links, uses), checked by
    Study's checker, with the list of older records that need another look.

**Amendments.** A change after the freeze is an amendment: committed alone, before any rerun, saying what had been seen.
Each gets an independent read on one question: does it change any criterion (a rule, an answer, a bar, an expected
value, or what a gate counts as caught)? If yes, its title says so and it goes to the research lead.

## 5. The thirteen rules

1. A registration is frozen only after three reviews, a mend, an independent read of the mend on a different model
   that says freeze, and the audit; the freeze commit changes only the status lines, because A9a's first draft was
   refused by all three readers and its second took six readings to freeze.
2. The second instrument's sheet fixes the box of quantities, the parameters and the output names and formats, gives
   no values, and does not state the rule under test, because A9a's sheet gave no box, SO(10)'s gave no names and A5's
   stated the fix.
3. The blind author runs as a separate session started outside the repository and logs what its harness loaded,
   because SO(10)'s author's harness loaded `CLAUDE.md`, which held two staked integers.
4. Every planted fault fails by an error in the thing it breaks, never by a timeout, because SO(10)'s plant PD4 stopped
   on a timeout with no position.
5. A mid-run amendment gets an independent read on whether it changes any criterion, because three did while saying
   they did not (SO(10) amendment 1, A5 amendment 2, B14a amendment 3).
6. After a run an independent reader on a different model reads the result before any headline, and the reader's
   claims are checked before they are applied, because readers were wrong repeatedly (A9a's plant value).
7. A defect the post-run read finds that no gate covered becomes a gate with the defect as its plant, because A5's
   profile left complete samples unzeroed and nothing caught it.
8. A prediction is a prediction only with what decides it and what kills it, registered before the measurement with
   every earlier comparison listed as seen, as DE-NU-1 was.
9. "Qualifies" from a proved result is support with a scope, not evidence against, because the evidence tool and the
   session's own reports both counted it against.
10. Statements are taken as true at generation and strengthened after a chain is green, because re-judging every
    record first left no chain finished (the research lead's ruling of 2026-12-18).
11. The three relational rows (one thing or the set; which reader, kept or fresh; the joint measured or not) are
    required in every stake, because they retired three lines of work (campaigns 131, 135, 118).
12. The paper is a blueprint: clean mathematics in the body, marks and markers, appendices generated at a named
    commit, because a hand-kept account drifts from the repository.
13. Owed tests are shown beside proved-and-identified results, because a proof that is not yet tested against nature
    has to show which test it owes.

## 6. The tools

| Tool | Command (from the repository root) |
|---|---|
| Pre-review check of a draft's own arithmetic | `python3 Audit/prereview_check.py DRAFT.md` |
| Registration audit (refuses a freeze) | `python3 Audit/prereg_audit.py STAKE.md` |
| Claims audit (every formal claim has a ledger row) | `python3 -B Audit/claims_audit.py` (`--report` for the to-do list) |
| Study's record checker | `python3 ../CIRISStudy/format/study.py check study/forward/<experiment>/held` |
| The forward workflow (stages plan, run, conclude, learn) | `study/workflows/study-forward.js` |
| Evidence tool (always `--no-write` on another's store) | `node tools/evidence/graph.mjs --no-write --tree main=. --plan-tree . VIEW` |
| Views | `--goals`, `--milestones`, `--path`, `--weak`, `--task ID --brief`, `--paper papers/one_walk/one_walk.tex`, `--appendix papers/one_walk/one_walk.tex`, `--predictions`, `--owed` |
| The paper's records and colours in one step | `tools/evidence/paper_statements.sh` |
| Land papers (records, then appendices and PDF, each at a clean commit) | `node tools/evidence/paper_land.mjs PAPER...` |
| Check landed papers at a commit or a tag | `node tools/evidence/paper_land.mjs --check PAPER... --rev REV` |
| Tool tests | `TMPDIR=<scratch> node tools/evidence/test.mjs` |

## 7. What is the research lead's alone

From `CLAUDE.md`: freezing or signing the declaration standard; a new family or kind; the Internet-Draft submission;
any outward post (issues, pull requests or messages to other projects, registrations with outside bodies); rulings on
blind (sealed) stakes, which stay unopened; publishing to the website; every word of a root document; every push.

**The standing approval of 2026-12-19** ("You have the approval to autonomously freeze and run the program from here")
covers freezing a stake once sections 3 and 4 have been done on it, and running it. It does not cover a changed
criterion, a bar changed after a look, a ruling on a sealed stake, a DOI, or anything outward.

## 8. The paper step

- **Blueprint form.** The body states the mathematics in ordinary notation and names no file and no formal
  declaration.
- **Marks.** Every numbered result carries one: proved and checked in Lean, computed, open, proved on paper, ruled
  (follows from an adopted principle). A computation made twice with equal outputs counts as replayed. The kinds are
  never mixed.
- **Markers.** A comment line under each result names its Lean declarations, its run, its stake and the results it
  uses. Code reads it.
- **Generated appendices.** F (formal declarations), C (computations), P (registrations), D (dependencies), made by
  `--appendix` at a named commit and pasted unedited; their first line names the commit.
- **Landing, in this order.** The body is final and committed. The landing is rehearsed: the appendices generated
  and pasted, the PDF rebuilt, the gates run (the claims audit), and every file put back, so a refusal commits
  nothing. The records are rebuilt at that commit and committed alone. The appendices are generated at the records'
  commit, pasted, the PDF rebuilt, and the papers committed together. `paper_land.mjs` does these steps and refuses a
  tree with changes not committed. Appendices or records made while the tree holds changes name a commit at which the
  paper's text is not the text they were made from: on 2026-12-19 the appendices said so in the paper and 168
  citations in the records named lines that did not resolve.
- **The tag.** The paper cites an archived snapshot: the git tag (for `papers/one_walk/one_walk.tex`, `one-walk` for
  the version of 19 December 2026 and `one-walk-2026-12-30` for its revision of 30 December 2026). The
  branch is merged with a merge commit, never a squash, and the tag sits on the merge. Between the commit the
  appendices name and the tag only the papers differ, so its Lean, code and records are the tag's;
  `paper_land.mjs --check PAPER... --rev one-walk-2026-12-30` checks the revision.
- **The archive.** The research lead registered the paper at Zenodo on 2026-12-19: 10.5281/zenodo.25430729 names
  that version, and 10.5281/zenodo.25430562 names the paper across its versions. On 2026-12-30 the research lead added
  the revision as a new version, 10.5281/zenodo.25807179. Each version of the record holds its tag's `one_walk.pdf`
  and `one_walk.tex`, byte for byte. A tag that is archived never moves: a later version of the paper
  takes a new tag, and the research lead adds it to the record as a new version.
- **Owed tests** sit beside the results that owe them.
