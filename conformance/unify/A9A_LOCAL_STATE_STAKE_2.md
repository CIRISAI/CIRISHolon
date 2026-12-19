# A9a: the local state of a cell, the state of the set of occupants with its reader (LOCAL-STATE-2)

DRAFT 2. Not frozen. No one has reviewed it, and no run has been made. Written 2026-12-19 by the forward study of GANTT
task A9a (`GANTT.md:126`). It replaces draft 1 (`conformance/unify/A9A_LOCAL_STATE_STAKE.md` at 658e11b1), which all
three readers refused because it repeated the relational misfits in its own types. Draft 1 stays on file unchanged,
as the history.

The intended definitions and statements are in `lean/CIRISHolon/LocalStateDraft.lean`. The root `lean/CIRISHolon.lean`
does not import that file. The file was elaborated on this machine with `lake env lean CIRISHolon/LocalStateDraft.lean`,
run from `lean/` (Lean 4.14.0, Mathlib at the revision `lakefile.toml` pins). The result: exit 0, 0 errors, and 11
warnings that a declaration uses `sorry`. Each of the 11 is a theorem this stake stakes, to be proved after the freeze
(section 3, OWED). A `sorry` is allowed in that draft file and nowhere else. Elaborated again on 2026-12-19 at
step 3 (Stake), same bytes: exit 0, 0 errors, 11 `sorry`. `python3 -B Audit/prereg_audit.py` on this file: ADMITTED.

The house rule is "do not run `lake build`" (`CLAUDE.md`, "Building and running"). So the file was checked with
`lake env lean`. That elaborates the file against the built dependencies, which is what `lake build
CIRISHolon.LocalStateDraft` would check. Because the root does not import the file, neither CI's Lean job nor
`Audit/AxiomAudit.lean` sees it.

The `#print axioms` output for the 21 declarations proved in the file, from a copy of the file made in scratch, was
`propext`, `Classical.choice` and `Quot.sound` and nothing else. The control `beat_sector_closed` printed `sorryAx`.

## WHY THIS WORK, top down

Study's Meta-Goal (numbered one there), "Promote sustainable adaptive coherence enabling diverse sentient beings to pursue flourishing". Under it is
CIRISHolon's mission: "when two walkers meet and separate, how much of their shared history do we need to predict what
happens next?" Under that is Study's study holon-unify: "Does one rule of the walk give the particles' masses and the
strengths of the forces?" Under that is the milestone M2, the interacting theory, on the route to M4. A9a heads the
critical chain there: A9a, then A9b, A10, A14, A11. A9b, A10, B7a and B17a wait on it directly, and 32 tasks wait on
it in all.

This task fixes the space on which "two walkers meet" is written, with the reader that keeps their shared history
inside it. A9b's encounter then has a state to act on, and that state does not drop the record.

## The stake block

```
task: A9a
experiment: found.a9a.local_state_2
campaign: none yet (GANTT A9a; first of the chain A9a, A9b, A10, A14, A11)
status: draft 2, not reviewed, not frozen
frozen_at: at freeze
supersedes: draft 1, conformance/unify/A9A_LOCAL_STATE_STAKE.md at 658e11b1 (refused: found.a9a.local_state.choice.redraft)
rule.SIGN.quantity: the set of exchange signs (plus, minus) that some requirement R1..R3 of section 4 selects, read on the record's own generators
rule.SIGN.answers: NOT-READ | NOT-DECIDED | REQ-FAILS | SIGN-OPEN | SIGN-PLUS | SIGN-MINUS
rule.SIGN.expected: SIGN-OPEN (R1..R3 hold for both signs and select neither); written with section 10 in view
rule.SIGN.chance: missing: the research lead rules no chances on this lane
rule.READER.quantity: for each placement (perWalker, perSite) and the outside fresh description: closed over the beat with P not the identity (N = 2, 3), or not closed (N = 1, 2, 3); and what the reader's record holds after the beat (N = 1, 2, 3)
rule.READER.answers: NOT-READ | NOT-DECIDED | FRESH-CLOSED | KEPT-NOT-CLOSED | KEPT-BOTH-SAME-CONTENT | KEPT-BOTH-CONTENT-DIFFERS
rule.READER.expected: KEPT-BOTH-CONTENT-DIFFERS; the content half is already proved in the draft (site_N2, site_N3, walker_N2, walker_N3), so only the closure half is open
rule.READER.chance: missing: the research lead rules no chances on this lane
rule.OCC3.quantity: the one joint table of section 5 at N = 3, one word, at the fine cell and at the walk's cell, for each index rule and each reader
rule.OCC3.answers: NOT-READ | NOT-DECIDED | OCC3-VOID | OCC3-LIVE | OCC3-SPLIT-BY-READER | OCC3-SPLIT-BY-CELL | OCC3-SPLIT-BOTH
rule.OCC3.expected: OCC3-SPLIT-BOTH (exclusion at the fine cell: 0 with no reader in the state and per site, 4 per walker; at the walk's cell 20, 160, 220); the counts are already proved in the draft (table_fine, table_walk), so the answer is seen
rule.OCC3.chance: missing: the research lead rules no chances on this lane
rule.MODES.quantity: whether the copy is a mode held at a fine cell, and whether the word is carried by the occupant
rule.MODES.answers: NOT-READ | NOT-DECIDED | COPY-IS-A-MODE | WORD-OPEN | WORD-CARRIED | WORD-NOT-CARRIED
rule.MODES.expected: WORD-OPEN (the copy is the site modulo 3, ForcedThree.classPlace; the word is carried in the type; whether an encounter changes it is A10's)
rule.MODES.chance: missing: the research lead rules no chances on this lane
questions_for_the_research_lead: Q1 the reading of U1; Q2 the quantifier U1 and U2 share (section 6). Not decided here.
runs: 3
varied: run 1 lake env lean on the frozen LocalState.lean here; run 2 CI's Lean job on the pushed commit with full=true (root importing LocalState); run 3 the second instrument, three orders (forward, reversed, a second Node major)
rerun: (from lean/) lake env lean CIRISHolon/LocalState.lean; lake env lean Audit/AxiomAudit.lean; node conformance/unify/a9a_local_state/sigcheck.mjs; node conformance/unify/a9a_local_state/enumerate.mjs
cost: lake env lean on the draft took 49 s to 1 min 22 s wall here (2026-12-19); the enumerator's largest box is 12^3 = 1,728 labelled index points a matrix side, under a minute by estimate, not timed. Run 2 needs a push, which is the research lead's word.
```

## 0. What draft 1's refusal asked, and where this draft answers it

| # | the refusal asked | where it is answered | standing |
|---|---|---|---|
| 1 | a typed occupant reader that is part of the state and counted in `N`, with a per-site kept reader as a listed choice | `Carried .perWalker M = M × Bool`, `SiteReaders .perSite V = V → Bool`, `CellIdx` holds both fields (LocalStateDraft.lean:84-131). `card_carried_perWalker`: the state of `N` occupants carries `2^N` reader values. `card_siteReaders_perSite`: `2^|V|`. Plant P-D convicts a reader of size 1 in either place. | proved in the draft |
| 2 | the reader theorem on the cell's index over a beat of 3 frames at N = 1, 2, 3, with P not the identity | Content: `walker_N1..N3` and `site_N1..N3`, beat of 3 frames at `π/12`, proved. Closure: `beat_sector_closed`, with P the sector projector, not the identity at N = 2, 3 (`sectorProj_ne_one`). At N = 1 the sector projector is the identity; there the non-identity statement is `fresh_not_closed`, with P = every reader in its start state, at N = 1, 2, 3. | content proved; closure OWED |
| 3 | ONE joint table, statistics x reader x word, with the rules as its projections | `jointCount rule reader cell words` (:184; `table_fine` :200), `table_fine`, `table_walk`, `table_pair_ports`, and `card_cell_oneWord`, which ties the table's one-word entries to `Fintype.card (CellIdx ...)`. SIGN, READER, OCC3 and MODES each read one axis of it (section 5). | proved in the draft |
| 4 | a set-level requirement that can fail, or the statistics renamed to what an index decides | Both. `IndexRule` = labelled, multiset, exclusion: what an index decides, with no sign. `Sign` = plus, minus: a parameter of the labelled amplitudes, left open. R1 to R3 (section 4) are commutations with relabelling, and each has a labelled variant shown to fail. | R1 proved; R2, R3 and their failures OWED |
| 5 | do not use `Ripples.pauli_cap` to force fermi | It is not used. U1 is a question to the research lead (Q1), not a requirement. | answered |
| 6 | the pair theorem on `ContactEndToEnd`'s space; the triple at both cells | `table_pair_ports` multiplies the six PAIR_B pulses (`six_pulse_geometry`) by each N = 2 entry at coincidence. `table_walk` gives the triple at the walk's cell of 3 fine sites, and `table_fine` gives it at one site. | proved in the draft; the exchange on `Ports` is a reading (section 4, R4) |
| 7 | cite the walk's `A` where the read's exchange is used | `readOne` takes one `A` for every occupant: `conformance/omega/ONE_READ1_STAKE.md:92` (`A = n . σ`, `A^2 = 1`) and `:124` (`A = P_on (n . σ)`, `A^2 = P_on`). `labelRead` is the variant with `A` depending on the label. The disagreement between ReaderWalks.lean's `A^2 = P` and ReadStack's `A^2 = 1` is listed in section 12. | cited, taken as generated |
| 8 | gates that can fail: one planted false variant per file or per `#guard_msgs` block, a signature check that compares bodies, and a second instrument with the exchange sign and the reader's content and a control expected to give zero | Section 7. Three `#guard_msgs` blocks are in the draft and pass, and four conviction theorems are proved. sigcheck compares definition bodies. The enumerator is written separately. | plants in the draft; sigcheck and enumerator OWED |

## 1. The question

GANTT A9a, second draft. Fix the local state space of a cell in Lean as the state of the SET of occupants WITH its
reader. Three things are asked:

- What state space does the record force?
- What stays open?
- What does each open choice give A9b?

Two kinds of answer are kept apart on every line, as in draft 1:

- what the WALK's own requirements decide (R1 to R3, which do not mention statistics);
- what a theorem on main USES as a hypothesis (U1, U2). A use is not a derivation.

## 2. The thing studied, and its edges

The thing studied is the index of the state of a cell and its amplitudes.

- **Occupants.** There are `N` occupants. Each has a mode: a fine site `V`, a spin `σ` (2 values) and a word `ω`.
- **The copy** is not carried. It is the site modulo 3 (`ForcedThree.classPlace`, `classPlace_injective`,
  `every_site_in_a_class`).
- **The reader** is IN the state. It is in one of two places, a listed choice:
  - **perWalker.** Each occupant carries its own kept reader bit across the beat. An exchange of two occupants
    exchanges their readers too. This is ReadStack's one reader for one walker, kept across the beat
    (`ReadStack.kept_stack`), now one for each occupant and counted in `N`.
  - **perSite.** Each fine site holds one kept reader bit, shared by the occupants there. An exchange leaves it in
    place.
- **The outside fresh reader** is a new bit each frame, dropped after it (`Antiparticle.dilatedRead_eq_kraus`). It is
  NOT a placement in the state. It is the description `freshProj` that the closure statements test.
- **The beat.** Three frames. Each frame is a travel (the lifted free step `liftMat e`) and then a read, at
  `θ = π/12` a frame. That is ReadStack's regime, assigned there and not derived here (M-REGIME).
- **Cells.** The fine cell is one fine site. The walk's cell is 3 fine sites, one of each copy. Every count carries
  its cell.
- **Outside the edges:**
  - the encounter's form and the term at occupancy 3 and above (A9b);
  - whether an encounter changes a word or a copy (A10);
  - any kernel (A14);
  - every number of the labelled tiers.

## 3. The intended statements (`lean/CIRISHolon/LocalStateDraft.lean`, namespace `CIRISHolon.LocalStateDraft`)

The file is the stake's statement of record. At the freeze it is committed with this stake. Gate G4 then compares every
statement AND every definition body with the frozen file, token for token.

**Types (section 1 of the file).** `IndexRule`, `Sign`, `ReaderPlace`, `Mode`, `Carried`, `SiteReaders`, `SetIdx`
(labelled `Fin N → C`, multiset `Sym C N`, exclusion `{s : Finset C // s.card = N}`), and `CellIdx rule r V σ ω N`
with fields `occ` and `sites`.

**PROVED in the draft (no `sorry`).** Each of these elaborated here.

- Counts. The reader is in the type: `card_carried_perWalker` (`|M| * 2`) and `card_siteReaders_perSite` (`2^|V|`).
  The three index counts: `card_labelled`, `card_multiset`, `card_exclusion`.
- `card_cell_oneWord`: for every rule and placement, `Fintype.card (CellIdx rule r V (Fin 2) Unit N) = jointCount
  rule (some r) |V| [N]`.
- The joint table: `table_fine`, `table_walk`, `table_pair_ports` (section 5).
- The read on a reader:
  - `turnBy_record`: a read of turn `θ` on the eigenvalue `a = ±1` of `A` turns the reader by `a θ`.
  - `overlap_record`: two records overlap by `cos (α - β)`.
- `siteBeat_eq`: over the beat, a per-site reader turns by `3 θ Σ a`. `site_overlap`: at `π/12` a frame, two records
  overlap by `cos (π/4 (Σa - Σb))`.
- N = 1, 2, 3 at one fine site:
  - `walker_N1`, `walker_N2`, `walker_N3`. Per walker, any two different eigenvalue lists leave orthogonal joint
    records, so each occupant's bit is whole.
  - `site_N1`: per site with one occupant, the same as per walker.
  - `site_N2`. Per site, `(+,+)` and `(-,-)` leave records of overlap `-1`, so the shared reader does not tell them
    apart. `(+,+)` and `(+,-)` it does tell apart.
  - `site_N3`. `(+,+,+)` and `(+,-,-)` (sums 3 and -1) leave records of overlap `-1`. `(+,+,+)` and `(+,+,-)` it tells
    apart. So the per-site reader records the sum of the eigenvalues modulo 4. That is a joint of the occupants, and
    it is not each one's bit.
- `fresh_beat_N`: the outside fresh reader leaves `(3 sqrt 3 / 8)^N`, not 0, at every `N` (from
  `ReadStack.fresh_three_thirds`).
- `closed_of_comm`: a projector that commutes with the step gives `P T (1 - P) = 0`, the condition of
  `RelationalEndToEnd.closure_iff`.
- `lift_relabel` (R1): the lifted free step commutes with relabelling.
- `plant_A_convicted` to `plant_D_convicted`, and three `#guard_msgs` blocks (section 7).

**OWED (stated with `sorry`, to be proved after the freeze).** Each is reported PROVED AS STATED, PROVED WITH AN ADDED
HYPOTHESIS (named), REFUTED (with a counterexample proved in Lean) or NOT DECIDED.

| theorem | says | role |
|---|---|---|
| `sectorProj_idem`, `sectorProj_relabel` | the sector projector is a projector and commutes with relabelling | lemmas for closure |
| `sector_rank_plus`, `sector_rank_minus` | the plus sector of the labelled amplitudes has the size of the multiset index; the minus sector that of the exclusion index | the space carries the sign; ties `Sign` to `IndexRule` |
| `sectorProj_ne_one` | at `N ≥ 2` with at least 2 carried modes, neither sector projector is the identity | closure is not read at P = 1 |
| `frameRead_relabel` | R2: the per-walker frame read with one `A` commutes with relabelling | requirement, holds |
| `labelRead_not_relabel` | R2 fails when `A` depends on the label (N = 2) | the requirement can fail |
| `beat_sector_closed` | each sector is closed over the beat, `P T (1 - P) = 0` | the reader theorem, kept per walker |
| `fresh_not_closed` | `freshProj · beat · (1 - freshProj) ≠ 0` at N = 1, 2, 3, `A A = 1`, no travel, `M` nonempty | the outside reader is not closed |
| `pairEnc_relabel` | R3: the lifted pair-additive encounter (`ContactDensity.pairs`) commutes with relabelling | requirement, holds |
| `labelCharge_not_relabel` | R3 fails for a charge fixed to the label (N = 2) | the requirement can fail |

**What the statements must NOT assume.** The only hypotheses allowed in a staked signature are those written in the
draft: instances, `N`, `2 ≤ N`, `2 ≤ card C`, `A * A = 1`, `1 ≤ N ∧ N ≤ 3`, `Nonempty M`, and `a = 1 ∨ a = -1` for the
eigenvalues. No hypothesis may state an occupation bound, a symmetry of the state, a closure or a count.

The cited theorems' hypotheses that the file does NOT construct:

- `contact_phase`'s `J` and `M`;
- `three_copies`' `AddsAngles` and `Period32`;
- the joint walk `T` of `rca_end_to_end`.

## 4. The requirements: what can fail, and what is used

**Class R: the walk's own requirements, read at the level of the set.** None of them mentions a sign. Each holds for
both signs or fails for both.

| id | requirement | from | holds by | its failing variant |
|---|---|---|---|---|
| R1 | the lifted free step commutes with relabelling | `StraightLine.Step1`, `Drive.shiftFn`: one step applied alike to every occupant | `lift_relabel` (proved) | none at index level: the step does not see labels |
| R2 | the beat's read commutes with relabelling | the walk's one `A` (ONE_READ1_STAKE.md:92, :124) | `frameRead_relabel` (owed) | `labelRead_not_relabel` (owed): `A` depending on the label |
| R3 | the record's encounter commutes with relabelling | `ContactDensity.pairs`, `collective_contact`; RCA-COLLECTIVE-1 (tag exchange lost 8.338 when left out, taken as generated) | `pairEnc_relabel` (owed) | `labelCharge_not_relabel` (owed): a charge on the label, the word not carried |
| R4 | the pair's exchange on `ContactEndToEnd.Ports` is the spin swap at coincidence | `ContactEndToEnd.lean:4-6, 33-35` ("two walkers at fixed total momentum", `put` embeds at `r = 0`) | a READING, not a theorem: at fixed total momentum, exchange maps `r` to `-r` and fixes `r = 0` | not staked; listed for the strengthening pass |

If R1, R2 and R3 hold, the beat and the encounter preserve each sector, and SIGN comes SIGN-OPEN. If R2 or R3 fails
for the record's own generators, SIGN comes REQ-FAILS. That would be a surprise: no sector would be closed, and
nothing could be built on the space before the research lead rules.

**Class U: what a theorem on main uses.** These are not requirements until the research lead rules (section 6).

| id | use | from | on this space |
|---|---|---|---|
| U1 | every mode holds at most 1 | `Ripples.pauli_cap`, hypotheses `hd0`, `hd1` (Ripples.lean:117) | Holds for exclusion. Fails for multiset and labelled, by one state of 2 occupants in one carried mode. Which "mode" is meant depends on the reader: per walker the carried mode includes the reader bit, so two occupants of one spin and one word fit at a site if their readers differ (`table_fine`, exclusion, per walker, `[2]` = 6). |
| U2 | a two-occupant part holds 4 spin-pair amplitudes | `ContactEndToEnd.SpinPair := Fin 4 → ℂ`, `port_count` | 4 appears only where the pair's space has no reader in it: labelled with no reader, or two words with no reader under any rule. With the reader in the state the two-word pair holds 8 per site and 16 per walker (`table_fine`). `SpinPair` is itself a space with the reader left out. |

## 5. The one joint table (proved in the draft; the rules read its axes)

`jointCount rule reader cell words`. Spin has 2 values. A fine cell is 1 site, the walk's cell 3 sites. The reader
column is "none" (the outside fresh description, no reader in the state), "site" (perSite) or "walker" (perWalker).
Each entry gives labelled / multiset / exclusion. The one-word entries are `Fintype.card (CellIdx ...)`
(`card_cell_oneWord`).

| N | words | cell | none | site | walker |
|---|---|---|---|---|---|
| 1 | one | fine | 2 / 2 / 2 | 4 / 4 / 4 | 4 / 4 / 4 |
| 2 | one | fine | 4 / 3 / 1 | 8 / 6 / 2 | 16 / 10 / 6 |
| 2 | two | fine | 4 / 4 / 4 | 8 / 8 / 8 | 16 / 16 / 16 |
| 3 | one | fine | 8 / 4 / 0 | 16 / 8 / 0 | 64 / 20 / 4 |
| 3 | 2 + 1 | fine | 8 / 6 / 2 | 16 / 12 / 4 | 64 / 40 / 24 |
| 3 | three | fine | 8 / 8 / 8 | 16 / 16 / 16 | 64 / 64 / 64 |
| 3 | one | walk's | 216 / 56 / 20 | 1728 / 448 / 160 | 1728 / 364 / 220 |

Every entry above is a conjunct of `table_fine` or `table_walk`, proved by `decide`.

The ports on the six PAIR_B pulses at coincidence (`table_pair_ports`). One word: none 24 / 18 / 6, site 48 / 36 / 12,
walker 96 / 60 / 36. Two words, no reader: 24 under every rule. `ContactEndToEnd.port_count`'s 24 is the "labelled,
none" entry.

The rules read this table and the owed theorems, in this order: NOT-READ first, then NOT-DECIDED, then the rest.
Exactly one answer a rule.

- Rule **SIGN**, read EXACT on proved or refuted statements:
  - NOT-READ if a gate of section 7 is red.
  - NOT-DECIDED if any of `frameRead_relabel`, `pairEnc_relabel`, `labelRead_not_relabel`, `labelCharge_not_relabel`
    is NOT DECIDED.
  - REQ-FAILS if `frameRead_relabel` or `pairEnc_relabel` is REFUTED.
  - SIGN-PLUS or SIGN-MINUS if a theorem in the frozen file shows one sector not closed under R1..R3 while the other
    is closed. No such theorem is staked, and none is expected.
  - Otherwise SIGN-OPEN.
- Rule **READER**, read EXACT on proved or refuted statements:
  - NOT-READ and NOT-DECIDED as above, on `beat_sector_closed`, `sectorProj_ne_one` and `fresh_not_closed`.
  - FRESH-CLOSED if `fresh_not_closed` is REFUTED. That is a surprise.
  - KEPT-NOT-CLOSED if `beat_sector_closed` is REFUTED.
  - KEPT-BOTH-SAME-CONTENT if `site_N2` or `site_N3` were false. They are proved, so this branch cannot fire. It is
    listed so the table is whole.
  - Otherwise KEPT-BOTH-CONTENT-DIFFERS.
  - The per-site closure is read on the same theorems with the per-site read (its matrix is added at the freeze).
    Until then the READER answer covers perWalker closure and both placements' content, and it says so.
- Rule **OCC3**, read EXACT on proved or refuted statements: Read on the N = 3 one-word rows.
  - OCC3-VOID if every entry is 0.
  - OCC3-LIVE if none is 0.
  - OCC3-SPLIT-BY-READER if, within some cell and rule, the entries differ between 0 and non-zero across readers.
  - OCC3-SPLIT-BY-CELL if, within some reader and rule, they so differ across the two cells.
  - OCC3-SPLIT-BOTH if both hold.
- Rule **MODES**, read EXACT on proved or refuted statements:
  - COPY-IS-A-MODE if the planted copy field is not convicted (draft 1's P7, kept as P-I).
  - WORD-CARRIED or WORD-NOT-CARRIED if a theorem in the frozen file shows the word does, or does not, change under
    an encounter. That is A10's question, and none is staked.
  - Otherwise WORD-OPEN.

## 6. Questions for the research lead (written as questions, not decided)

- **Q1, the reading of U1.** `Ripples.pauli_cap` takes `0 ≤ d a ≤ 1` for every `a` in its index set (Ripples.lean:117).
  Which of these readings is meant?
  - (a) The `a` are the carried modes of this cell's occupants, with the per-walker reader bit.
  - (b) The `a` are those modes without the reader bit.
  - (c) The `a` are not the occupants' modes at all (a mean occupation on an abstract index).

  Under (a) and (b), U1 holds for exclusion and fails for multiset and labelled. Under (a), two occupants of one spin
  and one word share a fine site whenever their readers differ. Under (c), U1 says nothing about this space.
- **Q2, the quantifier U1 and U2 share.** Is it "some mode / some pair", or "every mode / every pair"?
  - Read "every pair", U2 (4 spin-pair amplitudes) is met only where the pair space holds no reader. Then U2 and
    reader-in-the-state cannot both stand.
  - Read "some pair", U2 is met by a two-word pair with no reader under every rule, and U2 selects nothing.

  Both questions turn on whether `ContactEndToEnd.SpinPair` is meant with the reader traced out. As written, it is.

## 7. Gates, each with its planted fault

A red gate means no rule is read. Each plant names the place where it is nonzero, and the outcome that counts as the
plant failing.

- **G1 BUILD.** The frozen `lean/CIRISHolon/LocalState.lean` elaborates with 0 errors and 0 `sorry`. On CI it is
  imported by the root.
  - Plant P-G1: the draft file itself, which carries 11 `sorry`. G1 must report 11 on it. The plant fails if G1 passes
    the draft.
- **G2 AXIOM.** `Audit/AxiomAudit.lean` pins every theorem of section 3 to `propext`, `Classical.choice` and
  `Quot.sound`.
  - Plant P-G2: `beat_sector_closed` in the draft prints `sorryAx` (seen here). The plant fails if the audit run on
    the draft shows no `sorryAx`.
- **G3 PLANTS.** One false variant a block. Each is convicted two ways: its negation is a theorem in the file, and the
  false statement fails inside its own `#guard_msgs` block, which expects the failure text exactly.

  | plant | false claim | nonzero in | draft |
  |---|---|---|---|
  | P-A | exclusion, per walker, one-word triple at the fine cell is 0 | 4 against 0 | in the draft and passing (`plant_A_convicted`, guard block 1) |
  | P-B | the reader axis is inert (per site and per walker give one pair count) | 2 against 6 | in the draft and passing (`plant_B_convicted`, guard block 2) |
  | P-C | the per-site reader writes each bit at N = 2 | overlap `-1` against 0 | in the draft and passing (`plant_C_convicted`) |
  | P-D | the reader has size 1 (draft 1's `PUnit`) | `2^N`, `2^|V|` against 1 | in the draft and passing (`plant_D_convicted`) |
  | P-J | the triple counted at one cell is quoted for the other | 20 against 0 | in the draft and passing (guard block 3) |
  | P-E | a label-dependent read commutes with the swap | the commutator at N = 2 | owed, with `labelRead_not_relabel` |
  | P-F | a label charge commutes with the swap | the commutator at N = 2 | owed, with `labelCharge_not_relabel` |
  | P-G | a sector projector is the identity at N = 2 | `sectorProj .minus` on a constant labelling | owed, with `sectorProj_ne_one` |
  | P-H | the fresh description is closed over the beat | `P T (1 - P)` at N = 1 | owed, with `fresh_not_closed` |
  | P-I | a `Mode` with a free copy field | `regroup` against `classPlace` | owed (draft 1's P7) |

  A plant fails if its false form checks, or if its negation does not.
- **G4 SIGNATURE AND BODY.** `conformance/unify/a9a_local_state/sigcheck.mjs` compares the frozen file with the draft
  at the frozen commit, token for token. It covers every theorem statement and the BODIES of `Carried`,
  `SiteReaders`, `SetIdx`, `CellIdx`, `ruleCount`, `localModes`, `siteFactor`, `jointCount`, `relabel`, `relabelMat`,
  `signC`, `sectorProj`, `liftIdx`, `liftMat`, `readOne`, `frameRead`, `labelRead`, `beat`, `freshProj`, `onOne`,
  `pairEnc`, `siteFrame`, `siteBeat`. Gate condition: 0 differences, apart from proofs that replace a `sorry`.
  - Plant P-K: `SiteReaders .perSite` with body `Unit`.
  - Plant P-L: `Carried .perWalker` with body `M`.

  sigcheck must report a difference on each. The plant fails if it reports 0 on either.
- **G5 SECOND INSTRUMENT.** `conformance/unify/a9a_local_state/enumerate.mjs`, Node and BigInt with exact rationals,
  written by an agent that has not seen the Lean file and is given sections 2, 4 and 5's headers only. It:
  - builds the labelled amplitude space for N = 1, 2, 3 on the box (1 or 3 sites, 2 spins, 1 to 3 words, readers
    none / site / walker), and the symmetrizer and antisymmetrizer;
  - computes their ranks by exact Gaussian elimination, with no binomial formula;
  - builds the per-walker frame read at rational turns `(cos, sin) = (4/5, 3/5)` and `(12/13, 5/13)`, with `A = σ_z`
    and `A = σ_x`;
  - checks the commutators with every relabelling;
  - computes `P T (1 - P)` for the sector projectors and for `freshProj`;
  - computes the per-site records from the products of turns (exact at the rational turns, compared with `cos` of the
    summed angle by the angle-addition identity).

  Controls expected to give zero: (c1) the antisymmetrizer applied to two occupants in one carried mode; (c2) the
  commutator of the one-`A` read with each swap; (c3) `P T (1 - P)` for the sector projector. Each must be exactly 0.
  Expected nonzero: the label-read commutator, the label-charge commutator, and `freshProj`'s `P T (1 - P)`.

  The gate is EXACT agreement with every integer of section 5 and with the truth of every owed theorem on the box.
  - Plant P-M: the instrument with the exchange sign dropped (the minus sector counted as orbits). Nonzero in the
    one-word pair, 3 against 1.

  The plant fails if G5 passes with it. The rational turns are not `π/12`. The instrument checks the algebra; Lean's
  theorems cover the turn. The difference is stated here.
- **G6 JOINT.** The report carries the whole table of section 5: 3 index rules, 3 readers, the word patterns, N = 1,
  2, 3, and both cells. No entry may be blank, and the reader axis must change at least one entry.
  - Plant P-N: a report with the walker column copied from the none column. G6 must refuse it.

## 8. The second instrument, made separately

Section 7, G5. It shares no code with Lean. Its author is given no count from section 5, only the headers. Its
largest matrix side is `12^3 = 1,728` (walk's cell, per walker, N = 3).

## 9. Runs, surprises, cost

Three runs, as in the block. A proof check is deterministic, so what is varied is the machine, the cache and, for the
enumerator, the order and the Node version. A run that differs from another in any answer is itself a finding and
stops the read.

Surprises large enough to return to the research lead before anything is built on them: REQ-FAILS; FRESH-CLOSED;
KEPT-NOT-CLOSED; any owed theorem REFUTED; the enumerator differing from Lean on any integer.

Tasks, not durations:

- the review of this draft;
- the freeze;
- prove the 11 owed theorems in `LocalState.lean`;
- write the plants P-E to P-I as `#guard_msgs` blocks;
- write `sigcheck.mjs`;
- have `enumerate.mjs` written separately;
- add the verify.yml steps (sigcheck, enumerator);
- push on the research lead's word;
- read the gates;
- read the rules.

## 10. Seen when this was written

Everything below was in view of the author before any freeze, and every comparison it bears on is sealed `after`.

- The joint table and the reader contents are PROVED in the draft. OCC3's answer and the content half of READER are
  therefore seen, not predicted (M-RETRODICTION-AS-PREDICTION).
- The forecast SIGN-OPEN comes from reading R1 to R3 on paper. Each commutation holds for any operator applied alike to
  every label.
- The arithmetic of `site_N2` was done on paper before the Lean: the sum of eigenvalues decides the per-site record.
- From the record, taken as generated:
  - the labelled tiers (RCA-N-WALKER, RCA-CONTACT-TIER, RCA-COLLECTIVE-1, RCA-CLUSTER), whose kernels have been rebuilt
    since their reports, except `kernel_contact_simd.wasm`;
  - RRA-1;
  - EFFECTIVE-CONE-1 (a lesson only).

  None of their numbers enters a rule or a gate.

## 11. LESSONS REGISTERED

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-SPINE-UNREAD, M-REGIME,
M-ABSENCE-CLAIMED-OF-A-STRUCTURE, M-SCREEN-SCOPE-UNSTATED, M-STALE-STANDING-VIEW, M-PLANT-SECTOR, M-PLANT-OBS,
M-CONTROL-CANNOT-FAIL, M-FOREIGN-DOMAIN-CORROBORATION, M-NONBIJECTIVE-STEP, M-INSTRUMENT-NOT-THE-STATEMENT,
M-VALIDATED-NOT-WIRED, M-BOUND-HYPOTHESIS-UNMET, M-VACUOUS-SUCCESS, M-RETRODICTION-AS-PREDICTION, M-STALE-INSTRUMENT.

The three required rows come first. Each application to A9a is the study's own reading, and no one has reviewed it.

| misfit | the lesson (MISFITS.md) | what went wrong in draft 1 | how this plan would repeat it | what in THIS draft stops it |
|---|---|---|---|---|
| M-READER-LEFT-OUT (:97) | name the reader, say kept or fresh, say what is dropped | `ReaderBits` was `PUnit` for the occupant placement: the reader named, absent from the type | by keeping `SpinPair := Fin 4 → ℂ` (U2) as the pair space, a space with no reader | The reader is a field of `Carried` or of `SiteReaders` and is counted (`card_carried_perWalker`, `card_siteReaders_perSite`). P-D, P-K and P-L convict a reader of size 1. The outside reader is the refuted description (`fresh_beat_N`, `fresh_not_closed`). What is dropped with it: `(3 sqrt 3/8)^N` of overlap. U2 is reported as reader-free (section 4) and goes to the research lead (Q2). |
| M-LONE-READ-FOR-A-JOINT (:96) | show one thing alone cannot hold the quantity | T-READER was one walker, one bit, one frame | by stating the reader theorem with N = 1 only | `site_N2` and `site_N3`: the per-site record is a function of the sum of the occupants' eigenvalues, a quantity of the set that no single occupant holds. The reader statements are at N = 1, 2, 3 over 3 frames. Spine no-gos checked against the plan: no external schedule is searched (`frame_boundary_schedule_one_class`), and no mixing or CP claim is made (`stationary_mixing_requires_distinct_reductions`, `rank_one_no_CP`, `heavyDoublet_comm_det`). |
| M-JOINT-NOT-MEASURED (:98) | take three reads with the setting changed and measure the joint | 27 cells held 9 numbers: the reader axis varied nothing | by a table whose reader column copies another | The reader axis changes OCC3 at the fine cell (exclusion 0, 0, 4). The N = 3 per-site record tells `(+,+,+)` from `(+,+,-)` and not from `(+,-,-)`. G6 with P-N refuses a copied column. The joint term at occupancy 3 of the ENCOUNTER is not measured here; it is A9b's, and this is said in section 13. |
| M-VACUOUS-SUCCESS | true of nothing reads as true | closure at P = 1 | by reading `beat_sector_closed` at N = 1 | `sectorProj_ne_one` at N ≥ 2. At N = 1 the closure is not read, and the non-identity statement there is `fresh_not_closed`. |
| M-CONTROL-CANNOT-FAIL | a control with no failing outcome cannot fail | `meet_exchange` could not fail; no W requirement could fail | by requirements that hold for every choice and have no failing variant | Each of R2 and R3 has a labelled variant staked to fail (P-E, P-F). The enumerator's three zero controls sit beside three expected nonzeros. |
| M-BOUND-HYPOTHESIS-UNMET | citing a theorem is not meeting its hypotheses | `pauli_cap` was used to force fermi | the same | It is not used (Q1). |
| M-SPINE-UNREAD | do not test what the spine proves | — | by re-deriving `kept_three_thirds` | `walker_N1` is derived from `turn_step` and `record_overlap` and is named as their restatement on the cell. |
| M-REGIME | every number carries its regime | — | by quoting 24 or 6 with no cell or reader | Every table entry carries its rule, reader, words, N and cell. `π/12` is named as ReadStack's. |
| M-ABSENCE-CLAIMED-OF-A-STRUCTURE | a structural choice described as no input | "labelled" read as nothing assumed | by reading SIGN-OPEN as "no statistics assumed" | Labelled is one index rule among three. The sign is a parameter left open, and both are listed as choices. |
| M-PLANT-SECTOR, M-PLANT-OBS | a plant must be nonzero where its gate reads | CLOSURE-4's void plant | — | Every plant in section 7 names what it is nonzero in. |
| M-NONBIJECTIVE-STEP | a step must be a bijection | — | by a cap that blocks arrivals | R1 lifts a permutation `e` of the carried modes, a bijection at every occupancy. |
| M-INSTRUMENT-NOT-THE-STATEMENT, M-VALIDATED-NOT-WIRED, M-STALE-INSTRUMENT | the instrument is not the statement | — | by taking the labelled tiers' states as the state | No tier number enters. That no kernel runs this space is A14's tie. |
| M-RETRODICTION-AS-PREDICTION | a forecast with the result in view is not a prediction | — | the table is proved before the freeze | Section 10. |
| M-SCREEN-SCOPE-UNSTATED, M-STALE-STANDING-VIEW, M-FOREIGN-DOMAIN-CORROBORATION | scope every "not on the record"; no foreign corroboration | — | — | Searches are scoped in section 12. No other field is stood on. |

Considered and judged not to apply:

- M-BARE-CHARGE: no charged state is read.
- M-HOMOG, M-VOLUME-SCALE, M-EXTRAPOLATED-HOLE: no lattice size and no extrapolation.
- M-BAR-FROM-THE-READ: every comparison is EXACT.
- M-PARITY-PROTECT, M-LOOP-BLIND, M-GAUGE-LAUNDER, M-BASE-RATE-OMITTED: no parity read, no gauge quantity, no rate.

witness: `CIRISHolon.ReadStack.turn_step`, `CIRISHolon.ReadStack.kept_three_thirds`,
`CIRISHolon.ReadStack.fresh_three_thirds`, `CIRISHolon.ReadStack.fresh_two`, `CIRISHolon.ReadWidth.record_overlap`,
`CIRISHolon.RelationalEndToEnd.closure_iff`, `CIRISHolon.RelationalEndToEnd.six_pulse_geometry`,
`CIRISHolon.RelationalEndToEnd.frame_boundary_schedule_one_class`,
`CIRISHolon.RelationalEndToEnd.stationary_mixing_requires_distinct_reductions`,
`CIRISHolon.RelationalEndToEnd.rank_one_no_CP`, `CIRISHolon.ContactDensity.collective_contact`,
`CIRISHolon.ContactDensity.triple_invisible`, `CIRISHolon.ContactEndToEnd.port_count`,
`CIRISHolon.ForcedThree.classPlace_injective`, `CIRISHolon.Ripples.pauli_cap`.

## 12. Taken as generated, for the strengthening pass (and what is stood on)

Built here and stood on, with statements taken as generated and not re-checked: ReadStack, ReadWidth,
RelationalEndToEnd, ContactDensity, ContactEndToEnd, ForcedThree, Ripples. The soundness table
`study/forward/found.a9a.local_state_2/SOUNDNESS.tsv` gives the build, the axioms and what each carries without
discharging it.

Taken as generated, not re-checked, each with its limit:

- `ONE_READ1_STAKE.md:92, :124`: the walk's `A`. It disagrees with `ReaderWalks.lean`'s `A^2 = P`, and nothing on
  record reconciles the two.
- `ContactEndToEnd.lean:4-6`: "two walkers at fixed total momentum". This is R4's reading.
- RCA-COLLECTIVE-1 `s1` (8.338), RCA-N-WALKER, RCA-CONTACT-TIER, RCA-CLUSTER, RRA-1: background only. Their kernels
  were rebuilt since their reports, except contact. No digest is on record for relational.
- Draft 1's refusal (`found.a9a.local_state.choice.redraft`). It is the author's summary. The three readers' reports
  are not on file.
- `MISFITS.md:96-98`, and the rule commit 42f53a55, which is not in this worktree's HEAD.

## 13. Not claimed

- No sign is claimed forced. SIGN-OPEN is the forecast. What would select a sign is not found in the trees searched
  (`lean/CIRISHolon` at 9402562e, the forward store, the harvest at fd430a56).
- Nothing about the encounter's form, its charge dependence, or the term at occupancy 3 and above. Those are A9b's.
- Not claimed: that the per-site reader or the per-walker reader is the walk's. Both are closed on paper. Their
  content differs (proved). Choosing between them is owed: the walk's beat, read with a reader at a site against one
  carried by the walker.
- Not claimed: that any kernel runs this space.
- Not claimed: that CI has checked anything. The draft elaborated here, outside CI's target.

- Not stood on: the kernels behind rca_n_walker, rca_cluster and rca_collective1, standing "changed" (each report names
  an earlier committed build). None of their numbers enters a rule or a gate.
- Not stood on: `kernel_relational_simd.wasm` as named by the RRA-1 and EFFECTIVE-CONE-1 reports, standing "unchecked"
  (neither report gives a digest).
- Not stood on: the three reviewers' reports on draft 1, standing "missing". Only the author's summary
  (`found.a9a.local_state.choice.redraft`) stands in, taken as generated.
- Not stood on: brief `fields/nature/holon/brief/M4/A9a.md` and `A9b.md` in CIRISStudy, standing "missing".
- Not stood on: `conformance.water_observatory.rung2_a2.s3_2`, standing "disputed" (its A9 tie). Another field.
- Not stood on: `Paid0.kept_reader_only` and siblings on branch lean/pay-owed (6530b775): sound with a limit, CI not
  passed when checked and not merged into this tree. It answers reads split among readers, not occupants sharing one
  reader, so nothing here rests on it; it bears on steelman.l75 beside `site_N2`.
- Not stood on: HAND-CARRIER-1 read 1 (B4a's), unreviewed; it bears on kept against fresh reader only.

## 14. What each open choice gives A9b

| open choice | A9b's pair generator acts on (fine cell, at coincidence, a pulse) | lone walker | the occupancy-3 term |
|---|---|---|---|
| minus sign (exclusion), no reader in the state | 1 amplitude for a pair of one word (6 ports), 4 for two words (24) | `Config` at N = 1 is one walker (all rules agree: table N = 1) | one word: void at the fine cell, 20 states at the walk's cell; it lives on 2 + 1 (2) and three-word (8) triples |
| minus sign, per walker | 6 for one word (36 ports), 16 for two | 4 states (mode x reader) | one word: 4 states at the fine cell, 220 at the walk's cell; the term must be derived there |
| minus sign, per site | 2 for one word (12 ports), 8 for two | 4 | one word: void at the fine cell, 160 at the walk's cell; the site record holds the sum modulo 4 |
| plus sign (multiset) | 3 / 6 / 10 for one word (18 / 36 / 60 ports) under none / site / walker | as above | live at every cell: 4 / 8 / 20 (fine), 56 / 448 / 364 (walk's) |
| labelled (no sign) | 4 / 8 / 16 (24 / 48 / 96 ports) | as above | live: 8 / 16 / 64 (fine), 216 / 1728 / 1728 (walk's); `pauli_cap`'s hypothesis is false of it |
| Q1, Q2 unruled | A9b is written for every survivor, or waits on the research lead's ruling | | |

A9b's encounter must commute with relabelling (R3) on whatever space is chosen. If it does not, no sector is closed,
and the space of this stake cannot carry it.
