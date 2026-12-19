# A12: how much of one generation's Spin(10) sixteen the walk forces, and how much is chosen or inherited (SO10-FORCED-1)

DRAFT 2. Not frozen. Draft 1 (f04956aa) was attacked by three readers who had not seen the plan. All three said "fix
first". This draft mends every hole they raised; section 16 lists each hole and what was done. No one has reviewed
draft 2, and no run has been made. Written 2026-12-19 by the forward study of the task the workflow names A12
(step 4, Mend). GANTT.md:131 gives A12 a different row ("Construct the map from physical observables ... to RCA
observables on `U_RCA`"). The SO(10) question was put to A12 by the research lead ("settle the SO(10) question, that
is the GUT lineage I believe we build on"). The tie between this question and GANTT's A12 row is the research lead's
to rule (Q2).

The statements are in two Lean files. Neither is imported by the root `lean/CIRISHolon.lean`.

- `lean/CIRISHolon/SO10ForcedDraft.lean` (commit 1084b15e, sha256 `8ee4cc63...a5c8652`, unchanged at the mend).
  Everything in it is proved (no `sorry`). Elaborated at step 3: an olean was written to scratch with
  `lake env lean -o`, 146 s, exit 0, 0 errors. `#print axioms` gives `propext`, `Classical.choice` and `Quot.sound`
  only, for the 10 declarations it prints.
- `lean/CIRISHolon/SO10ForcedOwed.lean` (draft 2, sha256 `18b14c87...a395a`). It imports the draft and holds what
  the stake adds. Elaborated at the mend against the draft's scratch olean (`lake env` with the scratch folder put
  first on `LEAN_PATH`): 5.6 s, exit 0, 0 errors, 29 warnings that a declaration uses `sorry`. Each of the 29 is a
  theorem this stake owes (section 3). Proved in it: 13 declarations, 7 of them added at the mend
  (`wordVia_id`, `hyper12_is_weight`, `plant2_no_afc`, `orbit_six_of_96`, `whole_sum_96`, `lone_word_not_afc`,
  `singlet_sums`).
- `conformance/unify/so10_forced_runs/SECOND_SPEC.md` (written at the mend, sha256 `90011dff...ab199`): the second
  instrument's definitions sheet. It holds no count, dimension or expected value.

The house rule is "do not run `lake build`" (`CLAUDE.md`, "Building and running"), so both files were checked with
`lake env lean`. CI's Lean job and `Audit/AxiomAudit.lean` do not see either file until the frozen file is imported
by the root.

`python3 -B Audit/prereg_audit.py conformance/unify/SO10_FORCED_STAKE.md`: ADMITTED on draft 2 (section 15).

## WHY THIS WORK, top down

Study's Meta-Goal (numbered one there): "Promote sustainable adaptive coherence enabling diverse sentient beings to
pursue flourishing". Under it is CIRISHolon's mission: "when two walkers meet and separate, how much of their shared
history do we need to predict what happens next?" Under that is Study's study holon-unify: "Does one rule of the
walk give the particles' masses and the strengths of the forces?" The papers study holds paper II's words ("the
uniqueness statement concerns this encoding", papers/II.md:38-46). Under those is the publication milestone M2, the
interacting theory (GANTT.md:15). This task decides how much weight the structural rows (hypercharges, gauge group)
can carry as evidence that the agreement is not chance.

How this part serves the level above: it separates, theorem by theorem, what the walk's own labels give from what
the inherited Spin(10) code gives, so that holon-unify's answer on the matter content is not borrowed from the code.

## The stake block

```
task: A12
experiment: words.so10.forced
campaign: none yet (the research lead's SO(10) question; tie to GANTT A12 to be ruled)
status: draft 2, mended after three attacks, not reviewed, not frozen
frozen_at: at freeze
rule.INPUT.kind: open (decided by the dependency walk of G6, not yet run)
rule.INPUT.quantity: for each input row of section 2, the class the dependency walk gives it: PROVED from the walk if its named theorem has no hypothesis and its statement's constant closure contains no member of the inherited set I (section 2); otherwise the class written in section 2
rule.INPUT.answers: NOT-READ | INPUT-AS-SORTED | INPUT-MORE-PROVED | INPUT-FEWER-PROVED | INPUT-MIXED
rule.INPUT.expected: INPUT-AS-SORTED (section 2's table; seen, written from the files)
rule.INPUT.chance: missing: the research lead rules no chances on this lane
rule.AFC.kind: read of a proved theorem (not a test)
rule.AFC.quantity: the set of the 65,536 fifth-bit readings of the product State (wordOf fixed) whose sixteen words have the four code sums zero and are not self-conjugate (SO10ForcedDraft.af_chiral_iff, count_af_chiral)
rule.AFC.answers: NOT-READ | NOT-DECIDED | AFC-NONE | AFC-ONE | AFC-PAIR | AFC-WIDER
rule.AFC.expected: AFC-PAIR (the parity completion and its complement); seen, proved in the draft
rule.AFC.chance: missing: the research lead rules no chances on this lane
rule.PREFIX.kind: decided by construction (reindexing); the proof is owed
rule.PREFIX.quantity: for every injective map of the 16 states into the 16 four-bit prefixes, the AFC fifth-bit readings and the number of generation readings (SO10ForcedOwed.prefix_independent, prefix_generation_one; ident_uniform as their corollary on the 96)
rule.PREFIX.answers: NOT-READ | NOT-DECIDED | PREFIX-INDEPENDENT | PREFIX-DEPENDS
rule.PREFIX.expected: PREFIX-INDEPENDENT (the two parity completions, and 1, for every map); seen, by the argument and 3 random maps at the mend
rule.PREFIX.chance: missing: the research lead rules no chances on this lane
rule.SUMS.kind: open (owed in Lean; computed outside Lean at the mend, seen)
rule.SUMS.quantity: for each of the 16 subsets of the four code sums (y1, y3, yd, yc), the number of chiral readings with the sums of the subset zero (SO10ForcedOwed.sums_table, af_two_sums)
rule.SUMS.answers: NOT-READ | NOT-DECIDED | SUMS-AS-COMPUTED | SUMS-DIFFER
rule.SUMS.expected: SUMS-AS-COMPUTED (sumsTable; y1 and y3 alone give 2); seen
rule.SUMS.chance: missing: the research lead rules no chances on this lane
rule.TARGET.kind: read of proved theorems (not a test)
rule.TARGET.quantity: after AFC, the tables of the AFC readings compared with smGen; the reachable wrong target plant2 against the AFC readings (compare_target, plant2_no_afc)
rule.TARGET.answers: NOT-READ | NOT-DECIDED | TARGET-ORIENTED | TARGET-MISS | PLANT2-AFC
rule.TARGET.expected: TARGET-ORIENTED (forced = smGen, complement = its conjugate, plant2 the table of no AFC reading); seen, proved
rule.TARGET.chance: missing: the research lead rules no chances on this lane
rule.PLANTS.kind: open (owed in Lean; computed outside Lean at the mend, seen)
rule.PLANTS.quantity: the readings of plant2's table (plant2_count); the AFC count with hyper12 replaced by the weight (1,2,3,4,5) and by (0,0,0,3,3) (code_plant_generic, code_plant_weak)
rule.PLANTS.answers: NOT-READ | NOT-DECIDED | PLANTS-AS-COMPUTED | PLANT2-UNREACHED | CODE-INERT | PLANTS-OTHER
rule.PLANTS.expected: PLANTS-AS-COMPUTED (3; 12; 0); seen
rule.PLANTS.chance: missing: the research lead rules no chances on this lane
rule.TABLES.kind: open (owed in Lean; the route by class counts is not yet proved)
rule.TABLES.quantity: the number of distinct (4 T3, 12 Y) tables among the 65,536 readings, the number with exactly one reading, the largest number of readings of one table, and table_iff_class_counts
rule.TABLES.answers: NOT-READ | NOT-DECIDED | TABLES-4096 | TABLES-OTHER
rule.TABLES.expected: TABLES-4096 (4,096; 256; 81); seen, computed outside Lean
rule.TABLES.chance: missing: the research lead rules no chances on this lane
rule.CLASS.kind: corollary of af_chiral_iff and be_counts, bn_counts (read of proved theorems, not a test)
rule.CLASS.quantity: in each rule class (beat and parity, 16 rules; beat and number of pis, 256; all, 65,536), the generation count and the AFC count; the AFC rules are fA and cA by af_chiral_iff
rule.CLASS.answers: NOT-READ | CLASS-NESTED-PAIR | CLASS-DIFFERS
rule.CLASS.expected: CLASS-NESTED-PAIR; seen, proved; CLASS-DIFFERS cannot fire, because each class contains fA and cA by construction
rule.CLASS.chance: missing: the research lead rules no chances on this lane
rule.ORBIT.kind: read of proved theorems (proved at the mend)
rule.ORBIT.quantity: of the 96 identifications, the number whose charge matches readQ6 summed over every closed orbit (same beat, same number of pis), and summed over the whole sixteen (orbit_six_of_96, whole_sum_96)
rule.ORBIT.answers: NOT-READ | ORBIT-SIX | ORBIT-OTHER
rule.ORBIT.expected: ORBIT-SIX (6 on the orbits; 96 on the whole sixteen); seen, proved
rule.ORBIT.chance: missing: the research lead rules no chances on this lane
rule.WIDE.kind: open (instrument only; no proof speaks)
rule.WIDE.quantity: the table of section 5 (W1 to W6), each a quantity, a class and an integer
rule.WIDE.answers: NOT-READ | WIDE-AS-COMPUTED | WIDE-DIFFERS
rule.WIDE.expected: WIDE-AS-COMPUTED (section 5's table); seen
rule.WIDE.chance: missing: the research lead rules no chances on this lane
rule.GROUP.kind: open (owed arithmetic; paper count only)
rule.GROUP.quantity: for each label K1 to K5 and the joints K1+K3, K2+K3, K1+K5, K3+K5, the dimension of the commutant in so(10), on the sixteen, of the algebra generated by the label's diagonal projectors (one distinct value per class), and whether it holds the SM, su(5) and Pati-Salam algebras; the number of K1-compatible roots that move the node momentum
rule.GROUP.answers: NOT-READ | NOT-DECIDED | GROUP-AS-PAPER | GROUP-DIFFERS
rule.GROUP.expected: GROUP-AS-PAPER (21, 9, 29, 11, 29, 17, 5, 13, 17; SM and Pati-Salam in K1's only; su(5) in none; 12); written from arithmetic on paper and checked by a scratch script at the mend
rule.GROUP.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 lake env lean on the frozen SO10Forced.lean here, against the draft olean of step 3; run 2 the same with the draft olean rebuilt from source into a fresh scratch folder; run 3 the second instrument, forward and reversed state order, Node v26.3.0 (the only Node major on this machine); CI (G1-CI) is reported separately and gates nothing
rerun: (from lean/) lake env lean CIRISHolon/SO10Forced.lean; lake env lean on the scratch copy of Audit/AxiomAudit.lean (G2); lake env lean conformance/unify/so10_forced_runs/inputs.lean; (from the repository root) node conformance/unify/so10_forced_runs/sigcheck.mjs; node conformance/unify/so10_forced_runs/second.mjs; python3 -B Audit/prereg_audit.py conformance/unify/SO10_FORCED_STAKE.md
cost: the draft elaborates in 146 s here; the owed file with its sorry in 5.6 s; the owed walks (af_two_sums, sums_table, code plants, plant2_count) are about 20 walks of 65,536 by decide!, each of the order of the draft's own; tables and prefix proofs go by structure (section 9); no run is staked past one hour, and a route that needs one returns to the research lead
```

## 1. The question

How much of one generation's Spin(10) sixteen does the walk FORCE, and how much is chosen or inherited? The claim
tested is the record's own: "the reading is forced by the walk ... nothing in the sixteen is read off the charges"
(SIXTEEN-FORCED-1; `STEELMAN.md:374-394`; `CLAUDE.md` step 6).

The lineage is credited in every line below. The five-bit code is Baez and Huerta's. The spinor construction is
Wilczek and Zee's. SO(10) is Georgi's and Fritzsch and Minkowski's. Uniqueness of the hypercharges given the
multiplets and the anomalies is Geng and Marshak's and Minahan, Ramond and Warner's (charges1.s9). That every U(1)
in the Cartan of SO(10) is anomaly-free on the sixteen is the standard SO(10) result. None of these sources was
opened at this step. The literature check is owed (section 13).

Four parts, as the task asks:

1. **The input.** What the walk gives with no reference to the Standard Model, each input with its class, decided
   by a dependency walk and not by judgement.
2. **The count over all alternatives.** In Lean, part (2) is answered on two slices only: the fifth bit with the
   first four bits fixed by `wordOf` (65,536 readings), and the fifth bit under every injective map of the states to
   the four-bit prefixes (16! maps, `prefix_independent`). The wider classes (all five bits affine, 2^25; all
   C(32,16) subsets; a (T3, Y) pair as any function of the labels) are instrument counts only, and no proof speaks
   of them (WIDE). The three proved rule classes each contain the forced rule by construction (M-POPULATION-CHOICE).
3. **Code or group.** Which so(10) generators commute with the algebra of each walk label's projectors on the
   sixteen, with the four algebras the task names (so(10), su(5), Pati-Salam, SM) each answered.
4. **Independence from the target.** No target TABLE enters the characterisation. The target's charge formulas and
   multiplet assignment (`hyper12`, `isospin4`, the doublet and triplet predicates) DO enter, as inherited
   definitions. The comparison comes after, and two plants that can fail test it: a reachable wrong table and a
   changed code.

## 2. The thing studied, and its edges

The thing studied is the set of sixteen words `wordOf s w2` over the sixteen states `s` of `Forced.State`, together
with the operators on their span. Its edges, each input with its class. The inherited set used by rule INPUT is
I = {`Forced.wordOf`, `SO10ForcedDraft.readQ6`, `StraightLine.isospin4`, `StraightLine.hyper12`,
`StraightLine.charge6`, `StraightLine.Allowed`, `StraightLine.stepCount`, `Forced.target`, `Forced.smGen`}.

| input | where | class | the check that decides it |
|---|---|---|---|
| 16 states = 8 corners x 2 beat sectors | `Forced.State` (Forced.lean:185); `input_states` | a DEFINITION. The 8 Weyl nodes are the 8 corners by GENERATIONS1 N1 (generations1.s2, taken as generated). The 2 sectors come from FRAME-SIXTEEN-1 on the two-sector tick walk. The two were never read on one walk (M-JOINT-NOT-MEASURED, section 11). | `input_states`: a card of a type; no walk content |
| corner bits | `Forced.stateCorner`, `Forced.corner` | a DEFINITION of a corner momentum | definitions |
| corner parity = quasi-energy at the node (K1) | `SO10ForcedDraft.input_parity_is_quasi_energy`, from `Forced.odd_iff_phase`; `SO10ForcedOwed.parityL_is_quasi_energy` | PROVED from the frame AT THE CORNER MOMENTA. That the 16 states sit at the corner momenta is GENERATIONS1 N1, taken as generated. | `input_parity_is_quasi_energy`: no hypothesis; its statement uses `odd`, `frameCos`, `corner`, `stateCorner`, none in I |
| node handedness `sign cos q_b` (K5) | generations1.s2 (taken as generated); `chiL` | a RECORD's label, order-dependent; not proved here | none in Lean; RECORD |
| beat bit is the first weak bit; corner bits are the step bits | `Forced.wordOf` (Forced.lean:195) | an IDENTIFICATION | `wordOf` is in I |
| the charge `b + |n|/3 - 1` per state | `SO10ForcedDraft.readQ6`; `Forced.forced_charge` | an IDENTIFICATION, held by no lone walk object. Measured by read moment on FRAME-SIXTEEN-1 S1 (tick walk, one reader, kept: see section 11) and carried to corner bits by assumption (STEELMAN_EVALUATION.md:185, :188, :595, :600, taken as generated). The `|n|/3` is a group share: `StraightLine.charge_is_read_place` (hypothesis `Phi k ≠ 0`) writes it as the three colours read together. | `readQ6` is in I |
| `charge6`, `isospin4`, `hyper12`, `Allowed`, `stepCount` | StraightLine.lean:1100-1128 | INHERITED definitions, the Baez-Huerta code, written from the Standard Model's Q, T3 and Y. The walk does not appear in them. | in I |
| the doublet predicate `isospin4 w ≠ 0` and the triplet predicate `stepCount w ∈ {1, 2}` in `contrib` | SO10ForcedDraft.lean:140-147 | INHERITED: the SU(2) and SU(3) multiplet assignment of the Standard Model, written on the code | through `isospin4`, `stepCount` |
| the four code sums (y1, y3, yd, yc) and chirality (census ≠ negated census) | `isAF`, `isChiral` (SO10ForcedDraft.lean:149-152); source `sixteen_forced.rs`, `anomalies_zero` | a CHOICE built on the inherited code. They are sums over a code, not traces over a representation; no SU(3)^3 or Witten condition is included. How much the selection needs them is rule SUMS. | through `hyper12`, `isospin4`, `stepCount` |
| chirality on the symmetric step | sixteen_forced1/run.txt | a RUN only, no Lean. Not stood on. | none |

What one state holds, and what only the set holds. One state of the walk holds its corner bits, its beat bit, and
(at the corner momentum) its frame sign (K1). The per-word `(4T3, 12Y)` and the per-state `readQ6` are labels of the
inherited code or of an identification; no lone walk object holds them. Only the closed colour orbit holds the
third (`Forced.corner_thirds`, against `corner_alone_all` for a lone state). Only the sixteen hold the vanishing
sums (`charge_sums_vanish`) and the orientation (`compare_target`).

In the spine, "forced" means one thing: given `wordOf` and the inherited definitions, the parity rule solved for the
fifth bit is the walk's quasi-energy. `forcedBit_is_parity_rule` (proved) shows `forcedBit s = decide (Allowed
(wordOf s true))`. `charge_ignores_w2` (proved) shows `forced_charge` holds for either fifth bit.
`complement_other_parity` (proved) shows the complement gives the other parity. So the sixteen-against-sixteen-bar
choice is the leading `!` of `forcedBit`, an orientation. And `prefix_independent` (owed) says the AFC fifth-bit set
is the two parity completions for EVERY injective prefix map: the fifth-bit result belongs to the code. What the
walk adds to it is only K1: the parity the code needs is the frame's sign at the node.

Outside the edges:

- the walk's step as an operator on the sixteen with its beat-sector phases (it is not in Lean; section 4 uses
  labels);
- the walk's exact Z_2^6 group of generations1, and every pi-shift of the node momentum (they permute corners, so
  they need the Clifford signs; not staked). Section 4 shows that every generator K1 admits beyond K2's is such a
  pi-shift;
- E8 and non-regular embeddings (group1's scope);
- any kernel read.

## 3. The intended statements

`SO10ForcedDraft.lean` is proved and stands as it is. The frozen file `lean/CIRISHolon/SO10Forced.lean` is the draft
followed by the owed file, with every `sorry` replaced. It keeps both namespaces, `CIRISHolon.SO10ForcedDraft` then
`CIRISHolon.SO10ForcedOwed`, in that order, and drops the owed file's `import CIRISHolon.SO10ForcedDraft` line.
Gate G4 compares every declaration of both files by its fully qualified name.

**PROVED (draft, 1084b15e).** These are stood on as proved. Each was elaborated here.

- `count_gen = 1`, `count_af = 1602`, `count_af_chiral = 2`.
- `af_chiral_iff`: AFC iff `bs = fA ∨ bs = cA`. No target TABLE enters; `hyper12`, `isospin4` and the multiplet
  predicates enter through `contrib`.
- `compare_target`, `plant_no_reading`, `plant_fails`. The plant `plant` is unreachable (`count_plant = 0`) and
  anomalous, so these hold for any procedure: kept as a sanity check that cannot fail, not as a control.
- `be_counts`, `be_tables_distinct`, `bn_counts`, `bn_tables_distinct`, `tables_not_injective`.
- `weyl_count_and_keeps` (W(D5) has 1,920 elements and keeps the sixteen).
- `walk_compatible_six`, `charge_preserving_six`, `ty_preserving_six` (6 of 1,920).
- `lone_word_hypercharge` (only the singlet has `Y = 0`).

**PROVED (owed file).** At step 3: `forcedBit_is_parity_rule`, `charge_ignores_w2`, `complement_other_parity`,
`identWord_one`, `identCnt_one`, `parityL_is_quasi_energy`. At the mend: `wordVia_id`, `hyper12_is_weight`
(`hyper12` is the Cartan weight `(2, 2, 2, 3, 3)`), `plant2_no_afc` (no AFC reading carries the reachable wrong
table), `orbit_six_of_96`, `whole_sum_96`, `lone_word_not_afc` (no lone word is both anomaly-free and chiral),
`singlet_sums` (the singlet meets the four sums alone and is self-conjugate).

**OWED (stated with `sorry` in SO10ForcedOwed.lean, 29).** Each is to be reported after the freeze as PROVED AS
STATED, PROVED WITH AN ADDED HYPOTHESIS (the kind named: a restriction of the class, a different count, a sign
convention), REFUTED (the counterexample proved in Lean), or NOT DECIDED.

```lean
-- counts and tables
theorem tables_4096 : tables.dedup.length = 4096
theorem single_256 : (tables.dedup.filter fun c => tables.count c = 1).length = 256
theorem max_mult_81 : (∀ c ∈ tables, tables.count c ≤ 81) ∧ ∃ c ∈ tables, tables.count c = 81
theorem table_iff_class_counts (bs bs' : List Bool) (hl : bs.length = 16) (hl' : bs'.length = 16) :
    (accOf sts bs).cen = (accOf sts bs').cen ↔
      ∀ (b : Bool) (k : ℕ), k ≤ 3 → classOnes bs b k = classOnes bs' b k
-- what the walk adds: nothing beyond the parity
theorem prefix_independent (e : State → Bool × Bool × Bool × Bool) (he : Function.Injective e)
    (bs : List Bool) (hl : bs.length = 16) :
    isAFC (accVia e sts bs) = true ↔
      bs = sts.map (fun s => parityBit (e s)) ∨ bs = sts.map (fun s => !parityBit (e s))
theorem prefix_generation_one (e : State → Bool × Bool × Bool × Bool) (he : Function.Injective e) :
    ((assigns 16).filter fun bs => isGen (accVia e sts bs)).length = 1
theorem ident_uniform : ∀ x : Ident,
    identCnt x isGen sts Acc.zero = 1 ∧ identCnt x isAFC sts Acc.zero = 2   -- corollary
-- which sums are needed
theorem af_two_sums : cnt (fun a => isAFm (true, true, false, false) a && isChiral a) sts Acc.zero = 2
theorem sums_table : ∀ m, cnt (fun a => isAFm m a && isChiral a) sts Acc.zero = sumsTable m
-- plants that can fail
theorem code_plant_generic : cntY (wY ![1, 2, 3, 4, 5]) isAFC sts Acc.zero = 12
theorem code_plant_weak : cntY (wY ![0, 0, 0, 3, 3]) isAFC sts Acc.zero = 0
theorem plant2_count : cnt (fun a => a.cen == (accOf sts (fA.set 1 true)).cen) sts Acc.zero = 3
-- code or group
theorem move_allowed : ∀ (r : Root) (w w' : Word), Allowed w → r.move w = some w' → Allowed w'
theorem roots_40 : (Finset.univ.filter fun r : Root => r.valid = true).card = 40
theorem smRoots_8 : (Finset.univ.filter fun r : Root => smRoot r = true).card = 8
theorem commutant_parity : commutantDim parityL = 21
theorem commutant_parity_roots : ∀ r : Root, r.valid = true →
    (compat parityL r = true ↔ (r.1.val < 3 ↔ r.2.1.val < 3))
theorem commutant_corner : commutantDim cornerL = 9
theorem commutant_beat : commutantDim beatL = 29
theorem commutant_labels : commutantDim labelsL = 11
theorem commutant_parity_beat : commutantDim parityBeatL = 17
theorem commutant_corner_beat : commutantDim cornerBeatL = 5
theorem commutant_chi : commutantDim chiL = 29
theorem commutant_parity_chi : commutantDim parityChiL = 13
theorem commutant_beat_chi : commutantDim beatChiL = 17
theorem sm_in_commutants :
    smIn parityL = true ∧ smIn cornerL = false ∧ smIn beatL = false ∧ smIn labelsL = false ∧
    smIn parityBeatL = false ∧ smIn cornerBeatL = false ∧ smIn chiL = false ∧
    smIn parityChiL = false ∧ smIn beatChiL = false
theorem su5_in_none : su5In parityL = false ∧ su5In cornerL = false ∧ su5In beatL = false ∧
    su5In labelsL = false ∧ su5In parityBeatL = false ∧ su5In cornerBeatL = false ∧ su5In chiL = false
theorem ps_in_parity_only : psIn parityL = true ∧ psIn cornerL = false ∧ psIn beatL = false ∧
    psIn labelsL = false ∧ psIn parityBeatL = false ∧ psIn cornerBeatL = false ∧ psIn chiL = false
theorem parity_beyond_corner_moves_momentum :
    (Finset.univ.filter fun r : Root =>
      r.valid = true ∧ compat parityL r = true ∧ compat cornerL r = false).card = 12
```

**What the statements must NOT assume.**

- No staked signature takes `smGen`, `Forced.target`, `plant`, `plant2` or a table as a hypothesis, apart from
  `compare_target`, the plant theorems and `isGen`-counts. These come after the characterisation (G6).
- The charge formulas and multiplet predicates DO enter, as inherited definitions (section 2). G6 does not refuse
  them; it reports, for each staked statement, which members of I its statement depends on.
- No signature assumes a symmetry of the sixteen or a group action.
- The labels K1 to K5 are functions of the corner bits and the beat bit only. `smRoot`, `su5Root`, `psRoot` enter
  only in `smIn`, `su5In`, `psIn`.
- The hypotheses the experiment CONSTRUCTS: the list length `bs.length = 16` (built by `assigns`), `r.valid` (built
  by `Root.valid`), and `Function.Injective e` (the class of prefix maps is defined by it).
- The hypotheses it does NOT construct, carried as conditions: `wordOf` (an identification); the inherited
  definitions; that the states sit at the corner momenta (GENERATIONS1 N1); `Phi k ≠ 0` of `charge_is_read_place`
  (cited for where the reader is, not used by any staked statement).

## 4. Code or group: what is computed, and what the reduction leaves out

The words' five bits are the signs of the five Cartan weights of the Spin(10) spinor. A root `s_i e_i + s_j e_j`
(40 of them) acts by flipping bits `i` and `j` where that gives a weight. The commutant computed is that of the
algebra generated by a label `L`'s diagonal projectors, one distinct value per class. That algebra is
torus-invariant, so its commutant in so(10) is spanned by the Cartan and whole root spaces. Each root space is one
dimensional and its operator's nonzero entries are exactly its moves, so a root is in the commutant exactly when
every move keeps `L`; the Clifford signs do not enter. The commutant is therefore the 5 Cartan generators plus the
roots that keep `L` along every move (`commutantDim`). G5's second instrument builds the signed gamma matrices and
checks this reduction as an instrument check: a disagreement is a red G5, not a physics branch.

This is the commutant of the label algebra, not of the walk's step. It is the step's commutant only if the step on
the sixteen is a function of `L` with distinct values on the classes (carried as a condition). If the step's values
coincide on two classes (frame_sixteen1.s1: the beat sectors at offset 1 coincide, taken as generated), the step's
commutant is larger. If the step is not diagonal in the weight basis, neither bound holds. No Lean statement of the
step on `Forced.State` exists (Q1).

The labels, each with its standing, and each dimension's derivation by root count (written on paper at step 3,
checked by a scratch script at the mend, `mend/m5.py`; owed in Lean):

| label | what | standing | dimension = 5 Cartan + roots kept | SM / su(5) / PS |
|---|---|---|---|---|
| K1 `parityL` | the corner parity, the frame's sign at the node | proved from the frame at the corner momenta; corners by GENERATIONS1 N1, taken as generated | 21 = 5 + 12 colour-colour + 4 weak-weak (so(6)+so(4)) | yes / no / yes |
| K2 `cornerL` | the corner bits, the characters of translations at the node momenta | GENERATIONS1's placement, taken as generated | 9 = 5 + 4 weak-weak | no / no / no |
| K3 `beatL` | the beat bit | whether the step separates the sectors is OPEN | 29 = 5 + 24 roots avoiding bit 3 (D4) | no / no / no |
| K4 `labelsL` | the beat bit and the number of pis | the labels of `walk_compatible_six` | 11 = 5 + 6 colour `e_i - e_j` | no / no / no |
| K5 `chiL` | the node's handedness `sign cos q_b` (bit 1 under the order (1,2,3)) | generations1.s2, taken as generated; order-dependent | 29 = 5 + 24 roots avoiding bit 1 | no / no / no |
| K1+K3 | | | 17 = 5 + 12 colour-colour | no / no / no |
| K2+K3 | | | 5, the Cartan alone (0 roots) | no / no / no |
| K1+K5 | | | 13 = 5 + 4 (colour pair {0,2}) + 4 weak-weak | no / no / no |
| K3+K5 | | | 17 = 5 + 12 roots among bits {0,2,4} | no / no / no |

Every generator in K1's commutant beyond K2's 9 is a colour root (12 of them), and each changes the corner bits:
it moves a state to a different node momentum by a pi-shift. So any colour action needs the walk's pi-shifts, which
are outside the edges. Any translation-invariant step already carries K2, whose commutant is 9 with no colour.

What the answer would mean, written before any proof:

- **The node frame alone (K1).** Its commutant holds Pati-Salam and the SM algebra, but only through 12 generators
  that shift node momentum by pi. Q1 is therefore whether the walk's step carries operators that change the node
  momentum by pi; translation invariance does not settle that, it fixes only K2.
- **The node handedness (K5).** If the step carries it, the commutant (29 alone, 13 with K1) holds neither the SM
  nor Pati-Salam: K5 splits each colour triplet.
- **The translations (K2).** They break colour on the sixteen: the three colour states sit at different momenta.
- **The beat label (K3).** If the step tells the sectors apart, it breaks weak isospin, which mixes them.
- **su(5).** In no label's commutant.
- **The record's statement.** "Code or group" turns on which labels the walk's step carries. That is Q1, not a
  question these theorems settle. The 4 of 132 of `gauge_group_four_of_132` selects representations by being
  chiral and anomaly-free, the standard argument; the walk adds to it, at most, the K1 commutant, and that only if
  the step carries pi-shifts.

The discrete part is proved already: of W(D5)'s 1,920 elements, 6 keep the walk's labels (`walk_compatible_six`).

## 5. How each rule is read

Every rule is read EXACT on proved or refuted statements, and on integers from the second instrument. The order is
NOT-READ first (a gate of section 7 red), then NOT-DECIDED, then the rest. Exactly one answer comes true per rule.
Each rule's kind is in the block: "read of a proved theorem" and "decided by construction" are not tests, and their
answers do not count as forward evidence (section 10).

- **INPUT.** For each row of section 2, the dependency walk of G6 (`inputs.lean`) lists the constants in the
  closure of its named theorem's statement. A row classed PROVED whose theorem has a hypothesis or whose closure
  meets I is a FEWER. A row classed IDENTIFICATION, INHERITED, RECORD or CHOICE whose fact is stated by a
  hypothesis-free theorem with closure disjoint from I is a MORE. INPUT-MIXED if both occur; INPUT-FEWER-PROVED if
  only FEWER; INPUT-MORE-PROVED if only MORE; otherwise INPUT-AS-SORTED.
- **AFC.** AFC-NONE if 0 readings. AFC-ONE if exactly `fA`. AFC-PAIR if exactly `{fA, cA}`. AFC-WIDER if more.
  Proved; the only live branch is NOT-READ.
- **PREFIX.** PREFIX-DEPENDS if `prefix_independent` or `prefix_generation_one` is refuted (the map proved). Otherwise
  PREFIX-INDEPENDENT. `ident_uniform` is read as the corollary on the 96; it cannot vary on its own.
- **SUMS.** EXACT. SUMS-DIFFER if `sums_table` or `af_two_sums` is refuted (the proved values reported). Otherwise
  SUMS-AS-COMPUTED.
- **TARGET.** TARGET-MISS if `qnList fA ≠ smGen`. PLANT2-AFC if `plant2_no_afc` is refuted. Otherwise
  TARGET-ORIENTED. Both are proved; the only live branch is NOT-READ.
- **PLANTS.** PLANT2-UNREACHED if `plant2_count` is proved 0 (the reachable plant then separates nothing).
  CODE-INERT if both code plants are proved to give exactly 2 (the code did not matter). PLANTS-OTHER if any of the
  three is refuted with another value (reported). Otherwise PLANTS-AS-COMPUTED. Precedence: PLANT2-UNREACHED,
  CODE-INERT, PLANTS-OTHER.
- **TABLES.** TABLES-OTHER if any of 4,096, 256 or 81 is refuted, with the proved value reported. Otherwise
  TABLES-4096.
- **CLASS.** CLASS-DIFFERS if, in some class, the AFC count is not 2 or the generation count is not 1. With
  `af_chiral_iff`, the AFC rules of each class are fA and cA. CLASS-DIFFERS cannot fire.
- **ORBIT.** ORBIT-OTHER if either count is not as proved. Proved; the only live branch is NOT-READ.
- **WIDE.** Read on the second instrument and on the scratch C programs together. WIDE-AS-COMPUTED if both give
  exactly the integers below; WIDE-DIFFERS otherwise, with both sets reported. A row the second instrument did not
  run within one hour is reported "not run" and the rule is read on the rows run.

  | row | quantity | class | integer |
  |---|---|---|---|
  | W1 | assignments whose sixteen words carry the generation census | all five bits affine in the four state bits (2^25) | 322,560 |
  | W2 | of W1, those whose `charge6` matches `readQ6` on every state | same | 6 |
  | W3 | AFC with sixteen distinct words (one word per state) | same | 645,120 |
  | W4 | sixteen-word subsets carrying the generation census | all C(32,16) subsets of the 32 words | 2 |
  | W5 | sixteen-word subsets that are AFC | same | 1,592,636 |
  | W6 | AFC with any words (raw) | affine 2^25 | not computed at step 1; reported, no expected value |

- **GROUP.** GROUP-DIFFERS if a `commutant_*`, `sm_in_commutants`, `su5_in_none`, `ps_in_parity_only` or
  `parity_beyond_corner_moves_momentum` statement is refuted (the proved values reported). Otherwise GROUP-AS-PAPER.

**What replaces the chance ledger's assumption** (`CHANCE_LEDGER.md:79-81`, not stood on, section 13). The ledger
weighed the hypercharge row at 16 of 65,536 on a family of 16 rules it chose. This stake reports proved counts and
no weight:

- 1 generation reading among 16 rules (beat and parity), among 256 (beat and number of pis), among 65,536, and under
  every injective prefix map (owed);
- 2 AFC readings in each, and they are the parity completions whatever the prefix map;
- 16, 256 and 4,096 distinct tables (`be_tables_distinct`, `bn_tables_distinct`, `tables_4096`);
- for a reachable table other than the generation's, 3 readings (`plant2_count`): "1 of 65,536" is a property of
  the generation's table, and a target search finds a reachable wrong table too.

Each class contains the forced rule by construction. Which population the weight uses is the research lead's ruling
(M-POPULATION-CHOICE).

## 6. Questions for the research lead (not decided here)

- **Q1.** Does the walk's step on the sixteen carry operators that change the node momentum by pi? If not, the step
  carries K2 and the answer is "code only" for colour. If it does, which of K1, K3, K5 does it carry? A Lean
  statement of the step on `Forced.State` is owed for it.
- **Q2.** The tie of this question to GANTT's A12 row, or to B17a, where the tool ties the SO(10) claims.
- **Q3.** The push that makes G1-CI possible.

## 7. Gates, each with its planted fault

A red gate means no rule is read. Each plant names where it is nonzero, and the outcome that counts as the plant
failing.

- **G1-local BUILD.** The frozen `SO10Forced.lean` elaborates with 0 errors and 0 `sorry` here, in runs 1 and 2.
  Plant P-G1: the stake draft `SO10ForcedOwed.lean`, nonzero in the `sorry` count (29, seen). The plant fails if
  G1-local reports 0 on it. G1-local gates the reads.
- **G1-CI.** CI's Lean job on a pushed commit with the root importing the frozen file. Reported separately; it gates
  nothing. Without a push the record says "CI not run", and the rules are read on runs 1 to 3.
- **G2 AXIOM.** A scratch copy of `Audit/AxiomAudit.lean`'s check, with `import CIRISHolon.SO10Forced` in place of
  `import CIRISHolon`, run with `lake env` and the frozen file's scratch olean first on `LEAN_PATH`. It pins every
  theorem of section 3 to `propext`, `Classical.choice` and `Quot.sound`. Plant P-G2: the same scratch check run
  against `SO10ForcedOwed` (draft olean), on `CIRISHolon.SO10ForcedOwed.commutant_parity`, nonzero in `sorryAx`
  (seen). The plant fails if the check shows no `sorryAx`.
- **G3 PLANTS.** Each false variant is one file in `conformance/unify/so10_forced_runs/plants/`, importing the frozen
  file, stating the NEGATION of the false claim. Each must be PROVED with 0 errors and 0 `sorry`; a `sorry` in a plant
  file is a red G3. A plant convicts the frozen statements if its negation cannot be proved.

  | plant | negation to prove | nonzero in |
  |---|---|---|
  | P1 | `count_af_chiral ≠ 3` | 2 against 3 |
  | P2 | `¬ ∀ bs, bs.length = 16 → (isAFC (accOf sts bs) = true ↔ bs = fA)` | `cA` is AFC |
  | P3 | `¬ ∀ bs, bs.length = 16 → (qnList bs : Multiset _) ≠ smGen` | `fA` reads `smGen` |
  | P4 | `commutantDim parityL ≠ 45` | 24 roots cross colour and weak |
  | P5 | `tables.dedup.length ≠ 65536` (the ledger's line 79) | `tables_4096`, or `tables_not_injective` |
  | P6 | `smIn cornerL ≠ true` | a colour root moves the corner |
  | P7 | `cntY (wY ![1, 2, 3, 4, 5]) isAFC sts Acc.zero ≠ 2` | the changed code widens the AFC set |
  | P8 | `cnt (fun a => a.cen == (accOf sts (fA.set 1 true)).cen) sts Acc.zero ≠ 0` | the reachable plant is reached |

- **G4 SIGNATURE AND BODY.** `so10_forced_runs/sigcheck.mjs` lists every `def`, `abbrev`, `structure` and `theorem`
  of both draft files at the frozen commit, by fully qualified name, and compares each statement and body with the
  frozen file, token for token. It also pins the sha256 of `lean/CIRISHolon/Forced.lean`
  (`eb5749ae...e04f2e4`) and `lean/CIRISHolon/StraightLine.lean` (`29f6d5c1...2ad45`) at the frozen commit. Gate
  condition: 0 differences apart from proofs that replace a `sorry`, and both hashes equal. Plant P-G4: `parityL` with
  the body of `cornerL`; sigcheck must report 1 difference or more. The plant fails if it reports 0.
- **G5 SECOND INSTRUMENT.** `so10_forced_runs/second.mjs`, Node. Written by an agent that gets only
  `SECOND_SPEC.md` (sha256 `90011dff...ab199`, sealed here), and none of the paths it lists as forbidden; the
  instrument writes `opened.log`, and a forbidden path in it is a red G5. It computes every output the sheet names,
  in forward and reversed state order. Controls, each expected to give exactly 0: (c1) the commutator of each
  Cartan generator with each label's projectors; (c2) no generator leaves the sixteen. Expected nonzero: (c3) a
  colour root against K2's projectors. The gate is EXACT agreement with every integer of sections 3 to 5, and
  forward equal to reversed. A disagreement on a commutant between the signed matrices and `commutantDim` is a red
  G5 (an instrument check). Plant P-G5: the instrument with the parity rule dropped (all 32 words), nonzero in the
  AFC count and the tables. The plant fails if G5 passes with it.
- **G6 NOT-THE-TARGET, AND WHAT ENTERS.** `so10_forced_runs/inputs.lean`, a Lean script, walks the constant closure
  of each staked statement's type. It refuses any hypothesis that mentions `smGen`, `target`, `plant`, `plant2` or
  `qnList`, outside `compare_target`, the plant theorems and the counts by `isGen`. It REPORTS, without refusing,
  which members of I each statement's closure contains, so the charge formulas are seen where they enter (G6 does
  not refuse them, and says so). The same walk decides rule INPUT. Plant P-G6: a variant of `af_chiral_iff` with the
  added hypothesis `(qnList bs : Multiset (ℤ × ℤ)) = smGen`, which must be refused (1 refusal). The plant fails if 0
  are refused. Plant P-G6b: `af_chiral_iff`'s closure must be reported to contain `hyper12` and `isospin4`; the
  plant fails if it is reported free of I.

## 8. The second instrument, made separately

Section 7, G5. It shares no code with Lean and no code with the scratch C programs (big.c, subsets.c, tabs.py,
count.py, d5.py, copied to `study/forward/words.so10.forced/enum/`). Its author gets `SECOND_SPEC.md` only, with no
integer from this stake, and a list of paths it may not read; it logs what it opened. It is the only instrument with
Clifford signs.

## 9. Runs, surprises, cost

Three runs, as in the block. A proof check is deterministic, so what is varied is the olean (step 3's against one
rebuilt from source) and, for the instrument, the state order. There is one Node major on this machine (v26.3.0;
`node@25` under Homebrew links to the same binary), so the Node major is not varied. If two runs differ in any
answer, that is itself a finding and stops the read.

Surprises large enough to return to the research lead before anything is built on them:

- GROUP-DIFFERS;
- PREFIX-DEPENDS;
- SUMS-DIFFER, PLANTS-OTHER, CODE-INERT, PLANT2-UNREACHED;
- TABLES-OTHER;
- G5 differing from Lean on any integer, or forward from reversed.

Cost. The draft elaborates in 146 s and the owed file in 5.6 s with its `sorry`. Routes staked:

- **`tables_4096`, `single_256` and `max_mult_81`** through `table_iff_class_counts`, the class-count structure. A
  direct `decide` over `dedup` of 65,536 censuses is quadratic and is not staked.
- **`prefix_independent`, `prefix_generation_one`** by reindexing the sum over states; `ident_uniform` as their
  corollary. Not by a decide over maps.
- **`af_two_sums`, `sums_table`, the code plants, `plant2_count`**: about 20 walks of 65,536 by `decide!`, each like
  the draft's `count_af_chiral`.
- **The commutant statements**: a `decide` over the root-word pairs.
- **WIDE in the second instrument**: the C(32,16) = 601,080,390 subsets are not to be walked one by one in Node; the
  sheet allows any exact method (a count by dynamic programming). A row over one hour is reported "not run".

If any route needs more than one hour of machine, it returns to the research lead.

Tasks, not durations:

1. the review of this draft;
2. the freeze;
3. prove the 29 owed statements;
4. write P1 to P8 and P-G4 to P-G6b;
5. write `sigcheck.mjs` and `inputs.lean`;
6. have `second.mjs` written separately from `SECOND_SPEC.md`;
7. read the gates (G1-local to G6);
8. read the rules;
9. push, on the research lead's word, and report G1-CI.

## 10. Seen when this was written

Everything below was in view before any freeze. Every comparison it bears on is sealed `after`.

- Every rule's answer is known before the freeze. AFC, TARGET, CLASS and ORBIT are proved; PREFIX follows by
  construction; TABLES, SUMS, PLANTS and WIDE were computed outside Lean; GROUP is root arithmetic checked by a
  script. This experiment is a PROOF CHECK: what can come out differently is whether the owed statements are proved
  as stated, whether TABLES' route by class counts goes through, and whether the second instrument agrees. A "met"
  here is not forward evidence and must not be counted as a prediction (M-RETRODICTION-AS-PREDICTION).
- TABLES, IDENT and WIDE were computed by the scratch programs at step 1 and rerun at step 2: 21 of 21 figures
  reproduce (`study/forward/words.so10.forced/SOUNDNESS.tsv`). Seen.
- At the mend, scratch Python (`mend/m.py` to `m6.py`, unreviewed) gave: SUMS' table; the code plants (12; 0; and the
  weights (1,1,1,1,1), (2,2,2,3,-3), (2,2,2,-3,-3), (2,2,2,6,6), (4,4,4,3,3) each give 2, (2,2,2,0,0) gives 5,706);
  plant2's 3 readings; ORBIT's 6 and 96; the lone-word result; three random prefix maps each with 2 AFC readings,
  both parity completions, and 1 generation reading; the GROUP table. Also seen, not staked: with `Σ Y = 0`,
  `Σ Y^3 = 0` and chirality taken on the multiset of `Y` alone (no `isospin4`), the AFC readings are again 2.
- From the record, taken as generated: SIXTEEN-FORCED-1, FRAME-SIXTEEN-1 S1 and S2, GENERATIONS1 N1 to N2,
  GROUP-1, CHARGES-1. None of their numbers enters a gate.

## 11. LESSONS REGISTERED

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-CONTROL-CANNOT-FAIL, M-POPULATION-CHOICE,
M-TAG-AS-PROPERTY, M-LABEL-WITHOUT-MECHANISM, M-REDISCOVERY-UNCREDITED, M-SPINE-UNREAD, M-RETRODICTION-AS-PREDICTION,
M-SOLVED-THEN-PREDICTED, M-BOUND-HYPOTHESIS-UNMET, M-WORD-NAMES-THE-WRONG-QUANTITY, M-ABSENCE-CLAIMED-OF-A-STRUCTURE,
M-INSTRUMENT-NOT-THE-STATEMENT, M-PLANT-OBS, M-PLANT-SECTOR, M-VACUOUS-SUCCESS, M-REGIME, M-PARITY-PROTECT,
M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-PROVENANCE-OVERREACH, M-FIRST-VIOLATION-ONLY, M-SCREEN-SCOPE-UNSTATED,
M-LOOP-BLIND, M-GAUGE-LAUNDER, M-BAR-FROM-THE-READ, M-COND-PROBE.

The three required rows come first. Each application to A12 is the study's own reading, and no one has reviewed it.

| misfit | the lesson (MISFITS.md) | how this plan would repeat it | what in THIS stake stops it |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT (:96) | before the freeze, show one thing alone can hold the quantity, or stake the set | by weighing a single word's charge or `(T3, Y)` as evidence of the generation; by comparing `readQ6`, a group share, state by state and calling the match the walk's selection | One state holds its corner bits, its beat bit and (at the corner momentum) its frame sign. The per-word `(4T3, 12Y)` and `readQ6` are code labels or an identification, held by no lone walk object (section 2). Only the closed colour orbit holds the third (`Forced.corner_thirds` against `corner_alone_all`), and ORBIT restates the 6 of 96 on the closed orbits (`orbit_six_of_96`, proved: still 6); over the whole sixteen it selects nothing (`whole_sum_96`: 96). Until then "6 of 96" is worded a per-state identification. No lone word is both anomaly-free and chiral (`lone_word_not_afc`); the singlet meets the four sums alone, since its `Y` is 0, and fails only chirality, being self-conjugate (`singlet_sums`); the other 15 each have `Y ≠ 0` (`lone_word_hypercharge`) and so break `y1`. Only the sixteen hold the vanishing sums and the orientation. Spine no-gos checked: no external schedule is searched (`frame_boundary_schedule_one_class`), no mixing or CP claim is made (`stationary_mixing_requires_distinct_reductions`, `rank_one_no_CP`, `heavyDoublet_comm_det`). |
| M-READER-LEFT-OUT (:97) | name the reader, kept or fresh; for a theorem, where it is in the statement | by staking `6 of 96` as the walk's choice while the charge that selects it was read by an unnamed reader | No read operation appears in any staked statement (G4 lists every body). The reader enters through `readQ6` only. FRAME-SIXTEEN-1's instrument (`engine/crates/holon-baryo/examples/frame_sixteen.rs:11-41`) carries one state `y`, read in place each frame by `read` and never reset: on the code, a KEPT reader. Checked by reading the code, not re-derived; that this is ReadStack's "kept" is this study's reading, taken as generated. So `b +` is on the kept side (`ReadStack.kept_three_thirds`); on a fresh reader the whole-bit part `b` would not be what was read (`fresh_three_thirds`: the overlap stays `3√3/8` each frame). Carried as a condition on `colour_bits_six_of_96`, `orbit_six_of_96` and rule INPUT's readQ6 row. Where the reader sits in the spine: `charge_is_read_place` (hypothesis `Phi k ≠ 0`), the three colours read together. |
| M-JOINT-NOT-MEASURED (:98) | take three reads with the setting changed and measure the joint, or say nobody did | by taking `Forced.State` (8 nodes x 2 sectors) as the walk's states | AFC, PREFIX, CLASS, SUMS and section 14's first row are each stated "on the product State, never read jointly". The joint, node and beat sector read on one walk in one run, has never been measured (STEELMAN_EVALUATION.md:594, taken as generated; CAMPAIGNS.md 90 lists it as a deliverable). The run that would read it: node and beat sector on one walk in one run, with three settings of the beat offset. It is owed, with its own campaign line (section 13). GROUP is staked for each label separately and jointly. |
| M-CONTROL-CANNOT-FAIL (:73) | a control that cannot fail tests nothing | by staking "1 of 65,536" again; by a planted target that is anomalous and unreachable | "1 of 65,536" is not staked as a finding. The unreachable plant `plant` is kept only as a sanity check and labelled unable to fail. Two controls that can fail are added: plant2, a table 3 readings reach (a target search finds it; AFC-first proves it missed, `plant2_no_afc`), and two code plants (another U(1) in place of `hyper12`; P7). The G3 plants are negations to be proved, so an exhausted proof budget cannot pass for a refutation. |
| M-POPULATION-CHOICE (:34) | declare the population and prove its count | by weighing 16 of 65,536 on a chosen family | Section 5 reports proved counts in declared classes, says each contains the forced rule by construction, and reports tables as well as readings. No weight is staked. |
| M-TAG-AS-PROPERTY, M-LABEL-WITHOUT-MECHANISM (:31, :82) | a label carried over is not a property computed | `readQ6` written on corner bits and called the walk's charge | INPUT classes it an identification, by the dependency walk. GROUP uses only labels whose standing is in section 4's table. |
| M-REDISCOVERY-UNCREDITED (:74) | credit the convergence | the code reported as the walk's | Section 1's credits, with the standard SO(10) anomaly result. That K1's commutant is Pati-Salam is standard Lie theory (the centraliser of an element of the Spin(10) torus); the literature is not opened, and that check is owed. |
| M-SPINE-UNREAD (:94) | do not test what the spine proves | by re-staking `forced_iff`, `reading_forced`, `colour_bits_six_of_96` | They are cited as proved and not staked. |
| M-RETRODICTION-AS-PREDICTION, M-SOLVED-THEN-PREDICTED | a forecast made with the result in view is not a prediction | — | Every rule carries its kind; section 10 says every answer is known and the experiment is a proof check. |
| M-BOUND-HYPOTHESIS-UNMET | citing a theorem is not meeting its hypotheses | `charge_is_read_place`'s `Phi k ≠ 0`; GENERATIONS1's placement under K1 | Section 3 lists what is constructed and what is carried. |
| M-WORD-NAMES-THE-WRONG-QUANTITY, M-ABSENCE-CLAIMED-OF-A-STRUCTURE | "forced" read as "out of the walk alone"; "anomaly-free" said of four code sums; "no target" said while the target's formulas enter | — | AFC's quantity is "the four code sums zero and not self-conjugate"; section 2 lists the sums as a CHOICE and the multiplet predicates as INHERITED; rule SUMS measures how much of them is needed. Section 1 says "no target TABLE", and G6 reports where `hyper12` and `isospin4` enter. |
| M-INSTRUMENT-NOT-THE-STATEMENT | the instrument is not the statement | the C programs' counts reported as theorems | WIDE says no proof speaks. Section 1 says part (2) is answered in Lean on two slices only. |
| M-PLANT-OBS, M-PLANT-SECTOR, M-VACUOUS-SUCCESS | a plant must be nonzero where its gate reads | — | Every plant in section 7 names what it is nonzero in. |
| M-REGIME | every number carries its regime | — | Every count carries its class and its fixed parts (`wordOf`, the inherited definitions, the product State). |

Considered and judged not to apply:

- M-PARITY-PROTECT: the corner parity is a label of the theorems, not a protected read.
- M-BARE-CHARGE: no charged state is read on a kernel; "singlet" here is the word with zero hypercharge.
- M-HOMOG, M-VOLUME-SCALE: no lattice size and no local read.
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
`CIRISHolon.SO10ForcedDraft.lone_word_hypercharge`, `CIRISHolon.SO10ForcedOwed.commutant_parity`,
`CIRISHolon.SO10ForcedOwed.prefix_independent`, `CIRISHolon.SO10ForcedOwed.orbit_six_of_96`,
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
- STEELMAN_EVALUATION.md, by file line: :92 and :342-345 (rows 381, 387, 390 in its list of marks); :185 (row 381),
  :188 (row 390) in its table of identifications; :594-600 (rows 381 to 390 in its full table).
- papers/II.md:38-46 and STEELMAN.md:374-394, the credit lines.
- The scratch enumerations (unreviewed code, no rule sealed), as background for TABLES, SUMS, PLANTS and WIDE.

Searches scoped: `lean/CIRISHolon` at the worktree's HEAD, the forward store, the harvest at fd430a56. In those trees
no theorem gives an action of so(10), su(5), Pati-Salam or the SM on the sixteen, and none gives the walk's step on
`Forced.State`.

## 13. Not claimed

- Not claimed: that the walk's step carries K1, K2, K3 or K5. That is Q1. GROUP gives the commutant of each label
  algebra and does not choose, and it is the step's commutant only if the step is a function of the label with
  distinct values.
- Not claimed: that the walk is compatible with Pati-Salam or the SM. K1's commutant holds them only through 12
  generators that shift node momentum by pi, outside the edges.
- Not claimed: that the sixteen is "derived from the walk's dynamics". The code (the parity rule, the charge
  formulas, the multiplet predicates, the four sums) is inherited or chosen. The walk is proved to supply one thing:
  that the parity the code needs is its quasi-energy at the node, at the corner momenta.
- Not claimed: that the fifth-bit result is the walk's. It holds for every injective prefix map (`prefix_independent`,
  owed): it is a property of the code.
- Not claimed: a count, in Lean, over all five bits as functions of the walk's labels, over the C(32,16) subsets, or
  over (T3, Y) pairs assigned directly. These are instrument figures (WIDE) or not computed. Owed in Lean.
- Not claimed: that the selection is independent of the four code sums or of `hyper12`. SUMS shows `y1` and `y3`
  with chirality suffice; the code plants show another U(1) gives another AFC count.
- Not claimed: that "6 of 96" is the walk's selection. It is a per-state identification against `readQ6`, restated
  on the closed orbits (still 6), conditional on a kept reader.
- Not claimed: that the 8 nodes and 2 beat sectors were read together on one walk. They never were. The joint run
  (node and beat sector on one walk, three settings of the beat offset) is owed, with its own campaign line, to be
  opened by the research lead.
- Not claimed: the chirality form on the symmetric step (run only).
- Not claimed: that `b + |n|/3 - 1` is the walk's conserved charge on the sixteen (B17a's current, owed).
- Not claimed: the continuous action of the walk's exact Z_2^6 group (needs the signed construction on permuted
  corners).
- Not claimed: E8, non-regular embeddings, or that the 4 of 132 is the walk's selection. `link_gauge_group` joins the
  search to the walk by `card = 16` only.
- Not claimed: the literature checks (the parity-fixed five-bit code as the weight code of the Spin(10) spinor; K1's
  commutant as Pati-Salam; anomaly cancellation in the 16 for every Cartan U(1)). Owed.
- Not claimed: that CI has checked anything.

- Not stood on: `CHANCE_LEDGER.md:79-81` (hypercharge weight 16/65,536), standing "unsound": its premise "each
  assignment gives a different table" is contradicted by `tables_not_injective`.
- Not stood on: `conformance.omega.held_charge1.s2_2`, standing "disputed" (its comparison is on a disputed list).
- Not stood on: the corrects link `conformance.omega.sixteen_forced1.s3.corrects.3f0b4b327a`, from
  sixteen_forced1.s3 to frame_sixteen1.s5 (study/forward/graph.jsonl:5271), standing "disputed", waiting for a
  person. (Draft 1 named it from s1; `study/forward/words.so10.forced/soundness.mjs:107` still says s1, a correction
  owed there.)
- Not stood on: `conformance/review_ledger/sources/SIXTEEN_FORCED1_REVIEW.md`, standing "not a Study record". Its M1
  is answered by rules AFC and PREFIX, not assumed.
- Not stood on: `harvest.unify.three_families1.ls2`, standing "unchecked" (its ground's digest is not in files.jsonl).
- Not stood on: `conformance.omega.held_charge1.s3_2` and `s2` (rules missed). They bear on other legs of A12 and not
  on the sixteen.
- Not stood on: the lean/pay-owed branch, standing "CI not passed, not merged".

## 14. What each outcome gives the tasks after

| outcome | B17a (the forced sixteen's current) | B7a / F10a (gauge group row) | the chance ledger | paper II |
|---|---|---|---|---|
| AFC-PAIR, PREFIX-INDEPENDENT, TARGET-ORIENTED, TABLES-4096 (on the product State, never read jointly) | the fifth bit is the code's, for every prefix map; what the walk adds is that the parity is its quasi-energy at the node; colour and beat stay identifications that B17a's current must pay | unchanged | the hypercharge row is re-weighed by the research lead on a declared population, knowing every class contains the forced rule | "1 of 65,536" is restated with its slice and fixed parts: "with the first four bits fixed by `wordOf` and the Baez-Huerta charges, the readings with `Σ Y`, `Σ Y^3` zero and not self-conjugate are the parity completion and its conjugate, for any assignment of the states to the first four bits; the walk supplies that the parity is its quasi-energy at the node" |
| SUMS-AS-COMPUTED, PLANTS-AS-COMPUTED | the selection needs `hyper12` and two sums, not the multiplet predicates | — | — | the inputs of that sentence named: `hyper12`, `Σ Y`, `Σ Y^3`, chirality |
| ORBIT-SIX | "6 of 96" holds on the closed orbits, the object the walk holds | — | — | the 6 of 96 written as a per-orbit identification against a kept reader's charge |
| GROUP-AS-PAPER | Q1 (pi-shifts on the nodes) decides Pati-Salam against code | "derived" for the group stays the standard filter plus 16, unless Q1 lands on K1 with pi-shifts | GG's weight rests on Q1 | the code-or-group sentence written from section 4, with su(5) in no commutant |
| GROUP-DIFFERS, PREFIX-DEPENDS, SUMS-DIFFER, PLANTS-OTHER, CODE-INERT, PLANT2-UNREACHED | returns to the research lead | returns | returns | returns |
| TABLES-OTHER | the proved values replace section 5's | — | re-based on the proved values | the counts restated |

## 15. The audit

`python3 -B Audit/prereg_audit.py conformance/unify/SO10_FORCED_STAKE.md`, run 2026-12-19 on draft 2: ADMITTED (after three
refusals at the mend were fixed: an id written short, the word for an exhausted proof budget, and SUMS' row lacking EXACT).

## 16. The mend: each hole and what was done

Three readers attacked draft 1 (A, B, C below, in the order received). Each hole, and what draft 2 does.

| hole | reader | done |
|---|---|---|
| fifth-bit results are the code's; IDENT a reindexing tautology; paper II overreach | A1 | `prefix_independent`, `prefix_generation_one` added for every injective prefix map; IDENT folded into PREFIX as a corollary, kind "decided by construction"; IDENT-VARIES removed from surprises; section 2 says what the walk adds (K1 only); section 14's paper II line restated with slice and fixed parts |
| the target lives in `hyper12`, `isospin4`, the multiplet predicates; plant cannot convict | A2, B2, B3, C2, C3 | "no target TABLE" throughout; predicates and sums added to section 2 as INHERITED and CHOICE; rule SUMS (robustness over the 16 subsets of sums); code plants PC1, PC2 (P7); reachable plant plant2 (3 readings; `plant2_no_afc` proved); old plant labelled unable to fail; G6 reports members of I where they enter, says it does not refuse them, plant P-G6b |
| G3 plants cannot tell false from expensive or sorry | A3 | plants are negations to be PROVED, 0 errors and 0 `sorry`; `sorry` in a plant file is red |
| part (2) not answered in Lean; CLASS uninformative; WIDE ambiguous | A4, B10, C10 | section 1 and 13: Lean answers on two slices (wordOf-fixed, and every injective prefix map), the rest instrument-only; CLASS recast as corollary that cannot fire; WIDE written as a table W1 to W6 |
| GROUP measures the label algebra, not the step; su(5) missing | A5 | quantity reworded; condition (step a function of L with distinct values) carried; `su5In`, `psIn`, `su5_in_none`, `ps_in_parity_only` added |
| K1's standing overstated; INPUT answers can both fire; judged by a reviewer | A6, B5 | K1 marked "proved at the corner momenta; corners by GENERATIONS1 N1, taken as generated"; INPUT-MIXED added with precedence; INPUT decided by the dependency walk against the set I |
| lone-word wording false for the singlet | A7 | reworded; `lone_word_not_afc` and `singlet_sums` proved |
| G2 not a defined procedure; frozen namespace | A8 | G2 is a scratch copy of AxiomAudit's check with `LEAN_PATH`; frozen file keeps both namespaces; sigcheck compares fully qualified names |
| second instrument neither specified nor blind | A9, B4, C4 | `SECOND_SPEC.md` written, integer-free, sealed by sha256; forbidden paths listed; `opened.log` required; Γ sign and weight convention pinned; WIDE's cost staked (any exact method, one hour) |
| run 2 needs a push | A10, B11, C9 | G1 split into G1-local (gates) and G1-CI (reported); runs 1 to 3 are local; second Node major dropped (only v26.3.0 here), olean rebuild varied instead |
| almost nothing can come out differently | A11, B9, C8 | each rule labelled with its kind; section 10 says the experiment is a proof check and its "met" is not forward evidence; SIGNS-MATTER removed from GROUP and made a G5 instrument check; torus-invariance argument in section 4 |
| per-state `readQ6` is a group share read on a lone state | B1 | M-LONE-READ-FOR-A-JOINT row and section 2 rewritten; `orbit_six_of_96` (proved: 6) and `whole_sum_96` (proved: 96) added as rule ORBIT |
| reader kept or fresh | B6 | frame_sixteen.rs read: one state, read in place, never reset (kept, on the code); what a fresh reader drops written; carried as a condition |
| joint never measured, dropped from means | B7 | "on the product State, never read jointly" added to AFC, PREFIX, CLASS, SUMS and section 14; the joint run named and owed |
| K1's extra generators are pi-shifts | B8 | `parity_beyond_corner_moves_momentum` (12) added; section 4 and Q1 restated |
| node chirality label left out | C1 | K5 `chiL`, joints K1+K5, K3+K5, `commutant_chi` (29), `commutant_parity_chi` (13), `commutant_beat_chi` (17); `smIn` for each |
| G4 covers too little | C6 | sigcheck lists every declaration automatically; Forced.lean and StraightLine.lean pinned by sha256 |
| SM-in for joints not staked | C7 | `sm_in_commutants` extended to every label and joint |
| bars cite sorry statements | C8 | section 4's table gives each dimension's root count |
| wrong citations | C11 | corrects link named from sixteen_forced1.s3 with its graph line; STEELMAN_EVALUATION cited by file line |
| CLASS needs the same 2 readings | C12 | CLASS read on the counts with `af_chiral_iff`, said so |
