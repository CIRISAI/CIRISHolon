# CIRISHolon: A Relational Quantum Walk Theory of Matter

**One walk. No outside reader. Matter is what closes.**

Start with a reversible walk on a grid. We can ask which waves return, what a description
must remember when two walkers meet, and whether the joint motion produces the particles
we observe. The first question has an arithmetic answer. The second has a test we can
apply in one step. The third requires measurements on the interacting walk.

## The argument

A pattern moves at most one cell per frame. Three frames turn the directions through all three places and make a beat. Now let two patterns meet. They separate, but a later encounter can make their shared history visible again. If two descriptions agree about one walker today and disagree about its next step, what did the description leave out?

**Paper III answers that question.** Retain the correlations needed to predict the next step. Paper IV constructs the encounters that bring them back. Paper V asks which returns persist as particles and how fast they travel. Paper VI takes that spectrum, in one set of units, to the first frame and the observable sky.

## The paper

[**One walk: the object, its constants, and what they are named**](one_walk/one_walk.tex) (19 December 2026, revised 30 December 2026; [PDF](one_walk/one_walk.pdf); the revision is [doi:10.5281/zenodo.25807179](https://doi.org/10.5281/zenodo.25807179), and the version of 19 December is [doi:10.5281/zenodo.25430729](https://doi.org/10.5281/zenodo.25430729)). Define, derive, identify, prove, predict, in one article, with the story as an afterword: every result numbered, each proved one checked in Lean (Appendix F), each computation replayed (Appendix C), each prediction preregistered (Appendix P). The six papers below are the treatise it summarises.

Zenodo holds both versions of the paper, each one's PDF and LaTeX source byte for byte: the version of 19 December 2026, at the git tag one-walk, and the revision of 30 December 2026, at the git tag one-walk-2026-12-30. The text here is the revision, which adds Theorems 4.16 to 4.20, on the hands of the corners, the reader beside a corner and the reader at the neutrino rule's rows, and Computation C.8, the registered read of the engine's reader at those rows at its own angle. [10.5281/zenodo.25807179](https://doi.org/10.5281/zenodo.25807179) names the revision, [10.5281/zenodo.25430729](https://doi.org/10.5281/zenodo.25430729) names the version of 19 December, and [10.5281/zenodo.25430562](https://doi.org/10.5281/zenodo.25430562) names the paper across its versions. The repository at a version's tag holds the Lean, the code and the records that version's appendices cite.

## Three parts, six papers

These are the technical outlines and evidence map for the series. The [original manuscripts, PDFs, checks and drafts](../archive/2026-12-15f/papers/) are preserved together.

| Part | Paper | Source material and result |
|---|---|---|
| I · Exact microscopic structure | [I. Rigidity and exact recurrence in three-dimensional quantum walks](I.md) | 1 + 2. DISC-01–DISC-02: distinguish conjugacy from loss of the unit bound. Classify periods and multiplicities on every grid. |
| I | [II. Cyclic cubic quantum walks: symmetry, exact thirds and the sixteen-state carrier](II.md) | 3 + 5 + geometry of 7. DISC-03–DISC-06: derive the beat polynomial, 24 symmetries, weighted thirds, unique table reading and translation classes. |
| II · Relational closure and interacting dynamics | [III. What must an object retain? Predictive closure and obstructions in reversible quantum walks](III.md) | 0 + order algebra of 6 + obstructions of 7 + fixed axis of 8. DISC-07–DISC-09: locate the one-class obstruction, reverse the step order under CPT and construct the invariant hull. |
| II | [IV. Local encounters, interacting returns and exact reductions of many-body quantum walks](IV.md) | DISC-10–DISC-13: compare two schedules, test transfer, reduce the two-body problem to 24 ports and bound the many-body truncation. |
| II | [V. Persistent excitations, flavour and the common propagation cone](V.md) | 4 + spectral content of 8 + carrier draft. DISC-14–DISC-15: separate cone equivalence and mass positivity from physical measurements of poles and currents. |
| III · Unification and cosmology | [VI. The whole: unified coupling, the first frame and the observable universe](VI.md) | Cosmology of 6 + matching of 7 + whole draft. Connect the spectrum to one thermal history and independent observations. |

## How to read the evidence

Use the DISC-01–DISC-15 keys in the [ledger](CLAIMS.tsv) to find a result across papers.
`PROVED` records the matching Lean statement. `ABSENT` means there is no matching Lean
statement in the audit; read the cited analytic argument where one exists. `NARROWER`
identifies a smaller formal scope. `RUN` points to a calculation in a specified regime.
`OWED` names the test needed to establish the claim. Several results need more than one row.

For example, the **all-grid classification** is an analytic argument. The **32-grid census**
is a Lean theorem. A **finite-volume return** is a measured amplitude. A **particle** needs
an identified source, a pole with physical weight and control of the limiting procedure.
The [prior-art comparisons](../PRIOR_ART.md) give the starting points and attributions.

The [publication milestones](../GANTT.md) are cumulative. M1 checks the mathematical papers;
M2 adds the common encounter rule and reproducible dynamics. M3 and M4 separate the charged
excitation from the common speed. M5 joins flavour, matching and cosmology.

## Dependencies and parallel writing

```mermaid
flowchart LR
    I[I · Free walk] --> II[II · Beat and copies]
    II --> IV[IV · Local return]
    III[III · Closure theorem] --> IV
    II --> R[Reference carriers and price controls]
    III --> R
    IV --> V[V · Physical spectrum]
    R --> V
    II --> W[Whole-record arithmetic]
    V --> VI[VI · Unification and sky]
    W --> VI
```

The free mathematics in I–II stands independently of phenomenology. Write the abstract theorem in III alongside it; its cubic examples use II. Build IV and the reference calculations in parallel. Within V, separate the pole search, flavour analysis and gauge response, then join them on the same identified state. The whole-record arithmetic in VI can proceed alongside V. Its physical matching uses V's spectrum.

## One operator, one record

For each physical claim name the joint update, state, observable, units and limit. A change of representation needs an exact map. A reduction needs a bound on the lost response. A different operator is a comparison until its relation to the joint walk is established. In particular, the rank of a rate matrix, the rank of a return algebra and the number of physical poles answer different questions.

| Record | Use |
|---|---|
| [Claims ledger](CLAIMS.tsv) · [audit](../Audit/claims_audit.py) | Statements, theorem names, run records and obligations. The original claim IDs retain their source lineage. |
| [End-to-end assembly](../lean/CIRISHolon/RelationalEndToEnd.lean) · [physical bridges](../conformance/unify/ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md) | Separate the assembly theorem from the physical hypotheses it consumes. |
| [Steelman](../STEELMAN.md) · [prior art](../PRIOR_ART.md) · [dependency graph](../GANTT.md) | Full case, attribution and work shared across the six papers. |
| [The Tower](../archive/2026-12-15f/papers/tower/tower.pdf) · [reviews](../archive/2026-12-15f/papers/tower/) · [original ledger](../archive/2026-12-15f/papers/tower/CLAIMS.tsv) | The unified exposition and its original review record. Arabic paper numbers refer to this edition; Roman numerals identify the six papers. |
