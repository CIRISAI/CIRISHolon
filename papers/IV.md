# IV. Local encounters, interacting returns and exact reductions of many-body quantum walks

[Part II · Relational closure and interacting dynamics](README.md) · [Previous: closure](III.md) · [Next: the spectrum](V.md)

**Question.** Can walkers meeting at a site transfer information between the three classes that a fixed plane read leaves separate? A fixed plane read cannot do it: every frame-boundary plane offset stays in class 0 at every beat (paper III, Theorem 1.1, proved with no input).

*How to read.* Results are numbered by section. A mark follows each number: ✓ proved and checked in Lean 4, ◇ computed, ○ open with its test, △ proved on paper and not yet formal, ⚑ ruled by the research lead; a definition with no mark is not formalised. The body names no file and no formal declaration: Appendix F gives each checked result's declarations, module, status and axioms; Appendix C each computation, its stake and results, and the records cited; Appendix P the frozen stakes; Appendix D what each result uses. The appendices are generated at the commit their first line names.

## 1. The experiment

**Definition 1.1 (The joint update).** Give each walker its own conditional shift. At eligible positions in the beat, apply a reversible kick only at coincidence. In chronological order, with the earliest factor on the right,

$$T_2^{\mathcal P}=V_{15}S_{15}\cdots V_1S_1,\qquad S_i=U_i^{(A)}\otimes U_i^{(B)}.$$

In the contact tier the spin generator at coincidence is $P_{\rm singlet}+Q(A_n\otimes A_n)$, with $A_n=(X+Y+Z)/\sqrt3$.
<!-- {#def:1.1} source: conformance/unify/RCA_CONTACT_TIER.md -->

Specify the index map between these factors and the kernel's zero-based schedule. Record the generator, embedding, momentum, charge and state separately for every comparison. Equivalence of different generators requires a map that intertwines their evolution.

**Proposition 1.2 (One step intertwines every pulse).** ✓ Intertwining one step is enough for every polynomial pulse.
<!-- {#prop:1.2} lean: CollectiveResponse.lifted_pulse, CollectiveResponse.lifted_power -->

*Proof.* If $MA=BM$ then $MA^n=B^nM$ for every $n$, and so for every polynomial. ∎ Formally verified (F.1).

## 2. What can be reduced exactly?

**Theorem 2.1 (DISC-10 · Geometry).** ✓ Reflection pairs hop $j$ with $5-j$ inside one frame. In every frame the only hops with one odd coordinate are 1 and 4, and the only hops with two are 2 and 3; hops 1 and 4 end at edge middles and hops 2 and 3 at face middles. The complementary soft forms on $(b+d,b,b)$ and $(b,b+d,b+d)$ both equal $d^2/18$.
<!-- {#thm:2.1} lean: RelationalEndToEnd.pair_reflection, RelationalEndToEnd.interior_exhaustive, Paid0.interior_middles, RelationalEndToEnd.complementary_soft_form -->

Proof: formally verified (F.2). Equal stiffness is a useful control: it leaves the finite return matrices free to distinguish the schedules. The measured mixing test below uses the return-algebra operator; compare the joint-contact operator on its own state and embedding.

**Theorem 2.2 (DISC-12 · Contact amplitudes).** ✓ At fixed total momentum, a relative two-body state contributes four spin components at coincidence. There are six encounters per beat. Write the update as $U=F+JC$, where $F$ is free propagation and $JC$ factors the contact correction through the 24 ports. For $R=(zI-F)^{-1}$, an eigenvector obeys $x=RJy$, $y=Cx$. Thus one solves $(I-CRJ)y=0$ and reconstructs $x$. Away from free poles the relative two-body problem reduces to 24 contact amplitudes; replay and the forced solve are proved.
<!-- {#thm:2.2} lean: ContactEndToEnd.port_count, ContactEndToEnd.pole_iff_ports, ContactEndToEnd.forced_solve, ContactEndToEnd.replay; uses: def:1.1 -->

*Proof.* A nonzero solution cannot reconstruct to zero since $y=Cx$. This is the Weinstein–Aronszajn identity in resolvent form, with the Woodbury solve. ∎ Formally verified (F.3). At a free pole the inverse used here does not exist.

**Computation C.1 (The contact controls).** ◇ The contact controls compare full and lifted relative evolution at $L=6$ to $1.44\times10^{-17}$. The 24 amplitudes are on the pair space with the reader left out; with the reader in the state the same six contacts give 48 amplitudes on site readers and 96 on walker readers (A9a's joint table).
<!-- {#comp:C.1} run: conformance/unify/RCA_CONTACT_TIER_RESULTS.md; source: conformance/unify/A9A_LOCAL_STATE_RESULTS.md; uses: thm:2.2 -->

**DISC-13 · Keeping a smaller state.** Each reduction has a different justification.

| What we keep | Why it works and how to check it |
|---|---|
| **Computation C.2 (Backward causal box).** ◇ | For the uniform tagged-spin probe and PAIR_B at $t$ beats, use side $\ell=\min(L,12t)$. On-site contacts cannot enlarge the backward support, by a support argument on paper. Keep the tag; each spectator enters with probability $(\ell/L)^3/8$ and stays coherent inside. Direct checks of all nine components at two and three labels on $L=18,24$ agree to $2.85\times10^{-14}$; at density $1/72$ on $L=12,18,24$ the $10^{-6}$ truncation gate reads NOT-READ, and the omitted-history bound below replaces it. <!-- {#comp:C.2} run: conformance/unify/RCA_CAUSAL_RESULTS.md; uses: prop:2.3 --> |
| **Computation C.3 (Spectator occupations).** ◇ | Group permutations of identical spectators with their orbit weights (Proposition 2.4). Keep the distinguished label separate. The complete calculation agrees with labelled evolution through six walkers to $3.41\times10^{-13}$; at density $1/72$ on $L=12,18,24$, excitation rank one reads NOT-READ against the $10^{-6}$ gate. <!-- {#comp:C.3} run: conformance/unify/RCA_COLLECTIVE1_RESULTS.md; source: engine/kernel/src_collective_simd/collective.wat; uses: prop:2.4 --> |
| **Computation C.4 (Momentum-transfer layers).** ◇ | Count tag transfers and opposite spectator pairs at the same depth. Retain re-scattering. A path that leaves the retained layers must travel back before contributing to a return. Bound the omitted amplitudes coherently before accepting a truncated answer. The omitted-history bound meets $10^{-6}$ at depths 15, 17 and 17 on $L=12,18,24$, its steps proved (Theorem 2.5); those depths are where the cap 2 times the binomial weight of more than $d$ spectators in the 216-site window falls under the bar, fixed by the density, the window and $L$ (A5, read under amendment 3). A bound tighter than the cap is owed (A5, A4). <!-- {#comp:C.4} run: conformance/unify/A5_OMITTED_BOUND_RESULTS.md; source: conformance/unify/RCA_PAIR_RETURN1_RESULTS.md; uses: thm:2.5 --> |

**Proposition 2.3 (Thinning).** ✓ The tagged probe's two thinnings compose: the formal statement proves the composition of the two thinnings used in Computation C.2.
<!-- {#prop:2.3} lean: ClusterResponse.thinning -->

Proof: formally verified (F.4).

**Proposition 2.4 (Orbit weights).** ✓ Grouping permutations of identical spectators with their orbit weights preserves the norm and commutes with the step, and the lifted pulse follows (Proposition 1.2).
<!-- {#prop:2.4} lean: CollectiveResponse.orbit_norm, CollectiveResponse.orbit_step, CollectiveResponse.lifted_pulse; uses: prop:1.2 -->

Proof: formally verified (F.5).

**Theorem 2.5 (The omitted-history bound).** ✓ The Schur test on counts, the count majorant, and the depth product capped at 2 hold, and with them the monotone return bound.
<!-- {#thm:2.5} lean: A5OmittedBound.row_col_norm, A5OmittedBound.dominate, A5OmittedBound.product_mono, A5OmittedBound.return_bound_mono -->

Proof: formally verified (F.6).

**Proposition 2.6 (The pair lemmas).** ✓ The pair lemmas cover return length (the length of a return path) and weighted bounds (Schur's test with a positive vector).
<!-- {#prop:2.6} lean: PairReturn.return_length, PairReturn.weighted_rows -->

Proof: formally verified (F.7). The folded probability is specific to this source. Charged insertion and transverse derivatives need their own reductions. The numerical tests check the implementation.

## 3. Triples, turns and density

**Proposition 3.1 (A pair rule does not fix a triple).** ✓ A three-body term vanishes at every occupancy up to two and is one at occupancy three, so a pair rule alone does not fix a triple encounter.
<!-- {#prop:3.1} lean: ContactDensity.triple_invisible -->

Proof: formally verified (F.8).

**Theorem 3.2 (A localised contact applied once does not turn).** ✓ On the 32-grid a contact localised at one place of one walker, or at the meeting places of a pair, applied once, turns the walk at no driven setting (F3a).
<!-- {#thm:3.2} lean: ContactTurn.lone_frame_turn_iff, ContactTurn.meet_frame_turn_iff; run: conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md -->

Proof: formally verified (F.9).

**Proposition 3.3 (The density arithmetic).** ✓ At fixed density $N=\rho V$, the arithmetic $N(c/V)=\rho c$ motivates the experiment. It does not prove that the coherent many-body response has that limit.
<!-- {#prop:3.3} lean: FinalThree.finite_density_scale -->

Proof: formally verified (F.10).

**Proposition 3.4 (A CP witness exists).** ✓ The algebraic CP witness, two hand-written Hermitian matrices whose commutator determinant is $-4i$, demonstrates possibility.
<!-- {#prop:3.4} lean: FinalThree.cp_witness_nonzero, FinalThree.Hu_witness_hermitian, FinalThree.Hd_witness_hermitian -->

Proof: formally verified (F.11). The measured return and the physical weak-current invariant are distinct calculations.

**Definition 3.5 (The return-algebra premises).** ✓ The formal premises of the return algebra are five fields: accessibility, class transfer, scalar commutant, noncommutation and CP; each is given beside its numerical bar. Spectral splitting is a bar of the run with no formal field.
<!-- {#def:3.5} lean: RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01 -->

## 4. What the runs show

Only the return algebra was staked before its read. The screen is a banked screening check, the contact tier ran against acceptance tests written before its implementation, and the pair return reports its error gate.

| Record | Result and regime |
|---|---|
| **Computation C.5 (Interior screen).** ◇ | In a screening check on the hand operator at $\lambda=1$, start 0, not a staked read, both PAIR_A and PAIR_B lift the $(\pi,\pi,\pi)$ gap at $48^3$ from $3.60\times10^{-5}$ to $5.08\times10^{-3}$, a factor of 141, with no extra zeros. <!-- {#comp:C.5} source: conformance/unify/ASTRA_SCREEN1_RESULTS_2026-12-15.md; uses: thm:2.1 --> |
| **Computation C.6 (DISC-11 · Return algebra, amendment 1).** ◇ | At $L=6$, under Amendment 1, a unitarity bar set after the look, edge-middle PAIR_A gives PASS-MIX-NO-CP. At phase 0.73 the commutant has dimension one and the squared commutator norm is $1.281\times10^{-5}$. The imaginary determinant is $6.594\times10^{-15}$, below the $10^{-14}$ CP bar. PAIR_B reads FAIL-SUPERSELECTION on the splitting bar. <!-- {#comp:C.6} run: conformance/unify/RELATIONAL_RETURN_ALGEBRA1_RESULTS.md; source: engine/kernel/kernel_relational_simd.wasm; stake: conformance/unify/RELATIONAL_RETURN_ALGEBRA1_STAKE.md; uses: def:3.5 --> |
| **Computation C.7 (Local contact).** ◇ | At $L=4$ a coincident product state develops a spin minor of 0.0218073. The parity-separated control evolves freely. <!-- {#comp:C.7} run: conformance/unify/RCA_CONTACT_TIER_RESULTS.md; source: engine/kernel/src_contact_simd/contact.wat; uses: def:1.1 --> |
| **Computation C.8 (Pair return).** ◇ | Complete depth agrees through six labels to $1.14\times10^{-13}$. At $L=24$ and 192 target labels, the depth-one bound 0.123791 exceeds the tagged-response budget. <!-- {#comp:C.8} run: conformance/unify/RCA_PAIR_RETURN1_RESULTS.md; uses: prop:2.6 --> |

## Manuscript order

1. Import the two interior schedules from II and the closure witness from III (proved with no input). Derive the joint update, its inverse, support and charge symmetries. Test the two-body restriction at and away from coincidence.
2. Embed the three copy channels. Form the ordered returns and the observable matrix. Measure accessibility, off-class transfer, the common commutant, spectral splitting, the up/down commutator and its imaginary determinant, each beside its premise (Definition 3.5).
3. Compare the two reflected schedules with the all-eligible control, equal-charge and zero-contact controls. A rank-one or heavy-doublet form gives zero three-family CP, and stationary mixing requires distinct reductions (paper III, Theorem 1.3, proved with no input). A nonzero commutator tests mixing; a nonzero CP invariant requires a separate test.
4. Resolve the six contacts through four spin amplitudes each (Theorem 2.2). The walk's split is checked numerically at $L=6$ (Computation C.1). Extend to simultaneous multiple occupancy with its own tests (Proposition 3.1, Theorem 3.2).
5. Report the many-body calculation by population, momentum-transfer depth and error bound (Computations C.2 to C.4, Proposition 3.3).

**Handoff.** Give V the operator, the retained embeddings, the state and the certified domain of each return.

**Sources.** This paper has no single Tower predecessor. Prior art: exact lumpability (the spectator occupations), Mori–Zwanzig projection (the retained layers), collision walks (the contact at coincidence) and the Woodbury identity (the forced solve) are the starting points (the prior-art review, III–IV methods); the port reduction is the Weinstein–Aronszajn identity and the weighted row bound is Schur's test. The cubic schedules, the contact factorization and the observable-specific bounds are this paper's. The stake, the relational, contact and collective kernels and the formal files are listed in Appendices C, P and F.

## Appendix F. Formal verification

*Appendices F, C, P and D are generated at repository commit `001d459fcadb`, the archived snapshot this paper cites. They are pasted unedited.*

Each row is a result of the body checked in Lean 4. Status is read from the tree: proved means the declaration stands with no `sorry` in its code and its module is in the root import list that CI builds. Axioms are those the audit `lean/Audit/AxiomAudit.lean` pins by name, those a printed table records, or the audit's namespace sweep (CIRISHolon), which fails the build on any axiom outside `propext`, `Classical.choice` and `Quot.sound`.

| | result | statement | Lean declaration | module | status | axioms |
|---|---|---|---|---|---|---|
| F.1 | Proposition 1.2 | One step intertwines every pulse | `CollectiveResponse.lifted_pulse` | `CIRISHolon.CollectiveResponse` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `CollectiveResponse.lifted_power` | `CIRISHolon.CollectiveResponse` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.2 | Theorem 2.1 | DISC-10 · Geometry | `RelationalEndToEnd.pair_reflection` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `RelationalEndToEnd.interior_exhaustive` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid0.interior_middles` | `CIRISHolon.Paid0` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `RelationalEndToEnd.complementary_soft_form` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.3 | Theorem 2.2 | DISC-12 · Contact amplitudes | `ContactEndToEnd.port_count` | `CIRISHolon.ContactEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ContactEndToEnd.pole_iff_ports` | `CIRISHolon.ContactEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ContactEndToEnd.forced_solve` | `CIRISHolon.ContactEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ContactEndToEnd.replay` | `CIRISHolon.ContactEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.4 | Proposition 2.3 | Thinning | `ClusterResponse.thinning` | `CIRISHolon.ClusterResponse` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.5 | Proposition 2.4 | Orbit weights | `CollectiveResponse.orbit_norm` | `CIRISHolon.CollectiveResponse` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `CollectiveResponse.orbit_step` | `CIRISHolon.CollectiveResponse` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `CollectiveResponse.lifted_pulse` | `CIRISHolon.CollectiveResponse` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.6 | Theorem 2.5 | The omitted-history bound | `A5OmittedBound.row_col_norm` | `CIRISHolon.A5OmittedBound` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `A5OmittedBound.dominate` | `CIRISHolon.A5OmittedBound` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `A5OmittedBound.product_mono` | `CIRISHolon.A5OmittedBound` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `A5OmittedBound.return_bound_mono` | `CIRISHolon.A5OmittedBound` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.7 | Proposition 2.6 | The pair lemmas | `PairReturn.return_length` | `CIRISHolon.PairReturn` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `PairReturn.weighted_rows` | `CIRISHolon.PairReturn` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.8 | Proposition 3.1 | A pair rule does not fix a triple | `ContactDensity.triple_invisible` | `CIRISHolon.ContactDensity` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.9 | Theorem 3.2 | A localised contact applied once does not turn | `ContactTurn.lone_frame_turn_iff` | `CIRISHolon.ContactTurn` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `ContactTurn.meet_frame_turn_iff` | `CIRISHolon.ContactTurn` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.10 | Proposition 3.3 | The density arithmetic | `FinalThree.finite_density_scale` | `CIRISHolon.FinalThree` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.11 | Proposition 3.4 | A CP witness exists | `FinalThree.cp_witness_nonzero` | `CIRISHolon.FinalThree` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `FinalThree.Hu_witness_hermitian` | `CIRISHolon.FinalThree` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `FinalThree.Hd_witness_hermitian` | `CIRISHolon.FinalThree` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.12 | Definition 3.5 | The return-algebra premises | `RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01` | `CIRISHolon.RelationalEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |

12 results, 28 declarations; 12 proved, 0 owed.

## Appendix C. Computations

Each row is a computation of the body: the registration it was run under (Appendix P), the commit at which the registration was frozen, and the results file with its SHA-256 (first 12 hex digits). Every row is reproduced from the repository at the archived snapshot (commit `001d459fcadb`): the results file names its instrument, its inputs and its logs, and the commands below are the ones the results files name, with their paths as the results file writes them (from its own directory, or from the place it names).

| result | registration | frozen at | results (sha-256) |
|---|---|---|---|
| Computation C.1 (The contact controls) | none named | none recorded | `conformance/unify/RCA_CONTACT_TIER_RESULTS.md` (`9f8e278ac736`) |
| Computation C.2 (Backward causal box) | none named | none recorded | `conformance/unify/RCA_CAUSAL_RESULTS.md` (`11a21c2bc740`) |
| Computation C.3 (Spectator occupations) | none named | none recorded | `conformance/unify/RCA_COLLECTIVE1_RESULTS.md` (`d329c9900f97`) |
| Computation C.4 (Momentum-transfer layers) | `conformance/unify/A5_OMITTED_BOUND_STAKE.md` | `d8136186` | `conformance/unify/A5_OMITTED_BOUND_RESULTS.md` (`af8332aeb61c`) |
| Theorem 3.2 (A localised contact applied once does not turn) | `conformance/unify/F3A_G6_STAKE.md` | `4036538e` | `conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md` (`8eb4a9cb4f45`) |
| Computation C.6 (DISC-11 · Return algebra, amendment 1) | `conformance/unify/RELATIONAL_RETURN_ALGEBRA1_STAKE.md` | `73f7d46c` | `conformance/unify/RELATIONAL_RETURN_ALGEBRA1_RESULTS.md` (`4fc0ab5ba3f1`) |
| Computation C.7 (Local contact) | none named | none recorded | `conformance/unify/RCA_CONTACT_TIER_RESULTS.md` (`9f8e278ac736`) |
| Computation C.8 (Pair return) | none named | none recorded | `conformance/unify/RCA_PAIR_RETURN1_RESULTS.md` (`23eae2ffa7d5`) |

Commands the results files name:

- Computation C.1, `conformance/unify/RCA_CONTACT_TIER_RESULTS.md`: `engine/kernel/build_relational_simd.sh --contact` (and the lines that follow it there)
- Computation C.2, `conformance/unify/RCA_CAUSAL_RESULTS.md`: `node run.mjs clusters`
- Computation C.4, `conformance/unify/A5_OMITTED_BOUND_RESULTS.md`: `lake env lean CIRISHolon/A5OmittedBound.lean`
- Theorem 3.2, `conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md`: `(from conformance/unify/f3a_runs) nice -n 19 node frame_exact.mjs --read --order natural; nice -n 19 node frame_exact.mjs --read --order reverse; (from lean/) nice -n 19 lake env lean CIRISHolon/ContactTurn.lean; nice -n 19 lake env lean ../conformance/unify/f3a_runs/ContactTurnAudit.lean; (from the root) node conformance/unify/f3a_runs/read/reads.mjs > conformance/unify/f3a_runs/read/READS.txt`
- Computation C.7, `conformance/unify/RCA_CONTACT_TIER_RESULTS.md`: `engine/kernel/build_relational_simd.sh --contact` (and the lines that follow it there)

Records the results are read from that are neither a run nor a registration, with their SHA-256 at the snapshot:

| result | record (sha-256) |
|---|---|
| Definition 1.1 (The joint update) | `conformance/unify/RCA_CONTACT_TIER.md` (`3a9e810a7d9e`) |
| Computation C.1 (The contact controls) | `conformance/unify/A9A_LOCAL_STATE_RESULTS.md` (`d90ae22d3b86`) |
| Computation C.3 (Spectator occupations) | `engine/kernel/src_collective_simd/collective.wat` (`35a6565f59a7`) |
| Computation C.4 (Momentum-transfer layers) | `conformance/unify/RCA_PAIR_RETURN1_RESULTS.md` (`23eae2ffa7d5`) |
| Computation C.5 (Interior screen) | `conformance/unify/ASTRA_SCREEN1_RESULTS_2026-12-15.md` (`155ddce7bf83`) |
| Computation C.6 (DISC-11 · Return algebra, amendment 1) | `engine/kernel/kernel_relational_simd.wasm` (`94f45b61b602`) |
| Computation C.7 (Local contact) | `engine/kernel/src_contact_simd/contact.wat` (`78b22f31887d`) |

## Appendix P. Preregistration

Each registration the paper cites, with the date and commit at which it was frozen, and whether a results file reads it. A registration is a file written and committed alone, then frozen, before its run or its measurement. A sealed registration is listed by its question only; it is not opened.

| registration | question | frozen | commit | read |
|---|---|---|---|---|
| `conformance/unify/A5_OMITTED_BOUND_STAKE.md` | A5 with A4a: the omitted pair-transfer layer, bounded from counts, and the depth 1e-6 asks | 2026-12-19 | `d8136186` | read (`A5_OMITTED_BOUND_RESULTS.md`) |
| `conformance/unify/F3A_G6_STAKE.md` | What must a contact do to turn the walk, and can a meeting of two do it? | 2026-12-19 | `4036538e` | read (`F3A_G6_CONTACT_TURN_RESULTS.md`) |
| `conformance/unify/RELATIONAL_RETURN_ALGEBRA1_STAKE.md` | RELATIONAL-RETURN-ALGEBRA-1: Formal Stake | 2026-12-15 | `73f7d46c` | read (`RELATIONAL_RETURN_ALGEBRA1_RESULTS.md`) |

3 registrations: 3 frozen, 3 read, 0 frozen and unread, 0 sealed.

## Appendix D. Dependencies

For each result, the results of this paper it uses: stated in its marker, named in the code of its Lean declarations (Lean), named on its registration's witness line (witness), or reached through the evidence graph, a record grounding on it resting on a record grounding on the other (graph).

| result | uses |
|---|---|
| Definition 1.1 (The joint update) | none |
| Proposition 1.2 (One step intertwines every pulse) | none |
| Theorem 2.1 (DISC-10 · Geometry) | none |
| Theorem 2.2 (DISC-12 · Contact amplitudes) | Definition 1.1 (stated) |
| Computation C.1 (The contact controls) | Theorem 2.2 (stated) |
| Computation C.2 (Backward causal box) | Proposition 2.3 (stated) |
| Computation C.3 (Spectator occupations) | Proposition 2.4 (stated) |
| Computation C.4 (Momentum-transfer layers) | Theorem 2.5 (stated, witness); Proposition 2.6 (witness) |
| Proposition 2.3 (Thinning) | none |
| Proposition 2.4 (Orbit weights) | Proposition 1.2 (stated, Lean) |
| Theorem 2.5 (The omitted-history bound) | none |
| Proposition 2.6 (The pair lemmas) | none |
| Proposition 3.1 (A pair rule does not fix a triple) | none |
| Theorem 3.2 (A localised contact applied once does not turn) | Proposition 3.1 (witness) |
| Proposition 3.3 (The density arithmetic) | none |
| Proposition 3.4 (A CP witness exists) | none |
| Definition 3.5 (The return-algebra premises) | none |
| Computation C.5 (Interior screen) | Theorem 2.1 (stated) |
| Computation C.6 (DISC-11 · Return algebra, amendment 1) | Definition 3.5 (stated) |
| Computation C.7 (Local contact) | Definition 1.1 (stated) |
| Computation C.8 (Pair return) | Proposition 2.6 (stated) |
