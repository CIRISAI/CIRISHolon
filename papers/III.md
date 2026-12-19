# III. What must an object retain? Predictive closure and obstructions in reversible quantum walks

[Part II · Relational closure and interacting dynamics](README.md) · [Previous: geometry](II.md) · [Next: the encounter law](IV.md)

**Question.** If we know everything our description calls the object, can we predict what that description will say after one more step?

*How to read.* Results are numbered by section. A mark follows each number: ✓ proved and checked in Lean 4, ◇ computed, ○ open with its test, △ proved on paper and not yet formal, ⚑ ruled by the research lead; a definition with no mark is not formalised. The body names no file and no formal declaration: Appendix F gives each checked result's declarations, module, status and axioms; Appendix C each computation and the archived sources; Appendix P the frozen stakes; Appendix D what each result uses. The appendices are generated at the commit their first line names.

## 1. The cubic obstruction

**Theorem 1.1 (DISC-07 · Which channels can a boundary read reach?).** ✓ Before each of a frame's five sub-steps the plane's offsets, doubled on the tripled lattice, are 0, 3, 6, 12 and 15, read off the walk's own frame. Each is zero modulo three. Repeating the schedule adds $18n$, so no repetition changes the class.
<!-- {#thm:1.1} lean: RelationalEndToEnd.frame_boundary_schedule_one_class, OneClass.plane_in_one_class_from_frame; source: archive/2026-12-15f/papers/7/three_copies_one_read.tex -->

Proof: formally verified (F.1).

**Theorem 1.2 (The one-class read).** ✓ A read placed on one class leaves every state on the other two classes unchanged and gives them zero rate, for every axis and strength of the read: in the class basis its rates are $(\Gamma,0,0)$.
<!-- {#thm:1.2} lean: OneClass.one_class_read, OneClass.one_class_the_read; uses: thm:1.1 -->

Proof: formally verified (F.2). An external one-body read repeated on this schedule gives the other two classes no rate. Whether the set, walker with walker, reaches them is IV's test. The one-body read stands as the control.

**Computation C.1 (III-rate).** ◇ On the plane read at $L=12$, place 0, $d=+3$, the rates are $(\Gamma,0,0)$ on 1,296 of 1,296 modes (MOVING-READ-1, AS1), reproduced byte for byte on Linux CI. KEYSTONE-1 counts this a hit under its amendment 1, a convergent finding with the democratic matrix of Harari, Haut and Weyers. This is the control: at rank one two families stay massless and the mixing is zero. What breaks rank one is the set's to show (131; paper IV). Distinguish a rate from a pole mass.
<!-- {#comp:C.1} run: conformance/unify/KEYSTONE1_READ.md; stake: conformance/unify/KEYSTONE1_STAKE.md; source: conformance/unify/KEYSTONE1_RULING_2026-12-07.md, conformance/m1/iii_rate/CI_RUN_50491004804.log, conformance/m1/iii_rate/III_RATE_REPLAY.md; uses: thm:1.2 -->

**Theorem 1.3 (Mixing and CP).** ✓ For the word reductions $H_u,H_d$, a nonzero commutator requires distinct reductions. Stationary shared reductions mix only when $H_u\ne H_d$. If one matrix has rank one, or is a heavy doublet $\operatorname{diag}(a,b,b)$, then $\det[H_u,H_d]=0$.
<!-- {#thm:1.3} lean: RelationalEndToEnd.stationary_mixing_requires_distinct_reductions, RelationalEndToEnd.rank_one_no_CP, RelationalEndToEnd.heavyDoublet_comm_det -->

*Proof.* Distinct matrices can still commute. If one matrix has rank one, the commutator is a difference of two outer products, $up^T-qv^T$, so its rank is at most two. A heavy doublet has the same obstruction. For a scalar plus any rank-one term the scalar drops out of the commutator, so the rank-one case applies. In three dimensions the determinant therefore vanishes. ∎ Formally verified (F.3).

This separates three tests: access to a class, noncommutation, and a nonzero CP invariant, the determinant of the commutator (Jarlskog). That these are the families' mass matrices is the identification that the copies are the families, tested by what breaks rank one and the second light scale (131).

**Theorem 1.4 (DISC-08 · Order under CPT).** ✓ For a frame $RT$ (travel then read), inversion gives $T^{-1}R^{-1}$, and the walk's CPT map sends the inverse factors to $T$ and $R$ for every read axis, giving $TR$; on colour's axis this is link 9 of the short chain.
<!-- {#thm:1.4} lean: WalkCPT.cpt_travel, WalkCPT.cpt_read, Locks.antiparticle_frame, WalkCPT.antiparticle_frame_walk; source: archive/2026-12-15f/papers/6/read_order.tex -->

Proof: formally verified (F.4); the walk proof checks the factors including the record. The reversal itself is the group identity for an inverse, which any reversible dynamic has.

**Identification 1.5 (Read first is antimatter).** ○ The read-first frame is antimatter: the frame run backward, so the order of read and travel within a frame is the direction of time, matter being travel then read. This is the picture of the antiparticle as the particle moving backward in time of Stueckelberg (1941) and Feynman (1949), a convergent finding credited in the prior-art review. The identification is this paper's to own. Its test is the CPT map and its discarded-state witness on the interacting walk (A12).
<!-- {#id:1.5} uses: thm:1.4; test: A12, the CPT map and its discarded-state witness on the interacting walk -->

The size of a matter excess requires the evolving state and rates in VI.

## 2. The closure theorem

Exact lumpability asks when a reduced law exists; Mori–Zwanzig describes the memory left by projection. Here we can exhibit the missing information in a single step and use the familiar cyclic-subspace construction to retain it. In the following argument $T$ denotes the entire joint update.

**Definition 2.1 (Predictive closure).** Let $T$ advance the joint state, $P$ project onto the proposed description and $Q=I-P$. Call the description predictively closed when $Px=Py$ implies $PTx=PTy$ for all joint states in the linear space.
<!-- {#def:2.1} source: archive/2026-12-15f/papers/0/the_read.tex -->

**Theorem 2.2 (DISC-09 · What information can come back?).** ✓

$$P\text{ is predictively closed}\quad\Longleftrightarrow\quad PTQ=0.$$
<!-- {#thm:2.2} lean: RelationalEndToEnd.closure_iff, RelationalEndToEnd.relational_closure_witness; uses: def:2.1 -->

*Proof.* If $PTQz\ne0$, the states $Qz$ and zero have the same retained view and different retained successors. Conversely, $Px=Py$ makes $x-y=Q(x-y)$. When $PTQ=0$, that difference cannot affect the next retained view. ∎ Formally verified (F.5). The witness is a statement about linear state descriptions.

**Theorem 2.3 (The witness realized on a ring).** ✓ On a three-site ring model the allowed state space realizes it: at each of three classes of read operator, two positive, trace-one states of three occupants with equal pair marginals leave the readers different records after the kept beat (A9a), so the pairs do not predict the triple's record.
<!-- {#thm:2.3} lean: LocalState.walker_joint_triple_sees, LocalState.site_joint_triple_sees; uses: thm:2.2; run: conformance/unify/A9A_LOCAL_STATE_RESULTS.md -->

Proof: formally verified (F.6). On the joint walk's own state space, with its stationary state, the realization is owed to A11.

**Theorem 2.4 (The cyclic hull).** ✓ For seed channels $S$, the smallest invariant linear space containing them is

$$\mathcal C_T(S)=\operatorname{span}\{T^j v:v\in S,\ j\ge0\}.$$

It contains the seeds, is invariant by construction and lies in every invariant space containing the seeds. In finite dimension an injective $T$ maps this space onto itself, so the retained motion is reversible.
<!-- {#thm:2.4} lean: RelationalEndToEnd.cyclic_minimal, RelationalEndToEnd.cyclic_reversible; uses: def:2.1 -->

*Proof.* Any invariant space holding $S$ holds every $T^j v$. An injective linear map of a finite-dimensional space into itself is onto. ∎ Formally verified (F.7). The hull can be the whole space. Its size, locality and persistence must be measured on the encounter law.

## 3. The reader

**Theorem 3.1 (The one-body read is the fresh-reader case).** ✓ The earlier one-body read is the reversible read unitary with a fresh bath bit traced out. The record is a bit inside the joint unitary, so no observer outside the walk enters; the walk's CPT map acts on spin and bath. That bit is the reader. Traced out fresh at each read, it gives the one-body read.
<!-- {#thm:3.1} lean: Antiparticle.dilatedRead_eq_kraus, Antiparticle.dilatedRead_bloch; source: archive/2026-12-15f/papers/0/the_read.tex -->

Proof: formally verified (F.8).

**Theorem 3.2 (Kept and fresh).** ✓ A fresh record and a kept record differ: three turns of $\pi/12$ make one bit whole on one kept reader, and three fresh readers leave joint overlap $3\sqrt3/8$. For every split of the three reads among readers the bit is whole exactly when one reader takes all three.
<!-- {#thm:3.2} lean: ReadStack.kept_three_thirds, Paid0.fresh_three_thirds_on_readers, Paid0.kept_reader_only; uses: thm:3.1 -->

Proof: formally verified (F.9). That the walk's reader is one, kept across the beat and turned at every hop, is the identification that the reader is forced, tested by HAND-9 (B2, B4a).

**Theorem 3.3 (The read gives back its axis at the origin alone).** ✓ After a turn about the third axis, a read gives back its axis exactly when the turn closes, for every keep and every axis off that axis. With the beat's turn and $30\delta<2\pi$ this happens at the zone's origin alone. The kept reader's leak is zero exactly along the read's axis, and the compounded leak is zero at the origin and nowhere else, at every strength $0<\lambda\le1$.
<!-- {#thm:3.3} lean: ReadEdges.read_rot_fixed_iff, ReadEdges.left_alone_iff_origin, KeptLeak.leak_zero_iff, CompoundKeep.Kb_zero_iff; source: archive/2026-12-15f/papers/8/origin_costs_nothing.tex -->

Proof: formally verified (F.10).

## 4. Links, polar factors and the response

**Theorem 4.1 (Covariant links).** ✓ Projected transport between neighbouring retained spaces transforms as $g_y^H X g_x$, and under unitary changes of basis a supplied polar factorization of the link transforms covariantly, its factor staying unitary. The Wilson trace is invariant under changes of local basis.
<!-- {#thm:4.1} lean: RelationalEndToEnd.link_transform, RelationalEndToEnd.polar_link_covariant, FinalThree.wilson_trace_invariant, FinalThree.plaquette_covariant -->

Proof: formally verified (F.11).

**Theorem 4.2 (The Cayley response).** ✓ The Cayley response $iB^H(X+WX)$ is Hermitian wherever $(1-W)X=B$ is solved with $W$ unitary.
<!-- {#thm:4.2} lean: RelationalEndToEnd.cayley_hermitian, RelationalEndToEnd.cayley_resolvent_hermitian -->

Proof: formally verified (F.12).

**Theorem 4.3 (The assembly).** ✓ The assembly theorem takes the return algebra (IV, A14) and the effective cone (V, B16) as premises, beside a nonzero return $PTQ\ne0$ and an injective $T$, and restates mixing, CP and the cone from them. The return algebra enters only through its CP determinant, and one statement joins A1 to A4 on that determinant and the cone. The closure theorem needs neither premise.
<!-- {#thm:4.3} lean: RelationalEndToEnd.rca_end_to_end, Paid0.rca_on_cp, Paid0.rca_end_to_end_A1_A4; uses: thm:2.2, thm:2.4, thm:4.1, thm:4.2, thm:1.3 -->

Proof: formally verified (F.13). The results of this paper enter the short chain's core as links 6, 8, 9, 18 and 23.

## Manuscript order

1. Start with the witness (Theorem 2.2). The one-body read is the fresh-reader case (Theorem 3.1); a fresh record and a kept record differ (Theorem 3.2).
2. The walk's CPT map reverses the order of travel and read for every read axis (Theorem 1.4, Identification 1.5). The read gives back its axis at the origin alone, and the leaks vanish there (Theorem 3.3).
3. Exhibit the one-class obstruction on the external one-body read (Theorems 1.1 and 1.2, Computation C.1), and the mixing and CP obstructions (Theorem 1.3).
4. Apply the closure theorem to the missing correlations (Theorems 2.3, 2.4, 4.1 and 4.2).
5. State the assembly (Theorem 4.3).

**Handoff.** Specify the retained projectors, discarded channels and the test for information returning to a retained channel. Compare the construction directly with cyclic subspaces, Mori–Zwanzig memory, Feshbach reduction and collision models in the prior-art review.

**Sources.** The archived papers 0 (the read), 6 (exact step order), 7 (one-class obstruction) and 8 (fixed axis), and the replay of III-rate on Linux CI; listed with their digests in Appendix C.
