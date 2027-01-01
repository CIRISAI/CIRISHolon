# A9b-2: three walkers under the meeting rule, both readings at three (ENCOUNTER-2). FROZEN 2027-01-01 (the text is draft 2, the mend)

Draft 1 was written on 2027-01-01 (UTC) and committed alone (9a971d45) by the session that proved the meeting rule
at every number of walkers (`lean/CIRISHolon/CrewMeet.lean`, commit 5ecae0e8). One adversarial review by a fresh
agent, on a model other than draft 1's author's, followed the same day: 35 findings, verdict "Freeze after fixes".
This text is draft 2, the one mend after it, and section 16 maps every finding to what was done. CLAUDE.md's step 2
asks for one review and one pass of fixes; this stake follows it and claims none of `PROCESS.md`'s further reviews.
Between the drafts three of the owed Lean statements were proved (`lean/CIRISHolon/ThreeAtSite.lean`, commit
91b1bb8c). When draft 2 was written no instrument existed, no run had been made, and nothing of a three-walker beat
had been computed by its author (section 10).

It is the second stake of GANTT task A9b (`GANTT.md:134`), the one A9b-1's frozen stake names in its section 12
(`conformance/unify/A9B_ENCOUNTER1_STAKE.md`, frozen at 0b819434, read at 40c516bd). The statements it stands on are
in `lean/CIRISHolon/CrewMeet.lean`, `ThreeAtSite.lean`, `AxisSign.lean` and `ReaderBit.lean`, on Lean 4.37.1 with the
Mathlib revision `lean/lake-manifest.json` pins on this branch. The root `lean/CIRISHolon.lean` imports all four and
`lean/Audit/AxiomAudit.lean` admits them (section 3).

Prereg audit on draft 2: `python3 -B Audit/prereg_audit.py conformance/unify/A9B_ENCOUNTER2_STAKE.md`, and again
with `--survey`; the verdicts are in the commit message that carries this draft. `Audit/prereview_check.py` refuses
this text, as it refuses A9b-1's frozen stake, because it carries no `prereview` block. The block asks for a table of
what a graded quantity reads under each hypothesis. This stake grades no size: every quantity is classed as zero or
not zero, and no value under either reading was known when it was written.

## WHY THIS WORK, top down

Study's Meta-Goal (numbered one there), "Promote sustainable adaptive coherence enabling diverse sentient beings to
pursue flourishing". Under it is CIRISHolon's mission: "when two walkers meet and separate, how much of their shared
history do we need to predict what happens next?" Under that is Study's study holon-unify: "Does one rule of the
walk give the particles' masses and the strengths of the forces?" Under that is milestone M2, the interacting theory,
whose paper IV must "derive the sectors, stationary state and observables from one encounter rule and reproduce the
interacting return" (`GANTT.md:15`). On the critical chain to M4 the order is A9a, A9b, A10, A14. A9b-1 read two
walkers (`conformance/unify/A9B_ENCOUNTER1_RESULTS.md`: KEPT-NEEDED-BOTH, JOINT-WRITTEN, WHEN-SEEN-ALL).

This stake serves that chain at the first place where the rule's words stop fixing the rule: three walkers at one
site. A term `n(n-1)(n-2)/6` is zero at up to two walkers and one at three (`ContactDensity.triple_invisible`), and
two rules on three walkers can agree at every placement with at most two on a site and still differ
(`Paid5.low_occupancy_does_not_fix`). The mission's question at three is who has to be kept to predict what happens
next: each walker, each pair, or all three together.

## The stake block

```
task: A9b
experiment: found.a9b.encounter
part: A9b-2 (second). A9b-1 is frozen at 0b819434 and read. Section 12 goes through A9b-1's plan for this stake item by item: what is taken, what is not, and why
status: FROZEN 2027-01-01 (the text is draft 2, the mend after its one review)
frozen_at: the commit that carries this line, committed alone
model: A9b-1's box model with a third walker. Three labelled walkers on the box Z_3^3 (periodic), spin one half, one word; the beat is the fifteen hops of OrderBlind.subs (axis, weight) in time order; the hop on axis a of weight w is the spin-conditioned shift (spin +1 along a moves +w cells along a, spin -1 moves -w); after each hop all three walkers have hopped, then the meeting, then each walker's read exp(-i theta A (x) sigma_x), A the spin along n = (1,1,1)/sqrt 3, on that walker's own reader bit, kept across the beat, started at false; theta = pi/60 at every hop; nothing is traced at the beat's end (the state is kept whole)
reader: each walker's own reader bit, one reader kept across the beat and turned at every hop, as A9b-1 staked it and read it (KEPT-NEEDED-BOTH). This is the record's forced reader (CLAUDE.md, "The read's reader is forced"). QA, whether A9b's read is that reader, is not ruled in a typed message; the stake takes it as its model and says so
meeting_rule: MEET-READ as A9b-1 froze it, at every place where at most two walkers share a site: the two that share a site take exp(-i kappa A (x) A) on their two spins; walkers at different sites take the identity; kappa = theta = pi/60. Where all three share a site the rule's words have two readings (section 4), and this stake computes both: PAIR, every pair read by the other, exp(-i kappa (A_1 A_2 + A_1 A_3 + A_2 A_3)); SET, each walker read by the rest as one reader, exp(-i kappa A_1 A_2 A_3). Neither is taken as the walk's rule beforehand
qc: not ruled. The research lead's typed words of 2026-12-31 (UTC): "I think that QC is going to end up being a reading. My thought is that it is a yes. But we'll find out, right? I don't believe it needs any kind of ruling from me for us to run." The stake takes from them that neither reading is the rule beforehand and that no ruling is needed to run. It takes no direction from "a yes": the question was put to them in two wordings in one report ("does the walk hold a term that no two walkers make?", and a ruling of the pairs' reading with the set's read against it), and a yes to one is a no to the other
sector: total box momentum zero. Every input has k_1 + k_2 + k_3 = 0 (mod 3) in each component, and the hops, the meeting and the reads keep the total. 729 relative places x 8 spins x 8 reader bits = 46,656 amplitudes of the 1,259,712
second_sector: fixed here, used only as section 9 says: total box momentum (1,0,0), the same twenty inputs with walker 3's k raised by (1,0,0) mod 3. The primary is written for a general total momentum from the start (section 2)
instrument: the box model in Node v22.24.0 with exact residues at two primes beside binary64, as A9b-1's. Kernel tier: none. A9b-1's frozen stake found no engine tier with a kept reader on two walkers and a meeting (its section 2); this stake stands on none, and no number here is a kernel tier's
inputs: twenty product starts, all three readers at false, k an integer triple mod 3 meaning the momentum (2 pi/3) k, e = (1,0,0). Indices 0-15: walkers 1 and 2 as A9b-1's inputs 0-15 (k_1 in {0, e}, s_1 in {+z, -z}, k_2 in {0, e}, s_2 in {+z, -z}, outermost first), walker 3 at k_3 = -(k_1 + k_2) mod 3 with spin +z. Index 16: walkers 1 and 2 as A9b-1's generic input 16 (k_1 = (1,1,2) spin +x; k_2 = (1,2,2) spin +y), walker 3 at k_3 = (1,0,2) with spin -z. Index 17: (0, +z; 0, +z; 0, -z). Index 18: (e, +x; e, +y; e, -z). Index 19: ((1,1,1), +z; (1,1,1), +z; (1,1,1), +z)
maps: PAIR and SET as the meeting rule states them; SETM, SET with the meeting at three at -kappa; FREE, PAIR with kappa = 0 in its three factors, applied as the same maps; TWO12, TWO13, TWO23, only the named pair's meeting, wherever the two share a site; ORDB and ORDC, PAIR with its three factors applied in the orders (2,3),(1,3),(1,2) and (1,3),(2,3),(1,2) where PAIR's own order is (1,2),(1,3),(2,3); REVP and REVS, PAIR and SET built by the same code on the reversed line (-A in place of A in every read and every meeting), with every amplitude multiplied by (-1)^(b_1+b_2+b_3) at the end
quantities: for maps X, Y at one input, Phi_X the state after the beat. D(X,Y) = HS2(|Phi_X><Phi_X| - |Phi_Y><Phi_Y|). S_i(X,Y) = HS2(rho_i^X - rho_i^Y), rho_i the state of walker i with its reader (108 x 108). P_ij(X,Y) = HS2(rho_ij^X - rho_ij^Y), rho_ij the state of walkers i and j with their readers. rho_R the state of the three reader bits (8 x 8), rho_RiRj and rho_Ri its marginals: R3(X,Y) = HS2(rho_R^X - rho_R^Y), R2_ij(X,Y) and R1_i(X,Y) the same on the marginals; K(X) = HS2(rho_R - rho_R1 (x) rho_R2 (x) rho_R3); B_k(X) = HS2(rho_R - rho_RiRj (x) rho_Rk), k the bit cut off; J2_ij(X) = HS2(rho_RiRj - rho_Ri (x) rho_Rj). W_i(X) = 1 - sum |rho_i^X entries|^2, zero exactly when walker i with its reader is in a pure state. T(X, tau) = D(Phi_X, tau Phi_X), tau the exchange of two walkers with their readers. HS2(X) = sum |X_ab|^2
precedence: per rule exactly one answer fires, the first that holds in the order NOT-READ, CONTROL-BROKEN, INSTRUMENT-COULD-NOT-ANSWER, then the substantive answers in the order written. NOT-READ fires for every rule when any gate of section 7 is red, a gate NOT RUNNABLE counting red; the agreement of runs 1 and 2 is one of those gates (G10). CONTROL-BROKEN fires for every rule when any of the five controls of section 5 (C-FREE, C-TWO, C-ORDER, C-REVERSE, C-ALIKE) FAILS at any of its values. G6 is red only when a count is wrong or a plant is not convicted; a control failing is not a gate failing: the rules read it as CONTROL-BROKEN
zero: a quantity is NONZERO when its residue is nonzero at either prime (exact); it is Z2 ("zero at two primes and below its eps") when both residues are 0 and its double is below eps_3 = 240000 u = 2.6645e-11 in absolute value (section 6); an exact zero is claimed only with a Lean proof. A member with both residues 0 and its double at or above eps_3 in absolute value is undecided: it is listed, and every rule that reads it answers INSTRUMENT-COULD-NOT-ANSWER whatever its other members are. With no undecided member, a max over inputs, walkers or pairs is NONZERO when some member is NONZERO and Z2 when every member is Z2. A NONZERO member whose double is below 3 eps_3 in absolute value rests on its residues alone: it is listed and counted in the results, and an answer whose NONZERO members are all of that kind is reported with that said beside it
impossible: INSTRUMENT-COULD-NOT-ANSWER fires for a rule also when a line of section 6's marginal list (TRIPLE-SEEN, RECORD-SEEN, SET-SIGN) or record list (READERS-THREE-PAIR, READERS-THREE-SET) is found at any input
rule.TRIPLE-DIFF.quantity: D3 = max over the twenty inputs of D(PAIR, SET)
rule.TRIPLE-DIFF.answers: NOT-READ | CONTROL-BROKEN | INSTRUMENT-COULD-NOT-ANSWER | READINGS-DIFFER (D3 NONZERO) | READINGS-AGREE-ON-THIS-BOX (D3 Z2)
rule.TRIPLE-DIFF.expected: READINGS-DIFFER, by form: two different unitaries on starts with weight where all three share a site. It is not a prediction about the walk. What carries information is D3's size and a Z2
rule.TRIPLE-DIFF.chance: missing: the research lead rules no chances on this lane
rule.TRIPLE-SEEN.quantity: S = max over the twenty inputs and the three walkers of S_i(PAIR, SET), 60 members; P = max over the twenty inputs and the three pairs of P_ij(PAIR, SET), 60 members; D3
rule.TRIPLE-SEEN.answers: NOT-READ | CONTROL-BROKEN | INSTRUMENT-COULD-NOT-ANSWER (also on a line of the marginal list) | SEEN-BY-ONE (S NONZERO) | SEEN-BY-PAIRS (S Z2 and P NONZERO) | SEEN-BY-THE-THREE-ONLY (S Z2, and P Z2 with each of its 60 members zero at both primes, checked before D3 is read; D3 NONZERO) | NOT-SEEN (S, P and D3 all Z2)
rule.TRIPLE-SEEN.expected: SEEN-BY-ONE, the session's forecast from the first order in kappa, with no three-walker value seen: the two readings differ by -i kappa (A_1 A_2 A_3 - A_1 A_2 - A_1 A_3 - A_2 A_3) where all three share a site, and that moves one walker's state unless a symmetry of the inputs cancels it
rule.TRIPLE-SEEN.chance: missing: the research lead rules no chances on this lane
rule.READERS-THREE-PAIR.quantity: under PAIR, at each of the twenty inputs: K, B_1, B_2, B_3, 80 members
rule.READERS-THREE-PAIR.answers: NOT-READ | CONTROL-BROKEN | INSTRUMENT-COULD-NOT-ANSWER (any of the 80 members undecided; or a line of the record list: an input with K Z2 and a B_k NONZERO, or with K NONZERO and two or more B_k Z2) | JOINED-ACROSS-EVERY-CUT (some input has B_1, B_2 and B_3 all NONZERO) | A-CUT-IS-A-PRODUCT (no input has all three NONZERO, and K is NONZERO at some input) | NOTHING-WRITTEN (K is Z2 at every input)
rule.READERS-THREE-PAIR.expected: JOINED-ACROSS-EVERY-CUT, the session's forecast: three pairs that meet leave a record that is no product across any cut. No three-walker value seen
rule.READERS-THREE-PAIR.chance: missing: the research lead rules no chances on this lane
rule.READERS-THREE-SET.quantity: under SET, at each of the twenty inputs: K, B_1, B_2, B_3, 80 members
rule.READERS-THREE-SET.answers: NOT-READ | CONTROL-BROKEN | INSTRUMENT-COULD-NOT-ANSWER | JOINED-ACROSS-EVERY-CUT | A-CUT-IS-A-PRODUCT | NOTHING-WRITTEN, each as in READERS-THREE-PAIR
rule.READERS-THREE-SET.expected: JOINED-ACROSS-EVERY-CUT, the session's forecast. No three-walker value seen
rule.READERS-THREE-SET.chance: missing: the research lead rules no chances on this lane
rule.RECORD-SEEN.quantity: R1 = max over inputs and bits of R1_i(PAIR, SET), 60 members; R2 = max over inputs and pairs of bits of R2_ij(PAIR, SET), 60 members; R3 = max over inputs of R3(PAIR, SET)
rule.RECORD-SEEN.answers: NOT-READ | CONTROL-BROKEN | INSTRUMENT-COULD-NOT-ANSWER (also on a line of the marginal list) | RECORD-DIFFERS-IN-ONE (R1 NONZERO) | RECORD-DIFFERS-IN-PAIRS (R1 Z2 and R2 NONZERO) | RECORD-DIFFERS-IN-THE-THREE-ONLY (R1 Z2, and R2 Z2 with each of its 60 members zero at both primes, checked before R3 is read; R3 NONZERO) | RECORD-SAME (R1, R2 and R3 all Z2)
rule.RECORD-SEEN.expected: RECORD-DIFFERS-IN-ONE, the session's forecast. No three-walker value seen
rule.RECORD-SEEN.chance: missing: the research lead rules no chances on this lane
rule.SET-SIGN.quantity: Dpm = max over inputs of D(SET, SETM); Spm = max over inputs and walkers of S_i(SET, SETM); Ppm = max over inputs and pairs of P_ij(SET, SETM)
rule.SET-SIGN.answers: NOT-READ | CONTROL-BROKEN | INSTRUMENT-COULD-NOT-ANSWER (also on a line of the marginal list, for (SET, SETM)) | SIGN-SEEN-BY-ONE (Spm NONZERO) | SIGN-SEEN-BY-PAIRS (Spm Z2 and Ppm NONZERO) | SIGN-SEEN-BY-THE-THREE-ONLY (Spm Z2, and Ppm Z2 with each member zero at both primes, checked before Dpm is read; Dpm NONZERO) | SIGN-NOT-SEEN (Spm, Ppm and Dpm all Z2)
rule.SET-SIGN.expected: SIGN-SEEN-BY-ONE, the session's forecast. No three-walker value seen
rule.SET-SIGN.chance: missing: the research lead rules no chances on this lane
structural.SETTLED: proved in Lean before this stake (section 3), not read by any rule. Under PAIR: the lone walker and the all-apart walkers at every number of them (CrewMeet.crewRule_lone, crewRule_apart); the meeting of one pair whoever else is in the crew (crewMeet_one_pair); at two the rule is A9b-1's pair (crew_two_is_encounter); three on a site is the three pair meetings in any order (crewMeet_three, pairM_comm); the meeting commutes with the reads (crewRule_order); the statistics sector is kept (crew_kind_kept); the generator is relational in Paid5's sense (generator_relational), and with at least as many sites as walkers a relational rule that agrees with PAIR at every placement with at most two on a site is PAIR at every occupancy (generator_fixed_by_pairs). Under SET: the generator is not relational (ThreeAtSite.set_not_relational) and its number at three is no combination of a constant and the pairs' number (AxisSign.setOf_not_blind). The operator by which the rest turn a walker at three squares to one under SET and does not under PAIR, and under SET it is not the operator at two (ThreeAtSite.rest_set_sq, rest_pairs_sq_ne_one, set_rest_changes). On the reversed line PAIR is the same rule with every reader bit's sign turned, and SET at odd occupancy takes the opposite angle (crewRule_neg, crewSet_neg_odd)
not_decided_here: which reading is the walk's rule. Both are computed as written. The rules read how far apart the two are after one beat, who has to be kept to tell them apart, what each leaves in the three readers, and whether the sign of the set's angle shows. Section 12 names what reads the choice after this
session_read: in its report of 2026-12-31 the session read "no" on "does the walk hold a term that no two walkers make?". It is the session's expectation, formed from the line's reverse (AxisSign.setAt_neg), it is not the research lead's, and no rule reads it
questions_for_the_research_lead: QC-WORD, which sense the "yes" of 2026-12-31 has. QA and QB of A9b-1 stand as they were. None blocks this stake's runs: both readings are computed as written
kills: what each missed forecast ends. READINGS-AGREE-ON-THIS-BOX: that one beat on this box tells the readings apart. SEEN-BY-PAIRS, SEEN-BY-THE-THREE-ONLY or NOT-SEEN: that one walker's state is enough to tell them apart here. A-CUT-IS-A-PRODUCT or NOTHING-WRITTEN under a reading: that under it three that meet leave one record across every cut. RECORD-DIFFERS-IN-PAIRS, RECORD-DIFFERS-IN-THE-THREE-ONLY or RECORD-SAME: that one reader bit shows the difference. SIGN-SEEN-BY-PAIRS, SIGN-SEEN-BY-THE-THREE-ONLY or SIGN-NOT-SEEN: that one walker shows the set's sign. None of them ends PAIR or SET
runs: 3, and the second sector's run when section 9 calls for it
varied: run 1 the instrument in staked order (inputs 0 to 19, maps in the order of the line `maps`, pairwise sums left to right); run 2 inputs and maps in reversed order and pairwise sums right to left; run 3 the second instrument, written from the sheet of section 8 alone by an author who is handed nothing else of this stake or of the project and logs what the harness loaded, on the full space of 1,259,712 amplitudes where the primary works on relative places. The Lean leg is gates G1 to G3
rerun: from conformance/unify/a9b_encounter2/: sh run_gates.sh all; node read_rules.mjs GATES_GREEN
cost: one run of the primary is forecast under forty minutes on four cores (about 135 to 180 sparse maps a beat on 46,656 amplitudes, five passes, twenty inputs, eleven maps and the plant maps). A run of the primary that passes one hour returns to the research lead. The second instrument's state is 27 times larger and the hour does not bind it; its run is forecast under three hours on one core, and one that passes six returns to the research lead
```

## 1. The question

A9b-1 froze one meeting rule for two walkers and read it. Its words, "each is read by the other, the other's colour
spin in the reader's place", fix what two walkers at a site do. At three they do not: "the other" is one walker when
two meet, and two walkers when three meet.

This stake asks five things of the beat on the box, each with every answer written beforehand.

1. Do the two readings give different states after one beat, and by how much? (TRIPLE-DIFF)
2. Who has to be kept to tell them apart: one walker, a pair, or all three? (TRIPLE-SEEN)
3. What does each reading leave in the three reader bits together? (READERS-THREE-PAIR, READERS-THREE-SET)
4. Where in the reader bits do the two readings differ: one bit, a pair of bits, or only all three? (RECORD-SEEN)
5. Does the sign of the set's angle show, and to whom? (SET-SIGN)

It does not ask which reading is the walk's (the block's `not_decided_here`).

## 2. The thing studied, and its edges

**The space.** A walker with its reader is (site, spin, reader bit): 108 states. Three walkers with their readers:
`108^3 = 1,259,712` amplitudes `Phi(m_1, m_2, m_3)`. The hops move each walker by its own spin, the meeting depends
on which sites coincide, and a read acts at one site, so all three keep the total box momentum `K = k_1 + k_2 + k_3`
(mod 3). In the sector of total momentum `K` the state is
`Phi(x_1, x_2, x_3) = 27^(-1/2) zeta_3^(K . x_3) phi(r_1, r_2)` with `r_1 = x_1 - x_3`, `r_2 = x_2 - x_3` and `phi`
of norm one, which is `729 x 64 = 46,656` amplitudes. Every input has `K = 0`, where the phase is one. The primary
instrument works on `phi`, for a general `K`; the second works on the full space (section 8).

**The operators.** Spin index `0 = +z`, `1 = -z`; `A = (sigma_x + sigma_y + sigma_z)/sqrt 3`, so `A^2 = 1`.

- The hop of walker `i` on axis `a`, weight `w`: its spin part `+1` along `a` moves `+w` cells along `a`, the part
  `-1` moves `-w`, mod 3. On relative places, walker 1's hop moves `r_1`, walker 2's moves `r_2`, and walker 3's
  moves both `r_1` and `r_2` the other way, its part of sign `b` carrying the phase `zeta_3^(-b w K_a)`.
- The pair factor `F_ij = cos kappa - i sin kappa A_i A_j` and the set's factor
  `G(kappa) = cos kappa - i sin kappa A_1 A_2 A_3`. Each is the exponential it stands for, since
  `(A_i A_j)^2 = (A_1 A_2 A_3)^2 = 1`.
- The meeting under PAIR: `F_12` where `x_1 = x_2`, then `F_13` where `x_1 = x_3`, then `F_23` where `x_2 = x_3`.
  Where all three share a site all three factors act, and their product is `exp(-i kappa (A_1 A_2 + A_1 A_3 + A_2
  A_3))` because they commute (`CrewMeet.pairM_comm`).
- The meeting under SET: `F_ij` where exactly the two walkers `i`, `j` share a site and the third is elsewhere;
  `G(kappa)` where all three share a site.
- The read of walker `i`: `exp(-i theta A_i (x) sigma_x)` on its spin and its own bit.

The order within a hop is: all three hop, the meeting, the three reads. The meeting and the reads commute, so their
order is no choice: for PAIR by `CrewMeet.crewRule_order`; for SET with three on a site by `CrewMeet.reads_spec`, which
holds for `crewSetOn`, and at a pair's site as for PAIR.

**Where the readings agree.** Of the 729 relative places, 650 have all three walkers apart (identity under both),
78 have exactly two together (the same one pair factor under both; `CrewMeet.crewMeet_one_pair`), and 1 has all
three together. The readings differ on that one place only, 64 of the 46,656 basis states (gate G7 counts this).

**The starts.** `Phi_0 = psi_1 psi_2 psi_3` with `psi_i(x, s) = 27^(-1/2) zeta_3^(k_i . x) chi_i(s)`,
`zeta_3 = exp(2 pi i/3)`, and all bits at false. The spinors are `+z = (1,0)`, `-z = (0,1)`, `+x = (1,1)/sqrt 2`,
`+y = (1,i)/sqrt 2`. A product of plane waves puts weight `1/729` on the place where all three share a site, before
the first hop.

**Edges.** One box, `Z_3^3`. One word: all three walkers carry the same word, so no word charge enters (section
12). One beat. Total momentum zero, and the second sector only as section 9 says. Labelled walkers; the statistics
sectors are kept under PAIR (`CrewMeet.crew_kind_kept`), for SET the statement is owed (O-SET-KIND) and C-ALIKE reads
it at the alike inputs, and the sectors are not read apart here. One strength, `kappa = theta = pi/60`: every size
below is a size at that strength on that box, and is not carried to another strength, a larger box or a density. This
is not the engine: A9b-1's frozen stake found no engine tier with a kept reader on two walkers and a meeting, and this
stake adds none. C-TWO ties this instrument to A9b-1's committed rows, whose lone beat A9b-1's G4 tied to the
engine's referee.

### What the stake constructs, and which theorem hypotheses it meets

- `CrewMeet.crewMeet_three` has the hypotheses `C * C = 1` and all three at one site. The stake constructs both:
  `C = A` with `A^2 = 1`, and the 64 basis states at `r_1 = r_2 = 0`.
- `CrewMeet.crewRule_apart` has the hypothesis that no two walkers share a site. The stake constructs it on the
  41,600 basis states with all three apart, and G7 reads the identity there. `CrewMeet.crewMeet_one_pair` has the
  hypothesis that one named pair shares a site and no other pair does; the stake constructs it on the 4,992 basis
  states with exactly two together.
- `CrewMeet.crewSet_neg_odd` has the hypothesis of an odd number of walkers. The stake constructs three.
- `Paid5.relational_unique` has the hypothesis `Relational`, and `CrewMeet.generator_fixed_by_pairs` has three: the
  rule is `Relational`, there are at least as many sites as walkers, and the rule agrees with PAIR at every placement
  with at most two on a site. The stake constructs 27 sites and three walkers, and both readings agree at every such
  placement (G7). PAIR is `Relational` (`CrewMeet.generator_relational`) and SET is not
  (`ThreeAtSite.set_not_relational`). So SET is the case outside that theorem, and the stake constructs it to read
  what the theorem is silent on.
- `ThreeAtSite.rest_set_sq`, `rest_pairs_sq_ne_one` and `set_not_relational` have the hypothesis `C * C = 1`, and the
  last also two different sites; `set_rest_changes` has `C * C = 1` and `C` not the identity. The stake constructs
  `C = A`, which is the file's `colour`, on 27 sites.
- `Encounter.pair_free_is_lone` is the two-walker statement that with no meeting a product start stays a product.
  Its three-walker form is not proved (O-FREE3, section 3); C-FREE reads it.

## 3. The Lean leg: what is proved, what is owed

Proved, on this branch, with `lake build CIRISHolon` passing and `lake env lean Audit/AxiomAudit.lean` admitting
12,927 declarations on `propext`, `Classical.choice` and `Quot.sound` only (checked at 91b1bb8c):

| statement | file | what it says |
|---|---|---|
| `crewRule_lone`, `crewRule_apart` | CrewMeet | under PAIR: a walker alone is read by its own bit and nothing else; where no two walkers share a site, each is read by its own bit and nothing else |
| `crewMeet_one_pair` | CrewMeet | under PAIR: where one pair shares a site and no other pair does, the meeting is that pair's, whoever else is in the crew |
| `crew_two_is_encounter` | CrewMeet | at two the rule is A9b-1's pair, the record's `torusEncounter` |
| `crewMeet_three`, `pairM_comm`, `pairs_prod` | CrewMeet | three on a site under PAIR: the three pair meetings, in any order |
| `crewRule_order`, `reads_spec` | CrewMeet | the meeting and the reads commute: the first under PAIR, the second for any meeting that is a number of the walkers' values on the line, `crewSetOn` included |
| `generator_pairs`, `generator_relational`, `generator_fixed_by_pairs` | CrewMeet | PAIR's generator is `Paid5.encounter` and is relational; with at least as many sites as walkers, a relational rule that agrees with PAIR at every placement with at most two on a site is PAIR at every occupancy |
| `crew_gauge`, `crew_commutes`, `crew_kind_kept`, `crewRule_alike` | CrewMeet | under PAIR: gauge, Gauss, the statistics sector and the walkers' likeness are kept |
| `crewRule_neg`, `crewSet_form`, `crewSet_neg_odd`, `crewSet_neg_even` | CrewMeet | the line reversed: PAIR the same with the bits' signs turned; SET the opposite angle at odd occupancy, the same at even |
| `setAt_neg`, `setAt_reversed_ne`, `blind_is_count_and_pairs`, `setOf_not_blind` | AxisSign | at three, SET takes the line's sign and is no function of the count and the pairs |
| `setGen_rest`, `rest_set_sq`, `pairGen_rest`, `rest_pairs_sq`, `rest_pairs_sq_ne_one`, `rest_pairs_cube` | ThreeAtSite | the operator by which the rest turn walker 1 with three on a site: under SET it is `A_2 A_3`, and it squares to one; under PAIR it is `A_2 + A_3`, it does not, and its cube is four times itself (draft 1's O-ONE-BIT) |
| `pairGen_rest`, `set_rest_changes` | ThreeAtSite | what walker 2 is to walker 1 when a third arrives: under PAIR still `A_2`; under SET `A_2 A_3`, which is not `A_2` (draft 1's O-KEPT) |
| `set_not_relational`, `colour_set_not_relational` | ThreeAtSite | SET's generator on three walkers is not `Paid5.Relational`, where there are two different sites (draft 1's O-NOT-REL) |
| `reader_bit_in_mode`, `beat_hop_leaves_site` | ReaderBit | for one two-walker state at `pi/60`, the read keeps the sign kind and keeps the cap that counts the bit, and breaks the cap that leaves the bit out; every hop of the beat moves a walker off its site |

Owed. Each ends proved as stated, proved with an added hypothesis, refuted, or not decided, and is written to
`conformance/unify/a9b_encounter2/DECIDED.md` before G1 runs. None gates a rule: the certificate decides. O-FREE3
refuted at one of the twenty inputs while C-FREE holds makes every rule read INSTRUMENT-COULD-NOT-ANSWER. The others
speak of no certificate value and touch no rule.

| name | statement | what a refutation looks like |
|---|---|---|
| O-LONE | over the fifteen hops the rule at one walker is `Encounter.loneBeat theta` | a start on which the two differ |
| O-PAIR | over the fifteen hops the rule at two walkers is `Encounter.pairBeat theta kappa` | the same |
| O-FREE3 | with no meeting, a product start of three stays the product of the three lone outputs | a product start with some `W_i` not zero; C-FREE reads this |
| O-SET-KIND | SET's meeting commutes with every exchange of the walkers, so a state of an exchange kind stays of its kind under it | a state of a kind that SET's meeting takes out of that kind; C-ALIKE reads the exchanges of alike walkers |
| O-GRADED | the space of zero, one, two and three walkers as one type, with the rule on it restricting to the rows above | a restriction that fails |

**Which leg decides.** The certificate of section 6. The Lean statements say what the operators are; the run says
what one beat of them does to the twenty starts.

## 4. The meeting at three: two readings, neither taken as the rule

A9b-1's frozen stake names both in its section 12, and says they agree exactly at two. The words are its own.

- **PAIR**: "every pair at a site read by the other". Each walker is read by each other walker as a reader of its
  own. The generator at `n` on a site is the sum over pairs, `(M^2 - n)/2` with `M` the sum of the colour spins.
- **SET**: "each occupant read by the rest as one reader". The reader of walker 1 is the product `A_2 A_3`, one
  two-valued thing. The generator at `n` on a site is the product of all the colour spins, the parity of the count
  of walkers with colour spin `-1`.

How each reading sits with four lines of the record. The algebra in each row is proved in Lean (section 3). That a
line written for the read, or for two walkers, binds the meeting at three is the session's reading and
is on no record.

| the record's line | PAIR | SET |
|---|---|---|
| "one relational rule at every occupancy" (`GANTT.md:134`); `Paid5.Relational` | keeps it (`generator_relational`) | is outside it (`set_not_relational`); it is a term of the shape `triple_invisible` leaves open |
| the rule on the reversed line is the same rule with the reader bits' signs turned (`crewRule_neg`) | keeps it | takes the opposite angle at three (`crewSet_neg_odd`) |
| "It is one reader" (CLAUDE.md, the forced reader), read at a meeting as: the rest turn a walker as one two-valued reader, by one angle | does not: the rest's operator `A_2 + A_3` takes the values 2, 0, -2 (`rest_pairs_cube`, `rest_pairs_sq_ne_one`) | keeps it: `A_2 A_3` takes the values 1, -1 (`rest_set_sq`) |
| "kept across the beat", read at a meeting as: what one walker is to another does not change when a third arrives | keeps it: `A_2` at two and at three (`pairGen_rest`) | does not: `A_2` at two, `A_2 A_3` at three (`set_rest_changes`) |

Each reading keeps some of these lines and breaks others. The rows are the session's choice, they are not a count,
and no answer uses them. The record does not say which of these lines the meeting at three has to keep, so this
stake computes both readings, and the choice between them is not an answer of it.

**The research lead's words.** The block's `qc` line quotes them whole. The report they answer said "QC is now one
yes or no: does the walk hold a term that no two walkers make?", with no as PAIR and yes as SET, and ended by
asking for a ruling of "QC as the pairs' reading with the set's reading read against it". A yes to the first is
SET; a yes to the second is PAIR. The stake records the words and asks (QC-WORD). No rule depends on the answer.

## 5. The controls, each with the outcome that counts as it failing

Each control is a value that any correct instrument gives as zero, whichever reading is the walk's. A control value is
the quantity named, except for C-TWO's 17 ties, where it is the pair (the residue of `J2_12` minus the committed
residue, at each prime; the double minus the committed double). A control FAILS when any of its residues is nonzero,
or any of its doubles is at or above its bar in absolute value: `eps_3`, and `eps_3 + eps_P = 330,000 u = 3.6637e-11`
for the 17 ties. One control failing says the instrument is wrong, so every rule then reads CONTROL-BROKEN.

- **C-FREE.** Under FREE the three walkers never meet, so each walker with its reader stays pure and the three
  bits' record is a product: `W_1 = W_2 = W_3 = 0` and `K = 0` at every input. 80 values. It fails if a hop or a
  read of one walker touches another.
- **C-TWO.** Under TWO12, TWO13 and TWO23 the walker outside the named pair never meets: its `W = 0` at every
  input, 60 values. And at inputs 0 to 16 the first two walkers are A9b-1's pair inputs 0 to 16, so under TWO12
  `J2_12` is A9b-1's `pair,<i>,RULE,J2`: its residues at both primes equal the committed ones
  (`conformance/unify/a9b_encounter/run1/cert.csv` at 40c516bd), and its double is the committed double within the
  tie's bar: 17 ties. 77 values. It fails if the third walker's presence changes what two do,
  or if this instrument's hops, reads or pair factor are not A9b-1's.
- **C-ORDER.** `D(PAIR, ORDB) = D(PAIR, ORDC) = 0` at every input. 40 values. It fails if the three pair factors
  do not commute as this instrument applies them.
- **C-REVERSE.** `D(PAIR, REVP) = 0` and `D(SETM, REVS) = 0` at every input. 40 values. It fails if the reversed
  line is not the same rule with the bits' signs turned (`CrewMeet.crewRule_neg`), or if SET on the reversed line
  is not SET at the opposite angle (`crewSet_neg_odd`).
- **C-ALIKE.** Two walkers start alike when they have the same `k` and the same spinor: walkers 1 and 2 at inputs 0,
  5, 10, 15, 17, 19; walkers 2 and 3 at inputs 0, 4, 10, 14, 19; walkers 1 and 3 at inputs 0, 1, 10, 11, 19.
  Exchanging two alike walkers, with their readers, leaves the state after the beat unchanged:
  `T(X, tau) = 0` for X in PAIR, SET. 16 exchanges, 32 values. It fails if the instrument treats a walker
  differently by its label; walker 3 is the one the relative places are measured from.

The count of control values is `80 + 77 + 40 + 40 + 32 = 269`. On the second sector (section 9) the alike walkers are
1 and 2 at inputs 0, 5, 10, 15, 17, 19; 2 and 3 at 8, 12; 1 and 3 at 2, 3: 10 exchanges, 20 values, and the count is
`80 + 77 + 40 + 40 + 20 = 257`. C-TWO's ties are the same there, because under TWO12 walker 3 is a factor of its own.

## 6. The certificate and the bars (derived here)

**Exact leg.** Every entry of every operator and start lies in `Q(zeta_120)`, as in A9b-1's section 6: `i =
zeta^30`, `zeta_3 = zeta^40`, `sqrt 3 = zeta^10 + zeta^-10`, `sqrt 2 = zeta^15 + zeta^-15`, `cos(pi/60) = (zeta +
zeta^-1)/2`, `sin(pi/60) = (zeta - zeta^-1)/(2 zeta^30)`, and `1/27` for the start on relative places. The
instrument maps `zeta_120` to `g = h^((p-1)/120)` in `F_p`, `h` the least primitive root, at A9b-1's two primes
33,554,641 and 33,554,761, with one pass at `g` and one at `g^-1` for the conjugate. Every quantity of the block is
a real element of the field, so its residue at each prime is one number, and a nonzero residue proves the quantity
is not zero. Residues are held below `p` in doubles and reduced after every multiply-add of at most four terms
(`4 p^2 < 2^53`). The set's factor has eight entries a row, and `8 p^2 > 2^53`, so it is applied as three maps: `A`
on walker 3's spin, `A (x) A` on walkers 1 and 2, then the sum `cos kappa v - i sin kappa u`. The residue leg gives
every class, so G8 ties it to the float leg entry by entry, through the exact element of the field each entry is.

**Lines that cannot happen.** A partial trace of two equal states gives equal states. So for one pair of maps (X, Y)
at one input, a line of the **marginal list** with its left side NONZERO and its right side Z2 is impossible: `R1_i`
to `R2_ij`; `R2_ij` to `R3`; `R3` to `D`; `R1_i` to `S_i`; `R2_ij` to `P_ij`; `S_i` to `P_ij`; `P_ij` to `D`, `i` one
of the two walkers of `ij`. TRIPLE-SEEN and RECORD-SEEN read all of it for (PAIR, SET), 25 lines an input; SET-SIGN
reads `S_i` to `P_ij` and `P_ij` to `D` for (SET, SETM), 9 lines an input. The **record list**, for one map at one
input: `K` Z2 with a `B_k` NONZERO is impossible, because a full product is a product across each cut; `K` NONZERO
with two or more `B_k` Z2 is impossible, because `B_1 = 0` gives `rho_R = rho_R1 (x) rho_R2R3`, and `B_2 = 0` traced
over bit 1 gives `rho_R2R3 = rho_R2 (x) rho_R3`. With these lines excluded every input is in exactly one of three
classes: all three `B_k` NONZERO; `K` NONZERO with exactly one `B_k` Z2; `K` Z2. So exactly one substantive answer of
the READERS-THREE rules holds.

**Two identities the instrument uses**, each exact:

- `D(X,Y) = <X|X>^2 + <Y|Y>^2 - 2 |<X|Y>|^2`, by expanding the square.
- `P_ij(X,Y) = ||M_XX||^2 + ||M_YY||^2 - 2 ||M_XY||^2`, where `M_XY(c, c') = sum over the states a, b of walkers
  i and j of Phi_X(a, b, c) conj Phi_Y(a, b, c')` and `c`, `c'` are states of the third walker. It holds because
  `Tr(rho_ij^X rho_ij^Y) = ||M_XY||^2`. Gate G9 checks it against the direct sum on a small case.

**Float leg.** `u = 2^-53`. The numerical rules are A9b-1's N1 to N4: N1 every sum of more than four terms is a
pairwise sum; N2 each hop, read and factor is applied as its own sparse map of at most four nonzero entries a row,
and the set's factor as the three maps above; N3 reduced states are formed from the amplitudes, never from a
stored density matrix of the whole; N4 `zeta_3^m` from the integer `m`, and `cos`, `sin` called only at `pi/60` and
`0`, the sine at `-kappa` being the negated sine at `kappa`.

| step | bound | from |
|---|---|---|
| one sparse map of at most four entries a row with `|| |M| ||_2 <= 3` | 40 u, in the 2-norm of a unit state | A9b-1 section 6: 25.5 u the multiply-add, 12 u the entries |
| the new maps meet that hypothesis | `|| |F_ij| ||_2 <= 1.101`; `|| |A| ||_2 = 1.394`; `|| |A (x) A| ||_2 = 1.943`; the sum step, two terms, 1.06 | the entries of `A` have moduli `1/sqrt 3` and `sqrt(2/3)`; `cos kappa + 1.943 sin kappa = 1.1003` |
| one entry of a map, float leg against its exact value | `8 u` in modulus | the largest is `A (x) A`'s: each entry of `A` within `1.7 u` (one rounded root, one reciprocal, one product), one complex product of two moduli at most `0.817`, `4.2 u` in all; `cos` and `sin` at `pi/60` within `1.1 u` and `0.2 u` |
| a start | 32 u | three factors `27^(-1/2) zeta_3^m chi` at 8 u each (A9b-1), two complex products at 2.83 u; the primary's `1/27` form is under it |
| maps a beat | at most 180 | SET and REVS: fifteen hops of 3 hops, 3 pair factors, the set's factor as 3 maps, 3 reads. PAIR: 135 |
| a state after the beat | `delta_3 = 180 x 40 u + 32 u = 7232 u = 8.03e-13` | the rows above |
| a reduced matrix formed from two states, Frobenius norm | `2 delta_3 + 60 u` | `|| Tr_B(psi phi^dagger) ||_F <= ||psi|| ||phi||`; each entry a pairwise sum of at most 1,259,712 products, `(21 + 3) u` of a matrix of norm at most 1, taken as 60 u |
| `HS2` of `X` with `||X||_F <= 2` | moves by at most `4 ||Delta X||_F + 64 u` | `2 ||X|| ||Delta X||`, and the sum of at most 11,664 squares, `(14 + 2) x 4 u` |
| `D`, `S_i`, `P_ij`, `R1`, `R2`, `R3` | `||Delta X|| <= 4 delta_3 + 120 u`; at most `16 delta_3 + 544 u = 116,256 u` | two reduced matrices; for `D` and `P_ij` the same count through their identities |
| `W_i` | at most `4 delta_3 + 136 u = 29,064 u` | one reduced matrix of norm at most 1 |
| `J2_ij`, `B_k` | `||Delta X|| <= 6 delta_3 + 188 u`; at most `24 delta_3 + 816 u = 174,384 u` | a reduced matrix and a product of two |
| `K` | `||Delta X|| <= 8 delta_3 + 256 u`; at most `32 delta_3 + 1088 u = 232,512 u` | a reduced matrix and a product of three |
| **the bar** | `eps_3 = 240,000 u = 2.6645e-11`, for every three-walker quantity | the largest row, rounded up |

The second instrument follows the same four rules on the full space, so it is within `eps_3` of the exact value
too, and the two instruments differ by at most `2 eps_3 = 5.329e-11`. A9b-1's bar for its pair rows is
`eps_P = 90,000 u = 9.992e-12`.

**Sizes.** A NONZERO quantity is reported with its double and the interval `[double - eps_3, double + eps_3]`. No
exact value beyond the residues is owed by this stake.

## 7. Gates, each with its planted fault

A gate is red when its count is wrong, a comparison fails, the list it compares is empty, or one of its plants is not
convicted. Every plant names the sector it is nonzero in. Plant P-EMPTY is run on each of G4 to G10: the function that
gives the gate's verdict is called once with an empty list and must return red, 7 of 7; the plant is nonzero in the
count.

- **G1 LEAN-BUILD.** From `lean/`: `lake build CIRISHolon` exits 0 and `lake env lean Audit/AxiomAudit.lean` exits
  0 with its count line at 12,927 declarations or more; 0 errors, 0 `sorry` warnings. Plant P-G1: a scratch copy
  of `CrewMeet.lean` with the proof of `crewMeet_three` replaced by `sorry` gives 1 `sorry` warning or more. The
  plant is nonzero in the statement `crewMeet_three` and nowhere else.
- **G2 AXIOM.** `#print axioms` on the 45 pinned theorems of `CrewMeet.lean` (27) and `ThreeAtSite.lean` (18), and on
  every statement `DECIDED.md` lists as proved after this text, names `propext`, `Classical.choice` and `Quot.sound`
  only: all of them, 45 or more. Plant P-G2: the same scratch copy prints `sorryAx` for `crewMeet_three`, 1 of 1. The
  plant is nonzero in that one declaration's axioms.
- **G3 LEAN-PLANTS.** The 16 planted false forms recorded in the four files (7 in `CrewMeet.lean`, 3 in
  `ThreeAtSite.lean`, 3 in `AxisSign.lean`, 3 in `ReaderBit.lean`), each taken out of its comment on a scratch copy,
  are refused by an error: 16 of 16. Each planted form is its own plant, nonzero in the one statement it falsifies.
- **G4 RELABEL.** At inputs 16 and 18, for X in PAIR, SET, and for the relabellings (1 2) and (1 2 3): the beat of
  the relabelled input is the relabelled state, `D = 0`, EXACT at both primes: 8 of 8. Under (1 2 3) the walker in slot
  1 moves to slot 2, 2 to 3 and 3 to 1, in the input and in the state alike. Plant P-RELABEL: walker 3's hop moving the
  relative places the wrong way. It is convicted when all 4 comparisons at (1 2 3) fail. The 4 at (1 2) are blind to
  it, because the wrong hop treats walkers 1 and 2 alike. The plant is nonzero in the states at inputs 16 and 18
  relabelled by (1 2 3).
- **G5 SECOND INSTRUMENT.** The sheet's 940 rows, count asserted; every row within `2 eps_3 = 5.329e-11` of the
  second instrument's; every row the primary classes NONZERO with its double above `3 eps_3` in absolute value is above
  `eps_3` in the second; every row the primary classes Z2 is below `3 eps_3` in the second, in absolute value. Plant
  P-SI: the rows `D,16,PAIR,SET` and `W,0,FREE,1` of the second's file offset by `20 eps_3`, each reported as a
  difference, 2 of 2. The plant is nonzero in those two rows.
- **G6 CONTROLS.** The count of control values is 269, asserted, and each plant is convicted, 7 of 7. Each plant is
  run at every input its control reads and is convicted when its control FAILS at one input or more; the inputs that
  convict are printed. P-SWAP3 (for C-FREE): FREE with the spins of walkers 1 and 2 exchanged where they share a site;
  nonzero in the shared sites of walkers 1 and 2 at inputs where their spins differ. P-TWO (C-TWO): TWO12 with `F_13`
  also applied; nonzero in the places where walkers 1 and 3 share a site. P-TIE (C-TWO, inputs 0 to 16): TWO12 with
  its pair factor at `2 kappa`; nonzero in the places where walkers 1 and 2 share a site. P-ORDER (C-ORDER): ORDB with
  walker 3's hop taken after the factor (2,3); nonzero in the places where walkers 2 and 3 share a site before or
  after that hop. P-REV (C-REVERSE): REVP without the bits' signs turned, against PAIR; nonzero in every amplitude
  with an odd number of bits at true. P-REVS (C-REVERSE): REVS without the bits' signs turned, against SETM; nonzero in
  the same amplitudes. P-ALIKE (C-ALIKE, input 1): the exchange of walkers 1 and 2 where they start with different
  spinors; nonzero in that input.
- **G7 THE MEETING STEP.** Each comparison is of one basis state's whole image, made in all four passes (two primes,
  two embeddings), EXACT, and counted once. (a) On the 41,600 basis states with all three apart, the meeting step of
  PAIR, and of SET, followed by the three reads equals the three reads alone: 83,200 comparisons, 0 differing. (b) On
  the 4,992 basis states with exactly two together, PAIR's meeting step equals the one pair factor, and SET's equals
  it: 9,984 comparisons, 0 differing. (c) On the 64 basis states with all three together, PAIR's meeting step equals
  the 8 x 8 matrix `(c - i s A_1 A_2)(c - i s A_1 A_3)(c - i s A_2 A_3)`, SET's equals `c - i s A (x) A (x) A` and
  SETM's `c + i s A (x) A (x) A`, `c = cos kappa`, `s = sin kappa`, each matrix formed entry by entry from `A` by code
  apart from the code that applies the maps: 192 comparisons, 0 differing. 93,376 in all. Plant P-CROSS3: `F_12`
  applied also where the sites of walkers 1 and 2 differ along one axis only; nonzero in those apart states. Plant
  P-TRIPLE: SET with `G(kappa)` in place of the pair factor where exactly two are together; nonzero in those 4,992
  states. Plant P-SET2: the set's factor at `2 kappa`; nonzero in the 64 states.
- **G8 WORK and LEGS.** (a) `U U^dagger = 1` by residues, every row, for the 42 operators the maps use: 18 hops, 6
  reads (`A` and `-A`), 3 pair factors at `kappa` and 3 at `kappa = 0`, 3 pair factors held to exactly two, the set's
  factor at `kappa` and at `-kappa`, and on the reversed line 3 pair factors, 3 held to exactly two and 1 set factor:
  42 of 42. Plant P-NONUNI: walker 1's hop on axis 0 with the box's wrap dropped in its part of spin `-1` (the place
  `r + 1` past the edge read at the edge), so that two rows read one place; nonzero in the rows with walker 1's
  relative place at 1 or 2 on that axis. (b) Every entry of the sparse maps by which the 42 operators are applied, held
  as an exact element of `Q(zeta_120)`: its value at `zeta_120 = exp(2 pi i/120)`, formed in integers to 100 digits,
  is the float leg's entry within `8 u` in modulus, and its residues at `g` and `g^-1` at both primes are the residue
  leg's entries, EXACT; the count is printed and is 1,959,552 (`42 x 46,656` rows) or more. Plant P-LEG: the float
  leg's `cos kappa` raised by `32 u`; nonzero in the diagonal entries of the reads and the factors. Every gate prints
  its count.
- **G9 THE RULES' OWN CODE.** (a) On one pair of vectors of dimensions `3 x 4 x 5`, off the staked point and not
  normalised, the direct `HS2` of the pair matrices' difference equals the identity of section 6, EXACT, for the 3
  choices of pair: 3 of 3. The entries are `a + b i` with `a`, then `b`, the next two terms of `floor(x_m / 65536) mod 7
  - 3`, `x_(m+1) = (1103515245 x_m + 12345) mod 2^31`, `x_0 = 20270101`, from `x_1` on, the first vector whole and then
  the second, last index fastest. Plant P-IDENT: the identity with `||M_XY||^2` replaced by `|tr M_XY|^2`; nonzero in
  the vectors where the two differ, and the fixed vectors are checked to give that for all 3 pairs. (b) Plant P-PAIREQ,
  the closure4 lesson: the comparison (PAIR, TWO12) put through TRIPLE-SEEN's test of `P`. Its `P` must be NONZERO, so
  the test refuses pair equality: 1 of 1. The plant is nonzero in the places where walker 3 shares a site with another.
  (c) Synthetic states of the three reader bits on input 0's starting places and spins, put through the code that forms
  the quantities and the code that gives the answers. `(|000>, |100>)` must give SEEN-BY-ONE;
  `(|000> +- |110>)/sqrt 2` SEEN-BY-PAIRS; `(|000> +- |111>)/sqrt 2` SEEN-BY-THE-THREE-ONLY; `(|000>, |000>)` NOT-SEEN;
  the same four must give RECORD-SEEN's and SET-SIGN's answers of the same kinds, 12 answers. The first and the last
  must give READINGS-DIFFER and READINGS-AGREE-ON-THIS-BOX, 2 answers. Under each of the two READERS-THREE rules
  `(|000> + |111>)/sqrt 2` must give JOINED-ACROSS-EVERY-CUT, `(|000> + |110>)/sqrt 2` A-CUT-IS-A-PRODUCT and `|000>`
  NOTHING-WRITTEN, 6 answers. (d) On the synthetic certificate that gives a rule its first substantive answer: a red
  gate must give NOT-READ, one failed control CONTROL-BROKEN, one member made undecided INSTRUMENT-COULD-NOT-ANSWER
  (18 answers), and one impossible line INSTRUMENT-COULD-NOT-ANSWER for the five rules that read a list (5 answers). 43
  answers in all. Each case of (c) and (d) is its own plant, nonzero in the member it alters.
- **G10 RUN AGAINST RUN.** Runs 1 and 2 give identical residues on the certificate's 940 rows, EXACT, and doubles
  within `2 eps_3` of each other: 940 of 940. Plant P-RUN: a copy of run 2's certificate with the residue of
  `D,16,PAIR,SET` at the first prime raised by 1; nonzero in that row, 1 of 1.

## 8. The second instrument's sheet

The bullets below are everything the second instrument's author receives. The copy handed over starts at the line
"- The box" and is filed at `conformance/unify/a9b_encounter2/SECOND_SPEC.md` at the freeze. They give no value, no
rule for reading the numbers, no bar and no expectation.

- The box `Z_3^3`, periodic; sites `x = (x0, x1, x2)`, each in `{0, 1, 2}`. Spin index `0 = +z`, `1 = -z`; the Pauli
  matrices `sigma_x = [[0,1],[1,0]]`, `sigma_y = [[0,-i],[i,0]]`, `sigma_z = [[1,0],[0,-1]]`;
  `A = (sigma_x + sigma_y + sigma_z)/sqrt 3`. A walker with its reader is (site, spin, reader bit), reader bit `0`
  or `1`, `sigma_x` on the bit exchanging them. Three walkers with their readers, numbered 1, 2, 3:
  1,259,712 amplitudes.
- The fifteen hops, (axis, weight), in time order, hop 1 first: `(0,1) (1,1) (2,2) (1,1) (0,1) (1,1) (2,1) (0,2)
  (2,1) (1,1) (2,1) (0,1) (1,2) (0,1) (2,1)`. The hop of one walker on axis `a`, weight `w`: its spin part with
  spin `+1` along `a` (the `+1` eigenvector of `sigma_a`) moves `+w` cells along `a`, the part with `-1` moves
  `-w`, mod 3; its reader bit and the other walkers are untouched.
- The read of walker `i`: `exp(-i theta A (x) sigma_x)` on its spin and its own reader bit, `theta = pi/60`.
- The beat: all bits `0` before hop 1; for `t = 1, ..., 15`: all three walkers take hop `t`, then the meeting,
  then each walker's read; after hop 15 nothing is traced. `kappa = pi/60`.
- The factors: `F_ij = exp(-i kappa A_i A_j)` on the spins of walkers `i` and `j`; `G(k) = exp(-i k A_1 A_2 A_3)`
  on the three spins.
- The maps, by their meeting. PAIR: `F_12` where walkers 1 and 2 are at one site, then `F_13` where 1 and 3 are,
  then `F_23` where 2 and 3 are (where all three are at one site, all three factors). SET: where exactly two
  walkers `i`, `j` are at one site and the third is elsewhere, `F_ij`; where all three are at one site, `G(kappa)`;
  elsewhere nothing. SETM: as SET with `G(-kappa)`. FREE: as PAIR with `kappa = 0` in the three factors. TWO12: only
  `F_12` where walkers 1 and 2 are at one site (also where all three are); TWO13 and TWO23 the same for their pairs.
  ORDB: as PAIR with the factors in the order `F_23`, `F_13`, `F_12`. ORDC: as PAIR in the order `F_13`, `F_23`,
  `F_12`. REVP: as PAIR with `-A` in place of `A` in every read and every factor, and after hop 15's reads every
  amplitude multiplied by `(-1)^(b_1 + b_2 + b_3)`, `b_i` the reader bits. REVS: the same made from SET.
- The starts: `Phi_0 = psi_1 psi_2 psi_3` with all bits `0`, `psi(x, s) = 27^(-1/2) zeta_3^((k . x) mod 3) chi(s)`,
  `zeta_3 = exp(2 pi i/3)`, `k` an integer triple; the spinors `+z = (1, 0)`, `-z = (0, 1)`, `+x = (1, 1)/sqrt 2`,
  `+y = (1, i)/sqrt 2`. The twenty inputs (walker 1's `k`, spinor; walker 2's; walker 3's), `e = (1,0,0)`,
  `2e = (2,0,0)`, `0 = (0,0,0)`:
  0 `(0,+z; 0,+z; 0,+z)`, 1 `(0,+z; 0,-z; 0,+z)`, 2 `(0,+z; e,+z; 2e,+z)`, 3 `(0,+z; e,-z; 2e,+z)`,
  4 `(0,-z; 0,+z; 0,+z)`, 5 `(0,-z; 0,-z; 0,+z)`, 6 `(0,-z; e,+z; 2e,+z)`, 7 `(0,-z; e,-z; 2e,+z)`,
  8 `(e,+z; 0,+z; 2e,+z)`, 9 `(e,+z; 0,-z; 2e,+z)`, 10 `(e,+z; e,+z; e,+z)`, 11 `(e,+z; e,-z; e,+z)`,
  12 `(e,-z; 0,+z; 2e,+z)`, 13 `(e,-z; 0,-z; 2e,+z)`, 14 `(e,-z; e,+z; e,+z)`, 15 `(e,-z; e,-z; e,+z)`,
  16 `((1,1,2),+x; (1,2,2),+y; (1,0,2),-z)`, 17 `(0,+z; 0,+z; 0,-z)`, 18 `(e,+x; e,+y; e,-z)`,
  19 `((1,1,1),+z; (1,1,1),+z; (1,1,1),+z)`.
- The quantities, for maps X, Y at one input, `Phi_X` the state after the beat, `HS2(Z) = sum |Z_ab|^2`.
  `D(X,Y) = <Phi_X|Phi_X>^2 + <Phi_Y|Phi_Y>^2 - 2 |<Phi_X|Phi_Y>|^2`. `rho_i^X` the partial trace of
  `|Phi_X><Phi_X|` over the two walkers other than `i`, with their readers (108 x 108);
  `S_i(X,Y) = HS2(rho_i^X - rho_i^Y)`; `W_i(X) = 1 - HS2(rho_i^X)`. For the pair `i < j` with `k` the third walker:
  `M_XY(c, c') = sum over the states a of walker i and b of walker j of Phi_X(.., c) conj(Phi_Y(.., c'))`, `c`,
  `c'` states of walker `k` with its reader, and `P_ij(X,Y) = HS2(M_XX) + HS2(M_YY) - 2 HS2(M_XY)`. `rho_R^X` the
  partial trace over all three walkers' sites and spins (8 x 8 on the three reader bits), `rho_RiRj` and `rho_Ri`
  its marginals; `R3(X,Y) = HS2(rho_R^X - rho_R^Y)`, `R2_ij(X,Y) = HS2(rho_RiRj^X - rho_RiRj^Y)`,
  `R1_i(X,Y) = HS2(rho_Ri^X - rho_Ri^Y)`; `K(X) = HS2(rho_R - rho_R1 (x) rho_R2 (x) rho_R3)`;
  `B_k(X) = HS2(rho_R - rho_RiRj (x) rho_Rk)` with each factor on its own bits; `J2_12(X) = HS2(rho_R1R2 - rho_R1
  (x) rho_R2)`. For a relabelling `tau` of the walkers, `tau Phi` is `Phi` with the walkers' states, readers
  included, exchanged.
- The numerical rules, all four kept: complex binary64, round to nearest; N1 every sum of more than four terms a
  pairwise sum (recursive halving); N2 each hop, read and factor applied as its own sparse map of at most four
  nonzero entries a row, no product of operators formed in advance, and `G(k)` applied as three maps: `A` on
  walker 3's spin, then `A (x) A` on the spins of walkers 1 and 2, then `cos k` times the vector before the first
  of the three minus `i sin k` times the result; N3 every reduced matrix formed from the amplitudes; N4 every phase
  `zeta_3^m` taken from the integer `m` mod 3 (`1`, `-1/2 +- i sqrt(3)/2`), and `cos`, `sin` called only at `pi/60`
  and `0`, the sine at `-kappa` taken as the negated sine at `kappa`.
- The formats, one row per line, values `%.17e`, `<n>` the input in `0..19`, walkers `1`, `2`, `3`, pairs `12`,
  `13`, `23`. For (X,Y) in {(PAIR,SET), (SET,SETM)}: `D,<n>,<X>,<Y>,<value>`; `S,<n>,<X>,<Y>,<i>,<value>`;
  `P,<n>,<X>,<Y>,<ij>,<value>` (280 rows). For (PAIR,SET): `R1,<n>,<i>,<value>`; `R2,<n>,<ij>,<value>`;
  `R3,<n>,<value>` (140 rows). For X in {PAIR, SET}: `K,<n>,<X>,<value>`; `B,<n>,<X>,<k>,<value>` (160 rows).
  `W,<n>,FREE,<i>,<value>`; `K,<n>,FREE,<value>`; `W,<n>,TWO12,3,<value>`; `W,<n>,TWO13,2,<value>`;
  `W,<n>,TWO23,1,<value>`; `J2,<n>,TWO12,<value>` (160 rows). `D,<n>,PAIR,ORDB,<value>`; `D,<n>,PAIR,ORDC,<value>`;
  `D,<n>,PAIR,REVP,<value>`; `D,<n>,SETM,REVS,<value>` (80 rows). `T,<n>,<X>,<tau>,<value>`, the value `D` between
  `Phi_X` and `tau Phi_X`, for X in {PAIR, SET} and `tau` in {12, 13, 23}, the two walkers exchanged (120 rows). 940
  rows in all.
- Delivery: one program, in any language, that takes the path of an input list and the path of the file it writes. The
  input list is a text file with one input a line, `<n>,<k1>,<s1>,<k2>,<s2>,<k3>,<s3>`, each `k` its three digits and
  each `s` one of `+z`, `-z`, `+x`, `+y`; input 3 is `3,000,+z,100,-z,200,+z`. The author writes the list for the
  twenty inputs above, and the program runs on any list of that form. The file of rows has no header, its rows stand
  in any order, and they are matched by their keys. With the program: the input list, the file of rows, and a short
  README (how to run it, the language and version, the machine, the run time, and every place where this sheet left a
  choice and what was chosen).

## 9. Runs, surprises, cost

Three runs (the block's `varied`). The gates run first; a red gate means no rule is read. A surprise is any of: a
control failing; a line that cannot happen (section 6); an undecided member; a forecast of the block's `expected`
lines not met. Each is recorded in the results with its evidence, and none changes an answer. Each answer is reported
with the number of inputs at which it holds. Long jobs run under `nice -n 19`, one at a time.

**An answer that rests on a zero.** These are READINGS-AGREE-ON-THIS-BOX, SEEN-BY-PAIRS, SEEN-BY-THE-THREE-ONLY,
NOT-SEEN, A-CUT-IS-A-PRODUCT, NOTHING-WRITTEN, RECORD-DIFFERS-IN-PAIRS, RECORD-DIFFERS-IN-THE-THREE-ONLY, RECORD-SAME,
SIGN-SEEN-BY-PAIRS, SIGN-SEEN-BY-THE-THREE-ONLY and SIGN-NOT-SEEN. Each is run again on the second sector before it is
reported. The sector is fixed here: total momentum `(1,0,0)`, the same twenty inputs with walker 3's `k` raised by
`(1,0,0)` mod 3. That run goes through the same gates G4 to G10, with the count of controls at 257 (section 5). If
the rule gives the same answer there, it is reported as it fired, with both sectors named. If it gives another, the
answer on the zero sector stands as fired and is reported as "in the zero sector only", with the second sector's
answer beside it. If a gate is red or a control fails there, the answer is reported with the second sector not read.
No other sector, input or strength is added to this stake after a value is seen.

## 10. Seen when this was written

- A9b-1's committed rows and answers (`A9B_ENCOUNTER1_RESULTS.md` at 40c516bd), which C-TWO ties to.
- The Lean statements of section 3 and their proofs.
- Nothing of three walkers on the box under either reading: no state, no quantity of the block, no size. The
  forecasts in the block's `expected` lines are formed from the operators' form alone, and are draft 1's, unchanged.
- The review of draft 1. Its checks of the model were made at strength 0.3 on random spinors and other momenta, with
  nothing at `pi/60` and none of the twenty inputs: the identities of section 5 hold there, and a set's factor at the
  wrong angle passes every control, which is why G7(c) is here.
- `conformance/unify/reader_explore/triple-cell/REPORT.md`: three walkers on the record's contact kernel at total
  momentum zero, with the weight where all three coincide, hop by hop. It has no reader bit and another contact. One
  line of it, with no number of three walkers, had been shown by a search before draft 1; its first 40 lines were
  read after draft 1 was committed.
- Three checks made for this mend, none of them a beat: the unitarity of one hop on one axis and of P-NONUNI, the
  second row of section 6's table, and the three-bit states and integer vectors of G9.
- Not stood on: the record's contact tier and its multi-walker runs (no reader bit, the pair sum taken as the
  rule), and any earlier occupancy check, for any rule of this stake.

## 11. LESSONS REGISTERED

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-SPINE-UNREAD, M-BOUND-HYPOTHESIS-UNMET,
M-INSTRUMENT-NOT-THE-STATEMENT, M-REGIME, M-VOLUME-SCALE, M-NONBIJECTIVE-STEP, M-BARE-CHARGE, M-CONTROL-CANNOT-FAIL,
M-PLANT-OBS, M-PLANT-SECTOR, M-IDLE-CALIBRATED-TIMEOUT, M-LEGS-SHARE-A-FOOT, M-VACUOUS-SUCCESS,
M-RETRODICTION-AS-PREDICTION, M-SCREEN-SCOPE-UNSTATED, M-STALE-STANDING-VIEW, M-ABSENCE-CLAIMED-OF-A-STRUCTURE,
M-FOREIGN-DOMAIN-CORROBORATION, M-VALIDATED-NOT-WIRED, M-EXTRAPOLATED-HOLE, M-VERDICT-DROPS-A-STAKE,
M-BAR-FROM-THE-READ, M-PARITY-PROTECT, M-FIRST-VIOLATION-ONLY, M-FINAL-VIEW-COLLISIONS, M-MAX-OVER-SUCCESSES,
M-FLOOR-UNSTAKED

| id | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | one thing studied alone cannot show what only a set holds | reading three walkers one at a time | the object is the three together: `D`, the pair states, the three bits' record |
| M-READER-LEFT-OUT | the reader is part of the system | tracing the bits or leaving them out of the state | each walker's bit is kept across the beat and nothing is traced; `rho_i` is a walker with its reader |
| M-JOINT-NOT-MEASURED | readers recorded one at a time hide what they hold together | reading `R1` alone | READERS-THREE reads `K` and the three cuts `B_k`; RECORD-SEEN reads one bit, pairs of bits and all three |
| M-SPINE-UNREAD | a stake does not test what the spine proves | re-testing the beat (`StraightLine.step2_three_frames_one_beat`), the lone law on one kept reader (`ReadStack.kept_three_thirds`, `Paid0.kept_hop_whole`), A9b-1's pair, or the proved restrictions of section 3 | these are taken, and the block's structural line says no rule reads them; the object read is the three together, which no spine step settles; the controls tie to A9b-1's rows and are not answers |
| M-BOUND-HYPOTHESIS-UNMET | a cited theorem's hypotheses must hold where it is used | citing `crewMeet_three` off the triple site, `relational_unique` for SET, or a theorem of PAIR for both readings | section 2 names which hypotheses the stake constructs, that SET is outside `Relational`, and which reading each theorem speaks of |
| M-INSTRUMENT-NOT-THE-STATEMENT | the instrument must measure the object the statement names | an instrument on relative places whose operators are not the Lean rule's | C-TWO ties to A9b-1's residues; G4 reads the relabelling; G7 reads the meeting step at every kind of place, the 64 states where the readings differ included; the second instrument works on the full space |
| M-REGIME | a size is a price in a regime | quoting `D3` as the size of the term at three | every size is at `kappa = theta = pi/60`, one beat, `Z_3^3`, total momentum zero, these inputs (section 2) |
| M-VOLUME-SCALE | a lattice of one size does not speak for others | carrying the box's sizes to a larger lattice | no size is carried off `Z_3^3` |
| M-NONBIJECTIVE-STEP | a step called unitary is checked | a relative-place hop that is not a bijection | G8: unitarity by residues for all 42 operators, and P-NONUNI is a hop that is not one |
| M-BARE-CHARGE | a bare charged object needs its dressing checked | reading a charged pair or the singlet projector without its links | one word, no word charge and no link in this stake; mixed charges are A10's and the exchange term is not read (section 12) |
| M-CONTROL-CANNOT-FAIL | a control says what failing looks like | a control that passes by construction | section 5 states each control's failing outcome, and G6 plants a fault for each |
| M-PLANT-OBS, M-PLANT-SECTOR | a plant must be nonzero where its gate reads | a plant acting where all are apart | each plant of section 7 names what it is nonzero in |
| M-IDLE-CALIBRATED-TIMEOUT | a sensor calibrated in one regime and used in another fails without saying so | stopping a run beside other work by a time forecast for an idle machine, or convicting a plant by a timeout | no gate, plant or answer reads a time; the hour of the `cost` line is a return to the research lead and no verdict; every plant is convicted by a residue, a fixed offset or a Lean error |
| M-LEGS-SHARE-A-FOOT | two legs sharing a foot are one leg | a second instrument built from this stake, or on the same relative places | section 8: the sheet only, the full space; what the two share is the sheet's two identities, and G9 checks the one that is not an expansion of a square. Agreement on rows that are zero by algebra (the `W` and `K` rows of FREE and of the two-walker maps, ORDB, ORDC, REVP, REVS, the alike `T` rows) is weak evidence, and G5 is read on the others |
| M-VACUOUS-SUCCESS | a check asserts its work count, not its failures alone | a gate run on an empty list, or from the wrong folder, printing green | every gate asserts its count, and P-EMPTY hands each one an empty list and asks for red |
| M-RETRODICTION-AS-PREDICTION | a forecast from seen values is not a prediction | forecasts written after a trial run | section 10: nothing of three walkers was computed before this text |
| M-SCREEN-SCOPE-UNSTATED | a search is scoped | saying no engine tier holds three walkers with readers, as a fact about the engine | the block's `instrument` line cites A9b-1's finding for two walkers and claims nothing beyond it |
| M-STALE-STANDING-VIEW | a standing view can be stale | taking `GANTT.md`'s "A9b not started" | A9b-1 is cited from its results at 40c516bd |
| M-ABSENCE-CLAIMED-OF-A-STRUCTURE | an absence that is a choice is said as a choice | reporting "no term at three" under PAIR as a finding | section 4: it is PAIR's structure, and SET is computed beside it |
| M-FOREIGN-DOMAIN-CORROBORATION, M-VALIDATED-NOT-WIRED | a different operator does not corroborate | crediting the contact tier's multi-walker runs for either reading | section 10: not stood on |
| M-EXTRAPOLATED-HOLE | no transfer beyond the read region | carrying a contact term or a size to density | section 13 writes the finite-density state and runs nothing of it |
| M-VERDICT-DROPS-A-STAKE | every rule's whole answer is reported | a headline on TRIPLE-SEEN only | the results report all six rules with evidence paths |
| M-BAR-FROM-THE-READ | bars are derived before the read | a bar set after seeing a size | section 6 derives `eps_3` before any run |
| M-PARITY-PROTECT | a parity can make a read vanish by symmetry | inputs along one axis with spins along z only | inputs 16 and 18 are generic; the answers that rest on a zero are run again on a second sector, named before any value (section 9) |
| M-FIRST-VIOLATION-ONLY | every class is read, not the first | stopping at the first input with `S` NONZERO | every member of every max is printed with its class |
| M-FINAL-VIEW-COLLISIONS | a "seen by the three only" claim needs the pair view checked exactly | answering SEEN-BY-THE-THREE-ONLY from `D3` alone (closure4.s0) | the answer needs each of `P`'s 60 members zero at both primes first; G9's P-PAIREQ plants a comparison that is not pair-equal, and its synthetic states show that the code gives each of the three answers where it is true |
| M-MAX-OVER-SUCCESSES | a max over members that include an undecided one is no class | classing a max by its largest double, or by one NONZERO member beside an undecided one | the block's `zero` line: one undecided member and the rule gives no substantive answer; a max is Z2 only when every member is |
| M-FLOOR-UNSTAKED | a read quantity needs its own floor | reading a ratio of sizes | no ratio and no monotonicity is read; every quantity has the bar `eps_3` |

Judged not to apply: M-GAUGE-LAUNDER (no gauge link); M-LOOP-BLIND (no loop observable); M-DEVICE-CLASS (no GPU);
M-PROVENANCE-OVERREACH (no launch header claims beyond the files' digests); M-COND-PROBE (no conditioning on an
endogenous quantity); M-TRUNCATION-AS-ERRORBAR (no truncation: the sector is enumerated whole); M-EMPTY-SECTOR (the
inputs are named, nonzero states); M-PLACEMENT-LOTTERY (no timing is compared); M-HOMOG (no claim that a place is
local is read from a family of one parity).

witness: `CIRISHolon.CrewMeet.crewMeet_three`, `CIRISHolon.CrewMeet.pairM_comm`,
witness: `CIRISHolon.CrewMeet.crewRule_lone`, `CIRISHolon.CrewMeet.crewRule_apart`,
witness: `CIRISHolon.CrewMeet.crewMeet_one_pair`, `CIRISHolon.CrewMeet.reads_spec`,
witness: `CIRISHolon.ThreeAtSite.rest_set_sq`, `CIRISHolon.ThreeAtSite.rest_pairs_sq_ne_one`,
witness: `CIRISHolon.ThreeAtSite.set_rest_changes`, `CIRISHolon.ThreeAtSite.set_not_relational`,
witness: `CIRISHolon.CrewMeet.crewRule_order`, `CIRISHolon.CrewMeet.crew_two_is_encounter`,
witness: `CIRISHolon.CrewMeet.generator_relational`, `CIRISHolon.CrewMeet.generator_fixed_by_pairs`,
witness: `CIRISHolon.CrewMeet.crewRule_neg`, `CIRISHolon.CrewMeet.crewSet_neg_odd`,
witness: `CIRISHolon.CrewMeet.crew_kind_kept`, `CIRISHolon.AxisSign.setOf_not_blind`,
witness: `CIRISHolon.AxisSign.setAt_neg`, `CIRISHolon.ReaderBit.beat_hop_leaves_site`,
witness: `CIRISHolon.ReaderBit.reader_bit_in_mode`, `CIRISHolon.Paid5.relational_unique`,
witness: `CIRISHolon.Paid5.low_occupancy_does_not_fix`, `CIRISHolon.ContactDensity.triple_invisible`,
witness: `CIRISHolon.Encounter.pair_free_is_lone`, `CIRISHolon.Encounter.meet_offsite`,
witness: `CIRISHolon.ReadStack.kept_three_thirds`, `CIRISHolon.Paid0.kept_hop_whole`,
witness: `CIRISHolon.OrderBlind.subs`, `CIRISHolon.StraightLine.step2_three_frames_one_beat`,
witness: `CIRISHolon.StraightLine.beat_turn`, `CIRISHolon.Paid5.cell_contact`,
witness: `CIRISHolon.LinkMeet.torusEncounter`.

## 12. What reads QC after this stake, and A9b-1's plan item by item

**What reads QC.** Three things. None of them decides it.

1. The statements of section 4's table say which of the record's lines each reading keeps. Which lines the meeting at
   three has to keep is the research lead's or a derivation's, as `Paid5.lean`'s header says.
2. TRIPLE-SEEN's answer, on this box at this strength and these inputs, names the smallest state in which the two
   readings differ there. It does not say which is the rule, and it is not carried to the kernel.
3. A row of the record that three at a site enter, read under both readings against its measured value. One is
   named for the next stake and is not read here: a closed set's mass beyond first order
   (`conformance/unify/WORD_COST4_RESULTS.md`). Whether that instrument holds three at a site is read from its
   stake before anything is drafted on it.

**A9b-1's section 12, its plan for this stake, item by item.**

| the plan | here |
|---|---|
| both readings at three on `Z_3^3`, exactly, in the zero sector; "the size of their difference on the beat" | taken: TRIPLE-DIFF, with who sees it (TRIPLE-SEEN, RECORD-SEEN) |
| "simultaneous triple meeting against the same meetings one pair at a time" | taken: one pair at a time on the shared site is PAIR. Under PAIR the two are one map (`crewMeet_three`; C-ORDER reads it); under SET the comparison is TRIPLE-DIFF's |
| "the triple's three-reader joint against its pair marginals with pair-equality checked exactly first" | not taken. Two maps are compared with pair equality checked first, and each map's three-bit record is read across its three cuts. Whether one map's three-bit record holds more than its own pair marginals fix is read by no rule here and stays owed under A9b |
| "the word charge at mixed charges" | not taken. MEET-READ's charge dependence is not derived here and stays owed under A9b (`GANTT.md:134`, `CrewMeet.lean`'s header); mixed charges are A10's (`Paid5.lean`'s header). This stake's three walkers carry one word, so no charge enters it |
| the occupancy-graded space, and the lone restriction derived on it | owed in Lean (O-LONE, O-GRADED); section 13 writes the space |
| "the record's full pair contact at `n = 2` (`eightContact` with its exchange term, at the word charge `q`) as an alternative" | not taken. It is another rule, the colour term beside the exchange term, at the contact tier's own strength. Beside MEET-READ at a strength chosen here it would show that two different unitaries give different states, which A9b-1's section 14 says of its own alternatives is expected by form. It is named for a stake that takes the contact's strength from the record |
| the finite-density state and its evolution, written and not run | taken: section 13 |

## 13. The finite-density state, written and not run

The space of any number of walkers on the box is `H = H_0 + H_1 + H_2 + H_3 + ...`, a direct sum, with `H_n` the
`108^n` amplitudes of `n` labelled walkers with their readers and `H_0` one amplitude. The beat at `n` walkers is

`U_n = (reads . meeting . hop 15) ... (reads . meeting . hop 1)`,

every walker hopping, then the meeting on the places after the hop, then every walker's read. `U_0 = 1`. `U_1` is
A9b-1's lone beat and `U_2` its pair beat, by this model's definition (in Lean, O-LONE and O-PAIR tie the rule of
`CrewMeet.lean` to `Encounter.loneBeat` and `Encounter.pairBeat`), and `U_3` is this stake's, under either reading. At
`n` above three PAIR is the pair factors on every site and SET is one factor
`exp(-i kappa (the product of the colour spins at the site))` at each site with two or more.

The beat keeps the number of walkers. So a finite-density state is a list of weights `p_n` and states `rho_n`, one
for each `n`, and one beat takes `rho_n` to `U_n rho_n U_n^dagger` with the weights unchanged. Under PAIR a state that
is symmetric or antisymmetric under exchanging walkers stays so (`CrewMeet.crew_kind_kept`), so the same lines hold in
either statistics sector of A9a's local state space; for SET that statement is owed (O-SET-KIND). The reading at
three acts on the weight at `n >= 3` only, and within it on the places where three share a site.

Nothing of this is run: no weight, no density and no stationary state is read here. A11 selects the stationary
state (`GANTT.md:137`).

## 14. Taken as generated

- The fifteen hops, from `OrderBlind.subs`, and the box model, from A9b-1's frozen stake.
- The two primes and the embedding, from A9b-1's instrument, so that C-TWO's residues can be compared.
- The bound of 40 u for one sparse map, from A9b-1's section 6; its hypothesis is checked for the new maps in
  section 6 here.
- The strength `kappa = theta = pi/60`, from A9b-1 ("equal shares", the research lead's word of 2026-12-15).

## 15. Not claimed

- That either reading is the walk's rule at three.
- That MEET-READ is the walk's encounter at two: it is the rule A9b-1 froze and read; QB stands.
- That READINGS-DIFFER is a finding about the walk: two different unitaries on these starts differ by form. What
  carries information is the size, who sees it, and any zero.
- Any size off this box, this strength, this sector or these twenty inputs.
- Anything at two different words, with the exchange term, at density, or at four and more walkers.
- That the forecasts of the block are the research lead's. They are the session's.
- That the box model is the engine, or that any number here is a kernel tier's.
- That a record joined across every cut holds a term of all three bits beyond its pairs. RECORD-SEEN reads where
  the two readings' records differ; no rule reads a three-bit term of one reading's record.
- An exact zero from residues: a Z2 quantity is zero at two primes and below its bar.

## 16. The mend, finding by finding

One review of draft 1 (9a971d45), by a fresh agent that had seen nothing of the plan, on 2027-01-01. Its verdict:
"Freeze after fixes: the model, the counts, the sheet and the bars hold, and every defect has a local text fix, but
findings 1, 2, 7 and 31 must be in before the freeze." Each finding was checked against the text, the Lean sources
and the record before it was taken. All 35 are taken; the plant offered in finding 9 was itself wrong and is replaced.

| # | the finding | what was done |
|---|---|---|
| 1 | read literally C-TWO always fails, because its 17 ties are not zeros | fixed: section 5 says what a control value is and when a control FAILS, with both bars |
| 2 | READERS-THREE had outcomes with no answer and outcomes with two | fixed: the block's answers, and section 6's record list; with it every input is in one of three classes and one substantive answer holds |
| 3 | RECORD-SEEN and SET-SIGN left out impossible combinations | fixed: one marginal list in section 6, read by the three rules |
| 4 | a max hid an undecided member; a class resting on residues alone was not said | fixed: the block's `zero` line |
| 5 | the rules named different controls | fixed: any of the five failing breaks every rule (`precedence`, section 5) |
| 6 | three answers that rest on a zero were missing from section 9's list | fixed: section 9 |
| 7 | no exact gate read the one place where the readings differ | fixed: G7(c) with P-SET2, and G8(b) ties the residue leg to the float leg through the exact element, with P-LEG |
| 8 | P-RELABEL cannot be convicted at (1 2) | fixed: G4 convicts at the 4 comparisons of (1 2 3) and says why the other 4 are blind; the direction is written |
| 9 | G8 had no plant, and its operators were counted short | fixed with another plant. The one offered (walker 3's hop moving `r_1` with `r_2`'s `-1` part unmoved) is unitary: each spin part still permutes the places. P-NONUNI drops the box's wrap in one spin part, and was checked to differ from unitary. P-EMPTY is added on G4 to G10, and the operators are 42 |
| 10 | G7's counts did not match its comparisons | fixed: 83,200 and 9,984, each in four passes and counted once |
| 11 | P-IDENT is zero on some unequal states | fixed: its sector is where `|tr M_XY|^2` and `||M_XY||^2` differ; the fixed vectors are written down and give that for all 3 pairs |
| 12 | P-PAIREQ did not show that the code can give each answer | fixed: G9(c) and (d), 43 answers on synthetic states and certificates, READERS-THREE included |
| 13 | C-REVERSE's SET half had no plant | fixed: P-REVS; G6 has 7 plants |
| 14 | where a plant is run and what convicts it was not said | fixed: G6 |
| 15 | the equality of runs 1 and 2 was outside the gates | fixed: G10 with P-RUN |
| 16 | theorems of PAIR were cited for both readings | fixed: sections 2, 3 and 13 and `structural.SETTLED` say which reading each speaks of; `reads_spec` is cited for SET; SET's kind is owed (O-SET-KIND) |
| 17 | `crewRule_apart` was described too widely | fixed: section 3, and `crewMeet_one_pair` is cited for the 78 places |
| 18 | `generator_fixed_by_pairs` lost its hypotheses | fixed: the block and section 2 state them and where the stake constructs them |
| 19 | `triple_invisible` was overstated | fixed: WHY THIS WORK and section 4 |
| 20 | `reader_bit_in_mode` was glossed as a general statement | fixed: section 3 |
| 21 | what is not taken of A9b-1's plan was miscounted | fixed: section 12 goes through the plan item by item |
| 22 | the reason given for leaving out the word charge does not hold for MEET-READ | fixed: section 12; its charge dependence stays owed under A9b |
| 23 | section 12 carried a box answer to the kernel | fixed: section 12's second item |
| 24 | "Rows one, two and four sit with PAIR" read as a tally | fixed: section 4 |
| 25 | an answer fires on one input of twenty | fixed: section 9, each answer with the number of inputs at which it holds |
| 26 | the record's three-walker report was not named | fixed: section 10, with what of it had been read and when |
| 27 | `1.100` for an expression that is `1.1003` | fixed: section 6 |
| 28 | the sine at `-kappa` | fixed: N4 in section 6 and in the sheet |
| 29 | the sheet left delivery open | fixed: section 8's last bullet and its opening |
| 30 | the alike `T` rows show the author which rows are zero | fixed: `T` rows at every input, 940 rows in all; section 11 says which agreement is weak evidence |
| 31 | the second sector was to be chosen after the zero is seen | fixed: section 9 fixes the sector, the inputs and what each outcome says; the primary is written for a general total momentum |
| 32 | a Lean outcome could make an unnamed rule unreadable | fixed: section 3 names O-FREE3 alone and its effect |
| 33 | Node's version, the second instrument's cost, and the kills were not said | fixed: the block's `instrument`, `cost` and `kills` lines |
| 34 | which review rule is followed was not said | fixed: the head |
| 35 | three owed statements were being proved | fixed: they are in section 3 as proved, with G1 to G3 recounted |
