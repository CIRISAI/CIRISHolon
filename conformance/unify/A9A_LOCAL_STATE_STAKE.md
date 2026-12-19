# A9a: the local state of a cell, fixed in Lean as the state of the set (LOCAL-STATE-1)

DRAFT 1. Not frozen, not reviewed, no Lean written, no run made. Written 2026-12-18 by the forward study of GANTT task
A9a (`GANTT.md:126`), from the study's step 2 (three readers' returns) and its soundness table
(`study/forward/found.a9a.local_state/SOUNDNESS.tsv`, commit 74084389). It has been read by no one but its author.
It is a derivation and a Lean definition, not a kernel read: its instrument is the proof checker, and the proof
checker is CI's, because Lean is not installed on the machine this was written on. It changes nothing on record.

## The stake block

```
task: A9a
experiment: found.a9a.local_state
campaign: none yet (GANTT A9a; first of the chain A9a, A9b, A10, A14, A11)
status: draft 1, not reviewed, not frozen
frozen_at: at freeze
rule.STAT.quantity: S_W and S_WU, the sets of statistics (labelled, fermi, bose) that no requirement of section 4 refutes: S_W against the walk's requirements W1 to W5, S_WU against those and the uses U1, U2
rule.STAT.answers: NOT-READ | NOT-DECIDED | NONE-FITS | FORCED-BY-WALK-LABELLED | FORCED-BY-WALK-FERMI | FORCED-BY-WALK-BOSE | FORCED-BY-USE-LABELLED | FORCED-BY-USE-FERMI | FORCED-BY-USE-BOSE | OPEN-2 | OPEN-3
rule.STAT.expected: FORCED-BY-USE-FERMI (S_W all three, S_WU fermi alone); a forecast from counting done on paper while writing, section 10
rule.STAT.chance: missing: the research lead rules no chances on this lane
rule.MODES.quantity: I, the set of the factors spin, copy, word that are independent modes at the fine cell, and d, the count of modes there
rule.MODES.answers: NOT-READ | NOT-DECIDED | MODES-SPIN (d = 2) | MODES-SPIN-WORD (d = 32) | WORD-OPEN (2 for each word and 32 are one space; which name it takes waits on A10) | MODES-OTHER
rule.MODES.expected: WORD-OPEN
rule.MODES.chance: missing: the research lead rules no chances on this lane
rule.READER.quantity: C, the set of reader placements (outside and fresh, a kept factor, an occupant) under which the cell's state is closed over one beat of 3 frames and the placement fits the statistics that survive STAT
rule.READER.answers: NOT-READ | NOT-DECIDED | READER-NONE-CLOSED | READER-FRESH-CLOSED | READER-KEPT-FACTOR | READER-OCCUPANT | READER-KEPT-OPEN
rule.READER.expected: READER-KEPT-OPEN
rule.READER.chance: missing: the research lead rules no chances on this lane
rule.OCC3.quantity: for every choice that survives STAT and MODES, the count of states with 3 occupants at one fine cell, of one word and of mixed words
rule.OCC3.answers: NOT-READ | NOT-DECIDED | OCC3-VOID | OCC3-MIXED-ONLY | OCC3-LIVE-SAME | OCC3-SPLIT
rule.OCC3.expected: OCC3-MIXED-ONLY if STAT comes FORCED-BY-USE-FERMI, OCC3-SPLIT if STAT comes open; the counts are arithmetic, section 10
rule.OCC3.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 CI's Lean job on the pushed commit with its caches; run 2 the same commit with full=true on a fresh runner; run 3 one file checked on a second machine that has Lean 4.14.0, if the research lead grants one, else recorded as not made. The second instrument runs 3 times beside them: order of enumeration forward, reversed, and a second Node major version.
rerun: gh workflow run verify -f full=true --ref <branch at the frozen commit>   (the Lean job: lake build, then lake env lean Audit/AxiomAudit.lean, then lake env lean Plants/LocalStatePlants.lean expected to exit nonzero); and node conformance/unify/a9a_local_state/enumerate.mjs
cost: one Lean job about 12 minutes (run 49676200124 took 12 min 15 s); the enumeration under 1 minute by estimate, not timed. No run over one hour. Run 1 needs a push, which is the research lead's word.
```

## 0. The spine and the record, read first

Each file below is on origin/main at fd430a5648037040700b8c19ed79640cc2976e0a, in the root import list; CI's Lean
job last passed on 2de214ec, an ancestor holding the last change to `lean/` on main. Nothing was elaborated here.
Every item is taken as generated, not re-checked (section 12 lists them for the strengthening pass).

- `StraightLine.Spin` (line 207), `Step1` (410): the walk is ONE amplitude field `Site -> V` with a two-way split
  on each axis. The spine's walk is a one-walker object. No many-walker space is built on it.
- `ForcedThree.three_copies` (67), `classPlace` (78), `step_three_keeps_class` (81), `classPlace_injective` (95),
  `every_site_in_a_class` (106): the copy is the class of the SITE modulo 3. A hop of 3 keeps it. It is a label of
  the place, not an index held at one cell.
- `StraightLine.Word` (1100), `Allowed` (1106), `sixteen_words` (1133): 16 allowed words of 5 bits. The docstring
  (1085 to 1099) defines the word as a record of when the read falls. No theorem makes it a tensor factor of a cell.
- `ContactDensity.collective_contact` (55), `contact_phase` (71): the pair-additive contact of `n` LABELLED spins
  `s : Fin n -> Op d`, all of one word charge (file line 5), any `n`. `conserved_iff` (87). `triple_invisible` (105):
  `n(n-1)(n-2)/6` is 0 at `n <= 2` and 1 at `n = 3`; it shows a term pair tests cannot see, and says nothing of
  whether the term is there.
- `ContactEndToEnd.port_count` (15): 6 pulses times 4 spin-pair amplitudes, 24. `SpinPair := Fin 4 -> C` (12): the
  whole pair space, no symmetric or antisymmetric part chosen.
- `Ripples.pauli_cap` (117): takes `0 <= d a <= 1` for every mode as hypotheses `hd0`, `hd1`. The one place the
  spine uses the fermionic bound, and it is assumed there.
- `RelationalEndToEnd.closure_iff` (251), `relational_closure_witness` (222): with `P + Q = 1`, `P Q = 0`, the kept
  description `P` fixes its own next state exactly when `P T Q = 0`.
- `ReadStack.kept_three_thirds` (55), `fresh_three_thirds` (71), `kept_stack` (50): three frames at `pi/12` on one
  kept reader write the bit whole (overlap 0); on three fresh readers they leave overlap `3 sqrt 3 / 8`, 8/27
  unwritten. `KeptLeak.kept_fixed` (135). `Antiparticle.dilatedRead_eq_kraus` (338): the fresh reader, traced out.
  `ReaderWalks.span_mul` (33): the reader as a thing of the walk, its state carried only as three numbers.
  `Meeting.meet_whole` (90), `let_go_loses` (142): two two-level things hold fifteen numbers as a pair.
- The no-gos of `RelationalEndToEnd.lean`: `frame_boundary_schedule_one_class` (125),
  `stationary_mixing_requires_distinct_reductions` (144), `heavyDoublet_comm_det` (158), `rank_one_no_CP` (179).

What the spine does not hold, by a grep of `lean/CIRISHolon` at 4f08990a on 2026-12-18 for occupancy, fermion,
boson, Fock, antisymm, statistics, exclusion, labelled, exchange (step 2's look, scope as stated): no type for the
state of a cell, no many-walker space, no exchange of walkers, no count of modes at a cell, no reader among a cell's
occupants. This stake does not test anything in the list above. It defines the object the list leaves undefined.

## 1. The question

GANTT A9a: fix the local state space in Lean: the statistics (labelled, fermionic or bosonic) and the modes of a
cell (spin x copy x word), with the largest occupancy each choice allows. Which choice does the record already
force, which stay open, and what does each imply for A9b's encounter (the pair generator, the lone-walker and
off-site restrictions, and the term at occupancy three and above)?

Two things are asked and they are kept apart on every line: what the WALK forces (derived from the walk's own rule,
premises that do not mention statistics), and what the RECORD USES (a hypothesis a theorem on main takes). A use is
not a derivation. The frame assumes nothing (CLAUDE.md), so a choice that comes forced by use only leaves a
derivation owed, named in section 13.

## 2. The thing studied, and its edges

The thing is the state index of the SET of occupants of a box of fine sites, with the reader placed, as one Lean
type, and the theorems that count it. It is not the state of one walker and it is not a kernel.

- The set: `N` occupants together, `N` from 1 to 4 in every check, with 3 named in every check of the joint. Each
  occupant sits at a fine site `V` and carries a spin `sigma` (2 values) and a word `omega` (up to 16). The copy is
  not carried: it is the site modulo 3 (requirement W3). The reader is placed by a parameter with three values.
  The frames: one beat of 3 frames at the turn `pi/12` a frame, the regime of `ReadStack.lean` (assigned there, not
  derived; M-REGIME).
- Inside: the type, its counts, the largest occupancy at a fine cell and at the walk's cell of 3 fine sites, the
  one-, two- and three-occupant parts at one fine cell, whether a pair-sum generator maps the space to itself,
  whether the cell's state is closed over a beat for each reader placement.
- Outside: the encounter itself (A9b: its form, its charge dependence, the term at occupancy three and above),
  whether an encounter changes a word or a copy (A10), any kernel (A14), every number of the labelled tiers.
- The fine cell and the walk's cell are both counted, and the regrouping between them is a theorem (T-COPY), so a
  count is never quoted without its cell.

## 3. The intended statements

File `lean/CIRISHolon/LocalState.lean`, namespace `CIRISHolon.LocalState`, imported by the root. Lean 4.14.0 and
the Mathlib revision of `lean/lakefile.toml`. The signatures below are the stake; gate G4 compares them with the
file token for token. The Mathlib names in comments were not checked against that revision here.

```lean
inductive Stat | labelled | fermi | bose
  deriving DecidableEq, Fintype

/-- Where the reader of the cell is. Never absent: a definition silent on the reader is refused (G4). -/
inductive ReaderPlace
  | outsideFresh   -- a new reader bit at each read, dropped after it (Antiparticle.dilatedRead)
  | factorKept     -- one reader bit at each site, kept across the beat, beside the occupants (ReadStack.kept_stack)
  | occupant       -- the reader is one of the occupants; its bit is one of their modes (ReaderWalks, Meeting.Pair)
  deriving DecidableEq, Fintype

/-- A mode: a fine site, a spin, a word. No copy field: the copy is the site modulo 3 (T-COPY). -/
abbrev Mode (V σ ω : Type) := V × σ × ω

/-- The state index of the SET of `N` occupants. -/
def Config (st : Stat) (M : Type) (N : ℕ) : Type :=
  match st with
  | .labelled => Fin N → M
  | .fermi    => {s : Finset M // s.card = N}
  | .bose     => Sym M N

def ReaderBits (r : ReaderPlace) (V : Type) : Type :=
  match r with
  | .factorKept => V → Bool
  | _           => PUnit

/-- The joint index: the occupants as a set, and the reader where `r` puts it. -/
structure CellIndex (st : Stat) (r : ReaderPlace) (V σ ω : Type) (N : ℕ) where
  occ : Config st (Mode V σ ω) N
  rdr : ReaderBits r V

def occAt (st : Stat) (c : Config st (Mode V σ ω) N) (x : V) : ℕ   -- occupants at the fine site x

-- T-COUNT. The three counts of the outside audit's section 1.8, as theorems.
theorem card_labelled : Fintype.card (Config .labelled M N) = Fintype.card M ^ N
theorem card_fermi    : Fintype.card (Config .fermi M N) = (Fintype.card M).choose N        -- Fintype.card_finset_len
theorem card_bose     : Fintype.card (Config .bose M N) = (Fintype.card M + N - 1).choose N -- Sym.card_sym_eq_choose

-- T-ONE. One occupant alone is one walker under every choice: one thing cannot hold the statistics.
def occ1_equiv (st : Stat) : Config st M 1 ≃ M

-- T-CAP. The largest occupancy of a fine cell.
theorem fermi_cap (c : Config .fermi (Mode V σ ω) N) (x : V) :
    occAt .fermi c x ≤ Fintype.card σ * Fintype.card ω
theorem fermi_cap_met (x : V) :
    ∃ c : Config .fermi (Mode V σ ω) (Fintype.card σ * Fintype.card ω),
      occAt .fermi c x = Fintype.card σ * Fintype.card ω
theorem labelled_no_cap [Nonempty σ] [Nonempty ω] (x : V) (N : ℕ) :
    ∃ c : Config .labelled (Mode V σ ω) N, occAt .labelled c x = N
theorem bose_no_cap [Nonempty σ] [Nonempty ω] (x : V) (N : ℕ) :
    ∃ c : Config .bose (Mode V σ ω) N, occAt .bose c x = N

-- T-COPY. The walk's cell is 3 fine sites; the copy is which of the 3.
def regroup : ℤ ≃ ℤ × Fin 3                                   -- y ↦ (y / 3, y % 3)
theorem regroup_class (r : Fin 3) (p : Drive.Site) :
    (regroup (ForcedThree.classPlace r p).1).2 = r
theorem cap_regroup : 3 * (Fintype.card σ * Fintype.card ω) = Fintype.card (Fin 3 × σ × ω)

-- T-SPECIES. Fermions of several words at a cell: "2 for each word" and "one species of 2 x |ω| modes" are one space.
def species_equiv : Finset (σ × ω) ≃ (ω → Finset σ)

-- T-PAIR and T-TRIPLE. The parts at ONE fine cell, spin of 2 values (σ = Fin 2). `cellPart st x k ws` is the type of
-- configurations of k occupants, all at x, whose words are the list ws up to order (for labelled: in order).
def cellPart (st : Stat) (x : V) (k : ℕ) (ws : List ω) : Type
theorem pair_same  (w : ω) : Fintype.card (cellPart st x 2 [w, w]) = match st with | .labelled => 4 | .fermi => 1 | .bose => 3
theorem pair_mixed (h : w ≠ w') : Fintype.card (cellPart st x 2 [w, w']) = 4
theorem triple_same (w : ω) : Fintype.card (cellPart st x 3 [w, w, w]) = match st with | .labelled => 8 | .fermi => 0 | .bose => 4
theorem triple_two (h : w ≠ w') : Fintype.card (cellPart st x 3 [w, w, w']) = match st with | .labelled => 8 | .fermi => 2 | .bose => 6
theorem triple_three (h : w ≠ w' ∧ w ≠ w'' ∧ w' ≠ w'') : Fintype.card (cellPart st x 3 [w, w', w'']) = 8
theorem triple_void (h : Fintype.card σ * Fintype.card ω < 3) (c : Config .fermi (Mode V σ ω) N) (x : V) :
    ContactDensity.triple (occAt .fermi c x) = 0

-- T-STEP. A free step is a permutation of modes and lifts to a bijection at every occupancy, the cap included.
def lift (st : Stat) (e : M ≃ M) : Config st M N ≃ Config st M N

-- T-EXCH. A pair-sum generator from a two-mode kernel g acts on the labelled index; it passes to fermi and bose
-- exactly when it commutes with every relabelling.
def pairSum (g : M × M → M × M → ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ
theorem pairSum_perm (hg : ∀ a b a' b', g (a, b) (a', b') = g (b, a) (b', a')) (π : Equiv.Perm (Fin N)) :
    relabel π * pairSum g = pairSum g * relabel π
theorem label_charge_not_perm :   -- a charge fixed to the LABEL, the word not carried, at N = 2
    ∃ q : Fin 2 → ℂ, q 0 ≠ q 1 ∧ relabel (Equiv.swap 0 1) * labelCharge q ≠ labelCharge q * relabel (Equiv.swap 0 1)

-- T-READER. The read of ReadStack on walker ⊗ reader bit: readTurn A θ = cos θ • 1 - (sin θ * I) • (A ⊗ σx).
-- P keeps the reader at |0>, Q = 1 - P, as in RelationalEndToEnd.closure_iff.
theorem fresh_not_closed (A : Matrix (Fin 2) (Fin 2) ℂ) (hA : A * A = 1) (θ : ℝ) (hθ : Real.sin θ ≠ 0) :
    P * readTurn A θ * Q ≠ 0
theorem read_exchange (A : Matrix (Fin 2) (Fin 2) ℂ) (hA : A * A = 1) (θ : ℝ) (hθ : Real.sin θ ≠ 0) :
    swap * readTurn A θ * swap = readTurn A θ ↔ (A = σx ∨ A = -σx)
theorem meet_exchange (χ : ℝ) : swap * meetTurn χ * swap = meetTurn χ   -- exp(-i χ z ⊗ z), Meeting.meet's turn
```

The helpers named in the comments (`relabel`, `labelCharge`, `readTurn`, `meetTurn`, `swap`, `P`, `Q`, `σx`) are
definitions the file writes out as the comments say; a helper defined otherwise than its comment is a difference
under G4. The stated forms are intended statements: one that does not elaborate as written is mended before the
freeze by the one review, and after it only by an amendment.

What the theorems must NOT assume, so that no conclusion is put in by hand. The only hypotheses allowed in a staked
signature are those written above: instances, `N`, `w ≠ w'`, `A * A = 1`, `Real.sin θ ≠ 0`, the symmetry `hg` of
T-EXCH, and the strict bound `h` of `triple_void`. No hypothesis may state an occupation bound, a symmetry of the
state, a closure, or a count. `Config` is defined by cases and takes no parameter that could carry the answer.
Hypotheses the stake's cited theorems carry and this file CONSTRUCTS: `pauli_cap`'s `hd0`, `hd1` are constructed
for `fermi` by `fermi_cap` with one mode (requirement U1); `CollectiveResponse.orbit_step`'s equal-rows hypothesis
is constructed by `pairSum_perm`; `closure_iff`'s `P`, `Q` are constructed in T-READER. The hypotheses it does NOT
construct: `contact_phase`'s `J` and `M`, `three_copies`' `AddsAngles` and `Period32`, the joint walk `T` of
`rca_end_to_end`.

## 4. The requirements, each decided by a theorem or a counterexample

Each requirement is read on each statistics as HOLDS, FAILS, or VOID (true with nothing to be true of). Only FAILS
refutes. A choice survives when some word placement and some reader placement give it no FAILS.

Class W, the walk's own rule (premises that do not mention statistics):

| id | requirement | from | decided by |
|---|---|---|---|
| W1 | one occupant alone is the spine's one walker | `StraightLine.Spin`, `Step1` | `occ1_equiv` |
| W2 | a free step is a bijection at every occupancy, the cap included | `Drive.shiftFn`, M-NONBIJECTIVE-STEP | `lift` |
| W3 | the copy is the site modulo 3, not a mode held at a fine cell | `ForcedThree.classPlace_injective`, `every_site_in_a_class` | `regroup_class`, `cap_regroup` |
| W4 | a pair-sum encounter maps the space to itself | `ContactDensity.collective_contact`, RCA-COLLECTIVE-1 (tag exchange lost 8.338 when left out, taken as generated) | `pairSum_perm`, `label_charge_not_perm` |
| W5 | the cell's state fixes its own next state over a beat | `RelationalEndToEnd.closure_iff` | `fresh_not_closed`, rule READER |

Class U, what a theorem on main takes as a hypothesis or builds into a definition:

| id | requirement | from | decided by |
|---|---|---|---|
| U1 | every mode holds at most 1 | `Ripples.pauli_cap` hypotheses `hd0`, `hd1` | `fermi_cap` at one mode; a state of 2 in one mode for labelled and bose |
| U2 | some two-occupant part at a cell holds 4 spin-pair amplitudes | `ContactEndToEnd.SpinPair`, `port_count` | `pair_same`, `pair_mixed` |

Recorded beside, never a requirement: whether `collective_contact`'s one-charge identity at `n >= 3` has a state to
act on (`triple_same`: HOLDS for labelled and bose, VOID for fermi with spin alone). The labelled tiers are
instruments, not requirements (M-INSTRUMENT-NOT-THE-STATEMENT): that a kernel ran a state does not make it a state.

U2 is read as "some pair", because `ContactEndToEnd.lean` does not say which pair and the one read of the pair
generator sealed before its run (RRA-1, `Qu = +2/3`, `Qd = -1/3`) is a pair of two different words. The count for a
pair of one word is reported in every case (it is A9b's port count: 24, 6 or 18).

## 5. The rules

Order of reading, each rule: NOT-READ first, then NOT-DECIDED, then the rest. Exactly one answer a rule.

- **STAT.** NOT-READ: a gate of section 7 is red. NOT-DECIDED: gates green and some cell of the table of section 4
  is neither proved nor refuted in the built file (the instrument could not answer). Otherwise, with `S_W` and
  `S_WU` the surviving sets: NONE-FITS if `S_W` is empty, or `S_WU` is empty (the report says which, and names the
  requirements that collide); FORCED-BY-WALK-x if `S_W = {x}`; FORCED-BY-USE-x if `S_W` has 2 or 3 members and
  `S_WU = {x}`; OPEN-2 if `S_WU` has 2 members (named); OPEN-3 if it has 3.
- **MODES.** NOT-READ and NOT-DECIDED as above, on W3, `species_equiv`, `cap_regroup`. MODES-OTHER: `regroup_class`
  or `cap_regroup` is refuted, so the copy is not what W3 says (d is then reported as found). Otherwise the copy is
  out and the fine cell holds spin and word: MODES-SPIN (d = 2) if a theorem in the built file shows the word is
  not carried by the occupant; MODES-SPIN-WORD (d = 32) if one shows it is carried and that the two descriptions
  differ; WORD-OPEN if `species_equiv` is proved and neither of those is (2 for each of 16 words and one species
  of 32 modes are the same space, and the name waits on whether an encounter changes a word, A10).
- **READER.** NOT-READ and NOT-DECIDED as above, on T-READER. With `C` the set of the 3 placements that are closed over
  the beat and fit a surviving statistics (an occupant must obey the occupants' exchange: `read_exchange`,
  `meet_exchange`): READER-NONE-CLOSED if `C` is empty; READER-FRESH-CLOSED if `outsideFresh` is in `C` (that is,
  `fresh_not_closed` refuted); READER-KEPT-FACTOR if `C = {factorKept}`; READER-OCCUPANT if `C = {occupant}`;
  READER-KEPT-OPEN if `C = {factorKept, occupant}`.
- **OCC3.** NOT-READ and NOT-DECIDED as above, on T-PAIR and T-TRIPLE. Over the choices that survive STAT and
  MODES: OCC3-VOID if none has a state of 3 occupants at one fine cell; OCC3-MIXED-ONLY if every one has such
  states and only with at least 2 different words among the 3; OCC3-LIVE-SAME if every one has such states of 1
  word; OCC3-SPLIT if the survivors differ (the table is reported for each).

The outcomes of each intended statement, written beforehand, and reported for every theorem by name: PROVED AS
STATED; PROVED WITH AN ADDED HYPOTHESIS (kinds foreseen: a finiteness or nonemptiness instance; `2 <= card ω` for
the mixed statements; `A` Hermitian in `read_exchange`; a bound `N <= card M`); REFUTED (a counterexample in Lean:
a named `V`, `σ`, `ω`, `N` and a configuration, or a matrix, on which the statement is false, proved as a theorem);
NOT DECIDED (neither within the work, said so). A statement mended after the freeze is an amendment committed
alone, saying what was seen.

## 6. The bars, each derived or listed as underived

- Every quantity is an integer, a type, or the truth of an equation in exact arithmetic. The bar on each is EXACT.
  No tolerance exists in this stake. Derivation: the statements of section 3 are equalities of natural numbers and
  of matrices over `ℂ` with entries in `ℤ[i, cos θ, sin θ]`.
- The counts 4, 1, 3, 8, 0, 4, 2, 6 of T-PAIR and T-TRIPLE: derived, `2^k` functions, `choose 2 k` subsets,
  `choose (k + 1) k` multisets of `k` occupants on 2 spins, multiplied over the words (section 10 shows the sums).
- Underived, for the research lead: the box of the second instrument (`V` up to 3 fine sites, `N` up to 4, 2
  spins, up to 3 words). It is set by cost and by one rule only: it must hold 3 occupants at one cell with 3
  different words. Nothing was computed to choose it.
- Underived, for the research lead: reading U2 as "some pair" (section 4). Read as "every pair" it refutes fermi
  and bose, and STAT would come NONE-FITS on the uses.
- Underived, for the research lead: whether `Ripples.pauli_cap`'s modes are the modes of this walk's occupants
  (U1). If they are not, U1 leaves the list and STAT comes open on what remains.

## 7. Gates, each with its planted fault

A red gate means no rule is read. Each planted fault below is a control that fails if it is NOT convicted; its
carrier and the place it is nonzero in are given.

- **G1 BUILD.** CI's Lean job builds the root with `LocalState` imported: 0 errors, 0 warnings of an admitted gap.
  Plant P1: `card_fermi` stated with the bose count `choose (card M + N - 1) N`, proof script unchanged, in
  `lean/Plants/LocalStatePlants.lean` (not imported by the root); nonzero in the count at 2 modes, `N = 2` (1
  against 3). The plant fails if `lake env lean Plants/LocalStatePlants.lean` exits 0.
- **G2 AXIOM.** `lake env lean Audit/AxiomAudit.lean` sweeps the namespace and carries 1 named pin for each
  theorem of section 3; axioms allowed: `propext`, `Classical.choice`, `Quot.sound`, 3 and no other. Plant P2: the
  audit file's own demonstration that the gate fires on an admitted gap (it carries one); nonzero in the axiom
  list of the planted declaration. The plant fails if the audit elaborates with the demonstration removed from
  its expected errors.
- **G3 PLANTS.** 6 of 6 false variants convicted, each two ways: its negation is a theorem in `lean/CIRISHolon/LocalState.lean`
  (so the conviction is built), and the false statement with the true statement's proof script fails to check in
  the plants file. P3: U1 claimed for bose; nonzero in the occupation of one mode at `N = 2`. P4: a space equal to
  bose at 0, 1 and 2 occupants of a cell and cut off above 2 passed off as bose; shown pair-equal first (counts
  1, 2, 3 at 0, 1, 2 occupants on 2 spins), nonzero in the count at 3 occupants (0 against 4). P5:
  `label_charge_not_perm` negated (a charge on the label claimed to commute with the swap); nonzero in the
  commutator at `N = 2`. P6: `fresh_not_closed` negated at `θ = π/12`; nonzero in `P T Q`. P7: a `Mode` with a
  free copy field, a configuration placing copy 1 at a site of class 2; nonzero in `regroup_class`. P8:
  `triple_same` for fermi stated as 1. A plant fails if its false form checks or its negation does not.
- **G4 SIGNATURE.** The signatures of section 3 against the file, token for token, by `sigcheck.mjs`: EXACT, 0
  differences; and `CellIndex` has the field `rdr`. Plant P9: `fermi_cap` given the extra hypothesis
  `(hcap : ∀ m, occ m ≤ 1)`, and `CellIndex` with `rdr` removed; nonzero in the token difference. The plant fails
  if `sigcheck.mjs` reports 0 differences on either.
- **G5 SECOND.** Every integer of T-COUNT, T-CAP, T-PAIR, T-TRIPLE and the truth of T-EXCH and T-READER on the
  box agree between Lean's statements and the second instrument: EXACT. Plant P10: the second instrument with the
  sign of the exchange dropped (fermi counted as orbits, not as orbits with no fixed relabelling); nonzero in the
  pair count of one word (3 against 1). The plant fails if G5 passes with it.
- **G6 JOINT.** Every check names 3 occupants: the report carries the counts at 1, 2 and 3 occupants for each of
  the 3 statistics and each of the 3 reader placements, 27 cells, and none is blank. Plant: P4 above, which is
  equal on the first 2 rows and must differ on the third. The plant fails if a report with the third row copied
  from the second passes G6.

## 8. The second instrument, made separately

`conformance/unify/a9a_local_state/enumerate.mjs`, Node, written by an agent that has not seen `lean/CIRISHolon/LocalState.lean`
and is given section 2 and the tables of section 4 only. It uses no binomial formula: it lists every function
`Fin N -> Mode` on the box, takes orbits under relabelling (bose: the orbits; fermi: the orbits on which no
relabelling but the identity fixes a member), and counts. It builds the pair-sum and the relabellings as integer
matrices and takes the commutator exactly. It builds the read turn with exact rationals, `(cos, sin)` at `(4/5,
3/5)`, `(12/13, 5/13)` and `(1, 0)`, and reads `P T Q`. These are not the turn `pi/12`: the instrument checks the
algebra at rational turns, Lean's theorem covers every turn, and the difference is said here. It shares no code
with Lean and no arithmetic library beyond BigInt.

## 9. Runs, surprises, cost

Three runs, as in the block. A proof check is deterministic, so what is varied is the runner, the cache and the
machine; the second instrument varies the order of enumeration and the Node version. A run that differs from
another in any answer is itself a finding and stops the read.

A surprise large enough to run again, and to return to the research lead before anything is built on it: any
FORCED-BY-WALK answer; NONE-FITS on the walk's requirements; READER-FRESH-CLOSED; MODES-OTHER; any intended
statement REFUTED; the second instrument differing from Lean on any integer.

Cost: the Lean job took 12 min 15 s on run 49676200124; two CI runs are about 25 minutes of a shared runner. The
enumeration on the box is at most `(3 * 2 * 3)^4 = 104,976` functions, under a minute by estimate, not timed.
Nothing here runs over an hour. Run 1 needs the branch pushed: that is the research lead's word, and the stake
waits for it. Tasks, not durations: write `lean/CIRISHolon/LocalState.lean`; write the plants file and the audit pins; write
`conformance/unify/a9a_local_state/sigcheck.mjs`; have `enumerate.mjs` written separately; push on the lead's word; read the gates; read the rules.

The arithmetic a program can check before a reviewer is asked (`Audit/prereview_check.py`). The stake has no
numeric bar, so the block holds rule STAT as a count (with plant P3 on it: were U1 wrongly passed for bose, 2 would survive and the answer would move from FORCED to OPEN), the order in which STAT's answers are entered, the cited numbers and the files the work will write.

```prereview
[
 {"kind": "stake", "id": "STAT", "quantity": "the number of statistics in S_WU",
  "margin": 0.25, "margin_reason": "the quantity is a whole number from 0 to 3 and the bars sit halfway between whole numbers, so no reading is nearer a bar than 0.5",
  "regions": [{"name": "NONE", "hi": 0.5}, {"name": "FORCED", "lo": 0.5, "hi": 1.5}, {"name": "OPEN", "lo": 1.5}],
  "separates": [["uses collide", "one survives"], ["one survives", "uses do not select"]],
  "table": [{"hypothesis": "uses collide", "label": "U2 read on every pair", "reads": 0, "expect": "NONE"},
            {"hypothesis": "one survives", "label": "U1 and U2 as in section 4", "reads": 1, "expect": "FORCED"},
            {"hypothesis": "uses do not select", "label": "U1 leaves the list", "reads": 3, "expect": "OPEN"}]},
 {"kind": "plant", "id": "P3", "stake": "STAT", "lands": 2, "must": "OPEN"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "decided": ["yes", "no"], "S_W": ["0", "1", "2", "3"], "S_WU": ["0", "1", "2", "3"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}},
               {"id": "NOT-DECIDED", "when": {"decided": ["no"]}},
               {"id": "NONE-FITS", "when": {"S_W": ["0"]}},
               {"id": "NONE-FITS-ON-USE", "when": {"S_WU": ["0"]}},
               {"id": "FORCED-BY-WALK", "when": {"S_W": ["1"]}},
               {"id": "FORCED-BY-USE", "when": {"S_WU": ["1"]}},
               {"id": "OPEN-2", "when": {"S_WU": ["2"]}},
               {"id": "OPEN-3", "when": {"S_WU": ["3"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "4.52e-16", "source": "conformance/unify/RCA_N_WALKER_RESULTS.md"},
   {"value": "0.0218073", "source": "conformance/unify/RCA_CONTACT_TIER_RESULTS.md"},
   {"value": "31,008", "source": "conformance/unify/RCA_COLLECTIVE1_RESULTS.md"},
   {"value": "104,976", "source": "derived: (3 * 2 * 3)^4, the functions on the second instrument's largest box"}
 ]},
 {"kind": "new_files", "paths": [
   "lean/CIRISHolon/LocalState.lean",
   "lean/Plants/LocalStatePlants.lean",
   "conformance/unify/a9a_local_state/enumerate.mjs",
   "conformance/unify/a9a_local_state/sigcheck.mjs"
 ]}
]
```

## 10. Seen when this was written

Everything here was in view of the author before the freeze. Each comparison it bears on is sealed `after`.

- Counting done on paper while writing, not checked by any tool: at one fine cell with 2 spins, 2 occupants of one
  word are 4 (labelled), 1 (fermi), 3 (bose); 3 occupants of one word are 8, 0, 4; of words `w, w, w'` are 8, 2, 6.
  So the forecast for OCC3 and the port counts 24, 6, 18 were made with these in view. They are standard
  counting; the stake treats T-COUNT as settled by Mathlib and stakes the reading, not the arithmetic.
- U1 on paper: 2 labelled or bose occupants may share a mode, so U1 FAILS for both, and fermi HOLDS. So the
  forecast FORCED-BY-USE-FERMI is a reading of the list of section 4, made with the list in view. It turns on the
  two rulings listed underived in section 6.
- `read_exchange` on paper: `A ⊗ σx = σx ⊗ A` with `A^2 = 1` gives `A = ± σx`. Not checked.
- From the record, taken as generated: the labelled tiers (RCA-N-WALKER, 1 to 6 labelled spin-half walkers of one
  word charge, PAIR_B, `theta = pi/24`, `q = -1/3`; local contact through occupancy 5 against a Taylor exponential
  of the same pair-sum, 4.52e-16, which cannot see a three-body term); RCA-CONTACT-TIER (2 distinguishable
  walkers, determinant from 0 to 0.0218073 at L = 4; a pair one site off agrees with free exactly);
  RCA-COLLECTIVE-1 (the occupation fold is a quotient of the labelled run on a symmetric state, "it does not impose
  new particle statistics"; 31,008 against 2,097,152 amplitudes); the outside audit's section 1.8 (the three
  counts, none chosen) and its Theorem 2 (the copies never mix); RRA-1 (PAIR_B FAIL-SUPERSELECTION at L = 6, sealed
  before, 2 walkers of different word charges set by hand); `Ripples.pauli_cap` assuming the bound.
- Nothing has been seen of: a Lean file for A9a (none exists, by the search of section 0), a run of the second
  instrument, a CI run of anything in this stake.

## 11. LESSONS REGISTERED

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-SPINE-UNREAD, M-REGIME,
M-ABSENCE-CLAIMED-OF-A-STRUCTURE, M-SCREEN-SCOPE-UNSTATED, M-STALE-STANDING-VIEW, M-PLANT-SECTOR, M-PLANT-OBS,
M-CONTROL-CANNOT-FAIL, M-FOREIGN-DOMAIN-CORROBORATION, M-NONBIJECTIVE-STEP, M-INSTRUMENT-NOT-THE-STATEMENT,
M-VALIDATED-NOT-WIRED, M-BOUND-HYPOTHESIS-UNMET, M-VACUOUS-SUCCESS, M-RETRODICTION-AS-PREDICTION, M-BARE-CHARGE,
M-HOMOG, M-VOLUME-SCALE, M-PARITY-PROTECT, M-STALE-INSTRUMENT.

The three required rows first. Each application to A9a is the study's own reading, unreviewed.

| misfit | the lesson | how this plan would have repeated it | what in THIS stake stops it |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | One thing was studied alone for what only a set can hold; three searches retired. | By fixing the state of one walker (a site and a spin for each label, as the kernels hold it) and calling it the local state, then asking it for the statistics, the cap and the occupancy-three part. | The object staked is the SET: `Config st M N` and `CellIndex`, `N` occupants with their words, the copy as their sites' classes, the reader placed, over a beat of 3 frames (section 2). That one thing alone CANNOT hold the quantity is itself a staked theorem: `occ1_equiv` (W1), at `N = 1` the three statistics are one type. Gate G6 refuses a report without the 3-occupant row. The no-gos checked against the plan: it searches no one-body space and no external schedule; `frame_boundary_schedule_one_class` (offsets stay in one class modulo 3) agrees with W3 and the plan varies no schedule; `stationary_mixing_requires_distinct_reductions`, `heavyDoublet_comm_det` and `rank_one_no_CP` close mixing and CP on one reduction, and this stake claims neither (section 13). |
| M-READER-LEFT-OUT | The reader was put outside the system or replaced fresh, and what it carried was lost without a word. | By defining the cell's modes as spin x copy x word as the GANTT row words it, with no reader, as every tier on record does; A9b would inherit a state that drops the reader's record silently. | The reader is in the type: `ReaderPlace` is a parameter of `CellIndex` with no default, and G4 with plant P9 refuses a definition without the field `rdr`. The three readers are named: outside and fresh at each read (dropped with its record: 8/27 of the bit unwritten over 3 frames, `ReadStack.fresh_three_thirds`); a factor kept across the beat (`kept_three_thirds`, the bit whole; `KeptLeak.kept_fixed` on that carrier); an occupant. Rule READER reads which are closed (`fresh_not_closed`, W5, by `closure_iff`), plant P6. The stake also says where it does NOT know: the word is defined as a record of when the read falls (`StraightLine.lean:1085`), so the word may be the reader's kept record; no theorem says so, and it is listed in section 13. |
| M-JOINT-NOT-MEASURED | Readers were recorded one at a time and what they hold together was never asked; pairs can all see nothing where three see a whole bit. | By checking the definition on 1 and 2 occupants (where the record's tests live) and calling the extension fixed; `triple_invisible` is this shape. | The joint object is stated: the 3-occupant part of a cell, which no 1- or 2-occupant part holds; T-TRIPLE and `triple_void` speak of its SIZE and of nothing else. Three reads with the setting changed: 3 statistics by 3 occupancies by 3 reader placements, 27 cells, gate G6. Plant P4 is equal on pairs first and differs at three. What the theorem does not speak of, the generator's term at occupancy 3 and above, is in section 13 as not measured. |
| M-SPINE-UNREAD | A stake tested what the spine already proves. | By defining copies, words and the contact afresh and checking them. | Section 0 cites the spine by name; W1 to W5 take its theorems as premises; `sixteen_words`, `three_copies`, `collective_contact`, `port_count`, `triple_invisible` are used and not tested (section 12, settled by proof). |
| M-REGIME | A constant is a price in a regime. | By quoting a cap or a count as one number. | Every count carries its cell (fine or the walk's), its statistics and its words (T-CAP, `cap_regroup`); the beat's turn `pi/12` is named as assigned; the tiers' numbers carry labelled, one charge, PAIR_B, `pi/24`, `-1/3` (section 10). |
| M-ABSENCE-CLAIMED-OF-A-STRUCTURE | A structural choice was described as no input. | By reading "does not select a statistics sector" as nothing assumed. | `Stat.labelled` is one of the three candidates and is tested like the others; the stake writes "labelled, by the kernels' construction". |
| M-SCREEN-SCOPE-UNSTATED, M-STALE-STANDING-VIEW | "Not on the record" is a statement about the trees searched. | By writing that no Lean file fixes the state, with no scope. | Section 0 gives the grep, the tree, the commit and the date. |
| M-PLANT-SECTOR, M-PLANT-OBS | A plant must be nonzero where its gate reads. | CLOSURE-4's triple plant came void: it was not pair-equal. | Every plant of section 7 names what it is nonzero in; P4 is shown pair-equal before it is used. |
| M-CONTROL-CANNOT-FAIL | A control with no failing outcome cannot fail. | The occupancy-5 check compares the pair-sum with itself. | Each plant states the outcome that counts as it failing; the stake uses no tier number as a check. |
| M-FOREIGN-DOMAIN-CORROBORATION | A result from another field is not evidence here. | By standing on the harvested A9 ties (a lattice-gas cap, a file format) or on FERMION-0 (another substrate). | None is stood on (section 13). |
| M-NONBIJECTIVE-STEP | A step must be a bijection. | By a cap at which two arriving walkers have nowhere to go. | W2, `lift`, at every occupancy and at the cap. |
| M-INSTRUMENT-NOT-THE-STATEMENT, M-VALIDATED-NOT-WIRED | The instrument is not the statement; a validated thing may be wired to nothing. | By taking the labelled tiers' states as the state, or by a Lean state no kernel runs. | The tiers are not requirements (section 4); that no kernel runs this state is said in section 13 and is A14's tie. |
| M-BOUND-HYPOTHESIS-UNMET | Citing a theorem is not meeting its hypotheses. | By citing `pauli_cap` or `orbit_step` with their hypotheses unbuilt. | Section 3 lists which hypotheses the file constructs and which it does not. |
| M-VACUOUS-SUCCESS | True of nothing reads as true. | `collective_contact` at 3 occupants of one charge is true for fermi with spin alone because no such state exists. | The value VOID in section 4, kept apart from HOLDS. |
| M-RETRODICTION-AS-PREDICTION | A forecast written with the result in view is not a prediction. | The expected answers were written after the counting. | Section 10 says so and seals them `after`. |
| M-STALE-INSTRUMENT | A report's instrument may no longer be the one in the tree. | The walkers and collective kernels were rebuilt after their reports. | No tier number is stood on; section 13. |

Considered and judged not to apply, each with its reason: M-BARE-CHARGE (no charged or singlet state is read; the
words appear only in citations); M-HOMOG (no local against distant comparison; "local" here names the cell);
M-VOLUME-SCALE (no lattice size is extrapolated; the box is a check, not a limit); M-PARITY-PROTECT (the parity
of the allowed words and the pair's parity sector are cited, not read); M-BAR-FROM-THE-READ (no bar: every
comparison is EXACT); M-LOOP-BLIND, M-GAUGE-LAUNDER (no gauge quantity); M-EXTRAPOLATED-HOLE (nothing transferred
between regimes); M-BASE-RATE-OMITTED (no rate).

witness: `CIRISHolon.RelationalEndToEnd.closure_iff`, `CIRISHolon.RelationalEndToEnd.frame_boundary_schedule_one_class`,
`CIRISHolon.RelationalEndToEnd.stationary_mixing_requires_distinct_reductions`,
`CIRISHolon.RelationalEndToEnd.rank_one_no_CP`, `CIRISHolon.RelationalEndToEnd.heavyDoublet_comm_det`,
`CIRISHolon.ReadStack.kept_three_thirds`, `CIRISHolon.ReadStack.fresh_three_thirds`,
`CIRISHolon.KeptLeak.kept_fixed`, `CIRISHolon.ContactDensity.triple_invisible`,
`CIRISHolon.ContactDensity.collective_contact`, `CIRISHolon.ContactEndToEnd.port_count`,
`CIRISHolon.ForcedThree.classPlace_injective`, `CIRISHolon.ForcedThree.every_site_in_a_class`,
`CIRISHolon.StraightLine.sixteen_words`, `CIRISHolon.Ripples.pauli_cap`.
witness: none (the staked theorems of section 3 do not exist yet; they are what the work writes, and G1 to G4 check them)

## 12. Stood on, and taken as generated, for the strengthening pass

Settled by proof, not tested again (each on origin/main in the built target, CI's Lean job green on 2de214ec; not
elaborated here; statements taken as generated, not re-checked, 8 of them spot-read by the soundness step):
`triple_invisible`; `collective_contact` and `contact_phase` in their conditions (labelled family, one word charge,
pair-additive sum, `J` and `M` supplied); `conserved_iff`; `port_count`; `sixteen_words`; `three_copies`,
`classPlace_injective`, `every_site_in_a_class`, `step_three_keeps_class`; `closure_iff`; `kept_three_thirds`,
`fresh_three_thirds`; `pauli_cap` under its hypotheses; the three counting formulas (Mathlib, names unchecked).

Taken as generated, not re-checked, each carried with its limit:
- conformance.unify.rca_n_walker.s4, .s4_2, .s1_3 (unsealed; s1_3's figures not traced to a kept file).
- conformance.unify.rca_collective1.s0, .s1, .s1_2, .s3_2 (unsealed; s0 told twice).
- conformance.unify.rca_contact_tier.s0, .s0_2, .s4_3 (2 distinguishable walkers; unsealed).
- conformance.unify.rca_cluster.s3_5, .s2_4; rca_kernel_bridges.s1; rca_causal_check.s0;
  rca_gauge_cone1_obstruction.s3; rca_gauge_cone1.s0_2; word_cost.s7.
- conformance.unify.relational_return_algebra1.s2, .s2_2, .s3_3 (sealed before; 2 walkers; figures not traced).
- conformance.unify.effective_cone1.s6_2 (a lesson only: read under an amendment made after a look).
- steelman.l45, l50, l55, l75, l83 (written from an evaluation no person has reviewed).
- credits.2026_12.none_integrable_occ3 (a narrow search; weak background).
- `conformance/gravity/MISFITS.md` rows 15, 30, 41, 61, 69, 70, 73, 88, 91, 94 to 98 (the three relational rows
  were added after the harvest; the commit that requires them in every stake, 42f53a55, is not in this branch).
- `RCA_N_WALKER_RESULTS.md:3-7`, `RCA_KERNEL_BRIDGES.md:50, 56`, `RCA_COLLECTIVE1_RESULTS.md:35, 127`,
  `ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md:15-17, 166, 1097, 1799`, `STEELMAN.md:89` (no record id for the
  first and the last).
- `GANTT.md:126-127`, `study/forward/GANTT_REEVALUATION.md:10`, `WEAK_LINKS.md`, `END_TO_END_AUDIT_M4.md`,
  GANTT_PATH_AUDIT.md (beside the worktrees, outside the tree) (unreviewed drafts or pages awaiting a ruling; none is a record).

## 13. Not claimed

- Not claimed: that the walk forces any statistics. FORCED-BY-USE says what the record's theorems already take;
  the derivation of the exchange rule from the walk is owed whatever this stake finds, and is named here as a run
  owed (the exchange of two occupants read on the joint walk).
- Not claimed: anything about the encounter. The form of the pair generator, its charge dependence for two
  different words, that it is the identity on a lone walker, that it vanishes off-site, and the term at occupancy
  3 and above are A9b's. This stake gives A9b the spaces they are stated on. The term at occupancy three is not
  measured and not derived here or anywhere on the record searched.
- Not claimed: whether an encounter changes a word or mixes copies (A10). Under W3 two occupants of different
  copies are at different fine sites; whether they meet is the off-site question, not answered here.
- Not claimed: that the word is, or is not, the reader's record; that the reader is a walker.
- Not claimed: that any kernel runs this state. No kernel was read. The joint of three occupants has not been
  measured by any kernel under any choice but labelled with the pair-sum assumed.
- Not claimed: that Lean was run. The check is CI's, after a push the research lead has not yet given.
- Not stood on: conformance.water_observatory.rung2_a2.s3_2, disputed (its tie to A9 waits for a person).
- Not stood on: `lean/CIRISHolon/ReadEntropy.lean`, unchecked (branch only, no CI run).
- Not stood on: `lean/CIRISHolon/SixSpin.lean`, unchecked (outside the built target).
- Not stood on: CIRISOntology Core/Third.lean (`pairwise_blind_to_parity`, `third_sees_parity`), unchecked (not
  on this machine); the parallel with `triple_invisible` rests on the registry row's words only.
- Not stood on: `kernel_walkers_simd.wasm` and `kernel_collective_simd.wasm` as named by their reports, changed
  (rebuilt after the reports); `kernel_relational_simd.wasm` as run by RRA-1 and EFFECTIVE-CONE-1, unchecked (no
  digest in the reports). The plan needs none of them: no number of any tier enters a rule or a gate.
- Not stood on: the harvested A9 ties from other fields (atomworld carrier v2, water observatory), and FERMION-0
  (another substrate): background at most.

## 14. Which later task takes which answer

| answer | A9b | A10 | A14, A11 |
|---|---|---|---|
| STAT fermi (by walk or by use) | the pair generator acts on 1 amplitude for a pair of one word (6 ports a beat) and 4 for two words (24); the one-charge collective identity has no state at 3 and above with spin alone; the open term lives on mixed-word triples only, the case `ContactDensity.lean:5` excludes | words must be carried by the occupants for the encounter to pass to the space (W4) | the labelled tiers are instruments on a larger space; the tie to a kernel is the antisymmetric part; the count is `choose (d V) N` |
| STAT bose | 3 amplitudes for a pair of one word (18 ports), no cap, the term open at every occupancy from 3 | as above | the occupation fold of RCA-COLLECTIVE-1 becomes the state, not a quotient |
| STAT labelled | 4 amplitudes (24 ports), no cap, the term open at every occupancy from 3; `Ripples.pauli_cap`'s hypothesis is then false of this state and the page that uses it is owed a ruling | a charge may sit on the label | the tiers are the state; `(d V)^N` |
| STAT open or NONE-FITS | A9b is written for each survivor, or waits on the research lead's ruling on U1 and U2 | waits | wait |
| READER-KEPT-FACTOR, READER-OCCUPANT, READER-KEPT-OPEN | the encounter is stated on a state that holds the reader; for OCCUPANT the reader counts toward occupancy and the read is an encounter | whether the word is the reader's record is asked there | the kernel state gains the reader's bit |
| READER-FRESH-CLOSED or READER-NONE-CLOSED | a surprise: returns to the research lead before A9b is written | waits | wait |
| MODES WORD-OPEN | both cap tables given: 2 for each word and 32 at a fine cell, 6 and 96 at the walk's cell | decides the name | either |
| OCC3-VOID | the pair generator is the whole encounter at a cell; the term `triple_invisible` leaves open has nothing to act on | | |
| OCC3-MIXED-ONLY, OCC3-LIVE-SAME, OCC3-SPLIT | the term must be derived on the triples named | | the finite-density read needs it |
