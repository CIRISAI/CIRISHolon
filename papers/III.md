# III. What must an object retain? Predictive closure and obstructions in reversible quantum walks

[Part II · Relational closure and interacting dynamics](README.md) · [Previous: geometry](II.md) · [Next: the encounter law](IV.md)

**Question.** If we know everything our description calls the object, can we predict what that description will say after one more step?

## The cubic obstruction

**DISC-07 · Which channels can a boundary read reach?** The plane offsets at a frame boundary
are zero modulo three. Repeating the schedule adds $18n$, so no repetition changes the
class. In the class basis a single-class rate has at most one nonzero eigenvalue. Repeating
the read cannot by itself give access to the other two classes.

For the word reductions $H_u,H_d$, a nonzero commutator requires distinct reductions.
Distinct matrices can still commute. If one matrix has rank one, the commutator has rank
at most two: its two products each have rank at most one. A scalar plus a rank-one term
has the same obstruction. In three dimensions the determinant therefore vanishes. This
separates three tests: access to a class, noncommutation and a nonzero CP invariant.

**DISC-08 · Order under CPT.** For a frame $RT$ (travel then read), inversion gives
$T^{-1}R^{-1}$. The walk's CPT map sends the inverse factors to $T$ and $R$ respectively,
giving $TR$. The [walk proof](../lean/CIRISHolon/WalkCPT.lean) checks the factors including
the record. The size of a matter excess requires the evolving state and rates in VI.

## The closure theorem

**DISC-09 · What information can come back?** Exact lumpability asks when a reduced law exists;
Mori–Zwanzig describes the memory left by projection. Here we can exhibit the missing
information in a single step and use the familiar cyclic-subspace construction to retain it.
In the following argument $T$ denotes the entire joint update.

Let $T$ advance the joint state, $P$ project onto the proposed description and $Q=I-P$. Call the description predictively closed when $Px=Py$ implies $PTx=PTy$ for all joint states in the linear space. Then

$$P\text{ is predictively closed}\quad\Longleftrightarrow\quad PTQ=0.$$

If $PTQz\ne0$, the states $Qz$ and zero have the same retained view and different retained successors. Conversely, $Px=Py$ makes $x-y=Q(x-y)$. When $PTQ=0$, that difference cannot affect the next retained view. The witness is a statement about linear state descriptions; an application to physical ensembles must realize the distinction in the allowed state space.

For seed channels $S$, the smallest invariant linear space containing them is

$$\mathcal C_T(S)=\operatorname{span}\{T^j v:v\in S,\ j\ge0\}.$$

It contains the seeds, is invariant by construction and lies in every invariant space containing the seeds. In finite dimension an injective $T$ maps this space onto itself, so the retained motion is reversible. The hull can be the whole space. Its size, locality and persistence must be measured on the encounter law.

## Manuscript order

1. Start with the witness above. Recover the earlier one-body read by tracing a record out of a reversible encounter. Compare a fresh record with a kept record and prove the coherent turn arithmetic. No observer outside the walk is needed.
2. Derive the reversed order of travel and read under CPT. Give the fixed-axis and fixed-origin results with their hypotheses.
3. Exhibit the one-class obstruction: the plane read on 1,296 of 1,296 modes at $L=12$ gives rates $(\Gamma,0,0)$ in the class basis. Prove why stationary shared reductions and rank-one or heavy-doublet forms obstruct physical mixing or CP. Distinguish a rate from a pole mass.
4. Apply the closure theorem to the missing correlations. Construct transport between neighbouring retained spaces and prove covariance of the polar factor. The Wilson trace is invariant under changes of local basis. Derive Hermiticity of the Cayley response on its domain.
5. State the assembly theorem with its premises visible. The return-algebra witness belongs to IV and the physical dispersion tensor to V. The closure theorem itself needs neither.

**Handoff.** Specify the retained projectors, discarded channels and the test for information returning to a retained channel. Compare the construction directly with cyclic subspaces, Mori–Zwanzig memory, Feshbach reduction and collision models in the [prior-art review](../PRIOR_ART.md).

**Sources.** [0: the read](../archive/2026-12-15f/papers/0/the_read.tex), [6: exact step order](../archive/2026-12-15f/papers/6/read_order.tex), [7: one-class obstruction](../archive/2026-12-15f/papers/7/three_copies_one_read.tex), [8: fixed axis](../archive/2026-12-15f/papers/8/origin_costs_nothing.tex). Formal spine: [Read](../lean/CIRISHolon/Read.lean), [WalkCPT](../lean/CIRISHolon/WalkCPT.lean), [RelationalEndToEnd](../lean/CIRISHolon/RelationalEndToEnd.lean), [FinalThree](../lean/CIRISHolon/FinalThree.lean).
