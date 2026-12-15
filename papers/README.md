# CIRISHolon: A Relational Quantum Walk Theory of Matter

**One walk. No outside reader. Matter is what closes.**

CIRISHolon is a microscopic theory of matter built from a reversible cubic walk and local encounters. The geometry supplies the beat, the thirds, the sixteen and the three copies. Relational closure supplies the criterion for what must be retained for a thing to remain a thing. The interacting return supplies the spectrum. The common effective cone supplies the propagation geometry. The unified theory and the whole-record law carry the construction from the cell to the sky.

## The argument

A pattern moves at most one cell per frame. Three frames turn the directions through all three places and make a beat. Now let two patterns meet. They separate, but a later encounter can make their shared history visible again. If two descriptions agree about one walker today and disagree about its next step, what did the description leave out?

**Paper III answers that question.** Retain the correlations needed to predict the next step. Paper IV constructs the encounters that bring them back. Paper V asks which returns persist as particles and how fast they travel. Paper VI takes that spectrum, in one set of units, to the first frame and the observable sky.

## Three parts, six papers

These are the technical outlines and evidence map for the series. The [original manuscripts, PDFs, checks and drafts](../archive/2026-12-15f/papers/) are preserved together.

| Part | Paper | Source material and result |
|---|---|---|
| I · Exact microscopic structure | [I. The cubic quantum walk: causal propagation, dispersion and exact returns](I.md) | 1 + 2. Keep the mathematics intact. Establish the free walk and classify its returns. |
| I | [II. The fifteen-hop beat: exact thirds, the sixteen and three translation copies](II.md) | 3 + 5 + the geometry of 7. Construct the carrier on which encounters act. |
| II · Relational closure and interacting dynamics | [III. From measurement to encounter: predictive closure in reversible quantum walks](III.md) | 0 + exact order algebra of 6 + obstructions of 7 + fixed-axis result of 8. Prove the criterion for retaining a joint state. |
| II | [IV. Local encounters on the cubic beat: the three-copy return algebra and the relational kernel](IV.md) | Interior schedules, joint contact law, return tests and executable kernels. Establish which copy channels communicate. |
| II | [V. The physical spectrum of the relational walk: poles, flavour and the effective cone](V.md) | 4 + spectral content of 8 + carrier draft. Identify excitations, currents, mixing and propagation from the same evolution. |
| III · Unification and cosmology | [VI. The whole: unified coupling, the first frame and the observable universe](VI.md) | Cosmology of 6 + matching of 7 + whole draft. Connect the spectrum to one thermal history and independent observations. |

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
