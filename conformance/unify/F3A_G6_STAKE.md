# F3a (G6): what a contact must do to turn the walk, and whether a meeting of two can. STAKE DRAFT 1

DRAFT 1, written 2026-12-19 by the forward study of GANTT task F3a (G6 of campaign 148, for 44 and 133). Not
frozen. No person has reviewed it, and no adversarial reader has read it. It changes nothing frozen and moves no
row. This is a stake for Lean theorems, with one finite computation in exact arithmetic beside them; it is not a
kernel read, so it names no kernel tier. The instrument of record is the proof checker (CI's job "Object contract
(Lean)" with `Audit/AxiomAudit.lean`). The intended statements are written as signatures in
`conformance/unify/f3a_runs/F3aSignatures.lean`, outside `lean/CIRISHolon/` and out of the root import, and that file
was checked here before this draft was returned: `lake env lean ../conformance/unify/f3a_runs/F3aSignatures.lean`
from `lean/`, exit 0, 0 errors, 11 declarations with the proof owed (`sorry`), on Lean 4.14.0 with the pinned
Mathlib. Section 11 says what was seen before it was written, which is a lot: an unreviewed draft of this same task
landed in the worktree during step 2.

## The stake block

```
task: F3a
experiment: contact.f3a.g6
campaign: 148
status: draft 1, not frozen, unreviewed
frozen_at: at freeze
rule.CLOSED.quantity: whether frame_walk_closed (section 3.1) is in the built library and the axiom audit passes on it: the walk's frame at (t1,t2,t3) equals (cos f3 cos f2 cos f1, cos f3 cos f2 sin f1, cos f3 sin f2, sin f3) with fa = pi ta / 16
rule.CLOSED.answers: NOT-DECIDED | REFUTED (a checked mode where a component differs) | PROVED-AS-STATED | PROVED-ADDED (kind named, section 3.4)
rule.CLOSED.expected: PROVED-AS-STATED
rule.CLOSED.chance: missing: the research lead rules no chances on this lane
rule.CONST.quantity: whether constant_kick_iff (a kick the same at every mode is the turn at setting m at every mode exactly when (s, m) mod 32 is one of the four of signKicks) is in the built library with its companions frame_eq_one_iff, kick_c1, kick_c2, kick_c3, and the audit passes
rule.CONST.answers: NOT-DECIDED | REFUTED (a fifth pair, or one of the four, checked against the staked list; the list that builds named beside it) | PROVED-AS-STATED | PROVED-ADDED (kind named)
rule.CONST.expected: PROVED-AS-STATED
rule.CONST.chance: missing: the research lead rules no chances on this lane
rule.MEMBER.quantity: whether local_contact_frame_turn_iff (a one-walker contact diagonal in position that sends each mode to exactly one mode is the turn at setting m at every mode, at the frame level, exactly when its one kick and m are a sign kick) is in the built library and the audit passes
rule.MEMBER.answers: NOT-DECIDED | REFUTED (a checked contact and setting against it) | PROVED-AS-STATED | PROVED-ADDED (kind named)
rule.MEMBER.expected: PROVED-AS-STATED
rule.MEMBER.chance: missing: the research lead rules no chances on this lane
rule.MEET.quantity: whether the three pair statements meet_kernel_eq, meet_one_to_one_iff (3 or more positions) and meet_turns_only_undriven, with pairing_exists for the grid, are in the built library and the audit passes
rule.MEET.answers: NOT-DECIDED | REFUTED (which of the three, with the checked counterexample) | PROVED-AS-STATED (all four declarations) | PROVED-ADDED (kind named, which declaration)
rule.MEET.expected: PROVED-AS-STATED
rule.MEET.chance: missing: the research lead rules no chances on this lane
rule.AFFINE.quantity: the set of triples (m, D, c) in (Z/32)^3 x (Z/32)^3 x (Z/32)^3 with frame(D1 k1 + c1, D2 k2 + c2, D3 k3 + c3) = frame(m1 k1, m2 k2, m3 k3) at all 32,768 modes k, computed in exact arithmetic in Z[zeta], zeta = exp(i pi / 32)
rule.AFFINE.answers: COULD-NOT (a gate of section 8 red, or the enumeration not complete within one hour) | SIGN-ONLY (exactly the 131,072 triples (m, eps m, c_eps), eps one of the four sign patterns) | SIGN-PLUS (those and others; the others listed with their m) | SIGN-OTHER (some (m, eps m, c_eps) missing; listed)
rule.AFFINE.expected: SIGN-ONLY
rule.AFFINE.chance: missing: the research lead rules no chances on this lane
rule.FIBRES.quantity: the histogram of fibre sizes of t -> frame(t) on the 32,768 modes of the 32-grid, in exact arithmetic
rule.FIBRES.answers: COULD-NOT (a gate red) | PENCIL (exactly 7,200 fibres of 4, 30 of 64 and 2 of 1,024: 7,232 frames) | OTHER (any other histogram, printed)
rule.FIBRES.expected: PENCIL
rule.FIBRES.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 this Mac: lake env lean CIRISHolon/ContactTurn.lean, then lake env lean Audit/AxiomAudit.lean, then the exact enumerator in natural order (m from 0 to 32767); run 2 CI's Lean job on the same commit on a fresh runner from its caches; run 3 this Mac: the exact enumerator in reversed order of m with the frame key written as a sorted canonical string in place of the packed integer key. A run not made is named in the result and the rules are read from the runs made, marked "1 of 3" or "2 of 3"
rerun: CI's job "Object contract (Lean)" of .github/workflows/verify.yml on the commit; by hand from lean/: lake env lean CIRISHolon/ContactTurn.lean and lake env lean Audit/AxiomAudit.lean; then node conformance/unify/f3a_runs/statement_check.mjs; then node conformance/unify/f3a_runs/frame_exact.mjs --order natural and --order reverse; then node conformance/unify/f3a_runs/affine_float.mjs and node study/forward/contact.f3a.g6/frame_fibres.mjs (the second instrument)
cost: writing the Lean about 6 hours by estimate, not timed; each lake env lean minutes; the exact enumeration estimated under 30 minutes and stopped at one hour (AFFINE reads COULD-NOT, the case returns to the research lead); CI's cap 60 minutes (.github/workflows/verify.yml:75); no run expected over one hour
```

## 0. The spine and the record, read first

The spine step this reads is the hand's: `StraightLine.lean`'s whole-hop step as `ForcedThree.lean` states it, and
the frame of `Drive.lean` and `DriveProgram.lean`. Each file named here is unchanged from origin/main fd430a56 in this
worktree (the soundness table `study/forward/contact.f3a.g6/SOUNDNESS.tsv`, commit b801b342, checked the bytes and
elaborated each file alone with `lake env lean`; taken as generated, not re-checked here).

- `ForcedThree.kick_proportional_is_turn` (ForcedThree.lean:118): with `AddsAngles`, a kick from `k` to
  `k + (m - 1) k` on each axis gives `frame = driven` at setting `m`. One direction only. Its docstring (lines 31 and
  33) and STEELMAN line 805 say "exactly when".
- `DriveProgram.lean`: `AddsAngles` (:73), `frame t = turn0 t1 · turn1 t2 · turn2 (2 t3) · turn1 t2 · turn0 t1` (:77),
  `driven` (:82), `driven_frame_scaled_mode` (:110, `driven m k = frame (m k)`), `Period32` (:178),
  `frame_period_32_mul` (:206), `walkTurn a j = qrot a (π j / 32)` (:288) with
  `qrot a θ = cos θ + sin θ e_a` (:243), `walk_adds` (:293), `walk_period32` with `z = -1` (:303). `frame` takes the
  turns and three whole numbers and nothing else: no read and no strength enters it.
- `ClosedGroupHand.kept_is_not_drive` (:98): three kept partners reach only the settings `+1` and `-1` along an
  axis; `branch_kick` (:81): their kick is `0` or `-2 k_a`.
- `RelationalEndToEnd.lean`: `frame_boundary_schedule_one_class` (:125), `stationary_mixing_requires_distinct_reductions`
  (:144), `heavyDoublet_comm_det` (:158), `rank_one_no_CP` (:179).
- `ContactDensity.triple_invisible` (:105): a three-body term vanishes on occupancies 0, 1 and 2, so pair tests do not
  fix the set's term. `Contact.pair_kept_iff` (:151): the two things a contact makes, before and after its kick.
- `ReadStack.kept_three_thirds` (:55) against `fresh_three_thirds` (:71); `KeptLeak.end_form` (:105).
- The unreviewed draft `lean/CIRISHolon/F3aDraft.lean` (commit 6604916a, not in the root): Part A
  `kick_turn_iff_same_frame`, `kick_turn_of_congr_32`, `FrameInjMod32`, `kick_turn_iff_of_inj`; Part B
  `walk_constant_kick_reverses` (the kick `(0,16,16)` gives setting `(1,1,-1)` at every mode), `walk_not_inj`,
  `walk_kick_not_exactly_proportional`; Part C `circulant_kick_constant`, `constant_kick_proportional_iff`,
  `local_contact_turns_only_undriven`; Part D `meeting_contact_kick_iff` (on relative modes, assuming the matrix
  `1 + cJ`), `partner_pays_the_kick`. Elaborated here by step 3's check, standard axioms only.

**What no proof says.** No checked statement gives the walk's frame in closed form, the identity's fibre, the list of
constant kicks beyond `(0,16,16)`, the meeting contact's kernel in pair modes, or anything about a contact with an
inner space. The trees searched: `lean/CIRISHolon` at 7f57d51c, the two harvested CIRISHolon stores of CIRISStudy,
`study/forward`. The float scan `study/forward/contact.f3a.g6/frame_fibres.mjs` and its Python twin in the scratchpad
saw the fibres and the four constant kicks; no exact count exists.

## 1. The question

GANTT.md:150: "F3a is G6: prove in Lean what a contact must do to be the turn of `kick_proportional_is_turn` at every
mode, and whether a contact acting only where two things meet does it." GANTT.md:241 words G6 the same. F3b (row 150)
constructs that contact on the multi-walker kernel; G7 (row 242) sends a tagged thing through partners carrying it and
reads the momentum of both; B4 (row 152) takes F3's contact as the mechanism that holds the read at `λ*`.

So F3a has two halves:

1. **(i) What a contact must do.** The converse the steelman words as "exactly when" is false on the walk (the draft's
   `walk_kick_not_exactly_proportional`, unreviewed). What is true without more is `kick_turn_iff_same_frame`: a kick
   is the turn exactly when it lands in the frame's fibre of `m k`. So (i) is answered by knowing the fibres. This
   stake asks for them in closed form (CLOSED), for the full list of kicks that are the same at every mode (CONST),
   for the list of kicks affine on each axis (AFFINE, computed), and for the histogram (FIBRES, computed).
2. **(ii) Whether a meeting of two can do it.** A member alone first: a one-walker contact diagonal in position
   reaches exactly the four sign settings at the frame level (MEMBER). Then the pair: a contact that is the identity
   where the two are apart and `W` where they meet (MEET).

## 2. The thing studied, and its edges

The thing studied is two families of statements about finite groups and the unit quaternions:

- **The frame side** (CLOSED, CONST, MEMBER, AFFINE, FIBRES): `Drive.frame walkTurn` on whole numbers, read modulo 32
  (Period32), and maps of the 32-grid of one walker's modes. A "contact" there is a map of one walker's modes; the
  turn is equality of the frame the thing feels after the kick with the driven frame at its mode before.
- **The pair side** (MEET): functions on pairs of positions in a finite abelian group `X` with values in an inner space
  `ℂ^ι`, the meeting contact `V = 1` off the diagonal `x₁ = x₂` and `W` on it, and its kernel between pair modes
  through a `Pairing` (plane waves with orthogonality).

Its edges, so that the thing proved is the thing named:

- Nothing here is a kernel read, a rate, a strength or a mass. The setting `m` is a whole number read modulo 32 (or a
  map `μ : X →+ X` on the pair side); B4's `λ*` is a real number in `(0, 1]`, and nothing here joins the two.
- "Sends a mode to exactly one mode" is the draft's notion of a kick and is kept. A contact that spreads one mode over
  several is outside CONST and MEMBER, and on the pair side MEET part 2 says the meeting contact always spreads unless
  it is the identity. A contact acting on a correlated pair state (not a product of plane waves) is outside MEET.
- The statements are about one application of the contact. After a kick to `m k` the thing feels `frame (m k)` at
  every later frame until the next contact. A contact applied at every frame would compound (`m^n k`); no statement
  here covers that, and F3b must say which it builds.
- The pair side is stated for a pair. Three or more partners at one place are outside it (`triple_invisible`).
- The frame is the group element of `DriveProgram.lean`, in the unit quaternions, sign included (period 32, not 64,
  because the palindrome's signs cancel); the SU(2) and SO(3) distinction is not used.

## 3. The intended statements

To be written in a new file `lean/CIRISHolon/ContactTurn.lean`, namespace `CIRISHolon.ContactTurn`, importing
`CIRISHolon.ForcedThree`; one import line added to `lean/CIRISHolon.lean`; pins `assert_standard_axioms` added to
`lean/Audit/AxiomAudit.lean` (added lines only, G0). The draft's Parts A, C and D move into the new file unchanged in
statement; `F3aDraft.lean` is then deleted in the same commit, and its Part B theorems become corollaries of
`kick_c1`. No other existing file is edited. The signatures below are copied from
`conformance/unify/f3a_runs/F3aSignatures.lean`, which typechecks (exit 0 here).

### 3.1 Rule CLOSED

```lean
noncomputable def phi (t : ℤ) : ℝ := π * t / 16

theorem frame_walk_closed (t₁ t₂ t₃ : ℤ) :
    ((frame walkTurn t₁ t₂ t₃ : (ℍ[ℝ])ˣ) : ℍ[ℝ]) =
      QuaternionAlgebra.mk (cos (phi t₃) * cos (phi t₂) * cos (phi t₁))
        (cos (phi t₃) * cos (phi t₂) * sin (phi t₁)) (cos (phi t₃) * sin (phi t₂)) (sin (phi t₃))
```

The pencil, written for this stake and checked by no machine: with `A = cos a + sin a i` (`a = π t₁/32`),
`B = cos b + sin b j` (`b = π t₂/32`), `C = cos g + sin g k` (`g = π t₃/16`), `BCB = cos g cos 2b + cos g sin 2b j +
sin g k` (the `i` terms cancel, `jk = i`, `kj = -i`), and `A X A` leaves the `j` and `k` parts of `X` alone and
multiplies its real part by `A² = cos 2a + sin 2a i`. So the frame is the point of the 3-sphere in hyperspherical
coordinates `(φ₃, φ₂, φ₁) = (π t₃/16, π t₂/16, π t₁/16)`.

### 3.2 Rule CONST

```lean
theorem kick_c1 (k₁ k₂ k₃ : ℤ) : frame walkTurn k₁ (k₂ + 16) (k₃ + 16) = frame walkTurn k₁ k₂ (-k₃)
theorem kick_c2 (k₁ k₂ k₃ : ℤ) : frame walkTurn (k₁ + 16) (k₂ + 16) k₃ = frame walkTurn k₁ (-k₂) k₃
theorem kick_c3 (k₁ k₂ k₃ : ℤ) : frame walkTurn (k₁ + 16) k₂ (k₃ + 16) = frame walkTurn k₁ (-k₂) (-k₃)

def idFibre : Finset (ZMod 32 × ZMod 32 × ZMod 32) := {(0, 0, 0), (0, 16, 16), (16, 0, 16), (16, 16, 0)}
theorem frame_eq_one_iff (t₁ t₂ t₃ : ℤ) :
    frame walkTurn t₁ t₂ t₃ = 1 ↔ ((t₁ : ZMod 32), (t₂ : ZMod 32), (t₃ : ZMod 32)) ∈ idFibre

def signKicks : Finset ((ZMod 32 × ZMod 32 × ZMod 32) × (ZMod 32 × ZMod 32 × ZMod 32)) :=
  {((0, 0, 0), (1, 1, 1)), ((0, 16, 16), (1, 1, -1)), ((16, 0, 16), (1, -1, -1)), ((16, 16, 0), (1, -1, 1))}
theorem constant_kick_iff (s₁ s₂ s₃ m₁ m₂ m₃ : ℤ) :
    (∀ k₁ k₂ k₃ : ℤ,
        frame walkTurn (k₁ + s₁) (k₂ + s₂) (k₃ + s₃) = driven walkTurn m₁ m₂ m₃ k₁ k₂ k₃) ↔
      (((s₁ : ZMod 32), (s₂ : ZMod 32), (s₃ : ZMod 32)),
        ((m₁ : ZMod 32), (m₂ : ZMod 32), (m₃ : ZMod 32))) ∈ signKicks
```

The pencil: the closed form is unchanged by `σ₁ : (φ₁, φ₂, φ₃) → (φ₁, φ₂ + π, π − φ₃)` and
`σ₂ : (φ₁ + π, π − φ₂, φ₃)`, which in steps are the three `kick_c`. The only-if: `k = 0` puts `s` in `idFibre` (the
closed form equals `1` only when `sin φ₃ = 0`, `cos φ₃ sin φ₂ = 0`, `sin φ₁ = 0` and the product of the three cosines
is `+1`); for each `s = c_ε`, `kick_c` turns the hypothesis into `frame (ε k) = frame (m k)`, and the unit modes
`e₁`, `e₂`, `e₃` give `e^{iπ m₁/16} = e^{iπ/16}` and so on, which fix `m ≡ ε` modulo 32.

### 3.3 Rule MEMBER

```lean
abbrev Z3 := ZMod 32 × ZMod 32 × ZMod 32
noncomputable def frameZ (t : Z3) : (ℍ[ℝ])ˣ := frame walkTurn (t.1.val : ℤ) (t.2.1.val : ℤ) (t.2.2.val : ℤ)
noncomputable def drivenZ (m : ℤ × ℤ × ℤ) (k : Z3) : (ℍ[ℝ])ˣ :=
  driven walkTurn m.1 m.2.1 m.2.2 (k.1.val : ℤ) (k.2.1.val : ℤ) (k.2.2.val : ℤ)

theorem local_contact_frame_turn_iff {α : Type*} [Zero α] (g : Z3 → α)
    (hone : ∀ k : Z3, ∃! k' : Z3, g (k' - k) ≠ 0) (m : ℤ × ℤ × ℤ) :
    (∀ k k' : Z3, g (k' - k) ≠ 0 → frameZ k' = drivenZ m k) ↔
      ∃ s : Z3, (s, ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32))) ∈ signKicks ∧
        ∀ k k' : Z3, g (k' - k) ≠ 0 ↔ k' = k + s
```

The route: the draft's `circulant_kick_constant` gives one kick `s`; `frame_period_32_mul` moves between `ℤ` and the
grid; CONST finishes. What it says, in words: a contact that one walker carries, acting the same at each place
(diagonal in position), turns the walk at every mode only at the four sign settings `(1, ±1, ±1)`, and then with the
kick named (a staggered phase `(-1)^{x₂+x₃}` and its two siblings). No setting with `|m_a| ≥ 2` and no setting with
`m₁ ≠ 1` is reached by it.

### 3.4 Rule MEET

```lean
structure Pairing (X : Type*) [AddCommGroup X] [Fintype X] [DecidableEq X] where
  χ : X → X → ℂ
  add_right : ∀ p x y, χ p (x + y) = χ p x * χ p y
  add_left : ∀ p q x, χ (p + q) x = χ p x * χ q x
  orth : ∀ p, ∑ x, χ p x = if p = 0 then (Fintype.card X : ℂ) else 0

theorem pairing_exists (N : ℕ) [NeZero N] [DecidableEq (ZMod N)] :
    Nonempty (Pairing (ZMod N × ZMod N × ZMod N))

noncomputable def meetKernel (P : Pairing X) (W : Matrix ι ι ℂ) (p' p : X × X) : Matrix ι ι ℂ :=
  ∑ x₁ : X, ∑ x₂ : X,
    (P.χ (-p'.1) x₁ * P.χ (-p'.2) x₂ * P.χ p.1 x₁ * P.χ p.2 x₂) • (if x₁ = x₂ then W else 1)

theorem meet_kernel_eq (P : Pairing X) (W : Matrix ι ι ℂ) (p' p : X × X) :
    meetKernel P W p' p =
      (if p' = p then ((Fintype.card X : ℂ) ^ 2) • (1 : Matrix ι ι ℂ) else 0) +
        (if p'.1 + p'.2 = p.1 + p.2 then (Fintype.card X : ℂ) • (W - 1) else 0)

theorem meet_one_to_one_iff [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X) (W : Matrix ι ι ℂ) :
    (∀ p : X × X, ∃! p' : X × X, meetKernel P W p' p ≠ 0) ↔ W = 1

theorem meet_turns_only_undriven [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X)
    (W : Matrix ι ι ℂ) (μ : X →+ X)
    (h : ∀ k b : X, ∀ p' : X × X, meetKernel P W p' (k, b) ≠ 0 ↔ p' = (μ k, b + k - μ k)) :
    W = 1 ∧ μ = AddMonoidHom.id X
```

The bound `3 ≤ card X` is derived, not chosen: at `card X = 2` with `ι` one point and `W = −1`, the block at `p' = p`
is `N² + N(W − 1) = 4 − 4 = 0` and the one other pair mode of the same total has block `−4`, so the contact sends each
pair mode to exactly one other: a swap. With `N ≥ 3` there are `N − 1 ≥ 2` other pair modes of the same total and each
block is `N (W − 1) ≠ 0` when `W ≠ 1`. The kernel is the pencil `Σ χ(p₁ − p₁')(x₁) χ(p₂ − p₂')(x₂) [1 + δ(x₁ = x₂)(W − 1)]`.

### 3.5 Candidates where a choice is open, and the added kinds

- **K-PERIOD**: a statement that holds only for representatives in `[0, 32)`, or with an added congruence.
- **K-NONDEG**: a statement that needs the degenerate modes left out (`t₂` or `t₃` in `{8, 24}`, where the closed form
  loses `φ₁` or `φ₁, φ₂`).
- **K-CARD**: MEET needs more than `3 ≤ card X`.
- **K-INNER**: MEET needs `W` scalar, unitary, or `ι` a single point.
- **K-PAIRING**: `Pairing` needs a further field (for example `χ p x = χ x p`) for part 1 to go through.
- **K-MEMBER**: MEMBER needs more than `hone` (for example `α` a field and `g` a group character).
- The quaternion constructor: the pinned Mathlib's `QuaternionAlgebra.mk` takes four components (`DriveProgram.qrot`
  uses it so); a later Mathlib with three coefficient parameters is not the pinned one.
- A kick that spreads, a correlated pair state, and a contact applied at every frame are not candidates: section 2
  puts them outside, and section 13 hands them on.

## 4. The rules

For each Lean rule (CLOSED, CONST, MEMBER, MEET): PROVED-AS-STATED means the declarations of section 3 are in the built
library with the signatures of section 3 (G4 compares them), each pinned by `assert_standard_axioms`, the audit passes,
and the gates of section 8 are green. PROVED-ADDED means a declaration that differs from the staked one by exactly one
named kind of section 3.5 is in the built library and the staked one is not; the kind is named. REFUTED means a
checked counterexample to the staked statement is in the built library (an `example` or `theorem` proving its
negation, or proving a named instance false), and the form that does build is named beside it. NOT-DECIDED means a
gate is red, or none of the three is in the built library when the run ends. Exactly one fires per rule, read in the
order REFUTED, PROVED-AS-STATED, PROVED-ADDED, NOT-DECIDED.

For each computed rule (AFFINE, FIBRES): the read is the exact enumerator's, on run 1 and run 3. COULD-NOT fires if a
gate of section 8 is red, if runs 1 and 3 differ, or if the enumeration does not finish within one hour. Otherwise the
answer is the one whose set or histogram matches exactly, and SIGN-OTHER or OTHER covers everything else. The second
instrument's count is not the read; it enters G6.

Rule AFFINE's triple set: `eps` runs over `(1,1,1)`, `(1,1,-1)`, `(1,-1,-1)`, `(1,-1,1)`, `eps m` is the product axis by
axis modulo 32, and `c_eps` is the kick of `signKicks` paired with `eps`. Distinct `eps` give distinct `c_eps`, so the
staked set has exactly `4 × 32,768 = 131,072` triples. The "if" half is a corollary of `kick_c1` to `kick_c3` at
`u = eps m k`; the enumeration is what decides the "only if" over the affine class, and no Lean proof of that half is
staked.

## 5. What the theorems must NOT assume

So that the conclusion is not put in by hand. G4 greps items 1 to 4 and 8 on the binders.

1. No binder of CONST, MEMBER or AFFINE states that the kick is proportional to the mode, or that the frame is one to
   one (`FrameInjMod32`): the first is the claim under test, the second is false on the walk.
2. No binder carries a read, a strength, `λ*`, R-ONE (a read's rate is a mass), `CompoundKeep.Kb` as mass, HAND-6,
   HAND-8 or HAND-9 numbers, or `Paid1.contactStep`.
3. No binder of MEET assumes the meeting kernel's form (`1 + cJ` or any other): that is `meet_kernel_eq`'s conclusion,
   which the draft assumed.
4. No binder assumes the pair state is a product, a partner reduced to a potential, or a set term beyond the pair.
5. The DRIVE-PROGRAM-1 counts (172,800 and 524,288) and the float scan are not premises; they are seen, section 11.
6. That the record's reads move: `nu_derive1.s1` says none does.
7. That `W` is small, or `μ` invertible.
8. No `axiom`, no `sorry`, no `native_decide` in `ContactTurn.lean`. `decide` on small finite statements is allowed.

What the theorems CONSTRUCT and what they do not (M-BOUND-HYPOTHESIS-UNMET): MEMBER's and MEET's hypotheses are
constructed on the grid in the run only as named instances (G5: the staggered phase for MEMBER; `X = ZMod 3`,
`ι` one point, `W = 1` for MEET). No hypothesis is constructed on a walker state of the kernel; that is F3b's.

## 6. The relational frame: one alone, the pair, the set, and the reader

- **What one walker alone holds:** its mode `k` and the frame it feels. MEMBER decides what a contact it carries alone,
  acting the same at each place, can do: exactly the four sign settings, with the kick named. So for those four
  settings one alone suffices, proved or refuted by MEMBER; for every other setting it does not.
- **What only the pair holds:** the transfer between the two, the meeting place, and the total mode. The draft's
  `partner_pays_the_kick` shows that with the total kept, a kick to `m k` on the tagged thing is a change of
  `-(m − 1) k` on the partner, set by the tagged thing's mode. MEET decides whether a meeting contact on a pair in
  plane waves can make that transfer: staked, it cannot unless it is the identity.
- **What the set holds:** the setting `m` itself, as the drive holds it (an external schedule, `driven`), and any term
  beyond pairs (`triple_invisible`). `frame_boundary_schedule_one_class` says an external frame-boundary schedule
  stays in one class; this stake searches no external schedule for a turn. It proves a negative on one-body contacts
  (MEMBER) and on the pair in plane waves (MEET), and names the set's routes as F3b's (section 13).
- **The reader.** On the frame side the reader of the frame is the tagged thing itself at its mode after the kick,
  kept across every frame from the kick to the next contact; `frame` has no read in it (DriveProgram.lean:77), so no
  read's reader enters the statements, and `kept_three_thirds` against `fresh_three_thirds` does not bear on them. On
  the pair side the reader reads both walkers' modes: `meetKernel` is a kernel on pair modes, and a reader of the
  tagged thing alone drops the partner's mode `b'` and the conservation of the total. G7's "read the momentum of
  both" is where the dropped part would be read.

## 7. The bars, each derived or listed as underived

- Every Lean rule is EXACT: a proof checks or it does not. No tolerance.
- The grid 32: derived, `Period32` (DriveProgram.lean:178) and `walk_period32` with `z = -1` (:303); the frame's
  period on each axis is 32 (`frame_period_32_mul`, :206).
- The bound `3 ≤ card X`: derived, section 3.4 (the swap at `card X = 2`).
- The staked histogram and the 131,072: derived by pencil from the closed form (section 3.1): generic modes
  `30 × 30 × 32 = 28,800` in fibres of 4 (the orbit of `σ₁`, `σ₂`); `t₂ ∈ {8, 24}` with `t₃ ∉ {8, 24}`,
  `2 × 30 × 32 = 1,920` modes in 30 fibres of 64; `t₃ ∈ {8, 24}`, `2,048` modes in 2 fibres of 1,024. They are the
  claims under test, not bars; they also match the float scan seen (section 11), so that agreement is sealed `after`.
- The exact enumerator: equality in `Z[ζ]/(ζ^32 + 1)` with entries scaled by a power of two, no tolerance.
- The second instrument's tolerance `1e-9` on a frame difference: UNDERIVED, for the research lead. It decides no
  answer: the read is exact, and the float tool enters only G6's agreement.
- The one-hour stop on the enumeration: UNDERIVED, affordability (CLAUDE.md's rule that a run over an hour returns to
  the research lead).

## 8. Gates, each with its planted fault

A red gate means no rule is read. Plants that must FAIL the checker live in `conformance/unify/f3a_runs/plants/`,
checked one file at a time with `lake env lean <path>` from `lean/`. Every plant changes one term, is nonzero in the
sector that term acts on (stated beside it), and states the outcome that fails.

- **G0 the spine untouched, EXACT.** `ForcedThree.lean`, `DriveProgram.lean`, `Drive.lean`, `Contact.lean`,
  `ClosedGroupHand.lean`, `RelationalEndToEnd.lean` are the same blobs as origin/main fd430a56 after the work;
  `lean/Audit/AxiomAudit.lean` differs by added lines only (0 removed). The gate fails if any of the 6 blobs differs
  or a line is removed. Planted fault: the same check on a copy of the audit file with the `planted_gap` block
  (AxiomAudit.lean:193 to 194) deleted must report removed lines; it fails if it reports 0.
- **G1 the checker rejects what is false.** Control: `lake env lean CIRISHolon/DriveProgram.lean` exits 0. Plants,
  each given the true theorem's own tactic script, each must exit nonzero: (a) `PlantIdFibre.lean`, `idFibre` with
  `(0,0,16)` in place of `(0,16,16)` (nonzero in the sector `t₃ = 16`, `t₂ = 0`, where the closed form's real part is
  `-1`); (b) `PlantConst.lean`, `signKicks` with `((0,16,0),(1,1,-1))` in place of `((0,16,16),(1,1,-1))` (nonzero in
  the sector of modes with `k₃ ≠ 0`, `k₃ ≠ 16`); (c) `PlantMeetTwo.lean`, `meet_one_to_one_iff` with `2 ≤ card X`
  (false at `X = ZMod 2`, `ι` one point, `W = −1`, section 3.4; nonzero in the sector of pair modes of one total);
  (d) `PlantClosed.lean`, `frame_walk_closed` with `sin (phi t₂)` and `cos (phi t₂)` exchanged in the third component
  (nonzero at `t₂ = 1`, `t₃ = 0`). G1 fails if the control fails or any plant exits 0.
- **G2 the axiom audit.** `lake env lean Audit/AxiomAudit.lean` exits 0; each of the declarations listed here has its
  pin and shows only `propext`, `Classical.choice`, `Quot.sound` or fewer: `frame_walk_closed`, `kick_c1`, `kick_c2`,
  `kick_c3`, `frame_eq_one_iff`, `constant_kick_iff`, `local_contact_frame_turn_iff`, `pairing_exists`,
  `meet_kernel_eq`, `meet_one_to_one_iff`, `meet_turns_only_undriven`, and the 11 moved from the draft
  (22 in all). It fails on `sorryAx`, a fourth axiom, or a listed declaration present without its pin. Planted fault:
  the audit file's own `planted_gap` (:194) must still be convicted.
- **G3 the converse is not smuggled in.** `walk_kick_not_exactly_proportional` (moved from the draft) is in the built
  library: the plain converse is refuted, so a CONST proved through `FrameInjMod32` would contradict it. Planted
  fault: a copy with `FrameInjMod32 walkTurn` proved by `sorry` and used to derive `constant_kick_iff` must be reported
  by G2 as using `sorryAx`; G3 fails if it is not.
- **G4 the statement is the staked one (a comparator, not a verdict).** `statement_check.mjs` compares, after
  whitespace is normalised, each of the 11 signatures and the 6 definitions (`phi`, `idFibre`, `signKicks`, `Z3`,
  `frameZ`, `drivenZ`, `Pairing`, `meetKernel`; 8 with the structure) in `ContactTurn.lean` with
  `F3aSignatures.lean`, and greps section 5's items 1 to 4 and 8. It reports SAME, ONE-K (kind), OTHER or ABSENT per
  declaration; that report is what PROVED-AS-STATED and PROVED-ADDED read. It fails if it does not convict its
  plants: a copy with `(hinj : FrameInjMod32 walkTurn)` added to `constant_kick_iff` must report 1 forbidden binder;
  a copy with `3 ≤` changed to `4 ≤` in `meet_one_to_one_iff` must report ONE-K (K-CARD); a copy with `meetKernel`'s
  `if x₁ = x₂` changed to `if x₁ = -x₂` must report OTHER.
- **G5 not vacuous.** Named instances checked in the file: (a) `constant_kick_iff` at `s = (0,16,16)`,
  `m = (1,1,-1)` gives the right side `true` (a member of `signKicks`, by `decide`); (b) MEMBER at the staggered
  contact `g t = if t = (0,16,16) then 1 else 0` meets `hone`; (c) MEET at `X = ZMod 3`, `ι` one point: `W = 1`
  satisfies the hypothesis of `meet_turns_only_undriven` with `μ = id`, and `W = 2` violates
  `∃!` at `p = (0,0)` with 3 nonzero blocks. G5 fails if any of the 3 instances is absent. Planted fault: an `example`
  of `meet_turns_only_undriven` over `X = Empty`-like `card X = 0` must be rejected by `h3` (`3 ≤ 0` false), so the
  theorem cannot be met vacuously by an empty group; G5 fails if that example checks.
- **G6 the exact enumerator and its twin agree, and the enumerator convicts its plant.** Controls: every exact frame
  has norm 1 exactly (32,768 of 32,768); `frame(0,0,8)` is `k` exactly; the exact identity fibre equals `idFibre`.
  The exact histogram and the constant-kick slice (`D = (1,1,1)`) agree with `frame_fibres.mjs`, and the full AFFINE
  set agrees with `affine_float.mjs`. Planted fault: the enumerator with the sine of `turn(1, j)` negated (as
  DRIVE-PROGRAM-1's plant) must report a histogram other than its unplanted one (nonzero in the sector `j ∉ {0, 16}`
  on axis 1). G6 fails if a control fails, the two instruments disagree, or the plant leaves the histogram unchanged.

## 9. The second instruments, made separately

- For the Lean rules: CI's job on a fresh runner (run 2) beside this Mac's `lake env lean` (run 1).
- For AFFINE and FIBRES: `conformance/unify/f3a_runs/frame_exact.mjs` is the instrument, written from section 3's
  definition of the frame (the palindrome and `qrot`) and not from the closed form, in exact `Z[ζ]` arithmetic. Its
  twin is floating point and made separately: `study/forward/contact.f3a.g6/frame_fibres.mjs` (already written, by
  the draft's author, with a Python twin of its own in the scratchpad) for the histogram and the constant kicks, and
  `affine_float.mjs`, written by a different agent given only rule AFFINE's quantity line and the frame's definition,
  not the pencil. No Python enters the repository.

## 10. Runs, surprises, cost

Three runs, section "The stake block" (`varied`). The Lean computation is deterministic, so what is varied is the
machine and the build cache (this Mac against a fresh CI runner), and for the enumerator the order of traversal and
the frame key.

A surprise large enough to run again, with a fresh agent reading the failing piece: CLOSED refuted (the pencil of
section 3.1 wrong); a fifth constant kick or a fibre histogram other than PENCIL in exact arithmetic (it would mean
both float tools erred alike); MEET part 2 refuted at `card X ≥ 3`; runs 1 and 3 of the enumerator differing.

Cost: the Lean about 6 hours of writing by estimate; each check minutes; the enumerator estimated under 30 minutes
(for each `m`, the unit modes fix the candidates for `D` from the fibre table, then all 32,768 modes are checked by
table lookup), stopped at one hour. No run is expected over one hour; if one is, it returns to the research lead.

## 11. Seen when this was written (every comparison here is sealed `after` for these)

- The draft `F3aDraft.lean` (6604916a) and its 11 theorems, elaborated by step 3's soundness check. So MEMBER's mode
  level half (`local_contact_turns_only_undriven`), MEET part 2's scalar case on relative modes
  (`meeting_contact_kick_iff`, which assumed the kernel), and the plain converse's refutation were seen proved.
- The float scan (`frame_fibres.out`, 7f0c661d) and its Python twin: 7,232 frames, fibres 7,200 × 4, 30 × 64,
  2 × 1,024; exactly four constant kicks, the list of `signKicks`. So FIBRES's PENCIL and CONST's list, and the
  `D = (1,1,1)` slice of AFFINE (4 of the 131,072 triples of the staked set), were seen in floating point before the
  pencil of section 3 was written. The pencil was then written to explain them; it was not blind to them.
- A scratch proof of `kick_c2` (step 2, `work/ConstKick.lean`, standard axioms, not committed).
- The degenerate settings of AFFINE (some `m_a` in `{0, 8, 16, 24}`) were not examined by anyone; that is where
  SIGN-PLUS could come from.

## 12. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | One thing studied alone cannot yield what only a set holds; show one alone can hold the staked quantity, or stake the set. | Searching one walker's contacts for the turn at every setting, as the steelman's "a contact turns the walk" invites. | Section 6. One alone: MEMBER proves (or refutes) that a one-walker contact reaches exactly the four sign settings, so for those one alone holds it and for every other setting it does not. The pair is staked as the next object (MEET, with the total mode). The set (the drive's setting, terms beyond pairs) is named and handed to F3b. The four no-gos of `RelationalEndToEnd.lean` were checked against the plan: no external schedule and no one-body read schedule is searched; `frame_boundary_schedule_one_class` (:125) is the reason the drive itself is not the answer to F3. `stationary_mixing_requires_distinct_reductions`, `heavyDoublet_comm_det`, `rank_one_no_CP` are about mixing and three-family CP and do not bear on a kick. |
| M-READER-LEFT-OUT | Name the reader, kept or fresh, and what is dropped with its record (`kept_three_thirds` against `fresh_three_thirds`; `KeptLeak.lean`). | Stating the turn as "the frame equals the driven frame" with no word on who feels it, or dropping the partner's mode on the pair side. | Section 6, last item: the reader of the frame is the tagged thing at its outgoing mode, kept across every frame to the next contact; `frame` has no read in it (DriveProgram.lean:77), so the kept and fresh readers of `ReadStack.lean` do not enter, and that is shown by the definition, not assumed. On the pair side `meetKernel` is on pair modes and the reader reads both; what a one-walker reader drops (`b'`, the total) is named. Section 2's edge on one application against every frame says what a reader kept across frames would see. |
| M-JOINT-NOT-MEASURED | Readers agreeing one at a time do not answer what they hold together; measure the joint unless a proof shows fewer suffice. | Proving facts about the tagged thing's frame and the partner's change apart, and never stating what the two hold together. | The joint object is stated: the pair-mode kernel `meetKernel`, and on it the joint transfer `(k, b) → (μ k, b + k − μ k)`. MEET part 3 speaks of exactly that joint and nothing less. This is a derivation, so no read is taken; the joint has not been measured by anyone, and section 16 says so: G7 is where it would be read, with the momentum of both. |
| M-INEQUALITY-READ-AS-EQUALITY | A statement that claims more than its proof. | Carrying "exactly when" from `kick_proportional_is_turn`'s docstring into F3b and B4. | CONST and AFFINE state the true "exactly when" (over constant and affine kicks); G3 keeps the plain converse's refutation in the library; section 13 sends the corrected words to the research lead. |
| M-SPINE-UNREAD | Read the spine first; do not test what it proves. | Restating `driven_frame_scaled_mode` or the draft's Part A as new results. | Section 0; the moved draft theorems are named as moved, not as findings; the rules are on what no proof says. |
| M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS | A control states its failing outcome; a verifier states its work count. | Plants that fail for a reason other than the term changed; MEET met on an empty group. | Each gate states its failing outcome; G1's plants reuse the true proof's script; G5's instances and its `card X = 0` plant. |
| M-PLANT-OBS, M-PLANT-SECTOR | A plant is made for this instrument and is nonzero in the sector it acts on. | A plant on a term the statement never reaches. | Section 8: every plant names the sector it is nonzero in, beside it. |
| M-BAR-FROM-THE-READ | A bar never comes from the read it grades. | Staking the histogram and the four kicks because the float scan showed them. | They are derived by pencil in section 3.1 and 7, and section 11 says plainly that the pencil was written after the scan was seen; every comparison with the scan is sealed `after`. |
| M-BOUND-HYPOTHESIS-UNMET | A gate must admit only what the theorem's hypotheses cover. | Reading MEMBER or MEET as about the kernel's walkers. | Section 5's last paragraph: the hypotheses are constructed only as named instances on the grid (G5); none on a kernel state. |
| M-HOMOG | Local and global are different objects. | Reading "local" (diagonal in position) as "the same at every place" without saying so. | Section 3.3: the one-walker contact is diagonal in position and need not be the same at each place (the staggered phase is not); MEMBER's hypothesis is on the mode kernel `g (k' − k)`, which covers both. |
| M-SCREEN-SCOPE-UNSTATED | A statement that nothing exists is about the trees searched. | Saying no closed form or kernel is known. | Section 0 names the trees searched. |

Considered and judged not to apply, each with its reason: M-VOLUME-SCALE (one fixed grid of 32, fixed by the
period, no size sweep); M-DEVICE-CLASS (a proof checker and integer arithmetic, no device); M-REGIME and
M-WORD-NAMES-THE-WRONG-QUANTITY (no physical number is read; the setting is a whole number and says so, section 2);
M-RETRODICTION-AS-PREDICTION (section 11 seals what was seen as `after`); M-STALE-INSTRUMENT (toolchain and Mathlib
pinned by `lean/lean-toolchain` and `lean/lakefile.toml`); M-FORMAT-FLOOR (exact arithmetic, nothing printed to a
precision decides); M-POPULATION-CHOICE (no population; the grid is all 32,768 modes); M-JOINT-PASS-REGION (G5's
instances show each hypothesis set is satisfiable); M-GAUGE-LAUNDER and M-PARITY-PROTECT (no class observable; the
frame is compared as a group element, sign included); M-FIRST-VIOLATION-ONLY (the enumerator records every solution,
not the first); M-EXTRAPOLATED-HOLE (no attraction is transferred); M-PROVENANCE-OVERREACH (no launch record is
claimed).

## 13. Which later task takes which outcome

- **CLOSED and CONST PROVED-AS-STATED.** The corrected words go to the research lead for the ForcedThree docstring
  and STEELMAN line 805: "a contact turns the walk at setting `m` exactly when it lands the thing in the frame's fibre
  of `m k`; a kick the same at every mode does so exactly at the four sign settings". This run does not edit either.
  `steelman.l805.kick_is_turn` is qualified (not withdrawn) by it. weak_links' proposed "iff modulo 32" shape is
  replaced by CONST and AFFINE.
- **MEMBER PROVED-AS-STATED.** F3b can build the sign settings with a one-walker staggered phase as a control, and
  must not expect a one-walker contact to reach any `|m_a| ≥ 2`. With `kept_is_not_drive` it closes the one-body
  route to the drive at 2 or 3.
- **MEET PROVED-AS-STATED.** F3 as worded ("a contact acting only where two things meet") cannot turn a pair in plane
  waves at any setting but the undriven one. F3b must then name its object: a correlated pair state, a contact that
  acts on a pair and keeps their total while reading the tagged thing's mode by some carried record, or a set term
  beyond pairs (`triple_invisible`); its rate in units of the hop's turn. G7 runs with the present contact as control
  and reads the momentum of both. B4 loses "F3's contact" as a pair-only candidate for what holds the read at `λ*` and
  names the replacement before its locating read. `steelman.l516.one_term.one_speed`, `l158.holds_strength` and
  `l875.cancelling_term_owed` stay red, class owed, whatever F3a reads.
- **MEET REFUTED or PROVED-ADDED (K-INNER or K-CARD).** F3b builds the meeting contact in the form the counterexample
  or the added kind shows, and G7 tests it.
- **AFFINE SIGN-PLUS.** The extra triples are listed for F3b as candidate kicks at the degenerate settings, each read
  in G7 before any use.
- **Any NOT-DECIDED or COULD-NOT.** F3 stays at "draft"; F3b does not start on that half; the next run is named.

## 14. Taken as generated, for the strengthening pass

- `ForcedThree.kick_proportional_is_turn`, the `DriveProgram.lean` definitions and theorems of section 0,
  `ClosedGroupHand.kept_is_not_drive` and `branch_kick`, `ContactDensity.triple_invisible`, `Contact.pair_kept_iff`,
  the four `RelationalEndToEnd.lean` no-gos, `ReadStack.kept_three_thirds` and `fresh_three_thirds`,
  `KeptLeak.end_form`: taken as generated, not re-checked (the soundness table elaborated them; this stake did not).
- The draft `F3aDraft.lean`: taken as generated, not re-checked; its Part D carries the assumption MEET part 1 removes.
- `conformance.omega.drive_program1.s1`, `s1_6`, `s6`: taken as generated, not re-checked; met at most, no chance.
- `conformance.omega.nu_derive1.s1` (no read in the record moves): taken as generated, not re-checked.
- GANTT.md rows 150, 152, 219, 241, 242 at fwd-b; WEAK_LINKS.md:1241's proposal: taken as generated.

## 15. Not stood on

- `conformance.omega.nu_derive1.s0`, disputed (its F3 use waits for a person, holon_uses/again/disputed.tsv:41).
- `Paid1.contactStep` (pull request 477, unmerged): a limit only, never a derivation.
- `conformance/kernel_spike/SURVEY_CONTACT_RATE.md`: in the tree, not harvested by Study.
- `conformance.unify.hand6.s0`, `hand5_note.*`, `nu_dose1_a5.s1_3`: background for B4, not inputs here.
- The float scans as proof of anything: they are the second instrument.
- The scratch `ConstKick.lean`: not committed; superseded by `kick_c2` if it builds.
- `steelman.l805.compounded_leak` and `steelman.l805.link_read`: tied to F3a only by the plan table, with no use
  record; they bear on B4a's carriers, not on a kick.

## 16. Not claimed

- That any contact on the multi-walker kernel turns the walk: F3b's.
- That a correlated pair state, a contact applied at every frame, a spreading contact, or a set term can or cannot do
  it: outside every statement here.
- That the joint transfer of the pair (the partner's change set by the tagged thing's mode) has been measured: nobody
  has measured it; G7 owes it, with the momentum of both.
- Anything about `λ*`, a mass, a price, one speed for light and the electron, or what holds the read's strength.
- That a whole setting `m` relates to a real strength.
- That AFFINE's "only if" is proved in Lean: it is a finite exact computation.
- That the pencil of section 3 is right: it is what the run checks.

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-INEQUALITY-READ-AS-EQUALITY,
M-SPINE-UNREAD, M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS, M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ,
M-BOUND-HYPOTHESIS-UNMET, M-HOMOG, M-SCREEN-SCOPE-UNSTATED, M-VOLUME-SCALE, M-DEVICE-CLASS, M-REGIME,
M-WORD-NAMES-THE-WRONG-QUANTITY, M-RETRODICTION-AS-PREDICTION, M-STALE-INSTRUMENT, M-FORMAT-FLOOR,
M-POPULATION-CHOICE, M-JOINT-PASS-REGION, M-GAUGE-LAUNDER, M-PARITY-PROTECT, M-FIRST-VIOLATION-ONLY,
M-EXTRAPOLATED-HOLE, M-PROVENANCE-OVERREACH (section 12 gives each its row or its reason)

plants: G0's copy of the audit file without `planted_gap`; G1's four (`PlantIdFibre`, `PlantConst`, `PlantMeetTwo`,
`PlantClosed`); the audit's own `planted_gap` (G2); G3's `sorry` route; G4's three copies; G5's `card X = 0` example;
G6's negated sine. Each changes one term, is nonzero in the sector named beside it, and states the outcome that fails.

witness: `CIRISHolon.ForcedThree.kick_proportional_is_turn` (the one direction F3a completes; all rules)
witness: `CIRISHolon.Drive.driven_frame_scaled_mode` (the driven frame is the frame at `m k`; CONST, MEMBER, AFFINE)
witness: `CIRISHolon.Drive.frame_period_32_mul` (the grid of 32; CONST, MEMBER, FIBRES)
witness: `CIRISHolon.Drive.walk_period32` (`z = -1`; the period of the walk's own turns)
witness: `CIRISHolon.F3aDraft.walk_kick_not_exactly_proportional` (the plain converse refuted; G3)
witness: `CIRISHolon.F3aDraft.circulant_kick_constant` (MEMBER's first step)
witness: `CIRISHolon.F3aDraft.partner_pays_the_kick` (the joint transfer; MEET part 3, section 6)
witness: `CIRISHolon.ClosedGroupHand.kept_is_not_drive` (kept partners reach only the signs; section 13)
witness: `CIRISHolon.ContactDensity.triple_invisible` (pair tests do not fix the set's term; section 2, 13)
witness: `CIRISHolon.RelationalEndToEnd.frame_boundary_schedule_one_class` (no external schedule is searched; section 6)
witness: `CIRISHolon.ReadStack.kept_three_thirds` (the reader; section 6)
