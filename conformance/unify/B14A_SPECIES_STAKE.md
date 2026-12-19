# B14a: the species set S, its membership, its extension and its plug into B16a

DRAFT 1, written 2026-12-19 by the forward study of GANTT task B14a (task clock 02:00 -0600; the shell clock read
2026-12-18 near midnight CST when this was written; the two are not reconciled here). Not frozen. No person has
reviewed it. Nothing is run. It changes nothing frozen and moves no GANTT row. This is a stake for Lean statements
and one record check, not for a kernel read: the instrument is the proof checker, plus one script over the Study
records for the membership rule. B14a needs nothing first (GANTT.md:163).

Two Lean files exist before this stake, both drafts no person has reviewed:

- `lean/CIRISHolon/SpeciesDraft.lean` (committed 34d65b46, one theorem added by this stake, `charged_alone_not_cone`,
  :125). NOT imported by the root. Built here alone from `lean/` with `lake env lean CIRISHolon/SpeciesDraft.lean`:
  exit 0, no `sorry`, `#print axioms` on five theorems gives `propext`, `Classical.choice`, `Quot.sound` only.
- The PLUG signatures, `SpeciesPlugDraft.lean`, kept in the scratch area of this step (it imports
  `CIRISHolon.ConeQuant`, which is not on this branch). Typechecked from `fwd-base/lean` with `lake env lean`: exit 0,
  two `sorry` warnings, one per proof owed. The proofs are left owed on purpose: writing them is the look rule PLUG
  grades. The run commits the file under `lean/CIRISHolon/SpeciesPlug.lean` with the proofs written.

**How this serves the level above.** B14a fixes what M4's "every relevant species" means: a declared set `S` with
its reader and its membership rule, so that B14 and B16a's frozen CONE-WITHIN state the cone as one claim about the
set against the one shared pair `ZE`, `ZB`. That claim is what holon-unify ("Does one rule of the walk give the
particles' masses and the strengths of the forces?") needs from the cone, and it is the relational ground the
mission's question about shared history asks for.

## The stake block

```
task: B14a
experiment: cone.b14a.species
status: draft 1, not frozen, unreviewed
frozen_at: at freeze
rule.LEAN.quantity: which of four things is true of the thirteen statements of section 3.1 (generation 0, Species.lean) with their signatures as written there: all in the built library with the axiom audit passing; a checked counterexample to one; a statement differing by one named added hypothesis in the library; none of these
rule.LEAN.answers: NOT-DECIDED | REFUTED (the statement and its counterexample named) | PROVED-AS-STATED | PROVED-ADDED (the added hypothesis and its kind named: nonemptiness, finiteness, decidability, other)
rule.LEAN.expected: PROVED-AS-STATED
rule.LEAN.chance: missing: the research lead rules no chances on this lane
rule.EXTEND.quantity: whether the generation-1 example of section 3.2 (Species1 := Species ⊕ Probe, conformance/unify/b14a_runs/SpeciesGen1.lean) builds with its four transport statements while lean/CIRISHolon/Species.lean keeps the same sha256 as at the run's generation-0 commit and every generation-0 signature is unchanged byte for byte (statement_check.mjs)
rule.EXTEND.answers: NOT-DECIDED | EXTEND-FAILS (a transport statement does not build and no form of it differing by one named hypothesis builds) | EXTEND-EDIT (the transports build only after an edit to Species.lean, the edit named) | EXTEND-NO-EDIT
rule.EXTEND.expected: EXTEND-NO-EDIT
rule.EXTEND.chance: missing: the research lead rules no chances on this lane
rule.PLUG.quantity: whether species_cone_within and species_cone_within_uniform (section 3.3) elaborate with proofs that are exactly the terms cone_within D t x ZE ZB eps da ds dc dr he hb ht cross axis symm cyc refl and cone_within_uniform ... F hF, with no instance written by hand and no binder on Species, against ConeQuant.lean in the built library of the run's commit
rule.PLUG.answers: NOT-DECIDED (ConeQuant.lean is not in the built library of the run's commit: the instrument could not answer) | PLUG-FAILS (does not elaborate for a reason other than a missing instance, named) | PLUG-ADDED (elaborates only with a Nonempty or Fintype instance on S supplied: B16a's kind K2) | PLUG-AS-IS
rule.PLUG.expected: PLUG-AS-IS
rule.PLUG.chance: missing: the research lead rules no chances on this lane
rule.MEMBER.quantity: for each member (charged: GANTT.md:159 B5; transverse: GANTT.md:160 B8), whether the Study records at run time (store fields/nature/holon and holon-documents, and study/forward) hold a record that holds under study.py check, is tied to Study task B5 (charged) or B8 (transverse), and states the pole identified with every criterion of its row met (section 4.4); read by member_check.mjs
rule.MEMBER.answers: NOT-READ (a store unreadable or the checker fails on it) | NONE-FILLED | CHARGED-ONLY | TRANSVERSE-ONLY | BOTH-FILLED
rule.MEMBER.expected: NONE-FILLED (what is seen, section 11; no proof speaks of this quantity)
rule.MEMBER.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 CI's Lean job "Object contract (Lean)" on the whole library from its caches, axiom audit included; run 2 this Mac, each file alone with lake env lean from lean/, files in the order Species, SpeciesGen1, SpeciesPlug, plants last; run 3 a second CI run of the same commit on a fresh runner (or the old box on its return), files in reverse order. MEMBER is a pure read of committed records: read in runs 2 and 3 on two checkouts of the same commits, outputs compared byte for byte. A run not made is named and the rules are read from the runs made, marked "n of 3"
rerun: from lean/: export PATH=/Users/macmini/.elan/bin:$PATH; lake env lean CIRISHolon/Species.lean; lake env lean CIRISHolon/SpeciesPlug.lean; lake env lean ../conformance/unify/b14a_runs/SpeciesGen1.lean; for each file in ../conformance/unify/b14a_runs/plants/: lake env lean <file> (each must exit nonzero); from the repository root: node conformance/unify/b14a_runs/statement_check.mjs; node conformance/unify/b14a_runs/member_check.mjs; then CI's job "Object contract (Lean)" of .github/workflows/verify.yml on the commit
cost: writing the files and scripts by estimate under 3 hours, not timed; each Lean check seconds to minutes here (SpeciesDraft 12 s wall); CI's job within its 60-minute cap (.github/workflows/verify.yml:75); member_check minutes; no run over one hour
```

## 0. What is on record, read first

Each item below exists where named. The soundness table `study/forward/cone.b14a.species/SOUNDNESS.tsv` (commit
b067bb0b, 40 items, 345 checks) checked that each exists, its digests, its disputes and, for Lean, its axioms. Each is
taken as generated, not re-checked, and is listed again in section 14.

- **The theorem `S` plugs into on main.** `ContactEndToEnd.cone_iff_cross` (:101): for ANY type `S`, with no
  `Nonempty`, `Fintype` or `DecidableEq`, one pair `ZE ZB` with no index `s`, and seven hypotheses (`he`, `hb`, `ht`,
  `axis`, `symm`, `cyc`, `refl`): `EffectiveCone D (sqrt (ZB/ZE)) ↔ ∀ s, x s * ZE = ZB * t s`. Its consumer
  `contact_end_to_end` (:142) adds `cross` as a hypothesis. `independent_stiffness` (:128): the matter response does
  not select `ZB/ZE`. Same bytes as origin/main; elaborated here, standard axioms.
- **The predicate.** `RelationalEndToEnd.EffectiveCone` (:538): `0 < c` and every `D s` equal to `c² I`, one `c`. Over
  an empty type it holds with nothing to say (shown by `SpeciesDraft.empty_cone_vacuous`, :112).
- **B16a's frozen stake** (`B16A_CONE_THEOREM_STAKE.md`, frozen at 530c4e2b, the same bytes in this tree). Section 6:
  in the TYPES `S` enters only as the range of "for every `s`"; in the CONTENT through B14a. Section 5 item 3:
  `cone_within` carries no `Nonempty` or `Fintype`. Section 13: four obligations on B14a (quoted in section 5 below)
  and the routing of a PROVED-ADDED of kind K2 (`S` nonempty or finite) to B14a (:661). Its pencil J1 to J11 is
  checked by no machine.
- **The draft plan.** GANTT.md:163 (B14a), :159 (B5's criteria for the other member), :160 (B8's), :166 (B13 → B14),
  :168 (B16). A draft no person has reviewed.
- **The audit page's proposal.** `END_TO_END_AUDIT_M4.md:282-322`: `inductive Species | charged | transverse deriving
  DecidableEq, Fintype`; neither pole identified on record (:301-314); a later pole joins as a NEW CONSTRUCTOR, and "a
  new constructor makes every proof by cases over Species ask for the new case" (:320). That last line is why this
  stake does not extend by constructors (section 3.2).
- **The record that bears directly.** `cone.b16a.quantitative.set_or_member` (forward record, open conclusion, from
  B16a draft 2, unchanged at the freeze): the common cone is a statement about the set; with a free pair one member
  holds no common speed, with a pair measured apart one member is already a test; a member defined from the pair has
  an empty cross conjunct; the pair's error moves every `R_s` together; a member at a third of the speed needs
  `eps ≥ 8/9`. Pulled in full; used, not redone.
- **Earlier work of this task.** 29 records in `study/forward/cone.b14a.species/records` (commit 8cdf4aa4; 12 hold, 17
  pending, 0 fail alone; with the b16a folder alongside every statement and link holds), written from SpeciesDraft at
  34d65b46. The probe `SpeciesProbe.lean` in the scratch area (superseded by the draft).
- **The spine's own instance of a set holding what no member holds.** `Forced.corner_alone` (:140) with
  `corner_thirds_seven` (:130): read alone after one frame the three one-π corners hold 1/2, 1/2, 0; only the group
  holds 1/3. Orbit shares, not poles: they give no member of `S`.
- **The reader.** `ReadStack.kept_three_thirds` (:55) against `fresh_three_thirds` (:71); `KeptLeak.kept_fixed` (:135):
  `−4c + 4/(9c) = 0 ↔ c = 1/3`, which the file calls the slow corners' speed. CLAUDE.md ("The read's reader is
  forced"): with one read a frame the seven other corners stay massless at a third of light's speed. These are algebra
  and counts, not pole reads.
- **The members' standing today** (store, measured): `effective_cone2.s2_4`: the nearest candidate for the first
  member, the Q = −1/3 outcome, is NOT-READ at L = 9 and 12 (step stability red). `rca_collective1.s4_2`: the
  transverse probe returns infer no dynamical transverse pole. `rca_gauge_cone1.s1_3`: rule G-GC2 missed, `Z_B` on y
  negative at L = 18, so no measured pair exists today.

**What no proof says.** No statement in `lean/CIRISHolon` (searched at b067bb0b) or in the two harvested CIRISStudy
stores for CIRISHolon or `study/forward` defines "pole identified" as a predicate, and none can hold a kernel read.
No theorem says which poles exist under which reader, or whether the seven slow corners are poles of `G_w` or of the
transverse propagator (M-SCREEN-SCOPE-UNSTATED: a statement about those trees).

## 1. The question

GANTT B14a: define `S` in Lean as the species whose poles are identified (B5's pole and B8's transverse pole), so `S`
is never empty. What is the type `S`; what does membership require (a pole identified, with what evidence); how does
a later species extend it without changing earlier theorems; how does it plug into B16a's frozen statement?

The answer this stake puts up for test, in four lines:

1. **The type.** `Species`, an inductive type with one constructor per pole row GANTT.md:163 names, `Fintype`,
   `Nonempty`, cardinality 2.
2. **Membership.** In the types, by name. In content, a member is FILLED only when its row's criteria are met on
   record (section 4.4), read by the forced reader at a fixed start, with no `x`, `t` or `D` defined from `ZB/ZE`.
   An unfilled member is a named slot: B16 cannot instantiate it, since it has no `D s`, `x s`, `t s` to supply.
3. **Extension.** Never by a new constructor. A later generation is a new type `Species ⊕ P`; `Species.lean` is not
   edited; every earlier theorem stands and transports by restriction; the cone over `Species ⊕ P` is exactly the
   cone over `Species` AND over `P`, against ONE `c`.
4. **The plug.** `S := Species` enters `cone_within` as the range of `∀ s`, with no added binder: no K2.

## 2. The thing studied, and its edges

**The thing is a type and a family of statements over it, in Lean, and one count over the Study records.** The type
`Species` and the statements of section 3 are about real matrices and real scalars indexed by `Species`. Their edges:

- **Membership in the types is not identification.** That `Species.charged` is a term says nothing about a pole of
  `G_w`. The types cannot hold a kernel read. What a member REQUIRES as evidence is rule MEMBER's, a read of the
  records, and no proof speaks of it.
- **The tension in GANTT.md:163.** "The species whose poles are identified" and "never empty" cannot both hold today:
  no record identifies either pole. Two designs were open (section 3.4). Stating the cone over the subtype
  `{s // Identified s}` makes it vacuous today (an empty subtype, `empty_cone_vacuous`), which is M-VACUOUS-SUCCESS
  by construction; it is refused. The stake takes named slots: non-emptiness by construction, identification as a
  separate obligation read by MEMBER. The words "never empty" are met in the types only.
- **The set, not one member.** The content of `S` is that `ZE`, `ZB`, so `c²`, carry no index: the same pair for every
  member. `charged_alone_not_cone` shows one member's exact roundness does not give the set's cone.
- **The reader.** Every member is read by the forced reader (one reader kept across the beat, turned at every hop) at
  a FIXED start, tagged `Species.reader` (:69). The tag is not checked by the types. A different reader is a
  different declaration of `S` (a new generation type), never a constructor added to `Reader`.
- **The pair case.** Declared `pairCase := measuredApart` (:80): the pair is read from the transverse response apart
  from the members (GANTT.md:160, "independent of `Z_B/Z_E`"). A tag, not checked by the types.
- **Left out, with a reason.** `LeftOut.slowCorner (i : Fin 7)` (:84) names the seven corners at a third of light's
  speed on the one-read-a-frame reader; `LeftOut.reason` (:93) gives the reason, which is one of standing (no pole
  identified by B5's criteria), OWED a read or the research lead's ruling. `WithSlowCorners := Species ⊕ LeftOut`
  (:199) is defined, not adopted.
- **What is outside.** No walk, no kernel, no number from a run. No bound on any `D s`. The tolerance `F` of M4 is not
  this stake's (section 7).

## 3. The intended statements

### 3.1 Generation 0 (`lean/CIRISHolon/Species.lean`; rule LEAN)

The run renames `SpeciesDraft.lean` to `Species.lean` in namespace `CIRISHolon.Species`, adds one import line to
`lean/CIRISHolon.lean` and the names below to `lean/Audit/AxiomAudit.lean`, and MOVES the two copies of B16a's
section 3.1 (`crossResidual`, `EffectiveConeWithin`) and the three statements that use them (`within_restrict`,
`within_sum_iff`, `slow_member_eps`) into `SpeciesPlug.lean` (section 3.3), so that `Species.lean` imports only
`CIRISHolon.ContactEndToEnd` and is never edited when ConeQuant lands. No other file is edited.

```lean
inductive Species where
  | charged      -- B5: the pole of G_w(z, K) on the common read's state
  | transverse   -- B8: the gapless pole of the transverse propagator on the same state
  deriving DecidableEq, Fintype
instance : Nonempty Species
inductive Reader where | forcedFixedStart deriving DecidableEq
def Species.reader : Species → Reader
inductive PairCase where | measuredApart | free deriving DecidableEq
def pairCase : PairCase := PairCase.measuredApart
inductive LeftOut where | slowCorner (i : Fin 7) deriving DecidableEq, Fintype
def LeftOut.reason : LeftOut → String
abbrev WithSlowCorners := Species ⊕ LeftOut

-- L1
theorem species_card : Fintype.card Species = 2
-- L2
theorem Species.forall_iff (p : Species → Prop) :
    (∀ s, p s) ↔ p Species.charged ∧ p Species.transverse
-- L3
theorem empty_cone_vacuous (D : Empty → Fin 3 → Fin 3 → ℝ) (c : ℝ) (hc : 0 < c) :
    EffectiveCone D c
-- L4
theorem species_cone_can_fail : ∃ (D : Species → Fin 3 → Fin 3 → ℝ), ¬ EffectiveCone D 1
-- L5
theorem charged_alone_not_cone : ∃ (D : Species → Fin 3 → Fin 3 → ℝ),
    (∀ i j, D Species.charged i j = if i = j then (1:ℝ)^2 else 0) ∧ ¬ EffectiveCone D 1
-- L6
theorem species_cone_iff_cross (D : Species → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k) :
    EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
      (x Species.charged * ZE = ZB * t Species.charged ∧
       x Species.transverse * ZE = ZB * t Species.transverse)
-- L7
theorem cone_restrict {S T : Type*} (ι : S → T) {D : T → Fin 3 → Fin 3 → ℝ} {c : ℝ}
    (h : EffectiveCone D c) : EffectiveCone (fun s => D (ι s)) c
-- L8
theorem cone_sum_iff {S P : Type*} (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ) :
    EffectiveCone D c ↔
      EffectiveCone (fun s => D (Sum.inl s)) c ∧ EffectiveCone (fun p => D (Sum.inr p)) c
-- L9
theorem cross_sum_iff {S P : Type*} (t x : S ⊕ P → ℝ) (ZE ZB : ℝ) :
    (∀ s, x s * ZE = ZB * t s) ↔
      (∀ s, x (Sum.inl s) * ZE = ZB * t (Sum.inl s)) ∧
      (∀ p, x (Sum.inr p) * ZE = ZB * t (Sum.inr p))
-- L10
theorem finite_uniform {S : Type*} [Fintype S] (g : S → ℝ) : ∃ F : ℝ, ∀ s, g s ≤ F
```

Thirteen statements are counted by rule LEAN: L1 to L10 and the three of section 3.3 that move with the copies
(`within_restrict`, `within_sum_iff`, `slow_member_eps`), which are read under LEAN when ConeQuant is absent (on the
copies) and under PLUG's file when it is present. Each has a full proof in the draft (SpeciesDraft.lean:48 to :222).

### 3.2 Generation 1, the example (`conformance/unify/b14a_runs/SpeciesGen1.lean`; rule EXTEND)

A file OUTSIDE the library, so that its placeholder is never read as a species. `Probe` is a one-constructor type
standing for "a pole identified later"; it is not a pole.

```lean
import CIRISHolon.Species
inductive Probe where | p deriving DecidableEq, Fintype
abbrev Species1 := CIRISHolon.Species.Species ⊕ Probe
-- E1: the set claim over generation 1 gives generation 0's, unchanged
theorem gen1_to_gen0 {D : Species1 → Fin 3 → Fin 3 → ℝ} {c : ℝ} (h : EffectiveCone D c) :
    EffectiveCone (fun s => D (Sum.inl s)) c
-- E2: generation 1's cone is exactly generation 0's AND the new pole's, against ONE c
theorem gen1_iff (D : Species1 → Fin 3 → Fin 3 → ℝ) (c : ℝ) :
    EffectiveCone D c ↔ EffectiveCone (fun s => D (Sum.inl s)) c ∧ EffectiveCone (fun p => D (Sum.inr p)) c
-- E3: cone_iff_cross at Species1 is three cross equations against the SAME ZE, ZB
--     (the seven binders of L6, over Species1; right side: the two of L6 and x (inr .p) * ZE = ZB * t (inr .p))
-- E4: card Species1 = 3
```

The no-edit test is EXTEND's: `Species.lean`'s sha256 at the commit carrying SpeciesGen1 equals its sha256 at the
generation-0 commit, and `statement_check.mjs` finds every L1 to L10 signature unchanged.

### 3.3 The plug (`lean/CIRISHolon/SpeciesPlug.lean`; rule PLUG)

Imports `CIRISHolon.Species` and `CIRISHolon.ConeQuant`. The signatures below typecheck now against fwd-base's built
library at 11ef6b31 (with `Species` restated in the scratch file), proofs owed:

```lean
theorem species_cone_within (D : Species → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species → ℝ) (ZE ZB : ℝ) (eps da ds dc dr : Species → ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)
    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)
    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)
    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤
      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE))
      (fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s))
theorem species_cone_within_uniform -- the same binders, then (F : ℝ)
    (hF : ∀ s, coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s) ≤ F) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE)) (fun _ => F)
-- moved from Species.lean, now on ConeQuant's own definitions (the copies deleted):
theorem within_restrict {S T : Type*} (ι : S → T) {D : T → Fin 3 → Fin 3 → ℝ} {c : ℝ}
    {f : T → ℝ} (h : EffectiveConeWithin D c f) :
    EffectiveConeWithin (fun s => D (ι s)) c (fun s => f (ι s))
theorem within_sum_iff {S P : Type*} (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ) (f : S ⊕ P → ℝ) :
    EffectiveConeWithin D c f ↔
      EffectiveConeWithin (fun s => D (Sum.inl s)) c (fun s => f (Sum.inl s)) ∧
      EffectiveConeWithin (fun p => D (Sum.inr p)) c (fun p => f (Sum.inr p))
theorem slow_member_eps (x t ZE ZB eps : ℝ) (he : 0 < ZE) (hb : 0 < ZB) (ht : 0 < t)
    (h : x / t = ZB / ZE / 9) (hc : |crossResidual x t ZE ZB| ≤ eps) : 8 / 9 ≤ eps
```

If ConeQuant.lean is not in the built library of the run's commit, PLUG reads NOT-DECIDED, and the last three are
read under LEAN on the copies, in a separate file `SpeciesCopies.lean` (never in `Species.lean`), deleted when
ConeQuant lands.

### 3.4 Candidates where a choice was open (decided here, before any look)

| choice | candidates | taken, and why |
|---|---|---|
| what `S` is | (a) an inductive of named rows; (b) the subtype `{s // Identified s}` of a predicate owed by B5, B8; (c) a structure of pole certificates; (d) no type, theorems over any `S` with a membership witness | (a), with identification read apart by MEMBER. (b) is empty today and the cone over it vacuous (M-VACUOUS-SUCCESS). (c) needs the certificate's fields, which are B5's and B8's to define and cannot hold a kernel read. (d) is what `cone_iff_cross` already is; it fixes nothing. |
| how a pole joins | (a) a new constructor (the audit's :320); (b) a new type `S ⊕ P` | (b): (a) edits `Species.lean` and every proof by cases over it; plant G3 shows that (a) breaks L2. |
| where the reader, pair case and left-out poles sit | in the types (indexed families) or as tags | tags, said plainly unchecked by the types: the types cannot check a reader. |

## 4. The rules

Each rule's answers are exhaustive and exclusive, and each is reachable (section 8 names, for each gate, the fault
that would make an answer unreachable). Gates run first; a red gate means no rule is read and the result says which.

### 4.1 LEAN

Reads the thirteen statements. PROVED-AS-STATED: every one is in the built library at the run's commit with the
signature of section 3.1 (statement_check: 0 differences), no `sorry`, and the axiom audit lists only `propext`,
`Classical.choice`, `Quot.sound` for each. PROVED-ADDED: one differs from its staked form by exactly one added
hypothesis and builds, the kind named. REFUTED: a checked counterexample to a staked form is in a built file. Else
NOT-DECIDED. A failure of the instrument (the toolchain or Mathlib pin not answering) is NOT-DECIDED.

### 4.2 EXTEND

EXTEND-NO-EDIT: E1 to E4 build in `SpeciesGen1.lean`, `Species.lean` keeps its sha256, statement_check reports 0
differences on L1 to L10. EXTEND-EDIT: E1 to E4 build only after `Species.lean` is changed. EXTEND-FAILS: E1 to E4 do
not build and no form differing by one named hypothesis does. Else NOT-DECIDED.

### 4.3 PLUG

As in the block. The proof text is fixed beforehand (the two terms of the block), so that an instance supplied by
hand or a tactic that finds one cannot pass as PLUG-AS-IS. PLUG-ADDED is read when the fixed term fails with a
missing-instance error on `Species` and a term with `(inst := ...)` or an added binder builds.

### 4.4 MEMBER

The criteria of each row, as written in GANTT.md (the run reads them at the frozen commit, not from this text):

- charged member, B5 (GANTT.md:159): a full-zone search on the common read's state; isolated; nonzero residue with its
  bound; stable projector overlap on L = 6 to 24; spin from the projector under rotations; statistics from exchange.
  Six criteria.
- transverse member, B8 (GANTT.md:160): a full-zone search on the same state; gapless; residue; damping; projector
  overlap; independent of `Z_B/Z_E`. Six criteria.

`member_check.mjs` lists every record that holds under `study.py check` (store and forward, merged as the checker
reads them) and has a `use` record tying it to Study task B5 or B8 with role premise or test. For each such record it
looks for the criterion phrases of section 4.4 (the phrase list is committed with the script before the run, one line
per criterion, written from GANTT.md alone) in the record's statement and `when`. A member is FILLED when one record
carries all six phrases and its standing is not `open` or `missed`. That is a read of words, not of physics
(M-TAG-AS-PROPERTY): the result is reported as "the record says", and a FILLED member is then opened by a person
before any task treats it as identified. No proof speaks of this quantity.

## 5. What the statements must NOT assume, and B16a's obligations

**Not assumed** (checked by statement_check against the signatures, and by G5):

- No statement over a type variable `S` carries `[Nonempty S]` or `[Fintype S]`, except `finite_uniform`, whose point
  is finiteness and which states it.
- No member's `x`, `t` or `D` is defined in any file of this stake, and none is defined from `ZB/ZE` (B16a J3). The
  files define no number from a walk, a pole or a read.
- The cone is not concluded from one member: L5 says it cannot be.
- No `ZE`, `ZB` carries an index `s` in any statement: the sharing is the content, and it is in every signature.
- `EffectiveCone` is never concluded from `EffectiveConeWithin` with positive bounds.

**B16a section 13's obligations, met or owed** (the constructions this stake makes are Lean terms on free reals; it
CONSTRUCTS none of the hypotheses of `cone_iff_cross` or `cone_within` on a walk, and says so):

1. Declare `S` with its reader; include every gapless pole under it or name a reason for each left out. MET IN PART:
   reader tagged (forced, fixed start); seven slow corners named (`LeftOut`) with a reason of standing, OWED a read or
   the research lead's ruling. Not settled on any record searched: whether B16a's "reader with one read a frame" (on
   which the corners stay massless) is the reader `S` is declared with. If it is not, the corners are not under
   `S`'s reader and item 1 asks nothing of them; that is for the lead.
2. No member defined from `ZB/ZE`. MET in the types (no definitions); OWED in content to B9, B10.
3. Which case of section 6. DECLARED: the pair measured apart. Then one matter member read apart from the pair is the
   test, and `S` holds one cross equation of content, two only if the transverse pole's own dispersion is read apart
   from B10's coefficients. Which of the two is on no record searched; OWED to B8, B10, B13.
4. One `F` for the set. Stated (`species_cone_within_uniform`); `F` is M4's, underived (section 7); `finite_uniform`
   shows finiteness alone gives a bound with no content.

K2: if B16a's MAIN reads PROVED-ADDED with kind K2, `Species` supplies `Fintype` and `Nonempty` instances, so B16 needs
no change to `Species.lean`.

## 6. Which later tasks take which outcome

- LEAN PROVED-AS-STATED, EXTEND-NO-EDIT, PLUG-AS-IS: B14 owes `R_s` within B16a's `ε` for `charged` and `transverse`,
  each from one joint run with one read of the pair; B16 instantiates `species_cone_within` (or `cone_iff_cross` at
  `Species`); a pole identified later is a new file `SpeciesN.lean` with `Species ⊕ P`, bringing its own B12b, B13,
  B14 and B16 lines, and nothing earlier is edited.
- LEAN PROVED-ADDED: the added hypothesis goes to B14a's next draft; the stake is restaked on the form that builds.
- LEAN REFUTED: the refuted statement is withdrawn; B14 and B16 do not use it.
- EXTEND-EDIT: the audit page's constructor route and this stake's route are equally editing; B14a restakes the
  extension (candidate (c) or (d) of section 3.4).
- PLUG-ADDED: K2 goes to B14a, met by the instances `Species` already carries; B16a's MAIN is read with it.
- PLUG NOT-DECIDED: B16 waits on ConeQuant reaching the branch; nothing else moves.
- MEMBER NONE-FILLED: both slots stay named and unfilled; B16 cannot instantiate; the task stands at "type defined,
  membership owed to B5 and B8". Any FILLED member: a person opens the record before B12b, B13 use it.

## 7. The bars, each derived or listed as underived

| bar | value | derivation |
|---|---|---|
| cardinality of generation 0 | 2 | GANTT.md:163 names two rows; `species_card`, SpeciesDraft.lean:48 |
| criteria per member | 6 and 6 | GANTT.md:159, GANTT.md:160 (counted from the row text) |
| a member at a third of the speed | `eps ≥ 8/9` | `slow_member_eps`, SpeciesDraft.lean:213; B16a J10 (B16A_CONE_THEOREM_STAKE.md section 6 item 1) |
| statement_check differences | 0 | EXACT: the staked text is the statement |
| axioms | the three standard | EXACT; CLAUDE.md ("every file checks with zero errors and no `sorry`"), lean/Audit/AxiomAudit.lean |
| M4's one tolerance `F` | none | underived, for the research lead; B16a section 7 lists it underived too |

No bar comes from a number already seen; this stake reads no number from a run.

## 8. Gates, each with its planted fault

Each plant changes one thing and is nonzero in the sector it acts on, named beside it; each states the outcome that
fails.

- **G0** local build, EXACT: `lake env lean` on `Species.lean`, `SpeciesPlug.lean` (when ConeQuant is present) and
  `SpeciesGen1.lean` exits 0 with 0 errors, 0 warnings, 0 `sorry`, and `#print axioms` on each named statement lists
  exactly 3 axioms. Plant `plants/SpeciesLoneCross.lean`: L6 with the right side cut to the first member's equation
  alone, proof unchanged; nonzero in the transverse conjunct. The gate FAILS if this plant exits 0.
- **G1** CI's Lean job with the axiom audit, EXACT. Plant `plants/SpeciesAxiomPlant.lean`: a copy of L1 proved from a
  declared `axiom planted : False`; nonzero in the axiom list. The gate FAILS if the audit's output for it lists 3
  axioms or fewer, or does not name `planted`.
- **G2** non-vacuity, EXACT: L4 and L5 build. Plant `plants/EmptyCanFail.lean`: L4 stated over `Empty`; nonzero in the
  empty index, where L3 proves the opposite. The gate FAILS if it exits 0.
- **G3** no edit: `sha256(lean/CIRISHolon/Species.lean)` at the SpeciesGen1 commit equals 1 value, the one at the
  generation-0 commit. Plant `plants/SpeciesThreeCtor.lean`: a copy of `Species.lean` with a third constructor added;
  nonzero in the cases of L2. The gate FAILS unless the copy's sha256 differs AND the copy exits nonzero at L2.
- **G4** statement check, EXACT: `statement_check.mjs` compares each built signature (`#check` output) with the section
  3 text, whitespace folded, and prints its count of statements compared (16 named; M-VACUOUS-SUCCESS). Plant: a copy
  of L8 with `[Nonempty P]` added; nonzero in the binder list. The gate FAILS if it reports 0 differences on the
  plant, or compares fewer than 16 statements on the real file.
- **G5** no hidden K2: the PLUG terms are the fixed text of section 4.3. Plant `plants/ConeWithinK2.lean`: a copy of
  `cone_within` with `[Nonempty S]` added, plugged at `S := Empty` with the same fixed term; nonzero in the empty
  index, which has no `Nonempty` instance. The gate FAILS if that plug elaborates.
- **G6** member_check: plant two synthetic records in a scratch copy of the forward folder: R+ carrying all 6 B5
  phrases, held, tied to B5; R− the same with 1 phrase removed. Nonzero in the first member's row. The gate FAILS
  unless R+ reads FILLED and R− reads OWED, with the work count (records examined) printed and above 0.
- **G7** second instrument (section 9): its file builds with the 3 standard axioms, and it refutes the G0 plant's
  statement. FAILS if it proves the plant or does not build.

## 9. The second instrument, made separately

A separate agent, given only the signatures of section 3 (L1 to L10, E1 to E4, the PLUG pair) and the plant statement
of G0 marked "prove or refute", writes `conformance/unify/b14a_runs/second_blind/SpeciesIndep.lean` with its own
proofs, without seeing `SpeciesDraft.lean`. Its proofs must build and agree with LEAN, EXTEND and PLUG; it must refute
the G0 plant with a checked counterexample. For MEMBER the second reading is by a person or a separate agent who
reads the B5 and B8 records named by member_check against GANTT.md:159-160 by hand; disagreement with the script is
reported, not resolved by either side.

## 10. Runs, surprises, cost

Three runs (block). The Lean checks are deterministic; what is varied is the machine (CI runner, this Mac, a fresh
runner), the build route (whole library from caches against each file alone) and the order of files. MEMBER is a pure
read of committed records, made twice on two checkouts and compared byte for byte.

**Surprises large enough to run again:** any REFUTED; EXTEND-EDIT; PLUG-ADDED or PLUG-FAILS; MEMBER other than
NONE-FILLED (a record that says a pole is identified would be new: run member_check again on a fresh checkout and
have the record opened by a person); runs disagreeing on any rule.

**Cost:** writing by estimate under 3 hours; each check seconds to minutes; CI within its cap. No run over one hour.

## 11. Seen when this was written (every comparison here is `after` for these)

- The draft builds here alone with standard axioms (LEAN's statements, in the draft's one file with the copies; the
  split of section 3.1 is not built). This is a look at LEAN before the freeze, said here; the run of record is CI.
- The PLUG signatures typecheck against fwd-base's library at 11ef6b31; the proofs were not attempted. The text of
  `cone_within` at `fwd-base/lean/CIRISHolon/ConeQuant.lean:173` carries no binder on `S`: PLUG-AS-IS is expected from
  that text, which is a look at the signature, not at the elaboration.
- SpeciesGen1 is not written. The probe's `sum_iff` and `comp` (scratch, superseded) are E2 and E1 on another type.
- MEMBER: the store records of section 0 count against both members today (`effective_cone2.s2_4`,
  `rca_collective1.s4_2`, `rca_gauge_cone1.s1_3`). member_check is not written.

## 12. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT (MISFITS.md:96) | Show that one thing alone can hold the staked quantity, or stake the set. | Testing the first member's cross equation alone and calling it the common cone; "tested species by species" read as each species alone. | The SET is staked: `Species` with both members against ONE pair `ZE`, `ZB` with no index (L6, section 5). L5 `charged_alone_not_cone` proves one member alone does not hold it; G0's plant (L6 cut to one member) must fail and G7 must refute it. Under the declared pair case one member is the TEST of the set's cone, worded so, never "the cone holds". The no-gos of `RelationalEndToEnd.lean` (`frame_boundary_schedule_one_class` :125, `stationary_mixing_requires_distinct_reductions` :144, `heavyDoublet_comm_det` :158, `rank_one_no_CP` :179) are about mixing and CP under external one-body schedules; this plan searches no one-body or external-schedule space (it is a type and theorems over free real matrices), so none refuses it. The spine's own instance, `Forced.corner_alone` (:140), is cited for the shape. |
| M-READER-LEFT-OUT (MISFITS.md:97) | Name the reader, kept or fresh, across what, and what is dropped. | Declaring `S` without its reader, so the slow corners (present on one reader, absent on another) enter or leave silently; a `D` averaged over three starts with `cyc` built in. | The reader is in the declaration: `Species.reader` = the forced reader, one kept across the beat, turned at every hop, at a fixed start (`ReadStack.kept_three_thirds` :55 against `fresh_three_thirds` :71; `KeptLeak.kept_fixed` :135). A different reader is a new generation type (section 2), never an edit. What is dropped by the one-read-a-frame reader (the corners' masslessness, CLAUDE.md) is named in `LeftOut`. The types do not check the tag; that is said (section 2, section 16). In the statements the reader does not enter: they are over free reals; where it enters is the content B12b and B13 supply. |
| M-JOINT-NOT-MEASURED (MISFITS.md:98) | Measure the joint, or say nobody did; for a derivation, state the joint object. | Taking each member's `eps_s` from separate runs as independent; reading the members one at a time and never asking what the set holds. | The joint object is stated: the members' cross equations against the one shared pair (L6, E3), and the set's cone as a conjunction that no member holds alone (L8, E2, L5). The theorems speak of it as a conjunction of exact or bounded statements; no theorem speaks of the reads. Section 6 and B16a section 13 require each `R_s` from one joint run with one read of the pair, its error common to all members (B16a J9). Not claimed (section 16): nobody has measured any `R_s` or the joint of the reads. |
| M-POPULATION-CHOICE (MISFITS.md:34) | Declare the population rule; name every exclusion. | `S = {charged, transverse}` silently leaving out the seven corners that would break the bound (`eps ≥ 8/9`). | `LeftOut.slowCorner` names each of the 7 with its reason, OWED a read or a ruling; `WithSlowCorners` defined; `slow_member_eps` states the cost of admitting one (section 7). Not claimed: that `S` is complete. |
| M-VACUOUS-SUCCESS (MISFITS.md:43) | A verifier asserts its work count; a claim over nothing passes for free. | Stating the cone over the subtype of identified poles, empty today; a member check that examines zero records. | Section 3.4 refuses the subtype; L3 shows the vacuity, L4 that `Species` is a test; G2's plant; G4 and G6 print their work counts and fail below them. MEMBER keeps "slot named, content owed". |
| M-JOINT-PASS-REGION (MISFITS.md:14) | A conjunction never shown satisfiable cannot be met; a per-member bound lets the set pass free. | Each member carrying its own `eps_s`. | One `F` for the set (`species_cone_within_uniform`); `finite_uniform` shows finiteness alone gives a contentless bound. |
| M-SPINE-UNREAD (MISFITS.md:94) | Read the spine; do not test what it proves. | Re-proving `cone_iff_cross` or a cone criterion apart from it. | L6 is `cone_iff_cross` instantiated, not re-proved; section 0. |
| M-TAG-AS-PROPERTY (MISFITS.md:31) | A verdict from metadata is a lookup, not a measurement. | Reading MEMBER's phrase match, or the `reader` and `pairCase` tags, as identification or as a reader checked. | Section 4.4: MEMBER reports "the record says"; a FILLED member is opened by a person before use; section 9's hand reading; section 16. |
| M-INEQUALITY-READ-AS-EQUALITY (MISFITS.md:58) | A bound stated as an equality claims more. | Reading `species_cone_within` as giving `EffectiveCone`. | Section 5, last item; PLUG's conclusion is `EffectiveConeWithin`. |
| M-BOUND-HYPOTHESIS-UNMET (MISFITS.md:59) | Citing a theorem is not constructing its hypotheses. | Saying `S` "discharges" anything of `cone_iff_cross`. | Section 5: the stake constructs Lean terms on free reals only, none of the hypotheses on a walk. |
| M-CONTROL-CANNOT-FAIL (MISFITS.md:73), M-PLANT-OBS (:12), M-PLANT-SECTOR (:15) | Every control states its failing outcome; a plant is made for this instrument and is nonzero in its sector. | Plants that fail for a reason other than the one changed thing. | Section 8: each plant changes one thing, names the sector it is nonzero in, and states the outcome that fails. |
| M-BAR-FROM-THE-READ (MISFITS.md:13) | A bar never comes from the read it grades. | Taking `F` from residuals already seen. | Section 7: no numerical tolerance staked; `F` underived. |
| M-SCREEN-SCOPE-UNSTATED (MISFITS.md:69) | "Not on record" is about the trees searched. | Saying no pole is identified anywhere. | Section 0 names the trees searched; MEMBER is read over named stores. |
| M-PROVENANCE-OVERREACH (MISFITS.md:49) | A pin names what it measured, never what was inferred beside it. | Reading G3's equal sha256 as "every earlier theorem unchanged" when the library was built from other bytes. | G3 pins only the file's bytes; that the earlier statements still hold is read apart, by G4's statement_check on the built library of the same commit, and the result carries that commit. |
| M-WORD-NAMES-THE-WRONG-QUANTITY (MISFITS.md:90) | A noun must name the right kind of quantity. | "Species" read as a found particle; "identified" read off a constructor. | Section 2's first edge. |

Considered and judged not to apply, each with its reason: M-BARE-CHARGE (the constructor name `charged` names B5's
row; no charged pair is built or dressed here); M-VOLUME-SCALE, M-HOMOG (no grid, no lattice, no field: types and
theorems on reals); M-PARITY-PROTECT, M-LOOP-BLIND, M-GAUGE-LAUNDER (no parity, loop or gauge class enters);
M-REGIME (no constant from a run is quoted; `8/9` is exact algebra); M-STALE-INSTRUMENT (the toolchain and Mathlib
revision are pinned by `lean/lean-toolchain` and `lean/lakefile.toml`; the result will carry its commit).

## 13. What the result banks

The four files, the two scripts, the plants and their outputs under `conformance/unify/b14a_runs/`, and a results
file `B14A_SPECIES_RESULTS.md` grading LEAN, EXTEND, PLUG, MEMBER and G0 to G7 by name. `CAMPAIGNS.md` is changed in
the same batch.

## 14. Taken as generated, for the strengthening pass

Each exists where named (SOUNDNESS.tsv); none is re-derived or re-judged here.

- `cone.b16a.quantitative.set_or_member` (pencil J1 to J11 checked by no machine).
- `cone.b16a.quantitative.thing`, `.proof.cone_iff_cross`, `.proof.independent_stiffness`, `.proof.kept_fixed`.
- B16A_CONE_THEOREM_STAKE.md sections 5, 6, 13 at 530c4e2b (a frozen stake, not a result).
- END_TO_END_AUDIT_M4.md:282-322; GANTT.md:159, :160, :163, :166, :168; MISFITS.md:14, :34, :43, :96-98; CLAUDE.md
  ("The read's reader is forced").
- The Lean on main cited in section 0 (equalities and algebra only; standard axioms printed here).
- `papers.v.s3`, `conformance.unify.rca_contact_tier.s3_3`, `s3_4`, `rca_kernel_bridges.s1_5`, `rca_collective1.s4_2`.
- `effective_cone2.s2_4` (its numbers not traced to a named kept file; used only as evidence against the first
  member), `rca_gauge_cone1.s1_3` and `hand6.s2` (one later amendment each is not an ancestor of its report; used only
  as missed rules and lessons).
- SpeciesDraft.lean at 34d65b46 plus this stake's added theorem (a draft no person has reviewed; CI has not built it).

## 15. Not stood on

- `fwd-base/lean/CIRISHolon/ConeQuant.lean`: unchecked by the soundness table (then untracked; committed at
  11ef6b31 on fwd-base after the table, with B16a's gates G0, G1, G4 reported green there and no read taken). This
  stake stakes nothing that depends on its content: PLUG has its NOT-DECIDED branch, and the copies keep LEAN
  readable without it. To check first, before PLUG is read: ConeQuant on the run's branch, built, its signature
  compared with B16a section 3.2 by B16a's own statement_check.
- The claim that MISFITS.md:96-98 are absent from origin/main: out of date (they are there now).
- STEELMAN_GANTT_DELTA.md:175 as "line 58": the line names steelman line 59 and does not name `cone_iff_cross`.

## 16. Not claimed

- That any pole is identified, or that `Species.charged` or `Species.transverse` is a particle. The types name slots.
- That `S` is complete: the seven slow corners are left out with a reason of standing, owed a read or a ruling.
- That the reader, pair-case or left-out tags are checked by Lean. They are not.
- That `S` holds two cross equations of content: one, or two only if the transverse dispersion is read apart from
  B10's coefficients; no record searched says which.
- That B16a's one-read-a-frame reader is the reader `S` is declared with.
- That anyone has measured any `R_s`, any `D_s`, the pair `ZE`, `ZB`, or the joint of the members' reads.
- That the `eps_s` are independent (they share the pair's error).
- That the set statement has content without one `F` fixed before the read; `F` is underived.
- That MEMBER's phrase match identifies a pole; it reports what a record says.
- Any chance for any answer (the research lead rules no chances on this lane).

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-POPULATION-CHOICE, M-VACUOUS-SUCCESS,
M-JOINT-PASS-REGION, M-SPINE-UNREAD, M-TAG-AS-PROPERTY, M-INEQUALITY-READ-AS-EQUALITY, M-BOUND-HYPOTHESIS-UNMET,
M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-SCREEN-SCOPE-UNSTATED,
M-WORD-NAMES-THE-WRONG-QUANTITY, M-PROVENANCE-OVERREACH, M-BARE-CHARGE, M-VOLUME-SCALE, M-HOMOG, M-PARITY-PROTECT, M-LOOP-BLIND,
M-GAUGE-LAUNDER, M-REGIME, M-STALE-INSTRUMENT (section 12 gives each its row or its reason)

plants: G0's `SpeciesLoneCross.lean`; G1's `SpeciesAxiomPlant.lean`; G2's `EmptyCanFail.lean`; G3's
`SpeciesThreeCtor.lean`; G4's L8 with `[Nonempty P]`; G5's `ConeWithinK2.lean`; G6's records R+ and R−; G7's refutation
of G0's plant. Each changes one thing and is nonzero in the sector section 8 names beside it; each states the outcome
that fails.

witness: `CIRISHolon.ContactEndToEnd.cone_iff_cross` (the theorem `S` plugs into; LEAN L6)
witness: `CIRISHolon.ContactEndToEnd.contact_end_to_end` (the consumer; section 6)
witness: `CIRISHolon.ContactEndToEnd.independent_stiffness` (the pair is not fixed by a member; section 5 item 3)
witness: `CIRISHolon.RelationalEndToEnd.EffectiveCone` (the predicate; L3 to L8)
witness: `CIRISHolon.Forced.corner_alone` (the spine's set holding what no member holds; section 12)
witness: `CIRISHolon.ReadStack.kept_three_thirds` (the forced reader; section 2)
witness: `CIRISHolon.KeptLeak.kept_fixed` (the slow corners' speed; `LeftOut`, section 7)
witness: `CIRISHolon.RelationalEndToEnd.frame_boundary_schedule_one_class` (a no-go checked against the plan)
witness: `CIRISHolon.RelationalEndToEnd.rank_one_no_CP` (a no-go checked against the plan)
witness: `CIRISHolon.SpeciesDraft.species_cone_iff_cross` (L6, built here; G0)
witness: `CIRISHolon.SpeciesDraft.charged_alone_not_cone` (L5; G0, G7)
witness: `CIRISHolon.SpeciesDraft.empty_cone_vacuous` (L3; G2)
witness: `CIRISHolon.SpeciesDraft.cone_sum_iff` (L8; EXTEND, G3)
witness: `CIRISHolon.SpeciesDraft.slow_member_eps` (the bar 8/9; section 7)
