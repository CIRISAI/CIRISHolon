# A12: how much of one generation's Spin(10) sixteen the walk forces, and how much is chosen or inherited (SO10-FORCED-1)

DRAFT 1. Not frozen. No one has reviewed it, and no run has been made. Written 2026-12-19 by the forward study of
the task the workflow names A12 (step 3, Stake). GANTT.md:131 gives A12 a different row ("Construct the map from
physical observables ... to RCA observables on `U_RCA`"). The SO(10) question was put to A12 by the research lead
("settle the SO(10) question, that is the GUT lineage I believe we build on"). The tie between this question and
GANTT's A12 row is the research lead's to rule. It is listed in section 13.

The statements are in two Lean files. Neither is imported by the root `lean/CIRISHolon.lean`.

- `lean/CIRISHolon/SO10ForcedDraft.lean` (commit 1084b15e, sha256 `8ee4cc63...a5c8652`). Everything in it is proved
  (no `sorry`). Elaborated again at this step: an olean was written to scratch with `lake env lean -o`, 146 s, exit 0,
  0 errors. `#print axioms` gives `propext`, `Classical.choice` and `Quot.sound` only, for the 10 declarations it
  prints.
- `lean/CIRISHolon/SO10ForcedOwed.lean` (written at this step, sha256 `b2ca79b3...069fa4`). It imports the draft and
  holds what the stake adds. It was elaborated against the draft's scratch olean (`lake env` with the scratch folder
  put first on `LEAN_PATH`): exit 0, 0 errors, 16 warnings that a declaration uses `sorry`. Each of the 16 is a
  theorem this stake owes (section 3). The 6 declarations proved in it print `propext`, `Quot.sound` and (one of
  them) `Classical.choice`. The control `commutant_parity` prints `sorryAx`.

The house rule is "do not run `lake build`" (`CLAUDE.md`, "Building and running"), so both files were checked with
`lake env lean`. CI's Lean job and `Audit/AxiomAudit.lean` do not see either file until the frozen file is imported
by the root.

`python3 -B Audit/prereg_audit.py conformance/unify/SO10_FORCED_STAKE.md`: ADMITTED (run 2026-12-19, section 15).

## WHY THIS WORK, top down

Study's Meta-Goal (numbered one there): "Promote sustainable adaptive coherence enabling diverse sentient beings to
pursue flourishing". Under it is CIRISHolon's mission: "when two walkers meet and separate, how much of their shared
history do we need to predict what happens next?" Under that is Study's study holon-unify: "Does one rule of the
walk give the particles' masses and the strengths of the forces?" The papers study holds paper II's words ("the
uniqueness statement concerns this encoding", papers/II.md:38-46). Under those is the publication milestone M2, the
interacting theory (GANTT.md:15). This task decides how much weight the structural rows (hypercharges, gauge group)
can carry as evidence that the agreement is not chance.

How this part serves the level above: it fixes, theorem by theorem, which part of the sixteen comes from the walk's
own labels and which comes from the Spin(10) code it inherits. Then holon-unify's question, whether one rule of the
walk gives the particles, gets a proved answer for the matter content and not a borrowed one.

## The stake block

```
task: A12
experiment: words.so10.forced
campaign: none yet (the research lead's SO(10) question; tie to GANTT A12 to be ruled)
status: draft 1, not reviewed, not frozen
frozen_at: at freeze
rule.INPUT.quantity: the class of each of the six inputs of section 2 (proved from the walk's definition, kernel read, identification, inherited definition), as the frozen files and the record give it
rule.INPUT.answers: NOT-READ | INPUT-AS-SORTED | INPUT-MORE-PROVED | INPUT-FEWER-PROVED
rule.INPUT.expected: INPUT-AS-SORTED (section 2's table; seen, written from the files)
rule.INPUT.chance: missing: the research lead rules no chances on this lane
rule.AFC.quantity: the set of the 65,536 second-weak-bit assignments whose sixteen words have the four abelian anomaly sums zero and are chiral (SO10ForcedDraft.af_chiral_iff, count_af_chiral)
rule.AFC.answers: NOT-READ | NOT-DECIDED | AFC-NONE | AFC-ONE | AFC-PAIR | AFC-WIDER
rule.AFC.expected: AFC-PAIR (the forced reading and its complement); seen, proved in the draft
rule.AFC.chance: missing: the research lead rules no chances on this lane
rule.TARGET.quantity: after AFC, the tables of the AFC readings compared with smGen, and the planted target's readings
rule.TARGET.answers: NOT-READ | NOT-DECIDED | TARGET-ORIENTED | TARGET-MISS | PLANT-PASSES
rule.TARGET.expected: TARGET-ORIENTED (forced = smGen, complement = its conjugate, plant has 0 readings); seen, proved in the draft
rule.TARGET.chance: missing: the research lead rules no chances on this lane
rule.TABLES.quantity: the number of distinct (4 T3, 12 Y) tables among the 65,536 readings, the number with exactly one reading, the largest number of readings of one table, and table_iff_class_counts
rule.TABLES.answers: NOT-READ | NOT-DECIDED | TABLES-4096 | TABLES-OTHER | TABLES-INJECTIVE
rule.TABLES.expected: TABLES-4096 (4,096; 256; 81); seen, computed outside Lean
rule.TABLES.chance: missing: the research lead rules no chances on this lane
rule.IDENT.quantity: for each of the 96 identifications of Forced.Ident, the number of generation readings and of AFC readings of the second weak bit (SO10ForcedOwed.ident_uniform)
rule.IDENT.answers: NOT-READ | NOT-DECIDED | IDENT-UNIFORM | IDENT-VARIES
rule.IDENT.expected: IDENT-UNIFORM (1 and 2 for every one of the 96); seen, computed outside Lean
rule.IDENT.chance: missing: the research lead rules no chances on this lane
rule.CLASS.quantity: in each rule class (beat and parity, 16 rules; beat and number of pis, 256; all, 65,536), the counts of generation, anomaly-free, and AFC readings, and of distinct tables
rule.CLASS.answers: NOT-READ | NOT-DECIDED | CLASS-NESTED-PAIR | CLASS-DIFFERS
rule.CLASS.expected: CLASS-NESTED-PAIR (1 generation and the same 2 AFC readings in each class); seen, proved in the draft for the two small classes
rule.CLASS.chance: missing: the research lead rules no chances on this lane
rule.WIDE.quantity: the affine class (all five bits affine in the four state bits, 2^25) and all C(32,16) sixteen-word subsets: generation and AFC counts; no proof speaks of them
rule.WIDE.answers: NOT-READ | WIDE-AS-COMPUTED | WIDE-DIFFERS
rule.WIDE.expected: WIDE-AS-COMPUTED (322,560 and 6 with the walk's charge, 645,120; 2 and 1,592,636); seen
rule.WIDE.chance: missing: the research lead rules no chances on this lane
rule.GROUP.quantity: for each label K1 to K4 and the joints K1+K3, K2+K3, the dimension of the commutant in so(10) on the sixteen and whether it holds su(3)+su(2)+u(1)
rule.GROUP.answers: NOT-READ | NOT-DECIDED | GROUP-AS-PAPER | GROUP-DIFFERS | SIGNS-MATTER
rule.GROUP.expected: GROUP-AS-PAPER (21, 9, 29, 11, 17, 5; the SM algebra in K1's only); written from arithmetic on paper at this step
rule.GROUP.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 lake env lean on the frozen SO10Forced.lean here; run 2 CI's Lean job on the pushed commit with the root importing the file (a push is the research lead's word); run 3 the second instrument, forward and reversed state order, under two Node majors
rerun: (from lean/) lake env lean CIRISHolon/SO10Forced.lean; lake env lean Audit/AxiomAudit.lean; (from the repository root) node conformance/unify/so10_forced_runs/sigcheck.mjs; node conformance/unify/so10_forced_runs/second.mjs; python3 -B Audit/prereg_audit.py conformance/unify/SO10_FORCED_STAKE.md
cost: the draft elaborates in 146 s here; the owed file with its sorry in 2.3 s; the owed proofs are to go by structure, not by a 65,536-fold decide (section 9); no run is staked past one hour, and a proof route that needs one returns to the research lead
```

## 1. The question

How much of one generation's Spin(10) sixteen does the walk FORCE, and how much is chosen or inherited? The claim
tested is the record's own: "the reading is forced by the walk ... nothing in the sixteen is read off the charges"
(SIXTEEN-FORCED-1; `STEELMAN.md:374-394`; `CLAUDE.md` step 6).

The lineage is credited in every line below. The five-bit code is Baez and Huerta's. The spinor construction is
Wilczek and Zee's. SO(10) is Georgi's and Fritzsch and Minkowski's. Uniqueness of the hypercharges given the
multiplets and the anomalies is Geng and Marshak's and Minahan, Ramond and Warner's (charges1.s9). None of these
sources was opened at this step. The literature check is owed (section 13).

Four parts, as the task asks:

1. **The input.** What the walk gives with no reference to the Standard Model, each input with its class.
2. **The count over all alternatives.** Rule classes stated, with the record's two counts (6 of 96; 1 of 65,536)
   placed inside them. The chance ledger's assumed family is replaced with proved counts.
3. **Code or group.** Which so(10) generators commute with the walk's labels on the sixteen.
4. **Independence from the target.** The reading is characterised without `smGen`. Then it is compared, and a
   planted target must fail.

## 2. The thing studied, and its edges

The thing studied is the set of sixteen words `wordOf s w2` over the sixteen states `s` of `Forced.State`, together
with the operators on their span. Its edges:

| input | where | class |
|---|---|---|
| 16 states = 8 corners x 2 beat sectors | `Forced.State` (Forced.lean:185); `input_states` | a DEFINITION. The 8 Weyl nodes are the 8 corners by GENERATIONS1 N1 (generations1.s2, taken as generated). The 2 sectors come from FRAME-SIXTEEN-1 on the two-sector tick walk. The two were never read on one walk (M-JOINT-NOT-MEASURED, section 11). |
| corner bits | `Forced.stateCorner`, `Forced.corner` | a DEFINITION of a corner momentum |
| corner parity = quasi-energy at the node | `Forced.odd_iff_phase`, `corner_phase`; `NuWeakRead.cornerSign_odd`, `corner_frame` | PROVED from the frame's definition |
| beat bit is the first weak bit; corner bits are the step bits | `Forced.wordOf` (Forced.lean:195) | an IDENTIFICATION |
| the charge `b + |n|/3 - 1` | `SO10ForcedDraft.readQ6`; `Forced.forced_charge` | an IDENTIFICATION. Measured by read moment on FRAME-SIXTEEN-1 S1 (tick walk, one reader) and carried to corner bits by assumption (STEELMAN_EVALUATION rows 381, 390, taken as generated). The `|n|/3` is a group share: `StraightLine.charge_is_read_place` (hypothesis `Phi k ≠ 0`) writes it as the three colours read together. |
| `charge6`, `isospin4`, `hyper12`, `Allowed` | StraightLine.lean:1100-1128 | INHERITED definitions, the Baez-Huerta code. The walk does not appear in them. |
| chirality on the symmetric step | sixteen_forced1/run.txt | a RUN only, no Lean. Not stood on. |

In the spine, "forced" means one thing: given `wordOf` and the inherited definitions, the parity rule solved for the
fifth bit is the walk's quasi-energy. `forcedBit_is_parity_rule` (proved here) shows `forcedBit s = decide (Allowed
(wordOf s true))`. `charge_ignores_w2` (proved) shows `forced_charge` holds for either fifth bit.
`complement_other_parity` (proved) shows the complement gives the other parity. So the sixteen-against-sixteen-bar
choice is the leading `!` of `forcedBit`, an orientation.

Outside the edges:

- the walk's step as an operator on the sixteen with its beat-sector phases (it is not in Lean; section 4 uses
  labels);
- the walk's exact Z_2^6 group of generations1 (its pi-shifts permute corners, so they need the Clifford signs; not
  staked);
- E8 and non-regular embeddings (group1's scope);
- any kernel read.

## 3. The intended statements

`SO10ForcedDraft.lean` is proved and stands as it is. The frozen file `lean/CIRISHolon/SO10Forced.lean` is the draft
followed by the owed file, with every `sorry` replaced. Gate G4 compares every statement and every definition body
with these two files, token for token.

**PROVED (draft, 1084b15e).** These are stood on as proved. Each was elaborated here.

- `count_gen = 1`, `count_af = 1602`, `count_af_chiral = 2`.
- `af_chiral_iff`: AFC iff `bs = fA ∨ bs = cA`. No target enters.
- `compare_target`, `plant_no_reading`, `plant_fails`.
- `be_counts`, `be_tables_distinct`, `bn_counts`, `bn_tables_distinct`, `tables_not_injective`.
- `weyl_count_and_keeps` (W(D5) has 1,920 elements and keeps the sixteen).
- `walk_compatible_six`, `charge_preserving_six`, `ty_preserving_six` (6 of 1,920).
- `lone_word_hypercharge`.

**PROVED (owed file, this step).** `forcedBit_is_parity_rule`, `charge_ignores_w2`, `complement_other_parity`,
`identWord_one`, `identCnt_one`, `parityL_is_quasi_energy` (label K1 is the frame's sign at the node, from
`odd_iff_phase`).

**OWED (stated with `sorry` in SO10ForcedOwed.lean).** Each is to be reported after the freeze as PROVED AS STATED,
PROVED WITH AN ADDED HYPOTHESIS (the kind named: a restriction of the class, a different count, a sign convention),
REFUTED (the counterexample proved in Lean: a reading, a table or a root that breaks the statement), or NOT DECIDED.

```lean
theorem tables_4096 : tables.dedup.length = 4096
theorem single_256 : (tables.dedup.filter fun c => tables.count c = 1).length = 256
theorem max_mult_81 : (∀ c ∈ tables, tables.count c ≤ 81) ∧ ∃ c ∈ tables, tables.count c = 81
theorem table_iff_class_counts (bs bs' : List Bool) (hl : bs.length = 16) (hl' : bs'.length = 16) :
    (accOf sts bs).cen = (accOf sts bs').cen ↔
      ∀ (b : Bool) (k : ℕ), k ≤ 3 → classOnes bs b k = classOnes bs' b k
theorem ident_uniform : ∀ x : Ident,
    identCnt x isGen sts Acc.zero = 1 ∧ identCnt x isAFC sts Acc.zero = 2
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
theorem sm_in_commutants :
    smIn parityL = true ∧ smIn cornerL = false ∧ smIn beatL = false ∧ smIn labelsL = false
```

**What the statements must NOT assume.**

- No staked signature takes `smGen`, `Forced.target`, `plant` or a table as a hypothesis, apart from `compare_target`
  and the plant theorems. These come after the characterisation (G6).
- No signature assumes a symmetry of the sixteen, a group action, or a charge formula other than the inherited three.
- The labels K1 to K4 are functions of the corner bits and the beat bit only. `smRoot` enters only in `smIn`.
- The hypotheses the experiment CONSTRUCTS: the list length `bs.length = 16` (every assignment of 16 bits is built by
  `assigns`), and `r.valid` (the root list is built by `Root.valid`).
- The hypotheses it does NOT construct, carried as conditions: `wordOf` (an identification); the inherited
  definitions; `Phi k ≠ 0` of `charge_is_read_place` (cited for where the reader is, not used by any staked statement).

## 4. Code or group: what is computed, and what the reduction leaves out

The words' five bits are the signs of the five Cartan weights of the Spin(10) spinor. A root `s_i e_i + s_j e_j`
(40 of them) acts by flipping bits `i` and `j` where that gives a weight. An operator commutes with EVERY operator
diagonal in a label `L` exactly when each of its nonzero entries joins two words of equal `L`. That is a statement
about the support of the root operators, and the Clifford signs do not enter it. The commutant in so(10) of the
algebra of `L`-diagonal operators is therefore the 5 Cartan generators plus the roots that keep `L` along every move
(`commutantDim`). G5's second instrument builds the signed gamma matrices and checks this reduction. If the signed
commutant differs, the answer is SIGNS-MATTER.

The labels, each with its standing:

| label | what | standing | paper count (this step, before any proof) |
|---|---|---|---|
| K1 `parityL` | the corner parity, the frame's sign at the node | PROVED walk-derived (`parityL_is_quasi_energy`) | 21: so(6)+so(4), the Pati-Salam algebra; it holds the SM roots |
| K2 `cornerL` | the corner bits, the characters of lattice translations at the node momenta | that the 16 states sit at the corner momenta is GENERATIONS1's (taken as generated) | 9: the Cartan and the 4 weak-plane roots; colour fails |
| K3 `beatL` | the beat bit | whether the step separates the two sectors is OPEN (frame_sixteen1.s1: the sectors at offset 1 coincide, taken as generated) | 29: so(8)+u(1); the weak isospin root fails |
| K4 `labelsL` | the beat bit and the number of pis | the labels of `walk_compatible_six` | 11: su(3) and the Cartan; weak isospin fails |
| K1+K3 | | | 17 |
| K2+K3 | | | 5, the Cartan alone |

What the answer would mean, written before any proof:

- **The node frame alone (K1).** If it is the walk's whole operator on the sixteen, the walk is compatible with
  Pati-Salam and therefore with the SM algebra.
- **The translations (K2).** They break colour on the sixteen: the three colour states sit at different momenta.
- **The beat label (K3).** If the step tells the two sectors apart, it breaks weak isospin, which mixes them.
- **The record's statement.** "Code or group" therefore turns on which labels the walk's step carries. That is an
  open question of the walk (section 13), not one these theorems settle.

The discrete part is proved already: of W(D5)'s 1,920 elements, 6 keep the walk's labels (`walk_compatible_six`).

## 5. How each rule is read

Every rule is read EXACT on proved or refuted statements, and on integers from the second instrument. The order is
NOT-READ first (a gate of section 7 red), then NOT-DECIDED, then the rest. Exactly one answer comes true per rule.

- **INPUT.** INPUT-MORE-PROVED if the frozen files prove `wordOf`, the node = corner identity or `readQ6` from the
  walk's definitions. INPUT-FEWER-PROVED if G4 or a reviewer finds a "PROVED" row of section 2 resting on an
  identification. Otherwise INPUT-AS-SORTED.
- **AFC.** AFC-NONE if 0 readings. AFC-ONE if exactly `fA`. AFC-PAIR if exactly `{fA, cA}`. AFC-WIDER if more. It
  is proved in the draft, so the only live branch is NOT-READ, through a red gate.
- **TARGET.** TARGET-MISS if `qnList fA ≠ smGen`. PLANT-PASSES if `plant` has a reading. Otherwise TARGET-ORIENTED.
- **TABLES.** TABLES-INJECTIVE if the count is 65,536. That cannot fire, given `tables_not_injective`, and it is
  listed so the list is whole. TABLES-OTHER if any of 4,096, 256 or 81 is refuted, with the proved value reported.
  Otherwise TABLES-4096.
- **IDENT.** IDENT-VARIES if some identification gives other counts (the counterexample proved). Otherwise
  IDENT-UNIFORM.
- **CLASS.** CLASS-DIFFERS if, in some class, the AFC readings are not exactly the forced pair, or the generation
  count is not 1. Otherwise CLASS-NESTED-PAIR.
- **WIDE.** Read on the second instrument and on the scratch C programs together (no proof speaks).
  WIDE-AS-COMPUTED if both give exactly the 6 integers. WIDE-DIFFERS otherwise, with both sets reported.
- **GROUP.** SIGNS-MATTER if G5's signed commutant differs from `commutantDim` for some label. GROUP-DIFFERS if a
  `commutant_*` or `sm_in_commutants` statement is refuted (the proved values reported). Otherwise GROUP-AS-PAPER.

**What replaces the chance ledger's assumption** (`CHANCE_LEDGER.md:79-81`, not stood on, section 13). The ledger
weighed the hypercharge row at 16 of 65,536 on a family of 16 rules it chose. This stake reports the proved counts
and no weight:

- 1 generation reading among 16 rules (beat and parity), among 256 (beat and number of pis), and among 65,536;
- 2 AFC readings in each of the three;
- 16, 256 and 4,096 distinct tables (`be_tables_distinct`, `bn_tables_distinct`, `tables_4096`);
- every identification uniform (`ident_uniform`).

Which population the weight uses is the research lead's ruling (M-POPULATION-CHOICE).

## 6. Questions for the research lead (not decided here)

- **Q1.** Which labels does the walk's step carry on the sixteen: K1 alone, K1 with K3, or K2? This decides between
  "Pati-Salam-compatible" and "code only". A Lean statement of the step on `Forced.State` is owed for it.
- **Q2.** The tie of this question to GANTT's A12 row, or to B17a, where the tool ties the SO(10) claims.

## 7. Gates, each with its planted fault

A red gate means no rule is read. Each plant names where it is nonzero, and the outcome that counts as the plant
failing.

- **G1 BUILD.** The frozen `SO10Forced.lean` elaborates with 0 errors and 0 `sorry` here (run 1), and on CI with the
  root importing it (run 2). Plant P-G1: the stake draft `SO10ForcedOwed.lean`, nonzero in the `sorry` count (16,
  seen). The plant fails if G1 reports 0 on it.
- **G2 AXIOM.** `Audit/AxiomAudit.lean` pins every theorem of section 3 to `propext`, `Classical.choice` and
  `Quot.sound`. Plant P-G2: `commutant_parity` in the stake draft, nonzero in `sorryAx` (seen). The plant fails if
  the audit run on the draft shows no `sorryAx`.
- **G3 PLANTS.** Each false variant is one file in `conformance/unify/so10_forced_runs/plants/`. It must give a Lean
  error. A plant fails if its file elaborates with 0 errors.

  | plant | false claim | nonzero in |
  |---|---|---|
  | P1 | `count_af_chiral = 3` | 2 against 3 |
  | P2 | `af_chiral_iff` with `bs = fA` alone | `cA` is AFC |
  | P3 | `plant_no_reading` with `smGen` in place of `plant` | `fA` reads `smGen` |
  | P4 | `commutant_parity = 45` | 24 roots cross colour and weak |
  | P5 | `tables_4096` with `= 65536` (the ledger's line 79) | `tables_not_injective` |
  | P6 | `smIn cornerL = true` | a colour root moves the corner |

- **G4 SIGNATURE AND BODY.** `so10_forced_runs/sigcheck.mjs` compares the frozen file with the two draft files at
  the frozen commit, token for token. It covers every statement of section 3 and the bodies of `Acc`, `contrib`,
  `accOf`, `assigns`, `cnt`, `isAF`, `isChiral`, `beRule`, `bnRule`, `tables`, `classOnes`, `identWord`, `identCnt`,
  `bit`, `Root.move`, `okMove`, `compat`, `commutantDim`, `parityL`, `cornerL`, `beatL`, `labelsL`, `smRoot`, `smIn`.
  Gate condition: 0 differences, apart from proofs that replace a `sorry`. Plant P-G4: `parityL` with the body of
  `cornerL`. sigcheck must report 1 difference or more. The plant fails if it reports 0.
- **G5 SECOND INSTRUMENT.** `so10_forced_runs/second.mjs`, Node with BigInt. It is written by an agent that has not
  seen either Lean file, from sections 2, 4 and 5's headers only. It:
  - enumerates the 65,536 readings, their tables, class counts and AFC set;
  - covers the 96 identifications;
  - builds the 10 signed 32x32 gamma matrices, the 45 generators `[Γ_a, Γ_b]/4` restricted to the even sixteen, and
    the commutant of each label's diagonal algebra, with the dimension computed by exact rational rank.

  Controls, each expected to give exactly 0: (c1) the commutator of each Cartan generator with each label's diagonal;
  (c2) `[Γ_a, Γ_b]` restricted to the sixteen leaves no odd-parity component. Expected nonzero: the commutator of a
  colour root with K2's diagonal. The gate is EXACT agreement with every integer of sections 3 to 5. Plant P-G5: the
  instrument with the parity rule dropped (all 32 words), nonzero in the AFC count and the tables. The plant fails if
  G5 passes with it.
- **G6 NOT-THE-TARGET.** `sigcheck.mjs` lists every hypothesis of every staked statement and refuses any that
  mentions `smGen`, `target`, `plant` or `qnList`, outside `compare_target`, `plant_no_reading` and `plant_fails`.
  Plant P-G6: a variant of `af_chiral_iff` with the added hypothesis `(qnList bs : Multiset (ℤ × ℤ)) = smGen`, which
  must be refused (1 refusal). The plant fails if 0 are refused.

## 8. The second instrument, made separately

Section 7, G5. It shares no code with Lean and no code with the scratch C programs (big.c, subsets.c, tabs.py,
count.py, d5.py, copied to `study/forward/words.so10.forced/enum/`). Its author gets no integer from this stake. It
is the only instrument with Clifford signs.

## 9. Runs, surprises, cost

Three runs, as in the block. A proof check is deterministic, so what is varied is the machine, the cache and, for the
instrument, the state order and the Node major. If two runs differ in any answer, that is itself a finding and stops
the read.

Surprises large enough to return to the research lead before anything is built on them:

- SIGNS-MATTER;
- GROUP-DIFFERS;
- IDENT-VARIES;
- TABLES-OTHER;
- any planted target with a reading;
- G5 differing from Lean on any integer.

Cost. The draft elaborates in 146 s and the owed file in 2.3 s with its `sorry`. Two proof routes are staked:

- **`tables_4096`, `single_256` and `max_mult_81`** through `table_iff_class_counts`, the class-count structure. A
  direct `decide` over `dedup` of 65,536 censuses is quadratic and is not staked.
- **`ident_uniform`** by reindexing the states, not by a 96-fold `decide`.

The commutant statements are a `decide` over 1,600 root-word pairs. If any route needs more than one hour of
machine, it returns to the research lead.

Tasks, not durations:

1. the review of this draft;
2. the freeze;
3. prove the 16 owed statements;
4. write P1 to P6 and P-G4 to P-G6;
5. write `sigcheck.mjs`;
6. have `second.mjs` written separately;
7. push, on the research lead's word;
8. read the gates;
9. read the rules.

## 10. Seen when this was written

Everything below was in view before any freeze. Every comparison it bears on is sealed `after`.

- AFC, TARGET and CLASS (two small classes) are PROVED in the draft. Their answers are seen, not predicted
  (M-RETRODICTION-AS-PREDICTION).
- TABLES, IDENT and WIDE were computed by the scratch programs at step 1 and rerun at step 2: 21 of 21 figures
  reproduce (`study/forward/words.so10.forced/SOUNDNESS.tsv`). Seen.
- GROUP's integers were counted on paper at this step, from the root list and the labels, before any Lean proof or
  matrix. They are the author's arithmetic, not a measurement.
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
| M-LONE-READ-FOR-A-JOINT (:96) | before the freeze, show one thing alone can hold the quantity, or stake the set | by weighing a single word's charge or `(T3, Y)` as evidence of the generation, or by asking which state "is" a quark | Every rule is staked on the SET of sixteen words (AFC, TABLES, CLASS, IDENT) or on operators on its span (GROUP). One word alone cannot hold anomaly freedom: `lone_word_hypercharge` proves that only the singlet has `Y = 0`. One state holds its beat bit, its corner and its `(4T3, 12Y)` pair. The closed colour triple holds the third (`Forced.corner_thirds` against `corner_alone_all`). The sixteen together hold the vanishing sums (`charge_sums_vanish`) and the orientation (`compare_target`). Spine no-gos checked: no external schedule is searched (`frame_boundary_schedule_one_class`), and no mixing or CP claim is made (`stationary_mixing_requires_distinct_reductions`, `rank_one_no_CP`, `heavyDoublet_comm_det`). Gate G6 and plant P3. |
| M-READER-LEFT-OUT (:97) | name the reader, kept or fresh; for a theorem, where it is in the statement | by staking `6 of 96` as the walk's choice while the charge that selects it was read by an unnamed reader on another walk | The reader does not enter any staked statement: they are about labels and words, and no read operation appears (G4 lists every body). It enters in one place, the identification `readQ6`. That charge was read by read moment on FRAME-SIXTEEN-1's tick walk by one reader, and the record does not say whether it was kept or fresh. So `colour_bits_six_of_96` is reported as conditional on that identification (rule INPUT), not as the walk's choice. Where the reader sits in the spine: `charge_is_read_place` (hypothesis `Phi k ≠ 0`), the three colours read together; `ReadStack.kept_three_thirds` against `fresh_three_thirds`. What is dropped with a fresh reader is not at stake here. |
| M-JOINT-NOT-MEASURED (:98) | take three reads with the setting changed and measure the joint, or say nobody did | by taking `Forced.State` (8 nodes x 2 sectors) as the walk's states | The joint object of the theorems is the sixteen-word set and its operator algebra. The theorems speak of it (AFC, GROUP). The JOINT of the two factors, node and beat sector read on one walk in one run, has never been measured (STEELMAN_EVALUATION row 594, taken as generated). It is listed in section 13 as not claimed, and rule INPUT classes the product a definition. GROUP is staked for every label set separately and jointly (K1+K3, K2+K3), so no answer leans on one label read alone. |
| M-CONTROL-CANNOT-FAIL (:73) | a control that cannot fail tests nothing | by staking "1 of 65,536" again: it holds for every target with distinct tables, and for every identification | "1 of 65,536" is not staked as a finding. AFC is staked with no target, and IDENT shows the count is the same for all 96. P1 to P6 and P-G1 to P-G6 each state the outcome in which they fail. |
| M-POPULATION-CHOICE (:34) | declare the population and prove its count | by weighing 16 of 65,536 on a chosen family | Section 5 reports proved counts in three declared classes, and tables as well as readings. No weight is staked; the choice of population is the research lead's. |
| M-TAG-AS-PROPERTY, M-LABEL-WITHOUT-MECHANISM (:31, :82) | a label carried over is not a property computed | `readQ6` written on corner bits and called the walk's charge | INPUT classes it an identification. GROUP uses only labels whose standing is stated in section 4's table. |
| M-REDISCOVERY-UNCREDITED (:74) | credit the convergence | the code reported as the walk's | Section 1's credits. That K1's commutant is Pati-Salam is standard Lie theory (the centraliser of an element of the Spin(10) torus); the literature is not opened, and that check is owed. |
| M-SPINE-UNREAD (:94) | do not test what the spine proves | by re-staking `forced_iff`, `reading_forced`, `colour_bits_six_of_96` | They are cited as proved and not staked. Every rule reads something the spine does not yet state, or a proved draft statement read once at the freeze. |
| M-RETRODICTION-AS-PREDICTION, M-SOLVED-THEN-PREDICTED | a forecast made with the result in view is not a prediction | — | Section 10 marks every answer seen, and GROUP as paper arithmetic. |
| M-BOUND-HYPOTHESIS-UNMET | citing a theorem is not meeting its hypotheses | `charge_is_read_place`'s `Phi k ≠ 0` | Section 3 lists what is constructed and what is carried. |
| M-WORD-NAMES-THE-WRONG-QUANTITY, M-ABSENCE-CLAIMED-OF-A-STRUCTURE | "forced" read as "out of the walk alone"; "no input" said of a code | — | Section 2's last paragraph says what "forced" means in the spine. The inherited definitions are named as inherited. |
| M-INSTRUMENT-NOT-THE-STATEMENT | the instrument is not the statement | the C programs' counts reported as theorems | WIDE says no proof speaks. TABLES and IDENT wait on Lean. |
| M-PLANT-OBS, M-PLANT-SECTOR, M-VACUOUS-SUCCESS | a plant must be nonzero where its gate reads | — | Every plant in section 7 names what it is nonzero in. `commutant_corner_beat = 5` is staked as a value that can be read, not as "nothing commutes". |
| M-REGIME | every number carries its regime | — | Every count carries its class (16, 256, 65,536, 96 x 65,536, 2^25, C(32,16)) and its fixed parts (`wordOf`, the inherited definitions). |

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
`CIRISHolon.SO10ForcedDraft.lone_word_hypercharge`, `CIRISHolon.SO10ForcedOwed.commutant_parity`.

## 12. Taken as generated, for the strengthening pass (and what is stood on)

Stood on as proved (built here; the soundness table `study/forward/words.so10.forced/SOUNDNESS.tsv` gives build and
axioms): Forced.lean, StraightLine.lean 1100-1181 and 1637, NuWeakRead.lean 263-277, SO10ForcedDraft.lean at
1084b15e. Each carries its limit as a condition here: `wordOf` and `State` are identifications or definitions, and
the charge formulas are inherited.

Taken as generated, not re-checked, each with its limit:

- generations1.s2 (8 nodes at the corners; chi = n2), s3, s4, s4_2.
- frame_sixteen1.s1, the read-moment charge. One reader, on the tick walk. Its stake came 54 s before its report.
- sixteen_forced1.s1 to s3, a derivation with an exact run and no stake.
- group1.s1, s6. The list of 132 is hand-made; s6 says the walk forces only a U(1) connection.
- charges1.s4, s9. A multiplet-level count; the credits.
- STEELMAN_EVALUATION.md rows 381, 387, 390, 594 to 600.
- papers/II.md:38-46 and STEELMAN.md:374-394, the credit lines.
- The scratch enumerations (unreviewed code, no rule sealed), as background for TABLES, IDENT and WIDE.

Searches scoped: `lean/CIRISHolon` at the worktree's HEAD 514f5a0e, the forward store, the harvest at fd430a56. In
those trees no theorem gives an action of so(10), su(5), Pati-Salam or the SM on the sixteen, and none gives the
walk's step on `Forced.State`.

## 13. Not claimed

- Not claimed: that the walk's step carries K1 alone, K2 or K3. That is Q1. GROUP gives the commutant for each and
  does not choose.
- Not claimed: that the sixteen is "derived from the walk's dynamics". The code (the parity rule, the charge
  formulas) is inherited. The walk is proved to supply one thing: that the parity the code needs is its quasi-energy
  at the node.
- Not claimed: that the 8 nodes and 2 beat sectors were read together on one walk. They never were.
- Not claimed: the chirality form on the symmetric step (run only).
- Not claimed: that `b + |n|/3 - 1` is the walk's conserved charge on the sixteen (B17a's current, owed).
- Not claimed: the continuous action of the walk's exact Z_2^6 group (needs the signed construction on permuted
  corners).
- Not claimed: E8, non-regular embeddings, or that the 4 of 132 is the walk's selection. `link_gauge_group` joins the
  search to the walk by `card = 16` only.
- Not claimed: the literature checks (the parity-fixed five-bit code as the weight code of the Spin(10) spinor; K1's
  commutant as Pati-Salam; anomaly cancellation in the 16). Owed.
- Not claimed: that CI has checked anything.

- Not stood on: `CHANCE_LEDGER.md:79-81` (hypercharge weight 16/65,536), standing "unsound": its premise "each
  assignment gives a different table" is contradicted by `tables_not_injective`.
- Not stood on: `conformance.omega.held_charge1.s2_2`, standing "disputed" (its comparison is on a disputed list).
- Not stood on: the corrects link `frame_sixteen1.s5 | sixteen_forced1.s1`, standing "disputed", waiting for a person.
- Not stood on: `conformance/review_ledger/sources/SIXTEEN_FORCED1_REVIEW.md`, standing "not a Study record". Its M1
  is answered by rule AFC and IDENT, not assumed.
- Not stood on: `harvest.unify.three_families1.ls2`, standing "unchecked" (its ground's digest is not in files.jsonl).
- Not stood on: `conformance.omega.held_charge1.s3_2` and `s2` (rules missed). They bear on other legs of A12 and not
  on the sixteen.
- Not stood on: the lean/pay-owed branch, standing "CI not passed, not merged".

## 14. What each outcome gives the tasks after

| outcome | B17a (the forced sixteen's current) | B7a / F10a (gauge group row) | the chance ledger | paper II |
|---|---|---|---|---|
| AFC-PAIR, TARGET-ORIENTED, IDENT-UNIFORM, TABLES-4096 | the fifth bit is target-free; colour and beat stay identifications that B17a's current must pay | unchanged | the hypercharge row is re-weighed on a declared population by the research lead | "1 of 65,536" is restated as "the anomaly-free chiral readings are the forced one and its conjugate" |
| GROUP-AS-PAPER | the label set of the step decides Pati-Salam against code (Q1) | "derived" for the group stays the standard filter plus 16, unless Q1 lands on K1 | GG's weight rests on Q1 | the code-or-group sentence written from section 4 |
| SIGNS-MATTER or GROUP-DIFFERS | returns to the research lead | returns | returns | returns |
| IDENT-VARIES or TABLES-OTHER | the proved values replace section 5's | — | re-based on the proved values | the counts restated |

## 15. The audit

`python3 -B Audit/prereg_audit.py conformance/unify/SO10_FORCED_STAKE.md`, run 2026-12-19 on this text: ADMITTED.
