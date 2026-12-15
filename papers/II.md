# II. Cyclic cubic quantum walks: symmetry, exact thirds and the sixteen-state carrier

[Part I · Exact microscopic structure](README.md) · [Previous: the frame](I.md) · [Next: closure](III.md)

**Question.** What survives a change of which direction moves first?

## Argument

Cycle the axes of the five-hop frame three times. If the successive frames are $A,B,C$, a beat is $CBA$. Moving the starting point past the first frame gives $ACB=A(CBA)A^{-1}$. Thus changing the start preserves the spectrum. This exact conjugacy is the reason to compare a complete beat before assigning a directional effect to a single frame.

## What the fifteen hops preserve

**DISC-03 · Signed symmetries.** Write $c_j=\cos k_j$, $s_j=\sin k_j$, $\gamma=\prod_j c_j$,
$\tau=\prod_j s_j$, $e_1=\sum_j c_j$ and $e_2=\sum_{i<j}c_i c_j$. Multiplication of the three
frames gives the [half-trace](../archive/2026-12-15f/papers/3/beat_thirds.tex#L84)

$$\tfrac12\operatorname{tr}P=\gamma^3-\gamma(1-\gamma)(e_1+e_2)+\tau(1-\gamma)^2.$$

Every permutation preserves it. An odd number of sign changes adds $-2\tau(1-\gamma)^2$,
which is not identically zero. Exactly $6\times4=24$ signed permutations survive, compared
with 48 for one frame. On an axis the half-trace is $\cos(3k_j)$. Inverting all momenta
gives the inverse of the product in reversed frame order. These identities are analytic;
the numerical search for additional nodes is a separate test.

**DISC-04 · Thirds and their deformation.** Sum the score $1-\cos(\text{full rotation angle})$
over three cyclic copies before dividing. Put $Y_r=\sum_j(1-\cos(rk_j))$ and
$\Phi=4Y_1+Y_2\ne0$. Each frame contributes $\Phi$ to the triple. Thus the cumulative
shares after five and ten hops are $1/3$ and $2/3$. A single copy need not have these shares.

Multiply one axis's score by $1+\epsilon$. The frame with its double step gains $\epsilon Y_2$;
the other two gain $2\epsilon Y_1$ each. Divide by $(3+\epsilon)\Phi$, for $\epsilon\ne-3$.
The changes are exactly $+z,+z,-2z$, in the corresponding order, with

$$z=\frac{\epsilon(2Y_1-Y_2)}{3\Phi(3+\epsilon)}.$$

The thirds theorem is checked in Lean. The weighted formula is an analytic identity for
the specified score. Paper V tests the physical charge operator.

**DISC-05–DISC-06 · Words and copies.** The target is the multiset of $(4T_3,12Y)$ for a generation.
Fix the corner bits, beat bit and charge rule before varying the last Boolean column. The
colour test admits six of 96 assignments. The count of charges has precedents in Harari,
Shupe and Furey; the sixteen is familiar from Spin(10). The uniqueness statement concerns
this encoding. Likewise a translation by three preserves residues 0, 1 and 2 along the
chosen coordinate. This index-three decomposition is independent of the earlier search
for a size-three orbit of an order-64 group, impossible by orbit–stabilizer.

## Manuscript order

1. Derive the beat half-trace and the corner and quasi-energy assignments. Credit the cyclic sweep construction and the different time frames of a walk.
2. Sum the turn over the closed orbit of three directions. Each direction occupies each position once, so the three shares are equal and add to one for nonzero total turn. Keep the individual held-mode fractions and the zero-turn case visible.
3. Build the five-bit word from the three corner bits, the beat and the weak bit. One parity gives sixteen words. Of 65,536 assignments of the last bit on the specified table, one gives the generation. Display the charge table, its anomaly sums and the correspondence to the Spin(10) sixteen.
4. Compute the squared charge sum $16/3$. This is a charge identity; the first-order closed-set mass calculation belongs in VI.
5. A step of three cells preserves the residue modulo three. Exhibit the three interleaved translations, their identical word charges and the distinction between this triple and all 27 spatial sectors. State the ninefold multiplicity problem for the dynamics.
6. Enumerate the two reflected interior schedules. Edge middles occupy positions 1 and 4; face middles occupy 2 and 3. Three frames give six eligible turns. Their budget is $6\pi/24=\pi/4$. Whether two walkers meet at those positions is a dynamical question for IV.

**Handoff.** Supply the three translation projectors, the word table and the two schedules. Paper III tests a read confined to one class. Paper IV tests transfer between classes. Paper V counts the poles with physical weight.

**Sources.** [3: beat and thirds](../archive/2026-12-15f/papers/3/beat_thirds.tex), [5: the sixteen](../archive/2026-12-15f/papers/5/sixteen.tex), [7: translation geometry](../archive/2026-12-15f/papers/7/three_copies_one_read.tex). Formal spine: [Forced](../lean/CIRISHolon/Forced.lean), [ForcedThree](../lean/CIRISHolon/ForcedThree.lean), [RelationalEndToEnd](../lean/CIRISHolon/RelationalEndToEnd.lean). Checks: [thirds](../archive/2026-12-15f/papers/3/checks/), [word census](../archive/2026-12-15f/papers/5/checks/), [copies](../archive/2026-12-15f/papers/7/checks/).
