# III. What must an object retain? Predictive closure and obstructions in reversible quantum walks

[Part II · Relational closure and interacting dynamics](README.md) · [Previous: geometry](II.md) · [Next: the encounter law](IV.md)

**Question.** If we know everything our description calls the object, can we predict what that description will say after one more step?

## The cubic obstruction

**DISC-07 · Which channels can a boundary read reach?** Before each of a frame's five sub-steps the plane's offsets, doubled on the tripled lattice, are 0, 3, 6, 12 and 15, read off the walk's own frame. Each is zero modulo three. Repeating the schedule adds $18n$, so no repetition changes the
class (`frame_boundary_schedule_one_class`, `OneClass.plane_in_one_class_from_frame`). A read placed on one class leaves every state on the other two classes unchanged and gives them zero rate, for every axis and strength of the read: in the class basis its rates are $(\Gamma,0,0)$ (`OneClass.one_class_read`, `one_class_the_read`). An external one-body read repeated on this schedule gives the other two classes no rate. Whether the set, walker with walker, reaches them is IV's test. The one-body read stands as the control.

For the word reductions $H_u,H_d$, a nonzero commutator requires distinct reductions.
Distinct matrices can still commute. If one matrix has rank one, the commutator is a difference of two outer products, $up^T-qv^T$ (in the proof of `rank_one_no_CP`), so its rank is at most two. A heavy doublet $\operatorname{diag}(a,b,b)$ has the same obstruction (`heavyDoublet_comm_det`). For a scalar plus any rank-one term the scalar drops out of the commutator, so `rank_one_no_CP` applies. In three dimensions the determinant therefore vanishes. This
separates three tests: access to a class, noncommutation, and a nonzero CP invariant, the determinant of the commutator (Jarlskog).

**DISC-08 · Order under CPT.** For a frame $RT$ (travel then read), inversion gives
$T^{-1}R^{-1}$, and the walk's CPT map sends the inverse factors to $T$ and $R$ for every read axis (`WalkCPT.cpt_travel`, `cpt_read`),
giving $TR$ (`Locks.antiparticle_frame`; on colour's axis, `antiparticle_frame_walk`). The reversal itself is the group identity for an inverse, which any reversible dynamic has. That the read-first frame is antimatter is the identification this paper owns. Its test is the CPT map and its discarded-state witness on the interacting walk (A12). The [walk proof](../lean/CIRISHolon/WalkCPT.lean) checks the factors including
the record. The size of a matter excess requires the evolving state and rates in VI.

## The closure theorem

**DISC-09 · What information can come back?** Exact lumpability asks when a reduced law exists;
Mori–Zwanzig describes the memory left by projection. Here we can exhibit the missing
information in a single step and use the familiar cyclic-subspace construction to retain it.
In the following argument $T$ denotes the entire joint update.

Let $T$ advance the joint state, $P$ project onto the proposed description and $Q=I-P$. Call the description predictively closed when $Px=Py$ implies $PTx=PTy$ for all joint states in the linear space. Then

$$P\text{ is predictively closed}\quad\Longleftrightarrow\quad PTQ=0.$$

If $PTQz\ne0$, the states $Qz$ and zero have the same retained view and different retained successors. Conversely, $Px=Py$ makes $x-y=Q(x-y)$. When $PTQ=0$, that difference cannot affect the next retained view. The witness is a statement about linear state descriptions. On a three-site ring model the allowed state space realizes it: at each of three classes of read operator, two positive, trace-one states of three occupants with equal pair marginals leave the readers different records after the kept beat (`LocalState.walker_joint_triple_sees`, `site_joint_triple_sees`; A9a), so the pairs do not predict the triple's record. On the joint walk's own state space, with its stationary state, the realization is owed to A11.

For seed channels $S$, the smallest invariant linear space containing them is

$$\mathcal C_T(S)=\operatorname{span}\{T^j v:v\in S,\ j\ge0\}.$$

It contains the seeds, is invariant by construction and lies in every invariant space containing the seeds. In finite dimension an injective $T$ maps this space onto itself, so the retained motion is reversible. The hull can be the whole space. Its size, locality and persistence must be measured on the encounter law.

## Manuscript order

1. Start with the witness above. The earlier one-body read is the reversible read unitary with a fresh bath bit traced out (`Antiparticle.dilatedRead_eq_kraus`, `dilatedRead_bloch`): the one-body read is the fresh-reader case. A fresh record and a kept record differ: three turns of $\pi/12$ make one bit whole on one kept reader (`ReadStack.kept_three_thirds`), and three fresh readers leave joint overlap $3\sqrt3/8$ (`Paid0.fresh_three_thirds_on_readers`). For every split of the three reads among readers the bit is whole exactly when one reader takes all three (`Paid0.kept_reader_only`). The record is a bit inside the joint unitary, so no observer outside the walk enters (`Antiparticle.dilatedRead_eq_kraus`; `WalkCPT` acts on spin and bath). That bit is the reader. Traced out fresh at each read, it gives the one-body read. That the walk's reader is one, kept across the beat and turned at every hop, is the identification `readerIsForced`, tested by HAND-9 (B2, B4a).
2. The walk's CPT map reverses the order of travel and read for every read axis (`WalkCPT.cpt_read` with `Locks.antiparticle_frame`); on colour's axis this is `antiparticle_frame_walk`, link 9 of the short chain. After a turn about the third axis, a read gives back its axis exactly when the turn closes, for every keep and every axis off that axis (`ReadEdges.read_rot_fixed_iff`). With the beat's turn and $30\delta<2\pi$ this happens at the zone's origin alone (`left_alone_iff_origin`). The kept reader's leak is zero exactly along the read's axis (`KeptLeak.leak_zero_iff`), and the compounded leak is zero at the origin and nowhere else, at every strength $0<\lambda\le1$ (`CompoundKeep.Kb_zero_iff`).
3. Exhibit the one-class obstruction on the external one-body read. A read placed on one class gives the other two no rate, for every axis and strength (`OneClass.one_class_read`). On the plane read at $L=12$, place 0, $d=+3$, the rates are $(\Gamma,0,0)$ on 1,296 of 1,296 modes (MOVING-READ-1, AS1), reproduced byte for byte on Linux CI. KEYSTONE-1 counts this a hit under its amendment 1, a convergent finding with the democratic matrix of Harari, Haut and Weyers. This is the control: at rank one two families stay massless and the mixing is zero. What breaks rank one is the set's to show (131; paper IV). Stationary shared reductions mix only when $H_u\ne H_d$, and rank-one or heavy-doublet forms give $\det[H_u,H_d]=0$ (`stationary_mixing_requires_distinct_reductions`, `rank_one_no_CP`, `heavyDoublet_comm_det`). That these are the families' mass matrices is the identification `copiesAreFamilies`, tested by what breaks rank one and the second light scale (131). Distinguish a rate from a pole mass.
4. Apply the closure theorem to the missing correlations. Projected transport between neighbouring retained spaces transforms as $g_y^H X g_x$ (`link_transform`), and under unitary changes of basis a supplied polar factorization of the link transforms covariantly, its factor staying unitary (`polar_link_covariant`). The Wilson trace is invariant under changes of local basis. The Cayley response $iB^H(X+WX)$ is Hermitian wherever $(1-W)X=B$ is solved with $W$ unitary (`cayley_hermitian`, `cayley_resolvent_hermitian`).
5. The assembly theorem `rca_end_to_end` takes the return algebra (IV, A14) and the effective cone (V, B16) as premises, beside a nonzero return $PTQ\ne0$ and an injective $T$, and restates mixing, CP and the cone from them. The return algebra enters only through its CP determinant (`Paid0.rca_on_cp`), and `Paid0.rca_end_to_end_A1_A4` joins A1 to A4 in one statement on that determinant and the cone. The closure theorem needs neither premise (`closure_iff`).

**Handoff.** Specify the retained projectors, discarded channels and the test for information returning to a retained channel. Compare the construction directly with cyclic subspaces, Mori–Zwanzig memory, Feshbach reduction and collision models in the [prior-art review](../PRIOR_ART.md).

**Sources.** [0: the read](../archive/2026-12-15f/papers/0/the_read.tex), [6: exact step order](../archive/2026-12-15f/papers/6/read_order.tex), [7: one-class obstruction](../archive/2026-12-15f/papers/7/three_copies_one_read.tex), [8: fixed axis](../archive/2026-12-15f/papers/8/origin_costs_nothing.tex). Formal spine: [Read](../lean/CIRISHolon/Read.lean), [ReadWidth](../lean/CIRISHolon/ReadWidth.lean), [ReadStack](../lean/CIRISHolon/ReadStack.lean), [ReadEdges](../lean/CIRISHolon/ReadEdges.lean), [Antiparticle](../lean/CIRISHolon/Antiparticle.lean), [WalkCPT](../lean/CIRISHolon/WalkCPT.lean), [Locks](../lean/CIRISHolon/Locks.lean), [OneClass](../lean/CIRISHolon/OneClass.lean), [KeptLeak](../lean/CIRISHolon/KeptLeak.lean), [CompoundKeep](../lean/CIRISHolon/CompoundKeep.lean), [RelationalEndToEnd](../lean/CIRISHolon/RelationalEndToEnd.lean), [FinalThree](../lean/CIRISHolon/FinalThree.lean), [Paid0](../lean/CIRISHolon/Paid0.lean), [LocalState](../lean/CIRISHolon/LocalState.lean); the short chain's links 6, 8, 9, 18 and 23 ([`ShortChain2.chain_core`](../lean/CIRISHolon/ShortChain2.lean)). Replay: [III-rate on Linux CI](../conformance/m1/iii_rate/CI_RUN_50491004804.log).
