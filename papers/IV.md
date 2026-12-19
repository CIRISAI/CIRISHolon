# IV. Local encounters, interacting returns and exact reductions of many-body quantum walks

[Part II · Relational closure and interacting dynamics](README.md) · [Previous: closure](III.md) · [Next: the spectrum](V.md)

**Question.** Can walkers meeting at a site transfer information between the three classes that a fixed plane read leaves separate? A fixed plane read cannot do it: every frame-boundary plane offset stays in class 0 at every beat (`frame_boundary_schedule_one_class`, proved with no input).

## The experiment

Give each walker its own conditional shift. At eligible positions in the beat, apply a reversible kick only at coincidence. In chronological order, with the earliest factor on the right,

$$T_2^{\mathcal P}=V_{15}S_{15}\cdots V_1S_1,\qquad S_i=U_i^{(A)}\otimes U_i^{(B)}.$$

Specify the index map between these factors and the kernel's zero-based schedule. In the contact tier the spin generator at coincidence is $P_{\rm singlet}+Q(A_n\otimes A_n)$, with $A_n=(X+Y+Z)/\sqrt3$. Record the generator, embedding, momentum, charge and state separately for every comparison. Equivalence of different generators requires a map that intertwines their evolution. Intertwining one step is enough for every polynomial pulse (`CollectiveResponse.lifted_pulse`).

## What can be reduced exactly?

**DISC-10–DISC-11 · Geometry and motion.** Reflection pairs hop $j$ with $5-j$ inside one frame (`RelationalEndToEnd.pair_reflection`).
In every frame the only hops with one odd coordinate are 1 and 4, and the only hops with two are 2 and 3 (`interior_exhaustive`); hops 1 and 4 end at edge middles and hops 2 and 3 at face middles (`Paid0.interior_middles`). The complementary soft forms on
$(b+d,b,b)$ and $(b,b+d,b+d)$ both equal $d^2/18$. Equal stiffness is a useful control:
it leaves the finite return matrices free to distinguish the schedules. The measured
mixing test below uses the return-algebra operator; compare the joint-contact operator
on its own state and embedding.

**DISC-12 · Contact amplitudes.** At fixed total momentum, a relative two-body state contributes
four spin components at coincidence. There are six encounters per beat. Write the update as
$U=F+JC$, where $F$ is free propagation and $JC$ factors the contact correction through
the 24 ports. For $R=(zI-F)^{-1}$, an eigenvector obeys $x=RJy$, $y=Cx$. Thus one solves
$(I-CRJ)y=0$ and reconstructs $x$. A nonzero solution cannot reconstruct to zero since
$y=Cx$. This is the Weinstein–Aronszajn identity in resolvent form, with the Woodbury solve (`ContactEndToEnd.pole_iff_ports`, `forced_solve`). At a free pole the inverse used here
does not exist. The [contact controls](../conformance/unify/RCA_CONTACT_TIER_RESULTS.md)
compare full and lifted relative evolution at $L=6$ to $1.44\times10^{-17}$. The 24 amplitudes are on the pair space with the reader left out; with the reader in the state the same six contacts give 48 amplitudes on site readers and 96 on walker readers (A9a's joint table, [A9A_LOCAL_STATE_RESULTS](../conformance/unify/A9A_LOCAL_STATE_RESULTS.md)).

**DISC-13 · Keeping a smaller state.** Each reduction has a different justification.

| What we keep | Why it works and how to check it |
|---|---|
| [Backward causal box](../conformance/unify/RCA_CAUSAL_RESULTS.md) | For the uniform tagged-spin probe and PAIR_B at $t$ beats, use side $\ell=\min(L,12t)$. On-site contacts cannot enlarge the backward support, by a support argument on paper. Keep the tag; each spectator enters with probability $(\ell/L)^3/8$ (`ClusterResponse.thinning` proves the composition of the two thinnings) and stays coherent inside. Direct checks of all nine components at two and three labels on $L=18,24$ agree to $2.85\times10^{-14}$; at density $1/72$ on $L=12,18,24$ the $10^{-6}$ truncation gate reads NOT-READ, and the omitted-history bound below replaces it. |
| [Spectator occupations](../conformance/unify/RCA_COLLECTIVE1_RESULTS.md) | Group permutations of identical spectators with their orbit weights (`CollectiveResponse.orbit_norm`, `orbit_step`, `lifted_pulse`). Keep the distinguished label separate. The complete calculation agrees with labelled evolution through six walkers to $3.41\times10^{-13}$; at density $1/72$ on $L=12,18,24$, excitation rank one reads NOT-READ against the $10^{-6}$ gate. |
| [Momentum-transfer layers](../conformance/unify/RCA_PAIR_RETURN1_RESULTS.md) | Count tag transfers and opposite spectator pairs at the same depth. Retain re-scattering. A path that leaves the retained layers must travel back before contributing to a return. Bound the omitted amplitudes coherently before accepting a truncated answer. The omitted-history bound meets $10^{-6}$ at depths 15, 17 and 17 on $L=12,18,24$, its Lean steps proved (the Schur test on counts, the count majorant, the depth product capped at 2: `A5OmittedBound.row_col_norm`, `dominate`, `product_mono`, `return_bound_mono`); those depths are where the cap 2 times the binomial weight of more than $d$ spectators in the 216-site window falls under the bar, fixed by the density, the window and $L$ ([A5](../conformance/unify/A5_OMITTED_BOUND_RESULTS.md), read under amendment 3). A bound tighter than the cap is owed (A5, A4). |

The folded probability is specific to this source. Charged insertion and transverse
derivatives need their own reductions. The [pair lemmas](../lean/CIRISHolon/PairReturn.lean)
cover return length (`PairReturn.return_length`) and weighted bounds (`PairReturn.weighted_rows`, Schur's test with a positive vector); the numerical tests check the implementation.

## Manuscript order

1. Import the two interior schedules from II and the closure witness from III (`relational_closure_witness`, proved with no input). Derive the joint update, its inverse, support and charge symmetries. Test the two-body restriction at and away from coincidence.
2. Embed the three copy channels. Form the ordered returns and the observable matrix. Measure accessibility, off-class transfer, the common commutant, spectral splitting, the up/down commutator and its imaginary determinant. The Lean premises are the five fields of `RelationalEndToEnd.RELATIONAL_RETURN_ALGEBRA_01`: accessible, classTransfer, scalarCommutant, noncommuting and cp; give each beside its numerical bar. Spectral splitting is a bar of the run with no Lean field.
3. Compare the two reflected schedules with the all-eligible control, equal-charge and zero-contact controls. A rank-one or heavy-doublet form gives zero three-family CP, and stationary mixing requires distinct reductions (`rank_one_no_CP`, `heavyDoublet_comm_det`, `stationary_mixing_requires_distinct_reductions`, proved with no input). A nonzero commutator tests mixing; a nonzero CP invariant requires a separate test.
4. Resolve the six contacts through four spin amplitudes each. Away from free poles, and with the update split into free travel plus a contact through the ports, the relative two-body problem reduces to 24 contact amplitudes (`port_count`, `pole_iff_ports`); replay and the forced solve are proved (`replay`, `forced_solve`). The walk's split is checked numerically at $L=6$. On the 32-grid a contact localised at one place of one walker, or at the meeting places of a pair, applied once, turns the walk at no driven setting (`ContactTurn.lone_frame_turn_iff`, `ContactTurn.meet_frame_turn_iff`; F3a). Extend to simultaneous multiple occupancy with its own tests: a three-body term vanishes at every occupancy up to two and is one at occupancy three (`ContactDensity.triple_invisible`), so a pair rule alone does not fix a triple encounter.
5. Report the many-body calculation by population, momentum-transfer depth and error bound. At fixed density $N=\rho V$, the arithmetic $N(c/V)=\rho c$ motivates the experiment. It does not prove that the coherent many-body response has that limit.

## What the runs show

Only the return algebra was staked before its read. The screen is a banked screening check, the contact tier ran against acceptance tests written before its implementation, and the pair return reports its error gate.

| Record | Result and regime |
|---|---|
| [Interior screen](../conformance/unify/ASTRA_SCREEN1_RESULTS_2026-12-15.md) | In a screening check on the hand operator at $\lambda=1$, start 0, not a staked read, both PAIR_A and PAIR_B lift the $(\pi,\pi,\pi)$ gap at $48^3$ from $3.60\times10^{-5}$ to $5.08\times10^{-3}$, a factor of 141, with no extra zeros. |
| [Return algebra, amendment 1](../conformance/unify/RELATIONAL_RETURN_ALGEBRA1_RESULTS.md) | At $L=6$, under Amendment 1, a unitarity bar set after the look, edge-middle PAIR_A gives PASS-MIX-NO-CP. At phase 0.73 the commutant has dimension one and the squared commutator norm is $1.281\times10^{-5}$. The imaginary determinant is $6.594\times10^{-15}$, below the $10^{-14}$ CP bar. PAIR_B reads FAIL-SUPERSELECTION on the splitting bar. |
| [Local contact](../conformance/unify/RCA_CONTACT_TIER_RESULTS.md) | At $L=4$ a coincident product state develops a spin minor of 0.0218073. The parity-separated control evolves freely. |
| [Pair return](../conformance/unify/RCA_PAIR_RETURN1_RESULTS.md) | Complete depth agrees through six labels to $1.14\times10^{-13}$. At $L=24$ and 192 target labels, the depth-one bound 0.123791 exceeds the tagged-response budget. |

**Handoff.** Give V the operator, the retained embeddings, the state and the certified domain of each return. The algebraic CP witness, two hand-written Hermitian matrices whose commutator determinant is $-4i$ (`FinalThree.cp_witness_nonzero`), demonstrates possibility. The measured return and the physical weak-current invariant are distinct calculations.

**Sources.** This paper has no single Tower predecessor. Prior art: exact lumpability (the spectator occupations), Mori–Zwanzig projection (the retained layers), collision walks (the contact at coincidence) and the Woodbury identity (the forced solve) are the starting points ([PRIOR_ART.md](../PRIOR_ART.md), III–IV methods); the port reduction is the Weinstein–Aronszajn identity and the weighted row bound is Schur's test. The cubic schedules, the contact factorization and the observable-specific bounds are this paper's. [Stake](../conformance/unify/RELATIONAL_RETURN_ALGEBRA1_STAKE.md) · [relational kernel](../engine/kernel/kernel_relational_simd.wasm) · [contact](../engine/kernel/src_contact_simd/contact.wat) · [collective kernel](../engine/kernel/src_collective_simd/collective.wat) · [return algebra](../lean/CIRISHolon/RelationalEndToEnd.lean) · [contact reduction](../lean/CIRISHolon/ContactEndToEnd.lean) · [pair bounds](../lean/CIRISHolon/PairReturn.lean) · [omitted-history bound](../lean/CIRISHolon/A5OmittedBound.lean) · [contact turn](../lean/CIRISHolon/ContactTurn.lean).
