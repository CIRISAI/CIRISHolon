# A12: how much of one generation's Spin(10) sixteen the walk forces, and how much is chosen or inherited (SO10-FORCED-1). FROZEN 2026-12-19 under the research lead's standing approval (the text is draft 4)

DRAFT 4. Not frozen. A fifth reader, independent, read draft 3, recomputed its counts and agreed with all of them, and
said FREEZE, with notes to carry. Draft 4 carries them (section 20) and changes no statement, rule answer, bar, gate or
plant. What follows down to the next paragraph is draft 3's account. Draft 1 (f04956aa) was attacked by three readers; draft 2 mended their holes (section 18). A
fourth reader, independent, read draft 2 and said FIX FIRST: the proved core stands, and one hole blocks, that the map
from the walk's states to the code's four-bit prefixes was never asked. Draft 3 asks it, and is smaller: everything
the research lead's question does not need is moved to a second stake (section 16). Section 17 lists each of the fourth
reader's points and what draft 3 did. No one has reviewed draft 3, and no run has been made. Written 2026-12-19 by the
forward study of the task the workflow names A12 (step 4, Mend). GANTT.md:131 gives A12 a different row ("Construct the
map from physical observables ... to RCA observables on `U_RCA`"). The SO(10) question was put to A12 by the research
lead ("settle the SO(10) question, that is the GUT lineage I believe we build on"). The tie between this question and
GANTT's A12 row is the research lead's to rule (Q2).

The statements are in two Lean files, neither imported by the root `lean/CIRISHolon.lean`, and a third file holds what
is deferred.

- `lean/CIRISHolon/SO10ForcedDraft.lean` (commit 1084b15e, sha256 `8ee4cc63...a5c8652`, unchanged since). Everything
  in it is proved (no `sorry`). Elaborated at step 3 (146 s, 0 errors); at draft 3 its step-3 scratch olean was reused,
  the file being byte-identical (section 15).
- `lean/CIRISHolon/SO10ForcedOwed.lean` (draft 3, sha256 `3e0d0b75...2dc50`). It imports the draft and holds what this stake
  adds, and nothing else. Elaborated at draft 3 (section 15): 10 declarations use `sorry`, each a theorem this stake
  owes (section 3).
- `conformance/unify/so10_forced_runs/SO10ForcedDeferred.lean` (draft 3, sha256 `b08ca340...a0924`): the 23 owed statements of
  draft 2 that draft 3 defers, moved unchanged with their definitions. Not staked here. It imports the owed file.
- `conformance/unify/so10_forced_runs/SECOND_SPEC.md` (sha256 `b917ef27...c4fd9`; draft 2's was `90011dff...ab199`): the second
  instrument's definitions sheet. Draft 3 added one paragraph, the affine prefix maps (rule MAP). It holds no count,
  dimension or expected value.

The house rule is "do not run `lake build`" (`CLAUDE.md`, "Building and running"), so the files are checked with
`lake env lean`. CI's Lean job and `Audit/AxiomAudit.lean` do not see them until the frozen file is imported by the root.

`python3 -B Audit/prereg_audit.py conformance/unify/SO10_FORCED_STAKE.md`: ADMITTED on draft 3 and on draft 4 (section 15).

## WHY THIS WORK, top down

Study's Meta-Goal (numbered one there): "Promote sustainable adaptive coherence enabling diverse sentient beings to
pursue flourishing". Under it is CIRISHolon's mission: "when two walkers meet and separate, how much of their shared
history do we need to predict what happens next?" Under that is Study's study holon-unify: "Does one rule of the
walk give the particles' masses and the strengths of the forces?" The papers study holds paper II's words ("the
uniqueness statement concerns this encoding", papers/II.md:38-46). Under those is the publication milestone M2, the
interacting theory (GANTT.md:15). The research lead asked this task to settle how much of one generation's Spin(10)
sixteen the walk FORCES and how much is inherited from the known code or chosen: the GUT lineage the work builds on.

How this part serves the level above: it separates, theorem by theorem, what the walk's own labels give from what
the inherited Spin(10) code gives, so that holon-unify's answer on the matter content is not borrowed from the code.

## The stake block

```
task: A12
experiment: words.so10.forced
campaign: none yet (the research lead's SO(10) question; tie to GANTT A12 to be ruled)
status: FROZEN 2026-12-19 under the research lead's standing approval of that date ("You have the approval to autonomously freeze and run the program from here"); the text is draft 4, draft 3 (mended after a fourth reader, smaller) with the notes of a fifth reader who said freeze carried; no statement, answer, bar, gate or plant changed
frozen_at: the commit that carries this line (the freeze commit, committed alone)
evidence: every answer here is a proof check of work already seen; none is forward evidence
rule.INPUT.kind: open (decided by the dependency walk of G6, not yet written)
rule.INPUT.quantity: for each input row of section 2, the class the dependency walk gives it: PROVED from the walk if its named theorem has no hypothesis and its statement's constant closure contains no member of the inherited set I (section 2); otherwise the class written in section 2. The readQ6 row: readQ6 is the code's charge6 on the record's own labels (readQ6_is_code_charge, proved); that it is what the walk reads rests on FRAME-SIXTEEN-1's read moment, on one kept reader read off the code: M-READER-LEFT-OUT not discharged, the kept reader is assumed, owed to B17a's current; the State row is the product State (M-JOINT-NOT-MEASURED, not discharged: owed to campaign 90's joint run)
rule.INPUT.answers: NOT-READ | NOT-DECIDED | INPUT-AS-SORTED | INPUT-MORE-PROVED | INPUT-FEWER-PROVED | INPUT-MIXED | INPUT-ADDED-HYPOTHESIS
rule.INPUT.expected: INPUT-AS-SORTED (section 2's table; seen, written from the files)
rule.INPUT.chance: missing: the research lead rules no chances on this lane
rule.AFC.kind: read of a proved theorem (not a test)
rule.AFC.quantity: the set of the 65,536 fifth-bit readings of the product State (wordOf fixed) whose sixteen words have the four code sums zero and are not self-conjugate (SO10ForcedDraft.af_chiral_iff, count_af_chiral). On the product State: M-JOINT-NOT-MEASURED not discharged, the 8 nodes and 2 beat sectors were never read jointly on one walk; the joint run is owed (campaign 90's deliverable "the walk run with b and k together", CAMPAIGNS.md:250)
rule.AFC.answers: NOT-READ | NOT-DECIDED | AFC-NONE | AFC-ONE | AFC-PAIR | AFC-WIDER | AFC-ADDED-HYPOTHESIS
rule.AFC.expected: AFC-PAIR (the parity completion and its complement); seen, proved in the draft
rule.AFC.chance: missing: the research lead rules no chances on this lane
rule.PREFIX.kind: decided by construction (a reindexing of the code's own theorem); the proof is owed
rule.PREFIX.quantity: for every injective map e of the 16 states into the 16 four-bit prefixes, the AFC fifth-bit readings and the number of generation readings (SO10ForcedOwed.prefix_independent, prefix_generation_one). Given a map in the parity class (rule PARCLASS), the fifth bit is the code's parity completion and equals the walk's quasi-energy or its complement; for a map outside the class it is the code's parity completion and is not the walk's quasi-energy. On the product State: M-JOINT-NOT-MEASURED not discharged (as AFC)
rule.PREFIX.answers: NOT-READ | NOT-DECIDED | PREFIX-INDEPENDENT | PREFIX-DEPENDS | PREFIX-ADDED-HYPOTHESIS
rule.PREFIX.expected: PREFIX-INDEPENDENT (the two parity completions of e, and 1, for every map); seen, by the argument and 3 random maps at the draft-2 mend
rule.PREFIX.chance: missing: the research lead rules no chances on this lane
rule.PARCLASS.kind: open (owed in Lean by a counting argument, not by enumerating 16!)
rule.PARCLASS.quantity: the number of the 16! one-to-one prefix maps in the parity class, parityBit after e equal to forcedBit or to its complement on every state (SO10ForcedOwed.parity_class_count); with card_maps (16!, proved) and ident_in_parity_class (all 96 identifications in the class, proved). On the product State: M-JOINT-NOT-MEASURED not discharged (as AFC)
rule.PARCLASS.answers: NOT-READ | NOT-DECIDED | PARCLASS-AS-COUNTED | PARCLASS-OTHER | PARCLASS-ADDED-HYPOTHESIS
rule.PARCLASS.expected: PARCLASS-AS-COUNTED (2 (8!)^2 = 3,251,404,800 maps, 2 in 12,870 of 16!); seen, by the argument
rule.PARCLASS.chance: missing: the research lead rules no chances on this lane
rule.MAP.kind: mixed, by class: C96 read of proved theorems; CAFF an instrument figure (second.mjs, not yet written); CALL and CPAR owed in Lean by counting
rule.MAP.quantity: for each class C of prefix maps (C96 the 96 identifications; CAFF the 322,560 affine one-to-one maps; CPAR the 2 (8!)^2 maps of the parity class; CALL all 16! one-to-one maps) and each object O (per state; per closed orbit, same beat and same number of pis), the number N(C, O) of maps in C whose code charge charge6 reproduces readQ6 on O, and whether they are exactly the six axis orders (SO10ForcedOwed.map96_per_state_axis_orders, orbit_six_of_96, all_maps_per_state, parity_class_per_state, orbit_iff_per_state, per_state_match_in_class). readQ6 is the code's charge6 on the record's own labels (readQ6_is_code_charge, proved); that it is what the walk reads rests on FRAME-SIXTEEN-1's read moment, on one kept reader read off the code: M-READER-LEFT-OUT not discharged, the kept reader is assumed, owed to B17a's current. On the product State: M-JOINT-NOT-MEASURED not discharged (as AFC)
rule.MAP.answers: per cell (C, O): NOT-READ | NOT-DECIDED | MAP-FORCED-IN-CLASS (C named) | MAP-UNDERDETERMINED (C named, N given) | MAP-INCONSISTENT (C named) | MAP-ADDED-HYPOTHESIS (C named, the hypothesis named)
rule.MAP.expected: C96, both objects: MAP-FORCED-IN-CLASS (6, the axis orders; proved). CAFF, both objects: MAP-FORCED-IN-CLASS (6, the axis orders, all in the parity class; seen, scratch aff.py at draft 3). CPAR and CALL, both objects: MAP-UNDERDETERMINED (2,592, every one in the parity class with the forced orientation; seen, by the level argument and scratch orb.py at draft 3)
rule.MAP.chance: missing: the research lead rules no chances on this lane
rule.SUMS.kind: open (owed in Lean; computed outside Lean at the draft-2 mend, seen)
rule.SUMS.quantity: EXACT: the number of chiral readings of the product State with Σ Y = 0 and Σ Y^3 = 0, the multiplet predicates dropped (SO10ForcedOwed.af_two_sums). On the product State: M-JOINT-NOT-MEASURED not discharged (as AFC)
rule.SUMS.answers: NOT-READ | NOT-DECIDED | SUMS-TWO | SUMS-OTHER | SUMS-ADDED-HYPOTHESIS
rule.SUMS.expected: SUMS-TWO (2); seen
rule.SUMS.chance: missing: the research lead rules no chances on this lane
rule.TARGET.kind: read of proved theorems (not a test)
rule.TARGET.quantity: after AFC, the tables of the AFC readings compared with smGen; the reachable wrong target plant2 against the AFC readings (compare_target, plant2_no_afc). On the product State: M-JOINT-NOT-MEASURED not discharged (as AFC)
rule.TARGET.answers: NOT-READ | NOT-DECIDED | TARGET-ORIENTED | TARGET-MISS | PLANT2-AFC | TARGET-ADDED-HYPOTHESIS
rule.TARGET.expected: TARGET-ORIENTED (forced = smGen, complement = its conjugate, plant2 the table of no AFC reading); seen, proved
rule.TARGET.chance: missing: the research lead rules no chances on this lane
rule.PLANTS.kind: open (owed in Lean; computed outside Lean at the draft-2 mend, seen)
rule.PLANTS.quantity: the readings of plant2's table (plant2_count); the AFC count with hyper12 replaced by the weight (1,2,3,4,5) and by (0,0,0,3,3) (code_plant_generic, code_plant_weak). On the product State: M-JOINT-NOT-MEASURED not discharged (as AFC)
rule.PLANTS.answers: NOT-READ | NOT-DECIDED | PLANTS-AS-COMPUTED | PLANT2-UNREACHED | CODE-INERT | PLANTS-OTHER | PLANTS-ADDED-HYPOTHESIS
rule.PLANTS.expected: PLANTS-AS-COMPUTED (3; 12; 0); seen
rule.PLANTS.chance: missing: the research lead rules no chances on this lane
rule.CLASS.kind: corollary of af_chiral_iff and be_counts, bn_counts (read of proved theorems, not a test)
rule.CLASS.quantity: in each rule class (beat and parity, 16 rules; beat and number of pis, 256; all, 65,536), the generation count and the AFC count; the AFC rules are fA and cA by af_chiral_iff. On the product State: M-JOINT-NOT-MEASURED not discharged (as AFC)
rule.CLASS.answers: NOT-READ | NOT-DECIDED | CLASS-NESTED-PAIR | CLASS-DIFFERS | CLASS-ADDED-HYPOTHESIS
rule.CLASS.expected: CLASS-NESTED-PAIR; seen, proved; CLASS-DIFFERS cannot fire, because each class contains fA and cA by construction
rule.CLASS.chance: missing: the research lead rules no chances on this lane
rule.GROUP.kind: read of proved theorems (not a test); labels only, not the walk's step
rule.GROUP.quantity: of W(D5)'s 1,920 elements, the number that keep every allowed word's walk labels (beat bit, number of pis), and the number that keep every word's (4 T3, 12 Y) (SO10ForcedDraft.walk_compatible_six, ty_preserving_six). Labels only, not the walk's step: no Lean statement of the step on the sixteen exists. The Standard Model and Pati-Salam algebras in K1's commutant follow from the 3+2 bit split wordOf already fixed, and are not staked. On the product State: M-JOINT-NOT-MEASURED not discharged (as AFC)
rule.GROUP.answers: NOT-READ | NOT-DECIDED | GROUP-SIX | GROUP-OTHER | GROUP-ADDED-HYPOTHESIS
rule.GROUP.expected: GROUP-SIX (6 and 6, the colour permutations); seen, proved
rule.GROUP.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 lake env lean on the frozen SO10Forced.lean here, against the draft olean of step 3; run 2 the same with the draft olean rebuilt from source into a fresh scratch folder; run 3 the second instrument, forward and reversed state order, Node v26.3.0 (the only Node major on this machine); CI (G1-CI) is reported separately and gates nothing
rerun: (from lean/) lake env lean CIRISHolon/SO10Forced.lean; lake env lean on the scratch copy of Audit/AxiomAudit.lean (G2); bash conformance/unify/so10_forced_runs/plants.sh (G3); lake env lean conformance/unify/so10_forced_runs/inputs.lean (G6); (from the repository root) node conformance/unify/so10_forced_runs/sigcheck.mjs; node conformance/unify/so10_forced_runs/second.mjs; python3 -B Audit/prereg_audit.py conformance/unify/SO10_FORCED_STAKE.md
answer_to_the_lead: Inherited from the known code: the five-bit words, the one rule that allows sixteen of them, and the charges written on them; and, by a proof still owed, that code alone fixes the fifth bit for every one-to-one way of matching the walk's sixteen states to the code's first four bits. What the walk adds, proved: on the record's own matching, the rule's parity is the walk's quasi-energy at the node read against the beat, and the walk's labels keep only 6 of the 1,920 symmetries of SO(10)'s Weyl group, the colour swaps. The matching is chosen, not forced: the charges, if they are the walk's, allow 2,592 matchings of the 16! (about one in eight billion), namely every reshuffling of states that carry the same charge, and that each of these also puts the fifth bit at the walk's quasi-energy, with the record's orientation, comes from how the code's charge formula sits on the labels, and is the walk's only through the parity fact of sentence 2 and a reader that is assumed. What would pick one matching is something that tells states of equal charge apart, such as the corner bits taken as the walk's own momenta and the beat sector, and using them is the identification still to be paid for, by B17a's current and campaign 90's joint run; the run of this stake will check the owed proofs and a separate program, and will settle none of that.
cost: the draft elaborates in about 146 s when the machine is unloaded; the owed file with its sorry in seconds; the owed walks (af_two_sums, code plants, plant2_count) are 4 walks of 65,536 by decide!, each of the order of the draft's own; the prefix, parity-class and map counts go by structure (section 9), not by enumeration; no run is staked past one hour, and a route that needs one returns to the research lead
```

Every answer above is known before the freeze (section 10). The rules check proofs and an instrument against what was
seen. None of them is a prediction, and no answer counts as forward evidence (M-RETRODICTION-AS-PREDICTION).

## 1. The question

How much of one generation's Spin(10) sixteen does the walk FORCE, and how much is chosen or inherited? The claim
tested is the record's own: "the reading is forced by the walk ... nothing in the sixteen is read off the charges"
(SIXTEEN-FORCED-1; `STEELMAN.md:374-394`; `CLAUDE.md` step 6).

The lineage is credited in every line below. The five-bit code is Baez and Huerta's. The spinor construction is
Wilczek and Zee's. SO(10) is Georgi's and Fritzsch and Minkowski's. Uniqueness of the hypercharges given the
multiplets and the anomalies is Geng and Marshak's and Minahan, Ramond and Warner's (charges1.s9). That every U(1)
in the Cartan of SO(10) is anomaly-free on the sixteen is the standard SO(10) result. None of these sources was
opened at this step. The literature check is owed (section 13).

The record's sixteen has five bits. Four of them come from a MAP: the walk's corner bits are read as the colour bits,
and its beat bit as the first weak bit (`Forced.wordOf`). The fifth comes from the code's parity rule. So the question
has two parts:

1. **The fifth bit.** Given the map, is the fifth bit the walk's or the code's? (Rules AFC, PREFIX, SUMS, PLANTS,
   TARGET, CLASS.)
2. **The map.** Does the walk force the map? (Rules PARCLASS and MAP.) This is the part draft 2 left unasked.

And, kept small: **code or group** (rule GROUP and section 4), what the walk's labels keep of SO(10)'s Weyl group,
with the limit that labels are not the step.

## 2. The thing studied, and its edges

The thing studied is the set of sixteen words over the sixteen states `s` of `Forced.State`, under a map of the states
to the code's four-bit prefixes, together with the code's charges on them. The inherited set used by rule INPUT is
I = {`Forced.wordOf`, `SO10ForcedDraft.readQ6`, `StraightLine.isospin4`, `StraightLine.hyper12`,
`StraightLine.charge6`, `StraightLine.Allowed`, `StraightLine.stepCount`, `Forced.target`, `Forced.smGen`}.

| input | where | class | the check that decides it |
|---|---|---|---|
| 16 states = 8 corners x 2 beat sectors | `Forced.State` (Forced.lean:185); `input_states` | a DEFINITION. The 8 Weyl nodes are the 8 corners by GENERATIONS1 N1 (generations1.s2, taken as generated). The 2 sectors come from FRAME-SIXTEEN-1 on the two-sector tick walk. The two were never read on one walk (M-JOINT-NOT-MEASURED, not discharged, section 11). | `input_states`: a card of a type; no walk content |
| corner bits | `Forced.stateCorner`, `Forced.corner` | a DEFINITION of a corner momentum | definitions |
| corner parity = quasi-energy at the node (K1) | `SO10ForcedDraft.input_parity_is_quasi_energy`, from `Forced.odd_iff_phase`; `SO10ForcedOwed.parityL_is_quasi_energy` | PROVED from the frame AT THE CORNER MOMENTA. That the 16 states sit at the corner momenta is GENERATIONS1 N1, taken as generated. | `input_parity_is_quasi_energy`: no hypothesis; its statement uses `odd`, `frameCos`, `corner`, `stateCorner`, none in I |
| node handedness `sign cos q_b` (K5) | generations1.s2 (taken as generated) | a RECORD's label, order-dependent; not proved here, and no staked rule uses it at draft 3 | none in Lean; RECORD |
| the map: beat bit is the first weak bit; corner bits are the colour bits | `Forced.wordOf` (Forced.lean:195); rules PARCLASS and MAP | an IDENTIFICATION. The read charges select it only up to 2,592 maps (MAP, CALL); up to the six colour relabellings only inside the affine maps or the 96 | `wordOf` is in I |
| the charge `b + |n|/3 - 1` per state | `SO10ForcedDraft.readQ6`; `Forced.forced_charge`; `SO10ForcedOwed.readQ6_is_code_charge` | an IDENTIFICATION, held by no lone walk object. As a formula it is the code's `charge6` on the record's labels (`readQ6_is_code_charge`). Measured by read moment on FRAME-SIXTEEN-1 S1 (tick walk, one reader, kept on the code: section 11) and carried to corner bits by assumption (STEELMAN_EVALUATION.md:185, :188, :595, :600, taken as generated). | `readQ6` is in I |
| `charge6`, `isospin4`, `hyper12`, `Allowed`, `stepCount` | StraightLine.lean:1100-1128 | INHERITED definitions, the Baez-Huerta code, written from the Standard Model's Q, T3 and Y. The walk does not appear in them. | in I |
| the doublet predicate `isospin4 w ≠ 0` and the triplet predicate `stepCount w ∈ {1, 2}` in `contrib` | SO10ForcedDraft.lean:140-147 | INHERITED: the SU(2) and SU(3) multiplet assignment of the Standard Model, written on the code | through `isospin4`, `stepCount` |
| the four code sums (y1, y3, yd, yc) and chirality (census ≠ negated census) | `isAF`, `isChiral` (SO10ForcedDraft.lean:149-152); source `sixteen_forced.rs`, `anomalies_zero` | a CHOICE built on the inherited code. They are sums over a code, not traces over a representation; no SU(3)^3 or Witten condition is included. Rule SUMS measures that two of them suffice. | through `hyper12`, `isospin4`, `stepCount` |
| chirality on the symmetric step | sixteen_forced1/run.txt | a RUN only, no Lean. Not stood on. | none |

What one state holds, and what only the set holds. One state of the walk holds its corner bits, its beat bit, and
(at the corner momentum) its frame sign (K1). The per-word `(4T3, 12Y)` and the per-state `readQ6` are labels of the
inherited code or of an identification; no lone walk object holds them. Only the closed colour orbit holds the
third (`Forced.corner_thirds`, against `corner_alone_all` for a lone state). Only the sixteen hold the vanishing
sums (`charge_sums_vanish`) and the orientation (`compare_target`); no lone word is anomaly-free and chiral
(`lone_word_not_afc`).

What "forced" means in the spine, and what draft 3 adds. Given `wordOf` and the inherited definitions, the parity rule
solved for the fifth bit is the walk's quasi-energy: `forcedBit_is_parity_rule` (proved) shows
`forcedBit s = decide (Allowed (wordOf s true))`; `charge_ignores_w2` (proved) shows `forced_charge` holds for either
fifth bit; `complement_other_parity` (proved) shows the complement gives the other parity. `prefix_independent` (owed)
says the AFC fifth-bit set is the two parity completions for EVERY injective prefix map: the fifth-bit result belongs to
the code. The words as a SET are the same sixteen under every map; a map decides only which walk state is called which
word. The fifth bit is the walk's quasi-energy (or its complement) exactly for the maps of the parity class
(`parityBit_eq_forcedBit`, `inParityClass`), 2 (8!)^2 of 16!, 2 in 12,870. So: given a map in the parity class, the
fifth bit is the code's, and what the walk adds to it is K1, that the parity the code needs is its quasi-energy at the
node. Whether the walk puts the map in that class, and which map in it, is rule MAP: the walk's read charges, if they
are the walk's, force the class with its orientation (`per_state_match_in_class`, proved), and select 2,592 maps in it.
(Draft 4: that forcing is a property of the code's charge formula on the labels, the walk's only through K1 and the
undischarged read, and the orientation is relative to the record's identity labelling; the 2,592 are the relabellings
of states of equal charge. Section 19 and rule MAP in section 5 say both exactly.)

Outside the edges:

- the walk's step as an operator on the sixteen (it is not in Lean; GROUP uses labels only);
- the label commutants in so(10) and the root-space arithmetic of draft 2 (deferred, section 16);
- the walk's exact Z_2^6 group of generations1, and every pi-shift of the node momentum;
- E8 and non-regular embeddings (group1's scope);
- any kernel read.

## 3. The intended statements

`SO10ForcedDraft.lean` is proved and stands as it is. The frozen file `lean/CIRISHolon/SO10Forced.lean` is the draft
followed by the owed file, with every `sorry` replaced. It keeps both namespaces, `CIRISHolon.SO10ForcedDraft` then
`CIRISHolon.SO10ForcedOwed`, in that order, and drops the owed file's `import CIRISHolon.SO10ForcedDraft` line.
Gate G4 compares every declaration of both files by its fully qualified name. The deferred file is not part of it.

**PROVED (draft, 1084b15e).** Stood on as proved; each was elaborated here.

- `count_gen = 1`, `count_af = 1602`, `count_af_chiral = 2`.
- `af_chiral_iff`: AFC iff `bs = fA ∨ bs = cA`. No target TABLE enters; `hyper12`, `isospin4` and the multiplet
  predicates enter through `contrib`.
- `compare_target`, `plant_no_reading`, `plant_fails`. The plant `plant` is unreachable (`count_plant = 0`) and
  anomalous, so these hold for any procedure: kept as a sanity check that cannot fail, not as a control.
- `be_counts`, `be_tables_distinct`, `bn_counts`, `bn_tables_distinct`, `tables_not_injective`.
- `weyl_count_and_keeps`, `walk_compatible_six`, `charge_preserving_six`, `ty_preserving_six` (6 of 1,920).
- `lone_word_hypercharge` (only the singlet has `Y = 0`).

**PROVED (owed file, draft 3).** Kept from draft 2: `forcedBit_is_parity_rule`, `charge_ignores_w2`,
`complement_other_parity`, `parityL_is_quasi_energy`, `wordVia_id`, `hyper12_is_weight`, `plant2_no_afc`,
`orbit_six_of_96`, `whole_sum_96`, `lone_word_not_afc`, `singlet_sums`. Added at draft 3: `parityBit_eq_forcedBit`,
`card_maps_perm`, `card_maps` (16!), `identPrefix_injective`, `ident_in_parity_class` (all 96 in the class), `readQ6_is_code_charge`,
`charge_level_parity`, `per_state_match_in_class` (a map that reproduces `readQ6` on every state is in the parity class,
with the forced orientation), `map96_per_state_axis_orders` (over the 96, the per-state matches are exactly the six axis
orders).

**OWED (stated with `sorry` in SO10ForcedOwed.lean, 10).** Each is to be reported after the freeze as PROVED AS
STATED, PROVED WITH AN ADDED HYPOTHESIS (the kind named: a restriction of the class, a different count, a sign
convention), REFUTED (the counterexample proved in Lean), or NOT DECIDED.

```lean
-- the fifth bit: the code's, given a map in the parity class
theorem prefix_independent (e : State → Bool × Bool × Bool × Bool) (he : Function.Injective e)
    (bs : List Bool) (hl : bs.length = 16) :
    isAFC (accVia e sts bs) = true ↔
      bs = sts.map (fun s => parityBit (e s)) ∨ bs = sts.map (fun s => !parityBit (e s))
theorem prefix_generation_one (e : State → Bool × Bool × Bool × Bool) (he : Function.Injective e) :
    ((assigns 16).filter fun bs => isGen (accVia e sts bs)).length = 1
-- the map: the parity class, and what the read charges select
theorem parity_class_count :
    (Finset.univ.filter fun e : Equiv.Perm State => inParityClass e).card = 2 * (Nat.factorial 8) ^ 2
theorem all_maps_per_state :
    (Finset.univ.filter fun e : Equiv.Perm State => matchesPerState e).card = 2592
theorem parity_class_per_state :
    (Finset.univ.filter fun e : Equiv.Perm State => inParityClass e ∧ matchesPerState e).card = 2592
theorem orbit_iff_per_state (e : Equiv.Perm State) : matchesOrbits e ↔ matchesPerState e
-- which sums are needed
theorem af_two_sums : cnt (fun a => isAFm (true, true, false, false) a && isChiral a) sts Acc.zero = 2
-- plants that can fail
theorem code_plant_generic : cntY (wY ![1, 2, 3, 4, 5]) isAFC sts Acc.zero = 12
theorem code_plant_weak : cntY (wY ![0, 0, 0, 3, 3]) isAFC sts Acc.zero = 0
theorem plant2_count : cnt (fun a => a.cen == (accOf sts (fA.set 1 true)).cen) sts Acc.zero = 3
```

The class CAFF of rule MAP (the 322,560 affine maps) is not stated in Lean: a decide over 2^20 matrix-translation pairs
on 16 states is not staked. It is an instrument figure of G5's `second.mjs` (SECOND_SPEC.md, "Affine prefix maps"),
read against the scratch figure seen at draft 3.

`ident_uniform` (every one of the 96 has 1 generation reading and 2 AFC readings) is a corollary of
`prefix_independent`, `prefix_generation_one` and `identPrefix_injective`. It cannot vary on its own and is not staked;
its draft-2 statement is in the deferred file.

**What the statements must NOT assume.**

- No staked signature takes `smGen`, `Forced.target`, `plant`, `plant2` or a table as a hypothesis, apart from
  `compare_target`, the plant theorems and `isGen`-counts. These come after the characterisation (G6).
- The charge formulas and multiplet predicates DO enter, as inherited definitions (section 2). G6 does not refuse
  them; it reports, for each staked statement, which members of I its statement depends on.
- No signature assumes a symmetry of the sixteen or a group action.
- No staked statement contains a reader. The read charge enters as the formula `readQ6` only.
- The hypotheses the experiment CONSTRUCTS: the list length `bs.length = 16` (built by `assigns`), and
  `Function.Injective e` (the class of prefix maps is defined by it; `Equiv.Perm State` in the counts).
- The hypotheses it does NOT construct, carried as conditions: `wordOf` (an identification); the inherited
  definitions; that the states sit at the corner momenta (GENERATIONS1 N1); that `readQ6` is the walk's read charge
  (FRAME-SIXTEEN-1 S1, one kept reader); that the 16 states are one walk's states (the product State); `Phi k ≠ 0` of
  `charge_is_read_place` (cited for where the reader is, not used by any staked statement).

## 4. Code or group

What is true and useful today is small. Of the 1,920 elements of W(D5), SO(10)'s Weyl group, exactly 6 keep every
allowed word's walk labels (beat bit and number of pis), and the same 6 keep every word's `(4 T3, 12 Y)`: the colour
permutations (`walk_compatible_six`, `ty_preserving_six`, proved). That is rule GROUP. It speaks of labels only, not of
the walk's step: no Lean statement of the step on the sixteen exists. Draft 2's label commutants (K1 to K5 and four
joints) are deferred (section 16). They are commutants of label algebras, and draft 2 itself said they cannot settle
code-or-group without the step. One of their results needs no stake: that the Standard Model and Pati-Salam algebras lie
in K1's commutant follows from the 3+2 bit split that `wordOf` already fixed (K1 is a function of the three colour bits
only, so every root inside the colour bits or inside the weak bits keeps it); it is the code's split, read back.

Whether the walk's STEP carries a group action on the sixteen, and which, is open. It is owed to the task that defines
the interacting operator: A14 ("Fix one microscopic rule `U_RCA` by kernel digest", GANTT.md:129), and through it to
B17b's generators. Until then GROUP's answer is a statement about labels, and the paper sentence "the walk's labels keep
the colour Weyl group, 6 of 1,920" is the most it supports.

## 5. How each rule is read

Every rule is read EXACT on proved or refuted statements, and on integers from the second instrument. The order is
NOT-READ first (a gate of section 7 red, or not yet written), then NOT-DECIDED (an owed statement neither proved nor
refuted within the cost of section 9), then the ADDED-HYPOTHESIS answer (an owed statement proved only with a hypothesis
it did not have at the freeze, the hypothesis named), then the rest. Exactly one answer comes true per rule, or per cell
for MAP. No rule has a default: each answer below names the proved or refuted statements that make it true.

- **INPUT.** For each row of section 2, the dependency walk of G6 (`inputs.lean`) lists the constants in the closure of
  its named theorem's statement. A row classed PROVED whose theorem has a hypothesis or whose closure meets I is a
  FEWER. A row classed IDENTIFICATION, INHERITED, RECORD or CHOICE whose fact is stated by a hypothesis-free theorem
  with closure disjoint from I is a MORE. INPUT-MIXED if both occur; INPUT-FEWER-PROVED if only FEWER;
  INPUT-MORE-PROVED if only MORE; INPUT-AS-SORTED if neither. INPUT-ADDED-HYPOTHESIS if a row's theorem is proved at
  the read only with a hypothesis it did not have at the freeze. INPUT-MORE-PROVED cannot fire: every non-PROVED row's
  named object is in I or has no Lean statement (the fourth reader's finding, kept as stated).
- **AFC.** AFC-NONE if 0 readings. AFC-ONE if exactly `fA`. AFC-PAIR if exactly `{fA, cA}`. AFC-WIDER if more.
  Proved; the only live branch is NOT-READ; NOT-DECIDED and AFC-ADDED-HYPOTHESIS cannot fire.
- **PREFIX.** PREFIX-INDEPENDENT if `prefix_independent` and `prefix_generation_one` are both proved as stated.
  PREFIX-DEPENDS if either is refuted (the map proved). PREFIX-ADDED-HYPOTHESIS if either is proved only on a restricted
  class of maps (for example the parity class) or with another count. NOT-DECIDED otherwise. The reading of
  PREFIX-INDEPENDENT, in words: given a map in the parity class, the fifth bit is the code's.
- **PARCLASS.** PARCLASS-AS-COUNTED if `parity_class_count` is proved as stated. PARCLASS-OTHER if it is refuted with
  another count proved (reported). PARCLASS-ADDED-HYPOTHESIS if it is proved only with a hypothesis added.
  NOT-DECIDED otherwise.
- **MAP.** Read per cell (C, O), on the proved statements (C96, CALL, CPAR) or on G5's integers (CAFF):
  - MAP-FORCED-IN-CLASS (C) if the maps of C that reproduce `readQ6` on O are exactly the six axis orders: the record's
    map up to the six colour relabellings, within C.
  - MAP-UNDERDETERMINED (C, N) if they are N > 6 maps, N reported (or N = 6 maps that are not the six axis orders).
  - MAP-INCONSISTENT (C) if no map of C reproduces `readQ6` on O.
  - MAP-ADDED-HYPOTHESIS (C, h) if the count statement is proved only with a hypothesis h added (named).
  - NOT-DECIDED if the cell's statement is neither proved nor refuted, or (CAFF) G5 is not run within its cost.
  - For CPAR and CALL the per-state cell reads `all_maps_per_state` and `parity_class_per_state`; the orbit cell reads
    them with `orbit_iff_per_state`. For C96 the per-state cell reads `map96_per_state_axis_orders`, the orbit cell
    `orbit_six_of_96`. `per_state_match_in_class` is reported with every CALL cell: every per-state match is in the
    parity class with the forced orientation.
  - MAP-INCONSISTENT cannot fire in any cell: the identity map is in all four classes (it is one of the 96, it is
    affine, it is in the parity class, it is one to one) and reproduces `readQ6` on every state and so on every orbit
    (`readQ6_is_code_charge`; `map96_per_state_axis_orders`, the identity being an axis order).

  What the 2,592 is, so that a reader can weigh it (draft 4; seen, by the level argument and scratch orb.py at draft 3;
  the counts owed in Lean). It is 2,592 of 16! = 20,922,789,888,000 maps, about 1.2e-10 of all maps, and 2,592 of the
  parity class's 3,251,404,800, about 8e-7. It is the full stabiliser of the charge FUNCTION: `readQ6` takes seven
  values (-6, -4, -2, 0, 2, 4, 6) on level sets of sizes 1, 3, 3, 2, 3, 3, 1, and a map reproduces it on every state
  exactly when it permutes each level set within itself, so the 2,592 are the product of the symmetric groups on the
  seven level sets, 1·6·6·2·6·6·1 = 2,592. Level 0 merges two kinds of state: (beat 0, three pis) and (beat 1, no pi).
  So the 2,592 are all the freedom the charges cannot see. They contain the six colour relabellings (6 of 2,592), and
  also maps that no structure of the walk on record rules out: the exchange at level 0 of the state with beat 0 and
  three pis for the state with beat 1 and none (a swap across colour and beat), and colour relabellings chosen
  differently at different levels. So MAP-UNDERDETERMINED (2,592) means: the charges fix the map up to relabelling
  states of equal charge. What would cut 2,592 down to 6 is something that tells states of equal charge apart. The
  record offers two candidates: the corner bits taken as the walk's own momenta (which would tie the level-by-level
  relabellings to one axis order), and the beat sector (which would tell the two states of level 0 apart). Using them
  is the identification itself (`wordOf`), owed to B17a's current and campaign 90's joint run; MAP does not use them.

  What MAP does NOT decide, written into the rule: (a) any class beyond the four; in particular, whether some structure
  the walk supplies (other than the affine or identification structure, which the walk does not supply) cuts 2,592 to 6;
  (b) whether `readQ6` is the walk's charge: it is the code's `charge6` on the record's labels
  (`readQ6_is_code_charge`), so a per-state match is a map that keeps the code's charge of the record's map, and the
  selection is conditional on FRAME-SIXTEEN-1's read moment under a kept reader read off the code. The task that would
  remove that condition is B17a's current ("Derive the local conserved current by differentiating every charged travel
  in the beat, normalize it to SIXTEEN-FORCED-1's word charges", GANTT.md:153); (c) whether the 16 states are one walk's
  states: the task that would remove it is campaign 90's joint run (CAMPAIGNS.md:250, "the walk run with `b` and `k`
  together"), read again on A11's state (GANTT.md:130).
- **SUMS.** EXACT. SUMS-TWO if `af_two_sums` (2) is proved. SUMS-OTHER if it is refuted (the proved value reported).
  SUMS-ADDED-HYPOTHESIS if proved only with a hypothesis added. NOT-DECIDED otherwise.
- **TARGET.** TARGET-MISS if `qnList fA ≠ smGen`. PLANT2-AFC if `plant2_no_afc` is refuted. TARGET-ORIENTED if
  `compare_target` and `plant2_no_afc` stand as proved. Both are proved; the only live branch is NOT-READ.
- **PLANTS.** PLANTS-AS-COMPUTED if `plant2_count`, `code_plant_generic` and `code_plant_weak` are all proved as stated.
  PLANT2-UNREACHED if `plant2_count` is refuted with 0 (the reachable plant then separates nothing). CODE-INERT if both
  code plants are refuted with exactly 2 (the code did not matter). PLANTS-OTHER if any of the three is refuted with
  another value (reported). PLANTS-ADDED-HYPOTHESIS if any is proved only with a hypothesis added. NOT-DECIDED if any
  is neither. Precedence: PLANT2-UNREACHED, CODE-INERT, PLANTS-OTHER, PLANTS-ADDED-HYPOTHESIS, NOT-DECIDED.
- **CLASS.** CLASS-NESTED-PAIR if in each class the AFC count is 2 and the generation count is 1 (`be_counts`,
  `bn_counts`, `count_af_chiral`, `count_gen`); CLASS-DIFFERS otherwise. With `af_chiral_iff`, the AFC rules of each
  class are fA and cA. CLASS-DIFFERS, NOT-DECIDED and CLASS-ADDED-HYPOTHESIS cannot fire.
- **GROUP.** EXACT. GROUP-SIX if `walk_compatible_six` and `ty_preserving_six` (6 and 6 of 1,920) stand as proved. GROUP-OTHER cannot fire;
  NOT-DECIDED and GROUP-ADDED-HYPOTHESIS cannot fire. The only live branch is NOT-READ. The reading, in words: the walk's
  labels keep the colour Weyl group and nothing more of W(D5); labels only, not the walk's step.

**What replaces the chance ledger's assumption** (`CHANCE_LEDGER.md:79-81`, not stood on, section 13). The ledger
weighed the hypercharge row at 16 of 65,536 on a family of 16 rules it chose. This stake reports proved counts and no
weight: 1 generation reading among 16 rules, among 256, among 65,536, and (owed) under every injective prefix map; 2 AFC
readings in each; 3 readings for a reachable table other than the generation's (`plant2_count`). Each class contains
the forced rule by construction. The tables counts and the population ruling go to the second stake (section 16).

## 6. Questions for the research lead (not decided here)

- **Q1.** Does the walk's step on the sixteen carry a group action, and which? Owed to A14's `U_RCA` and B17b's
  generators. Until then GROUP speaks of labels.
- **Q2.** The tie of this question to GANTT's A12 row, or to B17a, where the tool ties the SO(10) claims.
- **Q3.** The push that makes G1-CI possible.
- **Q4.** Whether the paper sentence "the walk's charges pick the colour bits, 6 of 96" is restated as "within the 96
  identifications (or the affine maps), the code's charge of the record's map picks the six colour relabellings; over
  all maps it picks 2,592, all in the parity class" (section 14).

## 7. Gates, each with its planted fault

A red gate means no rule is read. A gate whose instrument or plant is not yet written is "not runnable until written",
and every rule it gates reads NOT-READ until then. Each plant names where it is nonzero, and the outcome that counts as
the plant failing.

What exists at draft 3: the draft and owed Lean files; `lake env lean`; `Audit/AxiomAudit.lean` (to be copied to scratch);
`SECOND_SPEC.md`; the scratch enumerations (unreviewed, outside the repository's instruments). What does not exist:
`SO10Forced.lean` (assembled at task 2 of the order below), `plants.sh`, `sigcheck.mjs`, `second.mjs`, `inputs.lean`.
So G1-local and G2 are runnable at the freeze once the frozen file is assembled; G3 to G6 are not runnable until written.

- **G1-local BUILD.** The frozen `SO10Forced.lean` elaborates with 0 errors and 0 `sorry` here, in runs 1 and 2.
  Plant P-G1: the draft-3 `SO10ForcedOwed.lean`, nonzero in the `sorry` count (10, seen). The plant fails if G1-local
  reports 0 on it. G1-local gates the reads.
- **G1-CI.** CI's Lean job on a pushed commit with the root importing the frozen file. Reported separately; it gates
  nothing (0 rules). Without a push the record says "CI not run", and the rules are read on runs 1 to 3.
- **G2 AXIOM.** A scratch copy of `Audit/AxiomAudit.lean`'s check, with `import CIRISHolon.SO10Forced` in place of
  `import CIRISHolon`, run with `lake env` and the frozen file's scratch olean first on `LEAN_PATH`. It pins every
  theorem of section 3 to the 3 axioms `propext`, `Classical.choice` and `Quot.sound`. Plant P-G2: the same scratch
  check against `SO10ForcedOwed` (draft olean), on `CIRISHolon.SO10ForcedOwed.prefix_independent`, nonzero in `sorryAx`
  (seen at draft 3, section 15). The plant fails if the check shows no `sorryAx`.
- **G3 PLANTS (not runnable until `plants.sh` is written).** Each plant is the frozen file with ONE DEFINITION mutated,
  elaborated in scratch by `conformance/unify/so10_forced_runs/plants.sh` (bash, sed on a scratch copy). Each mutated
  file must elaborate with 1 error or more, in a named theorem; the plant fails (convicts nothing) if the mutated file
  elaborates with 0 errors. Read after G1-local is green, since a mutation cannot break a `sorry`.

  | plant | the mutation | must break (1 error or more in) | nonzero in |
  |---|---|---|---|
  | PD1 | `readQ6`: `- 6` becomes `- 4` | `readQ6_is_code_charge`, `map96_per_state_axis_orders`, `orbit_six_of_96` | every state's charge, shifted by 2 |
  | PD2 | `parityBit`: body becomes `p.1` | `parityBit_eq_forcedBit`, `ident_in_parity_class`, `charge_level_parity` | 8 of the 16 prefixes |
  | PD3 | `identPrefix`: beat component `xor s.2.2.2 x.2.2` becomes `xor s.1 x.2.2` | `identPrefix_injective` | the beat bit of all 16 states |
  | PD4 | `SO10ForcedDraft.isChiral`: body becomes `true` | `count_af_chiral` (1,602 against 2), `lone_word_not_afc` (the singlet) | the 1,600 non-chiral anomaly-free readings and the singlet |
  | PD5 | `plant2`: `fA.set 1 true` becomes `fA.set 1 false` (state 1's forced bit is `false`, so the plant becomes the generation) | `plant2_no_afc` | `fA` itself carries the planted table |
  | PD6 | `wY`: the fifth term `a 4 * sg w.2.2.2.2` becomes `- a 4 * sg w.2.2.2.2` | `hyper12_is_weight` | every word, at the second weak bit |

  Draft 2's P1 to P8 stated negations of false claims (`count_af_chiral ≠ 3` and the like). Each is a one-line
  corollary of its own frozen theorem and cannot fail once G1 is green; they are kept only as a record in the deferred
  file. P4, P5 and P6 belong to the deferred statements.
- **G4 SIGNATURE AND BODY (not runnable until `sigcheck.mjs` is written).** `so10_forced_runs/sigcheck.mjs` lists every
  `def`, `abbrev`, `instance`, `structure` and `theorem` of both draft files at the frozen commit, by fully qualified
  name, and compares each statement and body with the frozen file, token for token. It also pins the sha256 of
  `lean/CIRISHolon/Forced.lean` (`eb5749ae...e04f2e4`) and `lean/CIRISHolon/StraightLine.lean` (`29f6d5c1...2ad45`) at
  the frozen commit. Gate condition: 0 differences apart from proofs that replace a `sorry`, and both hashes equal. Plant
  P-G4: `parityBit` with the body `p.1`; sigcheck must report 1 difference or more. The plant fails if it reports 0.
- **G5 SECOND INSTRUMENT (not runnable until `second.mjs` is written).** `so10_forced_runs/second.mjs`, Node. Written by
  an agent that gets only `SECOND_SPEC.md` (sha256 `b917ef27...c4fd9`, sealed at the freeze), and none of the paths it lists as
  forbidden; the instrument writes `opened.log`, and a forbidden path in it is a red G5. It computes every output the
  sheet names, in forward and reversed state order. The gate is EXACT agreement with every integer this stake stakes
  (rules AFC, PREFIX on its sampled maps, MAP's C96 and CAFF cells, SUMS, PLANTS, CLASS), and forward equal to
  reversed. Outputs the sheet names that this stake does not stake (the group part, WIDE, the tables) are reported and
  gate nothing; they serve the second stake. Plant P-G5: the instrument with the parity rule dropped (all 32 words),
  nonzero in the AFC count. The plant fails if G5 passes with it.
- **G6 NOT-THE-TARGET, AND WHAT ENTERS (not runnable until `inputs.lean` is written).** `so10_forced_runs/inputs.lean`
  walks the constant closure of each staked statement's type. It refuses any hypothesis that mentions `smGen`,
  `target`, `plant`, `plant2` or `qnList`, outside `compare_target`, the plant theorems and the counts by `isGen`. It
  REPORTS, without refusing, which members of I each statement's closure contains. The same walk decides rule INPUT.
  Plant P-G6: a variant of `af_chiral_iff` with the added hypothesis `(qnList bs : Multiset (ℤ × ℤ)) = smGen`, which
  must be refused (1 refusal). The plant fails if 0 are refused. Plant P-G6b: `af_chiral_iff`'s closure must be reported
  to contain `hyper12` and `isospin4`; the plant fails if it is reported free of I.

## 8. The second instrument, made separately

Section 7, G5. It shares no code with Lean and no code with the scratch programs (big.c, subsets.c, tabs.py, count.py,
d5.py in `study/forward/words.so10.forced/enum/`; aff.py and orb.py of draft 3, in the forward study's scratch). Its
author gets `SECOND_SPEC.md` only, with no integer from this stake, and a list of paths it may not read; it logs what it
opened. CPAR and CALL are not in the sheet: 16! maps are not enumerated, and those cells are Lean only.

## 9. Runs, surprises, cost, and the order of work

Three runs, as in the block. A proof check is deterministic, so what is varied is the olean (step 3's against one
rebuilt from source) and, for the instrument, the state order. If two runs differ in any answer, that is itself a
finding and stops the read.

Surprises large enough to return to the research lead before anything is built on them: PREFIX-DEPENDS; PARCLASS-OTHER;
any MAP cell other than its expected answer; SUMS-OTHER, PLANTS-OTHER, CODE-INERT, PLANT2-UNREACHED; G5 differing from
Lean on any integer, or forward from reversed.

Cost. Routes staked:

- **`prefix_independent`, `prefix_generation_one`** by reindexing the sum over states (`Acc.add` commutativity and a
  list-permutation lemma), not by a decide over maps.
- **`parity_class_count`, `all_maps_per_state`, `parity_class_per_state`** by counting bijections that respect a
  partition (the two forced-bit halves; the seven charge levels), not by a decide over 16!.
- **`orbit_iff_per_state`** by the extreme orbit sums: orbit by orbit, in the order of the charge levels, the only
  charges that reach the orbit's sum are its own.
- **`af_two_sums`, the code plants, `plant2_count`**: 4 walks of 65,536 by `decide!`, each like the draft's
  `count_af_chiral`.

If any route needs more than one hour of machine, it returns to the research lead.

The order of work after the freeze (tasks, not durations):

1. prove the 10 owed statements;
2. assemble `SO10Forced.lean` and read G1-local (runs 1 and 2) and G2;
3. write `plants.sh` and read G3 (PD1 to PD6);
4. write `sigcheck.mjs` and read G4;
5. have `second.mjs` written separately from `SECOND_SPEC.md` and read G5 (run 3);
6. write `inputs.lean` and read G6;
7. read the rules;
8. push, on the research lead's word, and report G1-CI;
9. draft the second stake (section 16), after Q1 and the chance ledger's population ruling.

## 10. Seen when this was written

Everything below was in view before any freeze. Every comparison it bears on is sealed `after`.

- Every rule's answer is known before the freeze. AFC, TARGET, CLASS, GROUP and MAP's C96 cells are proved; PREFIX
  follows by construction; PARCLASS, MAP's CPAR and CALL cells follow by counting arguments written here; SUMS, PLANTS
  and MAP's CAFF cells were computed outside Lean. This experiment is a PROOF CHECK: what can come out differently is
  whether the owed statements are proved as stated and whether the second instrument agrees. A "met" here is not forward
  evidence and must not be counted as a prediction (M-RETRODICTION-AS-PREDICTION).
- At draft 3, scratch Python (unreviewed; `so10-draft3/aff.py`, `orb.py` in the forward study's scratch) gave: 322,560
  affine one-to-one prefix maps, 21,504 of them in the parity class; 6 of the 322,560 reproduce `readQ6` on every state
  and 6 on every closed orbit, the same six, the axis orders, all in the parity class; over all 16! maps, 2,592 reproduce
  `readQ6` on every state and 2,592 on every closed orbit (counted by charge levels), all in the parity class with the
  forced orientation and none with the complement. The seven charge levels of `charge6` on prefixes have sizes 1, 3, 3,
  2, 3, 3, 1, and the parity completion is constant on each. 2 (8!)^2 = 3,251,404,800 and 16!/(2 (8!)^2) = 6,435.
- At the draft-2 mend, scratch Python (`mend/m.py` to `m6.py`, unreviewed) gave: SUMS' table (y1 and y3 alone give 2);
  the code plants (12; 0; and the weights (1,1,1,1,1), (2,2,2,3,-3), (2,2,2,-3,-3), (2,2,2,6,6), (4,4,4,3,3) each give
  2, (2,2,2,0,0) gives 5,706); plant2's 3 readings; ORBIT's 6 and 96; the lone-word result; three random prefix maps
  each with 2 AFC readings, both parity completions, and 1 generation reading. The fourth reader enumerated two more
  random maps (2 AFC readings each).
- From the record, taken as generated: SIXTEEN-FORCED-1, FRAME-SIXTEEN-1 S1 and S2, GENERATIONS1 N1 to N2,
  GROUP-1, CHARGES-1. None of their numbers enters a gate.

## 11. LESSONS REGISTERED

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-CONTROL-CANNOT-FAIL, M-POPULATION-CHOICE,
M-TAG-AS-PROPERTY, M-LABEL-WITHOUT-MECHANISM, M-REDISCOVERY-UNCREDITED, M-SPINE-UNREAD, M-RETRODICTION-AS-PREDICTION,
M-SOLVED-THEN-PREDICTED, M-BOUND-HYPOTHESIS-UNMET, M-WORD-NAMES-THE-WRONG-QUANTITY, M-ABSENCE-CLAIMED-OF-A-STRUCTURE,
M-INSTRUMENT-NOT-THE-STATEMENT, M-PLANT-OBS, M-PLANT-SECTOR, M-VACUOUS-SUCCESS, M-REGIME, M-PARITY-PROTECT,
M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-PROVENANCE-OVERREACH, M-FIRST-VIOLATION-ONLY, M-SCREEN-SCOPE-UNSTATED,
M-LOOP-BLIND, M-GAUGE-LAUNDER, M-BAR-FROM-THE-READ, M-COND-PROBE.

The three relational rows come first, as the research lead asked ("critical, it killed us"). Each says what is
discharged and what is not. Each application to A12 is the study's own reading, and no one has reviewed it.

| misfit | the lesson (MISFITS.md) | how this plan would repeat it | what in THIS stake stops it, and what it does not |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT (:96) | before the freeze, show one thing alone can hold the quantity, or stake the set | by weighing a single word's charge or `(T3, Y)` as evidence of the generation; by comparing `readQ6` state by state and calling the match the walk's selection | DISCHARGED for anomaly freedom and chirality: no lone word is both anomaly-free and chiral (`lone_word_not_afc`, proved); the singlet meets the four sums alone and fails only chirality (`singlet_sums`); the other 15 have `Y ≠ 0` (`lone_word_hypercharge`); summed over the whole sixteen every one of the 96 matches the charge (`whole_sum_96`: 96), so the closed sixteen selects nothing. NOT the discharge: `orbit_six_of_96`. It re-aggregates code labels against the formula `readQ6` and uses no walk object (not `corner_thirds`); it is a label aggregation, and its 6 equals the per-state 6 because the orbits are unions of charge levels. Over all maps the orbit selects exactly what the lone state selects (`orbit_iff_per_state`, owed; 2,592 both, seen). So the per-state `readQ6` match stays a per-state identification against a formula, and no rule calls it the walk's selection. |
| M-READER-LEFT-OUT (:97) | name the reader, kept or fresh; for a theorem, where it is in the statement | by staking the map's selection as the walk's while the charge that selects it was read by a reader no statement contains | NOT DISCHARGED: no staked statement contains a reader, so nothing here can come out false about the reader. The kept reader is assumed, read off the code: FRAME-SIXTEEN-1's instrument (`engine/crates/holon-baryo/examples/frame_sixteen.rs:11-41`) carries one state `y`, read in place each frame and never reset, which this study reads as ReadStack's "kept" (taken as generated; `ReadStack.kept_three_thirds`; on a fresh reader the whole-bit part would not be what was read, `fresh_three_thirds`). Owed to B17a's current (GANTT.md:153), which derives the charge from the beat's travels and normalizes it to the word charges. The condition is written in the quantity lines of INPUT (readQ6 row) and MAP, the two rules that use `readQ6`. Where the reader sits in the spine: `charge_is_read_place` (hypothesis `Phi k ≠ 0`). |
| M-JOINT-NOT-MEASURED (:98) | take three reads with the setting changed and measure the joint, or say nobody did | by taking `Forced.State` (8 nodes x 2 sectors) as the walk's states | NOT DISCHARGED: the 8 nodes and 2 beat sectors were never read jointly on one walk (STEELMAN_EVALUATION.md:594, taken as generated). The joint run is owed: campaign 90's deliverable "the walk run with `b` and `k` together" (CAMPAIGNS.md:250), node and beat sector on one walk in one run with three settings of the beat offset, read again on A11's state (GANTT.md:130). The condition is written in the quantity line of every rule on the product State: AFC, PREFIX, PARCLASS, MAP, SUMS, TARGET, PLANTS, CLASS, GROUP, and in INPUT's State row. |
| M-CONTROL-CANNOT-FAIL (:73) | a control that cannot fail tests nothing | by staking "1 of 65,536" again; by a planted target that is anomalous and unreachable; by plants that are corollaries of their own theorems | "1 of 65,536" is not staked as a finding. The unreachable `plant` is kept only as a sanity check and labelled unable to fail. Two controls that can fail: plant2 (3 readings reach it; `plant2_no_afc`) and two code plants. Draft 2's G3 plants were corollaries; draft 3's G3 plants mutate definitions (PD1 to PD6). The rules that cannot fire an answer say so. |
| M-POPULATION-CHOICE (:34) | declare the population and prove its count | by weighing 16 of 65,536 on a chosen family; by reading the 96 as all maps | Section 5 reports proved counts in declared classes. MAP declares four classes of maps, C96 inside CAFF inside CPAR inside CALL in the sense that each answer is given per class, and counts the parity class (PARCLASS). No weight is staked. |
| M-TAG-AS-PROPERTY, M-LABEL-WITHOUT-MECHANISM (:31, :82) | a label carried over is not a property computed | `readQ6` written on corner bits and called the walk's charge; label commutants called the step's | INPUT classes `readQ6` an identification; `readQ6_is_code_charge` shows it is the code's charge on the record's labels. GROUP says labels only; the commutants are deferred. |
| M-REDISCOVERY-UNCREDITED (:74) | credit the convergence | the code reported as the walk's | Section 1's credits, with the standard SO(10) anomaly result; section 4 says the SM and Pati-Salam in K1's commutant are the code's 3+2 split read back. |
| M-SPINE-UNREAD (:94) | do not test what the spine proves | by re-staking `forced_iff`, `reading_forced`, `colour_bits_six_of_96` | They are cited as proved and not staked; `map96_per_state_axis_orders` names the six of `colour_bits_six_of_96` and adds nothing else to it. |
| M-RETRODICTION-AS-PREDICTION, M-SOLVED-THEN-PREDICTED | a forecast made with the result in view is not a prediction | — | The block's `evidence:` line; every rule carries its kind; section 10 says every answer is known. |
| M-BOUND-HYPOTHESIS-UNMET | citing a theorem is not meeting its hypotheses | `charge_is_read_place`'s `Phi k ≠ 0`; GENERATIONS1's placement under K1 | Section 3 lists what is constructed and what is carried. |
| M-WORD-NAMES-THE-WRONG-QUANTITY, M-ABSENCE-CLAIMED-OF-A-STRUCTURE | "forced" read as "out of the walk alone"; "anomaly-free" said of four code sums | — | Section 2 says what "forced" means; the sums are a CHOICE; PREFIX is worded "given a map in the parity class". |
| M-INSTRUMENT-NOT-THE-STATEMENT | the instrument is not the statement | the scratch counts reported as theorems | MAP's CAFF cells are instrument figures and say so; CPAR and CALL are owed in Lean. |
| M-PLANT-OBS, M-PLANT-SECTOR, M-VACUOUS-SUCCESS | a plant must be nonzero where its gate reads | — | Every plant in section 7 names what it is nonzero in. |
| M-REGIME | every number carries its regime | — | Every count carries its class and its fixed parts (`wordOf` or the map class, the inherited definitions, the product State). |

Considered and judged not to apply:

- M-PARITY-PROTECT: the corner parity is a label of the theorems, not a protected read.
- M-BARE-CHARGE: no charged state is read on a kernel; "singlet" here is the word with zero hypercharge.
- M-HOMOG, M-VOLUME-SCALE: no lattice size and no local read ("G1-local" names a machine).
- M-PROVENANCE-OVERREACH: the sha256 lines name file bytes only.
- M-FIRST-VIOLATION-ONLY: every rule counts every member of its class.
- M-SCREEN-SCOPE-UNSTATED: every search is scoped in section 12.
- M-LOOP-BLIND, M-GAUGE-LAUNDER: no holonomy or gauge quantity.
- M-BAR-FROM-THE-READ: every bar is EXACT.
- M-COND-PROBE: no probe is conditioned on the system it reads; "inside" here means set inclusion of classes.

witness: `CIRISHolon.Forced.forced_iff`, `CIRISHolon.Forced.odd_iff_phase`, `CIRISHolon.Forced.reading_forced`,
`CIRISHolon.Forced.colour_bits_six_of_96`, `CIRISHolon.Forced.forced_is_generation`, `CIRISHolon.Forced.corner_thirds`,
`CIRISHolon.Forced.corner_alone_all`, `CIRISHolon.StraightLine.charge_sums_vanish`,
`CIRISHolon.StraightLine.charge_is_read_place`, `CIRISHolon.StraightLine.other_parity`,
`CIRISHolon.ReadStack.kept_three_thirds`, `CIRISHolon.ReadStack.fresh_three_thirds`,
`CIRISHolon.RelationalEndToEnd.frame_boundary_schedule_one_class`,
`CIRISHolon.RelationalEndToEnd.stationary_mixing_requires_distinct_reductions`,
`CIRISHolon.RelationalEndToEnd.rank_one_no_CP`, `CIRISHolon.RelationalEndToEnd.heavyDoublet_comm_det`,
`CIRISHolon.GaugeGroup.gauge_group_four_of_132`, `CIRISHolon.EndToEndGroup.link_gauge_group`,
`CIRISHolon.SO10ForcedDraft.af_chiral_iff`, `CIRISHolon.SO10ForcedDraft.walk_compatible_six`,
`CIRISHolon.SO10ForcedDraft.ty_preserving_six`, `CIRISHolon.SO10ForcedDraft.lone_word_hypercharge`,
`CIRISHolon.SO10ForcedOwed.prefix_independent`, `CIRISHolon.SO10ForcedOwed.parity_class_count`,
`CIRISHolon.SO10ForcedOwed.per_state_match_in_class`, `CIRISHolon.SO10ForcedOwed.map96_per_state_axis_orders`,
`CIRISHolon.SO10ForcedOwed.all_maps_per_state`, `CIRISHolon.SO10ForcedOwed.orbit_iff_per_state`,
`CIRISHolon.SO10ForcedOwed.orbit_six_of_96`, `CIRISHolon.SO10ForcedOwed.whole_sum_96`,
`CIRISHolon.SO10ForcedOwed.plant2_no_afc`, `CIRISHolon.SO10ForcedOwed.lone_word_not_afc`.

## 12. Taken as generated, for the strengthening pass (and what is stood on)

Stood on as proved (built here; the soundness table `study/forward/words.so10.forced/SOUNDNESS.tsv` gives build and
axioms): Forced.lean, StraightLine.lean 1100-1181 and 1637, NuWeakRead.lean 263-277, SO10ForcedDraft.lean at
1084b15e. Each carries its limit as a condition here: `wordOf` and `State` are identifications or definitions, and
the charge formulas are inherited.

Taken as generated, not re-checked, each with its limit:

- generations1.s2 (8 nodes at the corners; chi = sign cos q_2, four nodes of each handedness), s3, s4, s4_2.
- frame_sixteen1.s1, the read-moment charge. One reader, kept on the code (frame_sixteen.rs:11-41), on the tick walk.
  Its stake came 54 s before its report.
- sixteen_forced1.s1 to s3, a derivation with an exact run and no stake.
- group1.s1, s6. The list of 132 is hand-made; s6 says the walk forces only a U(1) connection.
- charges1.s4, s9. A multiplet-level count; the credits.
- STEELMAN_EVALUATION.md, by file line: :92 and :342-345; :185, :188 in its table of identifications; :594-600.
- papers/II.md:38-46 and STEELMAN.md:374-394, the credit lines.
- The scratch enumerations (unreviewed code, no rule sealed), as background for SUMS, PLANTS and MAP.

Searches scoped: `lean/CIRISHolon` at the worktree's HEAD, the forward store, the harvest at fd430a56. In those trees
no theorem gives an action of so(10), su(5), Pati-Salam or the SM on the sixteen, none gives the walk's step on
`Forced.State`, and none counts prefix maps beyond the 96.

## 13. Not claimed

- Not claimed: that the walk forces the map. The read charges, if they are the walk's, force the parity class with its
  orientation (`per_state_match_in_class`) and select 2,592 maps in it (owed); the six colour relabellings are selected
  only within the 96 identifications or the affine maps, structures the walk does not supply.
- Not claimed: that the fifth-bit result is the walk's. It holds for every injective prefix map (`prefix_independent`,
  owed), a reindexing of the code's own theorem: it is a property of the code. Given a map in the parity class, the
  fifth bit equals the walk's quasi-energy; that equality, K1, is what the walk adds.
- Not claimed: that the sixteen is "derived from the walk's dynamics". The code (the parity rule, the charge formulas,
  the multiplet predicates, the four sums) is inherited or chosen.
- Not claimed: that the walk's step carries any group action, or that the walk is compatible with Pati-Salam or the SM
  (Q1; A14). GROUP speaks of labels.
- Not claimed: that `readQ6` is the walk's conserved charge on the sixteen (B17a's current, owed), or that a reader is
  in any staked statement.
- Not claimed: that the 8 nodes and 2 beat sectors were read together on one walk. They never were (campaign 90's joint
  run, owed).
- Not claimed: that "6 of 96" is the walk's selection, or that `orbit_six_of_96` is the walk's orbit holding the third.
- Not claimed: a count in Lean over the affine maps, over all five bits as functions of the labels, over the C(32,16)
  subsets, or over (T3, Y) pairs assigned directly.
- Not claimed: that the selection is independent of the four code sums or of `hyper12`.
- Not claimed: the chirality form on the symmetric step (run only); the literature checks (owed); that CI has checked
  anything.

- Not stood on: `CHANCE_LEDGER.md:79-81` (hypercharge weight 16/65,536), standing "unsound": its premise "each
  assignment gives a different table" is contradicted by `tables_not_injective`.
- Not stood on: `conformance.omega.held_charge1.s2_2`, standing "disputed".
- Not stood on: the corrects link `conformance.omega.sixteen_forced1.s3.corrects.3f0b4b327a`, from
  sixteen_forced1.s3 to frame_sixteen1.s5 (study/forward/graph.jsonl:5271), standing "disputed", waiting for a
  person. (`study/forward/words.so10.forced/soundness.mjs:107` still says s1, a correction owed there.)
- Not stood on: `conformance/review_ledger/sources/SIXTEEN_FORCED1_REVIEW.md`, standing "not a Study record". Its M1
  is answered by rules AFC, PREFIX and MAP, not assumed.
- Not stood on: `harvest.unify.three_families1.ls2`, standing "unchecked".
- Not stood on: `conformance.omega.held_charge1.s3_2` and `s2` (rules missed).
- Not stood on: the lean/pay-owed branch, standing "CI not passed, not merged".

## 14. What each outcome gives the tasks after

Every row is on the product State, with the kept reader assumed where `readQ6` enters.

| outcome | B17a (the forced sixteen's current) | A14 / B17b (the step, the generators) | the chance ledger | paper II |
|---|---|---|---|---|
| AFC-PAIR, PREFIX-INDEPENDENT, PARCLASS-AS-COUNTED, TARGET-ORIENTED | given a map in the parity class, the fifth bit is the code's, equal to the walk's quasi-energy | unchanged | re-weighed by the research lead on a declared population, knowing every class contains the forced rule | "with the first four bits fixed by a map in the parity class (2 in 12,870 of all maps) and the Baez-Huerta charges, the readings with `Σ Y`, `Σ Y^3` zero and not self-conjugate are the parity completion and its conjugate; the walk supplies that the parity is its quasi-energy at the node" |
| MAP as expected (C96, CAFF: FORCED-IN-CLASS; CPAR, CALL: UNDERDETERMINED 2,592) | the colour and beat map is an identification B17a must pay: the current must select it, since the code's charge selects it only up to 2,592 | — | the map is not weighed as a walk selection | "6 of 96" restated per Q4: within the 96 or the affine maps the code's charge of the record's map picks the six colour relabellings; over all maps 2,592, all in the parity class |
| MAP: any CPAR or CALL cell FORCED-IN-CLASS | the map is selected by the charge over all maps; returns to the research lead before use | — | returns | returns |
| SUMS-TWO, PLANTS-AS-COMPUTED | the selection needs `hyper12` and two sums, not the multiplet predicates | — | — | the inputs of that sentence named: `hyper12`, `Σ Y`, `Σ Y^3`, chirality |
| GROUP-SIX | — | the group question stays with A14's step; labels keep 6 of 1,920 | — | "the walk's labels keep the colour Weyl group, 6 of 1,920"; nothing on SM or PS from the walk |
| PREFIX-DEPENDS, PARCLASS-OTHER, SUMS-OTHER, PLANTS-OTHER, CODE-INERT, PLANT2-UNREACHED, any ADDED-HYPOTHESIS | returns to the research lead | returns | returns | returns |

## 15. The checks at draft 3

Typecheck (from `lean/`, `PATH` with `/Users/macmini/.elan/bin`, Mathlib prebuilt, not rebuilt):

- `SO10ForcedDraft.lean`: not re-elaborated at draft 3. Its step-3 scratch olean (same bytes, sha256 `8ee4cc63...a5c8652`)
  was reused. A fresh elaboration was started and stopped after 25 minutes with 3.5 minutes of CPU: the machine was
  swapping (10.8 GB of 12 GB swap in use by other jobs). Run 2 of the block rebuilds it from source.
- `LEAN_PATH=<scratch>:$LEAN_PATH lake env lean -o <scratch>/CIRISHolon/SO10ForcedOwed.olean CIRISHolon/SO10ForcedOwed.lean`
  (the scratch folder first on `LEAN_PATH`, inside `lake env`): exit 0, 0 errors, 10 warnings that a declaration uses
  `sorry` (the 10 owed statements of section 3, counted by grep), 54 s. `#print axioms` on a scratch file gives
  `propext`, `Quot.sound` and at most `Classical.choice` for `per_state_match_in_class`, `map96_per_state_axis_orders`,
  `ident_in_parity_class`, `identPrefix_injective`, `card_maps`, `readQ6_is_code_charge`, and `sorryAx` for
  `prefix_independent` (P-G2's plant, seen).
- `LEAN_PATH=<scratch>:$LEAN_PATH lake env lean ../conformance/unify/so10_forced_runs/SO10ForcedDeferred.lean`: exit 0, 0 errors,
  23 warnings that a declaration uses `sorry` (the deferred statements), 13 s.

`python3 -B Audit/prereg_audit.py conformance/unify/SO10_FORCED_STAKE.md`, run 2026-12-19 on draft 3: ADMITTED.
On draft 4, the same day: ADMITTED. No Lean was run at draft 4: no Lean file changed.

## 16. Deferred to a second stake

Moved, without deleting a statement, to `conformance/unify/so10_forced_runs/SO10ForcedDeferred.lean` (23 owed
statements with their definitions), so that the frozen file holds only what is staked. The second stake is to be written
after Q1 and the chance ledger's population ruling (task 9 of section 9).

| deferred | statements | reason |
|---|---|---|
| the tables | `tables_4096`, `single_256`, `max_mult_81`, `table_iff_class_counts` (with `tables`, `classOnes`); draft 2's rule TABLES | they serve the chance ledger's population (M-POPULATION-CHOICE), the research lead's ruling; the lead's question does not need them |
| the sums table | `sums_table` (with `sumsTable`); draft 2's SUMS on 16 subsets | `af_two_sums` answers what the selection needs |
| the 96-way corollary | `ident_uniform` (with `identWord`, `identCnt`, `identWord_one`, `identCnt_one`) | a corollary of `prefix_independent`, `prefix_generation_one` and `identPrefix_injective`; kept as a corollary line in section 3 |
| the label commutants | `move_allowed`, `roots_40`, `smRoots_8`, the 10 commutant statements (`commutant_parity`, `commutant_parity_roots`, `commutant_corner`, `commutant_beat`, `commutant_labels`, `commutant_parity_beat`, `commutant_corner_beat`, `commutant_chi`, `commutant_parity_chi`, `commutant_beat_chi`), `sm_in_commutants`, `su5_in_none`, `ps_in_parity_only`, `parity_beyond_corner_moves_momentum` (17); draft 2's rule GROUP and section 4's table | commutants of label algebras, which cannot settle code-or-group without the step (draft 2's own Q1). The fourth reader's notes go with them: `su5_in_none` lists 7 of 9 labels (`parityChiL`, `beatChiL` and the joint K3+K5 are missing), `ps_in_parity_only` the same; a plant that can fail is `su5In (fun _ => 0) = true` for the trivial label; if group stays at the second stake, keep K1 and K2 and drop K3, K4, K5 and the joints |
| WIDE | draft 2's rows W1 to W6 (all five bits affine; the C(32,16) subsets) | not needed for the lead's question; the affine prefix maps MAP needs are counted separately (CAFF) |
| ORBIT as its own rule | `orbit_six_of_96`, `whole_sum_96` stay staked, read inside MAP (C96 orbit cell) and in the M-LONE-READ-FOR-A-JOINT row | folded, not deferred |
| draft 2's G3 plants P1 to P8 | kept as a record in the deferred file | corollaries of their own theorems; replaced by PD1 to PD6 |

## 17. What the fourth reader's holes changed (draft 2 to draft 3)

The fourth reader's report, point by point (its section numbers), and what draft 3 does. Where draft 2's text is kept,
the reason is given.

| point | the reader's finding | done at draft 3 |
|---|---|---|
| 1, H1 (BLOCKS) | the map is not asked; "the parity the code needs is its quasi-energy" holds only in the parity class, 2 (8!)^2 of 16!; all 96 are in it | rules PARCLASS and MAP added; `parity_class_count` (owed, by counting), `card_maps`, `ident_in_parity_class`, `parityBit_eq_forcedBit` (proved); MAP stakes four classes (C96, CAFF, CPAR, CALL) on two objects (per state, per orbit) with FORCED-IN-CLASS, UNDERDETERMINED, INCONSISTENT, ADDED-HYPOTHESIS, NOT-DECIDED; `per_state_match_in_class`, `map96_per_state_axis_orders`, `readQ6_is_code_charge` proved; `all_maps_per_state`, `parity_class_per_state`, `orbit_iff_per_state` owed; CAFF added to SECOND_SPEC; what MAP does not decide, and the tasks that would remove each condition, written into the rule; PREFIX reworded "given a map in the parity class" in the block, section 2 and section 13 |
| 1 | `prefix_independent` is a reindexing of the code's theorem; "decided by construction" is the honest kind | kept as the kind; said in the block, section 9's route and section 13 |
| 1 | INPUT-MORE-PROVED cannot fire | said in rule INPUT; the rule is kept, since INPUT-FEWER-PROVED and INPUT-MIXED can still fire |
| 2 | GROUP: labels, not the step; the limit missing from the quantity and section 14; SM and PS in K1 follow from the 3+2 split | GROUP reduced to two proved statements (`walk_compatible_six`, `ty_preserving_six`) with "labels only, not the walk's step" in its kind, quantity and reading; section 4 is one paragraph naming the 3+2 split and the open step question, owed to A14; section 14's GROUP row says so |
| 2 | `su5_in_none` lacks three labels; a trivial-label plant | deferred with the commutants; the notes carried in section 16 |
| 3 | M-LONE-READ-FOR-A-JOINT: `orbit_six_of_96` is a label aggregation | the row says real for `lone_word_not_afc` and `whole_sum_96`, not the discharge for `orbit_six_of_96`; `orbit_iff_per_state` (owed) states that the orbit selects what the lone state selects |
| 3 | M-READER-LEFT-OUT: in name only | the row says NOT DISCHARGED, owed to B17a's current; the condition is in the quantity lines of INPUT and MAP |
| 3 | M-JOINT-NOT-MEASURED: in name only; section 16's row false | the row says NOT DISCHARGED, owed to campaign 90's joint run and A11; the condition is in the quantity line of every rule on the product State; the false row of draft 2's mend table is corrected in section 18 |
| 4 | NOT-DECIDED missing from INPUT, CLASS, ORBIT, WIDE; no rule has an added-hypothesis answer; "Otherwise <expected>" defaults | every rule has NOT-DECIDED and an ADDED-HYPOTHESIS answer; every answer names the statements that make it true; no default remains; rules whose other answers cannot fire say so |
| 4 | no "proof check, not forward evidence" line in the block | the block's `evidence:` line, and the paragraph after the block |
| 4 | plants/ does not exist; P1 to P8 are corollaries; G4 to G6 unwritten | section 7 says what exists and what is not runnable until written, with its rules NOT-READ until then; PD1 to PD6 mutate definitions and can fail; P1 to P8 named as corollaries and kept only as a record |
| 5 | scope: 22 of 29 statements not needed | the tables, `sums_table`, `ident_uniform` and the 17 group statements deferred (section 16); WIDE deferred; ORBIT folded into MAP. The owed count drops from 29 to 10, of which 4 are new (the map) |
| fix 6 | carry in not_claimed: the first four bits not forced beyond the 96; the reindexing; the label aggregation; the joint read | section 13, the first, second, sixth and seventh items |

Kept from draft 2, with the reason: the proved core (it stands, the reader said); the rules AFC, TARGET, PLANTS and
CLASS (proved or plants that can fail; CLASS is one line and says the forced rule is in every class); INPUT (two of its
answers can fire); the gates G1, G2, G4, G5, G6 (their procedures stand; only what they read changed); the section 18
table (the record of draft 1's holes).

## 18. The draft-2 mend: draft 1's holes and what was done

Three readers attacked draft 1 (A, B, C below). Each hole, and what draft 2 did. Rows whose statements draft 3 defers
say so.

| hole | reader | done at draft 2 |
|---|---|---|
| fifth-bit results are the code's; IDENT a reindexing tautology; paper II overreach | A1 | `prefix_independent`, `prefix_generation_one` added; IDENT folded into PREFIX as a corollary (draft 3: `ident_uniform` deferred as a corollary line) |
| the target lives in `hyper12`, `isospin4`, the multiplet predicates; plant cannot convict | A2, B2, B3, C2, C3 | "no target TABLE" throughout; predicates and sums in section 2 as INHERITED and CHOICE; rule SUMS (draft 3: `af_two_sums` only); code plants; plant2; G6 reports members of I |
| G3 plants cannot tell false from expensive or sorry | A3 | plants as negations to be PROVED (draft 3: replaced by definition mutations PD1 to PD6) |
| part (2) not answered in Lean; CLASS uninformative; WIDE ambiguous | A4, B10, C10 | Lean on two slices; CLASS a corollary; WIDE a table (draft 3: WIDE deferred; MAP adds the map classes) |
| GROUP measures the label algebra, not the step; su(5) missing | A5 | quantity reworded; su(5) and PS added (draft 3: commutants deferred, GROUP on labels only) |
| K1's standing overstated; INPUT answers can both fire | A6, B5 | K1 "proved at the corner momenta"; INPUT-MIXED; INPUT decided by the dependency walk |
| lone-word wording false for the singlet | A7 | `lone_word_not_afc`, `singlet_sums` proved |
| G2 not a defined procedure; frozen namespace | A8 | G2 a scratch copy of AxiomAudit with `LEAN_PATH`; both namespaces kept |
| second instrument neither specified nor blind | A9, B4, C4 | `SECOND_SPEC.md`, integer-free, sealed by sha256; forbidden paths; `opened.log` |
| run 2 needs a push | A10, B11, C9 | G1-local and G1-CI split; runs local |
| almost nothing can come out differently | A11, B9, C8 | each rule labelled with its kind; the proof-check paragraph (draft 3: the block's `evidence:` line) |
| per-state `readQ6` is a group share read on a lone state | B1 | `orbit_six_of_96`, `whole_sum_96` (draft 3: `orbit_six_of_96` named a label aggregation, not the discharge) |
| reader kept or fresh | B6 | frame_sixteen.rs read: kept, on the code; carried as a condition (draft 3: in MAP's and INPUT's quantity lines, not discharged) |
| joint never measured, dropped from means | B7 | CORRECTED at draft 3: draft 2 said "never read jointly" was added to AFC, PREFIX, CLASS, SUMS and section 14; that was false, only AFC's quantity said "product State". Draft 3 puts the condition in the quantity line of every rule on the product State |
| K1's extra generators are pi-shifts | B8 | `parity_beyond_corner_moves_momentum` (draft 3: deferred) |
| node chirality label left out | C1 | K5 and joints (draft 3: deferred) |
| G4 covers too little | C6 | sigcheck lists every declaration; Forced.lean and StraightLine.lean pinned by sha256 |
| SM-in for joints not staked | C7 | `sm_in_commutants` extended (draft 3: deferred) |
| bars cite sorry statements | C8 | root counts given (draft 3: deferred) |
| wrong citations | C11 | corrects link named from sixteen_forced1.s3; STEELMAN_EVALUATION cited by file line |
| CLASS needs the same 2 readings | C12 | CLASS read on the counts with `af_chiral_iff` |

## 19. The answer to the research lead

The research lead asked how much of one generation's Spin(10) sixteen the walk forces, and how much is inherited from
the known code or chosen. In plain words, as this stake stands before its run, in four sentences (the same four as the
block's `answer_to_the_lead:` line):

1. Inherited from the known code: the five-bit words, the one rule that allows sixteen of them, and the charges written on them; and, by a proof still owed, that code alone fixes the fifth bit for every one-to-one way of matching the walk's sixteen states to the code's first four bits.
2. What the walk adds, proved: on the record's own matching, the rule's parity is the walk's quasi-energy at the node read against the beat, and the walk's labels keep only 6 of the 1,920 symmetries of SO(10)'s Weyl group, the colour swaps.
3. The matching is chosen, not forced: the charges, if they are the walk's, allow 2,592 matchings of the 16! (about one in eight billion), namely every reshuffling of states that carry the same charge, and that each of these also puts the fifth bit at the walk's quasi-energy, with the record's orientation, comes from how the code's charge formula sits on the labels, and is the walk's only through the parity fact of sentence 2 and a reader that is assumed.
4. What would pick one matching is something that tells states of equal charge apart, such as the corner bits taken as the walk's own momenta and the beat sector, and using them is the identification still to be paid for, by B17a's current and campaign 90's joint run; the run of this stake will check the owed proofs and a separate program, and will settle none of that.

The same answer, with its theorems:

**Inherited from the lineage.** The five-bit code and its one parity rule, and the charges written on it: `Allowed`,
`charge6`, `isospin4`, `hyper12` (Baez and Huerta's code; Wilczek and Zee's spinor; Georgi's and Fritzsch and
Minkowski's SO(10)). Its anomaly freedom: the sixteen's sums vanish (`charge_sums_vanish`), and the anomaly-free chiral
readings are the parity completion and its conjugate (`af_chiral_iff`, `count_af_chiral`); `Σ Y` and `Σ Y^3` with
chirality are enough (`af_two_sums`, owed), and another U(1) in place of `hyper12` gives another answer (the code
plants, owed). The fifth-bit result itself: for EVERY one-to-one map of the walk's states to the code's prefixes, the
anomaly-free chiral readings are the two parity completions and one reading gives the generation (`prefix_independent`,
`prefix_generation_one`, owed, a reindexing of the code's own theorem). That the Standard Model and Pati-Salam algebras
sit in the corner parity's commutant is the code's 3+2 bit split read back.

**What the walk adds, proved.** On the record's own labelling (`wordOf`, the identity map), the parity the code needs
is the walk's quasi-energy at the node read against the beat, at the corner momenta: the code's parity completion is
`forcedBit` on every prefix (`parityBit_eq_forcedBit`), and the corner parity inside `forcedBit` is the quasi-energy
(K1: `input_parity_is_quasi_energy`, `parityL_is_quasi_energy`). The walk's labels keep 6 of the 1,920 elements of SO(10)'s Weyl group, the
colour permutations (`walk_compatible_six`, `ty_preserving_six`). No lone word is anomaly-free and chiral; only the set
is (`lone_word_not_afc`, `whole_sum_96`).

**What follows from the charge formula, and is the walk's only through K1 and the undischarged read.** Any map, one to
one or not, that reproduces `readQ6` on every state puts the fifth bit at `forcedBit`, not at its complement
(`per_state_match_in_class`, proved). The theorem takes `matchesPerState e`, a statement about `charge6`, `readQ6` and the
labels; its proof is `charge_level_parity`, a fact about the code (a level of `charge6` fixes the parity completion of
its prefixes), with `readQ6` the code's `charge6` on the record's labels (`readQ6_is_code_charge`). So "the read charges
put any matching map in the parity class" is a property of the charge formula on the labels. It becomes the walk's only
through K1 (`parityBit_eq_forcedBit` with the corner parity being the quasi-energy) and through the undischarged read:
that `readQ6` is the walk's charge, under a kept reader that is assumed (M-READER-LEFT-OUT, owed to B17a's current).
"The forced orientation" means `forcedBit` and not its complement, and is relative to the record's identity labelling:
it is the orientation `wordOf` gives, the sixteen's and not the conjugate's, on that labelling.

**Identifications still to be paid for.** The map: colour as the corner bits and the first weak bit as the beat
(`wordOf`). The read charges select it only up to 2,592 maps of the 16! (owed; seen), all in the parity class: about
1.2e-10 of all maps and about 8e-7 of the parity class. The 2,592 are the full stabiliser of the charge function, the
product of the symmetric groups on its seven level sets (sizes 1, 3, 3, 2, 3, 3, 1; 1·6·6·2·6·6·1), level 0 merging
(beat 0, three pis) with (beat 1, no pi): all the freedom the charges cannot see. They contain the six colour
relabellings (6 of 2,592) and also swaps across colour and beat that no structure of the walk on record rules out. So
the charges fix the map up to relabelling states of equal charge; what would cut 2,592 to 6 is something that tells
states of equal charge apart, and what the record offers for that, the corner bits as the walk's own momenta and the
beat sector, is the identification itself, owed to B17a's current and campaign 90's joint run (rule MAP, section 5). They
pick the record's map up to the six colour relabellings only inside the 96 identifications (proved) or the affine maps
(an instrument figure), structures the walk does not supply. The read charge itself is the code's charge on the record's
labels (`readQ6_is_code_charge`), measured on one kept reader that no statement contains: paid by B17a's current. The
sixteen states as one walk's states (8 nodes times 2 beat sectors, never read together): paid by campaign 90's joint run,
read again on A11's state. Whether the walk's step carries any group action: paid by A14's `U_RCA` and B17b's generators.

**What the run will settle, and what it will not.** It will settle whether the 10 owed statements are proved as stated
(the fifth bit is the code's for every map; the parity class is 2 in 12,870; the read charges select 2,592 maps, and the
orbit selects no more than the lone state; two sums suffice; the plants land), whether six definition plants each break
what they must, and whether a separately written instrument agrees on the affine maps. It will not settle whether the
read charge is the walk's, whether nodes and sectors are one walk's states, or whether the step carries a group; and none
of its answers is forward evidence, because every one was seen before the freeze.

## 20. What the fifth reader's notes changed (draft 3 to draft 4)

A fifth reader, independent, read draft 3, recomputed its counts (the parity class 2·(8!)^2 = 3,251,404,800 of 16!, 2
in 12,870; 2,592 maps matching the read charges per state and the same 2,592 per closed orbit; 6 of 322,560 affine maps)
and agreed with all of them, and said FREEZE with notes to carry. Draft 4 carries them. No statement, rule answer, bar,
gate or plant changed; no Lean file changed, and no Lean was run.

| note | the reader's finding | done at draft 4 |
|---|---|---|
| 1 | section 19's "what the walk adds, proved" overclaimed in one sentence: `per_state_match_in_class` is proved by `charge_level_parity`, a fact about the code's charge formula on the labels; the only walk content is K1; "the forced orientation" is relative to the record's identity labelling | the sentence moved out of "what the walk adds" into its own paragraph, "What follows from the charge formula, and is the walk's only through K1 and the undischarged read", saying exactly that, with the orientation said to be relative to the identity labelling; "what the walk adds" now states K1 on the record's labelling; section 2's sentence carries a pointer to it |
| 2 | the 2,592 not weighable as written | in rule MAP (section 5) and section 19: 2,592 of 16! (about 1.2e-10) and about 8e-7 of the parity class; the full stabiliser of the charge function, the product of the symmetric groups on the seven level sets (1, 3, 3, 2, 3, 3, 1; 2,592), level 0 merging (beat 0, three pis) with (beat 1, no pi); it holds the six colour relabellings and swaps across colour and beat that nothing on record rules out; "underdetermined" said to mean "up to relabelling states of equal charge"; what would cut it to 6 named (the corner bits as the walk's momenta, the beat sector), and using them named as the identification itself, owed to B17a and the joint run |
| 3 | rule MAP did not say that MAP-INCONSISTENT cannot fire | said in rule MAP: the identity is in all four classes and matches |
| 4 | INPUT's quantity said only "readQ6 row" | INPUT's quantity line names the reader condition in the words of MAP's |
| 5 | (cut off in transit; its subject was whether the smaller stake is the right size) | no statement moved; what this draft's writer found is reported to the lead, not written here |
| closing | the answer to the lead must be exactly true after 1 and 2 | section 19 opens with a four-sentence plain answer, the same four as the block's new `answer_to_the_lead:` line (the audit admits the key) |

