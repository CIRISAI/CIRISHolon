# THREE-FAMILIES-1: rulings on the instrument's twelve AMBIGUOUS points

Written 2026-12-06 by the instrument's author, before any build or run. The research lead's side rules on each point,
and the rulings are committed alone before anything runs.

- **The instrument:** `engine/crates/holon-unify/examples/three_families1.rs`.
- **What the quotes are from:** the governing text, which is `three_families_prefreeze/STAKE_PASS3.md` as adopted by
  `THREE_FAMILIES1_AMEND1.md`.
- **What each point gives:** the line in the example, the stake text it rests on, the two readings, what each reading
  changes, and a recommended reading with its reason.
- **Which points matter for the expected outcome:** none of the twelve changes the expected branch of any arm, except
  possibly point 4, and point 4 matters only if AS1 or AS2 finds a candidate.

## 1. The beat of beats (A2). Line 547.

**Stake.** "**A2, the beat of beats.** For the nine-frame products in which beat `j` starts on frame `j`, the
reduction is the same, and it leaves the same 8-candidate form." It also says: "**AS2 (A2).** The same count on the
beat of beats is 0."

**Reading (a), implemented.** Beat `j` in time is the beat started at frame `s + j`. So the dynamics on start `s` is
`B_s = P_{s+2} P_{s+1} P_s`.
- Changes: AS2 is counted on this nine-frame dynamics.

**Reading (b).** "Starts on frame `j`" means the same start throughout. So the dynamics is `B_s = P_s^3`.
- Changes: the dynamics is the beat cubed. Its exact group contains the beat's own group, so AS2 can only grow.
  Under (b), A2 is then close to a repeat of AS1.

**Recommend (a).** "In which beat `j` starts on frame `j`" names a different start for each beat. Reading (b) would make
the clause idle.

**Implementation note.** A2 runs at 40 points whose full angles have hypotenuse 5, not at GL1's half-angle points.
Nine frames at GL1's points would leave `i128`. The stake asks for rational half-angles only for GL1.

## 2. The local class (F1). Line 620.

**Stake.** "In the local class (arm L and plant GA-L), `W_s(k)` may be at most one frame times a constant rotation.
The class is stated with every element reported."

**Reading (a), implemented.** `W = w0 G`, with:
- `w0` a constant from the spin table, placed on the left;
- `G` one of: the identity, or `F_first`, `F_mid` or `F_last` of `P_s` at the source momentum, each to the power +1
  or -1.

This form contains `L` (`V F_first^-1`), `L^-1` (`V^-1 F_last`) and `T` (`F_first^-1`).

**Reading (b).** Wider: the constant on either side, frames taken at the image momentum, or any of the three frames
from any start.
- Changes: the local finder could return more elements. LS3's list of elements outside `<K>` and `<L>` could grow, and
  so could the list of elements that do or do not commute with `L`.
- It does not change the branch. Under STAKE_PASS3, L-IS-COLOUR is decided by LS2, and LS3 is reported beside it.

**Recommend (a).**
- With the constant on the right instead, `G w0` at the source momentum equals `w0' G'` up to the conjugation the
  table already spans. So the left-hand form loses nothing that the class needs.
- (a) is the smallest class that contains the stake's named elements `L` and `T`.

## 3. "A constant `W` solved exactly". Line 793.

**Stake.** "to `eta`, `tau`, the start shift `j` and a constant `W` solved exactly; in `Q(sqrt 3, i)`."

**Reading (a), implemented.** Search `W` exactly over the 24 projective classes of the binary octahedral group, that
is, the spin covers of the 24 cube rotations.
- Changes: an exact element whose spin rotation is not a cube rotation would be missed.
- GA1 guards against this. The search must reproduce GENERATIONS1's own solver, element for element: 64 elements on
  the single frame and 384 on the Cayley step.

**Reading (b).** Solve for the rotation `R` by exact linear algebra from three sample vectors, as `generations.rs`
does.
- Changes: at the stake's 40 points, that solve multiplies determinants of sample vectors from three different points.
  The denominators reach about `1e54`, which leaves `i128`. The run would stop on OVERFLOW.

**Recommend (a).** Three reasons:
- Every point part is a signed permutation, so `R` must carry the components of `v` to signed components of `v`. That
  makes `R` a cube rotation at generic `k`.
- GA1 tests the equivalence against the record's own solver.
- (b) cannot run in `i128`.

## 4. F4 and F5 for arm A's candidates. Line 1016.

**Stake.**
- "**F4, same charges.** `F` acts trivially on the word labels, so every word keeps its `Q`, `T3` and `Y`."
- "**F5, no fixed copy.** `F` permutes the three copies with no fixed copy."
- "Every element with start shift `j = 0` (translations, `W`, `eta`, `tau`) acts trivially on the words" (the review,
  H1). STAKE_PASS3 says of `L`: "It fixes the start, so it acts trivially on every word label."

**Reading (a), implemented.**
- F4 holds if and only if `j = 0`.
- F5 holds if the register permutation has no fixed point, or if the affine part `(j, P, t)` is not the identity. In
  the second case no sector of the generic carrier is fixed.

**Reading (b).** F4 and F5 are evaluated on 48 word-states built from named copies. No copy structure is defined for a
constant-class candidate, so this reading cannot be run without a further definition.
- Changes: under (b), a candidate cannot be classified. Under (a), a candidate goes to A-FAMILY if F0', F4 and F5 all
  hold, and to A-LABEL if F4 or F5 fails.
- Neither reading matters if AS1 and AS2 are 0, which is the expected result, decided on paper by the reduction to 8
  candidates.

**Recommend (a).** It is the stake's own criterion for "acts trivially on the words", and it classifies every possible
candidate.

## 5. GL1's "up to sign" relations. Line 1915.

**Stake.** "At 40 such points and their colour images, each of these holds exactly: ... `K^3 = -1`, `L^3 = +-D^-1`
and `T^3 = +-D^-1`; `K = +-L T^-1`. The signs found are reported."

**Reading (a), implemented.** Each relation must hold with one sign over all 40 points and all colour images and
starts. That is a relation between operators.

**Reading (b).** Each relation may hold with its own sign at each point.
- Changes: under (b), GL1 passes if the sign varies from point to point. Under (a), GL1 fails in that case.
- `fam/screw_carrier.py` found one sign at a generic point.

**Recommend (a).**
- The relations are between operators on the carrier. A sign that varied from point to point would mean `L^3` is not
  `+-D^-1` as an operator.
- The text "The signs found are reported" is honoured either way.

## 6. GA3's "plants". Line 2024.

**Stake.**
- "*Positive:* on `P (x) X`, the finder returns `1 (x) X`."
- "*Negative plant:* on `P (x) T2`, with `T2` a transposition, it returns 0 order-3 elements outside `<K>`."
- "*In-class positive plant:* on the designed beat `U(3k)` on the three-start carrier, it returns the diagonal
  translation `(2 pi/3)(1,1,1)` as a commuting order-3 element."

**Reading (a), implemented.**
- The positive case and the in-class positive plant form the clean GA3 gate. Both must come out green.
- The negative plant is GA3's plant. It must turn the positive test red: 0 order-3 elements outside `<K>`.
- Changes: a `U(3k)` miss makes GA3 red, so no marker is written.

**Reading (b).** Both "plants" are plants.
- Changes: a `U(3k)` miss would count as an unconvicted plant. That also withholds the marker.
- The only difference between (a) and (b) is which line of `GATES.txt` names the failure.

**Recommend (a).** A plant here is a fault that must turn a gate red. The in-class "plant" is a control that must come
out green. Putting it in the gate keeps one meaning for "plant".

## 7. GC2. Line 2077.

**Stake.** "**GC2.** `U(3k)` equals the record's beat at `3k`, exactly. *Plant:* one sub-step left at its original
size must break the 27 translations."

**Reading (a), implemented.** Three parts:
- "Equals exactly" is checked frame by frame. Each designed frame, with all five sub-steps tripled, equals the record's
  frame at `3k`, at 40 hypotenuse-5 points. The beat is the product of the three frames.
- The 27 translations are checked as pure translations (`W = 1`) of the designed beat, at 9 sparse points, on every
  start.
- The plant leaves the first-in-time sub-step of frame `(0,1,2)` at its original size. It is convicted if fewer than 27
  translations stay exact. 9 are expected to stay exact.

**Reading (b).** Compare the whole beat at the 40 points, and count translations with the full finder over all `W`.
- Changes: the whole designed beat at those points has denominators near `5e37`, which leaves `i128` in products.
- Counting translations with any `W` instead of `W = 1` could only add translations. The plant then might keep more
  than 9, but fewer than 27.

**Recommend (a).**
- Equal frames give equal products, so the frame-level check proves the beat-level claim.
- Pure translations are what the 27 cosets are.
- CS3 itself is counted with the full finder on `U(3k)`.

## 8. The marker condition. Line 2320.

**Stake.** "Arms C and B report NOT READ on their own rows. Such a failure blocks only their own outcome, and is
printed beside the outcome that fires."

**Reading (a), implemented and ruled by the research lead's side ("the stake governs").**
- The marker is written when G0, every gate of arms L and A, and all 13 plants are green or convicted.
- The state of the C and B gates is recorded in the marker. `read` prints NOT READ beside the outcome for whichever of
  them failed.

**Reading (b).** The marker requires every clean gate, C and B included.
- Changes: under (b), a red GC or GB gate would block the whole read, against the stake's sentence.

**Recommend (a), as ruled.**

## 9. LS2: which start, and how a K-orbit is read together. Line 2408.

**Stake.** "**LS2, the colour.** The turn fraction after one frame (place 5), summed over orbits of the 108 held
patterns of HELD-READS-1: over `L`-orbits it equals `1/3` exactly on 36 of 36 orbits; over `K`-orbits (one through
each held pattern, with one member at each start) it equals `1/3` on 0 of 108, and equals that pattern's single-copy
fraction on 108 of 108."

**Reading (a), implemented.** Three parts:
- `L`-orbits are read at start 0. HELD-READS-1's held list is the list for the start-0 beat.
- A `K`-orbit through `k` is `(k, 0)`, `(rho k, 2)`, `(rho^2 k, 1)`.
- "Summed over orbits" means read together, in HELD-CHARGE-1's sense `F_O`: the sum of the cumulative turns at place 5,
  divided by the sum of the totals.

How the start is placed: start `s` begins on SUBS frame `(3 - s) mod 3`. This is derived from the stake's `P_s`, and G0
checks it against `held_reads::SUBS`.

**Reading (b).** Either of:
- read the `L`-orbits at each of the three starts;
- read "summed" as the mean of the three members' own fractions.

Changes:
- The members of an `L`-orbit share their total turn (`Phi_{rho k} = Phi_k`), so the sum and the mean agree there.
- On `K`-orbits the totals are also equal. All three members carry the same sub-step sequence.
- Reading the `L`-orbits at starts 1 and 2 would test a different place in the beat. Those held lists are not HELD-READS-1's.

**Recommend (a).** It is HELD-CHARGE-1's banked definition (`F_O(p) = sum_j cum_{sigma^j k}(p) / (3 Phi_k)`), on the
held list the stake names.

## 10. "Elements outside `<K>` and `<L>`" (LS3). Line 2425.

**Stake.** "**LS3, F0'.** The local-class finder returns the exact group on the three-start carrier. Of its elements
outside `<K>` and `<L>`, those that commute with `L` up to sign are reported." The `L-FAMILY` and `L-SPATIAL` rows use
the same phrase.

**Reading (a), implemented.** Literally: in neither `<K>` nor `<L>`. Membership is tested, up to sign at the 40 points,
against `1`, `K`, `K^2`, `L`, `L^-1` and `L^2`.
- So `T`, and the elements of `<K, L>` that lie in neither subgroup, count as outside.

**Reading (b).** Outside the group `<K, L>`.
- Changes: under (b), `T` and other `<K, L>` elements of depth one are excluded from the list.
- The flips are outside under both readings and fail to commute with `L`. So "`L` commutes with every element outside"
  is false under both. L-FAMILY cannot fire under either reading, and the branch is unchanged.

**Recommend (a).** It is the literal text. F0' exempts only "colour (an element of `<K>`) or a power of `F` itself", and
`T` is neither.

## 11. A gap in arm L's table. Line 2462.

**Stake.** These are the rows, taken in order, first that applies:
- L-FAMILY: "... LS3 finds `L` commuting with every exact element outside `<K>` and `<L>` (F0'), and LS2's `K`-orbit
  count of `1/3` is above 0 or its `L`-orbit count is below 36 ...".
- L-IS-COLOUR: "... LS2 holds as staked".
- L-SPATIAL: "... LS2 does not hold as staked, and LS3 finds an exact element ... that `L` does not commute with".
- L-OTHER: "LS1 fails".

**The gap.** No row covers this case: LS1 holds, LS2 fails, `L` commutes with every element outside, and the thirds
still single out `L`. That last condition means the `K`-orbit count is 0 and the `L`-orbit count is 36. LS2 fails
through its other count instead, the single-copy count below 108.

**Reading (a), implemented.** Print `L-NO-ROW` and name the case.

**Reading (b).** Fold the case into one of the existing rows.
- Changes: (b) would assign a branch that the stake did not define.
- The gap is unreachable on the expected run, where LS2 holds and the branch is L-IS-COLOUR.

**Recommend (a).** It keeps "exactly one branch" without inventing a row. If it ever fired, an amendment would decide
it. Arms A and C carry the same named fallthrough (`A-NO-ROW`, `C-NO-ROW`) for their own uncovered cases.

## 12. BS1. Line 2591.

**Stake.** "**BS1.** The three classes are distinct: `min |E_d - E_d'| > 10 x` the grid error." The classes are
defined by `d = a - s mod 3`. B's object runs "9 runs at `G = 64, 128, 256`".

**Reading (a), implemented.**
- `E_d` is taken at `s = 0`, `a = d`, `G = 256`. GB2 has already checked that the three members of a class agree to
  `1e-10`.
- "The grid error" is the largest last-doubling change, `|E(256) - E(128)|`, over the nine pairs `(s, a)`.

**Reading (b).** Either of:
- `E_d` is the mean of the class's three members;
- the grid error is taken per class.

Changes:
- The mean differs from the `s = 0` member by at most GB2's `1e-10`, which does not matter here.
- A per-class grid error can only be smaller than or equal to the maximum, so BS1 could hold under (b) and fail under
  (a), only in a marginal case.

**Recommend (a).** The largest last-doubling change is CELL1's own rule for stated precision ("the stated precision is
the largest of the three last differences"). Taking the maximum is the conservative bar for a stake of "distinct".

## The session lead's rulings (2026-12-06, committed alone before any build or run)

1. **Points 1 to 12:** the recommended reading is ruled on every point, as written above. Each follows the
   stake's text (STAKE_PASS3, which governs under amendment 1); none changes any arm's expected branch.
2. **Point 8 (the marker):** as the stake says, a gate failure in arm C or arm B blocks only that arm's outcome.
3. **The expected overall outcome (13th point, raised by the instrument's author).** Amendment 1 said the
   expected overall outcome is N. The frozen overall table is read in order (NOT READ, F, S, Q, P, T, U, N), and
   arm C's expected branch is C-TRIVIAL-TASTE, which yields T before N is reached. The table governs; the note
   was wrong. **The expected overall outcome is T** (copies that differ only trivially; no family structure).
   This is the same negative in substance as N, under the table's label. It is recorded before any run.
