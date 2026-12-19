# II. Cyclic cubic quantum walks: symmetry, exact thirds and the sixteen-state carrier

[Part I · Exact microscopic structure](README.md) · [Previous: the frame](I.md) · [Next: closure](III.md)

**Question.** What survives a change of which direction moves first?

*How to read.* Results are numbered by section. A mark follows each number: ✓ proved and checked in Lean 4, ◇ computed, ○ open with its test, △ proved on paper and not yet formal, ⚑ ruled by the research lead; a definition with no mark is not formalised. The body names no file and no formal declaration: Appendix F gives each checked result's declarations, module, status and axioms; Appendix C each computation and the archived sources; Appendix P the frozen stakes; Appendix D what each result uses. The appendices are generated at the commit their first line names.

## 1. The beat

**Definition 1.1 (Beat).** Cycle the axes of the five-hop frame three times. If the successive frames are $A,B,C$, a beat is $CBA$.
<!-- {#def:1.1} source: archive/2026-12-15f/papers/3/beat_thirds.tex -->

**Proposition 1.2 (Changing the start preserves the spectrum).** △ Moving the starting point past the first frame gives $ACB=A(CBA)A^{-1}$.
<!-- {#prop:1.2} uses: def:1.1 -->

*Proof.* The conjugacy of cyclic rotations of a composition (Hairer, Lubich and Wanner, Geometric Numerical Integration). ∎ This exact conjugacy is the reason to compare a complete beat before assigning a directional effect to a single frame.

## 2. What the fifteen hops preserve

**Theorem 2.1 (DISC-03 · Signed symmetries).** ✓ Write $c_j=\cos k_j$, $s_j=\sin k_j$, $\gamma=\prod_j c_j$, $\tau=\prod_j s_j$, $e_1=\sum_j c_j$ and $e_2=\sum_{i<j}c_i c_j$. Multiplication of the three frames gives the half-trace

$$\tfrac12\operatorname{tr}P=\gamma^3-\gamma(1-\gamma)(e_1+e_2)+\tau(1-\gamma)^2.$$

Every permutation preserves it. An odd number of sign changes adds $-2\tau(1-\gamma)^2$, which is not identically zero. Exactly $6\times4=24$ signed permutations survive, compared with 48 for one frame. On an axis the half-trace is $\cos(3k_j)$. Inverting all momenta gives the inverse of the product in reversed frame order.
<!-- {#thm:2.1} lean: Paid4.beat_signed_symmetry, Paid4.beat_axis_and_inverse, BeatTrace.beat_half_trace, BeatTrace.symmetry_iff_even, BeatTrace.symmetries_24; uses: def:1.1; source: archive/2026-12-15f/papers/3/beat_thirds.tex -->

Proof: formally verified (F.1), on the walk's own beat: the half-trace is the real part of the beat's quaternion, an even sign change leaves it fixed and an odd one changes it by $-2\tau(1-\gamma)^2$, with the witness $(\pi/2,\pi/2,\pi/2)$ where the change is $-2$.

**Proposition 2.2 (The corners).** ✓ At the eight corners of the zone, where every momentum is $0$ or $\pi$, the beat is $\pm1$.
The 36 listed nodes, in ten orbits, are nodes: at each the beat is $\pm1$, $+1$ at 14 and $-1$ at 22; and there are no others: the beat has exactly 36 nodes in the zone.
<!-- {#prop:2.2} lean: NuWeakRead.corner_beat, BeatNodes.nodes_36, BeatNodes.nodes_are_nodes, BeatNodes.signs_14_22, BeatNodesComplete.nodes_iff, BeatNodesComplete.nodes_complete; uses: def:1.1 -->

Proof: formally verified (F.2). The numerical node search, a separate test, agrees.

**Theorem 2.3 (DISC-04 · Thirds).** ✓ Sum the score $1-\cos(\text{full rotation angle})$ over three cyclic copies before dividing. Put $Y_r=\sum_j(1-\cos(rk_j))$ and $\Phi=4Y_1+Y_2\ne0$. Each frame contributes $\Phi$ to the triple. Thus the cumulative shares after five and ten hops are $1/3$ and $2/3$. A single copy need not have these shares.
<!-- {#thm:2.3} lean: StraightLine.step3_thirds; uses: def:1.1 -->

*Proof.* Each direction occupies each position once, so the three shares are equal and add to one for nonzero total turn. ∎ Formally verified (F.3).

**Proposition 2.4 (No lone third).** ✓ On the walk's $\pi/4$ grid none of the 108 held patterns holds a third alone, and each of their 36 groups of three holds exact thirds.
The 36 patterns held at exactly one place take exactly 27 distinct shares there.
<!-- {#prop:2.4} lean: HeldPatterns.held_no_lone_third, HeldPatterns.held_group_thirds, Paid7.one_place_shares_27; uses: thm:2.3 -->

Proof: formally verified (F.4).

**Theorem 2.5 (DISC-04 · The deformation).** ✓ Multiply one axis's score by $1+\epsilon$. The frame with its double step gains $\epsilon Y_2$; the other two gain $2\epsilon Y_1$ each. Divide by $(3+\epsilon)\Phi$, for $\epsilon\ne-3$. The changes are exactly $+z,+z,-2z$, in the corresponding order, with

$$z=\frac{\epsilon(2Y_1-Y_2)}{3\Phi(3+\epsilon)},$$

for every axis, every $\epsilon\ne-3$ and every $k$ with $\Phi\ne0$.
<!-- {#thm:2.5} lean: Paid4.reweighted_thirds, ThirdsWeight.plus_z_minus_two_z; uses: thm:2.3 -->

Proof: formally verified (F.5). Paper V tests the physical charge operator.

## 3. Words and copies

**Theorem 3.1 (DISC-05 · The words).** ✓ The target is the multiset of $(4T_3,12Y)$ for a generation. Fix the corner bits, beat bit and charge rule before varying the last Boolean column. Build the five-bit word from the three corner bits, the beat and the weak bit: Baez and Huerta's five-bit code of a generation, Wilczek and Zee's five signs. One parity gives sixteen of the 32 words. Of 65,536 assignments of the last bit on the specified table, exactly one carries a generation's weak isospins and hypercharges, and it is the walk's own.
<!-- {#thm:3.1} lean: StraightLine.step6_sixteen, Forced.forced_is_generation, Forced.reading_forced_sm; uses: thm:3.3; source: archive/2026-12-15f/papers/5/sixteen.tex -->

Proof: formally verified (F.6). The count of charges has precedents in Harari, Shupe and Furey; the sixteen is familiar from Spin(10). The uniqueness statement concerns this encoding.

**Theorem 3.2 (The forced words are the allowed words).** ✓ On this encoding the one assignment is the walk's own: a word is allowed exactly when its second weak bit is the beat read against whether the corner's quasi-energy is $\pi$, and the forced words are exactly the sixteen allowed words.
<!-- {#thm:3.2} lean: Forced.forced_iff_phase, Forced.forced_words_are_allowed; uses: thm:3.1 -->

Proof: formally verified (F.7).

**Theorem 3.3 (DISC-05 · The colour bits).** ✓ The colour test admits six of 96 assignments: of the 96 ways to read a corner and a beat sector as three frame bits and a beat bit, exactly the six axis orders give every state the walk's read-moment charge $b+|n|/3-1$. A corner's quasi-energy is $\pi$ exactly at odd parity.
<!-- {#thm:3.3} lean: Forced.colour_bits_six_of_96, Forced.corner_phase -->

Proof: formally verified (F.8).

**Theorem 3.4 (The code).** ✓ Two are chiral and anomaly-free, a reading and its complement. The code alone fixes the fifth bit up to complement for every one-to-one matching of the states to four-bit prefixes, and the walk's part is that the code's parity is the node's quasi-energy, the sign of the frame's cosine product (SO10-FORCED-1).
<!-- {#thm:3.4} lean: SO10Forced.count_af_chiral, SO10Forced.af_chiral_iff, SO10Forced.prefix_independent, SO10Forced.prefix_generation_one, SO10Forced.parityL_is_quasi_energy; uses: thm:3.1, thm:3.3; run: conformance/unify/SO10_FORCED1_RESULTS.md -->

Proof: formally verified (F.9). The sixteen are one generation, proved and identified: the quantum numbers are proved, and reading the words as that generation's particles is the identification A10 and A12 test.

**Theorem 3.5 (Anomalies and squared charge).** ✓ The charge sums vanish: $\sum Q$, $\sum Y$, $\sum Y^3$, $\sum Y$ over the doublets and $\sum Y$ over the coloured words. Compute the squared charge sum: it is $16/3$. This is a charge identity; the first-order closed-set mass calculation belongs in VI.
<!-- {#thm:3.5} lean: StraightLine.step6_sixteen, Forced.squared_charge; uses: thm:3.1 -->

Proof: formally verified (F.10), by enumeration.

**Theorem 3.6 (DISC-06 · Three copies).** ✓ Likewise a translation by three preserves residues 0, 1 and 2 along the chosen coordinate. A step of three cells preserves the residue modulo three, and on each class it is the walk itself: three interleaved translations with identical word charges.
<!-- {#thm:3.6} lean: ForcedThree.step_three_keeps_class, ForcedThree.step_three_is_the_walk_on_a_class, ForcedThree.three_copies; source: archive/2026-12-15f/papers/7/three_copies_one_read.tex -->

Proof: formally verified (F.11). This index-three decomposition is independent of the earlier search for a size-three orbit of an order-64 group, which orbit–stabilizer rules out; M. Drake Stapleton's physics response treats that obstruction for a 2-group. The distinction between this triple and all 27 spatial sectors stays explicit, and the ninefold multiplicity problem for the dynamics is stated in the manuscript.

## 4. The two interior schedules

**Proposition 4.1 (Six turns, one bit).** ✓ Edge middles occupy positions 1 and 4; face middles occupy 2 and 3. Three frames give six eligible turns. Their budget is $6\pi/24=\pi/4$. On one reader kept across the six turns it is a quarter turn and writes one bit; on a fresh reader at each turn it does not add up.
<!-- {#prop:4.1} lean: RelationalEndToEnd.kept_six_twelfths, ReadStack.fresh_three_thirds -->

Proof: formally verified (F.12). Whether two walkers meet at those positions is a dynamical question for IV.

**Theorem 4.2 (The chain's links).** ✓ The results of this paper enter the short chain's core, which holds with no hypothesis, as links 4, 7, 10, 11, 12 and 19.
<!-- {#thm:4.2} lean: ShortChain2.chain_core; uses: thm:2.3, thm:3.1, thm:3.5, thm:3.6, prop:4.1 -->

Proof: formally verified (F.13).

## Manuscript order

1. Derive the beat half-trace (Theorem 2.1). The corner and quasi-energy assignments are proved (Theorem 3.3). Credit Strang (1968) and Ryu, Jones and Frank (1995) for the cyclic sweep, Asbóth and Obuse (2013) for the time frames of a walk, and Hairer, Lubich and Wanner for the conjugacy of cyclic rotations.
2. Sum the turn over the closed orbit of three directions (Theorem 2.3). Keep the individual held-mode fractions and the zero-turn case visible (Proposition 2.4).
3. Build the five-bit word (Theorems 3.1 to 3.4). Display the charge table and its vanishing sums (Theorem 3.5). Display the correspondence to the Spin(10) sixteen.
4. Compute the squared charge sum $16/3$ (Theorem 3.5).
5. Exhibit the three interleaved translations (Theorem 3.6), their identical word charges and the distinction between this triple and all 27 spatial sectors. State the ninefold multiplicity problem for the dynamics.
6. Enumerate the two reflected interior schedules (Proposition 4.1).

**Handoff.** Supply the three translation projectors, the word table and the two schedules. Paper III tests a read confined to one class. Paper IV tests transfer between classes. Paper V counts the poles with physical weight.

**Sources.** The archived papers 3 (beat and thirds), 5 (the sixteen) and 7 (translation geometry), with their checks (thirds, word census, copies); listed with their digests in Appendix C.

## Appendix F. Formal verification

*Appendices F, C, P and D are generated at repository commit `001d459fcadb`, the archived snapshot this paper cites. They are pasted unedited.*

Each row is a result of the body checked in Lean 4. Status is read from the tree: proved means the declaration stands with no `sorry` in its code and its module is in the root import list that CI builds. Axioms are those the audit `lean/Audit/AxiomAudit.lean` pins by name, those a printed table records, or the audit's namespace sweep (CIRISHolon), which fails the build on any axiom outside `propext`, `Classical.choice` and `Quot.sound`.

| | result | statement | Lean declaration | module | status | axioms |
|---|---|---|---|---|---|---|
| F.1 | Theorem 2.1 | DISC-03 · Signed symmetries | `Paid4.beat_signed_symmetry` | `CIRISHolon.Paid4` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid4.beat_axis_and_inverse` | `CIRISHolon.Paid4` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `BeatTrace.beat_half_trace` | `CIRISHolon.BeatTrace` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatTrace.symmetry_iff_even` | `CIRISHolon.BeatTrace` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatTrace.symmetries_24` | `CIRISHolon.BeatTrace` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.2 | Proposition 2.2 | The corners | `NuWeakRead.corner_beat` | `CIRISHolon.NuWeakRead` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `BeatNodes.nodes_36` | `CIRISHolon.BeatNodes` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatNodes.nodes_are_nodes` | `CIRISHolon.BeatNodes` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatNodes.signs_14_22` | `CIRISHolon.BeatNodes` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `BeatNodesComplete.nodes_iff` | `CIRISHolon.BeatNodesComplete` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `BeatNodesComplete.nodes_complete` | `CIRISHolon.BeatNodesComplete` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.3 | Theorem 2.3 | DISC-04 · Thirds | `StraightLine.step3_thirds` | `CIRISHolon.StraightLine` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.4 | Proposition 2.4 | No lone third | `HeldPatterns.held_no_lone_third` | `CIRISHolon.HeldPatterns` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `HeldPatterns.held_group_thirds` | `CIRISHolon.HeldPatterns` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid7.one_place_shares_27` | `CIRISHolon.Paid7` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.5 | Theorem 2.5 | DISC-04 · The deformation | `Paid4.reweighted_thirds` | `CIRISHolon.Paid4` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ThirdsWeight.plus_z_minus_two_z` | `CIRISHolon.ThirdsWeight` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.6 | Theorem 3.1 | DISC-05 · The words | `StraightLine.step6_sixteen` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Forced.forced_is_generation` | `CIRISHolon.Forced` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `Forced.reading_forced_sm` | `CIRISHolon.Forced` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.7 | Theorem 3.2 | The forced words are the allowed words | `Forced.forced_iff_phase` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Forced.forced_words_are_allowed` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.8 | Theorem 3.3 | DISC-05 · The colour bits | `Forced.colour_bits_six_of_96` | `CIRISHolon.Forced` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `Forced.corner_phase` | `CIRISHolon.Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.9 | Theorem 3.4 | The code | `SO10Forced.count_af_chiral` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Forced.af_chiral_iff` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Forced.prefix_independent` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Forced.prefix_generation_one` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `SO10Forced.parityL_is_quasi_energy` | `CIRISHolon.SO10Forced` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.10 | Theorem 3.5 | Anomalies and squared charge | `StraightLine.step6_sixteen` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Forced.squared_charge` | `CIRISHolon.Forced` | proved, no sorry | propext, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.11 | Theorem 3.6 | DISC-06 · Three copies | `ForcedThree.step_three_keeps_class` | `CIRISHolon.ForcedThree` | proved, no sorry | propext, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `ForcedThree.step_three_is_the_walk_on_a_class` | `CIRISHolon.ForcedThree` | proved, no sorry | propext, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `ForcedThree.three_copies` | `CIRISHolon.ForcedThree` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.12 | Proposition 4.1 | Six turns, one bit | `RelationalEndToEnd.kept_six_twelfths` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ReadStack.fresh_three_thirds` | `CIRISHolon.ReadStack` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.13 | Theorem 4.2 | The chain's links | `ShortChain2.chain_core` | `CIRISHolon.ShortChain2` | proved, no sorry | at most the standard three (the audit's namespace sweep) |

13 results, 37 declarations; 13 proved, 0 owed.

## Appendix C. Computations

Each row is a computation of the body: the registration it was run under (Appendix P), the commit at which the registration was frozen, and the results file with its SHA-256 (first 12 hex digits). Every row is reproduced from the repository at the archived snapshot (commit `001d459fcadb`): the results file names its instrument, its inputs and its logs, and the commands below are the ones the results files name, with their paths as the results file writes them (from its own directory, or from the place it names).

| result | registration | frozen at | results (sha-256) |
|---|---|---|---|
| Theorem 3.4 (The code) | `conformance/unify/SO10_FORCED_STAKE.md` | `7c4b7330` | `conformance/unify/SO10_FORCED1_RESULTS.md` (`ce8be168588a`) |

Commands the results files name:

- Theorem 3.4, `conformance/unify/SO10_FORCED1_RESULTS.md`: `node conformance/unify/so10_forced_runs/read/read.mjs > conformance/unify/so10_forced_runs/read/reads.txt`

Records the results are read from that are neither a run nor a registration, with their SHA-256 at the snapshot:

| result | record (sha-256) |
|---|---|
| Definition 1.1 (Beat) | `archive/2026-12-15f/papers/3/beat_thirds.tex` (`fd5df25a629a`) |
| Theorem 2.1 (DISC-03 · Signed symmetries) | `archive/2026-12-15f/papers/3/beat_thirds.tex` (`fd5df25a629a`) |
| Theorem 3.1 (DISC-05 · The words) | `archive/2026-12-15f/papers/5/sixteen.tex` (`0961bc60bed7`) |
| Theorem 3.6 (DISC-06 · Three copies) | `archive/2026-12-15f/papers/7/three_copies_one_read.tex` (`e5e7813a9c7e`) |

## Appendix P. Preregistration

Each registration the paper cites, with the date and commit at which it was frozen, and whether a results file reads it. A registration is a file written and committed alone, then frozen, before its run or its measurement. A sealed registration is listed by its question only; it is not opened.

| registration | question | frozen | commit | read |
|---|---|---|---|---|
| `conformance/unify/SO10_FORCED_STAKE.md` | How much of one generation's Spin(10) sixteen does the walk force, and how much is chosen or inherited? | 2026-12-19 | `7c4b7330` | read (`SO10_FORCED1_RESULTS.md`) |

1 registrations: 1 frozen, 1 read, 0 frozen and unread, 0 sealed.

## Appendix D. Dependencies

For each result, the results of this paper it uses: stated in its marker, named in the code of its Lean declarations (Lean), named on its registration's witness line (witness), or reached through the evidence graph, a record grounding on it resting on a record grounding on the other (graph).

| result | uses |
|---|---|
| Definition 1.1 (Beat) | none |
| Proposition 1.2 (Changing the start preserves the spectrum) | Definition 1.1 (stated) |
| Theorem 2.1 (DISC-03 · Signed symmetries) | Definition 1.1 (stated) |
| Proposition 2.2 (The corners) | Definition 1.1 (stated); Theorem 2.1 (Lean) |
| Theorem 2.3 (DISC-04 · Thirds) | Definition 1.1 (stated) |
| Proposition 2.4 (No lone third) | Theorem 2.3 (stated) |
| Theorem 2.5 (DISC-04 · The deformation) | Theorem 2.3 (stated) |
| Theorem 3.1 (DISC-05 · The words) | Theorem 3.3 (stated) |
| Theorem 3.2 (The forced words are the allowed words) | Theorem 3.1 (stated) |
| Theorem 3.3 (DISC-05 · The colour bits) | none |
| Theorem 3.4 (The code) | Theorem 3.1 (stated); Theorem 3.3 (stated) |
| Theorem 3.5 (Anomalies and squared charge) | Theorem 3.1 (stated) |
| Theorem 3.6 (DISC-06 · Three copies) | none |
| Proposition 4.1 (Six turns, one bit) | none |
| Theorem 4.2 (The chain's links) | Theorem 2.3 (stated, Lean); Theorem 3.1 (stated); Theorem 3.5 (stated, Lean); Theorem 3.6 (stated, Lean); Proposition 4.1 (stated, Lean) |
