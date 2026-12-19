# A9a: the local state of a cell, the state of the set of occupants with its reader (LOCAL-STATE-2)

DRAFT 2, MEND 1. Not frozen. No run has been made. Written 2026-12-19 by the forward study of GANTT task A9a
(`GANTT.md:126`). Draft 2 (b07610b1, Lean at 77a0d760) was attacked at step 4 by three readers who had not seen the
plan; all three said "fix first". This text is draft 2 with every hole mended or answered (section 15 maps each hole
to its mend). No one has reviewed the mend. It replaces draft 1 (`conformance/unify/A9A_LOCAL_STATE_STAKE.md` at
658e11b1), which all three readers refused because it repeated the relational misfits in its own types. Draft 1 stays
on file unchanged, as the history.

The intended definitions and statements are in `lean/CIRISHolon/LocalStateDraft.lean`. The root `lean/CIRISHolon.lean`
does not import that file. The mended file was elaborated on this machine with `lake env lean
CIRISHolon/LocalStateDraft.lean`, run from `lean/` (Lean 4.14.0, Mathlib at the revision `lakefile.toml` pins):
exit 0, 0 errors, and 19 warnings that a declaration uses `sorry`. Each of the 19 is a statement this stake stakes, to
be proved or refuted after the freeze (section 3, OWED). A `sorry` is allowed in that draft file and nowhere else.

The house rule is "do not run `lake build`" (`CLAUDE.md`, "Building and running"). So the file was checked with
`lake env lean`. Because the root does not import the file, neither CI's Lean job nor `Audit/AxiomAudit.lean` sees
it. The axioms are printed instead by `conformance/unify/a9a_local_state/print_axioms.sh`, which copies the file to a
temporary file, appends `#print axioms` for each of its 63 theorems and lemmas, and elaborates the copy. Result on the
mended draft: 43 declarations use only `propext`, `Classical.choice` and `Quot.sound` (or a subset); 20 print
`sorryAx`: the 19 owed statements and `sector_closed_of_relabel`, which is proved from the owed `sectorProj_idem`.

## WHY THIS WORK, top down

Study's Meta-Goal (numbered one there), "Promote sustainable adaptive coherence enabling diverse sentient beings to pursue flourishing". Under it is
CIRISHolon's mission: "when two walkers meet and separate, how much of their shared history do we need to predict what
happens next?" Under that is Study's study holon-unify: "Does one rule of the walk give the particles' masses and the
strengths of the forces?" Under that is the milestone M2, the interacting theory, on the route to M4. A9a heads the
critical chain there: A9a, then A9b, A10, A14, A11. A9b, A10, B7a and B17a wait on it directly, and 32 tasks wait on
it in all.

This task fixes the space on which "two walkers meet" is written, with the reader that keeps their shared history
inside it, and asks, on one retained view, whether that reader is needed: whether the set's description without its
reader closes frame to frame when the reader is kept. A9b's encounter then has a state to act on, and the stake says
which part of the history that state must carry.

## The stake block

```
task: A9a
experiment: found.a9a.local_state_2
campaign: none yet (GANTT A9a; first of the chain A9a, A9b, A10, A14, A11)
status: draft 2 mend 1, not reviewed, not frozen
frozen_at: at freeze
supersedes: draft 1, conformance/unify/A9A_LOCAL_STATE_STAKE.md at 658e11b1 (refused: found.a9a.local_state.choice.redraft)
structural.SIGN: not a rule. sector_closed_of_relabel (proved from the owed sectorProj_idem): every operator that commutes with every relabelling closes BOTH sectors; R1..R3 are such commutations, so they select no sign by a theorem. active_exchange_eq_swap (proved): the record's permutation travel imprints no exchange phase. Read as owed theorems, PROVED / REFUTED / NOT DECIDED.
rule.READER.quantity: on ONE retained view R (the set's modes, the reader traced), for each kept placement (perWalker, perSite): whether the kept reader leaves R different from the fresh reader's channel on some sector state (walker_kept_not_divisible, site_kept_not_divisible), with the reader-free control (theta = 0) required to leave them equal (walker_noread_divisible, site_noread_divisible); N = 1, 2, 3
rule.READER.answers: NOT-READ | NOT-DECIDED | CONTROL-BROKEN | KEPT-NEEDED-BOTH | KEPT-NEEDED-WALKER-ONLY | KEPT-NEEDED-SITE-ONLY | KEPT-NOT-NEEDED
rule.READER.expected: KEPT-NEEDED-BOTH; forecast from the paper arithmetic at N = 1 (kept: cos(pi/2) = 0; fresh: (sqrt 3/2)^3 = 3 sqrt 3/8, ReadStack's kept_three_thirds and fresh_three_thirds on R), not from a proof at N = 2, 3
rule.READER.chance: missing: the research lead rules no chances on this lane
rule.CONTENT.quantity: what the kept reader holds on states of the SET (sector states), per placement: walker_sector_record (per walker: R's coherence between two sector states is erased exactly when their eigenvalue multisets differ) and site_sector_record (per site, one fine site, any theta: the factor cos(3 theta (sum a.f - sum a.g)))
rule.CONTENT.answers: NOT-READ | NOT-DECIDED | CONTENT-REFUTED | CONTENT-DIFFERS
rule.CONTENT.expected: CONTENT-DIFFERS (the witness pair (+,+) against (-,-) at N = 2: erased per walker, kept with sign -1 per site at pi/12); forecast on paper
rule.CONTENT.chance: missing: the research lead rules no chances on this lane
rule.OCC3.quantity: the joint table of section 5 at N = 3, one word, at the fine cell and at the walk's cell, for each index rule and each reader, read once under Q1 reading (a) and once under reading (b)
rule.OCC3.answers: NOT-READ | NOT-DECIDED | OCC3-VOID | OCC3-LIVE | OCC3-SPLIT-BOTH | OCC3-SPLIT-BY-READER-ONLY | OCC3-SPLIT-BY-CELL-ONLY | OCC3-SPLIT-BY-RULE-ONLY
rule.OCC3.expected: under (a) OCC3-SPLIT-BOTH; under (b) OCC3-SPLIT-BY-CELL-ONLY. Both SEEN: the counts are proved in the draft (table_fine, table_walk, table_readingB)
rule.OCC3.chance: missing: the research lead rules no chances on this lane
structural.MODES: not a rule. The copy is the site modulo 3 (ForcedThree.classPlace) and is not a field; the word is a field of Mode. Whether an encounter changes a word is A10's.
questions_for_the_research_lead: Q1 the reading of U1; Q2 the quantifier U1 and U2 share; Q3 whether the walk's read uses one A for every occupant (section 6). Not decided here.
runs: 3
varied: run 1 lake env lean on the frozen LocalState.lean here (G1-local, gates the read); run 2 CI's Lean job on the pushed commit with full=true (G1-CI, confirming only; needs a push, the research lead's word); run 3 the second instrument, three orders (forward, reversed, a second Node major)
rerun: (from lean/) lake env lean CIRISHolon/LocalState.lean; sh ../conformance/unify/a9a_local_state/print_axioms.sh CIRISHolon/LocalState.lean; node ../conformance/unify/a9a_local_state/sigcheck.mjs; node ../conformance/unify/a9a_local_state/enumerate.mjs
cost: lake env lean on the mended draft took 6.24 s to 142.8 s wall here on 2026-12-19 over six runs (the spread is machine load; logs in the study's scratch, mend/elab*.out); the enumerator's largest box is 12^3 = 1,728 labelled index points a matrix side, untimed: a pilot rank at side 1,728 is timed before the freeze, and the freeze waits on it.
```

## 0. What draft 1's refusal asked, and where this draft answers it

| # | the refusal asked | where it is answered | standing |
|---|---|---|---|
| 1 | a typed occupant reader that is part of the state and counted in `N`, with a per-site kept reader as a listed choice | `Carried .perWalker M = M × Bool`, `SiteReaders .perSite V = V → Bool`, `CellIdx` holds both fields. `card_carried_perWalker`: `|M| × 2` per occupant, so `2^N` reader values on the labelled index. `card_siteReaders_perSite`: `2^|V|`. Plant P-D convicts a reader of size 1 in either place. | proved in the draft |
| 2 | the reader theorem on the cell's index over a beat of 3 frames at N = 1, 2, 3, with P not the identity | One retained view R for every description. `walker_kept_not_divisible` and `site_kept_not_divisible`: the kept reader leaves R different from the fresh channel on a sector state, N = 1, 2, 3. Reader-free controls `walker_noread_divisible`, `site_noread_divisible` must come out the other way. `beat_sector_closed` and `siteBeat_sector_closed` are symmetry lemmas and decide nothing (section 3). | OWED, can fail |
| 3 | ONE joint table, statistics x reader x word, with the rules as its projections | `jointCount`, `table_fine`, `table_walk`, `table_readingB`, `table_pair_ports`; types behind the one-word entries: `card_cell_oneWord` (site, walker), `card_cellNone_oneWord` (none), `card_exclMode_oneWord` (Q1 reading (b)). The multi-word rows are the formula only. | proved in the draft; multi-word rows formula-only |
| 4 | a set-level requirement that can fail, or the statistics renamed to what an index decides | The statistics are renamed: `IndexRule` = labelled, multiset, exclusion, what an index decides, with no sign. The sign is shown structurally open (`sector_closed_of_relabel`), not forecast. The requirements that can fail are R2 and R3 (each with a failing labelled variant) and the reader theorem. | renamed; structural lemma proved modulo `sectorProj_idem` |
| 5 | do not use `Ripples.pauli_cap` to force fermi | It is not used. U1 is a question to the research lead (Q1). | answered |
| 6 | the pair theorem on `ContactEndToEnd`'s space; the triple at both cells | `table_walk`, `table_fine`. `table_pair_ports` is six times each N = 2 count: COUNTED, NOT TIED TO `Ports`. R4, the tie to `Ports`, stays owed. | triple proved; pair counted only |
| 7 | cite the walk's `A` where the read's exchange is used | `readOne` is the dilation for `A^3 = A`, covering `ONE_READ1_STAKE.md:92` (`A^2 = 1`) and `:124` (`A^2 = P_on`), and ReaderWalks' `A^2 = P`. One `A` for every occupant is a question (Q3). | cited, taken as generated |
| 8 | gates that can fail, a signature check that compares bodies, a second instrument | Section 7. Four `#guard_msgs` blocks pass, five conviction theorems are proved. sigcheck compares bodies; its body list is in G4. The enumerator's author gets the definitions in words (section 8). | plants in the draft; sigcheck and enumerator OWED |

## 1. The question

GANTT A9a, second draft. Fix the local state space of a cell in Lean as the state of the SET of occupants WITH its
reader. Three things are asked:

- What state space does the record force?
- What stays open?
- What does each open choice give A9b?

Two kinds of answer are kept apart on every line, as in draft 1:

- what the WALK's own requirements decide (R1 to R3, which do not mention statistics, and which by
  `sector_closed_of_relabel` cannot decide a sign);
- what a theorem on main USES as a hypothesis (U1, U2). A use is not a derivation.

## 2. The thing studied, and its edges

The thing studied is the index of the state of a cell, its amplitudes, and one retained view of it.

- **Occupants.** `N` occupants, `N` FIXED within the cell (an edge: occupants enter and leave under the travel and
  under A9b's encounter, so the cell's full local space is a sum over occupancies; that sum is handed to A9b,
  section 14). Each has a mode: a fine site `V`, a spin `σ` (2 values) and a word `ω`.
- **The copy** is not carried. It is the site modulo 3 (`ForcedThree.classPlace`, `classPlace_injective`,
  `every_site_in_a_class`). A structural choice, not a rule (draft 2's MODES had no reachable branch).
- **The reader** is IN the state, in one of two places, a listed choice:
  - **perWalker.** Each occupant carries its own kept reader bit across the beat. An exchange of two occupants
    exchanges their readers too (ReadStack's one reader for one walker, `ReadStack.kept_stack`, one for each
    occupant).
  - **perSite.** Each fine site holds one kept reader bit, shared by the occupants there. An exchange leaves it in
    place. Its operator is `siteReadOne` / `siteFrameRead` / `siteLift` / `siteBeatMat` on
    `(Fin N → M) × (V → Bool)`.
- **The fresh reader** is a new bit each frame, traced out after the frame: its own channel on R (`freshBeatW`,
  `freshBeatS`), the Kraus form of `Antiparticle.dilatedRead_eq_kraus` (taken as generated). It is not a placement in
  the state. On R it is divisible frame to frame BY DEFINITION; that is said, not tested.
- **The retained view R.** The state of the set's modes, `Matrix (Fin N → M) (Fin N → M) ℂ`, with every reader traced
  out (`traceW`, `traceS`). The SAME R for the kept reader per walker, per site, the fresh reader and the reader-free
  control.
- **The beat.** Three frames. Each frame is a travel `e_k : M ≃ M` on the modes only (lifted as `e_k × id_Bool`, so
  the travel cannot write the reader) and then the read, at `θ` a frame. The reader theorem and the content are
  stated with no travel (`e_k = refl`, regime) and with `A` diagonal with eigenvalues `±1`; the closure lemmas for
  any travels.
- **The turn.** `θ = π/12` per occupant per frame is ReadStack's one-walker regime, assigned there and not derived
  here (M-REGIME). Per site, `site_sector_record` is stated at every `θ`, so the shared normalisation `π/(12 N)` is
  covered by the same statement.
- **Cells.** The fine cell is one fine site. The walk's cell is 3 fine sites, one of each copy. Every count carries
  its cell. The per-site reader theorem and content are stated at one fine site (`V = Unit`).
- **Outside the edges:**
  - the encounter's form and the term at occupancy 3 and above (A9b);
  - the sum over occupancies (A9b);
  - whether an encounter changes a word or a copy (A10);
  - any kernel (A14);
  - every number of the labelled tiers.

## 3. The intended statements (`lean/CIRISHolon/LocalStateDraft.lean`, namespace `CIRISHolon.LocalStateDraft`)

The file is the stake's statement of record. At the freeze it is committed with this stake. Gate G4 then compares every
statement AND every definition body with the frozen file, token for token. No definition is added at the freeze.

**PROVED in the draft (no `sorry`).** 43 declarations; the ones the rules and the gates use:

- Counts. `card_carried_perWalker`, `card_siteReaders_perSite`, `card_labelled`, `card_multiset`, `card_exclusion`;
  `card_cell_oneWord` (site, walker), `card_cellNone_oneWord` (none), `card_exclMode`, `card_exclMode_oneWord`
  (Q1 reading (b)).
- The joint table: `table_fine`, `table_walk`, `table_readingB`, `table_pair_ports` (section 5).
- `comm_sectorProj`: an operator commuting with every relabelling commutes with both sector projectors.
- `active_exchange_eq_swap`: the travel `swap m1 m2` moves the labelled amplitude at `(m1, m2)` exactly as the
  relabelling `swap 0 1` does, with factor `+1`.
- `site_pairs_blind_triple_sees` (per site, one fine site): under the global flip `(+,+,+)` against `(-,-,-)` each
  pair's own record is the same ray up to `-1` and the triple's records are orthogonal.
- `walker_pairs_see`: the count of `+` among three occupants is fixed by the pair marginal counts. Arithmetic; it
  stands on `walker_sector_record`.
- LABELLED CONTROLS, kept and so named: `walker_N1..N3`, `site_N1..N3`, `siteBeat_eq`, `site_overlap`,
  `turnBy_record`, `overlap_record`. They are labelled product eigenstates, not states of the set. `walker_N2/N3`
  are N copies of `walker_N1` through `fresh_two`/`fresh_three` and carry no joint.
- `fresh_beat_N`: ARITHMETIC ONLY, `(3 sqrt 3/8)^N ≠ 0`. Not cell content.
- `closed_of_comm`, `lift_relabel` (R1), plants `plant_A..D_convicted`, `plant_P_convicted`, four `#guard_msgs` blocks.

**PROVED FROM AN OWED LEMMA.** `sector_closed_of_relabel`: every operator commuting with every relabelling leaves both
sectors closed, `P T (1 - P) = 0`. Its proof is `closed_of_comm` with `comm_sectorProj` and `sectorProj_idem`.

**OWED (stated with `sorry`; each read PROVED AS STATED, PROVED WITH AN ADDED HYPOTHESIS (named), REFUTED (with a
counterexample proved in Lean) or NOT DECIDED).**

| theorem | says | role |
|---|---|---|
| `sectorProj_idem`, `sectorProj_relabel` | the sector projector is a projector and commutes with relabelling | lemmas |
| `sector_rank_plus`, `sector_rank_minus` | plus sector has the multiset index's size; minus that of exclusion | ties `Sign` to `IndexRule`; section 14 is conditional on them |
| `sectorProj_ne_one` | at `N ≥ 2`, `card C ≥ 2`, neither sector projector is the identity | lemma |
| `frameRead_relabel` | R2: the per-walker read with one `A` commutes with relabelling | requirement |
| `labelRead_not_relabel` | R2 fails for an `A` depending on the label (N = 2) | the requirement can fail |
| `beat_sector_closed`, `siteBeat_sector_closed` | each sector is closed over the beat, per walker and per site | STRUCTURAL: holds with the reader deleted; decides no branch |
| `walker_kept_not_divisible` | per walker, kept reader: on some sector state R after the beat differs from the fresh channel (N = 1, 2, 3) | THE READER THEOREM, per walker |
| `site_kept_not_divisible` | the same per site, one fine site | THE READER THEOREM, per site |
| `walker_noread_divisible`, `site_noread_divisible` | at `θ = 0` (reader inert) kept and fresh leave R equal, every state, every travel, every `A` | reader-free controls |
| `walker_sector_record` | per walker, on sector states: R's coherence between `f`'s and `g`'s sector states is erased iff their eigenvalue multisets differ | CONTENT on the set |
| `site_sector_record` | per site, one fine site, any `θ`: R's coherence multiplied by `cos (3θ(Σa∘f − Σa∘g))` | CONTENT on the set |
| `pairEnc_relabel`, `pairEncW_relabel` | R3, one-body form (one `s`) and two-body form (one `W` on `M × M`) | requirement |
| `labelCharge_not_relabel`, `labelPair_not_relabel` | R3 fails for a charge on the label (N = 2) and for a `W` depending on the pair's labels (N = 3) | the requirement can fail |

**Which statements hold by construction, said here so no rule is read on them.** `beat_sector_closed`,
`siteBeat_sector_closed`, `sector_closed_of_relabel`, `frameRead_relabel`, `pairEnc_relabel`, `pairEncW_relabel`,
`active_exchange_eq_swap` hold for any label-blind operator: they are symmetry facts. `freshBeatW` is divisible by
definition. The statements that can come out either way are the reader theorems, the content theorems, the
controls (which fail only if a definition is wrong) and the failing variants.

**What the statements must NOT assume.** The only hypotheses allowed in a staked signature are those written in the
draft: instances, `N`, `2 ≤ N`, `2 ≤ card C`, `1 ≤ N ∧ N ≤ 3`, `N + 1 ≤ card M`, `∃ m m', a m ≠ a m'`,
`∀ m, a m = 1 ∨ a m = -1`, and the non-vanishing of a sector state (`walker_sector_record`'s `hfg`). No hypothesis may
state an occupation bound, a symmetry of the state, a closure or a count.

The cited theorems' hypotheses that the file does NOT construct:

- `contact_phase`'s `J` and `M`;
- `three_copies`' `AddsAngles` and `Period32`;
- the joint walk `T` of `rca_end_to_end`;
- `Antiparticle.dilatedRead_eq_kraus` is not invoked: `freshBeatW` is built in the same form, and that it is the
  same channel is taken as generated.

## 4. The requirements: what can fail, and what is used

**Class R: the walk's own requirements, read at the level of the set.** None mentions a sign, and none can select one
(`sector_closed_of_relabel`).

| id | requirement | from | holds by | its failing variant |
|---|---|---|---|---|
| R1 | the lifted free step commutes with relabelling | `StraightLine.Step1`, `Drive.shiftFn` | `lift_relabel` (proved) | none at index level |
| R2 | the beat's read commutes with relabelling | the walk's one `A` (ONE_READ1_STAKE.md:92, :124; Q3) | `frameRead_relabel` (owed) | `labelRead_not_relabel` (owed) |
| R3 | the record's encounter commutes with relabelling | `ContactDensity.pairs`, `collective_contact`; one `s` for every occupant is a CHOICE (the record's `pairs` takes label-dependent `s`), taken as generated | `pairEnc_relabel`, `pairEncW_relabel` (owed) | `labelCharge_not_relabel` (one-body), `labelPair_not_relabel` (two-body, on encounter form) (owed) |
| R4 | the pair's exchange on `ContactEndToEnd.Ports` is the spin swap at coincidence | `ContactEndToEnd.lean:4-6, 33-35` | a READING, not a theorem | not staked; owed to the strengthening pass |

A REFUTED R2 or R3 for the generators as defined means a definition is at fault, not the walk, and stops the read. A
ruling under Q3 that the walk's `A` depends on the occupant's label would make R2 fail (`labelRead_not_relabel`), and
then no sector of this space is closed: that is the branch "the record's read is not one A", and it goes to the
research lead.

**What could select a sign, and where it was searched.** Passive relabelling: no (`sector_closed_of_relabel`). The
record's travel as a permutation, carrying two occupants with their readers into each other's modes: no phase
(`active_exchange_eq_swap`). Not searched in A9a, and owed: R4 on `Ports` at `r ≠ 0`; a phase on the travel
(the record's step carries none); the walk's own `2π` turn read against exchange (spin-statistics). The sentence "no
sign is selected" is scoped to these two searches.

**Class U: what a theorem on main uses.** Not requirements until the research lead rules (section 6).

| id | use | from | on this space |
|---|---|---|---|
| U1 | every mode holds at most 1 | `Ripples.pauli_cap`, `hd0`, `hd1` (Ripples.lean:117) | Holds for exclusion, fails for multiset and labelled. Which "mode" depends on Q1: under (a) the per-walker reader bit is part of the mode (`table_fine` exclusion per walker `[2]` = 6, `[3]` = 4); under (b) it is free (`table_readingB`: 4, 0). |
| U2 | a two-occupant part holds 4 spin-pair amplitudes | `ContactEndToEnd.SpinPair := Fin 4 → ℂ`, `port_count` | 4 appears only where the pair space has no reader. `SpinPair` is a space with the reader left out. |

## 5. The one joint table (proved in the draft; the rules read its axes)

`jointCount rule reader cell words`. Spin has 2 values. A fine cell is 1 site, the walk's cell 3 sites. Reader
column: "none" (no reader in the state), "site" (perSite), "walker (a)" (perWalker, Q1 reading (a), the reader bit
part of the excluded mode), "walker (b)" (perWalker, Q1 reading (b), exclusion on the mode with the bit free; differs
from (a) only under exclusion). Each entry gives labelled / multiset / exclusion. Types stand behind the one-word
entries (`card_cellNone_oneWord`, `card_cell_oneWord`, `card_exclMode_oneWord`); the multi-word rows (`[1,1]`,
`[2,1]`, `[1,1,1]`) are the `jointCount` formula only, with the labels assigned to the words in a fixed order.

| N | words | cell | none | site | walker (a) | walker (b), exclusion |
|---|---|---|---|---|---|---|
| 1 | one | fine | 2 / 2 / 2 | 4 / 4 / 4 | 4 / 4 / 4 | 4 |
| 2 | one | fine | 4 / 3 / 1 | 8 / 6 / 2 | 16 / 10 / 6 | 4 |
| 2 | two | fine | 4 / 4 / 4 | 8 / 8 / 8 | 16 / 16 / 16 | formula only, not staked |
| 3 | one | fine | 8 / 4 / 0 | 16 / 8 / 0 | 64 / 20 / 4 | 0 |
| 3 | 2 + 1 | fine | 8 / 6 / 2 | 16 / 12 / 4 | 64 / 40 / 24 | not staked |
| 3 | three | fine | 8 / 8 / 8 | 16 / 16 / 16 | 64 / 64 / 64 | not staked |
| 3 | one | walk's | 216 / 56 / 20 | 1728 / 448 / 160 | 1728 / 364 / 220 | 160 |

Every entry is a conjunct of `table_fine`, `table_walk` or `table_readingB`, proved by `decide`.

The ports on the six PAIR_B pulses at coincidence (`table_pair_ports`): six times each N = 2 entry. Counted, NOT
tied to `ContactEndToEnd.Ports`; `port_count`'s 24 equals the "labelled, none" entry, and that equality is
arithmetic, not a theorem on `Ports`.

The rules read the owed theorems and this table, in this order: NOT-READ first, then NOT-DECIDED, then the rest, in
the order written. Exactly one answer a rule (per Q1 reading for OCC3).

- Rule **READER**, read EXACT on proved or refuted statements:
  - NOT-READ if a gate of section 7 is red.
  - NOT-DECIDED if any of `walker_kept_not_divisible`, `site_kept_not_divisible`, `walker_noread_divisible`,
    `site_noread_divisible` is NOT DECIDED.
  - CONTROL-BROKEN if `walker_noread_divisible` or `site_noread_divisible` is REFUTED: the definitions of the
    channels are at fault, and the read stops.
  - KEPT-NEEDED-BOTH if both reader theorems are PROVED: for both placements, the set's description without its
    kept reader does not close frame to frame; the reader is needed in the state.
  - KEPT-NEEDED-WALKER-ONLY if the per-walker one is PROVED and the per-site one REFUTED.
  - KEPT-NEEDED-SITE-ONLY if the per-site one is PROVED and the per-walker one REFUTED.
  - KEPT-NOT-NEEDED if both are REFUTED: on R the kept reader can be traced frame by frame without loss.
- Rule **CONTENT**, read EXACT on proved or refuted statements:
  - NOT-READ, NOT-DECIDED as above, on `walker_sector_record` and `site_sector_record`.
  - CONTENT-REFUTED if either is REFUTED; the counterexample is reported as the content found.
  - CONTENT-DIFFERS otherwise (both PROVED). The pair `(+,+)` against `(-,-)` at N = 2 is then erased per walker
    (multisets differ) and kept with factor `cos π = -1` per site at `π/12`: a phase imprinted between the branches.
- Rule **OCC3**, read EXACT on proved statements, on the N = 3 one-word rows, once with the walker (a) column and
  once with the walker (b) column in place of the walker column:
  - OCC3-VOID if every entry is 0.
  - OCC3-LIVE if no entry is 0.
  - OCC3-SPLIT-BOTH if, within some cell and rule, the entries differ between 0 and non-zero across readers, AND,
    within some reader and rule, they so differ across the two cells.
  - OCC3-SPLIT-BY-READER-ONLY if the reader split holds and the cell split does not.
  - OCC3-SPLIT-BY-CELL-ONLY if the cell split holds and the reader split does not.
  - OCC3-SPLIT-BY-RULE-ONLY otherwise (zero and non-zero differ only across index rules).

## 6. Questions for the research lead (written as questions, not decided)

- **Q1, the reading of U1.** `Ripples.pauli_cap` takes `0 ≤ d a ≤ 1` for every `a` in its index set (Ripples.lean:117).
  - (a) The `a` are the carried modes of this cell's occupants, with the per-walker reader bit.
  - (b) The `a` are those modes without the reader bit.
  - (c) The `a` are not the occupants' modes at all.

  OCC3 is read under (a) and under (b); its reader split exists under (a) only. Under (c), U1 says nothing here.
- **Q2, the quantifier U1 and U2 share.** "Some mode / some pair", or "every mode / every pair"? Read "every pair",
  U2 and reader-in-the-state cannot both stand. Read "some pair", U2 selects nothing.
- **Q3, one A.** Does the walk's read use one `A` for every occupant (a function of the carried mode, not of the
  label)? `ONE_READ1_STAKE.md` and `ReaderWalks.lean` are taken as generated for "yes". If "no", R2 fails and no
  sector is closed (section 4).

## 7. Gates, each with its planted fault

A red gate means no rule is read. Each plant names the place where it is nonzero, and the outcome that counts as the
plant failing.

- **G1 BUILD**, split in two:
  - G1-local, which GATES the read: the frozen `lean/CIRISHolon/LocalState.lean` elaborates here with `lake env lean`,
    0 errors and 0 `sorry`. Plant P-G1: the draft file, which carries 19 `sorry`; G1-local must report 19. The plant
    fails if G1-local passes the draft.
  - G1-CI, CONFIRMING only: the root imports the file and CI's Lean job passes with `full=true`. It needs a push, the
    research lead's word. If the push is withheld, the read stands on G1-local and says "CI not run".
- **G2 AXIOM.** `print_axioms.sh` on the frozen file prints only `propext`, `Classical.choice`, `Quot.sound` for every
  theorem of section 3; after the root imports it, `Audit/AxiomAudit.lean` pins the same.
  - Plant P-G2: `print_axioms.sh` run on the draft must print `sorryAx` for 20 declarations (seen 2026-12-19: 20 of
    63). The plant fails if it prints fewer than 20.
- **G3 PLANTS.** One false variant a block, each convicted two ways where both are written: its negation is a theorem
  in the file, and the false statement fails in its own `#guard_msgs` block, which expects the failure text
  exactly. A plant fails if its false form checks, or if its negation does not.

  | plant | false claim | nonzero in | draft |
  |---|---|---|---|
  | P-A | exclusion, per walker (a), one-word triple at the fine cell is 0 | 4 against 0 | passing (`plant_A_convicted`, guard block 1) |
  | P-B | the reader axis is inert | 2 against 6 | passing (`plant_B_convicted`, guard block 2) |
  | P-C | the per-site reader writes each bit at N = 2 (labelled) | overlap `-1` against 0 | passing (`plant_C_convicted`) |
  | P-D | the reader has size 1 (draft 1's `PUnit`) | `2^N`, `2^|V|` against 1 | passing (`plant_D_convicted`) |
  | P-J | the triple counted at one cell is quoted for the other | 20 against 0 | passing (guard block 3) |
  | P-P | Q1 reading (b) copied from reading (a) | 0 against 4 | passing (`plant_P_convicted`, guard block 4) |
  | P-E | a label-dependent read commutes with the swap | the commutator at N = 2 | owed, with `labelRead_not_relabel` |
  | P-F | a label charge commutes with the swap | the commutator at N = 2 | owed, with `labelCharge_not_relabel` |
  | P-F2 | a label-dependent pair `W` commutes with the swap | the commutator at N = 3 | owed, with `labelPair_not_relabel` |
  | P-G | a sector projector is the identity at N = 2 | `sectorProj .minus` on a constant labelling | owed, with `sectorProj_ne_one` |
  | P-H | the kept per-walker reader is divisible on R | R's coherence at N = 1 between the `±1` modes: 0 against `3 sqrt 3/8` | owed, with `walker_kept_not_divisible` |
  | P-H2 | the reader-free control computed with the reader active (`θ = π/12`) leaves kept and fresh equal | the same coherence, 0 against `3 sqrt 3/8` | owed, with `walker_kept_not_divisible`; it shows the control can fail |

- **G4 SIGNATURE AND BODY.** `conformance/unify/a9a_local_state/sigcheck.mjs` compares the frozen file with the draft
  at the frozen commit, token for token. It covers every theorem statement and the BODIES of `Carried`,
  `SiteReaders`, `SetIdx`, `CellIdx`, `CellIdxNone`, `ExclModeIdx`, `ruleCount`, `localModes`, `siteFactor`,
  `jointCount`, `exclModeCount`, `relabel`, `relabelMat`, `signC`, `sectorProj`, `liftIdx`, `liftMat`, `readOne`,
  `frameRead`, `labelRead`, `frameW`, `beat`, `attach0`, `traceW`, `keptW`, `freshBeatW`, `siteReadOne`,
  `siteFrameRead`, `siteLift`, `siteBeatMat`, `relabelS`, `sectorProjS`, `attach0S`, `traceS`, `keptS`,
  `freshBeatS`, `onOne`, `pairEnc`, `onTwo`, `pairEncW`, `pairEncLab`, `siteFrame`, `siteBeat`. Gate condition: 0
  differences, apart from proofs that replace a `sorry`.
  - Plant P-K: `SiteReaders .perSite` with body `Unit`.
  - Plant P-L: `Carried .perWalker` with body `M`.
  - Plant P-Q: `frameW` with the travel lifted on `M × Bool` instead of `e × id_Bool`.

  sigcheck must report a difference on each. The plant fails if it reports 0 on any.
- **G5 SECOND INSTRUMENT.** `conformance/unify/a9a_local_state/enumerate.mjs`, Node and BigInt with exact rationals,
  written by an agent that has not seen the Lean file and is given section 8 (definitions in words, no counts). It:
  - builds the labelled amplitude space for N = 1, 2, 3 on the box: one word at 1 and 3 sites; 2 and 3 words at 1
    site only; readers none / site / walker; and the symmetrizer and antisymmetrizer, and the reading-(b) index;
  - computes their ranks by exact Gaussian elimination, with no binomial formula;
  - builds the per-walker and per-site frame reads at rational turns `(cos, sin) = (4/5, 3/5)` and `(12/13, 5/13)`,
    with `A = σ_z` and `A = σ_x`;
  - checks the commutators with every relabelling;
  - computes `P T (1 - P)` for both sector projectors;
  - computes R after the kept beat and after the fresh channel, and at `θ = 0`, on sector states, per placement.

  Controls expected to give zero: (c1) the antisymmetrizer on two occupants in one carried mode; (c2) the commutator
  of the one-`A` read with each swap; (c3) `P T (1 - P)` for the sector projector; (c4) kept minus fresh on R at
  `θ = 0`. Expected nonzero: the label-read commutator, the label-charge and label-pair commutators, kept minus fresh
  on R at the rational turns.

  The gate is EXACT agreement with every integer of section 5 and with the truth of every owed theorem on the box.
  The rational turns are not `π/12`; the instrument checks the algebra and Lean's theorems cover the turn.
  - Plant P-M: the instrument with the exchange sign dropped (the minus sector counted as orbits). Nonzero in the
    one-word pair, 3 against 1. The plant fails if G5 passes with it.
- **G6 JOINT.** The report carries the whole table of section 5, both Q1 columns. No entry may be blank, and the
  reader axis must change at least one entry.
  - Plant P-N: a report with the walker (a) column copied from the none column. G6 must refuse it.

## 8. The second instrument, made separately: the definitions in words

Its author receives this section and nothing else of the stake: no count, no Lean.

- Labelled index: functions from N labels to carried modes. A carried mode is (site, spin, word), with a reader bit
  appended per walker. Relabelling by a permutation `π` sends `f` to `f ∘ π⁻¹`. The plus projector is the average of
  the relabelling matrices; the minus projector is the average weighted by the sign of `π`.
- Reading (b) index: a set of N distinct (site, spin, word) modes, each with its own free bit.
- Per-walker read of occupant `i`: on occupant `i`'s mode and bit, `1 − (1 − cos θ) A² ⊗ 1 − i sin θ A ⊗ σ_x`, where
  `σ_x` flips the bit; identity on the other occupants. A frame's read is the product over occupants in label order
  0, 1, ..., N−1 (the factors commute).
- Per-site read of occupant `i`: the same, with the bit being the reader of occupant `i`'s site; site readers do not
  move under relabelling.
- Travel: a permutation of (site, spin, word) applied to every occupant; reader bits untouched. Frame = travel, then
  read. Beat = three frames.
- R: readers start at bit 0, the beat acts, readers are traced out. Fresh channel: one frame with readers at 0, trace,
  repeat three times.
- Multi-word labelled entries: occupants of word 1 take the first labels, word 2 the next, and so on.

The largest matrix side is `12^3 = 1,728` (walk's cell, one word, per walker, N = 3). A pilot rank at that side is
timed before the freeze.

## 9. Runs, surprises, cost

Three runs, as in the block. A proof check is deterministic, so what is varied is the machine, the cache and, for the
enumerator, the order and the Node version. A run that differs from another in any answer is itself a finding and
stops the read.

Surprises large enough to return to the research lead before anything is built on them: CONTROL-BROKEN;
KEPT-NOT-NEEDED; either KEPT-NEEDED-*-ONLY; CONTENT-REFUTED; any of R2, R3 REFUTED; the enumerator differing from
Lean on any integer.

Tasks, not durations:

- the review of this mend;
- the pilot rank at side 1,728;
- the freeze;
- prove the 19 owed statements in `LocalState.lean`;
- write the owed plants as `#guard_msgs` blocks;
- write `sigcheck.mjs`;
- have `enumerate.mjs` written separately;
- add the verify.yml steps (sigcheck, enumerator);
- push on the research lead's word;
- read the gates;
- read the rules.

## 10. Seen when this was written

Everything below was in view of the author before any freeze, and every comparison it bears on is sealed `after`.

- The joint table, both Q1 columns, is PROVED in the draft. OCC3's answers are seen, not predicted
  (M-RETRODICTION-AS-PREDICTION).
- The forecast KEPT-NEEDED-BOTH comes from the paper arithmetic at N = 1 (cos(6θ) = 0 against cos(2θ)^3 at
  `θ = π/12`), which is ReadStack's kept and fresh results on R; at N = 2, 3 the forecast is the same arithmetic
  applied to one coherence of a sector state, done on paper and not proved.
- CONTENT-DIFFERS is forecast from the same paper arithmetic (multisets per walker, `cos(3θΔΣ)` per site).
- `site_pairs_blind_triple_sees` and `walker_pairs_see` were proved before staking.
- The structural results (`sector_closed_of_relabel`, `active_exchange_eq_swap`) were proved before staking.
- From the record, taken as generated: the labelled tiers (RCA-N-WALKER, RCA-CONTACT-TIER, RCA-COLLECTIVE-1,
  RCA-CLUSTER), RRA-1, EFFECTIVE-CONE-1 (a lesson only). None of their numbers enters a rule or a gate.

## 11. LESSONS REGISTERED

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-SPINE-UNREAD, M-REGIME,
M-ABSENCE-CLAIMED-OF-A-STRUCTURE, M-SCREEN-SCOPE-UNSTATED, M-STALE-STANDING-VIEW, M-PLANT-SECTOR, M-PLANT-OBS,
M-CONTROL-CANNOT-FAIL, M-FOREIGN-DOMAIN-CORROBORATION, M-NONBIJECTIVE-STEP, M-INSTRUMENT-NOT-THE-STATEMENT,
M-VALIDATED-NOT-WIRED, M-BOUND-HYPOTHESIS-UNMET, M-VACUOUS-SUCCESS, M-RETRODICTION-AS-PREDICTION, M-STALE-INSTRUMENT.

The three required rows come first. Each application to A9a is the study's own reading, and no one has reviewed it.

| misfit | the lesson (MISFITS.md) | what went wrong in draft 2 (the readers) | what in THIS mend stops it |
|---|---|---|---|
| M-READER-LEFT-OUT (:97) | name the reader, say kept or fresh, say what is dropped | the reader was in the type but not in the closure statement: `beat_sector_closed` holds with the reader deleted; `freshProj` was not a fresh reader | The reader theorem is on R with the reader traced, kept against fresh as its own channel, and a reader-free control that must come out the other way. What is dropped with the fresh reader is said on R: the coherence the kept reader erases at the beat. |
| M-LONE-READ-FOR-A-JOINT (:96) | show one thing alone cannot hold the quantity | content proved on labelled product eigenstates; per walker N = 2, 3 was N copies of N = 1 | Content on sector states (`walker_sector_record`: the multiset of the set; `site_sector_record`: the sum). The labelled theorems are named controls. |
| M-JOINT-NOT-MEASURED (:98) | measure the joint, not reads one at a time | the joint of the readers was assumed to factor; no pairs-against-triple question | `site_pairs_blind_triple_sees` (per site: pairs blind to the global flip, the triple sees it), `walker_pairs_see` (per walker: pairs see the count). The analogue is CIRISOntology `Core/Third.lean` `pairwise_blind_to_parity` (:157) and `third_sees_parity` (:164), checked to exist there; not on the witness line because the audit resolves witnesses in this repository only. |
| M-CONTROL-CANNOT-FAIL | a control with no failing outcome cannot fail | SIGN's branches and READER's closure branches could not fire | SIGN is now a structural theorem, not a rule. READER's branches turn on statements that can fail, beside a control (P-H2 shows the control fails with the reader active). |
| M-VACUOUS-SUCCESS | true of nothing reads as true | closure by symmetry read as a reader result | Symmetry lemmas are labelled STRUCTURAL and decide no branch. |
| M-BOUND-HYPOTHESIS-UNMET | citing a theorem is not meeting its hypotheses | `fresh_not_closed` assumed `A² = 1` against `:124`'s `A² = P_on` | `readOne` is the dilation for `A³ = A`; the reader theorems state `A` diagonal `±1` as their regime. |
| M-REGIME | every number carries its regime | the per-site content rested on `π/12` per occupant unsaid | `site_sector_record` at every `θ`; the reader theorems state their regime in the signature. |
| M-SPINE-UNREAD | do not test what the spine proves | — | At N = 1 the reader theorem is ReadStack's kept/fresh on R, said as such (section 10). |
| M-ABSENCE-CLAIMED-OF-A-STRUCTURE | a structural choice described as no input | "not found" asserted of a search that could not find a sign | The sign search is scoped to passive relabelling and the permutation travel (section 4). |
| M-INSTRUMENT-NOT-THE-STATEMENT | the instrument is not the statement | the multi-word rows and the pair ports read as state sizes | Multi-word rows formula-only; ports counted, not tied to `Ports`. |
| M-PLANT-SECTOR, M-PLANT-OBS | a plant must be nonzero where its gate reads | P-G2 on an audit that cannot see the draft | P-G2 runs `print_axioms.sh` on the draft; every plant names what it is nonzero in. |
| M-NONBIJECTIVE-STEP | a step must be a bijection | — | The travel is a permutation `e` of the modes, lifted `e × id`. |
| M-RETRODICTION-AS-PREDICTION | a forecast with the result in view is not a prediction | — | Section 10. |
| M-SCREEN-SCOPE-UNSTATED, M-STALE-STANDING-VIEW, M-FOREIGN-DOMAIN-CORROBORATION, M-VALIDATED-NOT-WIRED, M-STALE-INSTRUMENT | scope every search; no foreign corroboration; no stale instrument | — | Searches are scoped (sections 4, 12). No other field is stood on. No kernel is used. |

Considered and judged not to apply: M-BARE-CHARGE (no charged state read); M-HOMOG, M-VOLUME-SCALE,
M-EXTRAPOLATED-HOLE (no lattice size, no extrapolation); M-BAR-FROM-THE-READ (every comparison EXACT); M-PARITY-PROTECT,
M-LOOP-BLIND, M-GAUGE-LAUNDER, M-BASE-RATE-OMITTED (no parity observable of the walk, no gauge quantity, no rate).

witness: `CIRISHolon.ReadStack.turn_step`, `CIRISHolon.ReadStack.kept_three_thirds`,
`CIRISHolon.ReadStack.fresh_three_thirds`, `CIRISHolon.ReadStack.fresh_two`, `CIRISHolon.ReadWidth.record_overlap`,
`CIRISHolon.RelationalEndToEnd.closure_iff`, `CIRISHolon.RelationalEndToEnd.six_pulse_geometry`,
`CIRISHolon.RelationalEndToEnd.frame_boundary_schedule_one_class`,
`CIRISHolon.RelationalEndToEnd.stationary_mixing_requires_distinct_reductions`,
`CIRISHolon.RelationalEndToEnd.rank_one_no_CP`, `CIRISHolon.ContactDensity.collective_contact`,
`CIRISHolon.ContactDensity.triple_invisible`, `CIRISHolon.ContactEndToEnd.port_count`,
`CIRISHolon.ForcedThree.classPlace_injective`, `CIRISHolon.Ripples.pauli_cap`,
`CIRISHolon.Antiparticle.dilatedRead_eq_kraus`.

## 12. Taken as generated, for the strengthening pass (and what is stood on)

Built here and stood on, with statements taken as generated and not re-checked: ReadStack, ReadWidth,
RelationalEndToEnd, ContactDensity, ContactEndToEnd, ForcedThree, Ripples, Antiparticle. The soundness table
`study/forward/found.a9a.local_state_2/SOUNDNESS.tsv` gives the build, the axioms and what each carries.

Taken as generated, not re-checked, each with its limit:

- `ONE_READ1_STAKE.md:92, :124` and `ReaderWalks.lean`: the walk's `A`, one for every occupant (Q3). `readOne` covers
  both `A² = 1` and `A² = P`; which the walk uses is not reconciled on record.
- `Antiparticle.dilatedRead_eq_kraus`: that `freshBeatW` is the fresh reader's channel.
- `ContactDensity.pairs` with ONE `s` for every occupant: a specialisation the record does not make.
- `ContactEndToEnd.lean:4-6`: "two walkers at fixed total momentum" (R4's reading).
- RCA-COLLECTIVE-1 `s1` (8.338), RCA-N-WALKER, RCA-CONTACT-TIER, RCA-CLUSTER, RRA-1: background only.
- Draft 1's refusal (`found.a9a.local_state.choice.redraft`), the author's summary.
- `MISFITS.md:96-98`, and the rule commit 42f53a55, which is not in this worktree's HEAD.

## 13. Not claimed

- No sign is claimed forced, and none is claimed excluded. On R1..R3 the sign is open by a theorem
  (`sector_closed_of_relabel`, which rests on the owed `sectorProj_idem`). The searches for a sign are scoped:
  passive relabelling and the record's permutation travel. R4 on `Ports`, a phase on the travel and the `2π` turn are
  not searched.
- Not claimed: that the kept reader is needed in the state. That is the READER rule's owed read; at N = 1 it is
  ReadStack's arithmetic on R, at N = 2, 3 it is forecast on paper only.
- Not claimed: that either placement is the walk's. Both have operators and closure lemmas written; which one the
  walk uses is owed (the walk's beat read with a reader at a site against one carried by the walker).
- Not claimed: that the closure lemmas `beat_sector_closed`, `siteBeat_sector_closed` say anything about the reader.
  They hold with the reader deleted.
- Not claimed: that the multi-word rows of the table are sizes of a typed state space; they are the formula.
- Not claimed: that `table_pair_ports` is a theorem on `ContactEndToEnd.Ports`; it is counted.
- Not claimed: that `fresh_beat_N` is cell content; it is arithmetic.
- Not claimed: that the per-site content holds at the walk's cell; it is stated at one fine site.
- Not claimed: that per walker the triple holds something no pair holds; `walker_pairs_see` says the reverse, on
  orthogonal records, resting on `walker_sector_record`.
- Not claimed: anything about a variable number of occupants in a cell; `N` is fixed.
- Nothing about the encounter's form, its charge dependence, or the term at occupancy 3 and above (A9b's).
- Not claimed: that any kernel runs this space.
- Not claimed: that CI has checked anything. The draft elaborated here, outside CI's target.
- Not stood on: the kernels behind rca_n_walker, rca_cluster and rca_collective1 ("changed").
- Not stood on: `kernel_relational_simd.wasm` as named by the RRA-1 and EFFECTIVE-CONE-1 reports ("unchecked"), nor
  the red leg steelman.l83 (the finite-density reads on that kernel, 44, 131, 135): it lies outside A9a's edges (no
  kernel, no finite density), and nothing here rests on it.
- Not stood on: the three reviewers' reports on draft 1 ("missing").
- Not stood on: brief `fields/nature/holon/brief/M4/A9a.md` and `A9b.md` in CIRISStudy ("missing").
- Not stood on: `conformance.water_observatory.rung2_a2.s3_2` ("disputed").
- Not stood on: `Paid0.kept_reader_only` and siblings on branch lean/pay-owed (6530b775), not merged here.
- Not stood on: HAND-CARRIER-1 read 1 (B4a's), unreviewed.

## 14. What each open choice gives A9b

Every row that ties a sign to an index rule ("minus" = exclusion, "plus" = multiset) is CONDITIONAL on
`sector_rank_minus` and `sector_rank_plus`, which are owed. `N` is fixed here: A9b must write the cell's space as a sum
over occupancies (or show the occupancy conserved by its encounter), and the table gives each summand.

| open choice | A9b's pair generator acts on (fine cell, at coincidence) | lone walker | the occupancy-3 term |
|---|---|---|---|
| minus (exclusion), no reader in the state | 1 amplitude for a pair of one word, 4 for two words | one walker (N = 1 rows agree) | one word: void at the fine cell, 20 states at the walk's cell |
| minus, per walker, Q1 (a) | 6 for one word, 16 for two | 4 states (mode x reader) | one word: 4 at the fine cell, 220 at the walk's cell |
| minus, per walker, Q1 (b) | 4 for one word | 4 | one word: void at the fine cell, 160 at the walk's cell |
| minus, per site | 2 for one word, 8 for two | 4 | one word: void at the fine cell, 160 at the walk's cell; the site record holds the sum (`site_sector_record`) |
| plus (multiset) | 3 / 6 / 10 for one word under none / site / walker | as above | live at every cell: 4 / 8 / 20 (fine), 56 / 448 / 364 (walk's) |
| labelled (no sign) | 4 / 8 / 16 | as above | live: 8 / 16 / 64 (fine), 216 / 1728 / 1728 (walk's); `pauli_cap`'s hypothesis is false of it |
| READER answer | if KEPT-NEEDED for a placement, A9b's encounter must act on the state with that reader in it, and R alone is not a closed description for it | | |
| Q1, Q2, Q3 unruled | A9b is written for every survivor, or waits on the research lead's ruling | | |

A9b's encounter must commute with relabelling (R3, in the two-body form `pairEncW` at least) on whatever space is
chosen. If it does not, no sector is closed, and the space of this stake cannot carry it.

## 15. Step 4: each hole, and its mend

Readers 1, 2 and 3 (step 4, 2026-12-19), holes marked blocking first. "Mended" means the stake and the Lean draft
changed; every new statement elaborated before it was staked.

| hole (reader) | mend |
|---|---|
| READER's closure does not test the reader (1, 2, 3) | Reader theorem restated on one retained view R, kept per walker / per site against the fresh channel, with reader-free controls (`walker_kept_not_divisible`, `site_kept_not_divisible`, `*_noread_divisible`). `beat_sector_closed` labelled structural and removed from the branches. |
| `fresh_not_closed` is not a fresh reader (1, 3) | Removed with `freshProj`. Fresh is its own channel (`freshBeatW`, `freshBeatS`) on the same R. FRESH-CLOSED dropped: on R the fresh channel is divisible by definition. |
| SIGN has one reachable answer (1, 2, 3) | SIGN is no longer a rule: `sector_closed_of_relabel` proves it structural; `active_exchange_eq_swap` covers the active exchange by the record's travel. The search is scoped. "The record's read is not one A" goes to the research lead as Q3, with its consequence. |
| OCC3's reader split is a Q1 confound (1, 3) | `ExclModeIdx`, `card_exclMode`, `table_readingB`; OCC3 read under (a) and (b), expected answers differ and are both stated. |
| OCC3 answers overlap (1, 3) | Branches made exclusive; SPLIT-BOTH read first; SPLIT-BY-RULE-ONLY added. |
| per-site operator and closure not staked (1, 2, 3) | `siteReadOne`, `siteFrameRead`, `siteLift`, `siteBeatMat`, `relabelS`, `sectorProjS`, `siteBeat_sector_closed`, `site_kept_not_divisible`, all elaborated; "both closed on paper" struck. |
| content on labelled states, not states of the set (2, 3) | `walker_sector_record`, `site_sector_record` on sector states; labelled theorems renamed controls. On configurations the minus sector forbids, `hfg` excludes them (a vanishing sector state). |
| joint of per-walker readers assumed to factor (2) | `walker_pairs_see` and `site_pairs_blind_triple_sees`; Third.lean cited (not on the witness line, reason in section 11). |
| content beat and closure beat differ (2) | The content theorems now use the same `beat` / `siteBeatMat` operators, with no travel as their stated regime. |
| `readOne` wrong for `A² = P` (3) | `readOne` is the dilation for `A³ = A`. |
| per-walker N = 2, 3 a lone read repeated (1) | Named as controls; set-level content is `walker_sector_record`. |
| per-site content confounded with the turn (1) | `site_sector_record` at every `θ`; the `-1` reported as a phase. |
| travel can write the reader (1, 2) | Travel typed `e : M ≃ M`, lifted `e × id_Bool`; plant P-Q. |
| `table_pair_ports` is arithmetic (1) | Marked counted, not tied to `Ports`; R4 owed. |
| P-G2 cannot run (1, 2) | `print_axioms.sh` added and run on the draft: 20 `sorryAx` of 63. |
| G5 author gets headers only (1) | Section 8 gives the definitions in words. |
| fixed N (1) | Named as an edge; the sum over occupancies handed to A9b. |
| G1 needs a push (1) | G1-local gates, G1-CI confirms. |
| MODES unreachable (1) | MODES is a stated structural choice, not a rule. |
| cost lines disagree (1, 3) | One measured range, from this mend's logs. |
| `fresh_beat_N` overclaimed (2, 3) | Relabelled arithmetic only. |
| multi-word rows formula-only; none column untyped (2, 3) | Multi-word rows marked formula-only; `CellIdxNone`, `card_cellNone_oneWord`. Row 1's "2^N" reworded. |
| R3's one `s` is a choice; not two-body (3) | Said, and taken as generated; `pairEncW`, `pairEncW_relabel`, `labelPair_not_relabel` added. |
| second instrument's box and cost (3) | Multi-word box restricted to the fine cell; largest side 1,728; pilot timing is a freeze precondition. |
| section 14 sign-to-count unconditional; one travel (3) | Section 14 marked conditional on `sector_rank_*`; the beat has `e1 e2 e3`. |
| red leg steelman.l83 not addressed (3) | Section 13: outside A9a's edges, not stood on. |
| reader 3's check of the numbers | Kept: no number was wrong; the "seen" marks stay. |
