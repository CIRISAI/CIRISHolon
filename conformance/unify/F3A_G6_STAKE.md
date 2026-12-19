# F3a (G6): what a contact must do to turn the walk, and whether a meeting of two can. STAKE. FROZEN 2026-12-19 under the research lead's standing approval (the text is draft 5)

DRAFT 5, written 2026-12-19 by the forward study of GANTT task F3a (G6 of campaign 148, for 44 and 133). Not
frozen. No person has reviewed it. Three adversarial readers read draft 1 (96901890) and each returned "fix first";
draft 2 (0f1a3bf4) mended every hole they named (section 17). A fourth, independent reader read draft 2 and returned
"fix first"; draft 3 (5cf62ec0) mended its holes (section 18). A fifth reader read draft 3 and returned "fix first":
no statement false, the holes in what the rules mean, the main one that LONE and TAG are one fact. This draft mends
its holes (section 19) and is reshaped around that fact: rule DELOC (section 3.5c) states it once, and LONE and TAG
are its two instances. A sixth reader typechecked draft 4 (129097e2) and returned "fix first": DELOC sound, three
wording holes blocking; draft 5 mends them (section 20): the quotable sentence, "localised" defined once, and MEET's
part 3 renamed `meet_transfer_only_identity`. It changes nothing frozen and moves no row. This is a stake for Lean theorems, with one finite computation in exact arithmetic beside them; it is not a
kernel read, so it names no kernel tier. The instrument of record is the proof checker. The intended statements are
written as signatures in `conformance/unify/f3a_runs/F3aSignatures.lean`, outside `lean/CIRISHolon/` and out of the
root import. That file (draft 5) was checked here before this draft was returned: `lake env lean
../conformance/unify/f3a_runs/F3aSignatures.lean` from `lean/`, exit 0, 0 errors, on Lean 4.14.0 with the pinned
Mathlib. Counted by a script over the file and the checker's `declaration uses 'sorry'` warnings (not by hand): 39
theorems, 25 with the proof owed (`sorry`) and 14 closed, and 15 definitions (with `Z3` and the structure
`Pairing`). The 14 closed: `g5_const` and `g5_member_spread_supp` (by `decide`); `g5_deloc_both` (draft 4, by
terms); `g5_pairing_grid` (draft 5, from `pairing_exists 32`, so resting on it); `pointKick_hone`, `pointKick_iff`,
`signKicks_kick_unique`; `frameZ_axis1_re` and `frameZ_three_distinct` (draft 4: the frame values at `(0,0,0)`,
`(1,0,0)`, `(2,0,0)`, from the definition, resting on nothing owed); and five closed from owed statements, so resting
on them: `local_contact_frame_turn_spread_iff` (on `local_contact_frame_turn_iff`), `frame_undriven_iff` (draft 4,
on `affine_kick_iff`), `delocal_frame_turn_iff` (draft 4, on `frame_undriven_iff`), and `lone_frame_turn_iff` and
`meet_frame_turn_iff` (draft 4: each closed as an instance of `delocal_frame_turn_iff`, on the owed spreads
`lone_reach_dichotomy` and `meet_reach_dichotomy`). Draft 4's file, counted the same way, had 38 theorems, 25 owed,
13 closed, 15 definitions. Draft 3's file, counted the same way, had 31 theorems, 25 owed, 6
closed, 14 definitions; draft 2's had 23 theorems, 22 owed and 1 closed (its header's "23 owed" was wrong, as the
fourth reader said). Section 11 says what was
seen before it was written: an unreviewed draft of this same task landed in the worktree during step 2, and an
earlier attempt left 33 Study records in `study/forward/contact.f3a.g6/records/`.

## The stake block

```
task: F3a
experiment: contact.f3a.g6
campaign: 148
status: FROZEN 2026-12-19 under the research lead's standing approval of that date ("You have the approval to autonomously freeze and run the program from here"); the text is draft 5; unreviewed by a person; three adversarial readings of draft 1, a fourth of draft 2, a fifth of draft 3 and a sixth of draft 4 mended
frozen_at: the commit that carries this line (the freeze commit, committed alone)
rule.CLOSED.quantity: whether frame_walk_closed (section 3.1) is in the built library, verbatim, and the axiom audit passes on it: the walk's frame at (t1,t2,t3) equals (cos f3 cos f2 cos f1, cos f3 cos f2 sin f1, cos f3 sin f2, sin f3) with fa = pi ta / 16. G1 plant (d) gates it: (d) red or unshown makes CLOSED alone read NOT-DECIDED, no other rule
rule.CLOSED.answers: REFUTED (a checked mode where a component differs) | PROVED-AS-STATED | PROVED-ADDED (kind named, section 3.6) | NOT-DECIDED (every other state, and any hypothesis needed outside section 3.6's table, named, with the declaration it was added to; what built listed)
rule.CLOSED.expected: PROVED-AS-STATED, a CHECK, not a prediction: the pencil of section 3.1, checked by hand by one reader
rule.CONST.quantity: whether constant_kick_iff (a kick the same at every mode is the turn at setting m at every mode exactly when (s, m) mod 32 is one of the four of signKicks) is in the built library, verbatim, with its companions frame_eq_one_iff, kick_c1, kick_c2, kick_c3, and the audit passes; the list of four was seen in float (frame_fibres.out, 6604916a) before the pencil was written, so the comparison of the proof's list with the scan is sealed after (section 11). G1 plants (a) and (b) gate it: either red or unshown makes CONST alone read NOT-DECIDED, no other rule
rule.CONST.answers: REFUTED (a fifth pair, or one of the four, checked against the staked list; the list that builds named beside it) | PROVED-AS-STATED | PROVED-ADDED (kind named) | NOT-DECIDED (every other state, and any hypothesis needed outside section 3.6's table, named, with the declaration it was added to; what built listed)
rule.CONST.expected: PROVED-AS-STATED, a CHECK, not a prediction: the pencil of section 3.2, the only-if checked by hand by one reader, the list seen in float
rule.AFFL.quantity: whether affine_kick_iff (a kick k -> D*k + c, componentwise mod 32, is the turn at setting m at every mode exactly when c is a sign kick and D is its sign pattern times m) is in the built library, verbatim, and the audit passes. No G1 plant gates it (G0, G2, G3, G4, G5 do)
rule.AFFL.answers: REFUTED (a checked (D, c, m) against it) | PROVED-AS-STATED | PROVED-ADDED (kind named) | NOT-DECIDED (every other state, and any hypothesis needed outside section 3.6's table, named, with the declaration it was added to; what built listed)
rule.AFFL.expected: PROVED-AS-STATED, a CHECK, not a prediction: the pencil of section 3.3, given by a reader from CLOSED and CONST
rule.MEMBER.quantity: whether local_contact_frame_turn_iff (a one-walker contact local in position, whose mode kernel is g(k'-k), that sends each mode to exactly one mode, is the turn at setting m at every mode exactly when its one kick and m are a sign kick) and its spread form local_contact_frame_turn_spread_iff (the same with hone replaced by hsupp, g nonzero somewhere: a spreading contact is allowed on the left and the right says it does not spread) are in the built library, verbatim, with the helpers pointKick_hone, pointKick_iff, signKicks_kick_unique, and the audit passes. The contacts with which MEMBER reaches its four settings (a plane-wave phase, such as the staggered one) are NOT localised in the sense of section 3.5c: each is a phase at every place, not the identity off one place or off the meeting places, and each sends a mode to exactly one mode, so DELOC's spread hypothesis does not hold for them; MEMBER's positive result at its four settings stands beside DELOC without contradiction (a localised contact local in position, LONE's with a one-point inner space, spreads, and MEMBER's spread form agrees it does not turn). No G1 plant gates it (G0, G2, G3, G4, G5 do)
rule.MEMBER.answers: REFUTED (a checked contact and setting against it) | PROVED-AS-STATED | PROVED-ADDED (kind named) | NOT-DECIDED (every other state, and any hypothesis needed outside section 3.6's table, named, with the declaration it was added to; what built listed)
rule.MEMBER.expected: PROVED-AS-STATED, a CHECK, not a prediction: the route of section 3.4 from the draft's circulant_kick_constant (seen proved) and CONST; the spread form closed in the signatures file from the hone form
rule.DELOC.quantity: the delocalisation fact, stated once (section 3.5c): whether delocal_frame_turn_iff (a contact that reaches mode k alone from k when it is zero, and every mode but at most one from every k when it is not, turns the walk at setting m at every mode exactly when it is zero and m = (1,1,1) mod 32) is in the built library, verbatim, with its helpers frameZ_axis1_re, frameZ_three_distinct (the frame values at (0,0,0), (1,0,0), (2,0,0)) and frame_undriven_iff (CONST at s = 0 on the grid), and the audit passes. In words, the quotable sentence (the same words stand in section 13): F3a establishes that a nonzero localised contact (section 3.5c: the identity at every place but one place of one walker, or at every pair of places but the meeting places of a pair), applied once, is never the turn: it spreads over modes. The zero contact is the turn only at the undriven setting. The pair adds nothing to this. The repeated contact is untouched and is F3b's. G1 plant (g) gates it: (g) red or unshown makes DELOC alone read NOT-DECIDED, no other rule
rule.DELOC.answers: REFUTED (a checked Reach, z and m against it) | PROVED-AS-STATED | PROVED-ADDED (kind named) | NOT-DECIDED (every other state, and any hypothesis needed outside section 3.6's table, named, with the declaration it was added to; what built listed)
rule.DELOC.expected: PROVED-AS-STATED, a CHECK, not a prediction: delocal_frame_turn_iff, frameZ_axis1_re and frameZ_three_distinct are already closed in the signatures file, frame_undriven_iff closed there from affine_kick_iff; DELOC is open only as far as AFFL is
rule.LONE.quantity: DELOC's first instance, the ONE-PLACE SUB-CASE (one walker's contact acting at ONE place x0, the identity elsewhere, A on the inner space at x0, no hone, read by the walker: every mode it reaches from k is in the frame's fibre of m k, at every k, exactly when A = 0 and m = (1,1,1) mod 32): whether lone_kernel_eq, lone_reach_dichotomy (the one-place contact spreads: zero reaches k alone, nonzero every k' but k) and lone_frame_turn_iff (closed in the signatures file from the two by delocal_frame_turn_iff) are in the built library, verbatim, and the audit passes. The spread statement lone_reach_dichotomy is owed, and it is what remains for LONE to be read (section 8's order of work, step 2). G1 plant (f) gates it: (f) red or unshown makes LONE alone read NOT-DECIDED, no other rule
rule.LONE.answers: REFUTED (which declaration, with the checked counterexample) | PROVED-AS-STATED (all three) | PROVED-ADDED (kind named, which declaration) | NOT-DECIDED (every other state, and any hypothesis needed outside section 3.6's table, named, with the declaration it was added to; what built listed)
rule.LONE.expected: PROVED-AS-STATED, a CHECK, not a prediction: lone_kernel_eq re-derived by hand by the fifth reader; lone_reach_dichotomy is its one-line consequence (section 3.5b); lone_frame_turn_iff closed from them
rule.TAG.quantity: DELOC's second instance, THE PAIR'S FORM, WHOSE PARTNER COORDINATE IS IDLE: whether meetGen_kernel_eq's consequence meet_reach_dichotomy (the tagged thing's reach, meetReach, with the partner's mode quantified away: a zero meeting contact moves the tagged thing nowhere, a nonzero one reaches every tagged mode but at most one from every k; the pair's rank argument) and meet_frame_turn_iff (on the 32-grid, every pair mode a meeting contact reaches from (k, b) puts the tagged thing in the frame's fibre of m k, at every (k, b), exactly when A = 0 and m = (1,1,1) mod 32; closed in the signatures file from meet_reach_dichotomy by delocal_frame_turn_iff) are in the built library, verbatim, and the audit passes. A PROVED on TAG IS NOT A RESULT ABOUT THE PAIR: the turn is read on the tagged coordinate alone and the partner's coordinate never enters; it says only that a nonzero meeting contact spreads the tagged thing, which LONE says of one place. The spread statement meet_reach_dichotomy is owed, and it is what remains for TAG to be read (section 8's order of work, step 2). G1 plant (e) gates it: (e) red or unshown makes TAG alone read NOT-DECIDED, no other rule
rule.TAG.answers: REFUTED (which declaration, with the checked A and m) | PROVED-AS-STATED (both) | PROVED-ADDED (kind named, which declaration) | NOT-DECIDED (every other state, and any hypothesis needed outside section 3.6's table, named, with the declaration it was added to; what built listed)
rule.TAG.expected: PROVED-AS-STATED, a CHECK, not a prediction: meetGen_kernel_eq re-derived by hand by the fifth reader; meet_reach_dichotomy follows from it and the invertible transform (section 3.5); meet_frame_turn_iff closed from it
rule.MEET.quantity: a structural statement staked for the record (section 3.5); it is NOT a turn statement, and it does NOT discharge M-JOINT-NOT-MEASURED (deferred to G7: one-to-one is a property of the operator, not a joint read of two readers); the one decision that reads it is F3b's and G7's model of a meeting contact (section 13). Whether the pair statements are in the built library, verbatim, and the audit passes: meetGen_kernel_eq and meetGen_one_to_one_iff (any contact acting only on the meeting subspace, V - 1 = P_meet A P_meet, W(x) and total-mode dependence included), meet_kernel_eq, meet_one_to_one_iff and meet_transfer_only_identity (the constant-W case, may be corollaries; meet_transfer_only_identity, named meet_turns_only_undriven to draft 4, is an operator property of the meeting contact, not a turn statement), pairing_zmod and pairing_exists. G1 plant (c) gates it: (c) red or unshown makes MEET alone read NOT-DECIDED, no other rule
rule.MEET.answers: REFUTED (which declaration, with the checked counterexample) | PROVED-AS-STATED (all seven) | PROVED-ADDED (kind named, which declaration) | NOT-DECIDED (every other state, and any hypothesis needed outside section 3.6's table, named, with the declaration it was added to; which of the seven built listed)
rule.MEET.expected: PROVED-AS-STATED, a CHECK, not a prediction: the pencil of section 3.5, the kernel re-derived by hand by the fifth reader and the swap at card X = 2 by an earlier reader
rule.AFFINE.quantity: the set of triples (m, D, c) in (Z/32)^3 x (Z/32)^3 x (Z/32)^3 with frame(D1 k1 + c1, D2 k2 + c2, D3 k3 + c3) = frame(m1 k1, m2 k2, m3 k3) at all 32,768 modes k, computed in exact arithmetic in Z[zeta], zeta = exp(i pi / 32); the second instrument for CLOSED, CONST and AFFL; its D = (1,1,1) slice (4 of the 131,072) was seen in float before the pencil was written, so that slice's comparison is sealed after (section 11)
rule.AFFINE.answers: COULD-NOT (G6 red, runs 1 and 3 differ, or the enumeration not complete within one hour) | SIGN-ONLY (exactly the 131,072 triples (m, eps m, c_eps)) | SIGN-PLUS (those and others; the others listed with their m) | SIGN-OTHER (some (m, eps m, c_eps) missing; listed)
rule.AFFINE.expected: SIGN-ONLY, a CHECK, not a prediction: decided by AFFL's pencil, its D = (1,1,1) slice seen in float
rule.FIBRES.quantity: the histogram of fibre sizes of t -> frame(t) on the 32,768 modes of the 32-grid, in exact arithmetic; the staked histogram was seen in float (frame_fibres.out, 6604916a) before the pencil was written, so the comparison is sealed after (section 11)
rule.FIBRES.answers: COULD-NOT (G6 red, runs 1 and 3 differ, or not complete within one hour) | PENCIL (exactly 7,200 fibres of 4, 30 of 64 and 2 of 1,024: 7,232 frames) | OTHER (any other histogram, printed)
rule.FIBRES.expected: PENCIL, a CHECK, not a prediction: derived by pencil from the closed form after the float histogram was seen
rule.*.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 this Mac: lake env lean CIRISHolon/ContactTurn.lean; the generated self-contained audit f3a_runs/ContactTurnAudit.lean (section 8, G2); the plants and their twins; the exact enumerator in natural order (m from 0 to 32767). Run 2 CI's job "Object contract (Lean)" on a fresh runner, which needs a push and so waits on the research lead's word; without it the Lean rules are read "1 of 2". Run 3 this Mac: the exact enumerator in reversed order of m with the frame key a sorted canonical string in place of the packed integer key. A run not made is named in the result
rerun: exists now: from the root, bash conformance/unify/f3a_runs/plants/run_prefreeze.sh (G1's five refutations before the freeze, (a) to (d) and (g), section 8) and, from lean/, lake env lean ../conformance/unify/f3a_runs/F3aSignatures.lean; node study/forward/contact.f3a.g6/frame_fibres.mjs (float twin, beside the read). To be written after the freeze, in the order of section 8 (the proofs the refutations need first, with the owed spreads lone_reach_dichotomy and meet_reach_dichotomy, then plants (e) and (f), then the read of LONE and TAG), each named with the gate it serves, and each not runnable until written: the gate is red and its rules NOT-READ until then: CIRISHolon/ContactTurn.lean (the proofs; every rule); f3a_runs/audit_local.mjs writing f3a_runs/ContactTurnAudit.lean (G2); f3a_runs/plants.mjs and the G1 plants with the true proofs (G1); f3a_runs/DepWalk.lean (G3); f3a_runs/statement_check.mjs (G4, and G5's presence check); f3a_runs/frame_exact.mjs --order natural and --order reverse (G6, AFFINE, FIBRES); f3a_runs/affine_float.mjs (float twin, beside the read); CI's job "Object contract (Lean)" of .github/workflows/verify.yml after a push on the research lead's word (run 2)
cost: the long piece is the proving, done by agents writing Lean, not a kernel run: about 8 hours by estimate, not timed; its stop is a count: a staked statement that three separate proving attempts (each by a fresh agent, each attempt recorded with the checker's last error) have not closed is scored NOT-DECIDED for its rule, with the attempts listed; each lake env lean seconds to minutes (the draft-5 signature file: exit 0 here, wall time between 20 s and two minutes as the machine is shared; the five pre-freeze refutations about 7 s each when the machine is quiet); the exact enumeration estimated under 30 minutes and stopped at one hour (AFFINE and FIBRES read COULD-NOT, the case returns to the research lead); CI's cap 60 minutes (.github/workflows/verify.yml:75); no run expected over one hour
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
- The unreviewed draft `lean/CIRISHolon/F3aDraft.lean` (commit 6604916a, not in the root, imports only
  `CIRISHolon.ForcedThree` and Mathlib), namespace `CIRISHolon.F3aDraft`: 14 theorems and 2 definitions, listed by name
  in section 3.0. Elaborated by step 3's soundness check, standard axioms only; taken as generated, not re-checked.
- An earlier attempt at this step left 33 Study records in `study/forward/contact.f3a.g6/records/` (for example
  `contact.f3a.g6.set_or_member`, `proof.walk_constant_kick_reverses`), written from the draft at 6604916a. They cite
  `F3aDraft` by commit; the commit stays in git when the file moves.

**What no proof says.** No checked statement gives the walk's frame in closed form, the identity's fibre, the list of
constant or affine kicks beyond `(0,16,16)`, the meeting contact's kernel in pair modes, or anything about a contact
with an inner space. The trees searched: `lean/CIRISHolon` at 7f57d51c, the two harvested CIRISHolon stores of
CIRISStudy, `study/forward`. The float scan `study/forward/contact.f3a.g6/frame_fibres.mjs` (committed in 6604916a)
and its Python twin in the scratchpad saw the fibres and the four constant kicks; no exact count exists.

## 1. The question

GANTT.md:150: "F3a is G6: prove in Lean what a contact must do to be the turn of `kick_proportional_is_turn` at every
mode, and whether a contact acting only where two things meet does it." GANTT.md:241 words G6 the same. F3b (row 150)
constructs that contact on the multi-walker kernel; G7 (row 242) sends a tagged thing through partners carrying it,
compares its frame with the driven frame at mode `k` and reads the momentum of both; B4 (row 152) takes F3's contact
as the mechanism that holds the read at `λ*` from the last move on.

So F3a has two halves:

1. **(i) What a contact must do.** The converse the steelman words as "exactly when" is false on the walk (the draft's
   `walk_kick_not_exactly_proportional`, unreviewed). What is true without more is `kick_turn_iff_same_frame`: a kick
   is the turn exactly when it lands in the frame's fibre of `m k`. So (i) is answered by knowing the fibres. This
   stake asks for them in closed form (CLOSED), for the full list of kicks the same at every mode (CONST), for the
   full list of kicks affine on each axis (AFFL, in Lean; AFFINE, computed as its second instrument), and for the
   histogram (FIBRES, computed).
2. **(ii) Whether one walker, or a meeting of two, can do it.** A member alone first: a one-walker contact local in
   position reaches exactly the four sign settings at the frame level, spreading or not (MEMBER). Then the fact the
   fifth reader named, stated once (DELOC): a localised contact (section 3.5c) spreads over modes (zero, it reaches
   one mode; nonzero, every mode but at most one), and a contact that spreads so does not turn. F3a establishes that a nonzero localised contact (section 3.5c: the identity at every place but one place of one walker, or at every pair of places but the meeting places of a pair), applied once, is never the turn: it spreads over modes. The zero contact is the turn only at the undriven setting. The pair adds nothing to this. The repeated contact is untouched and is F3b's. It has two instances. LONE is the
   one-place sub-case: one walker's contact acting at one place only, the identity elsewhere. TAG is the pair's form:
   any contact that is the identity where the two are apart and acts only on the meeting subspace, read by the tagged
   thing alone (the reader the turn names); the partner's coordinate is idle in it, so TAG is LONE's fact with an idle
   partner, and the pair adds nothing to the turn question. What touches the pair is MEET, read by both walkers: a
   meeting contact sends some pair mode to two or more unless it is zero. MEET is structural and is not a turn
   statement.

## 2. The thing studied, and its edges

The thing studied is two families of statements about finite groups and the unit quaternions:

- **The frame side** (CLOSED, CONST, AFFL, MEMBER, DELOC, LONE, AFFINE, FIBRES): `Drive.frame walkTurn` on whole numbers, read
  modulo 32 (Period32), and maps of the 32-grid of one walker's modes. The turn is the same on both sides:
  every mode the contact reaches from `k` has frame equal to the driven frame at `k`, that is, lies in the frame's
  fibre of `m k` (`kick_turn_iff_same_frame`).
- **The pair side** (MEET, and TAG's kernel; TAG's turn is read on the frame side through DELOC): functions on pairs of positions in a finite abelian group `X` with values in an inner
  space `ℂ^ι`, a contact `V = 1 + P_meet A P_meet`, with `A x y` acting from the meeting place `(y, y)` to `(x, x)`
  (so `A x x = W x - 1` is a contact that depends on the meeting place, and `A` off the diagonal covers dependence on
  the total mode), and its kernel between pair modes through a `Pairing` (plane waves with orthogonality). The
  constant-`W` contact of draft 1 is the case `A x y = δ(x, y) (W - 1)`.

Its edges, so that the thing proved is the thing named:

- Nothing here is a kernel read, a rate, a strength or a mass. The setting `m` is a whole number read modulo 32 (or a
  map `μ : X →+ X` in MEET's corollary); B4's `λ*` is a real number in `(0, 1]`, and nothing here joins the two.
- CONST and AFFL are about maps, each mode sent to one mode. MEMBER's spread form has no such restriction for
  contacts local in position: any nonempty support `S` of `g` gives, for each `t ∈ S`, the constant kick `t` at every
  mode, so each `(t, m)` is a sign kick, and a setting has one sign kick (`signKicks_kick_unique`), so `S` is one point.
  So a contact local in position that spreads a mode over several modes, inside one fibre or not, does not turn; the
  setting is a sign setting without `hone`. Checked in Lean in the signatures file: `local_contact_frame_turn_spread_iff`
  is closed there from `local_contact_frame_turn_iff` (it rests on that statement's owed proof, not on anything new).
  A one-walker operator NOT local in position that spreads inside a fibre stays outside (section 16). LONE and TAG
  allow any set of reached modes on their left sides; DELOC takes any reach relation with its two spread hypotheses.
- MEET's and TAG's operator is fixed on every pair state, correlated or not, by its pair-mode kernel and linearity
  (`meetGen_kernel_eq`). What is outside is (a) a contact of another class (not the identity off the meeting subspace)
  and (b) a turn criterion read on a reduced or entangled state of the tagged thing rather than mode by mode.
- The statements are about one application of the contact. After a kick to `m k` the thing feels `frame (m k)` at
  every later frame until the next contact. A contact applied at every hop, as B4's mechanism must act on the kept
  reader, compounds (`m^n k`); no statement here covers that (sections 13, 16).
- The pair side is stated for a pair. Three or more partners at one place are outside it (`triple_invisible`).
- MEMBER's contact is local in position: multiplication by a function of position, not necessarily the same at each
  place (the staggered phase is not). LONE's contact is the case of a function that is `1` except at one place `x₀`
  (with an inner space at `x₀`); with a one-point inner space it is inside MEMBER's spread form, whose `g` is then
  `N δ + χ(−t)(x₀) a`. A one-walker operator that is not local in position (the drive's step that
  reaches across cells, step 10; the mode map `k ↦ m k`) reaches every setting and is outside MEMBER.
- AFFL and AFFINE take `D` diagonal (one factor per axis). Kicks affine with a non-diagonal `D`, mixing axes, are
  outside (section 16).
- The frame is the group element of `DriveProgram.lean`, in the unit quaternions, sign included (period 32, not 64,
  because the palindrome's signs cancel); the SU(2) and SO(3) distinction is not used.

## 3. The intended statements

### 3.0 The file, and what moves from the draft

To be written in a new file `lean/CIRISHolon/ContactTurn.lean`, namespace `CIRISHolon.ContactTurn`, importing
`CIRISHolon.ForcedThree` and Mathlib only. Files edited: `lean/CIRISHolon.lean` gains one import line;
`lean/Audit/AxiomAudit.lean` gains pin lines only (G0); `lean/CIRISHolon/F3aDraft.lean` is deleted in the same commit
(nothing imports it). No other existing file changes.

Moved from `F3aDraft.lean` into `CIRISHolon.ContactTurn`, each with its statement and its proof unchanged (Part B is
moved, not re-derived), each theorem pinned in G2:

| draft declaration (CIRISHolon.F3aDraft.*, 6604916a) | new name | kind |
|---|---|---|
| `kick_turn_iff_same_frame` (:81) | `CIRISHolon.ContactTurn.kick_turn_iff_same_frame` | theorem |
| `kick_turn_of_congr_32` (:88) | `...ContactTurn.kick_turn_of_congr_32` | theorem |
| `FrameInjMod32` (:102) | `...ContactTurn.FrameInjMod32` | def |
| `kick_turn_iff_of_inj` (:107) | `...ContactTurn.kick_turn_iff_of_inj` | theorem |
| `walk_jKj` (:141) | `...ContactTurn.walk_jKj` | theorem |
| `walk_turn2_32` (:151) | `...ContactTurn.walk_turn2_32` | theorem |
| `palindrome_flip` (:157) | `...ContactTurn.palindrome_flip` | theorem |
| `walk_constant_kick_reverses` (:171) | `...ContactTurn.walk_constant_kick_reverses` | theorem |
| `walk_not_inj` (:191) | `...ContactTurn.walk_not_inj` | theorem |
| `walk_kick_not_exactly_proportional` (:203) | `...ContactTurn.walk_kick_not_exactly_proportional` | theorem |
| `circulant_kick_constant` (:221) | `...ContactTurn.circulant_kick_constant` | theorem |
| `constant_kick_proportional_iff` (:233) | `...ContactTurn.constant_kick_proportional_iff` | theorem |
| `local_contact_turns_only_undriven` (:246) | `...ContactTurn.local_contact_turns_only_undriven` | theorem |
| `meetingContact` (:265) | `...ContactTurn.meetingContact` | def |
| `meeting_contact_kick_iff` (:269) | `...ContactTurn.meeting_contact_kick_iff` | theorem |
| `partner_pays_the_kick` (:292) | `...ContactTurn.partner_pays_the_kick` | theorem |

14 theorems and 2 definitions. The staked declarations below are added beside them. Each staked declaration must be
present verbatim (G4); a staked declaration may be a one-line corollary of a more general theorem in the file, and a
more general theorem present without the staked one leaves that declaration ABSENT.

### 3.1 Rule CLOSED

```lean
noncomputable def phi (t : ℤ) : ℝ := π * t / 16

theorem frame_walk_closed (t₁ t₂ t₃ : ℤ) :
    ((frame walkTurn t₁ t₂ t₃ : (ℍ[ℝ])ˣ) : ℍ[ℝ]) =
      QuaternionAlgebra.mk (cos (phi t₃) * cos (phi t₂) * cos (phi t₁))
        (cos (phi t₃) * cos (phi t₂) * sin (phi t₁)) (cos (phi t₃) * sin (phi t₂)) (sin (phi t₃))
```

The pencil, written for this stake and checked by no machine (one reader checked it by hand and found it holds):
with `A = cos a + sin a i` (`a = π t₁/32`), `B = cos b + sin b j` (`b = π t₂/32`), `C = cos g + sin g k`
(`g = π t₃/16`), `BCB = cos g cos 2b + cos g sin 2b j + sin g k`, and `A X A` leaves the `j` and `k` parts of `X`
alone and multiplies its real part by `A² = cos 2a + sin 2a i`. So the frame is the point of the 3-sphere in
hyperspherical coordinates `(φ₃, φ₂, φ₁) = (π t₃/16, π t₂/16, π t₁/16)`.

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
`σ₂ : (φ₁ + π, π − φ₂, φ₃)`, which in steps are the three `kick_c`. The only-if: `k = 0` puts `s` in `idFibre`; for
each `s = c_ε`, `kick_c` turns the hypothesis into `frame (ε k) = frame (m k)`, and the unit modes `e₁`, `e₂`, `e₃`
give `e^{iπ m₁/16} = e^{iπ/16}` and so on, which fix `m ≡ ε` modulo 32 (one reader checked this by hand and found it
holds).

### 3.3 Rule AFFL

```lean
theorem affine_kick_iff (D c : Z3) (m : ℤ × ℤ × ℤ) :
    (∀ k : Z3, frameZ (D * k + c) = drivenZ m k) ↔
      ∃ e : Z3, (c, e) ∈ signKicks ∧
        D = e * ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32))
```

The pencil, from CLOSED and CONST: `k = 0` gives `frameZ c = 1`, so `c ∈ idFibre`, `c = c_e`. `kick_c` turns the
hypothesis into `frame (e D k) = frame (m k)` at every `k`. On the unit modes the closed form is
`(cos φ, sin φ, 0, 0)`, `(cos φ, 0, sin φ, 0)`, `(cos φ, 0, 0, sin φ)` on one axis at a time, one to one modulo 32, so
`e D = m` and `D = e m`, at every `m`, the degenerate settings (`m_a` in `{0, 8, 16, 24}`) included. This is the
corrected converse of `kick_proportional_is_turn` itself (`D = m`, `c = 0`) over the affine class with diagonal `D`.

### 3.4 Rule MEMBER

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

-- draft 3: the spread form, hone replaced by hsupp; with its three helpers (statements in the signatures file)
def pointKick (t : Z3) : Z3 → ℕ := fun u => if u = t then 1 else 0
theorem pointKick_hone (t : Z3) : ∀ k : Z3, ∃! k' : Z3, pointKick t (k' - k) ≠ 0
theorem pointKick_iff (t : Z3) (k k' : Z3) : pointKick t (k' - k) ≠ 0 ↔ k' = k + t
theorem signKicks_kick_unique (s t e : Z3) (hs : (s, e) ∈ signKicks) (ht : (t, e) ∈ signKicks) : s = t
theorem local_contact_frame_turn_spread_iff {α : Type*} [Zero α] (g : Z3 → α)
    (hsupp : ∃ t : Z3, g t ≠ 0) (m : ℤ × ℤ × ℤ) :
    (∀ k k' : Z3, g (k' - k) ≠ 0 → frameZ k' = drivenZ m k) ↔
      ∃ s : Z3, (s, ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32))) ∈ signKicks ∧
        ∀ k k' : Z3, g (k' - k) ≠ 0 ↔ k' = k + s
```

The spread form and its three helpers are already proved in the signatures file (the spread form from
`local_contact_frame_turn_iff`, whose proof is owed); `ContactTurn.lean` carries them with the same proofs. The
spread form needs `hsupp` and no more: with `g = 0` the left side holds and the right side fails, so some such
binder is needed, and `hsupp` is the weakest. It is the one MEMBER statement that does not assume the contact keeps
each mode to one mode.

The route: the draft's `circulant_kick_constant` gives one kick `s`; `frame_period_32_mul` moves between `ℤ` and the
grid; CONST finishes. In words: a contact that one walker carries, local in position (multiplication by a function of
position, not necessarily the same at each place), whose mode kernel is therefore `g (k' − k)`, turns the walk at
every mode only at the four sign settings `(1, ±1, ±1)`, and then with the kick named (a staggered phase
`(-1)^{x₂+x₃}` and its two siblings). No setting with `|m_a| ≥ 2` and no setting with `m₁ ≠ 1` is reached by it.

### 3.5 Rules MEET and TAG

```lean
structure Pairing (X : Type*) [AddCommGroup X] [Fintype X] [DecidableEq X] where
  χ : X → X → ℂ
  add_right : ∀ p x y, χ p (x + y) = χ p x * χ p y
  add_left : ∀ p q x, χ (p + q) x = χ p x * χ q x
  orth : ∀ p, ∑ x, χ p x = if p = 0 then (Fintype.card X : ℂ) else 0

theorem pairing_zmod (N : ℕ) [NeZero N] [DecidableEq (ZMod N)] : Nonempty (Pairing (ZMod N))
theorem pairing_exists (N : ℕ) [NeZero N] [DecidableEq (ZMod N)] :
    Nonempty (Pairing (ZMod N × ZMod N × ZMod N))

-- the general meeting contact V = 1 + P_meet A P_meet
noncomputable def meetGenPos (A : X → X → Matrix ι ι ℂ) (x y : X × X) : Matrix ι ι ℂ :=
  (if x = y then 1 else 0) + (if x.1 = x.2 ∧ y.1 = y.2 then A x.1 y.1 else 0)
noncomputable def meetGenKernel (P : Pairing X) (A : X → X → Matrix ι ι ℂ) (p' p : X × X) :
    Matrix ι ι ℂ :=
  ∑ x : X × X, ∑ y : X × X,
    (P.χ (-p'.1) x.1 * P.χ (-p'.2) x.2 * P.χ p.1 y.1 * P.χ p.2 y.2) • meetGenPos A x y

theorem meetGen_kernel_eq (P : Pairing X) (A : X → X → Matrix ι ι ℂ) (p' p : X × X) :
    meetGenKernel P A p' p =
      (if p' = p then ((Fintype.card X : ℂ) ^ 2) • (1 : Matrix ι ι ℂ) else 0) +
        ∑ x : X, ∑ y : X, (P.χ (-(p'.1 + p'.2)) x * P.χ (p.1 + p.2) y) • A x y
theorem meetGen_one_to_one_iff [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X)
    (A : X → X → Matrix ι ι ℂ) :
    (∀ p : X × X, ∃! p' : X × X, meetGenKernel P A p' p ≠ 0) ↔ A = 0

-- the constant-W case (draft 1's statements, kept verbatim; may be corollaries of the general ones)
noncomputable def meetKernel (P : Pairing X) (W : Matrix ι ι ℂ) (p' p : X × X) : Matrix ι ι ℂ :=
  ∑ x₁ : X, ∑ x₂ : X,
    (P.χ (-p'.1) x₁ * P.χ (-p'.2) x₂ * P.χ p.1 x₁ * P.χ p.2 x₂) • (if x₁ = x₂ then W else 1)
theorem meet_kernel_eq (P : Pairing X) (W : Matrix ι ι ℂ) (p' p : X × X) :
    meetKernel P W p' p =
      (if p' = p then ((Fintype.card X : ℂ) ^ 2) • (1 : Matrix ι ι ℂ) else 0) +
        (if p'.1 + p'.2 = p.1 + p.2 then (Fintype.card X : ℂ) • (W - 1) else 0)
theorem meet_one_to_one_iff [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X) (W : Matrix ι ι ℂ) :
    (∀ p : X × X, ∃! p' : X × X, meetKernel P W p' p ≠ 0) ↔ W = 1
-- MEET part 3, an operator property of the meeting contact, not a turn statement (named meet_turns_only_undriven to draft 4)
theorem meet_transfer_only_identity [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X)
    (W : Matrix ι ι ℂ) (μ : X →+ X)
    (h : ∀ k b : X, ∀ p' : X × X, meetKernel P W p' (k, b) ≠ 0 ↔ p' = (μ k, b + k - μ k)) :
    W = 1 ∧ μ = AddMonoidHom.id X

-- rule TAG (DELOC's pair instance, the partner coordinate idle): the tagged thing's reach, its spread, and the turn
def meetReach (P : Pairing X) (A : X → X → Matrix ι ι ℂ) (k k' : X) : Prop :=
  ∃ b : X, ∃ p' : X × X, meetGenKernel P A p' (k, b) ≠ 0 ∧ p'.1 = k'
theorem meet_reach_dichotomy [Nonempty ι] (P : Pairing X) (A : X → X → Matrix ι ι ℂ) :
    (A = 0 → ∀ k k' : X, meetReach P A k k' ↔ k' = k) ∧
      (¬ A = 0 → ∀ k : X, ∃ u : X, ∀ k' : X, k' ≠ u → meetReach P A k k')
theorem meet_frame_turn_iff [Nonempty ι] (P : Pairing Z3) (A : Z3 → Z3 → Matrix ι ι ℂ)
    (m : ℤ × ℤ × ℤ) :
    (∀ k b : Z3, ∀ p' : Z3 × Z3, meetGenKernel P A p' (k, b) ≠ 0 → frameZ p'.1 = drivenZ m k) ↔
      A = 0 ∧ ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = (1, 1, 1)
```

The pencil for the general form: `(V − 1)` maps a pair state to its values on the meeting places only, so its
pair-mode block is `Σ_{x,y} χ(−(p₁'+p₂'))(x) A(x,y) χ(p₁+p₂)(y) = Â(P', P)`, a function of the two totals alone. The
Pairing's orthogonality gives `M M* = N·1` for `M(p, x) = χ p x` (with `|χ| = 1` and `χ 0 = 1` from the fields), and a
square `M` then has `M* M = N·1`, so the transform is invertible and needs no further field. If `A ≠ 0`, some
`Â(P', P) ≠ 0`; from `p = (P, 0)` the `N` pair modes `(k', P' − k')` all have block `Â(P', P)` except at most one
(`p' = p`, which adds `N²`), so at least `N − 1 ≥ 2` are reached and `∃!` fails. At `N = 2` with `ι` one point and
`W = −1` the block at `p' = p` is `4 − 4 = 0` and the other is `−4`: a swap, one to one with `W ≠ 1`. So the bound
`3 ≤ card X` is derived (one reader checked the swap by hand). The constant-`W` statements are the case
`A x y = δ(x, y)(W − 1)`, with `Â(P', P) = N δ(P', P)(W − 1)`. `meet_transfer_only_identity` (named
`meet_turns_only_undriven` to draft 4; renamed in draft 5 because it states an operator property of the meeting
contact, not a turn) adds nothing to `meet_one_to_one_iff`: its hypothesis implies the `∃!` condition, so `W = 1`, and
then `μ = id`. It is kept as the named joint transfer of `partner_pays_the_kick`, with the general forms the ones that
carry weight.

What MEET is. MEET is a structural statement staked for the record. It is not a turn statement (DELOC and its
instances LONE and TAG decide the turn), and it does NOT discharge M-JOINT-NOT-MEASURED, which is deferred to G7:
one-to-one is a property of the operator, not a joint read of two readers. It states the pair-mode kernel of every
meeting contact and its one-to-one property, and a counterexample would refute it. The one decision that reads it
(section 13): whether F3b and G7 may model a meeting contact as a one-to-one transfer of pair modes, as
`partner_pays_the_kick`'s transfer is. What is not measured is named in section 16.

The pencil for TAG, split by what it is about (draft 4: the split is now in the file). The spread,
`meet_reach_dichotomy`: if `A ≠ 0`, take `(P', P)` with `Â(P', P) ≠ 0`; from `(k, P − k)` the reached `p'` include
`(k', P' − k')` for every `k'` but at most one (`k' = k` when `P' = P`), by `meetGen_kernel_eq`; so the tagged reach
`meetReach` from `k` is every mode but at most one. If `A = 0` the kernel is `N²·δ` and `(k, b)` alone is reached, so
the tagged reach is `k` alone. `meetReach` quantifies the partner's mode `b` and its outgoing mode away: the partner's
coordinate is idle, and no bound `3 ≤ card X` is used. The turn, `meet_frame_turn_iff`, is then
`delocal_frame_turn_iff` at `Reach = meetReach`, `z = (A = 0)`; it is closed so in the signatures file. That is the
fifth reader's point checked: TAG is DELOC's fact for the tagged coordinate, LONE's fact with an idle partner. A PROVED
on TAG is not a result about the pair. The turn here is section 2's: every reached tagged mode in the fibre of `m k`,
with no condition that the partner go to one mode.

### 3.5b Rule LONE (draft 3; draft 4: DELOC's one-place sub-case)

```lean
noncomputable def lonePos (x₀ : X) (A : Matrix ι ι ℂ) (x y : X) : Matrix ι ι ℂ :=
  (if x = y then 1 else 0) + (if x = x₀ ∧ y = x₀ then A else 0)
noncomputable def loneKernel (P : Pairing X) (x₀ : X) (A : Matrix ι ι ℂ) (k' k : X) : Matrix ι ι ℂ :=
  ∑ x : X, ∑ y : X, (P.χ (-k') x * P.χ k y) • lonePos x₀ A x y
theorem lone_kernel_eq (P : Pairing X) (x₀ : X) (A : Matrix ι ι ℂ) (k' k : X) :
    loneKernel P x₀ A k' k =
      (if k' = k then (Fintype.card X : ℂ) • (1 : Matrix ι ι ℂ) else 0) + (P.χ (-k') x₀ * P.χ k x₀) • A
-- draft 4: LONE's spread; the turn is then DELOC's instance (closed so in the signatures file)
theorem lone_reach_dichotomy [Nonempty ι] (P : Pairing X) (x₀ : X) (A : Matrix ι ι ℂ) :
    (A = 0 → ∀ k k' : X, loneKernel P x₀ A k' k ≠ 0 ↔ k' = k) ∧
      (¬ A = 0 → ∀ k : X, ∃ u : X, ∀ k' : X, k' ≠ u → loneKernel P x₀ A k' k ≠ 0)
theorem lone_frame_turn_iff [Nonempty ι] (P : Pairing Z3) (x₀ : Z3) (A : Matrix ι ι ℂ) (m : ℤ × ℤ × ℤ) :
    (∀ k k' : Z3, loneKernel P x₀ A k' k ≠ 0 → frameZ k' = drivenZ m k) ↔
      A = 0 ∧ ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = (1, 1, 1)
```

Why it was staked (draft 3), and what it is now (draft 4). Draft 3 staked LONE as the control of a comparison; the
fifth reader showed, and the signatures file now checks, that LONE and TAG are one fact (DELOC), so it is not a
comparison of one alone with the pair but DELOC's one-place sub-case. Draft 3's reason, kept for the record: the fourth reader's hole: MEMBER's contact is a function at every place
and takes `hone`, while the pair's contact is the identity off the meeting subspace and takes no `hone`, so MEMBER
against TAG is not "one alone against the pair". LONE is the lone contact of TAG's class: the identity off one
subspace (one place of `N`), any operator `A` on the inner space there, no `hone`, read by the one walker as TAG reads
the tagged thing (every reached mode in the fibre of `m k`). Stated on the same grid, with the same `Pairing` and the
same inner space.

The pencil: the transform of `lonePos` is `N δ(k', k) + χ(−k')(x₀) χ(k)(x₀) A` (orthogonality, as for the pair). The
fields give `χ 0 x = 1` (from `add_left` at `0 + 0`, and `add_right` with `orth` at `0`, which rule out a zero value), so
`χ(−k')(x₀) χ(k)(x₀) = χ(k − k')(x₀) ≠ 0`; if `A ≠ 0` every `k' ≠ k` is reached, at least `N − 1` modes; if `A = 0`
the kernel is `N·δ` and `k` alone is reached (`N·1 ≠ 0` as `ι` is nonempty). That is `lone_reach_dichotomy`, with
`u = k`. The turn is DELOC at `Reach k k' = (loneKernel P x₀ A k' k ≠ 0)`, `z = (A = 0)`, closed so in the file. With a one-point inner space LONE is also a corollary of MEMBER's spread form
(`g(t) = N δ(t) + χ(−t)(x₀) a`, one function of `k' − k`, support of `N − 1` or more points when `a ≠ 0`).

What LONE and TAG together say (draft 4). They are one fact, DELOC, in two instances, and their two left sides are
in different classes: TAG's `A : X → X → Matrix` on the meeting subspace is broader than LONE's one place, so LONE
is a sub-case of the localised class and TAG's reach is that class's reach on the tagged coordinate. If both are
PROVED-AS-STATED they say once, for one walker, that no localised contact applied once is the turn; the pair enters
TAG only through its kernel's spread, and the comparison "the pair against one alone" is empty on the turn: the pair
adds nothing. MEMBER against TAG is NOT to be read as pair against one (section 6).

### 3.5c Rule DELOC (draft 4): the delocalisation fact, stated once

```lean
theorem frameZ_axis1_re (j : ℕ) (hj : j < 32) :
    ((frameZ ((j : ZMod 32), 0, 0) : (ℍ[ℝ])ˣ) : ℍ[ℝ]).re = cos (π * j / 16)
theorem frameZ_three_distinct :
    frameZ (0, 0, 0) ≠ frameZ (1, 0, 0) ∧ frameZ (0, 0, 0) ≠ frameZ (2, 0, 0) ∧
      frameZ (1, 0, 0) ≠ frameZ (2, 0, 0)
theorem frame_undriven_iff (m : ℤ × ℤ × ℤ) :
    (∀ k : Z3, frameZ k = drivenZ m k) ↔
      ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = (1, 1, 1)
theorem delocal_frame_turn_iff (Reach : Z3 → Z3 → Prop) (z : Prop)
    (hz : z → ∀ k k' : Z3, Reach k k' ↔ k' = k)
    (hnz : ¬ z → ∀ k : Z3, ∃ u : Z3, ∀ k' : Z3, k' ≠ u → Reach k k') (m : ℤ × ℤ × ℤ) :
    (∀ k k' : Z3, Reach k k' → frameZ k' = drivenZ m k) ↔
      z ∧ ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = (1, 1, 1)
```

**"Localised", defined once (draft 5).** In this stake a contact is *localised* when it is the identity at every
place but one place of one walker (LONE's class, `lonePos`, `A` at `x₀`) or at every pair of places but the meeting
places `(x, x)` of a pair (TAG's class, `meetGenPos`, `A` on the meeting subspace); it is *nonzero* when `A ≠ 0`. These
are the classes whose spread is staked (`lone_reach_dichotomy`, `meet_reach_dichotomy`). The sixth reader proposed
"supported on a proper subset of places"; that wording is not used, because support on a proper subset does not by
itself spread: MEMBER's staggered contact, multiplication by `(−1)^{x₂+x₃}` (section 3.4), differs from the identity on
half the places only and sends each mode to exactly one mode (`g5_member_hone`). "Localised" is not "local in
position": local in position is multiplication by a function of position (MEMBER's class, section 2). The contacts with
which MEMBER reaches its four settings, plane-wave phases such as the staggered one, are local in position and NOT
localised in this sense (a phase at every place, not the identity off one place or off the meeting places, and one
reached mode per mode, so DELOC's spread hypothesis does not hold for them); MEMBER's positive result at its four
settings stands beside DELOC without contradiction. A localised contact that is also local in position (LONE's with a
one-point inner space) spreads, and MEMBER's spread form agrees that it does not turn.

The quotable sentence, on DELOC, LONE and TAG PROVED-AS-STATED (the same words stand in the stake block and in
section 13): F3a establishes that a nonzero localised contact (section 3.5c: the identity at every place but one place of one walker, or at every pair of places but the meeting places of a pair), applied once, is never the turn: it spreads over modes. The zero contact is the turn only at the undriven setting. The pair adds nothing to this. The repeated contact is untouched and is F3b's.

What it says, named for what it says: a contact that is localised (zero, it reaches `k` alone from `k`; nonzero, it
spreads, reaching every mode but at most one from every `k`) is the turn at setting `m` at every mode exactly when it
is zero and `m` is undriven. The fifth reader's form, "a nonzero contact on a proper subset of places reaches every
mode but at most one, and a fibre holds at most 1,024 of 32,768 modes", is the same fact for the two localised classes
above, and not for every proper support (the staggered contact); the proof uses three modes on the first axis in place
of the fibre bound. `delocal_frame_turn_iff` itself is stated on an abstract reach relation: alone it is a fact about
no contact, and it says something about a contact only through an instance's spread. Its instances: LONE (`Reach` the one-place contact's modes,
section 3.5b) and TAG (`Reach` the tagged coordinate of the pair modes, `meetReach`, section 3.5). Each instance owes
only its spread (`lone_reach_dichotomy`, `meet_reach_dichotomy`), which comes from its kernel's transform.

Its proof, closed in the signatures file (draft 4), typechecked: `frameZ_axis1_re` computes the frame on the first
axis from the definition (`qrot_add`, `qrot_zero`); `frameZ_three_distinct` follows from `Real.injOn_cos` at
`0, π/16, π/8`; both rest on nothing owed. `frame_undriven_iff` is `affine_kick_iff` at `D = 1`, `c = 0` (the only
sign kick at `c = 0` is `(1,1,1)`), so it rests on AFFL's owed proof. `delocal_frame_turn_iff`: if the contact is not
zero, its reach from `0` misses at most one of `(0,0,0)`, `(1,0,0)`, `(2,0,0)`, the two it reaches have different
frames, and both would equal `drivenZ m 0`; if it is zero, the left side is `frameZ k = drivenZ m k` at every `k`, and
`frame_undriven_iff` gives `m`. So DELOC is open only as far as AFFL is.

### 3.6 Candidates where a choice is open, and the added kinds

G4 classes a difference from the staked text by the table below, after whitespace is normalised. A difference that
matches no row, or more than one row, is OTHER.

| kind | the textual pattern that counts |
|---|---|
| K-PERIOD | one added hypothesis binder whose type mentions `< 32`, `.val <`, `[ZMOD 32]`, or a cast `(_ : ZMod 32) =` on a staked `ℤ` variable |
| K-NONDEG | one added binder of the form `t ≠ 8`, `t ≠ 24`, `(t : ZMod 32) ≠ 8`, `(t : ZMod 32) ∉ ({8, 24} ...)` on `t₂`, `t₃`, `k₂` or `k₃` |
| K-CARD | the numeral in `n ≤ Fintype.card X` raised above 3, nothing else changed |
| K-INNER | one added binder `IsUnit W`, `W ∈ Matrix.unitaryGroup ι ℂ`, `∃ c, W = c • 1`, `[Unique ι]`, `Fintype.card ι ≤ 1` or `Fintype.card ι = 1`, or the same on `A` |
| K-PAIRING | the `Pairing` structure with one added field, nothing else changed |
| K-MEMBER | one added binder or instance on `α` or `g` in `local_contact_frame_turn_iff` or `local_contact_frame_turn_spread_iff` (`[Field α]`, `[CommGroup α]`, a homomorphism hypothesis on `g`) |

The table is closed on purpose. A proof that needs a hypothesis outside it (call it K-OTHER) is not PROVED-ADDED: G4
reports OTHER, the rule reads NOT-DECIDED, and the result names the hypothesis that was needed, verbatim, with the
declaration it was added to. The reason: an open kind would let PROVED-ADDED absorb any hypothesis, and a statement
with enough hypotheses can always be proved. A needed hypothesis outside the table is a finding for the next draft,
staked there before it is proved.

The quaternion constructor: the pinned Mathlib's `QuaternionAlgebra.mk` takes four components (`DriveProgram.qrot`
uses it so); a later Mathlib with three coefficient parameters is not the pinned one. A one-walker kick that spreads
inside a fibre, a contact of another class, a turn criterion on a reduced state, a contact applied at every hop and a
non-diagonal affine kick are not candidates: section 2 puts them outside, and sections 13 and 16 hand them on.

## 4. The rules

For each Lean rule (CLOSED, CONST, AFFL, MEMBER, DELOC, LONE, TAG, MEET), read in this order, exactly one fires:

- REFUTED: a checked counterexample to a staked declaration of the rule is in the built library (an `example` or
  `theorem` proving its negation, or proving a named instance false); the form that does build is named beside it.
- PROVED-AS-STATED: every staked declaration of the rule is in the built library, G4 reports SAME for each, each is
  pinned by `assert_standard_axioms`, the audit passes, and the gates that scope to the rule (section 8) are green.
- PROVED-ADDED: the same, except that for one or more staked declarations of the rule G4 reports ONE-K, each with its
  kind named, and the staked declaration itself is absent.
- NOT-DECIDED: every other state (a scoped gate red, a declaration ABSENT or OTHER, a partial build, a needed
  hypothesis outside section 3.6's table, or a statement left open after three recorded proving attempts by separate
  agents, the stake block's `cost`). The result lists which declarations of the rule did build, with G4's report for
  each, and names any needed hypothesis outside the table.

A proof stronger than the staked form fires PROVED-AS-STATED if the staked declaration is also present verbatim (it
may be a one-line corollary); section 3.0 requires that. A declaration proved through another rule's declaration
(DELOC's `frame_undriven_iff` through AFFL; LONE's and TAG's turns through DELOC) stands with it: `ContactTurn.lean`
has no `sorry`, so if the declaration it rests on is not built the dependent one is not built by that route, and its
rule reads by its own declarations' states. The order of reading is section 8's order of work.

For each computed rule (AFFINE, FIBRES): the read is the exact enumerator's, on run 1 and run 3. COULD-NOT fires if G6
is red, if runs 1 and 3 differ, or if the enumeration does not finish within one hour. Otherwise the answer is the one
whose set or histogram matches exactly, and SIGN-OTHER or OTHER covers everything else. The float twins are not the
read and do not gate it: a twin that disagrees with the exact read is printed beside it and is the staked surprise of
section 10 (rerun by a fresh agent reading the disagreeing piece).

Rule AFFINE's triple set: `eps` runs over `(1,1,1)`, `(1,1,-1)`, `(1,-1,-1)`, `(1,-1,1)`, `eps m` is the product axis by
axis modulo 32, and `c_eps` is the kick of `signKicks` paired with `eps`. Distinct `eps` give distinct `c_eps`, so the
staked set has exactly `4 × 32,768 = 131,072` triples. AFFL's pencil (section 3.3) decides AFFINE from CLOSED and the
three `kick_c`; so SIGN-PLUS or SIGN-OTHER can fire only if CLOSED, a `kick_c` or AFFL is false, and AFFINE is the
exact second instrument for those three, made separately from the proof. The enumerator prunes `c` to the exact
identity fibre (the case `k = 0`), then for each `(m, c)` fixes `D` from the unit modes by fibre-table lookup, then
checks all 32,768 modes.

## 5. What the theorems must NOT assume

So that the conclusion is not put in by hand. G4 greps items 1 to 4 and 8 on the binders.

1. No binder of CONST, AFFL, MEMBER (both forms), DELOC, TAG, LONE (their spreads included), `meetGen_kernel_eq` or `meetGen_one_to_one_iff` states that the kick is
   proportional to the mode, or that the frame is one to one (`FrameInjMod32`): the first is the claim under test, the
   second is false on the walk. Exempt, with its reason: `meet_transfer_only_identity`'s binder `h` names the proportional
   joint transfer `(μ k, b + k − μ k)` because that is the case it names; it is a corollary of `meet_one_to_one_iff`,
   and the general statements, which carry the weight, have no such binder.
2. No binder carries a read, a strength, `λ*`, R-ONE (a read's rate is a mass), `CompoundKeep.Kb` as mass, HAND-6,
   HAND-8 or HAND-9 numbers, or `Paid1.contactStep`.
3. No binder of MEET or TAG assumes the meeting kernel's form (`1 + cJ` or any other): that is `meetGen_kernel_eq`'s
   conclusion, which the draft assumed. No binder of LONE assumes the one-place kernel's form: that is
   `lone_kernel_eq`'s conclusion. DELOC's binders `hz` and `hnz` are the spread, stated on an abstract reach
   relation; they are not assumed of any contact: each instance proves them from its kernel (`lone_reach_dichotomy`,
   `meet_reach_dichotomy`), and no binder of an instance assumes them.
4. No binder assumes the pair state is a product, a partner reduced to a potential, or a set term beyond the pair.
5. The DRIVE-PROGRAM-1 counts (172,800 and 524,288) and the float scans are not premises; they are seen, section 11.
6. That the record's reads move: `nu_derive1.s1` says none does.
7. That `W` or `A` is small, unitary or invertible, or `μ` invertible.
8. No `axiom`, no `sorry`, no `native_decide` in `ContactTurn.lean`. `decide` on small finite statements is allowed.

What the theorems CONSTRUCT and what they do not (M-BOUND-HYPOTHESIS-UNMET): the hypotheses of MEMBER, DELOC, MEET, TAG and LONE
are constructed on the grid in the run only as G5's named instances. No hypothesis is constructed on a walker state of
the kernel; that is F3b's.

## 6. The relational frame: one alone, the pair, the set, and the reader

- **What one walker alone holds:** its mode `k` and the frame it feels. MEMBER decides what a contact it carries
  alone, local in position, can do: exactly the four sign settings, with the kick named, and (spread form) a contact
  that spreads a mode does nothing at any setting. Its turning contacts are plane-wave phases, local in position and not
  localised (section 3.5c), so its positive result stands beside DELOC. DELOC decides every localised contact at once (zero, it reaches
  one mode; nonzero, every mode but at most one): staked, and closed in the signatures file up to AFFL, it reaches
  the undriven setting only. LONE is its one-place sub-case. For those four settings one
  alone suffices; for every other setting a contact local in position does not. A lone walker's operator that is not
  local in position (the drive's cross-cell step, step 10) reaches every setting; that is the external schedule, not a
  contact.
- **One alone against the pair, on the turn: one fact, not a comparison.** LONE and TAG are DELOC's two instances.
  TAG's reach `meetReach` is the tagged coordinate with the partner's quantified away, so TAG is LONE's fact with an
  idle partner coordinate; its pair content is only its kernel's spread, which the pair's rank argument
  (`meet_reach_dichotomy`) gives. A PROVED on TAG is not a result about the pair, and LONE against TAG does not
  compare one alone with the pair: both rest on one delocalisation fact for one walker's frame. The classes differ
  (TAG's `A` on the meeting subspace is broader than LONE's one place), so LONE is the sub-case. MEMBER and TAG are
  different classes too (MEMBER's contacts are local in position, and the ones that turn are plane-wave phases, not
  localised in section 3.5c's sense), and neither MEMBER against TAG nor MEMBER against MEET is to be read as "pair
  against one".
- **What only the pair holds:** the transfer between the two, the meeting place, and the total mode. The draft's
  `partner_pays_the_kick` shows that with the total kept, a kick to `m k` on the tagged thing is a change of
  `−(m − 1) k` on the partner, set by the tagged thing's mode. The one staked statement that touches the pair is MEET:
  any contact acting only on the meeting subspace, applied once, to a pair in plane waves on 3 or more places, sends
  some pair mode to two or more unless it is zero, so no meeting contact is a one-to-one transfer of pair modes. MEET
  is structural and is not a turn statement; it feeds one decision, F3b's and G7's model of a meeting contact
  (section 13). Nothing staked here reads what the pair holds jointly (section 16; G7's).
- **What the set holds:** the setting `m` itself, as the drive holds it (an external schedule, `driven`), and any term
  beyond pairs (`triple_invisible`). `frame_boundary_schedule_one_class` says an external frame-boundary schedule
  stays in one class; this stake searches no external schedule for a turn. The set is not staked here: it is F3b's.
- **The reader, declaration by declaration.** On the frame side the reader is the tagged thing at its outgoing mode,
  kept across every frame from the kick to the next contact; `frame` has no read in it (DriveProgram.lean:77), so no
  read's reader enters the statements, and `kept_three_thirds` against `fresh_three_thirds` does not bear on them.
  `delocal_frame_turn_iff` (DELOC) takes the walker at its reached modes as reader. `lone_frame_turn_iff` (LONE) takes
  the one walker as reader, mode by mode. On the pair side: `meet_frame_turn_iff` (TAG) takes the tagged thing alone
  as reader, the reader G7 names ("compare its frame with the driven frame at mode `k`"); it drops the partner's
  outgoing mode, which is why it is DELOC's instance and says nothing of the pair. `meetGen_one_to_one_iff`,
  `meet_one_to_one_iff` and `meet_transfer_only_identity` (MEET) take both walkers as reader: one-to-one on the joint
  pair mode, with the total. `meetGen_kernel_eq` and `meet_kernel_eq` state the operator, with no reader. G7's "read
  the momentum of both" is where the joint would be measured.
- **The reader across hops.** B4's mechanism must act at every hop on the kept reader (CLAUDE.md, "The read's reader
  is forced"). Every statement here is one application; the repeated contact on the kept reader is not covered.

## 7. The bars, each derived or listed as underived

- Every Lean rule is EXACT: a proof checks or it does not. No tolerance.
- The grid 32: derived, `Period32` (DriveProgram.lean:178) and `walk_period32` with `z = -1` (:303); the frame's
  period on each axis is 32 (`frame_period_32_mul`, :206).
- The bound `3 ≤ card X`: derived, section 3.5 (the swap at `card X = 2`).
- The staked histogram and the 131,072: derived by pencil from the closed form (sections 3.1, 3.3): generic modes
  `30 × 30 × 32 = 28,800` in fibres of 4 (the orbit of `σ₁`, `σ₂`); `t₂ ∈ {8, 24}` with `t₃ ∉ {8, 24}`,
  `2 × 30 × 32 = 1,920` modes in 30 fibres of 64; `t₃ ∈ {8, 24}`, `2,048` modes in 2 fibres of 1,024. They are the
  claims under test, not bars; they also match the float scan seen (section 11), so that agreement is sealed `after`.
- The exact enumerator: equality in `Z[ζ]/(ζ^32 + 1)` with entries scaled by a power of two, no tolerance.
- The float twins' tolerance `1e-9` on a frame difference: UNDERIVED, for the research lead. It decides no answer and
  gates nothing: the read is exact, and the twin enters only as the surprise of section 10.
- The one-hour stop on the enumeration: UNDERIVED, affordability (CLAUDE.md's rule that a run over an hour returns to
  the research lead).
- The three-attempt stop on the proving (stake block `cost`, section 10): UNDERIVED, affordability. It decides only
  when a statement is scored NOT-DECIDED; it cannot turn a statement PROVED or REFUTED.

## 8. Gates, each with its planted fault, and what each gates

Scope: G0 and G2 gate the eight Lean rules. G1 is scoped PER PLANT (draft 4): (a) and (b) gate CONST, (c) MEET,
(d) CLOSED, (e) TAG, (f) LONE, (g) DELOC; no G1 plant gates AFFL or MEMBER (their plants are G3's, G4's and G5's). A G1
plant red or not shown makes its own rule read NOT-DECIDED and no other; each rule's line in the stake block carries
its clause. G3 gates CONST, AFFL, MEMBER, DELOC, TAG and LONE. G4 and G5 gate only the rule whose declaration they
compare or instantiate. G6 gates AFFINE and FIBRES and nothing else. A red gate means no answer is read for the rules
it scopes; the others are read.

The order of work after the freeze (draft 4; draft 5 names the owed spreads as their own step), so that the red gate
on TAG and LONE is lifted before they are read:
1. Prove `pairing_exists`, `meetGen_kernel_eq`, `lone_kernel_eq`, and the frame values at `(0,0,0)`, `(1,0,0)`,
   `(2,0,0)` (`frameZ_axis1_re`, `frameZ_three_distinct`, already closed in the signatures file and carried over
   with the same proofs) first.
2. Prove the two owed spreads, `lone_reach_dichotomy` (from `lone_kernel_eq`) and `meet_reach_dichotomy` (from
   `meetGen_kernel_eq` and the invertible transform). Each is what remains for its rule (LONE, TAG) to be read: until
   it is proved its rule is not read.
3. Then write G1 plants (e) and (f) as refutations, closed without `sorry`, each with its failing twin under the same
   script, from those proofs, and add them to `plants/run_prefreeze.sh`'s list.
4. Only then read DELOC's instances, LONE and TAG. DELOC itself, CLOSED, CONST, AFFL, MEMBER and MEET are read when
   their own gates are green, in section 4's order.

How the Lean is checked on this Mac without a forbidden `lake build`: the worktree holds
`lean/.lake/build/lib/CIRISHolon/ForcedThree.olean` (and `DriveProgram.olean`) and no root `CIRISHolon.olean`.
`ContactTurn.lean` imports only `CIRISHolon.ForcedThree` and Mathlib, so `lake env lean CIRISHolon/ContactTurn.lean`
checks it. Every plant and every twin is self-contained: its definitions, its statement and the true proof's script
inlined, importing only `CIRISHolon.ForcedThree` and Mathlib. The full `Audit/AxiomAudit.lean` (`import CIRISHolon`,
line 27) needs the root olean, so it is read on CI only (run 2). Plants live in `conformance/unify/f3a_runs/plants/`;
each plant has an unplanted twin that must exit 0, so an import or elaboration failure cannot pass as a conviction.

Which instruments exist at this draft. Written and run now: the signatures file (statements typecheck) and, for G1,
five pre-freeze refutations with their twins, (a) to (d) and (g) (`plants/Refute*.lean`, `plants/run_prefreeze.sh`,
log `plants/PREFREEZE_G1.log`). To be written after the freeze, in the order of work above, each for the gate named, and each not runnable until written: the gate is red and its rules NOT-READ until then: `ContactTurn.lean` (every rule),
`audit_local.mjs` and the generated `ContactTurnAudit.lean` (G2), the G1 plants carrying the true proofs and
`plants.mjs` (G1), `DepWalk.lean` (G3), `statement_check.mjs` (G4 and G5's presence check), `frame_exact.mjs` (G6,
AFFINE, FIBRES), `affine_float.mjs` (the float twin). G0 needs only `git` and is run as written.

- **G0 the spine untouched, EXACT.** `ForcedThree.lean`, `DriveProgram.lean`, `Drive.lean`, `Contact.lean`,
  `ClosedGroupHand.lean`, `RelationalEndToEnd.lean` are the same blobs as origin/main fd430a56 after the work;
  `lean/Audit/AxiomAudit.lean` differs by added lines only (0 removed). Fails if any of the 6 blobs differs or a line
  is removed. Planted fault: the same check on a copy of the audit file with the `planted_gap` block
  (AxiomAudit.lean:193 to 194) deleted must report removed lines; fails if it reports 0.
- **G1 the checker rejects what is false.** Each plant must exit nonzero and its twin exit 0: (a) `PlantIdFibre`,
  `idFibre` with `(0,0,16)` in place of `(0,16,16)` (nonzero in the sector `t = (0,0,16)`, where the closed form's
  real part is `-1`); (b) `PlantConst`, `signKicks` with `((0,16,0),(1,1,-1))` in place of `((0,16,16),(1,1,-1))`
  (nonzero at `k = 0`, where `frame (0,16,0)` must be `1` and is not); (c) `PlantMeetTwo`, `meetGen_one_to_one_iff`
  with `2 ≤ card X` (false at `X = ZMod 2`, `ι` one point, `A = δ·(−2)`, the swap; nonzero in the sector of pair
  modes of one total); (d) `PlantClosed`, `frame_walk_closed` with `sin (phi t₂)` and `cos (phi t₂)` exchanged in the
  third component (nonzero at `t₂ = 1`, `t₃ = 0`); (e) `PlantTag`, `meet_frame_turn_iff` with its right side
  `A = 0` dropped (false at any `A ≠ 0` with `m = 1`, by the pencil's two reached modes); (f) `PlantLone` (draft 3),
  `lone_frame_turn_iff` with its right side `A = 0` dropped (false at any `A ≠ 0` with `m = 1`, by LONE's pencil;
  nonzero in the sector of modes `k' ≠ k`); (g) `PlantDeloc` (draft 4), `delocal_frame_turn_iff` with `z ∧` dropped
  from its right side (false at `z` false, the full reach, `m = (1,1,1)`; nonzero in the sector `k' ∈ {(0,0,0),
  (1,0,0)}` from `k = 0`). Fails if a twin exits nonzero or a plant exits 0.
  Seen before the freeze, so that G1 is seen able to fail now (draft 3 for (a) to (d), draft 4 for (g);
  `plants/run_prefreeze.sh`, rerun 2026-12-19 for draft 4, log `plants/PREFREEZE_G1.log`). Before the proofs exist a plant cannot be convicted by the failure of the true proof,
  so for (a) to (d) the planted statement itself is proved FALSE, closed, without `sorry`, in a self-contained file,
  and the twin is the same file with the one term restored, on which the same script must fail: (a)
  `RefuteIdFibre.lean` exit 0, `frame (0,0,16) = -1 ≠ 1` while `(0,0,16)` is in the planted fibre; twin exit 1
  (`decide`: `(0,0,16)` is not in the staked `idFibre`). (b) `RefuteConst.lean` exit 0, `frame (0,16,0) = -1` against
  `driven (1,1,-1) 0 = 1`; twin exit 1 (the pair is not in the staked `signKicks`). (c) `RefuteMeetTwo.lean` exit 0, at
  `ZMod 2` with `χ p x = (-1)^(p x)`, `ι = Unit`, `A = δ·(−2)`: the pair-mode block is `4 δ(p', p) − 4 δ(P', P)`, every
  pair mode goes to exactly one other, and `A ≠ 0`; twin exit 1 (`decide`: `3 ≤ card (ZMod 2)` is false). (d)
  `RefuteClosed.lean` exit 0, at `t = (0,16,0)`: the third component is `0` and the planted form gives
  `cos 0 · cos π = −1`; twin exit 1 (the staked form gives `cos 0 · sin π = 0`, the goal is left unsolved). The sector
  of (d) is named as `t₂` with `sin(phi t₂) ≠ cos(phi t₂)`, which holds `t₂ = 1` (draft 2's word) and `t₂ = 16`; 16 is
  used because the frame there is exactly `−1`. (g) `RefuteDeloc.lean` exit 0: with `Reach` every pair of modes, `z`
  false, `m = (1,1,1)`, the planted right side holds by `decide` and the left side would give
  `frameZ (0,0,0) = frameZ (1,0,0)`, against `frameZ_three_distinct` (closed in the file itself, no `sorry`); twin
  exit nonzero (the staked right side is `False ∧ …`, and `decide` fails). (e) and (f) are not refuted before the freeze: any refutation needs
  a plane-wave `Pairing` on `(ZMod 32)³` and the transform of the contact, which are `pairing_exists`,
  `meetGen_kernel_eq` and `lone_kernel_eq`, owed proofs (the frame values they also need are now closed); their
  refutations are written after the freeze from those proofs, in the order of work above, and until they exist G1
  is red for TAG and LONE alone.
- **G2 the axiom audit.** Its instrument and its plant are to be written: not runnable until written: the gate is
  red and its rules NOT-READ until then. Run 1: `audit_local.mjs` writes `f3a_runs/ContactTurnAudit.lean`, the body of
  `ContactTurn.lean` followed by the three `elab` commands copied verbatim from AxiomAudit.lean:34 to 60 and one
  `assert_standard_axioms` line per declaration below, and checks it with `lake env lean`; exit 0 required. Run 2: CI's
  `Audit/AxiomAudit.lean` with the same pins added. The declarations pinned, 53 in all: the 25 staked theorems
  (`frame_walk_closed`, `kick_c1`, `kick_c2`, `kick_c3`, `frame_eq_one_iff`, `constant_kick_iff`, `affine_kick_iff`,
  `local_contact_frame_turn_iff`, `local_contact_frame_turn_spread_iff`, `pairing_zmod`, `pairing_exists`,
  `meetGen_kernel_eq`, `meetGen_one_to_one_iff`, `meet_kernel_eq`, `meet_one_to_one_iff`, `meet_transfer_only_identity`,
  `meet_frame_turn_iff`, `lone_kernel_eq`, `lone_frame_turn_iff`, and draft 4's `frameZ_axis1_re`,
  `frameZ_three_distinct`, `frame_undriven_iff`, `delocal_frame_turn_iff`, `lone_reach_dichotomy`,
  `meet_reach_dichotomy`), the 3 helpers (`pointKick_hone`, `pointKick_iff`, `signKicks_kick_unique`), the 14 moved
  theorems of section 3.0, and the 11 G5 instances. Fails on `sorryAx`, a fourth axiom, or a listed declaration absent or
  unpinned. Planted fault: a generated copy with one proof (`g5_member_hone`'s) replaced by `sorry` must fail; and on
  CI the audit's own `planted_gap` (:194) must still be convicted.
- **G3 the converse is not smuggled in (a dependency walk).** Its instrument and its plant are to be written: not
  runnable until written: the gate is red and its rules NOT-READ until then. `f3a_runs/DepWalk.lean`, appended to the generated audit
  file, walks the constants used by the proof terms of `constant_kick_iff`, `affine_kick_iff`,
  `local_contact_frame_turn_iff`, `local_contact_frame_turn_spread_iff`, `delocal_frame_turn_iff`,
  `meet_frame_turn_iff` and `lone_frame_turn_iff`, transitively within the file's namespace, and fails if
  `FrameInjMod32` or `kick_turn_iff_of_inj` is among them (`#print axioms` cannot see this). Planted fault: a
  self-contained plant proving the statement of `constant_kick_iff` (under another name) through `kick_turn_iff_of_inj`
  with `FrameInjMod32 walkTurn` given by `sorry`; the walk must name `FrameInjMod32` on it. G3 fails if it does not.
- **G4 the statement is the staked one (a comparator, not a verdict).** Its instrument and its plants are to be
  written: not runnable until written: the gate is red and its rules NOT-READ until then. `statement_check.mjs`
  compares, after whitespace is normalised, each of the 39 staked theorem signatures (25 staked, 3 helpers, 11 instances) and the 15
  staked definitions (`phi`, `idFibre`, `signKicks`, `Z3`, `frameZ`, `drivenZ`, `pointKick`, `meetKernel`,
  `meetGenPos`, `meetGenKernel`, `meetReach`, `lonePos`, `loneKernel`, `stag`, and the structure `Pairing`) in `ContactTurn.lean` with `F3aSignatures.lean`, classes each difference by
  section 3.6's table, and greps section 5's items 1 to 4 and 8. It reports SAME, ONE-K (kind), OTHER or ABSENT per
  declaration; that report is what PROVED-AS-STATED and PROVED-ADDED read, rule by rule. It must convict five plants:
  `(hinj : FrameInjMod32 walkTurn)` added to `constant_kick_iff` reports 1 forbidden binder; `3 ≤` changed to `4 ≤` in
  `meetGen_one_to_one_iff` reports ONE-K (K-CARD); `(h8 : t₂ ≠ 8)` added to `frame_walk_closed` reports ONE-K
  (K-NONDEG); `(hW : IsUnit W)` added to `meet_one_to_one_iff` reports ONE-K (K-INNER); `meetKernel`'s
  `if x₁ = x₂` changed to `if x₁ = -x₂` reports OTHER. Fails if any plant is not convicted as named.
- **G5 not vacuous.** Its presence check (`statement_check.mjs`) and its plant are to be written: not runnable until
  written: the gate is red and its rules NOT-READ until then. Named instances in the file, each pinned: (a) `g5_const`, `((0,16,16),(1,1,-1)) ∈ signKicks`
  (CONST's right side met); (b) `g5_member_hone`, the staggered contact `stag t = if t = (0,16,16) then 1 else 0`
  meets `hone`; (b') `g5_member_turn`, it meets MEMBER's left side at `m = (1,1,-1)`, the turn itself;
  (c1) `g5_meet_undriven`, at `(ZMod 3)³` (through `pairing_exists 3`), `ι` one point, `W = 1` meets part 3's
  hypothesis with `μ = id`; (c2) `g5_meet_spreads`, `W = 2` there reaches exactly 27 pair modes from `(0,0)` (the
  block at `p' = p` is `27² + 27`, and the 26 others of total 0 are `27` each); (d) `g5_meet_swap_two`, at `ZMod 2`
  (through `pairing_zmod 2`), `W = −1` is one to one and not `1`, so `h3` carries weight; (e) `g5_frame_undriven`,
  `A = 0` meets TAG's left side at `m = (1,1,1)`; (f) `g5_member_spread_supp`, the staggered contact meets the spread
  form's `hsupp` (closed by `decide`); (g) `g5_lone_undriven`, `A = 0` meets LONE's left side at `m = (1,1,1)`; (h) `g5_deloc_both` (draft 4, closed),
  DELOC's two hypotheses met both ways, the identity reach with `z` true and the full reach with `z` false; (i)
  `g5_pairing_grid` (draft 5), `Nonempty (Pairing Z3)`, a plane-wave pairing on the staked grid `(ZMod 32)³`, closed in
  the signatures file from `pairing_exists 32`: LONE's and TAG's statements quantify over `P : Pairing Z3`, so without
  it a failed `pairing_exists` at 32 would leave both reading PROVED and vacuous (plants (e) and (f) covered this only
  implicitly); (i) is an instance of LONE and of TAG. Fails if an instance of a rule is absent. Planted fault: a generated
  copy with `g5_member_turn` deleted must be reported as missing that instance; fails if it is not.
- **G6 the exact enumerator's controls, and its plant.** Controls: every exact frame has norm 1 exactly (32,768 of
  32,768); `frame(0,0,8)` is `k` exactly; `frame(0,1,0)` is `cos(π/16) + sin(π/16) j` exactly; the exact identity
  fibre equals `idFibre`. Planted fault: the enumerator with the sine of the FIRST `turn1` factor of the palindrome
  negated and the second left alone. This breaks the palindrome; it is not a relabelling of the grid (negating both
  factors, or any whole axis, sends `t_a` to `−t_a`, a bijection of the grid, which no histogram can see). Nonzero in
  the sector `t₂ ≢ 0 (mod 32)`. It must change the frame cell by cell at the named mode (`frame(0,1,0)` becomes `1`)
  and must change the histogram. Fails if a control fails, or the plant leaves `frame(0,1,0)` or the histogram
  unchanged. Seen in floating point during this mend (scratch, section 11): the planted histogram has 6,754 frames
  and an identity fibre of 124, against 7,232 and 4. The float twins' agreement is not part of G6 (section 4).

## 9. The second instruments, made separately

- For the Lean rules: CI's job on a fresh runner (run 2) beside this Mac's `lake env lean` (run 1); run 2 waits on the
  research lead's word to push.
- For CLOSED, CONST and AFFL: the exact enumerator's AFFINE read, a finite computation from the frame's definition,
  not from the proof.
- For AFFINE and FIBRES: `conformance/unify/f3a_runs/frame_exact.mjs` is the instrument, written from section 3's
  definition of the frame (the palindrome and `qrot`) and not from the closed form, in exact `Z[ζ]` arithmetic. Its
  float twins, made separately: `study/forward/contact.f3a.g6/frame_fibres.mjs` (already written, by the draft's
  author, with a Python twin of its own in the scratchpad) for the histogram and the constant kicks, and
  `affine_float.mjs`, written by a different agent given only rule AFFINE's quantity line and the frame's definition,
  not the pencil. No Python enters the repository.

## 10. Runs, surprises, cost

Three runs, section "The stake block" (`varied`). The Lean computation is deterministic, so what is varied is the
machine and the build cache (this Mac against a fresh CI runner), and for the enumerator the order of traversal and
the frame key.

A surprise large enough to run again, with a fresh agent reading the failing piece: CLOSED, CONST or AFFL refuted (the
pencil of section 3 wrong); AFFINE SIGN-PLUS or SIGN-OTHER, or FIBRES OTHER, in exact arithmetic (a proof route of
section 3 wrong); a float twin disagreeing with the exact read (both float tools erred alike if they agree with each
other); MEET or TAG refuted at `card X ≥ 3`; runs 1 and 3 of the enumerator differing.

Cost: the long piece is the proving, done by agents writing Lean, not a kernel run: about 8 hours of writing by
estimate, not timed. Its stop is a count, per staked statement: three proving attempts, each by a separate fresh agent
and each recorded with the checker's last error, that leave the statement open score it NOT-DECIDED for its rule
(section 4), with the attempts listed; the other statements of the rule are still read. Each check takes seconds to
minutes; the enumerator is estimated under 30 minutes and stopped at one hour. No run is expected over one hour; if
one is, it returns to the research lead.

## 11. Seen when this was written (every comparison here is sealed `after` for these)

- The draft `F3aDraft.lean` (6604916a) and its 14 theorems, elaborated by step 3's soundness check. So MEMBER's mode
  level half (`local_contact_turns_only_undriven`), MEET part 2's scalar case on relative modes
  (`meeting_contact_kick_iff`, which assumed the kernel, and which already carried `3 ≤ Fintype.card ι`), and the plain
  converse's refutation were seen proved. The bound `3 ≤ card` was seen in the draft before section 3.5 derived it;
  the comparison is `after`.
- The float scan (`frame_fibres.out`, committed in 6604916a) and its Python twin: 7,232 frames, fibres 7,200 × 4,
  30 × 64, 2 × 1,024; exactly four constant kicks, the list of `signKicks`. So FIBRES's PENCIL and CONST's list, and
  the `D = (1,1,1)` slice of AFFINE (4 of the 131,072 triples), were seen in floating point before the pencil of
  section 3 was written. The pencil was then written to explain them; it was not blind to them.
- A scratch proof of `kick_c2` (step 2, `work/ConstKick.lean`, standard axioms, not committed).
- During this mend, a float check of three G6 plant candidates in the scratchpad (`mend/plant.mjs`): negating the sine
  in both `turn1` factors leaves the histogram at 7,232 frames, `{4: 7200, 64: 30, 1024: 2}` (a relabelling, as two
  readers said); negating it in one factor gives 6,754 frames, identity fibre 124, `frame(0,1,0) = 1`; the angle
  `π j/31` on axis 1 gives 14,882 frames (not representable in `Z[ζ]`, so not used). The unplanted histogram it
  printed is the one already seen.
- AFFL's pencil (section 3.3) was given by a reader of draft 1 from the stake's own lemmas; the degenerate settings
  of AFFINE are decided by it, not left open.
- During draft 3: `local_contact_frame_turn_spread_iff` closed from `local_contact_frame_turn_iff` in the signatures
  file; the four G1 refutations of section 8 and their failing twins (`plants/PREFREEZE_G1.log`), which computed
  `frame (0,0,16) = frame (0,16,0) = -1` exactly and the pair-mode block at `ZMod 2`. None of this is a read of a staked
  rule; each is a fact the run's proofs must agree with, sealed `after`.
- During draft 4: in the signatures file, `frameZ_axis1_re` and `frameZ_three_distinct` closed from the definition,
  `frame_undriven_iff` closed from `affine_kick_iff`, `delocal_frame_turn_iff` closed from them, and
  `lone_frame_turn_iff` and `meet_frame_turn_iff` closed as its instances from the owed spreads; G1(g)'s refutation
  `RefuteDeloc.lean` and its failing twin. So DELOC, and the turn parts of LONE and TAG, are seen to follow from AFFL
  and the two spreads before the freeze; their reads are checks of that, sealed `after`.

## 12. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | One thing studied alone cannot yield what only a set holds; show one alone can hold the staked quantity, or stake the set. | Searching one walker's contacts for the turn at every setting, as the steelman's "a contact turns the walk" invites. | For one walker, both answers: negatively for a localised contact (DELOC with its sub-case LONE), and one walker suffices at four settings for MEMBER (its plane-wave phases, local in position and not localised, reach exactly the four sign settings `(1, ±1, ±1)`). For the pair: it adds nothing (TAG, DELOC's instance with an idle partner coordinate; a PROVED on TAG is not a result about the pair). Both turn answers rest on ONE delocalisation fact (DELOC, section 3.5c): F3a establishes that a nonzero localised contact (section 3.5c: the identity at every place but one place of one walker, or at every pair of places but the meeting places of a pair), applied once, is never the turn: it spreads over modes. The zero contact is the turn only at the undriven setting. The pair adds nothing to this. The repeated contact is untouched and is F3b's. What touches the pair is MEET, structural and not a turn statement (section 6). For the set (the drive's setting, terms beyond pairs, contacts with carried records, a contact repeated over many frames): not discharged: owed to F3b (section 13). The four no-gos of `RelationalEndToEnd.lean` were checked against the plan: `frame_boundary_schedule_one_class` (:125) is why the drive itself is not the answer to F3; the other three are about mixing and three-family CP and do not bear on a kick. |
| M-READER-LEFT-OUT | Name the reader, kept or fresh, and what is dropped with its record. | Stating the turn as "the frame equals the driven frame" with no word on who feels it; reading the pair's joint determinism as the tagged thing's turn. | Section 6 names the reader of every declaration. TAG states the turn as the tagged thing reads it, G7's reader, and because that reader drops the partner TAG is DELOC's instance, not a pair result; LONE has the same reader for one walker; MEET is the joint reader's statement and is not cited for the turn. The kept reader across hops is named as not covered (sections 2, 6, 13). |
| M-JOINT-NOT-MEASURED | Readers agreeing one at a time do not answer what they hold together; measure the joint unless a proof shows fewer suffice. | Proving facts about the tagged thing's frame and the partner's change apart, and never stating what the two hold together. | Not discharged; deferred to G7. MEET states the pair-mode kernel `meetGenKernel` and its one-to-one property (staked for the record, section 3.5); one-to-one is a property of the operator, not a joint read of two readers, so it measures nothing joint. G7 is where the joint is read, with the momentum of both; section 16 names what is not measured. MEET feeds one decision, F3b's and G7's model of a meeting contact (section 13). |
| M-INEQUALITY-READ-AS-EQUALITY | A statement that claims more than its proof. | Carrying "exactly when" from `kick_proportional_is_turn`'s docstring into F3b and B4; reading MEET's one-to-one failure as "cannot turn". | CONST and AFFL state the true "exactly when" over constant and affine kicks; G3 checks no proof routes through `FrameInjMod32`; MEET's means is worded as one-to-one failure only and is not a turn statement; MEMBER is worded for contacts local in position; TAG's rule says its only pair content is its kernel's spread and that a PROVED on it is not a result about the pair (DELOC's instance). |
| M-SPINE-UNREAD | Read the spine first; do not test what it proves. | Restating `driven_frame_scaled_mode` or the draft's Part A as new results. | Section 0; the moved draft theorems are listed as moved, not as findings; the rules are on what no proof says. |
| M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS | A control states its failing outcome; a verifier states its work count. | Plants that fail for a reason other than the term changed (a missing import, a relabelling); an instance on an empty group. | Every plant has an unplanted twin that must exit 0; before the freeze five G1 plants ((a) to (d), (g)) are refuted without `sorry` and their twins fail under the same script (section 8); G6's plant breaks the palindrome and is checked cell by cell; G5's instances include the turn itself and the swap at `card X = 2`; G5's plant deletes an instance. |
| M-PLANT-OBS, M-PLANT-SECTOR | A plant is made for this instrument and is nonzero in the sector it acts on. | A plant on a term the statement never reaches. | Section 8: every plant names the sector it is nonzero in, beside it. |
| M-BAR-FROM-THE-READ | A bar never comes from the read it grades. | Staking the histogram and the four kicks because the float scan showed them. | Derived by pencil in sections 3 and 7, and section 11 says the pencil was written after the scan was seen; every comparison with the scan is sealed `after`. |
| M-BOUND-HYPOTHESIS-UNMET | A gate must admit only what the theorem's hypotheses cover. | Reading MEMBER, MEET or TAG as about the kernel's walkers. | Section 5's last paragraph: hypotheses constructed only as named instances on the grid (G5); none on a kernel state. |
| M-HOMOG | Local and global are different objects. | Reading "local" (diagonal in position) as "the same at every place". | Sections 2 and 3.4: the one-walker contact is local in position, multiplication by a function of position, not necessarily the same at each place (the staggered phase is not); MEMBER's hypothesis is on the mode kernel `g (k' − k)`, which covers both. On the pair side `A x x = W x − 1` lets the contact depend on the meeting place. |
| M-SCREEN-SCOPE-UNSTATED | A statement that nothing exists is about the trees searched. | Saying no closed form or kernel is known. | Section 0 names the trees searched. |

Considered and judged not to apply, each with its reason: M-VOLUME-SCALE (one fixed grid of 32, fixed by the
period, no size sweep; the pair side holds for every finite `X` with `card X ≥ 3`); M-DEVICE-CLASS (a proof checker
and integer arithmetic); M-REGIME and M-WORD-NAMES-THE-WRONG-QUANTITY (no physical number is read; the setting is a
whole number and says so, section 2); M-RETRODICTION-AS-PREDICTION (section 11 seals what was seen as `after`);
M-STALE-INSTRUMENT (toolchain and Mathlib pinned by `lean/lean-toolchain` and `lean/lakefile.toml`); M-FORMAT-FLOOR
(exact arithmetic); M-POPULATION-CHOICE (the grid is all 32,768 modes); M-JOINT-PASS-REGION (G5's instances show each
hypothesis set is satisfiable); M-GAUGE-LAUNDER and M-PARITY-PROTECT (the frame is compared as a group element, sign
included); M-FIRST-VIOLATION-ONLY (the enumerator records every solution); M-EXTRAPOLATED-HOLE (no attraction is
transferred); M-PROVENANCE-OVERREACH (no launch record is claimed); M-BARE-CHARGE (no charge is read or stated; the letters occur only in "discharged", of a misfit row, draft 4).

## 13. Which later task takes which outcome

- **CLOSED PROVED-AS-STATED.** F3b and G7 may compare frames by the closed form; FIBRES's pencil stands on it.
- **CLOSED REFUTED.** The pencil of section 3.1 is wrong; CONST's, AFFL's and TAG's routes lose their footing; rerun
  by a fresh agent; F3b waits on that half.
- **CONST and AFFL PROVED-AS-STATED.** The corrected words go to the research lead for the ForcedThree docstring and
  STEELMAN line 805: "a contact turns the walk at setting `m` exactly when it lands the thing in the frame's fibre of
  `m k`; a kick the same at every mode does so exactly at the four sign settings, and a kick affine on each axis
  exactly at `(D, c) = (ε m, c_ε)`". This run does not edit either. `steelman.l805.kick_is_turn` is qualified (not
  withdrawn) by it. weak_links' proposed "iff modulo 32" shape is replaced by CONST and AFFL.
- **CONST or AFFL REFUTED.** The extra kick or setting is listed for F3b as a candidate, read in G7 before any use;
  rerun by a fresh agent reading the refuted piece.
- **CONST or AFFL PROVED-ADDED.** The added kind (for example K-NONDEG) goes into the corrected words; F3b's contact
  must avoid the excluded modes or prove them separately.
- **MEMBER PROVED-AS-STATED.** F3b can build the sign settings with a one-walker staggered phase as a control, and
  must not expect a one-walker contact local in position to reach any `|m_a| ≥ 2`. With `kept_is_not_drive` it
  closes the one-body local route to the drive at 2 or 3. One application only: B4's mechanism acts at every hop on
  the kept reader, and `m^n k` compounds; F3b and G7 owe the repeated case.
  With the spread form, F3b must not expect a one-walker contact local in position that spreads a mode to turn at any
  setting.
- **MEMBER REFUTED or PROVED-ADDED.** The counterexample or added kind names a one-walker contact F3b may build and G7
  test; B4 may cite it only after G7.
- **MEET, what reads it.** MEET is a structural statement staked for the record; it is not a turn statement and B4
  does not read it (B4 reads DELOC with its instances LONE and TAG). The one decision that reads it is the model of a
  meeting contact in F3b and in G7's read of the momentum of both.
- **MEET PROVED-AS-STATED.** Any contact acting only on the meeting subspace, applied once, to a pair in plane waves on
  a group of 3 or more places, sends some pair mode to two or more pair modes unless it is zero: no meeting contact is
  a one-to-one joint transfer. So F3b may not build or model a meeting contact as a permutation of pair modes (the
  transfer `partner_pays_the_kick` describes is not realised by any meeting contact), and G7 stakes its read of the
  momentum of both as a distribution over pair modes, not as one outgoing pair mode. F3b inherits (a) a contact of
  another class and (b) a turn criterion on a reduced or entangled state.
- **MEET REFUTED, or PROVED-ADDED (K-INNER, K-CARD, K-PAIRING).** The counterexample, or the added kind, is a
  one-to-one meeting contact (on 3 or more places, or in the class the kind names); F3b builds it as its first
  meeting-contact candidate and G7 reads the momentum of both on it as one outgoing pair mode. The turn answer does not
  move: it is DELOC's and its instances'.
- **MEET NOT-DECIDED.** F3b does not fix its model of a meeting contact on this result; the declarations that built
  are listed.
- **The turn: DELOC, LONE and TAG, every combination.** DELOC is closed in the signatures file up to AFFL, and LONE's
  and TAG's turns are closed there from DELOC and their spreads; so DELOC REFUTED would mean AFFL's route is wrong, and
  each instance's answer turns on its spread. In the table, "P" is PROVED-AS-STATED, "A" PROVED-ADDED (kind named), "R"
  REFUTED, "N" NOT-DECIDED (its scoped gate red, G1 (e), (f) or (g) included). Wherever A stands in place of P
in any row, the row reads as that P row within the class the added kind admits. The B4 consequence for one
  application is in each row; for every row, B4's REPEATED contact (the drive over many frames, a contact applied at
  every hop on the kept reader, `m^n k` compounding) is untouched by this result and is what remains for the
  one-price mechanism. F3b owns it (GANTT.md:150: F3b constructs the contact on the multi-walker kernel with its rate
  in units of the hop's turn, which is the repeated contact's), G7 reads it, and B4 stakes it with its `λ*` before
  the locating read.

| DELOC | LONE | TAG | what it means | B4 (one application) | F3b |
|---|---|---|---|---|---|
| P | P | P | The quotable sentence (the same words as the stake block and section 3.5c): F3a establishes that a nonzero localised contact (section 3.5c: the identity at every place but one place of one walker, or at every pair of places but the meeting places of a pair), applied once, is never the turn: it spreads over modes. The zero contact is the turn only at the undriven setting. The pair adds nothing to this. The repeated contact is untouched and is F3b's. One fact, for one walker (TAG is its instance with an idle partner) | B4 loses "F3's contact" as a localised contact applied once, one walker's or a pair's; it names its replacement (the repeated contact, above) before its locating read | names its object: a contact of another class (one keeping the total while reading the tagged thing's mode by a carried record), a set term beyond pairs (`triple_invisible`), or the contact repeated at every hop on the kept reader, with its rate; its control for a pair contact is the one-place lone contact, not MEMBER's staggered phase alone |
| P | P | R | Reachable only if the pair's rank argument (`meet_reach_dichotomy`, from `meetGen_kernel_eq` and the invertible transform) is wrong: TAG's turn is DELOC's instance, so a TAG counterexample with DELOC standing is a meeting contact whose tagged reach does not spread. Surprise of section 10; rerun by a fresh agent reading `meet_reach_dichotomy` | B4 may cite the counterexample only after G7 reads it | builds it as its first meeting-contact candidate, the lone contact as control |
| P | R | P | Reachable only if `lone_reach_dichotomy` (from `lone_kernel_eq`) is wrong: a one-place contact that does not spread. Surprise; rerun reading `lone_reach_dichotomy`. TAG's answer stands for the meeting class | B4 may cite the one-place counterexample only after G7 | builds it as a one-walker candidate; G7 tests it |
| P | R | R | Both spreads wrong: both kernels' transforms misread. Surprise; rerun reading both | B4 may cite neither before G7 | builds both counterexamples as candidates; G7 tests them |
| R | any | any | DELOC refuted: since its proof rests only on `frame_undriven_iff`, AFFL (or CONST at `s = 0`) is wrong; LONE's and TAG's turn statements lose their route and are read by their own declarations (section 4) | B4 waits on the rerun | waits on that half; the extra setting is listed as a candidate |
| P | P or A | P or A | As the first row, with the added kind (K-INNER, K-CARD, K-PAIRING) named in the corrected words: the result covers only the class the kind admits | as the first row, within the kind | as the first row; a contact outside the kind is not covered and may be built |
| P | N | N | DELOC alone, neither instance decided: DELOC is stated on an abstract reach relation and is a fact about no contact; F3a then says nothing about any contact's turn | B4 cites nothing from F3a for one application | does not start on the turn half; the next run is the two spreads (section 8, step 2) |
| P | N | P, A or R | The instance not decided says nothing; the one decided reads as in its row. A PROVED on TAG alone is still not a result about the pair; a PROVED on LONE alone says it for one place | B4 cites only the decided instance, for one application | does not start on the undecided half; the next run is named |
| P | P, A or R | N | as the row above, with LONE and TAG exchanged | as the row above | as the row above |
| N | any | any | DELOC not decided (AFFL not built, or G1 (g) red): LONE's and TAG's turns are read by their own declarations if those built by another route, else NOT-DECIDED | B4 waits | F3 stays at "draft" on the turn half |

- **AFFINE SIGN-ONLY, FIBRES PENCIL.** The second instrument agrees with CLOSED, CONST and AFFL.
- **AFFINE SIGN-PLUS or SIGN-OTHER, FIBRES OTHER.** A proof route of section 3 is wrong (CLOSED, a `kick_c` or AFFL);
  the extra triples are listed for F3b as candidates, each read in G7 before use; rerun by a fresh agent.
- **Any NOT-DECIDED or COULD-NOT.** F3 stays at "draft"; F3b does not start on that half; the declarations that did
  build are listed and the next run is named.
- **Whatever F3a reads:** `steelman.l516.one_term.one_speed`, `l158.holds_strength` and `l875.cancelling_term_owed`
  stay red, class owed. F3a decides what a contact must do and what one or two can do in one application; it gives no
  contact that holds light and the electron at one speed.

## 14. Taken as generated, for the strengthening pass

- `ForcedThree.kick_proportional_is_turn`, the `DriveProgram.lean` definitions and theorems of section 0,
  `ClosedGroupHand.kept_is_not_drive` and `branch_kick`, `ContactDensity.triple_invisible`, `Contact.pair_kept_iff`,
  the four `RelationalEndToEnd.lean` no-gos, `ReadStack.kept_three_thirds` and `fresh_three_thirds`,
  `KeptLeak.end_form`: taken as generated, not re-checked (the soundness table elaborated them; this stake did not).
- The draft `F3aDraft.lean`: taken as generated, not re-checked; its Part D carries the assumption MEET removes.
- `conformance.omega.drive_program1.s1`, `s1_6`, `s6`: taken as generated, not re-checked; met at most, no chance.
- `conformance.omega.nu_derive1.s1` (no read in the record moves): taken as generated, not re-checked.
- GANTT.md rows 150, 152, 219, 241, 242 at fwd-b; WEAK_LINKS.md:1241's proposal: taken as generated.
- The readers' hand checks of the CLOSED pencil, the CONST only-if, the swap at `card X = 2` and AFFL's pencil:
  taken as given, not re-checked; the run checks them.

## 15. Not stood on

- `conformance.omega.nu_derive1.s0`, disputed (its F3 use waits for a person, holon_uses/again/disputed.tsv:41).
- `Paid1.contactStep` (pull request 477, unmerged): a limit only, never a derivation.
- `conformance/kernel_spike/SURVEY_CONTACT_RATE.md`: in the tree, not harvested by Study.
- `conformance.unify.hand6.s0`, `hand5_note.*`, `nu_dose1_a5.s1_3`: background for B4, not inputs here.
- The float scans as proof of anything: they are beside the exact read.
- The scratch `ConstKick.lean`: not committed; superseded by `kick_c2` if it builds.
- `steelman.l805.compounded_leak` and `steelman.l805.link_read`: tied to F3a only by the plan table, with no use
  record; they bear on B4a's carriers, not on a kick.

## 16. Not claimed

- That any contact on the multi-walker kernel turns the walk: F3b's.
- That a contact of another class than `1 + P_meet A P_meet`, a turn criterion on a reduced or entangled state, a
  contact applied at every hop (on the kept reader or any other), or a set term can or cannot do it.
- That a one-walker operator NOT local in position that spreads one mode over several modes inside one frame fibre
  can or cannot turn: MEMBER's spread form decides the contacts local in position (they cannot), CONST and AFFL take
  maps, and LONE takes the one-place class only.
- That MEMBER against TAG, MEMBER against MEET, or LONE against TAG compares one alone with the pair on the turn:
  LONE and TAG are one fact, DELOC, in two instances, and MEMBER is another class (section 6).
- That a PROVED on TAG is a result about the pair: its partner coordinate is idle, and its only pair content is its
  kernel's spread (`meet_reach_dichotomy`); the rest is DELOC, one walker's frame (section 3.5).
- That a localised contact applied over many frames (B4's repeated contact, the drive) can or cannot turn: DELOC is
  one application; the repeated contact is F3b's (section 13).
- That every contact supported on a proper subset of places spreads: "localised" is the two classes of section 3.5c,
  and the staggered contact, the identity on half the places, sends each mode to one mode.
- That DELOC rests on less than AFFL: it rests on AFFL through `frame_undriven_iff`; deriving `frame_undriven_iff`
  from CONST at `s = 0` (`constant_kick_iff`) would be lighter and is not done.
- That a one-walker operator not local in position is limited to the sign settings: MEMBER is for contacts local in
  position.
- That MEET's one-to-one failure is a statement about the turn: the turn on the pair is TAG's.
- Kicks affine with a non-diagonal `D` (mixing axes): outside AFFL and AFFINE.
- That M-JOINT-NOT-MEASURED is discharged, or that the joint transfer of the pair has been measured: G7 owes it, with the momentum of both. Not measured here, by
  name: the distribution of outgoing pair modes of any meeting contact on a kernel walker state; the partner's
  outgoing mode and momentum; the correlation between the tagged thing's and the partner's outgoing modes; any joint
  quantity after more than one application. MEET states the joint object and can be refuted; it measures none of
  these.
- Anything about `λ*`, a mass, a price, one speed for light and the electron, or what holds the read's strength.
- That a whole setting `m` relates to a real strength.
- That the pencils of section 3 are right: they are what the run checks.

## 17. The readers' holes and their mends (draft 1 to draft 2)

| hole (reader) | mend |
|---|---|
| G6's sign plant is a relabelling and cannot convict (1, 3) | Section 8 G6: the plant negates the sine in one `turn1` factor only, breaking the palindrome; convicted cell by cell at `frame(0,1,0)` and by the histogram; float check in section 11. |
| Float-twin agreement in G6 makes FIBRES OTHER and AFFINE SIGN-* unreachable (1) | Section 4: the twins gate nothing; a disagreement is printed beside the read as the surprise of section 10. |
| Run 1 needs a root olean (1) | Section 8 preamble: ContactTurn imports only ForcedThree (olean present); a generated self-contained audit; plants self-contained with twins; the full AxiomAudit on CI only. |
| MEET narrower than its words: W(x), total-mode dependence (1) | Section 3.5: `meetGenKernel` for any `V = 1 + P_meet A P_meet`, with `meetGen_kernel_eq` and `meetGen_one_to_one_iff`. |
| Frame side and pair side define "turn" differently; MEET part 3 adds nothing (1, 2) | Rule TAG, `meet_frame_turn_iff`, with the frame side's definition and the tagged thing as reader; part 3 kept as a named corollary, said to add nothing; section 5 item 1 exemption with its reason. |
| MEET read for the tagged thing's turn (2, 3) | MEET's means is one-to-one failure only; "cannot turn" is TAG's (sections 13, 16). |
| A strengthened proof has no branch; no K-kind rule (1) | Section 3.0 and 4: staked declarations verbatim, possibly as corollaries; section 3.6's pattern table; G4 plants K-NONDEG and K-INNER. |
| NOT-DECIDED does not cover partial success (1) | Section 4: NOT-DECIDED is every other state, with the list of what built; the stake block's COULD-NOT matches. |
| One red gate kills every rule (1) | Section 8 scope paragraph. |
| G5's plant at card X = 0 cannot be written; G5(c) has no pairing on ZMod 3 (1, 2, 3) | G5(d) the swap at `ZMod 2` through `pairing_zmod`; G5(b') the turn itself; G5(c) on `(ZMod 3)³` through `pairing_exists 3`, 27 blocks; G5's plant deletes an instance. |
| Moved-declaration bookkeeping and witness names (1, 3) | Section 3.0's table (14 theorems, 2 definitions, all pinned); Part B moved unchanged; witnesses name `CIRISHolon.ContactTurn.*`. |
| G3 cannot fail on its own (1, 3) | G3 is a dependency walk with its own plant. |
| Section 13 lacks outcomes (1) | Section 13 gives every outcome of every rule. |
| Correlated pair state wrongly listed outside (2) | Section 2: the operator is fixed on every state; what is outside is another class and a reduced-state criterion. |
| Hand-off to B4 ignores the kept reader across hops (2) | Sections 2, 6, 13, 16. |
| M-HOMOG contradicted in section 3.3 (2, 3); MEMBER worded for all one-walker operators (3) | "Local in position" throughout; non-local operators named outside (sections 2, 3.4, 6, 16). |
| The lone-read row overstates its answer (2) | Section 12 row: answered negatively for one and pair; the set is F3b's. |
| AFFINE already decided by CLOSED and CONST (3) | Rule AFFL in Lean; AFFINE is its exact second instrument; section 11's "degenerate settings" line replaced. |
| Commit 7f0c661d does not exist (3) | Cited as 6604916a. |
| 3 ≤ card seen in the draft (3) | Section 11. |
| Run 2 needs a push (3) | Stake block and section 9: waits on the research lead's word; otherwise "1 of 2". |
| G4 count, G1(b) sector, item 1 on AFFINE, non-diagonal D (1, 3) | Counts corrected (23 signatures, 11 definitions); G1(b) at `k = 0`; item 1 names AFFL's binders; non-diagonal D in sections 2 and 16. |

## 18. What the fourth reader's holes changed (draft 2 to draft 3)

| hole (fourth reader) | what changed, or the evidence that it is not a hole |
|---|---|
| 1. The lone walker cannot lose to the pair by construction: MEMBER's contact is a phase at every place with `hone`, the pair's the identity off the meeting subspace without it | The control is staked: rule LONE (section 3.5b), `lone_kernel_eq` and `lone_frame_turn_iff`, one walker's contact at ONE place, the identity elsewhere, `A` on the inner space, no `hone`, read by the walker as TAG reads the tagged thing; typechecks in the signatures file; G5(g) instance; G1(f) plant `PlantLone`; outcomes in section 13. Sections 6, 13 and 16 say MEMBER against TAG is not pair against one, and the comparison is LONE against TAG. |
| 2. TAG's pair content is only that `N − 1` pair modes are reached | rule.TAG's quantity line and section 3.5's pencil split TAG's statement into its pair part (a nonzero meeting contact reaches at least `N − 1` pair modes; the zero one reaches one) and one walker's frame arithmetic (CLOSED and CONST), shared word for word with LONE; section 16 says a PROVED on TAG claims no more about the pair. |
| 3. MEET is half in name: no later decision reads it | rule.MEET and section 3.5 say MEET is a structural statement staked for the record and discharges M-JOINT-NOT-MEASURED only as far as "the joint object is stated and can be refuted" (section 12's row changed to say so). Tied to one decision (section 13): PROVED, F3b may not model a meeting contact as a permutation of pair modes and G7 stakes the momentum of both as a distribution over pair modes; REFUTED, F3b builds the one-to-one contact first. B4 does not read MEET. Section 16 names what is not measured. |
| 4a. "Seen in float, sealed after" missing from the rule lines | Added to rule.CONST, rule.AFFINE (its `D = (1,1,1)` slice) and rule.FIBRES. |
| 4b. Header count wrong | Counted by a script over the file and the checker's warnings. Draft 2: 23 theorems, 22 owed, 1 closed (the reader was right). Draft 3: 31 theorems, 25 owed, 6 closed, 14 definitions; header corrected. G2 pins 45, G4 compares 31 signatures and 14 definitions. |
| 4c. The gate instruments do not exist yet | The stake block's `rerun` line and section 8 now say what exists (the signatures file, `plants/run_prefreeze.sh` and four refutations with twins) and mark every other instrument "to be written after the freeze" with the gate it serves. G1 seen able to fail before the freeze for (a) to (d): each planted statement proved false without `sorry`, each twin with the term restored failing under the same script (section 8, `plants/PREFREEZE_G1.log`). (e) and (f) cannot be refuted before `pairing_exists` and the kernel transforms are proved; that is said, and G1 is red for TAG and LONE until they are. |
| 4d. PROVED-ADDED is a closed table | Kept closed, and said so in section 3.6 and in section 4's NOT-DECIDED: a needed hypothesis outside the table is OTHER, the rule reads NOT-DECIDED and the hypothesis is named. Not opened to a K-OTHER kind under PROVED-ADDED, because an open kind would let any hypothesis pass as PROVED-ADDED. |
| 4e. The proving has no stop | Named as the long piece, done by agents, not a kernel run (stake block `cost`, section 10); its stop is three recorded failed attempts by separate fresh agents per statement, after which the statement scores NOT-DECIDED (section 4); the stop is listed as an underived bar (section 7). |
| 4f. Section 2 too cautious about lone contacts that spread | The claim holds and is checked in Lean: `local_contact_frame_turn_spread_iff` (`hone` replaced by `hsupp`) is closed in the signatures file from `local_contact_frame_turn_iff` with `signKicks_kick_unique` (one sign kick per setting, by `decide`). Staked in MEMBER beside the `hone` form; section 2's edge simplified to say a contact local in position that spreads does not turn; only operators not local in position stay outside (section 16). |

Kept from draft 2, unchanged: every staked declaration of draft 2, verbatim (the signatures file adds and removes
nothing of it), the rules' answers and expectations, the gates G0 to G6 and their plants, sections 0, 1, 3.0 to 3.3,
and section 17. The `hone` form of MEMBER is kept beside the spread form because the spread form is proved from it
and the draft's `circulant_kick_constant` route is written for it.

## 19. What the fifth reader's holes changed (draft 3 to draft 4)

The fifth reader's report (FIX FIRST, no statement false) is answered point by point.

| hole (fifth reader) | what changed, or the evidence that it is not a hole |
|---|---|
| 1. LONE and TAG are ONE FACT: a contact on a proper subset of places spreads over modes, and TAG never uses the partner's coordinate, so it is LONE with an idle partner and the pair adds nothing | Checked in Lean, and it holds. `delocal_frame_turn_iff` (rule DELOC, section 3.5c), stated on an abstract reach relation, is closed in the signatures file from `frameZ_three_distinct` (closed from the definition) and `frame_undriven_iff` (closed from `affine_kick_iff`); `lone_frame_turn_iff` and `meet_frame_turn_iff` are then closed there as its instances, from the owed spreads `lone_reach_dichotomy` and `meet_reach_dichotomy`, with TAG's reach `meetReach` quantifying the partner away. Typechecked, exit 0. The stake is restated around it: one rule, DELOC, named for what it says; LONE labelled its one-place sub-case and TAG its pair form with an idle partner coordinate; rule.TAG says in capitals that a PROVED on TAG is not a result about the pair. |
| 1a. Different classes: TAG's `A : X → X → Matrix` is broader than LONE's one place | Said in section 3.5b ("What LONE and TAG together say") and section 6: LONE is the sub-case. LONE is not generalised to a subset of places: DELOC already covers any localised reach, so a general LONE would add a statement and no content. |
| 1b. Section 13's combinations incomplete; "LONE PROVED, TAG REFUTED" reachable only if the pair's rank argument is wrong; B4's consequence for TAG only | Section 13 now has the full table over DELOC, LONE and TAG (P, A, R, N; LONE R with TAG P, both R, DELOC R, either N, A read within its kind), each with its meaning, its B4 consequence for one application and F3b's. "LONE P, TAG R" is said to be reachable only if `meet_reach_dichotomy` (the pair's rank argument) is wrong. For B4: no localised contact applied once turns the walk; B4's repeated contact (the drive over many frames) is untouched and is what remains for the one-price mechanism, owned by F3b (GANTT.md:150), read by G7, staked by B4. |
| 1c. Section 12's "negative for one and for the pair" should say both rest on one fact | Section 12's M-LONE-READ-FOR-A-JOINT row says so, and names DELOC. |
| 2. M-JOINT-NOT-MEASURED: "met only as far as" overstates | The row reads "Not discharged; deferred to G7", with the reason (one-to-one is a property of the operator, not a joint read of two readers); rule.MEET's quantity says the same; section 16 adds that it is not discharged. MEET stays staked as structural, with its one decision (F3b's and G7's model of a meeting contact). |
| 3a. No order of work | Section 8: first `pairing_exists`, `meetGen_kernel_eq`, `lone_kernel_eq` and the frame values at `(0,0,0)`, `(1,0,0)`, `(2,0,0)`; then plants (e) and (f) as refutations with failing twins; only then the read of LONE and TAG. The stake block's `rerun` line points to it. |
| 3b. The refutations also need the frame values | Named in the order of work. They are now closed in the signatures file (`frameZ_axis1_re`, `frameZ_three_distinct`), so what (e) and (f) still wait on is `pairing_exists` and the two kernel transforms. |
| 3c. G1 scoped to all seven rules contradicts "red for TAG and LONE only" | G1 is scoped per plant (section 8): (a), (b) CONST; (c) MEET; (d) CLOSED; (e) TAG; (f) LONE; (g) DELOC; none for AFFL or MEMBER. An unshown plant makes only its own rule NOT-DECIDED. |
| 3d. rule.TAG and rule.LONE do not mention G1 | Every Lean rule's line in the stake block now names the G1 plant that gates it (or that none does) and says a red or unshown plant makes that rule alone NOT-DECIDED. |
| 4a. "and any hypothesis needed outside the table, named" only in sections 3.6 and 4 | Added to every Lean rule's NOT-DECIDED in the stake block. |
| 4b. Expected PROVED-AS-STATED came from hand-checked pencils; G1 (a) to (d) known | Every `expected` line in the stake block is labelled "a CHECK, not a prediction", with its source (the hand-checked pencil, the known result, or the closed proof in the signatures file); AFFINE and FIBRES too. G1's pre-freeze refutations are called "seen able to fail", not predictions (section 8). |
| 5. Section 6's "what only the pair holds" promises more than TAG delivers | Section 6 rewritten: the one staked statement touching the pair is MEET, and it is not a turn statement; TAG is DELOC's instance, not a pair result. |

Added beside the mends: G1 plant (g) `PlantDeloc`, refuted before the freeze (`plants/RefuteDeloc.lean` exit 0, its twin
nonzero, `plants/PREFREEZE_G1.log`), and G5(h) `g5_deloc_both`, closed.

Kept from draft 3, unchanged, with the reason: every draft-3 statement verbatim (the signatures file changes the
proofs of `lone_frame_turn_iff` and `meet_frame_turn_iff` from `sorry` to their closure through DELOC, and no
signature), so G4's comparison of draft-3 statements stands; rule LONE and rule TAG are kept as rules, not folded into
DELOC, because each owes its own spread from its own kernel (`lone_kernel_eq`, `meetGen_kernel_eq`) and a refutation
of one spread must not be read against the other (section 13's rows "P R P" and "P P R"); MEET is kept whole,
because the fifth reader found its decision real and both answers leading somewhere; the closed K-table of section
3.6 is kept closed, for draft 3's reason; G0, G2 to G6 and their plants are kept, with G2's pins and G4's counts
raised for draft 4's declarations; sections 0, 3.0 to 3.4, 17 and 18 are kept.

## 20. What the sixth reader's holes changed (draft 4 to draft 5)

The sixth reader typechecked the signatures and returned FIX FIRST: DELOC sound, three wording holes blocking, none
needing new mathematics. Each claim was checked against the files before the text changed.

| hole (sixth reader) | what changed |
|---|---|
| 1. The quotable sentence is missing; the table's first row and the M-LONE-READ-FOR-A-JOINT row said "no localised contact, applied once, is the turn at any setting but the undriven one", which implies a contact turns at the undriven setting, where DELOC says only the zero contact does | One sentence, the same words, in the stake block (rule.DELOC), section 3.5c, section 13's row "P P P" and section 12's M-LONE-READ-FOR-A-JOINT row; section 1's wording corrected to it. Checked against `delocal_frame_turn_iff`'s statement (right side `z ∧ m ≡ (1,1,1)`): it holds. One adjustment, below at 2: "supported on a proper subset of places" is replaced by "localised", defined as the two staked classes, because the staggered contact is a counterexample to the proper-subset wording. |
| 2. "Localised" and "local in position" collide | "Localised" defined once in section 3.5c, as the identity at every place but one place of one walker (LONE's class) or at every pair of places but the meeting places (TAG's class). Not the proposed "supported on a proper subset of places", nor "MEMBER's contact acts at every place": both are false for the staggered contact, multiplication by `(−1)^{x₂+x₃}` (section 3.4), which is the identity on half the places and reaches one mode per mode (`g5_member_hone`). Stated in section 3.5c and in rule.MEMBER that MEMBER's turning contacts (plane-wave phases) are not localised and that MEMBER's positive result at its four settings stands beside DELOC without contradiction; sections 6 and 16 follow. The fifth reader's proper-subset form (section 3.5c, and quoted in section 19's first row) is corrected in 3.5c to the two classes. |
| 3. `meet_turns_only_undriven` is a pair turn result by name and docstring | Renamed `meet_transfer_only_identity`, statement unchanged; its docstring in the signatures file says it states an operator property of the meeting contact (a one-to-one total-keeping transfer is the identity), not a turn statement. Every place updated: rule.MEET, section 3.5's block and pencil, section 5 item 1, section 6, G2's pins. G4's list compares it under the new name. No plant or script named it (searched `f3a_runs/`). Typechecked after the rename. |
| Row "P N N" | Added as its own row: DELOC alone is a fact about no contact; the rows with one instance not decided now name the other as P, A or R. |
| DELOC rests on AFFL | Section 16: deriving `frame_undriven_iff` from CONST at `s = 0` would be lighter and is not done. |
| LONE and TAG not tied to `pairing_exists` at 32 | G5(i) `g5_pairing_grid : Nonempty (Pairing Z3)`, closed in the signatures file from `pairing_exists 32`, typechecked; an instance of LONE and TAG; G2 pins 53, G4 compares 39 signatures. |
| Order of work | Section 8: the owed spreads `lone_reach_dichotomy` and `meet_reach_dichotomy` are step 2, before the plants (e), (f) and the read; rule.LONE and rule.TAG each say their spread is what remains for the rule to be read. |
| Plants marked "to be written" | G2 to G5, the stake block's `rerun` line, section 8's list of instruments and the plants line: "not runnable until written: the gate is red and its rules NOT-READ until then". |
| The M-LONE-READ-FOR-A-JOINT row | States both answers for one (negative for a localised contact; one walker suffices at four settings for MEMBER) and, for the set, "not discharged: owed to F3b". |

Kept from draft 4, unchanged: every statement of the signatures file but the one renamed (statement unchanged), the
rules' answers and expectations, the gates and their plants, sections 0, 2, 3.0 to 3.4, 7, 9 to 11, 14, 15, 17 to 19.

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-INEQUALITY-READ-AS-EQUALITY,
M-SPINE-UNREAD, M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS, M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ,
M-BOUND-HYPOTHESIS-UNMET, M-HOMOG, M-SCREEN-SCOPE-UNSTATED, M-VOLUME-SCALE, M-DEVICE-CLASS, M-REGIME,
M-WORD-NAMES-THE-WRONG-QUANTITY, M-RETRODICTION-AS-PREDICTION, M-STALE-INSTRUMENT, M-FORMAT-FLOOR,
M-POPULATION-CHOICE, M-JOINT-PASS-REGION, M-GAUGE-LAUNDER, M-PARITY-PROTECT, M-FIRST-VIOLATION-ONLY,
M-EXTRAPOLATED-HOLE, M-PROVENANCE-OVERREACH, M-BARE-CHARGE (section 12 gives each its row or its reason)

plants: G0's copy of the audit file without `planted_gap`; G1's seven (`PlantIdFibre`, `PlantConst`, `PlantMeetTwo`,
`PlantClosed`, `PlantTag`, `PlantLone`, `PlantDeloc`), each with its twin and each gating its own rule only, and before
the freeze five of them ((a) to (d), (g)) refuted with their twins failing (`plants/Refute*.lean`, `plants/PREFREEZE_G1.log`); G2's generated copy with one `sorry`, and the audit's own `planted_gap`
on CI; G3's route through `FrameInjMod32`; G4's five copies; G5's copy without `g5_member_turn`; G6's one-factor sine
negation. The plants of G2 to G5 are to be written: not runnable until written: the gate is red and its rules NOT-READ
until then. Each changes one term, is nonzero in the sector named beside it, and states the outcome that fails.

witness: `CIRISHolon.ForcedThree.kick_proportional_is_turn` (the one direction F3a completes; all rules)
witness: `CIRISHolon.Drive.driven_frame_scaled_mode` (the driven frame is the frame at `m k`; CONST, AFFL, MEMBER, DELOC, LONE, TAG)
witness: `CIRISHolon.Drive.frame_period_32_mul` (the grid of 32; CONST, MEMBER, FIBRES)
witness: `CIRISHolon.Drive.walk_period32` (`z = -1`; the period of the walk's own turns)
witness: `CIRISHolon.ContactTurn.walk_kick_not_exactly_proportional` (the plain converse refuted; moved from `CIRISHolon.F3aDraft` at 6604916a)
witness: `CIRISHolon.ContactTurn.circulant_kick_constant` (MEMBER's first step; moved from the draft)
witness: `CIRISHolon.ContactTurn.partner_pays_the_kick` (the joint transfer; MEET, section 6; moved from the draft)
witness: `CIRISHolon.ClosedGroupHand.kept_is_not_drive` (kept partners reach only the signs; section 13)
witness: `CIRISHolon.ContactDensity.triple_invisible` (pair tests do not fix the set's term; sections 2, 13)
witness: `CIRISHolon.RelationalEndToEnd.frame_boundary_schedule_one_class` (no external schedule is searched; section 6)
witness: `CIRISHolon.ReadStack.kept_three_thirds` (the reader; section 6)
