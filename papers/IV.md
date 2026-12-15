# IV. Local encounters, interacting returns and exact reductions of many-body quantum walks

[Part II · Relational closure and interacting dynamics](README.md) · [Previous: closure](III.md) · [Next: the spectrum](V.md)

**Question.** Can walkers meeting at a site transfer information between the three classes that a fixed plane read leaves separate?

## The experiment

Give each walker its own conditional shift. At eligible positions in the beat, apply a reversible kick only at coincidence. In chronological order, with the earliest factor on the right,

$$T_2^{\mathcal P}=V_{15}S_{15}\cdots V_1S_1,\qquad S_i=U_i^{(A)}\otimes U_i^{(B)}.$$

Specify the index map between these factors and the kernel's zero-based schedule. In the contact tier the spin generator at coincidence is $P_{\rm singlet}+Q(A_n\otimes A_n)$, with $A_n=(X+Y+Z)/\sqrt3$. Record the generator, embedding, momentum, charge and state separately for every comparison. Equivalence of different generators requires a map that intertwines their evolution.

## What can be reduced exactly?

**DISC-10–DISC-11 · Geometry and motion.** Reflection pairs hop $j$ with $5-j$ inside one frame.
The only interior pairs are $(1,4)$ and $(2,3)$. The complementary soft forms on
$(b+d,b,b)$ and $(b,b+d,b+d)$ both equal $d^2/18$. Equal stiffness is a useful control:
it leaves the finite return matrices free to distinguish the schedules. The measured
mixing test below uses the return-algebra operator; compare the joint-contact operator
on its own state and embedding.

**DISC-12 · Contact amplitudes.** At fixed total momentum, a relative two-body state contributes
four spin components at coincidence. There are six encounters per beat. Write the update as
$U=F+JC$, where $F$ is free propagation and $JC$ factors the contact correction through
the 24 ports. For $R=(zI-F)^{-1}$, an eigenvector obeys $x=RJy$, $y=Cx$. Thus one solves
$(I-CRJ)y=0$ and reconstructs $x$. A nonzero solution cannot reconstruct to zero since
$y=Cx$. This is a finite-rank resolvent identity. At a free pole the inverse used here
does not exist. The [contact controls](../conformance/unify/RCA_CONTACT_TIER_RESULTS.md)
compare full and lifted relative evolution at $L=6$ to $1.44\times10^{-17}$.

**DISC-13 · Keeping a smaller state.** Each reduction has a different justification.

| What we keep | Why it works and how to check it |
|---|---|
| [Backward causal box](../conformance/unify/RCA_CAUSAL_RESULTS.md) | For the uniform tagged-spin probe and PAIR_B at $t$ beats, use side $\ell=\min(L,12t)$. On-site contacts cannot enlarge the backward support. Keep the tag; each spectator enters with probability $(\ell/L)^3/8$ and stays coherent inside. One-beat checks at $L=18,24$ agree to $2.85\times10^{-14}$. |
| [Spectator occupations](../conformance/unify/RCA_COLLECTIVE1_RESULTS.md) | Group permutations of identical spectators with their orbit weights. Keep the distinguished label separate. The complete calculation agrees with labelled evolution through six walkers to $3.41\times10^{-13}$. |
| [Momentum-transfer layers](../conformance/unify/RCA_PAIR_RETURN1_RESULTS.md) | Count tag transfers and opposite spectator pairs at the same depth. Retain re-scattering. A path that leaves the retained layers must travel back before contributing to a return. Bound the omitted amplitudes coherently before accepting a truncated answer. |

The folded probability is specific to this source. Charged insertion and transverse
derivatives need their own reductions. The [pair lemmas](../lean/CIRISHolon/PairReturn.lean)
cover return length and weighted bounds; the numerical tests check the implementation.

## Manuscript order

1. Import the two interior schedules from II and the closure witness from III. Derive the joint update, its inverse, support and charge symmetries. Test the two-body restriction at and away from coincidence.
2. Embed the three copy channels. Form the ordered returns and the observable matrix. Measure accessibility, off-class transfer, the common commutant, spectral splitting, the up/down commutator and its imaginary determinant. Give the exact Lean premises beside the numerical thresholds.
3. Compare the two reflected schedules with the all-eligible control, equal-charge and zero-contact controls. A rank-one matrix is an obstruction; a nonzero commutator tests mixing. A nonzero CP invariant requires a separate test.
4. Resolve the six contacts through four spin amplitudes each. Away from free poles the relative two-body problem reduces to 24 contact amplitudes. Prove replay and the forced solve. Extend to simultaneous multiple occupancy with its own tests; a pair rule alone does not fix a triple encounter.
5. Report the many-body calculation by population, momentum-transfer depth and error bound. At fixed density $N=\rho V$, the arithmetic $N(c/V)=\rho c$ motivates the experiment. It does not prove that the coherent many-body response has that limit.

## What the runs decide

| Record | Result and regime |
|---|---|
| [Interior screen](../conformance/unify/ASTRA_SCREEN1_RESULTS_2026-12-15.md) | At $48^3$ the corner gap rises from $3.60\times10^{-5}$ to $5.08\times10^{-3}$, a factor of 141. |
| [Return algebra, amendment 1](../conformance/unify/RELATIONAL_RETURN_ALGEBRA1_RESULTS.md) | At $L=6$, edge-middle PAIR_A gives PASS-MIX-NO-CP. At phase 0.73 the commutant has dimension one and the squared commutator norm is $1.281\times10^{-5}$. The imaginary determinant is $6.594\times10^{-15}$, below the CP bar. PAIR_B misses the splitting bar. |
| [Local contact](../conformance/unify/RCA_CONTACT_TIER_RESULTS.md) | At $L=4$ a coincident product state develops a spin minor of 0.0218073. The parity-separated control evolves freely. |
| [Pair return](../conformance/unify/RCA_PAIR_RETURN1_RESULTS.md) | Complete depth agrees through six labels to $1.14\times10^{-13}$. At $L=24$ and 192 target labels, the depth-one bound 0.123791 exceeds the tagged-response budget. |

**Handoff.** Give V the operator, the retained embeddings, the state and the certified domain of each return. The algebraic CP witness with determinant $-4i$ demonstrates possibility. The measured return and the physical weak-current invariant are distinct calculations.

**Sources.** This paper has no single Tower predecessor. [Stake](../conformance/unify/RELATIONAL_RETURN_ALGEBRA1_STAKE.md) · [relational kernel](../engine/kernel/kernel_relational_simd.wasm) · [contact](../engine/kernel/src_contact_simd/contact.wat) · [collective kernel](../engine/kernel/src_collective_simd/collective.wat) · [return algebra](../lean/CIRISHolon/RelationalEndToEnd.lean) · [contact reduction](../lean/CIRISHolon/ContactEndToEnd.lean) · [pair bounds](../lean/CIRISHolon/PairReturn.lean).
